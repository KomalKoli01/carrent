import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { createSeedPasswordRecord, verifySeedPassword } from '../src/services/seedAuthService.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');

test('production HTML includes the app shell and intro screen', async () => {
  const html = await readFile(join(dist, 'index.html'), 'utf8');
  assert.match(html, /id="app"/);
  assert.match(html, /id="safar-intro"/);
  assert.match(html, /assets\/index-[\w-]+\.js/);
  assert.match(html, /assets\/index-[\w-]+\.css/);
});

test('production JavaScript contains the home hero and local car illustration reference', async () => {
  const assets = await readdir(join(dist, 'assets'));
  const jsName = assets.find(name => /^index-.*\.js$/.test(name));
  assert.ok(jsName, 'Vite JavaScript bundle exists');
  const js = await readFile(join(dist, 'assets', jsName), 'utf8');
  assert.match(js, /safar-journey\.svg/);
  assert.match(js, /Your journey/);
});

test('the local hero illustration is copied into the static deployment output', async () => {
  const svg = await readFile(join(dist, 'safar-journey.svg'), 'utf8');
  assert.match(svg, /<svg[\s>]/);
  assert.match(svg, /Blue car on an open road/);
});

test('seed accounts store a derived password hash instead of the plain password', async () => {
  const password = 'Safar-demo-password';
  const record = await createSeedPasswordRecord(password);
  assert.equal(Object.hasOwn(record, 'password'), false);
  assert.notEqual(record.passwordHash, password);
  assert.equal(await verifySeedPassword(record, password), true);
  assert.equal(await verifySeedPassword(record, 'incorrect'), false);
});
