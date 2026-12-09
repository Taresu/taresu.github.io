import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fromRoot = (...parts) => path.join(projectRoot, ...parts);
const read = file => readFileSync(fromRoot(file), 'utf8');
const kib = file => statSync(fromRoot(file)).size / 1024;

export const PROJECT_IDS = ['tcc', 'tubarao', 'ainjection', 'guide2achieve', 'veripkg', 'precoafiado', 'portal', 'voip'];

test('project media stays small and self-hosted', () => {
  const guide2achieve = ['notification-still.png', 'notification.gif', 'trophy-room.webp', 'panel.webp',
    'bronze.png', 'silver.png', 'gold.png', 'platinum.png'].map(name => `assets/guide2achieve/${name}`);
  const thumbs = PROJECT_IDS.map(id => `assets/projects/thumb-${id}.webp`);
  const files = [...guide2achieve, ...thumbs, 'assets/projects/preco-logo.webp',
    'assets/fonts/poppins-latin-600.woff2', 'assets/fonts/poppins-latin-800.woff2', 'assets/fonts/OFL-Poppins.txt'];

  const missing = files.filter(file => !existsSync(fromRoot(file)));
  assert.deepEqual(missing, [], 'every project media file must exist');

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
