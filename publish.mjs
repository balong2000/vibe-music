import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { clean } from './search.js';
import { connect } from './spotify.mjs';

const MIN_SONGS = 25;

// "(Live)", "Remix" or "Demo" endings stay in place, even when remastered, so those versions never match.
const plainTitle = name => {
  const title = name.replace(/ [(]((feat[.]?|with) [^)]*)[)]/i, '');
  const ending = title.match(/( - .*| [(][^)]*[)])$/)?.[0] ?? '';
  return /remaster/i.test(ending) && !/live|remix|\bmix\b|demo|instrumental|acoustic/i.test(ending) ? title.slice(0, -ending.length) : title;
};

export function pickTrack([artist, title], tracks) {
  const same = (a, b) => clean(a) === clean(b);
  return tracks.find(t => {
    const names = t.artists.map(a => a.name);
    return same(plainTitle(t.name), title) && [...names, names.join(' ')].some(n => same(n, artist));
  })?.uri ?? null;
}

// shortcut: a renamed vibe keeps its old playlist name on Spotify, add a details update if renaming becomes common
export async function publishVibe(vibe, api, { playlists, cache }, save) {
  const uris = new Set(), missing = [];
  for (const song of vibe.songs) {
    const key = song.map(clean).join('|');
    if (!cache[key]) {
      const { tracks } = await api('GET', '/search?type=track&limit=10&q=' + encodeURIComponent(song.join(' ')));
      const uri = pickTrack(song, tracks.items);
      if (uri) { cache[key] = uri; save(); }
    }
    if (cache[key]) uris.add(cache[key]);
    else missing.push(song);
  }
  const result = { id: vibe.id, found: uris.size, missing, skipped: uris.size < MIN_SONGS };
  if (result.skipped) return result;

  if (!playlists[vibe.id]) {
    const made = await api('POST', '/me/playlists', { name: vibe.vibe, description: vibe.about, public: true });
    playlists[vibe.id] = { playlistId: made.id, url: made.external_urls.spotify, songs: 0 };
    save(); // before adding songs, so a stop here cannot lead to a second playlist
  }
  await api('PUT', `/playlists/${playlists[vibe.id].playlistId}/items`, { uris: [...uris] });
  playlists[vibe.id].songs = uris.size;
  save();
  return result;
}

async function main() {
  const file = name => new URL(name, import.meta.url);
  if (existsSync(file('.env'))) process.loadEnvFile(file('.env'));
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  if (!clientId) {
    throw new Error('No Spotify client ID yet. Make a file named .env in this folder with one line:\nSPOTIFY_CLIENT_ID=your-client-id');
  }

  // A damaged file must stop the run: treating it as empty would create every playlist a second time.
  const read = name => existsSync(file(name)) ? JSON.parse(readFileSync(file(name), 'utf8')) : {};
  const state = { playlists: read('playlists.json'), cache: read('.song-cache.json') };
  const save = () => {
    writeFileSync(file('playlists.json'), JSON.stringify(state.playlists, null, 2));
    writeFileSync(file('.song-cache.json'), JSON.stringify(state.cache));
  };

  const api = connect(clientId);
  const missing = [];
  for (const vibe of JSON.parse(readFileSync(file('vibes.json'), 'utf8'))) {
    const result = await publishVibe(vibe, api, state, save);
    console.log(`${vibe.vibe}: ${result.found} of ${vibe.songs.length}` + (result.skipped ? ` (not published, needs ${MIN_SONGS})` : ''));
    missing.push(...result.missing.map(song => `  ${vibe.vibe}: ${song.join(' - ')}`));
  }
  if (missing.length) console.log(['', 'Not found on Spotify:', ...missing].join('\n'));
}

if (import.meta.main) {
  main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
