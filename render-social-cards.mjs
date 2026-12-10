import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const brandDirectory = path.join(projectRoot, 'assets', 'brand');

function dataUrl(filePath, mimeType) {
  return `data:${mimeType};base64,${fs.readFileSync(filePath).toString('base64')}`;
}

const shield = dataUrl(path.join(brandDirectory, 'thales-salata-shield.png'), 'image/png');
const asciiArt = dataUrl(path.join(brandDirectory, 'ascii-self-portrait.svg'), 'image/svg+xml');
const displayFont = dataUrl(path.join(projectRoot, 'assets', 'fonts', 'space-grotesk-latin.woff2'), 'font/woff2');
const monoFont = dataUrl(path.join(projectRoot, 'assets', 'fonts', 'jetbrains-mono-latin.woff2'), 'font/woff2');
const interFont = dataUrl(path.join(projectRoot, 'assets', 'fonts', 'inter-latin.woff2'), 'font/woff2');

const cards = [
  {
    output: 'portfolio-social.png',
    kicker: '// PORTFÓLIO PESSOAL',
    title: 'Thales Sgarbi Salata',
    subtitle: 'Full Stack · DevSecOps · Segurança da Informação',
    label: 'produto · operação · segurança',
  },
  {
    output: 'services-social.png',
    kicker: '// SERVIÇOS',
    title: 'Perfil no Google, conserto e criação de sites',
    subtitle: 'Diagnóstico gratuito · preço fechado antes de começar',
    label: 'atendimento remoto · Brasil',
    compact: true,
  },
  {
    output: 'github-social.png',
    markup: githubMarkup,
    repos: [
      { name: 'veripkg', description: 'Verify downloads against a trusted source, with honest trust tiers.', language: 'Go', color: '#00ADD8' },
      { name: 'Guide2Achieve', description: 'Every Steam achievement you unlock becomes a trophy on top of your game.', language: 'Python', color: '#3572A5' },
      { name: 'taresu.github.io', description: 'Interactive portfolio with a live demo for each project.', language: 'HTML', color: '#E34C26' },
    ],
  },
];

// The GitHub card follows the profile README (navy, green, S.G.A.R.B.I) so it reads as a link to GitHub,
// not to the portfolio.
function githubMarkup(card) {
  const sgarbi = [['S', 'Scan', 'off'], ['G', 'Gain Access', 'off'], ['A', 'Analyze', 'off'], ['R', 'Report', 'def'], ['B', 'Build Defenses', 'def'], ['I', 'Improve', 'def']];
  const repo = item => `
      <article class="repo">
        <p class="repo-name"><span class="book">▣</span><span>Taresu/<b>${item.name}</b></span><span class="pill">Public</span></p>
        <p class="repo-desc">${item.description}</p>
        <p class="repo-lang"><i style="background:${item.color}"></i>${item.language}</p>
      </article>`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <style>
    @font-face { font-family: 'Space Grotesk'; src: url('${displayFont}') format('woff2'); font-weight: 700; }
    @font-face { font-family: 'JetBrains Mono'; src: url('${monoFont}') format('woff2'); font-weight: 400 700; }
    @font-face { font-family: 'Inter'; src: url('${interFont}') format('woff2'); font-weight: 400 800; }
    * { box-sizing: border-box; }
    html, body { width: 1200px; height: 630px; margin: 0; overflow: hidden; }
    body {
      position: relative; display: grid; grid-template-columns: 560px 1fr; gap: 48px; align-items: center;
      padding: 64px 72px 58px; color: #F1F5F9; font-family: 'Inter', sans-serif;
      background: radial-gradient(circle at 18% 30%, rgba(0, 229, 153, .10), transparent 45%), #090F1E;
    }
    body::before { content: ''; position: absolute; inset: 0; opacity: .9;
      background-image: linear-gradient(rgba(148, 163, 184, .05) 1px, transparent 1px), linear-gradient(90deg, rgba(148, 163, 184, .05) 1px, transparent 1px);
      background-size: 32px 32px; }
    body::after { content: ''; position: absolute; inset: 20px; border: 1px solid #1E293B; border-radius: 18px; }
    .left, .right { position: relative; z-index: 2; }
    .kicker { margin: 0 0 22px; color: #00E599; font: 600 16px/1.4 'JetBrains Mono', monospace; letter-spacing: .1em; }
    h1 { margin: 0; font: 700 62px/1 'Space Grotesk', sans-serif; letter-spacing: -.03em; }
    h1 span { color: #00E599; }
    .who { margin: 22px 0 0; color: #E2E8F0; font: 600 24px/1.3 'Inter', sans-serif; }
    .motto { margin: 8px 0 0; color: #A8B8CD; font: italic 400 18px/1.4 'Inter', sans-serif; }
    .sgarbi { display: flex; gap: 8px; margin-top: 34px; }
    .sgarbi span { display: grid; place-items: center; width: 40px; height: 40px; border: 1px solid; border-radius: 8px; font: 700 17px 'JetBrains Mono', monospace; background: #0F1629; }
    .sgarbi .off { color: #F87171; border-color: rgba(248, 113, 113, .55); }
    .sgarbi .def { color: #00E599; border-color: rgba(0, 229, 153, .55); }
    .sgarbi-label { margin: 10px 0 0; color: #8B9DB5; font: 500 13px/1.4 'JetBrains Mono', monospace; }
    .right { display: flex; flex-direction: column; gap: 14px; }
    .pinned { margin: 0 0 2px; color: #A8B8CD; font: 600 15px 'Inter', sans-serif; }
    .repo { padding: 15px 18px; border: 1px solid #334155; border-radius: 10px; background: rgba(15, 22, 41, .92); }
    .repo-name { display: flex; align-items: center; gap: 8px; margin: 0; color: #58A6FF; font: 500 17px 'Inter', sans-serif; }
    .repo-name b { font-weight: 700; }
    .book { color: #8B9DB5; font-size: 14px; }
    .pill { margin-left: auto; padding: 1px 9px; border: 1px solid #475569; border-radius: 99px; color: #A8B8CD; font: 500 12px 'Inter', sans-serif; }
    .repo-desc { margin: 7px 0 9px; color: #A8B8CD; font: 400 14px/1.4 'Inter', sans-serif; }
    .repo-lang { display: flex; align-items: center; gap: 7px; margin: 0; color: #A8B8CD; font: 400 13px 'Inter', sans-serif; }
    .repo-lang i { width: 11px; height: 11px; border-radius: 50%; }
  </style>
</head>
<body>
  <main class="left">
    <p class="kicker">// GITHUB · PROFILE README</p>
    <h1>github.com/<span>Taresu</span></h1>
    <p class="who">Thales Sgarbi Salata</p>
    <p class="motto">“Infrastructure as code, security as habit.”</p>
    <div class="sgarbi">${sgarbi.map(([letter, , side]) => `<span class="${side}">${letter}</span>`).join('')}</div>
    <p class="sgarbi-label">S.G.A.R.B.I · purple-team feedback loop</p>
  </main>
  <section class="right">
    <p class="pinned">Pinned</p>
    ${card.repos.map(repo).join('')}
  </section>
</body>
</html>`;
}

function cardMarkup(card) {
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <style>
    @font-face { font-family: 'Space Grotesk'; src: url('${displayFont}') format('woff2'); font-weight: 700; }
    @font-face { font-family: 'JetBrains Mono'; src: url('${monoFont}') format('woff2'); font-weight: 500; }
    * { box-sizing: border-box; }
    html, body { width: 1200px; height: 630px; margin: 0; overflow: hidden; }
    body {
      position: relative;
      display: grid;
      grid-template-columns: minmax(0, 1fr) 360px;
      align-items: center;
      gap: 54px;
      padding: 74px 82px 68px;
      color: #EDF1F7;
      background:
        radial-gradient(circle at 79% 18%, rgba(124, 58, 237, .2), transparent 35%),
        linear-gradient(135deg, #0A0E14 0%, #0A1019 58%, #0E1420 100%);
    }
    body::before {
      content: '';
      position: absolute;
      inset: 0;
      opacity: .18;
      background-image:
        linear-gradient(rgba(30, 42, 58, .52) 1px, transparent 1px),
        linear-gradient(90deg, rgba(30, 42, 58, .52) 1px, transparent 1px);
      background-size: 48px 48px;
    }
    body::after { content: ''; position: absolute; inset: 22px; border: 1px solid rgba(124, 58, 237, .28); }
    .ascii { position: absolute; inset: -130px -60px -160px 390px; background: url('${asciiArt}') center / cover no-repeat; opacity: .085; mix-blend-mode: screen; }
    .content, .mark { position: relative; z-index: 2; }
    .kicker { margin: 0 0 26px; color: #00FF87; font: 500 17px/1.4 'JetBrains Mono', monospace; letter-spacing: .09em; }
    h1 { max-width: 710px; margin: 0; font: 700 ${card.compact ? '54px' : '68px'}/1.02 'Space Grotesk', sans-serif; letter-spacing: -.035em; }
    .subtitle { max-width: 700px; margin: 28px 0 0; color: #C4B5FD; font: 500 21px/1.45 'JetBrains Mono', monospace; }
    .meta { display: flex; align-items: center; gap: 14px; margin-top: 52px; color: #8B98AC; font: 500 15px/1.4 'JetBrains Mono', monospace; }
    .meta .node { width: 8px; height: 8px; border-radius: 50%; background: #00FF87; box-shadow: 0 0 18px rgba(0, 255, 135, .7); }
    .mark { display: grid; place-items: center; width: 340px; height: 340px; }
    .mark::before { content: ''; position: absolute; inset: 12px; border: 1px solid rgba(196, 181, 253, .25); border-radius: 42px; transform: rotate(4deg); }
    .mark img { width: 310px; height: 310px; object-fit: contain; filter: drop-shadow(0 24px 44px rgba(124, 58, 237, .28)); }
    .domain { position: absolute; right: 82px; bottom: 48px; z-index: 3; color: #8B98AC; font: 500 14px/1 'JetBrains Mono', monospace; letter-spacing: .05em; }
  </style>
</head>
<body>
  <div class="ascii" aria-hidden="true"></div>
  <main class="content">
    <p class="kicker">${card.kicker}</p>
    <h1>${card.title}</h1>
    <p class="subtitle">${card.subtitle}</p>
    <div class="meta"><span class="node"></span><span>${card.label}</span></div>
  </main>
  <div class="mark"><img src="${shield}" alt=""></div>
  <div class="domain">thales-salata.dev</div>
</body>
</html>`;
}

// Same browser as verify.mjs: $CHROME_PATH, then the system Chrome, then Puppeteer's own download.
const systemChrome = process.env.CHROME_PATH || '/usr/bin/google-chrome';
const browser = await puppeteer.launch({
  headless: true,
  ...(fs.existsSync(systemChrome) ? { executablePath: systemChrome } : {}),
});

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });

  for (const card of cards) {
    await page.setContent((card.markup || cardMarkup)(card), { waitUntil: 'domcontentloaded' });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(image => image.decode()));
    });
    await page.screenshot({ path: path.join(brandDirectory, card.output), type: 'png' });
  }
} finally {
  await browser.close();
}
