// How each vibe looks. The five published ones have their own view; the rest share a landscape in their colour.
export const VIEWS = {
  'night-drive': { scene: 'night', font: 'Tilt Neon', light: '#ff7fb6' },
  'rainy-window': { scene: 'rain', font: 'Gochi Hand', light: '#ffc98a' },
  'morning-walk-to-school': { scene: 'morning', font: 'Chango', light: '#ffe0a3' },
  'boss-fight': { scene: 'boss', font: 'New Rocker', light: '#ff8a3c' },
  'sad-robot-credits': { scene: 'robot', font: 'Michroma', light: '#a5efe2' },
};
export const PLAIN_FONT = 'Gabarito';

const ALL = {
  Mood: 'Quiet Sadness 5d6f94|Pure Joy ffc21a|Heartbreak a3213f|Hopeful 8fcf7a|Angry d62718|Dreamy b9a5e2|Nostalgic d99a5b|Calm 9cc9c4|Lonely in a Crowd 6d6a75|In Love f27a9b',
  Moment: 'Night Drive 2a2a6e|Morning Walk To School ffd65c|Early Morning f6c7a8|Late Study 3f5b4c|Gym ff5a1f|Getting Ready to Go Out e0379a|Cooking c9502b|Falling Asleep 34406b|Long Train Ride 7c9a6d|Last Song of the Party 8a2f8f',
  Place: 'Budapest at Night 8c6a1f|Empty Beach e8d3a2|Small Café 7a4a2e|Forest Cabin 2f5d3a|Desert Highway d9743a|Tokyo Backstreets e23d62|Old Bookshop 8b5e3c|Rooftop 6aa5d8',
  Weather: 'Rainy Window 6f8795|First Snow e6eef2|Heatwave ff8a3c|Thunderstorm 3b3f58|Foggy Morning b8bfc0|Golden Hour f2a93b|Autumn Leaves b5532a|Spring Is Back a9d65c|Winter Night 1f3a5f|Windy Coast 4f9aa0',
  Era: '60s Sunshine f7b538|70s Groove a8551e|80s Neon ff2e88|90s Bedroom 7b8f4b|2000s Indie c4472b|2010s Tumblr 5fb3b3|Old Jazz Club 4b1f2a|Early Internet 2a4bd8|Rave Years b6e62a',
  Scene: 'End Credits of a Sad Robot Film 2f6f73|Heist 3a3f46|Boss Fight b3121d|Space Drift 3a2a5c|Western Showdown c98a4b|Training Montage e8452c|First Kiss f4a6b5|Spy in Vienna 5a6650|Village Festival e8a51c',
};

const rgb = hex => [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);

export function allVibes(made, playlists) {
  let n = 0;
  return Object.entries(ALL).flatMap(([category, row]) => row.split('|').map(entry => {
    const vibe = entry.slice(0, -7), hex = entry.slice(-6), full = made.find(m => m.vibe === vibe), list = full && playlists[full.id];
    return {
      vibe, category, words: full?.words ?? [], about: full?.about ?? '', songs: full?.songs ?? [], url: list?.url, count: list?.songs,
      view: { scene: 'land', font: PLAIN_FONT, light: '#' + hex, ...VIEWS[full?.id], seed: ++n * 1.37, rgb: rgb(hex) },
    };
  }));
}
