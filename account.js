(() => {
  const el = id => document.getElementById(id);
  const main = document.querySelector('main.wrap');
  const status = el('accountStatus');
  let user = null, enabled = false, ready = false, applying = false, paused = false;
  let revision = 0, dirty = false, pending = null, conflict = null, flight = null, timer = null;
  let version = 0, message = '저장 정보를 확인하고 있어요.', expired = false;

  function render() {
    main.inert = !ready || paused || !!conflict;
    main.setAttribute('aria-busy', String(!ready));
    el('accountName').textContent = user ? user.name : '게스트';
    status.textContent = message;
    el('googleLogin').hidden = !!user && !expired;
    el('googleLogin').disabled = !ready || !enabled;
    el('googleLogin').textContent = expired ? 'Google로 다시 로그인' : 'Google로 로그인';
    el('accountLogout').hidden = !user;
    el('accountLogout').disabled = !ready || !!flight || paused || !!conflict;
    el('accountSync').hidden = !user || !!conflict || paused;
    el('accountSync').disabled = !ready || !!flight || expired;
    el('accountUseCloud').hidden = !conflict;
    el('accountUseLocal').hidden = !conflict;
    el('accountReload').hidden = !paused;
    el('accountImport').hidden = !user || !ready || !!conflict || paused || !!state || !!pending || dirty || !guestSave();
  }

  function metaKey() { return 'hol:sync:' + user.id; }
  function guestSave() {
    try {
      const value = JSON.parse(localStorage.getItem('legendEsportsCareer'));
      return value && Array.isArray(value.roster) ? value : null;
    } catch { return null; }
  }
  function snapshot() {
    return state ? JSON.parse(JSON.stringify({ state,
      logo: /^data:image\//.test(CUSTOM_USER_TEAM_LOGO) ? CUSTOM_USER_TEAM_LOGO : null })) : null;
  }
  function persist() {
    try {
      localStorage.setItem(metaKey(), JSON.stringify({ revision, dirty, logo: pending?.logo || null }));
    } catch {
      message = '기기 저장 공간이 부족해요. 창을 닫기 전에 서버 저장을 확인해 주세요.';
      render();
    }
  }

  async function api(path, options = {}) {
    const headers = { ...options.headers };
    if (user) headers['X-HOL-Account'] = user.id;
    const response = await fetch(path, {
      ...options, headers, credentials: 'same-origin', cache: 'no-store', signal: AbortSignal.timeout(15_000),
    });
    const body = await response.json();
    if (!response.ok) throw Object.assign(new Error(body.error), { status: response.status, body });
    return body;
  }

  function fail(error) {
    if (error.body?.error === 'account_changed') {
      paused = true;
      message = '다른 탭에서 계정이 바뀌었어요. 현재 저장은 이 기기에 보관했어요.';
    } else if (error.status === 401) {
      expired = true;
      message = '로그인이 만료됐어요. 이 기기 저장을 유지하고 있으니 다시 로그인해 주세요.';
    } else if (error.body?.error === 'conflict') {
      conflict = error.body;
      message = '다른 기기의 저장이 변경됐어요. 사용할 진행 상황을 선택해 주세요.';
    } else if (error.status === 413) {
      message = '저장 데이터가 너무 커서 서버에 올리지 못했어요. 기기 저장은 유지돼요.';
    } else {
      message = '서버에 연결하지 못했어요. 기기에 저장했으며 연결되면 다시 시도해요.';
    }
    render();
  }

  async function flush() {
    clearTimeout(timer); timer = null;
    if (flight) { await flight; return dirty && !conflict && !paused && !expired ? flush() : !dirty; }
    if (!user || !dirty) return true;
    if (conflict || paused || expired) return false;
    const sentVersion = version, sent = pending;
    message = '계정에 저장하고 있어요.';
    flight = (async () => {
      try {
        const result = await api('/api/save', { method: 'PUT', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ revision, save: sent }) });
        revision = result.revision;
        if (version === sentVersion) dirty = false;
        persist();
        message = dirty ? '새 변경 사항을 저장하고 있어요.' : '계정에 저장됨';
      } catch (error) { fail(error); }
    })();
    render();
    await flight; flight = null; render();
    if (dirty && version !== sentVersion && !conflict && !paused && !expired) return flush();
    return !dirty;
  }

  function changed() {
    if (!ready || applying || !user) return;
    pending = snapshot(); dirty = true; version++;
    persist();
    if (paused || conflict) { render(); return; }
    message = '기기에 저장됨 · 계정에 동기화 대기'; render();
    if (!timer) timer = setTimeout(flush, 800);
  }

  async function applyCloud(remote) {
    applying = true;
    try {
      if (remote.save && (!remote.save.state || !Array.isArray(remote.save.state.roster))) {
        throw new Error('Invalid saved game');
      }
      if (remote.save) localStorage.setItem(holCareerStorageKey(), JSON.stringify(remote.save.state));
      else localStorage.removeItem(holCareerStorageKey());
      if (remote.save?.logo) await storeUserTeamLogo(remote.save.logo);
      else await clearUserTeamLogo();
      revision = remote.revision; pending = remote.save; dirty = false; conflict = null;
      persist(); state = null; show('landing'); holRefreshContinue();
      message = remote.save ? '계정 저장을 불러왔어요. 이어하기를 눌러 주세요.' : '계정에 자동 저장 · 새 커리어를 시작하세요.';
    } finally { applying = false; }
    render();
  }

  window.holAccount = {
    changed,
    storageError() {
      message = '기기에 저장하지 못했어요. 저장 공간을 확인하고 이 창을 유지해 주세요.';
      render();
    },
  };

  el('googleLogin').onclick = async () => {
    if (user && dirty && !expired && !await flush()) return;
    location.assign('/api/auth/login');
  };
  el('accountLogout').onclick = async () => {
    if (!await flush()) return;
    try { await api('/api/auth/logout', { method: 'POST' }); location.reload(); }
    catch (error) { fail(error); }
  };
  el('accountSync').onclick = async () => {
    if (!await flush()) return;
    try {
      const remote = await api('/api/save');
      if (remote.revision !== revision) {
        if (!await holConfirm('다른 기기의 진행 상황이 있어요. 불러올까요?')) return;
        await applyCloud(remote);
      } else { message = '계정에 저장됨'; render(); }
    } catch (error) { fail(error); }
  };
  el('accountUseCloud').onclick = async () => {
    if (!await holConfirm('다른 기기의 저장을 불러올까요? 이 기기의 미전송 진행 상황은 JSON 파일로 백업합니다.')) return;
    const backup = new Blob([JSON.stringify(pending)], { type: 'application/json' });
    const url = URL.createObjectURL(backup), link = document.createElement('a');
    link.href = url; link.download = 'hall-of-legends-backup-' + Date.now() + '.json'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    try { await applyCloud(await api('/api/save')); }
    catch (error) { fail(error); }
  };
  el('accountUseLocal').onclick = async () => {
    if (!await holConfirm('다른 기기의 저장을 이 기기의 진행 상황으로 바꿀까요?')) return;
    revision = conflict.revision; conflict = null; dirty = true; persist(); render();
    await flush();
  };
  el('accountReload').onclick = () => location.reload();
  el('accountImport').onclick = async () => {
    const guest = guestSave();
    if (!guest || !await holConfirm('이 브라우저의 비로그인 커리어를 현재 구글 계정에 가져올까요?')) return;
    try {
      const db = await openUserLogoDB();
      const logo = await new Promise((resolve, reject) => {
        const req = db.transaction(USER_LOGO_STORE, 'readonly').objectStore(USER_LOGO_STORE).get(USER_LOGO_KEY);
        req.onsuccess = () => resolve(req.result || null); req.onerror = () => reject(req.error);
      }).finally(() => db.close());
      state = guest;
      if (typeof logo === 'string' && /^data:image\/(png|jpeg);base64,/.test(logo)) await storeUserTeamLogo(logo);
      save(); holRefreshContinue(); await flush();
      if (!dirty) { state = null; message = '기기 저장을 가져왔어요. 이어하기를 눌러 주세요.'; render(); }
    } catch (error) { fail(error); }
  };

  window.addEventListener('online', () => { if (user) flush(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
  window.addEventListener('beforeunload', event => {
    if (dirty) { event.preventDefault(); event.returnValue = ''; }
  });

  async function init() {
    render();
    try {
      const session = await api('/api/session');
      enabled = session.configured; user = session.user;
      holCareerOwner = user?.id || 'guest';
      if (user) {
        let meta = null;
        try { meta = JSON.parse(localStorage.getItem(metaKey())); } catch {}
        revision = Number.isSafeInteger(meta?.revision) && meta.revision >= 0 ? meta.revision : 0;
        dirty = meta?.dirty === true;
        const raw = localStorage.getItem(holCareerStorageKey());
        pending = raw ? { state: JSON.parse(raw), logo: meta?.logo || null } : null;
        await loadUserTeamLogo();
        try {
          const remote = await api('/api/save');
          if (dirty) {
            if (revision !== remote.revision) conflict = remote;
            message = conflict ? '다른 기기의 저장이 변경됐어요. 사용할 진행 상황을 선택해 주세요.' : '미전송 저장을 동기화하고 있어요.';
          } else await applyCloud(remote);
        } catch (error) { if (!meta) paused = true; fail(error); }
      } else {
        await loadUserTeamLogo();
        message = enabled ? '이 기기에 저장 · 로그인하면 계정에 저장할 수 있어요.' : '이 기기에 저장 · 로그인 서비스 준비 중';
      }
    } catch {
      holCareerOwner = 'guest';
      if (user) {
        paused = true;
        message = '계정 저장을 읽지 못했어요. 새로고침해서 다시 확인해 주세요.';
      } else {
        await loadUserTeamLogo();
        message = '오프라인 · 이 기기에 저장';
      }
    }
    ready = true; holRefreshContinue(); render();
    if (dirty && !paused && !conflict) await flush();
    const url = new URL(location.href);
    if (url.searchParams.has('auth_error')) {
      toast(url.searchParams.get('auth_error') === 'cancelled' ? '구글 로그인을 취소했어요.' : '구글 로그인에 실패했어요. 다시 시도해 주세요.');
      url.searchParams.delete('auth_error'); history.replaceState(null, '', url.pathname + url.search + url.hash);
    }
  }
  init();
})();
