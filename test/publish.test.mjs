import test from 'node:test';
import assert from 'node:assert/strict';
import { pickTrack, publishVibe } from '../publish.mjs';

// Every track here is typed by hand, never copied from Spotify.
const track = (name, ...artists) => ({ uri: 'uri:' + name, name, artists: artists.map(name => ({ name })) });

for (const [song, found] of [
  [['Beach House', 'Myth'], track('Myth', 'Beach House')],
  [['Beach House', 'Myth'], track('Myth - 2012 Remaster', 'Beach House')],
  [['Beach House', 'Myth'], track('Myth (Remastered 2012)', 'Beach House')],
  [['College', 'A Real Hero'], track('A Real Hero (feat. Electric Youth)', 'College', 'Electric Youth')],
  [['Tyler, the Creator', 'See You Again'], track('See You Again', 'Tyler, The Creator')],
  [['Wellhello & Halott Pénz', 'Emlékszem, Sopronban'], track('Emlékszem Sopronban', 'Wellhello', 'Halott Pénz')],
  [['Future Islands', 'Seasons (Waiting on You)'], track('Seasons (Waiting On You)', 'Future Islands')],
]) test('accepts: ' + found.name, () => assert.equal(pickTrack(song, [found]), found.uri));

for (const [song, other] of [
  [['Beach House', 'Myth'], track('Myth (Live)', 'Beach House')],
  [['Beach House', 'Myth'], track('Myth - Live / 2012 Remaster', 'Beach House')],
  [['Beach House', 'Myth'], track('Myth - Remix', 'Beach House')],
  [['Beach House', 'Myth'], track('Myth - Remix / Remastered 2012', 'Beach House')],
  [['Beach House', 'Myth'], track('Myth (Demo) [2012 Remaster]', 'Beach House')],
  [['Beach House', 'Myth'], track('Myth - Demo / 2012 Remaster', 'Beach House')],
  [['Beach House', 'Myth'], track('Myth (Instrumental Remastered)', 'Beach House')],
  [['Beach House', 'Myth'], track('Myth', 'Tribute Band')],
  [['YOASOBI', '夜に駆ける'], track('群青', 'YOASOBI')],
]) test('rejects: ' + other.name + ' by ' + other.artists[0].name, () => assert.equal(pickTrack(song, [other]), null));

test('skips wrong versions and takes the first right one', () => {
  const tracks = [track('Myth (Live)', 'Beach House'), track('Myth', 'Beach House'), track('Myth - 2012 Remaster', 'Beach House')];
  assert.equal(pickTrack(['Beach House', 'Myth'], tracks), 'uri:Myth');
});

const vibe = { id: 'x', vibe: 'Test Vibe', about: 'About it', songs: Array.from({ length: 30 }, (_, i) => ['Artist', 'Song ' + i]) };

// Pretends to be Spotify: knows the first `known` songs, and can fail when songs are added.
function fakeSpotify(known) {
  const calls = [];
  const spotify = { calls, failPut: false };
  spotify.api = async (method, path, body) => {
    calls.push({ method, path: path.split('?')[0], body });
    if (path.startsWith('/search')) {
      const n = Number(new URLSearchParams(path.split('?')[1]).get('q').split(' ').pop());
      return { tracks: { items: n < known ? [track('Song ' + n, 'Artist')] : [] } };
    }
    if (method === 'POST') return { id: 'p1', external_urls: { spotify: 'https://example.test/p1' } };
    if (spotify.failPut) throw new Error('stopped');
    return null;
  };
  spotify.count = (method, path) => calls.filter(c => c.method === method && c.path === path).length;
  return spotify;
}
const emptyState = () => ({ playlists: {}, cache: {} });

test('creates the playlist, then fills it, after every search is done', async () => {
  const s = fakeSpotify(28), state = emptyState();
  const result = await publishVibe(vibe, s.api, state, () => {});
  assert.deepEqual(s.calls.slice(0, 30).map(c => c.path), Array(30).fill('/search'));
  assert.deepEqual(s.calls.slice(30).map(c => c.method + ' ' + c.path), ['POST /me/playlists', 'PUT /playlists/p1/items']);
  assert.deepEqual(s.calls[30].body, { name: 'Test Vibe', description: 'About it', public: true });
  assert.equal(s.calls[31].body.uris.length, 28);
  assert.deepEqual(result, { id: 'x', found: 28, missing: [['Artist', 'Song 28'], ['Artist', 'Song 29']], skipped: false });
  assert.deepEqual(state.playlists, { x: { playlistId: 'p1', url: 'https://example.test/p1', songs: 28 } });
});

test('a second run makes no second playlist and does not search again for found songs', async () => {
  const s = fakeSpotify(30), state = emptyState();
  await publishVibe(vibe, s.api, state, () => {});
  await publishVibe(vibe, s.api, state, () => {});
  assert.equal(s.count('GET', '/search'), 30);
  assert.equal(s.count('POST', '/me/playlists'), 1);
  assert.equal(s.count('PUT', '/playlists/p1/items'), 2);
});

test('stopping right after creating the playlist does not lead to a duplicate', async () => {
  const s = fakeSpotify(30), state = emptyState();
  let disk;
  const save = () => { disk = structuredClone(state); };
  s.failPut = true;
  await assert.rejects(publishVibe(vibe, s.api, state, save), /stopped/);
  s.failPut = false;
  await publishVibe(vibe, s.api, disk, () => {});
  assert.equal(s.count('POST', '/me/playlists'), 1);
  assert.equal(s.count('GET', '/search'), 30);
  assert.equal(disk.playlists.x.songs, 30);
});

test('songs found before a stop during searching are saved', async () => {
  const s = fakeSpotify(30), state = emptyState();
  let disk, searches = 0;
  const api = (...args) => { if (++searches > 5) throw new Error('stopped'); return s.api(...args); };
  await assert.rejects(publishVibe(vibe, api, state, () => { disk = structuredClone(state); }), /stopped/);
  assert.equal(Object.keys(disk.cache).length, 5);
});

test('fewer than 25 songs: nothing is published', async () => {
  const s = fakeSpotify(24);
  const result = await publishVibe(vibe, s.api, emptyState(), () => {});
  assert.equal(result.skipped, true);
  assert.ok(s.calls.every(c => c.path === '/search'));
});

test('exactly 25 songs is enough', async () => {
  const s = fakeSpotify(25);
  assert.equal((await publishVibe(vibe, s.api, emptyState(), () => {})).skipped, false);
  assert.equal(s.count('PUT', '/playlists/p1/items'), 1);
});
