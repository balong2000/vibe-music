import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { clean, searchVibes } from '../search.js';

const vibes = JSON.parse(readFileSync(new URL('../vibes.json', import.meta.url), 'utf8'));
const ids = (query, list = vibes) => searchVibes(query, list).map(v => v.id);

test('clean ignores capitals, accents and punctuation', () => {
  assert.equal(clean('  Esős ESTE! '), 'esos este');
  assert.equal(clean("Don't / Stop"), 'don t stop');
});

test('clean keeps other alphabets', () => {
  assert.notEqual(clean('夜に駆ける'), '');
  assert.notEqual(clean('夜に駆ける'), clean('群青'));
});

for (const [query, first] of [
  ['rainy evening', 'rainy-window'],
  ['RAIN!', 'rainy-window'],
  ['driving home at 2am', 'night-drive'],
  ['a sad robot', 'sad-robot-credits'],
  ['cruising past streetlights', 'night-drive'],
  ['walking to school', 'morning-walk-to-school'],
  ['epic boss battle', 'boss-fight'],
]) test('finds: ' + query, () => assert.equal(ids(query)[0], first));

for (const query of ['the a of', '', '   ', '!!!', 'qwxzv']) {
  test('finds nothing: "' + query + '"', () => assert.deepEqual(ids(query), []));
}

const v = (id, vibe, ...words) => ({ id, vibe, words });

test('a longer form still finds the word', () => {
  assert.deepEqual(ids('stormy', [v('x', 'Weather', 'storm'), v('y', 'Hill', 'green')]), ['x']);
});

test('a short word does not match a much longer one', () => {
  assert.deepEqual(ids('tea', [v('x', 'Class', 'teacher')]), []);
});

test('a word inside another word is not a match', () => {
  assert.deepEqual(ids('train', [v('x', 'Wet', 'rain')]), []);
});

test('phrase beats name word, name word beats shared beginning', () => {
  const list = [v('begins', 'Aaa', 'stormy'), v('name', 'Storm Bbb', 'zzz'), v('phrase', 'Ccc', 'big storm')];
  assert.deepEqual(ids('big storm', list), ['phrase', 'name', 'begins']);
});

test('returns three at most and keeps list order on a tie', () => {
  assert.deepEqual(ids('calm', ['a', 'b', 'c', 'd'].map(id => v(id, 'Name', 'calm'))), ['a', 'b', 'c']);
});
