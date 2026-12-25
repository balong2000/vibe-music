import test from 'node:test';
import assert from 'node:assert/strict';
import { connect, login } from '../spotify.mjs';

const reply = (status, body = {}, headers = {}) => new Response(JSON.stringify(body), { status, headers });

// Answers with the given replies in order and records what was asked.
function setup(replies, tokens = { access_token: 'old', refresh_token: 'r1' }) {
  const s = { calls: [], slept: [], saved: [], logins: 0 };
  s.api = connect('client', {
    fetch: async (url, options) => { s.calls.push({ url, ...options }); return replies.shift(); },
    sleep: async ms => { s.slept.push(ms); },
    store: { load: () => tokens, save: t => s.saved.push(t) },
    login: async () => { s.logins++; return { access_token: 'fresh', refresh_token: 'r9' }; },
  });
  return s;
}

test('sends the request and returns the answer', async () => {
  const s = setup([reply(200, { ok: 1 })]);
  assert.deepEqual(await s.api('POST', '/me/playlists', { name: 'A' }), { ok: 1 });
  assert.equal(s.calls[0].url, 'https://api.spotify.com/v1/me/playlists');
  assert.equal(s.calls[0].headers.Authorization, 'Bearer old');
  assert.equal(s.calls[0].body, '{"name":"A"}');
});

test('logs in first when there is no saved login', async () => {
  const s = setup([reply(200)], null);
  await s.api('GET', '/x');
  assert.equal(s.logins, 1);
  assert.equal(s.saved[0].access_token, 'fresh');
  assert.equal(s.calls[0].headers.Authorization, 'Bearer fresh');
});

test('waits as long as Spotify asks, then tries again', async () => {
  const s = setup([reply(429, {}, { 'Retry-After': '3' }), reply(200, { ok: 1 })]);
  assert.deepEqual(await s.api('GET', '/x'), { ok: 1 });
  assert.deepEqual(s.slept, [3000]);
});

test('stops with a clear message when the wait is over 5 minutes', async () => {
  const s = setup([reply(429, {}, { 'Retry-After': '3600' })]);
  await assert.rejects(s.api('GET', '/x'), { message: 'Spotify asked for a break of 60 minutes. Run this again later, it continues where it stopped.' });
  assert.deepEqual(s.slept, []);
});

test('renews an expired login once and saves the new one', async () => {
  const s = setup([reply(401), reply(200, { access_token: 'new', refresh_token: 'r2' }), reply(200, { ok: 1 })]);
  assert.deepEqual(await s.api('GET', '/x'), { ok: 1 });
  assert.equal(s.calls[2].headers.Authorization, 'Bearer new');
  assert.equal(s.saved.at(-1).refresh_token, 'r2');
});

test('keeps the old refresh token when no new one is sent', async () => {
  const s = setup([reply(401), reply(200, { access_token: 'new' }), reply(200)]);
  await s.api('GET', '/x');
  assert.equal(s.saved.at(-1).refresh_token, 'r1');
});

test('asks for a new login when the saved one is no longer accepted', async () => {
  const s = setup([reply(401), reply(400), reply(200, { ok: 1 })]);
  assert.deepEqual(await s.api('GET', '/x'), { ok: 1 });
  assert.equal(s.logins, 1);
});

test('gives up when a renewed login is refused too', async () => {
  const s = setup([reply(401), reply(200, { access_token: 'new' }), reply(401)]);
  await assert.rejects(s.api('GET', '/x'), /^Error: Spotify error 401 on GET [/]x$/);
});

test('errors never contain what Spotify answered or what was searched', async () => {
  const s = setup([reply(500, { error: 'SECRET BODY' })]);
  await assert.rejects(s.api('GET', '/search?q=hello'), { message: 'Spotify error 500 on GET /search' });
});

test('login: checks the state, then swaps the code for a login', async () => {
  const asked = [];
  const tokens = await login('client', {
    fetch: async (url, { body }) => { asked.push({ url, body }); return reply(200, { access_token: 'a', refresh_token: 'r' }); },
    open: async address => {
      const p = new URL(address).searchParams;
      assert.equal(p.get('scope'), 'playlist-modify-public');
      assert.equal(p.get('code_challenge_method'), 'S256');
      assert.equal(p.get('redirect_uri'), 'http://127.0.0.1:8888/callback');
      const back = state => fetch('http://127.0.0.1:8888/callback?code=abc&state=' + state);
      assert.equal((await back('forged')).status, 400);
      assert.equal(asked.length, 0);
      assert.equal((await back(p.get('state'))).status, 200);
    },
  });
  assert.equal(tokens.refresh_token, 'r');
  assert.equal(asked[0].body.get('code'), 'abc');
  assert.ok(asked[0].body.get('code_verifier').length >= 43);
});

test('login: saying no on Spotify gives a clear message', async () => {
  await assert.rejects(login('client', {
    fetch: async () => assert.fail('must not ask for a login'),
    open: async address => { await fetch('http://127.0.0.1:8888/callback?error=access_denied&state=' + new URL(address).searchParams.get('state')); },
  }), { message: 'Spotify login was cancelled.' });
});
