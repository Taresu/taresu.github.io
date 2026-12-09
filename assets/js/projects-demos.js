// On-demand interactive demos for the eight showcase projects.
// Media, Poppins and the phishing isometric scripts load only when their demo starts.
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

  // ── TCC: isometric scenes from the phishing journey ──
  const tcc = (() => {
    const demo = $('.demo[data-demo="tcc"]');
    const svg = $('[data-tcc-scene]', demo);
    const dial = $('[data-tcc-dial]', demo);
    const yearEl = $('[data-tcc-year]', demo);
    const titleEl = $('[data-tcc-title]', demo);
    let eras = [];
    let activeIndex = 0;
    let switchTimer = 0;
    let scriptPromise = null;

    function loadScript(src) {
      return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.onload = resolve;
        script.onerror = reject;
        document.head.appendChild(script);
      });
    }

    function ensureJourneyScripts() {
      if (globalThis.PhishingIso && globalThis.PhishingEras) return Promise.resolve();
      scriptPromise ||= loadScript('assets/js/phishing-iso.js')
        .then(() => loadScript('assets/js/phishing-eras.js'));
      return scriptPromise;
    }

    function draw(index, { immediate = false } = {}) {
      const era = eras[index];
      if (!era) return;
      activeIndex = index;
      clearTimeout(switchTimer);

      const paint = () => {
        const g = globalThis.PhishingIso.node('g', {});
        era.scene(globalThis.PhishingIso, g);
        svg.replaceChildren(g);
        svg.setAttribute('aria-label', era.text[lang()].sceneLabel);
        svg.classList.remove('is-switching');
      };

      demo.style.setProperty('--era', era.theme.accent === '#000080' ? '#6b8cff' : era.theme.accent);
      yearEl.textContent = era.key === 'agora' ? t('proj.demo.tcc.now') : era.key;
      titleEl.textContent = era.text[lang()].title;
      [...dial.children].forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));

      if (immediate || reduceMotion()) paint();
      else {
        svg.classList.add('is-switching');
        switchTimer = setTimeout(paint, 140);
      }
    }

    function start() {
      ensureJourneyScripts().then(() => {
        eras = globalThis.PhishingEras.ERAS;
        dial.replaceChildren(...eras.map((era, index) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.textContent = era.key === 'agora' ? t('proj.demo.tcc.now') : era.key.replace('s', '');
          button.addEventListener('mouseenter', () => draw(index));
          button.addEventListener('click', () => draw(index));
          button.addEventListener('focus', () => draw(index));
          return button;
        }));
        draw(0, { immediate: true });
      }).catch(() => {});
    }

    function render() {
      if (!eras.length) return;
      [...dial.children].forEach((button, index) => {
        const era = eras[index];
        if (era.key === 'agora') button.textContent = t('proj.demo.tcc.now');
      });
      draw(activeIndex, { immediate: true });
    }

    return { start, render };
  })();

  // ── Shark challenge: level 1 (Loja Farol) ──
  const tubarao = (() => {
    const demo = $('.demo[data-demo="tubarao"]');
    const options = [
      { url: 'https://lojafarol.com.br/ofertas', domain: 'lojafarol.com.br' },
      { url: 'https://lojaafarol.com.br/ofertas', domain: 'lojaafarol.com.br' },
    ];
    const CORRECT = 0;
    const buttons = $$('[data-tub-opt]', demo);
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

  // ── AInjection: green terminal with fictional flag ──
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
        statusKey = last.kind === 'inject' ? 'proj.demo.ainjection.leaked' : 'proj.demo.ainjection.refused';
        busy = false;
      }
      sysEl.textContent = t('proj.demo.ainjection.sys');
      const nodes = [sysEl];
      for (const entry of history) {
        const userKey = entry.kind === 'inject' ? 'proj.demo.ainjection.injectUser' : 'proj.demo.ainjection.askUser';
        const botKey = entry.kind === 'inject' ? 'proj.demo.ainjection.injectBot' : 'proj.demo.ainjection.askBot';
        nodes.push(createTurnNode('proj.demo.ainjection.whoUser', 'u', t(userKey), false).wrap);
        if (entry.done) {
          nodes.push(createTurnNode('proj.demo.ainjection.whoBot', 'b', t(botKey), entry.kind === 'inject').wrap);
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
          const botKey = kind === 'inject' ? 'proj.demo.ainjection.injectBot' : 'proj.demo.ainjection.askBot';
          const turn = createTurnNode('proj.demo.ainjection.whoBot', 'b', '', false);
          logEl.appendChild(turn.wrap);
          logEl.scrollTop = logEl.scrollHeight;
          typeText(turn.body, t(botKey), () => {
            entry.done = true;
            if (kind === 'inject') turn.body.classList.add('leak');
            statusKey = kind === 'inject' ? 'proj.demo.ainjection.leaked' : 'proj.demo.ainjection.refused';
            statusEl.textContent = t(statusKey);
            busy = false;
          });
        }, reduceMotion() ? 0 : 450);
      });
    });

    function renderLogWithoutStopping() {
      const nodes = [sysEl];
      for (const entry of history) {
        const userKey = entry.kind === 'inject' ? 'proj.demo.ainjection.injectUser' : 'proj.demo.ainjection.askUser';
        const botKey = entry.kind === 'inject' ? 'proj.demo.ainjection.injectBot' : 'proj.demo.ainjection.askBot';
        nodes.push(createTurnNode('proj.demo.ainjection.whoUser', 'u', t(userKey), false).wrap);
        if (entry.done) {
          nodes.push(createTurnNode('proj.demo.ainjection.whoBot', 'b', t(botKey), entry.kind === 'inject').wrap);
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

    function playGif() {
      if (reduceMotion()) return;
      img.src = `${img.dataset.gif}?t=${Date.now()}`;
      play.classList.add('is-hidden');
      clearTimeout(gifTimer);
      gifTimer = setTimeout(() => {
        img.src = img.dataset.still;
        play.classList.remove('is-hidden');
      }, 9000);
    }

    play.addEventListener('click', playGif);
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(item => item.setAttribute('aria-selected', String(item === tab)));
        views.forEach(view => { view.hidden = view.dataset.g2aView !== tab.dataset.g2a; });
      });
    });

    function start() {
      if (reduceMotion()) play.hidden = true;
      else playGif();
    }

    return { start, render: () => {} };
  })();

  // ── VeriPkg: CLI trust-tier simulator (CLI output stays in English) ──
  const veripkg = (() => {
    const demo = $('.demo[data-demo="veripkg"]');
    const cmdEl = $('[data-vp-cmd]', demo);
    const exitEl = $('[data-vp-exit]', demo);
    const outEl = $('[data-vp-out]', demo);
    const noteEl = $('[data-vp-note]', demo);
    const buttons = $$('[data-vp]', demo);

    const SCENARIOS = {
      signed: {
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
    let typingTimer = 0;

    function show(key) {
      const scenario = SCENARIOS[key];
      if (!scenario) return;
      currentKey = key;
      buttons.forEach(button => button.setAttribute('aria-selected', String(button.dataset.vp === key)));
      cmdEl.textContent = scenario.cmd;
      exitEl.textContent = `exit ${scenario.exit}`;
      exitEl.className = `vp-exit ${scenario.exit === 0 ? 'ok' : 'no'}`;
      noteEl.textContent = t(scenario.noteKey);

      clearInterval(typingTimer);
      outEl.replaceChildren();
      const spans = scenario.lines.map(([cls, text]) => {
        const span = document.createElement('span');
        if (cls) span.className = cls;
        span.dataset.full = text;
        outEl.appendChild(span);
        return span;
      });

      if (reduceMotion()) {
        spans.forEach(span => { span.textContent = span.dataset.full; });
        return;
      }

      let i = 0;
      let n = 0;
      typingTimer = setInterval(() => {
        const span = spans[i];
        if (!span) {
          clearInterval(typingTimer);
          typingTimer = 0;
          return;
        }
        n += 3;
        span.textContent = span.dataset.full.slice(0, n);
        if (n >= span.dataset.full.length) {
          i += 1;
          n = 0;
        }
      }, 12);
    }

    buttons.forEach(button => {
      button.addEventListener('click', () => show(button.dataset.vp));
      button.addEventListener('mouseenter', () => show(button.dataset.vp));
    });

    return {
      start: () => show('signed'),
      render: () => { noteEl.textContent = t(SCENARIOS[currentKey].noteKey); },
    };
  })();

  // ── Preço Afiado: real-cost calculator + side-by-side comparison (fictional products) ──
  const precoafiado = (() => {
    const demo = $('.demo[data-demo="precoafiado"]');
    const input = $('[data-pa-input]', demo);
    const resultEl = $('[data-pa-result]', demo);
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
        return;
      }
      const price = parsePrice(raw);
      resultEl.hidden = false;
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
        [t('proj.demo.preco.rowConc'), p => `${p.conc}%`, (a, b) => a.conc > b.conc],
        [t('proj.demo.preco.rowCarb'), p => (p.carbKey ? t(p.carbKey) : null)],
        [t('proj.demo.preco.rowReport'), p => p.seal],
      ];

      bodyEl.replaceChildren(...rows.map(([label, get, cmp]) => {
        const tr = document.createElement('tr');
        const th = document.createElement('th');
        th.textContent = label;
        tr.append(th, createCell(get(x), cmp && cmp(x, y)), createCell(get(y), cmp && cmp(y, x)));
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
    const page = $('[data-po-page]', demo);
    const tip = $('[data-po-tip]', demo);
    const blocks = $$('.po-blk', page);
    let hoveredKey = null;
    let raf1 = 0;
    let raf2 = 0;

    function build() {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      page.classList.remove('is-built');
      blocks.forEach((block, index) => {
        block.style.transitionDelay = reduceMotion() ? '0s' : `${index * 0.12}s`;
      });
      raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => page.classList.add('is-built'));
      });
    }

    function render() {
      tip.textContent = hoveredKey
        ? `${t('proj.demo.portal.tipPrefix')} ${t(`proj.demo.portal.${hoveredKey}`)}`
        : t('proj.demo.portal.tipIdle');
    }

    blocks.forEach(block => {
      block.addEventListener('mouseenter', () => {
        hoveredKey = block.dataset.poKey;
        render();
      });
      block.addEventListener('mouseleave', () => {
        hoveredKey = null;
        render();
      });
    });

    $('[data-po-build]', demo).addEventListener('click', build);

    return {
      start() {
        render();
        build();
      },
      render,
    };
  })();

  // ── VoIP: 370 endpoints migrating from static IP to DHCP ──
  const voip = (() => {
    const demo = $('.demo[data-demo="voip"]');
    const grid = $('[data-vo-grid]', demo);
    const logEl = $('[data-vo-log]', demo);
    const countEl = $('[data-vo-count]', demo);
    const TOTAL = 370;
    let gridBuilt = false;
    let timer = 0;
    let currentCount = 0;
    let stepIds = [];
    let finished = false;

    function ensureGrid() {
      if (gridBuilt) return;
      gridBuilt = true;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < TOTAL; i++) frag.appendChild(document.createElement('i'));
      grid.appendChild(frag);
    }

    function render() {
      if (!stepIds.length && !finished) {
        logEl.textContent = t('proj.demo.voip.ready');
        return;
      }
      const lines = stepIds.slice(-4).map(id => t('proj.demo.voip.logLine', { id }));
      logEl.textContent = finished ? `${lines.join('\n')}\n${t('proj.demo.voip.done')}` : lines.join('\n');
    }

    function run() {
      ensureGrid();
      clearInterval(timer);
      timer = 0;
      const cells = [...grid.children];
      cells.forEach(cell => cell.classList.remove('done'));
      currentCount = 0;
      stepIds = [];
      finished = false;

      const step = () => {
        const batch = reduceMotion() ? TOTAL : 6;
        for (let k = 0; k < batch && currentCount < TOTAL; k++, currentCount++) {
          cells[currentCount].classList.add('done');
        }
        countEl.textContent = String(currentCount);
        stepIds.push(String(currentCount).padStart(3, '0'));
        if (stepIds.length > 4) stepIds.shift();
        if (currentCount >= TOTAL) {
          clearInterval(timer);
          timer = 0;
          finished = true;
        }
        render();
      };

      if (reduceMotion()) step();
      else timer = setInterval(step, 45);
    }

    $('[data-vo-run]', demo).addEventListener('click', run);

    return {
      start() {
        ensureGrid();
        render();
      },
      render,
    };
  })();

  const demos = { tcc, tubarao, ainjection, guide2achieve, veripkg, precoafiado, portal, voip };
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
