/* DAEGYEONG TOTAL HUB — 업무 허브 화면
   로그인(구글 + 개인 비밀번호) · 홈(알림·숫자 카드·오늘의 업무·취합 진행률·빠른 실행·공지·업무 허브)
   · 일정·취합(지역장 직접 등록, 링크·양식 취합, 제출 현황·내려받기) · 메뉴별 도구 · 계정 관리 */
(function () {
  'use strict';
  var CFG = window.HUB_CONFIG || {};
  var K_TOK = 'dg_hub_tok', K_KEY = 'dg_hub_key', K_REM = 'dg_hub_rem', K_EXP = 'dg_hub_exp';
  var SALES_URL = 'index.html', EMBED_URL = 'index.html?embed=1';   // 매출 화면은 허브 안에 넣어서 보여 줌

  /* ---------- 아이콘(매출 대시보드와 같은 선 아이콘) ---------- */
  var IC = {
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.7"/><path d="M16.5 14.6c2.7.2 4.4 2 5 5.4"/>',
    box: '<path d="M12 3l8.5 4.5v9L12 21l-8.5-4.5v-9z"/><path d="M3.5 7.5L12 12l8.5-4.5M12 12v9"/>',
    store: '<path d="M3 9l1.5-5h15L21 9"/><path d="M3 9c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3s3-1.3 3-3"/><path d="M5 12v8h14v-8M10 20v-5h4v5"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7.5 14h2M11 14h2M14.5 14h2M7.5 17.5h2M11 17.5h2"/>',
    file: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>',
    folder: '<path d="M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>',
    out: '<path d="M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5"/><path d="M9 8l-4 4 4 4M5 12h11"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20.5 20.5L16 16"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3M14 9l2 2"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    form: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    down: '<path d="M12 4v12M6 11l6 6 6-6M4 20h16"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    send: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'
  };
  function ico(k, cls) { return '<svg class="svi ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (IC[k] || '') + '</svg>'; }

  /* [키, 이름, 아이콘, 관리자만, 카드색, 설명] */
  var MENUS = [
    ['home', '홈', 'home'],
    ['sched', '일정·취합', 'cal', 0, 'g1', '일정 확인과 매장 취합을 한곳에서'],
    ['sales', '매출·실적', 'chart', 0, 'g2', '매출 대시보드와 실적 자료'],
    ['hr', '인사·근태', 'people', 0, 'g3', '인원·평가·인사 업무'],
    ['stock', '재고·상품', 'box', 0, 'g4', '재고와 상품 업무'],
    ['ops', '매장 운영', 'store', 0, 'g5', '인테리어·VMD·POP 등 매장 운영'],
    ['acct', '계정 관리', 'key', 1, 'g6', '매장 계정 발급·초기화']
  ];
  var TYPE = { '일정': ['일정', 'bd-cal', 'cal'], '링크': ['링크 취합', 'bd-link', 'link'], '양식': ['양식 취합', 'bd-form', 'form'] };
  var QT = [['short', '단답'], ['long', '장문'], ['num', '숫자'], ['one', '하나 선택'], ['multi', '여러 개 선택'], ['date', '날짜']];
  var st = { idToken: '', who: null, me: null, home: null, page: 'home', lastPw: '', tab: 'all', kind: 'all' };

  /* ---------- 공통 ---------- */
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function safeUrl(u) { return /^https:\/\/\S+$/i.test(String(u || '')) ? String(u) : ''; }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function remembered() { return ls(K_REM) === '1'; }
  function save(k, v) { ss(k, v); if (remembered()) ls(k, v); }
  function load(k) { return ss(k) || ls(k); }
  function clearAll() { [K_TOK, K_KEY, K_EXP].forEach(function (k) { ss(k, null); ls(k, null); }); ls(K_REM, null); ls('dg_pw', null); }
  function show(id) { ['#v-login', '#v-app', '#loading'].forEach(function (s) { $(s).hidden = s !== id; }); }
  function isAdmin() { return st.home && st.home.role === 'admin'; }
  function toast(msg) {
    var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2600);
  }

  function api(action, body) {
    var o = Object.assign({ action: action }, body || {});
    if (action !== 'who' && action !== 'login' && action !== 'config') o.token = load(K_TOK);
    return fetch(CFG.API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(o), redirect: 'follow' })
      .then(function (r) { if (!r.ok) throw new Error('net'); return r.json(); })
      .catch(function () { return { ok: false, err: '서버에 연결하지 못했습니다. 인터넷 연결을 확인하고 다시 시도해 주세요.' }; })
      .then(function (res) {
        if (res && res.code === 'AUTH') { closeDlg(); clearAll(); toLogin('로그인이 끝났습니다. 다시 로그인해 주세요.'); }
        return res;
      });
  }

  /* 날짜 */
  function dt(ymd) { var p = String(ymd || '').split('-'); return p.length === 3 ? new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])) : null; }
  function ymdOf(d) { return d.toISOString().slice(0, 10); }
  function addDays(ymd, n) { var d = dt(ymd); d.setUTCDate(d.getUTCDate() + n); return ymdOf(d); }
  function md(ymd) { if (!ymd) return ''; var d = dt(ymd); return (d.getUTCMonth() + 1) + '/' + d.getUTCDate() + '(' + '일월화수목금토'.charAt(d.getUTCDay()) + ')'; }
  function weekRange(today) { var d = dt(today), w = (d.getUTCDay() + 6) % 7; return [addDays(today, -w), addDays(today, 6 - w)]; }

  /* ---------- 대화상자 ---------- */
  var dlgOnClose = null;
  function openDlg(title, body, foot, onClose) {
    $('#dlgT').textContent = title; $('#dlgB').innerHTML = body; $('#dlgF').innerHTML = foot || '<button class="btn" data-close>닫기</button>';
    $('#dlgF').hidden = foot === false; dlgOnClose = onClose || null;
    var d = $('#dlg'); if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
    $$('#dlg [data-close]').forEach(function (b) { b.onclick = closeDlg; });
    $('#dlgB').scrollTop = 0;
  }
  function closeDlg() { var d = $('#dlg'); if (d.open) { if (d.close) d.close(); else d.removeAttribute('open'); } }
  $('#dlgX').onclick = closeDlg;
  $('#dlg').addEventListener('close', function () { var f = dlgOnClose; dlgOnClose = null; if (f) f(); });

  /* ---------- 로그인 ---------- */
  function step(n) {
    ['#ls1', '#ls2', '#ls3'].forEach(function (s, i) { $(s).hidden = i + 1 !== n; });
    $$('.steps li').forEach(function (li) { var s = Number(li.dataset.s); li.className = s === n ? 'on' : s < n ? 'done' : ''; });
  }
  function toLogin(msg) { show('#v-login'); step(1); if (msg) setTimeout(function () { alertBox(msg); }, 0); initGoogle(); }
  function alertBox(msg) { var p = $('#ls1Hint'); p.textContent = msg; p.style.color = '#d4342b'; }

  var gReady = false;
  function initGoogle() {
    if (!CFG.CLIENT_ID || /여기에/.test(CFG.CLIENT_ID)) { $('#gbtn').innerHTML = '<p class="err">관리자 설정이 아직 끝나지 않았습니다. (클라이언트 ID)</p>'; return; }
    var go = function () {
      if (!window.google || !google.accounts || !google.accounts.id) return;
      if (!gReady) { google.accounts.id.initialize({ client_id: CFG.CLIENT_ID, callback: onGoogle, ux_mode: 'popup', auto_select: false, use_fedcm_for_prompt: true }); gReady = true; }
      $('#gbtn').innerHTML = '';
      google.accounts.id.renderButton($('#gbtn'), { theme: 'filled_blue', size: 'large', text: 'signin_with', shape: 'pill', width: 300, locale: 'ko' });
    };
    if (window.google && google.accounts) return go();
    var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client?hl=ko'; s.async = true; s.onload = go;
    s.onerror = function () { $('#gbtn').innerHTML = '<p class="err">구글 로그인 버튼을 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.</p>'; };
    document.head.appendChild(s);
  }
  function onGoogle(resp) {
    st.idToken = resp.credential;
    $('#gbtn').innerHTML = '<p class="muted">확인 중…</p>';
    api('who', { idToken: st.idToken }).then(function (r) {
      if (!r.ok) { initGoogle(); alertBox(r.err); return; }
      st.who = r;
      $('#whoName').textContent = r.role === 'admin' ? '지역장님' : r.account + ' 점장님';
      $('#lsUser').value = r.account;
      $('#lsErr').textContent = r.lockedMin ? '잠겨 있습니다. ' + r.lockedMin + '분 뒤 다시 시도해 주세요.' : '';
      $('#lsRemember').checked = remembered();
      step(2); $('#lsPw').value = ''; $('#lsPw').focus();
    });
  }
  $('#otherAcct').onclick = function () { st.idToken = ''; if (window.google && google.accounts) google.accounts.id.disableAutoSelect(); toLogin(); };
  $('#ls2').onsubmit = function (e) {
    e.preventDefault();
    var pw = $('#lsPw').value, rem = $('#lsRemember').checked, b = $('#lsGo');
    if (!pw) return;
    b.disabled = true; b.textContent = '확인 중…'; $('#lsErr').textContent = '';
    api('login', { idToken: st.idToken, password: pw, remember: rem }).then(function (r) {
      b.disabled = false; b.textContent = '로그인';
      if (!r.ok) { $('#lsErr').textContent = r.err; if (/구글 로그인/.test(r.err || '')) toLogin(r.err); return; }
      if (rem) ls(K_REM, '1'); else { ls(K_REM, null); ls(K_TOK, null); ls(K_KEY, null); }
      save(K_TOK, r.token);
      st.me = { account: r.account, role: r.role, mustChange: r.mustChange };
      if (r.mustChange) { st.lastPw = pw; openChange(true); } else enterApp();
    });
  };

  /* ---------- 비밀번호 바꾸기 ---------- */
  function openChange(forced) {
    show('#v-login'); step(3);
    $('#ls3Msg').textContent = forced ? '처음 받은 비밀번호는 바로 바꿔야 합니다. 본인만 아는 비밀번호로 정해 주세요.' : '새 비밀번호를 정해 주세요.';
    $('#curWrap').hidden = forced && !!st.lastPw;
    $('#cpCancel').hidden = forced;
    ['#cpCur', '#cpNew', '#cpNew2'].forEach(function (s) { $(s).value = ''; });
    $('#cpErr').textContent = ''; checkRules();
    (forced && st.lastPw ? $('#cpNew') : $('#cpCur')).focus();
  }
  function checkRules() {
    var a = $('#cpNew').value, b = $('#cpNew2').value;
    var ok = { len: a.length >= 6 && a.length <= 30 && !/\s/.test(a), same: !!a && a === b };
    $$('#cpRules li').forEach(function (li) { li.classList.toggle('ok', ok[li.dataset.r]); });
    return ok.len && ok.same;
  }
  $('#cpNew').oninput = checkRules; $('#cpNew2').oninput = checkRules;
  $('#cpCancel').onclick = function () { enterApp(); };
  $('#ls3').onsubmit = function (e) {
    e.preventDefault();
    if (!checkRules()) { $('#cpErr').textContent = '위 조건을 모두 맞춰 주세요.'; return; }
    var cur = $('#curWrap').hidden ? st.lastPw : $('#cpCur').value, b = $('#cpGo');
    b.disabled = true; b.textContent = '바꾸는 중…';
    api('changePassword', { current: cur, newPassword: $('#cpNew').value, remember: remembered() }).then(function (r) {
      b.disabled = false; b.textContent = '비밀번호 바꾸기';
      if (!r.ok) { $('#cpErr').textContent = r.err; if (/지금 비밀번호/.test(r.err || '')) $('#curWrap').hidden = false; return; }
      st.lastPw = ''; save(K_TOK, r.token);
      if (st.me) st.me.mustChange = false;
      enterApp('비밀번호를 바꿨습니다. 다른 기기에서는 다시 로그인해야 합니다.');
    });
  };
  function changePw() { closeDlg(); st.lastPw = ''; openChange(false); }
  function logout() {
    if (!confirm('로그아웃할까요? 이 기기에 저장된 로그인 정보와 매출 대시보드 열쇠를 지웁니다.')) return;
    var sw = $('#salesWrap'); if (sw) sw.remove(); salesFrame = null; salesBad = false; document.body.classList.remove('in-sales'); $('#page').hidden = false;
    closeDlg(); clearAll(); st = { idToken: '', who: null, me: null, home: null, page: 'home', lastPw: '', tab: 'all', kind: 'all' };
    if (window.google && google.accounts) google.accounts.id.disableAutoSelect();
    toLogin();
  }

  /* ---------- 본 화면 ---------- */
  function enterApp(note) {
    show('#loading');
    Promise.all([api('home'), api('dataKey')]).then(function (rs) {
      var h = rs[0], k = rs[1];
      if (!h.ok) { if (h.code !== 'AUTH') { show('#v-login'); step(1); alertBox(h.err); initGoogle(); } return; }
      h.items = h.items || []; h.notices = h.notices || []; h.menus = h.menus || []; st.home = h; st.me = st.me || { account: h.account, role: h.role };
      if (k.ok) {   // 매출 대시보드가 따로 로그인 없이 열리도록 이 기기에만 보관 (허브 로그인과 같은 기간만 유효)
        save(K_KEY, k.key); save(K_EXP, String(Date.now() + (remembered() ? 30 * 864e5 : 12 * 36e5)));
      } else if (k.code !== 'AUTH') note = '매출 대시보드 열쇠를 받지 못했습니다. ' + (k.err || '') + ' 지역장에게 알려 주세요.';
      show('#v-app'); drawShell();
      go('home');
      if (note) toast(note);
    });
  }
  function reload() {
    return api('home').then(function (h) { if (!h.ok) { if (h.code !== 'AUTH') toast(h.err); return; } h.items = h.items || []; h.notices = h.notices || []; h.menus = h.menus || []; st.home = h; drawChrome(); go(st.page, true); });
  }
  function fromHash() {
    var want = location.hash.slice(1) || 'home';
    want = ({ week: 'sched', ai: 'home', lib: 'home' })[want] || want;   // 매출 대시보드 왼쪽 메뉴에서 넘어올 때
    return menus().some(function (m) { return m[0] === want; }) ? want : 'home';
  }
  window.addEventListener('hashchange', function () { if (st.home && !$('#v-app').hidden) { var p = fromHash(); if (p !== st.page) go(p); } });

  function menus() { return MENUS.filter(function (m) { return !m[3] || isAdmin(); }); }
  function menuOf(k) { return MENUS.filter(function (m) { return m[0] === k; })[0]; }

  /* 숫자 계산 */
  function phase(it) {
    if (it.closed) return 'past';
    if (it.due && it.dday !== null && it.dday < 0) return 'past';
    if (it.start && it.startIn !== null && it.startIn > 0) return 'soon';
    return 'now';
  }
  function isColl(it) { return it.type !== '일정'; }
  function myDone(it) { return !!(it.mine && it.mine.done); }
  function isOpen(it) { return !!it.open; }   // 대상 지정 안 함: 낸 매장만 집계, 미제출 없음
  function missing(it) { return isOpen(it) ? 0 : Math.max(0, (it.total || 0) - (it.done || 0)); }
  /* 지역장이 아직 챙길 것: 일정, 대상 지정 안 한 취합(완료하기 전까지), 미제출 매장이 남은 취합 */
  function pendA(it) { return !it.closed && (!isColl(it) || isOpen(it) || missing(it) > 0); }
  function subTxt(it) { return isOpen(it) ? '제출 ' + (it.done || 0) + '곳 · 완료하기 전' : '미제출 ' + missing(it) + '곳 / ' + it.total + '곳'; }
  function needsMe(it) { return isColl(it) && !isOpen(it) && !myDone(it) && phase(it) !== 'soon'; }
  function dLabel(n) { return n === 0 ? 'D-DAY' : n > 0 ? 'D-' + n : 'D+' + (-n); }
  function dOf(it) { return it.due ? it.dday : it.start ? it.startIn : null; }
  /* 촉박 r(지남·D-DAY~D-2) / 얼마 안 남음 y(D-3~D-7) / 여유 s(D-8~) */
  function urgCls(n) { return n === null ? 'g' : n <= 2 ? 'r' : n <= 7 ? 'y' : 's'; }   // 매장: 내가 낼 것
  function inWeek(it, w) { var a = it.start || it.due, b = it.due || it.start; if (!a) return false; return a <= w[1] && b >= w[0]; }
  function stats() {
    var h = st.home, items = h.items, w = weekRange(h.today);
    var colls = items.filter(function (it) { return isColl(it) && !it.closed; }), live = colls.filter(function (it) { return phase(it) === 'now'; });
    var week = items.filter(function (it) { return inWeek(it, w); }).length;
    if (isAdmin()) {
      var miss = live.reduce(function (a, it) { return a + missing(it); }, 0);
      var soon = items.filter(function (it) { return !it.closed && (it.dday === 0 || it.dday === 1); }).filter(pendA);
      var over = colls.filter(function (it) { return phase(it) === 'past' && pendA(it) && it.dday >= -7; });
      return { live: live, miss: miss, soon: soon, over: over, week: week };
    }
    var mine = colls.filter(function (it) { return phase(it) !== 'soon' && (!isOpen(it) || myDone(it)); }), todo = mine.filter(function (it) { return !myDone(it); });
    var urgent = todo.filter(function (it) { return it.dday !== null && it.dday <= 3; });
    return { mine: mine, todo: todo, urgent: urgent, rate: mine.length ? Math.round((mine.length - todo.length) / mine.length * 100) : 100, week: week };
  }
  function alerts() {   // 종 알림 목록
    var h = st.home, s = stats();
    if (isAdmin()) return s.over.concat(s.soon.filter(isColl)).slice(0, 8);
    return s.urgent.slice(0, 8);
  }

  function tagOf(it) {   // [색, D-day 글자]
    if (it.closed) return ['ok', '✓ 완료'];
    if (!isAdmin() && isColl(it) && myDone(it)) return ['ok', '✓ 제출'];
    if (isAdmin() && isColl(it) && !isOpen(it) && it.total && missing(it) === 0) return ['ok', '✓ 모두 제출'];
    var n = dOf(it);
    return n === null ? ['g', '상시'] : [urgCls(n), dLabel(n)];
  }
  function ctag(it) { return '<span class="tag ' + tagOf(it)[0] + '">' + TYPE[it.type][0] + '</span>'; }   // 머리글 앞 분류 태그
  function ddTxt(it) { var t = tagOf(it); return '<b class="dd ' + t[0] + '">' + esc(t[1]) + '</b>'; }      // D-day 글자
  function period(it) {
    if (it.start && it.due && it.start !== it.due) return md(it.start) + ' ~ ' + md(it.due);
    if (it.due) return (isColl(it) ? '마감 ' : '') + md(it.due);
    if (it.start) return md(it.start) + ' 부터';
    return '기간 없음';
  }

  /* ---------- 틀 ---------- */
  function drawShell() {
    $('#srIco').innerHTML = ico('search');
    $('#bell').innerHTML = ico('bell') + '<span class="bd" id="bellN" hidden></span>';
    var nm = isAdmin() ? '지역장' : st.home.account;
    $('#av').textContent = isAdmin() ? '지' : nm.replace(/^[A-Z]+\s*/, '').charAt(0) || '점';
    $('#meNm').textContent = nm;
    $('#sbfoot').innerHTML = (safeUrl(st.home.folder) ? '<a class="sb-i" href="' + esc(st.home.folder) + '" target="_blank" rel="noopener noreferrer">' + ico('folder') + '<span>업무 메인 폴더</span></a>' : '') +
      '<button class="sb-i" data-act="pw">' + ico('lock') + '<span>비밀번호 변경</span></button><button class="sb-i" data-act="out">' + ico('out') + '<span>로그아웃</span></button>';
    drawChrome();
    bindActs(document.querySelector('.sb'));
  }
  function drawChrome() {
    var h = st.home, s = stats(), n = isAdmin() ? s.live.length : s.todo.length, al = alerts();
    $('#tbDate').textContent = h.today.slice(5).replace('-', '월 ') + '일 (' + h.weekday + ') 기준';
    $('#sbnav').innerHTML = menus().map(function (m) {
      var c = m[0] === 'sched' && n ? '<span class="cnt">' + n + '</span>' : '';
      return '<button class="sb-i" data-p="' + m[0] + '">' + ico(m[2]) + '<span>' + m[1] + '</span>' + c + '</button>';
    }).join('');
    $('#mbar').innerHTML = '<button class="mb-i" data-p="home">' + ico('home') + '<span>홈</span></button>' +
      '<button class="mb-i" data-p="sched">' + ico('cal') + '<span>일정·취합</span>' + (n ? '<span class="cnt">' + n + '</span>' : '') + '</button>' +
      '<button class="mb-i" data-p="sales">' + ico('chart') + '<span>매출</span></button>' +
      (safeUrl(h.folder) ? '<a class="mb-i" href="' + esc(h.folder) + '" target="_blank" rel="noopener noreferrer">' + ico('folder') + '<span>업무 폴더</span></a>' : '') +
      '<button class="mb-i" data-act="more">' + ico('menu') + '<span>전체 메뉴</span></button>';
    var bn = $('#bellN'); bn.hidden = !al.length; bn.textContent = al.length;
    $$('#sbnav [data-p], #mbar [data-p]').forEach(function (b) { b.onclick = function () { go(b.dataset.p); }; });
    bindActs($('#mbar'));
    markNav();
  }
  function markNav() { $$('#sbnav [data-p], #mbar [data-p]').forEach(function (b) { b.classList.toggle('on', b.dataset.p === st.page); }); }
  function bindActs(root) {
    (root || document).querySelectorAll('[data-act]').forEach(function (b) {
      b.onclick = function (e) {
        e.preventDefault();
        var a = b.dataset.act;
        if (a === 'pw') changePw(); else if (a === 'out') logout(); else if (a === 'more') moreSheet();
        else if (a === 'new') editItem(null); else if (a === 'go') { closeDlg(); go(b.dataset.to); }
      };
    });
  }
  function moreSheet() {
    var h = st.home;
    openDlg('전체 메뉴', '<div class="tools">' + menus().map(function (m) {
      var inner = '<span class="ki t-b">' + ico(m[2]) + '</span><div><b>' + m[1] + '</b><span>' + esc(m[5] || '처음 화면') + '</span></div>';
      return m[0] === 'sales' ? '<a class="tool" href="' + SALES_URL + '">' + inner + '</a>' : '<a class="tool" href="#' + m[0] + '" data-act="go" data-to="' + m[0] + '">' + inner + '</a>';
    }).join('') + (safeUrl(h.folder) ? '<a class="tool" href="' + esc(h.folder) + '" target="_blank" rel="noopener noreferrer"><span class="ki t-y">' + ico('folder') + '</span><div><b>업무 메인 폴더</b><span>가이드·양식·자료 (구글 드라이브)</span></div></a>' : '') +
      '<a class="tool" href="#" data-act="pw"><span class="ki t-g">' + ico('lock') + '</span><div><b>비밀번호 변경</b><span>내 개인 비밀번호 바꾸기</span></div></a>' +
      '<a class="tool" href="#" data-act="out"><span class="ki t-r">' + ico('out') + '</span><div><b>로그아웃</b><span>이 기기의 로그인 지우기</span></div></a></div>');
    bindActs($('#dlgB'));
  }

  /* 상단 알림·내 계정 */
  function togglePop(id) {
    ['#bellPop', '#mePop'].forEach(function (p) { if (p !== id) $(p).hidden = true; });
    var el = $(id); el.hidden = !el.hidden;
    if (!el.hidden) id === '#bellPop' ? drawBell() : drawMe();
  }
  $('#bell').onclick = function (e) { e.stopPropagation(); togglePop('#bellPop'); };
  $('#me').onclick = function (e) { e.stopPropagation(); togglePop('#mePop'); };
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.pop')) { $('#bellPop').hidden = true; $('#mePop').hidden = true; }
    if (!e.target.closest('#tbSearch')) { $('#sres').hidden = true; $('#tbSearch').classList.remove('open'); }
  });
  function drawBell() {
    var al = alerts();
    $('#bellPop').innerHTML = '<h4>알림</h4>' + (al.length ? al.map(function (it) {
      var t = tagOf(it);
      return '<div class="pi" data-item="' + esc(it.id) + '"><span class="tag ' + t[0] + '">' + t[1] + '</span><div><b>' + esc(it.title) + '</b><div class="sm muted">' + (isAdmin() ? subTxt(it) : '아직 제출하지 않았어요') + '</div></div></div>';
    }).join('') : '<p class="empty">급한 알림이 없습니다.</p>');
    $$('#bellPop [data-item]').forEach(function (d) { d.onclick = function () { $('#bellPop').hidden = true; focusItem(d.dataset.item); }; });
  }
  function drawMe() {
    $('#mePop').innerHTML = '<h4>' + esc(isAdmin() ? '지역장 (관리자)' : st.home.account + ' 점장님') + '</h4><div class="pmenu">' +
      '<button data-act="pw">' + ico('lock') + '비밀번호 변경</button>' + (isAdmin() ? '<button data-act="go" data-to="acct">' + ico('key') + '계정 관리</button>' : '') +
      '<button data-act="out">' + ico('out') + '로그아웃</button></div>';
    bindActs($('#mePop'));
    $$('#mePop button').forEach(function (b) { b.addEventListener('click', function () { $('#mePop').hidden = true; }); });
  }

  /* 검색 */
  $('#tbSearch').addEventListener('click', function () { if (!$('#tbSearch').classList.contains('open')) { $('#tbSearch').classList.add('open'); $('#sq').focus(); } });
  $('#sq').addEventListener('input', search);
  $('#sq').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { var f = $('#sres a'); if (f) f.click(); }
    if (e.key === 'Escape') { $('#sq').value = ''; $('#sres').hidden = true; $('#sq').blur(); $('#tbSearch').classList.remove('open'); }
  });
  function search() {
    var q = $('#sq').value.trim().toLowerCase(), box = $('#sres');
    if (!q || !st.home) { box.hidden = true; return; }
    var hit = function (s) { return String(s || '').toLowerCase().indexOf(q) >= 0; }, out = [];
    menus().forEach(function (m) { if (hit(m[1])) out.push({ t: m[1], s: '메뉴', p: m[0], ic: m[2] }); });
    st.home.items.forEach(function (it) { if (hit(it.title) || hit(it.body)) out.push({ t: it.title, s: TYPE[it.type][0] + ' · ' + period(it), item: it.id, ic: TYPE[it.type][2] }); });
    st.home.menus.forEach(function (m) { if (!menuOf(m.menu)) return; if (hit(m.name) || hit(m.desc)) out.push({ t: m.name, s: (menuOf(m.menu) || [])[1] || '도구', url: m.name === '매출 대시보드' ? SALES_URL : safeUrl(m.url), p: m.menu, ic: 'file' }); });
    box.innerHTML = out.length ? out.slice(0, 12).map(function (o, i) {
      return '<a data-i="' + i + '">' + ico(o.ic) + '<span>' + esc(o.t) + '</span><small>' + esc(o.s) + '</small></a>';
    }).join('') : '<div class="none">찾는 내용이 없습니다.</div>';
    box.hidden = false;
    $$('#sres a').forEach(function (a) {
      a.onclick = function (e) {
        e.preventDefault(); e.stopPropagation();
        var o = out[+a.dataset.i]; box.hidden = true; $('#sq').value = ''; $('#tbSearch').classList.remove('open');
        if (o.item) focusItem(o.item);
        else if (o.url) { if (o.url === SALES_URL) go('sales'); else window.open(o.url, '_blank', 'noopener'); }
        else go(o.p);
      };
    });
  }

  function go(p, keepScroll) {
    st.page = p; if (location.hash.slice(1) !== p) history.replaceState(null, '', '#' + p);
    markNav();
    salesShow(p === 'sales');
    if (p === 'sales') drawSales(); else if (p === 'home') drawHome(); else if (p === 'sched') drawSched(); else if (p === 'acct') drawAcct(); else drawMenu(p);
    if (!keepScroll) window.scrollTo(0, 0);
  }
  /* ---------- 매출·실적: 매출 대시보드를 허브 화면 안에 그대로 넣어 보여 줌 ---------- */
  var salesFrame = null, salesBad = false;
  function salesFit() {
    var w = $('#salesWrap'); if (!w || w.hidden) return;
    var tb = document.querySelector('.topbar'), mb = $('#mbar');
    w.style.top = (tb ? Math.round(tb.getBoundingClientRect().bottom) : 0) + 'px';
    w.style.bottom = (mb && getComputedStyle(mb).display !== 'none' ? mb.offsetHeight : 0) + 'px';
  }
  function salesShow(on) {
    var w = $('#salesWrap'), pg = $('#page');
    if (!on || salesBad || !load(K_KEY)) { if (w) w.hidden = true; pg.hidden = false; document.body.classList.remove('in-sales'); return; }
    if (!w) {
      w = document.createElement('div'); w.id = 'salesWrap'; w.className = 'sales-wrap';
      w.innerHTML = '<div class="sales-load" id="salesLoad"><div class="spin"></div>매출 자료 여는 중…</div>';
      salesFrame = document.createElement('iframe'); salesFrame.title = '매출·실적'; salesFrame.src = EMBED_URL;
      salesFrame.onload = function () { var l = $('#salesLoad'); if (l) l.remove(); };
      w.appendChild(salesFrame); document.querySelector('.hw').appendChild(w);
    }
    w.hidden = false; pg.hidden = true; document.body.classList.add('in-sales'); salesFit();
  }
  function drawSales() {
    if (!salesBad && load(K_KEY)) return;
    $('#page').innerHTML = '<div class="ph"><div><div class="crumb">홈<span>›</span>매출·실적</div><h1>매출·실적</h1></div></div>' +
      '<div class="card"><div class="empty"><b>매출 자료를 열지 못했습니다</b><br>허브 로그인으로 받은 열쇠가 없거나 맞지 않습니다. 로그아웃했다가 다시 로그인해 보시고, 그래도 안 되면 지역장에게 알려 주세요.' +
      '<div style="margin-top:12px"><button class="btn" data-act="out">다시 로그인하기</button></div></div></div>';
    bindActs($('#page'));
  }
  window.addEventListener('resize', salesFit);
  window.addEventListener('message', function (e) {   // 매출 화면이 "열쇠가 없거나 틀림"을 알려 올 때
    if (e.origin !== location.origin || !e.data || e.data.dg !== 'login') return;
    salesBad = true; if (st.page === 'sales') go('sales');
  });
  document.addEventListener('click', function (e) {   // 허브 곳곳의 "매출 대시보드" 바로가기도 허브 안에서 열기
    var a = e.target.closest && e.target.closest('a[href="' + SALES_URL + '"]');
    if (!a || $('#v-app').hidden) return; e.preventDefault(); go('sales');
  });

  function focusItem(id) {
    var it = st.home.items.filter(function (x) { return x.id === id; })[0]; if (!it) return;
    st.tab = phase(it); st.kind = 'all'; go('sched');
    setTimeout(function () { var el = document.getElementById('it-' + id); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.style.outline = '3px solid #b9cdfb'; setTimeout(function () { el.style.outline = ''; }, 1800); } }, 30);
  }

  /* ---------- 홈 (중요도 순 배치) ---------- */
  function gauge(pct, color) {   // 물이 차오르는 게이지
    var y = 100 - pct, uid = 'lg' + Math.random().toString(36).slice(2, 7);
    var wave = function (yy, amp) { var d = 'M0 ' + yy; for (var x = 0; x <= 300; x += 25) d += ' Q' + (x + 12.5) + ' ' + (yy + (x / 25 % 2 ? amp : -amp)) + ' ' + (x + 25) + ' ' + yy; return d + ' V110 H0 Z'; };
    return '<svg viewBox="0 0 100 100" role="img" aria-label="' + pct + '%"><defs><clipPath id="' + uid + '"><circle cx="50" cy="50" r="44"/></clipPath></defs>' +
      '<circle cx="50" cy="50" r="48" fill="none" stroke="' + color + '" stroke-opacity=".25" stroke-width="3"/><circle cx="50" cy="50" r="44" fill="#f4f7fc"/>' +
      '<g clip-path="url(#' + uid + ')">' + (pct > 0 ? '<path class="wv2" fill="' + color + '" d="' + wave(y + 1, 3) + '"/><path class="wv" fill="' + color + '" fill-opacity=".85" d="' + wave(y + 3, 4) + '"/>' : '') + '</g>' +
      '<text x="50" y="56" text-anchor="middle" font-size="20" font-weight="800" fill="' + (pct >= 55 ? '#fff' : '#0c1d3e') + '" style="paint-order:stroke" stroke="' + (pct >= 55 ? 'rgba(0,0,0,.08)' : 'none') + '">' + pct + '%</text></svg>';
  }
  function gaugeColor(p) { return p >= 80 ? '#2f5fd0' : p >= 50 ? '#e0a400' : '#e5484d'; }

  function drawHome() {
    var h = st.home, s = stats(), A = isAdmin();
    var hello = A ? '지역장님, 안녕하세요' : h.account + ' 점장님, 안녕하세요';
    var todayN = h.items.filter(function (it) { return !it.closed && it.dday === 0 && (A ? pendA(it) : (!isColl(it) || !myDone(it))); }).length;

    /* 1) 급한 알림 쌓기: 가장 급한 것이 맨 위 */
    var urgent = A ? s.over.concat(s.soon.filter(isColl)) : s.urgent;
    var arow = function (it) {
      var t = tagOf(it), lv = it.dday !== null && it.dday <= 0 ? 'r' : 'y';
      return '<div class="hb-alert ' + lv + '">' + ico('alert') + '<b>' + esc(t[1]) + '</b><span>[' + TYPE[it.type][0] + '] ' + esc(it.title) + ' · ' + (A ? subTxt(it) : '아직 제출하지 않았어요') + ' · ' + period(it) + '</span>' +
        (A ? '<button class="btn sm warn" data-res="' + esc(it.id) + '">' + (isOpen(it) ? '제출 현황' : '미제출 확인') + '</button>' : '<button class="btn sm warn" data-do="' + esc(it.id) + '">지금 하기</button>') + '</div>';
    };
    var al;
    if (urgent.length) {
      al = '<div class="nstack" id="nstack">' + arow(urgent[0]).replace('</div>', '') +
        (urgent.length > 1 ? '<button class="ncount" id="nmoreBtn">+' + (urgent.length - 1) + '건 더</button>' : '') + '</div>' +
        (urgent.length > 1 ? '<div class="nlay"></div>' + (urgent.length > 2 ? '<div class="nlay l2"></div>' : '') + '<div class="nmore">' + urgent.slice(1, 6).map(arow).join('') + '</div>' : '') + '</div>';
    } else al = '<div class="hb-alert b">' + ico('check') + '<b>급한 마감 없음</b><span>' + (A ? '진행 중인 취합 ' + s.live.length + '건, 모두 마감 2일 넘게 남았습니다.' : (s.todo.length ? '할 일 ' + s.todo.length + '건, 마감이 4일 넘게 남았습니다.' : '지금 낼 취합이 없습니다.')) + '</span></div>';

    /* 2) 숫자 카드 */
    var k = A ? [
      ['t-b', 'list', '진행 중 취합', s.live.length, '건', '마감 전 취합'],
      ['t-r', 'alert', '미제출', s.miss, '곳', '진행 중 취합 합계'],
      ['t-y', 'clock', '오늘·내일 마감', s.soon.length, '건', '아직 안 끝난 것'],
      ['t-g', 'cal', '이번 주 일정', s.week, '건', '일정과 취합 모두']
    ] : [
      ['t-r', 'list', '내 할 일', s.todo.length, '건', '아직 안 낸 취합'],
      ['t-g', 'check', '완료율', s.rate, '%', (s.mine.length - s.todo.length) + ' / ' + s.mine.length + '건 제출'],
      ['t-y', 'clock', '마감 임박', s.urgent.length, '건', '3일 안 또는 지난 것'],
      ['t-b', 'cal', '이번 주 일정', s.week, '건', '일정과 취합 모두']
    ];
    var kpis = k.map(function (x) {
      return '<div class="card kpi c3" data-goto="sched" role="button"><span class="ki ' + x[0] + '">' + ico(x[1]) + '</span><div><div class="kt">' + x[2] + '</div><div class="kv">' + x[3] + '<small>' + x[4] + '</small></div><div class="ks">' + x[5] + '</div></div></div>';
    }).join('');

    /* 3) 오늘의 업무 */
    var todo = h.items.filter(function (it) {
      if (it.closed) return false;
      if (phase(it) === 'soon') return it.startIn !== null && it.startIn <= 7;   // 7일 안에 시작하는 것도 미리 보이기
      if (!A && isOpen(it) && !myDone(it)) return it.dday !== null && it.dday >= 0 && it.dday <= 7;
      if (A) { if (!pendA(it)) return false; } else if (isColl(it) && myDone(it)) return false;
      if (phase(it) === 'past') return isColl(it) && it.dday >= -7;
      return it.dday === null ? !isColl(it) : it.dday <= 7;
    }).slice(0, 8);
    var todoHtml = todo.length ? '<ul class="todo">' + todo.map(function (it) {
      var right = isColl(it) ? (A ? (isOpen(it) ? '제출 ' + it.done + '곳' : it.done + '/' + it.total + '곳') : (it.type === '양식' ? '작성하기 ›' : '바로 이동 ›')) : '일정';
      return '<li data-item="' + esc(it.id) + '">' + ctag(it) + '<div><div class="tt">' + esc(it.title) + '</div><div class="ts">' + ddTxt(it) + ' · ' + period(it) + '</div></div><span class="tr">' + right + '</span></li>';
    }).join('') + '</ul>' : '<p class="empty">이번 주에 챙길 업무가 없습니다.</p>';

    /* 4) 달성률 게이지 + 흐름 */
    var gaugeCard, flowCard;
    if (A) {
      var gl = s.live.filter(function (it) { return !isOpen(it); });
      var req = gl.reduce(function (a, it) { return a + (it.total || 0); }, 0), got = gl.reduce(function (a, it) { return a + (it.done || 0); }, 0);
      var pct = req ? Math.round(got / req * 100) : 100;
      var full = gl.filter(function (it) { return missing(it) === 0; }).length;
      gaugeCard = '<div class="lg">' + gauge(pct, gaugeColor(pct)) + '<div class="lgx"><b>진행 중 취합 제출률</b><p>' + got + ' / ' + req + '건 제출 (매장×취합)<br>모두 받은 취합 ' + full + ' / ' + gl.length + '건' + (gl.length < s.live.length ? '<br><span class="mut">대상 지정 안 한 취합 ' + (s.live.length - gl.length) + '건은 빼고 계산</span>' : '') + '</p>' +
        '<div class="lgl"><span><i style="background:#2f5fd0"></i>80% 이상</span><span><i style="background:#e0a400"></i>50~79%</span><span><i style="background:#e5484d"></i>50% 미만</span></div></div></div>';
      var overMiss = s.over.reduce(function (a, it) { return a + missing(it); }, 0), base = Math.max(req + overMiss, 1);
      var fr = [['f1', '요청', req + overMiss], ['f2', '제출', got], ['f3', '마감 전 미제출', req - got], ['f4', '마감 지남', overMiss]];
      flowCard = '<h2>' + ico('chart') + '취합 흐름 <span class="mut sm" style="font-weight:600">진행 중 + 최근 7일 지난 것</span></h2><div class="fn">' + fr.map(function (x) {
        return '<div class="fr ' + x[0] + '"><span>' + x[1] + '</span><div class="fb"><i style="width:' + Math.round(x[2] / base * 100) + '%"></i></div><b>' + x[2] + '건</b></div>';
      }).join('') + '</div>' +
        (gl.length ? '<div style="margin-top:12px">' + gl.slice().sort(function (a, b) { return (a.done / (a.total || 1)) - (b.done / (b.total || 1)); }).slice(0, 3).map(function (it) {
          var p = it.total ? Math.round(it.done / it.total * 100) : 0;
          return '<div class="prog" data-res="' + esc(it.id) + '"><div class="pt">' + esc(it.title) + '<span>' + it.done + '/' + it.total + ' · ' + p + '%</span></div><div class="bar' + (p === 100 ? ' full' : '') + '"><i style="width:' + p + '%"></i></div></div>';
        }).join('') + '</div>' : '');
    } else {
      gaugeCard = '<div class="lg">' + gauge(s.rate, gaugeColor(s.rate)) + '<div class="lgx"><b>내 취합 완료율</b><p>' + (s.mine.length - s.todo.length) + ' / ' + s.mine.length + '건 제출<br>' + (s.todo.length ? '남은 취합 ' + s.todo.length + '건' : '모두 냈습니다') + '</p></div></div>';
      flowCard = '<h2>' + ico('list') + '남은 취합</h2>' + (s.todo.length ? s.todo.slice(0, 5).map(function (it) {
        return '<div class="prog" data-do="' + esc(it.id) + '"><div class="pt">' + ctag(it) + ' ' + esc(it.title) + ddTxt(it) + '</div></div>';
      }).join('') : '<p class="empty">남은 취합이 없습니다.</p>');
    }

    /* 5) 다가오는 일정·취합 넘기기 카드 (2주) */
    var end = addDays(h.today, 14);
    var up = h.items.filter(function (it) {
      var d = it.due || it.start; return !it.closed && d && d >= h.today && d <= end && (A ? pendA(it) : !(isColl(it) && myDone(it)));
    }).slice(0, 12);
    var carHtml = up.length ? '<div class="car"><button class="cn pv" data-car="-1" aria-label="이전">‹</button><div class="track" id="carT">' + up.map(function (it) {
      var t = tagOf(it);
      return '<div class="cc ' + t[0] + '" data-item="' + esc(it.id) + '"><div style="display:flex;gap:6px;align-items:center">' + ctag(it) + '<span style="margin-left:auto">' + ddTxt(it) + '</span></div>' +
        '<div class="cd">' + period(it) + '</div><h4>' + esc(it.title) + '</h4><div class="cs">' + (isColl(it) ? (A ? (isOpen(it) ? '제출 ' + it.done + '곳' : '제출 ' + it.done + '/' + it.total + '곳') : (isOpen(it) ? '해당 매장만 제출' : '미제출')) : (it.body ? esc(it.body.slice(0, 40)) : '일정')) + '</div></div>';
    }).join('') + '</div><button class="cn nx" data-car="1" aria-label="다음">›</button></div>' : '<p class="empty">2주 안에 잡힌 일정이 없습니다.</p>';

    /* 6) 빠른 실행 */
    var quick = [];
    quick.push('<a class="qa" href="' + SALES_URL + '"><span class="ki t-p">' + ico('chart') + '</span>매출 대시보드<small>허브 안에서 바로 보기</small></a>');
    if (safeUrl(h.folder)) quick.push('<a class="qa" href="' + esc(h.folder) + '" target="_blank" rel="noopener noreferrer"><span class="ki t-y">' + ico('folder') + '</span>업무 메인 폴더<small>가이드·양식·자료</small></a>');
    if (A) quick.push('<button class="qa" data-act="new"><span class="ki t-b">' + ico('plus') + '</span>새 일정·취합<small>일정 등록, 매장 취합</small></button>');
    quick.push('<button class="qa" data-goto="sched"><span class="ki t-g">' + ico('cal') + '</span>일정·취합 보기<small>' + (A ? '제출 현황 확인' : '내 할 일 처리') + '</small></button>');
    h.menus.filter(function (m) { return safeUrl(m.url) && m.name !== '매출 대시보드'; }).slice(0, A ? 4 : 5).forEach(function (m) {
      quick.push('<a class="qa" href="' + esc(m.url) + '" target="_blank" rel="noopener noreferrer"><span class="ki t-t">' + ico('ext') + '</span>' + esc(m.name) + '<small>' + esc(m.desc || (menuOf(m.menu) || [])[1] || '') + '</small></a>');
    });

    var noticeCard = drawNoticeCard();

    var hubs = menus().filter(function (m) { return m[0] !== 'home'; }).map(function (m) {
      var cnt = m[0] === 'sched' ? (A ? '진행 중 ' + s.live.length + '건' : '내 할 일 ' + s.todo.length + '건') : m[0] === 'acct' ? '발급·초기화' : '도구 ' + h.menus.filter(function (x) { return x.menu === m[0]; }).length + '개';
      var inner = ico(m[2]) + '<div><b>' + m[1] + '</b><br><span>' + esc(m[5]) + ' · ' + cnt + '</span></div>';
      return m[0] === 'sales' ? '<a class="hubc ' + m[4] + '" href="' + SALES_URL + '">' + inner + '</a>' : '<button class="hubc ' + m[4] + '" data-goto="' + m[0] + '">' + inner + '</button>';
    }).join('');

    var legend = '<span class="legend"><span class="tag r">~D-2</span><span class="tag y">D-3~7</span><span class="tag s">D-8~</span><span class="tag ok">✓ 완료</span></span>';
    $('#page').innerHTML =
      '<div class="ph"><div><div class="crumb">홈</div><h1>' + esc(hello) + '</h1><p>' + md(h.today) + ' · 오늘 마감 ' + todayN + '건 · ' + (A ? '진행 중 취합 ' + s.live.length + '건' : '내 할 일 ' + s.todo.length + '건') + '</p></div>' +
      (A ? '<button class="btn pri" data-act="new">' + ico('plus') + '새 일정·취합</button>' : '') + '</div>' + al +
      '<div class="grid">' + kpis +
      '<section class="card c7 span2"><h2>' + ico('list') + '오늘의 업무 ' + legend + '<button class="link" data-goto="sched">전체 ›</button></h2>' + todoHtml + '</section>' +
      '<section class="card c5">' + '<h2>' + ico('target') + (A ? '제출 달성률' : '내 완료율') + '</h2>' + gaugeCard + '</section>' +
      '<section class="card c5">' + flowCard + '</section>' +
      '<section class="card c12"><h2>' + ico('cal') + '다가오는 일정·취합 <span class="mut sm" style="font-weight:600">2주</span><button class="link" data-goto="sched">일정·취합 ›</button></h2>' + carHtml + '</section>' +
      '<section class="card c7"><h2>' + ico('send') + '빠른 업무 실행</h2><div class="quick">' + quick.join('') + '</div></section>' +
      noticeCard +
      '<section class="card c12"><h2>' + ico('box') + '업무 허브</h2><div class="hubs">' + hubs + '</div></section>' +
      '</div>';
    var nb = $('#nmoreBtn'); if (nb) nb.onclick = function (e) { e.stopPropagation(); var box = $('#nstack'); box.classList.toggle('open'); nb.textContent = box.classList.contains('open') ? '접기' : '+' + (urgent.length - 1) + '건 더'; };
    $$('#page [data-car]').forEach(function (b) { b.onclick = function () { var t = $('#carT'); t.scrollBy({ left: +b.dataset.car * (t.clientWidth * 0.8), behavior: 'smooth' }); }; });
    bindPage(); bindNotices();
  }

  /* ---------- 공지사항: 홈 카드, 누르면 펼침 ---------- */
  function drawNoticeCard() {
    var h = st.home, A = isAdmin(), list = h.notices, open = !!st.nOpen;
    var unread = A ? 0 : list.filter(function (n) { return n.id && !n.read; }).length;
    var head = '<h2>' + ico('bell') + '공지사항' + (unread ? ' <span class="nnew">새 글 ' + unread + '</span>' : '') +
      '<span style="flex:1"></span>' + (A ? '<button class="btn sm pri" data-nnew>' + ico('plus') + '쓰기</button>' : '') +
      (list.length ? '<button class="link" data-ntoggle style="margin-left:8px">' + (open ? '접기 ▲' : '펼치기 ▼') + '</button>' : '') + '</h2>';
    var meta = function (n) {
      return '<span class="mut sm">' + esc(n.date) + (A && n.target && n.target !== '전체' ? ' · ' + esc(n.targets && n.targets.length ? n.targets.length + '곳' : n.target) : '') + (A && n.pub === false ? ' · 비공개' : '') + '</span>' +
        (A && n.id ? '<span class="nrd">읽음 ' + n.readN + '/' + n.total + '</span>' : '') + (!A && n.id && !n.read ? '<i class="ndot" title="안 읽음"></i>' : '');
    };
    var body;
    if (!list.length) body = '<p class="empty">새 공지가 없습니다.' + (A ? '<br><br><button class="btn pri" data-nnew>' + ico('plus') + '첫 공지 쓰기</button>' : '') + '</p>';
    else if (!open) {
      body = '<div class="nlist" data-ntoggle role="button">' + list.slice(0, 4).map(function (n) {
        return '<div class="nrow' + (!A && n.id && !n.read ? ' unread' : '') + '">' + (n.important ? '<span class="tag r">중요</span>' : '') + '<b>' + esc(n.title) + '</b>' + meta(n) + '</div>';
      }).join('') + (list.length > 4 ? '<div class="nmore2">+ ' + (list.length - 4) + '건 더 · 눌러서 펼치기</div>' : '<div class="nmore2">눌러서 내용 보기</div>') + '</div>';
    } else {
      body = '<div class="nacc">' + list.map(function (n) {
        var on = st.nItem === n.id;
        return '<div class="nit' + (on ? ' on' : '') + (!A && n.id && !n.read ? ' unread' : '') + '" data-nid="' + esc(n.id || '') + '">' +
          '<button class="nh" data-nopen="' + esc(n.id || '') + '">' + (n.important ? '<span class="tag r">중요</span>' : '') + '<b>' + esc(n.title) + '</b>' + meta(n) + '<span class="nar">' + (on ? '▲' : '▼') + '</span></button>' +
          '<div class="nb"' + (on ? '' : ' hidden') + '>' + (n.body ? '<p>' + esc(n.body) + '</p>' : '<p class="mut">내용 없음</p>') +
          '<div class="ia">' + (safeUrl(n.link) ? '<a class="btn sm pri" href="' + esc(n.link) + '" target="_blank" rel="noopener noreferrer">' + ico('ext') + '링크 열기</a>' : '') +
          (A && n.id ? '<button class="btn sm" data-nreads="' + esc(n.id) + '">' + ico('list') + '읽음 현황 ' + n.readN + '/' + n.total + '</button><button class="btn sm" data-nedit="' + esc(n.id) + '">' + ico('edit') + '수정</button><button class="btn sm warn" data-ndel="' + esc(n.id) + '">' + ico('trash') + '삭제</button>' : '') +
          '</div></div></div>';
      }).join('') + '</div>';
    }
    return '<section class="card ' + (open ? 'c12' : 'c5') + ' ncard" id="noticeCard">' + head + body + '</section>';
  }
  function findN(id) { return st.home.notices.filter(function (x) { return x.id === id; })[0]; }
  function bindNotices() {
    var C = $('#noticeCard'); if (!C) return;
    C.querySelectorAll('[data-ntoggle]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); st.nOpen = !st.nOpen; if (!st.nOpen) st.nItem = null; drawHome(); if (st.nOpen) { var c = $('#noticeCard'); if (c && c.scrollIntoView) c.scrollIntoView({ block: 'start', behavior: 'smooth' }); } }; });
    C.querySelectorAll('[data-nnew]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); editNotice(null); }; });
    C.querySelectorAll('[data-nopen]').forEach(function (b) {
      b.onclick = function () {
        var box = b.parentNode, nb = box.querySelector('.nb'), on = !box.classList.contains('on');
        box.classList.toggle('on', on); nb.hidden = !on; b.querySelector('.nar').textContent = on ? '▲' : '▼';
        st.nItem = on ? b.dataset.nopen : null;
        var n = findN(b.dataset.nopen);
        if (on && n && !isAdmin() && !n.read) {
          n.read = true; box.classList.remove('unread'); var d = box.querySelector('.ndot'); if (d) d.remove();
          var badge = C.querySelector('.nnew'), left = st.home.notices.filter(function (x) { return x.id && !x.read; }).length;
          if (badge) { if (left) badge.textContent = '새 글 ' + left; else badge.remove(); }
          api('noticeRead', { id: n.id }).then(function () {});
        }
      };
    });
    C.querySelectorAll('[data-nedit]').forEach(function (b) { b.onclick = function () { editNotice(findN(b.dataset.nedit)); }; });
    C.querySelectorAll('[data-ndel]').forEach(function (b) { b.onclick = function () { delNotice(findN(b.dataset.ndel)); }; });
    C.querySelectorAll('[data-nreads]').forEach(function (b) { b.onclick = function () { noticeReads(b.dataset.nreads); }; });
  }
  function oldServer(r) { return r.err === '알 수 없는 요청입니다.' ? '서버를 새 버전으로 배포한 뒤에 쓸 수 있습니다.' : r.err; }

  function editNotice(n) {
    var h = st.home, isNew = !n, stores = h.stores || [];
    n = n || { title: '', body: '', link: '', important: false, target: '전체', targets: [], pub: true };
    var pick = !!(n.targets && n.targets.length), sel = pick ? n.targets.slice() : [];
    var body =
      '<label class="fld">제목<input id="nTitle" maxlength="100" value="' + esc(n.title) + '" placeholder="예) 연말 재고조사 일정 안내"></label>' +
      '<label class="fld">내용<textarea id="nBody" rows="6" maxlength="3000" placeholder="매장에 알릴 내용">' + esc(n.body) + '</textarea></label>' +
      '<label class="fld">링크 <span class="mut">(선택)</span><input id="nLink" type="url" inputmode="url" placeholder="https://" value="' + esc(n.link || '') + '"></label>' +
      '<div class="fld">대상 매장<div class="seg">' + [['all', '전체 매장'], ['pick', '매장 고르기']].map(function (x) {
        return '<label><input type="radio" name="ntm" value="' + x[0] + '"' + ((pick ? 'pick' : 'all') === x[0] ? ' checked' : '') + '><span>' + x[1] + '</span></label>';
      }).join('') + '</div><div id="nPickW"' + (pick ? '' : ' hidden') + '><span class="mut sm" id="nCnt"></span><div class="stores">' +
      stores.map(function (x, i) { return '<label><input type="checkbox" data-nst="' + i + '"' + (sel.indexOf(x) >= 0 ? ' checked' : '') + '>' + esc(x) + '</label>'; }).join('') + '</div></div></div>' +
      '<label class="chk"><input type="checkbox" id="nImp"' + (n.important ? ' checked' : '') + '> 중요 공지 (맨 위에 고정)</label>' +
      '<label class="chk"><input type="checkbox" id="nPub"' + (n.pub !== false ? ' checked' : '') + '> 매장에 보이기 (끄면 지역장만 봅니다)</label>' +
      '<p class="err" id="nErr"></p>';
    openDlg(isNew ? '새 공지' : '공지 수정', body, '<button class="btn" data-close>취소</button><button class="btn pri" id="nSave">' + ico('check') + (isNew ? '올리기' : '저장하기') + '</button>');
    var B = $('#dlgB');
    var cnt = function () { var k = 0; B.querySelectorAll('[data-nst]').forEach(function (b) { if (b.checked) k++; }); $('#nCnt').textContent = '(' + k + ' / ' + stores.length + '곳)'; };
    B.querySelectorAll('input[name="ntm"]').forEach(function (r) { r.onchange = function () { $('#nPickW').hidden = B.querySelector('input[name="ntm"]:checked').value !== 'pick'; }; });
    B.querySelectorAll('[data-nst]').forEach(function (b) { b.onchange = cnt; }); cnt();
    $('#nSave').onclick = function () {
      var err = function (m) { $('#nErr').textContent = m; };
      var title = $('#nTitle').value.trim(), link = $('#nLink').value.trim(), mode = B.querySelector('input[name="ntm"]:checked').value, targets = [];
      B.querySelectorAll('[data-nst]').forEach(function (b) { if (b.checked) targets.push(stores[+b.dataset.nst]); });
      if (!title) return err('제목을 적어 주세요.');
      if (link && !safeUrl(link)) return err('링크는 https:// 로 시작하는 주소만 넣을 수 있습니다.');
      if (mode === 'pick' && !targets.length) return err('매장을 한 곳 이상 골라 주세요.');
      var payload = { title: title, body: $('#nBody').value, link: link, important: $('#nImp').checked, pub: $('#nPub').checked, targets: mode === 'pick' && targets.length < stores.length ? targets : [] };
      if (!isNew) payload.id = n.id;
      var b = $('#nSave'); b.disabled = true; b.textContent = '저장 중…'; err('');
      api('noticeSave', { notice: payload }).then(function (r) {
        b.disabled = false; b.innerHTML = ico('check') + (isNew ? '올리기' : '저장하기');
        if (!r.ok) { if (r.code !== 'AUTH') err(oldServer(r)); return; }
        closeDlg(); toast(isNew ? '공지를 올렸습니다.' : '저장했습니다.');
        st.nOpen = true; st.nItem = r.id; reload();
      });
    };
  }
  function delNotice(n) {
    if (!n || !confirm('공지 「' + n.title + '」을 지울까요?\n읽음 기록도 함께 지워지고, 되돌릴 수 없습니다.')) return;
    api('noticeDelete', { id: n.id }).then(function (r) {
      if (!r.ok) { if (r.code !== 'AUTH') alert(oldServer(r)); return; }
      toast('지웠습니다.'); st.nItem = null; reload();
    });
  }
  function noticeReads(id) {
    var n0 = findN(id);
    openDlg(n0 ? n0.title : '읽음 현황', '<p class="muted">불러오는 중…</p>', false);
    api('noticeReads', { id: id }).then(function (r) {
      if (!r.ok) { if (r.code !== 'AUTH') openDlg('읽음 현황', '<p class="err">' + esc(oldServer(r)) + '</p>'); return; }
      var rows = r.rows.slice().sort(function (a, b) { return (a.read === b.read) ? a.store.localeCompare(b.store, 'ko') : a.read ? 1 : -1; });
      var yes = rows.filter(function (x) { return x.read; }), no = rows.filter(function (x) { return !x.read; });
      openDlg(r.title,
        '<div class="sum"><div class="t-g">읽음<b>' + yes.length + '곳</b></div><div class="t-r">안 읽음<b>' + no.length + '곳</b></div></div>' +
        (no.length ? '<p class="sm" style="margin:0 0 10px"><b>안 읽은 매장:</b> ' + no.map(function (x) { return esc(x.store); }).join(', ') + '</p>' : '') +
        '<div class="tblw"><table class="tbl"><thead><tr><th>매장</th><th>상태</th><th>읽은 시각</th></tr></thead><tbody>' + rows.map(function (x) {
          return '<tr><td style="white-space:nowrap">' + esc(x.store) + '</td><td>' + (x.read ? '<span class="stt ok">읽음</span>' : '<span class="stt r">안 읽음</span>') + '</td><td class="mut">' + esc(x.at) + '</td></tr>';
        }).join('') + '</tbody></table></div>',
        '<button class="btn" id="nrCopy"' + (no.length ? '' : ' disabled') + '>' + ico('copy') + '안 읽은 매장 복사</button><button class="btn pri" data-close>닫기</button>');
      $('#nrCopy').onclick = function () {
        var txt = '[공지] ' + r.title + ' 안 읽은 매장 (' + no.length + '곳)\n' + no.map(function (x) { return x.store; }).join('\n');
        (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { toast('안 읽은 매장 목록을 복사했습니다.'); }, function () { prompt('아래 내용을 복사해 주세요.', txt.replace(/\n/g, ', ')); });
      };
    });
  }

  function bindPage() {
    var P = $('#page');
    P.querySelectorAll('[data-goto]').forEach(function (b) { b.onclick = function () { go(b.dataset.goto); }; });
    P.querySelectorAll('[data-item]').forEach(function (b) { b.onclick = function () { focusItem(b.dataset.item); }; });
    P.querySelectorAll('[data-res]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); results(b.dataset.res); }; });
    P.querySelectorAll('[data-do]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); doItem(b.dataset.do); }; });
    P.querySelectorAll('[data-edit]').forEach(function (b) { b.onclick = function () { editItem(find(b.dataset.edit)); }; });
    P.querySelectorAll('[data-del]').forEach(function (b) { b.onclick = function () { delItem(find(b.dataset.del)); }; });
    P.querySelectorAll('[data-mark]').forEach(function (b) { b.onclick = function () { markLink(find(b.dataset.mark), b.dataset.v === '1', b); }; });
    P.querySelectorAll('[data-fin]').forEach(function (b) { b.onclick = function () { finItem(find(b.dataset.fin), b.dataset.v === '1', b); }; });
    P.querySelectorAll('[data-fill]').forEach(function (b) { b.onclick = function () { fillForm(find(b.dataset.fill)); }; });
    bindActs(P);
  }
  function find(id) { return st.home.items.filter(function (x) { return x.id === id; })[0]; }
  function doItem(id) { var it = find(id); if (!it) return; if (it.type === '양식') fillForm(it); else focusItem(id); }

  /* ---------- 일정·취합 ---------- */
  function drawSched() {
    var h = st.home, A = isAdmin();
    var tools = h.menus.filter(function (m) { return m.menu === 'sched'; });
    var all = h.items.filter(function (it) { return st.kind === 'all' || (st.kind === 'cal' ? !isColl(it) : isColl(it)); });
    var cnt = { now: 0, soon: 0, past: 0, all: all.length };
    all.forEach(function (it) { cnt[phase(it)]++; });
    var list = all.filter(function (it) { return st.tab === 'all' || phase(it) === st.tab; });
    var PO = { now: 0, soon: 1, past: 2 }, idx = {};
    list.forEach(function (it, i) { idx[it.id] = i; });
    if (st.tab === 'past') list.sort(function (a, b) { return (a.closed ? 1 : 0) - (b.closed ? 1 : 0) || (b.dday || 0) - (a.dday || 0); });
    else list.sort(function (a, b) {
      return (st.tab === 'all' ? PO[phase(a)] - PO[phase(b)] : 0) || (!A ? (myDone(a) ? 1 : 0) - (myDone(b) ? 1 : 0) : 0) || idx[a.id] - idx[b.id];
    });

    var toolHtml = tools.length ? '<div class="tools">' + tools.map(function (m, i) { return toolCard(m, i === 0); }).join('') + '</div>' : '<p class="empty">허브 시트 「메뉴」 탭의 일정·취합 줄에 주소를 넣으면 여기에 나옵니다.</p>';

    var tabs = [['all', '전체'], ['now', '진행 중'], ['soon', '예정'], ['past', '완료·지난']].map(function (t) {
      return '<button data-tab="' + t[0] + '" class="' + (st.tab === t[0] ? 'on' : '') + '">' + t[1] + '<em>' + cnt[t[0]] + '</em></button>';
    }).join('') + '<span style="flex:1"></span>' + [['all', '모두'], ['cal', '일정'], ['col', '취합']].map(function (t) {
      return '<button data-kind="' + t[0] + '" class="' + (st.kind === t[0] ? 'on' : '') + '">' + t[1] + '</button>';
    }).join('');

    var cards = list.length ? '<div class="items">' + list.map(itemCard).join('') + '</div>'
      : '<div class="card"><p class="empty">' + (st.tab === 'now' ? '진행 중인 항목이 없습니다.' : st.tab === 'soon' ? '예정된 항목이 없습니다.' : '항목이 없습니다.') + (A && st.tab !== 'past' ? '<br><br><button class="btn pri" data-act="new">' + ico('plus') + '새 일정·취합 만들기</button>' : '') + '</p></div>';

    // 다가오는 일정: 오늘부터 14일
    var end = addDays(h.today, 14), tl = [];
    h.items.forEach(function (it) {
      if (it.closed) return;
      if (it.start && it.start > h.today && it.start <= end && it.start !== it.due) tl.push({ d: it.start, w: '시작', it: it });
      if (it.due && it.due >= h.today && it.due <= end) tl.push({ d: it.due, w: isColl(it) ? '마감' : (it.start && it.start !== it.due ? '종료' : '일정'), it: it });
    });
    tl.sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; });
    var tlHtml = tl.length ? '<ul class="tl">' + tl.slice(0, 12).map(function (x) {
      var dd = Math.round((dt(x.d) - dt(h.today)) / 864e5), done = isColl(x.it) && !isOpen(x.it) && (A ? missing(x.it) === 0 : myDone(x.it)), uc = done ? 'ok' : urgCls(dd);
      return '<li class="' + (done ? 'g' : uc === 'r' && x.w === '마감' ? 'r' : '') + '" data-item="' + esc(x.it.id) + '"><div class="d">' + md(x.d) + ' · <b class="dd ' + uc + '">' + dLabel(dd) + '</b> ' + x.w + '</div><div class="t"><span class="tag ' + uc + '">' + TYPE[x.it.type][0] + '</span> ' + esc(x.it.title) + '</div></li>';
    }).join('') + '</ul>' : '<p class="empty">2주 안에 잡힌 일정이 없습니다.</p>';

    $('#page').innerHTML =
      '<div class="ph"><div><div class="crumb">홈<span>›</span>일정·취합</div><h1>일정·취합</h1><p>' + (A ? '일정을 직접 올리고, 매장 취합을 만들어 제출 현황을 봅니다.' : '내 매장에 온 일정과 취합을 확인하고 바로 제출합니다.') + '</p></div>' +
      (A ? '<button class="btn pri" data-act="new">' + ico('plus') + '새 일정·취합</button>' : '') + '</div>' +
      '<section class="card" style="margin-bottom:14px"><h2>' + ico('cal') + '주요 바로가기</h2>' + toolHtml + '</section>' +
      '<div class="grid"><div class="c8"><div class="tabs">' + tabs + '</div>' + cards + '</div>' +
      '<section class="card c4" style="align-self:start"><h2>' + ico('clock') + '다가오는 일정 <span class="mut sm" style="font-weight:600">2주</span></h2>' + tlHtml + '</section></div>';
    $$('#page [data-tab]').forEach(function (b) { b.onclick = function () { st.tab = b.dataset.tab; drawSched(); }; });
    $$('#page [data-kind]').forEach(function (b) { b.onclick = function () { st.kind = b.dataset.kind; drawSched(); }; });
    bindPage();
  }

  function itemCard(it) {
    var A = isAdmin(), T = TYPE[it.type], t = tagOf(it), coll = isColl(it), link = safeUrl(it.link);
    var hot = !it.closed && coll && (A ? pendA(it) : !isOpen(it) && !myDone(it)) && it.dday !== null && it.dday <= 1 && phase(it) !== 'soon';
    var meta = '<span>' + ico('clock', '') .replace('class="svi ', 'style="width:14px;height:14px;vertical-align:-2px" class="svi ') + ' <b>' + period(it) + '</b></span>';
    if (A) meta += '<span>대상 <b>' + (isOpen(it) ? '지정 안 함' : it.target === '전체' ? '전체 매장' : it.total + '곳') + '</b></span>';
    if (it.closed) meta += '<span>완료 <b>' + esc(it.closed) + '</b></span>';
    var prog = '';
    if (coll && A && isOpen(it)) {
      prog = '<div class="st" style="color:var(--sub)">대상 지정 안 함 · 지금까지 <b style="color:var(--tx)">' + it.done + '곳</b> 제출</div>';
    } else if (coll && A) {
      var pct = it.total ? Math.round(it.done / it.total * 100) : 0;
      prog = '<div><div class="pt" style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:700;margin-bottom:5px"><span>제출 ' + it.done + ' / ' + it.total + '곳</span><span class="mut">' + pct + '%</span></div><div class="bar' + (pct === 100 ? ' full' : '') + '"><i style="width:' + pct + '%"></i></div></div>';
    } else if (coll) {
      prog = myDone(it) ? '<div class="st ok">' + ico('check').replace('class="svi ', 'style="width:15px;height:15px;vertical-align:-3px" class="svi ') + ' 제출했어요 · ' + esc(it.mine.at) + '</div>' : isOpen(it) ? '<div class="st" style="color:var(--sub)">해당하는 매장만 제출하면 됩니다</div>' : it.closed ? '' : '<div class="st no">아직 제출하지 않았어요</div>';
    }
    var btn = [];
    if (link && (it.type === '링크' || !A)) btn.push('<a class="btn sm' + (it.type === '링크' && !A && !myDone(it) ? ' pri' : '') + '" href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">' + ico('ext') + '바로 이동</a>');
    if (!A && it.type === '링크') btn.push(myDone(it) ? '<button class="btn sm" data-mark="' + esc(it.id) + '" data-v="0">완료 취소</button>' : '<button class="btn sm ok" data-mark="' + esc(it.id) + '" data-v="1">' + ico('check') + '다 했어요</button>');
    if (!A && it.type === '양식') btn.push('<button class="btn sm ' + (myDone(it) ? '' : 'pri') + '" data-fill="' + esc(it.id) + '">' + ico('form') + (myDone(it) ? '제출 내용 고치기' : '작성하기') + '</button>');
    if (A && coll) btn.push('<button class="btn sm pri" data-res="' + esc(it.id) + '">' + ico('list') + '제출 현황</button>');
    if (A && link && it.type !== '링크') btn.push('<a class="btn sm" href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">' + ico('ext') + '링크</a>');
    if (A) btn.push(it.closed ? '<button class="btn sm" data-fin="' + esc(it.id) + '" data-v="0">완료 취소</button>' : '<button class="btn sm ok" data-fin="' + esc(it.id) + '" data-v="1">' + ico('check') + '완료하기</button>');
    if (A) btn.push('<button class="btn sm" data-edit="' + esc(it.id) + '">' + ico('edit') + '수정</button><button class="btn sm warn" data-del="' + esc(it.id) + '">' + ico('trash') + '삭제</button>');
    return '<article class="item' + (hot ? ' hot' : '') + (it.closed ? ' closed' : '') + (!A && coll && myDone(it) ? ' mine-done' : '') + '" id="it-' + esc(it.id) + '">' +
      '<div class="ih">' + (A && !it.pub ? '<span class="badge bd-off">비공개</span>' : '') + (isOpen(it) ? '<span class="badge bd-adm">' + (A ? '대상 지정 안 함' : '해당 매장만') + '</span>' : '') + '<span class="ihd">' + ddTxt(it) + '</span></div>' +
      '<h3>' + ctag(it) + ' ' + esc(it.title) + '</h3>' + (it.body ? '<p class="ib">' + esc(it.body) + '</p>' : '') +
      '<div class="im">' + meta + '</div>' + prog + (btn.length ? '<div class="ia">' + btn.join('') + '</div>' : '') + '</article>';
  }

  function toolCard(m, feat) {
    var u = m.name === '매출 대시보드' ? SALES_URL : safeUrl(m.url);
    var inner = '<span class="ki ' + (feat ? 't-b' : 't-t') + '">' + ico(u ? (u === SALES_URL ? 'chart' : 'ext') : 'file') + '</span><div><b>' + esc(m.name) + (m.admin ? ' <span class="badge bd-adm">관리자</span>' : '') + (u ? '' : ' <span class="badge bd-off">준비 중</span>') + '</b><span>' + esc(m.desc) + '</span></div>';
    if (!u) return '<div class="tool off">' + inner + '</div>';
    var card = '<a class="tool' + (feat ? ' feat' : '') + '" href="' + esc(u) + '"' + (u === SALES_URL ? '' : ' target="_blank" rel="noopener noreferrer"') + '>' + inner + '</a>';
    var qu = u === SALES_URL ? '' : qrUrl(u), sv = qu && qrSvg(qu);
    return sv ? '<div class="toolw">' + card + '<button type="button" class="qrb" data-qr="' + esc(qu) + '" data-qn="' + esc(m.name) + '" title="휴대폰으로 열기 (QR 크게 보기)" aria-label="' + esc(m.name) + ' QR 코드 크게 보기">' + sv + '</button></div>' : card;
  }

  /* 휴대폰으로 바로 여는 QR (브라우저 안에서만 만듦, 바깥으로 주소를 보내지 않음) */
  var qrCache = {};
  function qrUrl(u) { try { var x = new URL(u, location.href); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch (e) { return ''; } }
  function qrSvg(text) {
    if (!window.qrcode || !text) return '';
    if (qrCache[text]) return qrCache[text];
    try {
      var q = qrcode(0, 'M'); q.addData(text, 'Byte'); q.make();
      var n = q.getModuleCount(), m = 2, path = '';
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) path += 'M' + (c + m) + ' ' + (r + m) + 'h1v1h-1z';
      return (qrCache[text] = '<svg class="qrs" viewBox="0 0 ' + (n + m * 2) + ' ' + (n + m * 2) + '" shape-rendering="crispEdges" aria-hidden="true"><rect width="100%" height="100%" fill="#fff"/><path d="' + path + '" fill="#0b1b3a"/></svg>');
    } catch (e) { return ''; }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.qrb'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var u = b.getAttribute('data-qr');
    openDlg(b.getAttribute('data-qn') + ' QR', '<div class="qrbig">' + qrSvg(u) + '</div><p class="qrh">휴대폰 카메라로 비추면 바로 열립니다.</p>');
  });

  /* 지역장: 완료하기 / 완료 취소 */
  function finItem(it, v, b) {
    if (!it) return;
    if (!v && !confirm('「' + it.title + '」 완료 표시를 취소할까요?')) return;
    b.disabled = true;
    api('itemClose', { id: it.id, done: v }).then(function (r) {
      b.disabled = false;
      if (!r.ok) { if (r.code !== 'AUTH') alert(r.err === '알 수 없는 요청입니다.' ? '서버를 새 버전으로 배포한 뒤에 쓸 수 있습니다.' : r.err); return; }
      it.closed = r.closed; toast(v ? '완료로 표시했습니다.' : '완료 표시를 취소했습니다.');
      drawChrome(); go(st.page, true);
    });
  }

  /* 링크 취합: 다 했어요 / 취소 */
  function markLink(it, v, b) {
    if (!it) return;
    if (!v && !confirm('완료 표시를 취소할까요?')) return;
    b.disabled = true;
    api('submit', { id: it.id, done: v }).then(function (r) {
      b.disabled = false;
      if (!r.ok) { if (r.code !== 'AUTH') alert(r.err); return; }
      it.mine = { done: r.done, at: r.at, ans: null }; toast(r.done ? '완료로 표시했습니다.' : '완료 표시를 취소했습니다.');
      drawChrome(); go(st.page, true);
    });
  }

  /* 양식 작성 (매장) */
  function fillForm(it) {
    if (!it || !it.form || !it.form.length) return;
    var prev = it.mine && it.mine.ans || [];
    var body = (it.body ? '<p class="muted" style="margin-top:0;white-space:pre-wrap">' + esc(it.body) + '</p>' : '') + '<p class="sm mut">' + period(it) + (it.mine && it.mine.done ? ' · ' + esc(it.mine.at) + '에 제출함 (다시 내면 바뀝니다)' : '') + '</p>' +
      it.form.map(function (q, i) {
        var v = prev[i], inp, nm = 'q' + i;
        if (q.t === 'long') inp = '<textarea class="inp" rows="4" name="' + nm + '" maxlength="2000">' + esc(v || '') + '</textarea>';
        else if (q.t === 'one') inp = q.opts.map(function (o) { return '<label class="o"><input type="radio" name="' + nm + '" value="' + esc(o) + '"' + (v === o ? ' checked' : '') + '>' + esc(o) + '</label>'; }).join('');
        else if (q.t === 'multi') inp = q.opts.map(function (o) { return '<label class="o"><input type="checkbox" name="' + nm + '" value="' + esc(o) + '"' + (Array.isArray(v) && v.indexOf(o) >= 0 ? ' checked' : '') + '>' + esc(o) + '</label>'; }).join('');
        else inp = '<input class="inp" name="' + nm + '" ' + (q.t === 'date' ? 'type="date"' : q.t === 'num' ? 'inputmode="decimal" placeholder="숫자만"' : 'maxlength="500"') + ' value="' + esc(v || '') + '">';
        return '<div class="fq"><div class="qt">' + (i + 1) + '. ' + esc(q.q) + (q.req ? ' <i>*</i>' : '') + '</div>' + inp + '</div>';
      }).join('') + '<p class="err" id="ffErr"></p>';
    openDlg(it.title, body, '<button class="btn" data-close>취소</button><button class="btn pri" id="ffGo">' + ico('send') + '제출하기</button>');
    $('#ffGo').onclick = function () {
      var ans = [], bad = -1;
      it.form.forEach(function (q, i) {
        var nm = 'q' + i, v;
        if (q.t === 'one') { var c = $('#dlgB').querySelector('input[name="' + nm + '"]:checked'); v = c ? c.value : ''; }
        else if (q.t === 'multi') v = Array.prototype.map.call($('#dlgB').querySelectorAll('input[name="' + nm + '"]:checked'), function (x) { return x.value; });
        else v = $('#dlgB').querySelector('[name="' + nm + '"]').value.trim();
        if (q.req && (Array.isArray(v) ? !v.length : !v) && bad < 0) bad = i;
        if (q.t === 'num' && v && !/^-?[\d,]+(\.\d+)?$/.test(v) && bad < 0) bad = i;
        ans.push(v);
      });
      if (bad >= 0) { $('#ffErr').textContent = (bad + 1) + '번 질문을 확인해 주세요.' + (it.form[bad].t === 'num' ? ' (숫자만)' : ''); return; }
      var b = $('#ffGo'); b.disabled = true; b.textContent = '보내는 중…';
      api('submit', { id: it.id, answers: ans }).then(function (r) {
        b.disabled = false; b.innerHTML = ico('send') + '제출하기';
        if (!r.ok) { if (r.code !== 'AUTH') $('#ffErr').textContent = r.err; return; }
        it.mine = { done: true, at: r.at, ans: ans }; closeDlg(); toast('제출했습니다.'); drawChrome(); go(st.page, true);
      });
    };
  }

  /* 제출 현황 (지역장) */
  function results(id) {
    var it0 = find(id);
    openDlg(it0 ? it0.title : '제출 현황', '<p class="muted">불러오는 중…</p>', false);
    api('itemResults', { id: id }).then(function (r) {
      if (!r.ok) { if (r.code !== 'AUTH') openDlg('제출 현황', '<p class="err">' + esc(r.err) + '</p>'); return; }
      var it = r.item, rows = r.rows.slice().sort(function (a, b) { return (a.done === b.done) ? a.store.localeCompare(b.store, 'ko') : a.done ? 1 : -1; });
      var done = rows.filter(function (x) { return x.done; }), miss = rows.filter(function (x) { return !x.done; });
      var form = it.type === '양식' ? (it.form || []) : [];
      var ansTxt = function (a) { return Array.isArray(a) ? a.join(', ') : (a == null ? '' : String(a)); };
      var table = '<div class="tblw"><table class="tbl"><thead><tr><th>매장</th><th>상태</th><th class="hide-m">제출 시각</th>' + form.map(function (q, i) { return '<th>' + (i + 1) + '. ' + esc(q.q) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        rows.map(function (x) {
          return '<tr><td style="white-space:nowrap">' + esc(x.store) + '</td><td>' + (x.done ? '<span class="stt ok">제출</span>' : '<span class="stt r">미제출</span>') + '</td><td class="hide-m mut">' + esc(x.at || '') + '</td>' +
            form.map(function (q, i) { return '<td>' + esc(x.ans ? ansTxt(x.ans[i]) : '') + '</td>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>';
      openDlg(it.title,
        '<div class="sum"><div class="t-g">제출<b>' + done.length + '곳</b></div>' + (it.open ? '<div class="t-b">대상<b style="font-size:16px;margin-top:6px">지정 안 함</b></div>' : '<div class="t-r">미제출<b>' + miss.length + '곳</b></div>') + '<div class="t-b">' + (it.due ? '마감' : '기간') + '<b style="font-size:16px;margin-top:6px">' + (it.due ? md(it.due) : '-') + '</b></div></div>' +
        (miss.length ? '<p class="sm" style="margin:0 0 10px"><b>미제출:</b> ' + miss.map(function (x) { return esc(x.store); }).join(', ') + '</p>' : '') + table,
        '<button class="btn" id="rsCopy"' + (miss.length ? '' : ' disabled') + '>' + ico('copy') + '미제출 매장 복사</button><button class="btn" id="rsCsv">' + ico('down') + '엑셀로 받기</button><button class="btn pri" data-close>닫기</button>');
      $('#rsCopy').onclick = function () {
        var txt = '[' + it.title + '] 미제출 매장 (' + miss.length + '곳)\n' + miss.map(function (x) { return x.store; }).join('\n');
        (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { toast('미제출 매장 목록을 복사했습니다.'); }, function () { prompt('아래 내용을 복사해 주세요.', txt.replace(/\n/g, ', ')); });
      };
      $('#rsCsv').onclick = function () {
        var cell = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
        var head = ['매장', '상태', '제출 시각'].concat(form.map(function (q, i) { return (i + 1) + '. ' + q.q; }));
        var lines = [head.map(cell).join(',')].concat(rows.map(function (x) {
          return [x.store, x.done ? '제출' : '미제출', x.at || ''].concat(form.map(function (q, i) { return x.ans ? ansTxt(x.ans[i]) : ''; })).map(cell).join(',');
        }));
        var blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob);
        a.download = it.title.replace(/[\\/:*?"<>|]/g, '_').slice(0, 60) + '_제출현황_' + st.home.today + '.csv';
        document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      };
    });
  }

  /* 새로 만들기·수정 (지역장) */
  function editItem(it) {
    var h = st.home, isNew = !it;
    it = it || { type: '일정', title: '', body: '', start: '', due: '', link: '', form: [], target: '전체', targets: [], pub: true };
    var stores = h.stores || [], sel = it.target === '전체' || it.open ? stores.slice() : (it.targets || []).slice();
    var tmode = it.open ? 'open' : it.target === '전체' ? 'all' : 'pick';
    var qs = (it.form || []).map(function (q) { return { q: q.q, t: q.t, req: !!q.req, opts: (q.opts || []).slice() }; });
    var type = it.type, hasSubs = !isNew && isColl(it) && it.done > 0;
    var body =
      '<div class="fld">구분<div class="seg">' + [['일정', '일정 (공유만)'], ['링크', '링크 취합'], ['양식', '양식 취합']].map(function (x) {
        return '<label><input type="radio" name="etype" value="' + x[0] + '"' + (type === x[0] ? ' checked' : '') + '><span>' + x[1] + '</span></label>';
      }).join('') + '</div></div>' +
      '<p class="sm mut" id="eTypeHint" style="margin:-4px 0 6px"></p>' +
      '<label class="fld">제목<input id="eTitle" maxlength="100" value="' + esc(it.title) + '" placeholder="예) 12월 단독행사 진열 사진"></label>' +
      '<label class="fld">내용<textarea id="eBody" rows="3" maxlength="2000" placeholder="매장에 알릴 내용">' + esc(it.body) + '</textarea></label>' +
      '<div class="row2"><label class="fld">시작일 <span class="mut">(선택)</span><input type="date" id="eStart" value="' + esc(it.start) + '"></label><label class="fld">마감일 <span class="mut" id="eDueOpt">(선택)</span><input type="date" id="eDue" value="' + esc(it.due) + '"></label></div>' +
      '<label class="fld" id="eLinkW">링크 <span class="mut" id="eLinkOpt"></span><input id="eLink" type="url" inputmode="url" placeholder="https://" value="' + esc(it.link) + '"></label>' +
      '<div class="fld" id="eFormW">양식 질문' + (hasSubs ? '<p class="sm" style="color:#a15c00;margin:4px 0 0">이미 제출한 매장이 있습니다. 질문 순서를 바꾸거나 지우면 답이 어긋날 수 있으니 끝에 추가만 해 주세요.</p>' : '') + '<div id="eQs"></div><button type="button" class="btn sm" id="eAddQ">' + ico('plus') + '질문 추가</button></div>' +
      '<div class="fld">대상 매장<div class="seg">' + [['all', '전체 매장'], ['pick', '매장 고르기'], ['open', '지정 안 함']].map(function (x) {
        return '<label><input type="radio" name="etm" value="' + x[0] + '"' + (tmode === x[0] ? ' checked' : '') + '><span>' + x[1] + '</span></label>';
      }).join('') + '</div><p class="sm mut" id="eTmHint" style="margin:6px 0 0"></p>' +
      '<div id="ePickW"><span class="mut sm" id="eCnt"></span><div class="stores"><label class="all"><input type="checkbox" id="eAll"> 모두 고르기</label>' +
      stores.map(function (s, i) { return '<label><input type="checkbox" data-st="' + i + '"' + (sel.indexOf(s) >= 0 ? ' checked' : '') + '>' + esc(s) + '</label>'; }).join('') + '</div></div></div>' +
      '<label class="chk"><input type="checkbox" id="ePub"' + (it.pub !== false ? ' checked' : '') + '> 매장에 보이기 (끄면 지역장만 봅니다)</label>' +
      '<p class="err" id="eErr"></p>';
    openDlg(isNew ? '새 일정·취합' : '일정·취합 수정', body, '<button class="btn" data-close>취소</button><button class="btn pri" id="eSave">' + ico('check') + (isNew ? '등록하기' : '저장하기') + '</button>');
    var B = $('#dlgB');

    function syncType() {
      type = B.querySelector('input[name="etype"]:checked').value;
      $('#eLinkW').hidden = false; $('#eFormW').hidden = type !== '양식';
      $('#eLinkOpt').textContent = type === '링크' ? '(필수: 매장이 이 링크로 가서 작성)' : '(선택)';
      $('#eDueOpt').textContent = type === '일정' ? '(선택)' : '(필수)';
      $('#eTypeHint').textContent = type === '일정' ? '매장에 일정만 알립니다. 제출은 받지 않습니다.' : type === '링크' ? '구글 시트·폼 등 링크를 넣으면 매장이 그곳에서 작성하고 「다 했어요」를 눌러 완료합니다.' : '허브 안에서 질문을 만들고, 매장이 바로 답합니다. 결과는 엑셀로 받을 수 있습니다.';
      if (type === '양식' && !qs.length) { qs.push({ q: '', t: 'short', req: true, opts: [] }); drawQs(); }
    }
    function syncTm() {
      tmode = B.querySelector('input[name="etm"]:checked').value;
      $('#ePickW').hidden = tmode !== 'pick';
      $('#eTmHint').textContent = tmode === 'all' ? '22개 매장 모두에게 보이고, 안 낸 매장을 미제출로 셉니다.'.replace('22', String(stores.length)) : tmode === 'pick' ? '고른 매장에만 보입니다.' : '모든 매장에 보이고, 해당하는 매장만 제출합니다. 낸 매장만 집계하고 미제출은 세지 않습니다.';
    }
    function syncStores() {
      var boxes = B.querySelectorAll('[data-st]'), n = 0;
      Array.prototype.forEach.call(boxes, function (b) { if (b.checked) n++; });
      $('#eAll').checked = n === boxes.length && n > 0; $('#eAll').indeterminate = n > 0 && n < boxes.length;
      $('#eCnt').textContent = '(' + n + ' / ' + boxes.length + '곳)';
    }
    function drawQs() {
      $('#eQs').innerHTML = qs.map(function (q, i) {
        var choice = q.t === 'one' || q.t === 'multi';
        return '<div class="qb"><div class="qh"><b>질문 ' + (i + 1) + '</b><span class="sp"></span><button type="button" class="ib2" data-qa="up" data-i="' + i + '"' + (i ? '' : ' disabled') + '>위로</button><button type="button" class="ib2" data-qa="down" data-i="' + i + '"' + (i < qs.length - 1 ? '' : ' disabled') + '>아래로</button><button type="button" class="ib2" data-qa="del" data-i="' + i + '">지우기</button></div>' +
          '<div class="qrow"><input class="inp" data-qq="' + i + '" maxlength="200" placeholder="질문 내용" value="' + esc(q.q) + '"><select class="inp" data-qt="' + i + '">' + QT.map(function (t) { return '<option value="' + t[0] + '"' + (q.t === t[0] ? ' selected' : '') + '>' + t[1] + '</option>'; }).join('') + '</select></div>' +
          (choice ? '<div class="opts">' + q.opts.map(function (o, j) { return '<div class="opt"><input class="inp" data-qo="' + i + '" data-j="' + j + '" maxlength="100" placeholder="보기 ' + (j + 1) + '" value="' + esc(o) + '"><button type="button" class="ib2" data-qa="odel" data-i="' + i + '" data-j="' + j + '">빼기</button></div>'; }).join('') + '<button type="button" class="ib2" style="margin-top:6px" data-qa="oadd" data-i="' + i + '">+ 보기 추가</button></div>' : '') +
          '<label class="chk" style="margin:8px 0 0"><input type="checkbox" data-qr="' + i + '"' + (q.req ? ' checked' : '') + '> 꼭 답해야 함</label></div>';
      }).join('');
    }
    $('#eQs').addEventListener('input', function (e) {
      var t = e.target;
      if (t.dataset.qq != null) qs[+t.dataset.qq].q = t.value;
      if (t.dataset.qo != null) qs[+t.dataset.qo].opts[+t.dataset.j] = t.value;
    });
    $('#eQs').addEventListener('change', function (e) {
      var t = e.target;
      if (t.dataset.qr != null) qs[+t.dataset.qr].req = t.checked;
      if (t.dataset.qt != null) { var q = qs[+t.dataset.qt]; q.t = t.value; if ((q.t === 'one' || q.t === 'multi') && q.opts.length < 2) { while (q.opts.length < 2) q.opts.push(''); } drawQs(); }
    });
    $('#eQs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-qa]'); if (!b) return;
      var i = +b.dataset.i, a = b.dataset.qa, tmp;
      if (a === 'up' && i > 0) { tmp = qs[i - 1]; qs[i - 1] = qs[i]; qs[i] = tmp; }
      else if (a === 'down' && i < qs.length - 1) { tmp = qs[i + 1]; qs[i + 1] = qs[i]; qs[i] = tmp; }
      else if (a === 'del') { if (qs[i].q && !confirm('질문 ' + (i + 1) + '을 지울까요?')) return; qs.splice(i, 1); }
      else if (a === 'oadd') qs[i].opts.push('');
      else if (a === 'odel') qs[i].opts.splice(+b.dataset.j, 1);
      drawQs();
    });
    $('#eAddQ').onclick = function () { if (qs.length >= 30) { alert('질문은 30개까지 만들 수 있습니다.'); return; } qs.push({ q: '', t: 'short', req: false, opts: [] }); drawQs(); var x = B.querySelectorAll('[data-qq]'); if (x.length) x[x.length - 1].focus(); };
    B.querySelectorAll('input[name="etype"]').forEach(function (r) { r.onchange = syncType; });
    $('#eAll').onchange = function () { var v = $('#eAll').checked; B.querySelectorAll('[data-st]').forEach(function (b) { b.checked = v; }); syncStores(); };
    B.querySelectorAll('[data-st]').forEach(function (b) { b.onchange = syncStores; });
    B.querySelectorAll('input[name="etm"]').forEach(function (r) { r.onchange = syncTm; });
    drawQs(); syncType(); syncStores(); syncTm();

    $('#eSave').onclick = function () {
      var err = function (m) { $('#eErr').textContent = m; };
      var title = $('#eTitle').value.trim(), start = $('#eStart').value, due = $('#eDue').value, link = $('#eLink').value.trim();
      var targets = []; B.querySelectorAll('[data-st]').forEach(function (b) { if (b.checked) targets.push(stores[+b.dataset.st]); });
      if (!title) return err('제목을 적어 주세요.');
      if (start && due && start > due) return err('시작일이 마감일보다 늦습니다.');
      if (type !== '일정' && !due) return err('취합은 마감일이 있어야 합니다.');
      if (type === '링크' && !safeUrl(link)) return err('링크는 https:// 로 시작하는 주소를 넣어 주세요.');
      if (link && !safeUrl(link)) return err('링크는 https:// 로 시작하는 주소만 넣을 수 있습니다.');
      if (tmode === 'pick' && !targets.length) return err('「매장 고르기」에서 매장을 한 곳 이상 골라 주세요. 정하기 어려우면 「지정 안 함」을 고르세요.');
      var form = [];
      if (type === '양식') {
        for (var i = 0; i < qs.length; i++) {
          var q = qs[i], o = { q: q.q.trim(), t: q.t, req: q.req };
          if (!o.q) return err((i + 1) + '번 질문 내용을 적어 주세요.');
          if (q.t === 'one' || q.t === 'multi') { o.opts = q.opts.map(function (x) { return String(x).trim(); }).filter(Boolean); if (o.opts.length < 2) return err((i + 1) + '번 질문의 보기를 2개 이상 적어 주세요.'); }
          form.push(o);
        }
        if (!form.length) return err('질문을 하나 이상 만들어 주세요.');
      }
      var payload = { type: type, title: title, body: $('#eBody').value, start: start, due: due, link: link, form: form, targets: tmode === 'pick' && targets.length < stores.length ? targets : [], open: tmode === 'open', pub: $('#ePub').checked };
      if (!isNew) payload.id = it.id;
      var b = $('#eSave'); b.disabled = true; b.textContent = '저장 중…'; err('');
      api('itemSave', { item: payload }).then(function (r) {
        b.disabled = false; b.innerHTML = ico('check') + (isNew ? '등록하기' : '저장하기');
        if (!r.ok) { if (r.code !== 'AUTH') err(r.err); return; }
        closeDlg(); toast(isNew ? '등록했습니다.' : '저장했습니다.');
        if (isNew) { st.tab = 'all'; st.kind = 'all'; if (st.page !== 'sched') st.page = 'sched'; }
        reload().then(function () { if (isNew) focusItem(r.id); });
      });
    };
  }

  function delItem(it) {
    if (!it) return;
    if (!confirm('「' + it.title + '」을 지울까요?' + (isColl(it) && it.done ? '\n매장이 낸 제출 ' + it.done + '건도 함께 지워집니다. 먼저 「제출 현황」에서 엑셀로 받아 두세요.' : '') + '\n지우면 되돌릴 수 없습니다.')) return;
    api('itemDelete', { id: it.id }).then(function (r) {
      if (!r.ok) { if (r.code !== 'AUTH') alert(r.err); return; }
      toast('지웠습니다.'); reload();
    });
  }

  /* ---------- 메뉴별 도구 ---------- */
  function drawMenu(p) {
    var m = menuOf(p), items = st.home.menus.filter(function (x) { return x.menu === p; });
    $('#page').innerHTML = '<div class="ph"><div><div class="crumb">홈<span>›</span>' + m[1] + '</div><h1>' + m[1] + '</h1><p>' + esc(m[5] || '') + '</p></div></div>' +
      '<section class="card"><h2>' + ico(m[2]) + '도구와 바로가기</h2>' + (items.length ? '<div class="tools">' + items.map(function (x) { return toolCard(x, false); }).join('') + '</div>' : '<p class="empty">아직 연결된 도구가 없습니다.</p>') + '</section>';
  }

  /* ---------- 계정 관리 (지역장) ---------- */
  function drawAcct() {
    var head = '<div class="ph"><div><div class="crumb">홈<span>›</span>계정 관리</div><h1>계정 관리</h1><p>매장 계정의 비밀번호 발급·초기화와 잠금 해제</p></div></div>';
    $('#page').innerHTML = head + '<div class="card"><p class="empty">불러오는 중…</p></div>';
    api('accounts').then(function (r) {
      if (!r.ok) { if (r.code !== 'AUTH') $('#page').innerHTML = head + '<div class="hb-alert r">' + esc(r.err) + '</div>'; return; }
      var rows = r.rows, stores = rows.filter(function (x) { return x.account !== '지역장'; }), n = stores.length;
      var issued = stores.filter(function (x) { return x.issued; }).length, changed = stores.filter(function (x) { return x.issued && !x.mustChange; }).length,
        locked = rows.filter(function (x) { return x.locked; }).length, noG = rows.filter(function (x) { return !x.google; }).length;
      var kp = [['t-b', 'key', '발급', issued, '/ ' + n + '곳'], ['t-g', 'check', '본인 비밀번호로 변경', changed, '/ ' + n + '곳'], ['t-r', 'lock', '잠김', locked, '곳'], ['t-y', 'alert', '구글계정 없음', noG, '곳']];
      $('#page').innerHTML = head + (noG ? '<div class="hb-alert y">' + ico('alert') + '<span>매장정보 MASTER에 구글계정이 비어 있는 매장 ' + noG + '곳은 로그인할 수 없습니다.</span></div>' : '') +
        '<div class="grid">' + kp.map(function (x) { return '<div class="card kpi c3" style="cursor:default"><span class="ki ' + x[0] + '">' + ico(x[1]) + '</span><div><div class="kt">' + x[2] + '</div><div class="kv">' + x[3] + '<small>' + x[4] + '</small></div></div></div>'; }).join('') +
        '<section class="card c12"><div class="tblw" style="max-height:none"><table class="tbl"><thead><tr><th>계정</th><th>상태</th><th class="hide-m">마지막 로그인</th><th></th></tr></thead><tbody>' +
        rows.map(function (x) {
          var s = !x.google ? '<span class="stt r">구글계정 없음</span>' : !x.issued ? '<span class="stt w">미발급</span>' : x.locked ? '<span class="stt r">잠김</span>' : x.mustChange ? '<span class="stt w">초기 비번 사용 중</span>' : '<span class="stt ok">정상</span>';
          var btns = x.account === '지역장' ? '' : (x.locked ? '<button class="btn sm" data-unlock="' + esc(x.account) + '">잠금 해제</button> ' : '') + '<button class="btn sm" data-reset="' + esc(x.account) + '">' + (x.issued ? '초기화' : '발급') + '</button>';
          return '<tr><td>' + esc(x.account) + '</td><td>' + s + '</td><td class="hide-m mut">' + esc(x.lastLogin || '-') + '</td><td style="text-align:right;white-space:nowrap">' + btns + '</td></tr>';
        }).join('') + '</tbody></table></div><p class="hint">초기화하면 그 매장은 모든 기기에서 로그아웃되고, 새 초기 비밀번호로 다시 로그인해 바꿔야 합니다. 초기 비밀번호는 이 화면에서 한 번만 보입니다.</p></section></div>';
      $$('#page [data-reset]').forEach(function (b) {
        b.onclick = function () {
          var a = b.dataset.reset;
          if (!confirm(a + ' 비밀번호를 새로 발급할까요?\n지금 쓰는 비밀번호는 더 이상 쓸 수 없습니다.')) return;
          b.disabled = true;
          api('resetPassword', { account: a }).then(function (r) {
            b.disabled = false;
            if (!r.ok) { if (r.code !== 'AUTH') alert(r.err); return; }
            openDlg(r.account + ' 초기 비밀번호', '<div class="pwbox">' + esc(r.initial) + '</div><p class="muted sm">이 창을 닫으면 다시 볼 수 없습니다. 점장님께 직접(카톡 1:1 등) 전달해 주세요. 첫 로그인 때 새 비밀번호로 바꾸게 됩니다.</p>', undefined, drawAcct);
          });
        };
      });
      $$('#page [data-unlock]').forEach(function (b) {
        b.onclick = function () { api('unlockAccount', { account: b.dataset.unlock }).then(function (r) { if (!r.ok && r.code !== 'AUTH') alert(r.err); drawAcct(); }); };
      });
    });
  }

  /* ---------- 시작 ---------- */
  function start() {
    if (!CFG.API || /여기에/.test(CFG.API)) { show('#v-login'); step(1); $('#gbtn').innerHTML = '<p class="err">관리자 설정이 아직 끝나지 않았습니다. (서버 주소)</p>'; return; }
    if (!load(K_TOK)) return toLogin();
    show('#loading');
    api('me').then(function (r) {
      if (!r.ok) { if (r.code !== 'AUTH') toLogin(r.err); return; }
      st.me = r;
      if (r.mustChange) openChange(true); else enterApp();
    });
  }
  window.__hubTest = { editNotice: editNotice, noticeReads: noticeReads, drawHome: drawHome,  st: st, go: go, drawShell: drawShell, show: show, editItem: editItem, results: results, fillForm: fillForm, find: find };
  start();
})();
