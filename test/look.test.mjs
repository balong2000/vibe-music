import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { allVibes, VIEWS } from '../look.js';
import { SCENES } from '../scenes.js';
import { clean, searchVibes } from '../search.js';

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
    assert.equal(v.about, m.about);
    assert.deepEqual(v.songs, playlists[m.id] ? m.songs : []);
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

test('every vibe with a song list has a view of its own', () => {
  const scenes = made.map(m => VIEWS[m.id]?.scene);
  assert.deepEqual(made.filter(m => !VIEWS[m.id]).map(m => m.vibe), []);
  assert.equal(new Set(scenes).size, scenes.length);
});

test('starter search words are gone once a vibe has its full list', async () => {
  const look = await readFile(new URL('../look.js', import.meta.url), 'utf8');
  assert.deepEqual(made.filter(m => look.includes(`'${m.vibe}': '`)).map(m => m.vibe), []);
});

test('every vibe can be found by more than its name', () => {
  for (const v of shown) {
    assert.ok(v.words.length >= 5, `${v.vibe} has ${v.words.length} words`);
    assert.equal(new Set(v.words.map(clean)).size, v.words.length, `${v.vibe} repeats a word`);
  }
});

const TOP3 = {
  'happy': 'Pure Joy', "can't sleep": 'Falling Asleep', 'hyped up': 'Gym', 'stormy': 'Thunderstorm', 'christmas': 'First Snow',
  'missing my ex': 'Heartbreak', 'cleaning the house': 'Pure Joy', 'summer vacation': 'Heatwave', 'doing homework': 'Late Study',
  'party with friends': 'Last Song of the Party', 'sad': 'Quiet Sadness', 'something relaxing': 'Calm', 'thinking about my crush': 'In Love',
  'running': 'Gym', 'coffee shop': 'Small Café', 'old memories': 'Nostalgic', 'dark and scary': 'Thunderstorm', 'techno': 'Rave Years',
  'cowboy': 'Western Showdown', 'secret agent': 'Spy in Vienna',
  'i miss how things used to be': 'Nostalgic', 'everything is annoying me today': 'Angry', 'about to do something illegal': 'Heist',
  'music for a boxing match': 'Gym', 'staring at the ceiling': 'Falling Asleep', "grandma's house": 'Nostalgic', 'playing minecraft': 'Early Internet',
  'on a plane': 'Long Train Ride', 'she said yes': 'In Love', 'feeling like the main character': 'Getting Ready to Go Out', 'need to concentrate': 'Late Study',
  'barbecue with family': 'Heatwave', 'old school hip hop': '90s Bedroom', 'i want to disappear': 'Lonely in a Crowd',
  'my dog died': 'Quiet Sadness', 'bored at home': 'Calm', 'playing chess': 'Late Study', 'ghost story': 'Thunderstorm', 'painting my room': 'Calm',
  'being chased': 'Heist', 'cuddling': 'In Love', 'knights and dragons': 'Village Festival',
};
for (const [query, vibe] of Object.entries(TOP3)) test(`"${query}" finds ${vibe}`, () => {
  assert.ok(searchVibes(query, shown).some(v => v.vibe === vibe), searchVibes(query, shown).map(v => v.vibe).join(', ') || 'nothing');
});

const FIRST = {
  'rainy evening': 'Rainy Window', 'driving at 2am': 'Night Drive', 'walking to school': 'Morning Walk To School',
  'epic boss battle': 'Boss Fight', 'a sad robot': 'End Credits of a Sad Robot Film', 'neon highway': 'Night Drive',
  'cozy blanket': 'Rainy Window', 'waiting for the bus': 'Morning Walk To School', 'gaming': 'Boss Fight',
};
for (const [query, vibe] of Object.entries(FIRST)) test(`"${query}" puts ${vibe} first`, () => {
  assert.equal(searchVibes(query, shown)[0]?.vibe, vibe);
});

test('filler words match nothing', () => {
  for (const q of ['this is it', 'something for me', 'music with a feeling', 'i want songs that feel like this', 'there', 'they', 'is there', 'their', 'your'])
    assert.deepEqual(searchVibes(q, shown).map(v => v.vibe), [], q);
});

test('a vibe whose playlist is missing or still empty is coming soon, not half shown', () => {
  const half = { ...playlists, 'boss-fight': { ...playlists['boss-fight'], songs: 0 } };
  delete half['night-drive'];
  for (const name of ['Boss Fight', 'Night Drive']) {
    const v = allVibes(made, half).find(x => x.vibe === name);
    assert.equal(v.url, undefined, name);
    assert.deepEqual(v.songs, [], name);
  }
});

test('a shared "day" does not make two vibes alike', () => {
  assert.ok(!searchVibes('a rough day', shown).some(v => v.vibe === 'Pure Joy'));
  assert.ok(!searchVibes('best day ever', shown).some(v => v.vibe === 'Quiet Sadness'));
});
