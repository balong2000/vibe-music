const SKIP = new Set(('the a an of in at to and my i me you we it its is am are was be been do does have has had this that these with for from on so '
  + 'but or if just really very some something thing things how what when where like want need feel feels feeling music song songs playlist vibe vibes day').split(' '));

export const clean = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

// Catches endings such as "stormy" for "storm"; short words need a close length so "tea" misses "teacher".
function startAlike(a, b) {
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  return long.startsWith(short) && (short.length >= 4 || (short.length === 3 && long.length <= 5));
}

function score(query, vibe) {
  const name = clean(vibe.vibe);
  const phrases = [name, ...vibe.words.map(clean)];
  const words = phrases.join(' ').split(' ').filter(w => !SKIP.has(w));
  let points = 0;
  for (const phrase of phrases) {
    if (` ${query} `.includes(` ${phrase} `)) points += 10 + phrase.split(' ').length;
  }
  for (const word of query.split(' ')) {
    if (SKIP.has(word)) continue;
    if (name.split(' ').includes(word)) points += 5;
    else if (words.some(w => startAlike(w, word))) points += 1;
  }
  return points;
}

export function searchVibes(text, vibes) {
  const query = clean(text);
  if (!query) return [];
  return vibes.map(vibe => ({ vibe, points: score(query, vibe) }))
    .filter(r => r.points > 0)
    .sort((a, b) => b.points - a.points)
    .slice(0, 3)
    .map(r => r.vibe);
}
