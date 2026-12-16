/* 대경 업무 허브 1단계 화면 — 로그인(구글 + 개인 비밀번호), 홈(D-day·공지·바로가기), 메뉴, 계정 관리 */
(function () {
  'use strict';
  var CFG = window.HUB_CONFIG || {};
  var K_TOK = 'dg_hub_tok', K_KEY = 'dg_hub_key', K_REM = 'dg_hub_rem';
  var MENUS = [
    ['home', '홈', '🏠'], ['sched', '일정·취합', '🗓️'], ['sales', '매출·실적', '📊'], ['hr', '인사·근태', '👥'],
    ['stock', '재고·상품', '📦'], ['ops', '매장 운영', '🛠️'], ['lib', '자료실', '📚'], ['acct', '계정 관리', '🔑', 'admin']
  ];
  var DESC = { sched: '일정과 마감, 취합', sales: '매출 대시보드와 실적 자료', hr: '인원·평가·인사', stock: '재고와 상품, 행사', ops: '인테리어·VMD·POP', lib: '검색, 가이드, 양식' };
  var st = { idToken: '', who: null, me: null, home: null, page: 'home', lastPw: '' };

  /* ---------- 공통 ---------- */
  var $ = function (s) { return document.querySelector(s); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function safeUrl(u) { return /^https:\/\//i.test(String(u || '')) ? String(u) : ''; }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function remembered() { return ls(K_REM) === '1'; }
  function save(k, v) { ss(k, v); if (remembered()) ls(k, v); }
  function load(k) { return ss(k) || ls(k); }
  function clearAll() { [K_TOK, K_KEY].forEach(function (k) { ss(k, null); ls(k, null); }); ls(K_REM, null); ls('dg_pw', null); }
  function show(id) { ['#v-login', '#v-app', '#loading'].forEach(function (s) { $(s).hidden = s !== id; }); }

  function api(action, body) {
    var o = Object.assign({ action: action }, body || {});
    if (action !== 'who' && action !== 'login' && action !== 'config') o.token = load(K_TOK);
    return fetch(CFG.API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(o), redirect: 'follow' })
      .then(function (r) { if (!r.ok) throw new Error('net'); return r.json(); })
      .catch(function () { return { ok: false, err: '서버에 연결하지 못했습니다. 인터넷 연결을 확인하고 다시 시도해 주세요.' }; })
      .then(function (res) {
        if (res && res.code === 'AUTH') { clearAll(); toLogin('로그인이 끝났습니다. 다시 로그인해 주세요.'); }
        return res;
      });
  }

  function dialog(html) { $('#dlgBody').innerHTML = html; var d = $('#dlg'); if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
  $('#dlgClose').onclick = function () { var d = $('#dlg'); if (d.close) d.close(); else d.removeAttribute('open'); };

  /* ---------- 로그인 ---------- */
  function step(n) {
    ['#ls1', '#ls2', '#ls3'].forEach(function (s, i) { $(s).hidden = i + 1 !== n; });
    document.querySelectorAll('.steps li').forEach(function (li) {
      var s = Number(li.dataset.s); li.className = s === n ? 'on' : s < n ? 'done' : '';
    });
  }

  function toLogin(msg) {
    show('#v-login'); step(1);
    if (msg) setTimeout(function () { alertBox(msg); }, 0);
    initGoogle();
  }
  function alertBox(msg) { var p = $('#ls1 .hint'); if (p) { p.textContent = msg; p.style.color = '#c00000'; } }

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
      if (!r.ok) {
        $('#lsErr').textContent = r.err;
        if (/구글 로그인/.test(r.err || '')) toLogin(r.err);
        return;
      }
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
    var ok = { len: a.length >= 8 && a.length <= 30, mix: /[A-Za-z]/.test(a) && /[0-9]/.test(a), same: !!a && a === b };
    document.querySelectorAll('#cpRules li').forEach(function (li) { li.classList.toggle('ok', ok[li.dataset.r]); });
    return ok.len && ok.mix && ok.same;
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

  /* ---------- 본 화면 ---------- */
  function enterApp(note) {
    show('#loading');
    Promise.all([api('home'), api('dataKey')]).then(function (rs) {
      var h = rs[0], k = rs[1];
      if (!h.ok) { if (h.code !== 'AUTH') { show('#v-login'); step(1); alertBox(h.err); initGoogle(); } return; }
      st.home = h; st.me = st.me || { account: h.account, role: h.role };
      if (k.ok) save(K_KEY, k.key);    // 매출 대시보드가 암호 없이 열리도록 이 기기에만 보관
      show('#v-app'); drawShell();
      var want = (location.hash.slice(1) || 'home'); want = ({ week: 'sched', ai: 'home' })[want] || want;   // 매출 대시보드 왼쪽 메뉴에서 넘어올 때
      go(MENUS.some(function (m) { return m[0] === want && (!m[3] || h.role === 'admin'); }) ? want : 'home');
      if (note) dialog('<p>' + esc(note) + '</p>');
    });
  }

  function menus() { return MENUS.filter(function (m) { return !m[3] || st.home.role === 'admin'; }); }

  function drawShell() {
    var h = st.home;
    $('#topAcct').textContent = h.role === 'admin' ? '지역장' : h.account;
    $('#topDate').textContent = h.today + ' 기준';
    $('#side').innerHTML = '<div class="brand">DAEGYEONG <b>TOTAL HUB</b></div>' + menus().map(function (m) {
      return '<button data-p="' + m[0] + '">' + m[2] + ' ' + esc(m[1]) + '</button>';
    }).join('');
    var mob = ['home', 'sched', 'sales'].map(function (k) { return MENUS.filter(function (m) { return m[0] === k; })[0]; });
    $('#bnav').innerHTML = mob.map(function (m) { return '<button data-p="' + m[0] + '"><i>' + m[2] + '</i>' + esc(m[1]) + '</button>'; }).join('') +
      '<button data-p="more"><i>☰</i>전체 메뉴</button>';
    document.querySelectorAll('[data-p]').forEach(function (b) { b.onclick = function () { b.dataset.p === 'more' ? moreSheet() : go(b.dataset.p); }; });
  }

  function moreSheet() {
    dialog('<h3 style="margin:0 0 8px">전체 메뉴</h3>' + menus().map(function (m) {
      return '<button class="btn" style="width:100%;text-align:left;margin:4px 0" data-go="' + m[0] + '">' + m[2] + ' ' + esc(m[1]) + '</button>';
    }).join(''));
    document.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { $('#dlgClose').click(); go(b.dataset.go); }; });
  }

  function go(p) {
    st.page = p; history.replaceState(null, '', '#' + p);
    document.querySelectorAll('[data-p]').forEach(function (b) { b.classList.toggle('on', b.dataset.p === p); });
    if (p === 'home') drawHome(); else if (p === 'acct') drawAcct(); else drawMenu(p);
    window.scrollTo(0, 0);
  }

  function tagOf(d) {
    if (d.done) return ['g', '완료'];
    if (d.dday === null) return ['g', d.dueText ? '수시' : '미정'];
    if (d.dday < 0) return ['r', 'D+' + (-d.dday)];
    if (d.dday === 0) return ['r', '오늘'];
    if (d.dday <= 3) return ['y', 'D-' + d.dday];
    return ['b', 'D-' + d.dday];
  }

  function deadlineList(list, max) {
    if (!list.length) return '<p class="empty">월간 일정표에 마감일이 아직 없습니다.</p>';
    return '<ul class="dl">' + list.slice(0, max || 99).map(function (d) {
      var t = tagOf(d);
      var sub = [d.due ? d.due.slice(5).replace('-', '/') + ' 마감' : d.dueText, d.submit, d.note].filter(Boolean).map(esc).join(' · ');
      return '<li class="' + (d.done ? 'done' : '') + '"><span class="tag ' + t[0] + '">' + t[1] + '</span><div><div class="t">' + esc(d.task) + '</div><div class="s">' + sub + '</div></div></li>';
    }).join('') + '</ul>';
  }

  function salesUrl() { return 'index.html'; }

  function drawHome() {
    var h = st.home, open = h.deadlines.filter(function (d) { return !d.done; });
    var over = open.filter(function (d) { return d.dday !== null && d.dday < 0; }), today = open.filter(function (d) { return d.dday === 0; }),
      soon = open.filter(function (d) { return d.dday !== null && d.dday > 0 && d.dday <= 3; });
    var alert = over.length ? '<div class="alert r">⚠ 마감이 지난 업무 ' + over.length + '건: ' + over.map(function (d) { return esc(d.task); }).join(', ') + '</div>'
      : today.length ? '<div class="alert r">오늘 마감 ' + today.length + '건: ' + today.map(function (d) { return esc(d.task); }).join(', ') + '</div>'
      : soon.length ? '<div class="alert y">3일 안에 마감 ' + soon.length + '건이 있습니다.</div>'
      : '<div class="alert b">급한 마감이 없습니다.</div>';
    var notices = h.notices.length ? h.notices.slice(0, 5).map(function (n) {
      return '<div class="notice"><div class="t">' + (n.important ? '<span class="imp">[중요]</span> ' : '') + esc(n.title) + ' <span class="muted sm">' + esc(n.date) + (h.role === 'admin' && n.target !== '전체' ? ' · ' + esc(n.target) : '') + '</span></div>' + (n.body ? '<p>' + esc(n.body) + '</p>' : '') + '</div>';
    }).join('') : '<p class="empty">새 공지가 없습니다.</p>';
    var quick = h.menus.filter(function (m) { return m.url; }).slice(0, 6);
    $('#page').innerHTML = alert +
      '<div class="grid">' +
      '<a class="card big" href="' + salesUrl() + '"><div><b>📊 매출 대시보드 열기</b><br><span>로그인되어 있어 암호 없이 바로 열립니다</span></div><span class="go">›</span></a>' +
      '<section class="card c6"><h2>이번 달 마감 <button class="link" data-goto="sched">전체 보기</button></h2>' + deadlineList(h.deadlines, 6) + '</section>' +
      '<section class="card c6"><h2>공지</h2>' + notices + '</section>' +
      '<section class="card"><h2>자주 쓰는 바로가기</h2>' + (quick.length ? toolGrid(quick) : '<p class="empty">메뉴 탭에 주소가 채워지면 여기에 나옵니다.</p>') + '</section>' +
      '</div>';
    bindGoto();
  }

  function bindGoto() { document.querySelectorAll('[data-goto]').forEach(function (b) { b.onclick = function () { go(b.dataset.goto); }; }); }

  function toolGrid(list) {
    return '<div class="tools">' + list.map(function (m) {
      var u = m.name === '매출 대시보드' ? salesUrl() : safeUrl(m.url);
      var inner = '<b>' + esc(m.name) + (m.admin ? ' <span class="badge">관리자</span>' : '') + (u ? '' : ' <span class="badge">준비 중</span>') + '</b><span>' + esc(m.desc) + '</span>';
      return u ? '<a class="tool" href="' + esc(u) + '"' + (u === salesUrl() ? '' : ' target="_blank" rel="noopener noreferrer"') + '>' + inner + '</a>' : '<div class="tool off">' + inner + '</div>';
    }).join('') + '</div>';
  }

  function drawMenu(p) {
    var m = MENUS.filter(function (x) { return x[0] === p; })[0];
    var items = st.home.menus.filter(function (x) { return x.menu === p; });
    var extra = p === 'sched' ? '<section class="card"><h2>월간 마감 일정</h2>' + deadlineList(st.home.deadlines) + '<p class="hint">업무 네비게이션 시트 「월간 일정표」의 「이번 달 마감일」 칸을 바꾸면 5분 안에 반영됩니다. 매장별 제출 현황은 2단계(취합 기능)에서 붙습니다.</p></section>' : '';
    $('#page').innerHTML = '<h1 style="margin:0 0 4px;font-size:20px;color:#1f3864">' + m[2] + ' ' + esc(m[1]) + '</h1><p class="muted" style="margin:0 0 12px">' + esc(DESC[p] || '') + '</p>' +
      '<div class="grid">' + extra + '<section class="card"><h2>도구</h2>' + (items.length ? toolGrid(items) : '<p class="empty">아직 연결된 도구가 없습니다.</p>') + '</section></div>';
  }

  /* ---------- 계정 관리 (지역장) ---------- */
  function drawAcct() {
    $('#page').innerHTML = '<h1 style="margin:0 0 12px;font-size:20px;color:#1f3864">🔑 계정 관리</h1><div class="card"><p class="muted">불러오는 중…</p></div>';
    api('accounts').then(function (r) {
      if (!r.ok) { $('#page').innerHTML = '<div class="alert r">' + esc(r.err) + '</div>'; return; }
      var rows = r.rows, n = rows.length - 1;
      var issued = rows.filter(function (x) { return x.account !== '지역장' && x.issued; }).length,
        changed = rows.filter(function (x) { return x.account !== '지역장' && x.issued && !x.mustChange; }).length,
        noG = rows.filter(function (x) { return !x.google; }).length;
      $('#page').innerHTML = '<h1 style="margin:0 0 12px;font-size:20px;color:#1f3864">🔑 계정 관리</h1>' +
        (noG ? '<div class="alert y">매장정보 MASTER에 구글계정이 비어 있는 매장 ' + noG + '곳은 로그인할 수 없습니다.</div>' : '') +
        '<div class="grid"><div class="card c4"><h2>발급</h2><b style="font-size:22px">' + issued + '</b> / ' + n + '곳</div>' +
        '<div class="card c4"><h2>본인 비밀번호로 변경</h2><b style="font-size:22px">' + changed + '</b> / ' + n + '곳</div>' +
        '<div class="card c4"><h2>잠김</h2><b style="font-size:22px">' + rows.filter(function (x) { return x.locked; }).length + '</b>곳</div>' +
        '<section class="card"><table class="tbl"><thead><tr><th>계정</th><th>상태</th><th class="hide-m">마지막 로그인</th><th></th></tr></thead><tbody>' +
        rows.map(function (x) {
          var s = !x.google ? '<span class="st r">구글계정 없음</span>' : !x.issued ? '<span class="st w">미발급</span>' : x.locked ? '<span class="st r">잠김</span>' : x.mustChange ? '<span class="st w">초기 비번 사용 중</span>' : '<span class="st ok">정상</span>';
          var btns = x.account === '지역장' ? '' : (x.locked ? '<button class="btn sm" data-unlock="' + esc(x.account) + '">잠금 해제</button> ' : '') + '<button class="btn sm" data-reset="' + esc(x.account) + '">' + (x.issued ? '초기화' : '발급') + '</button>';
          return '<tr><td>' + esc(x.account) + '</td><td>' + s + '</td><td class="hide-m">' + esc(x.lastLogin || '-') + '</td><td style="text-align:right;white-space:nowrap">' + btns + '</td></tr>';
        }).join('') + '</tbody></table><p class="hint">초기화하면 그 매장은 모든 기기에서 로그아웃되고, 새 초기 비밀번호로 다시 로그인해 바꿔야 합니다. 초기 비밀번호는 이 화면에서 한 번만 보입니다.</p></section></div>';
      document.querySelectorAll('[data-reset]').forEach(function (b) {
        b.onclick = function () {
          var a = b.dataset.reset;
          if (!confirm(a + ' 비밀번호를 새로 발급할까요?\n지금 쓰는 비밀번호는 더 이상 쓸 수 없습니다.')) return;
          b.disabled = true;
          api('resetPassword', { account: a }).then(function (r) {
            b.disabled = false;
            if (!r.ok) { alert(r.err); return; }
            dialog('<h3 style="margin:0">' + esc(r.account) + ' 초기 비밀번호</h3><div class="pwbox">' + esc(r.initial) + '</div><p class="muted sm">이 창을 닫으면 다시 볼 수 없습니다. 점장님께 직접(카톡 1:1 등) 전달해 주세요. 첫 로그인 때 새 비밀번호로 바꾸게 됩니다.</p>');
            drawAcct();
          });
        };
      });
      document.querySelectorAll('[data-unlock]').forEach(function (b) {
        b.onclick = function () { api('unlockAccount', { account: b.dataset.unlock }).then(function (r) { if (!r.ok) alert(r.err); drawAcct(); }); };
      });
    });
  }

  /* ---------- 상단 버튼 ---------- */
  $('#btnPw').onclick = function () { st.lastPw = ''; openChange(false); };
  $('#btnOut').onclick = function () {
    if (!confirm('로그아웃할까요? 이 기기에 저장된 로그인 정보와 매출 대시보드 열쇠를 지웁니다.')) return;
    clearAll(); st = { idToken: '', who: null, me: null, home: null, page: 'home', lastPw: '' };
    if (window.google && google.accounts) google.accounts.id.disableAutoSelect();
    toLogin();
  };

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
  start();
})();
