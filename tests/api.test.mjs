import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { generateKeyPair, exportJWK, SignJWT } from 'jose';
import { handleApi } from '../server/api.mjs';

const origin = 'https://hall-of-legends-game.pages.dev';
const digest = async value => Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))).toString('base64url');
const { privateKey, publicKey } = await generateKeyPair('RS256');
const jwk = { ...await exportJWK(publicKey), kid: 'google-test', alg: 'RS256', use: 'sig' };

function setup() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../migrations/0001_accounts.sql', import.meta.url), 'utf8'));
  function prepare(sql, params = []) {
    return {
      bind: (...values) => prepare(sql, values),
      first: async () => db.prepare(sql).get(...params) || null,
      run: async () => ({ meta: db.prepare(sql).run(...params) }),
    };
  }
  const env = { DB: { prepare, batch: async rows => {
    db.exec('BEGIN');
    try { for (const row of rows) await row.run(); db.exec('COMMIT'); }
    catch (error) { db.exec('ROLLBACK'); throw error; }
  } }, APP_ORIGIN: origin, GOOGLE_CLIENT_ID: 'test-client', GOOGLE_CLIENT_SECRET: 'test-secret' };
  return { db, env };
}

async function addUser(db, id) {
  const token = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url');
  db.prepare('INSERT INTO users VALUES (?, ?, ?)').run(id, id + ' name', id + '@example.test');
  db.prepare('INSERT INTO sessions VALUES (?, ?, ?)').run(await digest(token), id, Date.now() + 60_000);
  return token;
}

function request(path, { method = 'GET', token, user, body, headers = {} } = {}) {
  return new Request(origin + path, { method, headers: {
    ...(token ? { Cookie: '__Host-hol_session=' + token } : {}),
    ...(user ? { 'X-HOL-Account': user } : {}),
    ...(method !== 'GET' ? { Origin: origin, 'Content-Type': 'application/json' } : {}),
    ...headers,
  }, ...(body !== undefined ? { body: typeof body === 'string' ? body : JSON.stringify(body) } : {}) });
}

const game = club => ({ state: { club, league: 'LCK', roster: [], season: 2027 }, logo: null });

test('sessions, origin protection, account changes and account-isolated saves', async () => {
  const { db, env } = setup();
  const a = await addUser(db, 'a'), b = await addUser(db, 'b');
  const session = await handleApi(request('/api/session', { token: a }), env);
  assert.equal(session.headers.get('Cache-Control'), 'no-store');
  assert.equal((await session.json()).user.id, 'a');
  assert.equal((await handleApi(request('/api/save'), env)).status, 401);
  assert.equal((await handleApi(request('/api/save', { method: 'PUT', token: a, user: 'a', headers: { Origin: 'https://evil.test' } }), env)).status, 403);
  assert.equal((await handleApi(request('/api/save', { method: 'PUT', token: b, user: 'a', body: { revision: 0, save: game('A') } }), env)).status, 409);
  const first = await handleApi(request('/api/save', { method: 'PUT', token: a, user: 'a', body: { revision: 0, save: game('A') } }), env);
  assert.equal((await first.json()).revision, 1);
  assert.equal((await (await handleApi(request('/api/save', { token: b, user: 'b' }), env)).json()).save, null);
  const stale = await handleApi(request('/api/save', { method: 'PUT', token: a, user: 'a', body: { revision: 0, save: game('stale') } }), env);
  assert.equal(stale.status, 409);
  assert.equal((await stale.json()).save.state.club, 'A');
  const reset = await handleApi(request('/api/save', { method: 'PUT', token: a, user: 'a', body: { revision: 1, save: null } }), env);
  assert.equal((await reset.json()).revision, 2);
  const oldDevice = await handleApi(request('/api/save', { method: 'PUT', token: a, user: 'a', body: { revision: 1, save: game('old') } }), env);
  assert.equal(oldDevice.status, 409);
  const tombstone = await (await handleApi(request('/api/save', { token: a, user: 'a' }), env)).json();
  assert.equal(tombstone.save, null);
  assert.equal(tombstone.revision, 2);
  assert.equal((await handleApi(request('/api/auth/logout', { method: 'POST', token: a, user: 'a' }), env)).status, 200);
  assert.equal((await handleApi(request('/api/save', { token: a, user: 'a' }), env)).status, 401);
  db.close();
});

test('reject malformed, oversized and unexpected save payloads', async () => {
  const { db, env } = setup(); const token = await addUser(db, 'a');
  for (const body of ['{broken', { revision: -1, save: game('A') }, { revision: 0, save: {} },
    { revision: 0, save: { ...game('A'), logo: 'data:image/svg+xml;base64,PHN2Zz4=' } },
    { revision: 0, save: { state: { roster: [null] }, logo: null } }]) {
    assert.equal((await handleApi(request('/api/save', { method: 'PUT', token, user: 'a', body }), env)).status, 400);
  }
  assert.equal((await handleApi(request('/api/save', { method: 'PUT', token, user: 'a', body: 'x'.repeat(1_500_001) }), env)).status, 413);
  assert.equal((await handleApi(request('/api/save', { method: 'PUT', token, user: 'a', body: '{}', headers: { 'Content-Type': 'text/plain' } }), env)).status, 415);
  assert.equal((await handleApi(request('/api/save', { method: 'DELETE', token, user: 'a' }), env)).status, 405);
  db.close();
});

test('OAuth uses PKCE, a single-use cookie-bound state, verified identity and opaque sessions', async t => {
  const { db, env } = setup(); let signedToken, exchanged;
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    if (String(url).includes('/certs')) return Response.json({ keys: [jwk] });
    assert.equal(String(url), 'https://oauth2.googleapis.com/token');
    exchanged = options.body;
    return Response.json({ id_token: signedToken });
  });
  async function begin() {
    const response = await handleApi(request('/api/auth/login'), env);
    assert.equal(response.status, 302);
    const target = new URL(response.headers.get('Location'));
    assert.equal(target.searchParams.get('code_challenge_method'), 'S256');
    assert.equal(target.searchParams.get('redirect_uri'), origin + '/api/auth/callback');
    assert.match(response.headers.get('Set-Cookie'), /HttpOnly; Secure; SameSite=Lax/);
    return target.searchParams;
  }
  async function sign(nonce, overrides = {}) {
    return new SignJWT({ sub: 'google-user', name: '구글 사용자', email: 'user@example.test', nonce, ...overrides })
      .setProtectedHeader({ alg: 'RS256', kid: jwk.kid }).setIssuer('https://accounts.google.com')
      .setAudience('test-client').setIssuedAt().setExpirationTime('5m').sign(privateKey);
  }
  function callbackRequest(params, cookieState = params.get('state')) {
    return request('/api/auth/callback?code=test-code&state=' + params.get('state'), {
      headers: { Cookie: '__Host-hol_oauth=' + cookieState },
    });
  }
  const first = await begin();
  signedToken = await sign(first.get('nonce'));
  const badState = await handleApi(callbackRequest(first, 'wrong-browser'), env);
  assert.match(badState.headers.get('Location'), /invalid_state/);
  const response = await handleApi(callbackRequest(first), env);
  assert.equal(response.headers.get('Location'), '/');
  assert.equal(await digest(exchanged.get('code_verifier')), first.get('code_challenge'));
  const sessionCookie = response.headers.getSetCookie().find(c => c.startsWith('__Host-hol_session='));
  assert.ok(sessionCookie);
  const token = sessionCookie.split(';')[0].split('=')[1];
  assert.equal(db.prepare('SELECT token_hash FROM sessions').get().token_hash, await digest(token));
  assert.equal((await (await handleApi(request('/api/session', { token }), env)).json()).user.id, 'google-user');
  assert.match((await handleApi(callbackRequest(first), env)).headers.get('Location'), /invalid_state/);
  for (const invalid of ['nonce', 'audience', 'issuer', 'expired', 'signature']) {
    const next = await begin();
    let jwt = new SignJWT({ sub: 'attacker', nonce: invalid === 'nonce' ? 'wrong' : next.get('nonce') })
      .setProtectedHeader({ alg: 'RS256', kid: jwk.kid })
      .setIssuer(invalid === 'issuer' ? 'https://evil.test' : 'https://accounts.google.com')
      .setAudience(invalid === 'audience' ? 'another-client' : 'test-client').setIssuedAt()
      .setExpirationTime(invalid === 'expired' ? '0s' : '5m');
    signedToken = await jwt.sign(invalid === 'signature' ? (await generateKeyPair('RS256')).privateKey : privateKey);
    assert.match((await handleApi(callbackRequest(next), env)).headers.get('Location'), /login_failed/, invalid);
  }
  assert.equal(db.prepare('SELECT count(*) AS n FROM users').get().n, 1);
  db.close();
});
