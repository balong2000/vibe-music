import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const vibes = JSON.parse(readFileSync(new URL('../vibes.json', import.meta.url), 'utf8'));
const categories = ['Mood', 'Moment', 'Place', 'Weather', 'Era', 'Scene'];
const key = song => song.join(' | ').toLowerCase();
const unique = list => assert.equal(new Set(list).size, list.length, 'duplicate in: ' + list.filter((x, i) => list.indexOf(x) !== i));

test('ids are unique', () => unique(vibes.map(v => v.id)));

for (const v of vibes) test('list rules: ' + v.vibe, () => {
  assert.match(v.id, /^[a-z0-9-]+$/);
  assert.ok(categories.includes(v.category), v.category);
  assert.ok(v.about.length > 0 && v.about.length <= 120, 'about is ' + v.about.length);
  assert.ok(v.words.length >= 15 && v.words.length <= 20, 'words: ' + v.words.length);
  unique(v.words.map(w => w.toLowerCase()));
  assert.ok(v.songs.length >= 35 && v.songs.length <= 45, 'songs: ' + v.songs.length);
  unique(v.songs.map(key));
  for (const [artist] of v.songs) {
    assert.ok(v.songs.filter(s => s[0] === artist).length <= 2, 'more than twice: ' + artist);
  }
});

test('no song is in more than 3 vibes', () => {
  const all = vibes.flatMap(v => v.songs.map(key));
  for (const song of new Set(all)) assert.ok(all.filter(s => s === song).length <= 3, song);
});
