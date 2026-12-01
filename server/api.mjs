import { createRemoteJWKSet, jwtVerify } from 'jose';

const googleKeys = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));
const SESSION_COOKIE = '__Host-hol_session';
const FLOW_COOKIE = '__Host-hol_oauth';
const SESSION_SECONDS = 30 * 24 * 60 * 60;
const MAX_SAVE_BYTES = 1_500_000;
const encoder = new TextEncoder();

function json(body, status = 200) {
  return Response.json(body, { status, headers: {
    'Cache-Control': 'no-store', 'Vary': 'Cookie', 'X-Content-Type-Options': 'nosniff',
  } });
}

function cookie(name, value, seconds) {
  return `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${seconds}`;
}

function readCookie(request, name) {
  return (request.headers.get('Cookie') || '').split(';').map(s => s.trim())
    .find(s => s.startsWith(name + '='))?.slice(name.length + 1) || '';
}

function randomToken() {
  return base64url(crypto.getRandomValues(new Uint8Array(32)));
}

function base64url(bytes) {
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

async function hash(value) {
  return base64url(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value))));
}

function redirect(location, cookies = []) {
  const headers = new Headers({ Location: location, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
  for (const value of cookies) headers.append('Set-Cookie', value);
  return new Response(null, { status: 302, headers });
}

function configured(env, url) {
  return !!(env.DB && env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET && env.APP_ORIGIN === url.origin);
}

async function getSession(request, env) {
  const token = readCookie(request, SESSION_COOKIE);
  if (!env.DB || !/^[\w-]{43}$/.test(token)) return null;
  return env.DB.prepare(`SELECT users.id, users.name, users.email FROM sessions
    JOIN users ON users.id = sessions.user_id WHERE sessions.token_hash = ? AND sessions.expires_at > ?`)
    .bind(await hash(token), Date.now()).first();
}

async function login(request, env, url) {
  if (!configured(env, url)) return json({ error: 'not_configured' }, 503);
  const state = randomToken(), verifier = randomToken(), nonce = randomToken();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM oauth_flows WHERE expires_at <= ?').bind(Date.now()),
    env.DB.prepare('DELETE FROM sessions WHERE expires_at <= ?').bind(Date.now()),
    env.DB.prepare('INSERT INTO oauth_flows (state_hash, verifier, nonce, expires_at) VALUES (?, ?, ?, ?)')
      .bind(await hash(state), verifier, nonce, Date.now() + 600_000),
  ]);
  const target = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  target.search = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID, redirect_uri: env.APP_ORIGIN + '/api/auth/callback',
    response_type: 'code', scope: 'openid profile email', state, nonce,
    code_challenge: await hash(verifier), code_challenge_method: 'S256', prompt: 'select_account',
  }).toString();
  return redirect(target.href, [cookie(FLOW_COOKIE, state, 600)]);
}

async function callback(request, env, url) {
  if (!configured(env, url)) return json({ error: 'not_configured' }, 503);
  const clearFlow = cookie(FLOW_COOKIE, '', 0);
  const state = url.searchParams.get('state');
  if (!state || !/^[\w-]{43}$/.test(state) || readCookie(request, FLOW_COOKIE) !== state) {
    return redirect('/?auth_error=invalid_state', [clearFlow]);
  }
  // Consume the flow once, including when Google reports cancellation.
  const flow = await env.DB.prepare('DELETE FROM oauth_flows WHERE state_hash = ? RETURNING verifier, nonce, expires_at')
    .bind(await hash(state)).first();
  if (!flow || flow.expires_at <= Date.now()) return redirect('/?auth_error=invalid_state', [clearFlow]);
  if (url.searchParams.has('error')) return redirect('/?auth_error=cancelled', [clearFlow]);
  const code = url.searchParams.get('code');
  if (!code || code.length > 4096) return redirect('/?auth_error=login_failed', [clearFlow]);
  try {
    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code, client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: env.APP_ORIGIN + '/api/auth/callback', grant_type: 'authorization_code', code_verifier: flow.verifier,
      }), signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error('Token exchange failed');
    const tokens = await response.json();
    const { payload } = await jwtVerify(tokens.id_token, googleKeys, {
      issuer: ['https://accounts.google.com', 'accounts.google.com'],
      audience: env.GOOGLE_CLIENT_ID, algorithms: ['RS256'], requiredClaims: ['exp', 'iat', 'sub', 'nonce'],
    });
    if (payload.nonce !== flow.nonce || typeof payload.sub !== 'string' || !payload.sub || payload.sub.length > 255
      || (payload.azp && payload.azp !== env.GOOGLE_CLIENT_ID)) {
      throw new Error('Invalid Google identity');
    }
    const token = randomToken();
    const oldToken = readCookie(request, SESSION_COOKIE);
    await env.DB.batch([
      env.DB.prepare(`INSERT INTO users (id, name, email) VALUES (?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET name = excluded.name, email = excluded.email`)
        .bind(payload.sub, String(payload.name || 'Google 사용자').slice(0, 200), String(payload.email || '').slice(0, 320)),
      env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await hash(oldToken)),
      env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
        .bind(await hash(token), payload.sub, Date.now() + SESSION_SECONDS * 1000),
    ]);
    return redirect('/', [clearFlow, cookie(SESSION_COOKIE, token, SESSION_SECONDS)]);
  } catch {
    return redirect('/?auth_error=login_failed', [clearFlow]);
  }
}

async function readSave(env, userId) {
  const row = await env.DB.prepare('SELECT payload, revision, updated_at FROM career_saves WHERE user_id = ?')
    .bind(userId).first();
  return { save: row ? JSON.parse(row.payload) : null, revision: row?.revision || 0, updatedAt: row?.updated_at || null };
}

async function readBoundedJson(request) {
  if (!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json')) {
    throw new Response(null, { status: 415 });
  }
  if (Number(request.headers.get('Content-Length')) > MAX_SAVE_BYTES) throw new Response(null, { status: 413 });
  const reader = request.body?.getReader();
  if (!reader) throw new Response(null, { status: 400 });
  const chunks = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_SAVE_BYTES) {
      await reader.cancel();
      throw new Response(null, { status: 413 });
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  try { return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)); }
  catch { throw new Response(null, { status: 400 }); }
}

function validSave(save) {
  if (save === null) return true;
  return save && typeof save === 'object' && !Array.isArray(save)
    && save.state && typeof save.state === 'object' && !Array.isArray(save.state)
    && Array.isArray(save.state.roster) && save.state.roster.length <= 100
    && save.state.roster.every(p => p && typeof p === 'object' && !Array.isArray(p))
    && (save.logo === null || (typeof save.logo === 'string' && save.logo.length <= 450_000
      && /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(save.logo)));
}

export async function handleApi(request, env) {
  const url = new URL(request.url);
  try {
    if (request.method === 'GET' && url.pathname === '/api/session') {
      return json({ configured: configured(env, url), user: await getSession(request, env) });
    }
    if (request.method === 'GET' && url.pathname === '/api/auth/login') return await login(request, env, url);
    if (request.method === 'GET' && url.pathname === '/api/auth/callback') return await callback(request, env, url);
    if (!['/api/save', '/api/auth/logout'].includes(url.pathname)) return json({ error: 'not_found' }, 404);
    if (!(url.pathname === '/api/save' ? ['GET', 'PUT'] : ['POST']).includes(request.method)) {
      return json({ error: 'method_not_allowed' }, 405);
    }
    if (request.method !== 'GET' && request.headers.get('Origin') !== url.origin) {
      return json({ error: 'invalid_origin' }, 403);
    }
    const user = await getSession(request, env);
    if (!user) return json({ error: 'unauthorized' }, 401);
    // The cookie can change in another tab. Never write account A's game into account B.
    if (request.headers.get('X-HOL-Account') !== user.id) return json({ error: 'account_changed' }, 409);
    if (url.pathname === '/api/auth/logout') {
      await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await hash(readCookie(request, SESSION_COOKIE))).run();
      const response = json({ ok: true });
      response.headers.append('Set-Cookie', cookie(SESSION_COOKIE, '', 0));
      return response;
    }
    if (request.method === 'GET') return json(await readSave(env, user.id));
    const body = await readBoundedJson(request);
    if (!body || !Number.isSafeInteger(body.revision) || body.revision < 0 || !validSave(body.save)) {
      return json({ error: 'invalid_save' }, 400);
    }
    const payload = JSON.stringify(body.save === null ? null : { state: body.save.state, logo: body.save.logo });
    const now = Date.now();
    const row = body.revision === 0
      ? await env.DB.prepare(`INSERT OR IGNORE INTO career_saves (user_id, payload, revision, updated_at)
          VALUES (?, ?, 1, ?) RETURNING revision, updated_at`).bind(user.id, payload, now).first()
      : await env.DB.prepare(`UPDATE career_saves SET payload = ?, revision = revision + 1, updated_at = ?
          WHERE user_id = ? AND revision = ? RETURNING revision, updated_at`)
          .bind(payload, now, user.id, body.revision).first();
    if (!row) return json({ error: 'conflict', ...await readSave(env, user.id) }, 409);
    return json({ revision: row.revision, updatedAt: row.updated_at });
  } catch (error) {
    if (error instanceof Response) return json({ error: 'invalid_request' }, error.status);
    console.error('Account API failed:', error?.name || 'Error');
    return json({ error: 'service_unavailable' }, 503);
  }
}
