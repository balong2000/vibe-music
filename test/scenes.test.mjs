import { test } from 'node:test';
import assert from 'node:assert/strict';
import { painter } from '../scenes.js';

// A pretend graphics card: programs link only when `links` is true, and asking for that before they are done would freeze the page.
const card = (links, state = { done: true }) => new Proxy({}, { get: (_, name) => name === 'getExtension' ? () => ({ COMPLETION_STATUS_KHR: 'done' })
  : name === 'getProgramParameter' || name === 'getShaderParameter' ? (_, what) => what === 'done' ? state.done : (assert.ok(state.done, 'asked too early'), links)
  : name === 'getAttachedShaders' ? () => []
  : name === 'getUniformLocation' ? () => assert.ok(state.done, 'asked too early')
  : name === 'isContextLost' ? () => false : /^[A-Z_0-9]+$/.test(name) ? 1 : () => ({}) });
const view = { scene: 'land', seed: 1, rgb: [.5, .5, .5] };

for (const [links, times] of [[true, 0], [false, 1]]) test(`a view that ${links ? 'works' : 'cannot be painted'} reports ${times} problems`, t => {
  t.mock.method(console, 'error', () => {});
  let broken = 0;
  const paint = painter({ width: 10, height: 10, getContext: () => card(links) }, () => broken++);
  paint.draw(view, 0, true); paint.draw(view, 1, true);
  assert.equal(broken, times);
});

test('a view is prepared in the background, and painted once it is ready', () => {
  const state = { done: false }, paint = painter({ width: 10, height: 10, getContext: () => card(true, state) });
  assert.equal(paint.draw(view, 0, true), false);
  state.done = true;
  assert.equal(paint.draw(view, 0, true), true);
});
