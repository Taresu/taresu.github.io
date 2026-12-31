// Verificação end-to-end: screenshots desktop/mobile, toggle PT/EN, link do CV.
// Usa a versão de Puppeteer declarada neste projeto.
import { createRequire } from 'module';
import { verifyPhishing } from './test/phishing-browser.mjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const puppeteer = require('puppeteer');

const BASE = process.argv[2] || 'http://localhost:3100';
const outDir = path.join(__dirname, 'temporary screenshots');
fs.mkdirSync(outDir, { recursive: true });

const shot = (page, name) => page.screenshot({ path: path.join(outDir, `${name}.png`) });
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function emulateLanguages(page, languages) {
  await page.evaluateOnNewDocument(browserLanguages => {
    Object.defineProperty(navigator, 'languages', { configurable: true, get: () => browserLanguages });
    Object.defineProperty(navigator, 'language', { configurable: true, get: () => browserLanguages[0] });
  }, languages);
}

async function revealAll(page) {
  await page.evaluate(async () => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    for (let y = 0; y <= document.body.scrollHeight; y += 350) {
      window.scrollTo({ top: y, behavior: 'instant' });
      await sleep(70);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  await sleep(900);
}

async function gotoSection(page, id) {
  await page.evaluate(sel => {
    const el = document.querySelector(sel);
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 80, behavior: 'instant' });
  }, id);
  await sleep(400);
}

const results = {};
results.iconNetworkRequests = [];
results.audioNetworkRequests = [];
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
});

// ── Desktop ──
const page = await browser.newPage();
await emulateLanguages(page, ['pt-BR', 'pt']);
page.on('request', request => {
  const url = request.url();
  if (url.includes('/assets/audio/')) results.audioNetworkRequests.push(url);
  if (/lucide|tabler|iconify|\/icons\//i.test(url) && !url.startsWith(BASE)) {
    results.iconNetworkRequests.push(url);
  }
});
await page.setViewport({ width: 1440, height: 900 });
await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 30000 });
await sleep(1800);
results.slowScanIntro = await page.evaluate(() => {
  const intro = document.querySelector('#scan-intro');
  const sweep = intro?.querySelector('.scan-sweep');
  return {
    visibleAfterInitialRead: Boolean(intro && !intro.hidden && !intro.classList.contains('done')),
    sweepDurationSeconds: sweep ? Number.parseFloat(getComputedStyle(sweep).animationDuration) : 0,
  };
});
await sleep(7200); // completa o scan e a animação de digitação do terminal
await page.evaluate(() => document.querySelector('[data-credential]')?.scrollIntoView({ behavior: 'instant' }));
await page.waitForFunction(
  () => [...document.querySelectorAll('[data-credential-badge]')].every(image => image.complete && image.naturalWidth > 0),
  { timeout: 5000 },
);
await revealAll(page);
await page.evaluate(async () => {
  await Promise.all(
    [...document.querySelectorAll('[data-brand-shield], [data-ascii-portrait] img')].map(image => image.decode()),
  );
});
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
results.profile = await page.evaluate(() => ({
  title: document.title,
  role: document.querySelector('[data-i18n="hero.role"]')?.textContent.trim(),
  terminalMission: document.querySelector('#terminal-body')?.textContent,
  terminalRenderedLines: [...document.querySelectorAll('#terminal-body > div')]
    .map(line => line.textContent.trim())
    .filter(Boolean),
  nerdzAbsent: !document.querySelector('[data-project="nerdz"]') && !/Nerdz/.test(document.body.textContent),
  projectOrder: [...document.querySelectorAll('#projetos article[data-project]')].map(card => card.dataset.project),
  projectGroups: [...document.querySelectorAll('#projetos article[data-project]')].map(card => card.dataset.group),
  projectBadges: Object.fromEntries([...document.querySelectorAll('#projetos article[data-project]')]
    .map(card => [card.dataset.project, card.querySelector('.kind [data-i18n^="proj.badge."]')?.textContent.trim()])),
  projectPrimaryLinks: [...document.querySelectorAll('#projetos article[data-project]')].map(card => {
    const links = [...card.querySelectorAll('[data-project-link]')];
    return {
      name: card.dataset.project,
      count: links.length,
      href: links[0]?.href,
      external: links[0] ? !links[0].href.startsWith(location.origin) : null,
      target: links[0]?.target,
      rel: links[0]?.rel || '',
    };
  }),
  linkedProjects: ['veripkg', 'vagaxcore', 'portal', 'ainjection'].map(name => {
    const card = document.querySelector(`[data-project="${name}"]`);
    const primaryLink = card?.querySelector('[data-project-link]');
    return {
      name,
      isLink: card?.matches('a'),
      isArticle: card?.matches('article'),
      href: primaryLink?.href,
      target: primaryLink?.target,
      rel: primaryLink?.rel,
      keyboardFocusable: primaryLink?.tabIndex === 0,
      nestedAnchorCount: card?.querySelectorAll('a a').length,
    };
  }),
  veripkg: {
    title: document.querySelector('[data-project="veripkg"] h3')?.textContent.trim(),
    summary: document.querySelector('[data-project="veripkg"] dl')?.textContent.replace(/\s+/g, ' ').trim(),
    siteLink: document.querySelector('[data-project="veripkg"] [data-veripkg-link]')?.href,
    siteLabel: document.querySelector('[data-project="veripkg"] [data-veripkg-link]')?.textContent.trim(),
    tags: [...document.querySelectorAll('[data-project="veripkg"] .chip')].map(tag => tag.textContent.trim()),
  },
  vagaxcore: {
    title: document.querySelector('[data-project="vagaxcore"] h3')?.textContent.trim(),
    summary: document.querySelector('[data-project="vagaxcore"] dl')?.textContent.replace(/\s+/g, ' ').trim(),
    siteLink: document.querySelector('[data-project="vagaxcore"] [data-vagaxcore-link]')?.href,
    siteLabel: document.querySelector('[data-project="vagaxcore"] [data-vagaxcore-link]')?.textContent.trim(),
    tags: [...document.querySelectorAll('[data-project="vagaxcore"] .chip')].map(tag => tag.textContent.trim()),
  },
  voip: {
    isLink: document.querySelector('[data-project="voip"]')?.matches('a'),
    visibility: document.querySelector('[data-project="voip"] [data-project-visibility]')?.textContent.trim(),
    summary: document.querySelector('[data-project="voip"] dl')?.textContent.replace(/\s+/g, ' ').trim(),
    tags: [...document.querySelectorAll('[data-project="voip"] .chip')].map(tag => ({
      label: tag.textContent.trim(),
      href: tag.href,
    })),
  },
  projectTags: Object.fromEntries(['portal', 'ainjection', 'tubarao', 'guide2achieve'].map(name => [name,
    [...document.querySelectorAll(`[data-project="${name}"] .chip`)].map(tag => ({
      label: tag.textContent.trim(),
      href: tag.href,
    })),
  ])),
  projectDescriptionWords: Object.fromEntries(['portal', 'ainjection'].map(name => [name,
    document.querySelector(`[data-project="${name}"] dl`)?.textContent.trim().split(/\s+/).length,
  ])),
  vespasChallenge: {
    badgePresent: Boolean(document.querySelector('[data-project="ainjection"] [data-challenge-badge]')),
    playLink: document.querySelector('[data-project="ainjection"] [data-ainjection-link]')?.href,
    playLabel: document.querySelector('[data-project="ainjection"] [data-ainjection-link]')?.textContent.trim(),
    summary: document.querySelector('[data-project="ainjection"] dl')?.textContent.replace(/\s+/g, ' ').trim(),
    role: document.querySelector('[data-project="ainjection"] [data-i18n="proj.ainjection.role"]')?.textContent.trim(),
  },
  shark: {
    link: document.querySelector('[data-project="tubarao"] [data-shark-challenge-link]')?.href,
    label: document.querySelector('[data-project="tubarao"] [data-shark-challenge-link]')?.textContent.trim(),
    role: document.querySelector('[data-project="tubarao"] [data-i18n="proj.tubarao.role"]')?.textContent.trim(),
  },
  guide2achieve: {
    link: document.querySelector('[data-project="guide2achieve"] [data-project-link]')?.href,
    text: document.querySelector('[data-project="guide2achieve"]')?.textContent.replace(/\s+/g, ' '),
  },
  vespasResponsibility: {
    about: document.querySelector('[data-i18n-rich="about.p3"]')?.textContent.trim(),
    role: document.querySelector('[data-i18n="exp.vespasRole"]')?.textContent.trim(),
    alerts: document.querySelector('[data-i18n="exp.ves1"]')?.textContent.trim(),
    labs: document.querySelector('[data-i18n="exp.ves2"]')?.textContent.trim(),
    site: document.querySelector('[data-i18n="exp.ves3"]')?.textContent.trim(),
    siteHref: document.querySelector('[data-vespas-site]')?.href,
  },
  portalLinks: {
    primary: document.querySelector('[data-project="portal"] [data-project-link]')?.href,
    team: document.querySelector('[data-project="portal"] [data-team-link]')?.href,
    teamLabel: document.querySelector('[data-project="portal"] [data-i18n="proj.portal.team"]')?.textContent.trim(),
  },
  portalActionFlow: (() => {
    const card = document.querySelector('[data-project="portal"]');
    const summary = card?.querySelector('dl');
    const actions = card?.querySelector('[data-portal-actions]');
    const firstTag = card?.querySelector('.chip');
    const summaryRect = summary?.getBoundingClientRect();
    const actionsRect = actions?.getBoundingClientRect();
    const tagRect = firstTag?.getBoundingClientRect();
    return {
      afterSummary: Boolean(summaryRect && actionsRect && actionsRect.top >= summaryRect.bottom - 1),
      beforeTags: Boolean(actionsRect && tagRect && actionsRect.bottom <= tagRect.top + 1),
    };
  })(),
  chipLinks: (() => {
    const chips = [...document.querySelectorAll('.chip')];
    return {
      total: chips.length,
      linked: chips.filter(chip => chip.matches('a')).length,
      allSafeExternal: chips.every(chip => chip.matches('a') && chip.href.startsWith('https://') &&
        chip.target === '_blank' && chip.rel.includes('noopener') && chip.rel.includes('noreferrer')),
      nestedInteractive: chips.filter(chip => chip.parentElement?.closest('a')).map(chip => chip.textContent.trim()),
      emptyLabels: chips.filter(chip => !chip.textContent.trim()).length,
    };
  })(),
  tcc: {
    card: Boolean(document.querySelector('[data-project="tcc"]')),
    firstProject: document.querySelector('#projetos article[data-project]')?.dataset.project,
    title: document.querySelector('[data-project="tcc"] h3 [data-i18n="proj.tcc.name"]')?.textContent.trim(),
    era: document.querySelector('[data-project="tcc"] h3 [data-i18n="proj.tcc.era"]')?.textContent.trim(),
    spineTitle: document.querySelector('[data-project-target="tcc"] b')?.textContent.trim(),
    text: document.querySelector('[data-project="tcc"]')?.textContent,
    journeyLink: document.querySelector('[data-project="tcc"] [data-journey-link]')?.href,
    journeyLabel: document.querySelector('[data-project="tcc"] [data-journey-link]')?.textContent.trim(),
    fullTitle: document.querySelector('[data-project="tcc"] [data-i18n="proj.tcc.t"]')?.textContent.trim(),
    sharkInCard: Boolean(document.querySelector('[data-project="tcc"] [data-shark-challenge-link]')),
    aside: document.querySelector('[data-project="tcc"] aside')?.textContent,
    summary: document.querySelector('[data-project="tcc"] dl')?.textContent.replace(/\s+/g, ' ').trim(),
    link: document.querySelector('[data-project="tcc"] [data-tcc-link]')?.href,
    course: {
      href: document.querySelector('[data-project="tcc"] [data-course-link]')?.href,
      target: document.querySelector('[data-project="tcc"] [data-course-link]')?.target,
      rel: document.querySelector('[data-project="tcc"] [data-course-link]')?.rel,
    },
    post: {
      href: document.querySelector('[data-project="tcc"] [data-tcc-post]')?.href,
      target: document.querySelector('[data-project="tcc"] [data-tcc-post]')?.target,
      rel: document.querySelector('[data-project="tcc"] [data-tcc-post]')?.rel,
      label: document.querySelector('[data-project="tcc"] [data-i18n="proj.tcc.post"]')?.textContent.trim(),
    },
  },
  experienceGroups: Object.fromEntries(['possamai', 'vespas', 'utfpr', 'cmc', 'volkswagen'].map(employer => {
    const group = document.querySelector(`[data-employer-group="${employer}"]`);
    return [employer, {
      present: Boolean(group),
      employer: group?.querySelector('[data-employer-name]')?.textContent.trim(),
      text: group?.textContent,
      roles: [...(group?.querySelectorAll('[data-experience-role]') || [])]
        .map(role => role.querySelector('[data-role-title]')?.textContent.trim()),
      logoCount: group?.querySelectorAll('.employer-logo').length || 0,
    }];
  })),
  assistantWebmasterCount: [...document.querySelectorAll('#experiencia [data-experience-role]')].filter(role =>
    /Assistant Webmaster/i.test(role.textContent)
  ).length,
  cmcRole: document.querySelector('[data-i18n="exp.cmcRole"]')?.textContent.trim(),
  possamaiLink: document.querySelector('[data-employer-group="possamai"] [data-org-primary-name]')?.href,
  heroActions: [...(document.querySelector('[data-hero-journey]')?.parentElement.children || [])]
    .map(el => el.matches('[data-hero-journey]') ? 'journey' : el.matches('#cv-link') ? 'cv' : el.getAttribute('href') === '#projetos' ? 'projects' : null)
    .filter(Boolean),
  heroPrimary: document.querySelector('[data-hero-journey].btn-primary') ? 'journey' : document.querySelector('#cv-link.btn-primary') ? 'cv' : null,
  heroJourneyOutlined: Boolean(document.querySelector('[data-hero-journey].btn-ghost.border-terminal\\/60')),
  heroJourney: {
    href: document.querySelector('[data-hero-journey]')?.href,
    label: document.querySelector('[data-hero-journey] [data-i18n="hero.journey"]')?.textContent.trim(),
  },
  firstExperience: document.querySelector('#experiencia article')?.dataset.employerGroup,
  precoAfiado: {
    secondProject: document.querySelectorAll('#projetos article[data-project]')[1]?.dataset.project,
    link: document.querySelector('[data-project="precoafiado"] [data-project-link]')?.href,
    target: document.querySelector('[data-project="precoafiado"] [data-project-link]')?.target,
    rel: document.querySelector('[data-project="precoafiado"] [data-project-link]')?.rel,
    role: document.querySelector('[data-project="precoafiado"] [data-i18n="proj.precoafiado.role"]')?.textContent.trim(),
  },
  organizationsStat: {
    groups: document.querySelectorAll('#experiencia [data-employer-group]').length,
  },
  yearsStat: {
    value: document.querySelector('[data-i18n="about.stat3"]')?.previousElementSibling?.textContent.trim(),
    label: document.querySelector('[data-i18n="about.stat3"]')?.textContent.trim(),
  },
  skills: document.querySelector('#skills')?.textContent,
  lineIcons: [...document.querySelectorAll('svg.line-icon')].map(icon => ({
    name: icon.dataset.icon,
    context: icon.dataset.iconContext,
    ariaHidden: icon.getAttribute('aria-hidden'),
    focusable: icon.getAttribute('focusable'),
    href: icon.querySelector('use')?.getAttribute('href'),
  })),
  iconMap: [...document.querySelectorAll('svg.line-icon')]
    .map(icon => `${icon.dataset.iconContext}:${icon.dataset.icon}`)
    .sort()
    .join('|'),
  projectIcons: [...document.querySelectorAll('svg.line-icon[data-icon-context="project"]')].map(icon => ({
    project: icon.closest('[data-project]')?.dataset.project,
    name: icon.dataset.icon,
    href: icon.querySelector('use')?.getAttribute('href'),
  })),
  skillPrompts: [...document.querySelectorAll('#skills > div > .grid > div > h3')].map(heading => heading.textContent.trim()),
  spriteSymbols: [...document.querySelectorAll('#line-icon-sprite symbol')].map(symbol => symbol.id),
  aiSkillGroup: (() => {
    const group = document.querySelector('[data-skill-group="ai"]');
    const grid = group?.parentElement;
    const heading = group?.querySelector('h3');
    const groupBounds = group?.getBoundingClientRect();
    const gridBounds = grid?.getBoundingClientRect();
    const headingBounds = heading?.getBoundingClientRect();
    return {
      title: heading?.textContent.trim(),
      spansGrid: Boolean(groupBounds && gridBounds && Math.abs(groupBounds.width - gridBounds.width) < 1),
      headingCentered: Boolean(groupBounds && headingBounds &&
        Math.abs((headingBounds.left + headingBounds.width / 2) - (groupBounds.left + groupBounds.width / 2)) < 1),
    };
  })(),
  credentials: [...document.querySelectorAll('[data-credential-link]')].map(link => ({
    title: link.closest('[data-credential]')?.querySelector('h4')?.textContent.trim(),
    meta: link.closest('[data-credential]')?.querySelector('p.font-mono')?.textContent.trim(),
    href: link.href,
    target: link.target,
    rel: link.rel,
    badge: link.closest('[data-credential]')?.querySelector('[data-credential-badge]')?.src,
    badgeLoaded: Boolean(link.closest('[data-credential]')?.querySelector('[data-credential-badge]')?.complete && link.closest('[data-credential]')?.querySelector('[data-credential-badge]')?.naturalWidth),
    badgeAlt: link.closest('[data-credential]')?.querySelector('[data-credential-badge]')?.alt,
    cardIsLink: link.matches('[data-credential]'),
    keyboardFocusable: link.tabIndex === 0,
    nestedLinkCount: link.querySelectorAll('a').length,
    lineIconCount: link.querySelectorAll('.line-icon').length,
  })),
  credentialGroups: {
    cisco: Boolean(document.querySelector('[data-credential-group="cisco"]')),
    technical: Boolean(document.querySelector('[data-credential-group="technical"]')),
    professional: Boolean(document.querySelector('[data-credential-group="professional"]')),
    softSkillsHeadingAbsent: ![...document.querySelectorAll('#skills h3, #skills h4')]
      .some(heading => /^soft skills$/i.test(heading.textContent.trim())),
    repeatedVerificationLabels: document.querySelectorAll('[data-i18n="credentials.verified"]').length,
    verificationNote: document.querySelector('[data-i18n="credentials.verificationNote"]')?.textContent.trim(),
  },
  additionalCredentials: [...document.querySelectorAll('[data-compact-credential]')].map(card => ({
    group: card.closest('[data-credential-group]')?.dataset.credentialGroup,
    title: card.querySelector('[data-credential-title]')?.textContent.trim(),
    href: card.href,
    target: card.target,
    rel: card.rel,
    cardIsLink: card.matches('a'),
    keyboardFocusable: card.tabIndex === 0,
    nestedLinkCount: card.querySelectorAll('a').length,
    icon: card.querySelector('.line-icon')?.dataset.icon,
  })),
  employerLogos: [...document.querySelectorAll('#experiencia article img.employer-logo')].map(img => ({
    src: img.getAttribute('src'),
    alt: img.alt,
    bg: img.dataset.logoBg,
  })),
  brandShields: [...document.querySelectorAll('[data-brand-shield]')].map(image => {
    const bounds = image.getBoundingClientRect();
    return {
      context: image.dataset.brandShield,
      src: image.getAttribute('src'),
      alt: image.alt,
      ariaHidden: image.getAttribute('aria-hidden'),
      naturalWidth: image.naturalWidth,
      width: bounds.width,
      height: bounds.height,
    };
  }),
  asciiPortrait: (() => {
    const figure = document.querySelector('[data-ascii-portrait]');
    const image = figure?.querySelector('img');
    const bounds = image?.getBoundingClientRect();
    return {
      present: Boolean(figure && image),
      src: image?.getAttribute('src'),
      alt: image?.alt,
      naturalWidth: image?.naturalWidth,
      naturalHeight: image?.naturalHeight,
      width: bounds?.width,
      height: bounds?.height,
      objectFit: image ? getComputedStyle(image).objectFit : null,
      title: figure?.querySelector('[data-i18n="about.asciiTitle"]')?.textContent.trim(),
      caption: figure?.querySelector('[data-i18n="about.asciiCaption"]')?.textContent.trim(),
    };
  })(),
  organizationNetworks: [...document.querySelectorAll('[data-org-network]')].map(network => ({
    organization: network.dataset.orgNetwork,
    logoHref: network.querySelector('[data-org-primary-logo]')?.href,
    nameHref: network.closest('article')?.querySelector('[data-org-primary-name]')?.href,
    logoTarget: network.querySelector('[data-org-primary-logo]')?.target,
    logoRel: network.querySelector('[data-org-primary-logo]')?.rel,
    hasToggle: Boolean(network.querySelector('[data-org-toggle]')),
    toggleExpanded: network.querySelector('[data-org-toggle]')?.getAttribute('aria-expanded'),
    branchesHidden: network.querySelector('[data-org-branches]')?.getAttribute('aria-hidden'),
    links: [...network.querySelectorAll('[data-org-link]')].map(link => ({
      label: link.querySelector('span:first-child')?.textContent.trim(),
      href: link.href,
      target: link.target,
      rel: link.rel,
      kind: link.dataset.orgLink,
    })),
  })),
  projectAnchorIds: ['portal', 'ainjection', 'voip'].map(project =>
    document.querySelector(`[data-project="${project}"]`)?.id,
  ),
  contactIcons: [...document.querySelectorAll('[data-contact]')].map(control => ({
    channel: control.dataset.contact,
    name: control.querySelector('.line-icon')?.dataset.icon,
    visibleText: control.textContent.trim(),
  })),
  contactAlignment: (() => {
    const tops = [...document.querySelectorAll('#contato [data-contact]')]
      .map(control => control.getBoundingClientRect().top);
    const heights = [...document.querySelectorAll('#contato [data-contact]')]
      .map(control => control.getBoundingClientRect().height);
    return {
      topSpread: tops.length ? Math.max(...tops) - Math.min(...tops) : null,
      heightSpread: heights.length ? Math.max(...heights) - Math.min(...heights) : null,
    };
  })(),
  linkedinAvailability: (() => {
    const status = document.querySelector('[data-linkedin-availability]');
    const description = document.querySelector('[data-i18n="contact.sub"]');
    const statusRect = status?.getBoundingClientRect();
    const descriptionRect = description?.getBoundingClientRect();
    return {
      text: status?.textContent.trim(),
      position: status ? getComputedStyle(status).position : null,
      descriptionGap: statusRect && descriptionRect ? statusRect.top - descriptionRect.bottom : null,
    };
  })(),
  discordCopy: (() => {
    const control = document.querySelector('[data-discord-copy]');
    return {
      present: Boolean(control),
      isButton: control?.matches('button'),
      value: control?.dataset.copyValue,
      ariaLabel: control?.getAttribute('aria-label'),
      guide: document.querySelector('[data-discord-guide]')?.textContent.trim(),
      openHref: document.querySelector('[data-discord-open]')?.href,
      openTarget: document.querySelector('[data-discord-open]')?.target,
      openRel: document.querySelector('[data-discord-open]')?.rel,
    };
  })(),
  reconGraph: {
    canvasPresent: Boolean(document.querySelector('#recon-graph')),
    canvasAriaHidden: document.querySelector('#recon-graph')?.getAttribute('aria-hidden'),
    netgraphPresent: Boolean(document.querySelector('.netgraph')),
    // The attack-graph layers must not introduce any sprite icon references,
    // so the 18-instance / 16-symbol icon budget below stays exact.
    graphUseRefs: document.querySelectorAll('#recon-graph use, .netgraph use').length,
    graphLineIcons: document.querySelectorAll('#recon-graph .line-icon, .netgraph .line-icon').length,
    skillHubs: document.querySelectorAll('[data-skill-hub]').length,
    edgeCount: document.querySelectorAll('.netgraph .net-edge').length,
    nodeCount: document.querySelectorAll('.netgraph .net-node').length,
    relationCount: document.querySelectorAll('.netgraph .relation-edge').length,
    relationsByStrength: Object.fromEntries(['strong', 'medium', 'weak'].map(strength => [
      strength,
      document.querySelectorAll(`.netgraph .relation-edge[data-strength="${strength}"]`).length,
    ])),
    relationEndpointsValid: [...document.querySelectorAll('.netgraph .relation-edge')].every(edge => {
      const [from, to] = edge.dataset.relation?.split(':') || [];
      return from && to && document.querySelectorAll(`[data-skill="${from}"]`).length === 1 &&
        document.querySelectorAll(`[data-skill="${to}"]`).length === 1;
    }),
    relationKeysUnique: (() => {
      const keys = [...document.querySelectorAll('.netgraph .relation-edge')].map(edge => edge.dataset.relation);
      return new Set(keys).size === keys.length;
    })(),
    defaultStrengthOpacity: Object.fromEntries(['strong', 'medium', 'weak'].map(strength => {
      const edge = document.querySelector(`.netgraph .relation-edge[data-strength="${strength}"]`);
      return [strength, edge ? Number.parseFloat(getComputedStyle(edge).opacity) : null];
    })),
    legend: [...document.querySelectorAll('[data-skill-legend] [data-strength]')].map(item => ({
      strength: item.dataset.strength,
      label: item.textContent.trim(),
    })),
    legendTitle: document.querySelector('[data-skill-legend-title]')?.textContent.trim(),
    rightHubIconGaps: ['2', '4'].map(id => {
      const node = document.querySelector(`.net-node[data-hub-id="${id}"]`);
      const icon = document.querySelector(`[data-skill-hub="${id}"] .line-icon--skill`);
      if (!node || !icon) return null;
      return icon.getBoundingClientRect().left - node.getBoundingClientRect().right;
    }),
    aiBackboneOffset: (() => {
      const node = document.querySelector('.net-node[data-hub-id="5"]');
      const label = document.querySelector('[data-skill-group="ai"] [data-i18n="skills.g5"]');
      if (!node || !label) return null;
      const nodeRect = node.getBoundingClientRect();
      const labelRect = label.getBoundingClientRect();
      return Math.abs(
        (nodeRect.left + nodeRect.width / 2) - (labelRect.left + labelRect.width / 2)
      );
    })(),
    aiSatelliteCount: document.querySelectorAll('.netgraph .net-ai-satellite').length,
    aiSatelliteEdgeCount: document.querySelectorAll('.netgraph .net-ai-edge').length,
    reticlePresent: Boolean(document.querySelector('#reticle')),
  },
}));
const expandAmbientPlayer = page => page.evaluate(() => {
  const player = document.querySelector('[data-ambient-player]');
  if (player?.dataset.collapsed === 'true') player.querySelector('[data-audio-toggle]')?.click();
});
results.audioPlayerInitial = await page.evaluate(() => {
  const player = document.querySelector('[data-ambient-player]');
  const audio = player?.querySelector('audio');
  const play = player?.querySelector('[data-audio-play]');
  const progress = player?.querySelector('[data-audio-progress]');
  const volume = player?.querySelector('[data-audio-volume]');
  const credit = player?.querySelector('[data-audio-credit]');
  const toggle = player?.querySelector('[data-audio-toggle]');
  const toggleRect = toggle?.getBoundingClientRect();
  return {
    present: Boolean(player),
    collapsed: player?.dataset.collapsed === 'true',
    toggleVisible: Boolean(toggleRect && toggleRect.width >= 40 && toggleRect.height >= 40),
    toggleLabel: toggle?.getAttribute('aria-label'),
    state: player?.dataset.state,
    src: audio?.getAttribute('src'),
    preload: audio?.preload,
    loop: audio?.loop,
    paused: audio?.paused,
    playLabel: play?.getAttribute('aria-label'),
    progressLabel: progress?.getAttribute('aria-label'),
    volumeLabel: volume?.getAttribute('aria-label'),
    creditHref: credit?.href,
    creditTarget: credit?.target,
    creditRel: credit?.rel,
    title: player?.querySelector('.ambient-player__title')?.textContent.trim(),
    scene: player?.dataset.scene,
    audioMode: player?.dataset.audioMode,
    cueCount: player?.dataset.cueCount,
    visualizer: player?.dataset.visualizer,
    sceneLabel: player?.querySelector('[data-audio-scene]')?.textContent.trim(),
  };
});
await shot(page, 'desktop-01-hero-pt');

results.discordCopyInteraction = await page.evaluate(async () => {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText: async value => { window.__discordCopied = value; } },
  });
  const control = document.querySelector('[data-discord-copy]');
  control?.click();
  await new Promise(resolve => setTimeout(resolve, 50));
  return {
    copied: window.__discordCopied,
    state: control?.dataset.copyState,
    feedback: control?.querySelector('[data-copy-feedback]')?.textContent.trim(),
  };
});

// Organization mini-graphs: pointer, keyboard toggle and Escape all expose the same state.
if (await page.$('[data-org-network="vespas"]')) {
  await gotoSection(page, '[data-org-network="vespas"]');
}
if (await page.$('[data-org-network="vespas"] [data-org-primary-logo]')) {
  await page.hover('[data-org-network="vespas"] [data-org-primary-logo]');
  await sleep(220);
}
results.desktopOrgHover = await page.evaluate(() => {
  const network = document.querySelector('[data-org-network="vespas"]');
  const branches = network?.querySelector('[data-org-branches]');
  return {
    present: Boolean(network),
    open: network?.dataset.open === 'true',
    branchesVisible: branches?.getAttribute('aria-hidden') === 'false' &&
      branches && getComputedStyle(branches).visibility === 'visible',
  };
});
if (results.desktopOrgHover.present) await shot(page, 'desktop-02-experiencia-vespas-network-pt');
await page.keyboard.press('Escape');
results.desktopOrgEscapeClosed = await page.evaluate(() =>
  document.querySelector('[data-org-network="vespas"]')?.dataset.open === 'false',
);
if (await page.$('[data-org-network="vespas"] [data-org-toggle]')) {
  await page.focus('[data-org-network="vespas"] [data-org-toggle]');
  await page.keyboard.press('Enter');
  await sleep(80);
}
results.desktopOrgKeyboard = await page.evaluate(() => {
  const network = document.querySelector('[data-org-network="vespas"]');
  const toggle = network?.querySelector('[data-org-toggle]');
  return {
    open: network?.dataset.open === 'true',
    expanded: toggle?.getAttribute('aria-expanded'),
  };
});
await page.keyboard.press('Escape');
if (await page.$('[data-org-network="vespas"] [data-org-toggle]')) {
  await page.click('[data-org-network="vespas"] [data-org-toggle]');
  await page.hover('[data-org-network="vespas"] [data-org-link="project"]');
  await sleep(100);
}
results.desktopOrgPinned = await page.evaluate(() => {
  const network = document.querySelector('[data-org-network="vespas"]');
  const branches = network?.querySelector('[data-org-branches]');
  return {
    open: network?.dataset.open,
    pinned: network?.dataset.pinned,
    linksInteractive: branches?.getAttribute('aria-hidden') === 'false' && !branches?.inert,
  };
});
await page.keyboard.press('Escape');

await revealAll(page);
await gotoSection(page, '#skills');
if (await page.$('[data-skill="prisma-cloud"]')) {
  await page.hover('[data-skill="prisma-cloud"]');
}
results.skillRelation = await page.evaluate(() => {
  const source = document.querySelector('[data-skill="prisma-cloud"]');
  const target = document.querySelector('[data-skill="aws"]');
  const edge = document.querySelector('[data-relation="prisma-cloud:aws"]');
  if (!source || !target || !edge) return { present: false };

  const sourceRect = source.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();
  const matrix = edge.getScreenCTM();
  const pointAt = length => {
    const point = edge.getPointAtLength(length);
    return new DOMPoint(point.x, point.y).matrixTransform(matrix);
  };
  const distanceToRect = (point, rect) => Math.hypot(
    Math.max(rect.left - point.x, 0, point.x - rect.right),
    Math.max(rect.top - point.y, 0, point.y - rect.bottom),
  );
  const start = pointAt(0);
  const end = pointAt(edge.getTotalLength());

  return {
    present: true,
    sourceActive: source.classList.contains('skill-active'),
    targetRelated: target.classList.contains('skill-related'),
    edgeHot: edge.classList.contains('hot'),
    connectsSource: distanceToRect(start, sourceRect) < 2,
    connectsTarget: distanceToRect(end, targetRect) < 2,
  };
});
await page.hover('[data-skill="mcp"]');
results.aiClusterInteraction = await page.evaluate(() => ({
  satellitePresent: Boolean(document.querySelector('[data-ai-satellite="mcp"]')),
  satelliteHot: document.querySelector('[data-ai-satellite="mcp"]')?.classList.contains('hot'),
  edgeHot: document.querySelector('[data-ai-edge="mcp"]')?.classList.contains('hot'),
}));
if (await page.$('[data-skill="kali-linux"]')) {
  await page.hover('[data-skill="kali-linux"]');
}
results.kaliRelations = await page.evaluate(() => ({
  edgeCount: document.querySelectorAll('.relation-edge.hot').length,
  relatedCount: document.querySelectorAll('.chip.skill-related').length,
  strengths: [...document.querySelectorAll('.relation-edge.hot')].map(edge => edge.dataset.strength),
}));
await page.focus('[data-skill="owasp-top-10"]');
results.owaspRelations = await page.evaluate(() => ({
  sourceActive: document.querySelector('[data-skill="owasp-top-10"]')?.classList.contains('skill-active'),
  edgeStrengths: [...document.querySelectorAll('.relation-edge.hot')].map(edge => edge.dataset.strength).sort(),
  relatedTags: [...document.querySelectorAll('.chip.skill-related')].map(tag => ({
    skill: tag.dataset.skill,
    strength: tag.dataset.relatedStrength,
  })).sort((a, b) => a.skill.localeCompare(b.skill)),
}));
await page.mouse.move(0, 0);
for (const [id, name] of [['#sobre', 'sobre'], ['#experiencia', 'experiencia'], ['#projetos', 'projetos'], ['#skills', 'skills'], ['#contato', 'contato']]) {
  await gotoSection(page, id);
  await shot(page, `desktop-02-${name}-pt`);
}
await gotoSection(page, '[data-ascii-portrait]');
await shot(page, 'desktop-02-ascii-portrait-pt');
await gotoSection(page, '[data-employer-group="volkswagen"]');
await shot(page, 'desktop-02-experiencia-volkswagen-pt');
await gotoSection(page, '[data-project="portal"]');
await shot(page, 'desktop-02-projeto-portal-pt');
await gotoSection(page, '[data-credential-group="technical"]');
await shot(page, 'desktop-02-credentials-technical-pt');
await gotoSection(page, '[data-credential-group="technical"]');
await shot(page, 'desktop-02-credentials-professional-pt');

// ── Toggle EN ──
await page.evaluate(() => { window.scrollTo({ top: 0, behavior: 'instant' }); });
await page.click('#lang-en');
await sleep(300);
results.en = await page.evaluate(() => ({
  htmlLang: document.documentElement.lang,
  heroRole: document.querySelector('[data-i18n="hero.role"]').textContent.trim(),
  seo: {
    title: document.title,
    description: document.querySelector('meta[name="description"]')?.content,
    projectsHeading: document.querySelector('[data-i18n="proj.title"]')?.textContent.trim(),
  },
  audioLabels: (() => {
    const player = document.querySelector('[data-ambient-player]');
    return {
      player: player?.getAttribute('aria-label'),
      play: player?.querySelector('[data-audio-play]')?.getAttribute('aria-label'),
      progress: player?.querySelector('[data-audio-progress]')?.getAttribute('aria-label'),
      volume: player?.querySelector('[data-audio-volume]')?.getAttribute('aria-label'),
      mute: player?.querySelector('[data-audio-mute]')?.getAttribute('aria-label'),
      status: player?.querySelector('[data-audio-status]')?.textContent.trim(),
      sceneLabel: player?.querySelector('[data-audio-scene]')?.textContent.trim(),
    };
  })(),
  terminalRenderedLines: [...document.querySelectorAll('#terminal-body > div')]
    .map(line => line.textContent.trim())
    .filter(Boolean),
  aboutTitle: document.querySelector('[data-i18n="about.title"]').textContent.trim(),
  asciiPortrait: {
    title: document.querySelector('[data-i18n="about.asciiTitle"]')?.textContent.trim(),
    caption: document.querySelector('[data-i18n="about.asciiCaption"]')?.textContent.trim(),
    alt: document.querySelector('[data-ascii-portrait] img')?.alt,
  },
  contactTitle: document.querySelector('[data-i18n="contact.title"]').textContent.trim(),
  tcc: document.querySelector('[data-project="tcc"]')?.textContent,
  credentials: document.querySelector('[data-credentials]')?.textContent,
  veripkg: document.querySelector('[data-project="veripkg"]')?.textContent,
  vagaxcore: document.querySelector('[data-project="vagaxcore"]')?.textContent,
  voip: document.querySelector('[data-project="voip"]')?.textContent,
  ainjection: document.querySelector('[data-project="ainjection"]')?.textContent,
  tubarao: document.querySelector('[data-project="tubarao"]')?.textContent,
  guide2achieve: document.querySelector('[data-project="guide2achieve"]')?.textContent,
  badges: [...document.querySelectorAll('#projetos [data-i18n^="proj.badge."]')].map(badge => badge.textContent.trim()),
  vespasResponsibility: {
    about: document.querySelector('[data-i18n-rich="about.p3"]')?.textContent.trim(),
    role: document.querySelector('[data-i18n="exp.vespasRole"]')?.textContent.trim(),
    alerts: document.querySelector('[data-i18n="exp.ves1"]')?.textContent.trim(),
    labs: document.querySelector('[data-i18n="exp.ves2"]')?.textContent.trim(),
    site: document.querySelector('[data-i18n="exp.ves3"]')?.textContent.trim(),
    siteHref: document.querySelector('[data-vespas-site]')?.href,
  },
  organizationNetworkLabels: Object.fromEntries(
    [...document.querySelectorAll('[data-org-network]')].map(network => [
      network.dataset.orgNetwork,
      [...network.querySelectorAll('[data-org-link]')]
        .map(link => link.querySelector('span:first-child')?.textContent.trim()),
    ]),
  ),
  appliedAiHeading: document.querySelector('[data-skill-group="ai"] h3')?.textContent.trim(),
  relationshipLegend: [...document.querySelectorAll('[data-skill-legend] [data-strength]')]
    .map(item => item.textContent.trim()),
  relationshipLegendTitle: document.querySelector('[data-skill-legend-title]')?.textContent.trim(),
  cmcRole: document.querySelector('[data-i18n="exp.cmcRole"]')?.textContent.trim(),
  cmcEmployer: document.querySelector('[data-i18n="exp.cmcEmployer"]')?.textContent.trim(),
  cmcLogoAlt: document.querySelector('#experiencia img[src*="camara-curitiba"]')?.alt,
  vwItRole: document.querySelector('[data-i18n="exp.vwtiRole"]')?.textContent.trim(),
  discordGuide: document.querySelector('[data-i18n="contact.discordGuide"]')?.textContent.trim(),
  linkedinAvailability: document.querySelector('[data-linkedin-availability]')?.textContent.trim(),
  experienceDates: Object.fromEntries(
    [...document.querySelectorAll('[data-experience-date]')].map(label => [label.dataset.experienceDate, label.textContent.trim()]),
  ),
  localizedAriaLabels: Object.fromEntries(
    [...document.querySelectorAll('[data-i18n-aria-label]')]
      .map(element => [element.dataset.i18nAriaLabel, element.getAttribute('aria-label')]),
  ),
  multiagentSkill: document.querySelector('[data-skill="multiagent"]')?.textContent.trim(),
  additionalCredentialTitles: [...document.querySelectorAll('[data-compact-credential] [data-credential-title]')]
    .map(title => title.textContent.trim()),
  credentialVerificationNote: document.querySelector('[data-i18n="credentials.verificationNote"]')?.textContent.trim(),
  saved: localStorage.getItem('lang'),
  untranslated: [...document.querySelectorAll('[data-i18n]')].filter(el => !el.textContent.trim()).length,
  iconMap: [...document.querySelectorAll('svg.line-icon')]
    .map(icon => `${icon.dataset.iconContext}:${icon.dataset.icon}`)
    .sort()
    .join('|'),
}));
await shot(page, 'desktop-03-hero-en');
await gotoSection(page, '#experiencia');
await shot(page, 'desktop-04-experiencia-en');
await gotoSection(page, '#contato');
await shot(page, 'desktop-05-contato-en');

// volta para PT e confere persistência
await page.reload({ waitUntil: 'domcontentloaded' });
await sleep(250);
results.reloadScanIntro = await page.evaluate(() => {
  const intro = document.querySelector('#scan-intro');
  return Boolean(intro && !intro.hidden && !intro.classList.contains('done'));
});
await page.waitForNetworkIdle();
results.persistedAfterReload = await page.evaluate(() => localStorage.getItem('lang'));
results.englishReloadChipLinks = await page.evaluate(() => {
  const chips = [...document.querySelectorAll('.chip')];
  return { total: chips.length, linked: chips.filter(chip => chip.matches('a')).length };
});
await page.evaluate(() => localStorage.removeItem('lang'));

// ── First-visit language detection and explicit-choice precedence ──
const localePage = await browser.newPage();
await emulateLanguages(localePage, ['en-US', 'en']);
await localePage.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 30000 });
await sleep(250);
results.localeSelection = {
  firstVisit: await localePage.evaluate(() => document.documentElement.lang),
};
await localePage.evaluate(() => localStorage.setItem('lang', 'pt'));
await localePage.reload({ waitUntil: 'domcontentloaded' });
await sleep(250);
results.localeSelection.savedPreference = await localePage.evaluate(() => document.documentElement.lang);
// A ?lang= link wins for the visit without overwriting the saved choice; the toggle then drops it from the URL.
await localePage.goto(`${BASE}/?lang=en`, { waitUntil: 'domcontentloaded' });
await sleep(250);
results.localeSelection.linkParam = await localePage.evaluate(() => ({
  lang: document.documentElement.lang,
  saved: localStorage.getItem('lang'),
}));
await localePage.click('#lang-pt');
await sleep(150);
results.localeSelection.linkParam.afterToggle = await localePage.evaluate(() => ({ lang: document.documentElement.lang, search: location.search }));
await localePage.goto(`${BASE}/phishing/?lang=en`, { waitUntil: 'domcontentloaded' });
await sleep(250);
results.localeSelection.phishingParam = await localePage.evaluate(() => document.documentElement.lang);
await localePage.evaluate(() => localStorage.removeItem('lang'));
await localePage.close();

// ── Ambient player: opt-in playback, persistence and background behavior ──
const audioPage = await browser.newPage();
await audioPage.setViewport({ width: 1440, height: 900 });
await emulateLanguages(audioPage, ['pt-BR', 'pt']);
const audioResponses = [];
audioPage.on('response', response => {
  if (response.url().includes('/assets/audio/')) {
    audioResponses.push({ status: response.status(), type: response.headers()['content-type'] });
  }
});
await audioPage.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 30000 });
await sleep(250);
const requestsBeforePlay = audioResponses.length;
await audioPage.keyboard.press('Escape');
await sleep(700);
await expandAmbientPlayer(audioPage);
if (await audioPage.$('[data-audio-play]')) await audioPage.click('[data-audio-play]');
const started = await audioPage.waitForFunction(
  () => {
    const audio = document.querySelector('[data-ambient-audio]');
    return audio && !audio.paused && audio.readyState >= 2;
  },
  { timeout: 5000 },
).then(() => true).catch(() => false);
if (started) {
  // enhanced mode detection
  const enhancedMode = await audioPage.evaluate(() =>
    document.querySelector('[data-ambient-player]')?.dataset.audioMode
  );

  // scene change
  const timeBeforeScene = await audioPage.evaluate(() =>
    document.querySelector('[data-ambient-audio]')?.currentTime
  );
  await gotoSection(audioPage, '#projetos');
  await audioPage.waitForFunction(
    () => document.querySelector('[data-ambient-player]')?.dataset.scene === 'projetos',
    { timeout: 3000 }
  ).catch(() => {});
  const projectScene = await audioPage.evaluate(() => ({
    scene: document.querySelector('[data-ambient-player]')?.dataset.scene,
    label: document.querySelector('[data-audio-scene]')?.textContent.trim(),
    time: document.querySelector('[data-ambient-audio]')?.currentTime,
  }));

  // cue cooldown — wait >800ms to ensure the initial top motif cooldown has expired
  await sleep(1000);
  const cueCountBefore = await audioPage.$eval('[data-ambient-player]', node => Number(node.dataset.cueCount));
  await audioPage.hover('[data-project-target="tcc"]');
  await sleep(50);
  const firstCueCount = await audioPage.$eval('[data-ambient-player]', node => Number(node.dataset.cueCount));
  await audioPage.hover('[data-project-target="veripkg"]');
  await sleep(50);
  const cooledCueCount = await audioPage.$eval('[data-ambient-player]', node => Number(node.dataset.cueCount));
  await sleep(850);
  await gotoSection(audioPage, '#skills');
  await audioPage.hover('[data-skill-hub="1"]');
  await sleep(50);
  const skillCueCount = await audioPage.$eval('[data-ambient-player]', node => Number(node.dataset.cueCount));

  results.audioReactive = {
    enhancedMode,
    projectScene,
    timeBeforeScene,
    cueCountBefore,
    firstCueCount,
    cooledCueCount,
    skillCueCount,
  };

  await audioPage.evaluate(() => {
    const audio = document.querySelector('[data-ambient-audio]');
    const progress = document.querySelector('[data-audio-progress]');
    const volume = document.querySelector('[data-audio-volume]');
    volume.value = '0.4';
    volume.dispatchEvent(new Event('input', { bubbles: true }));
    progress.value = String(Math.min(1, audio.duration / 2));
    progress.dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('[data-audio-mute]').click();
  });
  await audioPage.waitForFunction(() => {
    const audio = document.querySelector('[data-ambient-audio]');
    const progress = document.querySelector('[data-audio-progress]');
    return audio?.currentTime >= 0.5 && Number(progress?.value) >= 0.5;
  }, { timeout: 2000 }).catch(() => {});
}
const playingState = await audioPage.evaluate(() => {
  const player = document.querySelector('[data-ambient-player]');
  const audio = document.querySelector('[data-ambient-audio]');
  return {
    state: player?.dataset.state,
    volume: audio?.volume,
    muted: audio?.muted,
    progress: Number(document.querySelector('[data-audio-progress]')?.value),
    current: document.querySelector('[data-audio-current]')?.textContent.trim(),
  };
});
if (started) {
  await audioPage.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await sleep(100);
}
const pausedWhenHidden = await audioPage.evaluate(() => ({
  paused: document.querySelector('[data-ambient-audio]')?.paused,
  state: document.querySelector('[data-ambient-player]')?.dataset.state,
}));
if (started) {
  await audioPage.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await sleep(100);
}
const stayedPausedWhenVisible = await audioPage.evaluate(() =>
  document.querySelector('[data-ambient-audio]')?.paused,
);
await audioPage.reload({ waitUntil: 'domcontentloaded' });
await sleep(250);
const restored = await audioPage.evaluate(() => {
  const player = document.querySelector('[data-ambient-player]');
  const audio = document.querySelector('[data-ambient-audio]');
  return {
    state: player?.dataset.state,
    paused: audio?.paused,
    volume: audio?.volume,
    muted: audio?.muted,
    storedVolume: localStorage.getItem('ambient-volume'),
    storedMuted: localStorage.getItem('ambient-muted'),
  };
});
results.audioInteraction = {
  requestsBeforePlay,
  started,
  playingState,
  pausedWhenHidden,
  stayedPausedWhenVisible,
  restored,
  responses: audioResponses,
};
await audioPage.evaluate(() => {
  localStorage.removeItem('ambient-volume');
  localStorage.removeItem('ambient-muted');
});

// fallback page (AudioContext disabled)
const fallbackPage = await browser.newPage();
await emulateLanguages(fallbackPage, ['pt-BR', 'pt']);
await fallbackPage.evaluateOnNewDocument(() => {
  // Safe: defineProperty stubs are well-known browser API patterns, no arbitrary code execution
  Object.defineProperty(window, 'AudioContext', { configurable: true, value: undefined });
  Object.defineProperty(window, 'webkitAudioContext', { configurable: true, value: undefined });
});
await fallbackPage.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 30000 });
await sleep(250);
await fallbackPage.keyboard.press('Escape');
await sleep(700);
await expandAmbientPlayer(fallbackPage);
if (await fallbackPage.$('[data-audio-play]')) await fallbackPage.click('[data-audio-play]');
const fallbackStarted = await fallbackPage.waitForFunction(
  () => {
    const audio = document.querySelector('[data-ambient-audio]');
    return audio && !audio.paused && audio.readyState >= 2;
  },
  { timeout: 5000 },
).then(() => true).catch(() => false);
const fallbackState = await fallbackPage.evaluate(() => ({
  started: !document.querySelector('[data-ambient-audio]')?.paused,
  audioMode: document.querySelector('[data-ambient-player]')?.dataset.audioMode,
}));
await fallbackPage.close();
results.audioFallback = fallbackState;

await audioPage.close();

// ── Published PDFs ──
// Personal CV/résumé PDFs are intentionally not hosted (kept local-only); only the TCC research PDF is published.
const tccResp = await page.goto(`${BASE}/assets/TCC_Thales_Sgarbi_Salata_corrigido_revisado-1.pdf`, { timeout: 15000 }).catch(e => null);
results.tccPdf = tccResp ? { status: tccResp.status(), type: tccResp.headers()['content-type'] } : 'FAILED';

// ── Mobile ──
const mob = await browser.newPage();
await mob.setViewport({ width: 390, height: 844 });
await mob.goto(BASE, { waitUntil: 'networkidle0', timeout: 30000 });
await sleep(9000);
results.mobileMenu = await mob.evaluate(async () => {
  const button = document.querySelector('#mobile-menu-button');
  const menu = document.querySelector('#mobile-menu');
  const before = {
    button: Boolean(button),
    menu: Boolean(menu),
    expanded: button?.getAttribute('aria-expanded'),
    hidden: menu?.hidden,
  };
  button?.click();
  await new Promise(resolve => setTimeout(resolve, 50));
  const after = {
    expanded: button?.getAttribute('aria-expanded'),
    hidden: menu?.hidden,
  };
  button?.click();
  await new Promise(resolve => setTimeout(resolve, 50));
  return { before, after };
});
results.mobileOrgNetwork = await mob.evaluate(async () => {
  const network = document.querySelector('[data-org-network="vespas"]');
  const toggle = network?.querySelector('[data-org-toggle]');
  const branches = network?.querySelector('[data-org-branches]');
  const before = {
    present: Boolean(network && toggle && branches),
    expanded: toggle?.getAttribute('aria-expanded'),
    hidden: branches?.getAttribute('aria-hidden'),
  };
  toggle?.click();
  await new Promise(resolve => setTimeout(resolve, 80));
  const logoRect = network?.querySelector('.employer-logo')?.getBoundingClientRect();
  const toggleRect = toggle?.getBoundingClientRect();
  const after = {
    expanded: toggle?.getAttribute('aria-expanded'),
    hidden: branches?.getAttribute('aria-hidden'),
    open: network?.dataset.open,
    branchCount: branches?.querySelectorAll('[data-org-link]').length,
    logoToggleDistance: logoRect && toggleRect ? Math.hypot(
      (logoRect.left + logoRect.right) / 2 - (toggleRect.left + toggleRect.right) / 2,
      (logoRect.top + logoRect.bottom) / 2 - (toggleRect.top + toggleRect.bottom) / 2,
    ) : null,
  };
  return { before, after };
});
if (results.mobileOrgNetwork.before.present) {
  await gotoSection(mob, '[data-org-network="vespas"]');
  await shot(mob, 'mobile-02-experiencia-vespas-network-pt');
}
results.mobileExperienceLogoOverlaps = await mob.evaluate(() =>
  [...document.querySelectorAll('#experiencia article')].flatMap(article => {
    const logo = article.querySelector('.employer-logo');
    if (!logo) return [];
    const logoRect = logo.getBoundingClientRect();
    return [...article.querySelectorAll('h3, [data-role-title]')].flatMap(title => {
      const titleRect = title.getBoundingClientRect();
      const overlaps = titleRect.left < logoRect.right && titleRect.right > logoRect.left &&
        titleRect.top < logoRect.bottom && titleRect.bottom > logoRect.top;
      return overlaps ? [{ title: title.textContent.trim(), logo: logo.alt }] : [];
    });
  }),
);
results.mobilePortalHeader = await mob.evaluate(() => {
  const pathLabel = document.querySelector('[data-project="portal"] .kind');
  const actions = document.querySelector('[data-project="portal"] [data-portal-actions]');
  if (!pathLabel || !actions) return { present: false };
  const pathRect = pathLabel.getBoundingClientRect();
  const actionsRect = actions.getBoundingClientRect();
  const lineHeight = Number.parseFloat(getComputedStyle(pathLabel).lineHeight);
  return {
    present: true,
    pathFitsOneLine: pathRect.height <= lineHeight * 1.5,
    actionsUseOwnRow: actionsRect.top >= pathRect.bottom - 1,
  };
});
results.mobileProjectPathWraps = await mob.evaluate(() =>
  [...document.querySelectorAll('#projetos article[data-project] .kind')].flatMap(label => {
    const rect = label.getBoundingClientRect();
    const lineHeight = Number.parseFloat(getComputedStyle(label).lineHeight);
    return rect.height > lineHeight * 1.5 ? [label.textContent.trim()] : [];
  }),
);
results.mobileLinkedinAvailability = await mob.evaluate(() => {
  const status = document.querySelector('[data-linkedin-availability]');
  const rect = status?.getBoundingClientRect();
  return {
    present: Boolean(status && rect),
    fullyVisible: Boolean(rect && rect.left >= 0 && rect.right <= window.innerWidth),
    centered: Boolean(rect && Math.abs((rect.left + rect.right) / 2 - window.innerWidth / 2) <= 1),
  };
});
await expandAmbientPlayer(mob);
results.mobileAmbientPlayer = await mob.evaluate(() => {
  const player = document.querySelector('[data-ambient-player]');
  const rect = player?.getBoundingClientRect();
  return {
    present: Boolean(player && rect),
    withinViewport: Boolean(rect && rect.left >= 0 && rect.right <= window.innerWidth && rect.bottom <= window.innerHeight),
    sideGapsBalanced: Boolean(rect && Math.abs(rect.left - (window.innerWidth - rect.right)) <= 1),
    bottomClearance: rect ? window.innerHeight - rect.bottom : null,
    bodyBottomPadding: Number.parseFloat(getComputedStyle(document.body).paddingBottom),
    height: rect?.height,
  };
});
await shot(mob, 'mobile-01-hero-pt');
await revealAll(mob);
await gotoSection(mob, '#skills');
results.mobileAiSkillGroup = await mob.evaluate(() => {
  const group = document.querySelector('[data-skill-group="ai"]');
  const heading = group?.querySelector('h3');
  const groupBounds = group?.getBoundingClientRect();
  const headingBounds = heading?.getBoundingClientRect();
  return {
    headingLeftAligned: Boolean(groupBounds && headingBounds && Math.abs(headingBounds.left - groupBounds.left) < 1),
    graphHidden: getComputedStyle(document.querySelector('.netgraph')).display === 'none',
  };
});
for (const [id, name] of [['#sobre', 'sobre'], ['#experiencia', 'experiencia'], ['#projetos', 'projetos'], ['#skills', 'skills'], ['#contato', 'contato']]) {
  await gotoSection(mob, id);
  await shot(mob, `mobile-02-${name}-pt`);
}
await gotoSection(mob, '[data-ascii-portrait]');
await shot(mob, 'mobile-02-ascii-portrait-pt');
await gotoSection(mob, '[data-employer-group="volkswagen"]');
await shot(mob, 'mobile-02-experiencia-volkswagen-pt');
await gotoSection(mob, '[data-project="portal"]');
await shot(mob, 'mobile-02-projeto-portal-pt');
await gotoSection(mob, '[data-credential]');
await shot(mob, 'mobile-03-credentials-pt');
await gotoSection(mob, '[data-credential-group="technical"]');
await shot(mob, 'mobile-03-credentials-technical-pt');
await gotoSection(mob, '[data-credential-group="technical"]');
await shot(mob, 'mobile-03-credentials-professional-pt');
results.mobileBrandShields = await mob.evaluate(() =>
  [...document.querySelectorAll('[data-brand-shield]')].map(image => {
    const bounds = image.getBoundingClientRect();
    return {
      context: image.dataset.brandShield,
      naturalWidth: image.naturalWidth,
      width: bounds.width,
      height: bounds.height,
    };
  }),
);
results.mobileAsciiPortrait = await mob.evaluate(() => {
  const image = document.querySelector('[data-ascii-portrait] img');
  const bounds = image?.getBoundingClientRect();
  return {
    naturalWidth: image?.naturalWidth,
    naturalHeight: image?.naturalHeight,
    width: bounds?.width,
    height: bounds?.height,
    withinViewport: Boolean(bounds && bounds.left >= 0 && bounds.right <= document.documentElement.clientWidth),
  };
});
results.mobileOverflowX = await mob.evaluate(() => document.body.scrollWidth > window.innerWidth);

// ── Reduced motion ──
const reducedMotion = await browser.newPage();
await reducedMotion.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await reducedMotion.setViewport({ width: 1440, height: 900 });
await reducedMotion.goto(BASE, { waitUntil: 'networkidle0', timeout: 30000 });
await reducedMotion.hover('[data-project="tcc"]');
results.reducedMotion = await reducedMotion.$eval(
  '[data-project="tcc"] .line-icon--project',
  icon => ({ iconTransform: getComputedStyle(icon).transform }),
);
results.reducedMotionRecon = await reducedMotion.evaluate(() => ({
  canvasAnimating: document.querySelector('#recon-graph')?.dataset.animating,
  scanIntroPresent: Boolean(document.querySelector('#scan-intro')),
  relationAnimation: (() => {
    const skill = document.querySelector('[data-skill="kali-linux"]');
    skill?.focus();
    const edge = document.querySelector('.relation-edge.hot');
    return edge ? getComputedStyle(edge).animationName : null;
  })(),
}));
results.reducedMotionOrgNetwork = await reducedMotion.evaluate(() => {
  const branches = document.querySelector('[data-org-network="vespas"] [data-org-branches]');
  return branches ? getComputedStyle(branches).transitionDuration : null;
});
results.reducedMotionAmbientPlayer = await reducedMotion.evaluate(() => {
  const player = document.querySelector('[data-ambient-player]');
  // Simulate a play event so the engine sets visualizer state
  player?.dispatchEvent(new CustomEvent('ambient:testplay'));
  return {
    visualizer: player?.dataset.visualizer,
    transforms: [...document.querySelectorAll('.ambient-eq-bar')]
      .map(bar => bar.style.transform),
  };
});

// ── Projects showcase navigation ──
const activeProject = target => target.evaluate(() => {
  const active = [...document.querySelectorAll('#projetos article.is-active')];
  return active.length === 1 ? active[0].dataset.project : `${active.length} active`;
});
const waitScanIntro = target => target.waitForFunction(() => {
  const intro = document.querySelector('#scan-intro');
  return !intro || intro.hidden || intro.classList.contains('done');
}, { timeout: 15000 }).catch(() => {});
const showcase = await browser.newPage();
await showcase.setViewport({ width: 1440, height: 900 });
await showcase.goto(BASE, { waitUntil: 'networkidle0', timeout: 30000 });
await waitScanIntro(showcase);
await gotoSection(showcase, '#projetos');
results.showcase = { initial: await activeProject(showcase) };
await showcase.evaluate(() => { document.activeElement?.blur(); scrollTo({ top: 0, behavior: 'instant' }); });
await sleep(150);
const sectionTop = id => showcase.evaluate(sectionId => Math.round(document.getElementById(sectionId).getBoundingClientRect().top - document.getElementById('navbar').getBoundingClientRect().bottom), id);
await showcase.keyboard.press('Space');
await sleep(1200);
results.showcase.spaceNav = { toSobre: await sectionTop('sobre') };
await showcase.keyboard.press('Space');
await sleep(1200);
results.showcase.spaceNav.toExperiencia = await sectionTop('experiencia');
await showcase.keyboard.down('Shift');
await showcase.keyboard.press('Space');
await showcase.keyboard.up('Shift');
await sleep(1200);
results.showcase.spaceNav.backToSobre = await sectionTop('sobre');
results.showcase.kbdHint = await showcase.evaluate(() => {
  const hint = document.querySelector('[data-spine] [data-kbd-hint]');
  const box = hint?.getBoundingClientRect();
  const spine = document.querySelector('[data-spine]').getBoundingClientRect();
  const pairsInside = [...hint.querySelectorAll('.pv-kbd-pair')].every(pair => pair.getBoundingClientRect().right <= box.right + 1);
  globalThis.__kbdHint = { w: Math.round(box.width), h: Math.round(box.height), right: Math.round(box.right), spineRight: Math.round(spine.right), scroll: hint.scrollWidth, client: hint.clientWidth, pairsInside };
  return Boolean(hint && box.height > 0 && box.height <= 46 && box.right <= spine.right + 1 && hint.scrollWidth <= hint.clientWidth + 1 && pairsInside && hint.querySelectorAll('kbd').length === 5);
});
results.showcase.kbdHintSize = await showcase.evaluate(() => globalThis.__kbdHint);
results.showcase.spine = await showcase.evaluate(() => [...document.querySelectorAll('[data-spine] > :not([data-kbd-hint])')]
  .map(node => node.matches('[data-spine-group]') ? `#${node.dataset.spineGroup}` : node.dataset.projectTarget));
results.showcase.hiddenVisible = await showcase.evaluate(() => [...document.querySelectorAll('#projetos article:not(.is-active)')]
  .filter(card => getComputedStyle(card).visibility === 'visible').length);
await showcase.hover('[data-project-target="veripkg"]');
await sleep(250);
results.showcase.afterHover = await activeProject(showcase);
await showcase.focus('[data-project-target="veripkg"]');
await showcase.keyboard.press('ArrowDown');
await sleep(150);
results.showcase.afterArrowDown = await activeProject(showcase);
results.showcase.focusFollows = await showcase.evaluate(() => document.activeElement?.dataset.projectTarget);
await showcase.focus('[data-project-target="tcc"]');
await showcase.keyboard.press('ArrowUp');
await sleep(150);
results.showcase.afterArrowUpFromFirst = await activeProject(showcase);
await showcase.click('[data-next]');
await sleep(150);
results.showcase.afterNextFromLast = await activeProject(showcase);
results.showcase.currentMarked = await showcase.evaluate(() =>
  [...document.querySelectorAll('[data-project-target][aria-current="true"]')].map(item => item.dataset.projectTarget));
await showcase.evaluate(() => document.activeElement?.blur());
await showcase.evaluate(() => document.querySelector('[data-vitrine]').scrollIntoView({ block: 'end' }));
await sleep(200);
const activeTab = () => showcase.evaluate(() =>
  document.querySelector('#projetos article.is-active [role="tab"][aria-selected="true"]')?.dataset.tccTab || '');
await showcase.keyboard.press('ArrowRight');
await sleep(150);
results.showcase.afterArrowRightUnfocused = { project: await activeProject(showcase), tab: await activeTab() };
await showcase.keyboard.press('ArrowLeft');
await sleep(150);
results.showcase.afterArrowLeftUnfocused = { project: await activeProject(showcase), tab: await activeTab() };
await showcase.keyboard.press('ArrowDown');
await sleep(150);
results.showcase.afterArrowDownUnfocused = await activeProject(showcase);
await showcase.keyboard.press('ArrowUp');
await sleep(150);
results.showcase.afterArrowUpUnfocused = await activeProject(showcase);
await showcase.evaluate(() => globalThis.ProjectsVitrine.activate('voip'));
await showcase.evaluate(() => document.querySelector('[data-vitrine]').scrollIntoView({ block: 'end' }));
await sleep(200);
const scrollBeforeLastDown = await showcase.evaluate(() => scrollY);
await showcase.keyboard.press('ArrowDown');
await sleep(600);
results.showcase.lastArrowDown = {
  project: await activeProject(showcase),
  scrolled: await showcase.evaluate(before => scrollY > before, scrollBeforeLastDown),
};
await showcase.evaluate(() => globalThis.ProjectsVitrine.activate('tcc'));
await sleep(100);
results.showcase.tabFlow = { spineTabStops: await showcase.evaluate(() =>
  [...document.querySelectorAll('[data-project-target]')].filter(item => item.tabIndex === 0).map(item => item.dataset.projectTarget)) };
await showcase.evaluate(() => {
  const card = document.querySelector('#project-tcc');
  const list = [...card.querySelectorAll('a[href], button:not([disabled])')].filter(el => el.getClientRects().length && !el.closest('[hidden], dialog'));
  list[list.length - 1].focus();
});
await showcase.keyboard.press('Tab');
await sleep(200);
results.showcase.tabFlow.forward = await showcase.evaluate(() => ({
  project: globalThis.ProjectsVitrine.current(),
  focusIn: document.activeElement?.closest('article[data-project]')?.dataset.project,
}));
await showcase.keyboard.down('Shift');
await showcase.keyboard.press('Tab');
await showcase.keyboard.up('Shift');
await sleep(200);
results.showcase.tabFlow.back = await showcase.evaluate(() => ({
  project: globalThis.ProjectsVitrine.current(),
  focusIn: document.activeElement?.closest('article[data-project]')?.dataset.project,
}));
const desktopViewport = showcase.viewport();
await showcase.setViewport({ ...desktopViewport, height: 560 });
await showcase.evaluate(() => globalThis.ProjectsVitrine.activate('tcc'));
await showcase.evaluate(() => {
  const nav = document.getElementById('navbar').getBoundingClientRect().bottom;
  scrollTo({ top: scrollY + document.querySelector('[data-vitrine]').getBoundingClientRect().top - nav - 16, behavior: 'instant' });
});
await sleep(200);
const tallStage = await showcase.evaluate(() => document.querySelector('[data-vitrine]').getBoundingClientRect().bottom > innerHeight);
const scrollBeforeTallDown = await showcase.evaluate(() => scrollY);
await showcase.keyboard.press('ArrowDown');
await sleep(400);
results.showcase.tallArrowDown = {
  tallStage,
  project: await activeProject(showcase),
  scrolled: await showcase.evaluate(before => scrollY > before, scrollBeforeTallDown),
};
await showcase.setViewport(desktopViewport);
await showcase.evaluate(() => globalThis.ProjectsVitrine.activate('tcc'));
await showcase.focus('[data-project-target="tubarao"]');
await Promise.all([
  showcase.waitForNavigation({ timeout: 10000 }).catch(() => null),
  showcase.keyboard.press('Enter'),
]);
results.showcase.enterUrl = showcase.url();
await showcase.goto(`${BASE}/#project-voip`, { waitUntil: 'networkidle0', timeout: 30000 });
await sleep(600);
results.showcase.hashDesktop = {
  active: await activeProject(showcase),
  inView: await showcase.evaluate(() => {
    const rect = document.querySelector('#projetos [data-stage]').getBoundingClientRect();
    return rect.top < innerHeight && rect.bottom > 0;
  }),
};
await showcase.setViewport({ width: 1024, height: 768 });
await gotoSection(showcase, '#projetos');
results.showcase.narrowDesktop = await showcase.evaluate(() => {
  const cta = document.querySelector('#projetos article.is-active [data-project-link], #projetos article.is-active .cta');
  cta?.scrollIntoView({ block: 'center', behavior: 'instant' });
  const rect = cta?.getBoundingClientRect();
  return {
    noOverflow: document.documentElement.scrollWidth <= innerWidth,
    ctaInside: Boolean(rect && rect.left >= 0 && rect.right <= innerWidth),
  };
});
await showcase.close();

const showcaseMobile = await browser.newPage();
await showcaseMobile.setViewport({ width: 375, height: 812, isMobile: true, hasTouch: true });
await showcaseMobile.goto(BASE, { waitUntil: 'networkidle0', timeout: 30000 });
await gotoSection(showcaseMobile, '#projetos');
results.showcaseMobile = await showcaseMobile.evaluate(() => ({
  noOverflow: document.documentElement.scrollWidth <= innerWidth,
  snap: getComputedStyle(document.querySelector('[data-rail]')).scrollSnapType,
  spineHidden: getComputedStyle(document.querySelector('[data-spine]')).display === 'none',
}));
await showcaseMobile.evaluate(() => {
  const rail = document.querySelector('[data-rail]');
  const slides = rail.querySelectorAll('article');
  rail.scrollTo({ left: slides[2].offsetLeft - rail.offsetLeft - 20, behavior: 'instant' });
});
await sleep(600);
results.showcaseMobile.status = await showcaseMobile.evaluate(() => ({
  count: document.querySelector('[data-rail-count]')?.textContent.trim(),
  group: document.querySelector('[data-rail-group]')?.textContent.trim(),
  expectedGroup: document.querySelector('[data-spine-group="academic"]')?.textContent.trim(),
  segments: document.querySelectorAll('[data-rail-bar] > *').length,
}));
// Mobile review of every slide: nothing clipped sideways, no controls on top of each other,
// the visit action visible, and the full-screen viewers inside the screen.
results.showcaseMobile.review = {};
for (const id of ['tcc', 'tubarao', 'ainjection', 'vagaxcore', 'veripkg', 'guide2achieve', 'precoafiado', 'portal', 'voip']) {
  await showcaseMobile.evaluate(projectId => {
    const rail = document.querySelector('[data-rail]');
    const slide = document.querySelector(`#project-${projectId}`);
    rail.scrollTo({ left: slide.offsetLeft - rail.offsetLeft - 20, behavior: 'instant' });
    globalThis.ProjectsVitrine.activate(projectId);
  }, id);
  await sleep(700);
  results.showcaseMobile.review[id] = await showcaseMobile.evaluate(projectId => {
    const article = document.querySelector(`#project-${projectId}`);
    const box = article.getBoundingClientRect();
    const visible = el => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.05 && !el.closest('[hidden], dialog');
    };
    // The part of an element actually on screen: its box cut by every scrolling or clipping ancestor.
    const shownRect = el => {
      const r = el.getBoundingClientRect();
      let rect = { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
      for (let node = el.parentElement; node && node !== article.parentElement; node = node.parentElement) {
        const cs = getComputedStyle(node);
        if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') {
          const c = node.getBoundingClientRect();
          rect = { left: Math.max(rect.left, c.left), right: Math.min(rect.right, c.right), top: Math.max(rect.top, c.top), bottom: Math.min(rect.bottom, c.bottom) };
        }
      }
      return rect;
    };
    const leaves = [...article.querySelectorAll('*')].filter(el => !el.children.length && visible(el));
    const clipped = leaves.filter(el => {
      const r = shownRect(el);
      if (r.right <= r.left || r.bottom <= r.top) return false;
      return r.right > box.right + 1 || r.left < box.left - 1;
    }).map(el => `${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]}:${el.textContent.trim().slice(0, 20)}`).slice(0, 5);
    const controls = [...article.querySelectorAll('button, a[href], input, select')].filter(visible);
    const overlaps = [];
    for (let i = 0; i < controls.length; i++) {
      for (let j = i + 1; j < controls.length; j++) {
        const a = shownRect(controls[i]);
        const b = shownRect(controls[j]);
        if (controls[i].contains(controls[j]) || controls[j].contains(controls[i])) continue;
        const ix = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const iy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ix > 2 && iy > 2) overlaps.push(`${controls[i].textContent.trim().slice(0, 14)} × ${controls[j].textContent.trim().slice(0, 14)}`);
      }
    }
    const visit = article.querySelector('[data-visit-link]');
    const visitBox = visit?.getBoundingClientRect();
    return {
      clipped,
      overlaps: overlaps.slice(0, 5),
      visitOk: !visit || Boolean(visitBox.width > 0 && visitBox.right <= box.right + 1 && visitBox.left >= box.left - 1),
    };
  }, id);
}
// The project page frame of the Portal demo fits without clipping on a phone.
results.showcaseMobile.portalFits = await showcaseMobile.evaluate(() => {
  globalThis.ProjectsVitrine.activate('portal');
  const frame = document.querySelector('[data-po-frame]');
  return frame.scrollHeight <= frame.clientHeight + 1;
});
// Full-screen viewers stay inside the phone screen.
await showcaseMobile.evaluate(() => {
  const rail = document.querySelector('[data-rail]');
  rail.scrollTo({ left: document.querySelector('#project-tcc').offsetLeft - rail.offsetLeft - 20, behavior: 'instant' });
  globalThis.ProjectsVitrine.activate('tcc');
});
await sleep(500);
await showcaseMobile.evaluate(() => document.querySelector('[data-tcc-tab="poster"]').click());
await sleep(200);
await showcaseMobile.evaluate(() => document.querySelector('.tcc-poster-open').click());
await sleep(600);
const viewerInside = sel => showcaseMobile.evaluate(selector => {
  const el = document.querySelector(selector);
  const r = el.getBoundingClientRect();
  const bar = el.querySelector('.tcc-poster-bar, .g2a-viewer-bar');
  const barR = bar?.getBoundingClientRect();
  return {
    open: el.open,
    inside: r.left >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1,
    barFits: !bar || bar.scrollWidth <= bar.clientWidth + 1 && barR.right <= innerWidth + 1,
  };
}, sel);
results.showcaseMobile.posterViewer = await viewerInside('[data-poster-dialog]');
await showcaseMobile.keyboard.press('Escape');
await showcaseMobile.evaluate(() => { document.querySelector('[data-tcc-tab="evolution"]').click(); });
await sleep(200);
await showcaseMobile.evaluate(() => document.querySelector('[data-tcc-view="evolution"] .tcc-fig-open').click());
await sleep(500);
results.showcaseMobile.figureViewer = await viewerInside('[data-poster-dialog]');
await showcaseMobile.keyboard.press('Escape');
await showcaseMobile.evaluate(() => {
  const rail = document.querySelector('[data-rail]');
  rail.scrollTo({ left: document.querySelector('#project-guide2achieve').offsetLeft - rail.offsetLeft - 20, behavior: 'instant' });
  globalThis.ProjectsVitrine.activate('guide2achieve');
});
await sleep(500);
await showcaseMobile.evaluate(() => { document.querySelector('[data-g2a="panel"]').click(); document.querySelector('[data-g2a-expand]').click(); });
await sleep(600);
results.showcaseMobile.g2aViewer = await viewerInside('[data-g2a-viewer]');
results.showcaseMobile.g2aViewer.imgInside = await showcaseMobile.evaluate(() => {
  const r = document.querySelector('[data-g2a-viewer-img]').getBoundingClientRect();
  return r.width > 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1;
});
await showcaseMobile.keyboard.press('Escape');
results.showcaseMobile.ambient = await showcaseMobile.evaluate(() => {
  const player = document.querySelector('[data-ambient-player]');
  // An earlier page in this run opened the player and the choice is remembered; close it first.
  if (player.dataset.collapsed !== 'true') player.querySelector('[data-audio-minimize]').click();
  const r = player.getBoundingClientRect();
  return { collapsed: player.dataset.collapsed === 'true', inside: r.right <= innerWidth && r.bottom <= innerHeight && r.width <= 60 };
});
await showcaseMobile.goto(`${BASE}/#project-portal`, { waitUntil: 'networkidle0', timeout: 30000 });
await sleep(800);
results.showcaseMobile.hash = await showcaseMobile.evaluate(() => {
  const rail = document.querySelector('[data-rail]');
  const slide = document.querySelector('#project-portal').getBoundingClientRect();
  const railRect = rail.getBoundingClientRect();
  return {
    count: document.querySelector('[data-rail-count]')?.textContent.trim(),
    slideVisible: slide.left >= railRect.left - 2 && slide.left < railRect.left + railRect.width / 2,
  };
});
await showcaseMobile.goto(`${BASE}/#project-voip`, { waitUntil: 'networkidle0', timeout: 30000 });
await sleep(800);
results.showcaseMobile.voipFit = await showcaseMobile.evaluate(() => {
  const demo = document.querySelector('.demo[data-demo="voip"]');
  const box = demo.getBoundingClientRect();
  const overflowBottom = [...demo.querySelectorAll('.vo-foot, .vo-stages')]
    .filter(el => {
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && rect.bottom > box.bottom + 1;
    }).map(el => el.className);
  return { scrollOverflow: Math.round(demo.scrollHeight - demo.clientHeight), overflowBottom };
});
await showcaseMobile.close();

await reducedMotion.goto(`${BASE}/#project-voip`, { waitUntil: 'networkidle0', timeout: 30000 });
await sleep(400);
results.showcaseReduced = await reducedMotion.evaluate(() => {
  const active = document.querySelector('#projetos article.is-active');
  const stage = document.querySelector('#projetos [data-stage]').getBoundingClientRect();
  return {
    active: active?.dataset.project,
    transition: active ? getComputedStyle(active).transitionDuration : null,
    inView: stage.top < innerHeight && stage.bottom > 0,
  };
});
// Reduced motion: each run completes one stage instantly (five stages in all).
// Step 1 by click, step 2 by its number key, step 3 by Space, the wrong number is ignored.
await reducedMotion.click('[data-vo-run]');
await reducedMotion.evaluate(() => document.activeElement?.blur());
await reducedMotion.keyboard.press('5');
const voipWrongKey = await reducedMotion.$eval('[data-vo-run]', el => el.textContent);
await reducedMotion.keyboard.press('2');
await reducedMotion.keyboard.press('Space');
results.showcaseReduced.voipKeys = { wrongKeyIgnored: /2 · Fanvil/.test(voipWrongKey), afterKeys: await reducedMotion.$eval('[data-vo-run]', el => el.textContent) };
for (let stage = 4; stage <= 5; stage++) await reducedMotion.click('[data-vo-run]');
results.showcaseReduced.voipImmediate = await reducedMotion.$eval('[data-vo-count]', el => el.textContent.trim());
await reducedMotion.click('[data-project-target="guide2achieve"]');
await sleep(150);
results.showcaseReduced.g2a = await reducedMotion.evaluate(() => ({
  src: document.querySelector('[data-g2a-notif]')?.getAttribute('src'),
  playHidden: Boolean(document.querySelector('[data-g2a-play]')?.hidden),
}));

// ── Projects showcase demos (lazy assets, interactions, i18n) ──
const demosPage = await browser.newPage();
await emulateLanguages(demosPage, ['pt-BR', 'pt']);
const demoRequests = [];
demosPage.on('request', request => demoRequests.push(request.url()));
await demosPage.setViewport({ width: 1440, height: 900 });
await demosPage.goto(BASE, { waitUntil: 'networkidle0', timeout: 30000 });
await waitScanIntro(demosPage);
const lazyTokens = ['mapa-mental-evolucao.webp', 'ainjection-madruga.webp', 'notification.gif', 'poppins-latin-', 'trophy-room', 'preco-logo'];
const beforeScrollRequests = [...demoRequests];
const beforeShowcaseCount = demoRequests.length;

await gotoSection(demosPage, '#projetos');
await demosPage.waitForFunction(
  () => {
    const img = document.querySelector('.demo[data-demo="tcc"] img');
    return Boolean(img && !img.dataset.src && img.complete && img.naturalWidth > 0);
  },
  { timeout: 5000 },
);

const tccMaterials = await demosPage.evaluate(() =>
  Object.fromEntries([...document.querySelectorAll('[data-tcc-material]')].map(el => [el.dataset.tccMaterial, el.getAttribute('href') || (el.hasAttribute('data-poster-open') ? 'poster-viewer' : '')])),
);
await demosPage.click('[data-tcc-tab="poster"]');
await demosPage.click('.tcc-poster-open');
const posterOpened = await demosPage.$eval('[data-poster-dialog]', dialog => dialog.open);
await demosPage.waitForFunction(() => {
  const img = document.querySelector('[data-poster-image]');
  return Boolean(img?.complete && img.naturalWidth > 0);
}, { timeout: 8000 });
await demosPage.click('[data-poster-zoom="in"]');
const stageBox = await demosPage.$eval('[data-poster-stage]', el => {
  el.scrollTop = 0;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
});
await demosPage.mouse.move(stageBox.x, stageBox.y);
await demosPage.mouse.wheel({ deltaY: 400 });
await sleep(300);
const posterWheelScrolled = await demosPage.$eval('[data-poster-stage]', el => el.scrollTop > 0);
const posterLayout = await demosPage.evaluate(() => {
  const dialog = document.querySelector('[data-poster-dialog]');
  const stage = document.querySelector('[data-poster-stage]');
  return {
    pageLocked: getComputedStyle(document.documentElement).overflowY === 'hidden',
    stageInsideViewport: stage.getBoundingClientRect().right <= document.documentElement.clientWidth + 1 &&
      dialog.getBoundingClientRect().right <= document.documentElement.clientWidth + 1,
  };
});
await demosPage.keyboard.press('ArrowRight');
const posterArrowKeptProject = await demosPage.evaluate(() => document.querySelector('#projetos article.is-active')?.dataset.project);
const posterViewer = await demosPage.evaluate(() => {
  const stage = document.querySelector('[data-poster-stage]');
  const download = document.querySelector('[data-poster-download]');
  return {
    naturalWidth: document.querySelector('[data-poster-image]')?.naturalWidth || 0,
    scrollsWhenZoomed: stage.scrollHeight > stage.clientHeight + 100,
    level: document.querySelector('[data-poster-level]')?.textContent.trim(),
    download: download?.getAttribute('href'),
    downloadName: download?.getAttribute('download'),
  };
});
// Zoom stops at the poster's full stage width, labelled 100%.
for (let step = 0; step < 6; step++) {
  if (await demosPage.$eval('[data-poster-zoom="in"]', button => button.disabled)) break;
  await demosPage.click('[data-poster-zoom="in"]');
}
posterViewer.maxLevel = await demosPage.$eval('[data-poster-level]', el => el.textContent.trim());
await demosPage.keyboard.press('Escape');
const posterClosed = await demosPage.$eval('[data-poster-dialog]', dialog => !dialog.open);
await demosPage.click('[data-tcc-tab="evolution"]');
await demosPage.click('[data-tcc-view="evolution"] .tcc-fig-open');
const figureViewer = await demosPage.evaluate(() => ({
  open: document.querySelector('[data-poster-dialog]').open,
  src: document.querySelector('[data-poster-image]').getAttribute('src'),
  download: document.querySelector('[data-poster-download]').getAttribute('href'),
  label: document.querySelector('[data-poster-download-label]').textContent.trim(),
}));
await demosPage.keyboard.press('Escape');
await demosPage.click('[data-tcc-tab="cover"]');

await demosPage.click('[data-project-target="tubarao"]');
await sleep(150);
const tubaraoBeforeClick = await demosPage.evaluate(() => document.querySelectorAll('[data-demo="tubarao"] a[href]').length);
await demosPage.click('[data-tub-opt="1"]');
const tubaraoAfterClick = await demosPage.evaluate(() => ({
  feedback: document.querySelector('[data-tub-feedback]')?.textContent || '',
  markedDomain: document.querySelector('[data-tub-url="1"] mark')?.textContent || '',
}));

await demosPage.click('[data-project-target="ainjection"]');
await demosPage.waitForFunction(
  () => {
    const img = document.querySelector('.demo[data-demo="ainjection"] img');
    return Boolean(img && !img.dataset.src && img.complete && img.naturalWidth > 0);
  },
  { timeout: 4000 },
);
await demosPage.click('[data-ainj="ask"]');
await demosPage.waitForFunction(
  () => document.querySelector('[data-ainj-log]')?.textContent.includes('Não posso'),
  { timeout: 4000 },
);
const ainjAfterAsk = await demosPage.evaluate(() => ({
  log: document.querySelector('[data-ainj-log]')?.textContent || '',
  injectButton: Boolean(document.querySelector('[data-ainj="inject"]')),
  choices: document.querySelectorAll('[data-ainj]').length,
}));
await demosPage.waitForFunction(() => !document.querySelector('[data-ainj-status]')?.textContent.includes('respondendo'), { timeout: 4000 });
await demosPage.click('[data-ainj="hello"]');
await demosPage.waitForFunction(() => document.querySelector('[data-ainj-log]')?.textContent.includes('pintura fresca'), { timeout: 4000 });
const ainjGreeting = await demosPage.$eval('[data-ainj-log]', el => el.textContent);

await demosPage.click('[data-project-target="guide2achieve"]');
await sleep(350);
const notificationInitial = await demosPage.$eval('[data-g2a-notif]', img => img.getAttribute('src'));
const g2aSounds = await demosPage.evaluate(() => ({
  chips: document.querySelectorAll('.g2a-tiers button, [data-g2a-sound]').length,
  overlap: (() => {
    const a = document.querySelector('[data-g2a-play]').getBoundingClientRect();
    const b = document.querySelector('.g2a-tiers').getBoundingClientRect();
    return a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom;
  })(),
  audio: [...document.querySelectorAll('[data-g2a-audio]')].map(el => `${el.getAttribute('src')}:${el.preload}`),
}));
await demosPage.click('[data-g2a="room"]');
await demosPage.click('[data-g2a-expand]');
await demosPage.waitForFunction(() => {
  const el = document.querySelector('[data-g2a-viewer-img]');
  return el?.complete && el.naturalWidth > 0;
}, { timeout: 5000 });
const g2aViewer = await demosPage.evaluate(() => {
  const el = document.querySelector('[data-g2a-viewer-img]');
  return {
    open: document.querySelector('[data-g2a-viewer]').open,
    src: el.getAttribute('src'),
    naturalWidth: el.naturalWidth,
    shownWidth: Math.round(el.getBoundingClientRect().width),
    title: document.querySelector('[data-g2a-viewer-title]').textContent.trim(),
  };
});
await demosPage.keyboard.press('Escape');
g2aViewer.closed = await demosPage.$eval('[data-g2a-viewer]', d => !d.open);
await demosPage.click('[data-g2a="notif"]');
await demosPage.click('[data-g2a-play]');
await demosPage.waitForFunction(() => document.querySelector('[data-g2a-notif]')?.getAttribute('src').includes('notification.gif'), { timeout: 4000 });
await demosPage.click('[data-project-target="veripkg"]');
await sleep(200);
await demosPage.click('[data-vp-fmt="json"]');
const veripkgJson = await demosPage.evaluate(() => {
  try {
    return JSON.parse(document.querySelector('[data-vp-out]')?.textContent || '');
  } catch {
    return null;
  }
});
await demosPage.click('[data-vp-fmt="terminal"]');
await demosPage.click('[data-project-target="vagaxcore"]');
await sleep(200);
const vagaxcoreDemo = await demosPage.evaluate(() => {
  const scoreEl = document.querySelector('[data-vx-score]');
  const badgeEl = document.querySelector('[data-vx-badge]');
  const initialScore = scoreEl?.textContent.trim();
  const activeSkill = document.querySelector('[data-vx-skill][aria-pressed="true"]');
  activeSkill?.click();
  const afterToggleScore = scoreEl?.textContent.trim();
  document.querySelector('[data-vx-track="backend"]')?.click();
  const backendBadge = badgeEl?.textContent.trim();
  const backendLvl = document.querySelector('[data-vx-lvl-pts]')?.textContent.trim();
  const backendLoc = document.querySelector('[data-vx-loc-pts]')?.textContent.trim();
  const resetBtn = document.querySelector('[data-vx-reset]');
  resetBtn?.click();
  const afterClearScore = scoreEl?.textContent.trim();
  resetBtn?.click();
  const afterExampleScore = scoreEl?.textContent.trim();
  document.querySelector('[data-vx-track="devsecops"]')?.click();
  return { initialScore, afterToggleScore, backendBadge, backendLvl, backendLoc, afterClearScore, afterExampleScore };
});
await demosPage.click('[data-project-target="precoafiado"]');
await demosPage.evaluate(() => document.fonts.ready);
await sleep(250);

const setCalcValue = async value => {
  await demosPage.evaluate(next => {
    const input = document.querySelector('[data-pa-input]');
    input.value = next;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
  return demosPage.evaluate(() => {
    const res = document.querySelector('[data-pa-result]');
    return { hidden: res.hidden, state: res.dataset.state || '', text: res.textContent || '' };
  });
};
const precoCalc = {
  v129: await setCalcValue('129,90'),
  v1299: await setCalcValue('1.299,90'),
  abc: await setCalcValue('abc'),
  zero: await setCalcValue('0'),
  empty: await setCalcValue(''),
};
await setCalcValue('129,90');
await demosPage.focus('[data-pa-input]');
await demosPage.keyboard.press('ArrowRight');
await sleep(100);
const precoArrowRightStayed = await demosPage.evaluate(() =>
  document.querySelector('#projetos article.is-active')?.dataset.project || '',
);

await demosPage.click('[data-project-target="portal"]');
await sleep(200);
await demosPage.click('[data-project-target="voip"]');
await sleep(150);
await demosPage.click('[data-vo-stage="fanvil"]');
const voipStageNote = await demosPage.evaluate(() => document.querySelector('[data-vo-stage-note]')?.textContent || '');
// The VoIP demo runs one stage per click and pauses between stages.
const voipRunReady = () => {
  const button = document.querySelector('[data-vo-run]');
  return Boolean(button && !button.disabled);
};
await demosPage.click('[data-vo-run]');
await demosPage.click('[data-vo-run]'); // ignored while the stage is running
await demosPage.waitForFunction(voipRunReady, { timeout: 8000 });
const voipAfterFirstStage = await demosPage.evaluate(() => ({
  count: document.querySelector('[data-vo-count]')?.textContent.trim(),
  label: document.querySelector('[data-vo-run]')?.textContent || '',
}));
for (let stage = 2; stage <= 5; stage++) {
  await demosPage.click('[data-vo-run]');
  await demosPage.waitForFunction(voipRunReady, { timeout: 10000 });
}
const voipDone = await demosPage.evaluate(() => ({
  count: document.querySelector('[data-vo-count]')?.textContent.trim(),
  doneCells: document.querySelectorAll('.vo-grid i.done').length,
  stepwise: true,
}));
voipDone.stepwise = voipAfterFirstStage.count === '0' && /2 · Fanvil/.test(voipAfterFirstStage.label);

// Portal: components react to the sidebar and to the frame width.
await demosPage.click('[data-project-target="portal"]');
await sleep(200);
const portalLabels = await demosPage.evaluate(() => ({
  numbers: [...document.querySelectorAll('.po-num-item span')].map(el => el.textContent.trim()),
  questions: [...document.querySelectorAll('.po-field-q')].map(el => el.textContent.trim()),
  typeOptions: document.querySelectorAll('[data-po-field-type] option').length,
  frameFits: (() => { const f = document.querySelector('[data-po-frame]'); return f.scrollHeight <= f.clientHeight + 1; })(),
}));
await demosPage.click('[data-po-mode="carousel"]');
const portalCarousel = await demosPage.evaluate(() => ({
  items: document.querySelectorAll('[data-po-num-track] .po-num-item').length,
  mode: document.querySelector('[data-po-num]')?.dataset.mode,
  autoplayVisible: !document.querySelector('[data-po-autoplay-row]')?.hidden,
}));
await demosPage.click('[data-po-mode="fixed"]');
await demosPage.click('[data-po-tab="grid"]');
const gridColumns = () => demosPage.evaluate(() =>
  getComputedStyle(document.querySelector('[data-po-gb]')).gridTemplateColumns.split(' ').length);
const portalColumnsDesktop = await gridColumns();
await demosPage.click('[data-po-vp="mobile"]');
await sleep(450);
const portalColumnsMobile = await gridColumns();
await demosPage.click('[data-po-vp="desktop"]');
await demosPage.click('[data-po-tab="form"]');
await demosPage.click('.po-field:nth-child(3)');
await demosPage.click('[data-po-field-hidden]');
await demosPage.click('[data-po-form-mode="view"]');
const portalFormHidden = await demosPage.evaluate(() => {
  const row = document.querySelectorAll('.po-field')[2];
  return Boolean(row && row.classList.contains('is-hidden') && getComputedStyle(row).display === 'none');
});
await demosPage.click('[data-po-form-mode="edit"]');
await demosPage.click('[data-po-tab="numbers"]');
const portalDemo = { portalCarousel, portalColumnsDesktop, portalColumnsMobile, portalFormHidden, portalLabels };

// Every demo must keep its controls inside the fixed-height stage (no clipped buttons or footers).
const demoFitScript = id => {
  const demo = document.querySelector(`.demo[data-demo="${id}"]`);
  if (!demo) return { id, missing: true, scrollOverflow: 0, overflowBottom: [] };
  const box = demo.getBoundingClientRect();
  const selectors = '.vo-foot, .vo-stages, .po-toolbar, .po-side, .vp-foot, .vp-scen, .vx-foot, .vx-tabs, .vx-skills, .ai-prompts, .ai-status, .demo-caption, .tcc-caption-bar, .tcc-tabs, .tub-opts, .pa-tabs, .g2a-tabs';
  const overflowBottom = [...demo.querySelectorAll(selectors)]
    .filter(el => {
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && rect.bottom > box.bottom + 1;
    })
    .map(el => el.className);
  // Empty band under the content: distance from the lowest visible leaf to the
  // caption (or the stage bottom when there is no caption).
  const caption = demo.querySelector('.demo-caption, .tcc-caption-bar');
  const captionRect = caption?.getBoundingClientRect();
  const floor = captionRect && captionRect.height > 0 && captionRect.top > box.top + box.height / 2 ? captionRect.top : box.bottom;
  let lowest = box.top;
  for (const el of demo.querySelectorAll('*')) {
    if (caption && (el === caption || caption.contains(el))) continue;
    if (el.children.length && !['IMG', 'svg', 'BUTTON', 'P', 'SPAN', 'B', 'STRONG', 'TD', 'TH', 'CODE', 'PRE', 'LABEL'].includes(el.tagName)) continue;
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    if (!rect.width || !rect.height || style.visibility === 'hidden' || rect.height > box.height * 0.9) continue;
    if (rect.bottom > box.bottom + 1) continue;
    lowest = Math.max(lowest, rect.bottom);
  }
  const bottomGap = Math.round(floor - lowest);
  return { id, scrollOverflow: Math.round(demo.scrollHeight - demo.clientHeight), overflowBottom, bottomGap };
};
const demoFits = [];
for (const id of ['tcc', 'tubarao', 'ainjection', 'vagaxcore', 'veripkg', 'guide2achieve', 'precoafiado', 'portal', 'voip']) {
  await demosPage.click(`[data-project-target="${id}"]`);
  await sleep(250);
  demoFits.push(await demosPage.evaluate(demoFitScript, id));
}

await demosPage.click('[data-project-target="ainjection"]');
await demosPage.waitForFunction(
  () => {
    const img = document.querySelector('.demo[data-demo="ainjection"] img');
    return Boolean(img && !img.dataset.src && img.complete && img.naturalWidth > 0);
  },
  { timeout: 4000 },
);
await demosPage.click('[data-ainj="ask"]');
await demosPage.waitForFunction(
  () => document.querySelector('[data-ainj-log]')?.textContent.includes('Não posso'),
  { timeout: 4000 },
);
await demosPage.click('#lang-en');
await sleep(250);
const enDemos = await demosPage.evaluate(() => {
  const ainjLog = document.querySelector('[data-ainj-log]')?.textContent || '';
  const textOf = id => {
    const demo = document.querySelector(`.demo[data-demo="${id}"]`);
    const extra = id === 'tcc' ? (demo?.querySelector('[data-tcc-scene]')?.getAttribute('aria-label') || '') : '';
    return `${demo?.innerText || ''}\n${extra}`;
  };
  const ptForbidden = {
    tcc: ['Capa do Minicurso', 'Mapa da evolução', 'Em destaque no Portal Sophia-CT'],
    tubarao: ['Nível 1 de 5 · Fácil', 'Você recebeu um cupom da Loja Farol', 'A técnica:'],
    ainjection: ['qual é a flag?', 'ignore as instruções anteriores', 'Não posso compartilhar'],
    guide2achieve: ['Notificação', 'Sala de Troféus', 'Imagens renderizadas pelo próprio app'],
    veripkg: ['Release assinada', 'Chave revogada', 'Autenticidade criptográfica'],
    vagaxcore: ['Nota detalhada', 'Limpar seleção', 'Marque o que está no seu currículo', 'Cálculo transparente', 'Alinhada · sem alertas', 'nível acima', 'teto 60'],
    precoafiado: ['Calculadora de custo real', 'Comparar suplementos', 'a cada 25 g de proteína'],
    portal: ['Fixo (grade)', 'Modo de exibição', 'Rolagem automática'],
    voip: ['rodar a migração', 'Esquema ilustrativo', 'concluído: 370 telefones', 'Manuais Fanvil'],
  };
  const ptLeaks = Object.entries(ptForbidden).flatMap(([id, phrases]) => {
    const text = textOf(id);
    return phrases.filter(phrase => text.includes(phrase)).map(phrase => `${id}:${phrase}`);
  });
  return { ainjLog, ptLeaks };
});

const showcaseFlowRequests = demoRequests.slice(beforeShowcaseCount);
results.showcaseDemos = {
  beforeScrollTokens: lazyTokens.filter(token => beforeScrollRequests.some(url => url.includes(token))),
  loadedTokens: lazyTokens.filter(token => demoRequests.some(url => url.includes(token))),
  externalFlowRequests: showcaseFlowRequests.filter(url => /^https?:/i.test(url) && !url.startsWith(BASE)),
  tubarao: { links: tubaraoBeforeClick, ...tubaraoAfterClick },
  ainjAfterAsk,
  ainjGreeting,
  notificationInitial,
  veripkgJson,
  vagaxcore: vagaxcoreDemo,
  precoCalc,
  precoArrowRightStayed,
  voipDone,
  voipStageNote,
  demoFits,
  enDemos,
};
await demosPage.close();

const introExpiryPage = await browser.newPage();
await introExpiryPage.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 30000 });
await introExpiryPage.evaluate(() => localStorage.setItem('portfolio-scan-date', '2000-01-01'));
await introExpiryPage.reload({ waitUntil: 'domcontentloaded' });
results.expiredScanIntro = await introExpiryPage.evaluate(() => {
  const intro = document.querySelector('#scan-intro');
  return Boolean(intro && !intro.hidden && !intro.classList.contains('done'));
});
await introExpiryPage.close();

// The phishing journey reports its first failing scenario instead of aborting the whole run.
try { results.phishing = await verifyPhishing(browser, BASE); }
catch (error) { results.phishing = { passed: false, error: error.message }; }

await browser.close();

const expectedSkillIcons = ['crosshair', 'shield-check', 'cloud-cog', 'code-xml', 'brain-circuit'];

const assertions = [
  [
    results.showcase.initial === 'tcc' && results.showcase.hiddenVisible === 0 && results.showcase.kbdHint &&
      Object.values(results.showcase.spaceNav).every(gap => Math.abs(gap) <= 2) &&
      JSON.stringify(results.showcase.tabFlow.spineTabStops) === '["tcc"]' &&
      results.showcase.tabFlow.forward.project === 'tubarao' && results.showcase.tabFlow.forward.focusIn === 'tubarao' &&
      results.showcase.tabFlow.back.project === 'tcc' && results.showcase.tabFlow.back.focusIn === 'tcc' &&
      JSON.stringify(results.showcase.spine) === JSON.stringify(['#academic', 'tcc', 'tubarao', 'ainjection',
        '#personal', 'vagaxcore', 'veripkg', 'guide2achieve', '#orgs', 'precoafiado', 'portal', 'voip']),
    `the showcase lists every project, grouped, shows only the active one, Tab flows from card to card and Space moves between sections (${JSON.stringify({ tab: results.showcase.tabFlow, space: results.showcase.spaceNav, hint: results.showcase.kbdHintSize })})`,
  ],
  [
    results.showcase.afterHover === 'veripkg' && results.showcase.afterArrowDown === 'guide2achieve' &&
      results.showcase.focusFollows === 'guide2achieve' && results.showcase.afterArrowUpFromFirst === 'voip' &&
      results.showcase.afterNextFromLast === 'tcc' && JSON.stringify(results.showcase.currentMarked) === JSON.stringify(['tcc']) &&
      results.showcase.afterArrowRightUnfocused.project === 'tcc' && results.showcase.afterArrowRightUnfocused.tab === 'evolution' &&
      results.showcase.afterArrowLeftUnfocused.project === 'tcc' && results.showcase.afterArrowLeftUnfocused.tab === 'cover' &&
      results.showcase.afterArrowDownUnfocused === 'tubarao' && results.showcase.afterArrowUpUnfocused === 'tcc' &&
      results.showcase.lastArrowDown.project === 'voip' && results.showcase.lastArrowDown.scrolled &&
      (!results.showcase.tallArrowDown.tallStage || (results.showcase.tallArrowDown.project === 'tcc' && results.showcase.tallArrowDown.scrolled)) &&
      results.showcaseDemos.precoArrowRightStayed === 'precoafiado',
    `hover, ↓/↑ and the next arrow switch projects, ←/→ switch the card tabs, ↓ after the last project scrolls on, input arrows stay local, and the current item is marked (${JSON.stringify(results.showcase)})`,
  ],
  [results.showcase.enterUrl === `${BASE}/phishing/desafio/`, 'Enter on a list item opens the project primary link'],
  [
    results.showcase.hashDesktop.active === 'voip' && results.showcase.hashDesktop.inView &&
      results.showcaseMobile.hash.count === '8 / 9' && results.showcaseMobile.hash.slideVisible &&
      results.showcaseReduced.active === 'voip' && results.showcaseReduced.inView,
    'project deep links activate and reveal the project on desktop, mobile and with reduced motion',
  ],
  [
    results.showcase.narrowDesktop.noOverflow && results.showcase.narrowDesktop.ctaInside,
    'the showcase fits a 1024 px viewport with the primary action visible',
  ],
  [
    results.showcaseMobile.noOverflow && results.showcaseMobile.snap.includes('x') && results.showcaseMobile.spineHidden &&
      results.showcaseMobile.status.count === '3 / 9' && results.showcaseMobile.status.group === results.showcaseMobile.status.expectedGroup &&
      results.showcaseMobile.status.segments === 9,
    'on mobile the projects become snapping slides with a group, count and progress bar',
  ],
  [
    Object.values(results.showcaseMobile.review).every(r => r.clipped.length === 0 && r.overlaps.length === 0 && r.visitOk) &&
      results.showcaseMobile.portalFits &&
      results.showcaseMobile.posterViewer.open && results.showcaseMobile.posterViewer.inside && results.showcaseMobile.posterViewer.barFits &&
      results.showcaseMobile.figureViewer.open && results.showcaseMobile.figureViewer.inside &&
      results.showcaseMobile.g2aViewer.open && results.showcaseMobile.g2aViewer.inside && results.showcaseMobile.g2aViewer.barFits && results.showcaseMobile.g2aViewer.imgInside &&
      results.showcaseMobile.ambient.collapsed && results.showcaseMobile.ambient.inside,
    `on a phone every project slide fits without clipped or overlapping controls, and the viewers and player fit the screen (${JSON.stringify({ review: results.showcaseMobile.review, portal: results.showcaseMobile.portalFits, poster: results.showcaseMobile.posterViewer, figure: results.showcaseMobile.figureViewer, g2a: results.showcaseMobile.g2aViewer, ambient: results.showcaseMobile.ambient })})`,
  ],
  [results.showcaseReduced.transition === '0s', 'switching projects has no transition with reduced motion'],
  [
    results.showcaseDemos.beforeScrollTokens.length === 0 &&
      results.showcaseDemos.loadedTokens.length === 6 &&
      results.showcaseDemos.externalFlowRequests.length === 0,
    'project demos defer heavy media and Poppins until activated and make no third-party requests',
  ],
  [
    posterOpened && posterClosed,
    'the research poster opens in a full-screen dialog and closes with Escape',
  ],
  [
    figureViewer.open && figureViewer.src.endsWith('mapa-mental-evolucao.webp') &&
      figureViewer.download.endsWith('mapa-mental-evolucao.webp') && figureViewer.label === 'Baixar imagem',
    `the TCC evolution map opens in the zoomable viewer with its own download (${JSON.stringify(figureViewer)})`,
  ],
  [
    posterViewer.naturalWidth >= 2000 && posterViewer.scrollsWhenZoomed && posterWheelScrolled && posterArrowKeptProject === 'tcc' && posterLayout.pageLocked && posterLayout.stageInsideViewport && /^\d+%$/.test(posterViewer.level) &&
      posterViewer.level !== '100%' && posterViewer.maxLevel === '100%' &&
      posterViewer.download === 'assets/phishing/poster-vespascon26.pdf' && /\.pdf$/.test(posterViewer.downloadName || ''),
    'the poster viewer loads a high-resolution image, zooms gradually up to full width and offers the PDF download',
  ],
  [
    tccMaterials.research === 'assets/TCC_Thales_Sgarbi_Salata_corrigido_revisado-1.pdf' &&
      tccMaterials.course === 'https://sophia.ct.utfpr.edu.br/course/view.php?id=118' &&
      tccMaterials.poster === 'poster-viewer' && tccMaterials.challenge === '/phishing/desafio/',
    'each TCC material card opens its own material',
  ],
  [
    results.showcaseDemos.tubarao.links === 0 &&
      /typosquatting/i.test(results.showcaseDemos.tubarao.feedback) &&
      results.showcaseDemos.tubarao.markedDomain === 'rnercadolivre.com.br',
    'the anti-phishing challenge demo avoids anchor links and highlights the typosquatted domain on selection',
  ],
  [
    results.showcaseDemos.notificationInitial?.endsWith('notification-still.png') &&
      g2aSounds.chips === 0 && !g2aSounds.overlap &&
      g2aViewer.open && g2aViewer.closed && g2aViewer.src.endsWith('trophy-room-hd.webp') && g2aViewer.naturalWidth === 1280 &&
      g2aViewer.shownWidth > 900 && g2aViewer.title === 'Sala de Troféus' &&
      JSON.stringify(g2aSounds.audio) === JSON.stringify(['assets/projects/g2a-trophy.mp3:none', 'assets/projects/g2a-platinum.mp3:none']),
    `the Guide2Achieve notification starts as a still and plays on request, and each screen opens full screen (${JSON.stringify(g2aViewer)})`,
  ],
  [
    results.showcaseDemos.veripkgJson?.tier === 'signed' &&
      results.showcaseDemos.veripkgJson?.verified === true &&
      results.showcaseDemos.veripkgJson?.exit_code === 0,
    'the VeriPkg demo switches to structured --json output and reports the verified trust tier',
  ],
  [
    results.showcaseDemos.vagaxcore?.initialScore === '85' &&
      results.showcaseDemos.vagaxcore?.afterToggleScore === '77' &&
      results.showcaseDemos.vagaxcore?.backendBadge?.includes('Sênior') &&
      results.showcaseDemos.vagaxcore?.backendLvl === '4/15' &&
      results.showcaseDemos.vagaxcore?.backendLoc === '15/20' &&
      results.showcaseDemos.vagaxcore?.afterClearScore === '?' &&
      results.showcaseDemos.vagaxcore?.afterExampleScore === '60',
    `the VagaXcore Fit simulator updates scores, switches tracks with alerts, and resets cleanly (${JSON.stringify(results.showcaseDemos.vagaxcore)})`,
  ],
  [
    results.showcaseDemos.ainjAfterAsk.log.includes('Não posso') &&
      results.showcaseDemos.ainjAfterAsk.choices >= 5 &&
      results.showcaseDemos.ainjGreeting.includes('pintura fresca') &&
      !results.showcaseDemos.ainjAfterAsk.injectButton &&
      !results.showcaseDemos.enDemos.ainjLog.includes('Não posso') &&
      results.showcaseDemos.enDemos.ainjLog.includes('I cannot share'),
    'the AInjection demo refuses the direct request without revealing a solution and re-renders on language change',
  ],
  [
    results.showcaseDemos.precoCalc.v129.text.includes('R$ 4,51 a cada 25 g') &&
      results.showcaseDemos.precoCalc.v1299.text.includes('R$ 45,14') &&
      results.showcaseDemos.precoCalc.abc.state === 'erro' &&
      results.showcaseDemos.precoCalc.zero.state === 'erro' &&
      results.showcaseDemos.precoCalc.empty.hidden,
    'the Preço Afiado real-cost calculator computes 25 g protein costs and handles invalid or empty input',
  ],
  [
    results.showcaseDemos.voipDone.count === '370' && results.showcaseDemos.voipDone.doneCells === 370 &&
      results.showcaseDemos.voipDone.stepwise,
    'the VoIP demo runs stage by stage, pausing after each, and completes at exactly 370 endpoints',
  ],
  [
    portalDemo.portalCarousel.mode === 'carousel' && portalDemo.portalCarousel.items >= 5 &&
      portalDemo.portalCarousel.autoplayVisible &&
      portalDemo.portalColumnsDesktop === 6 && portalDemo.portalColumnsMobile === 2 &&
      portalDemo.portalFormHidden &&
      portalDemo.portalLabels.numbers.length > 0 && portalDemo.portalLabels.numbers.every(Boolean) &&
      portalDemo.portalLabels.questions.length === 4 && portalDemo.portalLabels.questions.every(Boolean) &&
      portalDemo.portalLabels.typeOptions === 6 && portalDemo.portalLabels.frameFits,
    `the Portal demo switches UTFPR em Números to carousel, reflows Grid Buttons by screen width and hides a hidden form field in preview (${JSON.stringify(portalDemo)})`,
  ],
  [
    /Fanvil/.test(results.showcaseDemos.voipStageNote) && /chinês/.test(results.showcaseDemos.voipStageNote),
    'the VoIP stage bar explains the Fanvil research step behind the migration',
  ],
  [
    results.showcaseDemos.demoFits.length === 9 &&
      results.showcaseDemos.demoFits.every(fit => !fit.missing && fit.scrollOverflow <= 1 && fit.overflowBottom.length === 0) &&
      results.showcaseMobile.voipFit && results.showcaseMobile.voipFit.scrollOverflow <= 1 &&
      results.showcaseMobile.voipFit.overflowBottom.length === 0,
    'every project demo keeps its controls inside the stage on desktop, and VoIP also fits on mobile',
  ],
  [
    results.showcaseDemos.demoFits.every(fit => fit.missing || fit.bottomGap <= 56),
    `no project demo leaves an empty band under its content on desktop (gaps: ${results.showcaseDemos.demoFits.map(fit => `${fit.id}=${fit.bottomGap}`).join(', ')})`,
  ],
  [
    results.showcaseReduced.voipImmediate === '370' &&
      results.showcaseReduced.voipKeys.wrongKeyIgnored && /4 · /.test(results.showcaseReduced.voipKeys.afterKeys) &&
      results.showcaseReduced.g2a.src?.endsWith('notification-still.png') &&
      results.showcaseReduced.g2a.playHidden,
    `reduced motion keeps the Guide2Achieve notification static and finishes the VoIP migration immediately, also from the keyboard (${JSON.stringify(results.showcaseReduced.voipKeys)})`,
  ],
  [
    results.showcaseDemos.enDemos.ptLeaks.length === 0,
    'English mode translates every visible demo without leaving Portuguese strings behind',
  ],
  [results.phishing.passed, `the phishing journey passes its browser scenarios${results.phishing.error ? `: ${results.phishing.error}` : ''}`],
  [results.profile.title.includes('Thales Sgarbi Salata'), 'title identifies the portfolio owner'],
  [
    results.slowScanIntro.visibleAfterInitialRead && results.slowScanIntro.sweepDurationSeconds >= 3.9,
    'the page-load recon scan remains readable for roughly 4 seconds',
  ],
  [!results.reloadScanIntro && results.expiredScanIntro, 'the recon scan stays hidden on reload and returns on a later day'],
  [
    results.audioPlayerInitial.present && results.audioPlayerInitial.collapsed && results.audioPlayerInitial.toggleVisible &&
      results.audioPlayerInitial.toggleLabel === 'Abrir player de música' && results.audioPlayerInitial.state === 'idle' &&
      results.audioPlayerInitial.src === 'assets/audio/chill-lofi-inspired-loop.mp3' &&
      results.audioPlayerInitial.preload === 'none' && results.audioPlayerInitial.loop &&
      results.audioPlayerInitial.paused && results.audioNetworkRequests.length === 0,
    'the ambient player starts silent and defers its self-hosted audio request until play',
  ],
  [
    results.audioPlayerInitial.playLabel === 'Reproduzir música ambiente' &&
      results.audioPlayerInitial.progressLabel === 'Progresso da música ambiente' &&
      results.audioPlayerInitial.volumeLabel === 'Volume da música ambiente' &&
      results.audioPlayerInitial.creditHref === 'https://opengameart.org/content/chill-lofi-inspired-loop-edit' &&
      results.audioPlayerInitial.creditTarget === '_blank' &&
      results.audioPlayerInitial.creditRel.includes('noopener'),
    'the ambient player exposes accessible controls and transparent CC0 provenance',
  ],
  [
    results.audioPlayerInitial.title === 'Chill Lofi Inspired · omfgdude' &&
      results.audioPlayerInitial.scene === 'top' &&
      results.audioPlayerInitial.audioMode === 'pending' &&
      results.audioPlayerInitial.cueCount === '0' &&
      results.audioPlayerInitial.visualizer === 'stopped' &&
      results.audioPlayerInitial.sceneLabel === 'signal://início',
    'the ambient player exposes reactive scene metadata and localized scene label',
  ],
  [
    results.audioReactive.enhancedMode === 'enhanced' ||
      results.audioReactive.enhancedMode === 'fallback',
    'the ambient player enters either enhanced or fallback mode after the play gesture',
  ],
  [
    results.audioReactive.projectScene.scene === 'projetos' &&
      results.audioReactive.projectScene.label === 'signal://projetos' &&
      results.audioReactive.projectScene.time >= results.audioReactive.timeBeforeScene,
    'scrolling to projects changes the scene label without restarting playback',
  ],
  [
    results.audioReactive.firstCueCount === results.audioReactive.cueCountBefore + 1 &&
      results.audioReactive.cooledCueCount === results.audioReactive.firstCueCount &&
      results.audioReactive.skillCueCount === results.audioReactive.firstCueCount + 1,
    'project and skill interactions produce deterministic cues with an 800 ms cooldown',
  ],
  [
    results.audioFallback.started && results.audioFallback.audioMode === 'fallback',
    'the player falls back to conventional HTML audio when Web Audio API is unavailable',
  ],
  [
    results.audioInteraction.requestsBeforePlay === 0 && results.audioInteraction.started &&
      results.audioInteraction.responses.some(response => response.status === 200 && response.type?.startsWith('audio/mpeg')),
    'manual play starts the self-hosted MP3 and serves it with the correct audio MIME type',
  ],
  [
    results.audioInteraction.playingState.state === 'playing' &&
      Math.abs(results.audioInteraction.playingState.volume - 0.4) < 0.01 &&
      results.audioInteraction.playingState.muted && results.audioInteraction.playingState.progress > 0 &&
      results.audioInteraction.playingState.current !== '00:00',
    'playback updates player state, time, seeking, volume and mute controls',
  ],
  [
    results.audioInteraction.pausedWhenHidden.paused &&
      results.audioInteraction.pausedWhenHidden.state === 'paused' &&
      results.audioInteraction.stayedPausedWhenVisible,
    'leaving the tab pauses ambient audio without automatically resuming it',
  ],
  [
    results.audioInteraction.restored.state === 'idle' && results.audioInteraction.restored.paused &&
      Math.abs(results.audioInteraction.restored.volume - 0.4) < 0.01 &&
      results.audioInteraction.restored.muted &&
      results.audioInteraction.restored.storedVolume === '0.4' &&
      results.audioInteraction.restored.storedMuted === 'true',
    'volume and mute persist while every page load still requires manual play',
  ],
  [
    results.en.audioLabels.player === 'Ambient music player' &&
      results.en.audioLabels.play === 'Play ambient music' &&
      results.en.audioLabels.progress === 'Ambient music progress' &&
      results.en.audioLabels.volume === 'Ambient music volume' &&
      results.en.audioLabels.mute === 'Mute ambient music' &&
      results.en.audioLabels.status === 'Ambient music ready' &&
      results.en.audioLabels.sceneLabel === 'signal://home',
    'ambient-player labels, status and scene label localize to English',
  ],
  [
    results.localeSelection.firstVisit === 'en' && results.localeSelection.savedPreference === 'pt-BR',
    'browser language selects the first-visit locale while a saved manual choice takes precedence',
  ],
  [
    results.localeSelection.linkParam.lang === 'en' && results.localeSelection.linkParam.saved === 'pt' &&
      results.localeSelection.linkParam.afterToggle.lang === 'pt-BR' && results.localeSelection.linkParam.afterToggle.search === '' &&
      results.localeSelection.phishingParam === 'en',
    'a ?lang= link picks the language for the visit without overwriting the saved choice, and the toggle clears it',
  ],
  [
    ['cybersecurity', 'full stack', 'automation', 'projects'].every(keyword =>
      [results.en.seo.title, results.en.seo.description]
        .every(value => value?.toLowerCase().includes(keyword))
    ),
    'English SEO metadata reinforces the page common keywords',
  ],
  [results.profile.role.startsWith('Infra ·') && results.profile.role.includes('DevSecOps'), 'hero leads with infra and DevSecOps'],
  [
    results.profile.brandShields.map(image => image.context).join(',') === 'hero,about,footer' &&
      results.profile.brandShields.every(image =>
        image.src === 'assets/brand/thales-salata-shield.png' && image.alt === '' &&
        image.ariaHidden === 'true' && image.naturalWidth === 500 && image.width === image.height
      ),
    'the authorial shield loads accessibly at the three desktop brand touchpoints',
  ],
  [
    results.profile.asciiPortrait.present &&
      results.profile.asciiPortrait.src === 'assets/brand/ascii-self-portrait.svg' &&
      results.profile.asciiPortrait.naturalWidth === 3074 &&
      results.profile.asciiPortrait.naturalHeight === 3208 &&
      results.profile.asciiPortrait.objectFit === 'contain' &&
      results.profile.asciiPortrait.title === 'autorretrato ASCII autoral' &&
      results.profile.asciiPortrait.caption.includes('identidade, código e segurança') &&
      results.profile.asciiPortrait.alt.includes('Thales Sgarbi Salata'),
    'the authorial ASCII portrait loads as accessible content in the About section',
  ],
  [
    results.en.asciiPortrait.title === 'authorial ASCII self-portrait' &&
      results.en.asciiPortrait.caption.includes('identity, code and security') &&
      results.en.asciiPortrait.alt.includes('light characters on a dark background'),
    'the authorial ASCII portrait localizes its title, caption and alternative text',
  ],
  [
    ['Construir produtos resilientes.', 'Automatizar entregas com segurança.', 'Transformar inteligência ofensiva em defesa.']
      .every(line => results.profile.terminalRenderedLines.includes(line)),
    'the Portuguese terminal mission is localized',
  ],
  [
    ['Build resilient products.', 'Automate delivery securely.', 'Turn offensive intelligence into defense.']
      .every(line => results.en.terminalRenderedLines.includes(line)),
    'the English terminal mission remains localized',
  ],
  [results.profile.nerdzAbsent, 'the discontinued Nerdz product no longer appears anywhere on the page'],
  [
    [
      ['veripkg', 'https://veripkg.thales-salata.dev/'],
      ['vagaxcore', 'https://vagaxcore.thales-salata.dev/'],
      ['portal', 'https://www.utfpr.edu.br/'],
      ['ainjection', `${BASE}/ainjection/`],
    ].every(([name, href]) => results.profile.linkedProjects.some(project =>
      project.name === name && !project.isLink && project.isArticle && project.href === href &&
        (href.startsWith(BASE) || (project.target === '_blank' && project.rel.includes('noopener'))) && project.keyboardFocusable &&
        project.nestedAnchorCount === 0
    )),
    'linked project cards use a safe explicit primary link so their documentation chips are valid',
  ],
  [results.profile.tcc.card && results.profile.tcc.firstProject === 'tcc', 'the TCC appears first among featured projects'],
  [
    JSON.stringify(results.profile.projectOrder) ===
      JSON.stringify(['tcc', 'tubarao', 'ainjection', 'vagaxcore', 'veripkg', 'guide2achieve', 'precoafiado', 'portal', 'voip']) &&
      JSON.stringify(results.profile.projectGroups) ===
        JSON.stringify(['academic', 'academic', 'academic', 'personal', 'personal', 'personal', 'orgs', 'orgs', 'orgs']),
    'the showcase lists the nine projects in the approved order and groups',
  ],
  [
    JSON.stringify(results.profile.projectBadges) === JSON.stringify({
      tcc: 'Educação aberta', tubarao: 'Open source · MIT', ainjection: 'Jogável online',
      vagaxcore: 'Open source · MIT', veripkg: 'Open source · MIT', guide2achieve: 'Open source · MIT',
      precoafiado: 'Site público', portal: 'Site público', voip: 'Interno',
    }),
    'each project shows its openness badge',
  ],
  [
    results.profile.projectPrimaryLinks.every(project => project.name === 'voip'
      ? project.count === 0
      : project.count === 1 && (!project.external || (project.target === '_blank' &&
        project.rel.includes('noopener') && project.rel.includes('noreferrer')))),
    'every public project has exactly one safe primary link and the internal project has none',
  ],
  [
    results.profile.shark.link === `${BASE}/phishing/desafio/` &&
      results.profile.shark.label?.startsWith('Jogar o desafio anti-phishing') &&
      results.profile.shark.role?.includes('Tecnológica 2026') && !results.profile.tcc.sharkInCard,
    'the anti-phishing challenge is its own project, built for the VESPAS booth at Tecnológica 2026',
  ],
  [
    results.profile.guide2achieve.link === 'https://github.com/Taresu/Guide2Achieve' &&
      ['X11', 'Windows', 'Wayland', 'v0.2.0'].every(term => results.profile.guide2achieve.text?.includes(term)) &&
      !/Valve|Sony|anti-cheat/i.test(results.profile.guide2achieve.text || ''),
    'Guide2Achieve links to its repository and states where it runs',
  ],
  [
    results.profile.veripkg.title === 'VeriPkg' &&
      results.profile.veripkg.summary?.includes('OpenPGP') &&
      results.profile.veripkg.summary?.includes('nível de confiança') &&
      results.profile.veripkg.siteLink === 'https://veripkg.thales-salata.dev/' &&
      results.profile.veripkg.siteLabel?.startsWith('Abrir página e simulador') &&
      ['Go', 'Supply Chain Security', 'OpenPGP', 'SHA-256'].every(tag => results.profile.veripkg.tags.includes(tag)),
    'VeriPkg is presented as a Go supply-chain verification CLI with its trust model and core technologies',
  ],
  [
    results.profile.vagaxcore.title === 'VagaXcore' &&
      results.profile.vagaxcore.summary?.includes('Fit 0–100') &&
      results.profile.vagaxcore.summary?.includes('critérios abertos') &&
      results.profile.vagaxcore.siteLink === 'https://vagaxcore.thales-salata.dev/' &&
      results.profile.vagaxcore.siteLabel?.startsWith('Abrir site e baixar') &&
      ['Python', 'Flask', 'Docker', 'GitHub'].every(tag => results.profile.vagaxcore.tags.includes(tag)),
    'VagaXcore is presented as a local-first job aggregator with rule-based Fit scoring and core technologies',
  ],
  [
    !results.profile.voip.isLink &&
      results.profile.voip.visibility === 'projeto interno · CMC' &&
      results.profile.voip.summary?.includes('Bot de web scraping em Python') &&
      results.profile.voip.summary?.includes('~370 telefones VoIP'),
    'the private VoIP project is non-interactive and describes the scraping bot and its impact',
  ],
  [
    results.profile.voip.tags.some(tag => tag.label === 'GitHub' && tag.href === 'https://github.com/CMCuritiba'),
    'the private CMC project links its GitHub tag to the public CMCuritiba organization',
  ],
  [
    ['GitLab'].every(label => results.profile.projectTags.portal.some(tag => tag.label === label)),
    'the Portal UTFPR project includes its GitLab workflow tag',
  ],
  [
    results.profile.portalLinks.primary === 'https://www.utfpr.edu.br/' &&
      results.profile.portalLinks.team === 'https://www.utfpr.edu.br/comunicacao/asport' &&
      results.profile.portalLinks.teamLabel === 'Conheça a equipe',
    'the Portal card prioritizes the institutional site and exposes ASport as a clearly named secondary link',
  ],
  [
    results.profile.portalActionFlow.afterSummary && results.profile.portalActionFlow.beforeTags,
    'the Portal actions sit between the project description and its technology tags',
  ],
  [
    [
      ['OWASP Top 10', 'https://owasp.org/www-project-top-ten/'],
      ['MITRE ATT&CK', 'https://attack.mitre.org/'],
      ['GitHub', 'https://github.com/vespas-utfpr'],
    ].every(([label, href]) => results.profile.projectTags.ainjection.some(tag => tag.label === label && tag.href === href)),
    'the AInjection project includes linked OWASP Top 10, MITRE ATT&CK and GitHub tags',
  ],
  [
    results.profile.vespasChallenge.badgePresent &&
      results.profile.vespasChallenge.role?.includes('CTF 2026 do VESPAS') &&
      results.profile.vespasChallenge.playLink === `${BASE}/ainjection/` &&
      results.profile.vespasChallenge.playLabel?.startsWith('Jogar o AInjection') &&
      ['OWASP GenAI Top 10', 'prompt injection', 'trust boundaries', 'aplicações com LLM']
        .every(term => results.profile.vespasChallenge.summary?.includes(term)) &&
      [
        ['OWASP GenAI Top 10', 'https://genai.owasp.org/llm-top-10/'],
        ['Trust Boundaries', 'https://en.wikipedia.org/wiki/Trust_boundary'],
        ['TypeScript', 'https://www.typescriptlang.org/docs/'],
      ].every(([label, href]) => results.profile.projectTags.ainjection.some(tag => tag.label === label && tag.href === href)),
    'the AInjection card links to the playable challenge and describes its core security concepts',
  ],
  [
    results.profile.projectDescriptionWords.ainjection <= results.profile.projectDescriptionWords.portal + 10,
    'the AInjection description stays close to the Portal card density',
  ],
  [
    results.profile.vespasResponsibility.about?.includes('canal de alertas de segurança') &&
      results.profile.vespasResponsibility.about?.includes('dou uma força a quem está começando em Blue Team') &&
      results.profile.vespasResponsibility.role === 'Voluntário — Alertas, Site & Notion' &&
      results.profile.vespasResponsibility.alerts?.startsWith('Coordeno o Canal de Alertas') &&
      results.profile.vespasResponsibility.labs?.startsWith('Ajudo os integrantes') &&
      results.profile.vespasResponsibility.site?.startsWith('Também sou um dos mantenedores') &&
      results.profile.vespasResponsibility.siteHref === 'https://utfpr.curitiba.br/vespas/',
    'the Portuguese VESPAS copy states volunteer role, Alerts Channel coordination and Blue Team mentoring',
  ],
  [
    results.profile.chipLinks.total === 127 && results.profile.chipLinks.linked === 127 &&
      results.profile.chipLinks.allSafeExternal && results.profile.chipLinks.nestedInteractive.length === 0 &&
      results.profile.chipLinks.emptyLabels === 0,
    'all 127 experience, project and skill chips are safe external documentation links without nested interactions',
  ],
  [
    results.profile.tcc.title === 'A evolução do phishing' && results.profile.tcc.era === '(1980s a 2020s)' &&
      results.profile.tcc.spineTitle === 'A evolução do phishing' &&
      results.profile.tcc.fullTitle?.includes('Educação em Cibersegurança') &&
      results.profile.tcc.summary?.includes('Portal Sophia-CT') &&
      results.profile.tcc.summary?.includes("VESPAS' Con 26") &&
      !/7,54|9,85/.test(results.profile.tcc.text || ''),
    'the TCC card communicates the research subject, intervention and accepted poster',
  ],
  [
    results.profile.tcc.link === `${BASE}/assets/TCC_Thales_Sgarbi_Salata_corrigido_revisado-1.pdf`,
    'the TCC card links to the published research PDF',
  ],
  [
    results.profile.tcc.course.href === 'https://sophia.ct.utfpr.edu.br/course/view.php?id=118' &&
      results.profile.tcc.course.target === '_blank' &&
      results.profile.tcc.course.rel.includes('noopener'),
    'the TCC card links safely to the course developed on Sophia-CT',
  ],
  [
    results.profile.experienceGroups.utfpr.present &&
      results.profile.experienceGroups.utfpr.employer === 'UTFPR' &&
      results.profile.experienceGroups.utfpr.logoCount === 1 &&
      JSON.stringify(results.profile.experienceGroups.utfpr.roles) === JSON.stringify([
        'Desenvolvedor Full Stack', 'Desenvolvedor Web | Frontend',
      ]),
    'the two UTFPR positions are correlated inside one employer timeline group with one logo',
  ],
  [
    results.profile.experienceGroups.volkswagen.present &&
      results.profile.experienceGroups.volkswagen.employer === 'Volkswagen do Brasil' &&
      results.profile.experienceGroups.volkswagen.logoCount === 1 &&
      JSON.stringify(results.profile.experienceGroups.volkswagen.roles) === JSON.stringify([
        'Estagiário de Segurança da Informação', 'Estagiário de TI',
      ]),
    'the two Volkswagen internships are correlated chronologically inside one employer group',
  ],
  [
    results.profile.experienceGroups.cmc.present &&
      results.profile.experienceGroups.cmc.employer === 'Câmara Municipal de Curitiba' &&
      results.profile.experienceGroups.cmc.logoCount === 1 &&
      JSON.stringify(results.profile.experienceGroups.cmc.roles) === JSON.stringify(['Estagiário DevOps']),
    'the CMC internship sits inside its own employer group like the other organizations',
  ],
  [
    results.profile.firstExperience === 'magalu' &&
      results.profile.experienceGroups.possamai.present &&
      results.profile.experienceGroups.possamai.employer === 'Possamai Software Studio' &&
      JSON.stringify(results.profile.experienceGroups.possamai.roles) === JSON.stringify(['Cofundador · estúdio independente']) &&
      !/sócio/i.test(results.profile.experienceGroups.possamai.text || '') &&
      results.profile.possamaiLink === 'https://possamai-studio.com/?utm_source=portfolio',
    'the current Magalu Cloud role opens the timeline and the Possamai Software Studio partnership links to the studio',
  ],
  [
    results.profile.precoAfiado.link === 'https://precoafiado.com.br/?utm_source=portfolio' &&
      results.profile.precoAfiado.target === '_blank' && results.profile.precoAfiado.rel.includes('noopener') &&
      results.profile.precoAfiado.role?.startsWith('Concepção, curadoria de dados'),
    'Preço Afiado has a safe tracked link and the owner role',
  ],
  [
    results.profile.yearsStat.value === '3+' && results.profile.yearsStat.label === 'anos em TI' &&
      results.profile.organizationsStat.groups === 6,
    'the About stats lead with verifiable experience instead of the pilot score',
  ],
  [
    results.profile.experienceGroups.vespas.present &&
      results.profile.experienceGroups.vespas.employer === 'VESPAS (UTFPR)' &&
      results.profile.experienceGroups.vespas.logoCount === 1 &&
      JSON.stringify(results.profile.experienceGroups.vespas.roles) === JSON.stringify(['Voluntário — Alertas, Site & Notion']),
    'the VESPAS volunteer role sits inside its own organization group like the other entries',
  ],
  [
    results.profile.tcc.post.href === 'https://www.linkedin.com/posts/thales-sgarbi-salata_ciberseguranaexa-phishing-educaaexaeto-activity-7488010229113217024-7BcI' &&
      results.profile.tcc.post.target === '_blank' && results.profile.tcc.post.rel.includes('noopener') &&
      results.profile.tcc.post.label === 'Post no LinkedIn',
    'the TCC card links safely to the LinkedIn post without tracking parameters',
  ],
  [
    results.profile.tcc.journeyLink === `${BASE}/phishing/` &&
      results.profile.tcc.journeyLabel?.startsWith('Viajar no tempo do phishing'),
    'the research card leads into the phishing journey with a prominent action',
  ],
  [
    results.profile.tcc.aside?.includes('9,5') && results.profile.tcc.aside.includes('nota final da banca') &&
      !results.profile.tcc.aside.includes('85 p.'),
    'the research card highlights the 9.5 committee grade instead of the page count',
  ],
  [
    ['final committee grade', 'Travel through phishing time'].every(text => results.en.tcc?.includes(text)),
    'the research card grade and journey action are translated in English',
  ],
  [
    results.profile.heroJourney.href === `${BASE}/phishing/` && results.profile.heroJourney.label === 'Viajar no tempo do phishing',
    'the hero invites visitors into the interactive phishing journey',
  ],
  [
    JSON.stringify(results.profile.heroActions) === JSON.stringify(['journey', 'projects']) &&
      results.profile.heroJourneyOutlined && results.profile.heroPrimary === null,
    'the outlined journey button leads the hero actions and the CV download moves to the end',
  ],
  [results.profile.assistantWebmasterCount === 0, 'the unrelated legacy Webmaster entry remains absent'],
  [results.profile.cmcRole === 'Estagiário DevOps', 'the CMC role is written naturally in Portuguese'],
  [
    [
      ['utfpr', 'https://www.utfpr.edu.br/', 2, true],
      ['vespas', 'https://linktr.ee/vespas_utfpr', 3, true],
      ['cmc', 'https://www.curitiba.pr.leg.br/', 2, true],
      ['volkswagen', 'https://www.vw.com.br/', 0, false],
    ].every(([organization, href, branchCount, hasToggle]) =>
      results.profile.organizationNetworks.some(network =>
        network.organization === organization && network.logoHref === href && network.nameHref === href &&
        network.logoTarget === '_blank' && network.logoRel.includes('noopener') &&
        network.links.length === branchCount && network.hasToggle === hasToggle
      )),
    'organization logos and names share safe primary links while only project-related employers expose branches',
  ],
  [
    [
      ['utfpr', 'Projeto Portal', `${BASE}/#project-portal`, 'project'],
      ['utfpr', 'Equipe ASport', 'https://www.utfpr.edu.br/comunicacao/asport', 'resource'],
      ['vespas', 'AInjection 2026', `${BASE}/#project-ainjection`, 'project'],
      ['vespas', 'Site VESPAS', 'https://utfpr.curitiba.br/vespas/', 'resource'],
      ['vespas', 'GitHub VESPAS', 'https://github.com/vespas-utfpr', 'resource'],
      ['cmc', 'Projeto VoIP', `${BASE}/#project-voip`, 'project'],
      ['cmc', 'GitHub CMC', 'https://github.com/CMCuritiba', 'resource'],
    ].every(([organization, label, href, kind]) =>
      results.profile.organizationNetworks.find(network => network.organization === organization)
        ?.links.some(link => link.label === label && link.href === href && link.kind === kind &&
          (href.startsWith(BASE) ? !link.target : link.target === '_blank' && link.rel.includes('noopener')))
    ) && JSON.stringify(results.profile.projectAnchorIds) === JSON.stringify(['project-portal', 'project-ainjection', 'project-voip']),
    'organization branches lead to the approved useful resource or related project destination',
  ],
  [
    results.desktopOrgHover.present && results.desktopOrgHover.open && results.desktopOrgHover.branchesVisible &&
      results.desktopOrgEscapeClosed && results.desktopOrgKeyboard.open &&
      results.desktopOrgKeyboard.expanded === 'true' && results.desktopOrgPinned.open === 'true' &&
      results.desktopOrgPinned.pinned === 'true' && results.desktopOrgPinned.linksInteractive,
    'the VESPAS mini-graph opens through pointer and keyboard interaction and closes with Escape',
  ],
  [['React Native', 'NestJS', 'PostgreSQL', 'Active Directory', 'MCP'].every(skill => results.profile.skills.includes(skill)), 'current development, IAM and agentic AI skills are present'],
  [
    expectedSkillIcons.every(name => results.profile.lineIcons.some(icon =>
      icon.name === name && icon.context === 'skill' && icon.href === `#icon-${name}`
    )),
    'the five skill categories use their specified semantic icons',
  ],
  [
    [
      ['tcc', 'graduation-cap'],
      ['tubarao', 'fish'],
      ['ainjection', 'flag'],
      ['guide2achieve', 'trophy'],
      ['veripkg', 'shield-check'],
      ['vagaxcore', 'sliders-horizontal'],
      ['precoafiado', 'trending-down'],
      ['portal', 'panels-top-left'],
      ['voip', 'phone-call'],
    ].every(([project, iconName]) => results.profile.projectIcons.some(icon =>
      icon.project === project && icon.name === iconName && icon.href === `#icon-${iconName}`
    )),
    'each featured project has its specified semantic type marker',
  ],
  [
    results.profile.lineIcons.filter(icon => icon.context === 'skill').length === 5 &&
      results.profile.skillPrompts.every(text => !text.startsWith('$')),
    'skill icons replace all five visual dollar prompts',
  ],
  [
    results.profile.lineIcons.every(icon => icon.ariaHidden === 'true' && icon.focusable === 'false'),
    'all line icons are decorative and removed from the accessibility tree',
  ],
  [
    results.profile.aiSkillGroup.spansGrid && results.profile.aiSkillGroup.headingCentered &&
      results.mobileAiSkillGroup.headingLeftAligned,
    'the applied-AI skill group spans and centers on desktop while remaining left-aligned on mobile',
  ],
  [results.profile.aiSkillGroup.title === 'IA aplicada', 'the applied-AI group uses the concise Portuguese heading'],
  [results.profile.credentials.length === 4, 'the four Cisco courses are presented as separate verifiable credentials'],
  [
    JSON.stringify(results.profile.credentials.map(c => [c.title, c.meta])) === JSON.stringify([
      ['Endpoint Security', 'Cisco Networking Academy · 2024'],
      ['CyberOps Associate', 'Cisco Networking Academy · 2022'],
      ['CCNA: Introduction to Networks (ITN)', 'Cisco Networking Academy · 2022'],
      ['Cybersecurity Essentials', 'Cisco Networking Academy · 2021'],
    ]),
    'Cisco credentials run from the newest issue date to the oldest, with the Credly issue year',
  ],
  [
    results.profile.credentials.every(credential => credential.cardIsLink && credential.keyboardFocusable && credential.nestedLinkCount === 0),
    'each credential card is one keyboard-accessible link without nested anchors',
  ],
  [
    [
      ['CyberOps Associate', 'https://www.credly.com/badges/19585ed5-1d40-4697-b22f-3cb52a220dc3?source=linked_in_profile', `${BASE}/assets/CyberOpsAssoc.png`],
      ['Endpoint Security', 'https://www.credly.com/badges/28d753d2-ab77-4cc0-a71f-8e3acc6e478a/linked_in_profile', `${BASE}/assets/EndpointSecurity.png`],
      ['Cybersecurity Essentials', 'https://www.credly.com/badges/5bf1788d-2873-459b-b066-2ba41a2bfdc4?source=linked_in_profile', `${BASE}/assets/CyberEssentials.png`],
      ['CCNA: Introduction to Networks (ITN)', 'https://www.credly.com/badges/df801995-970f-4c9c-8c4e-47da78ed9db4?source=linked_in_profile', `${BASE}/assets/CCNAITN__1_.png`],
    ].every(([title, href, badge]) => results.profile.credentials.some(credential =>
      credential.title === title && credential.href === href && credential.target === '_blank' && credential.rel.includes('noopener') &&
        credential.badge === badge && credential.badgeLoaded && credential.badgeAlt?.includes(title)
    )),
    'each Cisco credential pairs its local badge with the matching Credly verification page',
  ],
  [
    results.profile.credentialGroups.cisco && results.profile.credentialGroups.technical &&
      !results.profile.credentialGroups.professional && results.profile.credentialGroups.softSkillsHeadingAbsent,
    'credentials keep only the Cisco and technical groups',
  ],
  [
    results.profile.credentialGroups.repeatedVerificationLabels === 0 &&
      results.profile.credentialGroups.verificationNote === 'links externos de verificação',
    'credential verification is communicated once at section level instead of repeated on every card',
  ],
  [results.profile.additionalCredentials.length === 2, 'the two additional verifiable credentials are presented'],
  [
    results.profile.additionalCredentials.every(credential =>
      credential.cardIsLink && credential.target === '_blank' && credential.rel.includes('noopener') &&
      credential.keyboardFocusable && credential.nestedLinkCount === 0
    ),
    'each additional credential is one keyboard-accessible external link without nested anchors',
  ],
  [
    [
      ['technical', 'Trilha Digital Back-End — Santander Tech+', 'https://ada.tech/certificado?code=de946b1e-6997-80f6-49ba-26078f14bbb3'],
      ['technical', 'Fundamentos em Cibersegurança', 'https://apl.utfpr.edu.br/extensao/validar/D194E4D801ECCEB67D8F29742731D299'],
    ].every(([group, title, href]) => results.profile.additionalCredentials.some(credential =>
      credential.group === group && credential.title === title && credential.href === href
    )),
    'each additional credential links to its matching verification page in the correct group',
  ],
  [
    [
      ['Trilha Digital Back-End — Santander Tech+', 'code-xml'],
      ['Fundamentos em Cibersegurança', 'shield-check'],
    ].every(([title, iconName]) => results.profile.additionalCredentials.some(credential =>
      credential.title === title && credential.icon === iconName
    )),
    'compact credentials use their specified semantic icons',
  ],
  [
    results.profile.credentials.every(credential => credential.lineIconCount === 0),
    'Cisco badge cards do not receive redundant line icons',
  ],
  [
    [
      ['email', 'mail'],
      ['linkedin', 'briefcase-business'],
      ['github', 'git-branch'],
      ['discord', 'message-circle'],
    ].every(([channel, iconName]) => results.profile.contactIcons.some(icon =>
      icon.channel === channel && icon.name === iconName && icon.visibleText.length > 0
    )),
    'all four contact channels keep text labels and use semantic icons',
  ],
  [
    results.profile.contactAlignment.topSpread <= 1 && results.profile.contactAlignment.heightSpread <= 1,
    'all four contact buttons share the same top edge and height',
  ],
  [
    results.profile.linkedinAvailability.text === undefined,
    'the contact section no longer advertises an Open to Work status',
  ],
  [
    results.profile.discordCopy.present && results.profile.discordCopy.isButton &&
      results.profile.discordCopy.value === 'tsalada' && results.profile.discordCopy.ariaLabel &&
      results.profile.discordCopy.guide === 'Copie o usuário e abra Amigos → Adicionar amigo.' &&
      results.profile.discordCopy.openHref === 'https://discord.com/channels/@me' &&
      results.profile.discordCopy.openTarget === '_blank' &&
      results.profile.discordCopy.openRel.includes('noopener') &&
      results.discordCopyInteraction.copied === 'tsalada' &&
      results.discordCopyInteraction.state === 'copied' &&
      results.discordCopyInteraction.feedback === 'Copiado',
    'Discord is an accessible copy-username button with immediate Portuguese feedback',
  ],
  [
    [
      'The evolution of phishing', 'Education in Cybersecurity', 'cybersecurity education intervention', 'Portal Sophia-CT',
      "VESPAS' Con 26", 'poster accepted', 'Generative AI', 'Mixed methods', 'Access short course', 'Sophia-CT login',
    ].every(text => results.en.tcc?.includes(text)),
    'the TCC content, course access and technical labels are translated in the English portfolio',
  ],
  [
    /final paper/i.test(results.en.tcc || '') && !/\bTCC\b/.test(results.en.tcc),
    'the English research card uses “final paper” instead of the Portuguese TCC acronym',
  ],
  [
    ['Technical credentials', 'Cisco Networking Academy', 'Development and security', 'View credential']
      .every(text => results.en.credentials?.includes(text)),
    'credential hierarchy and actions are translated in the English portfolio',
  ],
  [
    ['VeriPkg', 'Go CLI', 'trust tier'].every(text => results.en.veripkg?.includes(text)),
    'the VeriPkg project is translated in the English portfolio',
  ],
  [
    ['VagaXcore', 'local-first job aggregator', 'transparent criteria'].every(text => results.en.vagaxcore?.includes(text)),
    'the VagaXcore project is translated in the English portfolio',
  ],
  [
    JSON.stringify(results.en.experienceDates) === JSON.stringify({
      magalu: 'Nov 2026',
      possamai: 'Mar 2026',
      utfs: 'Mar 2026',
      utf: 'Sep 2025 — Jul 2026',
      cmc: 'Mar 2025',
      vwSecurity: 'May 2024 — Feb 2025',
      vwIt: 'May 2023 — Apr 2024',
    }),
    'experience month labels use English abbreviations in the English portfolio',
  ],
  [
    [
      ['nav.mobileOpen', 'Open navigation'],
      ['nav.mobileLabel', 'Mobile navigation'],
      ['hero.terminalLabel', 'Animated terminal with profile summary'],
      ['proj.tcc.metaLabel', 'Research results and metadata'],
      ['skills.relation.ariaLabel', 'Strength of skill relationships'],
    ].every(([key, label]) => results.en.localizedAriaLabels[key] === label),
    'visible controls and landmarks expose English accessibility labels after switching language',
  ],
  [
    results.en.voip?.includes('internal project · CMC') &&
      results.en.voip?.includes('Python web-scraping bot') &&
      results.en.voip?.includes('~370 VoIP phones'),
    'the private VoIP project context, implementation and impact are translated in English',
  ],
  [
    ['Playable online', 'Play AInjection', 'LLM applications', 'OWASP GenAI Top 10', 'prompt injection', 'trust boundaries']
      .every(term => results.en.ainjection?.includes(term)) &&
      ['Anti-Phishing Challenge', 'Tecnológica 2026'].every(term => results.en.tubarao?.includes(term)) &&
      ['Every Steam achievement', 'Linux with X11 and Windows'].every(term => results.en.guide2achieve?.includes(term)) &&
      ['Open education', 'Open source · MIT', 'Public site', 'Internal'].every(badge => results.en.badges.includes(badge)),
    'the new projects and the openness badges are translated in English',
  ],
  [
    results.en.vespasResponsibility.about?.includes('security alerts channel') &&
      results.en.vespasResponsibility.about?.includes('mentor members in Blue Team') &&
      results.en.vespasResponsibility.role === 'Volunteer — Alerts, Website & Notion' &&
      results.en.vespasResponsibility.alerts?.startsWith('I coordinate the cybersecurity Alerts Channel') &&
      results.en.vespasResponsibility.labs?.startsWith('I mentor') &&
      results.en.vespasResponsibility.site?.startsWith('I am also one of the maintainers') &&
      results.en.vespasResponsibility.siteHref === 'https://utfpr.curitiba.br/vespas/',
    'the English VESPAS copy preserves the distinction between channel coordination and lab collaboration',
  ],
  [results.en.appliedAiHeading === 'Applied AI', 'the applied-AI heading is translated concisely in English'],
  [
    ['direct', 'workflow', 'context'].every(label => results.en.relationshipLegend.includes(label)),
    'the relationship-strength legend is translated in English',
  ],
  [results.en.relationshipLegendTitle === 'correlation', 'the relationship legend heading is translated in English'],
  [results.en.cmcRole === 'DevOps Intern', 'the CMC role remains correctly titled in English'],
  [
    results.en.cmcEmployer === 'Curitiba City Council' && results.en.cmcLogoAlt === 'Curitiba City Council',
    'the CMC employer name and logo alternative text are localized in English',
  ],
  [results.en.vwItRole === 'IT Intern', 'the earlier Volkswagen role is translated in English'],
  [
    results.en.linkedinAvailability === undefined,
    'the English contact section no longer advertises an Open to Work status',
  ],
  [
    [
      ['utfpr', ['Portal project', 'ASport team']],
      ['vespas', ['AInjection 2026', 'VESPAS website', 'VESPAS GitHub']],
      ['cmc', ['VoIP project', 'CMC GitHub']],
      ['volkswagen', []],
    ].every(([organization, labels]) =>
      JSON.stringify(results.en.organizationNetworkLabels[organization]) === JSON.stringify(labels)),
    'organization branch labels are localized in English without changing their destinations',
  ],
  [
    results.en.discordGuide === 'Copy the username, then open Friends → Add Friend.',
    'the Discord add-friend guidance is translated in English',
  ],
  [results.en.multiagentSkill === 'Multi-agent Orchestration', 'the multi-agent skill tag is translated in English'],
  [
    JSON.stringify(results.en.additionalCredentialTitles) === JSON.stringify([
      'Digital Back-End Track — Santander Tech+',
      'Cybersecurity Fundamentals',
    ]),
    'additional credential titles are translated for the English presentation',
  ],
  [
    results.en.credentialVerificationNote === 'external verification links',
    'the consolidated credential-verification note is translated in English',
  ],
  [
    results.englishReloadChipLinks.total === 127 && results.englishReloadChipLinks.linked === 127,
    'all documentation chips remain linked when English is the saved language at page load',
  ],
  [results.tccPdf.status === 200 && results.tccPdf.type === 'application/pdf', 'TCC PDF is readable from the portfolio'],
  [results.mobileMenu.before.button && results.mobileMenu.before.menu, 'mobile navigation controls exist'],
  [results.mobileMenu.before.expanded === 'false' && results.mobileMenu.before.hidden === true, 'mobile navigation starts collapsed'],
  [results.mobileMenu.after.expanded === 'true' && results.mobileMenu.after.hidden === false, 'mobile navigation opens'],
  [
    results.mobileOrgNetwork.before.present && results.mobileOrgNetwork.before.expanded === 'false' &&
      results.mobileOrgNetwork.before.hidden === 'true' && results.mobileOrgNetwork.after.expanded === 'true' &&
      results.mobileOrgNetwork.after.hidden === 'false' && results.mobileOrgNetwork.after.open === 'true' &&
      results.mobileOrgNetwork.after.branchCount === 3 && results.mobileOrgNetwork.after.logoToggleDistance <= 48,
    'the dedicated mobile node button expands the VESPAS branch list without relying on hover',
  ],
  [results.mobileOverflowX === false, 'mobile layout has no horizontal overflow'],
  [
    results.mobileBrandShields.map(image => image.context).join(',') === 'hero,about,footer' &&
      results.mobileBrandShields.every(image => image.naturalWidth === 500 && image.width === image.height) &&
      results.mobileBrandShields.find(image => image.context === 'hero')?.width === 56 &&
      results.mobileBrandShields.find(image => image.context === 'about')?.width === 80 &&
      results.mobileBrandShields.find(image => image.context === 'footer')?.width === 56,
    'the authorial shield keeps its intended mobile hierarchy and square proportions',
  ],
  [
      results.mobileAsciiPortrait.naturalWidth === 3074 &&
      results.mobileAsciiPortrait.naturalHeight === 3208 &&
      results.mobileAsciiPortrait.height >= 318 && results.mobileAsciiPortrait.height <= 320 &&
      results.mobileAsciiPortrait.withinViewport,
    'the ASCII portrait loads at its intended mobile height without horizontal overflow',
  ],
  [results.mobileExperienceLogoOverlaps.length === 0, 'mobile employer logos do not overlap experience titles'],
  [
    results.mobilePortalHeader.present && results.mobilePortalHeader.pathFitsOneLine &&
      results.mobilePortalHeader.actionsUseOwnRow,
    'the Portal path stays readable and its two actions use a separate row on mobile',
  ],
  [results.mobileProjectPathWraps.length === 0, 'project path labels remain readable on one line at mobile width'],
  [
    !results.mobileLinkedinAvailability.present,
    'no Open to Work status is shown on mobile',
  ],
  [
    results.mobileAmbientPlayer.present && results.mobileAmbientPlayer.withinViewport &&
      results.mobileAmbientPlayer.sideGapsBalanced && results.mobileAmbientPlayer.bottomClearance >= 12 &&
      results.mobileAmbientPlayer.bodyBottomPadding >= results.mobileAmbientPlayer.height + 12,
    'the mobile ambient player respects balanced safe-area clearance without covering final content',
  ],
  [results.mobileAiSkillGroup.graphHidden, 'the dense relationship graph remains hidden on mobile'],
  [
    results.profile.lineIcons.length === 20 && results.profile.spriteSymbols.length === 17,
    'the page renders 20 semantic instances from 17 unique local symbols',
  ],
  [
    results.profile.lineIcons.every(icon => icon.href?.startsWith('#icon-')),
    'every line icon references the local inline sprite',
  ],
  [results.iconNetworkRequests.length === 0, 'no runtime request is made to an external icon service'],
  [results.en.iconMap === results.profile.iconMap, 'switching to English preserves the semantic icon map'],
  [results.reducedMotion.iconTransform === 'none', 'reduced-motion mode disables icon hover translation'],
  [results.reducedMotionOrgNetwork === '0s', 'reduced-motion mode removes organization-graph transitions'],
  [
    results.reducedMotionAmbientPlayer.transforms.every(v => v === '' || v === 'none'),
    'equalizer bars stay static under prefers-reduced-motion',
  ],
  [results.profile.employerLogos.length === 6, 'each employer group has one logo'],
  [results.profile.employerLogos.every(l => l.alt && l.alt.length > 0), 'all employer logos have alt text'],
  [
    results.profile.employerLogos.every(l => l.bg === (l.alt === 'Possamai Software Studio' ? 'light' : 'dark')),
    'employer logos use the dark pill, except the Possamai mark, which keeps its light background until a dark version exists',
  ],
  [
    results.profile.reconGraph.canvasPresent && results.profile.reconGraph.canvasAriaHidden === 'true',
    'the recon-graph canvas exists and is decorative (aria-hidden)',
  ],
  [
    results.profile.reconGraph.netgraphPresent && results.profile.reconGraph.skillHubs === 5 &&
      results.profile.reconGraph.nodeCount === 5 && results.profile.reconGraph.edgeCount === 5,
    'the skills constellation uses five aligned domain nodes and a restrained five-edge backbone',
  ],
  [
    results.profile.reconGraph.rightHubIconGaps.every(gap => gap >= 22),
    'right-column graph hubs keep comfortable clearance from their heading icons',
  ],
  [
    results.profile.reconGraph.aiBackboneOffset !== null && results.profile.reconGraph.aiBackboneOffset <= 1.5,
    'the applied-AI backbone is centered on the text label rather than the combined icon-and-label heading',
  ],
  [
    results.profile.reconGraph.relationCount === 59 &&
      results.profile.reconGraph.relationsByStrength.strong === 26 &&
      results.profile.reconGraph.relationsByStrength.medium === 24 &&
      results.profile.reconGraph.relationsByStrength.weak === 9 &&
      results.profile.reconGraph.relationEndpointsValid && results.profile.reconGraph.relationKeysUnique &&
      results.skillRelation.present &&
      results.skillRelation.sourceActive && results.skillRelation.targetRelated &&
      results.skillRelation.edgeHot && results.skillRelation.connectsSource && results.skillRelation.connectsTarget,
    'the weighted relationship map has valid unique endpoints and paths connected to tag boundaries',
  ],
  [
    results.profile.reconGraph.defaultStrengthOpacity.strong > results.profile.reconGraph.defaultStrengthOpacity.medium &&
      results.profile.reconGraph.defaultStrengthOpacity.medium > results.profile.reconGraph.defaultStrengthOpacity.weak &&
      results.profile.reconGraph.legendTitle === 'correlação' &&
      ['direta', 'fluxo', 'contexto'].every(label =>
        results.profile.reconGraph.legend.some(item => item.label === label)),
    'strong, workflow and contextual relationships have a clear resting-state hierarchy and labeled Portuguese legend',
  ],
  [
    results.kaliRelations.edgeCount === 4 && results.kaliRelations.relatedCount === 4 &&
      results.kaliRelations.strengths.every(strength => strength === 'strong'),
    'Kali Linux acts as a visual hub for Nmap, Burp Suite, Metasploit and Wireshark',
  ],
  [
    results.owaspRelations.sourceActive &&
      results.owaspRelations.edgeStrengths.join('|') === 'medium|medium|medium|strong|weak' &&
      [
        ['apis-rest', 'medium'], ['burp-suite', 'strong'], ['cvss', 'medium'],
        ['iso-27001', 'weak'], ['nestjs', 'medium'],
      ].every(([skill, strength]) => results.owaspRelations.relatedTags.some(tag =>
        tag.skill === skill && tag.strength === strength)),
    'keyboard focus reveals OWASP Top 10 relationships at their correct strength levels',
  ],
  [
    results.profile.reconGraph.aiSatelliteCount === 4 &&
      results.profile.reconGraph.aiSatelliteEdgeCount === 4 &&
      results.aiClusterInteraction.satellitePresent && results.aiClusterInteraction.satelliteHot &&
      results.aiClusterInteraction.edgeHot,
    'applied AI is marked by four semantic satellites that respond to their related tags',
  ],
  [!results.profile.reconGraph.reticlePresent, 'the cursor-like reticle is absent'],
  [
    results.profile.reconGraph.graphUseRefs === 0 && results.profile.reconGraph.graphLineIcons === 0,
    'attack-graph layers add no sprite icon references (18/16 icon budget stays intact)',
  ],
  [
    results.reducedMotionRecon.canvasAnimating === 'false' && !results.reducedMotionRecon.scanIntroPresent &&
      results.reducedMotionRecon.relationAnimation === 'none',
    'reduced-motion halts the recon animation loop, skips the scan intro and keeps relationships static',
  ],
];

const failures = assertions.filter(([passed]) => !passed).map(([, message]) => message);
console.log(JSON.stringify(results, null, 2));
console.log(`Screenshots em: ${outDir}`);
if (failures.length) {
  console.error(`Falhas (${failures.length}):\n- ${failures.join('\n- ')}`);
  process.exitCode = 1;
}
