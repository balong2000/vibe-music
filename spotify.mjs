import { createServer } from 'node:http';
import { createHash, randomBytes } from 'node:crypto';
import { execFile } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const REDIRECT = 'http://127.0.0.1:8888/callback';
const LOGIN_FILE = new URL('.spotify-login.json', import.meta.url);
const MAX_WAIT_SECONDS = 300;

const fileStore = {
  load: () => { try { return JSON.parse(readFileSync(LOGIN_FILE, 'utf8')); } catch { return null; } },
  save: tokens => writeFileSync(LOGIN_FILE, JSON.stringify(tokens)),
};

const askForTokens = (fetch, fields) =>
  fetch('https://accounts.spotify.com/api/token', { method: 'POST', body: new URLSearchParams(fields) });

function openBrowser(address) {
  console.log('Log in to Spotify in your browser. If it does not open, go to:', address);
  execFile('rundll32', ['url.dll,FileProtocolHandler', address], () => {});
}

export async function login(clientId, { fetch = globalThis.fetch, open = openBrowser } = {}) {
  const verifier = randomBytes(48).toString('base64url');
  const state = randomBytes(16).toString('base64url');
  const address = 'https://accounts.spotify.com/authorize?' + new URLSearchParams({
    client_id: clientId, response_type: 'code', redirect_uri: REDIRECT, state, scope: 'playlist-modify-public',
    code_challenge_method: 'S256', code_challenge: createHash('sha256').update(verifier).digest('base64url'),
  });

  const server = createServer();
  let code;
  try {
    code = await new Promise((resolve, reject) => {
      server.on('request', (req, res) => {
        const url = new URL(req.url, REDIRECT);
        const ours = url.pathname === '/callback' && url.searchParams.get('state') === state;
        res.writeHead(ours ? 200 : 400, { 'Content-Type': 'text/plain', Connection: 'close' });
        res.end(ours ? 'Done. You can close this tab.' : 'Not a login.');
        if (!ours) return;
        if (url.searchParams.has('code')) resolve(url.searchParams.get('code'));
        else reject(new Error('Spotify login was cancelled.'));
      });
      server.on('error', e => reject(e.code === 'EADDRINUSE'
        ? new Error('Port 8888 is in use by another program. Close it and run this again.') : e));
      server.listen(8888, '127.0.0.1', () => Promise.resolve(open(address)).catch(reject));
    });
  } finally {
    server.close();
  }

  const res = await askForTokens(fetch, {
    grant_type: 'authorization_code', code, redirect_uri: REDIRECT, client_id: clientId, code_verifier: verifier,
  });
  if (!res.ok) throw new Error('Spotify login failed with error ' + res.status);
  return res.json();
}

export function connect(clientId, {
  fetch = globalThis.fetch,
  sleep = ms => new Promise(done => setTimeout(done, ms)),
  store = fileStore,
  login: logIn = () => login(clientId),
} = {}) {
  let tokens = store.load();
  const keep = fresh => { tokens = { ...tokens, ...fresh }; store.save(tokens); };

  async function renew() {
    const res = await askForTokens(fetch, {
      grant_type: 'refresh_token', refresh_token: tokens.refresh_token, client_id: clientId,
    });
    keep(res.ok ? await res.json() : await logIn());
  }

  return async function api(method, path, body) {
    if (!tokens) keep(await logIn());
    for (let renewed = false; ;) {
      const res = await fetch('https://api.spotify.com/v1' + path, {
        method,
        headers: { Authorization: 'Bearer ' + tokens.access_token, 'Content-Type': 'application/json' },
        body: body && JSON.stringify(body),
      });
      if (res.status === 401 && !renewed) {
        renewed = true;
        await renew();
      } else if (res.status === 429) {
        const seconds = Number(res.headers.get('Retry-After')) || 1;
        if (seconds > MAX_WAIT_SECONDS) {
          throw new Error(`Spotify asked for a break of ${Math.ceil(seconds / 60)} minutes. Run this again later, it continues where it stopped.`);
        }
        await sleep(seconds * 1000);
      } else if (!res.ok) {
        // Never add the answer itself here: Spotify's content must not end up in output an AI reads.
        throw new Error(`Spotify error ${res.status} on ${method} ${path.split('?')[0]}`);
      } else {
        const text = await res.text();
        return text ? JSON.parse(text) : null;
      }
    }
  };
}
