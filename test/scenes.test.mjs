import { test } from 'node:test';
import assert from 'node:assert/strict';
import { painter } from '../scenes.js';

// A pretend graphics card: every call works, except that programs link only when `links` is true.
const card = links => new Proxy({}, { get: (_, name) => name === 'getProgramParameter' || name === 'getShaderParameter' ? () => links
  : name === 'isContextLost' ? () => false : /^[A-Z_0-9]+$/.test(name) ? 1 : () => ({}) });
const view = { scene: 'land', seed: 1, rgb: [.5, .5, .5] };

for (const [links, times] of [[true, 0], [false, 1]]) test(`a view that ${links ? 'works' : 'cannot be painted'} reports ${times} problems`, t => {
  t.mock.method(console, 'error', () => {});
  let broken = 0;
  const paint = painter({ width: 10, height: 10, getContext: () => card(links) }, () => broken++);
  paint.draw(view, 0, true); paint.draw(view, 1, true);
  assert.equal(broken, times);
});
