import { clean } from './search.js';

const MIN_SONGS = 25;

// "(Live)" or "Remix" endings stay in place, so those versions never match.
const plainTitle = name => {
  const title = name.replace(/ [(]((feat[.]?|with) [^)]*)[)]/i, '');
  const ending = title.match(/( - .*| [(][^)]*[)])$/)?.[0] ?? '';
  return /remaster/i.test(ending) && !/live/i.test(ending) ? title.slice(0, -ending.length) : title;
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
