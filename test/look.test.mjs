import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { allVibes, VIEWS } from '../look.js';
import { SCENES } from '../scenes.js';

const read = async f => JSON.parse(await readFile(new URL('../' + f, import.meta.url), 'utf8'));
const made = await read('vibes.json'), playlists = await read('playlists.json');
const shown = allVibes(made, playlists);

test('every vibe is on the page once, with a colour', () => {
  assert.equal(new Set(shown.map(v => v.vibe)).size, shown.length);
  for (const v of shown) assert.ok(v.view.rgb.length === 3 && v.view.rgb.every(c => c >= 0 && c <= 1), v.vibe);
});

test('every finished vibe reaches the page with its own playlist, songs and category', () => {
  for (const m of made) {
    const v = shown.find(x => x.vibe === m.vibe);
    assert.ok(v, `${m.vibe} is missing from look.js`);
    assert.equal(v.url, playlists[m.id]?.url);
    assert.equal(v.count, playlists[m.id]?.songs);
    assert.equal(v.category, m.category);
    assert.deepEqual(v.songs, m.songs);
  }
});

test('only vibes with a playlist get a link', () => {
  assert.equal(shown.filter(v => v.url).length, Object.keys(playlists).length);
});

test('every special view belongs to a real vibe and a painted scene', () => {
  for (const [id, view] of Object.entries(VIEWS)) {
    assert.ok(made.some(m => m.id === id), id);
    assert.ok(SCENES[view.scene], view.scene);
  }
});
