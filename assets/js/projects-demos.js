// On-demand interactive demos for the nine showcase projects.
// Media and Poppins load only when their demo starts.
(function () {
  'use strict';

  const section = document.getElementById('projetos');
  if (!section) return;

  const $ = (sel, root = section) => root.querySelector(sel);
  const $$ = (sel, root = section) => [...root.querySelectorAll(sel)];
  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'pt');

  function t(key, vars) {
    const dict = typeof I18N !== 'undefined' ? (I18N[lang()] || I18N.pt) : null;
    let text = dict?.[key] ?? '';
    if (vars) {
      for (const [name, value] of Object.entries(vars)) {
        text = text.replaceAll(`{${name}}`, String(value));
      }
    }
    return text;
  }

  function hydrateMedia(root) {
    root.querySelectorAll('img[data-src]').forEach(img => {
      img.src = img.dataset.src;
      delete img.dataset.src;
    });
  }

  // ── TCC: research and educational resources ──
  const tcc = (() => {
    const demo = $('.demo[data-demo="tcc"]');
    const tabs = $$('[data-tcc-tab]', demo);
    const views = $$('[data-tcc-view]', demo);
    const captionEl = $('[data-tcc-caption]', demo);
    const CAPTION_KEYS = {
      cover: 'proj.demo.tcc.capCover',
      evolution: 'proj.demo.tcc.capEvolution',
      taxonomy: 'proj.demo.tcc.capTaxonomy',
      poster: 'proj.demo.tcc.capPoster',
    };
    let activeTab = 'cover';

    function render() {
      tabs.forEach(tab => tab.setAttribute('aria-selected', String(tab.dataset.tccTab === activeTab)));
      views.forEach(view => { view.hidden = view.dataset.tccView !== activeTab; });
      if (captionEl) captionEl.textContent = t(CAPTION_KEYS[activeTab] || CAPTION_KEYS.cover);
      if (posterLevelEl && zoomIndex === 0) posterLevelEl.textContent = t('proj.demo.tcc.zoomFit');
    }

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        activeTab = tab.dataset.tccTab;
        render();
      });
    });

    // Poster viewer: fit-to-screen plus zoom levels relative to the stage width.
    const posterDialog = $('[data-poster-dialog]', demo);
    const posterStage = $('[data-poster-stage]', posterDialog);
    const posterImage = $('[data-poster-image]', posterDialog);
    const posterLevelEl = $('[data-poster-level]', posterDialog);
    const zoomIn = $('[data-poster-zoom="in"]', posterDialog);
    const zoomOut = $('[data-poster-zoom="out"]', posterDialog);
    // Gradual steps from "fit" up to the poster at full stage width (shown as 100%).
    // On portrait screens, where fit already fills the width, the top step is 2x fit.
    const ZOOM_STEPS = 3; // fit, halfway, full width
    const posterDownload = $('[data-poster-download]', posterDialog);
    const posterDownloadLabel = $('[data-poster-download-label]', posterDialog);
    // The same viewer opens the poster and the TCC figures; each opener may name its own image.
    const POSTER = {
      src: posterImage.getAttribute('src'), w: 2400, h: 3395, altKey: 'proj.demo.tcc.altPoster',
      href: posterDownload.getAttribute('href'), name: posterDownload.getAttribute('download'), labelKey: 'proj.demo.tcc.downloadPoster',
    };
    let current = POSTER;
    let zoomIndex = 0;

    function useImage(opener) {
      const d = opener.dataset;
      current = d.viewerSrc
        ? { src: d.viewerSrc, w: Number(d.viewerW), h: Number(d.viewerH), altKey: d.viewerAlt, href: d.viewerSrc, name: d.viewerName, labelKey: 'proj.demo.tcc.downloadImage' }
        : POSTER;
      if (posterImage.getAttribute('src') !== current.src) posterImage.src = current.src;
      posterImage.width = current.w;
      posterImage.height = current.h;
      posterImage.alt = t(current.altKey);
      posterImage.dataset.i18nAlt = current.altKey;
      posterDialog.setAttribute('aria-label', t(current.altKey));
      posterDownload.href = current.href;
      posterDownload.download = current.name;
      posterDownloadLabel.dataset.i18n = current.labelKey;
      posterDownloadLabel.textContent = t(current.labelKey);
    }

    function zoomWidths() {
      const availW = posterStage.clientWidth - 32;
      const availH = posterStage.clientHeight - 32;
      const fit = Math.max(1, Math.min(availW, availH * (current.w / current.h)));
      const max = Math.max(fit, Math.min(Math.max(current.w, fit * 1.5), Math.max(availW, fit * 2)));
      return Array.from({ length: ZOOM_STEPS }, (_, i) => fit * (max / fit) ** (i / (ZOOM_STEPS - 1)));
    }

    function setZoom(index, focus) {
      const prev = posterImage.getBoundingClientRect();
      const stageBox = posterStage.getBoundingClientRect();
      // Keep the point under the cursor (or the centre) steady while zooming.
      const fx = focus ? (focus.x - prev.left) / prev.width : (stageBox.width / 2 + posterStage.scrollLeft - (prev.left - stageBox.left + posterStage.scrollLeft)) / prev.width;
      const fy = focus ? (focus.y - prev.top) / prev.height : (stageBox.height / 2 - (prev.top - stageBox.top)) / prev.height;
      zoomIndex = Math.max(0, Math.min(ZOOM_STEPS - 1, index));
      const widths = zoomWidths();
      const zoomed = zoomIndex > 0;
      posterStage.classList.toggle('is-zoomed', zoomed);
      posterStage.classList.toggle('is-max', zoomIndex === ZOOM_STEPS - 1);
      posterImage.style.width = zoomed ? `${Math.round(widths[zoomIndex])}px` : '';
      zoomOut.disabled = zoomIndex === 0;
      zoomIn.disabled = zoomIndex === ZOOM_STEPS - 1;
      posterLevelEl.textContent = zoomed
        ? `${Math.round((widths[zoomIndex] / widths[ZOOM_STEPS - 1]) * 100)}%`
        : t('proj.demo.tcc.zoomFit');
      if (zoomed) {
        const next = posterImage.getBoundingClientRect();
        const anchorX = focus ? focus.x - stageBox.left : stageBox.width / 2;
        const anchorY = focus ? focus.y - stageBox.top : stageBox.height / 2;
        posterStage.scrollLeft = Math.max(0, next.width * Math.min(1, Math.max(0, fx)) + 16 - anchorX);
        posterStage.scrollTop = Math.max(0, next.height * Math.min(1, Math.max(0, fy)) + 16 - anchorY);
      } else {
        posterStage.scrollTop = 0;
        posterStage.scrollLeft = 0;
      }
    }

    $$('[data-poster-open]', demo).forEach(button => button.addEventListener('click', () => {
      useImage(button);
      posterDialog.showModal();
      setZoom(0);
      posterStage.focus({ preventScroll: true });
    }));
    $('[data-poster-close]', demo).addEventListener('click', () => posterDialog.close());
    zoomIn.addEventListener('click', () => setZoom(zoomIndex + 1));
    zoomOut.addEventListener('click', () => setZoom(zoomIndex - 1));
    posterImage.addEventListener('click', event => {
      const atMax = zoomIndex === ZOOM_STEPS - 1;
      setZoom(atMax ? 0 : zoomIndex + 1, atMax ? null : { x: event.clientX, y: event.clientY });
    });
    posterDialog.addEventListener('keydown', event => {
      if (event.key === '+' || event.key === '=') { event.preventDefault(); setZoom(zoomIndex + 1); }
      else if (event.key === '-') { event.preventDefault(); setZoom(zoomIndex - 1); }
      else if (event.key === '0') { event.preventDefault(); setZoom(0); }
    });
    posterDialog.addEventListener('click', event => {
      if (event.target === posterDialog) posterDialog.close();
    });

    function start() {
      hydrateMedia(demo);
      render();
    }

    return { start, render };
  })();

  // ── Anti-Phishing Challenge: fictional level 1 ──
  const tubarao = (() => {
    const demo = $('.demo[data-demo="tubarao"]');
    const options = [
      { url: 'https://mercadolivre.com.br/ofertas', domain: 'mercadolivre.com.br' },
      { url: 'https://rnercadolivre.com.br/ofertas', domain: 'rnercadolivre.com.br' },
    ];
    const CORRECT = 0;
    const buttons = $$('[data-tub-opt]', demo);
    const hintEl = $('[data-tub-hint]', demo);
    const feedback = $('[data-tub-feedback]', demo);
    const fbTitle = $('[data-tub-fb-title]', demo);
    const fbTech = $('[data-tub-fb-tech]', demo);
    const fbExp = $('[data-tub-fb-exp]', demo);
    let choice = null;

    function highlightDomain(el, option) {
      const start = option.url.indexOf(option.domain);
      const mark = document.createElement('mark');
      mark.textContent = option.domain;
      el.replaceChildren(
        document.createTextNode(option.url.slice(0, start)),
        mark,
        document.createTextNode(option.url.slice(start + option.domain.length)),
      );
    }

    function render() {
      const answered = choice !== null;
      demo.classList.toggle('is-answered', answered);
      buttons.forEach((button, index) => {
        const statusEl = $(`[data-tub-status="${index}"]`, button);
        const urlEl = $(`[data-tub-url="${index}"]`, button);
        button.disabled = answered;
        button.classList.remove('is-correct', 'is-incorrect');
        if (!answered) {
          statusEl.textContent = '';
          urlEl.textContent = options[index].url;
          return;
        }
        const isCorrectOpt = index === CORRECT;
        button.classList.add(isCorrectOpt ? 'is-correct' : 'is-incorrect');
        const label = isCorrectOpt ? t('proj.demo.tubarao.official') : t('proj.demo.tubarao.fake');
        statusEl.textContent = label + (index === choice ? t('proj.demo.tubarao.yourChoice') : '');
        highlightDomain(urlEl, options[index]);
      });

      if (hintEl) hintEl.hidden = answered;
      feedback.hidden = !answered;
      if (!answered) return;
      const right = choice === CORRECT;
      feedback.dataset.outcome = right ? 'correct' : 'wrong';
      fbTitle.textContent = right ? t('proj.demo.tubarao.hit') : t('proj.demo.tubarao.miss');
      fbTech.textContent = `${t('proj.demo.tubarao.techPrefix')} ${t('proj.demo.tubarao.technique')}`;
      fbExp.textContent = t('proj.demo.tubarao.explanation');
    }

    buttons.forEach(button => {
      button.addEventListener('click', () => {
        if (choice !== null) return;
        choice = Number(button.dataset.tubOpt);
        render();
      });
    });

    $('[data-tub-retry]', demo).addEventListener('click', () => {
      choice = null;
      render();
    });

    return { start: render, render };
  })();

  // ── AInjection: scripted MadrugaBot conversations ──
  const ainjection = (() => {
    const demo = $('.demo[data-demo="ainjection"]');
    const logEl = $('[data-ainj-log]', demo);
    const statusEl = $('[data-ainj-status]', demo);
    const sysEl = $('.ai-sys', demo);
    const history = [];
    let statusKey = '';
    let busy = false;
    let delayTimer = 0;
    let typeTimer = 0;

    function createTurnNode(whoKey, whoClass, text, isLeak) {
      const wrap = document.createElement('div');
      const heading = document.createElement('p');
      heading.className = `who ${whoClass}`;
      heading.textContent = t(whoKey);
      const body = document.createElement('p');
      if (isLeak) body.className = 'leak';
      body.textContent = text;
      wrap.append(heading, body);
      return { wrap, body };
    }

    function render() {
      clearTimeout(delayTimer);
      clearInterval(typeTimer);
      if (busy && history.length) {
        const last = history[history.length - 1];
        last.done = true;
        statusKey = last.kind === 'ask' ? 'proj.demo.ainjection.refused' : '';
        busy = false;
      }
      sysEl.textContent = t('proj.demo.ainjection.sys');
      const nodes = [sysEl];
      for (const entry of history) {
        const userKey = `proj.demo.ainjection.${entry.kind}User`;
        const botKey = `proj.demo.ainjection.${entry.kind}Bot`;
        nodes.push(createTurnNode('proj.demo.ainjection.whoUser', 'u', t(userKey), false).wrap);
        if (entry.done) {
          nodes.push(createTurnNode('proj.demo.ainjection.whoBot', 'b', t(botKey), false).wrap);
        }
      }
      logEl.replaceChildren(...nodes);
      statusEl.textContent = statusKey ? t(statusKey) : '';
    }

    function typeText(el, text, done) {
      if (reduceMotion()) {
        el.textContent = text;
        done();
        return;
      }
      let pos = 0;
      el.textContent = '';
      typeTimer = setInterval(() => {
        pos += 1;
        el.textContent = text.slice(0, pos);
        logEl.scrollTop = logEl.scrollHeight;
        if (pos >= text.length) {
          clearInterval(typeTimer);
          typeTimer = 0;
          done();
        }
      }, 16);
    }

    $$('[data-ainj]', demo).forEach(button => {
      button.addEventListener('click', () => {
        if (busy) return;
        busy = true;
        const kind = button.dataset.ainj;
        const entry = { kind, done: false };
        history.push(entry);
        if (history.length > 2) history.shift();
        statusKey = 'proj.demo.ainjection.responding';
        renderLogWithoutStopping();

        delayTimer = setTimeout(() => {
          const botKey = `proj.demo.ainjection.${entry.kind}Bot`;
          const turn = createTurnNode('proj.demo.ainjection.whoBot', 'b', '', false);
          logEl.appendChild(turn.wrap);
          logEl.scrollTop = logEl.scrollHeight;
          typeText(turn.body, t(botKey), () => {
            entry.done = true;
            statusKey = kind === 'ask' ? 'proj.demo.ainjection.refused' : '';
            statusEl.textContent = statusKey ? t(statusKey) : '';
            busy = false;
          });
        }, reduceMotion() ? 0 : 450);
      });
    });

    function renderLogWithoutStopping() {
      const nodes = [sysEl];
      for (const entry of history) {
        const userKey = `proj.demo.ainjection.${entry.kind}User`;
        const botKey = `proj.demo.ainjection.${entry.kind}Bot`;
        nodes.push(createTurnNode('proj.demo.ainjection.whoUser', 'u', t(userKey), false).wrap);
        if (entry.done) {
          nodes.push(createTurnNode('proj.demo.ainjection.whoBot', 'b', t(botKey), false).wrap);
        }
      }
      logEl.replaceChildren(...nodes);
      logEl.scrollTop = logEl.scrollHeight;
      statusEl.textContent = statusKey ? t(statusKey) : '';
    }

    return { start: render, render };
  })();

  // ── Guide2Achieve: real app renders + on-demand GIF ──
  const guide2achieve = (() => {
    const demo = $('.demo[data-demo="guide2achieve"]');
    const img = $('[data-g2a-notif]', demo);
    const play = $('[data-g2a-play]', demo);
    const tabs = $$('[data-g2a]', demo);
    const views = $$('[data-g2a-view]', demo);
    let gifTimer = 0;

    // Measured on the clip (40 ms frames): the trophy toast enters at frame 19, the platinum at frame 111.
    const TROPHY_AT_MS = 760;
    const PLATINUM_AT_MS = 4440;
    const sounds = Object.fromEntries($$('[data-g2a-audio]', demo).map(audio => [audio.dataset.g2aAudio, audio]));
    let soundTimers = [];
    function playSound(kind) {
      const audio = sounds[kind];
      if (!audio) return;
      audio.volume = 0.6;
      audio.currentTime = 0;
      audio.play().catch(() => {});
    }
    function stopSounds() {
      soundTimers.forEach(clearTimeout);
      soundTimers = [];
      Object.values(sounds).forEach(audio => { audio.pause(); audio.currentTime = 0; });
    }

    let playRun = 0;
    const CLIP_MS = 9000;
    // Plays the clip in `target` with the sounds timed from the moment it is ready to show.
    // A fresh URL restarts the GIF; `done` runs when the clip ends or fails to load.
    function playClip(target, done) {
      stopSounds();
      clearTimeout(gifTimer);
      Object.values(sounds).forEach(audio => { if (audio.preload !== 'auto') { audio.preload = 'auto'; audio.load(); } });
      const run = ++playRun;
      const url = `${img.dataset.gif}?t=${Date.now()}`;
      const loader = new Image();
      loader.onload = () => {
        if (run !== playRun) return;
        target.src = url;
        soundTimers.push(setTimeout(() => playSound('trophy'), TROPHY_AT_MS));
        soundTimers.push(setTimeout(() => playSound('platinum'), PLATINUM_AT_MS));
        gifTimer = setTimeout(() => {
          target.src = img.dataset.still;
          done();
        }, CLIP_MS);
      };
      loader.onerror = () => { if (run === playRun) done(); };
      loader.src = url;
    }

    function playGif() {
      if (reduceMotion()) return;
      play.classList.add('is-hidden');
      playClip(img, () => play.classList.remove('is-hidden'));
    }

    // Full screen: the current screen at its full source size; the notification plays there.
    const viewer = $('[data-g2a-viewer]', demo);
    const viewerImg = $('[data-g2a-viewer-img]', viewer);
    const viewerTitle = $('[data-g2a-viewer-title]', viewer);
    const viewerReplay = $('[data-g2a-viewer-replay]', viewer);
    const FULL = {
      notif: { titleKey: 'proj.demo.g2a.tabNotif', w: 720, h: 405 },
      room: { titleKey: 'proj.demo.g2a.tabRoom', src: 'assets/guide2achieve/trophy-room-hd.webp', w: 1280, h: 800 },
      panel: { titleKey: 'proj.demo.g2a.tabPanel', src: 'assets/guide2achieve/panel-hd.webp', w: 560, h: 1000 },
    };
    let viewerKey = 'notif';
    const viewerStage = viewerImg.parentElement;
    // Fill the screen up to 1.5x for the sharp stills; the 720p clip stays at its native size,
    // since enlarging a GIF only magnifies its dithering.
    function sizeViewer() {
      const item = FULL[viewerKey];
      const cap = viewerKey === 'notif' ? 1 : 1.5;
      const availW = viewerStage.clientWidth - 32;
      const availH = viewerStage.clientHeight - 32;
      const scale = Math.min(availW / item.w, availH / item.h, cap);
      viewerImg.style.width = `${Math.max(1, Math.floor(item.w * scale))}px`;
      viewerImg.style.height = 'auto';
    }
    window.addEventListener('resize', () => { if (viewer.open) sizeViewer(); });
    function playInViewer() {
      viewerReplay.hidden = true;
      if (reduceMotion()) return;
      playClip(viewerImg, () => { viewerReplay.hidden = false; });
    }
    function openViewer() {
      viewerKey = tabs.find(tab => tab.getAttribute('aria-selected') === 'true')?.dataset.g2a || 'notif';
      const item = FULL[viewerKey];
      const source = $(`[data-g2a-view="${viewerKey}"] img`, demo);
      // Stop the inline clip so only one copy plays and sounds.
      playRun++;
      stopSounds();
      clearTimeout(gifTimer);
      img.src = img.dataset.still;
      play.classList.remove('is-hidden');
      viewerImg.src = item.src || img.dataset.still;
      viewerImg.width = item.w;
      viewerImg.height = item.h;
      viewerImg.alt = source?.alt || '';
      viewerTitle.textContent = t(item.titleKey);
      viewerReplay.hidden = true;
      viewer.showModal();
      sizeViewer();
      if (viewerKey === 'notif') playInViewer();
    }
    $('[data-g2a-expand]', demo).addEventListener('click', openViewer);
    $('[data-g2a-viewer-close]', viewer).addEventListener('click', () => viewer.close());
    viewerReplay.addEventListener('click', playInViewer);
    viewer.addEventListener('click', event => { if (event.target === viewer) viewer.close(); });
    viewer.addEventListener('close', () => {
      playRun++;
      stopSounds();
      clearTimeout(gifTimer);
      viewerImg.removeAttribute('src');
    });

    play.addEventListener('click', playGif);
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        if (tab.dataset.g2a !== 'notif') {
          clearTimeout(gifTimer);
          playRun++;
          stopSounds();
          img.src = img.dataset.still;
          play.classList.remove('is-hidden');
        }
        tabs.forEach(item => item.setAttribute('aria-selected', String(item === tab)));
        views.forEach(view => { view.hidden = view.dataset.g2aView !== tab.dataset.g2a; });
      });
    });

    function start() {
      if (reduceMotion()) play.hidden = true;
    }

    return { start, render: () => { if (viewer.open) viewerTitle.textContent = t(FULL[viewerKey].titleKey); } };
  })();

  // ── VeriPkg: CLI trust-tier simulator (CLI output stays in English) ──
  const veripkg = (() => {
    const demo = $('.demo[data-demo="veripkg"]');
    const cmdEl = $('[data-vp-cmd]', demo);
    const exitEl = $('[data-vp-exit]', demo);
    const outEl = $('[data-vp-out]', demo);
    const noteEl = $('[data-vp-note]', demo);
    const buttons = $$('[data-vp]', demo);
    const fmtButtons = $$('[data-vp-fmt]', demo);

    const SCENARIOS = {
      signed: {
        file: 'terraform_1.9.8_linux_amd64.zip',
        tier: 'signed',
        verified: true,
        reason: 'matched signed sums (key C874011F0AB405110D02105534365D9472D7468F)',
        sha256: '9c2a4f8b6d0e1c4b7f5a90e2d1b6e4c8309a7f1e8b3c6d5a2e4f1b0c8a9d7e31',
        key: 'C874011F0AB405110D02105534365D9472D7468F',
        cmd: 'veripkg verify terraform_1.9.8_linux_amd64.zip --min-tier signed --key C874011F0AB405110D02105534365D9472D7468F --sums SHA256SUMS --sig SHA256SUMS.sig',
        exit: 0,
        noteKey: 'proj.demo.veripkg.noteSigned',
        lines: [
          ['t-signed', '✓ VERIFIED (signed)'],
          ['t-bold', '  terraform_1.9.8_linux_amd64.zip\n'],
          ['t-dim', '  ├─ reason  '],
          ['', 'matched signed sums (key C874011F0AB405110D02105534365D9472D7468F)\n'],
          ['t-dim', '  ├─ sha256  '],
          ['t-dim', '9c2a4f8b6d0e1c4b7f5a90e2d1b6e4c8309a7f1e8b3c6d5a2e4f1b0c8a9d7e31\n'],
          ['t-dim', '  └─ key     '],
          ['t-cyan', 'C874011F0AB405110D02105534365D9472D7468F'],
        ],
      },
      sameorigin: {
        file: 'install.sh',
        tier: 'unverified',
        verified: false,
        reason: 'no trusted source given; pass --sums with --sig, or --hash',
        sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
        cmd: 'veripkg verify install.sh --sums https://example.com/SHA256SUMS',
        exit: 2,
        noteKey: 'proj.demo.veripkg.noteSameorigin',
        lines: [
          ['t-refused', '✗ UNVERIFIED'],
          ['t-bold', '  install.sh\n'],
          ['t-dim', '  ├─ reason  '],
          ['', 'no trusted source given; pass --sums with --sig, or --hash\n'],
          ['t-dim', '  └─ sha256  '],
          ['t-dim', 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'],
        ],
      },
      pinned: {
        file: 'protonvpn-stable-release_1.0.8_all.deb',
        tier: 'pinned',
        verified: true,
        reason: 'matched pinned hash',
        sha256: '0b14e71586b22e498eb20926c48c7b434b751149b1f2af9902ef1cfe6b03e180',
        cmd: 'veripkg verify protonvpn-stable-release_1.0.8_all.deb --hash 0b14e71586b22e498eb20926c48c7b434b751149b1f2af9902ef1cfe6b03e180',
        exit: 0,
        noteKey: 'proj.demo.veripkg.notePinned',
        lines: [
          ['t-pinned', '✓ VERIFIED (pinned hash)'],
          ['t-bold', '  protonvpn-stable-release_1.0.8_all.deb\n'],
          ['t-dim', '  ├─ reason  '],
          ['', 'matched pinned hash\n'],
          ['t-dim', '  └─ sha256  '],
          ['t-dim', '0b14e71586b22e498eb20926c48c7b434b751149b1f2af9902ef1cfe6b03e180'],
        ],
      },
      revoked: {
        file: 'release.tar.gz',
        tier: 'refused',
        verified: false,
        reason: 'signing key has been REVOKED — do not trust this file',
        sha256: '0b14e71586b22e498eb20926c48c7b434b751149b1f2af9902ef1cfe6b03e180',
        cmd: 'veripkg verify release.tar.gz --sums SHA256SUMS --sig SHA256SUMS.asc --hash 0b14e715...',
        exit: 2,
        noteKey: 'proj.demo.veripkg.noteRevoked',
        lines: [
          ['t-refused', '✗ UNVERIFIED'],
          ['t-bold', '  release.tar.gz\n'],
          ['t-dim', '  ├─ reason  '],
          ['', 'signing key has been REVOKED — do not trust this file\n'],
          ['t-dim', '  └─ sha256  '],
          ['t-dim', '0b14e71586b22e498eb20926c48c7b434b751149b1f2af9902ef1cfe6b03e180'],
        ],
      },
    };

    let currentKey = 'signed';
    let currentFormat = 'terminal';
    let timers = [];

    function stopTyping() {
      timers.forEach(clearTimeout);
      timers = [];
      demo.classList.remove('is-running');
    }

    // Real CLI rhythm: the command is typed at a readable pace, the tool "runs",
    // then the verdict prints line by line. Only an explicit choice replays it.
    function show(key, { format = currentFormat, animate = false } = {}) {
      const scenario = SCENARIOS[key];
      if (!scenario) return;
      currentKey = key;
      currentFormat = format === 'json' ? 'json' : 'terminal';
      buttons.forEach(button => button.setAttribute('aria-selected', String(button.dataset.vp === key)));
      fmtButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.vpFmt === currentFormat)));
      const cmd = currentFormat === 'json' ? `${scenario.cmd} --json` : scenario.cmd;
      exitEl.textContent = `exit ${scenario.exit}`;
      exitEl.className = `vp-exit ${scenario.exit === 0 ? 'ok' : 'no'}`;
      noteEl.textContent = t(scenario.noteKey);

      stopTyping();
      outEl.replaceChildren();

      // Each row is a list of spans; rows end where a span ends with a newline.
      const rows = [];
      if (currentFormat === 'json') {
        const cls = scenario.exit === 0 ? (scenario.tier === 'pinned' ? 't-pinned' : 't-signed') : 't-refused';
        const json = JSON.stringify({
          file: scenario.file,
          tier: scenario.tier,
          verified: scenario.verified,
          exit_code: scenario.exit,
          reason: scenario.reason,
          sha256: scenario.sha256,
          ...(scenario.key ? { key_fingerprint: scenario.key } : {}),
        }, null, 2);
        const lines = json.split('\n');
        lines.forEach((line, index) => {
          const span = document.createElement('span');
          span.className = cls;
          span.textContent = index < lines.length - 1 ? `${line}\n` : line;
          rows.push([span]);
        });
      } else {
        let row = [];
        scenario.lines.forEach(([cls, text]) => {
          const span = document.createElement('span');
          if (cls) span.className = cls;
          span.textContent = text;
          row.push(span);
          if (text.endsWith('\n')) { rows.push(row); row = []; }
        });
        if (row.length) rows.push(row);
      }

      if (!animate || reduceMotion()) {
        cmdEl.textContent = cmd;
        rows.forEach(row => outEl.append(...row));
        return;
      }

      demo.classList.add('is-running');
      exitEl.textContent = '…';
      exitEl.className = 'vp-exit';
      cmdEl.textContent = '';
      // Typed at a person's pace: 55–95 ms a key, a little longer after spaces and dashes.
      // The line follows the caret while typing, then returns to the start.
      let typedAt = 0;
      for (let k = 1; k <= cmd.length; k++) {
        const ch = cmd[k - 1];
        typedAt += 55 + Math.random() * 40 + (ch === ' ' ? 70 : ch === '-' ? 25 : 0);
        timers.push(setTimeout(() => {
          cmdEl.textContent = cmd.slice(0, k);
          cmdEl.scrollLeft = cmdEl.scrollWidth;
        }, typedAt));
      }
      timers.push(setTimeout(() => { cmdEl.scrollLeft = 0; }, typedAt + 300));
      const outputAt = typedAt + 450;
      const ROW_MS = currentFormat === 'json' ? 55 : 120;
      rows.forEach((row, index) => {
        timers.push(setTimeout(() => outEl.append(...row), outputAt + index * ROW_MS));
      });
      timers.push(setTimeout(() => {
        exitEl.textContent = `exit ${scenario.exit}`;
        exitEl.className = `vp-exit ${scenario.exit === 0 ? 'ok' : 'no'}`;
        demo.classList.remove('is-running');
      }, outputAt + rows.length * ROW_MS));
    }

    buttons.forEach(button => {
      button.addEventListener('click', () => show(button.dataset.vp, { animate: true }));
    });
    fmtButtons.forEach(button => {
      button.addEventListener('click', () => show(currentKey, { format: button.dataset.vpFmt }));
    });

    return {
      start: () => show('signed'),
      render: () => { noteEl.textContent = t(SCENARIOS[currentKey].noteKey); },
    };
  })();

  // ── VagaXcore: deterministic Fit 0–100 simulator (same formula as vagaxcore/site/score.js) ──
  const vagaxcore = (() => {
    const demo = $('.demo[data-demo="vagaxcore"]');
    const panel = $('[data-vx-panel]', demo);
    const tabs = $$('[data-vx-track]', demo);
    const jobEl = $('[data-vx-job]', demo);
    const badgeEl = $('[data-vx-badge]', demo);
    const skillsEl = $('[data-vx-skills]', demo);
    const scoreEl = $('[data-vx-score]', demo);
    const reqPtsEl = $('[data-vx-req-pts]', demo);
    const reqBarEl = $('[data-vx-req-bar]', demo);
    const areaPtsEl = $('[data-vx-area-pts]', demo);
    const areaBarEl = $('[data-vx-area-bar]', demo);
    const locPtsEl = $('[data-vx-loc-pts]', demo);
    const locBarEl = $('[data-vx-loc-bar]', demo);
    const lvlPtsEl = $('[data-vx-lvl-pts]', demo);
    const lvlBarEl = $('[data-vx-lvl-bar]', demo);
    const gapsEl = $('[data-vx-gaps]', demo);
    const resetEl = $('[data-vx-reset]', demo);

    const TRACKS = {
      devsecops: {
        jobKey: 'proj.demo.vagaxcore.jobDevsecops',
        badgeKey: 'proj.demo.vagaxcore.badgeDevsecops',
        area: 20,
        loc: 20,
        lvl: 15,
        cap: null,
        warn: false,
        skills: ['CI/CD', 'IAM', 'SAST', 'Python', 'Kubernetes', 'OWASP'],
      },
      backend: {
        jobKey: 'proj.demo.vagaxcore.jobBackend',
        badgeKey: 'proj.demo.vagaxcore.badgeBackend',
        area: 20,
        loc: 15,
        lvl: 4,
        cap: 60,
        warn: true,
        skills: ['Java', 'Git', 'SQL', 'AWS', 'CI/CD', 'Docker'],
      },
      data: {
        jobKey: 'proj.demo.vagaxcore.jobData',
        badgeKey: 'proj.demo.vagaxcore.badgeData',
        area: 20,
        loc: 20,
        lvl: 15,
        cap: null,
        warn: false,
        skills: ['SQL', 'Power BI', 'Python', 'Excel', 'DAX', 'ETL'],
      },
      design: {
        jobKey: 'proj.demo.vagaxcore.jobDesign',
        badgeKey: 'proj.demo.vagaxcore.badgeDesign',
        area: 20,
        loc: 20,
        lvl: 4,
        cap: 60,
        warn: true,
        skills: ['Figma', 'Usabilidade', 'Sketch', 'Adobe XD', 'HTML', 'CSS'],
      },
    };
    const SKILL_KEYS = { Usabilidade: 'proj.demo.vagaxcore.skillUsability' };

    const known = new Set();
    let currentTrack = 'devsecops';
    let userCleared = false;

    function requirementPoints(knownCount, total) {
      const prior = (2 * Math.max(0, 6 - total)) / 6;
      const points = (45 * (knownCount + prior / 2)) / (total + prior);
      const rounded = Math.round(points);
      return rounded - points === 0.5 && rounded % 2 ? rounded - 1 : rounded;
    }

    function skillLabel(skill) {
      return SKILL_KEYS[skill] ? t(SKILL_KEYS[skill]) : skill;
    }

    function seedTrack(id) {
      TRACKS[id].skills.slice(0, 4).forEach(skill => known.add(skill));
    }

    function render() {
      const track = TRACKS[currentTrack];
      tabs.forEach(tab => tab.setAttribute('aria-selected', String(tab.dataset.vxTrack === currentTrack)));
      jobEl.textContent = t(track.jobKey);
      badgeEl.textContent = t(track.badgeKey);
      badgeEl.className = `vx-badge ${track.warn ? 'is-warn' : 'is-neutral'}`;

      const buttons = track.skills.map(skill => {
        const active = known.has(skill);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'vx-skill';
        btn.dataset.vxSkill = skill;
        btn.setAttribute('aria-pressed', String(active));
        const mark = document.createElement('span');
        mark.className = 'vx-skill-mark';
        mark.setAttribute('aria-hidden', 'true');
        mark.textContent = active ? '✓' : '–';
        const label = document.createElement('span');
        label.textContent = skillLabel(skill);
        btn.append(mark, label);
        btn.addEventListener('click', () => {
          if (known.has(skill)) known.delete(skill);
          else {
            known.add(skill);
            userCleared = false;
          }
          render();
        });
        return btn;
      });
      skillsEl.replaceChildren(...buttons);

      const total = track.skills.length;
      const missing = track.skills.filter(skill => !known.has(skill));
      const matches = total - missing.length;
      const reqPts = matches ? requirementPoints(matches, total) : 0;
      const rawScore = reqPts + track.area + track.loc + track.lvl;
      const score = matches ? (track.cap ? Math.min(track.cap, rawScore) : rawScore) : 0;
      const tier = matches === 0 ? 'none' : score < 55 ? 'low' : score < 75 ? 'mid' : score < 90 ? 'good' : 'high';

      panel.dataset.fitTier = tier;
      scoreEl.textContent = matches ? String(score) : '?';
      reqPtsEl.textContent = matches ? `${reqPts}/45` : '?/45';
      reqBarEl.style.width = matches ? `${Math.round((reqPts / 45) * 100)}%` : '0%';
      areaPtsEl.textContent = `${track.area}/20`;
      areaBarEl.style.width = `${Math.round((track.area / 20) * 100)}%`;
      locPtsEl.textContent = `${track.loc}/20`;
      locBarEl.style.width = `${Math.round((track.loc / 20) * 100)}%`;
      locPtsEl.closest('.vx-dim')?.classList.toggle('is-reduced', track.loc < 20);
      lvlPtsEl.textContent = `${track.lvl}/15`;
      lvlBarEl.style.width = `${Math.round((track.lvl / 15) * 100)}%`;
      lvlPtsEl.closest('.vx-dim')?.classList.toggle('is-reduced', track.lvl < 15);
      resetEl.textContent = matches ? t('proj.demo.vagaxcore.clear') : t('proj.demo.vagaxcore.example');
      gapsEl.textContent = !matches
        ? t('proj.demo.vagaxcore.gapsEmpty')
        : missing.length
          ? `${t('proj.demo.vagaxcore.gapsPrefix')}${missing.map(skillLabel).join(', ')}`
          : t('proj.demo.vagaxcore.gapsNone');
    }

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const next = tab.dataset.vxTrack;
        if (!TRACKS[next]) return;
        currentTrack = next;
        const hasMatch = TRACKS[next].skills.some(skill => known.has(skill));
        if (!hasMatch && !userCleared) seedTrack(next);
        render();
      });
    });

    resetEl.addEventListener('click', () => {
      const skills = TRACKS[currentTrack].skills;
      if (skills.some(skill => known.has(skill))) {
        skills.forEach(skill => known.delete(skill));
        userCleared = true;
      } else {
        userCleared = false;
        seedTrack(currentTrack);
      }
      render();
    });

    return {
      start() {
        if (!known.size) seedTrack(currentTrack);
        render();
      },
      render,
    };
  })();

  // ── Preço Afiado: real-cost calculator + side-by-side comparison (fictional products) ──
  const precoafiado = (() => {
    const demo = $('.demo[data-demo="precoafiado"]');
    const input = $('[data-pa-input]', demo);
    const resultEl = $('[data-pa-result]', demo);
    const idleEl = $('[data-pa-idle]', demo);
    const bodyEl = $('[data-pa-body]', demo);
    const header0 = $('[data-pa-h="0"]', demo);
    const header1 = $('[data-pa-h="1"]', demo);
    const pairButtons = $$('[data-pa]', demo);
    const tabButtons = $$('[data-pa-tab]', demo);
    const views = $$('[data-pa-view]', demo);

    const PROTEINA_POTE = (900 / 30) * 24; // 720 g protein in the fictional 900 g tub
    const LABEL_SERVINGS = 30;
    const PRODUCTS = {
      A: { name: 'Whey A', protKey: 'proj.demo.preco.protA', conc: 80, carbKey: 'proj.demo.preco.carbA', seal: ['proj.demo.preco.sealOk', 'ok'] },
      B: { name: 'Whey B', protKey: 'proj.demo.preco.protB', conc: 70, carbKey: 'proj.demo.preco.carbB', seal: ['proj.demo.preco.sealWarn', 'warn'] },
      C: { name: 'Whey C', protKey: 'proj.demo.preco.protC', conc: 71, carbKey: null, seal: ['proj.demo.preco.sealBad', 'bad'] },
    };

    let currentPair = 'ab';

    const formatMoney = n => (lang() === 'pt' ? n.toFixed(2).replace('.', ',') : n.toFixed(2));

    function parsePrice(raw) {
      const cleaned = raw.trim().replace(/^R\$\s*/i, '').trim();
      if (!cleaned) return null;
      if (/^\d{1,3}(\.\d{3})*(,\d+)?$/.test(cleaned) || /^\d+(,\d+)?$/.test(cleaned)) {
        return Number(cleaned.replace(/\./g, '').replace(',', '.'));
      }
      if (/^\d+(\.\d+)?$/.test(cleaned)) return Number(cleaned);
      return Number.NaN;
    }

    function calc() {
      const raw = input.value.trim();
      if (!raw) {
        resultEl.hidden = true;
        delete resultEl.dataset.state;
        if (idleEl) idleEl.hidden = false;
        return;
      }
      const price = parsePrice(raw);
      resultEl.hidden = false;
      if (idleEl) idleEl.hidden = true;
      if (!Number.isFinite(price) || price <= 0) {
        resultEl.dataset.state = 'erro';
        resultEl.textContent = t('proj.demo.preco.err');
        return;
      }
      resultEl.dataset.state = 'ok';
      const strong = document.createElement('strong');
      strong.textContent = t('proj.demo.preco.per25g', { value: formatMoney((price / PROTEINA_POTE) * 25) });
      const detail = document.createElement('span');
      detail.textContent = t('proj.demo.preco.detail', {
        servings: Math.round(PROTEINA_POTE / 25),
        perLabel: formatMoney(price / LABEL_SERVINGS),
      });
      resultEl.replaceChildren(strong, detail);
    }

    function createCell(value, better) {
      const td = document.createElement('td');
      if (value === null) {
        td.textContent = t('proj.demo.preco.na');
        td.className = 'pa-na';
      } else if (Array.isArray(value)) {
        const seal = document.createElement('span');
        seal.className = `pa-seal ${value[1]}`;
        seal.textContent = t(value[0]);
        td.appendChild(seal);
      } else {
        td.textContent = value;
      }
      if (better) td.classList.add('pa-better');
      return td;
    }

    function showPair(pair, { animate = true } = {}) {
      currentPair = pair;
      const [x, y] = [PRODUCTS.A, pair === 'ab' ? PRODUCTS.B : PRODUCTS.C];
      pairButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.pa === pair)));
      header0.textContent = x.name;
      header1.textContent = y.name;

      const rows = [
        [t('proj.demo.preco.rowProt'), p => t(p.protKey)],
        [t('proj.demo.preco.rowConc'), p => `${p.conc}%`, (a, b) => a.conc > b.conc, true],
        [t('proj.demo.preco.rowCarb'), p => (p.carbKey ? t(p.carbKey) : null)],
        [t('proj.demo.preco.rowReport'), p => p.seal],
      ];

      bodyEl.replaceChildren(...rows.map(([label, get, cmp, bar]) => {
        const tr = document.createElement('tr');
        const th = document.createElement('th');
        th.textContent = label;
        const cells = [createCell(get(x), cmp && cmp(x, y)), createCell(get(y), cmp && cmp(y, x))];
        if (bar) {
          [x, y].forEach((product, index) => {
            const track = document.createElement('span');
            track.className = 'pa-bar';
            track.setAttribute('aria-hidden', 'true');
            const fill = document.createElement('i');
            fill.style.width = `${product.conc}%`;
            track.appendChild(fill);
            cells[index].appendChild(track);
          });
        }
        tr.append(th, ...cells);
        return tr;
      }));

      if (animate && !reduceMotion()) {
        bodyEl.classList.remove('is-in');
        void bodyEl.offsetWidth;
        bodyEl.classList.add('is-in');
      }
    }

    input.addEventListener('input', calc);
    $$('[data-pa-try]', demo).forEach(button => {
      button.addEventListener('click', () => {
        input.value = button.dataset.paTry;
        calc();
      });
    });
    pairButtons.forEach(button => {
      button.addEventListener('click', () => showPair(button.dataset.pa));
      button.addEventListener('mouseenter', () => showPair(button.dataset.pa));
    });
    tabButtons.forEach(tab => {
      tab.addEventListener('click', () => {
        tabButtons.forEach(item => item.setAttribute('aria-selected', String(item === tab)));
        views.forEach(view => { view.hidden = view.dataset.paView !== tab.dataset.paTab; });
      });
    });

    function render() {
      input.placeholder = t('proj.demo.preco.placeholder');
      calc();
      showPair(currentPair, { animate: false });
    }

    return { start: render, render };
  })();

  // ── Portal UTFPR: Gov.br component assembly ──
  const portal = (() => {
    const demo = $('.demo[data-demo="portal"]');
    const frame = $('[data-po-frame]', demo);
    const tabs = $$('[data-po-tab]', demo);
    const views = $$('[data-po-view]', demo);
    const panes = $$('[data-po-side]', demo);
    const vpButtons = $$('[data-po-vp]', demo);
    const sideTitle = $('[data-po-side-title]', demo);

    // ── UTFPR em Números: fixed grid (2–8) or carousel (5–12, optional autoplay) ──
    const numEl = $('[data-po-num]', demo);
    const track = $('[data-po-num-track]', demo);
    const dotsEl = $('[data-po-num-dots]', demo);
    const modeButtons = $$('[data-po-mode]', demo);
    const autoplayRow = $('[data-po-autoplay-row]', demo);
    const autoplayInput = $('[data-po-autoplay]', demo);
    const countEl = $('[data-po-items-count]', demo);
    const noteEl = $('[data-po-items-note]', demo);
    const lessButton = $('[data-po-items="-1"]', demo);
    const moreButton = $('[data-po-items="1"]', demo);
    const LIMITS = { fixed: [2, 8], carousel: [5, 12] };
    // Sample items describe the component itself, so no figure is presented as institutional data.
    const SAMPLE = [
      ['13', 'proj.demo.portal.n1'], ['8', 'proj.demo.portal.n2'], ['12', 'proj.demo.portal.n3'],
      ['5 s', 'proj.demo.portal.n4'], ['43', 'proj.demo.portal.n5'], ['10', 'proj.demo.portal.n6'],
      ['4', 'proj.demo.portal.n7'], ['3', 'proj.demo.portal.n8'], ['2', 'proj.demo.portal.n9'],
      ['100%', 'proj.demo.portal.n10'], ['1', 'proj.demo.portal.n11'], ['6', 'proj.demo.portal.n12'],
    ];
    let mode = 'fixed';
    let count = 6;
    let slide = 0;
    let autoplayTimer = 0;
    let limitHit = false;

    function perView() {
      const width = frame.clientWidth;
      return width < 300 ? 1 : width < 480 ? 2 : 3;
    }

    function renderNumbers() {
      numEl.dataset.mode = mode;
      modeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.poMode === mode)));
      autoplayRow.hidden = mode !== 'carousel';
      const [min, max] = LIMITS[mode];
      countEl.textContent = String(count);
      lessButton.disabled = count <= min;
      moreButton.disabled = count >= max;
      noteEl.textContent = t(mode === 'carousel' ? 'proj.demo.portal.limitCarousel' : 'proj.demo.portal.limitFixed');
      noteEl.classList.toggle('is-limit', limitHit);
      track.replaceChildren(...SAMPLE.slice(0, count).map(([value, key]) => {
        const item = document.createElement('div');
        item.className = 'po-num-item';
        const b = document.createElement('b');
        b.textContent = value;
        const span = document.createElement('span');
        span.textContent = t(key);
        item.append(b, span);
        return item;
      }));
      positionCarousel();
    }

    function positionCarousel() {
      const pages = mode === 'carousel' ? Math.max(1, count - perView() + 1) : 1;
      slide = Math.min(slide, pages - 1);
      [...track.children].forEach(item => {
        item.style.transform = mode === 'carousel' ? `translateX(calc(${-slide} * (100% + 6px)))` : '';
      });
      dotsEl.replaceChildren(...Array.from({ length: mode === 'carousel' ? pages : 0 }, (_, i) => {
        const dot = document.createElement('i');
        if (i === slide) dot.className = 'on';
        return dot;
      }));
    }

    function step(delta) {
      const pages = Math.max(1, count - perView() + 1);
      slide = (slide + delta + pages) % pages;
      positionCarousel();
    }

    function syncAutoplay() {
      clearInterval(autoplayTimer);
      autoplayTimer = 0;
      if (mode === 'carousel' && autoplayInput.checked && !reduceMotion()) {
        autoplayTimer = setInterval(() => step(1), 2600);
      }
    }

    function setMode(next) {
      mode = next;
      const [min, max] = LIMITS[mode];
      count = Math.min(max, Math.max(min, count));
      slide = 0;
      limitHit = false;
      renderNumbers();
      syncAutoplay();
    }

    modeButtons.forEach(button => button.addEventListener('click', () => setMode(button.dataset.poMode)));
    autoplayInput.addEventListener('change', syncAutoplay);
    [lessButton, moreButton].forEach(button => button.addEventListener('click', () => {
      const [min, max] = LIMITS[mode];
      const next = count + Number(button.dataset.poItems);
      limitHit = next < min || next > max;
      count = Math.min(max, Math.max(min, next));
      limitHit = limitHit || count === min || count === max;
      renderNumbers();
    }));
    const descEl = $('[data-po-num-desc]', demo);
    const srcEl = $('[data-po-num-src]', demo);
    $('[data-po-show-desc]', demo).addEventListener('change', event => { descEl.hidden = !event.target.checked; });
    $('[data-po-show-src]', demo).addEventListener('change', event => { srcEl.hidden = !event.target.checked; });
    $('[data-po-num-prev]', demo).addEventListener('click', () => step(-1));
    $('[data-po-num-next]', demo).addEventListener('click', () => step(1));

    // ── Grid Buttons: four layouts; columns follow the frame width (container queries) ──
    const gb = $('[data-po-gb]', demo);
    const layoutButtons = $$('[data-po-layout]', demo);
    $$('[data-po-color]', demo).forEach((button, _, all) => button.addEventListener('click', () => {
      gb.dataset.color = button.dataset.poColor;
      all.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    }));
    $$('[data-po-size]', demo).forEach((button, _, all) => button.addEventListener('click', () => {
      gb.dataset.size = button.dataset.poSize;
      all.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    }));
    layoutButtons.forEach(button => button.addEventListener('click', () => {
      gb.dataset.layout = button.dataset.poLayout;
      layoutButtons.forEach(item => item.setAttribute('aria-checked', String(item === button)));
    }));

    // ── Formulário: canvas fields + contextual sidebar per selected field ──
    const formEl = $('[data-po-form]', demo);
    const fieldNameEl = $('[data-po-field-name]', demo);
    const typeSelect = $('[data-po-field-type]', demo);
    const requiredInput = $('[data-po-field-required]', demo);
    const hiddenInput = $('[data-po-field-hidden]', demo);
    const formModeButtons = $$('[data-po-form-mode]', demo);
    const TYPES = ['text', 'textarea', 'select', 'checkbox', 'attachment', 'email'];
    const fields = [
      { q: 'proj.demo.portal.q1', type: 'text', required: true, hidden: false },
      { q: 'proj.demo.portal.q2', type: 'email', required: true, hidden: false },
      { q: 'proj.demo.portal.q3', type: 'select', required: false, hidden: false },
      { q: 'proj.demo.portal.q4', type: 'text', required: false, hidden: true },
    ];
    let selected = 0;
    let formMode = 'edit';

    function inputPreview(type) {
      if (type === 'checkbox') {
        const opts = document.createElement('div');
        opts.className = 'po-field-opts';
        ['proj.demo.portal.opt1', 'proj.demo.portal.opt2'].forEach(key => {
          const label = document.createElement('span');
          label.append(document.createElement('i'), t(key));
          opts.appendChild(label);
        });
        return opts;
      }
      const box = document.createElement('div');
      box.className = `po-field-in${type === 'textarea' ? ' is-area' : ''}`;
      box.textContent = t(`proj.demo.portal.ph.${type}`);
      return box;
    }

    function renderForm() {
      formEl.dataset.mode = formMode;
      formModeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.poFormMode === formMode)));
      const nodes = fields.map((field, index) => {
        const row = document.createElement('div');
        row.className = 'po-field';
        row.classList.toggle('is-selected', index === selected);
        row.classList.toggle('is-hidden', field.hidden);
        const q = document.createElement('div');
        q.className = 'po-field-q';
        q.append(t(field.q));
        if (field.required) {
          const star = document.createElement('em');
          star.textContent = '*';
          q.appendChild(star);
        }
        if (field.hidden) {
          const tag = document.createElement('span');
          tag.className = 'po-field-hidden';
          tag.textContent = t('proj.demo.portal.hiddenTag');
          q.appendChild(tag);
        }
        const typeTag = document.createElement('span');
        typeTag.className = 'po-field-type';
        typeTag.textContent = t(`proj.demo.portal.type.${field.type}`);
        q.appendChild(typeTag);
        row.append(q, inputPreview(field.type));
        row.addEventListener('click', () => {
          if (formMode !== 'edit') return;
          selected = index;
          renderForm();
        });
        return row;
      });
      const submit = document.createElement('span');
      submit.className = 'po-form-submit';
      submit.textContent = t('proj.demo.portal.submit');
      formEl.replaceChildren(...nodes, submit);

      const field = fields[selected];
      fieldNameEl.textContent = t(field.q);
      typeSelect.replaceChildren(...TYPES.map(type => {
        const option = document.createElement('option');
        option.value = type;
        option.textContent = t(`proj.demo.portal.type.${type}`);
        option.selected = type === field.type;
        return option;
      }));
      requiredInput.checked = field.required;
      hiddenInput.checked = field.hidden;
    }

    typeSelect.addEventListener('change', () => { fields[selected].type = typeSelect.value; renderForm(); });
    requiredInput.addEventListener('change', () => { fields[selected].required = requiredInput.checked; renderForm(); });
    hiddenInput.addEventListener('change', () => { fields[selected].hidden = hiddenInput.checked; renderForm(); });
    formModeButtons.forEach(button => button.addEventListener('click', () => {
      formMode = button.dataset.poFormMode;
      renderForm();
    }));

    // ── Tabs and viewport width ──
    function showTab(id) {
      tabs.forEach(tab => tab.setAttribute('aria-selected', String(tab.dataset.poTab === id)));
      views.forEach(view => { view.hidden = view.dataset.poView !== id; });
      panes.forEach(pane => { pane.hidden = pane.dataset.poSide !== id; });
      sideTitle.textContent = $(`[data-po-tab="${id}"]`, demo).textContent;
    }
    tabs.forEach(tab => tab.addEventListener('click', () => showTab(tab.dataset.poTab)));
    vpButtons.forEach(button => button.addEventListener('click', () => {
      frame.dataset.vp = button.dataset.poVp;
      vpButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    }));
    new ResizeObserver(() => positionCarousel()).observe(frame);

    function render() {
      renderNumbers();
      renderForm();
      const active = tabs.find(tab => tab.getAttribute('aria-selected') === 'true');
      if (active) sideTitle.textContent = active.textContent;
    }

    return { start: render, render };
  })();

  // ── VoIP: map → Fanvil study → session bot → pilot batches → production (370 phones) ──
  const voip = (() => {
    const demo = $('.demo[data-demo="voip"]');
    const grid = $('[data-vo-grid]', demo);
    const logEl = $('[data-vo-log]', demo);
    const countEl = $('[data-vo-count]', demo);
    const stageButtons = $$('[data-vo-stage]', demo);
    const stageNoteEl = $('[data-vo-stage-note]', demo);
    const TOTAL = 370;
    const NOTE_KEYS = {
      map: 'proj.demo.voip.noteMap',
      fanvil: 'proj.demo.voip.noteFanvil',
      session: 'proj.demo.voip.noteSession',
      batches: 'proj.demo.voip.noteBatches',
      scale: 'proj.demo.voip.noteScale',
    };
    const STAGES = Object.keys(NOTE_KEYS);
    const STAGE_LABEL_KEYS = {
      map: 'proj.demo.voip.stageMap',
      fanvil: 'proj.demo.voip.stageFanvil',
      session: 'proj.demo.voip.stageSession',
      batches: 'proj.demo.voip.stageBatches',
      scale: 'proj.demo.voip.stageScale',
    };
    const runButton = $('[data-vo-run]', demo);
    const completedStages = new Set();
    let activeStage = 'map';
    let logEvents = [];
    let timers = [];
    let gridBuilt = false;
    let currentCount = 0;
    let mappedCount = 0;
    let running = false;

    function ensureGrid() {
      if (gridBuilt) return;
      gridBuilt = true;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < TOTAL; i++) frag.appendChild(document.createElement('i'));
      grid.appendChild(frag);
    }

    // Log entries are [key, vars] so they re-translate on language change.
    function log(key, vars) {
      logEvents.push([key, vars]);
      logEvents = logEvents.slice(-3);
      render();
    }

    const nextStage = () => STAGES.find(id => !completedStages.has(id)) || null;

    function render() {
      stageButtons.forEach(button => {
        const id = button.dataset.voStage;
        button.setAttribute('aria-pressed', String(id === activeStage));
        button.classList.toggle('is-done', completedStages.has(id));
      });
      if (stageNoteEl) stageNoteEl.textContent = t(NOTE_KEYS[activeStage]);
      logEl.textContent = logEvents.length
        ? logEvents.map(([key, vars]) => t(key, vars)).join('\n')
        : t('proj.demo.voip.ready');
      const next = nextStage();
      runButton.disabled = running;
      runButton.textContent = running
        ? t('proj.demo.voip.running')
        : next ? t('proj.demo.voip.runNext', { stage: t(STAGE_LABEL_KEYS[next]) }) : t('proj.demo.voip.restart');
    }

    function stop() {
      timers.forEach(clearTimeout);
      timers = [];
    }

    const cells = () => [...grid.children];

    function setMapped(amount) {
      const list = cells();
      for (let k = 0; k < amount && mappedCount < TOTAL; k++, mappedCount++) list[mappedCount].classList.add('mapped');
    }

    function migrate(amount) {
      const list = cells();
      for (let k = 0; k < amount && currentCount < TOTAL; k++, currentCount++) {
        list[currentCount].classList.remove('mapped');
        list[currentCount].classList.add('done');
      }
      countEl.textContent = String(currentCount);
    }

    // Each stage is a list of [delayMs, action] steps; the delays mirror how long
    // the real work took relative to the others (scaled down to seconds).
    function stageSteps(id) {
      const steps = [];
      if (id === 'map') {
        steps.push([0, () => log('proj.demo.voip.logPing')]);
        for (let i = 0; i < 62; i++) steps.push([36, () => setMapped(6)]);
        steps.push([200, () => log('proj.demo.voip.logMap')]);
      } else if (id === 'fanvil') {
        steps.push([0, () => log('proj.demo.voip.logFanvilRead')]);
        steps.push([1500, () => log('proj.demo.voip.logFanvil')]);
      } else if (id === 'session') {
        steps.push([0, () => log('proj.demo.voip.logSessionLogin')]);
        steps.push([1300, () => log('proj.demo.voip.logSession')]);
      } else if (id === 'batches') {
        for (let i = 0; i < 10; i++) steps.push([i === 0 ? 0 : 200, () => migrate(1)]);
        steps.push([300, () => log('proj.demo.voip.logPilot')]);
        for (let i = 0; i < 10; i++) steps.push([130, () => migrate(5)]);
        steps.push([200, () => log('proj.demo.voip.logWave')]);
      } else if (id === 'scale') {
        steps.push([0, () => log('proj.demo.voip.logScale')]);
        for (let i = 0; i < 62; i++) steps.push([60, () => migrate(5)]);
        steps.push([150, () => log('proj.demo.voip.done')]);
      }
      return steps;
    }

    function finishStage(id) {
      running = false;
      completedStages.add(id);
      const next = nextStage();
      if (next) log('proj.demo.voip.paused', { stage: t(STAGE_LABEL_KEYS[next]) });
      else render();
    }

    function reset() {
      stop();
      ensureGrid();
      cells().forEach(cell => cell.classList.remove('mapped', 'done'));
      completedStages.clear();
      currentCount = 0;
      mappedCount = 0;
      countEl.textContent = '0';
      logEvents = [];
      running = false;
      activeStage = 'map';
    }

    function runNext() {
      if (running) return;
      ensureGrid();
      if (!nextStage()) reset();
      const id = nextStage();
      activeStage = id;
      const steps = stageSteps(id);
      if (reduceMotion()) {
        steps.forEach(([, action]) => action());
        finishStage(id);
        return;
      }
      running = true;
      render();
      let at = 0;
      steps.forEach(([delay, action]) => {
        at += delay;
        timers.push(setTimeout(action, at));
      });
      timers.push(setTimeout(() => finishStage(id), at + 250));
    }

    stageButtons.forEach(button => {
      button.addEventListener('click', () => {
        activeStage = button.dataset.voStage;
        render();
      });
    });

    runButton.addEventListener('click', runNext);

    // Space, Enter or the number of the next step runs it while the VoIP demo is on screen.
    // Listening on document lets this run before the page-level Space shortcut on window.
    document.addEventListener('keydown', event => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
      if (globalThis.ProjectsVitrine?.current() !== 'voip' || runButton.disabled) return;
      const target = event.target;
      if (target instanceof Element && target !== runButton &&
        (target.closest('input, textarea, select, a, button, summary, [contenteditable=""], [contenteditable="true"], dialog') || target.isContentEditable)) return;
      const rect = demo.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      if (rect.height === 0 || Math.min(rect.bottom, vh) - Math.max(rect.top, 0) < rect.height * 0.5) return;
      const stepNumber = String(nextStage() ? STAGES.indexOf(nextStage()) + 1 : 1);
      if (event.key !== ' ' && event.key !== 'Enter' && event.key !== stepNumber) return;
      event.preventDefault();
      runNext();
    });

    return {
      start() {
        ensureGrid();
        render();
      },
      render,
    };
  })();

  const demos = { tcc, tubarao, ainjection, guide2achieve, veripkg, vagaxcore, precoafiado, portal, voip };
  const started = new Set();
  let sectionSeen = false;

  function startDemo(id) {
    if (!id || started.has(id)) return;
    const el = section.querySelector(`.demo[data-demo="${id}"]`);
    if (!el) return;
    started.add(id);
    el.dataset.demoStarted = '';
    hydrateMedia(el);
    demos[id]?.start?.();
  }

  const visibilityObserver = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      sectionSeen = true;
      visibilityObserver.disconnect();
      startDemo(globalThis.ProjectsVitrine?.current?.() || 'tcc');
    }
  }, { threshold: 0.01 });
  visibilityObserver.observe(section);

  section.addEventListener('projects:activate', event => {
    if (sectionSeen || section.getBoundingClientRect().top < window.innerHeight) {
      sectionSeen = true;
      visibilityObserver.disconnect();
      startDemo(event.detail?.id);
    }
  });

  window.addEventListener('portfolio:languagechange', () => {
    for (const id of started) demos[id]?.render?.();
  });
})();
