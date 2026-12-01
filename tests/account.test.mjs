import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../account.js', import.meta.url), 'utf8');
const key = id => 'legendEsportsCareer:google:' + id;
const meta = id => 'hol:sync:' + id;
const game = club => ({ state: { club, roster: [] }, logo: null });
const settle = () => new Promise(resolve => setImmediate(resolve));

async function boot({ id = 'a', remote = { revision: 0, save: null }, storage = new Map(), offline = false } = {}) {
  const elements = new Map(), timers = new Map(), events = new Map(), logos = new Map();
  const get = id => {
    if (!elements.has(id)) elements.set(id, { hidden: false, disabled: false, textContent: '', setAttribute() {}, click() {} });
    return elements.get(id);
  };
  let sequence = 0;
  const server = { id, remote: structuredClone(remote), offline, writes: [], logouts: 0, nextPut: null };
  const ctx = {
    console, URL, Blob, AbortSignal, setTimeout: fn => { timers.set(++sequence, fn); return sequence; },
    clearTimeout: n => timers.delete(n),
    document: { getElementById: get, querySelector: () => get('main'), createElement: () => ({ click() {} }),
      addEventListener: (name, fn) => events.set(name, fn), visibilityState: 'visible' },
    addEventListener: (name, fn) => events.set(name, fn),
    localStorage: { getItem: name => storage.get(name) ?? null, setItem: (name, value) => storage.set(name, value), removeItem: name => storage.delete(name) },
    location: { href: 'https://hall-of-legends-game.pages.dev/', assign: value => { ctx.assigned = value; }, reload: () => { ctx.reloaded = true; } },
    history: { replaceState() {} }, holConfirm: async () => true, toast() {},
    holCareerOwner: null, state: null, CUSTOM_USER_TEAM_LOGO: 'default.webp',
    USER_LOGO_STORE: 'settings', USER_LOGO_KEY: 'customTeamLogo',
    holCareerStorageKey: () => ctx.holCareerOwner === 'guest' ? 'legendEsportsCareer' : key(ctx.holCareerOwner),
    loadUserTeamLogo: async () => { ctx.CUSTOM_USER_TEAM_LOGO = logos.get(ctx.holCareerOwner) || 'default.webp'; },
    storeUserTeamLogo: async value => { logos.set(ctx.holCareerOwner, value); ctx.CUSTOM_USER_TEAM_LOGO = value; ctx.holAccount.changed(); },
    clearUserTeamLogo: async () => { logos.delete(ctx.holCareerOwner); ctx.CUSTOM_USER_TEAM_LOGO = 'default.webp'; ctx.holAccount.changed(); },
    holRefreshContinue() {}, show() {},
    fetch: async (path, options) => {
      if (server.offline) throw new TypeError('Offline');
      if (path === '/api/session') return Response.json({ configured: true, user: server.id ? { id: server.id, name: '사용자 ' + server.id } : null });
      if (options.headers['X-HOL-Account'] !== server.id) return Response.json({ error: 'account_changed' }, { status: 409 });
      if (path === '/api/auth/logout') { server.logouts++; return Response.json({ ok: true }); }
      if (options.method !== 'PUT') return Response.json(server.remote);
      if (server.nextPut) await server.nextPut;
      const body = JSON.parse(options.body);
      if (body.revision !== server.remote.revision) return Response.json({ error: 'conflict', ...server.remote }, { status: 409 });
      server.writes.push(body); server.remote = { save: body.save, revision: body.revision + 1 };
      return Response.json({ revision: server.remote.revision });
    },
  };
  ctx.window = ctx;
  ctx.save = () => { storage.set(ctx.holCareerStorageKey(), JSON.stringify(ctx.state)); ctx.holAccount.changed(); };
  vm.createContext(ctx); vm.runInContext(source, ctx);
  for (let i = 0; i < 8; i++) await settle();
  return { ctx, server, storage, elements, events, timers, get, async sync() { await get('accountSync').onclick(); },
    async tick() { const tasks = [...timers.values()]; timers.clear(); await Promise.all(tasks.map(fn => fn())); } };
}

test('cloud loading does not import guest saves or leak another account', async () => {
  const storage = new Map([['legendEsportsCareer', JSON.stringify(game('guest').state)], [key('b'), JSON.stringify(game('B').state)]]);
  const h = await boot({ storage, remote: { revision: 4, save: game('A') } });
  assert.equal(h.ctx.holCareerOwner, 'a');
  assert.equal(h.get('main').inert, false);
  assert.equal(JSON.parse(storage.get(key('a'))).club, 'A');
  assert.equal(JSON.parse(storage.get(key('b'))).club, 'B');
  assert.equal(JSON.parse(storage.get('legendEsportsCareer')).club, 'guest');
  assert.equal(h.get('accountImport').hidden, true);
  assert.equal(h.server.writes.length, 0, 'loading a cloud save must not create a new save');
});

test('pending offline changes survive reload and are sent using their original revision', async () => {
  const storage = new Map([[key('a'), JSON.stringify(game('offline progress').state)],
    [meta('a'), JSON.stringify({ revision: 3, dirty: true, logo: null })]]);
  const h = await boot({ storage, remote: { revision: 3, save: game('old') } });
  assert.equal(h.server.remote.save.state.club, 'offline progress');
  assert.equal(h.server.remote.revision, 4);
  assert.equal(JSON.parse(storage.get(meta('a'))).dirty, false);
});

test('autosave, offline retry and reset sync preserve account isolation', async () => {
  const h = await boot();
  h.ctx.state = game('my club').state; h.ctx.save();
  h.server.offline = true;
  await h.tick();
  assert.equal(JSON.parse(h.storage.get(meta('a'))).dirty, true);
  h.server.offline = false;
  await h.events.get('online')(); await settle(); await settle();
  assert.equal(h.server.remote.save.state.club, 'my club');
  h.ctx.state = null; h.storage.delete(key('a')); h.ctx.holAccount.changed();
  await h.sync();
  assert.equal(h.server.remote.save, null);
  assert.equal(h.server.remote.revision, 2);
  assert.equal(h.storage.has('legendEsportsCareer'), false);
});

test('concurrent device changes require a choice before replacing either save', async () => {
  const storage = new Map([[key('a'), JSON.stringify(game('local').state)],
    [meta('a'), JSON.stringify({ revision: 2, dirty: true, logo: null })]]);
  const h = await boot({ storage, remote: { revision: 3, save: game('other device') } });
  assert.equal(h.get('main').inert, true);
  assert.equal(h.get('accountUseLocal').hidden, false);
  assert.equal(h.server.writes.length, 0);
  assert.equal(JSON.parse(storage.get(key('a'))).club, 'local');
  await h.get('accountUseLocal').onclick();
  assert.equal(h.server.remote.save.state.club, 'local');
  assert.equal(h.server.remote.revision, 4);
  assert.equal(h.get('main').inert, false);
});

test('cookie account switches never upload an old account into the new account', async () => {
  const h = await boot(); h.ctx.state = game('A private save').state; h.ctx.save();
  h.server.id = 'b'; await h.tick();
  assert.equal(h.server.writes.length, 0);
  assert.equal(h.get('main').inert, true);
  assert.equal(h.get('accountReload').hidden, false);
  assert.equal(JSON.parse(h.storage.get(key('a'))).club, 'A private save');
});

test('logout waits for pending autosave and network failure keeps the session', async () => {
  const h = await boot(); h.ctx.state = game('last match').state; h.ctx.save();
  h.server.offline = true; await h.get('accountLogout').onclick();
  assert.equal(h.server.logouts, 0);
  h.server.offline = false; await h.get('accountLogout').onclick();
  assert.equal(h.server.remote.save.state.club, 'last match');
  assert.equal(h.server.logouts, 1);
  assert.equal(h.ctx.reloaded, true);
});

test('edits during an in-flight save use the next server revision', async () => {
  const h = await boot(); let release;
  h.server.nextPut = new Promise(resolve => { release = resolve; });
  h.ctx.state = game('first').state; h.ctx.save();
  const saving = h.tick(); await settle();
  h.ctx.state.club = 'latest'; h.ctx.save();
  release(); h.server.nextPut = null; await saving;
  assert.equal(h.server.remote.save.state.club, 'latest');
  assert.deepEqual(h.server.writes.map(w => w.revision), [0, 1]);
});

test('offline guest mode leaves all account saves intact', async () => {
  const storage = new Map([[key('a'), JSON.stringify(game('A').state)]]);
  const h = await boot({ storage, offline: true });
  assert.equal(h.ctx.holCareerOwner, 'guest');
  assert.equal(h.get('main').inert, false);
  h.ctx.state = game('guest').state; h.ctx.save();
  assert.equal(JSON.parse(storage.get(key('a'))).club, 'A');
  assert.equal(h.server.writes.length, 0);
});

test('service worker never caches API responses and game callers use the active save slot', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const worker = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(worker, /pathname\.startsWith\("\/api\/"\)/);
  assert.doesNotMatch(html, /localStorage\.(getItem|setItem|removeItem)\("legendEsportsCareer"/);
  for (const { 1: script } of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)) new vm.Script(script);
});
