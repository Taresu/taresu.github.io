import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fromRoot = (...parts) => path.join(projectRoot, ...parts);
const read = file => readFileSync(fromRoot(file), 'utf8');
const kib = file => statSync(fromRoot(file)).size / 1024;

export const PROJECT_IDS = ['tcc', 'tubarao', 'ainjection', 'vagaxcore', 'veripkg', 'guide2achieve', 'precoafiado', 'portal', 'voip'];

test('project media stays small and self-hosted', () => {
  const guide2achieve = ['notification-still.png', 'notification.gif', 'trophy-room.webp', 'panel.webp',
    'bronze.png', 'silver.png', 'gold.png', 'platinum.png'].map(name => `assets/guide2achieve/${name}`);
  const thumbs = PROJECT_IDS.map(id => `assets/projects/thumb-${id}.webp`);
  const files = [...guide2achieve, ...thumbs, 'assets/projects/ainjection-madruga.webp', 'assets/projects/preco-logo.webp',
    'assets/fonts/poppins-latin-600.woff2', 'assets/fonts/poppins-latin-800.woff2', 'assets/fonts/OFL-Poppins.txt'];

  const missing = files.filter(file => !existsSync(fromRoot(file)));
  assert.deepEqual(missing, [], 'every project media file must exist');

  assert.ok(kib('assets/projects/ainjection-madruga.webp') <= 80, 'the AInjection Madruga visual must be at most 80 KB');
  assert.ok(kib('assets/projects/preco-logo.webp') <= 40, 'the Preço Afiado logo must be at most 40 KB');
  for (const thumb of thumbs) assert.ok(kib(thumb) <= 12, `${thumb} must be at most 12 KB`);
  assert.ok(kib('assets/guide2achieve/notification.gif') <= 600, 'the notification GIF must be at most 600 KB');
  for (const image of guide2achieve.filter(file => !file.endsWith('.gif'))) {
    assert.ok(kib(image) <= 160, `${image} must be at most 160 KB`);
  }
  assert.ok(!existsSync(fromRoot('assets/guide2achieve/readme-trophy.png')));

  const fonts = read('assets/vendor/fonts.css');
  for (const weight of ['600', '800']) {
    const face = new RegExp(
      `font-family: 'Poppins';[^}]*font-weight: ${weight};[^}]*url\\(\\.\\./fonts/poppins-latin-${weight}\\.woff2\\)`,
    );
    assert.match(fonts, face, `fonts.css must declare Poppins ${weight}`);
  }
  assert.match(read('assets/fonts/OFL-Poppins.txt'), /SIL Open Font License/);
});

const html = () => read('index.html');

function i18nBlock(source, lang) {
  const start = source.indexOf(`${lang}: {`, source.indexOf('const I18N = {'));
  assert.ok(start > 0, `the I18N dictionary must have a ${lang} block`);
  let depth = 0;
  for (let i = source.indexOf('{', start); i < source.length; i++) {
    if (source[i] === '{') depth++;
    if (source[i] === '}' && --depth === 0) return source.slice(start, i);
  }
  throw new Error(`unterminated ${lang} block`);
}

function projKeys(block) {
  const keys = new Map();
  for (const match of block.matchAll(/'(proj\.[^']+)':\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")/g)) {
    keys.set(match[1], match[2] ?? match[3]);
  }
  return keys;
}

test('projects section lists nine projects in the approved order', () => {
  const section = html().match(/<section id="projetos"[\s\S]*?<\/section>/)[0];
  const articles = [...section.matchAll(/<article\b[^>]*>/g)].map(match => match[0]);
  assert.deepEqual(articles.map(tag => tag.match(/data-project="([^"]+)"/)?.[1]), PROJECT_IDS);
  for (const [index, tag] of articles.entries()) {
    assert.match(tag, new RegExp(`id="project-${PROJECT_IDS[index]}"`));
  }
  assert.doesNotMatch(html(), /data-project="vespas"/);
});

test('every proj key has Portuguese and English text', () => {
  const source = html();
  const pt = projKeys(i18nBlock(source, 'pt'));
  const en = projKeys(i18nBlock(source, 'en'));
  assert.deepEqual([...pt.keys()].sort(), [...en.keys()].sort(), 'PT and EN must define the same proj keys');
  for (const [key, value] of [...pt, ...en]) assert.ok(value.trim(), `${key} must not be empty`);
  const used = [...source.matchAll(/data-i18n(?:-[a-z]+)?="(proj\.[^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(used.filter(key => !pt.has(key)), [], 'every proj key used in the HTML must exist');
  for (const id of PROJECT_IDS) {
    for (const part of ['name', 'sub', 'role', 'what']) assert.ok(pt.has(`proj.${id}.${part}`), `proj.${id}.${part}`);
  }
});

test('structured data lists every project', () => {
  const source = html();
  const data = JSON.parse(source.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const pt = projKeys(i18nBlock(source, 'pt'));
  const works = data.mainEntity.subjectOf;
  assert.ok(Array.isArray(works) && works.length === PROJECT_IDS.length, 'Person.subjectOf must list nine projects');
  for (const [index, id] of PROJECT_IDS.entries()) {
    const work = works[index];
    assert.equal(work.description, pt.get(`proj.${id}.what`), `${id} description must match the card`);
    assert.ok(work.name && work.url?.startsWith('https://'), `${id} needs a name and an https url`);
  }
  const byUrl = id => works[PROJECT_IDS.indexOf(id)];
  for (const id of ['tubarao', 'guide2achieve', 'veripkg', 'vagaxcore']) {
    assert.equal(byUrl(id)['@type'], 'SoftwareSourceCode');
    assert.ok(byUrl(id).codeRepository?.startsWith('https://github.com/'));
    assert.equal(byUrl(id).license, 'https://opensource.org/licenses/MIT');
  }
  assert.equal(byUrl('tcc').license, 'https://creativecommons.org/licenses/by/4.0/');
  for (const id of ['ainjection', 'precoafiado', 'portal', 'voip']) assert.equal(byUrl(id).license, undefined);
});

test('public docs list every project and the licence split', () => {
  const readme = read('README.md');
  const indexMd = read('index.md');
  const requiredNames = [
    /The evolution of phishing/i,
    /Anti-Phishing Challenge/i,
    /AInjection/,
    /Guide2Achieve/,
    /VeriPkg/,
    /VagaXcore/,
    /Preço Afiado/,
    /UTFPR Portal/,
    /VoIP/,
  ];

  for (const [name, content] of [['README.md', readme], ['index.md', indexMd]]) {
    for (const pattern of requiredNames) {
      assert.match(content, pattern, `${name} must list ${pattern}`);
    }
    assert.doesNotMatch(content, /7[.,]54|9[.,]85/, `${name} must not mention the pilot score`);
  }

  const licenseSection = readme.match(/## License[\s\S]*$/)?.[0] || '';
  assert.match(licenseSection, /\bMIT\b/, 'README.md License section must mention MIT');
  assert.match(licenseSection, /CC BY 4\.0/, 'README.md License section must mention CC BY 4.0');
  assert.match(licenseSection, /phishing\//, 'README.md License section must mention phishing/');

  assert.doesNotMatch(indexMd, /#project-vespas/, 'index.md must not point to #project-vespas');
  assert.match(indexMd, /#project-ainjection/, 'index.md must link AInjection via #project-ainjection');
});
