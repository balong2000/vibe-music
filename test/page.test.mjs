import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { VIEWS, PLAIN_FONT } from '../look.js';

const page = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const faces = [...page.matchAll(/@font-face\{font-family:"([^"]+)";[^}]*url\(([^)]+)\)/g)];

test('the page loads nothing from other sites', () => {
  const outside = [...page.matchAll(/https?:\/\/[^"'\s)]+/g)].map(m => m[0]).filter(u => u !== 'http://www.w3.org/2000/svg');
  assert.deepEqual(outside, []);
});

test('every font a view uses is shipped with the page', async () => {
  const used = new Set([PLAIN_FONT, ...Object.values(VIEWS).map(v => v.font)]);
  assert.deepEqual(faces.map(f => f[1]).sort(), [...used].sort());
  for (const [, name, file] of faces) assert.equal((await readFile(new URL('../' + file, import.meta.url))).toString('latin1', 0, 4), 'wOF2', name);
});

test('nothing needs a browser newer than early 2023', async () => {
  for (const name of ['index.html', 'look.js', 'scenes.js', 'scenes-mood.js', 'search.js']) {
    const code = await readFile(new URL('../' + name, import.meta.url), 'utf8');
    assert.deepEqual(code.match(/groupBy|toSorted|toReversed|toSpliced|roundRect/g), null, name);
  }
});
