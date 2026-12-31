const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "frame-src 'none'",
  "form-action 'self'",
  "script-src 'self' 'sha256-JoIzElebRDuUW3/5kB6va3ffKhVoPlt949YzgQpGk+4=' 'sha256-c9RtJetfUYGd5DOtY87FbTFazASElNla8giQ72NGTXU=' 'sha256-lB6IPdw+RiW7jhb2fsIGNwYJDP+m9Lt9xieKtZXoC88='",
  "script-src-attr 'none'",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data: https://crawlindex.org https://webanalyzer.dev",
  "media-src 'self'",
  "connect-src 'self' https://crawlindex.org",
  "worker-src 'none'",
].join('; ');

export const SECURITY_HEADERS = Object.freeze({
  'Content-Security-Policy': CONTENT_SECURITY_POLICY,
  'Permissions-Policy': 'camera=(), geolocation=(), microphone=(), payment=(), usb=()',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
});

function secureResponse(response, overrides = {}) {
  // Preserve the asset stream and metadata while adding headers to this Worker-generated response.
  const securedResponse = new Response(response.body, response);
  for (const [name, value] of Object.entries(overrides)) {
    securedResponse.headers.set(name, value);
  }
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    securedResponse.headers.set(name, value);
  }
  return securedResponse;
}

function appendVary(headers, value) {
  const values = (headers.get('Vary') || '')
    .split(',')
    .map(item => item.trim())
    .filter(Boolean);
  if (!values.some(item => item.toLowerCase() === value.toLowerCase())) values.push(value);
  return values.join(', ');
}

// Apps served under a subpath, each by its own Worker (service binding).
// They share this origin, so the proxy keeps them inside their own path:
// only their own cookies go in, only cookies scoped to their path come out,
// baseline headers are always enforced and service-worker scope cannot widen.
// The app may set its own CSP; the site CSP applies when it sets none.
const SUBPATH_SERVICES = Object.freeze({
  '/ainjection': { binding: 'AINJECTION', cookiePrefix: 'ainj_' },
});

const SUBPATH_REDIRECTS = Object.freeze({
  '/veripkg': 'https://veripkg.thales-salata.dev/',
  '/vagaxcore': 'https://vagaxcore.thales-salata.dev/',
});

function matchSubpathRedirect(pathname) {
  for (const [prefix, target] of Object.entries(SUBPATH_REDIRECTS)) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) return target;
  }
  return null;
}

function matchSubpathService(pathname) {
  for (const [prefix, service] of Object.entries(SUBPATH_SERVICES)) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) return { prefix, ...service };
  }
  return null;
}

function forwardRequest(request, cookiePrefix) {
  const forwarded = new Request(request);
  forwarded.headers.delete('Authorization');
  if (!cookiePrefix) {
    forwarded.headers.delete('Cookie');
    return forwarded;
  }
  const cookies = (request.headers.get('Cookie') || '')
    .split(';')
    .map(part => part.trim())
    .filter(part => part.startsWith(cookiePrefix));
  if (cookies.length) forwarded.headers.set('Cookie', cookies.join('; '));
  else forwarded.headers.delete('Cookie');
  return forwarded;
}

// Rebuilds a cookie set by a subpath app: only names with the app's prefix pass,
// every Path/Domain attribute it sent is dropped and a single Path for the
// subpath is appended, so no attribute ordering can widen its scope.
function scopeCookieToSubpath(setCookie, prefix, cookiePrefix) {
  if (!cookiePrefix) return null;
  const [pair, ...attributes] = setCookie.split(';').map(part => part.trim());
  const name = pair.split('=')[0];
  if (!name || !name.startsWith(cookiePrefix)) return null;
  const kept = attributes.filter(attribute => !/^(path|domain)\s*(=|$)/i.test(attribute));
  return [pair, ...kept, `Path=${prefix}/`].join('; ');
}

function secureSubpathResponse(response, { prefix, cookiePrefix }) {
  const proxied = new Response(response.body, response);
  const setCookies = proxied.headers.getSetCookie();
  proxied.headers.delete('Set-Cookie');
  for (const cookie of setCookies) {
    const scoped = scopeCookieToSubpath(cookie, prefix, cookiePrefix);
    if (scoped) proxied.headers.append('Set-Cookie', scoped);
  }
  proxied.headers.delete('Service-Worker-Allowed');
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    if (name === 'Content-Security-Policy' && proxied.headers.has(name)) continue;
    proxied.headers.set(name, value);
  }
  return proxied;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    const redirectTarget = matchSubpathRedirect(url.pathname);
    if (redirectTarget) {
      return secureResponse(
        new Response(null, {
          status: 301,
          headers: { Location: redirectTarget },
        }),
      );
    }

    const subpath = matchSubpathService(url.pathname);
    if (subpath) {
      const service = env[subpath.binding];
      if (!service) return secureResponse(new Response('Service unavailable', { status: 503 }));
      const response = await service.fetch(forwardRequest(request, subpath.cookiePrefix));
      return secureSubpathResponse(response, subpath);
    }
    const accept = request.headers.get('Accept') || '';

    if (
      (url.pathname === '/' || url.pathname === '/index.html') &&
      accept.includes('text/markdown')
    ) {
      const mdResponse = await env.ASSETS.fetch(
        new Request(new URL('/index.md', request.url))
      );
      if (mdResponse.ok) {
        return secureResponse(mdResponse, {
          'Content-Type': 'text/markdown; charset=utf-8',
          'Vary': appendVary(mdResponse.headers, 'Accept'),
          'Cache-Control': 'public, max-age=3600',
        });
      }
    }

    const assetResponse = await env.ASSETS.fetch(request);
    return secureResponse(assetResponse);
  },
};
