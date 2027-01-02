/* 새 버전 자동 반영: 휴대폰이 예전 화면을 기억하고 있으면 한 번 새로 불러옴 */
(function () {
  var mine = ((document.currentScript && document.currentScript.src.match(/[?&]v=([0-9a-z]+)/)) || [])[1] || '';
  try {
    fetch('hub-ver.txt?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (v) {
      v = String(v || '').trim(); if (!v || !mine || v === mine) return;
      var k = 'hub_reload_' + v; if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1');
      location.replace(location.pathname + '?v=' + v + location.hash);
    }).catch(function () {});
  } catch (e) {}
})();
/* DAEGYEONG TOTAL HUB — 업무 허브 화면
   로그인(구글 + 개인 비밀번호) · 홈(알림·숫자 카드·오늘의 업무·취합 진행률·빠른 실행·공지·업무 허브)
   · 일정·취합(지역장 직접 등록, 링크·양식 취합, 제출 현황·내려받기) · 메뉴별 도구 · 계정 관리 */
(function () {
  'use strict';
  var CFG = window.HUB_CONFIG || {};
  var K_TOK = 'dg_hub_tok', K_KEY = 'dg_hub_key', K_REM = 'dg_hub_rem', K_NOREM = 'dg_hub_norem', K_EXP = 'dg_hub_exp', K_HOMEC = 'dg_hub_home';   // K_HOMEC: 마지막으로 받은 홈 자료 (다시 열 때 바로 보여 주기용, 로그아웃하면 지움)
  var SALES_URL = 'index.html', EMBED_URL = 'index.html?embed=1';   // 매출 화면은 허브 안에 넣어서 보여 줌

  /* ---------- 아이콘(매출 대시보드와 같은 선 아이콘) ---------- */
  var IC = {
    wrench: '<path d="M14.5 6.2a4 4 0 0 1 5.2-1.4l-2.6 2.6.4 2 2 .4 2.6-2.6a4 4 0 0 1-5.4 5.1L9.4 19.6a2 2 0 0 1-2.9-2.9l7.3-7.3a4 4 0 0 1 .7-3.2z"/>',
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
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    expand: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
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
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    clip: '<path d="M20 11.5l-7.8 7.8a5 5 0 0 1-7.1-7.1l8.3-8.3a3.3 3.3 0 0 1 4.7 4.7l-8.2 8.2a1.6 1.6 0 0 1-2.3-2.3l7.4-7.4"/>',
    img: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
    /* 2026-12-17 항목별 아이콘 */
    calu: '<rect x="3" y="5" width="13" height="14" rx="2"/><path d="M3 10h13M7 3v4M12 3v4"/><circle cx="18.5" cy="14.5" r="2.2"/><path d="M15 21a3.5 3.5 0 0 1 7 0"/>',
    badge: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 17a3.4 3.4 0 0 1 6.4 0M14.5 10h4M14.5 14h3"/>',
    clist: '<path d="M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17M11 6h9M11 12h9M11 18h9"/>',
    mega: '<path d="M4 10v4a1 1 0 0 0 1 1h2l6 4V5L7 9H5a1 1 0 0 0-1 1z"/><path d="M16.5 9a4.5 4.5 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>',
    tag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="8" cy="8" r="1.5"/>',
    stag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><path d="M11.5 9.5l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z"/>',
    clipb: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM9 11h6M9 15h4"/>',
    calev: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><circle cx="12" cy="15.5" r="1.8"/>',
    swap: '<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
    print: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
    chartl: '<path d="M4 20h16M6 17v-3M10 17v-5M14 17v-4M18 17V9"/><path d="M5 9l5-4 4 3 5-4"/>',
    hglass: '<path d="M6 3h12M6 21h12M7 3c0 6 10 6 10 9s-10 3-10 9M17 3c0 6-10 6-10 9s10 3 10 9"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    flow: '<path d="M4 6h9M8 12h11M6 18h8"/><circle cx="13" cy="6" r="1.2"/><circle cx="19" cy="12" r="1.2"/><circle cx="14" cy="18" r="1.2"/>',
    grid: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M3 14h18M9 9v12M15 9v12"/>',
    more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
    left: '<path d="M15 5l-7 7 7 7"/>',
    right: '<path d="M9 5l7 7-7 7"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M4 19a2 2 0 0 1 2-2h12v4H6a2 2 0 0 1-2-2M8 7h6"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    won: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    apps: '<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>',
    cart: '<path d="M3 4h2l2.5 11h10l2-8H6"/><circle cx="9" cy="19" r="1.5"/><circle cx="16" cy="19" r="1.5"/>',
    cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 3 9 3 12 0v-5"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'
  };
  function ico(k, cls) { return '<svg class="svi ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (IC[k] || '') + '</svg>'; }

  /* [키, 이름, 아이콘, 관리자만, 카드색, 설명] */
  var MENUS = [
    ['home', '홈', 'home'],
    ['sched', '할 일', 'clist', 0, 'g1', '일정·취합·정기 업무·내 할 일을 한곳에서'],
    ['shift', '근무현황', 'calu', 0, 'g7', '점장 근무와 매장 근무 인원'],
    ['sales', '매출·실적', 'chart', 0, 'g2', '매출 대시보드와 실적 자료'],
    ['tools', '업무 도구', 'grid', 0, 'g4', '인사·재고·매장 운영 도구를 한곳에서'],
    ['lib', '자료실', 'folder', 0, 'g8', '연출·VMD 가이드와 매장끼리 함께 쓰는 자료'],
    ['cost', '실비정산', 'won', 1, 'g1', '운행·식대를 적으면 정산 양식에 자동 기입'],
    ['acct', '계정 관리', 'key', 1, 'g6', '매장 계정 발급·초기화']
  ];
  /* 왼쪽 메뉴 색 (네이비 바탕에서 보이도록 밝은 톤, 칩 바탕은 옅게) */
  var NAVC = { home: ['#dbe4f5', 'rgba(219,228,245,.16)'], g1: ['#6b9bff', 'rgba(107,155,255,.2)'], g8: ['#34d399', 'rgba(52,211,153,.18)'], g7: ['#38bdf8', 'rgba(56,189,248,.18)'], g2: ['#a78bfa', 'rgba(167,139,250,.2)'], g3: ['#2dd4bf', 'rgba(45,212,191,.18)'], g4: ['#fbbf24', 'rgba(251,191,36,.18)'], g5: ['#fb7185', 'rgba(251,113,133,.2)'], g9: ['#d8a6ff', 'rgba(216,166,255,.2)'], g6: ['#a9b6cc', 'rgba(169,182,204,.18)'] };
  var TYPE = { '일정': ['일정', 'bd-cal', 'calev'], '링크': ['링크 취합', 'bd-link', 'link'], '양식': ['양식 취합', 'bd-form', 'clipb'], '명단': ['명단 취합', 'bd-ros', 'grid'] };
  var QT = [['short', '단답'], ['long', '장문'], ['num', '숫자'], ['one', '하나 선택'], ['multi', '여러 개 선택'], ['date', '날짜'], ['photo', '사진']];
  var st = { idToken: '', who: null, me: null, home: null, page: 'home', lastPw: '', tab: 'all', kind: 'all' };

  /* ---------- 공통 ---------- */
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* ---------- 서식 편집기 (공지·일정·취합·할 일 내용) ----------
   * 저장 모양: 보통 글자는 그대로, 서식 글자는 {{굵게 크게 빨강|글자}} 처럼 감쌉니다.
   * 단톡방 알림·구글 캘린더는 서버(Code.gs fmtPlain_)가 감싼 표시를 빼고 글자만 보냅니다. */
  var FX_W = ['굵게', '크게', '아주크게', '빨강', '파랑', '형광'];
  var FX_RE = /\{\{((?:굵게|크게|아주크게|빨강|파랑|형광)(?: (?:굵게|크게|아주크게|빨강|파랑|형광))*)\|([\s\S]*?)\}\}/g;
  var FX_C = { r: [212, 52, 43], b: [31, 86, 201], h: [255, 236, 138] };
  function fxRuns(s) {   // 글 → [{t:글자, a:{bo,sz,c,h}}]
    s = String(s == null ? '' : s); var out = [], last = 0, m; FX_RE.lastIndex = 0;
    while ((m = FX_RE.exec(s))) {
      if (m.index > last) out.push({ t: s.slice(last, m.index), a: {} });
      var w = m[1].split(' '), a = {};
      if (w.indexOf('굵게') >= 0) a.bo = 1;
      if (w.indexOf('아주크게') >= 0) a.sz = 'xl'; else if (w.indexOf('크게') >= 0) a.sz = 'l';
      if (w.indexOf('빨강') >= 0) a.c = 'r'; else if (w.indexOf('파랑') >= 0) a.c = 'b';
      if (w.indexOf('형광') >= 0) a.h = 1;
      out.push({ t: m[2], a: a }); last = FX_RE.lastIndex;
    }
    if (last < s.length) out.push({ t: s.slice(last), a: {} });
    return out;
  }
  function fxPlain(s) { return fxRuns(s).map(function (r) { return r.t; }).join(''); }
  function fxLines(s) {   // 줄 단위로 나눈 runs
    var lines = [[]];
    fxRuns(s).forEach(function (r) { r.t.split('\n').forEach(function (p, i) { if (i) lines.push([]); if (p) lines[lines.length - 1].push({ t: p, a: r.a }); }); });
    return lines;
  }
  var FX_LI = /^\s*(?:[•·▪◦※✔✓\-]|\d{1,2}[.)])\s/;
  function fxHtml(s) {   // 보기 화면용 (글자는 모두 esc)
    var lines = fxLines(String(s == null ? '' : s).replace(/\s+$/, ''));
    return lines.map(function (ln) {
      var txt = ln.map(function (r) { return r.t; }).join('');
      var inner = ln.map(function (r) {
        var c = []; if (r.a.bo) c.push('fx-bo'); if (r.a.sz) c.push('fx-' + r.a.sz); if (r.a.c) c.push('fx-' + r.a.c); if (r.a.h) c.push('fx-h');
        return c.length ? '<span class="' + c.join(' ') + '">' + esc(r.t) + '</span>' : esc(r.t);
      }).join('');
      return '<span class="fxl' + (FX_LI.test(txt) ? ' fxli' : '') + '">' + (inner || '<br>') + '</span>';
    }).join('');
  }
  function fxEdHtml(s) {   // 편집 칸 안 모양 (브라우저가 직접 만드는 모양과 같게)
    var rgb = function (k) { return 'rgb(' + FX_C[k].join(', ') + ')'; };
    var lines = fxLines(String(s == null ? '' : s).replace(/\s+$/, ''));
    return lines.map(function (ln, i) {
      var inner = ln.map(function (r) {
        var h = esc(r.t);
        if (r.a.h) h = '<span style="background-color: ' + rgb('h') + ';">' + h + '</span>';
        if (r.a.c) h = '<span style="color: ' + rgb(r.a.c) + ';">' + h + '</span>';
        if (r.a.sz) h = '<span style="font-size: ' + (r.a.sz === 'xl' ? 'x-large' : 'large') + ';">' + h + '</span>';
        if (r.a.bo) h = '<b>' + h + '</b>';
        return h;
      }).join('');
      return i ? '<div>' + (inner || '<br>') + '</div>' : (inner || (lines.length > 1 ? '<br>' : ''));
    }).join('');
  }
  function fxNear(v, k) { var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(v || ''); if (!m || m[4] === '0') return false; var c = FX_C[k]; return Math.abs(m[1] - c[0]) + Math.abs(m[2] - c[1]) + Math.abs(m[3] - c[2]) < 30; }
  function fxSz(v) {   // 글자 크기 값 → 'l' | 'xl' | ''
    v = String(v || '').trim(); if (!v) return '';
    if (/^\d$/.test(v)) return +v >= 5 ? 'xl' : +v === 4 ? 'l' : '';
    if (/xx-large|x-large|xxx-large/.test(v)) return 'xl'; if (/^large$/.test(v)) return 'l';
    var px = parseFloat(v); if (/px$/.test(v)) return px >= 21 ? 'xl' : px >= 17 ? 'l' : '';
    if (/em$/.test(v)) return px >= 1.4 ? 'xl' : px >= 1.12 ? 'l' : '';
    return '';
  }
  function fxSerialize(root, raw) {   // 편집 칸 → 저장 글
    var runs = [], cur = '';
    var push = function (t, a) { var r = runs[runs.length - 1]; if (r && JSON.stringify(r.a) === JSON.stringify(a)) r.t += t; else runs.push({ t: t, a: a }); cur += t; };
    var nl = function () { if (cur && cur.slice(-1) !== '\n') push('\n', {}); };
    var walk = function (n, a) {
      if (n.nodeType === 3) { var t = n.nodeValue.replace(/\u200b/g, '').replace(/\u00a0/g, ' '); if (t) push(t, a); return; }
      if (n.nodeType !== 1) return;
      var tg = n.tagName, b = {}; for (var k in a) b[k] = a[k];
      if (tg === 'BR') { push('\n', {}); return; }
      var blk = /^(DIV|P|LI|UL|OL|H\d|BLOCKQUOTE|PRE)$/.test(tg);
      if (blk) nl();
      if (tg === 'B' || tg === 'STRONG') b.bo = 1;
      var sty = n.style || {};
      if (/bold|[6-9]00/.test(sty.fontWeight || '')) b.bo = 1; else if (/normal|[1-4]00/.test(sty.fontWeight || '')) delete b.bo;
      var sz = tg === 'FONT' && n.getAttribute('size') ? fxSz(n.getAttribute('size')) : null; if (sty.fontSize) sz = fxSz(sty.fontSize);
      if (sz !== null) { if (sz) b.sz = sz; else delete b.sz; }
      var col = sty.color || (tg === 'FONT' ? n.getAttribute('color') : '');
      if (col) { if (/^#/.test(col)) { var x = parseInt(col.slice(1), 16); col = 'rgb(' + (x >> 16 & 255) + ',' + (x >> 8 & 255) + ',' + (x & 255) + ')'; } b.c = fxNear(col, 'r') ? 'r' : fxNear(col, 'b') ? 'b' : undefined; if (!b.c) delete b.c; }
      var bg = sty.backgroundColor; if (bg) { if (fxNear(bg, 'h')) b.h = 1; else delete b.h; }
      for (var c = n.firstChild; c; c = c.nextSibling) walk(c, b);
      if (blk) nl();
    };
    for (var c = root.firstChild; c; c = c.nextSibling) walk(c, {});
    var out = '';
    runs.forEach(function (r) {
      r.t.split('\n').forEach(function (p, i) {
        if (i) out += '\n'; if (!p) return;
        var w = []; if (r.a.bo) w.push('굵게'); if (r.a.sz) w.push(r.a.sz === 'xl' ? '아주크게' : '크게'); if (r.a.c) w.push(r.a.c === 'r' ? '빨강' : '파랑'); if (r.a.h) w.push('형광');
        out += w.length && p.trim() ? '{{' + w.join(' ') + '|' + p.replace(/\}\}/g, '}\u200b}') + '}}' : p;
      });
    });
    return raw ? out : out.replace(/[ \t]+$/gm, '').replace(/\s+$/, '');
  }
  var FX_BTN = [['bo', '<b>굵게</b>', '굵게'], ['l', '<span style="font-size:16px">크게</span>', '글자 크게'], ['xl', '<span style="font-size:19px;font-weight:800">아주 크게</span>', '글자 아주 크게'], '|',
    ['r', '<i class="fxdot r"></i>빨강', '빨간 글자'], ['b', '<i class="fxdot b"></i>파랑', '파란 글자'], ['h', '<i class="fxdot h"></i>형광펜', '노란 형광펜'], '|',
    ['ul', '• 글머리', '글머리 기호'], ['ol', '1. 번호', '번호 매기기'], ['clr', '서식 지우기', '고른 글자 서식 지우기']];
  function fxField(label, id, val, rows, max, ph) {   // label 은 HTML (이미 esc 된 것)
    return '<div class="fld">' + label + '<div class="fxw" data-fxw="' + id + '"><div class="fxbar" role="toolbar" aria-label="글자 서식">' +
      FX_BTN.map(function (b) { return b === '|' ? '<span class="fxsep"></span>' : '<button type="button" class="fxbt" data-fx="' + b[0] + '" title="' + b[2] + '" aria-label="' + b[2] + '" aria-pressed="false">' + b[1] + '</button>'; }).join('') +
      '</div><div id="' + id + '" class="fxed' + (fxPlain(val).trim() ? '' : ' isemp') + '" contenteditable="true" role="textbox" aria-multiline="true" spellcheck="false" data-max="' + max + '" data-ph="' + esc(ph || '') + '" style="min-height:' + (rows * 1.6 + 1.6).toFixed(1) + 'em">' + fxEdHtml(val) + '</div>' +
      '<div class="fxft"><span>글자를 드래그해 고른 뒤 버튼을 누르세요</span><span class="fxcnt"></span></div></div></div>';
  }
  function fxVal(sel) { var el = typeof sel === 'string' ? $(sel) : sel; return el ? fxSerialize(el) : ''; }
  function fxOk(sel) {   // 저장 전 길이 확인
    var el = $(sel), v = fxVal(el), max = +(el && el.dataset.max || 0);
    if (max && v.length > max) { toast('내용이 너무 깁니다. 서식 포함 ' + v.length + '자 / 최대 ' + max + '자예요. 글자나 서식을 줄여 주세요.'); return false; }
    return true;
  }
  var fxRange = null;
  function fxEdOf(n) { while (n && n.nodeType !== 1) n = n.parentNode; return n && n.closest ? n.closest('.fxed') : null; }
  function fxSync(ed) {   // 버튼 눌림 표시 · 빈 칸 안내 · 글자 수
    if (!ed) return;
    var w = ed.closest('.fxw'), empty = !ed.textContent.replace(/\u200b/g, '').trim(); ed.classList.toggle('isemp', empty);
    var cnt = w.querySelector('.fxcnt'), max = +ed.dataset.max, n = fxSerialize(ed).length;
    if (cnt) { cnt.textContent = n > max * 0.8 ? n + ' / ' + max + '자' : ''; cnt.classList.toggle('over', n > max); }
    var s = window.getSelection(); if (!s.rangeCount || fxEdOf(s.anchorNode) !== ed) return;
    var q = function (c) { try { return document.queryCommandValue(c); } catch (e) { return ''; } };
    var on = { bo: false, l: false, xl: false, r: false, b: false, h: false };
    try { on.bo = document.queryCommandState('bold'); } catch (e) { }
    var z = fxSz(q('fontSize')); on.l = z === 'l'; on.xl = z === 'xl';
    var fc = q('foreColor'); on.r = fxNear(fc, 'r'); on.b = fxNear(fc, 'b');
    on.h = fxNear(q('hiliteColor'), 'h') || fxNear(q('backColor'), 'h');
    w.querySelectorAll('[data-fx]').forEach(function (b) { if (b.dataset.fx in on) b.setAttribute('aria-pressed', on[b.dataset.fx] ? 'true' : 'false'); });
  }
  function fxLineStart(ed) {   // 커서가 있는 줄의 처음 글자 (글머리 확인용)
    var s = window.getSelection(); if (!s.rangeCount) return '';
    var r = s.getRangeAt(0).cloneRange(), pre = document.createRange(); pre.selectNodeContents(ed); pre.setEnd(r.startContainer, r.startOffset);
    var div = document.createElement('div'); div.appendChild(pre.cloneContents());
    var t = fxSerialize(div, true); return fxPlain(t.slice(t.lastIndexOf('\n') + 1));
  }
  function fxCmd(ed, k) {
    ed.focus();
    var s = window.getSelection();
    if (fxRange && fxEdOf(fxRange.startContainer) === ed && (!s.rangeCount || fxEdOf(s.anchorNode) !== ed)) { s.removeAllRanges(); s.addRange(fxRange); }
    var ex = function (c, v) { try { document.execCommand(c, false, v); } catch (e) { } };
    ex('styleWithCSS', true);
    var pressed = function () { var b = ed.closest('.fxw').querySelector('[data-fx="' + k + '"]'); return b && b.getAttribute('aria-pressed') === 'true'; };
    var base = getComputedStyle(ed).color;
    if (k === 'bo') ex('bold');
    else if (k === 'l' || k === 'xl') ex('fontSize', pressed() ? '3' : (k === 'xl' ? '5' : '4'));
    else if (k === 'r' || k === 'b') ex('foreColor', pressed() ? base : 'rgb(' + FX_C[k].join(', ') + ')');
    else if (k === 'h') { var v = pressed() ? 'transparent' : 'rgb(' + FX_C.h.join(', ') + ')'; if (!document.queryCommandSupported || document.queryCommandSupported('hiliteColor')) ex('hiliteColor', v); else ex('backColor', v); }
    else if (k === 'clr') { ex('removeFormat'); ex('fontSize', '3'); ex('foreColor', base); }
    else if (k === 'ul' || k === 'ol') {
      if (s.rangeCount) s.collapseToStart();
      var head = fxLineStart(ed), m = /^\s*(•|\d{1,2}\.)\s/.exec(head), i;
      if (s.modify) for (i = 0; i < head.length; i++) s.modify('move', 'backward', 'character');   // 그 줄 맨 앞으로
      if (m) { if (s.modify) { for (i = 0; i < m[0].length; i++) s.modify('extend', 'forward', 'character'); ex('delete'); } }   // 이미 있으면 빼기
      else ex('insertText', k === 'ul' ? '• ' : '1. ');
    }
    fxSync(ed);
  }
  (function fxWire() {
    document.addEventListener('mousedown', function (e) { if (e.target.closest && e.target.closest('.fxbt')) e.preventDefault(); });   // 버튼을 눌러도 고른 글자가 풀리지 않게
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.fxbt'); if (!b) return;
      var w = b.closest('.fxw'), ed = w && w.querySelector('.fxed'); if (ed) fxCmd(ed, b.dataset.fx);
    });
    document.addEventListener('selectionchange', function () {
      var s = window.getSelection(); if (!s.rangeCount) return; var ed = fxEdOf(s.anchorNode);
      if (ed) { fxRange = s.getRangeAt(0).cloneRange(); fxSync(ed); }
    });
    document.addEventListener('input', function (e) { if (e.target.classList && e.target.classList.contains('fxed')) fxSync(e.target); });
    document.addEventListener('paste', function (e) {   // 붙여 넣기는 글자만 (다른 곳의 글꼴·색이 섞이지 않게)
      var ed = fxEdOf(e.target); if (!ed) return; e.preventDefault();
      var t = (e.clipboardData || window.clipboardData).getData('text/plain') || '';
      try { document.execCommand('insertText', false, t.replace(/\r\n?/g, '\n')); } catch (x) { }
    });
    document.addEventListener('keydown', function (e) {
      var ed = fxEdOf(e.target); if (!ed || e.isComposing || e.keyCode === 229) return;
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && /^[bB]$/.test(e.key)) { e.preventDefault(); fxCmd(ed, 'bo'); return; }
      if (e.key !== 'Enter' || e.shiftKey || e.ctrlKey || e.metaKey) return;
      var head = fxLineStart(ed), m = /^(\s*)(•|\d{1,2}\.)\s(.*)$/.exec(head); if (!m) return;   // 글머리 줄에서 Enter → 다음 줄에도 이어서
      e.preventDefault();
      var s = window.getSelection();
      if (!m[3].trim() && s.isCollapsed) { if (s.modify) { for (var i = 0; i < m[1].length + m[2].length + 1; i++) s.modify('extend', 'backward', 'character'); document.execCommand('delete'); } return; }   // 빈 글머리 줄 → 글머리 끝
      var nx = m[2] === '•' ? '•' : (parseInt(m[2], 10) + 1) + '.';
      document.execCommand('insertParagraph'); document.execCommand('insertText', false, m[1] + nx + ' ');
    });
  })();
  function safeUrl(u) { if (u === '#card' || u === '#wear' || u === '#fix' || u === '#rec' || u === '#mgmt') return u; return /^https:\/\/\S+$/i.test(String(u || '')) ? String(u) : ''; }
  /* 점장 화면으로 보기 (2026-12-31, 지역장): 고른 매장을 이 탭에만 기억하고, 서버에 viewAs를 붙여 그 매장의 자료를 받음. 보기만 되고 저장은 화면과 서버가 모두 막음 */
  var VIEW = ''; try { VIEW = sessionStorage.getItem('dg_view') || ''; } catch (e) { /* 없음 */ }
  window.DG_VIEW = VIEW; if (VIEW) history.scrollRestoration = 'manual';   // 띠 높이만큼 밀려 열리지 않게
  var VIEW_ACT = { home: 1, dataKey: 1, attList: 1, attFile: 1, vaultList: 1, vaultFile: 1, vmd: 1, masterGet: 1, noticeFile: 1, formPhoto: 1, shiftGet: 1, holList: 1, findList: 1, fixGet: 1, wearGet: 1, wearLook: 1, rosterGet: 1, regAuto: 1, itemAuto: 1, goalGet: 1, kpiGet: 1, toolStatus: 1, cmList: 1 };   // Code.gs VIEW_ACT와 같게
  var VIEW_MSG = { cardOpen: '관리자 카드는 점장 비밀번호로만 열려서 여기서는 볼 수 없습니다.', toolPass: '이 도구는 따로 로그인하는 화면이라 점장 화면으로 볼 수 없습니다.' };
  function viewStop(a) { toast(VIEW_MSG[a] || '점장 화면으로 보는 중에는 저장되지 않습니다.'); }
  function viewSet(store) {
    try {
      if (store) { sessionStorage.setItem('dg_view', store); if (!VIEW) sessionStorage.setItem('dg_viewL', JSON.stringify(pickStores())); }
      else { sessionStorage.removeItem('dg_view'); sessionStorage.removeItem('dg_viewL'); }
    } catch (e) { toast('이 브라우저에서는 쓸 수 없습니다.'); return; }
    dlgTouched = false; history.replaceState(null, '', location.pathname + '#home'); history.scrollRestoration = 'manual'; location.reload();
  }
  function viewOff() { VIEW = window.DG_VIEW = ''; try { sessionStorage.removeItem('dg_view'); sessionStorage.removeItem('dg_viewL'); } catch (e) { /* 없음 */ } viewBar(); }
  function viewBar() {
    var b = $('#vwbar'); document.body.classList.toggle('viewing', !!VIEW);
    if (!VIEW) { if (b) b.remove(); return; } if (b) return;
    var L = []; try { L = JSON.parse(sessionStorage.getItem('dg_viewL') || '[]'); } catch (e) { /* 없음 */ } if (L.indexOf(VIEW) < 0) L.unshift(VIEW);
    b = document.createElement('div'); b.id = 'vwbar'; b.setAttribute('role', 'status');
    b.innerHTML = '<b>점장 화면 보는 중</b><label><span class="vh">매장 바꾸기</span><select aria-label="매장 바꾸기">' + L.map(function (x) { return '<option' + (x === VIEW ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select></label><small>보기만 됩니다</small><button type="button">돌아가기</button>';
    $('#v-app').insertBefore(b, $('#v-app').firstChild);
    b.querySelector('select').onchange = function () { viewSet(this.value); }; b.querySelector('button').onclick = function () { viewSet(''); };
  }
  function viewDlg() {
    openDlg('점장 화면으로 보기', '<p class="hint">매장을 누르면 그 점장이 보는 화면으로 바뀝니다. 보기만 되고 매장 기록은 바뀌지 않습니다.</p><div class="vwl">' + pickStores().map(function (x) { return '<button type="button" data-vw="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div><p class="hint">점장이 「나만 보기」로 올린 자료, 개인 할 일, 관리자 카드는 보이지 않습니다.</p>', false);
    $$('#dlgB [data-vw]').forEach(function (b) { b.onclick = function () { if (leaveOk()) viewSet(b.dataset.vw); }; });
  }
  function ss(k, v) { if (VIEW && v !== undefined) return null; try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function ls(k, v) { if (VIEW && v !== undefined) return null; try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function remembered() { return ls(K_REM) === '1'; }
  function save(k, v) { ss(k, v); if (remembered()) ls(k, v); }
  function load(k) { return ss(k) || ls(k); }
  function clearAll() { if (VIEW) viewOff(); [K_TOK, K_KEY, K_EXP, K_HOMEC, 'dg_rec'].forEach(function (k) { ss(k, null); ls(k, null); }); ls(K_REM, null); ls('dg_pw', null); CS = null; recP = null; st.recD = null; st.recTry = 0; st.fix = null; st.fixAt = 0; }
  function show(id) { ['#v-login', '#v-app', '#loading'].forEach(function (s) { $(s).hidden = s !== id; }); }
  function isAdmin() { return st.home && st.home.role === 'admin'; }
  function toast(msg) {
    var t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, Math.max(2600, Math.min(6000, String(msg).length * 90)));   // 긴 안내는 읽을 시간만큼 더 보임
  }

  /* 「되돌리기」가 붙은 알림 (2026-12-24): 되살릴 수 있는 동작은 확인 창 대신 이것을 씀. 8초 동안 보이고, 손·마우스·초점이 가 있으면 기다림. 한 번에 하나만 */
  function toastUndo(msg, undo) {
    var old = $('#undoT'); if (old) old.remove();
    var t = document.createElement('div'), tm, hold = false; t.id = 'undoT'; t.className = 'toast tundo'; t.setAttribute('role', 'status');
    t.innerHTML = '<span>' + esc(msg) + '</span><button type="button">되돌리기</button>'; document.body.appendChild(t);
    var arm = function () { clearTimeout(tm); if (!hold) tm = setTimeout(function () { t.remove(); }, 8000); };
    ['mouseenter', 'focusin'].forEach(function (k) { t.addEventListener(k, function () { hold = true; arm(); }); });
    ['mouseleave', 'focusout'].forEach(function (k) { t.addEventListener(k, function () { hold = false; arm(); }); });
    t.querySelector('button').onclick = function () { var b = this; b.textContent = '되돌리는 중…'; hold = true; arm(); undo(b, function () { t.remove(); }); };
    arm();
  }

  /* 누른 단추의 저장 상태 (2026-12-24): 저장·삭제를 누르면 그 단추가 「저장 중…」으로 바뀌고, 실패하면 바로 아래에 이유와 「다시 시도」를 보여 줌.
     화면마다 따로 적지 않고 api()가 알아서 붙임. 여기서 실패를 보여 줬으면 res.shown = true → 각 화면의 알림(told)은 건너뜀 */
  var hotB = null;
  var HOT_NO = { noticeRead: 1, attUpload: 1, noticeUpload: 1, formUpload: 1 };          // 단추와 상관없이 뒤에서 하는 일
  var HOT_REDRAW = { regDone: 1, regStep: 1, myDone: 1, attSet: 1, login: 1, changePassword: 1, forgotPassword: 1 };  // 화면을 되돌리며 따로 알려 주는 일(또는 이미 자기 자리에 보여 주는 일)
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button'); hotB = b || null;
    if (b && b._sayErr) { b._sayErr.remove(); b._sayErr = null; }
    setTimeout(function () { if (hotB === b && !(b && b._hot)) hotB = null; }, 0);
  }, true);
  function told(r) { return r.code === 'AUTH' || !!r.shown; }
  function hotOn(action) {
    var b = hotB, o; if (!b || !b.isConnected || HOT_NO[action] || b.closest('#undoT,#retry')) return null;
    if (b._hot) { b._hot.act = action; b._hot.n++; return b._hot; }   // 한 번 눌러 서버에 두 번 이어 보내는 경우(첨부 → 저장): 표시를 이어 감
    o = b._hot = { b: b, act: action, n: 1, w: b.style.minWidth };
    if (b.classList.contains('btn') && !/중…/.test(b.textContent)) {
      o.html = b.innerHTML; o.dis = b.disabled; b.style.minWidth = b.getBoundingClientRect().width + 'px';
      b.textContent = o.txt = /Del(ete)?$/.test(action) ? '지우는 중…' : (action === 'submit' || action === 'cmAdd') ? '보내는 중…' : '저장 중…';
      b.disabled = true;
    }
    b.setAttribute('aria-busy', 'true'); return o;
  }
  function hotOff(o, res) {
    var b = o.b, me = o.n, end = function () {
      if (b._hot !== o || o.n !== me) return;
      b._hot = null; b.removeAttribute('aria-busy'); if (hotB === b) hotB = null;
      if (o.html !== undefined) { b.style.minWidth = o.w; if (b.textContent === o.txt) b.innerHTML = o.html; b.disabled = false; }
    };
    if (res && res.ok) { hotB = b; setTimeout(end, 0); if (b._ok && /^(submit|itemClose|itemDelete)$/.test(o.act)) b._ok(); return; }
    end();
    if (!res || res.code === 'AUTH' || HOT_REDRAW[o.act] || !(b.classList.contains('btn') || b.closest('.tdr')) || !b.isConnected || !b.offsetWidth) return;
    $$('.sverr').forEach(function (x) { x.remove(); });   // 한 번에 하나만
    var d = document.createElement('div'), foot = b.closest('#dlgF'); d.className = 'sverr'; d.setAttribute('role', 'alert');
    d.innerHTML = ico('alert') + '<span>' + esc(oldServer(res)) + '</span>' + (res.net && !res.late ? '<button type="button" class="btn sm">다시 시도</button>' : '');
    if (foot) foot.insertBefore(d, foot.firstChild);
    else if (b.closest('.tdr')) b.closest('.tdr').appendChild(d);
    else { var hb = b.closest('.imore') || b, p = hb.parentElement; if (hb !== b) hb.open = false;   // ⋯ 메뉴는 접어서 안내를 가리지 않게
      (/flex|grid/.test(getComputedStyle(p).display) && !p.classList.contains('card') ? p : hb).insertAdjacentElement('afterend', d); }
    b._sayErr = d; res.shown = true;
    var again = d.querySelector('button'); if (again) again.onclick = function () { d.remove(); b._sayErr = null; b.click(); };
    if (!foot) { var ud = $('#undoT'); if (ud) ud.remove(); d.scrollIntoView({ block: 'center' }); }   // 아래 메뉴·앞선 알림에 가리지 않게
  }

  /* 서버 요청 (2026-12-23): 읽기는 25초, 저장·파일은 2분까지만 기다림. 읽기가 안 되면 아래쪽에 「다시 시도」 줄을 보여 줌 */
  var READS = { home: 1, kpiGet: 1, dataKey: 1, toolPass: 1, attList: 1, myList: 1, shiftGet: 1, shiftMonth: 1, toolStatus: 1, masterGet: 1, vmd: 1, vaultList: 1, accounts: 1, holList: 1, itemResults: 1, autoProbe: 1, itemAuto: 1, noticeReads: 1, cmList: 1, goalGet: 1, costGet: 1 };
  var FILES = { attFile: 1, noticeFile: 1, formPhoto: 1, vaultFile: 1, promoPreview: 1, menuGuide: 1 };   // 읽기지만 오래 걸릴 수 있음
  function api(action, body, quiet) {
    var o = Object.assign({ action: action }, body || {}), read = !!READS[action];
    if (VIEW && action === 'myList') return Promise.resolve({ ok: true, list: [], today: st.home ? st.home.today : '' });   // 점장의 개인 할 일은 보지 않음
    if (VIEW && !VIEW_ACT[action]) { if (action !== 'noticeRead') viewStop(action); return Promise.resolve({ ok: false, code: 'VIEW', shown: true, err: '점장 화면으로 보는 중에는 저장되지 않습니다.' }); }
    if (VIEW) o.viewAs = VIEW;
    var hot = !read && (!FILES[action] || (action === 'menuGuide' && 'guide' in o)) ? hotOn(action) : null;
    if (action !== 'who' && action !== 'login' && action !== 'config') o.token = load(K_TOK);
    var ac = window.AbortController ? new AbortController() : null, late = false;
    var tm = setTimeout(function () { late = true; if (ac) ac.abort(); }, read ? 25000 : 120000);
    return fetch(CFG.API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(o), redirect: 'follow', signal: ac ? ac.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error('net'); return r.json(); })
      .catch(function () {
        return { ok: false, net: true, late: late, err: late ? (read ? '서버 응답이 늦어 멈췄습니다. 다시 시도해 주세요.' : '서버 응답이 늦습니다. 저장됐을 수도 있으니, 다시 누르기 전에 목록에서 확인해 주세요.') : '서버에 연결하지 못했습니다. 인터넷 연결을 확인하고 다시 시도해 주세요.' };
      })
      .then(function (res) {
        clearTimeout(tm);
        if (res && res.code === 'AUTH') { closeDlg(); clearAll(); toLogin('로그인이 끝났습니다. 다시 로그인해 주세요.'); }
        if (hot) hotOff(hot, res);
        if (res && res.net && read && !quiet) retryBar(res.err);
        else if (res && res.ok && read) retryBar('');
        if (res && res.ok && !read && !FILES[action]) { PC = {}; if (!/Upload$/.test(action)) dlgTouched = false; }
        return res;
      });
  }
  document.addEventListener('click', function (e) {   // ⓘ 를 누르면 설명이 바로 아래에 펼쳐짐 (휴대폰은 마우스를 올릴 수 없어서)
    var b = e.target.closest && e.target.closest('.phint[data-tip]'); if (!b) return;
    var ph = b.closest('.ph'), old = ph && ph.nextElementSibling;
    if (old && old.classList.contains('phtip')) { old.remove(); b.setAttribute('aria-expanded', 'false'); return; }
    var d = document.createElement('p'); d.className = 'phtip'; d.textContent = b.dataset.tip; if (ph) ph.after(d); b.setAttribute('aria-expanded', 'true');
  });
  function retryBar(msg) {
    var b = $('#retry'); if (!msg) { if (b) b.remove(); return; }
    if ($('#v-app').hidden) return;
    if (!b) { b = document.createElement('div'); b.id = 'retry'; b.setAttribute('role', 'alert'); document.body.appendChild(b); }
    b.innerHTML = '<span>' + esc(msg) + '</span><button class="btn sm pri">다시 시도</button>';
    b.querySelector('button').onclick = function () { b.remove(); st.tools = null; st.shHome = null; if (st.my && st.my.err) st.my = null; if (document.querySelector('dialog[open]') || shiftDirty()) reload(true); else go(st.page, true); };
  }
  /* 화면 자료 보관 (2026-12-23): 근무현황·매장 정보·계정을 다시 열면 지난 내용을 바로 보여 주고, 뒤에서 받은 새 내용이 다르면 바꿈. 무엇이든 저장하면 모두 비움 */
  var PC = {};
  function apiC(key, action, body, cb) {
    var c = PC[key], me = PC;
    if (c) { cb(JSON.parse(c.s), true); if (Date.now() - c.at < 15000) return; }
    api(action, body, !!c).then(function (r) {
      if (!r.ok) { if (!c || r.code) cb(r); return; }
      var t = JSON.stringify(r), same = c && c.s === t; if (me === PC) PC[key] = { at: Date.now(), s: t };
      if (!same) cb(r, false);
    });
  }

  function skel(n) { var h = ''; for (var i = 0; i < (n || 4); i++) h += '<i></i>'; return '<div class="skl" role="status" aria-label="불러오는 중">' + h + '</div>'; }

  /* 날짜 */
  function dt(ymd) { var p = String(ymd || '').split('-'); return p.length === 3 ? new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])) : null; }
  function ymdOf(d) { return d.toISOString().slice(0, 10); }
  function addDays(ymd, n) { var d = dt(ymd); d.setUTCDate(d.getUTCDate() + n); return ymdOf(d); }
  function md(ymd) { if (!ymd) return ''; var d = dt(ymd); return (d.getUTCMonth() + 1) + '/' + d.getUTCDate() + '(' + '일월화수목금토'.charAt(d.getUTCDay()) + ')'; }
  function weekRange(today) { var d = dt(today), w = (d.getUTCDay() + 6) % 7; return [addDays(today, -w), addDays(today, 6 - w)]; }

  /* ---------- 대화상자 ---------- */
  var dlgOnClose = null, dlgTouched = false, backing = false;
  function openDlg(title, body, foot, onClose) {
    $('#dlg').classList.remove('vbig'); $('#dlg').style.width = ''; $('#dlg').style.height = '';
    $('#dlgT').textContent = title; $('#dlgB').innerHTML = body; $('#dlgF').innerHTML = foot || '<button class="btn" data-close>닫기</button>';
    $('#dlgF').hidden = foot === false; dlgOnClose = onClose || null; dlgTouched = false;
    var d = $('#dlg'); if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
    dlgPush();
    $$('#dlg [data-close]').forEach(function (b) { b.onclick = askClose; });
    $('#dlgB').scrollTop = 0;
  }
  function closeDlg() { dlgTouched = false; var d = $('#dlg'); if (d.open) { if (d.close) d.close(); else d.removeAttribute('open'); } }
  /* 적던 내용이 있으면 닫기 전에 물어봄 (×·취소·휴대폰 뒤로가기) */
  function dlgDirty() { var e = st && st.sh && st.sh.ed; return dlgTouched || !!(e && e.dirty && e.root && $('#dlgB').contains(e.root)); }
  function askClose() {
    if (dlgDirty() && !confirm('저장하지 않은 내용이 있습니다. 닫을까요?')) return false;
    var e = st.sh && st.sh.ed; if (e && e.root && $('#dlgB').contains(e.root)) e.dirty = false;
    closeDlg(); return true;
  }
  var touch = function (e) { var t = e.target; if (t && t.type !== 'search' && !t.closest('.vseg')) dlgTouched = true; };
  $('#dlgB').addEventListener('input', touch); $('#dlgB').addEventListener('change', touch);
  $('#dlgX').onclick = askClose;
  $('#dlg').addEventListener('cancel', function (e) { e.preventDefault(); });   // Esc로 닫히지 않게 (작성 중인 내용 보호)
  $('#dlg').addEventListener('close', function () { if ($('#dlg').open) return; var f = dlgOnClose; dlgOnClose = null; if (f) f(); });
  if (history.state && history.state.dlg) history.replaceState(null, '', location.hash || '#home');
  /* 휴대폰 뒤로가기 (2026-12-23): 창이 열려 있으면 창만 닫고, 아니면 직전 화면으로 */
  function dlgPush() { if (!(history.state && history.state.dlg)) history.pushState({ dlg: 1 }, '', location.hash || '#home'); }
  document.addEventListener('close', function () { if (!document.querySelector('dialog[open]') && history.state && history.state.dlg) { backing = true; history.back(); } }, true);
  window.addEventListener('popstate', function () {
    if (!st.home || $('#v-app').hidden) return;
    var open = Array.prototype.slice.call(document.querySelectorAll('dialog[open]')), top = open[open.length - 1];
    if (backing) { backing = false; if (top) dlgPush(); return; }
    if (top) {
      if (top.id === 'dlg') { if (!askClose()) dlgPush(); }
      else { if (top.close) top.close(); else top.remove(); if (open.length > 1) dlgPush(); }
      return;
    }
    var p = fromHash(); if (p === st.page) return;
    if (!leaveOk()) { history.pushState(null, '', '#' + st.page); return; }
    go(p, false, true);
  });
  /* 저장 안 한 근무 입력·적던 메모가 있으면 화면을 옮기기 전에 물어봄 */
  function shiftDirty() { var e = st && st.sh && st.sh.ed; return !!(e && e.dirty && e.root && document.body.contains(e.root)); }
  function leaveOk() {
    if (mgDirty()) mgEd().blur();   // 관리지표: 적던 칸을 저장하고 넘어감
    var s1 = shiftDirty();
    if (cdDirty()) { if (!confirm('제출하지 않은 관리자 카드 내용이 있습니다. 제출하지 않고 넘어갈까요?')) return false; CD = null; return true; }
    if (!s1) return true;
    if (!confirm('저장하지 않은 근무 내용이 있습니다. 저장하지 않고 넘어갈까요?')) return false;
    st.sh.ed.dirty = false; return true;
  }
  window.addEventListener('beforeunload', function (e) { if (shiftDirty() || cdDirty() || mgDirty() || ($('#dlg').open && dlgDirty())) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- 로그인 ---------- */
  function step(n) {
    pwHide();
    ['#ls1', '#ls2', '#ls3'].forEach(function (s, i) { $(s).hidden = i + 1 !== n; });
    $$('.steps li').forEach(function (li) { var s = Number(li.dataset.s); li.className = s === n ? 'on' : s < n ? 'done' : ''; });
  }
  function toLogin(msg) { show('#v-login'); step(1); if (msg) setTimeout(function () { alertBox(msg); }, 0); initGoogle(); }
  function alertBox(msg) { var p = $('#ls1Hint'); p.textContent = msg; p.style.color = '#d4342b'; }

  /* 비밀번호 보기·숨기기 (2026-12-24): 칸을 다시 열거나 보낼 때는 저절로 가림 */
  function pwShow(b, on) {
    var i = $('#' + b.dataset.pwv); i.type = on ? 'text' : 'password'; b.textContent = on ? '숨기기' : '보기';
    b.setAttribute('aria-label', i.getAttribute('aria-label') + (on ? ' 숨기기' : ' 보기'));
  }
  function pwHide() { $$('[data-pwv]').forEach(function (b) { pwShow(b, false); }); }
  $$('[data-pwv]').forEach(function (b) { b.onclick = function () { var i = $('#' + b.dataset.pwv); pwShow(b, i.type === 'password'); i.focus(); }; });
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
      $('#lsForgot').hidden = !r.reset; $('#lsAskBoss').hidden = !!r.reset;   // 새 서버에서만 스스로 새로 정하기
      $('#lsRemember').checked = ls(K_NOREM) !== '1';   // 처음부터 체크 (2026-12-24). 이 기기에서 한 번 풀고 로그인했으면 계속 풀린 채로
      step(2); $('#lsPw').value = ''; $('#lsPw').focus();
    });
  }
  $('#otherAcct').onclick = function () { st.idToken = ''; if (window.google && google.accounts) google.accounts.id.disableAutoSelect(); toLogin(); };
  function signedIn(r, rem) {
    ls(K_NOREM, rem ? null : '1');
    if (rem) ls(K_REM, '1'); else { ls(K_REM, null); ls(K_TOK, null); ls(K_KEY, null); }
    save(K_TOK, r.token);
    st.me = { account: r.account, role: r.role, mustChange: r.mustChange };
  }
  $('#ls2').onsubmit = function (e) {
    e.preventDefault();
    var pw = $('#lsPw').value, rem = $('#lsRemember').checked, b = $('#lsGo');
    if (!pw) return;
    pwHide();
    b.disabled = true; b.textContent = '확인 중…'; $('#lsErr').textContent = '';
    api('login', { idToken: st.idToken, password: pw, remember: rem }).then(function (r) {
      b.disabled = false; b.textContent = '로그인';
      if (!r.ok) { $('#lsErr').textContent = r.err; if (/구글 로그인/.test(r.err || '')) toLogin(r.err); return; }
      signedIn(r, rem);
      if (r.mustChange) { st.lastPw = pw; openChange(true); } else enterApp();
    });
  };

  /* 비밀번호를 잊은 매장: 구글 확인만으로 새로 정하고 바로 들어감. 관리자 카드는 지역장이 확인할 때까지 잠김 (2026-12-29) */
  $('#lsForgot').onclick = function () { st.forgot = true; openChange(false); };

  /* ---------- 비밀번호 바꾸기 ---------- */
  function openChange(forced) {
    show('#v-login'); step(3);
    var fg = !!st.forgot && !forced; if (!fg) st.forgot = false;
    $('#fgNote').hidden = !fg; $('#cpGo').textContent = fg ? '새로 정하고 들어가기' : '비밀번호 바꾸기';
    $('#ls3Msg').textContent = fg ? st.who.account + ' · 구글 계정을 확인했습니다. 새 비밀번호를 정해 주세요.' : forced ? '처음 받은 비밀번호는 바로 바꿔야 합니다. 본인만 아는 비밀번호로 정해 주세요.' : '새 비밀번호를 정해 주세요.';
    $('#curWrap').hidden = fg || (forced && !!st.lastPw);
    $('#cpCancel').hidden = forced;
    ['#cpCur', '#cpNew', '#cpNew2'].forEach(function (s) { $(s).value = ''; });
    $('#cpErr').textContent = ''; checkRules();
    (fg || (forced && st.lastPw) ? $('#cpNew') : $('#cpCur')).focus();
  }
  function checkRules() {
    var a = $('#cpNew').value, b = $('#cpNew2').value;
    var ok = { len: a.length >= 6 && a.length <= 30 && !/\s/.test(a), same: !!a && a === b };
    $$('#cpRules li').forEach(function (li) { li.classList.toggle('ok', ok[li.dataset.r]); });
    return ok.len && ok.same;
  }
  $('#cpNew').oninput = checkRules; $('#cpNew2').oninput = checkRules;
  $('#cpCancel').onclick = function () { if (st.forgot) { st.forgot = false; step(2); $('#lsPw').focus(); return; } enterApp(); };
  $('#ls3').onsubmit = function (e) {
    e.preventDefault();
    if (!checkRules()) { $('#cpErr').textContent = '위 조건을 모두 맞춰 주세요.'; return; }
    var cur = $('#curWrap').hidden ? st.lastPw : $('#cpCur').value, b = $('#cpGo');
    pwHide(); b.disabled = true; b.textContent = '바꾸는 중…'; $('#cpErr').textContent = '';
    if (st.forgot) {
      var rem = $('#lsRemember').checked;
      api('forgotPassword', { idToken: st.idToken, newPassword: $('#cpNew').value, remember: rem }).then(function (r) {
        b.disabled = false; b.textContent = '새로 정하고 들어가기';
        if (!r.ok) { if (/구글 로그인/.test(r.err || '')) { st.forgot = false; toLogin(r.err); } else $('#cpErr').textContent = r.err; return; }
        st.forgot = false; signedIn(r, rem); enterApp('비밀번호를 새로 정했습니다. 다른 기기에서는 다시 로그인해야 합니다.');
      });
      return;
    }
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
    closeDlg(); clearAll(); CD = null; cdPass = ''; st = { idToken: '', who: null, me: null, home: null, page: 'home', lastPw: '', tab: 'all', kind: 'all' };
    if (window.google && google.accounts) google.accounts.id.disableAutoSelect();
    toLogin();
  }

  /* ---------- 본 화면 ---------- */
  /* 다시 열 때 바로 보여 주기 (2026-12-23): 마지막 홈 자료를 이 기기에 두었다가, 같은 날 다시 열면 기다리지 않고 먼저 그려 놓고
   * 뒤에서 최신 자료를 받아 바꿈. 날짜가 바뀌면 D-day가 틀어지므로 쓰지 않음. 보관 방식은 로그인 정보와 같음(로그인 유지 안 하면 그 창에서만). */
  function kstToday() { return new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10); }
  function homeIn(h) { h.items = h.items || []; splitPromo(h); splitNotices(h); h.menus = cleanMenus(h.menus); h.sites = h.menus.filter(function (m) { return m.menu === 'site' && safeUrl(m.url); }); h.menus = h.menus.filter(function (m) { return m.menu !== 'site'; }); h.menus.forEach(function (m) { if (m.card) m.url = '#card'; });
    var wr = (Array.isArray(h.reg) ? h.reg : []).filter(isWear); if (h.wear) { wr.forEach(function (r) { r.wear = h.wear; r.link = '#wear'; }); h.menus = h.menus.filter(function (m) { return !WEAR_RE.test(m.name); }); }
    if (h.rec && h.rec.list) {   // 매출 경신: 예전 시트 바로가기 자리를 허브 화면으로 바꾸고, 시트 주소는 화면 안에서 씀
      h.recUrl = (h.menus.filter(function (m) { return REC_RE.test(m.name); })[0] || {}).url || ''; h.menus = h.menus.filter(function (m) { return !REC_RE.test(m.name); });
      (Array.isArray(h.reg) ? h.reg : []).forEach(function (r) { if (r.when !== REG_HQ && REC_RE.test(r.title)) r.link = '#rec'; });
    }
    if (h.mg && h.role !== 'admin') (Array.isArray(h.reg) ? h.reg : []).forEach(function (r) { if (!r.mg && r.when !== REG_HQ && /관리\s*지표/.test(r.title)) { r.mg = { ym: '', st: '' }; r.link = '#mgmt'; delete r.mine; r.note = ''; } });   // 아직 안 연 달: 예전 시트로 보내지 않고 준비 중으로
    if (h.mg) { h.menus = h.menus.filter(function (m) { return !/관리\s*지표/.test(m.name); }); h.menus.push({ menu: 'ops', name: '월 관리지표', desc: h.role === 'admin' ? '매장 작성 현황·고치기·월 마감' : '이번 달 우리 매장 관리지표 작성·보기', url: '#mgmt', order: 400, guide: '' }); }
    if (h.fix) h.menus.push({ menu: 'ops', name: h.role === 'admin' ? '매장 수선 현황' : '우리 매장 수선 현황', desc: '수선 보낸 신발이 어디까지 됐는지 보기', url: '#fix', order: 500, guide: '' });
    st.home = h;
    window.DG_STORE = h.role === 'admin' ? '대경지역' : h.account || ''; }   // 매출 화면이 처음 보여 줄 매장 (app.js myStore)
  var REC_RE = /매출\s*경신/;
  var WEAR_RE = /^의류\s*구매\s*대장/; function isWear(r) { return r.when !== REG_HQ && WEAR_RE.test(r.title); }
  function homeKeep(h) { try { save(K_HOMEC, JSON.stringify(h)); } catch (e) { /* 저장 공간이 모자라면 그냥 넘어감 */ } }
  function homeCached() {
    if (VIEW) return null; var raw = load(K_HOMEC); if (!raw) return null;
    try { var h = JSON.parse(raw); return h && h.ok && h.today === kstToday() ? h : null; } catch (e) { return null; }
  }
  function syncTag(on, txt) { var t = $('#tbDate'); if (!t) return; t.parentNode.classList.toggle('sync', on === 1); t.parentNode.classList.toggle('old', on === 2); document.body.classList.toggle('hub-sync', on === 1); if (txt) t.textContent = txt; }   // 휴대폰은 날짜 칩이 숨겨져 있어 맨 위 얇은 줄로도 표시
  function typing() { var a = document.activeElement; return !!a && a !== document.body && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable); }
  function enterApp(note) {
    var fast = st.fast && !$('#v-app').hidden; st.fast = false;   // 비밀번호 변경 화면 등으로 넘어갔으면 평소처럼
    if (!fast) show('#loading');
    var keyIn = function (k) {   // 매출 대시보드가 따로 로그인 없이 열리도록 이 기기에만 보관 (허브 로그인과 같은 기간만 유효)
      if (k.ok && k.key) { save(K_KEY, k.key); save(K_EXP, String(Date.now() + (remembered() ? 30 * 864e5 : 12 * 36e5))); return ''; }
      return k.code === 'AUTH' ? '' : '매출 대시보드 열쇠를 받지 못했습니다. ' + (k.err || '') + ' 지역장에게 알려 주세요.';
    };
    homeAt = Date.now();
    api('home', {}, true).then(function (h) {   // 서버에 한 번만 물어봄 (2026-12-23: 로그인 확인·매출 열쇠를 홈 자료와 함께 받음)
      if (VIEW && (h.ok ? h.role !== 'store' : !h.net && h.code !== 'AUTH')) {   // 서버가 예전 버전이거나 매장을 찾지 못하면 지역장 화면으로
        var vm = h.ok ? '점장 화면 보기는 서버(Code.gs)를 새로 배포해야 쓸 수 있습니다.' : h.err; viewOff(); enterApp(vm); return;
      }
      if (!h.ok) {
        if (h.code === 'AUTH') return;
        if (h.code === 'MUST' || /먼저 비밀번호를 바꿔/.test(h.err || '')) { st.me = st.me || {}; st.me.mustChange = true; openChange(true); return; }
        if (fast) { syncTag(2, '최신 내용을 못 받음 · 지난 내용'); retryBar('최신 내용을 못 받아 지난번 내용을 보여 드리고 있습니다.'); $('#retry button').onclick = function () { $('#retry').remove(); st.fast = true; syncTag(1, '최신 내용 확인 중…'); enterApp(note); }; return; }
        if (h.net && load(K_TOK)) { show('#loading'); var L = $('#loading'); L.innerHTML = '<p>' + esc(h.err) + '</p><button class="btn pri">다시 시도</button>'; L.querySelector('button').onclick = function () { L.innerHTML = '<div class="spin"></div>불러오는 중…'; enterApp(note); }; return; }
        show('#v-login'); step(1); alertBox(h.err); initGoogle(); return;
      }
      if (h.key) note = keyIn({ ok: true, key: h.key }) || note;
      else api('dataKey').then(function (k) { var m = keyIn(k); if (m) toast(m); });   // 서버가 예전 버전이면 열쇠만 뒤에서 따로 받음
      delete h.key; homeKeep(h); homeIn(h); st.me = { account: h.account, role: h.role, mustChange: false }; loadAttAll(); passFromLink();
      if (fast) {   // 먼저 그려 둔 화면을 최신 자료로 바꿈 (보던 화면 유지, 글을 쓰는 중이면 화면은 그대로 두고 다음 이동 때 반영)
        syncTag(0); drawShell();
        if (!document.body.classList.contains('in-sales') && !typing()) go(st.page, true);
        if (note) toast(note); return;
      }
      show('#v-app'); drawShell();
      go('home');
      if (note) toast(note);
    });
  }
  /* ---------- 로그인 통합: 허브 로그인으로 도구 바로 열기 (2026-12-26) ----------
     서버 메뉴에 pass 표시가 있는 도구는 누를 때 3분짜리 1회용 입장권을 받아 붙여 연다. 도구 쪽은 Hub.gs가 허브 서버에 물어 확인 */
  function passKey(u) {
    var b = String(u || '').split('?')[0], m = b && ((st.home || {}).menus || []).filter(function (x) { return x.pass && String(x.url).split('?')[0] === b; })[0];
    return m ? m.pass : '';
  }
  var passBusy = 0;
  function passOpen(k, url, same) {
    if (VIEW) { viewStop('toolPass'); return; }
    if (passBusy > Date.now() - 1500) return; passBusy = Date.now();   // 두 번 눌러도 창은 하나
    var w = same ? window : window.open('', '_blank');   // 누른 순간 창을 먼저 열어야 막히지 않음
    if (w && !same) try {
      w.opener = null; w.document.title = '여는 중…';
      w.document.body.innerHTML = '<p style="font:600 17px/1.6 sans-serif;text-align:center;margin-top:38vh;color:#34383F">도구를 여는 중입니다…</p>';
    } catch (e) { /* 창 안에 글을 못 써도 여는 데는 지장 없음 */ }
    if (same) toast('도구를 여는 중입니다…');
    api('toolPass', { tool: k }, true).then(function (r) {
      if (!r.ok) {
        if (w && !same) try { w.close(); } catch (e) { /* 이미 닫힘 */ }
        if (r.code !== 'AUTH') toast('도구를 열지 못했습니다. ' + (r.err || '') + ' 다시 눌러 주세요.');
        return;
      }
      var to = url.split('?')[0] + '?t=' + r.ticket;
      if (w) { w.location.replace(to); return; }
      openDlg('도구 열기', '<p>브라우저가 새 창을 막았습니다. 아래 단추를 눌러 열어 주세요.</p>', '<a class="btn pri" href="' + esc(to) + '" target="_blank" rel="noopener noreferrer" data-passgo>열기</a>');
      $('#dlgF [data-passgo]').onclick = function () { setTimeout(closeDlg, 0); };
    });
  }
  /** 도구 주소로 바로 들어온 사람이 「허브로 가기」를 누르면 hub.html?open=eval 로 옴 → 로그인만 되면 그 도구로 이어 줌 */
  function passFromLink() {
    var k = new URLSearchParams(location.search).get('open'); if (!k) return;
    history.replaceState(history.state, '', location.pathname + location.hash);   // 뒤로 오면 허브에 머물게
    var m = (st.home.menus || []).filter(function (x) { return x.pass === k; })[0];
    if (m) passOpen(k, m.url, true);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="https://script.google.com/"]'); if (!a || a.hasAttribute('data-passgo')) return;
    var k = passKey(a.href); if (k) { e.preventDefault(); passOpen(k, a.href); }
  });

  var homeAt = 0;
  function reload(quiet) {
    homeAt = Date.now();
    return api('home', {}, quiet).then(function (h) {
      if (!h.ok) { if (!told(h) && !quiet) toast(h.err); return; }
      delete h.key; homeKeep(h); homeIn(h); drawChrome();
      if (!quiet) go(st.page, true);
      else if (!typing() && !document.querySelector('dialog[open]') && !$('#nstack.open') && (st.page === 'home' || (st.page === 'sched' && !$('#page details[open]')))) { st.my = null; go(st.page, true); }
      loadAttAll();
    });
  }
  /* 켜 둔 허브 자동 갱신 (2026-12-23): 5분 넘게 지난 뒤 다시 보면, 또는 계속 켜 두면 10분마다. 적는 중이거나 창이 열려 있으면 화면은 그대로 두고 숫자만 바꿈 */
  function autoFresh(gap) { if (!st.home || $('#v-app').hidden || document.hidden || !homeAt || Date.now() - homeAt < gap) return; st.shHome = null; reload(true); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) autoFresh(3e5); });
  setInterval(function () { autoFresh(6e5); }, 6e4);
  function fromHash() {
    var want = location.hash.slice(1) || 'home';
    if (SUBM[want]) st.tlTo = want; if (want === 'vmd') st.libC = 'vmd';
    want = PGO[want] || want;   // 예전 주소와 매출 대시보드 왼쪽 메뉴에서 넘어올 때
    return want === 'card' || (want === 'wear' && st.home && st.home.wear) || (want === 'fix' && st.home && st.home.fix) || (want === 'rec' && st.home && st.home.rec) || (want === 'mgmt' && st.home && st.home.mg) || menus().some(function (m) { return m[0] === want; }) ? want : 'home';
  }
  /* 일정·취합: 휴대폰 ↔ PC 폭이 바뀌면 보기(주간 띠 ↔ 흐름·달력)를 다시 그림 */
  (function () { var mq = window.matchMedia('(max-width:700px)'), f = function () { if (st.home && st.page === 'shift' && !shiftDirty() && st.sh && st.sh.view !== 'month') drawShift(); };
    if (mq.addEventListener) mq.addEventListener('change', f); else if (mq.addListener) mq.addListener(f); })();
  window.addEventListener('hashchange', function () { if (st.home && !$('#v-app').hidden) { var p = fromHash(); if (p !== st.page) { if (!leaveOk()) { history.replaceState(null, '', '#' + st.page); return; } go(p, false, true); } } });

  /* 문 닫은 매장 (서버 STORE_END: 마지막 영업일). 그 다음 날부터 고르는 목록·미입력 수에서 뺌. 이미 골라 둔 건에서는 보임 */
  function goneOn(s, d) { var e = ((st.home || {}).ended || {})[s]; return !!e && d > e; }
  function pickStores(sel) { return (st.home.stores || []).filter(function (x) { return !goneOn(x, st.home.today) || (sel || []).indexOf(x) >= 0; }); }
  function menus() { return MENUS.filter(function (m) { return !m[3] || isAdmin(); }); }
  /* 예전 메뉴 이름(허브 시트 「메뉴」 A열·즐겨찾기·주소)은 그대로 씀 → 합친 화면의 그 자리로 (2026-12-29) */
  var SUBM = { hr: ['hr', '인사·근태', 'badge', 0, 'g3'], stock: ['stock', '재고·상품', 'box', 0, 'g4'], ops: ['ops', '매장 운영', 'store', 0, 'g5'] };
  var PGO = { my: 'sched', week: 'sched', hr: 'tools', stock: 'tools', ops: 'tools', vmd: 'lib', vault: 'lib', ai: 'home' };
  function menuOf(k) { return SUBM[k] ||  MENUS.filter(function (m) { return m[0] === k; })[0]; }

  /* 숫자 계산 */
  function phase(it) {
    if (it.closed) return 'past';
    if (it.due && it.dday !== null && it.dday < 0) return 'past';
    if (it.start && it.startIn !== null && it.startIn > 0) return 'soon';
    return 'now';
  }
  function isColl(it) { return it.type !== '일정'; }
  function myDone(it) { return !!(it.mine && it.mine.done); }
  function myNone(it) { return !!(it.mine && it.mine.none); }   // 해당없음으로 제출 (제출로 셈)
  function noneOk(it) { return !!it.noneOk && !isOpen(it) && !it.closed; }   // 해당없음 버튼: 새 서버 + 대상 지정한 취합만
  function isOpen(it) { return !!it.open; }   // 대상 지정 안 함: 낸 매장만 집계, 미제출 없음
  function missing(it) { return isOpen(it) ? 0 : Math.max(0, (it.total || 0) - (it.done || 0)); }
  /* 지역장이 아직 챙길 것: 일정, 대상 지정 안 한 취합(완료하기 전까지), 미제출 매장이 남은 취합 */
  function pendA(it) { return !it.closed && (!isColl(it) || isOpen(it) || missing(it) > 0); }
  function subTxt(it) { return isOpen(it) ? '제출 ' + (it.done || 0) + '곳 · 완료하기 전' : '미제출 ' + missing(it) + '곳 / ' + it.total + '곳'; }
  function dLabel(n) { return n === 0 ? '오늘' : n === 1 ? '내일' : n > 0 ? n + '일 남음' : (-n) + '일 지남'; }   // 남은 날을 글자로 (D+3 → 3일 지남)
  function dOf(it) { return it.due ? it.dday : it.start ? it.startIn : null; }
  /* 마감 색 3단계: 급함 r(지남·오늘·내일) / 가까움 y(2~5일 남음) / 여유 gn(6일 이상) · 날짜 없음 g */
  function urgCls(n) { return n === null || n === undefined ? 'g' : n <= 1 ? 'r' : n <= 5 ? 'y' : 'gn'; }
  function uc(c) { return c === 'r' || c === 'y' || c === 'gn' ? ' u-' + c : ''; }   // 카드 배경 색 (완료·제출·마감 없음은 색 없음)
  function inWeek(it, w) { var a = it.start || it.due, b = it.due || it.start; if (!a) return false; return a <= w[1] && b >= w[0]; }

  function phaseIn(it) { return !(it.start && it.startIn !== null && it.startIn > 0); }   // 시작 전이 아닌 것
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
    /* 이번 달 제출 (2026-12-24): 마감이 이번 달인 우리 매장 취합. 지역장이 완료 처리한 것도 셈. 해당 매장만 내는 취합은 냈을 때만 셈 */
    var ym = h.today.slice(0, 7), month = items.filter(function (it) { return isColl(it) && phaseIn(it) && (it.due ? it.due.slice(0, 7) === ym : !it.closed) && (!isOpen(it) || myDone(it)); });
    var opt = colls.filter(function (it) { return phase(it) === 'now' && isOpen(it) && !myDone(it); });   // 해당 매장만 내는 취합 중 아직 안 낸 것
    return { mine: month, sent: month.filter(myDone).length, todo: todo, urgent: urgent, opt: opt, week: week };
  }
  function alerts() {   // 종 알림 목록
    var h = st.home, s = stats();
    if (isAdmin()) return s.over.concat(s.soon.filter(isColl)).slice(0, 8);
    return s.urgent.slice(0, 8);
  }

  function tagOf(it) {   // [색, D-day 글자]
    if (it.closed) return ['ok', '✓ 완료'];
    if (!isAdmin() && isColl(it) && myDone(it)) return ['ok', myNone(it) ? '✓ 해당없음' : '✓ 제출'];
    if (isAdmin() && isColl(it) && !isOpen(it) && it.total && missing(it) === 0) return ['ok', '✓ 모두 제출'];
    var n = dOf(it);
    if (n === null) return ['g', '상시'];
    if (!it.due && n < 0) return ['g', dLabel(n)];   // 마감일 없이 시작일만 지난 일정: 마감이 아니라 색 없음
    return [urgCls(n), dLabel(n)];
  }
  function ctag(it) { return '<span class="tag ' + TYPE[it.type][1] + '">' + TYPE[it.type][0] + '</span>'; }   // 머리글 앞 분류 태그 (종류마다 색 고정 · 급함은 D-day 글자로만)
  /* 챙길 것: 마감 D-2 이내이거나 지났는데 아직 다 안 낸 취합 (지역장: 미제출 매장 남음 / 매장: 내가 안 냄) */
  function careOf(it) { return !it.closed && isColl(it) && !isOpen(it) && (isAdmin() ? missing(it) > 0 : !myDone(it)) && it.dday !== null && it.dday <= 2 && phase(it) !== 'soon'; }
  function phs(t) { return t ? '<button type="button" class="phint" data-tip="' + esc(t) + '" title="' + esc(t) + '" aria-label="이 화면 설명">' + ico('info') + '</button>' : ''; }   // 제목 옆 ⓘ — 설명은 마우스를 올리면
  function ddTxt(it) { var t = tagOf(it); return '<b class="dd ' + t[0] + '">' + esc(t[1]) + '</b>'; }      // D-day
  function ddChip(it) { var t = tagOf(it); return '<span class="chp c-' + t[0] + '">' + (t[0] === 'ok' ? '' : ico('cal')) + esc(t[1]) + '</span>'; }   // 카드용 날짜 칩 (색은 칩에만) 글자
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
    var nm = isAdmin() ? '지역장' : st.home.account; viewBar();
    $('#av').textContent = isAdmin() ? '지' : nm.replace(/^[A-Z]+\s*/, '').charAt(0) || '점';
    $('#meNm').textContent = nm;
    $('#sbfoot').innerHTML = (safeUrl(st.home.folder) ? '<a class="sb-i" href="' + esc(st.home.folder) + '" target="_blank" rel="noopener noreferrer">' + ico('folder') + '<span>업무 메인 폴더</span></a>' : '') +
      '<a class="sb-i" href="' + pptUrl(HUB_PPT) + '" target="_blank" rel="noopener noreferrer">' + ico('file') + '<span>허브 사용안내</span></a><button class="sb-i" data-act="upd">' + ico('clock') + '<span>업데이트 내역</span></button><button class="sb-i" data-act="pw">' + ico('lock') + '<span>비밀번호 변경</span></button><button class="sb-i" data-act="out">' + ico('out') + '<span>로그아웃</span></button>';
    drawChrome();
    bindActs(document.querySelector('.sb'));
  }
  function drawChrome() {
    var h = st.home, s = stats(), n = isAdmin() ? s.live.length : s.todo.length, al = alerts();
    $('#siteBtn').innerHTML = ico('apps') + '<b>사이트</b>'; $('#siteBtn').hidden = !(st.home.sites || []).length;
    $('#tbDate').textContent = h.today.slice(5).replace('-', '월 ') + '일 (' + h.weekday + ') 기준';
    $('#sbnav').innerHTML = menus().map(function (m) {
      var c = m[0] === 'sched' && n ? '<span class="cnt">' + n + '</span>' : '';
      var mc = NAVC[m[4]] || NAVC.home;
      return '<button class="sb-i" data-p="' + m[0] + '" style="--mc:' + mc[0] + ';--mcb:' + mc[1] + '"><span class="sbk">' + ico(m[2]) + '</span><span>' + m[1] + '</span>' + c + '</button>';
    }).join('');
    $('#mbar').innerHTML = '<button class="mb-i" data-p="home">' + ico('home') + '<span>홈</span></button>' +
      '<button class="mb-i" data-p="sched">' + ico('clist') + '<span>할 일</span>' + (n ? '<span class="cnt">' + n + '</span>' : '') + '</button>' +
      '<button class="mb-i" data-p="sales">' + ico('chart') + '<span>매출</span></button>' +
      '<button class="mb-i" data-p="shift">' + ico('calu') + '<span>근무</span></button>' +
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
        var a = b.dataset.act; if (VIEW && (a === 'pw' || a === 'out')) { toast('「돌아가기」를 누른 뒤에 할 수 있습니다.'); return; }
        if (a === 'pw') changePw(); else if (a === 'upd') updDlg(); else if (a === 'out') logout(); else if (a === 'more') moreSheet(); else if (a === 'view') viewDlg();
        else if (a === 'new') editItem(null); else if (a === 'promo') promoDlg(); else if (a === 'regnew') regEdit(null); else if (a === 'go') { closeDlg(); go(b.dataset.to); }
      };
    });
  }
  /* 프로모션 일정 불러오기 (지역장): 최근 「프로모션 내용」 시트 → 미리보기 → 고른 것만 일정으로 */
  function promoDlg() {
    openDlg('프로모션 불러오기', '<p class="hint">드라이브에서 가장 최근의 프로모션 파일을 읽고 있습니다…</p>', false);
    api('promoPreview', {}).then(function (r) {
      if (!r.ok) { if (!told(r)) $('#dlgB').innerHTML = '<p class="hb-alert r">' + esc(r.err) + '</p>'; $('#dlgF').hidden = false; $('#dlgF').innerHTML = '<button class="btn" data-close>닫기</button>'; $$('#dlg [data-close]').forEach(function (b) { b.onclick = askClose; }); return; }
      var lab = { 'new': ['새 행사', 'b'], changed: ['기간 바뀜', 'y'], more: ['내용 추가', 'b'], same: ['이미 있음', 'n'] };
      var rows = r.list.map(function (x, i) {
        var l = lab[x.state];
        return '<label class="prw ' + x.state + '"><input type="checkbox" data-pk="' + esc(x.kind + '|' + x.title) + '"' + (x.state === 'same' ? ' disabled' : ' checked') + '>' +
          '<span class="prk ' + (x.kind === '스팟' ? 's' : '') + '">' + esc(x.kind) + '</span><b>' + esc(x.title) + '</b>' +
          '<span class="prd">' + md(x.start) + ' ~ ' + md(x.due) + (x.state === 'changed' ? ' <s>' + md(x.oldStart) + ' ~ ' + md(x.oldDue) + '</s>' : '') + '</span>' +
          '<i class="prs ' + l[1] + '">' + l[0] + '</i></label>';
      }).join('');
      var todo = r.list.filter(function (x) { return x.state !== 'same'; }).length;
      $('#dlgB').innerHTML = '<p class="hint">읽은 파일: <b>' + esc(r.file) + '</b><br>체크한 행사만 일정(모든 매장)으로 넣습니다. 이미 있는 행사는 기간과 행사 내용만 고칩니다.</p>' +
        (r.list.length ? '<div class="prl">' + rows + '</div>' : '<p class="empty">파일의 report 탭에서 "(정규) 12/11 ~ 12/31 …" 같은 줄을 찾지 못했습니다.</p>');
      $('#dlgF').hidden = false;
      $('#dlgF').innerHTML = '<button class="btn" data-close>닫기</button>' + (todo ? '<button class="btn pri" id="prGo">' + ico('check') + '일정에 넣기</button>' : '');
      $$('#dlg [data-close]').forEach(function (b) { b.onclick = askClose; });
      var go = $('#prGo'); if (!go) return;
      go.onclick = function () {
        var picks = Array.prototype.map.call($('#dlgB').querySelectorAll('[data-pk]:checked'), function (c) { return c.dataset.pk; });
        if (!picks.length) { toast('넣을 행사를 골라 주세요.'); return; }
        go.disabled = true;
        api('promoImport', { fileId: r.fileId, picks: picks }).then(function (q) {
          go.disabled = false;
          if (!q.ok) { if (!told(q)) alert(q.err); return; }
          closeDlg(); toast(q.n ? '프로모션 ' + q.n + '건을 일정에 넣었습니다.' : '바뀐 것이 없습니다.'); reload();
        });
      };
    });
  }
  function moreSheet() {
    var h = st.home;
    openDlg('전체 메뉴', '<div class="tools">' + menus().map(function (m) {
      var inner = '<span class="ki ' + (m[4] ? m[4] + ' kic' : 't-b') + '">' + ico(m[2]) + '</span><div><b>' + m[1] + '</b><span>' + esc(m[5] || '처음 화면') + '</span></div>';
      return m[0] === 'sales' ? '<a class="tool" href="' + SALES_URL + '">' + inner + '</a>' : '<a class="tool" href="#' + m[0] + '" data-act="go" data-to="' + m[0] + '">' + inner + '</a>';
    }).join('') + (safeUrl(h.folder) ? '<a class="tool" href="' + esc(h.folder) + '" target="_blank" rel="noopener noreferrer"><span class="ki t-y">' + ico('folder') + '</span><div><b>업무 메인 폴더</b><span>가이드·양식·자료 (구글 드라이브)</span></div></a>' : '') +
      '<a class="tool" href="' + pptUrl(HUB_PPT) + '" target="_blank" rel="noopener noreferrer"><span class="ki t-b">' + ico('file') + '</span><div><b>허브 사용안내</b><span>공지·취합·근무 적는 법 (슬라이드)</span></div></a>' +
      '<a class="tool" href="#" data-act="upd"><span class="ki t-b">' + ico('clock') + '</span><div><b>업데이트 내역</b><span>도구의 자료 날짜와 바뀐 내용</span></div></a>' +
      '<a class="tool" href="#" data-act="pw"><span class="ki t-g">' + ico('lock') + '</span><div><b>비밀번호 변경</b><span>내 개인 비밀번호 바꾸기</span></div></a>' +
      '<a class="tool" href="#" data-act="out"><span class="ki t-r">' + ico('out') + '</span><div><b>로그아웃</b><span>이 기기의 로그인 지우기</span></div></a></div>');
    bindActs($('#dlgB'));
  }

  /* 상단 알림·내 계정 */
  function togglePop(id) {
    ['#bellPop', '#mePop', '#sitePop'].forEach(function (p) { if (p !== id) $(p).hidden = true; });
    var el = $(id); el.hidden = !el.hidden;
    if (!el.hidden) id === '#bellPop' ? drawBell() : id === '#sitePop' ? drawSites() : drawMe();
    $('#siteBtn').setAttribute('aria-expanded', !$('#sitePop').hidden);
  }
  /* 다크 모드: 기기마다 따로 기억 (이 브라우저에만 저장) */
  var SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20 14.6A8.2 8.2 0 0 1 9.4 4a8.4 8.4 0 1 0 10.6 10.6z"/></svg>';
  function themePaint() {
    var on = document.documentElement.classList.contains('dk'), b = $('#themeBtn');
    if (b) { b.setAttribute('aria-checked', on ? 'true' : 'false'); b.title = on ? '다크 모드 끄기' : '다크 모드 켜기'; b.firstChild.innerHTML = on ? MOON : SUN; }
    var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = on ? '#120f0c' : '#0f2552';
  }
  function themeSet(on) {
    var R = document.documentElement;
    R.classList.add('dk-anim'); R.classList.toggle('dk', on);
    try { localStorage.setItem('hubTheme', on ? 'dark' : 'light'); } catch (e) {}
    themePaint(); setTimeout(function () { R.classList.remove('dk-anim'); }, 320);
  }
  if ($('#themeBtn')) { $('#themeBtn').onclick = function () { themeSet(!document.documentElement.classList.contains('dk')); }; themePaint(); }
  $('#bell').onclick = function (e) { e.stopPropagation(); togglePop('#bellPop'); };
  $('#siteBtn').onclick = function (e) { e.stopPropagation(); togglePop('#sitePop'); };
  $('#me').onclick = function (e) { e.stopPropagation(); togglePop('#mePop'); };
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.pop')) { $('#bellPop').hidden = true; $('#mePop').hidden = true; $('#sitePop').hidden = true; $('#siteBtn').setAttribute('aria-expanded', 'false'); }
    if (!e.target.closest('#tbSearch')) { $('#sres').hidden = true; $('#tbSearch').classList.remove('open'); }
  });
  function drawBell() {
    var al = alerts();
    $('#bellPop').innerHTML = '<h4>알림</h4>' + (al.length ? al.map(function (it) {
      var t = tagOf(it);
      return '<div class="pi' + uc(t[0]) + '" data-item="' + esc(it.id) + '"><span class="tag ' + t[0] + '">' + t[1] + '</span><div><b>' + esc(it.title) + '</b><div class="sm muted">' + (isAdmin() ? subTxt(it) : '아직 제출하지 않았어요') + '</div></div></div>';
    }).join('') : '<p class="empty">급한 알림이 없습니다.</p>');
    $$('#bellPop [data-item]').forEach(function (d) { d.onclick = function () { $('#bellPop').hidden = true; focusItem(d.dataset.item); }; });
  }
  /* 자주 가는 사이트 (2026-12-29): 허브 시트 「메뉴」 탭에서 메뉴가 「사이트」인 줄. 주소는 로그인한 뒤 서버에서만 받음 — 이 공개 파일에 적지 말 것 */
  var SITE_IC = [[/ARS/i, 'box'], [/이솔|ERP/i, 'chart'], [/챗/, 'chat'], [/온라인몰/, 'cart'], [/수선/, 'wrench'], [/LMS|교육/i, 'cap'], [/W2P|인쇄/i, 'print'], [/경비|카드/, 'card']];
  function siteIco(n) { var x = SITE_IC.filter(function (r) { return r[0].test(n); })[0]; return x ? x[1] : 'globe'; }
  function drawSites() {
    $('#sitePop').innerHTML = '<h4>자주 가는 사이트</h4><div class="sites">' + (st.home.sites || []).map(function (m) {
      return '<a href="' + esc(safeUrl(m.url)) + '" target="_blank" rel="noopener noreferrer" title="' + esc(m.desc || m.name) + '">' + ico(siteIco(m.name)) + '<span>' + esc(m.name) + '</span></a>';
    }).join('') + '</div>';
    $$('#sitePop a').forEach(function (a) { a.addEventListener('click', function () { $('#sitePop').hidden = true; $('#siteBtn').setAttribute('aria-expanded', 'false'); }); });
  }
  function drawMe() {
    $('#mePop').innerHTML = '<h4>' + esc(isAdmin() ? '지역장 (관리자)' : st.home.account + ' 점장님') + '</h4><div class="pmenu">' +
      '<button data-act="pw">' + ico('lock') + '비밀번호 변경</button>' + (isAdmin() ? '<button data-act="go" data-to="acct">' + ico('key') + '계정 관리</button>' + (st.home.view ? '<button data-act="view">' + ico('store') + '점장 화면으로 보기</button>' : '') : '') +
      '<button data-act="out">' + ico('out') + '로그아웃</button></div>';
    bindActs($('#mePop'));
    $$('#mePop button').forEach(function (b) { b.addEventListener('click', function () { $('#mePop').hidden = true; }); });
  }

  /* 검색 */
  $('#sq').addEventListener('focus', searchLoad);
  document.addEventListener('keydown', function (e) {   // 「/」 를 누르면 바로 검색
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || typing() || document.querySelector('dialog[open]') || $('#v-app').hidden) return;
    e.preventDefault(); $('#tbSearch').classList.add('open'); $('#sq').focus();
  });
  $('#tbSearch').addEventListener('click', function () { if (!$('#tbSearch').classList.contains('open')) { $('#tbSearch').classList.add('open'); $('#sq').focus(); } });
  $('#sq').addEventListener('input', search);
  $('#sq').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { var f = $('#sres a.on') || $('#sres a'); if (f && !e.isComposing) f.click(); }
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !$('#sres').hidden) {
      var L = $$('#sres a'); if (!L.length) return; e.preventDefault();
      var at = L.indexOf($('#sres a.on')), n = (at + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length; if (at < 0) n = e.key === 'ArrowDown' ? 0 : L.length - 1;
      L.forEach(function (x, i) { x.classList.toggle('on', i === n); }); L[n].scrollIntoView({ block: 'nearest' });
    }
    if (e.key === 'Escape') { $('#sq').value = ''; $('#sres').hidden = true; $('#sq').blur(); $('#tbSearch').classList.remove('open'); }
  });
  function searchLoad() {   // 처음 찾을 때 메모·보관함·가이드도 뒤에서 받아 둠
    if (st.sLoad || !st.home) return; st.sLoad = 1;
    var again = function () { if ($('#sq').value.trim() && !$('#sres').hidden) search(); };
    myLoad().then(again);
    if (!st.vault) api('vaultList', {}, true).then(function (r) { if (r.ok) { st.vault = r; again(); } });
    if (!st.find) { st.find = { forms: [], tel: [] }; api('findList', {}, true).then(function (r) { if (r.ok) { st.find = r; again(); } }); }
    if (!st.vmd) api('vmd', {}, true).then(function (r) { if (r.ok) { st.vmd = r; if (!st.vmdCh) { var c = myCh(); st.vmdCh = !isAdmin() && r.channels.indexOf(c) >= 0 ? c : 'all'; } again(); } });
  }
  /* 양식·연락처 검색 (2026-12-29): 띄어쓰기·가운뎃점은 무시. 브랜드는 한글로 쳐도 찾음 */
  var BR_KO = [['나이키', 'NIKE'], ['아디다스', 'ADIDAS'], ['아식스', 'ASICS'], ['뉴발란스', 'NEWBALANCE'], ['반스', 'VANS'], ['컨버스', 'CONVERSE'], ['크록스', 'CROCS'], ['푸마', 'PUMA'], ['휠라 필라', 'FILA'], ['리복', 'REEBOK'], ['스케쳐스 스케처스', 'SKECHERS'], ['닥터마틴', 'DR.MARTENS'], ['팀버랜드', 'TIMBERLAND'], ['어그', 'UGG'], ['라코스테', 'LACOSTE'], ['챔피온', 'CHAMPION'], ['디스커버리', 'DISCOVERY'], ['핏플랍', 'FITFLOP'], ['헌터', 'HUNTER'], ['허쉬파피', 'HUSHPUPPIES'], ['잔스포츠', 'JANSPORT'], ['뉴에라', 'NEWERA'], ['베자', 'VEJA'], ['베어파우', 'BEARPAW'], ['노티카', 'NAUTICA'], ['멜리사', 'MELISSA'], ['이파네마', 'IPANEMA'], ['폴로', 'POLO'], ['블라도', 'VLADO'], ['하우트로즈', 'HAUTROSE'], ['롤리팝', 'LOLLIPOP'], ['스타터', 'STARTER'], ['에어컨 냉난방기 냉방 난방 히터', '에어컨'], ['간판 로고사인', '사인'], ['전등 전구 등기구', '조명']];
  function fnorm(x) { return String(x || '').replace(/[\s·ㆍ・._\-()\[\]]/g, '').toLowerCase(); }
  function findOut(q) {
    var F = st.find || { forms: [], tel: [] }, k = fnorm(q), out = []; if (!k) return out;
    var al = k.length < 2 ? [] : BR_KO.filter(function (b) { return b[0].split(' ').some(function (w) { return w.indexOf(k) === 0 || (w.length > 1 && k.indexOf(w) === 0); }); }).map(function (b) { return fnorm(b[1]); });
    F.tel.forEach(function (o) { var t = fnorm(o.t); if (t.indexOf(k) >= 0 || al.some(function (a) { return a.length > 2 || /[가-힣]/.test(a) ? t.indexOf(a) >= 0 : t === a; }) || (k.length > 1 && o.r.some(function (r) { return o.k === '시설' && fnorm(r[0]).indexOf(k) >= 0; }))) out.push({ t: o.t, s: (o.k === '수선' ? '수선·심의' : '시설 협력사') + ' 연락처', ic: 'phone', f: function () { telDlg(o); } }); });
    F.forms.forEach(function (f) { if (fnorm(f.n).indexOf(k) >= 0) out.push({ t: formName(f.n), s: '양식 · ' + f.d, ic: 'file', f: function () { formOpen(f); } }); });
    return out;
  }
  function formName(n) { return String(n).replace(/\.(xlsx?|docx?|pptx?|pdf|hwp)$/i, '').replace(/^(\d{4,8}|Y{2,4}M{2}(D{2})?)[_\s]+/i, '').trim(); }
  function formOpen(f) {   // 매장 PC: 구글 문서는 「사본 만들기」로 바로 (원본을 고치지 않게). 휴대폰·지역장: 원본 보기
    var k = { s: 'spreadsheets', d: 'document', p: 'presentation' }[f.g], copy = k && !isAdmin() && !window.matchMedia('(max-width:700px)').matches;
    window.open(k ? 'https://docs.google.com/' + k + '/d/' + f.id + (copy ? '/copy' : isAdmin() ? '/edit' : '/preview') : 'https://drive.google.com/' + (f.g === 'f' ? 'open?id=' + f.id : 'file/d/' + f.id + '/view'), '_blank', 'noopener');
  }
  function telLink(x) {   // 글 속 전화·메일을 누를 수 있게
    return esc(x).replace(/([\w.+-]+@[\w-]+(?:\.[\w-]+)+)|((?:0\d{1,2}-\d{3,4}|1\d{3})-\d{4}|080-\d{3}-\d{4})/g, function (m, e, t) { return e ? '<a href="mailto:' + e + '">' + e + '</a>' : '<a href="tel:' + t.replace(/-/g, '') + '">' + t + '</a>'; }).replace(/\n/g, '<br>');
  }
  function telDlg(o) {
    openDlg(o.t + ' 연락처', o.r.map(function (r, i) {
      var fx = o.k === '수선', L = fx ? [['담당', r[1]], ['연락처', r[2]], ['접수 방법', r[3]], ['보낼 곳', r[4]]] : [['담당', r[1]], ['부담당', r[2]], ['메일', r[4]]];
      return '<section class="tlr"><h4>' + esc(r[0] || '문의') + '</h4><dl>' + L.filter(function (x) { return x[1]; }).map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + telLink(x[1]) + (x[0] === '보낼 곳' && x[1].length > 8 ? ' <button type="button" class="link" data-tcp="' + i + '">복사</button>' : '') + '</dd></div>'; }).join('') + '</dl>' + (r[5] ? '<p class="ww">' + ico('info') + '<span>' + telLink(r[5]) + '</span></p>' : '') + '</section>';
    }).join(''));
    $$('#dlg [data-tcp]').forEach(function (b) { b.onclick = function () { copyText(o.r[+b.dataset.tcp][4], '보낼 곳을 복사했습니다.'); }; });
  }
  function search() {
    var q = $('#sq').value.trim().toLowerCase(), box = $('#sres');
    if (!q || !st.home) { box.hidden = true; return; }
    var hit = function (s) { return String(s || '').toLowerCase().indexOf(q) >= 0; }, out = [];
    menus().forEach(function (m) { if (hit(m[1])) out.push({ t: m[1], s: '메뉴', p: m[0], ic: m[2] }); });
    st.home.items.forEach(function (it) { if (hit(it.title) || hit(fxPlain(it.body))) out.push({ t: it.title, s: TYPE[it.type][0] + ' · ' + period(it), item: it.id, ic: TYPE[it.type][2] }); });
    (st.home.sites || []).forEach(function (m) { if (hit(m.name) || hit(m.desc)) out.push({ t: m.name, s: '자주 가는 사이트', url: safeUrl(m.url), ic: siteIco(m.name) }); });
    st.home.menus.forEach(function (m) { if (!menuOf(m.menu)) return; if (hit(m.name) || hit(m.desc)) out.push({ t: m.name, s: (menuOf(m.menu) || [])[1] || '도구', url: m.name === '매출 대시보드' ? SALES_URL : safeUrl(m.url), p: m.menu, ic: 'file' }); });
    out = out.concat(findOut(q));
    (regList() || []).forEach(function (r) { if (hit(r.title) || hit(r.note) || hit(r.how)) out.push({ t: r.title, s: (regIsHq(r) ? '본사 보고' : '정기 업무') + (r.due ? ' · 마감 ' + md(r.due) : ''), ic: regIsHq(r) ? 'send' : 'swap', f: function () { regFocus(r.id); } }); });
    (st.home.notices || []).forEach(function (n) { if (n.id && (hit(n.title) || hit(fxPlain(n.body)))) out.push({ t: n.title, s: '공지 · ' + n.date, ic: 'mega', f: function () {
      st.nOpen = true; st.nItem = null; go('home'); var b = $('#noticeCard [data-nopen="' + n.id + '"]');
      if (!b) { st.nAll = true; drawHome(); b = $('#noticeCard [data-nopen="' + n.id + '"]'); }
      if (b) { b.click(); b.scrollIntoView({ block: 'center' }); } } }); });
    ((st.my && st.my.list) || []).forEach(function (x) { if (hit(x.title) || hit(fxPlain(x.memo))) out.push({ t: x.title, s: x.kind === '메모' ? '메모' : (x.kind === '일정' ? '내 일정' : '내 할 일') + (x.date ? ' · ' + md(x.date) : '') + (x.done ? ' · 완료' : ''), ic: x.kind === '메모' ? 'edit' : 'check', f: function () { st.tdf = 'all'; go('sched'); var td = document.getElementById('td-m-' + x.id); if (td) return tdFlash('m:' + x.id); var e = $('#page [data-myid="' + x.id + '"], #page [data-myedit="' + x.id + '"]'); if (e) { e.scrollIntoView({ block: 'center' }); e.style.outline = '3px solid #b9cdfb'; setTimeout(function () { e.style.outline = ''; }, 1800); } } }); });
    ((st.vault && st.vault.list) || []).forEach(function (x) { if (hit(x.title) || hit(x.body)) out.push({ t: x.title, s: '자료실 · ' + x.cat, ic: 'folder', f: function () { st.libQ = x.title; go('vault'); } }); });
    ((st.vmd && st.vmd.list) || []).forEach(function (g) { if (hit(g.title)) out.push({ t: g.title, s: '자료실 · 연출·VMD', ic: 'img', f: function () { st.vmdCh = 'all'; st.libQ = ''; st.vmdSel = g.key; go('vmd'); if (!vmdWide()) vmdOpen(g.key, 0); } }); });
    (st.home.stores || []).forEach(function (x) { if (hit(x)) out.push({ t: x, s: '매장 기본 정보', ic: 'store', f: function () { MS.q = x; st.msOpen = true; go('ops'); st.tlTo = ''; setTimeout(function () { var m = $('#msBox'); if (m) m.scrollIntoView({ block: 'start' }); }, 60); } }); });
    box.innerHTML = out.length ? out.slice(0, 20).map(function (o, i) {
      return '<a data-i="' + i + '">' + ico(o.ic) + '<span>' + esc(o.t) + '</span><small>' + esc(o.s) + '</small></a>';
    }).join('') : '<div class="none">찾는 내용이 없습니다.</div>';
    box.hidden = false;
    $$('#sres a').forEach(function (a) {
      a.onclick = function (e) {
        e.preventDefault(); e.stopPropagation();
        var o = out[+a.dataset.i]; box.hidden = true; $('#sq').value = ''; $('#tbSearch').classList.remove('open');
        if (o.f) o.f();
        else if (o.item) focusItem(o.item);
        else if (o.url) { if (o.url === SALES_URL) go('sales'); else if (o.url === '#card') go('card'); else if (o.url === '#wear' || o.url === '#fix' || o.url === '#rec' || o.url === '#mgmt') go(o.url.slice(1)); else if (passKey(o.url)) passOpen(passKey(o.url), o.url); else window.open(o.url, '_blank', 'noopener'); }
        else go(o.p);
      };
    });
  }

  function go(p, keepScroll, fromBack) {
    if (SUBM[p]) st.tlTo = p; if (p === 'vmd') st.libC = 'vmd'; if (p === 'vault') st.libC = 'all';
    p = PGO[p] || p; setTimeout(regViewSync, 0);
    if (!fromBack) {
      if ((p === 'card' || p === 'wear' || p === 'fix' || p === 'rec' || p === 'mgmt') && p === st.page && keepScroll) return; if (p === st.page && keepScroll) { if (shiftDirty()) return; }   // 적는 중이면 다시 그리지 않음
      else if (!leaveOk()) return;
    }
    if (fromBack && mgDirty()) mgEd().blur();
    if (p !== 'sched') st.tdd = '';
    var same = p === st.page && st.started; st.started = true;
    st.page = p; $('#page').className = 'hc pg-' + p + (p === 'home' ? ' hm' : '');
    if (location.hash.slice(1) !== p) { if (same || fromBack || !st.routed || (history.state && history.state.dlg)) history.replaceState(null, '', '#' + p); else history.pushState(null, '', '#' + p); }
    st.routed = true;
    markNav();
    salesShow(p === 'sales');
    if (p === 'sales') drawSales(); else if (p === 'home') drawHome(); else if (p === 'sched') drawSched(); else if (p === 'shift') drawShift(); else if (p === 'acct') drawAcct(); else if (p === 'tools') drawTools(); else if (p === 'lib') drawLib(); else if (p === 'card') drawCard(); else if (p === 'wear') drawWear(); else if (p === 'fix') drawFix(); else if (p === 'rec') drawRec(); else if (p === 'mgmt') drawMg(); else if (p === 'cost') drawCost(); else drawHome();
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
      w.innerHTML = '<div class="sales-load" id="salesLoad"><div class="sk" role="status"><div class="sk-t"><i></i><i></i><i></i><i></i></div><div class="sk-s"></div><div class="sk-f"><i></i><i></i><i></i></div><div class="sk-c sk-b"><small>자료를 불러오는 중입니다…</small><b></b><p><i></i><i></i><i></i></p><u></u></div><div class="sk-2"><div class="sk-c"><b class="h"></b><p><i></i><i></i><i></i></p><p><i></i><i></i><i></i></p><p><i></i><i></i><i></i></p><p><i></i><i></i><i></i></p><p><i></i><i></i><i></i></p><p><i></i><i></i><i></i></p><p><i></i><i></i><i></i></p></div><div class="sk-c"><b class="h"></b><p><i></i><i></i><i></i></p><p><i></i><i></i><i></i></p><p><i></i><i></i><i></i></p><p><i></i><i></i><i></i></p><p><i></i><i></i><i></i></p></div></div></div></div>';
      salesFrame = document.createElement('iframe'); salesFrame.title = '매출·실적'; salesFrame.src = EMBED_URL + '&t=' + Date.now();   // 매번 최신 매출 화면을 받도록(브라우저 저장본 방지)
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
  var salesRetry = false;
  window.addEventListener('resize', salesFit);
  window.addEventListener('message', function (e) {   // 매출 화면이 "열쇠가 없거나 틀림"을 알려 올 때
    if (e.origin !== location.origin || !e.data || e.data.dg !== 'login') return;
    if (salesRetry) { salesBad = true; if (st.page === 'sales') go('sales'); return; }
    salesRetry = true;   // 매출 자료 암호가 바뀐 경우: 새 열쇠를 한 번 다시 받아 자동으로 다시 열기
    api('dataKey').then(function (k) {
      if (k && k.ok) { save(K_KEY, k.key); save(K_EXP, String(Date.now() + (remembered() ? 30 * 864e5 : 12 * 36e5)));
        var sw = $('#salesWrap'); if (sw) sw.remove(); salesFrame = null; if (st.page === 'sales') go('sales'); }
      else { salesBad = true; if (st.page === 'sales') go('sales'); }
    });
  });
  document.addEventListener('click', function (e) {   // 허브 곳곳의 "매출 대시보드" 바로가기도 허브 안에서 열기
    var a = e.target.closest && e.target.closest('a[href="' + SALES_URL + '"]');
    if (!a || $('#v-app').hidden) return; e.preventDefault(); go('sales');
  });

  function focusItem(id) { itemView(id); }   // 옮겨 가지 않고 그 자리에서 창으로 (2026-12-29)




  /* 목표 막대: 값 · 목표(100%) · 남은 것을 한 줄에 (원형 게이지 대신) */
  function drawHome() {
    $('#page').classList.add('hm');
    var h = st.home, A = isAdmin();
    var hello = A ? '지역장님, 안녕하세요' : h.account + ' 점장님, 안녕하세요';
    var todayN = h.items.filter(function (it) { return !it.closed && it.dday === 0 && (A ? pendA(it) : (!isColl(it) || !myDone(it))); }).length;

    /* 1) 맨 위 알림: 「지금 할 것」에 없는 것만 (비밀번호 확인·수선 답·의류 다시 확인·매출 경신). 없으면 줄을 두지 않음 */
    var urgent = [];
    var fxN = A ? 0 : fixAsk(); if (!A) fixHome();
    if (!A && h.wear && h.wear.n) urgent.unshift({ kind: 'wear' }); if (fxN) urgent.unshift({ kind: 'fix' });
    recHome(); var rcE = recEvAll(), rcN = A ? 0 : recNeed(st.home.rec && st.home.rec.list[0]); if (rcE.length) urgent.unshift({ kind: 'rec' }); if (rcN) urgent.push({ kind: 'rec0' });
    if (A && (h.holds || []).length) urgent = h.holds.map(function (x) { return { kind: 'hold', h: x }; }).concat(urgent);   // 확인해야 열리므로 맨 위
    var arow = function (x) { return x.kind === 'rec' ? '<div class="hb-alert b">' + ico('chart') + '<b>매출 경신</b><span>' + (A ? esc(recNames(rcE)) + '이 최고 매출을 넘겼습니다.' : '우리 매장이 ' + (rcE.length > 1 ? '최고 매출을 ' + rcE.length + '번 ' : rcE[0].k === 'm' ? '최고 월매출을 ' : '최고 일매출을 ') + '넘겼습니다. 확인하고 경신 내역을 적어 주세요.') + '</span><a class="btn sm" href="#rec">확인하기</a></div>' : x.kind === 'rec0' ? '<div class="hb-alert y">' + ico('edit') + '<b>한 번만</b><span>우리 매장 최고 매출을 확인해 주세요. 앞으로 넘기면 허브가 알려 줍니다.</span><a class="btn sm warn" href="#rec">확인하기</a></div>' : x.kind === 'fix' ? '<div class="hb-alert y">' + ico('alert') + '<b>답 필요</b><span>수선 ' + fxN + '건의 수선비가 나왔습니다. 고객에게 안내하고 진행·반송을 골라 주세요.</span><a class="btn sm warn" href="#fix">보기</a></div>' : x.kind === 'wear' ? '<div class="hb-alert y">' + ico('alert') + '<b>다시 확인</b><span>의류 구매 ' + h.wear.n + '건을 지역장이 돌려보냈습니다. 고쳐서 다시 내 주세요.</span><a class="btn sm warn" href="#wear">고치기</a></div>' : x.kind === 'hold' ? '<div class="hb-alert y">' + ico('lock') + '<b>확인</b><span>' + esc(x.h.store) + ' 비밀번호를 새로 정함 · 확인할 때까지 관리자 카드 잠김</span><button class="btn sm warn" data-hold="' + esc(x.h.store) + '" data-at="' + esc(x.h.at) + '">확인하기</button></div>' : ''; };
    var al;
    if (urgent.length) {
      al = '<div class="nstack" id="nstack">' + arow(urgent[0]).replace('</div>', '') +
        (urgent.length > 1 ? '<button class="ncount" id="nmoreBtn">+' + (urgent.length - 1) + '건 더</button>' : '') + '</div>' +
        (urgent.length > 1 ? '<div class="nlay"></div>' + (urgent.length > 2 ? '<div class="nlay l2"></div>' : '') + '<div class="nmore">' + urgent.slice(1, 6).map(arow).join('') + '</div>' : '') + '</div>';
    } else al = '';

    /* 6) 빠른 실행: 즐겨찾기를 고르면 그것만, 안 고르면 기본 */
    var qAll = quickItems(), qFav = Array.isArray(h.fav) ? h.fav : null, quick;
    if (qFav) { quick = qFav.map(function (k) { return qAll.filter(function (q) { return q.k === k; })[0]; }).filter(Boolean).map(function (q) { return q.html; }); }
    else quick = qAll.filter(function (q) { return q.def; }).map(function (q) { return q.html; });

    var noticeCard = drawNoticeCard();

    /* 홈 순서(2026-12-29): 알림(있을 때만) → 지금 할 것 → 공지·프로모션 → 근무현황 → 빠른 실행. 매장에 안 읽은 공지가 있으면 공지를 먼저 */
    var nFirst = !A && h.notices.some(function (n) { return n.id && !n.read; });
    $('#page').innerHTML =
      '<div class="ph"><div><div class="crumb">홈</div><h1>' + esc(hello) + '</h1><p>' + md(h.today) + ' · 오늘 마감 ' + todayN + '건</p></div>' +
      (A ? '<button class="btn pri" data-tdnew>' + ico('plus') + '새로 만들기</button>' : '') + '</div>' + al + tgateHtml() + (A ? '' : '<div id="shTop"></div>') +
      (nFirst ? '<div class="hinfo">' + noticeCard + '</div>' : '') +
      '<div class="hcols"><div class="hcol">' +
      '<section class="card" id="homeTd"></section>' + (nFirst ? '' : noticeCard) +
      '</div><div class="hcol">' + promoCardHtml() + '</div></div>' +
      '<div class="grid">' + shiftCardHtml() +
      '<section class="card c12 cx-quick"><h2>' + ico('star') + '빠른 업무 실행 <span class="mut sm" style="font-weight:600">' + (qFav ? '내 즐겨찾기' : '기본') + '</span><button class="link" id="qFav">' + ico('edit') + '즐겨찾기 고르기</button></h2>' +
      (quick.length ? '<div class="quick">' + quick.join('') + '</div>' : '<p class="empty">즐겨찾기가 비어 있습니다. 「즐겨찾기 고르기」에서 자주 쓰는 업무를 골라 주세요.</p>') + '</section>' +
      '</div>';
    var nb = $('#nmoreBtn'); if (nb) nb.onclick = function (e) { e.stopPropagation(); var box = $('#nstack'); box.classList.toggle('open'); nb.textContent = box.classList.contains('open') ? '접기' : '+' + (urgent.length - 1) + '건 더'; };
    bindPage(); bindNotices(); loadShiftCard(); homeTd(); myLoad().then(homeTd); if ($('#page [data-tdnew]')) $('#page [data-tdnew]').onclick = tdNew;
    $('#qFav').onclick = favDlg;
    homeFold();
  }
  /* 홈 아래쪽 카드(빠른 업무 실행): 휴대폰에서는 접어 두고 제목을 누르면 펼침. 펼침 여부는 이 기기에 기억 (2026-12-21) */
  function homeFold() {
    if (!window.matchMedia('(max-width:700px)').matches) return;
    var qf = $('#qFav');
    [['quick', qf && qf.closest('section')]].forEach(function (x) {
      var c = x[1]; if (!c) return;
      var k = 'dg_fold_' + x[0], h2 = c.querySelector('h2');
      c.classList.add('fold'); c.classList.toggle('shut', ls(k) !== 'open');
      var fb = document.createElement('button'); fb.type = 'button'; fb.className = 'foldb'; fb.setAttribute('aria-label', '펼치기·접기'); fb.setAttribute('aria-expanded', c.classList.contains('shut') ? 'false' : 'true'); h2.appendChild(fb);
      h2.addEventListener('click', function (e) {
        if (e.target.closest('button:not(.foldb),a')) return;
        var shut = c.classList.toggle('shut'); ls(k, shut ? null : 'open'); fb.setAttribute('aria-expanded', shut ? 'false' : 'true');
      });
    });
  }

  function quickItems() {
    var h = st.home, A = isAdmin(), L = [];
    var add = function (k, grp, label, html, def) { L.push({ k: k, grp: grp, label: label, html: html, def: !!def }); };
    var gb = function (k, to, cls, ic, label, sub, def) { add(k, '허브 화면', label, '<button class="qa" data-goto="' + to + '"><span class="ki ' + cls + '">' + ico(ic) + '</span>' + label + '<small>' + sub + '</small></button>', def); };
    add('sales', '허브 화면', '매출 대시보드', '<a class="qa" href="' + SALES_URL + '"><span class="ki t-p">' + ico('chartl') + '</span>매출 대시보드<small>허브 안에서 바로 보기</small></a>', 1);
    if (safeUrl(h.folder)) add('folder', '허브 화면', '업무 메인 폴더', '<a class="qa" href="' + esc(h.folder) + '" target="_blank" rel="noopener noreferrer"><span class="ki t-y">' + ico('folder') + '</span>업무 메인 폴더<small>가이드·양식·자료</small></a>', 1);
    if (A) add('new', '허브 화면', '새 일정·취합', '<button class="qa" data-act="new"><span class="ki t-b">' + ico('plus') + '</span>새 일정·취합<small>일정 등록, 매장 취합</small></button>', 1);
    gb('sched', 'sched', 't-g', 'flow', '할 일 보기', A ? '제출 현황·본사 보고' : '우리 매장이 챙길 일', 1);
    gb('shift', 'shift', 't-b', 'calu', '근무현황', A ? '주간표·확인' : '이번 주 근무 적기');
    gb('vmd', 'vmd', 't-p', 'img', '연출·VMD 가이드', '자료실에서 채널별 가이드');
    gb('vault', 'vault', 't-y', 'folder', '자료실', '가이드·매뉴얼·연락처');
    gb('p:hr', 'hr', 't-t', 'badge', '인사·근태', '인사 도구 모아 보기');
    gb('p:stock', 'stock', 't-y', 'box', '재고·상품', '재고 도구 모아 보기');
    gb('p:ops', 'ops', 't-r', 'store', '매장 운영', '운영 도구 모아 보기');
    if (A) gb('p:acct', 'acct', 't-g', 'key', '계정 관리', '매장 계정 발급·초기화');
    var n = 0;
    h.menus.filter(function (m) { return safeUrl(m.url) && m.name !== '매출 대시보드'; }).forEach(function (m) {
      add('m:' + m.name, '도구 · ' + ((menuOf(m.menu) || [])[1] || '기타'), m.name, '<a class="qa" href="' + esc(m.url) + '" target="_blank" rel="noopener noreferrer"><span class="ki t-t">' + ico(toolIco(m.name, m.url)) + '</span>' + esc(m.name) + '<small>' + esc(m.desc || (menuOf(m.menu) || [])[1] || '') + '</small></a>', n++ < (A ? 4 : 5));
    });
    return L;
  }
  var FAV_MAX = 16;
  function favList() { var h = st.home; return Array.isArray(h.fav) ? h.fav.slice() : quickItems().filter(function (q) { return q.def; }).map(function (q) { return q.k; }); }
  function favBtn(k) {
    var on = favList().indexOf(k) >= 0;
    return '<button type="button" class="fvb' + (on ? ' on' : '') + '" data-fav="' + esc(k) + '" aria-pressed="' + on + '" title="' + (on ? '홈 빠른 업무 실행에서 빼기' : '홈 빠른 업무 실행에 넣기') + '">' + ico('star') + '<span>' + (on ? '즐겨찾기 됨' : '즐겨찾기') + '</span></button>';
  }
  function favSync() { var L = favList(); $$('[data-fav]').forEach(function (b) { var on = L.indexOf(b.dataset.fav) >= 0; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.querySelector('span').textContent = on ? '즐겨찾기 됨' : '즐겨찾기'; b.title = on ? '홈 빠른 업무 실행에서 빼기' : '홈 빠른 업무 실행에 넣기'; }); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-fav]'); if (!b || !st.home) return;
    e.preventDefault();
    var k = b.dataset.fav, L = favList(), on = L.indexOf(k) >= 0;
    if (on) L.splice(L.indexOf(k), 1);
    else { if (L.length >= FAV_MAX) { toast('즐겨찾기는 ' + FAV_MAX + '개까지입니다. 홈 「즐겨찾기 고르기」에서 정리해 주세요.'); return; } L.push(k); }
    b.disabled = true;
    api('favSet', L.length ? { keys: L } : { reset: true }).then(function (r) {
      b.disabled = false;
      if (!r.ok) { if (!told(r)) toast(oldServer(r)); return; }
      st.home.fav = r.fav || null; favSync();
      toast(on ? '즐겨찾기에서 뺐습니다.' : '홈 「빠른 업무 실행」에 넣었습니다.');
    });
  });
  function favDlg() {
    var h = st.home, L = quickItems(), byK = {}, sel = favList(), grps = [];
    L.forEach(function (q) { byK[q.k] = q; if (grps.indexOf(q.grp) < 0) grps.push(q.grp); });
    sel = sel.filter(function (k) { return byK[k]; });
    openDlg('빠른 업무 실행 즐겨찾기',
      '<p class="sm mut" style="margin-top:0">홈 「빠른 업무 실행」에 고른 순서대로 보입니다. ' + FAV_MAX + '개까지 고를 수 있고, 어느 기기에서 들어와도 같게 보입니다. 「업무 도구」에서 <b>⋯</b>를 눌러도 바로 넣을 수 있습니다.</p>' +
      '<div class="favs"><div class="favsh"><b>고른 순서</b><span class="mut sm" id="favN"></span></div><div class="favsl" id="favSel"></div></div>' +
      '<label class="favq">' + ico('search') + '<input id="favQ" type="search" placeholder="찾기 (예: 재고, 평가, POP)" autocomplete="off"></label>' +
      '<div id="favAll">' + grps.map(function (g) {
        return '<div class="favg" data-fg><b>' + esc(g) + '</b><div class="favl">' + L.filter(function (q) { return q.grp === g; }).map(function (q) {
          return '<label class="chk" data-fl="' + esc(q.label.toLowerCase() + ' ' + g.toLowerCase()) + '"><input type="checkbox" data-fk="' + esc(q.k) + '"' + (sel.indexOf(q.k) >= 0 ? ' checked' : '') + '><span>' + esc(q.label) + '</span></label>';
        }).join('') + '</div></div>';
      }).join('') + '<p class="empty" id="favNone" hidden>찾는 항목이 없습니다.</p></div><p class="err" id="favErr"></p>',
      '<button class="btn" id="favDef">기본으로</button><button class="btn" data-close>취소</button><button class="btn pri" id="favSave">' + ico('check') + '저장하기</button>');
    var drawSel = function () {
      $('#favSel').innerHTML = sel.length ? sel.map(function (k, i) {
        return '<span class="favc"><i>' + (i + 1) + '</i>' + esc(byK[k].label) + (i ? '<button type="button" data-fu="' + i + '" aria-label="앞으로" title="앞으로">‹</button>' : '') + '<button type="button" data-fx="' + i + '" aria-label="빼기" title="빼기">✕</button></span>';
      }).join('') : '<span class="mut sm">아래에서 고르세요.</span>';
      $('#favN').textContent = sel.length + ' / ' + FAV_MAX + '개';
      $$('#favSel [data-fu]').forEach(function (x) { x.onclick = function () { var i = +x.dataset.fu, t = sel[i - 1]; sel[i - 1] = sel[i]; sel[i] = t; drawSel(); }; });
      $$('#favSel [data-fx]').forEach(function (x) { x.onclick = function () { var k = sel.splice(+x.dataset.fx, 1)[0]; $$('#dlgB [data-fk]').forEach(function (c) { if (c.dataset.fk === k) c.checked = false; }); drawSel(); }; });
    };
    $$('#dlgB [data-fk]').forEach(function (x) {
      x.onchange = function () {
        $('#favErr').textContent = '';
        if (x.checked) { if (sel.length >= FAV_MAX) { x.checked = false; $('#favErr').textContent = FAV_MAX + '개까지 고를 수 있습니다. 위 「고른 순서」에서 하나를 빼고 골라 주세요.'; return; } if (sel.indexOf(x.dataset.fk) < 0) sel.push(x.dataset.fk); }
        else sel = sel.filter(function (k) { return k !== x.dataset.fk; });
        drawSel();
      };
    });
    $('#favQ').oninput = function () {
      var q = this.value.trim().toLowerCase(), any = false;
      $$('#favAll [data-fg]').forEach(function (g) {
        var n = 0; g.querySelectorAll('[data-fl]').forEach(function (l) { var ok = !q || l.dataset.fl.indexOf(q) >= 0; l.hidden = !ok; if (ok) n++; });
        g.hidden = !n; if (n) any = true;
      });
      $('#favNone').hidden = any;
    };
    drawSel();
    var save = function (body, b) {
      b.disabled = true;
      api('favSet', body).then(function (r) {
        b.disabled = false;
        if (!r.ok) { if (!told(r)) $('#favErr').textContent = oldServer(r); return; }
        h.fav = r.fav || null; closeDlg(); favSync(); toast(r.fav ? '즐겨찾기를 저장했습니다.' : '기본 구성으로 되돌렸습니다.'); if (st.page === 'home') go('home', true);
      });
    };
    $('#favSave').onclick = function () { if (!sel.length) { $('#favErr').textContent = '하나 이상 골라 주세요. 기본 구성을 쓰려면 「기본으로」를 누르세요.'; return; } save({ keys: sel.slice() }, this); };
    $('#favDef').onclick = function () { save({ reset: true }, this); };
  }

  /* ---------- 공지사항: 홈 카드, 누르면 펼침 ---------- */
  /* 공지 기한(2026-12-21): 기한이 지난 공지는 h.noticesPast 로 따로 (새 글·알림 숫자에서 빠짐) */
  function splitNotices(h) {
    var all = h.notices || [], t = h.today || '';
    h.noticesPast = all.filter(function (n) { return n.until && n.until < t; });
    h.notices = all.filter(function (n) { return !(n.until && n.until < t); });
  }
  function drawNoticeCard() {
    var h = st.home, A = isAdmin(), list = h.notices, open = st.nOpen !== false;   // 기본은 펼침, 접기는 선택
    var unread = A ? 0 : list.filter(function (n) { return n.id && !n.read; }).length;
    var head = '<h2>' + ico('mega') + '공지사항' + (unread ? ' <span class="nnew">새 글 ' + unread + '</span>' : '') +
      '<span style="flex:1"></span>' + (A ? '<button class="btn sm pri" data-nnew>' + ico('plus') + '쓰기</button>' : '') +
      (list.length ? '<button class="link" data-ntoggle style="margin-left:8px">' + (open ? '접기 ▲' : '펼치기 ▼') + '</button>' : '') + '</h2>';
    var meta = function (n) {
      return '<span class="mut sm">' + esc(n.date) + (n.until ? ' · ' + md(n.until) + '까지' : '') + (A && n.target && n.target !== '전체' ? ' · ' + esc(n.targets && n.targets.length ? n.targets.length + '곳' : n.target) : '') + (A && n.pub === false ? ' · 비공개' : '') + '</span>' +
        (A && n.id ? '<span class="nrd">읽음 ' + n.readN + '/' + n.total + '</span>' : '') + (!A && n.id && !n.read ? '<i class="ndot" title="안 읽음"></i>' : '');
    };
    if (!open) {   // 접힌 상태: 급한 알림 아래 한 줄 띠
      var top = list.filter(function (n) { return n.important && (A || !n.read); })[0] || list.filter(function (n) { return !A && n.id && !n.read; })[0] || list[0];
      return '<section class="nband' + (unread ? ' un' : '') + '" id="noticeCard"><div class="nbm"' + (list.length ? ' data-ntoggle role="button" tabindex="0"' : '') + '>' +
        '<span class="nbi">' + ico('bell') + '<b>공지</b></span>' + (unread ? '<span class="nnew">새 글 ' + unread + '</span>' : '') +
        (top ? (top.important ? '<span class="tag r">중요</span>' : '') + '<span class="nbt">' + esc(top.title) + '</span>' + (top.files && top.files.length ? '<span class="nbf" title="첨부 ' + top.files.length + '개">' + ico('clip') + '</span>' : '') + '<span class="nbd">' + esc(top.date) + '</span>' + (A && top.id ? '<span class="nrd">읽음 ' + top.readN + '/' + top.total + '</span>' : '') +
          (list.length > 1 ? '<span class="nbc">외 ' + (list.length - 1) + '건</span>' : '') : '<span class="nbt mut">새 공지가 없습니다.</span>') + '</div>' +
        (A ? '<button class="btn sm pri" data-nnew>' + ico('plus') + '쓰기</button>' : '') +
        (list.length ? '<button class="btn sm" data-ntoggle>펼치기 ▼</button>' : '') + '</section>';
    }
    var nItem = function (n) {
        var on = st.nItem === n.id;
        return '<div class="nit' + (on ? ' on' : '') + (!A && n.id && !n.read ? ' unread' : '') + '" data-nid="' + esc(n.id || '') + '">' +
          '<button class="nh" data-nopen="' + esc(n.id || '') + '">' + (n.important ? '<span class="tag r">중요</span>' : '') + '<b>' + esc(n.title) + '</b>' + (n.files && n.files.length ? '<span class="nclip" title="첨부 ' + n.files.length + '개">' + ico('clip') + n.files.length + '</span>' : '') + (n.id ? cmCnt('n:' + n.id, n.cm) : '') + meta(n) + '<span class="nar">' + (on ? '▲' : '▼') + '</span></button>' +
          '<div class="nb"' + (on ? '' : ' hidden') + '>' + (n.body ? '<p class="fxv">' + fxHtml(n.body) + '</p>' : (n.files && n.files.length ? '' : '<p class="mut">내용 없음</p>')) + attHtml(n) +
          (safeUrl(n.link) ? linkBox(n.link) : '') + '<div class="ia">' +
          (A && n.id ? '<button class="btn sm" data-nreads="' + esc(n.id) + '">' + ico('list') + '읽음 현황 ' + n.readN + '/' + n.total + '</button><button class="btn sm" data-nedit="' + esc(n.id) + '">' + ico('edit') + '수정</button><button class="btn sm warn" data-ndel="' + esc(n.id) + '">' + ico('trash') + '삭제</button>' : '') +
          '</div>' + (n.id ? cmBlock('n:' + n.id, n.cm, A && (!n.target || n.target === '전체') ? 2 : 0) : '') + '</div></div>';
      };
    var past = h.noticesPast || [];
    var pastHtml = past.length ? '<details class="npast"' + (st.nPast ? ' open' : '') + '><summary>지난 공지 ' + past.length + '건 <span class="mut sm">기한이 지난 공지</span></summary><div class="nacc">' + past.map(nItem).join('') + '</div></details>' : '';
    var body;
    if (!list.length) body = '<p class="empty">새 공지가 없습니다.' + (A ? '<br><br><button class="btn pri" data-nnew>' + ico('plus') + '첫 공지 쓰기</button>' : '') + '</p>';
    else {
      var keep = list.filter(function (n, i) { return i < 3 || (!A && n.id && !n.read) || (n.id && n.id === st.nItem); }), rest = list.length - keep.length;   // 먼저 3건 + 안 읽은 것은 모두
      body = '<div class="nacc">' + (st.nAll ? list : keep).map(nItem).join('') + '</div>' +
        (rest > 0 || (st.nAll && list.length > 3) ? '<button class="mymore" data-nall aria-expanded="' + !!st.nAll + '">' + (st.nAll ? '접기 ▲' : '나머지 ' + rest + '건 펼치기 ▼') + '</button>' : '');
    }
    return '<section class="card ncard nopen" id="noticeCard">' + head + body + pastHtml + '</section>';
  }
  function findN(id) { return st.home.notices.concat(st.home.noticesPast || []).filter(function (x) { return x.id === id; })[0]; }
  function bindNotices() {
    var C = $('#noticeCard'); if (!C) return;
    var dp = C.querySelector('.npast'); if (dp) dp.addEventListener('toggle', function () { st.nPast = dp.open; });
    C.querySelectorAll('[data-ntoggle]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); st.nOpen = st.nOpen === false; if (!st.nOpen) st.nItem = null; drawHome(); if (st.nOpen) { var c = $('#noticeCard'); if (c && c.scrollIntoView) c.scrollIntoView({ block: 'start', behavior: 'smooth' }); } }; });
    var na = C.querySelector('[data-nall]'); if (na) na.onclick = function () { st.nAll = !st.nAll; if (!st.nAll) st.nItem = null; C.outerHTML = drawNoticeCard(); bindNotices(); };
    C.querySelectorAll('[data-nnew]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); editNotice(null); }; });
    C.querySelectorAll('[data-nopen]').forEach(function (b) {
      b.onclick = function () {
        var box = b.parentNode, nb = box.querySelector('.nb'), on = !box.classList.contains('on');
        box.classList.toggle('on', on); nb.hidden = !on; b.querySelector('.nar').textContent = on ? '▲' : '▼';
        st.nItem = on ? b.dataset.nopen : null;
        var n = findN(b.dataset.nopen);
        if (on) { loadAtt(box, n); cmMount(box.querySelector('.cmt')); }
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
    C.querySelectorAll('.nit.on').forEach(function (box) { loadAtt(box, findN(box.dataset.nid)); cmMount(box.querySelector('.cmt')); });
  }

  /* ---------- 공지 첨부: 사진은 펼치면 바로 보이고, 파일은 받기 ---------- */
  var SHOW_IMG = /^image\/(jpeg|png|gif|webp)$/;
  function fsize(b) { b = +b || 0; return b >= 1048576 ? (b / 1048576).toFixed(1) + 'MB' : Math.max(1, Math.round(b / 1024)) + 'KB'; }
  function attHtml(n) { return n && n.files && n.files.length ? attBlock('n:' + n.id) : ''; }
  function getFile(nid, fid) {
    var k = nid + '|' + fid, fc = st.fcache || (st.fcache = {});
    if (!fc[k]) fc[k] = api('noticeFile', { id: nid, file: fid }).then(function (r) { if (!r.ok) delete fc[k]; return r; });
    return fc[k];
  }
  function loadAtt(box, n) {   // 공지 사진: 펼치면 작은 칸에 실제 사진을 채움 (누르면 미리보기 창)
    if (!box || !n || !n.files || !n.files.length) return;
    box.querySelectorAll('[data-attv^="n:"]').forEach(function (b) {
      var f = n.files[+b.dataset.j]; if (!f || attType(f) !== 'img' || b.dataset.done) return; b.dataset.done = '1';
      attGet('n:' + n.id, f).then(function (r) {
        if (!r.ok || !/^image\//.test(r.mime)) { delete b.dataset.done; return; }
        var ic = b.querySelector('.atic'); if (ic) ic.outerHTML = '<img alt="" src="data:' + r.mime + ';base64,' + r.data + '">';
      });
    });
  }
  function saveBlob(r) {
    var bin = atob(r.data), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    var url = URL.createObjectURL(new Blob([u], { type: r.mime || 'application/octet-stream' })), a = document.createElement('a');
    a.href = url; a.download = r.name || '첨부파일'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
  }
  /* ---------- 양식 사진 ---------- */
  var PHOTO_N = 5;
  function photoRefs(v) { return Array.isArray(v) ? v.filter(function (f) { return f && typeof f === 'object' && f.id; }) : []; }
  /* 사진 한 장 → 원본(긴 변 1600px, JPG)과 미리보기(긴 변 240px). 브라우저가 못 여는 사진은 거절 */
  function prepPhoto(file) {
    return new Promise(function (res, rej) {
      if (!/^image\//.test(file.type || 'image/')) return rej(new Error('사진 파일만 올릴 수 있습니다'));
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var draw = function (max, q) {
          var w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
          var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
          return c.toDataURL('image/jpeg', q);
        };
        try {
          var big = draw(1600, 0.82), small = draw(240, 0.65); URL.revokeObjectURL(url);
          if (big.length > 14e6) return rej(new Error('사진이 너무 큽니다'));
          res({ name: String(file.name || '사진').replace(/\.\w+$/, '') + '.jpg', mime: 'image/jpeg', data: big.split(',')[1], thumb: small.split(',')[1], thumbUrl: small });
        } catch (e) { URL.revokeObjectURL(url); rej(new Error('사진을 읽지 못했습니다')); }
      };
      im.onerror = function () { URL.revokeObjectURL(url); rej(new Error('이 사진은 열 수 없습니다. 카메라 설정을 「호환성 우선」(JPG)으로 바꾸거나 다른 사진을 골라 주세요')); };
      im.src = url;
    });
  }
  /* 크게 보기: 열린 창 위에 겹쳐 띄움 (양식·현황 창은 그대로) */
  function viewPhoto(itemId, f, list, store, act) {
    list = list && list.length ? list : [f];
    var at = Math.max(0, list.indexOf(f)), pc = st.pcache || (st.pcache = {});
    var lb = document.createElement('dialog'); lb.className = 'lbx';
    document.body.appendChild(lb);
    function close() { if (lb.open && lb.close) lb.close(); else lb.remove(); }
    lb.addEventListener('close', function () { lb.remove(); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(at - 1); else if (e.key === 'ArrowRight') show(at + 1); });
    function show(k) {
      if (k < 0 || k >= list.length) return; at = k; var x = list[at];
      lb.innerHTML = '<div class="lbh"><b>' + esc(store ? store + ' · ' : '') + (at + 1) + ' / ' + list.length + '</b><span class="sp"></span><button class="btn sm" data-lbs disabled>' + ico('down') + '저장</button><button class="btn sm" data-lbc>닫기</button></div>' +
        '<div class="lbb">' + (list.length > 1 ? '<button class="lbn" data-lbp' + (at ? '' : ' disabled') + ' aria-label="이전 사진">‹</button>' : '') + '<div class="lbi"><span class="mut">사진 불러오는 중…</span></div>' + (list.length > 1 ? '<button class="lbn" data-lbn' + (at < list.length - 1 ? '' : ' disabled') + ' aria-label="다음 사진">›</button>' : '') + '</div>';
      if (!x.id) { lb.querySelector('.lbi').innerHTML = x.src ? '<img alt="" src="' + x.src + '">' : ''; return; }
      var kk = (act || 'f') + '|' + itemId + '|' + x.id;
      if (!pc[kk]) pc[kk] = api(act || 'formPhoto', act ? { id: itemId, file: x.id } : { id: itemId, mode: 'full', file: x.id }).then(function (r) { if (!r.ok) delete pc[kk]; return r; });
      pc[kk].then(function (r) {
        if (at !== list.indexOf(x) || !lb.isConnected) return;
        var box = lb.querySelector('.lbi');
        if (!r.ok) { box.innerHTML = x.src ? '<img alt="" src="' + x.src + '"><p class="sm mut">' + (r.code === 'AUTH' ? '' : act ? '큰 사진을 불러오지 못해 작은 사진으로 보여 드립니다.' : '아직 제출 전이라 미리보기만 보입니다.') + '</p>' : '<p class="err">' + esc(r.code === 'AUTH' ? '' : oldServer(r)) + '</p>'; return; }
        box.innerHTML = '<img alt="' + esc(r.name) + '" src="data:' + r.mime + ';base64,' + r.data + '">';
        var sv = lb.querySelector('[data-lbs]'); sv.disabled = false; sv.onclick = function () { saveBlob({ name: (store ? store + '_' : '') + r.name, mime: r.mime, data: r.data }); };
      });
    }
    lb.addEventListener('click', function (e) {
      if (e.target === lb || e.target.closest('[data-lbc]')) close();
      else if (e.target.closest('[data-lbp]')) show(at - 1);
      else if (e.target.closest('[data-lbn]')) show(at + 1);
    });
    if (lb.showModal) lb.showModal(); else lb.setAttribute('open', ''); dlgPush();
    show(at);
  }
  /* 올리기 전: 큰 사진은 긴 변 1600px로 줄임 (글씨 사진도 읽히는 크기) */
  function shrinkImg(file) {
    return new Promise(function (res) {
      if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(file.type) || (file.size < 1.5 * 1048576 && /^image\/(jpeg|png|webp)$/.test(file.type))) return res(file);
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, 1600 / Math.max(w, h));
        var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
        var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        c.toBlob(function (bl) {
          if (!bl || bl.size >= file.size) return res(file);
          res(new File([bl], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }));
        }, 'image/jpeg', 0.85);
      };
      im.onerror = function () { URL.revokeObjectURL(url); res(file); };
      im.src = url;
    });
  }
  function b64(file) {
    return new Promise(function (res, rej) { var fr = new FileReader(); fr.onload = function () { res(String(fr.result).split(',')[1] || ''); }; fr.onerror = rej; fr.readAsDataURL(file); });
  }
  function mimeOf(f) {
    if (f.type) return f.type;
    var e = (f.name.split('.').pop() || '').toLowerCase();
    return { hwp: 'application/x-hwp', hwpx: 'application/vnd.hancom.hwpx', heic: 'image/heic', csv: 'text/csv' }[e] || 'application/octet-stream';
  }
  function oldServer(r) { return r.err === '알 수 없는 요청입니다.' ? '서버를 새 버전으로 배포한 뒤에 쓸 수 있습니다.' : r.err; }

  /* 단톡방(구글챗) 알림 체크: 매장에 보이는 항목만. 새로 올릴 때·나만 보기였던 항목을 공개할 때 기본 켜짐 */
  function chatBoxHtml(px, on) {
    return '<div class="fld rpbox" id="' + px + 'ChatW"><label class="chk" style="margin:0"><input type="checkbox" id="' + px + 'Chat"' + (on ? ' checked' : '') + '> 단톡방에 알림 보내기</label>' +
      '<p class="sm mut" style="margin:4px 0 0">구글챗 단톡방에 제목·짧은 요약·링크를 보냅니다. 보내지 않으려면 체크를 끄세요.</p></div>';
  }
  function chatBoxSync(px) { var pub = $('#' + px + 'Pub'); $('#' + px + 'ChatW').hidden = !pub.checked; pub.addEventListener('change', function () { $('#' + px + 'ChatW').hidden = !pub.checked; }); }
  function chatToast(sent, r, base) {
    if (!sent) return toast(base);
    if (r.chat === 'sent') return toast(base + ' 단톡방에도 알렸습니다.');
    if (r.chat === 'nohook') return toast(base + ' 단톡방 연결(IFTTT 키)이 아직 설정되지 않아 알림은 보내지 않았습니다.');
    if (r.chat === 'fail') return toast(base + ' 단톡방 알림은 보내지 못했습니다.');
    toast(base + ' 단톡방 알림은 서버를 새 버전으로 배포한 뒤부터 보내집니다.');
  }

  function editNotice(n) {
    var h = st.home, isNew = !n, stores = pickStores(n && n.targets);
    n = n || { title: '', body: '', link: '', important: false, target: '전체', targets: [], pub: true };
    var pick = !!(n.targets && n.targets.length), sel = pick ? n.targets.slice() : [];
    var body =
      '<label class="fld">제목<input id="nTitle" maxlength="100" value="' + esc(n.title) + '" placeholder="예) 연말 재고조사 일정 안내"></label>' +
      fxField('내용', 'nBody', n.body, 6, 3000, '매장에 알릴 내용') +
      '<label class="fld">링크 <span class="mut">(선택)</span><input id="nLink" type="url" inputmode="url" placeholder="https://" value="' + esc(n.link || '') + '"></label>' +
      '<label class="fld">공지 기한 <span class="mut">(선택 · 이 날까지 보이고, 다음 날부터 「지난 공지」로 내려갑니다)</span><input id="nUntil" type="date" value="' + esc(n.until || '') + '"></label>' +
      '<div class="fld">대상 매장<div class="seg">' + [['all', '전체 매장'], ['pick', '매장 고르기']].map(function (x) {
        return '<label><input type="radio" name="ntm" value="' + x[0] + '"' + ((pick ? 'pick' : 'all') === x[0] ? ' checked' : '') + '><span>' + x[1] + '</span></label>';
      }).join('') + '</div><div id="nPickW"' + (pick ? '' : ' hidden') + '><span class="mut sm" id="nCnt"></span><div class="stores">' +
      stores.map(function (x, i) { return '<label><input type="checkbox" data-nst="' + i + '"' + (sel.indexOf(x) >= 0 ? ' checked' : '') + '>' + esc(x) + '</label>'; }).join('') + '</div></div></div>' +
      '<div class="fld">사진·첨부 파일 <span class="mut">(선택 · 5개까지 · 하나에 10MB)</span><div id="nFiles" class="nfl"></div>' +
      '<label class="btn sm nadd" id="nAddL">' + ico('clip') + '사진·파일 고르기<input type="file" id="nAdd" multiple accept="image/*,.pdf,.xlsx,.xls,.docx,.doc,.pptx,.ppt,.hwp,.hwpx,.txt,.csv,.zip" hidden></label>' +
      '<span class="mut sm nhint">큰 사진은 올릴 때 자동으로 줄여서 빨리 열립니다. 매장은 허브에 로그인해야만 볼 수 있습니다.</span></div>' +
      '<label class="chk"><input type="checkbox" id="nImp"' + (n.important ? ' checked' : '') + '> 중요 공지 (맨 위에 고정)</label>' +
      '<label class="chk"><input type="checkbox" id="nPub"' + (n.pub !== false ? ' checked' : '') + '> 매장에 보이기 (끄면 지역장만 봅니다)</label>' +
      chatBoxHtml('n', isNew || n.pub === false) +
      '<p class="err" id="nErr"></p>';
    openDlg(isNew ? '새 공지' : '공지 수정', body, '<button class="btn" data-close>취소</button><button class="btn pri" id="nSave">' + ico('check') + (isNew ? '올리기' : '저장하기') + '</button>');
    var B = $('#dlgB');
    var cnt = function () { var k = 0; B.querySelectorAll('[data-nst]').forEach(function (b) { if (b.checked) k++; }); $('#nCnt').textContent = '(' + k + ' / ' + stores.length + '곳)'; };
    B.querySelectorAll('input[name="ntm"]').forEach(function (r) { r.onchange = function () { $('#nPickW').hidden = B.querySelector('input[name="ntm"]:checked').value !== 'pick'; }; });
    B.querySelectorAll('[data-nst]').forEach(function (b) { b.onchange = cnt; }); cnt(); grpMount($('#nPickW .stores'), stores, 'data-nst'); chatBoxSync('n');
    var files = (n.files || []).map(function (x) { return { id: x.id, name: x.name, mime: x.mime, size: x.size }; }), busy = 0;
    var drawFiles = function () {
      $('#nFiles').innerHTML = files.map(function (x, i) {
        return '<div class="nfr' + (x.err ? ' bad' : '') + '">' + ico(/^image\//.test(x.mime || '') ? 'img' : 'file') + '<span class="nfn">' + esc(x.name) + '</span>' +
          '<span class="mut sm">' + (x.up ? '올리는 중…' : x.err ? esc(x.err) : fsize(x.size)) + '</span>' +
          (x.up ? '' : '<button class="link" data-frm="' + i + '" aria-label="빼기">빼기</button>') + '</div>';
      }).join('');
      $('#nAddL').hidden = files.length >= 5;
      B.querySelectorAll('[data-frm]').forEach(function (b) { b.onclick = function () { files.splice(+b.dataset.frm, 1); drawFiles(); }; });
    };
    drawFiles();
    $('#nAdd').onchange = function () {
      var picked = Array.prototype.slice.call(this.files || []); this.value = '';
      var room = 5 - files.length; if (picked.length > room) toast('첨부는 5개까지라서 ' + Math.max(room, 0) + '개만 올립니다.');
      picked.slice(0, Math.max(room, 0)).forEach(function (f) {
        var it = { name: f.name, mime: mimeOf(f), size: f.size, up: true }; files.push(it); busy++; drawFiles();
        var done = function (msg, file) { busy--; it.up = false; if (msg) it.err = msg; else { it.id = file.id; it.name = file.name; it.mime = file.mime; it.size = file.size; } drawFiles(); };
        shrinkImg(f).then(function (g) {
          if (g.size > 10 * 1048576) return done('10MB가 넘어 올릴 수 없습니다.');
          return b64(g).then(function (data) { return api('noticeUpload', { name: g.name, mime: mimeOf(g), data: data }); })
            .then(function (r) { if (!r.ok) return done(r.code === 'AUTH' ? '다시 로그인해 주세요.' : oldServer(r)); done('', r.file); });
        }).catch(function () { done('파일을 읽지 못했습니다.'); });
      });
    };
    $('#nSave').onclick = function () {
      var err = function (m) { $('#nErr').textContent = m; };
      var title = $('#nTitle').value.trim(), link = $('#nLink').value.trim(), mode = B.querySelector('input[name="ntm"]:checked').value, targets = [];
      B.querySelectorAll('[data-nst]').forEach(function (b) { if (b.checked) targets.push(stores[+b.dataset.nst]); });
      if (!title) return err('제목을 적어 주세요.');
      if (link && !safeUrl(link)) return err('링크는 https:// 로 시작하는 주소만 넣을 수 있습니다.');
      if (mode === 'pick' && !targets.length) return err('매장을 한 곳 이상 골라 주세요.');
      if (busy) return err('파일을 올리는 중입니다. 끝난 뒤 다시 눌러 주세요.');
      if (files.some(function (x) { return x.err; })) return err('올리지 못한 파일이 있습니다. 「빼기」를 누른 뒤 저장해 주세요.');
      var payload = { title: title, body: fxVal('#nBody'), link: link, important: $('#nImp').checked, pub: $('#nPub').checked, targets: mode === 'pick' && targets.length < stores.length ? targets : [], files: files.map(function (x) { return { id: x.id }; }), until: $('#nUntil').value || '' };
      if (payload.until && payload.until < st.home.today) return err('공지 기한은 오늘이나 그 뒤 날짜로 골라 주세요.');
      payload.chat = payload.pub && $('#nChat').checked;
      if (!isNew) payload.id = n.id;
      var b = $('#nSave'); b.disabled = true; b.textContent = '저장 중…'; err('');
      api('noticeSave', { notice: payload }).then(function (r) {
        b.disabled = false; b.innerHTML = ico('check') + (isNew ? '올리기' : '저장하기');
        if (!r.ok) { if (!told(r)) err(oldServer(r)); return; }
        closeDlg(); chatToast(payload.chat, r, isNew ? '공지를 올렸습니다.' : '저장했습니다.');
        st.nOpen = true; st.nItem = r.id; reload();
      });
    };
  }
  function delNotice(n) {
    if (!n || !confirm('공지 「' + n.title + '」을 지울까요?\n읽음 기록도 함께 지워지고, 되돌릴 수 없습니다.')) return;
    api('noticeDelete', { id: n.id }).then(function (r) {
      if (!r.ok) { if (!told(r)) alert(oldServer(r)); return; }
      toast('지웠습니다.'); st.nItem = null; reload();
    });
  }
  function noticeReads(id) {
    var n0 = findN(id);
    openDlg(n0 ? n0.title : '읽음 현황', '<p class="muted">불러오는 중…</p>', false);
    api('noticeReads', { id: id }).then(function (r) {
      if (!r.ok) { if (!told(r)) openDlg('읽음 현황', '<p class="err">' + esc(oldServer(r)) + '</p>'); return; }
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

  /* 일정·취합 카드의 긴 내용: 3줄이 넘을 때만 「더 보기」를 보여 주고 눌러서 펼치기·접기 */
  function fitIb(P) {
    P.querySelectorAll('.ibw').forEach(function (w) {
      var p = w.querySelector('.ib'), b = w.querySelector('.ibm'); if (!p || !b) return;
      if (!p.classList.contains('open')) b.hidden = !(p.scrollHeight > p.clientHeight + 2);
      b.onclick = function (e) { e.stopPropagation(); var o = p.classList.toggle('open'); b.textContent = o ? '접기' : '더 보기'; };
    });
  }
  function bindPage(root) {
    var P = root || $('#page');
    fitIb(P);
    P.querySelectorAll('[data-goto]').forEach(function (b) { b.onclick = function () { go(b.dataset.goto); }; });
    P.querySelectorAll('[data-item]').forEach(function (b) { b.onclick = function () { focusItem(b.dataset.item); }; if (b.tagName === 'LI') b.onkeydown = function (e) { if (e.key === 'Enter') focusItem(b.dataset.item); }; });
    P.querySelectorAll('[data-rgfocus]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var rr = regFind(b.dataset.rgfocus); if (b.tagName === 'LI' && rr && rr.card) go('card'); else if (b.tagName === 'LI' && rr && rr.wear) go('wear'); else if (b.tagName === 'LI' && rr && regGo(rr) === '#rec') go('rec'); else if (b.tagName === 'LI' && rr && rr.mg) go('mgmt'); else if (b.tagName === 'LI' && rr && regGo(rr)) window.open(regGo(rr), '_blank', 'noopener'); else regFocus(b.dataset.rgfocus); }; });
    P.querySelectorAll('.nstack [data-hold]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); holdDlg(b.dataset.hold, b.dataset.at); }; });
    P.querySelectorAll('[data-rgauto]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); regAutoGet(b.dataset.rgauto); }; });
    P.querySelectorAll('[data-rgmine]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); regMineSet(b.dataset.rgmine, !b.dataset.on); }; });
    P.querySelectorAll('[data-rgdone]').forEach(function (b) {
      b.onclick = function (e) {
        e.stopPropagation(); var r = regFind(b.dataset.rgdone); if (!r || r.busy) return;
        var nv = !r.done; r.done = nv; r.busy = true; go(st.page, true);   // 바로 반영하고 서버에 저장
        api('regDone', { id: r.id, done: nv }).then(function (x) {
          r.busy = false;
          if (!x.ok) { r.done = !nv; go(st.page, true); if (!told(x)) toast(oldServer(x)); return; }
          toast('「' + r.title + '」 ' + (nv ? regDoneW(r) + '로 표시했습니다.' : '완료 표시를 풀었습니다.'));
        });
      };
    });
    P.querySelectorAll('[data-rgopen]').forEach(function (d) { d.addEventListener('toggle', function () { st.rgOpen = st.rgOpen || {}; st.rgOpen[d.dataset.rgopen] = d.open; }); });
    P.querySelectorAll('[data-rgchild]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); editItem(null, { parent: b.dataset.rgchild }); }; });
    P.querySelectorAll('[data-rgstep]').forEach(function (b) {
      b.onclick = function (e) {
        e.stopPropagation(); var r = regFind(b.dataset.rgstep), i = +b.dataset.i; if (!r || r.busy) return;
        var was = { steps: (r.steps || []).slice(), done: r.done }, on = (r.steps || []).indexOf(i) < 0, n = regFlowSteps(r.flow).length;
        r.steps = on ? (r.steps || []).concat([i]) : (r.steps || []).filter(function (x) { return x !== i; });
        if (r.steps.length >= n) r.done = true; else if (!on) r.done = false;   // 다 체크하면 완료, 하나 풀면 같이 풀림
        r.busy = true; go(st.page, true);
        api('regStep', { id: r.id, i: i, on: on }).then(function (x) {
          r.busy = false;
          if (!x.ok) { r.steps = was.steps; r.done = was.done; go(st.page, true); if (!told(x)) toast(oldServer(x)); return; }
          r.steps = x.steps || r.steps; if (x.done !== undefined) r.done = x.done;
          if (r.done && !was.done) toast('「' + r.title + '」 단계를 모두 마쳐 ' + regDoneW(r) + '로 표시했습니다.');
          go(st.page, true);
        });
      };
    });
    P.querySelectorAll('[data-res]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); results(b.dataset.res); }; });
    P.querySelectorAll('[data-do]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); doItem(b.dataset.do); }; });
    P.querySelectorAll('[data-pmo]').forEach(function (b) {
      var open = function () { promoView(find(b.dataset.pmo)); };
      b.onclick = function (e) { if (e.target.closest('[data-edit],[data-del],[data-copy]')) return; open(); };
      b.onkeydown = function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target === b) { e.preventDefault(); open(); } };
    });
    P.querySelectorAll('[data-iview]').forEach(function (b) {
      b.onclick = function (e) { if (e.target.closest('button,a,summary,details,input,label')) return; itemView(b.dataset.iview); };
      b.onkeydown = function (e) { if (e.key === 'Enter' && e.target === b) { e.preventDefault(); itemView(b.dataset.iview); } };
    });
    P.querySelectorAll('[data-edit]').forEach(function (b) { b.onclick = function () { editItem(find(b.dataset.edit)); }; });
    P.querySelectorAll('[data-copy]').forEach(function (b) { b.onclick = function () { copyItem(find(b.dataset.copy)); }; });
    P.querySelectorAll('[data-del]').forEach(function (b) { b.onclick = function () { delItem(find(b.dataset.del)); }; });
    P.querySelectorAll('[data-mark]').forEach(function (b) { b.onclick = function () { markLink(find(b.dataset.mark), b.dataset.v === '1', b); }; });
    P.querySelectorAll('[data-none]').forEach(function (b) { b.onclick = function () { markNone(find(b.dataset.none), b.dataset.v === '1', b); }; });
    P.querySelectorAll('[data-fin]').forEach(function (b) { b.onclick = function () { finItem(find(b.dataset.fin), b.dataset.v === '1', b); }; });
    P.querySelectorAll('[data-fill]').forEach(function (b) { b.onclick = function () { fillForm(find(b.dataset.fill)); }; });
    bindActs(P);
  }
  function find(id) { return st.home.items.concat(st.home.promos || []).filter(function (x) { return x.id === id; })[0]; }
  /* ---------- 프로모션: 일정·취합 목록에서 빼고 홈에서만 요약 ---------- */
  var PROMO_RE = /^\[프로모션\]\s*/;
  function isPromo(it) { return it && it.type === '일정' && PROMO_RE.test(it.title || ''); }
  function splitPromo(h) { h.promos = h.items.filter(isPromo); h.items = h.items.filter(function (it) { return !isPromo(it); }); }
  function promoCardHtml() {
    var h = st.home, A = isAdmin(), t = h.today, end = addDays(t, PROMO_SOON);
    var rows = (h.promos || []).filter(function (it) { var s0 = it.start || it.due, e0 = it.due || it.start; return e0 && e0 >= t && s0 <= end; })
      .map(function (it) {
        var s0 = it.start || it.due, e0 = it.due || it.start, on = s0 <= t;
        return { it: it, s0: s0, e0: e0, on: on, left: Math.round((dt(on ? e0 : s0) - dt(t)) / 864e5) };
      })
      .sort(function (a, b) { return (a.on === b.on ? 0 : a.on ? -1 : 1) || (a.on ? a.e0.localeCompare(b.e0) : a.s0.localeCompare(b.s0)); });
    var nOn = rows.filter(function (r) { return r.on; }).length, nSoon = rows.length - nOn;
    var list = rows.length ? '<ul class="pml">' + rows.map(function (r) {
      var it = r.it, kind = /^스팟/.test(it.body || '') ? '스팟' : '정규';
      /* 프로모션은 마감이 아닌 행사 기간: 빨강·노랑·연두(마감 색)와 「남음」은 쓰지 않고 파랑(진행 중)·회색(시작 전)만 */
      var st0 = r.on ? (r.left === 0 ? '오늘 종료' : r.left === 1 ? '내일 종료' : md(r.e0).replace(/\(.\)$/, '') + ' 종료 · ' + r.left + '일 뒤') : (r.left === 1 ? '내일 시작' : r.left + '일 뒤 시작');
      return '<li class="' + (r.on ? 'on' : 'soon') + '" data-pmo="' + esc(it.id) + '" title="눌러서 행사 내용 보기"><span class="prk' + (kind === '스팟' ? ' s' : '') + '">' + kind + '</span><b>' + esc(it.title.replace(PROMO_RE, '')) + '</b>' +
        '<span class="pmd">' + md(r.s0) + ' ~ ' + md(r.e0) + '</span><span class="pms ' + (r.on ? (r.left <= 2 ? 'b end' : 'b') : 'g') + '">' + st0 + '</span>' +
        '<span class="pma"><button type="button" class="pmv" aria-label="' + esc(it.title.replace(PROMO_RE, '')) + ' 내용 보기">내용 보기 ›</button></span></li>';
    }).join('') + '</ul>' : '<p class="empty">진행 중이거나 한 달 안에 시작하는 프로모션이 없습니다.' + (A ? ' 「불러오기」로 최신 파일을 읽어 오세요.' : '') + '</p>';
    return '<section class="card pmc ptop"><h2>' + ico('tag') + '프로모션 <span class="mut sm" style="font-weight:600">진행 중 ' + nOn + '건 · 다가오는 행사 ' + nSoon + '건</span>' +
      (A ? '<button class="btn sm" data-act="promo" style="margin-left:auto">' + ico('cal') + '불러오기</button>' : '') + '</h2>' + list + '</section>';
  }
  var PROMO_SOON = 31;   // 홈 프로모션 카드: 며칠 안에 시작하는 행사까지 보일지
  function promoFileUrl(it) {   // 행사에 저장된 파일 주소 → 없으면 메뉴의 「프로모션 일정」 바로가기
    var u = safeUrl(it && it.link);
    if (/^https:\/\/docs\.google\.com\/spreadsheets\//.test(u)) return u;
    var m = (st.home.menus || []).filter(function (x) { return /프로모션/.test(String(x.name || '')) && safeUrl(x.url); })[0];
    return m ? safeUrl(m.url) : '';
  }
  function promoView(it) {
    if (!it) return;
    var t = st.home.today, s0 = it.start || it.due, e0 = it.due || it.start, on = s0 <= t;
    var body = String(it.body || ''), cut = body.indexOf('\n\n');
    var head = cut >= 0 ? body.slice(0, cut) : body, detail = cut >= 0 ? body.slice(cut + 2).trim() : '';
    var kind = /^스팟/.test(head) ? '스팟' : '정규';
    var left = Math.round((dt(on ? e0 : s0) - dt(t)) / 864e5);
    var state = on ? (left === 0 ? '오늘 종료' : left + '일 뒤 종료') : (left === 1 ? '내일 시작' : left + '일 뒤 시작');
    var secs = detail ? detail.split(/\n(?=■ )/).map(function (b) {
      var nl = b.indexOf('\n'), name = /^■ /.test(b) ? b.slice(2, nl < 0 ? b.length : nl) : '', txt = name ? (nl < 0 ? '' : b.slice(nl + 1)) : b;
      return '<div class="pmsec">' + (name ? '<h4>' + esc(name) + '</h4>' : '') + '<p>' + esc(txt.trim()) + '</p></div>';
    }).join('') : '<p class="empty" style="margin:4px 0 0">행사 내용이 아직 들어오지 않았어요. 아래 「프로모션 파일 열기」로 확인해 주세요.' + (isAdmin() ? '<br>「불러오기」를 한 번 더 하면 내용이 채워집니다.' : '') + '</p>';
    var url = promoFileUrl(it);
    openDlg(it.title.replace(PROMO_RE, ''),
      '<div class="pmhd"><span class="prk' + (kind === '스팟' ? ' s' : '') + '">' + kind + '</span><b>' + md(s0) + ' ~ ' + md(e0) + '</b><span class="pms ' + (on ? 'b' : 'g') + '">' + state + '</span></div>' + secs,
      (url ? '<a class="btn pri" href="' + esc(url) + '" target="_blank" rel="noopener">' + ico('ext') + '프로모션 파일 열기</a>' : '') + '<span style="flex:1"></span>' + (isAdmin() ? '<button class="btn" id="pmE">' + ico('edit') + '수정</button><button class="btn warn" id="pmD">' + ico('trash') + '삭제</button>' : '') + '<button class="btn" data-close>닫기</button>');
    if (isAdmin()) { $('#pmE').onclick = function () { editItem(it); }; $('#pmD').onclick = function () { closeDlg(); delItem(it); }; }
  }
  function doItem(id) { var it = find(id); if (!it) return; if (it.type === '양식') fillForm(it); else if (it.type === '명단') fillRoster(it); else focusItem(id); }

  /* 근무현황 화면으로 옮겨서 예전 「주요 일정·근무인원」 시트 바로가기는 숨김 */
  function cleanMenus(a) { return (a || []).filter(function (m) { return !/주요\s*일정.*근무\s*인원/.test(String(m.name || '').replace(/[·.ㆍ\s]/g, ' ')); }); }
  /* ---------- 할 일 (2026-12-29): 일정·취합·정기 업무·본사 보고·내 할 일을 한 목록으로 ----------
   * 탭 없이 때로만 묶음: 지금 할 것(지난 것·3일 안) → 다음 주까지 → 나중에 할 것(접힘) → 끝난 것(접힘).
   * 종류는 줄마다 표시(매장·본사·나만·일정). 줄을 누르면 그 자리에서 창이 열려 내용·댓글·단계·고치기를 모두 처리. */
  var TDK = { s: ['매장', 'c-s'], h: ['본사', 'c-hq'], m: ['나만', 'c-ok'], e: ['일정', ''] };
  var TDG = ['지금 할 것', '다음 주까지', '나중에 할 것', '끝난 것'];
  function tdList() {
    var h = st.home, A = isAdmin(), t = h.today, lim = dDiff(t, weekRange(t)[1]) + 7, out = [];
    var put = function (o) { o.g = o.fin ? 3 : o.n === null ? (o.k === 'm' ? 0 : 2) : o.n <= 3 ? 0 : o.n <= lim ? 1 : 2; out.push(o); };
    h.items.forEach(function (it) {
      var c = isColl(it), past = phase(it) === 'past', soon = phase(it) === 'soon', sp = spanOf(it);
      var run = !c && !soon && !past && (it.start || '') < t && it.start;   // 며칠 이어지는 일정이 진행 중
      put({ id: 'i:' + it.id, k: c ? 's' : 'e', o: it, n: soon ? it.startIn : run ? (it.due ? 0 : null) : dOf(it), d: soon ? it.start : it.due || it.start || '', from: soon && it.start !== it.due, run: run,
        a: sp ? (c ? sp[1] : sp[0]) : '', b: sp ? sp[1] : '', fin: !!it.closed || (!A && (c ? myDone(it) || (isOpen(it) && past) : past)), at: it.closed || (it.mine && it.mine.at) || it.due || '' });
    });
    (regList() || []).forEach(function (r) { put({ id: 'r:' + r.id, k: regIsHq(r) ? 'h' : 's', o: r, r: 1, n: regD(r), d: r.due || '', a: r.due || '', b: r.due || '', fin: !!r.done, at: r.due || '' });
      if (r.mg && !r.done && (!A ? !!r.mg.ym : r.mg.wait || (r.mg.ym && !r.mg.closed && r.mg.n === r.mg.done))) out[out.length - 1].g = 0; });   // 월 관리지표: 열린 날부터 마칠 때까지 「지금 할 것」에
    if (A && fuelDue()) put({ id: 'f:fuel', k: 'm', f: 1, o: { id: 'fuel', title: +h.fuel.ym.slice(5) + '월 유류 단가 넣기' }, n: null, d: '', a: '', b: '', fin: false, at: '' });
    ((st.my || st.myOld || {}).list || []).forEach(function (m) {
      if (m.kind === '메모') return;
      var n = m.date ? dDiff(t, m.date) : null;
      put({ id: 'm:' + m.id, k: 'm', o: m, n: n, d: m.date || '', a: m.date || '', b: m.date || '', fin: !!m.done || (m.kind === '일정' && n < 0), at: (m.doneAt === 'now' ? t : m.doneAt) || m.date || '' });
    });
    var v = function (x) { return x.n === null ? 9999 : x.n; };
    return out.map(function (x, i) { x.i = i; return x; }).sort(function (a, b) {
      return a.g - b.g || (a.g === 3 ? String(b.at).localeCompare(String(a.at)) : v(a) - v(b) || (b.o.star ? 1 : 0) - (a.o.star ? 1 : 0) || String(a.o.time || '99').localeCompare(String(b.o.time || '99'))) || a.i - b.i;
    });
  }
  /* 이번 달 유류 단가 (2026-12-31, 지역장): 실비정산에 넣을 단가를 아직 안 넣었으면 「지금 할 것」에 한 줄. 공지 전이면 3일 미룸 */
  function fuelDue() { var f = st.home.fuel; return !!f && !f.unit && String(ls('dg_fuelZ') || '') <= st.home.today; }
  function fuelDlg() {
    var f = st.home.fuel, m = +f.ym.slice(5);
    openDlg(m + '월 유류 단가', '<label class="fld">1km당 금액 (원)<input id="fuU" inputmode="numeric" autocomplete="off" placeholder="' + (f.prev ? '지난달 ' + f.prev : '예) 264') + '"></label><p class="hint">공지된 휘발유 단가만 적으면 됩니다. ' + m + '월 정산 시트에 들어가고 유류비가 다시 계산됩니다.</p>', '<button class="btn" id="fuZ" style="margin-right:auto">아직 공지 전 · 3일 뒤 다시</button><button class="btn pri" id="fuS">저장</button>');
    $('#fuU').focus(); $('#fuU').onkeydown = function (e) { if (e.key === 'Enter' && !e.isComposing) $('#fuS').click(); };
    $('#fuZ').onclick = function () { ls('dg_fuelZ', addDays(st.home.today, 3)); closeDlg(); toast(md(addDays(st.home.today, 3)) + '에 다시 보여 드립니다.'); tdRe(); };
    $('#fuS').onclick = function () {
      var v = +$('#fuU').value.replace(/[^\d.]/g, ''); if (!v) { $('#fuU').focus(); return; }
      api('costUnit', { ym: f.ym, unit: v }).then(function (r) { if (!r.ok) { if (!told(r)) toast(oldServer(r)); return; } f.unit = v; CS = null; closeDlg(); toast(m + '월 유류 단가 ' + v + '원을 저장했습니다.' + (r.file ? '' : ' ' + m + '월 정산을 시작하면 저절로 들어갑니다.')); tdRe(); });
    };
  }
  function tdRow(x) {
    if (x.f) return '<li class="tdr" id="td-f-fuel" data-td="f:fuel"><span class="tdc"></span><span class="tdd y">이번 달</span><i class="chp tdk ' + TDK.m[1] + '">' + TDK.m[0] + '</i><div class="tdt"><button type="button" class="tdo" data-tdo="f:fuel">' + esc(x.o.title) + '</button><small>실비정산 유류비에 쓰입니다' + (st.home.fuel.prev ? ' · 지난달 ' + st.home.fuel.prev + '원' : '') + '</small></div><span class="tdp"></span><span class="tdb"><button class="btn sm pri" data-tdo="f:fuel">단가 넣기</button></span></li>';
    var o = x.o, A = isAdmin(), it = x.id.charAt(0) === 'i', my = x.k === 'm', c = it && isColl(o), id = esc(o.id), ck = '', pr = '', bt = [], mt = [];
    var a = function (u, lb) { return '<a class="btn sm" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(o.title) + ' ' + lb + '">' + lb + '</a>'; };
    if (my) {
      if (o.kind === '할일') ck = '<button class="myc' + (o.done ? ' on' : '') + '" data-mydone="' + id + '" aria-label="' + esc(o.title) + (o.done ? ' 완료 취소' : ' 완료') + '">' + ico('check') + '</button>';
      if (o.time) mt.push(esc(o.time)); if (o.memo) mt.push(esc(fxPlain(o.memo).split('\n')[0].slice(0, 60))); if (attCount('m:' + o.id) || (st.attLink || {})['m:' + o.id]) mt.push(myClip(o));
      bt.push('<button class="mys' + (o.star ? ' on' : '') + '" data-mystar="' + id + '" aria-label="중요 표시" aria-pressed="' + !!o.star + '">★</button>');
    } else if (x.r) {
      var L = o.card ? '#card' : o.wear ? '#wear' : safeUrl(o.link), S = A ? regFlowSteps(o.flow).length : 0, K = A ? regKids(o) : [];
      if (A && (x.k === 'h' || o.sd)) ck = regDoneBtn(o);
      else if (!A && !o.auto && o.mine !== undefined && !(o.done && !o.mine)) ck = '<button class="myc' + (o.mine ? ' on' : '') + '" data-rgmine="' + id + '"' + (o.mine ? ' data-on="1"' : '') + ' aria-label="' + esc(o.title) + (o.mine ? ' 제출 취소' : ' 제출 완료로 표시') + '" title="' + (o.mine ? '제출 취소' : '제출했어요') + '">' + ico('check') + '</button>';
      if (o.rep === REG_WEEKLY && !/매주/.test(o.note || '')) mt.push('매주 월요일'); if (o.note) mt.push(esc(o.note)); if (A && x.k !== 'h' && o.pub === false) mt.push('비공개');
      if (o.mg && mgNote(o.mg)) mt.push(mgNote(o.mg));
      if (S) mt.push('단계 ' + (o.steps || []).filter(function (i) { return i < S; }).length + '/' + S); if (K.length) mt.push('하위 취합 ' + K.filter(kidDone).length + '/' + K.length);
      var q = A && (o.card || o.sub); if (q) pr = '제출 <strong>' + q.done + '</strong>/' + q.n;
      if (!A && o.auto && !o.done) pr = '<button class="link" data-rgauto="' + id + '" aria-label="' + esc(o.title) + ' 본사 시트 다시 확인">제출 확인</button>';
      if (L) bt.push(a(L, !A && o.card && o.done ? '보기' : regLb(o)));
    } else {
      var u = (!A && o.my && safeUrl(o.my.l)) || safeUrl(o.link), dn = myDone(o), no = myNone(o);
      if (A) ck = '<button class="myc' + (o.closed ? ' on' : '') + '" data-fin="' + id + '" data-v="' + (o.closed ? 0 : 1) + '" aria-label="' + esc(o.title) + (o.closed ? ' 완료 취소' : ' 완료하기') + '" title="' + (o.closed ? '완료 취소' : '완료하기') + '">' + ico('check') + '</button>';
      else if (o.type === '링크' && !no && !o.auto) ck = '<button class="myc' + (dn ? ' on' : '') + '" data-mark="' + id + '" data-v="' + (dn ? 0 : 1) + '" aria-label="' + esc(o.title) + (dn ? ' 완료 취소' : ' 다 했어요') + '" title="' + (dn ? '완료 취소' : '다 했어요') + '">' + ico('check') + '</button>';
      if (A && !o.pub) mt.push('비공개'); if (x.run || (x.from && o.due)) mt.push(period(o)); if (!A && o.my && o.my.v) mt.push(esc(o.my.v));
      if (attCount('i:' + o.id)) mt.push(ico('clip') + attCount('i:' + o.id));
      if (c) pr = A ? '제출 <strong>' + o.done + '</strong>' + (isOpen(o) ? '곳' : '/' + o.total) : no ? '해당없음' : dn ? '제출함' : isOpen(o) ? '해당 매장만' : '';
      if (!A && o.auto && !no) pr = o.auto.ok ? '<span class="rgau">' + ico('check') + '시트에서 확인됨</span>' : '<button class="link" data-itauto="' + id + '" aria-label="' + esc(o.title) + ' 시트 다시 확인">제출 확인</button>';
      if (A) { if (c) bt.push('<button class="btn sm" data-res="' + id + '">제출 현황</button>'); else if (u) bt.push(a(u, '열기')); }
      else if (no) bt.push('<button class="btn sm" data-none="' + id + '" data-v="0">해당없음 취소</button>');
      else {
        if (c && !dn && noneOk(o)) bt.push('<button class="btn sm na" data-none="' + id + '" data-v="1" title="낼 내용이 없으면 눌러 주세요. 제출로 기록됩니다.">해당없음</button>');
        if (o.type === '양식' || o.type === '명단') bt.push('<button class="btn sm' + (dn ? '' : ' pri') + '" data-fill="' + id + '">' + (dn ? '고치기' : '작성하기') + '</button>');
        else if (u && !o.closed) bt.push(a(u, '열기'));
      }
    }
    var uq = x.fin ? '' : x.n === null || (x.r === undefined && x.k === 'e' && x.n < 0 && !o.due) ? '' : urgCls(x.n), late = A && it && !o.closed && phase(o) === 'past';
    var d1 = x.fin ? '끝남' : x.run ? '진행 중' : x.n === null ? (x.r ? '마감 미정' : my ? '날짜 없음' : '상시') : dLabel(x.n).replace(' 남음', x.from ? ' 뒤 시작' : ' 남음');
    if (late && c && missing(o) === 0) mt.push('모두 제출 · 완료를 눌러 정리하세요');
    return '<li class="tdr' + (x.fin ? ' fin' : '') + '" id="td-' + esc(x.id.replace(':', '-')) + '" data-td="' + esc(x.id) + '">' + '<span class="tdc">' + ck + '</span>' +
      '<span class="tdd ' + (uq === 'r' || uq === 'y' ? uq : '') + '">' + d1 + (x.d ? '<small>' + md(x.run && o.due ? o.due : x.d) + (x.run && o.due ? '까지' : '') + '</small>' : '') + '</span>' +
      '<i class="chp tdk ' + TDK[x.k][1] + '">' + TDK[x.k][0] + '</i>' +
      '<div class="tdt"><button type="button" class="tdo" data-tdo="' + esc(x.id) + '">' + esc(o.title) + '</button>' + (mt.length || it ? '<small>' + mt.join(' · ') + (it ? cmCnt('i:' + o.id, o.cm) : '') + '</small>' : '') + '</div>' +
      '<span class="tdp">' + pr + '</span><span class="tdb">' + bt.join('') + '</span></li>';
  }
  function tdRe() { if (st.page === 'home') homeTd(); else if (st.page === 'sched') drawSched(); }
  function tdBind(root) { root.querySelectorAll('.tdr').forEach(function (l) { l.onclick = function (e) { var b = e.target.closest('button,a,.sverr'); if (!b || b.dataset.tdo) tdOpen(l.dataset.td); }; }); }
  /* 홈 「지금 할 것」: 「할 일」 화면의 첫 묶음 그대로. 예전 매장 업무·본사 보고·내 할 일 카드와 숫자 카드를 대신함 */
  var HTD_N = 8;
  function homeTd() {
    var c = $('#homeTd'); if (!c) return;
    var L = tdList(), a = L.filter(function (x) { return x.g === 0; }), b = L.filter(function (x) { return x.g === 1; }).length, more = a.length - HTD_N;
    c.innerHTML = '<h2>' + TDG[0] + ' <span class="cnt">' + a.length + '</span><button class="btn sm" data-tdadd>' + ico('plus') + '내 할 일 적기</button></h2>' +
      (a.length ? '<ul class="tdl">' + a.slice(0, HTD_N).map(tdRow).join('') + '</ul>' : '<p class="tdn">' + ico('check') + '3일 안에 끝낼 일이 없습니다.</p>') +
      '<button class="tdall" data-goto="sched">' + (more > 0 ? '지금 할 것 ' + more + '건 더' + (b ? ' · ' : '') : '') + (b ? '다음 주까지 ' + b + '건' : more > 0 ? '' : '할 일 전체') + ' 보기 ›</button>';
    tdBind(c); myBindRows(c, homeTd); bindPage(c);
    c.querySelector('[data-tdadd]').onclick = function () { myEdit({ kind: '할일' }, tdRe); };
  }
  function tdOpen(k) {
    var id = k.slice(2); if (k === 'f:fuel') { fuelDlg(); return; }
    if (k.charAt(0) === 'i') itemView(id); else if (k.charAt(0) === 'r') regView(id); else myEdit(myFind(id), tdRe);
  }
  /* 정기 업무·본사 보고 창: 카드에 있던 단계·하위 취합·고치기를 한 창에. 단계를 체크하면 창도 바로 새로 그림 */
  function regView(id) {
    var r = regFind(id); if (!r) return;
    openDlg(r.title, '<div class="rgv" data-rgv="' + esc(id) + '"></div>'); regViewSync();
  }
  function regViewSync() {
    var v = $('#dlg[open] .rgv'), r = v && regFind(v.dataset.rgv); if (!r) return;
    st.rgOpen = st.rgOpen || {}; st.rgOpen[r.id] = true; v.innerHTML = regCard(r); bindPage(v);
    v.querySelectorAll('[data-rgedit]').forEach(function (b) { b.onclick = function () { regEdit(regFind(b.dataset.rgedit)); }; });
    var k = v.querySelector('.rgck'); if (k) { var kb = document.createElement('span'); kb.className = 'rgvl'; kb.textContent = r.done ? regDoneW(r) : regDoneW(r) + '로 표시'; kb.onclick = function () { k.click(); }; k.after(kb); }
    v.querySelectorAll('a.rggo').forEach(function (b) { b.classList.add('btn', 'pri', 'sm'); });
  }
  function tdFlash(k) {
    var el = document.getElementById('td-' + k.replace(':', '-')); if (!el) return;
    var d = el.closest('details'); if (d) d.open = true;
    el.classList.add('flash'); if (el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(function () { el.classList.remove('flash'); }, 2400);
  }
  function tdCal(all) {
    var h = st.home, M = st.sm || h.today.slice(0, 7), first = M + '-01', nx = dt(first); nx.setUTCMonth(nx.getUTCMonth() + 1);
    var last = addDays(ymdOf(nx), -1), pad = (dt(first).getUTCDay() + 6) % 7, s = '';
    for (var i = 0; i < pad; i++) s += '<span></span>';
    for (var d = first; d <= last; d = addDays(d, 1)) {
      var L = all.filter(function (x) { return x.a && x.a <= d && x.b >= d; }), n = L.filter(function (x) { return !x.fin; }).length, w = dt(d).getUTCDay();
      s += '<button type="button" data-tdd="' + d + '" class="' + (n ? 'd ' : '') + (d === h.today ? 't ' : '') + (d === st.tdd ? 'on ' : '') + (w === 0 ? 'su' : '') + '" aria-label="' + md(d) + ' 할 일 ' + L.length + '건" aria-pressed="' + (d === st.tdd) + '">' + (+d.slice(8)) + '</button>';
    }
    return '<section class="card tdcal"><h2><button class="btn sm" data-sm="-1" aria-label="이전 달">' + ico('left') + '</button><span>' + (M.slice(0, 4) !== h.today.slice(0, 4) ? M.slice(0, 4) + '년 ' : '') + (+M.slice(5)) + '월</span><button class="btn sm" data-sm="1" aria-label="다음 달">' + ico('right') + '</button></h2>' +
      '<div class="tdm">' + '월화수목금토일'.split('').map(function (c) { return '<em>' + c + '</em>'; }).join('') + s + '</div></section>';
  }
  function tdMemo() {
    var L = ((st.my || st.myOld || {}).list || []).filter(function (x) { return x.kind === '메모'; }).sort(function (a, b) { return (b.star ? 1 : 0) - (a.star ? 1 : 0) || String(b.updated || b.created).localeCompare(String(a.updated || a.created)); });
    return '<section class="card tdmm"><h2>메모 <span class="cnt">' + L.length + '</span><button class="btn sm" data-tdmemo>' + ico('plus') + '적기</button></h2>' + (L.length ? '<ul>' + L.map(function (m) {
      return '<li><button type="button" data-myedit="' + esc(m.id) + '" data-myid="' + esc(m.id) + '"><b>' + (m.star ? '<i>★</i> ' : '') + esc(m.title) + myClip(m) + '</b>' + (m.memo ? '<span>' + esc(fxPlain(m.memo)) + '</span>' : '') + '</button></li>';
    }).join('') + '</ul>' : '<p class="tdn">자주 보는 내용을 적어 두세요. 예: 택배 마감 시간</p>') + '</section>';
  }
  function tdNew() {
    var B = [['item', 'clist', '매장에 알리기·취합', '일정을 알리거나 링크·양식·명단으로 받기'], ['reg', 'swap', '정기 업무', '매달 되풀이하는 매장 업무'], ['hq', 'send', '본사 보고', '지역장님만 보는 반복 보고'], ['my', 'check', '나만 보는 할 일', '날짜·시간·링크까지 적기'], ['many', 'cal', '정기 업무 마감 한꺼번에 넣기', '이번 달 마감일을 여러 업무에 같이']];
    openDlg('무엇을 만들까요?', '<div class="tdw">' + B.filter(function (b) { return regList() || (b[0] !== 'reg' && b[0] !== 'hq' && b[0] !== 'many'); }).map(function (b) { return '<button type="button" data-tdw="' + b[0] + '">' + ico(b[1]) + '<span><b>' + b[2] + '</b><small>' + b[3] + '</small></span></button>'; }).join('') + '</div>');
    $$('#dlg [data-tdw]').forEach(function (b) { b.onclick = function () { var k = b.dataset.tdw; if (k === 'item') editItem(null); else if (k === 'reg') regEdit(null); else if (k === 'hq') regEdit(null, REG_HQ); else if (k === 'my') myEdit({ kind: '할일' }, tdRe); else regMany(); }; });
  }
  function drawSched() {
    var h = st.home, A = isAdmin(), P = $('#page'), old = $('#myQc'), typed = old ? old.value : '', foc = old && document.activeElement === old;
    var all = tdList(), f = st.tdf || 'all', show = all.filter(function (x) { return f === 'all' || x.k === f || (f === 's' && x.k === 'e'); });
    var tools = h.menus.filter(function (m) { return m.menu === 'sched' && safeUrl(m.url) && !/프로모션\s*일정|단독\s*행사/.test(String(m.name || '')); });
    var ul = function (L) { return '<ul class="tdl">' + L.map(tdRow).join('') + '</ul>'; }, one = '', body;
    if (st.tdd) { show = show.filter(function (x) { return x.a && x.a <= st.tdd && x.b >= st.tdd; }); one = md(st.tdd); }
    if (one) body = '<section class="card"><h2>' + esc(one) + ' <span class="cnt">' + show.length + '</span><button class="btn sm" data-tdoff>전체 보기</button></h2>' + (show.length ? ul(show) : '<p class="tdn">해당하는 할 일이 없습니다.</p>') + '</section>';
    else {
      var G = [[], [], [], []]; show.forEach(function (x) { G[x.g].push(x); });
      st.tdO = st.tdO || {};
      body = G.map(function (L, i) {
        if (i < 2) return L.length ? '<section class="card"><h2>' + TDG[i] + ' <span class="cnt">' + L.length + '</span></h2>' + ul(L) + '</section>' : i ? '' : '<section class="card"><h2>' + TDG[0] + '</h2><p class="tdn">' + ico('check') + '3일 안에 끝낼 일이 없습니다.</p></section>';
        return L.length ? '<details class="card tdf" data-tdg="' + i + '"' + (st.tdO[i] ? ' open' : '') + '><summary><b>' + TDG[i] + '</b> <span class="cnt">' + L.length + '</span></summary>' + ul(L) + '</details>' : '';
      }).join('');
    }
    if (!regList()) body += '<p class="hint">서버를 새 버전으로 배포하면 정기 업무도 함께 보입니다.</p>';
    if (st.my && st.my.err) body += '<p class="hint">나만 보는 할 일: ' + esc(st.my.err) + '</p>';
    P.innerHTML = '<div class="ph"><div><h1>할 일' + phs(A ? '매장 일정·취합, 정기 업무, 본사 보고, 내 할 일을 날짜 순서로 모았습니다. 줄을 누르면 자세히 보입니다.' : '우리 매장이 챙길 일을 날짜 순서로 모았습니다. 줄을 누르면 자세히 보입니다.') + '</h1></div>' +
      '<div class="pha"><button class="btn" data-tdez>' + ico('chat') + '간편보고</button>' + (A ? '<button class="btn pri" data-tdnew>' + ico('plus') + '새로 만들기</button>' : '') + '</div></div>' +
      '<div class="tdg"><div class="tdx"><div class="tdfl" role="group" aria-label="종류 골라 보기">' + [['all', '전체'], ['s', '매장']].concat(A ? [['h', '본사']] : [], [['m', '나만']]).map(function (b) { return '<button type="button" data-tdf="' + b[0] + '" class="' + (f === b[0] ? 'on' : '') + '" aria-pressed="' + (f === b[0]) + '">' + b[1] + '</button>'; }).join('') + '</div>' +
      '<section class="card tdq">' + myAddHtml(true) + '</section>' + body + '</div>' +
      '<div class="tdx">' + tdCal(all) + tdMemo() + (tools.length ? '<section class="card tdtl"><h2>바로가기</h2>' + tools.map(function (m) { return '<a href="' + esc(safeUrl(m.url)) + '" target="_blank" rel="noopener noreferrer" title="' + esc(m.desc || '') + '">' + ico(toolIco(m.name, m.url)) + '<span>' + esc(m.name) + '</span>' + ico('ext') + '</a>'; }).join('') + '</section>' : '') + '</div></div>';
    var on = function (s, fn) { $$('#page ' + s).forEach(function (b) { b.onclick = function () { fn(b); }; }); };
    on('[data-tdf]', function (b) { st.tdd = ''; st.tdf = b.dataset.tdf; drawSched(); });
    on('[data-tdd]', function (b) { st.tdd = st.tdd === b.dataset.tdd ? '' : b.dataset.tdd; drawSched(); if (window.matchMedia('(max-width:900px)').matches) window.scrollTo(0, 0); });
    on('[data-tdoff]', function () { st.tdd = ''; drawSched(); });
    on('[data-sm]', function (b) { var d = dt((st.sm || h.today.slice(0, 7)) + '-01'); d.setUTCMonth(d.getUTCMonth() + +b.dataset.sm); st.sm = ymdOf(d).slice(0, 7); drawSched(); });
    on('[data-tdnew]', tdNew); on('[data-tdez]', easyDlg); on('[data-tdmemo]', function () { myEdit({ kind: '메모' }, drawSched); });
    $$('#page [data-tdg]').forEach(function (d) { d.addEventListener('toggle', function () { st.tdO[d.dataset.tdg] = d.open; }); });
    tdBind(P);
    myBindAdd(P, true, drawSched); myBindRows(P, drawSched); bindPage();
    var q = $('#myQc'); if (q && typed) { q.value = typed; q.oninput(); } if (q && foc) q.focus();
    if (!st.my) myLoad().then(function () { if (st.page === 'sched') drawSched(); });
  }

  /* ---------- 정기 업무 (일정·취합 안 「정기 업무」 칸) ----------
   * 매달 되풀이하는 취합·작성 업무. 바로가기 링크·이번 달 마감일·마감 비고를 카드로 보여 줌.
   * 지역장: 연필로 고치기, 「진행 순서」(업무 플로우) 펼쳐 보기. 매장: 바로가기·마감일만.
   * 마감일이 있는 것은 홈 급한 알림·오늘의 업무·다가오는 일정에도 「정기」 표시로 나옴. */
  var REG_WHEN = ['월초', '월말', '변동'];
  /* 본사 보고: 지역장이 본사에 내는 반복 업무. 서버가 지역장에게만 보냄. 정기 업무 칸 맨 위 묶음, 홈·캘린더엔 「본사」 표시.
   * 반복이 「매주 월」이면 마감일이 늘 다가오는 월요일(서버가 계산). */
  var REG_HQ = '본사', REG_WEEKLY = '매주 월';
  function regIsHq(r) { return !!r && r.when === REG_HQ; }
  function regGo(r) { if (r.card) return '#card'; if (r.wear) return '#wear'; if (r.mg) return '#mgmt'; var l = safeUrl(r.link); return l && (!isAdmin() || regIsHq(r)) ? l : ''; }   // 홈에서 바로 열 링크 (점장은 전부, 지역장은 본사 보고만)
  function regList() {
    var R = Array.isArray(st.home.reg) ? st.home.reg : null;
    if (R) R.forEach(function (r) {   // sd = 서버가 완료를 저장할 수 있음. 예전 서버면 진행 순서를 모두 체크했는지로 판단
      if (r.sd !== undefined) return;
      r.sd = r.done !== undefined;
      if (!r.sd) { var n = regFlowSteps(r.flow).length; r.done = n > 0 && (r.steps || []).filter(function (i) { return i < n; }).length === n; }
    });
    return R;
  }
  function regDoneW(r) { return regIsHq(r) ? '제출 완료' : '완료'; }
  function regD(r) { return r.due && r.dday !== null && r.dday !== undefined ? r.dday : null; }
  function regMineBtn(r) {
    if (r.auto && !isAdmin()) return r.auto.ok ? '<span class="rgau">' + ico('check') + '본사 시트에서 확인됨</span>' : r.done ? '' : '<button class="btn sm rgmn" data-rgauto="' + esc(r.id) + '" aria-label="' + esc(r.title) + ' 본사 시트 다시 확인">' + ico('swap') + '제출 확인</button>';
    return isAdmin() || r.mine === undefined || (r.done && !r.mine) ? '' : r.mine ? '<button class="btn sm rgmn" data-rgmine="' + esc(r.id) + '" data-on="1">제출 취소</button>' : '<button class="btn sm rgmn" data-rgmine="' + esc(r.id) + '" aria-label="' + esc(r.title) + ' 제출 완료로 표시">' + ico('check') + '제출했어요</button>';
  }
  /* 본사 시트를 읽어 제출을 확인하는 업무 (서버 REG_AUTO). 단추를 누르거나, 시트를 열었다가 허브로 돌아오면 다시 확인 */
  function regAutoGet(id, quiet) {
    var r = regFind(id); if (!r || !r.auto) return;
    api('regAuto', { id: id }).then(function (m) {
      if (!m.ok) { if (!quiet && !told(m)) toast(oldServer(m)); return; }
      var was = r.auto.ok; Object.keys(m.r).forEach(function (k) { r[k] = m.r[k]; }); if (!m.r.auto) delete r.auto;
      if (!typing() && !document.querySelector('dialog[open]')) { var y = window.scrollY; if (st.page === 'home') drawHome(); else if (st.page === 'sched') drawSched(); window.scrollTo(0, y); } else regViewSync();
      if (isAdmin()) { if (!quiet) toast(r.auto ? '본사 시트를 다시 읽었습니다.' : '본사 시트를 읽지 못했습니다.'); }
      else if (r.auto && r.auto.ok && !was) toast('본사 시트에서 확인했습니다. 「' + r.title + '」 제출 완료');
      else if (!quiet) toast(r.auto ? '아직 본사 시트의 우리 매장 줄이 비어 있습니다. 적은 뒤 다시 눌러 주세요.' : '본사 시트를 읽지 못했습니다. 「제출했어요」로 표시해 주세요.');
    });
  }
  document.addEventListener('click', function (e) {   // 어느 시트를 열었는지 기억
    var a = e.target.closest && e.target.closest('a[target="_blank"],li[data-rgfocus]'); if (!a || !st.home || isAdmin()) return;
    var l = a.getAttribute('href'), f = (st.home.reg || []).filter(function (r) { return r.auto && !r.auto.ok && (a.dataset.rgfocus ? a.dataset.rgfocus === r.id : l === r.link); })[0]; if (f) st.rgWait = f.id;
    var fi = a.dataset.rgfocus ? null : (st.home.items || []).filter(function (it) { return it.auto && !it.auto.ok && l === it.link; })[0]; if (fi) st.itWait = fi.id;
  }, true);
  document.addEventListener('visibilitychange', function () { if (document.hidden || !st.rgWait || !st.home) return; var id = st.rgWait; st.rgWait = ''; regAutoGet(id, true); });
  document.addEventListener('visibilitychange', function () { if (document.hidden || !st.itWait || !st.home) return; var id = st.itWait; st.itWait = ''; itAutoGet(id, true); });
  function regMineSet(id, on, quiet) {   // 매장이 냈다고 표시 → 우리 매장 홈에서 빠짐, 지역장 화면에 낸 곳으로
    var r = regFind(id); if (!r) return;
    api('regMine', { id: id, on: on }).then(function (m) {
      if (!m.ok) { if (!told(m)) toast(oldServer(m)); return; }
      r.mine = on; r.done = on; var y = window.scrollY; if (st.page === 'home') drawHome(); else if (st.page === 'sched') drawSched(); window.scrollTo(0, y); regViewSync();
      if (on) toastUndo('「' + r.title + '」 제출 완료로 표시했습니다.', function (x, end) { end(); regMineSet(id, false); }); else toast('제출 표시를 취소했습니다.');
    });
  }
  function regLb(r) { return r.mg ? mgLb(r) : r.wear ? (isAdmin() ? '확인하기' : '작성하기') : !r.card ? '바로가기' : isAdmin() ? '취합 현황' : '작성하기'; }
  function regHot(r) { var n = regD(r); return !r.done && n !== null && n <= (isAdmin() ? 2 : 3); }   // 매장은 취합과 똑같이 3일 전부터
  function regDoneBtn(r) { return '<button class="myc rgck' + (r.done ? ' on' : '') + '" data-rgdone="' + esc(r.id) + '" aria-pressed="' + !!r.done + '" aria-label="' + esc(r.title) + (r.done ? ' ' + regDoneW(r) + ' 취소' : ' 이번 회차 ' + regDoneW(r)) + '" title="' + (r.done ? regDoneW(r) + ' 취소' : '이번 회차 ' + regDoneW(r)) + '">' + ico('check') + '</button>'; }   // 이번 회차 완료 체크 (다음 주·다음 달이면 저절로 풀림)
  function parSel(cur) {   // 일정·취합 고치기 창: 묶을 본사 보고·정기 업무 고르기
    var R = regList(); if (!R || !R.length) return '';
    var opt = function (r) { return '<option value="' + esc(r.id) + '"' + (r.id === cur ? ' selected' : '') + '>' + esc(r.title) + (r.due ? ' (마감 ' + md(r.due) + ')' : '') + '</option>'; };
    var hq = R.filter(regIsHq), rg = R.filter(function (r) { return !regIsHq(r); });
    return '<label class="fld">묶을 업무 <span class="mut">(선택)</span><select id="ePar"><option value="">묶지 않음</option>' +
      (hq.length ? '<optgroup label="본사 보고">' + hq.map(opt).join('') + '</optgroup>' : '') + (rg.length ? '<optgroup label="정기 업무">' + rg.map(opt).join('') + '</optgroup>' : '') +
      '</select></label><p id="eParH" class="sm mut" style="margin:-4px 0 8px"></p>';
  }
  function regFlowSteps(f) { return String(f || '').split(/\s*(?:\n|>)\s*/).map(function (x) { return x.trim(); }).filter(Boolean); }
  /* 정기·본사 업무 카드 (2026-12-21 개편): 제목 한 줄 + 칩 한 줄 + 얇은 진행 막대. 설명·단계·하위 취합·고치기는 「자세히」를 펼쳐야 보임.
   * 색은 날짜 칩에만 (카드 바탕은 칠하지 않음). 본사 보고는 제목 앞 동그라미로 이번 회차 제출 완료. */
  function regKids(r) {   // 이 업무에 묶인 일정·취합 (끝났고 2주 넘게 지난 것은 뺌)
    return (st.home.items || []).filter(function (it) { return it.parent === r.id && (!it.closed || (it.dday !== null && it.dday >= -14)); })
      .sort(function (a, b) { return (a.due || '9').localeCompare(b.due || '9'); });
  }
  function kidDone(it) { return !!it.closed || (isColl(it) ? !isOpen(it) && missing(it) === 0 : it.dday !== null && it.dday < 0); }
  function thinBar(done, all, label, cls) {
    var p = all ? Math.round(done / all * 100) : 0;
    return '<div class="tbar' + (cls ? ' ' + cls : '') + '"><span class="tb"><i style="width:' + p + '%"' + (p === 100 ? ' class="full"' : '') + '></i></span><b>' + done + '/' + all + '</b><em>' + label + '</em></div>';
  }
  function dchip(n, due, extra) {   // 날짜 칩: 오늘·내일 빨강, 5일 이내 노랑, 그 뒤 초록, 마감 미정 회색
    return n === null ? '<span class="chp c-g">' + ico('cal') + '마감 미정</span>' : '<span class="chp c-' + urgCls(n) + '">' + ico('cal') + esc(dLabel(n)) + '<i>' + md(due) + (extra || '') + '</i></span>';
  }
  function regCard(r) {
    var A = isAdmin(), link = r.card ? '#card' : r.wear ? '#wear' : safeUrl(r.link), n = regD(r), steps = A ? regFlowSteps(r.flow) : [];
    var hq = regIsHq(r), wk = hq && r.rep === REG_WEEKLY, dn = !!r.done;
    var tg = A && !hq && r.target && r.target !== '전체' ? (r.targets || []).length : 0;
    var sd = (r.steps || []).filter(function (i) { return i < steps.length; }), kids = A ? regKids(r) : [], kd = kids.filter(kidDone).length;
    var chips = (hq ? '<span class="chp c-hq">본사 보고</span>' : '') +
      (dn ? '<span class="chp c-ok">' + ico('check') + regDoneW(r) + '</span>' : dchip(n, r.due)) +
      (wk ? '<span class="chp">' + ico('swap') + '매주 월</span>' : '') +
      (A && !hq && r.pub === false ? '<span class="chp">비공개</span>' : '') + (tg ? '<span class="chp">' + tg + '곳만</span>' : '');
    var bars = (steps.length ? thinBar(sd.length, steps.length, '단계') : '') + (kids.length ? thinBar(kd, kids.length, '하위 취합', 'kid') : '') + (r.card && A ? thinBar(r.card.done, r.card.n, '매장 제출', 'kid') : A && r.sub ? thinBar(r.sub.done, r.sub.n, '매장 제출', 'kid') : '');
    var open = !!(st.rgOpen || {})[r.id];
    var more = [];
    if (r.auto) more.push(A ? '<p class="rgnote">본사 시트에서 저절로 확인 · ' + esc(r.auto.at) + ' 기준 <button class="link" data-rgauto="' + esc(r.id) + '">다시 확인</button>' + '</p>' + ((r.auto.lost || []).length ? '<p class="rgtg"><b>본사 시트에 없는 매장</b>' + esc(r.auto.lost.join(', ')) + ' · 매장이 「제출했어요」로 표시합니다</p>' : '') : '<p class="rgnote">본사 시트에 적으면 저절로 제출로 바뀝니다. 허브에서 따로 누르지 않아도 됩니다.</p>');
    if (r.note) more.push('<p class="rgnote">' + esc(r.note) + '</p>');
    if (tg) more.push('<p class="rgtg"><b>대상 ' + tg + '곳</b>' + esc((r.targets || []).join(', ')) + '</p>');
    if (A && r.sub && r.sub.done && r.sub.left.length) more.push('<p class="rgtg"><b>아직 안 낸 ' + r.sub.left.length + '곳</b>' + esc(r.sub.left.join(', ')) + '</p>' + (r.pub ? ndBtn('r', r.id, r.sub.left.length, 1) : ''));
    if (A && r.how) more.push('<p class="rghow"><b>작성 방식</b>' + esc(r.how) + '</p>');
    if (steps.length) more.push('<div class="rgsec"><h4>' + ico('flow') + '진행 순서 <span class="mut">이번 회차 · 다음 주·다음 달이면 처음부터</span></h4><ul class="rgsteps">' + steps.map(function (x, i) {
      var on = sd.indexOf(i) >= 0;
      return '<li class="' + (on ? 'on' : '') + '"><button class="sqk' + (on ? ' on' : '') + '" data-rgstep="' + esc(r.id) + '" data-i="' + i + '" aria-pressed="' + on + '" aria-label="' + (i + 1) + '단계 ' + esc(x) + (on ? ' 체크 풀기' : ' 체크') + '">' + ico('check') + '</button><span>' + esc(x) + '</span></li>';
    }).join('') + '</ul></div>');
    if (A) more.push('<div class="rgsec"><h4>' + ico('list') + '하위 취합 <span class="mut">' + (kids.length ? kids.length + '건' : '아직 없음') + '</span></h4>' +
      (kids.length ? '<ul class="rgkids">' + kids.map(function (it) {
        var late = r.due && it.due && it.due > r.due && !kidDone(it);
        var sub = isColl(it) && !isOpen(it) ? '제출 ' + it.done + '/' + it.total : isColl(it) ? '제출 ' + it.done + '곳' : '일정';
        return '<li class="' + (kidDone(it) ? 'dn' : '') + '" data-item="' + esc(it.id) + '" tabindex="0">' + ctag(it) + '<span class="kt">' + esc(it.title) + '</span>' +
          (kidDone(it) ? '<span class="chp c-ok">' + ico('check') + '끝남</span>' : it.due ? dchip(it.dday, it.due) : '') + '<span class="ks">' + sub + '</span>' +
          (late ? '<span class="klate">' + ico('alert') + '본사 마감(' + md(r.due) + ')보다 늦음</span>' : '') + '</li>';
      }).join('') + '</ul>' : '') +
      '<button class="btn sm" data-rgchild="' + esc(r.id) + '">' + ico('plus') + '하위 취합 추가</button></div>');
    if (A) more.push('<div class="ia"><button class="btn sm" data-rgedit="' + esc(r.id) + '" aria-label="' + esc(r.title) + ' 고치기">' + ico('edit') + '고치기</button>' + (link ? '' : '<span class="mut sm">링크 없음 · 고치기에서 넣어 주세요</span>') + '</div>');
    var cnt = '';   // 단계·하위 취합 수는 바로 위 막대에 있음
    return '<article class="item rg rg2' + (dn ? ' dn' : '') + (regHot(r) ? ' hot' : '') + '" id="rg-' + esc(r.id) + '">' +
      '<div class="rgtop">' + (A && (hq || r.sd) ? regDoneBtn(r) : '') + '<h3>' + esc(r.title) + '</h3>' +
      (link ? '<a class="rggo" href="' + esc(link) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(r.title) + (r.card ? (A ? ' 취합 현황">취합 현황' : r.done ? ' 보기">제출함' : ' 작성하기">작성하기') : r.wear || r.mg ? ' 열기">' + regLb(r) : ' 시트 열기">바로가기' + ico('ext')) + '</a>' : '') + '</div>' +
      '<div class="chips">' + chips + '</div>' + bars + (A ? '' : regMineBtn(r)) +
      (more.length ? '<details class="rgmore" data-rgopen="' + esc(r.id) + '"' + (open ? ' open' : '') + '><summary>자세히' + (cnt ? ' <span class="mut">' + cnt + '</span>' : '') + '</summary>' + more.join('') + '</details>' : '') +
      '</article>';
  }
  /* ---------- 간편보고 가이드 (일정·취합 안 「간편보고」 칸, 2026-12-21) ----------
   * 보고서 대신 문자·카톡·전화로 알리는 보고. 내용은 드라이브 「🔗[링크] 내비게이션」 시트 링크 탭
   * (비정기적 업무 4줄 + 주간 업무 주요 일정 줄의 비고)를 옮긴 것. 시트가 바뀌면 여기 EZ도 같이 고침. */
  var EZ = [
    { t: '단체판매 발생', ch: ['msg', 'tel'], f: ['일자', '구매자 정보', '구매 희망 상품', '수량', '추가 할인 희망'] },
    { t: '공실 보고', ch: ['msg'], f: ['주소', '층', '예상 면적', '권리금', '보증금', '이전 업종·매장', '임대 문의 연락처·대상'], op: ['공실 상태', ['공실 유지', '입점 협의·공사 중', '입점 완료', '확인 필요']], ph: '현장 사진 · 지도 위치' },
    { t: '상권 이슈', ch: ['msg'], f: ['일자', '동향·특이사항', '이벤트', '대응 전략'], ph: '사진 첨부' },
    { t: '동업계 오픈·폐점', ch: ['msg'], f: ['브랜드 정보', '일자', '위치 정보'], add: '오픈이면 행사 정보, 폐점이면 들어올 매장 정보도 함께', fx: ['행사 정보(오픈)', '들어올 매장(폐점)'], ph: '현장 사진' },
    { t: '근무 특이사항', sub: '지각 · 일정 변경 · 조퇴 등', ch: ['note', 'tel'], how: [['note', '「근무현황」 그날 칸 <b>비고</b>에 적어요'], ['tel', '급한 내용은 <b>전화</b>로 바로 알려요']] }
  ];
  var EZCH = { msg: ['chat', '문자·카톡', 'm'], tel: ['phone', '전화', 't'], note: ['edit', '비고', 'n'] };
  function ezChip(k) { var c = EZCH[k]; return '<span class="ezc ' + c[2] + '">' + ico(c[0]) + c[1] + '</span>'; }
  /* 붙여넣고 내용만 적는 양식 (2026-12-29): 항목은 EZ에서 그대로 만듦 — 화면의 순서와 늘 같음. 매장 이름은 저절로 들어감 */
  function ezText(e, pick) {
    var L = ['[' + e.t + ']', '매장: ' + (isAdmin() ? '' : st.home.account)].concat(e.f.concat(e.fx || []).map(function (x) { return x + ': '; }));
    if (e.op) L.push(e.op[0] + ': ' + (pick || e.op[1].join(' / ')));
    return L.join('\n');
  }
  function ezCard(e, i) {
    return '<article class="ezk">' +
      '<div class="ezh"><span class="ezn">' + (i + 1) + '</span><div class="ezt"><h2>' + esc(e.t) + '</h2>' + (e.sub ? '<small>' + esc(e.sub) + '</small>' : '') + '</div><div class="ezch">' + e.ch.map(ezChip).join('') + '</div></div>' +
      (e.f ? '<div class="ezl">이 순서로 적어요</div><ol class="ezf">' + e.f.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' : '') +
      (e.op ? '<div class="ezo"><b>' + esc(e.op[0]) + '</b>' + e.op[1].map(function (x) { return '<button type="button" data-ezo="' + esc(x) + '" aria-pressed="false">' + esc(x) + '</button>'; }).join('') + '</div>' : '') +
      (e.add ? '<p class="eza">' + ico('plus') + esc(e.add) + '</p>' : '') +
      (e.how ? '<ul class="ezw">' + e.how.map(function (x) { return '<li>' + ico(EZCH[x[0]][0]) + '<span>' + x[1] + '</span></li>'; }).join('') + '</ul>' : '') +
      (e.ph ? '<p class="ezp">' + ico('img') + '<b>사진</b>' + esc(e.ph) + '</p>' : '') +
      (e.f ? '<button type="button" class="btn ezcp" data-ezcp="' + i + '">' + ico('copy') + '양식 복사</button>' : '') +
      '</article>';
  }
  function easyDlg() {
    openDlg('간편보고', '<div class="ezv"><p class="mut sm" style="margin:0 0 12px"><b>양식 복사</b>를 누르고 문자·카톡에 붙여넣어 내용만 적으면 돼요.</p><div class="ezg">' + EZ.map(ezCard).join('') + '</div></div>');
    $('#dlg').classList.add('vbig');
    $$('#dlg [data-ezo]').forEach(function (b) { b.onclick = function () { var on = b.getAttribute('aria-pressed') !== 'true'; [].forEach.call(b.parentNode.querySelectorAll('button'), function (y) { y.setAttribute('aria-pressed', y === b && on); }); }; });
    $$('#dlg [data-ezcp]').forEach(function (b) { b.onclick = function () { var e = EZ[+b.dataset.ezcp], o = b.closest('.ezk').querySelector('[data-ezo][aria-pressed="true"]'); copyText(ezText(e, o && o.dataset.ezo), '「' + e.t + '」 양식을 복사했습니다. 붙여넣고 내용만 적으세요.' + (e.ph ? ' 사진도 함께 보내 주세요.' : '')); }; });
  }
  function regFind(id) { return (regList() || []).filter(function (r) { return r.id === id; })[0] || null; }
  function regFocus(id) { regView(id); }   // 옮겨 가지 않고 그 자리에서 창으로
  /* 정기 업무 마감일을 여러 건 한 번에 (2026-12-25): 고른 업무에 같은 날짜가 들어가고, 다른 날인 업무만 그 줄에서 따로 고침. 고른 묶음은 이 기기에 기억 */
  function regMany() {
    var L = (regList() || []).filter(function (r) { return !regIsHq(r) && r.rep !== REG_WEEKLY; }), mem = String(ls('dg_rgmany') || '').split(','), V = {};
    L.forEach(function (r) { V[r.id] = { on: mem.indexOf(r.id) >= 0, due: r.setDue || '', was: r.setDue || '', own: false }; });
    var W = REG_WHEN.filter(function (w) { return L.some(function (r) { return r.when === w; }); });
    openDlg('마감 한꺼번에 넣기',
      '<div class="rmt"><label class="fld">같이 넣을 마감일<input type="date" id="rmD"></label><p class="sm mut">아래에서 고른 업무에 이 날짜가 들어갑니다. 다른 날인 업무만 그 줄에서 고치세요.</p></div>' +
      W.map(function (w) {
        return '<section class="rmg"><div class="rmh"><b>' + w + '</b><button type="button" class="link" data-rmall="' + w + '"></button></div>' + L.filter(function (r) { return r.when === w; }).map(function (r) {
          return '<div class="rmr" data-rm="' + esc(r.id) + '"><label><input type="checkbox"><span><b>' + esc(r.title) + '</b><small></small></span></label><input type="date" aria-label="' + esc(r.title) + ' 마감일"></div>';
        }).join('') + '</section>';
      }).join('') + '<p class="err" id="rmE"></p>',
      '<button class="btn" data-close>취소</button><button class="btn pri" id="rmS"></button>');
    var D = $('#rmD'), paint = function () {
      var n = 0;
      L.forEach(function (r) {
        var v = V[r.id], el = $('[data-rm="' + r.id + '"]'), i = el.querySelectorAll('input'), ch = v.on && v.due !== v.was; if (ch) n++;
        i[0].checked = v.on; i[1].disabled = !v.on; if (i[1].value !== v.due) i[1].value = v.due; el.classList.toggle('on', v.on);
        el.querySelector('small').textContent = (v.was ? '지금 ' + md(v.was) : '지금 마감 미정') + (ch ? ' → ' + (v.due ? md(v.due) : '미정') : '') + (v.on && v.own && D.value && v.due !== D.value ? ' · 따로' : '');
      });
      W.forEach(function (w) { $('[data-rmall="' + w + '"]').textContent = L.every(function (r) { return r.when !== w || V[r.id].on; }) ? '모두 풀기' : '모두 고르기'; });
      $('#rmS').innerHTML = ico('check') + (n ? n + '건 저장' : '저장'); $('#rmS').disabled = !n; $('#rmE').textContent = '';
    };
    var put = function (v, on) { v.on = on; if (!on) { v.due = v.was; v.own = false; } else if (D.value && !v.own) v.due = D.value; };
    D.oninput = function () { L.forEach(function (r) { var v = V[r.id]; if (v.on && !v.own) v.due = D.value || v.was; }); paint(); };
    L.forEach(function (r) {
      var i = $('[data-rm="' + r.id + '"]').querySelectorAll('input'), v = V[r.id];
      i[0].onchange = function () { put(v, i[0].checked); paint(); };
      i[1].onchange = function () { v.due = i[1].value; v.own = v.due !== D.value; paint(); };
    });
    $$('[data-rmall]').forEach(function (b) { b.onclick = function () { var G = L.filter(function (r) { return r.when === b.dataset.rmall; }), on = !G.every(function (r) { return V[r.id].on; }); G.forEach(function (r) { put(V[r.id], on); }); paint(); }; });
    $('#rmS').onclick = function () {
      var P = L.filter(function (r) { var v = V[r.id]; return v.on && v.due !== v.was; });
      api('regDueMany', { list: P.map(function (r) { return { id: r.id, due: V[r.id].due }; }) }).then(function (m) {
        if (!m.ok) { if (!told(m)) $('#rmE').textContent = oldServer(m); return; }
        ls('dg_rgmany', L.filter(function (r) { return V[r.id].on; }).map(function (r) { return r.id; }).join(','));
        closeDlg(); toast('마감일 ' + P.length + '건을 넣었습니다.' + (m.cal === 'fail' ? ' 구글 캘린더에는 일부 못 올렸습니다.' : '')); reload();
      });
    };
    paint();
  }
  /* 시트에 적으면 저절로 제출로 보기 (2027-01-02): 등록 창에서 「매장 이름 칸」과 「채워지면 제출 칸」만 고름. 시트는 읽기만 함.
   * 칸을 건드리지 않으면 저장할 때 보내지 않아서 예전 설정이 그대로 남음 */
  var MON_TAB = /^\s*\d{4}\s*년\s*\d{1,2}\s*월\s*$/;
  function autoBoxHtml(px, cf) {
    var o = function (v, lb) { return '<option value="' + esc(v) + '">' + esc(lb || v) + '</option>'; };
    return '<div class="aubox" id="' + px + 'AuW"><label class="chk"><input type="checkbox" id="' + px + 'Au"' + (cf ? ' checked' : '') + '> <span>시트에 적으면 저절로 제출로 보기<small>매장이 허브로 돌아와 ✓를 누르지 않아도 됩니다</small></span></label>' +
      '<div class="aub" id="' + px + 'AuB"' + (cf ? '' : ' hidden') + '>' +
      '<div class="aut"><select id="' + px + 'AuT" aria-label="읽을 탭">' + o(cf && cf.t || '', cf && cf.t ? cf.t : '그 달 탭 · 링크 탭') + '</select><button type="button" class="btn sm" id="' + px + 'AuGo">' + ico('swap') + '시트 읽기</button></div>' +
      '<div class="row2"><label class="fld">매장 이름 칸<select id="' + px + 'AuS">' + (cf ? o(cf.s) : o('', '시트를 먼저 읽어 주세요')) + '</select></label>' +
      '<label class="fld">채워지면 제출<select id="' + px + 'AuF">' + (cf ? o(cf.f) : o('', '시트를 먼저 읽어 주세요')) + '</select></label></div>' +
      '<p class="aup" id="' + px + 'AuP" aria-live="polite">' + (cf ? '지금 설정: <b>' + esc(cf.s) + '</b> 줄의 <b>' + esc(cf.f) + '</b> 칸이 채워지면 제출' : '') + '</p></div></div>';
  }
  function autoBoxBind(px, cf, linkOf) {
    var $a = function (k) { return $('#' + px + 'Au' + k); }, dirty = false, seq = 0;
    var fill = function (sel, list, want, first) {
      sel.innerHTML = (first ? '<option value="">' + esc(first) + '</option>' : '') + list.map(function (x) { return '<option value="' + esc(x) + '">' + esc(x) + '</option>'; }).join('');
      if (want && list.indexOf(want) >= 0) sel.value = want;
    };
    var read = function (quiet) {
      var link = linkOf(), p = $a('P'), my = ++seq;
      if (!safeUrl(link) || !/docs\.google\.com\/spreadsheets\/d\//.test(link)) { p.innerHTML = '<span class="err">위 링크에 구글 시트 주소를 넣어 주세요.</span>'; return; }
      if (!quiet) p.textContent = '시트를 읽는 중…';
      api('autoProbe', { link: link, t: $a('T').value, s: $a('S').value, f: $a('F').value }).then(function (r) {
        if (my !== seq) return;
        if (!r.ok) { p.innerHTML = '<span class="err">' + esc(oldServer(r)) + '</span>'; return; }
        var s0 = $a('S').value || (cf && cf.s) || r.guess, f0 = $a('F').value || (cf && cf.f) || '';
        fill($a('T'), r.tabs || [], r.tab); fill($a('S'), r.heads || [], s0, '매장 이름이 있는 칸'); fill($a('F'), (r.heads || []).filter(function (x) { return x !== $a('S').value; }), f0, '이 칸이 채워지면 제출');
        if (r.note) { p.textContent = r.note; return; }
        if (!r.prev && $a('S').value && $a('F').value) return read(true);
        var v = r.prev;
        p.innerHTML = !v ? '채워지면 제출로 볼 칸을 골라 주세요.' : v.err ? '<span class="err">' + esc(v.err) + '</span>' :
          '<b>' + v.n + '곳</b> 줄을 찾았고 지금 <b>' + v.done + '곳</b>이 채웠습니다.' + (v.lost.length ? '<br><span class="mut">시트에 없는 ' + v.lost.length + '곳은 예전처럼 ✓로 표시합니다: ' + esc(v.lost.join(', ')) + '</span>' : '');
      });
    };
    $a('').onchange = function () { dirty = true; $a('B').hidden = !$a('').checked; if ($a('').checked && !$a('F').options.length || ($a('').checked && !$a('F').value)) read(); };
    $a('Go').onclick = function () { dirty = true; read(); };
    $a('T').onchange = function () { dirty = true; $a('S').value = ''; $a('F').value = ''; read(); };
    $a('S').onchange = $a('F').onchange = function () { dirty = true; if ($a('S').value && $a('F').value) read(); };
    return {
      val: function () {   // undefined: 안 건드림(보내지 않음) / null: 끔 / {s,f,t}
        if (!dirty || $('#' + px + 'AuW').hidden) return undefined;
        if (!$a('').checked) return null;
        var s = $a('S').value, f = $a('F').value, t = $a('T').value;
        if (!s || !f) return { err: '자동 확인에서 매장 이름 칸과 채워지면 제출 칸을 골라 주세요.' };
        return { s: s, f: f, t: MON_TAB.test(t) ? '' : t };   // 「2027년1월」처럼 달마다 바뀌는 탭은 저절로 찾게 비워 둠
      },
      reset: function () { if ($a('').checked) { $a('P').textContent = '링크가 바뀌었습니다. 「시트 읽기」를 눌러 주세요.'; dirty = true; } }
    };
  }
  /* 매장: 시트를 다시 읽어 제출 확인 (단추를 누르거나, 시트를 열었다가 허브로 돌아오면) */
  function itAutoGet(id, quiet) {
    api('itemAuto', { id: id }).then(function (m) {
      if (!m.ok) { if (!quiet && !told(m)) toast(oldServer(m)); return; }
      var L = st.home.items, i = L.map(function (x) { return x.id; }).indexOf(id); if (i < 0) return;
      var was = L[i].auto && L[i].auto.ok; L[i] = m.it;
      if (!typing() && !document.querySelector('dialog[open]')) { var y = window.scrollY; if (st.page === 'home') drawHome(); else if (st.page === 'sched') drawSched(); window.scrollTo(0, y); }
      drawChrome();
      if (m.it.auto && m.it.auto.ok && !was) toast('시트에서 확인했습니다. 「' + m.it.title + '」 제출 완료');
      else if (!quiet) toast(m.it.auto ? '아직 시트의 우리 매장 줄이 비어 있습니다. 적은 뒤 다시 눌러 주세요.' : '시트를 읽지 못했습니다. ✓로 표시해 주세요.');
    });
  }
  var STORE_TOOL = /^https:\/\/chillinyg420-alt\.github\.io\/(hrtime|pop-maker)\//;   // 매장 고르기가 있는 우리 도구
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || !st.home || isAdmin() || !STORE_TOOL.test(a.href) || !st.home.account) return;
    try { var u = new URL(a.href); if (!u.searchParams.get('store')) { u.searchParams.set('store', st.home.account); a.href = u.toString(); } } catch (x) { /* 주소를 못 고치면 그대로 엶 */ }
  }, true);
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-itauto]'); if (!b || !st.home) return; e.preventDefault(); e.stopPropagation(); itAutoGet(b.dataset.itauto); }, true);
  function regEdit(r, when0) {
    var h = st.home, isNew = !r, stores = pickStores(r && r.targets);
    r = r || { title: '', when: when0 || '월초', link: '', note: '', how: '', flow: '', setDue: '', target: '전체', targets: [], pub: true };
    var pick = r.target && r.target !== '전체', sel = pick ? (r.targets || []).slice() : stores.slice();
    var steps = regFlowSteps(r.flow), hqMode = r.when === REG_HQ;
    var body =
      '<label class="fld">업무 이름<input id="gTitle" maxlength="100" value="' + esc(r.title) + '" placeholder="예) 관리자 카드"></label>' +
      (hqMode   // 내 업무(본사 보고)는 「내 업무」 탭에서만 추가·고침 → 시기 고르기 없이 고정. 정기 업무 창에는 본사 보고 선택지를 두지 않음
        ? '<div class="fld" hidden><input type="radio" name="gwhen" value="' + REG_HQ + '" checked></div><p class="sm mut" id="gHqTip" style="margin:-4px 0 10px">본사 보고는 지역장님 화면에만 보이고 매장에는 보이지 않습니다.</p>'
        : '<div class="fld">시기<div class="seg">' + REG_WHEN.map(function (w) { return '<label><input type="radio" name="gwhen" value="' + w + '"' + (r.when === w ? ' checked' : '') + '><span>' + w + '</span></label>'; }).join('') + '</div></div>') +
      '<div class="fld" id="gRepW">마감 방식<div class="seg">' + [['', '날짜 직접 넣기'], [REG_WEEKLY, '매주 월요일 자동']].map(function (x) { return '<label><input type="radio" name="grep" value="' + x[0] + '"' + ((r.rep || '') === x[0] ? ' checked' : '') + '><span>' + x[1] + '</span></label>'; }).join('') + '</div>' +
      '<p class="sm mut" style="margin:4px 0 0">매주 월요일 자동은 마감일이 늘 다가오는 월요일로 저절로 넘어갑니다.</p></div>' +
      (r.mg ? '<input id="gLink" type="hidden" value="' + esc(r.rlink || '') + '"><div class="fld">작성 방법<p class="cdreg">' + ico('lock') + '<span><b>매장은 허브의 「월 관리지표」 화면에서 작성합니다.</b><br>달마다 그 화면에서 마감일을 넣고 「매장에 열기」를 누르면 됩니다.</span></p></div>' : r.card ? '<input id="gLink" type="hidden" value=""><div class="fld">제출 방법<p class="cdreg">' + ico('lock') + '<span><b>매장은 허브에서 제출합니다.</b><br>취합 시트는 지역장님만 열 수 있고, 매장에는 주소가 보이지 않습니다.</span></p></div>' : '<label class="fld">바로가기 링크 <span class="mut">(작성 시트 주소)</span><input id="gLink" type="url" inputmode="url" placeholder="https://" value="' + esc(r.link) + '"></label>' +
      '<p class="sm mut" style="margin:-4px 0 8px">시트가 바뀌면 새 주소로 바꿔 넣으면 됩니다. 매장 「바로가기」가 바로 새 주소로 열립니다.</p>') +
      (r.mg || r.card ? '' : autoBoxHtml('g', r.acfg)) +
      '<div class="fld" id="gDueW">이번 달 마감일 <span class="mut">(비우면 마감 미정)</span><div class="rgdrow"><input type="date" id="gDue" value="' + esc(r.setDue || '') + '"><button type="button" class="btn sm" id="gDueX">지우기</button></div>' +
      '<p class="sm mut" style="margin:4px 0 0">마감일을 넣으면 홈 화면 마감 요약에도 나옵니다. 지나고 7일 뒤에는 저절로 「마감 미정」으로 돌아갑니다.</p></div>' +
      '<label class="fld">마감 비고 <span class="mut">(카드에 한 줄로 보임)</span><input id="gNote" maxlength="200" value="' + esc(r.note) + '" placeholder="예) 월 마감 후 즉시"></label>' +
      '<div class="fld" id="gTmW">대상 매장<div class="seg">' + [['all', '전체 매장'], ['pick', '매장 고르기']].map(function (x) { return '<label><input type="radio" name="gtm" value="' + x[0] + '"' + ((pick ? 'pick' : 'all') === x[0] ? ' checked' : '') + '><span>' + x[1] + '</span></label>'; }).join('') + '</div>' +
      '<div id="gPickW"><span class="mut sm" id="gCnt"></span><div class="stores">' + stores.map(function (s, i) { return '<label><input type="checkbox" data-gs="' + i + '"' + (sel.indexOf(s) >= 0 ? ' checked' : '') + '>' + esc(s) + '</label>'; }).join('') + '</div></div></div>' +
      '<label class="chk" id="gPubW"><input type="checkbox" id="gPub"' + (r.pub !== false ? ' checked' : '') + '> 매장에 보이기 (끄면 지역장만 봅니다)</label>' +
      '<details class="perd"' + (isNew ? ' open' : '') + '><summary>지역장만 보는 내용 <span class="mut">작성 방식 · 진행 순서</span></summary>' +
      '<label class="fld">작성 방식<input id="gHow" maxlength="100" value="' + esc(r.how) + '" placeholder="예) 각 점 링크 수기 작성"></label>' +
      '<label class="fld">진행 순서 <span class="mut">(한 줄에 한 단계)</span><textarea id="gFlow" rows="5" maxlength="1500">' + esc(steps.join('\n')) + '</textarea></label></details>' +
      '<p class="err" id="gErr"></p>';
    openDlg(isNew ? (r.when === REG_HQ ? '본사 보고 추가' : '정기 업무 추가') : (regIsHq(r) ? '본사 보고 고치기' : '정기 업무 고치기'), body,
      (isNew ? '' : '<button class="btn warn" id="gDel" style="margin-right:auto">' + ico('trash') + '삭제</button>') + '<button class="btn" data-close>취소</button><button class="btn pri" id="gSave">' + ico('check') + '저장</button>');
    var B = $('#dlgB');
    var syncTm = function () {
      var pk = B.querySelector('input[name="gtm"]:checked').value === 'pick';
      $('#gPickW').hidden = !pk;
      $('#gCnt').textContent = B.querySelectorAll('[data-gs]:checked').length + ' / ' + stores.length + '곳 골랐습니다';
    };
    B.querySelectorAll('input[name="gtm"]').forEach(function (x) { x.onchange = syncTm; });
    B.querySelectorAll('[data-gs]').forEach(function (x) { x.onchange = syncTm; }); grpMount($('#gPickW .stores'), stores, 'data-gs');
    syncTm();
    var isHqSel = function () { var w = B.querySelector('input[name="gwhen"]:checked'); return !!w && w.value === REG_HQ; };
    var isWkSel = function () { var x = B.querySelector('input[name="grep"]:checked'); return isHqSel() && !!x && x.value === REG_WEEKLY; };
    var syncHq = function () {   // 본사 보고: 대상 매장·매장에 보이기 숨김, 마감 방식 보임 / 매주 월요일: 마감일 칸 숨김
      var hq = isHqSel();
      if ($('#gHqTip')) $('#gHqTip').hidden = !hq; $('#gRepW').hidden = !hq; $('#gTmW').hidden = hq; $('#gPubW').hidden = hq;
      $('#gDueW').hidden = isWkSel(); if ($('#gAuW')) $('#gAuW').hidden = hq;
    };
    B.querySelectorAll('input[name="gwhen"], input[name="grep"]').forEach(function (x) { x.addEventListener('change', syncHq); });
    var gAu = $('#gAuW') ? autoBoxBind('g', r.acfg, function () { return $('#gLink').value.trim(); }) : null;
    if (gAu && $('#gLink')) $('#gLink').addEventListener('change', gAu.reset);
    syncHq();
    $('#gDueX').onclick = function () { $('#gDue').value = ''; };
    $('#gSave').onclick = function () {
      var pk = !isHqSel() && B.querySelector('input[name="gtm"]:checked').value === 'pick', tg = [];
      B.querySelectorAll('[data-gs]:checked').forEach(function (c) { tg.push(stores[+c.dataset.gs]); });
      var link = $('#gLink').value.trim(), err = '';
      if (!$('#gTitle').value.trim()) err = '업무 이름을 적어 주세요.';
      else if (link && !safeUrl(link)) err = '바로가기 링크는 https:// 로 시작하는 주소를 넣어 주세요.';
      else if (pk && !tg.length) err = '대상 매장을 골라 주세요.';
      var gav = gAu && !isHqSel() ? gAu.val() : undefined; if (!err && gav && gav.err) err = gav.err;
      if (err) { $('#gErr').textContent = err; return; }
      var w = B.querySelector('input[name="gwhen"]:checked');
      var reg = { id: r.id || '', title: $('#gTitle').value, when: w ? w.value : '', link: link, due: isWkSel() ? '' : $('#gDue').value, note: $('#gNote').value, how: $('#gHow').value, flow: $('#gFlow').value,
        targets: pk && tg.length < stores.length ? tg : [], pub: isHqSel() ? false : $('#gPub').checked, rep: isWkSel() ? REG_WEEKLY : '' };
      if (gav !== undefined) reg.auto = gav;
      var b = $('#gSave'); b.disabled = true; b.textContent = '저장 중…';
      api('regSave', { reg: reg }).then(function (m) {
        b.disabled = false; b.innerHTML = ico('check') + '저장';
        if (!m.ok) { if (!told(m)) $('#gErr').textContent = oldServer(m); return; }
        closeDlg(); toast(isNew ? '정기 업무를 추가했습니다.' : '정기 업무를 고쳤습니다.'); reload().then(function () { if (st.page === 'sched') tdFlash('r:' + m.id); });
      });
    };
    var del = $('#gDel');
    if (del) del.onclick = function () {
      if (!confirm('「' + r.title + '」 ' + (regIsHq(r) ? '본사 보고 업무를 지울까요? 지우면 홈 요약과 캘린더에서도 사라집니다.' : '정기 업무를 지울까요? 지우면 매장 화면과 홈 요약에서도 사라집니다.'))) return;
      del.disabled = true;
      api('regDelete', { id: r.id }).then(function (m) {
        del.disabled = false;
        if (!m.ok) { if (!told(m)) $('#gErr').textContent = oldServer(m); return; }
        closeDlg(); toast('정기 업무를 지웠습니다.'); reload();
      });
    };
  }
  /* 홈 요약용: 마감일이 잡힌 정기 업무 */

  /* ---------- 일정·취합 캘린더 (흐름 · 달력 · 휴대폰 주간) ---------- */
  function spanOf(it) { var a = it.start || it.due, b = it.due || it.start; return a ? [a, b < a ? a : b] : null; }
  function dDiff(a, b) { return Math.round((dt(b) - dt(a)) / 864e5); }

  /* ---------- 첨부 미리보기 (공지·일정·취합·할 일 공통) ----------
   * 키: n:공지ID · i:일정취합ID · m:내 할일ID. 파일은 허브 서버를 거쳐 로그인한 계정만 받음.
   * 누르면 미리보기 창: 사진은 크게, PDF는 쪽 넘기며, 엑셀·CSV는 표로, 그 밖의 파일은 받기 */
  var ATT_N = 5;
  var ATT_TL = { img: ['사진', 'img'], pdf: ['PDF', 'file'], xls: ['엑셀', 'grid'], etc: ['파일', 'clip'] };
  var PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/', XLSXJS = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
  function attSrc(f) { return f && f.thumb ? 'data:image/jpeg;base64,' + f.thumb : ''; }
  function attType(f) {
    var m = String(f && f.mime || ''), n = String(f && f.name || '').toLowerCase();
    if (/^image\//.test(m)) return 'img';
    if (m === 'application/pdf' || /\.pdf$/.test(n)) return 'pdf';
    if (/spreadsheet|ms-excel|text\/csv/.test(m) || /\.(xlsx|xls|csv)$/.test(n)) return 'xls';
    return 'etc';
  }
  function attList(key) {
    var p = String(key || '').split(':');
    if (p[0] === 'n') { var n = st.home && findN(p.slice(1).join(':')); return (n && n.files) || []; }
    if (p[0] === 'v') { var v = vaultFind(p.slice(1).join(':')); return (v && v.files) || []; }
    return (st.att || {})[key] || [];
  }
  function attCount(key) { return attList(key).length; }
  function loadAttAll() {   // 일정·취합(i:)과 내 할 일(m:)의 첨부 목록 (사진은 작은 미리보기 포함)
    api('attList').then(function (r) {
      if (!r || !r.ok) return;   // 서버가 예전 버전이면 조용히 넘어감 (첨부 없이 보임)
      st.att = r.att || {}; st.attLink = r.links || {};
      document.querySelectorAll('[data-attb]').forEach(function (b) { b.innerHTML = attBlock(b.dataset.attb); });
      document.querySelectorAll('[data-ihint]').forEach(function (b) { var it = find(b.dataset.ihint); if (it) { var myL = !isAdmin() && it.my && safeUrl(it.my.l); b.innerHTML = ihintHtml(it, myL || safeUrl(it.link), !!myL); } });
    });
  }
  function attTile(key, f, j) {
    var t = attType(f), src = attSrc(f);
    return '<button type="button" class="atc t-' + t + '" data-attv="' + esc(key) + '" data-j="' + j + '" title="' + esc(f.name) + ' · 미리보기">' +
      (src ? '<img alt="" src="' + src + '">' : '<span class="atic">' + ico(ATT_TL[t][1]) + '<em>' + ATT_TL[t][0] + '</em></span>') + '<span class="atn">' + esc(f.name) + '</span></button>';
  }
  function attBlock(key) {
    var L = attList(key); if (!L.length) return '';
    return '<div class="atb"><div class="atl">' + ico('clip') + '첨부 <b>' + L.length + '개</b><span>누르면 미리 봐요</span></div><div class="atg">' +
      L.map(function (f, j) { return attTile(key, f, j); }).join('') + '</div></div>';
  }
  var attCache = {}, jsP = {};
  function attGet(key, f) {
    var p = String(key).split(':'), k = key + '|' + f.id;
    if (!attCache[k]) attCache[k] = (p[0] === 'n' ? api('noticeFile', { id: p.slice(1).join(':'), file: f.id }) : p[0] === 'v' ? api('vaultFile', { id: p.slice(1).join(':'), file: f.id }) : api('attFile', { key: key, file: f.id }))
      .then(function (r) { if (!r.ok) delete attCache[k]; return r; });
    return attCache[k];
  }
  function b2u8(b) { var x = atob(b), u = new Uint8Array(x.length); for (var i = 0; i < x.length; i++) u[i] = x.charCodeAt(i); return u; }
  function loadJs(u) {
    return jsP[u] || (jsP[u] = new Promise(function (res, rej) {
      var sc = document.createElement('script'); sc.src = u; sc.onload = res; sc.onerror = function () { delete jsP[u]; rej(new Error('load')); }; document.head.appendChild(sc);
    }));
  }
  /* 미리보기 창: 닫기를 눌러야만 닫힘 (바깥 누름·Esc로는 안 닫힘), PC에서는 모서리를 끌어 크기 조절 */
  function apvMake() {
    var d = document.createElement('dialog'); d.className = 'apv';
    d.innerHTML = '<div class="apvh"><b class="apvt"></b><span class="apvn"></span><span class="sp"></span><span class="apva"></span><button type="button" class="btn sm" data-apvc>닫기</button></div><div class="apvb"></div><div class="apvf" hidden></div>';
    document.body.appendChild(d);
    d.addEventListener('cancel', function (e) { e.preventDefault(); });
    d.addEventListener('close', function () { d.remove(); });
    d.querySelector('[data-apvc]').onclick = function () { if (d.close) d.close(); else d.remove(); };
    if (d.showModal) d.showModal(); else d.setAttribute('open', ''); dlgPush();
    return d;
  }
  function attView(key, j) {
    var L = attList(key); if (!L.length) return;
    var d = apvMake(), at = 0, B = d.querySelector('.apvb');
    function show(k) {
      if (k < 0 || k >= L.length) return; at = k; var f = L[at];
      d.querySelector('.apvt').textContent = f.name;
      d.querySelector('.apvn').textContent = L.length > 1 ? (at + 1) + ' / ' + L.length : '';
      d.querySelector('.apva').innerHTML = (L.length > 1 ? '<button type="button" class="btn sm" data-apvp aria-label="이전"' + (at ? '' : ' disabled') + '>' + ico('left') + '</button><button type="button" class="btn sm" data-apvn aria-label="다음"' + (at < L.length - 1 ? '' : ' disabled') + '>' + ico('right') + '</button>' : '') +
        '<button type="button" class="btn sm" data-apvs disabled>' + ico('down') + '받기</button>';
      var pv = d.querySelector('[data-apvp]'), nx = d.querySelector('[data-apvn]');
      if (pv) pv.onclick = function () { show(at - 1); }; if (nx) nx.onclick = function () { show(at + 1); };
      var src = attSrc(f);
      B.className = 'apvb'; B.innerHTML = (src ? '<div class="apvi"><img alt="" src="' + src + '"></div>' : '') + '<p class="apvl">불러오는 중…</p>';
      attGet(key, f).then(function (r) {
        if (at !== k || !d.isConnected) return;
        if (!r.ok) { B.innerHTML = '<div class="apve">' + ico('alert') + '<p>' + esc(r.code === 'AUTH' ? '' : oldServer(r)) + '</p></div>'; return; }
        var sv = d.querySelector('[data-apvs]'); sv.disabled = false; sv.onclick = function () { saveBlob(r); };
        attRender(B, r, f);
      });
    }
    show(Math.max(0, Math.min(+j || 0, L.length - 1)));
  }
  function attRender(B, r, f) {
    var t = attType({ mime: r.mime, name: r.name || f.name });
    if (t === 'img') { B.className = 'apvb'; B.innerHTML = '<div class="apvi"><img alt="' + esc(r.name) + '" src="data:' + r.mime + ';base64,' + r.data + '"></div>'; return; }
    if (t === 'pdf') {
      B.className = 'apvb pdf'; B.innerHTML = '<p class="apvl">PDF 여는 중…</p>';
      loadJs(PDFJS + 'pdf.min.js').then(function () {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js';
        return window.pdfjsLib.getDocument({ data: b2u8(r.data) }).promise;
      }).then(function (doc) {
        var max = Math.min(doc.numPages, 40), k = 1;
        B.innerHTML = '<p class="apvl sm">' + doc.numPages + '쪽' + (doc.numPages > max ? ' · 앞 ' + max + '쪽만 보여요. 나머지는 받아서 보세요.' : '') + '</p>';
        (function next() {
          if (k > max || !B.isConnected) return;
          doc.getPage(k).then(function (pg) {
            var w = Math.max(280, B.clientWidth - 24), vp1 = pg.getViewport({ scale: 1 }), dpr = Math.min(2, window.devicePixelRatio || 1);
            var vp = pg.getViewport({ scale: w / vp1.width * dpr }), c = document.createElement('canvas');
            c.width = vp.width; c.height = vp.height; c.className = 'apvpg'; B.appendChild(c);
            return pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
          }).then(function () { k++; next(); });
        })();
      }).catch(function () { B.innerHTML = '<div class="apve">' + ico('file') + '<p>PDF를 이 화면에서 열지 못했어요. 「받기」로 받아서 보세요.</p></div>'; });
      return;
    }
    if (t === 'xls') {
      B.className = 'apvb xls'; B.innerHTML = '<p class="apvl">엑셀 여는 중…</p>';
      loadJs(XLSXJS).then(function () {
        var wb = window.XLSX.read(b2u8(r.data), { type: 'array' }), names = wb.SheetNames || [];
        var draw = function (si) {
          var rows = window.XLSX.utils.sheet_to_json(wb.Sheets[names[si]], { header: 1, raw: false, defval: '', blankrows: false }), more = rows.length > 300;
          rows = rows.slice(0, 300);
          var nc = 0; rows.forEach(function (rw) { for (var c = rw.length - 1; c >= 0; c--) if (String(rw[c]).trim()) { nc = Math.max(nc, c + 1); break; } });
          nc = Math.min(nc, 40);
          B.innerHTML = (names.length > 1 ? '<div class="apvtabs">' + names.map(function (nm, i) { return '<button type="button" class="' + (i === si ? 'on' : '') + '" data-apsh="' + i + '">' + esc(nm) + '</button>'; }).join('') + '</div>' : '') +
            (rows.length && nc ? '<div class="apvtw"><table class="apvtb"><tbody>' + rows.map(function (rw, ri) { var tag = ri ? 'td' : 'th'; var cells = ''; for (var c = 0; c < nc; c++) cells += '<' + tag + '>' + esc(rw[c] == null ? '' : rw[c]) + '</' + tag + '>'; return '<tr>' + cells + '</tr>'; }).join('') + '</tbody></table></div>' : '<p class="apvl">이 시트는 비어 있어요.</p>') +
            (more ? '<p class="apvl sm">앞 300줄만 보여요. 전체는 받아서 보세요.</p>' : '');
          B.querySelectorAll('[data-apsh]').forEach(function (b) { b.onclick = function () { draw(+b.dataset.apsh); }; });
        };
        draw(0);
      }).catch(function () { B.innerHTML = '<div class="apve">' + ico('grid') + '<p>엑셀을 이 화면에서 열지 못했어요. 「받기」로 받아서 보세요.</p></div>'; });
      return;
    }
    B.className = 'apvb'; B.innerHTML = '<div class="apve">' + ico('file') + '<p><b>' + esc(r.name || f.name) + '</b><br>이 파일은 허브 화면에서 미리 볼 수 없어요. 위 「받기」를 눌러 받아서 열어 주세요.</p></div>';
  }
  /* 구글 시트·문서·슬라이드·설문지·드라이브 링크 → 창 안 미리보기 주소 (그 밖의 사이트는 새 창으로만) */
  function linkPrev(u) {
    var m = /^https:\/\/(docs\.google\.com|drive\.google\.com)\/([^?#]*)/i.exec(String(u || '')), id; if (!m) return '';
    var h = m[1].toLowerCase(), p = m[2];
    if (h === 'docs.google.com') {
      if ((id = /^(spreadsheets|document|presentation)\/(?:u\/\d+\/)?d\/([\w-]{20,})/.exec(p))) return 'https://docs.google.com/' + id[1] + '/d/' + id[2] + '/preview';
      if ((id = /^forms\/(?:u\/\d+\/)?d\/e\/([\w-]{20,})/.exec(p))) return 'https://docs.google.com/forms/d/e/' + id[1] + '/viewform?embedded=true';
      if ((id = /^forms\/(?:u\/\d+\/)?d\/([\w-]{20,})/.exec(p))) return 'https://docs.google.com/forms/d/' + id[1] + '/viewform?embedded=true';
    } else {
      if ((id = /^file\/(?:u\/\d+\/)?d\/([\w-]{20,})/.exec(p))) return 'https://drive.google.com/file/d/' + id[1] + '/preview';
      if ((id = /^drive\/(?:u\/\d+\/)?folders\/([\w-]{20,})/.exec(p))) return 'https://drive.google.com/embeddedfolderview?id=' + id[1] + '#list';
    }
    return '';
  }
  function linkView(u) {
    u = safeUrl(u); var pv = linkPrev(u); if (!pv) return;
    var d = apvMake(), k = linkKind(u);
    d.querySelector('.apvt').textContent = k[0] + ' 미리보기';
    d.querySelector('.apva').innerHTML = '<a class="btn sm pri" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + ico('ext') + '새 창으로 열기</a>';
    var B = d.querySelector('.apvb'); B.className = 'apvb frm';
    B.innerHTML = '<iframe class="apvif" src="' + esc(pv) + '" title="' + esc(k[0]) + ' 미리보기" referrerpolicy="no-referrer" allow="fullscreen"></iframe>';
    var F = d.querySelector('.apvf'); F.hidden = false;
    F.innerHTML = ico('info') + '<span>안 보이거나 「권한 필요」가 뜨면 파일 공유가 「링크가 있는 모든 사용자」로 되어 있지 않은 거예요. 위 「새 창으로 열기」를 누르면 로그인한 구글 계정으로 열려요.</span>';
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-attv],[data-lkpv]'); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    if (t.dataset.lkpv) linkView(t.dataset.lkpv); else attView(t.dataset.attv, +t.dataset.j);
  }, true);
  /* 첨부 고르기 칸 (지역장 등록 창·할 일 창): 올리면 바로 첨부 폴더에 저장, 「저장」 때 그 항목에 붙음 */
  function attUp(file) {
    var mime = mimeOf(file);
    if (/^image\//.test(mime)) {
      return prepPhoto(file).then(function (pp) {
        return api('attUpload', { name: pp.name, mime: pp.mime, data: pp.data }).then(function (r) {
          if (!r.ok) throw new Error(r.code === 'AUTH' ? '' : oldServer(r));
          var out = { id: r.file.id, tid: '', name: r.file.name, mime: pp.mime, size: r.file.size, src: pp.thumbUrl };
          return api('attUpload', { name: '미리보기_' + pp.name, mime: pp.mime, data: pp.thumb }).then(function (t) { if (t.ok) out.tid = t.file.id; return out; });
        });
      });
    }
    if (file.size > 10 * 1048576) return Promise.reject(new Error('10MB가 넘어 올릴 수 없습니다'));
    return b64(file).then(function (data) { return api('attUpload', { name: file.name, mime: mime, data: data }); }).then(function (r) {
      if (!r.ok) throw new Error(r.code === 'AUTH' ? '' : oldServer(r));
      return { id: r.file.id, tid: '', name: r.file.name, mime: r.file.mime, size: r.file.size, src: '' };
    });
  }
  function attEd(box, key) {
    var saved = attList(key), L = saved.map(function (f) { return { id: f.id, tid: '', name: f.name, mime: f.mime, size: f.size, src: attSrc(f) }; }), busy = 0;
    var sig = function () { return L.filter(function (x) { return x.id; }).map(function (x) { return x.id; }).join(','); }, sig0 = sig();
    var draw = function () {
      box.innerHTML = '<div class="ateg">' + L.map(function (f, j) {
        var t = attType(f);
        return '<div class="atec' + (f.busy ? ' busy' : '') + '"><button type="button" class="atev t-' + t + '" data-atv="' + j + '" title="' + esc(f.name) + '">' + (f.src ? '<img alt="" src="' + f.src + '">' : '<span class="atic">' + ico(ATT_TL[t][1]) + '<em>' + ATT_TL[t][0] + '</em></span>') + '<span class="atn">' + esc(f.name) + '</span></button>' +
          (f.busy ? '<span class="atbz">올리는 중…</span>' : '<button type="button" class="phx" data-atd="' + j + '" aria-label="' + esc(f.name) + ' 빼기" title="빼기">×</button>') + '</div>';
      }).join('') + (L.length < ATT_N ? '<label class="atadd">' + ico('plus') + '<span>사진·파일 추가</span><small>' + L.length + ' / ' + ATT_N + ' · 하나에 10MB</small><input type="file" multiple hidden accept="image/*,.pdf,.xlsx,.xls,.csv,.docx,.doc,.pptx,.ppt,.hwp,.hwpx,.txt,.zip"></label>' : '') + '</div>';
    };
    box.onchange = function (e) {
      if (e.target.type !== 'file') return;
      var files = Array.prototype.slice.call(e.target.files || []), room = ATT_N - L.length;
      if (files.length > room) toast('첨부는 ' + ATT_N + '개까지라 ' + Math.max(room, 0) + '개만 올립니다.');
      files.slice(0, Math.max(room, 0)).forEach(function (file) {
        var f = { id: '', tid: '', name: file.name || '파일', mime: mimeOf(file), size: file.size, src: '', busy: true }; L.push(f); busy++;
        attUp(file).then(function (o) { Object.assign(f, o); f.busy = false; }).catch(function (er) {
          var k = L.indexOf(f); if (k >= 0) L.splice(k, 1);
          toast((file.name ? file.name + ': ' : '') + ((er && er.message) || '올리지 못했습니다'));
        }).then(function () { busy--; draw(); });
      });
      draw();
    };
    box.onclick = function (e) {
      var d = e.target.closest('[data-atd]'), v = e.target.closest('[data-atv]');
      if (d) { L.splice(+d.dataset.atd, 1); draw(); return; }
      if (!v) return;
      var f = L[+v.dataset.atv]; if (!f || f.busy) return;
      var si = saved.map(function (x) { return x.id; }).indexOf(f.id);
      if (si >= 0) attView(key, si);
      else if (f.src) viewPhoto('new', { id: '', name: f.name, src: f.src }, [{ id: '', name: f.name, src: f.src }]);
      else toast('저장한 뒤에 미리 볼 수 있어요.');
    };
    draw();
    return { busy: function () { return busy > 0; }, changed: function () { return sig() !== sig0; }, files: function () { return L.filter(function (x) { return x.id; }).map(function (x) { return { id: x.id, tid: x.tid }; }); } };
  }
  /* 링크는 주소만 보고 종류를 알려 줌 (바깥 사이트에 접속하지 않음 → 로그인 필요한 구글 시트도 똑같이 보임) */
  function linkKind(u) {
    var m = /^https:\/\/([^\/?#]+)([^?#]*)/i.exec(u) || [], h = String(m[1] || '').toLowerCase().replace(/^www\./, ''), p = m[2] || '';
    if (h === 'docs.google.com') {
      if (/^\/spreadsheets\//.test(p)) return ['구글 시트', 'grid', 'k-sh'];
      if (/^\/forms\//.test(p)) return ['구글 설문지', 'form', 'k-fm'];
      if (/^\/document\//.test(p)) return ['구글 문서', 'file', 'k-dc'];
      if (/^\/presentation\//.test(p)) return ['구글 슬라이드', 'file', 'k-sl'];
    }
    if (h === 'forms.gle') return ['구글 설문지', 'form', 'k-fm'];
    if (h === 'drive.google.com') return /\/folders\//.test(p) ? ['구글 드라이브 폴더', 'folder', 'k-dr'] : ['구글 드라이브 파일', 'file', 'k-dr'];
    if (/(^|\.)notion\.(so|site)$/.test(h)) return ['노션 페이지', 'file', 'k-nt'];
    return ['웹페이지', 'link', 'k-wb'];
  }
  function linkCard(u, mine, main) {
    var k = linkKind(u), h = String((/^https:\/\/([^\/?#]+)/i.exec(u) || [])[1] || '').replace(/^www\./, '');
    return '<a class="lkc ' + k[2] + (main ? ' main' : '') + '" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' +
      '<span class="lki">' + ico(k[1]) + '</span><span class="lkt"><b>' + (mine ? '우리 매장 ' : '') + esc(k[0]) + ' 열기</b><small>' + esc(h) + ' · 새 창으로 열려요</small></span><span class="lkg">' + ico('ext') + '</span></a>';
  }
  function linkBox(u, mine, main) {   // 링크 카드 + (구글 문서·드라이브면) 창 안 미리보기 버튼
    return linkPrev(u) ? '<div class="lkw">' + linkCard(u, mine, main) + '<button type="button" class="btn lkpv" data-lkpv="' + esc(u) + '">' + ico('expand') + '미리보기</button></div>' : linkCard(u, mine, main);
  }

  function ihintHtml(it, link, mine) {   // 카드에는 상세 창에 무엇이 있는지만 짧게
    var A = isAdmin(), n = attCount('i:' + it.id), h = [];
    if (it.rn) h.push('<span>' + ico('grid') + (A ? '명단 ' : '우리 매장 ') + it.rn + '줄</span>');
    if (it.body) h.push('<span>' + ico('file') + '내용</span>');
    if (!A && it.my && it.my.v) h.push('<span>' + ico('edit') + '우리 매장 값</span>');
    if (n) h.push('<span>' + ico('clip') + '첨부 ' + n + '개</span>');
    if (link) h.push('<span>' + ico('link') + (mine ? '우리 매장 링크' : '링크') + '</span>');
    h.push(cmCnt('i:' + it.id, it.cm, true));
    return h.join('') + '<span class="ivm">자세히 ›</span>';
  }
  function itemView(id) {
    var it = find(id); if (!it) return;
    var A = isAdmin(), hold = document.createElement('div'), card, myL = !A && it.my && safeUrl(it.my.l), link = myL || safeUrl(it.link);
    hold.innerHTML = itemCard(it); bindPage(hold); card = hold.firstElementChild;
    var par = A && it.parent ? regFind(it.parent) : null, meta = card ? card.querySelector('.im') : null, prog = card ? card.querySelector('.im ~ :not(.ia)') : null, ia = card ? card.querySelector('.ia') : null;
    var body = '<div class="ivh">' + ctag(it) + (par ? '<button class="badge bd-par" data-rgfocus="' + esc(par.id) + '" title="묶인 업무 보기">' + ico('flow') + esc(par.title) + '</button>' : '') + '<span class="ihd">' + ddTxt(it) + '</span></div>' +
      (it.body ? '<div class="ivs"><h4>내용</h4><p class="ivb fxv">' + fxHtml(it.body) + '</p></div>' : '') +
      (!A && it.my && it.my.v ? '<div class="mybox"><b>우리 매장</b>' + esc(it.my.v) + '</div>' : '') +
      (link ? linkBox(link, !!myL, !A && it.type === '링크' && !myDone(it) && !it.closed) : '') +
      '<div data-attb="i:' + esc(it.id) + '">' + attBlock('i:' + it.id) + '</div>' +
      (meta ? '<div class="im">' + meta.innerHTML + '</div>' : '') + (prog ? prog.outerHTML : '') +
      cmBlock('i:' + it.id, it.cm, isOpen(it) || (A && it.target === '전체') ? 2 : 0);
    var acts = ia ? Array.prototype.filter.call(ia.querySelectorAll('button[data-fill],button[data-mark],button[data-none],button[data-res],button[data-fin],button[data-edit],button[data-copy],button[data-del]'), function (b) { return !b.closest('summary'); }) : [];
    openDlg(it.title, body, acts.map(function (b, i) { var c = b.cloneNode(true); c.removeAttribute('data-fill'); c.removeAttribute('data-mark'); c.removeAttribute('data-none'); c.removeAttribute('data-res'); c.removeAttribute('data-fin'); c.removeAttribute('data-edit'); c.removeAttribute('data-copy'); c.removeAttribute('data-del'); c.setAttribute('data-ivact', i); return c.outerHTML; }).join('') + '<span style="flex:1"></span><button class="btn" data-close>닫기</button>');
    $$('#dlg [data-ivact]').forEach(function (b) {
      var src = acts[+b.dataset.ivact], k = src.dataset; b._ok = closeDlg;   // 저장이 필요한 일은 창 안에서 처리하고, 되면 닫음 (안 되면 이유가 창에 보임)
      b.onclick = function () { if (k.mark) markLink(it, k.v === '1', b); else if (k.none) markNone(it, k.v === '1', b); else if (k.fin) finItem(it, k.v === '1', b); else if (k.del) delItem(it); else { closeDlg(); src.click(); } };
    });
    $$('#dlgB [data-rgfocus]').forEach(function (b) { b.onclick = function () { regView(b.dataset.rgfocus); }; });
    cmMount($('#dlgB .cmt'));
  }

  /* ---------- 댓글 (2026-12-27) ----------
     공지·일정·취합 자세히 보기 맨 아래. 그 건의 대상 매장 모두와 지역장이 함께 봄 (대상 밖 매장에는 서버가 보내지 않음).
     서버 부담을 줄이려고 펼치거나 창을 열 때 한 번만 불러오고(1분 안에 다시 열면 받아 둔 것을 보여 줌), 계속 새 글을 확인하지 않음.
     댓글 수는 홈 자료에 같이 옴. 할일(개인 목록)·본사 보고(지역장 전용)에는 넣지 않음 */
  var CM_MAX = 500, CMC = {}, CM_EMPTY = '<p class="cme">아직 댓글이 없어요. 궁금한 점을 남기면 지역장이 여기에 답해요.</p>';
  function cmCnt(key, n, hint) {   // 목록 줄에 붙는 「댓글 n」 (0이면 숨김, 쓰면 바로 바뀜)
    return '<span class="cmc" data-cmc="' + esc(key) + '"' + (n ? '' : ' hidden') + ' title="댓글 ' + (n || 0) + '개">' + ico('chat') + (hint ? '댓글 ' : '') + '<b>' + (n || 0) + '</b></span>';
  }
  function cmLive() {   // 서버를 아직 새 버전으로 배포하지 않았으면(댓글 수가 안 옴) 댓글 칸을 숨김
    var h = st.home || {}; return (h.notices || []).concat(h.noticesPast || [], h.items || []).some(function (x) { return 'cm' in x; });
  }
  function cmBlock(key, n, scope) {   // scope 2: 모든 매장이 받은 건, 0: 고른 매장만 (매장 화면은 늘 0)
    if (!cmLive()) return '';
    var who = scope === 2 ? '모든 매장과 지역장이 함께 봐요' : '이 건을 받은 매장과 지역장이 함께 봐요';
    return '<section class="cmt" data-cmt="' + esc(key) + '"><div class="cmhd"><h4>' + ico('chat') + '댓글 <span class="cmn">' + (n || 0) + '</span></h4><span class="cmwho">' + ico('people') + who + '</span></div>' +
      '<div class="cml">' + (n ? skel(2) : CM_EMPTY) + '</div>' +
      '<div class="cmf"><textarea rows="1" maxlength="' + CM_MAX + '" placeholder="댓글 쓰기" aria-label="댓글 쓰기"></textarea><button type="button" class="btn pri cmgo" disabled>' + ico('send') + '보내기</button></div>' +
      '<p class="cmlen" hidden></p></section>';
  }
  function cmWhen(at) {
    var m = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})/.exec(String(at || '')); if (!m) return esc(at || '');
    var t = st.home && st.home.today;
    return (m[1] === t ? '오늘' : t && m[1] === addDays(t, -1) ? '어제' : md(m[1]).replace(/\(.\)$/, '')) + ' ' + m[2];
  }
  function cmRow(c) {
    return '<li class="cmi' + (c.adm ? ' adm' : '') + (c.me ? ' me' : '') + '"><div class="cmh"><b class="cmw">' + esc(c.who) + '</b>' + (c.me ? '<span class="cmtag me">나</span>' : '') +
      '<span class="cmtm">' + cmWhen(c.at) + '</span>' + (c.del ? '<button type="button" class="cmdel" data-cmdel="' + esc(c.id) + '" aria-label="댓글 지우기">' + ico('trash') + '지우기</button>' : '') + '</div><p class="cmx">' + esc(c.text) + '</p></li>';
  }
  function cmSetN(key, n) {   // 받은 개수를 홈 자료와 화면의 「댓글 n」에 바로 반영
    var id = key.slice(2), o = null;
    try { o = key.charAt(0) === 'n' ? findN(id) : find(id); } catch (e) { o = null; }
    if (o) o.cm = n;
    $$('[data-cmc="' + key + '"]').forEach(function (x) { x.hidden = !n; x.title = '댓글 ' + n + '개'; var b = x.querySelector('b'); if (b) b.textContent = n; });
    $$('[data-cmt="' + key + '"] .cmn').forEach(function (x) { x.textContent = n; });
  }
  function cmMount(sec) {
    if (!sec || sec._cm) return; sec._cm = 1;
    var key = sec.dataset.cmt, kind = key.charAt(0), id = key.slice(2), L = sec.querySelector('.cml'), ta = sec.querySelector('textarea'), go = sec.querySelector('.cmgo'), len = sec.querySelector('.cmlen');
    var paint = function (r) {
      var list = r.list || [];
      L.innerHTML = list.length ? '<ul>' + list.map(cmRow).join('') + '</ul>' : CM_EMPTY;
      cmSetN(key, list.length);
    };
    var load = function () {
      var c = CMC[key]; if (c) paint(c.r);
      if (c && Date.now() - c.at < 60000) return;
      api('cmList', { kind: kind, id: id }, true).then(function (r) {
        if (!r.ok) {
          if (CMC[key] || !sec.isConnected || r.code === 'AUTH') return;
          L.innerHTML = '<div class="cmerr">' + ico('alert') + '<span>' + esc(oldServer(r)) + '</span><button type="button" class="btn sm" data-cmre>다시 불러오기</button></div>';
          return;
        }
        CMC[key] = { at: Date.now(), r: r };
        if (sec.isConnected) paint(r); else cmSetN(key, (r.list || []).length);
      });
    };
    load();
    var fit = function () {
      go.disabled = !ta.value.trim();
      ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight + 2, 180) + 'px';   // 쓰는 만큼 칸이 늘어남
      len.hidden = ta.value.length < CM_MAX - 100; len.textContent = ta.value.length + ' / ' + CM_MAX + '자';
    };
    ta.addEventListener('input', fit);
    ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !go.disabled) { e.preventDefault(); go.click(); } });   // PC: Ctrl+Enter로 보내기
    go.onclick = function () {
      var text = ta.value.trim(); if (!text) return;
      api('cmAdd', { kind: kind, id: id, text: text }).then(function (r) {
        if (!r.ok) { if (!told(r)) toast(oldServer(r)); return; }
        CMC[key] = { at: Date.now(), r: r }; ta.value = ''; fit(); setTimeout(fit, 0); paint(r);   // 저장 표시가 단추를 되살린 뒤 다시 맞춤
        var last = L.querySelector('li:last-child'); if (last) { last.classList.add('new'); if (last.scrollIntoView) last.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
      });
    };
    L.onclick = function (e) {
      if (e.target.closest('[data-cmre]')) { L.innerHTML = skel(2); load(); return; }
      var b = e.target.closest('[data-cmdel]'); if (!b || b.disabled) return;
      if (!confirm('이 댓글을 지울까요?\n지운 댓글은 되돌릴 수 없습니다.')) return;
      b.disabled = true; b.textContent = '지우는 중…';
      api('cmDel', { cid: b.dataset.cmdel }).then(function (r) {
        if (!r.ok) { b.disabled = false; b.innerHTML = ico('trash') + '지우기'; if (!told(r)) toast(oldServer(r)); return; }
        CMC[key] = { at: Date.now(), r: r }; paint(r); toast('댓글을 지웠습니다.');
      });
    };
  }
  function itemCard(it) {
    var A = isAdmin(), T = TYPE[it.type], t = tagOf(it), coll = isColl(it), myL = !A && it.my && safeUrl(it.my.l), link = myL || safeUrl(it.link), perN = A ? Object.keys(it.per || {}).length : 0;
    var hot = careOf(it);
    var meta = '<span>' + ico('clock', '') .replace('class="svi ', 'style="width:14px;height:14px;vertical-align:-2px" class="svi ') + ' <b>' + period(it) + '</b></span>';
    if (A) meta += '<span>대상 <b>' + (isOpen(it) ? '지정 안 함' : it.target === '전체' ? '전체 매장' : it.total + '곳') + '</b></span>';
    if (it.closed) meta += '<span>완료 <b>' + esc(it.closed) + '</b></span>';
    var prog = '';
    if (coll && A && isOpen(it)) {
      prog = '<div class="st" style="color:var(--sub)">대상 지정 안 함 · 지금까지 <b style="color:var(--tx)">' + it.done + '곳</b> 제출</div>';
    } else if (coll && A) {
      prog = thinBar(it.done, it.total, '곳 제출');
    } else if (coll) {
      prog = myDone(it) ? '<div class="st ok">' + ico('check').replace('class="svi ', 'style="width:15px;height:15px;vertical-align:-3px" class="svi ') + (myNone(it) ? ' 해당없음으로 제출했어요 · ' : ' 제출했어요 · ') + esc(it.mine.at) + '</div>' : isOpen(it) ? '<div class="st" style="color:var(--sub)">해당하는 매장만 제출하면 됩니다</div>' : it.closed ? '' : '<div class="st no">아직 제출하지 않았어요</div>';
    }
    var aun = !(it.auto && it.type === '링크') ? '' : it.auto.err ? '<p class="aun">' + ico('alert') + '시트를 읽지 못해 예전처럼 ✓로 표시합니다.</p>' :
      A ? '<p class="aun">' + ico('swap') + '시트에서 저절로 확인 · ' + esc(it.auto.at) + ' 기준' + ((it.auto.lost || []).length ? '<br><span class="mut">시트에 없는 ' + it.auto.lost.length + '곳은 매장이 ✓로 표시: ' + esc(it.auto.lost.join(', ')) + '</span>' : '') + '</p>' :
      it.auto.ok ? '' : '<p class="aun">' + ico('swap') + '시트에 적으면 저절로 제출로 바뀝니다. <button class="link" data-itauto="' + esc(it.id) + '">지금 확인</button></p>';
    if (aun) prog = '<div class="aunw">' + prog + aun + '</div>';
    var btn = [];
    if (!A && it.type === '링크' && link && !it.closed) btn.push('<a class="btn sm" href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">' + ico('ext') + '열기</a>');
    if (!A && coll && myNone(it)) {   // 해당없음으로 낸 매장: 취소하거나 (양식은) 작성해서 다시 냄
      if (it.type === '양식') btn.push('<button class="btn sm" data-fill="' + esc(it.id) + '">' + ico('form') + '작성하기</button>');
      btn.push('<button class="btn sm" data-none="' + esc(it.id) + '" data-v="0">해당없음 취소</button>');
    } else {
    if (!A && it.type === '링크' && it.auto) { /* 시트에서 저절로 확인: ✓ 단추 없음 (아래 prog에 상태) */ }
    else if (!A && it.type === '링크') btn.push(myDone(it) ? '<button class="btn sm" data-mark="' + esc(it.id) + '" data-v="0">완료 취소</button>' : '<button class="btn sm ok" data-mark="' + esc(it.id) + '" data-v="1">' + ico('check') + '다 했어요</button>');
    if (!A && (it.type === '양식' || it.type === '명단')) btn.push('<button class="btn sm ' + (myDone(it) ? '' : 'pri') + '" data-fill="' + esc(it.id) + '">' + ico('form') + (myDone(it) ? '제출 내용 고치기' : '작성하기') + '</button>');
    if (!A && coll && !myDone(it) && noneOk(it)) btn.push('<button class="btn sm na" data-none="' + esc(it.id) + '" data-v="1" title="낼 내용이 없으면 눌러 주세요. 제출로 기록됩니다.">해당없음</button>');
    }
    if (A && coll) btn.push('<button class="btn sm pri" data-res="' + esc(it.id) + '">' + ico('list') + '제출 현황</button>');
    if (A) btn.push(it.closed ? '<button class="btn sm" data-fin="' + esc(it.id) + '" data-v="0">완료 취소</button>' : '<button class="btn sm ok" data-fin="' + esc(it.id) + '" data-v="1">' + ico('check') + '완료하기</button>');
    if (A) btn.push('<details class="imore"><summary class="btn sm" aria-label="더 보기" title="수정·삭제">' + ico('more') + '</summary><div class="imenu"><button class="btn sm" data-edit="' + esc(it.id) + '">' + ico('edit') + '수정</button><button class="btn sm" data-copy="' + esc(it.id) + '">' + ico('copy') + '복사해서 새로 만들기</button><button class="btn sm warn" data-del="' + esc(it.id) + '">' + ico('trash') + '삭제</button></div></details>');
    var par = A && it.parent ? regFind(it.parent) : null;
    return '<article class="item' + (coll ? '' : ' ev') + (hot ? ' hot' : '') + (it.closed ? ' closed' : '') + (!A && coll && myDone(it) ? ' mine-done' : '') + '" id="it-' + esc(it.id) + '" data-iview="' + esc(it.id) + '" tabindex="0" title="눌러서 자세히 보기">' +
      '<div class="ih">' + (A && !it.pub ? '<span class="badge bd-off">비공개</span>' : '') + (perN ? '<span class="badge bd-adm">매장별 ' + perN + '곳</span>' : '') + (isOpen(it) ? '<span class="badge bd-adm">' + (A ? '대상 지정 안 함' : '해당 매장만') + '</span>' : '') + (par ? '<button class="badge bd-par" data-rgfocus="' + esc(par.id) + '" title="묶인 업무로 가기">' + ico('flow') + esc(par.title) + '</button>' : '') + '<span class="ihd">' + ddChip(it) + '</span></div>' +
      '<h3>' + ctag(it) + ' ' + esc(it.title) + '</h3>' + '<div class="ihint" data-ihint="' + esc(it.id) + '">' + ihintHtml(it, link, !!myL) + '</div>' +
      '<div class="im">' + meta + '</div>' + prog + (btn.length ? '<div class="ia">' + btn.join('') + '</div>' : '') + '</article>';
  }

  function toolIco(name, u) {
    if (u === SALES_URL || /매출\s*대시보드/.test(name)) return 'chartl';
    if (/단독\s*행사/.test(name)) return 'stag';
    if (/재고\s*이동/.test(name)) return 'swap';
    if (/POP/i.test(name)) return 'print';
    if (/폴더/.test(name)) return 'folder';
    if (/프로모션/.test(name)) return 'tag';
    if (/근무|휴무/.test(name)) return 'calu';
    if (/재고/.test(name)) return 'box';
    if (/AS|보수|수선|인테리어/i.test(name)) return 'wrench';
    if (/평가|역량/.test(name)) return 'target';
    if (/연락/.test(name)) return 'phone';
    if (/신청|접수|구매|소모품/.test(name)) return 'clist';
    if (/연차|휴일|근태|인시/.test(name)) return 'calu';
    if (/보고|지표|매출|목표/.test(name)) return 'chart';
    if (/가이드|안내|매뉴얼/.test(name)) return 'book';
    if (/인사|직원|재입사|전환/.test(name)) return 'badge';
    if (/시트|대장|현황/.test(name)) return 'grid';
    return 'ext';
  }
  /* ---------- 업데이트 내역 (2026-12-25) ----------
     updates.json 하나에 날짜·도구·종류(자료/개선)·내용 한 줄을 적음. 도구를 고치거나 자료를 바꿔 올릴 때 같이 한 줄 추가할 것.
     auto에 적힌 것은 그 도구의 자료 파일 맨 앞만 읽어 최신 날짜를 확인(파일을 다 받지 않음) — 지역장이 직접 올려도 날짜가 맞음 */
  var UPD = null, updAt = 0, UPD_NEW = 7;
  function updHead(u) {   // 파일 첫 조각만 읽고 끊기
    return fetch(u, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw 0;
      if (!r.body || !r.body.getReader) return r.text();
      var rd = r.body.getReader(); return rd.read().then(function (x) { rd.cancel().catch(function () {}); return new TextDecoder().decode((x.value || new Uint8Array()).slice(0, 2000)); });
    });
  }
  function updLoad() {
    if (UPD && Date.now() - updAt < 18e5) return Promise.resolve(UPD);
    return fetch('updates.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      var log = j.log.slice();
      return Promise.all((j.auto || []).map(function (a) {
        return updHead(a.u).then(function (t) {
          var m = t.match(new RegExp(a.p)), last = log.filter(function (x) { return x.t === a.t && x.c === '자료'; }).map(function (x) { return x.d; }).sort().pop() || '';
          if (m && m[1] > last) log.push({ d: m[1], t: a.t, c: '자료', a: updMd(m[1]), x: a.x });
        }).catch(function () { /* 못 읽으면 적어 둔 날짜로 보여 줌 */ });
      })).then(function () {
        log.sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; });
        UPD = { tools: j.tools, log: log }; updAt = Date.now(); return UPD;
      });
    });
  }
  function updMd(d) { return (+d.slice(0, 4) === new Date().getFullYear() ? '' : d.slice(2, 4) + '/') + (+d.slice(5, 7)) + '/' + (+d.slice(8, 10)); }
  function updIsNew(d) { return (Date.now() - new Date(d + 'T00:00:00+09:00')) / 864e5 < UPD_NEW; }
  function updTool(name) { return UPD.tools.filter(function (t) { return t.m && new RegExp(t.m, 'i').test(name); })[0]; }
  function updPaint() {   // 도구 이름 옆 「새로 바뀜」, ⋯ 창에는 날짜까지
    if (!$('[data-updn],[data-updt]')) return;
    updLoad().then(function () {
      $$('[data-updn],[data-updt]').forEach(function (el) {
        var t = updTool(el.dataset.updn || el.dataset.updt), L = t ? UPD.log.filter(function (x) { return x.t === t.k; }) : []; if (!L.length) return;
        if (el.dataset.updt) { el.hidden = !updIsNew(L[0].d); return; }
        var a = L.filter(function (x) { return x.c === '자료'; })[0], b = L.filter(function (x) { return x.c === '개선'; })[0];
        el.innerHTML = '<button type="button" class="updb" aria-label="' + esc(t.n) + ' 업데이트 내역 보기">' + ico('clock') + '<span>' + (a ? '자료 <b>' + esc(a.a || updMd(a.d)) + '</b>' : '') + (a && b ? ' · ' : '') + (b ? '개선 <b>' + updMd(b.d) + '</b>' : '') + '</span>' + (updIsNew(L[0].d) ? '<em>새로 바뀜</em>' : '') + '</button>';
        el.hidden = false; el.firstChild.onclick = function () { updDlg(t.k); };
      });
    }).catch(function () { /* 목록을 못 받으면 표시만 안 보임 */ });
  }
  function updDlg(k) {
    var kind = '', n = 15;
    openDlg('업데이트 내역', '<div id="updW">' + skel(4) + '</div>');
    var fail = function () { var w = $('#updW'); if (!w) return; w.innerHTML = '<p class="empty">업데이트 내역을 불러오지 못했습니다.</p><p style="text-align:center"><button class="btn" id="updRe">다시 시도</button></p>'; $('#updRe').onclick = function () { updDlg(k); }; };
    updLoad().then(function () {
      if (!$('#updW')) return;
      var used = UPD.tools.filter(function (t) { return UPD.log.some(function (x) { return x.t === t.k; }); }), nm = {}; UPD.tools.forEach(function (t) { nm[t.k] = t.n; });
      $('#updW').innerHTML = '<div class="updf"><select class="inp" id="updT" aria-label="도구 고르기"><option value="">모든 도구</option>' + used.map(function (t) { return '<option value="' + t.k + '"' + (t.k === k ? ' selected' : '') + '>' + esc(t.n) + '</option>'; }).join('') + '</select>' +
        '<div class="updk" role="group" aria-label="종류">' + [['', '전체'], ['자료', '자료'], ['개선', '개선']].map(function (x) { return '<button type="button" data-uk="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div><div id="updL"></div>';
      var paint = function () {
        var t = $('#updT').value, L = UPD.log.filter(function (x) { return (!t || x.t === t) && (!kind || x.c === kind); }), d = '', h = '';
        $$('[data-uk]').forEach(function (b) { var on = b.dataset.uk === kind; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
        L.slice(0, n).forEach(function (x) {
          if (x.d !== d) { h += (d ? '</ul>' : '') + '<h3 class="updd">' + updMd(x.d) + ' (' + '일월화수목금토'.charAt(new Date(x.d + 'T00:00:00').getDay()) + ')</h3><ul class="updu">'; d = x.d; }
          h += '<li><span class="badge ' + (x.c === '자료' ? 'bd-link' : 'bd-cal') + '">' + esc(x.c) + '</span><div>' + (t ? '' : '<b>' + esc(nm[x.t] || x.t) + '</b>') + '<span>' + esc(x.x) + '</span></div></li>';
        });
        $('#updL').innerHTML = (h ? h + '</ul>' : '<p class="empty">해당하는 업데이트가 없습니다.</p>') + (L.length > n ? '<p style="text-align:center"><button type="button" class="btn" id="updM">더 보기 (' + (L.length - n) + '개 남음)</button></p>' : '');
        var m = $('#updM'); if (m) m.onclick = function () { n += 15; paint(); };
      };
      $('#updT').onchange = function () { n = 15; paint(); };
      $$('[data-uk]').forEach(function (b) { b.onclick = function () { kind = b.dataset.uk; n = 15; paint(); }; });
      paint();
    }).catch(fail);
  }
  window.hubGoal = {   // 매출 화면(안쪽 틀)의 「KPI 목표」가 씀
    admin: function () { return !!st.home && isAdmin(); },
    get: function () { return api('goalGet', {}, true); },
    save: function (key, v) { return api('goalSave', { key: key, v: v }); }
  };
  window.hubUpd = updDlg;   // 매출 화면(안쪽 틀)의 「업데이트 내역」 단추가 부름

  /* 도구 카드 아래 「사용법·안내」: 허브 시트 「메뉴」 G열 → 없으면 기본 안내 */
  var GUIDE_WHEN = [
    [/매출\s*대시보드/, '매장 매출과 목표 대비 진행을 볼 때'],
    [/상권/, '우리 매장 주변 상권 소식(새 매장·행사·공사 등)을 확인할 때'],
    [/동업계/, '같은 상권 다른 브랜드의 매출 흐름과 비교할 때'],
    [/관리지표/, '매달 우리 매장 관리지표를 작성하거나 지난 내용을 볼 때'],
    [/경신/, '매장 최고 매출을 넘긴 날·달을 확인하거나 남길 때'],
    [/POS|차액/, '입점처 POS 매출과 우리 매출이 다른 금액을 매달 맞춰 적을 때'],
    [/인시|예상\s*마감/, '이번 달 쓸 수 있는 근무 시간과 예상 마감 매출을 확인할 때'],
    [/근무|연차|휴무/, '근무표와 연차 현황을 볼 때'],
    [/평가/, '평가 기간에 평가표를 쓸 때. 진행 건수는 「업무 도구」의 도구 이름 아래에서 봅니다.'],
    [/인사\s*이동/, '인사이동 요청을 적을 때'],
    [/신상|관리자\s*카드/, '매달 초, 점장·매니저 관리자 카드에서 바뀐 내용을 낼 때'],
    [/안전\s*교육/, '안전교육 대상자를 교육하고 결과를 남길 때'],
    [/점간\s*이동/, '다른 매장과 재고를 주고받을 때. 진행 건수는 「업무 도구」의 도구 이름 아래에서 봅니다.'],
    [/추출/, '스타일별로 매장 재고와 판매를 뽑아 볼 때'],
    [/재고\s*조사|차이분/, '재고조사 뒤 차이 난 수량과 이유를 적을 때'],
    [/온라인\s*재고|레이더/, '다른 온라인몰의 재고와 가격을 확인할 때'],
    [/AS|인테리어/, '매장 시설·집기 고장을 접수할 때. 고장 난 곳의 위치와 사진을 함께 적으면 확인이 빠릅니다. 진행 건수는 「업무 도구」의 도구 이름 아래에서 봅니다.'],
    [/VMD|체크리스트/, '진열 상태를 점검표대로 확인할 때'],
    [/POP/, '가격표·POP를 만들어 출력할 때'],
    [/말머리/, '보고·메일 제목 앞에 붙이는 말머리를 확인할 때'],
    [/프로모션|행사/, '진행 중이거나 곧 시작할 행사 내용을 확인할 때']
  ];
  /* 도구별 사용법 (12/18-5) — 지역장이 「안내 고치기」로 적은 글이 있으면 그 글이 먼저 보입니다. 이름이 맞는 첫 줄을 씁니다. */
  var TOOL_GUIDE = [
    [/매출\s*대시보드/, '■ 언제 쓰나요\n우리 매장 매출이 목표 대비 어디쯤인지, 왜 오르거나 내렸는지 볼 때\n■ 이렇게 씁니다\n1. 카드를 누르면 허브 안에서 바로 열립니다. 암호를 따로 넣지 않습니다.\n2. 위쪽 탭은 요약, 매장, 상품, 분석 4개입니다. 「요약」부터 보세요.\n3. 「요약」 아래쪽 「이 매장 할 일」에 먼저 챙길 일이 정리돼 있습니다.\n■ 주의\n숫자는 지역장이 자료를 마지막으로 갱신한 날까지 기준입니다.'],
    [/관리지표/, '■ 언제 쓰나요\n매달 관리지표가 열렸을 때\n■ 이렇게 씁니다\n1. 홈 「지금 할 것」의 「월 관리지표」에서 「작성하기」를 누릅니다.\n2. 노란 칸만 적습니다. 칸을 벗어나면 저절로 저장됩니다.\n3. 다 적으면 「작성 완료」를 누릅니다. 지역장이 마감하기 전까지는 다시 고칠 수 있습니다.\n■ 주의\n노란 칸이 아닌 숫자는 월마감 자료입니다. 틀린 경우에만 눌러서 확인하고 고칩니다. 고친 내용은 기록에 남습니다.'],
    [/경신/, '■ 언제 쓰나요\n일 최고매출이나 월 최고매출을 넘긴 날, 그 기록을 남길 때\n■ 이렇게 씁니다\n1. 「매출경신 요약 작성」 탭의 맨 위 표(■ ○月 일 매출 경신매장)에 한 줄을 적습니다.\n2. 칸 순서: 지역 · 매장명 · 매장 오픈일 · 리뉴얼 · 기존날짜 · 기존 일 최고매출 · 경신날짜 · 경신금액 · 인원\n3. 「예시」 줄과 같은 모양으로 적습니다. 날짜는 2026-12-18, 금액은 쉼표를 넣어 씁니다.\n4. 자세한 내용은 「매출경신 세부내용 작성」 탭에 같은 칸 순서로 적습니다.\n■ 주의\n기존 최고매출이 지난번 경신 기록과 같은 금액인지 한 번 더 확인하고 적어 주세요.'],
    [/POS|차액/, '■ 언제 쓰나요\n매달 말, 입점처(롯데·이마트 등) POS 매출과 우리 ABC 매출이 다를 때\n■ 이렇게 씁니다\n1. 시트 아래쪽 탭 중 우리 매장 이름 탭을 엽니다.\n2. 이번 달 줄에 ABC 금액과 입점처 금액을 적고 차이를 확인합니다.\n3. 차이가 있으면 옆 칸에 [사유]와 [반영]을 나눠 적습니다. 예: [사유] 환불 미처리 1건 / [반영] 다음 달 1일 환불 완료\n4. 증빙이 필요하면 「증빙 필요시 사진첨부」 칸에 사진을 넣습니다.\n■ 주의\n차이가 0원이어도 금액은 적어 둡니다. 해를 넘기는 건은 적기 전에 지역장에게 먼저 알려 주세요.'],
    [/인시|예상\s*마감/, '■ 언제 쓰나요\n이번 달 쓸 수 있는 근무 시간(허용인시)과 예상 마감 매출을 확인할 때\n■ 이렇게 씁니다\n1. 「전체 매장 현황」에서 우리 매장 줄의 목표와 잔여인시를 봅니다.\n2. 「🏬 내 매장 확인」에서 우리 매장을 고릅니다.\n3. 「📤 매출 파일 올리기」로 우리 매장 「일자별 매출현황(금액)」 엑셀을 올립니다. 몰입점은 「재고통합 매출」도 파일이나 직접 입력으로 넣습니다.\n4. 예상 진도율, 예상 마감금액, 85% 기준 대비 과부족이 바로 나옵니다.\n■ 주의\n올린 파일은 이 기기 안에서만 계산되고 밖으로 보내지지 않습니다. 인원수 칸을 바꾸면 잔여인시가 다시 계산됩니다.'],
    [/주요\s*일정|근무\s*인원/, '■ 언제 쓰나요\n이번 주 지역 주요 일정과 매장별 근무 인원을 한눈에 볼 때\n■ 이렇게 씁니다\n1. 카드를 눌러 시트를 엽니다.\n2. 위쪽에서 이번 주 날짜와 주요 일정을 확인합니다.\n3. 우리 매장 줄에서 날짜별 근무 인원을 보고 행사·방문 날 인원이 맞는지 봅니다.\n■ 주의\n인원이 실제와 다르면 근무일정·연차에서 먼저 고쳐 주세요.'],
  [/근무|연차|휴무/, '■ 언제 쓰나요\n우리 매장 근무 스케줄과 연차를 적고 남은 연차를 볼 때\n■ 이렇게 씁니다\n1. 열리면 우리 매장을 고릅니다.\n2. 날짜마다 직원별 근무·휴무·연차를 적습니다.\n3. 공휴일과 수당일은 22개 매장 공통으로 저절로 반영됩니다.\n4. 적은 내용은 저장되어 다른 기기에서 열어도 그대로 보입니다.\n■ 주의\n매장 이름을 바꾸면 기록이 새로 시작됩니다. 바꾸기 전에 화면의 ⚙️ → 데이터 내보내기로 먼저 받아 두세요.'],
    [/평가/, '■ 들어가기\n허브에서 누르면 비밀번호 없이 바로 열립니다.\n■ 언제 쓰나요\n채용 면접 뒤 면접 평가표를 낼 때, 또는 퇴사했던 직원을 다시 뽑을 때(재입사 보고)\n■ 이렇게 씁니다\n1. 면접 평가: 평가자, 지원자, 입사유형, 면접일자, 출근예정일, 출근매장을 적습니다.\n2. 10개 항목마다 점수와 의견을 적으면 총점이 나옵니다. 다 적었으면 제출합니다.\n3. 지역장이 검토하고 합격 여부를 정하면 결과가 발송됩니다.\n4. 재입사 보고: 이름, 기존 사번, 퇴사 매장, 퇴사일, 퇴사 사유, 재입사 예정 매장, 입사 희망일을 적고 제출합니다.\n■ 주의\n생년월일 같은 개인정보는 정해진 칸에만 적습니다. 진행 단계(접수 → 검토 → 발송완료)는 아래 「도구 진행 현황」에서 봅니다.'],
    [/신상|관리자\s*카드/, '■ 언제 쓰나요\n매달 초, 점장·매니저 관리자 카드를 낼 때\n■ 이렇게 씁니다\n1. 카드를 누르고 비밀번호를 한 번 더 넣습니다. 지난 내용이 채워진 채로 열립니다.\n2. 바뀐 칸만 고칩니다. 고친 칸은 노란색으로 보입니다.\n3. 매니저가 있으면 위쪽 이름을 눌러 매니저 것도 확인하고, 「점장 종합의견」을 적습니다.\n4. 맨 아래 「제출」을 누릅니다. 바뀐 것이 없으면 「변경 없음으로 제출」을 누르면 끝납니다.\n■ 사람이 바뀌었을 때\n새 관리자는 「관리자 추가」, 옮기거나 승급하거나 그만둔 사람은 「매장 이동」·「승급」·「퇴사」를 누르면 시트에 바로 적용됩니다. 잘못 눌렀으면 2주 안에 「되돌리기」를 누릅니다.\n■ 주의\n우리 매장 것만 보입니다. 낸 뒤에도 바꿔서 다시 낼 수 있습니다.'],
    [/안전\s*교육/, '■ 언제 쓰나요\n매달 산업재해 고위험 직책자 안전교육을 한 뒤 결과를 남길 때\n■ 이렇게 씁니다\n1. 이번 달 탭을 엽니다. 예: 「2026년12월」\n2. 표에서 우리 매장 줄을 찾습니다.\n3. 교육을 마친 뒤 「교육 인원수」와 「교육 일자」를 적습니다.\n4. 특이사항이 있으면 「비고」에 적습니다.\n■ 주의\n교육하기 전에 미리 적지 마세요. 실제로 교육한 날짜와 인원만 적습니다.'],
    [/점간\s*이동/, '■ 들어가기\n허브에서 누르면 비밀번호 없이 우리 매장으로 바로 열립니다.\n■ 언제 쓰나요\n우리 매장에 없는 사이즈를 다른 매장 재고에서 받아오고 싶을 때, 안 팔리는 재고를 필요한 매장에 보낼 때\n■ 이렇게 씁니다\n1. 오른쪽 위에 우리 매장 이름이 맞는지 봅니다.\n2. 목록에서 상품을 누르고, 필요한 사이즈 칸을 눌러 담습니다. 한 번 누를 때마다 1족씩 담깁니다.\n3. 오른쪽 아래 「예약 목록」에서 확인하고 「예약 완료」를 누르면 끝입니다. ARS 요청은 하지 않아도 됩니다.\n4. 지역장이 모아서 본부에 요청하고, 본부 이동 지시에 따라 출고·입고합니다.\n5. 안 팔리는 재고는 위쪽 「보낼 재고」에서 확인하고 「보내기 확정」을 누릅니다.\n■ 주의\n필요 없어진 예약은 본부에 요청되기 전에 「예약내역」에서 취소해 주세요. 요청된 뒤에는 지역장에게 말해 주세요.'],
    [/추출/, '■ 언제 쓰나요\n우리 매장에 무엇이 몇 개 있고 얼마나 팔렸는지, 다른 매장은 파는데 우리에겐 없는 상품이 무엇인지 볼 때\n■ 이렇게 씁니다\n1. ARS에서 엑셀을 받습니다. 꼭 필요한 것은 점재고 하나입니다(스타일별 입출고실적조회(점) 또는 바코드 출력).\n2. 「파일 넣기」에 받은 파일을 끌어다 놓습니다. 어떤 파일인지는 도구가 알아서 알아봅니다.\n3. 「매장 고르기」에서 우리 매장을 고릅니다.\n4. 알고 싶은 것에 맞는 버튼을 누릅니다: 🔵 재고·판매 정리 / 🟢 타매장 판매·내 재고없음 / 🟣 상품 리스트 중 미보유\n5. 「엑셀 받기」로 결과를 내려받습니다.\n■ 주의\n🟢 버튼은 판매현황(스타일별 판매현황상세) 파일도 있어야 합니다. 처음이면 화면의 「📖 사용 방법」을 펼쳐 보세요.'],
    [/재고\s*조사|차이분/, '■ 언제 쓰나요\n재고조사 때 차이 난 상품을 찾을 때, 조사가 끝난 뒤 차이내역 사유 작성서를 만들 때\n■ 이렇게 씁니다\n1. 스캔 후 본사전송 전: ① 탭에서 「재고실사 본사전송」 파일과 전산재고 파일(스타일별 입출고실적조회 또는 바코드 출력)을 올립니다.\n2. 나온 차이 목록을 보고 빠진 스캔을 다시 찾습니다. 엑셀로 받아 들고 다닐 수 있습니다.\n3. 조사 완료 후: ② 탭에서 「재고실사 내역조회」 파일을 올립니다.\n4. 상품마다 비고를 고르고 사유를 적은 뒤 「엑셀 다운로드」나 「클립보드 복사」를 누릅니다.\n5. 복사했다면 확인서 양식 A11 칸에서 Ctrl+Shift+V(값만 붙여넣기)를 누릅니다.\n■ 주의\n비고에서 「과재고」를 골랐다면 사유를 꼭 적어야 합니다.'],
    [/프로모션/, '■ 언제 쓰나요\n이번 달 진행 중이거나 곧 시작하는 행사 내용을 확인할 때\n■ 이렇게 씁니다\n1. 「notice」 탭에서 정규행사와 서브 행사의 내용과 기간을 확인합니다.\n2. 행사 대상 상품은 「○○ 상품 LIST」 탭에서 봅니다.\n3. 비 오는 날 할인 같은 수기행사는 매장에서 직접 적용해야 하니 조건과 기간을 꼭 확인합니다.\n■ 주의\n파일은 매달 새로 바뀝니다. 파일 이름의 월이 이번 달인지 먼저 확인하세요.'],
    [/단독\s*행사/, '■ 언제 쓰나요\n우리 매장 단독행사의 기간과 조건을 확인할 때\n■ 이렇게 씁니다\n1. 「90_원본_행사마스터」 탭을 엽니다.\n2. 우리 매장 이름을 찾아 시작일·종료일, 대상, 혜택내용을 확인합니다.\n■ 주의\n보기만 하는 시트입니다. 실제와 다른 내용이 있으면 지역장에게 알려 주세요.'],
    [/AS|인테리어/, '■ 들어가기\n허브에서 누르면 매장을 고르지 않아도 우리 매장으로 바로 열립니다.\n■ 언제 쓰나요\n매장 시설이나 집기가 고장 나서 보수가 필요할 때\n■ 이렇게 씁니다\n1. 「새 요청」에서 긴급도와 분류를 고릅니다. 지정 업체는 저절로 나옵니다.\n2. 요청 내용과 상세 사유를 적고, 업체에 전화로 받은 견적 금액을 적습니다.\n3. 고장 난 곳 사진과 견적서를 올리고 제출합니다.\n4. 접수 → 상위보고 → 사전품의 → 보수진행 → 완료검토 → 정산품의 → 종결 순서로 진행됩니다.\n5. 보수가 끝나면 완료 서류를 냅니다. 「보완요청」이 오면 사유를 보고 고쳐서 다시 냅니다.\n■ 주의\n출장비가 생기는 방문 견적은 받지 마세요. 긴급은 먼저 지역장에게 전화한 뒤 등록합니다. 진행 건수는 「업무 도구」의 도구 이름 아래에서 봅니다.'],
    [/VMD|체크리스트/, '■ 언제 쓰나요\n매주 본사 VMD 지시 사항을 확인하고 매장에 연출할 때\n■ 이렇게 씁니다\n1. 이번 주 탭을 엽니다. 탭 이름은 「연-월-주차」입니다. 예: 26-12-02 = 26년 12월 2주차\n2. 「행사」·「기타」 줄의 연출 지시를 읽고 매장에 연출합니다.\n3. 오른쪽 우수·보통·미흡·미진행 칸은 연출 결과를 표시하는 곳입니다.\n4. 궁금한 점은 같은 탭 「VMD 업무분장」에서 채널·브랜드별 담당을 찾아 문의합니다.\n■ 주의\n이미지 신청과 소도구 주문은 W2P에서 채널별로 합니다.'],
    [/POP/, '■ 언제 쓰나요\n가격표나 POP를 만들어 출력할 때\n■ 이렇게 씁니다\n1. 「상품 찾기」 칸에 품번, 상품코드, 상품명, 컬러 중 하나로 찾습니다. 브랜드로 좁힐 수도 있습니다.\n2. 만들 상품을 체크하고 「선택한 상품 목록에 추가」를 누릅니다. 없는 상품은 「직접 입력」으로 스타일번호·컬러·사이즈·정상가·판매가를 넣습니다.\n3. 목록에서 POP마다 「고치기」로 크기·방향, 사이즈, 가격, 사진을 확인합니다.\n4. 「바로 인쇄」를 누르거나 「공유·내보내기」에서 PDF(인쇄용)나 PNG로 저장합니다.\n■ 주의\n판매가는 세일할 때만 적습니다. 사진이 없는 상품은 「사진 찾기」로 넣습니다.'],
    [/자료\s*찾기|업무\s*가이드|업무\s*양식|자료실/, '■ 언제 쓰나요\n업무 가이드나 양식 원본을 찾을 때\n■ 이렇게 씁니다\n1. 카드를 누르면 대경 자료 폴더가 열립니다.\n2. 폴더는 VMD, 인사, 영업, 마케팅 등으로 나뉘어 있습니다.\n3. 위쪽 드라이브 검색창에 찾는 말을 넣으면 문서 안의 글까지 찾아 줍니다.\n■ 주의\n양식은 원본을 바로 고치지 말고 「사본 만들기」로 복사해서 씁니다.']
  ];
  function toolGuideOf(name) {
    var t = ''; TOOL_GUIDE.some(function (g) { if (g[0].test(String(name || ''))) { t = g[1]; return true; } return false; });
    return t;
  }
  function toolGuideTxt(m, u) {
    if (m.guide && String(m.guide).trim()) return String(m.guide);
    var tg = toolGuideOf(m.name);
    if (tg) return tg + (u && /google\.com/.test(u) ? '\n■ 안 열릴 때\n허브에 들어온 구글 계정으로 열었는지 확인하세요. 그래도 「권한 필요」가 나오면 지역장에게 알려 주세요.' : '');
    var w = ''; GUIDE_WHEN.some(function (g) { if (g[0].test(String(m.name || ''))) { w = g[1]; return true; } return false; });
    var how = !u ? '■ 지금은\n아직 주소가 연결되지 않았습니다. 연결되면 이 카드에서 바로 열립니다.'
      : u === SALES_URL ? '■ 이렇게 씁니다\n1. 카드를 누르면 허브 안에서 바로 열립니다.\n2. 왼쪽 메뉴나 아래쪽 메뉴로 다른 화면에 갔다가 다시 오면 됩니다.'
      : '■ 이렇게 씁니다\n1. 카드를 누르면 새 창(새 탭)으로 열립니다.\n2. 휴대폰으로 쓰려면 PC 화면에서 카드 오른쪽 QR을 휴대폰 카메라로 비추세요.';
    return (w ? '■ 언제 쓰나요\n' + w + '\n' : '') + how + (u ? '\n■ 안 열릴 때\n허브에 들어온 구글 계정으로 열었는지 확인하세요. 그래도 「권한 필요」가 나오면 지역장에게 알려 주세요.' : '');
  }
  function guideHtml(t) {
    var sec = '';
    return String(t || '').split(/\r?\n/).map(function (l) {
      l = l.trim(); if (!l) return '';
      if (/^■/.test(l)) { sec = l.replace(/^■\s*/, ''); return '<b class="' + (/주의|안 열릴/.test(sec) ? 'tgh tghw' : 'tgh') + '">' + esc(sec) + '</b>'; }
      var n = l.match(/^(\d+)[.)]\s*(.*)$/);
      if (n) return '<span class="tgs"><i>' + n[1] + '</i><em>' + esc(n[2]) + '</em></span>';
      return '<span class="' + (/주의|안 열릴/.test(sec) ? 'tgw' : 'tgp') + '">' + esc(l) + '</span>';
    }).join('');
  }
  /* 자세한 사용안내 파일 (2026-12-25): 대경 자료 폴더의 원본. 새 창에서 내려받지 않고 바로 봅니다. 같은 파일을 새 판으로 바꾸면 주소는 그대로입니다. */
  var TOOL_PPT = [
    [/매출\s*대시보드/, '1wvFJpAYmAuuoPvfXBZnlKEer67-RWm7pL1n5wiQMGDo'],
    [/허용\s*인시|예상\s*마감/, '1PyQhDioGbJSVYNZ4FGifep_0mrRc60aiG7eb94VBA1Y'],
    [/근무\s*일정|연차/, '1DL6q1qz70xtTdG3ohNTFMjpZ1kt8XjM4', 'PDF'],
    [/평가표|인사\s*평가/, '1BVdxTbs2Lt3LKaRrtQjfjknAthXmW-75KrDwV23wYDo'],
    [/점간\s*이동/, '1x5OBp9d8pLQ47Bb0clnROanBCDOGHZgLNedmlcyQEGg'],
    [/추출/, '197aiqS9weGhhIBXlW8iLyJac1OXx20zraK1bKZhSeY0'],
    [/재고\s*조사|차이분/, '1OykLDOt8jRgVtP7t0-MDq1RP0SuAI9uccqNvtMIOLCs'],
    [/인테리어/, '1BCPEi4eCcrKOXvOBRXVZDeUV2JNcsiNzyM4iVZSilDM'],
    [/POP/, '14mP4OJd4Lch-cpvCVpp1UAyX_u5QOrQTStZ4N0DLvhA']
  ], HUB_PPT = '1wrxiOKmLzUXIcrYUzKrM489DxJDFvyRaGCgzWiBnjo0';
  function pptUrl(id) { return (id.length > 40 ? 'https://docs.google.com/presentation/d/' : 'https://drive.google.com/file/d/') + id + '/view'; }   // 구글 슬라이드(44자)와 드라이브 파일(33자)은 주소가 다름
  window.hubPpt = function (name) { var g = TOOL_PPT.filter(function (x) { return x[0].test(name); })[0]; if (g) window.open(pptUrl(g[1]), '_blank', 'noopener'); };   // 매출 화면(안쪽 틀)의 「자세한 사용안내」 글자가 부름
  function toolPptHtml(name) {
    var g = TOOL_PPT.filter(function (x) { return x[0].test(String(name || '')); })[0];
    return g ? '<a class="btn tgppt" href="' + pptUrl(g[1]) + '" target="_blank" rel="noopener noreferrer">' + ico('file') + '자세한 사용안내 (' + (g[2] || '슬라이드') + ')</a>' : '';
  }
  function toolGuideHtml(m, u) {
    return '<div class="tguide"><div class="tgb">' + guideHtml(toolGuideTxt(m, u)) + toolPptHtml(m.name) +
      (isAdmin() ? '<button type="button" class="link sm tge" data-tge="' + esc(m.name) + '">' + ico('edit') + (m.guide && String(m.guide).trim() ? '안내 고치기' : '안내 고치기 (지금은 기본 안내)') + '</button>' : '') + '</div></div>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-tge]'); if (!b) return;
    e.preventDefault();
    var name = b.getAttribute('data-tge'), m = (st.home.menus || []).filter(function (x) { return x.name === name; })[0]; if (!m) return;
    var u = m.name === '매출 대시보드' ? SALES_URL : safeUrl(m.url);
    openDlg('「' + name + '」 사용법·안내',
      '<p class="sm mut" style="margin-top:0">매장이 「업무 도구」에서 ⋯를 누르면 보는 글입니다. 「■」로 시작하는 줄은 굵은 제목, 「1.」로 시작하는 줄은 순서로 보입니다. 허브 시트 「메뉴」 탭 G열에 저장됩니다.</p>' +
      '<textarea id="tgTxt" class="kta" rows="12" maxlength="2000">' + esc(m.guide && String(m.guide).trim() ? m.guide : toolGuideTxt(m, u)) + '</textarea><p class="err" id="tgErr"></p>',
      '<button class="btn" id="tgDef">기본 안내로</button><button class="btn" data-close>취소</button><button class="btn pri" id="tgSave">' + ico('check') + '저장하기</button>');
    var save = function (txt, bt) {
      bt.disabled = true;
      api('menuGuide', { name: name, guide: txt }).then(function (r) {
        bt.disabled = false;
        if (!r.ok) { if (!told(r)) $('#tgErr').textContent = oldServer(r); return; }
        st.home.menus.forEach(function (x) { if (x.name === name) x.guide = txt; });
        closeDlg(); toast(txt ? '안내를 저장했습니다. 매장은 허브를 새로 열면 봅니다.' : '기본 안내로 되돌렸습니다.'); go(st.page, true);
      });
    };
    $('#tgSave').onclick = function () { save($('#tgTxt').value.trim(), this); };
    $('#tgDef').onclick = function () { if (confirm('적어 둔 안내를 지우고 기본 안내로 되돌릴까요?')) save('', this); };
  });

  /* 휴대폰으로 바로 여는 QR (브라우저 안에서만 만듦, 바깥으로 주소를 보내지 않음) */
  var qrCache = {};
  // QR은 PC(마우스 있는 넓은 화면)에서만 보임 → QR 만드는 파일(57KB)도 PC에서 도구 카드가 처음 나올 때만 받음 (2026-12-21)
  var QR_ON = !!(window.matchMedia && window.matchMedia('(min-width:761px) and (hover:hover)').matches), qrLoad = null;
  function needQr() {
    if (window.qrcode || qrLoad || !QR_ON) return;
    qrLoad = new Promise(function (ok) { var sc = document.createElement('script'); sc.src = 'qrcode.js?v=20261217k'; sc.onload = ok; sc.onerror = ok; document.head.appendChild(sc); })
      .then(function () { var b = $('.qrbig[data-u]'); if (b && !b.innerHTML) b.innerHTML = qrSvg(b.dataset.u); });
  }
  function qrUrl(u) { if (u === '#card' || u === '#wear' || u === '#fix' || u === '#rec' || u === '#mgmt') return ''; if (passKey(u)) return location.origin + location.pathname + '?open=' + passKey(u); try { var x = new URL(u, location.href); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch (e) { return ''; } }
  function qrSvg(text) {
    if (!window.qrcode) { needQr(); return ''; }
    if (!text) return '';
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
    openDlg(b.getAttribute('data-qn') + ' QR', '<div class="qrbig" data-u="' + esc(u) + '">' + qrSvg(u) + '</div><p class="qrh">휴대폰 카메라로 비추면 바로 열립니다.</p>');
  });


  /* 지역장: 완료하기 / 완료 취소 */
  function finItem(it, v, b, undone) {
    if (!it) return;
    b.disabled = true;
    api('itemClose', { id: it.id, done: v }).then(function (r) {
      b.disabled = false; if (undone) undone();
      if (!r.ok) { if (!told(r)) alert(r.err === '알 수 없는 요청입니다.' ? '서버를 새 버전으로 배포한 뒤에 쓸 수 있습니다.' : r.err); return; }
      it = find(it.id) || it; it.closed = r.closed;
      if (undone) toast('되돌렸습니다.');
      else toastUndo(v ? '완료로 표시했습니다.' : '완료 표시를 취소했습니다.', function (u, end) { finItem(find(it.id), !v, u, end); });
      drawChrome(); go(st.page, true);
    });
  }

  /* 링크 취합: 다 했어요 / 취소 */
  function markLink(it, v, b, undone) {
    if (!it) return;
    b.disabled = true;
    api('submit', { id: it.id, done: v }).then(function (r) {
      b.disabled = false; if (undone) undone();
      if (!r.ok) { if (!told(r)) alert(r.err); return; }
      it = find(it.id) || it; it.mine = { done: r.done, at: r.at, ans: null };
      if (undone) toast('되돌렸습니다.');
      else toastUndo(r.done ? '완료로 표시했습니다.' : '완료 표시를 취소했습니다.', function (u, end) { markLink(find(it.id), !v, u, end); });
      drawChrome(); go(st.page, true);
    });
  }

  /* 취합: 해당없음 (낼 내용이 없음 → 제출로 기록) / 해당없음 취소 */
  function markNone(it, v, b, after, undone) {
    if (!it) return;
    b.disabled = true;
    api('submit', v ? { id: it.id, none: true } : { id: it.id, none: false, done: false }).then(function (r) {
      b.disabled = false; if (undone) undone();
      if (!r.ok) { if (!told(r)) alert(oldServer(r)); return; }
      it = find(it.id) || it; it.mine = { done: r.done, none: !!r.none, at: r.at, ans: null };
      if (after) after();
      if (undone) toast('되돌렸습니다.');
      else toastUndo(v ? '해당없음으로 제출했습니다.' : '해당없음 제출을 취소했습니다.', function (u, end) { markNone(find(it.id), !v, u, null, end); });
      drawChrome(); go(st.page, true);
    });
  }

  /* 양식 작성 (매장) */
  function fillForm(it) {
    if (it && it.type === '명단') return fillRoster(it);
    if (!it || !it.form || !it.form.length) return;
    var prev = it.mine && it.mine.ans || [], ph = {};
    it.form.forEach(function (q, i) { if (q.t === 'photo') ph[i] = photoRefs(prev[i]).map(function (f) { return { id: f.id, tid: f.tid, name: f.name, src: '' }; }); });
    var body = (it.body ? '<p class="muted fxv" style="margin-top:0">' + fxHtml(it.body) + '</p>' : '') + (it.my && it.my.v ? '<div class="mybox"><b>우리 매장</b>' + esc(it.my.v) + '</div>' : '') + '<p class="sm mut">' + period(it) + (it.mine && it.mine.done ? ' · ' + esc(it.mine.at) + '에 제출함 (다시 내면 바뀝니다)' : '') + '</p>' +
      (it.form.length > 1 ? '<div class="ffp" id="ffProg" role="status"></div>' : '') + '<div id="ffQs">' +
      it.form.map(function (q, i) {
        var v = prev[i], inp, nm = 'q' + i;
        if (q.t === 'photo') inp = '<div class="fph" data-ph="' + i + '"></div>';
        else if (q.t === 'long') inp = '<textarea class="inp" rows="4" name="' + nm + '" maxlength="2000">' + esc(v || '') + '</textarea>';
        else if (q.t === 'one') inp = q.opts.map(function (o) { return '<label class="o"><input type="radio" name="' + nm + '" value="' + esc(o) + '"' + (v === o ? ' checked' : '') + '>' + esc(o) + '</label>'; }).join('');
        else if (q.t === 'multi') inp = q.opts.map(function (o) { return '<label class="o"><input type="checkbox" name="' + nm + '" value="' + esc(o) + '"' + (Array.isArray(v) && v.indexOf(o) >= 0 ? ' checked' : '') + '>' + esc(o) + '</label>'; }).join('');
        else inp = '<input class="inp" name="' + nm + '" ' + (q.t === 'date' ? 'type="date"' : q.t === 'num' ? 'inputmode="decimal" placeholder="숫자만"' : 'maxlength="500"') + ' value="' + esc(v || '') + '">';
        return '<div class="fq"><div class="qt">' + (i + 1) + '. ' + esc(q.q) + (q.req ? ' <i>*</i>' : '') + '</div>' + inp + '</div>';
      }).join('') + '</div><p class="err" id="ffErr"></p>';
    openDlg(it.title, body, (!myDone(it) && noneOk(it) ? '<button class="btn na" id="ffNone" title="낼 내용이 없으면 눌러 주세요. 제출로 기록됩니다.">해당없음</button><span style="flex:1"></span>' : '') + '<button class="btn" data-close>취소</button><button class="btn pri" id="ffGo">' + ico('send') + '제출하기</button>');
    var phBusy = 0;
    function drawPh(i) {
      var box = $('#dlgB').querySelector('[data-ph="' + i + '"]'); if (!box) return;
      var L = ph[i];
      box.innerHTML = '<div class="phg">' + L.map(function (f, j) {
        return '<div class="pht' + (f.busy ? ' busy' : '') + (f.err ? ' bad' : '') + '">' +
          (f.src ? '<button type="button" class="phi" data-phv="' + j + '" title="크게 보기"><img alt="' + esc(f.name) + '" src="' + f.src + '"></button>' : '<span class="phw">' + (f.err ? esc(f.err) : f.busy ? '준비 중…' : '불러오는 중…') + '</span>') +
          (f.busy ? '' : '<button type="button" class="phx" data-phd="' + j + '" aria-label="사진 빼기" title="빼기">×</button>') + '</div>';
      }).join('') + (L.length < PHOTO_N ? '<label class="phadd">' + ico('plus') + '<span>사진 추가</span><small>' + L.length + ' / ' + PHOTO_N + '</small><input type="file" accept="image/*" multiple hidden data-phin="' + i + '"></label>' : '') + '</div>';
      if (box.dataset.on) ffCount(); box.dataset.on = 1;
    }
    Object.keys(ph).forEach(function (i) { drawPh(i); });
    var ffNone = $('#ffNone'); if (ffNone) ffNone.onclick = function () { if (phBusy) { $('#ffErr').textContent = '사진을 올리는 중입니다. 끝나면 다시 눌러 주세요.'; return; } markNone(it, true, ffNone, closeDlg); };
    var need = []; Object.keys(ph).forEach(function (i) { ph[i].forEach(function (f) { need.push(f.id); }); });
    if (need.length) api('formPhoto', { id: it.id, mode: 'thumbs' }).then(function (r) {
      Object.keys(ph).forEach(function (i) { ph[i].forEach(function (f) { if (!f.src) { if (r.ok && r.thumbs[f.id]) f.src = r.thumbs[f.id]; else if (!f.busy) f.err = '미리보기 없음'; } }); drawPh(i); });
    });
    var onPhChange = function (e) {
      var inp = e.target.closest('[data-phin]'); if (!inp) return;
      var i = inp.dataset.phin, files = Array.prototype.slice.call(inp.files || []), room = PHOTO_N - ph[i].length;
      if (files.length > room) toast('사진은 ' + PHOTO_N + '장까지라 ' + room + '장만 올립니다.');
      files.slice(0, room).forEach(function (file) {
        var f = { id: '', tid: '', name: file.name || '사진', src: '', busy: true }; ph[i].push(f); phBusy++;
        prepPhoto(file).then(function (pp) {
          f.src = pp.thumbUrl;  drawPh(i);
          return api('formUpload', { id: it.id, q: +i, name: pp.name, mime: pp.mime, data: pp.data, thumb: pp.thumb });
        }).then(function (r) {
          if (!r.ok) throw new Error(r.code === 'AUTH' ? '' : oldServer(r));
          f.id = r.file.id; f.tid = r.file.tid; f.name = r.file.name; f.busy = false;
        }).catch(function (er) {
          f.busy = false; f.bad = true; f.err = (er && er.message) || '올리지 못했습니다';
          var k = ph[i].indexOf(f); if (k >= 0) ph[i].splice(k, 1);
          toast((file.name ? file.name + ': ' : '') + f.err);
        }).then(function () { phBusy--; drawPh(i); });
      });
      drawPh(i);
    };
    var onPhClick = function (e) {
      var d = e.target.closest('[data-phd]'), v = e.target.closest('[data-phv]'), box = e.target.closest('[data-ph]');
      if (!box) return;
      var L = ph[box.dataset.ph];
      if (d) { L.splice(+d.dataset.phd, 1); drawPh(box.dataset.ph); }
      else if (v) { var f = L[+v.dataset.phv]; viewPhoto(it.id, f, L.filter(function (x) { return x.src; })); }
    };
    /* 창(#dlgB)은 계속 재사용되므로 이번에 새로 그린 사진 칸에만 연결 */
    $('#dlgB').querySelectorAll('[data-ph]').forEach(function (box) { box.addEventListener('change', onPhChange); box.addEventListener('click', onPhClick); });
    /* 몇 개 답했는지 (2026-12-24): 질문이 2개 이상일 때 창 위에 붙어 다님 */
    function ansOf(q, i) {
      var nm = 'q' + i, B = $('#dlgB');
      if (q.t === 'photo') return ph[i].filter(function (f) { return f.id; }).map(function (f) { return { id: f.id, tid: f.tid, name: f.name }; });
      if (q.t === 'one') { var c = B.querySelector('input[name="' + nm + '"]:checked'); return c ? c.value : ''; }
      if (q.t === 'multi') return Array.prototype.map.call(B.querySelectorAll('input[name="' + nm + '"]:checked'), function (x) { return x.value; });
      return B.querySelector('[name="' + nm + '"]').value.trim();
    }
    function ffCount() {
      var el = $('#ffProg'); if (!el) return; var n = 0, must = 0;
      it.form.forEach(function (q, i) { var v = ansOf(q, i), ok = !!v.length; if (ok) n++; else if (q.req) must++; });
      el.innerHTML = '<span class="tb"><i style="width:' + Math.round(n / it.form.length * 100) + '%"></i></span><b>' + it.form.length + '개 중 ' + n + '개 답함</b>' +
        (must ? '<em>꼭 답할 것 ' + must + '개 남음</em>' : '<em class="ok">' + ico('check') + '제출할 수 있어요</em>');
    }
    if ($('#ffQs')) ['input', 'change'].forEach(function (k) { $('#ffQs').addEventListener(k, ffCount); });
    ffCount();
    $('#ffGo').onclick = function () {
      if (phBusy) { $('#ffErr').textContent = '사진을 올리는 중입니다. 끝나면 다시 눌러 주세요.'; return; }
      var ans = [], bad = -1;
      it.form.forEach(function (q, i) {
        var v = ansOf(q, i);
        if (q.req && (Array.isArray(v) ? !v.length : !v) && bad < 0) bad = i;
        if (q.t === 'num' && v && !/^-?[\d,]+(\.\d+)?$/.test(v) && bad < 0) bad = i;
        ans.push(v);
      });
      if (bad >= 0) { $('#ffErr').textContent = (it.form[bad].t === 'photo' ? (bad + 1) + '번 질문에 사진을 올려 주세요.' : (bad + 1) + '번 질문을 확인해 주세요.' + (it.form[bad].t === 'num' ? ' (숫자만)' : '')); return; }
      var b = $('#ffGo'); b.disabled = true; b.textContent = '보내는 중…';
      api('submit', { id: it.id, answers: ans }).then(function (r) {
        b.disabled = false; b.innerHTML = ico('send') + '제출하기';
        if (!r.ok) { if (!told(r)) $('#ffErr').textContent = r.err; return; }
        it.mine = { done: true, at: r.at, ans: r.ans || ans }; closeDlg(); toast('제출했습니다.'); drawChrome(); go(st.page, true);
      });
    };
  }

  /* ---------- 명단 취합 (2026-12-29) ----------
     본사 표(붙여넣기·엑셀) → 매장은 자기 줄만 보고 정한 칸을 채움 → 처음과 같은 줄 순서로 복사. 표를 읽는 일은 모두 이 화면에서 하고 서버에는 대경 매장 줄만 보냄 */
  var ROS_HEAD = /^(매장|매장명|매장이름|점명|점포|점포명|점|지점|지점명|점포이름)$/, ROS_SUM = /^(합계|소계|총계|총합계|계|total)$/i;
  function rosNorm(x) { return String(x == null ? '' : x).replace(/\s/g, '').toUpperCase(); }
  function rosFinder(stores) {   // 적힌 이름 → 매장. 「대구성서점」·「대구성서」처럼 적어도 하나뿐이면 인정, 둘 이상이면 모름
    var full = {}, bare = {};
    stores.forEach(function (x) { full[rosNorm(x)] = x; var b = rosNorm(bareSt(x)); bare[b] = b in bare ? '' : x; });
    return function (v) { var k = rosNorm(v); if (!k) return ''; return full[k] || full[k + '점'] || bare[k] || bare[k + '점'] || ''; };
  }
  function rosTsv(t) {   // 엑셀·구글 시트에서 복사한 글자 (칸 안 줄바꿈은 따옴표로 묶여 옴)
    var R = [], row = [], c = '', q = false; t = String(t).replace(/\r\n?/g, '\n');
    for (var i = 0; i < t.length; i++) {
      var x = t.charAt(i);
      if (q) { if (x === '"') { if (t.charAt(i + 1) === '"') { c += '"'; i++; } else q = false; } else c += x; }
      else if (x === '"' && !c) q = true; else if (x === '\t') { row.push(c); c = ''; } else if (x === '\n') { row.push(c); R.push(row); row = []; c = ''; } else c += x;
    }
    if (c || row.length) { row.push(c); R.push(row); } return R;
  }
  function rosHtml(h) {   // 메일·웹 화면의 표
    var T = new DOMParser().parseFromString(h, 'text/html').querySelectorAll('table'), t = null; Array.prototype.forEach.call(T, function (x) { if (!t || x.rows.length > t.rows.length) t = x; });
    return t ? Array.prototype.map.call(t.rows, function (r) { var o = []; Array.prototype.forEach.call(r.cells, function (c) { o.push(c.textContent.replace(/\s+/g, ' ').trim()); for (var k = 1; k < c.colSpan; k++) o.push(''); }); return o; }) : [];
  }
  function rosParse(R, stores) {
    var find = rosFinder(stores), hr = -1, sc = -1, w = 0, i, j;
    R = R.map(function (r) { return r.map(function (c) { return String(c == null ? '' : c).replace(/\s*\n\s*/g, ' ').trim(); }); }); R.forEach(function (r) { w = Math.max(w, r.length); });
    for (i = 0; i < Math.min(R.length, 20) && hr < 0; i++) for (j = 0; j < R[i].length; j++) if (ROS_HEAD.test(rosNorm(R[i][j]))) { hr = i; sc = j; break; }
    if (sc >= 0 && !R.some(function (r, k) { return k > hr && find(r[sc]); })) { hr = -1; sc = -1; }
    if (sc < 0) {   // 제목에 「매장」이 없으면 대경 매장 이름이 가장 많은 칸
      var best = 0; for (j = 0; j < w; j++) { var n = R.filter(function (r) { return find(r[j]); }).length; if (n > best) { best = n; sc = j; } }
      if (sc < 0) return { err: '표에서 대경 매장 이름을 찾지 못했습니다. 매장 이름 칸까지 함께 넣어 주세요.' };
      for (i = 0; i < R.length; i++) if (find(R[i][sc])) { hr = i - 1; break; }
    }
    var rows = [], m = [], miss = {}, last = '', at = [], cut = 0;
    for (i = hr + 1; i < R.length; i++) {
      var r = R[i], v = r[sc] || '', any = r.some(function (c) { return c; }); if (!any) continue;
      if (r.some(function (c) { return ROS_SUM.test(rosNorm(c)); }) && !find(v)) { last = ''; continue; }
      var st = v ? find(v) : last; if (v) last = st;   // 합쳐진 칸이라 비어 있으면 바로 윗줄 매장
      if (!st) { if (v) { miss[v] = 1; cut++; } continue; }
      rows.push(r); m.push(st); at.push(i);
    }
    if (!rows.length) return { err: '대경 매장 줄을 찾지 못했습니다. 매장 이름을 확인해 주세요.' };
    var used = function (c) { return (hr >= 0 && R[hr][c]) || rows.some(function (r) { return r[c]; }); }, a0 = 0, z = w - 1; while (a0 < sc && !used(a0)) a0++; while (z > sc && !used(z)) z--;
    var H = [], cols = []; for (j = a0; j <= z; j++) { cols.push(j); H.push((hr >= 0 && R[hr][j]) || ''); }
    rows = rows.map(function (r) { return cols.map(function (c) { return r[c] || ''; }); });
    H = H.map(function (t, k) { return t || (k + 1) + '번째 칸'; });
    var o = { h: H, s: sc - a0, r: rows, m: m, q: 1, x: at[at.length - 1] - at[0] + 1 - at.length, a: [] };
    H.forEach(function (_, k) { if (k !== o.s && !rows.some(function (r) { return r[k]; })) o.a.push(k); });
    return { ros: o, miss: Object.keys(miss), cut: cut };
  }
  function rosTable(o, cell, max) {
    var L = max ? o.r.slice(0, max) : o.r;
    return '<div class="tblw rosw"><table class="tbl rost"><thead><tr>' + o.h.map(function (t, c) { return '<th' + (o.a.indexOf(c) >= 0 ? ' class="an"' : '') + '>' + esc(t) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      L.map(function (r, i) { return '<tr>' + r.map(function (v, c) { var k = o.a.indexOf(c); return k >= 0 ? '<td class="an">' + cell(i, k, v) + '</td>' : '<td' + (/^-?[\d,]+(\.\d+)?$/.test(v) ? ' class="nu"' : '') + '>' + esc(c === o.s ? o.m[i] : v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' +
      (o.r.length > L.length ? '<p class="sm mut" style="margin:6px 0 0">앞 ' + L.length + '줄만 보입니다. 모두 ' + o.r.length + '줄이 들어 있습니다.</p>' : '');
  }
  /* 새 일정·취합 창의 「명단」 칸 */
  function rosEd(W, it, lock) {
    var o = null, note = null, changed = false, sheets = null, stores = st.home.stores || [];   // 문 닫은 매장도 본사가 지난 거래를 물을 수 있어 포함
    var had = !!(it.id && it.type === '명단');
    var load = function (R) { var p = rosParse(R, stores); if (p.err) { o = had ? o : null; note = { err: p.err }; } else { o = p.ros; note = p; changed = true; } draw(); };
    function draw() {
      var ns = o ? o.m.filter(function (x, i) { return o.m.indexOf(x) === i; }) : [];
      W.innerHTML = '명단 <span class="mut">(본사가 준 표)</span>' +
        (lock ? '<p class="sm mut" style="margin:6px 0 8px">이미 낸 매장이 있어 명단은 바꿀 수 없습니다. 제목·내용·마감일은 고칠 수 있습니다.</p>' :
          '<div class="rosin"><textarea class="inp" id="rosT" rows="2" placeholder="엑셀이나 구글 시트에서 표를 제목 줄까지 복사한 뒤, 여기를 누르고 붙여넣어 주세요 (Ctrl+V)"></textarea><label class="btn" id="rosFL">' + ico('file') + '엑셀 파일 고르기<input type="file" id="rosF" accept=".xlsx,.xls,.xlsm" hidden></label></div>') +
        (sheets ? '<div class="rostab" role="group" aria-label="시트 고르기">' + sheets.names.map(function (n, i) { return '<button type="button" class="' + (i === sheets.i ? 'on' : '') + '" aria-pressed="' + (i === sheets.i) + '" data-rosh="' + i + '">' + esc(n) + '</button>'; }).join('') + '</div>' : '') +
        (note && note.err ? '<p class="hb-alert r" role="alert">' + ico('alert') + '<span>' + esc(note.err) + '</span></p>' : '') +
        (o ? '<div class="rosok">' + ico('check') + '<span><b>매장 ' + ns.length + '곳 · ' + o.r.length + '줄</b>을 찾았습니다. 이 ' + ns.length + '곳에만 보냅니다.</span></div>' +
          (note && note.miss && note.miss.length ? '<p class="sm rosmiss">' + ico('info') + '<span>대경 매장이 아니거나 이름을 알 수 없는 ' + note.cut + '줄은 뺐습니다: ' + esc(note.miss.slice(0, 6).join(', ')) + (note.miss.length > 6 ? ' 외 ' + (note.miss.length - 6) : '') + '</span></p>' : '') +
          '<div class="rosq"><b>매장이 채울 칸</b><div class="rosc">' + o.h.map(function (t, c) { if (c === o.s) return ''; var on = o.a.indexOf(c) >= 0; return '<button type="button" data-rosc="' + c + '" aria-pressed="' + on + '" class="' + (on ? 'on' : '') + '"' + (lock ? ' disabled' : '') + '>' + (on ? ico('check') : '') + esc(t) + '</button>'; }).join('') + (lock ? '' : '<button type="button" data-rosadd>+ 칸 추가</button>') + '</div></div>' +
          rosTable(o, function (i, k, v) { return '<span class="mut">' + (v ? esc(v) : '매장이 채움') + '</span>'; }, 6) +
          '<label class="chk" style="margin:10px 0 0"><input type="checkbox" id="rosQ"' + (o.q ? ' checked' : '') + (lock ? ' disabled' : '') + '> 빈칸 없이 모두 적어야 제출</label>' : had && !note ? '<p class="muted sm">명단 불러오는 중…</p>' : '');
      if (lock) return;
      $('#rosT').addEventListener('paste', function (e) {
        var d = e.clipboardData; if (!d) return; e.preventDefault(); var t = d.getData('text/plain'), h = d.getData('text/html'), R = t.indexOf('\t') >= 0 ? rosTsv(t) : h && /<table/i.test(h) ? rosHtml(h) : [];
        sheets = null; dlgTouched = true; if (R.length < 2) { note = { err: d.files && d.files.length ? '사진은 읽을 수 없습니다. 표를 복사하거나 엑셀 파일을 골라 주세요.' : '표로 읽지 못했습니다. 엑셀이나 시트에서 칸을 드래그해 복사해 주세요.' }; draw(); return; } load(R);
      });
      $('#rosF').onchange = function () {
        var f = this.files[0]; if (!f) return; dlgTouched = true; if (f.size > 1e7) { note = { err: '10MB가 넘는 파일은 읽을 수 없습니다.' }; draw(); return; }
        $('#rosFL').firstChild.nextSibling.textContent = '읽는 중…';
        Promise.all([f.arrayBuffer(), loadJs(XLSXJS)]).then(function (x) {
          var wb = window.XLSX.read(new Uint8Array(x[0]), { type: 'array' }), names = wb.SheetNames.filter(function (n) { return wb.Sheets[n] && wb.Sheets[n]['!ref']; }), get = function (i) { return window.XLSX.utils.sheet_to_json(wb.Sheets[names[i]], { header: 1, raw: false, defval: '', blankrows: true }); };
          var i = names.findIndex(function (_, k) { return !rosParse(get(k), stores).err; }); i = i < 0 ? 0 : i;   // 대경 매장이 있는 첫 시트
          sheets = names.length > 1 ? { names: names, i: i, get: get } : null; load(get(i));
        }).catch(function () { note = { err: '엑셀 파일을 읽지 못했습니다. 암호가 걸려 있으면 푼 뒤 다시 골라 주세요.' }; draw(); });
      };
      W.querySelectorAll('[data-rosh]').forEach(function (b) { b.onclick = function () { sheets.i = +b.dataset.rosh; load(sheets.get(sheets.i)); }; });
      W.querySelectorAll('[data-rosc]').forEach(function (b) { b.onclick = function () { var c = +b.dataset.rosc, k = o.a.indexOf(c); if (k >= 0) o.a.splice(k, 1); else { o.a.push(c); o.a.sort(function (x, y) { return x - y; }); } changed = dlgTouched = true; draw(); var n = W.querySelector('[data-rosc="' + c + '"]'); if (n) n.focus(); }; });
      var ad = W.querySelector('[data-rosadd]'); if (ad) ad.onclick = function () { var n = prompt('새 칸 이름을 적어 주세요. 표 맨 오른쪽에 생깁니다.', '사유'); n = n && n.trim().slice(0, 60); if (!n) return; o.h.push(n); o.r.forEach(function (r) { r.push(''); }); o.a.push(o.h.length - 1); changed = dlgTouched = true; draw(); };
      var q = $('#rosQ'); if (q) q.onchange = function () { o.q = q.checked ? 1 : 0; changed = true; };
    }
    draw();
    if (had) api('rosterGet', { id: it.id }).then(function (r) { if (!r.ok) { note = { err: r.err }; } else if (!o) o = r.roster; if (W.isConnected) draw(); });
    return { val: function () { if (had && !changed) return {}; if (!o) return { err: '명단을 넣어 주세요. 표를 붙여넣거나 엑셀 파일을 고르면 됩니다.' }; if (!o.a.length) return { err: '「매장이 채울 칸」을 하나 이상 골라 주세요.' }; return { roster: o }; } };
  }
  /* 매장: 우리 줄만 보고 채우기 */
  function fillRoster(it) {
    openDlg(it.title, skel(4), false);
    api('rosterGet', { id: it.id }).then(function (r) {
      if (!r.ok) { if (!told(r)) openDlg(it.title, '<p class="err">' + esc(r.err) + '</p>'); return; }
      var pa = it.mine && it.mine.ans || {}, n = r.rows.length;
      openDlg(it.title, (it.body ? '<p class="muted fxv" style="margin-top:0">' + fxHtml(it.body) + '</p>' : '') + '<p class="sm mut">' + period(it) + (myDone(it) ? ' · ' + esc(it.mine.at) + '에 제출함 (다시 내면 바뀝니다)' : '') + '</p><div class="ffp" id="rfP" role="status"></div><div id="rfL">' +
        r.rows.map(function (x, no) {
          return '<section class="rfr"><div class="rfn">' + (no + 1) + '</div><dl>' + r.h.map(function (h, c) { return c === r.s || r.a.indexOf(c) >= 0 || !x.c[c] ? '' : '<div><dt>' + esc(h) + '</dt><dd>' + esc(x.c[c]) + '</dd></div>'; }).join('') + '</dl>' +
            r.a.map(function (c, k) { var v = pa[x.i] ? pa[x.i][k] : x.c[c]; return '<label class="fld">' + esc(r.h[c]) + '<textarea class="inp" rows="1" maxlength="500" data-ri="' + x.i + '" data-rk="' + k + '">' + esc(v || '') + '</textarea></label>'; }).join('') + '</section>';
        }).join('') + '</div><p class="err" id="rfE" role="alert"></p>', '<button class="btn" data-close>취소</button><button class="btn pri" id="rfG">' + ico('send') + '제출하기</button>');
      var T = $$('#rfL textarea'), fit = function (t) { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight + 2, 200) + 'px'; };
      var cnt = function () { var ok = r.rows.filter(function (x) { return T.filter(function (t) { return +t.dataset.ri === x.i; }).every(function (t) { return t.value.trim(); }); }).length; $('#rfP').innerHTML = '<span class="tb"><i style="width:' + Math.round(ok / n * 100) + '%"></i></span><b>우리 매장 ' + n + '줄 중 ' + ok + '줄 적음</b>' + (ok === n ? '<em class="ok">' + ico('check') + '제출할 수 있어요</em>' : ''); };
      T.forEach(function (t) { fit(t); t.addEventListener('input', function () { fit(t); cnt(); }); }); cnt();
      $('#rfG').onclick = function () {
        var bad = r.q ? T.filter(function (t) { return !t.value.trim(); })[0] : null; if (bad) { $('#rfE').textContent = '비어 있는 칸이 있습니다. 모두 적은 뒤 제출해 주세요.'; bad.focus(); return; }
        var a = {}; T.forEach(function (t) { (a[t.dataset.ri] = a[t.dataset.ri] || [])[+t.dataset.rk] = t.value.trim(); }); var b = $('#rfG'); b.disabled = true; b.textContent = '보내는 중…';
        api('submit', { id: it.id, answers: a }).then(function (x) { b.disabled = false; b.innerHTML = ico('send') + '제출하기'; if (!x.ok) { if (!told(x)) $('#rfE').textContent = x.err; return; } it.mine = { done: true, at: x.at, ans: x.ans || a }; closeDlg(); toast('제출했습니다.'); drawChrome(); go(st.page, true); });
      };
    });
  }
  /* 지역장: 답이 채워진 표 */
  function rosResults(r) {
    var o = r.roster, it = r.item, by = {}, miss = r.rows.filter(function (x) { return !x.done; }).map(function (x) { return x.store; }), dn = r.rows.length - miss.length; r.rows.forEach(function (x) { by[x.store] = x; });
    var val = function (i, k) { var x = by[o.m[i]]; return x && x.done && x.ans && x.ans[i] ? x.ans[i][k] || '' : null; };
    var cl = function (v) { v = String(v == null ? '' : v).replace(/[\t\r\n]+/g, ' ').trim(); return /^[=+@]/.test(v) ? "'" + v : v; };
    var full = function () { return o.r.map(function (L, i) { return L.map(function (v, c) { var k = o.a.indexOf(c); if (k < 0) return v; var a = val(i, k); return a === null ? v : a; }); }); };
    openDlg(it.title, '<div class="rosp"><b>매장 ' + dn + ' / ' + r.rows.length + '곳 제출</b><span class="tb"><i style="width:' + (r.rows.length ? dn / r.rows.length * 100 : 0) + '%"></i></span></div>' + (miss.length ? '<p class="sm" style="margin:0 0 10px"><b>미제출:</b> ' + miss.map(esc).join(', ') + '</p>' : '') +
      '<div class="cpbar"><b>' + ico('copy') + '본사 시트에 붙여 넣기</b><label class="chk"><input type="checkbox" id="rsH"> 제목 줄도 함께</label>' + (o.x ? '' : '<button type="button" class="btn sm" id="rsA">채운 칸만 복사</button>') + '<button type="button" class="btn sm pri" id="rsT">표 전체 복사</button></div>' +
      rosTable(o, function (i, k) { var v = val(i, k); return v === null ? '<span class="stt r">미제출</span>' : esc(v); }) + (o.x ? '<p class="sm mut" style="margin:8px 0 0">처음 표에서 대경 매장이 아닌 줄을 뺐기 때문에 줄 위치가 본사 표와 다릅니다. 표 전체를 복사해 주세요.</p>' : ''),
      ndBtn('i', it.id, miss.length) + '<button class="btn" id="rsM"' + (miss.length ? '' : ' disabled') + '>' + ico('copy') + '미제출 매장 복사</button><button class="btn" id="rsX">' + ico('down') + '엑셀로 받기</button><button class="btn pri" data-close>닫기</button>');
    var warn = miss.length ? ' (미제출 ' + miss.length + '곳은 빈칸)' : '';
    $('#rsT').onclick = function () { var L = full(); if ($('#rsH').checked) L.unshift(o.h); copyText(L.map(function (x) { return x.map(cl).join('\t'); }).join('\n'), '표를 복사했습니다.' + warn); };
    if ($('#rsA')) $('#rsA').onclick = function () { var L = full().map(function (x) { return o.a.map(function (c) { return x[c]; }); }); if ($('#rsH').checked) L.unshift(o.a.map(function (c) { return o.h[c]; })); copyText(L.map(function (x) { return x.map(cl).join('\t'); }).join('\n'), '채운 칸만 복사했습니다. 본사 시트의 첫 줄에 맞춰 붙여 넣어 주세요.' + warn); };
    $('#rsM').onclick = function () { copyText('[' + it.title + '] 미제출 매장 (' + miss.length + '곳)\n' + miss.join('\n'), '미제출 매장 목록을 복사했습니다.'); };
    $('#rsX').onclick = function () {
      var cell = function (v) { v = String(v == null ? '' : v); if (/^[=+@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }, blob = new Blob(['\ufeff' + [o.h].concat(full()).map(function (L) { return L.map(cell).join(','); }).join('\r\n')], { type: 'text/csv;charset=utf-8' }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = it.title.replace(/[\\/:*?"<>|]/g, '_').slice(0, 60) + '_' + st.home.today + '.csv'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    };
  }

  /* 안 낸 매장 단톡방 알리기 (지역장): 보낼 글을 먼저 보여 주고, 「보내기」를 눌러야 나감. back: 취소·끝난 뒤 돌아갈 창 */
  function ndBtn(kind, id, n, sm) { return st.home.nudge && n ? '<button type="button" class="btn' + (sm ? ' sm' : '') + '" data-nudge="' + kind + '" data-nid="' + esc(id) + '">' + ico('chat') + '단톡방에 알리기</button>' : ''; }
  function nudgeDlg(kind, id, back) {
    var end = function () { if (back) back(); else closeDlg(); };
    openDlg('단톡방에 알리기', skel(3), false);
    api('nudge', { kind: kind, id: id }).then(function (r) {
      if (!r.ok) { if (!told(r)) openDlg('단톡방에 알리기', '<p class="err">' + esc(oldServer(r)) + '</p>'); return; }
      if (!r.left.length) { toast('모든 매장이 냈습니다. 보낼 내용이 없습니다.'); end(); return; }
      openDlg('단톡방에 알리기', '<p class="sm mut" style="margin-top:0">구글챗 단톡방에 아래 글이 올라갑니다.</p><div class="ndp"><b>' + esc(r.head) + '</b>' + r.lines.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '<small>🔔 허브에서 제출 → 허브 주소</small></div>' +
        (r.last ? '<p class="hb-alert y" style="margin:12px 0 0">' + ico('info') + '<span>오늘 ' + esc(r.last) + '에 이미 보냈습니다. 한 번 더 보낼까요?</span></p>' : ''), '<button class="btn" id="ndX">취소</button><button class="btn pri" id="ndG">' + ico('send') + (r.last ? '한 번 더 보내기' : '보내기') + '</button>');
      $('#ndX').onclick = end;
      $('#ndG').onclick = function () {
        var b = $('#ndG'); b.disabled = true; b.textContent = '보내는 중…';
        api('nudge', { kind: kind, id: id, go: true }).then(function (x) {
          if (!x.ok) { b.disabled = false; b.textContent = '보내기'; if (!told(x)) toast(x.err); return; }
          toast(!x.left.length ? '그 사이 모든 매장이 냈습니다. 보내지 않았습니다.' : x.chat === 'sent' ? '단톡방에 ' + x.left.length + '곳을 알렸습니다.' : x.chat === 'nohook' ? '단톡방 연결(IFTTT 키)이 없어 보내지 못했습니다.' : '단톡방에 보내지 못했습니다. 잠시 뒤 다시 해 주세요.'); if (x.chat === 'sent' || !x.left.length) end(); else { b.disabled = false; b.textContent = '다시 보내기'; }
        });
      };
    });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-nudge]'); if (!b) return; e.preventDefault(); e.stopPropagation(); var k = b.dataset.nudge, id = b.dataset.nid; nudgeDlg(k, id, k === 'i' ? function () { results(id); } : null); });

  /* 제출 현황 (지역장) */
  function results(id) {
    var it0 = find(id);
    openDlg(it0 ? it0.title : '제출 현황', '<p class="muted">불러오는 중…</p>', false);
    api('itemResults', { id: id }).then(function (r) {
      if (!r.ok) { if (!told(r)) openDlg('제출 현황', '<p class="err">' + esc(r.err) + '</p>'); return; }
      if (r.item.type === '명단' && r.roster) return rosResults(r);
      var it = r.item, rows = r.rows.slice().sort(function (a, b) { return (a.done === b.done) ? a.store.localeCompare(b.store, 'ko') : a.done ? 1 : -1; });
      var done = rows.filter(function (x) { return x.done; }), miss = rows.filter(function (x) { return !x.done; });
      var nas = done.filter(function (x) { return x.none; }), ansd = done.filter(function (x) { return !x.none; });   // 해당없음도 제출로 셈, 답 표에서는 뺌
      var form = it.type === '양식' ? (it.form || []) : [];
      var ansTxt = function (a, q) { if (q && q.t === 'photo') { var n = photoRefs(a).length; return n ? '사진 ' + n + '장' : ''; } return Array.isArray(a) ? a.join(', ') : (a == null ? '' : String(a)); };
      var phCell = function (a, store) { var L = photoRefs(a); return L.length ? '<div class="rph">' + L.map(function (f) { return '<button type="button" class="rpt" data-rpf="' + esc(f.id) + '" data-rps="' + esc(store) + '" title="' + esc(f.name) + ' · 크게 보기"><span class="mut sm">…</span></button>'; }).join('') + '</div>' : ''; };
      var hasPre = rows.some(function (x) { return x.pre; });
      var table = '<div class="tblw"><table class="tbl"><thead><tr><th>매장</th><th>상태</th>' + (hasPre ? '<th>보낸 내용</th>' : '') + '<th class="hide-m">제출 시각</th>' + form.map(function (q, i) { return '<th>' + (i + 1) + '. ' + esc(q.q) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        rows.map(function (x) {
          return '<tr><td style="white-space:nowrap">' + esc(x.store) + '</td><td>' + (x.none ? '<span class="stt na">해당없음</span>' : x.done ? '<span class="stt ok">제출</span>' : '<span class="stt r">미제출</span>') + '</td>' + (hasPre ? '<td>' + esc(x.pre || '') + '</td>' : '') + '<td class="hide-m mut">' + esc(x.at || '') + '</td>' +
            form.map(function (q, i) { return q.t === 'photo' ? '<td class="tdph">' + (x.ans ? phCell(x.ans[i], x.store) : '') + '</td>' : '<td>' + esc(x.ans ? ansTxt(x.ans[i]) : '') + '</td>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>';
      openDlg(it.title,
        '<div class="sum"><div class="t-g">제출<b>' + done.length + '곳</b>' + (nas.length ? '<small class="sumna">해당없음 ' + nas.length + '곳 포함</small>' : '') + '</div>' + (it.open ? '<div class="t-b">대상<b style="font-size:16px;margin-top:6px">지정 안 함</b></div>' : '<div class="t-r">미제출<b>' + miss.length + '곳</b></div>') + '<div class="t-b">' + (it.due ? '마감' : '기간') + '<b style="font-size:16px;margin-top:6px">' + (it.due ? md(it.due) : '-') + '</b></div></div>' +
        (miss.length ? '<p class="sm" style="margin:0 0 10px"><b>미제출:</b> ' + miss.map(function (x) { return esc(x.store); }).join(', ') + '</p>' : '') + (form.length && ansd.length ? '<div class="cpbar"><b>' + ico('copy') + '본부 시트에 붙여 넣기</b><label class="chk"><input type="checkbox" id="rsStore" checked> 매장 이름 칸</label><label class="chk"><input type="checkbox" id="rsHead"> 질문 줄</label><button class="btn sm pri" id="rsTsv">제출한 ' + ansd.length + '곳 표 복사</button><p class="sm mut">본부 시트에서 첫 칸을 누르고 붙여 넣으면 질문 순서대로 칸이 나뉩니다.' + (nas.length ? ' 해당없음 ' + nas.length + '곳은 답이 없어 빼고 복사합니다.' : '') + '</p></div>' : '') + table,
        ndBtn('i', it.id, it.open ? 0 : miss.length) + '<button class="btn" id="rsCopy"' + (miss.length ? '' : ' disabled') + '>' + ico('copy') + '미제출 매장 복사</button><button class="btn" id="rsCsv">' + ico('down') + '엑셀로 받기</button><button class="btn pri" data-close>닫기</button>');
      if (form.some(function (q) { return q.t === 'photo'; }) && $('#dlgB').querySelector('[data-rpf]')) {
        var tb = $('#dlgB').querySelectorAll('[data-rpf]');
        api('formPhoto', { id: it.id, mode: 'thumbs' }).then(function (pr) {
          Array.prototype.forEach.call(tb, function (b) {
            var src = pr.ok && pr.thumbs[b.dataset.rpf];
            b.innerHTML = src ? '<img alt="" src="' + src + '">' : '<span class="err sm">' + (pr.ok ? '없음' : '!') + '</span>';
          });
        });
        $('#dlgB').querySelector('.tblw').addEventListener('click', function (e) {
          var b = e.target.closest('[data-rpf]'); if (!b) return;
          var store = b.dataset.rps, row = rows.filter(function (x) { return x.store === store; })[0], all = [];
          form.forEach(function (q, i) { if (q.t === 'photo' && row && row.ans) all = all.concat(photoRefs(row.ans[i])); });
          var f = all.filter(function (x) { return x.id === b.dataset.rpf; })[0];
          if (f) viewPhoto(it.id, f, all, store);
        });
      }
      $('#rsCopy').onclick = function () {
        var txt = '[' + it.title + '] 미제출 매장 (' + miss.length + '곳)\n' + miss.map(function (x) { return x.store; }).join('\n');
        (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { toast('미제출 매장 목록을 복사했습니다.'); }, function () { prompt('아래 내용을 복사해 주세요.', txt.replace(/\n/g, ', ')); });
      };
      var tsvB = $('#rsTsv'); if (tsvB) tsvB.onclick = function () {
        var cl = function (v) { return String(v == null ? '' : v).replace(/[\t\r\n]+/g, ' ').trim(); }, withS = $('#rsStore').checked;
        var L = r.rows.filter(function (x) { return x.done && !x.none; }).map(function (x) { return (withS ? [x.store] : []).concat(form.map(function (q, i) { return cl(x.ans ? ansTxt(x.ans[i], q) : ''); })).join('\t'); });
        if ($('#rsHead').checked) L.unshift((withS ? ['매장'] : []).concat(form.map(function (q) { return cl(q.q); })).join('\t'));
        copyText(L.join('\n'), '표를 복사했습니다. 본부 시트 첫 칸에 붙여 넣어 주세요.');
      };
      $('#rsCsv').onclick = function () {
        var cell = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
        var head = ['매장', '상태', '제출 시각'].concat(form.map(function (q, i) { return (i + 1) + '. ' + q.q; }));
        var lines = [head.map(cell).join(',')].concat(rows.map(function (x) {
          return [x.store, x.none ? '해당없음' : x.done ? '제출' : '미제출', x.at || ''].concat(form.map(function (q, i) { return x.ans ? ansTxt(x.ans[i], q) : ''; })).map(cell).join(',');
        }));
        var blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob);
        a.download = it.title.replace(/[\\/:*?"<>|]/g, '_').slice(0, 60) + '_제출현황_' + st.home.today + '.csv';
        document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      };
    });
  }


  /* ---------- 매장별 내용: 「매장명 + 값/링크」 줄 붙여넣기 해석 ---------- */
  function reEsc(x) { return String(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function bareSt(x) { return String(x || '').trim().replace(/^[A-Za-z\/]+\s+/, ''); }
  function stRe(name) { return new RegExp('^' + String(name).trim().split(/\s+/).map(reEsc).join('\\s*')); }
  function perParse(txt, stores) {
    var map = {}, miss = [], bc = {};
    stores.forEach(function (x) { var b = bareSt(x).replace(/\s/g, ''); bc[b] = (bc[b] || 0) + 1; });
    String(txt || '').split(/\r?\n/).forEach(function (line) {
      var raw = line.trim(); if (!raw) return;
      var best = null, len = 0;
      stores.forEach(function (x) {
        var m = raw.match(stRe(x));
        if (!m && bc[bareSt(x).replace(/\s/g, '')] === 1) m = raw.match(stRe(bareSt(x)));   // 「대구칠곡점」처럼 앞 글자 없이 적어도 하나뿐이면 인정
        if (m && m[0].length > len) { best = x; len = m[0].length; }
      });
      if (!best) { miss.push(raw); return; }
      var rest = raw.slice(len).replace(/^[\s,|:]+/, ''), lm = rest.match(/https:\/\/\S+/), o = {};
      if (lm) { o.l = lm[0]; rest = (rest.slice(0, lm.index) + ' ' + rest.slice(lm.index + lm[0].length)).replace(/^[\s,|:]+|[\s,|:]+$/g, ''); }
      if (rest) o.v = rest.replace(/\s+/g, ' ').slice(0, 300);
      if (o.v || o.l) map[best] = o; else miss.push(raw);
    });
    return { map: map, miss: miss };
  }
  function perOf(raw) {
    var rest = String(raw || '').trim(), lm = rest.match(/https:\/\/\S+/), o = {};
    if (lm) { o.l = lm[0]; rest = (rest.slice(0, lm.index) + ' ' + rest.slice(lm.index + lm[0].length)).replace(/^[\s,|:]+|[\s,|:]+$/g, ''); }
    if (rest) o.v = rest.replace(/\s+/g, ' ').slice(0, 300);
    return o;
  }
  function perText(per) { return Object.keys(per || {}).map(function (k) { var p = per[k] || {}; return [k, p.v || '', p.l || ''].filter(Boolean).join('\t'); }).join('\n'); }
  function tgtTxt(t) { return !t || t === '전체' ? '전체 매장' : t === '누구나' ? '대상 지정 안 함' : String(t).split(/\s*,\s*/).length + '곳'; }
  function copyText(txt, msg) {
    var done = function () { toast(msg || '복사했습니다.'); };
    var old = function () {
      var ta = document.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } ta.remove();
      if (ok) done(); else alert('복사하지 못했습니다. 브라우저를 바꿔 다시 해 주세요.');
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, old); else old();
  }

  /* 「N월」 표시 (도구 진행 현황) */
  function kpiMon(ym) { return ym ? (+String(ym).slice(5, 7)) + '월' : ''; }
  /* ---------- 도구 진행 현황 (평가표·인테리어 AS·재고요청) ---------- */
  /* ---------- 업무 도구 (2026-12-29): 인사·근태, 재고·상품, 매장 운영을 한 화면에 ----------
     한 줄에 도구 하나. 누르면 바로 열리고, 진행 중 건수는 이름 아래에. 사용법·QR·즐겨찾기는 ⋯ 창에 모음 */
  var TPG = [[/인테리어/, ['as']], [/평가/, ['eval', 'rehire']], [/점간\s*이동/, ['stock']]];
  function tlUrl(m) { return m.name === '매출 대시보드' ? SALES_URL : safeUrl(m.url); }
  function tlRow(m) {
    var u = tlUrl(m), k = (TPG.filter(function (x) { return x[0].test(m.name); })[0] || [0, []])[1];
    var inner = '<span class="ki">' + ico(u ? toolIco(m.name, u) : 'file') + '</span><span class="tlt"><b>' + esc(m.name) + '<em data-updt="' + esc(m.name) + '" hidden>새로 바뀜</em>' + (m.admin ? '<em class="g">관리자</em>' : '') + '</b><small>' + (u ? esc(m.desc) : '준비 중') + '</small></span>';
    return '<li class="tl">' + (u ? '<a class="tla" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + inner + '</a>' : '<span class="tla off">' + inner + '</span>') +
      '<button type="button" class="tlm" data-tlm="' + esc(m.name) + '" aria-label="' + esc(m.name) + ' 사용법·QR·즐겨찾기" title="사용법·QR·즐겨찾기">' + ico('more') + '</button>' +
      (k.length ? '<div class="tlp" data-tpg="' + k.join(',') + '"></div>' : '') + '</li>';
  }
  function tlAct(ic, id, t, d) { return '<li class="tl"><button type="button" class="tla" id="' + id + '"><span class="ki">' + ico(ic) + '</span><span class="tlt"><b>' + t + '</b><small>' + d + '</small></span></button></li>'; }
  function drawTools() {
    var A = isAdmin(), M = st.home.menus;
    $('#page').innerHTML = '<div class="ph"><div><h1>업무 도구' + phs('도구를 누르면 바로 열립니다. 사용법·QR·즐겨찾기는 ⋯를 누르세요.') + '</h1></div></div>' +
      '<div class="tls">' + ['hr', 'stock', 'ops'].map(function (k) {
        var L = M.filter(function (x) { return x.menu === k; }), m = SUBM[k];
        return '<section class="card tls-' + k + '" id="tl-' + k + '"><h2>' + ico(m[2]) + m[1] + '</h2><ul class="tll">' + L.map(tlRow).join('') +
          (k === 'hr' && A ? tlAct('edit', 'tlHd', '인사이동 기안 작성', '지역장님만 · 전자결재에 붙여 넣을 표 만들기') : '') +
          (k === 'ops' ? tlAct('store', 'tlMs', '매장 기본 정보', '주소·영업시간·경쟁사 등 한 표로') : '') +
          (L.length || k === 'ops' || (k === 'hr' && A) ? '' : '<li class="empty">아직 연결된 도구가 없습니다.</li>') + '</ul></section>';
      }).join('') + '</div><div id="tlHdW">' + (A && hdS().open ? hdCardHtml() : '') + '</div><div id="tlMsW">' + (st.msOpen ? masterCardHtml() : '') + '</div>';
    $$('#page [data-tlm]').forEach(function (b) { b.onclick = function () { tlMore(b.dataset.tlm); }; });
    var see = function (el) { if (el && el.scrollIntoView) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
    if ($('#tlHd')) $('#tlHd').onclick = function () { if (!$('#hdCard')) { hdS().open = true; $('#tlHdW').innerHTML = hdCardHtml(); hdBind(); } see($('#hdCard')); };
    $('#tlMs').onclick = function () { if (!$('#msBox')) { st.msOpen = true; $('#tlMsW').innerHTML = masterCardHtml(); masterLoad(); } see($('#tlMsW')); };
    if ($('#hdCard')) hdBind(); if (st.msOpen) masterLoad();
    updPaint(); tlProg(); needQr();
    var to = st.tlTo; st.tlTo = ''; if (to && window.matchMedia('(max-width:1000px)').matches) setTimeout(function () { see($('#tl-' + to)); }, 60);   // PC는 세 묶음이 한눈에 보임
  }
  /* 도구 이름 아래 「진행 중 n건」 (예전 「도구 진행 현황」 카드). 5분 안에 다시 열면 받아 둔 것을 씀 */
  function tlProg(fresh) {
    var paint = function (r) {
      var A = isAdmin();
      $$('#page [data-tpg]').forEach(function (el) {
        if (!r.ok) { el.innerHTML = ''; return; }
        el.innerHTML = el.dataset.tpg.split(',').map(function (k) { return r.tools.filter(function (t) { return t.k === k; })[0]; }).filter(Boolean).map(function (t) {
          if (t.err) return '<span class="tlg err">' + esc(t.name) + ' · ' + esc(t.err) + '</span>';
          var a = toolAgg(t, A);
          return '<button type="button" class="tlg' + (a.total ? '' : ' z') + '" data-tsd="' + t.k + '" title="' + kpiMon(r.ym) + ' 접수 ' + a.mi + '건 · 마무리 ' + a.mf + '건" aria-label="' + esc(t.name) + ' 진행 중 ' + a.total + '건 자세히">' + (el.dataset.tpg.indexOf(',') > 0 ? esc(t.name) + ' ' : '') + '진행 중 <b>' + a.total + '</b>건' + (t.k === 'stock' && !A && a.out ? ' · 보낼 것 <b>' + a.out + '</b>건' : '') + ' ›</button>';
        }).join('');
        el.querySelectorAll('[data-tsd]').forEach(function (b) { b.onclick = function () { tlState(r, b.dataset.tsd); }; });
      });
    };
    if (!fresh && st.tools && Date.now() - st.toolsAt < 3e5) return paint(st.tools);
    api('toolStatus', fresh ? { fresh: 1 } : {}).then(function (r) { if (r.ok) { st.tools = r; st.toolsAt = Date.now(); } if (st.page === 'tools') paint(r); });
  }
  function tlState(r, k) {   // 지역장은 매장별 표, 매장은 단계별 건수
    if (isAdmin()) toolDetail(r, k);
    else {
      var t = r.tools.filter(function (x) { return x.k === k; })[0], a = toolAgg(t, false);
      openDlg(t.name + ' · 우리 매장 진행', (a.keys.length ? '<ul class="tlk">' + a.keys.map(function (x) { return '<li><span>' + esc(x) + '</span><b>' + a.s[x] + '건</b></li>'; }).join('') + '</ul>' : '<p class="empty">진행 중인 건이 없습니다.</p>') +
        '<p class="sm mut">' + kpiMon(r.ym) + ' 접수 ' + a.mi + '건 · 마무리 ' + a.mf + '건</p>', '<a class="btn pri" href="' + esc(safeUrl(t.url)) + '" target="_blank" rel="noopener noreferrer">' + ico('ext') + '도구 열기</a><button class="btn" data-close>닫기</button>');
    }
    var at = document.createElement('p'); at.className = 'sm mut tlat'; at.innerHTML = (r.at ? r.at.slice(5).replace('-', '/') + ' 기준' : '') + (isAdmin() ? ' · <button type="button" class="link">지금 다시 세기</button>' : ''); $('#dlgB').appendChild(at);
    var b = at.querySelector('button'); if (b) b.onclick = function () { closeDlg(); toast('다시 세는 중입니다. 잠시 뒤 숫자가 바뀝니다.'); tlProg(true); };
  }
  function tlMore(name) {
    var m = st.home.menus.filter(function (x) { return x.name === name; })[0]; if (!m) return;
    var u = tlUrl(m), q = u && u !== SALES_URL && QR_ON ? qrUrl(u) : ''; if (q) qrSvg(q);   // 그림을 미리 준비
    openDlg(m.name, '<div class="tlx">' + (u ? favBtn('m:' + m.name) : '') + (q ? '<button type="button" class="btn sm qrb" data-qr="' + esc(q) + '" data-qn="' + esc(m.name) + '">휴대폰으로 열기 (QR)</button>' : '') + '</div><div class="upl" data-updn="' + esc(m.name) + '" hidden></div>' + toolGuideHtml(m, u),
      (u ? '<a class="btn pri" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + ico('ext') + '도구 열기</a>' : '') + '<button class="btn" data-close>닫기</button>');
    updPaint();
  }
  /* 점간이동 신청 한 줄 (2026-12-28): 서버가 준 신청 시간('월 09:00 ~ 목 15:00' / '잠금 …')으로 신청 중·마감 임박·마감을 보여 줌. 항상 열림이면 숨김 */
  function tgNext(p, now) {   // 다음에 오는 그 요일·시각 (한국시간)
    var k = new Date(now + 324e5), t = Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate() + (p[0] - k.getUTCDay() + 7) % 7, p[1], p[2]) - 324e5;
    return t > now ? t : t + 6048e5;
  }
  function tgState(spec, now) {
    var s = String(spec || '').trim(), W = '일월화수목금토', m = s.match(/([일월화수목금토])(?:요일)?\s*(\d{1,2})(?:\s*[:시]\s*(\d{1,2})?\s*분?)?\s*~\s*([일월화수목금토])(?:요일)?\s*(\d{1,2})(?:\s*[:시]\s*(\d{1,2})?\s*분?)?/);
    if (/^잠금/.test(s)) return { c: 'g', st: '신청 쉼', tx: '지역장이 열면 신청할 수 있어요' };
    if (!m) return null;
    var o = [W.indexOf(m[1]), +m[2], +(m[3] || 0)], c = [W.indexOf(m[4]), +m[5], +(m[6] || 0)], no = tgNext(o, now), nc = tgNext(c, now);
    var hm = function (p) { return W.charAt(p[0]) + ' ' + ('0' + p[1]).slice(-2) + ':' + ('0' + p[2]).slice(-2); };
    if (nc >= no) return { c: 'g', st: '마감', tx: '다음 신청 ' + hm(o) + '부터' };
    var mi = Math.max(1, Math.ceil((nc - now) / 6e4)), hr = Math.floor(mi / 60);
    return { c: hr < 24 ? 'y' : '', st: hr < 24 ? '마감 임박' : '신청 중', tx: hm(c) + ' 마감 · ' + (hr >= 24 ? Math.floor(hr / 24) + '일 ' + (hr % 24 ? hr % 24 + '시간 ' : '') : hr ? hr + '시간 ' : mi + '분 ') + '남음', open: 1 };
  }
  function tgateHtml() {
    var h = st.home, g = tgState(h.tgate, Date.now()), m = (h.menus || []).filter(function (x) { return x.pass === 'stock' && safeUrl(x.url); })[0]; if (!g || !m) return '';
    return '<a class="tgate ' + g.c + '" id="tgate" href="' + esc(m.url) + '" target="_blank" rel="noopener noreferrer"><span class="tgs">' + g.st + '</span><span class="tgt"><b>점간이동 신청</b> <span>' + g.tx + '</span></span><span class="tgo">' + (isAdmin() ? '시간 바꾸기' : g.open ? '신청하기' : '열기') + ' ›</span></a>';
  }
  setInterval(function () { var a = $('#tgate'); if (a && st.home && !document.hidden) { var x = tgateHtml(); if (x) a.outerHTML = x; else a.remove(); } }, 6e4);
  function toolAgg(t, tot) {
    var s = {}, mi = 0, mf = 0, out = 0;
    if (tot && t.tot) { s = t.tot.s; mi = t.tot.mi; mf = t.tot.mf; }   // 지역장 합계: 점간이동 한 건을 두 번 세지 않도록 서버 합계 사용
    else Object.keys(t.by || {}).forEach(function (k) { var b = t.by[k]; Object.keys(b.s).forEach(function (x) { s[x] = (s[x] || 0) + b.s[x]; }); mi += b.mi; mf += b.mf; out += b.out || 0; });
    var keys = Object.keys(s).sort(function (a, b) { var x = t.order.indexOf(a), y = t.order.indexOf(b); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); });
    return { s: s, keys: keys, total: keys.reduce(function (a, k) { return a + s[k]; }, 0), mi: mi, mf: mf, out: out };
  }
  function toolDetail(r, k) {
    var t = r.tools.filter(function (x) { return x.k === k; })[0]; if (!t) return;
    var a = toolAgg(t), stores = (st.home.stores || []).slice();
    Object.keys(t.by).forEach(function (x) { if (stores.indexOf(x) < 0) stores.push(x); });
    var rows = stores.map(function (x) { var b = t.by[x] || { s: {}, mi: 0, mf: 0 }; return { store: x, b: b, open: a.keys.reduce(function (n, kk) { return n + (b.s[kk] || 0); }, 0) }; })
      .filter(function (x) { return x.open || x.b.mi; }).sort(function (p, q) { return q.open - p.open || p.store.localeCompare(q.store, 'ko'); });
    openDlg(t.name + ' · 매장별 진행',
      (t.k === 'stock' ? '<p class="sm mut" style="margin-top:0">점간이동은 받는 매장과 보내는 매장 양쪽에 셉니다. 요청 한 건(요청ID)을 한 번으로 셉니다.</p>' : '') +
      (rows.length ? '<div class="tblw"><table class="tbl"><thead><tr><th>매장</th>' + a.keys.map(function (kk) { return '<th>' + esc(kk) + '</th>'; }).join('') + '<th>' + kpiMon(r.ym) + ' 접수</th><th>마무리</th></tr></thead><tbody>' +
        rows.map(function (x) { return '<tr><td style="white-space:nowrap">' + esc(x.store) + '</td>' + a.keys.map(function (kk) { var n = x.b.s[kk] || 0; return '<td' + (n ? ' style="font-weight:800"' : ' class="mut"') + '>' + (n || '-') + '</td>'; }).join('') + '<td>' + x.b.mi + '</td><td>' + x.b.mf + '</td></tr>'; }).join('') +
        '</tbody></table></div>' : '<p class="empty">진행 중인 건이 없습니다.</p>'),
      '<a class="btn" href="' + esc(safeUrl(t.url)) + '" target="_blank" rel="noopener noreferrer">' + ico('ext') + '도구 열기</a><button class="btn pri" data-close>닫기</button>');
  }


  /* ---------- 매장 묶음: 「매장 고르기」 위에 놓는 단추 줄. 누르면 그 매장들을 체크, 다시 누르면 풀기. 모두 체크된 상태에서 누르면 그 묶음만 남김 ---------- */
  function grpMount(el, stores, attr) {
    if (!el || !Array.isArray(st.home.groups)) return;
    var W = document.createElement('div'); W.className = 'grpb'; el.parentNode.insertBefore(W, el);
    var box = function () { return Array.prototype.slice.call(el.querySelectorAll('[' + attr + ']')); }, nm = function (b) { return stores[+b.getAttribute(attr)]; };
    var ch = {}; stores.forEach(function (x) { var k = (x.match(/^[A-Z]+/) || [''])[0]; if (k) (ch[k] = ch[k] || []).push(x); });
    var base = Object.keys(ch).filter(function (k) { return ch[k].length > 1 && ch[k].length < stores.length; }).map(function (k) { return { n: k === 'KM' ? '키즈마트' : k, s: ch[k] }; });
    var wear = stores.filter(function (x) { return /^(GS|SP|FH)\s|^SE (?!경산)/.test(x); }); if (wear.length > 1) base.push({ n: '의류 매장', s: wear });
    var list = function () { return base.concat(st.home.groups.map(function (g) { return { n: g.n, s: g.s.filter(function (x) { return stores.indexOf(x) >= 0; }), own: 1 }; }).filter(function (g) { return g.s.length; })); };
    var draw = function () {
      var B = box(), on = B.filter(function (b) { return b.checked; }).map(nm), L = list(), full = on.length === B.length;
      W.innerHTML = L.map(function (g, i) { var a = !full && g.s.every(function (x) { return on.indexOf(x) >= 0; }); return '<span class="grp' + (a ? ' on' : '') + '"><button type="button" data-g="' + i + '" aria-pressed="' + a + '">' + (a ? ico('check') : '') + esc(g.n) + ' <small>' + g.s.length + '</small></button>' + (g.own ? '<button type="button" class="gx" data-gx="' + i + '" aria-label="' + esc(g.n) + ' 묶음 지우기" title="묶음 지우기">×</button>' : '') + '</span>'; }).join('') +
        (on.length > 1 && !full && !L.some(function (g) { return g.s.length === on.length && g.s.every(function (x) { return on.indexOf(x) >= 0; }); }) ? '<button type="button" class="link" data-gs0>고른 ' + on.length + '곳을 묶음으로 저장</button>' : '');
      W.querySelectorAll('[data-g]').forEach(function (b) { b.onclick = function () {
        var g = L[+b.dataset.g], a = b.getAttribute('aria-pressed') === 'true', i = b.dataset.g, X = box(); if (X.every(function (x) { return x.checked; })) X.forEach(function (x) { x.checked = false; });
        X.forEach(function (x) { if (g.s.indexOf(nm(x)) >= 0) x.checked = !a; }); X[0].dispatchEvent(new Event('change', { bubbles: true })); var f = W.querySelector('[data-g="' + i + '"]'); if (f) f.focus();
      }; });
      var send = function (q, msg) { api('groupSave', q).then(function (r) { if (!r.ok) { if (!told(r)) toast(oldServer(r)); return; } st.home.groups = r.groups; toast(msg); if (W.isConnected) draw(); }); };
      W.querySelectorAll('[data-gx]').forEach(function (b) { b.onclick = function () { var g = L[+b.dataset.gx]; if (confirm('「' + g.n + '」 묶음을 지울까요? 이미 보낸 취합은 그대로입니다.')) send({ name: g.n, del: true }, '묶음을 지웠습니다.'); }; });
      var sv = W.querySelector('[data-gs0]'); if (sv) sv.onclick = function () {
        var n = prompt('묶음 이름을 적어 주세요. (' + on.length + '곳)', ''); n = n && n.replace(/\s+/g, ' ').trim().slice(0, 20); if (!n) return;
        if (base.some(function (g) { return g.n === n; })) { toast('이미 있는 이름입니다. 다른 이름으로 적어 주세요.'); return; }
        if (st.home.groups.some(function (g) { return g.n === n; }) && !confirm('「' + n + '」 묶음이 이미 있습니다. 지금 고른 매장으로 바꿀까요?')) return;
        send({ name: n, stores: on }, '「' + n + '」 묶음을 저장했습니다.');
      };
    };
    el.addEventListener('change', draw); draw();
  }
  /* 지난 일정·취합을 복사해 새로 만들기: 제목·내용·링크·질문·대상은 그대로, 날짜·첨부·제출 기록은 비움. 매장별 내용은 링크만 이어 감 */
  function copyItem(it) {
    if (!it) return; var c = {}, tg = (it.targets || []).filter(function (x) { return !goneOn(x, st.home.today); }), per = {}; Object.keys(it).forEach(function (k) { c[k] = it[k]; });
    Object.keys(it.per || {}).forEach(function (k) { if (it.per[k].l && !goneOn(k, st.home.today)) per[k] = { l: it.per[k].l }; });
    c.id = ''; c.start = ''; c.due = ''; c.closed = ''; c.done = 0; c.per = per; c.pub = true; c.targets = tg; if (it.target !== '전체' && !it.open) c.target = tg.join(', ') || '전체';
    var L = ['제목의 달', '마감일']; if (it.type === '명단') L.push('새 명단'); if (attCount('i:' + it.id)) L.push('첨부');
    editItem(null, { copy: c, note: '「' + it.title + '」을 복사했습니다. ' + L.join(', ') + '만 새로 넣어 주세요.' });
  }

  /* 새로 만들기·수정 (지역장) */
  function editItem(it, pre) {
    var h = st.home, isNew = !it;
    it = it || pre && pre.copy || { type: pre && pre.parent ? '링크' : '일정', title: '', body: '', start: '', due: '', link: '', form: [], target: '전체', targets: [], pub: true, parent: pre && pre.parent || '' };
    var stores = pickStores((it.targets || []).concat(Object.keys(it.per || {}))), sel = it.target === '전체' || it.open ? stores.slice() : (it.targets || []).slice();
    var tmode = it.open ? 'open' : it.target === '전체' ? 'all' : 'pick';
    var qs = (it.form || []).map(function (q) { return { q: q.q, t: q.t, req: !!q.req, opts: (q.opts || []).slice() }; });
    var type = it.type, hasSubs = !isNew && isColl(it) && it.done > 0;
    var ros = null, perVals = {};
    Object.keys(it.per || {}).forEach(function (k) { if (stores.indexOf(k) < 0) return; var p = it.per[k] || {}; perVals[k] = [p.v || '', p.l || ''].filter(Boolean).join(' '); });
    var perKeys = Object.keys(perVals);
    var perOnly0 = perKeys.length > 0 && tmode === 'pick' && sel.length === perKeys.length && perKeys.every(function (k) { return sel.indexOf(k) >= 0; });
    var body = (pre && pre.note ? '<p class="cpn">' + ico('copy') + '<span>' + esc(pre.note) + '</span></p>' : '') +
      '<div class="fld">구분<div class="seg sg4">' + [['일정', '일정 (공유만)'], ['링크', '링크 취합'], ['양식', '양식 취합']].concat(h.ros ? [['명단', '명단 취합']] : []).map(function (x) {
        return '<label><input type="radio" name="etype" value="' + x[0] + '"' + (type === x[0] ? ' checked' : '') + '><span>' + x[1] + '</span></label>';
      }).join('') + '</div></div>' +
      '<p class="sm mut" id="eTypeHint" style="margin:-4px 0 6px"></p>' +
      '<label class="fld">제목<input id="eTitle" maxlength="100" value="' + esc(it.title) + '" placeholder="예) 12월 단독행사 진열 사진"></label>' +
      fxField('내용', 'eBody', it.body, 3, 2000, '매장에 알릴 내용') +
      '<div class="row2"><label class="fld">시작일 <span class="mut">(선택)</span><input type="date" id="eStart" value="' + esc(it.start) + '"></label><label class="fld">마감일 <span class="mut" id="eDueOpt">(선택)</span><input type="date" id="eDue" value="' + esc(it.due) + '"></label></div>' + parSel(it.parent) +
      '<label class="fld" id="eLinkW">링크 <span class="mut" id="eLinkOpt"></span><input id="eLink" type="url" inputmode="url" placeholder="https://" value="' + esc(it.link) + '"></label>' + autoBoxHtml('e', it.acfg) +
      '<div class="fld" id="eAtW">첨부 <span class="mut">(선택 · 사진·PDF·엑셀 등 ' + ATT_N + '개까지)</span><p class="sm mut" style="margin:2px 0 0">예시 사진이나 양식 파일을 올리면 매장이 자세히 보기 창에서 바로 미리 봅니다.</p><div id="eAt"></div></div>' +
      '<div class="fld" id="ePerW">' +
      '<details class="perd" id="ePerD"' + (perKeys.length ? ' open' : '') + '><summary>매장별 내용 <span class="mut" id="ePerCnt"></span></summary>' +
      '<p class="sm mut" style="margin:8px 0">매장마다 다른 내용이나 링크를 보낼 때만 씁니다. ① 매장을 체크하고 ② 그 매장 칸에 내용을 적습니다. 각 매장에는 자기 내용만 보이고, https:// 링크를 적으면 그 매장의 「바로 이동」이 그 링크로 바뀝니다.</p>' +
      '<div class="stores">' +
      stores.map(function (s, i) { return '<label><input type="checkbox" data-pc="' + i + '"' + (perVals[s] != null ? ' checked' : '') + '>' + esc(s) + '</label>'; }).join('') + '</div></details>' +
      '<div class="perrows" id="ePerRows"></div>' +
      '<div class="perbar" id="ePerBar" hidden><input class="inp" id="ePerSame" maxlength="600" placeholder="고른 매장 모두에 같은 내용 넣기 (선택)"><button type="button" class="btn sm" id="ePerFill">모두 넣기</button></div>' +
      '<label class="chk" id="ePerOnlyW" style="margin:8px 0 0" hidden><input type="checkbox" id="ePerOnly"' + (perOnly0 ? ' checked' : '') + '> 체크한 매장에만 보내기 (아래 「대상 매장」도 같은 매장으로 맞춥니다)</label></div>' +

      '<div class="fld" id="eFormW">양식 질문' + (hasSubs ? '<p class="sm" style="color:#a15c00;margin:4px 0 0">이미 제출한 매장이 있습니다. 질문 순서를 바꾸거나 지우면 답이 어긋날 수 있으니 끝에 추가만 해 주세요.</p>' : '') + '<div id="eQs"></div><button type="button" class="btn sm" id="eAddQ">' + ico('plus') + '질문 추가</button></div>' +
      '<div class="fld" id="eRosW" hidden></div>' +
      '<div class="fld" id="eTmW">대상 매장<div class="seg">' + [['all', '전체 매장'], ['pick', '매장 고르기'], ['open', '지정 안 함']].map(function (x) {
        return '<label><input type="radio" name="etm" value="' + x[0] + '"' + (tmode === x[0] ? ' checked' : '') + '><span>' + x[1] + '</span></label>';
      }).join('') + '</div><p class="sm mut" id="eTmHint" style="margin:6px 0 0"></p>' +
      '<div id="ePickW"><span class="mut sm" id="eCnt"></span><div class="stores"><label class="all"><input type="checkbox" id="eAll"> 모두 고르기</label>' +
      stores.map(function (s, i) { return '<label><input type="checkbox" data-st="' + i + '"' + (sel.indexOf(s) >= 0 ? ' checked' : '') + '>' + esc(s) + '</label>'; }).join('') + '</div></div></div>' +
      '<label class="chk"><input type="checkbox" id="ePub"' + (it.pub !== false ? ' checked' : '') + '> 매장에 보이기 (끄면 지역장만 봅니다)</label>' +
      chatBoxHtml('e', isNew || it.pub === false) +
      '<p class="err" id="eErr"></p>';
    openDlg(isNew ? '새 일정·취합' : '일정·취합 수정', body, '<button class="btn" data-close>취소</button><button class="btn pri" id="eSave">' + ico('check') + (isNew ? '등록하기' : '저장하기') + '</button>');
    var B = $('#dlgB');

    function syncType() {
      type = B.querySelector('input[name="etype"]:checked').value;
      $('#eLinkW').hidden = false; $('#eFormW').hidden = type !== '양식'; var ro = type === '명단'; $('#ePerW').hidden = $('#eTmW').hidden = ro; $('#eRosW').hidden = !ro; if (ro && !ros) ros = rosEd($('#eRosW'), it, hasSubs);
      $('#eLinkOpt').textContent = type === '링크' ? '(필수: 매장이 이 링크로 가서 작성)' : '(선택)'; $('#eAuW').hidden = type !== '링크';
      $('#eDueOpt').textContent = type === '일정' ? '(선택)' : '(필수)';
      $('#eTypeHint').textContent = type === '일정' ? '매장에 일정만 알립니다. 제출은 받지 않습니다.' : type === '명단' ? '본사가 준 표를 넣으면 매장은 자기 줄만 보고 빈칸을 채웁니다. 답은 처음과 같은 줄 순서로 돌려받습니다.' : type === '링크' ? '구글 시트·폼 등 링크를 넣으면 매장이 그곳에서 작성하고 「다 했어요」를 눌러 완료합니다.' : '허브 안에서 질문을 만들고, 매장이 바로 답합니다. 결과는 엑셀로 받을 수 있습니다.';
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
          (q.t === 'photo' ? '<p class="sm mut qhint">' + ico('img') + '매장이 사진을 ' + PHOTO_N + '장까지 올립니다. 올릴 때 자동으로 크기를 줄여 보냅니다.</p>' : '') +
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
    function perChecked() { var a = []; B.querySelectorAll('[data-pc]').forEach(function (b) { if (b.checked) a.push(stores[+b.dataset.pc]); }); return a; }
    function perTargets(ck) {
      B.querySelector('input[name="etm"][value="pick"]').checked = true;
      B.querySelectorAll('[data-st]').forEach(function (b) { b.checked = ck.indexOf(stores[+b.dataset.st]) >= 0; });
      syncTm(); syncStores();
    }
    function drawPer(focusSt) {
      var ck = perChecked();
      $('#ePerCnt').textContent = ck.length ? '(' + ck.length + '곳 고름)' : '(선택 · 매장마다 다를 때만)'; $('#ePerOnlyW').hidden = !ck.length;
      $('#ePerRows').innerHTML = ck.length ? '<p class="sm" style="margin:8px 0 4px;font-weight:700">② 매장별 내용 적기</p>' + ck.map(function (x) {
        return '<label class="perrow"><span>' + esc(x) + '</span><input class="inp" data-pv="' + esc(x) + '" maxlength="600" placeholder="이 매장에만 보일 내용 또는 https:// 링크" value="' + esc(perVals[x] || '') + '"></label>';
      }).join('') : '';
      $('#ePerBar').hidden = ck.length < 2;
      if ($('#ePerOnly').checked && ck.length) perTargets(ck);
      if (focusSt) B.querySelectorAll('[data-pv]').forEach(function (t) { if (t.dataset.pv === focusSt) t.focus(); });
    }
    B.querySelectorAll('[data-pc]').forEach(function (b) { b.onchange = function () { var x = stores[+b.dataset.pc]; if (b.checked && perVals[x] == null) perVals[x] = ''; drawPer(b.checked ? x : ''); }; });
    $('#ePerRows').addEventListener('input', function (e) { var t = e.target; if (t.dataset.pv != null) perVals[t.dataset.pv] = t.value; });
    $('#ePerFill').onclick = function () {
      var v = $('#ePerSame').value.trim(), ck = perChecked(); if (!v) { $('#ePerSame').focus(); return; }
      var full = ck.filter(function (x) { return String(perVals[x] || '').trim(); });
      var all = !full.length || confirm('이미 내용을 적은 매장 ' + full.length + '곳도 이 내용으로 바꿀까요?\n「취소」를 누르면 빈 칸에만 넣습니다.');
      ck.forEach(function (x) { if (all || !String(perVals[x] || '').trim()) perVals[x] = v; });
      $('#ePerSame').value = ''; drawPer();
    };
    $('#ePerOnly').onchange = function () { var ck = perChecked(); if ($('#ePerOnly').checked && ck.length) perTargets(ck); };
    grpMount($('#ePickW .stores'), stores, 'data-st');
    var ated = attEd($('#eAt'), 'i:' + (it.id || ''));
    var eAu = autoBoxBind('e', it.acfg, function () { return $('#eLink').value.trim(); }); $('#eLink').addEventListener('change', eAu.reset);
    drawQs(); syncType(); syncStores(); syncTm(); drawPer(); chatBoxSync('e');
    var parHint = function () {   // 묶을 업무의 마감일 안내 · 하위 마감이 더 늦으면 경고
      var el = $('#eParH'); if (!el) return; var r = regFind($('#ePar').value), d = $('#eDue').value;
      if (!r) { el.textContent = '본사 보고·정기 업무 카드 안에 이 일정이 함께 보입니다.'; el.className = 'sm mut'; return; }
      var late = r.due && d && d > r.due;
      el.textContent = late ? '마감일이 「' + r.title + '」 마감(' + md(r.due) + ')보다 늦습니다. 그래도 저장할 수 있어요.' : r.due ? '「' + r.title + '」 마감은 ' + md(r.due) + ' 입니다. 그 전으로 잡아 주세요.' : '「' + r.title + '」 카드 안에 함께 보입니다.';
      el.className = 'sm ' + (late ? 'rd' : 'mut');
    };
    if ($('#ePar')) { $('#ePar').onchange = parHint; $('#eDue').addEventListener('change', parHint); parHint(); }

    $('#eSave').onclick = function () {
      var err = function (m) { $('#eErr').textContent = m; };
      var title = $('#eTitle').value.trim(), start = $('#eStart').value, due = $('#eDue').value, link = $('#eLink').value.trim();
      var pm = {}, pck = perChecked();
      for (var pi = 0; pi < pck.length; pi++) {
        var praw = String(perVals[pck[pi]] || '').trim();
        if (!praw) return err('「매장별 내용」에서 ' + pck[pi] + ' 칸이 비어 있습니다. 내용을 적거나 체크를 풀어 주세요.');
        if (/http:\/\//i.test(praw)) return err(pck[pi] + ' 링크는 https:// 로 시작하는 주소만 넣을 수 있습니다.');
        pm[pck[pi]] = perOf(praw);
      }
      if ($('#ePerOnly').checked && pck.length) perTargets(pck);
      var targets = []; B.querySelectorAll('[data-st]').forEach(function (b) { if (b.checked) targets.push(stores[+b.dataset.st]); });
      if (!title) return err('제목을 적어 주세요.');
      if (start && due && start > due) return err('시작일이 마감일보다 늦습니다.');
      if (type !== '일정' && !due) return err('취합은 마감일이 있어야 합니다.');
      if (type === '링크' && !safeUrl(link)) return err('링크는 https:// 로 시작하는 주소를 넣어 주세요.');
      var eav = type === '링크' ? eAu.val() : undefined; if (eav && eav.err) return err(eav.err);
      if (link && !safeUrl(link)) return err('링크는 https:// 로 시작하는 주소만 넣을 수 있습니다.');
      if (type !== '명단' && tmode === 'pick' && !targets.length) return err('「매장 고르기」에서 매장을 한 곳 이상 골라 주세요. 정하기 어려우면 「지정 안 함」을 고르세요.');
      if (ated.busy()) return err('첨부를 올리는 중입니다. 끝나면 다시 눌러 주세요.');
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
      if (type === '명단') { var rv = ros.val(); if (rv.err) return err(rv.err); tmode = 'all'; pm = {}; }
      var payload = { type: type, title: title, body: fxVal('#eBody'), start: start, due: due, link: link, form: form, targets: tmode === 'pick' && targets.length < stores.length ? targets : [], open: tmode === 'open', pub: $('#ePub').checked, per: pm };
      if (type === '명단' && rv.roster) payload.roster = rv.roster;
      if (eav !== undefined) payload.auto = eav;
      payload.chat = payload.pub && $('#eChat').checked;
      if ($('#ePar')) payload.parent = $('#ePar').value;
      if (!isNew) payload.id = it.id;
      var b = $('#eSave'); b.disabled = true; b.textContent = '저장 중…'; err('');
      api('itemSave', { item: payload }).then(function (r) {
        b.disabled = false; b.innerHTML = ico('check') + (isNew ? '등록하기' : '저장하기');
        if (!r.ok) { if (!told(r)) err(r.err); return; }
        closeDlg(); chatToast(payload.chat, r, isNew ? '등록했습니다.' : '저장했습니다.');
        if (isNew) { st.tdf = 'all'; st.tdd = ''; st.page = 'sched'; }
        var after = !ated.changed() ? Promise.resolve() : api('attSet', { key: 'i:' + r.id, files: ated.files() }).then(function (a) { if (!a.ok) { if (!told(a)) toast('첨부는 저장하지 못했습니다. ' + oldServer(a)); return; } st.att = st.att || {}; st.att['i:' + r.id] = a.files || []; });
        after.then(function () { return reload(); }).then(function () { if (isNew) tdFlash('i:' + r.id); });
      });
    };
  }

  function delItem(it) {
    if (!it) return;
    if (!confirm('「' + it.title + '」을 지울까요?' + (isColl(it) && it.done ? '\n매장이 낸 제출 ' + it.done + '건도 함께 지워집니다. 먼저 「제출 현황」에서 엑셀로 받아 두세요.' : '') + '\n지우면 되돌릴 수 없습니다.')) return;
    (attCount('i:' + it.id) ? api('attSet', { key: 'i:' + it.id, files: [] }) : Promise.resolve()).then(function () { return api('itemDelete', { id: it.id }); }).then(function (r) {
      if (!r.ok) { if (!told(r)) alert(r.err); return; }
      toast('지웠습니다.'); reload();
    });
  }

  /* ---------- 메뉴별 도구 ---------- */
  /* ---------- 할 일·메모: 계정별 개인 목록 (그 계정만 봄) ---------- */
  var MYK = { '할일': ['할 일', 'check'], '일정': ['일정', 'cal'], '메모': ['메모', 'edit'] };
  var WD = '일월화수목금토';
  function myLoad(force) {
    if (st.my && !force) return Promise.resolve(st.my);
    if (st.myP && !force) return st.myP;
    st.myP = api('myList', {}).then(function (r) {
      st.myP = null;
      if (!r.ok) { st.my = { err: r.code === 'AUTH' ? '' : (/action|알 수 없는|unknown/i.test(r.err || '') ? '서버를 새 버전으로 배포하면 쓸 수 있습니다.' : r.err), list: [] }; return st.my; }
      st.my = { list: r.list || [] }; st.myOld = st.my; return st.my;
    });
    return st.myP;
  }
  /* 적은 글에서 날짜·시간 읽기: 오늘/내일/모레, 12/20, 12월 20일, 20일, 금요일, 다음주 월요일, 오후 3시, 15:30 */
  function myParse(txt, base) {
    var t = ' ' + txt + ' ', date = '', time = '', today = base;
    var take = function (re, fn) { var m = t.match(re); if (m) { var v = fn(m); if (v !== null) { t = t.replace(m[0], ' '); return v; } } return null; };
    var ymdOfMD = function (mo, d) {
      var y = +today.slice(0, 4), s = y + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0');
      if (!dt(s) || dt(s).getUTCDate() !== +d) return null;
      return s < addDays(today, -60) ? (y + 1) + s.slice(4) : s;
    };
    var v;
    if ((v = take(/\s(오늘)\s/, function () { return today; }))) date = v;
    else if ((v = take(/\s(내일)\s/, function () { return addDays(today, 1); }))) date = v;
    else if ((v = take(/\s(모레)\s/, function () { return addDays(today, 2); }))) date = v;
    else if ((v = take(/\s(\d{1,2})\s*[\/.]\s*(\d{1,2})\s/, function (m) { return ymdOfMD(+m[1], +m[2]); }))) date = v;
    else if ((v = take(/\s(\d{1,2})\s*월\s*(\d{1,2})\s*일\s/, function (m) { return ymdOfMD(+m[1], +m[2]); }))) date = v;
    else if ((v = take(/\s(다음\s*주\s*)?([월화수목금토일])요일\s/, function (m) {
      var cur = dt(today).getUTCDay(), want = WD.indexOf(m[2]);
      if (m[1]) { var toMon = (8 - cur) % 7 || 7; return addDays(today, toMon + (want + 6) % 7); }   // 다음 주(월~일)
      var add = (want - cur + 7) % 7; return addDays(today, add || 7);
    }))) date = v;
    else if ((v = take(/\s(\d{1,2})\s*일\s/, function (m) {
      var d = +m[1], y = +today.slice(0, 4), mo = +today.slice(5, 7), s = ymdOfMD(mo, d);
      if (s && s < today) { mo = mo === 12 ? 1 : mo + 1; s = (mo === 1 ? (y + 1) : y) + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0'); if (!dt(s) || dt(s).getUTCDate() !== d) s = null; }
      return s;
    }))) date = v;
    if ((v = take(/\s(오전|오후)?\s*(\d{1,2})\s*시\s*(반|(\d{1,2})\s*분)?\s/, function (m) {
      var h = +m[2], mi = m[3] === '반' ? 30 : (m[4] ? +m[4] : 0);
      if (m[1] === '오후' && h < 12) h += 12; if (m[1] === '오전' && h === 12) h = 0;
      if (!m[1] && h >= 1 && h <= 7) h += 12;   // "3시" 는 오후로
      return h < 24 && mi < 60 ? String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0') : null;
    }))) time = v;
    else if ((v = take(/\s([01]?\d|2[0-3]):([0-5]\d)\s/, function (m) { return String(+m[1]).padStart(2, '0') + ':' + m[2]; }))) time = v;
    return { title: t.replace(/\s+/g, ' ').trim(), date: date, time: time };
  }
  function myWhen(it, today) {
    if (!it.date) return '';
    var n = Math.round((dt(it.date) - dt(today)) / 864e5);
    var w = n === 0 ? '오늘' : n === 1 ? '내일' : n === -1 ? '어제' : md(it.date);
    return w + (it.time ? ' ' + it.time : '');
  }
  function myClip(it) { var k = 'm:' + it.id, n = attCount(k) + ((st.attLink || {})[k] ? 1 : 0); return n ? ' <span class="myclip" title="링크·첨부 ' + n + '개">' + ico('clip') + n + '</span>' : ''; }
  function myAddKind() { return st.myKind === '일정' ? '일정' : '할일'; }   // 왼쪽 추가 칸은 할 일·일정만 (메모는 오른쪽 칸에서)
  function myAddHtml(compact) {
    return '<div class="myadd' + (compact ? ' cp' : '') + '">' +
      (compact ? '' : '<div class="myk">' + ['할일', '일정'].map(function (k) { return '<button data-myk="' + k + '" class="' + (myAddKind() === k ? 'on' : '') + '">' + ico(MYK[k][1]) + MYK[k][0] + '</button>'; }).join('') + '</div>') +
      '<div class="myin"><input id="myQ' + (compact ? 'c' : '') + '" maxlength="120" autocomplete="off" placeholder="' + (compact ? '나만 보는 할 일 적기 (예: 금요일 2시 라운딩)' : '적고 Enter (예: 금요일 오후 2시 VMD 점검)') + '"><button class="btn pri sm" data-myaddgo>' + ico('plus') + '추가</button></div>' +
      '<div class="myhint" id="myH' + (compact ? 'c' : '') + '"></div></div>';
  }
  function myBindAdd(root, compact, after) {
    var inp = root.querySelector('#myQ' + (compact ? 'c' : '')), hint = root.querySelector('#myH' + (compact ? 'c' : ''));
    if (!inp) return;
    var kind = function () { return compact ? '할일' : myAddKind(); };
    var paint = function () {
      var p = myParse(inp.value, st.home.today);
      hint.innerHTML = inp.value.trim() ? '<span>' + MYK[kind()][0] + '</span>' + (p.date ? '<b>' + esc(myWhen({ date: p.date, time: p.time }, st.home.today)) + '</b>' : (p.time ? '<b>오늘 ' + p.time + '</b>' : (kind() === '일정' ? '<b class="r">날짜를 적어 주세요</b>' : '<i>날짜 없음</i>'))) + (kind() !== '메모' && !p.date && !p.time ? '<i class="tip">· 오늘, 내일, 12/20, 금요일, 오후 3시처럼 적으면 날짜가 됩니다</i>' : '') : '';
    };
    var add = function () {
      var raw = inp.value.trim(); if (!raw) { inp.focus(); return; }
      var k = kind(), p = k === '메모' ? { title: raw, date: '', time: '' } : myParse(raw, st.home.today);
      if (!p.date && p.time) p.date = st.home.today;
      if (!p.title) p.title = raw;
      if (k === '일정' && !p.date) { toast('일정은 날짜를 함께 적어 주세요. 예: 12/20 회의'); return; }
      inp.disabled = true;
      api('mySave', { item: { kind: k, title: p.title, date: p.date, time: p.time } }).then(function (r) {
        inp.disabled = false;
        if (!r.ok) { if (!told(r)) toast(r.err); return; }
        st.my = st.my || { list: [] }; st.my.list.push(r.item); inp.value = ''; paint();
        toast('「' + r.item.title + '」' + (r.item.date ? ' ' + myWhen(r.item, st.home.today) : '') + ' 추가했습니다.');
        after(); var again = $('#myQ' + (compact ? 'c' : '')); if (again) again.focus();
      });
    };
    inp.oninput = paint;
    inp.onkeydown = function (e) { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); add(); } };
    root.querySelector('[data-myaddgo]').onclick = add;
    root.querySelectorAll('[data-myk]').forEach(function (b) { b.onclick = function () { st.myKind = b.dataset.myk; root.querySelectorAll('[data-myk]').forEach(function (x) { x.classList.toggle('on', x === b); }); paint(); inp.focus(); }; });
  }
  function myFind(id) { return (st.my && st.my.list || []).filter(function (x) { return x.id === id; })[0]; }
  function myBindRows(root, after) {
    root.querySelectorAll('[data-mydone]').forEach(function (b) {
      b.onclick = function (e) {
        e.stopPropagation(); var it = myFind(b.dataset.mydone); if (!it) return;
        var nv = !it.done; it.done = nv; it.doneAt = nv ? 'now' : ''; after();   // 바로 반영하고 서버에 저장
        api('myDone', { id: it.id, done: nv }).then(function (r) {
          if (!r.ok) { it.done = !nv; after(); if (!told(r)) toast(r.err); return; }
          it.doneAt = r.doneAt; if (nv) toast('「' + it.title + '」 완료');
        });
      };
    });
    root.querySelectorAll('[data-mystar]').forEach(function (b) {
      b.onclick = function (e) {
        e.stopPropagation(); var it = myFind(b.dataset.mystar); if (!it) return;
        it.star = !it.star; after();
        api('mySave', { item: it }).then(function (r) { if (!r.ok) { it.star = !it.star; after(); if (!told(r)) toast(r.err); } });
      };
    });
    root.querySelectorAll('[data-myedit]').forEach(function (b) { b.onclick = function () { myEdit(myFind(b.dataset.myedit), after); }; });
  }
  function myEdit(it, after) {
    if (!it) return;
    var isNew = !it.id;   // 새로 만들 때: 할 일·일정만 고르고, 삭제 버튼 없음
    it = isNew ? { kind: it.kind || '할일', title: '', date: it.date || '', time: '', memo: '', star: false } : it;
    var akey = 'm:' + (it.id || ''), link0 = isNew ? '' : ((st.attLink || {})[akey] || '');
    var body = '<div class="myk">' + (!isNew ? ['할일', '일정', '메모'] : it.kind === '메모' ? [] : ['할일', '일정']).map(function (k) { return '<button type="button" data-ek="' + k + '" class="' + (it.kind === k ? 'on' : '') + '">' + ico(MYK[k][1]) + MYK[k][0] + '</button>'; }).join('') + '</div>' +
      '<label class="fld">내용<input id="meT" maxlength="120" value="' + esc(it.title) + '"></label>' +
      '<div class="myed2"><label class="fld">날짜<input type="date" id="meD" value="' + esc(it.date) + '"></label><label class="fld">시간<input type="time" id="meH" value="' + esc(it.time) + '"></label></div>' +
      '<div class="mychips">' + [['오늘', 0], ['내일', 1], ['다음 주', 7], ['날짜 없음', null]].map(function (x) { return '<button type="button" class="chip" data-ed="' + x[1] + '">' + x[0] + '</button>'; }).join('') + '</div>' +
      fxField('메모', 'meM', it.memo, 4, 2000, '자세한 내용 (선택)') +
      '<label class="fld">링크 <span class="mut">(선택)</span><input id="meL" type="url" inputmode="url" maxlength="500" placeholder="https://" value="' + esc(link0) + '"></label>' +
      (safeUrl(link0) ? linkBox(link0) : '') +
      '<div class="fld">첨부 <span class="mut">(선택 · 사진·PDF·엑셀 등 ' + ATT_N + '개까지 · 나만 봄)</span><div id="meA"></div></div>' +
      '<label class="chk"><input type="checkbox" id="meS"' + (it.star ? ' checked' : '') + '> 중요 (맨 위에)</label>';
    openDlg(isNew ? '할 일 추가' : MYK[it.kind][0] + ' 고치기', body, (isNew ? '' : '<button class="btn warn" id="meDel">' + ico('trash') + '삭제</button>') + '<span style="flex:1"></span><button class="btn" data-close>취소</button><button class="btn pri" id="meSave">' + ico('check') + '저장</button>');
    var kind = it.kind, med = attEd($('#meA'), akey);
    var fit = function () {   // 메모는 날짜 칸을 숨기고 「제목·설명」으로 보이기
      var m = kind === '메모';
      $('#dlg .myed2').style.display = m ? 'none' : ''; $('#dlg .mychips').style.display = m ? 'none' : '';
      $('#meT').parentNode.firstChild.nodeValue = m ? '제목' : '내용';
      $('#meM').closest('.fld').firstChild.nodeValue = m ? '설명' : '메모';
    };
    $$('#dlg [data-ek]').forEach(function (b) { b.onclick = function () { kind = b.dataset.ek; $$('#dlg [data-ek]').forEach(function (x) { x.classList.toggle('on', x === b); }); fit(); }; });
    fit();
    $$('#dlg [data-ed]').forEach(function (b) { b.onclick = function () { $('#meD').value = b.dataset.ed === 'null' ? '' : addDays(st.home.today, +b.dataset.ed); if (b.dataset.ed === 'null') $('#meH').value = ''; }; });
    $('#meSave').onclick = function () {
      var o = { id: it.id, kind: kind, title: $('#meT').value, date: $('#meD').value, time: $('#meD').value ? $('#meH').value : '', memo: fxVal('#meM'), star: $('#meS').checked };
      if (o.kind === '메모') { o.date = ''; o.time = ''; }
      if (!o.title.trim()) { toast(o.kind === '메모' ? '제목을 적어 주세요.' : '내용을 적어 주세요.'); return; }
      if (o.kind === '일정' && !o.date) { toast('일정은 날짜가 필요합니다.'); return; }
      var lnk = $('#meL').value.trim();
      if (lnk && !safeUrl(lnk)) { toast('링크는 https:// 로 시작하는 주소만 넣을 수 있습니다.'); return; }
      if (med.busy()) { toast('첨부를 올리는 중입니다. 끝나면 다시 눌러 주세요.'); return; }
      $('#meSave').disabled = true;
      api('mySave', { item: o }).then(function (r) {
        if (!r.ok) { $('#meSave').disabled = false; if (!told(r)) toast(r.err); return; }
        var k2 = 'm:' + r.item.id;
        return (med.changed() || lnk !== link0 ? api('attSet', { key: k2, files: med.files(), link: lnk }).then(function (a) {
          if (!a.ok) { if (!told(a)) toast('링크·첨부는 저장하지 못했습니다. ' + oldServer(a)); return; }
          st.att = st.att || {}; st.attLink = st.attLink || {}; st.att[k2] = a.files || []; st.attLink[k2] = a.link || '';
        }) : Promise.resolve()).then(function () { return r; });
      }).then(function (r) {
        if (!r) return;
        $('#meSave').disabled = false;
        st.my = st.my || { list: [] };
        if (isNew) st.my.list.push(r.item); else { var i = st.my.list.indexOf(it); if (i >= 0) st.my.list[i] = r.item; }
        closeDlg(); toast(isNew ? '「' + r.item.title + '」' + (r.item.date ? ' ' + myWhen(r.item, st.home.today) : '') + ' 추가했습니다.' : '저장했습니다.'); after();
      });
    };
    if (isNew) { setTimeout(function () { var t = $('#meT'); if (t) t.focus(); }, 30); return; }
    $('#meDel').onclick = function () {
      if (!confirm('「' + it.title + '」을 지울까요?')) return;
      (attCount(akey) || (st.attLink || {})[akey] ? api('attSet', { key: akey, files: [], link: '' }) : Promise.resolve()).then(function () { return api('myDel', { id: it.id }); }).then(function (r) {
        if (!r.ok) { if (!told(r)) toast(r.err); return; }
        st.my.list = st.my.list.filter(function (x) { return x !== it; });
        closeDlg(); toast('지웠습니다.'); after();
      });
    };
  }


  /* ---------- 매장 기본 정보 (매장정보 MASTER): 화면에서는 보기만, 고칠 내용은 시트에서 ---------- */
  var MS = { d: null, sec: '', q: '' };
  function masterLoad() {
    var box = $('#msBox'); if (!box) return;
    box.innerHTML = skel(6);
    apiC('master', 'masterGet', {}, function (r) {
      var b = $('#msBox'); if (!b) return;
      if (!r.ok) { if (!told(r)) b.innerHTML = '<p class="hint">' + (/action|알 수 없는|unknown/i.test(r.err || '') ? '서버를 새 버전으로 배포하면 여기서 매장 정보를 볼 수 있습니다.' : esc(r.err)) + '</p>'; return; }
      if (b.contains(document.activeElement)) { MS.d = r; return; }
      MS.d = r;
      var secs = masterSecs(); if (secs.indexOf(MS.sec) < 0) MS.sec = secs[0] || '';
      masterDraw();
    });
  }
  function masterSecs() { var o = []; (MS.d ? MS.d.cols : []).forEach(function (k) { if (o.indexOf(k.sec) < 0) o.push(k.sec); }); return o; }
  function masterUrl() { var u = MS.d && MS.d.url; return /^https:\/\/docs\.google\.com\/spreadsheets\//.test(u || '') ? u : ''; }
  function masterEditBtn() {
    var u = masterUrl();
    return u ? '<a class="btn pri msgo" href="' + esc(u) + '" target="_blank" rel="noopener">' + ico('grid') + '시트에서 수정하기</a>'
      : '<button class="btn msgo" disabled title="서버를 새 버전으로 배포하면 켜집니다">' + ico('grid') + '시트에서 수정하기</button>';
  }
  /* 칸 하나: O → ✓, 줄바꿈 → 두 줄(아래 줄 작게), 숫자·시간·날짜는 고른 폭 숫자 */
  function masterCell(v, label) {
    v = String(v == null ? '' : v).trim();
    if (!v) return { h: '<span class="msno" aria-label="비어 있음">–</span>', c: 'ce' };
    if (/^[oO○●]$/.test(v)) return { h: '<span class="msyes" aria-label="있음">✓</span>', c: 'ce' };
    var parts = v.split(/\s*\n\s*/);
    if (parts.length > 1) return { h: '<span class="ms2"><b>' + esc(parts[0]) + '</b><small>' + esc(parts.slice(1).join(' ')) + '</small></span>', c: '' };
    if (/^\d{1,2}:\d{2}$/.test(v) || /^\d{4}[.\-/]\d{1,2}[.\-/]\d{1,2}$/.test(v) || /CODE/i.test(label)) return { h: esc(v), c: 'ce nm' };
    if (/^-?\d+(\.\d+)?$/.test(v)) return { h: esc(v), c: 'rt nm' };
    if (v === '미설정') return { h: '<span class="mut">미설정</span>', c: '' };
    return { h: esc(v), c: (/주소/.test(label) || v.length > 16) ? 'wr' : '' };
  }
  /* 이어진 열의 이름 앞부분이 같으면 한 묶음(예: 주중 → 출근·오픈·마감, 동업계 현황 → MUSINSA…) */
  function masterGroups(cols) {
    var d = MS.d, W = function (j) { return d.cols[j].label.split(' '); }, out = [], i = 0;
    while (i < cols.length) {
      var w = W(cols[i]), k = i + 1, n = 0;
      if (w.length > 1) {
        n = w.length - 1;
        while (k < cols.length) {
          var x = W(cols[k]), m = 0; while (m < n && m < x.length - 1 && x[m] === w[m]) m++;
          if (!m) break; n = m; k++;
        }
      }
      if (k - i > 1) { out.push({ g: w.slice(0, n).join(' '), js: cols.slice(i, k), sub: (function (nn) { return function (j) { return d.cols[j].label.split(' ').slice(nn).join(' '); }; })(n) }); i = k; }
      else { out.push({ g: '', js: [cols[i]], sub: function (j) { return d.cols[j].label; } }); i++; }
    }
    return out;
  }
  /* 머리글 두 줄: 묶음은 위 칸에 묶음 이름, 아래 칸에 나머지 */
  function masterHead(cols) {
    var d = MS.d, out = masterGroups(cols);
    var r1 = '', r2 = '', first = {};
    out.forEach(function (o) {
      if (!o.g) { r1 += '<th rowspan="2">' + esc(d.cols[o.js[0]].label) + '</th>'; return; }
      first[o.js[0]] = 1;
      r1 += '<th colspan="' + o.js.length + '" class="msg gs">' + esc(o.g) + '</th>';
      o.js.forEach(function (j, t) { r2 += '<th class="' + (t === 0 ? 'gs' : '') + '">' + esc(o.sub(j)) + '</th>'; });
    });
    return { html: '<tr><th class="stc" rowspan="2">매장</th>' + r1 + '</tr><tr>' + r2 + '</tr>', first: first };
  }
  function masterName(s) {
    var m = String(s).match(/^([A-Z]{2,3})\s+(.+)$/);
    return m ? '<i class="msbr">' + esc(m[1]) + '</i><span>' + esc(m[2]) + '</span>' : '<span>' + esc(s) + '</span>';
  }
  function masterDraw() {
    var b = $('#msBox'), d = MS.d; if (!b || !d) return;
    if (!d.rows.length) { b.innerHTML = '<p class="empty">매장정보 시트에서 매장 줄을 찾지 못했습니다.</p>'; return; }
    var secs = masterSecs();
    var note = '<div class="msnote">' + ico('info') + '<p><b>이 화면은 보기 전용이에요.</b> 고칠 내용이 있으면 「시트에서 수정하기」를 눌러 시트에서 직접 고쳐 주세요. 고친 뒤 이 화면을 다시 열면 바뀐 내용이 보여요.</p>' + masterEditBtn() + '</div>' +
      (!masterUrl() && isAdmin() ? '<p class="hint sm" style="margin:-4px 0 10px">시트 바로가기 버튼은 서버(Code.gs)를 새 버전으로 배포하면 켜집니다.</p>' : '');
    var bar = '<div class="mstb"><div class="seg2 mstseg">' + secs.concat(['*']).map(function (s) {
      var n = s === '*' ? d.cols.length - 1 : d.cols.filter(function (k) { return k.sec === s; }).length - (s === d.cols[0].sec ? 1 : 0);
      return '<button data-msec="' + esc(s) + '" class="' + (MS.sec === s ? 'on' : '') + '">' + (s === '*' ? '전체' : esc(s)) + '<em>' + n + '</em></button>';
    }).join('') + '</div><input class="inp mssq" id="msQ" type="search" placeholder="매장 이름으로 찾기" value="' + esc(MS.q) + '"></div>';
    b.innerHTML = note + bar + '<div id="msT"></div>';
    $$('#msBox [data-msec]').forEach(function (x) { x.onclick = function () { MS.sec = x.dataset.msec; $$('#msBox [data-msec]').forEach(function (y) { y.classList.toggle('on', y === x); }); masterTable(); }; });
    $('#msQ').oninput = function () { MS.q = this.value; masterTable(); };
    masterTable();
  }
  function masterTable() {
    var t = $('#msT'), d = MS.d; if (!t || !d) return;
    var me = isAdmin() ? '' : st.home.account, q = MS.q.trim();
    var cols = []; d.cols.forEach(function (k, j) { if (j > 0 && (MS.sec === '*' || k.sec === MS.sec)) cols.push(j); });
    var rows = []; d.rows.forEach(function (r, i) { if (!q || r.store.indexOf(q) >= 0) rows.push(i); });
    rows.sort(function (a, c) { return (d.rows[c].store === me) - (d.rows[a].store === me) || a - c; });   // 점장: 우리 매장을 맨 위로
    var H = masterHead(cols);
    var body = rows.map(function (ri) {
      var r = d.rows[ri], mine = r.store === me;
      return '<tr' + (mine ? ' class="me"' : '') + '><th class="stc"><button class="msn" data-msd="' + ri + '" title="이 매장 정보를 한 화면에 모아 보기">' + masterName(r.store) + (mine ? '<i class="meb">우리</i>' : '') + '</button></th>' + cols.map(function (j) {
        var c = masterCell(r.v[j], d.cols[j].label);
        return '<td class="' + c.c + (H.first[j] ? ' gs' : '') + '">' + c.h + '</td>';
      }).join('') + '</tr>';
    }).join('');
    t.innerHTML = '<div class="mstw"><table class="mstt mstv"><thead>' + H.html + '</thead><tbody>' +
      (body || '<tr><td class="empty" colspan="' + (cols.length + 1) + '">찾는 매장이 없습니다.</td></tr>') + '</tbody></table></div>' +
      '<p class="msf2">' + rows.length + '개 매장 · 매장 이름을 누르면 그 매장 정보를 한 화면에 모아 볼 수 있어요.</p>';
    $$('#msT [data-msd]').forEach(function (x) { x.onclick = function () { masterDetail(+x.dataset.msd); }; });
  }
  /* 매장 한 곳 자세히: 묶음별로 이름·값, 경쟁사처럼 O 표시만 있는 묶음은 있는 곳만 이름표로 */
  function masterDetail(ri) {
    var d = MS.d, r = d.rows[ri]; if (!r) return;
    var isO = function (v) { return /^[oO○●]$/.test(String(v == null ? '' : v).trim()); };
    var html = masterSecs().map(function (s) {
      var js = []; d.cols.forEach(function (k, j) { if (j > 0 && k.sec === s) js.push(j); });
      if (!js.length) return '';
      var allOX = js.every(function (j) { var v = String(r.v[j] == null ? '' : r.v[j]).trim(); return !v || isO(v); });
      if (allOX) {
        var grp = masterGroups(js).map(function (o) { return { g: o.g, on: o.js.filter(function (j) { return isO(r.v[j]); }).map(o.sub) }; });
        var inner = grp.map(function (o) { return '<div class="msdr"><dt>' + esc(o.g || s) + '</dt><dd>' + (o.on.length ? o.on.map(function (x) { return '<i class="mschip">' + esc(x) + '</i>'; }).join('') : '<span class="msno">없음</span>') + '</dd></div>'; }).join('');
        return '<section class="msds"><h3>' + esc(s) + '</h3><dl>' + inner + '</dl></section>';
      }
      return '<section class="msds"><h3>' + esc(s) + '</h3><dl>' + js.map(function (j) {
        var c = masterCell(r.v[j], d.cols[j].label); return '<div class="msdr"><dt>' + esc(d.cols[j].label) + '</dt><dd>' + c.h + '</dd></div>';
      }).join('') + '</dl></section>';
    }).join('');
    openDlg(r.store, '<div class="msd">' + html + '</div>', masterEditBtn() + '<button class="btn" data-close>닫기</button>');
  }
  function masterCardHtml() {
    return '<section class="card mst"><h2>' + ico('store') + '매장 기본 정보 <span class="mut sm" style="font-weight:600">매장정보 MASTER 시트 · 보기 전용</span></h2><div id="msBox"></div></section>';
  }


  /* ---------- 연출·VMD 가이드: 서버의 고정 목록을 채널별로 보여 주고, 누르면 안에서 미리보기 ---------- */
  var VMD_CATS = ['진열', '집기·하드웨어', '연출·POP', '브랜드 VM', '의류', '참고 자료'];
  var VMD_KIND = { s: ['슬라이드', 'file'], p: ['PDF', 'file'], f: ['폴더', 'folder'] };
  function vmdId(id) { return /^[\w-]{20,80}$/.test(String(id || '')) ? String(id) : ''; }
  function vmdUrls(kind, id) {
    id = vmdId(id); if (!id) return null;
    if (kind === 's') return { view: 'https://docs.google.com/presentation/d/' + id + '/embed?start=false&loop=false', open: 'https://docs.google.com/presentation/d/' + id + '/edit' };
    if (kind === 'f') return { view: 'https://drive.google.com/embeddedfolderview?id=' + id + '#grid', open: 'https://drive.google.com/drive/folders/' + id };
    return { view: 'https://drive.google.com/file/d/' + id + '/preview', open: 'https://drive.google.com/file/d/' + id + '/view' };
  }
  function myCh() { var m = /^([A-Z]+)\s/.exec(String(st.home.account || '')); return m ? m[1] : ''; }
  /* ---------- 자료실 (2026-12-29): 연출·VMD 가이드 + 매장끼리 함께 쓰는 자료 ----------
     찾기 한 칸으로 둘 다 찾음. 가이드는 오른쪽에서 바로 미리보고(휴대폰은 창), 올린 자료는 창으로 열림 */
  function libHead() {
    var f = safeUrl(st.home.folder);
    return '<div class="ph"><div><h1>자료실' + phs('연출·VMD 가이드와 매장끼리 함께 쓰는 가이드·매뉴얼·연락처·사이트를 한곳에서 찾습니다') + '</h1></div><div class="pha">' +
      (f ? '<a class="btn" href="' + esc(f) + '" target="_blank" rel="noopener noreferrer">' + ico('folder') + '업무 메인 폴더</a>' : '') + '<button class="btn pri" data-vtnew' + (st.vault && !st.vault.err ? '' : ' disabled') + '>' + ico('plus') + '자료 올리기</button></div></div>';
  }
  function drawLib() {
    var err = function (r) { return /알 수 없는 요청/.test(r.err || '') ? '서버 업데이트가 아직 반영되지 않았습니다. 지역장에게 알려 주세요.' : r.err; };
    var again = function () { if (st.page === 'lib') libRender(); };
    if (!st.vmd || st.vmd.err) api('vmd', {}).then(function (r) {
      if (!r.ok) { if (r.code !== 'AUTH') { st.vmd = { err: err(r), list: [], channels: [] }; again(); } return; }
      st.vmd = r; if (!st.vmdCh) { var c = myCh(); st.vmdCh = !isAdmin() && r.channels.indexOf(c) >= 0 ? c : 'all'; } again();
    });
    if (!st.vault || st.vault.err) api('vaultList').then(function (r) { if (!r.ok) { if (r.code !== 'AUTH') { st.vault = { err: err(r), list: [] }; again(); } return; } st.vault = r; again(); });
    libRender();
  }
  function libFont() {   // 자료실 제목 글꼴(연출 가이드와 같은 주아체) — 자료실에 들어올 때만 불러옴
    if ($('#fJua')) return; var l = document.createElement('link');
    l.id = 'fJua'; l.rel = 'stylesheet'; l.href = 'https://cdn.jsdelivr.net/npm/@fontsource/jua@6.0.1/400.css'; document.head.appendChild(l);
  }
  function libRender() {
    libFont();
    var V = st.vmd || { list: [], channels: [] }, W = st.vault || { list: [] }, cat = st.libC || 'all', ch = st.vmdCh || 'all', q = String(st.libQ || '').trim().toLowerCase();
    var hit = function (s) { return !q || s.toLowerCase().indexOf(q) >= 0; };
    var g = V.list.filter(function (x) { return (ch === 'all' || x.ch.indexOf(ch) >= 0 || x.ch.indexOf('공통') >= 0) && hit(x.title + ' ' + x.cat); });
    var v = W.list.filter(function (x) { return hit(x.title + ' ' + x.body + ' ' + vaultWho(x.by)); });
    var cnt = function (c) { return c === 'all' ? g.length + v.length : c === 'vmd' ? g.length : v.filter(function (x) { return x.cat === c; }).length; };
    var chips = [['all', '전체'], ['vmd', '연출·VMD']].concat(VAULT_CATS.map(function (c) { return [c[0], c[0]]; })).map(function (c) {
      return '<button type="button" data-lc="' + esc(c[0]) + '" class="' + (c[0] === cat ? 'on' : '') + '" aria-pressed="' + (c[0] === cat) + '">' + esc(c[1]) + ' <i>' + cnt(c[0]) + '</i></button>';
    }).join('');
    var gRow = function (x) {
      var k = VMD_KIND[x.kind] || VMD_KIND.p;
      return '<button type="button" class="vrow gd' + (x.ch[0] === '공통' ? ' c0' : '') + (st.vmdSel === x.key ? ' on' : '') + '" data-vk="' + x.key + '"><span class="gp">' + esc(x.ch.join('·')) + '</span><span class="vtt"><b>' + esc(x.title) + '</b><small>' + k[0] + (x.parts.length > 1 ? ' ' + x.parts.length + '개' : '') + (x.date ? ' · ' + esc(x.date) : '') + '</small></span></button>';
    };
    var vRow = function (x) {
      var k = vaultCat(x.cat), n = (x.files || []).length;
      return '<button type="button" class="vrow" data-vtv="' + esc(x.id) + '"><span class="vti ' + k[2] + '">' + ico(k[1]) + '</span><span class="vtt"><b>' + esc(x.title) + '</b><small>' + esc(vaultWho(x.by)) + ' · ' + esc(String(x.at || '').slice(5, 10).replace('-', '/')) + '</small></span>' +
        (x.only ? '<span class="vtb vtonly">' + ico('lock') + '나만 보기</span>' : '') + (safeUrl(x.link) ? '<span class="vtb">링크</span>' : '') + (n ? '<span class="vtb">첨부 ' + n + '</span>' : '') + '</button>';
    };
    var grp = function (t, L, row) { return L.length ? '<div class="vgrp"><div class="vcat">' + esc(t) + ' <i>' + L.length + '</i></div>' + L.map(row).join('') + '</div>' : ''; };
    var shV = cat === 'all' || cat === 'vmd', body = '';
    if (cat !== 'vmd') body += (st.vault ? '' : skel(3)) + VAULT_CATS.map(function (c) { return cat === 'all' || cat === c[0] ? grp(c[0], v.filter(function (x) { return x.cat === c[0]; }), vRow) : ''; }).join('');
    if (shV) body += (st.vmd ? '' : skel(4)) + VMD_CATS.map(function (c) { return grp('연출·VMD · ' + c, g.filter(function (x) { return x.cat === c; }), gRow); }).join('');
    if (!body) body = '<p class="empty">' + (q ? '찾는 자료가 없습니다.' : '아직 자료가 없습니다. 위 「자료 올리기」로 올려 보세요.') + '</p>';
    [cat !== 'vmd' && W.err, shV && V.err].filter(Boolean).forEach(function (e) { body = '<p class="hb-alert r">' + esc(e) + '</p>' + body; });
    var old = $('#libQ'), foc = old && document.activeElement === old, pos = foc ? old.selectionStart : 0, y = foc ? window.scrollY : null;
    $('#page').innerHTML = libHead() + '<div class="libt"><label class="libq">' + ico('search') + '<input id="libQ" type="search" placeholder="자료 이름·내용으로 찾기" aria-label="자료 찾기" autocomplete="off" value="' + esc(st.libQ || '') + '"></label>' +
      (shV && V.channels.length ? '<label class="libch">연출·VMD 채널 <select id="libCh">' + [['all', '전체']].concat(V.channels.filter(function (c) { return c !== '공통'; }).map(function (c) { return [c, c + ' (공통 포함)']; })).map(function (c) { return '<option value="' + esc(c[0]) + '"' + (c[0] === ch ? ' selected' : '') + '>' + esc(c[1]) + '</option>'; }).join('') + '</select></label>' : '') + '</div>' +
      '<div class="tdfl libc" role="group" aria-label="종류 골라 보기">' + chips + '</div>' +
      '<div class="vwrap' + (shV && g.length ? '' : ' one') + '"><section class="card vlist">' + body + '</section>' + (shV && g.length ? '<section class="card vview" id="vview"></section>' : '') + '</div>';
    $$('#page [data-vtnew]').forEach(function (b) { b.onclick = function () { vaultEdit(null); }; });
    $$('#page [data-lc]').forEach(function (b) { b.onclick = function () { st.libC = b.dataset.lc; libRender(); }; });
    $$('#page [data-vtv]').forEach(function (b) { b.onclick = function () { vaultView(b.dataset.vtv); }; });
    $$('#page [data-vk]').forEach(function (b) { b.onclick = function () { $$('#page [data-vk]').forEach(function (x) { x.classList.toggle('on', x === b); }); vmdOpen(b.dataset.vk, 0); }; });
    if ($('#libCh')) $('#libCh').onchange = function () { st.vmdCh = this.value; libRender(); };
    var qi = $('#libQ'); qi.oninput = function (e) { if (e.isComposing) { st.libQ = qi.value; return; } st.libQ = qi.value; libRender(); };
    qi.addEventListener('compositionend', function () { st.libQ = qi.value; setTimeout(libRender, 0); });
    if (foc) { qi.focus(); try { qi.setSelectionRange(pos, pos); } catch (e) { /* 무시 */ } window.scrollTo(0, y); }
    vmdView();
  }
  function vmdFind(k) { return (st.vmd && st.vmd.list || []).filter(function (g) { return g.key === k; })[0]; }
  function vmdWide() { return window.matchMedia ? window.matchMedia('(min-width: 1001px)').matches : true; }
  function vmdPane(g, pi) {
    var p = g.parts[pi] || g.parts[0], u = vmdUrls(g.kind, p.id);
    if (!u) return '<p class="empty">이 가이드의 주소가 올바르지 않습니다.</p>';
    var tabs = g.parts.length > 1 ? '<div class="seg2 vparts">' + g.parts.map(function (x, i) { return '<button data-vp="' + i + '" class="' + (i === pi ? 'on' : '') + '">' + esc(x.name || ('파일 ' + (i + 1))) + '</button>'; }).join('') + '</div>' : '';
    return '<div class="vvh"><div class="vvt"><b>' + esc(g.title) + '</b><small>' + esc(g.ch.join('·')) + ' · ' + esc(g.cat) + (g.date ? ' · ' + esc(g.date) : '') + '</small></div>' +
      '<a class="btn sm" href="' + esc(u.open) + '" target="_blank" rel="noopener noreferrer">' + ico('link') + '새 창으로 열기</a></div>' + tabs +
      '<div class="vframe' + (g.kind === 's' ? ' vs' : '') + '"><div class="vload">미리보기를 여는 중… 오래 걸리거나 빈 화면이면 「새 창으로 열기」를 눌러 주세요.</div><iframe title="' + esc(g.title) + '" src="' + esc(u.view) + '" allow="fullscreen" allowfullscreen></iframe></div>';
  }
  function vmdOpen(k, pi) {
    var g = vmdFind(k); if (!g) return;
    st.vmdSel = k; st.vmdPart = pi || 0;
    if (vmdWide()) { vmdView(); return; }
    var paint = function () {
      $('#dlgB').innerHTML = '<div class="vdlg">' + vmdPane(g, st.vmdPart) + '</div>';
      $$('#dlgB [data-vp]').forEach(function (b) { b.onclick = function () { st.vmdPart = +b.dataset.vp; paint(); }; });
    };
    openDlg(g.title, '', undefined, function () { $('#dlg').classList.remove('vbig'); });
    $('#dlg').classList.add('vbig');
    paint();
  }
  function vmdView() {
    var box = $('#vview'); if (!box) return;
    var g = st.vmdSel && vmdFind(st.vmdSel);
    if (!g || !vmdWide()) { box.innerHTML = '<div class="vempty">' + ico('img') + '<b>왼쪽에서 가이드를 고르세요</b><span>고른 가이드를 여기에서 바로 봅니다.</span></div>'; return; }
    box.innerHTML = vmdPane(g, st.vmdPart || 0);
    $$('#vview [data-vp]').forEach(function (b) { b.onclick = function () { st.vmdPart = +b.dataset.vp; vmdView(); }; });
  }

  /* ---------- 공용 보관함: 매장끼리 함께 쓰는 가이드·매뉴얼·연락처·사이트·기타정보 ----------
   * 모든 매장·지역장이 보고 올림. 고치기·지우기는 서버가 정해 준 mine(올린 계정·지역장)일 때만 보임.
   * 첨부는 첨부 미리보기와 같은 칸(attEd)·같은 창(attView)을 씀 — 키는 v:자료ID */
  var VAULT_CATS = [['가이드', 'book', 'vc1'], ['매뉴얼', 'file', 'vc2'], ['연락처', 'phone', 'vc3'], ['사이트', 'globe', 'vc4'], ['기타정보', 'info', 'vc5']];
  function vaultCat(c) { return VAULT_CATS.filter(function (x) { return x[0] === c; })[0] || VAULT_CATS[4]; }
  function vaultFind(id) { return ((st.vault && st.vault.list) || []).filter(function (x) { return x.id === id; })[0]; }
  function vaultWho(acc) { return acc === '지역장' ? '지역장' : acc || ''; }
  function vaultView(id) {
    var x = vaultFind(id); if (!x) return;
    var k = vaultCat(x.cat), link = safeUrl(x.link), key = 'v:' + x.id;
    var body = '<div class="vth"><span class="vti ' + k[2] + '">' + ico(k[1]) + '</span><span>' + esc(x.cat) + ' · 올린 곳 <b>' + esc(vaultWho(x.by)) + '</b> · ' + esc(x.at) + '</span>' + (x.only ? '<span class="vtb vtonly">' + ico('lock') + '나만 보기</span>' : '') + '</div>' +
      (x.body ? '<div class="ivs"><h4>내용</h4><p class="ivb">' + esc(x.body) + '</p></div>' : '') +
      (link ? linkBox(link) : '') +
      '<div>' + attBlock(key) + '</div>' +
      (!x.body && !link && !attCount(key) ? '<p class="empty">적힌 내용이 없어요.</p>' : '') +
      (x.mine ? '' : '<p class="hint">고치기·지우기는 올린 매장과 지역장만 할 수 있어요.</p>');
    openDlg(x.title, body, (x.mine ? '<button class="btn warn" id="vtDel">' + ico('trash') + '지우기</button><button class="btn" id="vtEd">' + ico('edit') + '고치기</button>' : '') + '<span style="flex:1"></span><button class="btn pri" data-close>닫기</button>');
    if (!x.mine) return;
    $('#vtEd').onclick = function () { vaultEdit(x); };
    $('#vtDel').onclick = function () {
      if (!confirm('「' + x.title + '」을 지울까요? 첨부 파일도 함께 지워' + (x.only ? '져요.' : '지고, 모든 매장에서 사라져요.'))) return;
      $('#vtDel').disabled = true;
      api('vaultDel', { id: x.id }).then(function (r) {
        if (!r.ok) { $('#vtDel').disabled = false; if (!told(r)) toast(r.err); return; }
        st.vault = r; closeDlg(); toast('지웠습니다.'); if (st.page === 'lib') libRender();
      });
    };
  }
  function vaultEdit(x) {
    var isNew = !x, cat = x ? x.cat : (vaultCat(st.libC)[0] === st.libC ? st.libC : ''), key = 'v:' + (x ? x.id : '');
    var only = !!(x && x.only), canOnly = !!(st.vault && st.vault.priv) && (isNew || x.own);   // 서버가 나만 보기를 알 때만, 올린 계정만 고름
    var tail = function () { return only ? '나만 보고, 나만 고치고 지울 수 있어요.' : (isNew ? '올리면 모든 매장과 지역장이 바로 봐요. ' : '') + (st.vault && st.vault.editAll ? '어느 매장이든 고치고 지울 수 있어요.' : '고치기·지우기는 올린 매장과 지역장만 할 수 있어요.'); };
    var body = (canOnly ? '<div class="fld">누가 보나요 <span class="req">*</span><div class="vtpick vtwho">' + [['0', 'store', '모든 매장'], ['1', 'lock', '나만 보기']].map(function (c) {
        var on = (c[0] === '1') === only; return '<button type="button" data-vto="' + c[0] + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">' + ico(c[1]) + c[2] + '</button>';
      }).join('') + '</div></div>' : '') +
      '<div class="fld">분류 <span class="req">*</span><div class="vtpick">' + VAULT_CATS.map(function (c) {
        return '<button type="button" data-vtk="' + c[0] + '" class="' + (c[0] === cat ? 'on' : '') + '" aria-pressed="' + (c[0] === cat) + '">' + ico(c[1]) + c[0] + '</button>';
      }).join('') + '</div></div>' +
      '<label class="fld">제목 <span class="req">*</span><input id="vtT" maxlength="120" autocomplete="off" value="' + esc(x ? x.title : '') + '" placeholder="예: 택배 접수·반품 회수 순서"></label>' +
      '<label class="fld">내용 <span class="mut">(선택)</span><textarea id="vtB" rows="5" maxlength="3000" placeholder="예: 연락처라면 이름·전화번호·연락 가능한 시간">' + esc(x ? x.body : '') + '</textarea></label>' +
      '<label class="fld">링크 <span class="mut">(선택 · 구글 시트·드라이브·사이트 주소)</span><input id="vtL" type="url" inputmode="url" maxlength="500" placeholder="https://" value="' + esc(x ? x.link : '') + '"></label>' +
      '<div class="fld">첨부 <span class="mut">(선택 · 사진·PDF·엑셀 등 ' + ATT_N + '개까지)</span><div id="vtA"></div></div>' +
      '<p class="hint" id="vtTail">' + tail() + '</p>';
    openDlg(isNew ? '자료 올리기' : '자료 고치기', body, '<span style="flex:1"></span><button class="btn" data-close>취소</button><button class="btn pri" id="vtSave">' + ico('check') + (isNew ? '올리기' : '저장') + '</button>');
    var ed = attEd($('#vtA'), key);
    $$('#dlg [data-vtk]').forEach(function (b) { b.onclick = function () { cat = b.dataset.vtk; $$('#dlg [data-vtk]').forEach(function (y) { var on = y === b; y.classList.toggle('on', on); y.setAttribute('aria-pressed', on); }); }; });
    $$('#dlg [data-vto]').forEach(function (b) { b.onclick = function () { only = b.dataset.vto === '1'; $$('#dlg [data-vto]').forEach(function (y) { var on = y === b; y.classList.toggle('on', on); y.setAttribute('aria-pressed', on); }); $('#vtTail').textContent = tail(); }; });
    $('#vtSave').onclick = function () {
      var o = { id: x ? x.id : '', cat: cat, title: $('#vtT').value.trim(), body: $('#vtB').value, link: $('#vtL').value.trim() };
      if (!o.cat) { toast('분류를 골라 주세요.'); return; }
      if (!o.title) { toast('제목을 적어 주세요.'); $('#vtT').focus(); return; }
      if (o.link && !safeUrl(o.link)) { toast('링크는 https:// 로 시작하는 주소만 넣을 수 있습니다.'); return; }
      if (ed.busy()) { toast('첨부를 올리는 중입니다. 끝나면 다시 눌러 주세요.'); return; }
      if (canOnly) o.only = only;
      o.files = ed.files();
      $('#vtSave').disabled = true;
      api('vaultSave', o).then(function (r) {
        if (!r.ok) { $('#vtSave').disabled = false; if (!told(r)) toast(r.err); return; }
        st.vault = r; closeDlg(); toast(isNew ? '「' + o.title + '」 올렸습니다.' + (o.only ? ' (나만 보기)' : '') : '저장했습니다.');
        if (st.page === 'lib') libRender();
      });
    };
    if (isNew) setTimeout(function () { var t = $('#vtT'); if (t) t.focus(); }, 30);
  }

  /* ---------- 인사이동 기안 작성기 (인사·근태, 지역장님만) ----------
   * 쓴 내용은 이 화면에만 있고 서버·시트·브라우저 어디에도 저장하지 않습니다 (새로고침하면 지워짐).
   * 「기안 복사」 한 번으로 전자결재 본문에 표 모양 그대로 붙여 넣습니다. */
  var HD_POS = ['정규직0', '정규직1', '단시간'];
  function hdNew() {
    var t = new Date(), y = t.getFullYear(), m = t.getMonth() + 2; if (m > 12) { m = 1; y++; }
    var mv = function () { return { n: '', id: '', pos: '', from: '', to: '', note: '' }; }, hc = function () { return { s: '', r: '', p: '', note: '' }; };
    return { open: false, date: y + '-' + (m < 10 ? '0' : '') + m + '-01', title: '', tAuto: true, purpose: '인원 운영 효율 개선', kMove: true, kPos: false, withTitle: true,
      mv: [mv(), mv(), mv()], hc: [hc(), hc(), hc()] };
  }
  function hdS() { if (!st.hd) st.hd = hdNew(); return st.hd; }
  function hdDate(v) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? { y: +m[1], m: +m[2], d: +m[3] } : null; }
  function hdAutoTitle(s) { var d = hdDate(s.date); return '[인사발령] 대경지역 ' + (d ? d.y + '년 ' + d.m + '월' : 'YYYY년 M월') + ' 인사이동 진행의 件'; }
  function hdTitle(s) { return s.tAuto ? hdAutoTitle(s) : s.title; }
  function hdNorm(v) { return String(v || '').replace(/\s+/g, '').toLowerCase(); }
  /* 직책 읽기: 정규… → 정규직, 단시간·시간제·파트타임 비슷한 말 → 단시간, 그 밖은 못 읽음('?') */
  function hdKind(p) { var v = hdNorm(p); if (!v) return ''; if (/정규/.test(v)) return 'r'; if (/단시간|단시|시간제|파트/.test(v)) return 'p'; return '?'; }
  function hdBlankMv(r) { return !(r.n || r.id || r.pos || r.from || r.to || r.note); }
  function hdBlankHc(r) { return !(r.s || r.r !== '' || r.p !== '' || r.note); }
  function hdNum(v) { return v === '' || v == null || isNaN(+v) ? null : +v; }
  /* 계산: 이동현황 → 매장별 증감 → 발령 후 인원, 그리고 알릴 것 */
  function hdCalc(s) {
    var idx = {}, dup = {}, W = [], badRow = {}, delta = {};
    s.hc.forEach(function (h, i) { var k = hdNorm(h.s); if (!k) return; if (k in idx) dup[k] = 1; else idx[k] = i; });
    var miss = [];
    s.mv.forEach(function (r, i) {
      if (hdBlankMv(r)) return;
      var no = (i + 1) + '번 줄', k = hdKind(r.pos), f = hdNorm(r.from), t = hdNorm(r.to);
      if (!k) { W.push({ t: no + ' 직책이 비어 있어 인원 계산에서 뺐어요.' }); badRow[i] = 1; return; }
      if (k === '?') { W.push({ t: no + ' 직책(' + r.pos.trim() + ')을 정규직·단시간 중 어느 쪽으로 셀지 몰라 인원 계산에서 뺐어요. 「정규직…」이나 「단시간」으로 적어 주세요.' }); badRow[i] = 1; return; }
      if (!f || !t) { W.push({ t: no + ' ' + (!f ? '소속매장' : '이동매장') + '이 비어 있어 인원 계산에서 뺐어요.' }); badRow[i] = 1; return; }
      if (f === t) return;
      [[r.from, f, -1], [r.to, t, 1]].forEach(function (x) {
        if (!(x[1] in idx)) { if (!miss.some(function (m) { return hdNorm(m) === x[1]; })) miss.push(x[0].trim()); return; }
        var j = idx[x[1]]; delta[j] = delta[j] || { r: 0, p: 0 }; delta[j][k] += x[2];
      });
    });
    var after = s.hc.map(function (h, i) {
      var d = delta[i] || { r: 0, p: 0 }, br = hdNum(h.r), bp = hdNum(h.p);
      return { dr: d.r, dp: d.p, r: br === null ? null : br + d.r, p: bp === null ? null : bp + d.p, needR: br === null && d.r !== 0, needP: bp === null && d.p !== 0 };
    });
    after.forEach(function (a, i) {
      var nm = s.hc[i].s.trim() || (i + 1) + '번 매장';
      if (a.needR || a.needP) W.push({ t: '「' + nm + '」 발령 전 ' + (a.needR && a.needP ? '정규직·단시간' : a.needR ? '정규직' : '단시간') + ' 인원을 넣어 주세요.' });
      if ((a.r !== null && a.r < 0) || (a.p !== null && a.p < 0)) W.push({ t: '「' + nm + '」 발령 후 인원이 0보다 적어요. 발령 전 인원을 확인해 주세요.' });
    });
    Object.keys(dup).forEach(function (k) { var nm = s.hc[idx[k]].s.trim(); W.push({ t: '「' + nm + '」이 점 인원 현황에 두 줄 있어요. 첫 줄에만 계산했어요.' }); });
    if (miss.length) W.unshift({ t: '이동현황의 ' + miss.map(function (m) { return '「' + m + '」'; }).join(', ') + '이 점 인원 현황 표에 없어요.', add: miss });
    return { after: after, W: W, badRow: badRow };
  }
  /* 화면 */
  function hdCardHtml() {
    var s = hdS();
    return '<section class="card hdc" id="hdCard"><h2>' + ico('file') + '인사이동 기안 작성 <span class="mut sm" style="font-weight:600">지역장님만</span>' +
      '<button class="btn sm' + (s.open ? '' : ' pri') + '" id="hdTog">' + (s.open ? '접기' : ico('edit') + '작성하기') + '</button></h2>' +
      (s.open ? '<div id="hdBody">' + hdBodyHtml(s) + '</div>' : '<p class="muted sm" style="margin:0">발령 내용과 점 인원을 적으면 발령 후 인원이 자동으로 채워지고, 「기안 복사」 한 번으로 전자결재 화면에 표 그대로 붙여 넣을 수 있어요. 쓴 내용은 저장되지 않아요.</p>') + '</section>';
  }
  function hdBodyHtml(s) {
    var dl = '<datalist id="hdStores">' + (st.home.stores || []).map(function (x) { return '<option value="' + esc(x) + '">'; }).join('') + '</datalist>' +
      '<datalist id="hdPos">' + HD_POS.map(function (x) { return '<option value="' + esc(x) + '">'; }).join('') + '</datalist>';
    return dl + '<p class="hd-note">' + ico('lock') + '쓴 내용은 저장되지 않아요. 새로고침하거나 허브를 닫으면 지워지니, 다 쓰면 바로 복사해 주세요.</p>' +
      '<div class="hd-sec"><div class="hd-h"><b>1</b>기본 정보</div>' +
      '<div class="hd-g">' +
      '<label class="fld">발령 일자<input type="date" class="inp" data-hd="date" value="' + esc(s.date) + '"></label>' +
      '<label class="fld">발령 목적<input class="inp" data-hd="purpose" value="' + esc(s.purpose) + '" placeholder="예) 인원 운영 효율 개선"></label>' +
      '<div class="fld hd-wide">제목 <span class="mut" id="hdTAuto">' + (s.tAuto ? '(발령 일자로 자동)' : '(직접 고침 · <button type="button" class="link sm" data-hdact="tauto">자동으로 되돌리기</button>)') + '</span>' +
      '<div class="hd-trow"><input class="inp" data-hd="title" value="' + esc(hdTitle(s)) + '"><button type="button" class="btn sm" data-hdact="ctitle">' + ico('copy') + '제목만 복사</button></div></div>' +
      '<div class="fld hd-wide">발령내용<div class="hd-chks"><label class="chk"><input type="checkbox" data-hd="kMove"' + (s.kMove ? ' checked' : '') + '> 이동발령</label><label class="chk"><input type="checkbox" data-hd="kPos"' + (s.kPos ? ' checked' : '') + '> 직책변경</label></div></div>' +
      '</div></div>' +
      '<div class="hd-sec"><div class="hd-h"><b>2</b>이동현황 <span class="mut sm">직원 한 명당 한 줄</span></div><div id="hdMv">' + hdMvHtml(s) + '</div></div>' +
      '<div class="hd-sec"><div class="hd-h"><b>3</b>점 인원 현황 <span class="mut sm">매장명·발령 전 인원만 적으면 발령 후 인원은 자동</span></div><div id="hdHc">' + hdHcHtml(s) + '</div><div id="hdW"></div></div>' +
      '<div class="hd-bar"><button type="button" class="btn pri" data-hdact="copy">' + ico('copy') + '기안 복사</button>' +
      '<label class="chk sm"><input type="checkbox" data-hd="withTitle"' + (s.withTitle ? ' checked' : '') + '> 제목 줄도 함께</label>' +
      '<span class="hd-sp"></span><button type="button" class="btn sm" data-hdact="prev">' + ico('expand') + '<span>붙여 넣을 모양 보기</span></button><button type="button" class="btn sm warn" data-hdact="reset">' + ico('undo') + '새로 쓰기</button></div>' +
      '<div class="hd-pv" id="hdPv" hidden><div class="hd-pvh">전자결재에 붙여 넣으면 이렇게 보여요</div><div class="hd-paper" id="hdPaper"></div></div>';
  }
  function hdIn(f, i, k, v, ph, cls, list) { return '<input class="hd-i' + (cls ? ' ' + cls : '') + '" data-hdt="' + f + '" data-i="' + i + '" data-k="' + k + '" value="' + esc(v) + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : '') + (list ? ' list="' + list + '"' : '') + (cls === 'num' ? ' inputmode="numeric"' : '') + ' aria-label="' + esc(ph || k) + '">'; }
  function hdDel(f, i, n) { return '<td class="hd-x"><button type="button" class="hd-del" data-hddel="' + f + '" data-i="' + i + '" title="이 줄 지우기" aria-label="' + (i + 1) + '번 줄 지우기"' + (n <= 1 ? ' disabled' : '') + '>' + ico('trash') + '</button></td>'; }
  function hdMvHtml(s) {
    return '<div class="hd-tw"><table class="hdt hd-mv"><thead><tr><th rowspan="2" class="hd-no">#</th><th rowspan="2">성명</th><th rowspan="2">사번</th><th rowspan="2">직책</th><th colspan="2">이동현황</th><th rowspan="2">비고</th><th rowspan="2" class="hd-x"></th></tr><tr><th>소속매장</th><th>이동매장</th></tr></thead><tbody>' +
      s.mv.map(function (r, i) {
        return '<tr data-mvr="' + i + '"><td class="hd-no">' + (i + 1) + '</td><td>' + hdIn('mv', i, 'n', r.n, '성명') + '</td><td>' + hdIn('mv', i, 'id', r.id, '사번', 'num') + '</td><td>' + hdIn('mv', i, 'pos', r.pos, '직책', '', 'hdPos') + '<span class="hd-kind" data-kind="' + i + '"></span></td>' +
          '<td>' + hdIn('mv', i, 'from', r.from, '소속매장', 'st', 'hdStores') + '</td><td>' + hdIn('mv', i, 'to', r.to, '이동매장', 'st', 'hdStores') + '</td><td>' + hdIn('mv', i, 'note', r.note, '비고', 'nt') + '</td>' + hdDel('mv', i, s.mv.length) + '</tr>';
      }).join('') + '</tbody></table></div><button type="button" class="btn sm hd-add" data-hdact="addmv">' + ico('plus') + '직원 줄 추가</button>';
  }
  function hdHcHtml(s) {
    return '<div class="hd-tw"><table class="hdt hd-hc"><thead><tr><th rowspan="2" class="hd-no">#</th><th rowspan="2">매장명</th><th colspan="2">발령 전 인원</th><th colspan="2" class="hd-auto">발령 후 인원 <small>자동</small></th><th rowspan="2">비고</th><th rowspan="2" class="hd-x"></th></tr><tr><th>정규직</th><th>단시간</th><th class="hd-auto">정규직</th><th class="hd-auto">단시간</th></tr></thead><tbody>' +
      s.hc.map(function (r, i) {
        return '<tr><td class="hd-no">' + (i + 1) + '</td><td>' + hdIn('hc', i, 's', r.s, '매장명', 'st', 'hdStores') + '</td><td>' + hdIn('hc', i, 'r', r.r, '0', 'num') + '</td><td>' + hdIn('hc', i, 'p', r.p, '0', 'num') + '</td>' +
          '<td class="hd-out" data-out="r' + i + '"></td><td class="hd-out" data-out="p' + i + '"></td><td>' + hdIn('hc', i, 'note', r.note, '비고', 'nt') + '</td>' + hdDel('hc', i, s.hc.length) + '</tr>';
      }).join('') + '</tbody></table></div><button type="button" class="btn sm hd-add" data-hdact="addhc">' + ico('plus') + '매장 줄 추가</button>';
  }
  /* 입력할 때마다: 직책 읽기 표시 · 발령 후 인원 · 알림 · 미리보기만 다시 그림 (입력 칸은 그대로 두어 커서 유지) */
  function hdPaint() {
    var s = hdS(), c = hdCalc(s), body = $('#hdBody'); if (!body) return;
    s.mv.forEach(function (r, i) {
      var k = hdKind(r.pos), el = body.querySelector('[data-kind="' + i + '"]'), tr = body.querySelector('[data-mvr="' + i + '"]');
      if (el) { el.className = 'hd-kind' + (k === 'r' ? ' r' : k === 'p' ? ' p' : k === '?' ? ' q' : ''); el.textContent = k === 'r' ? '정규직으로 셈' : k === 'p' ? '단시간으로 셈' : k === '?' ? '못 읽음' : ''; }
      if (tr) tr.classList.toggle('hd-bad', !!c.badRow[i]);
    });
    c.after.forEach(function (a, i) {
      [['r', a.r, a.dr, a.needR], ['p', a.p, a.dp, a.needP]].forEach(function (x) {
        var td = body.querySelector('[data-out="' + x[0] + i + '"]'); if (!td) return;
        var chg = x[2] ? '<small class="hd-d ' + (x[2] > 0 ? 'up' : 'dn') + '">' + (x[2] > 0 ? '▲' : '▼') + Math.abs(x[2]) + '</small>' : '';
        td.innerHTML = x[3] ? '<span class="hd-need">?</span>' + chg : x[1] === null ? '<span class="mut">–</span>' : '<b' + (x[1] < 0 ? ' class="hd-neg"' : '') + '>' + x[1] + '</b>' + chg;
      });
    });
    var w = $('#hdW');
    if (w) w.innerHTML = c.W.length ? '<div class="hd-warn" role="status"><div class="hd-wt">' + ico('alert') + '확인할 것 ' + c.W.length + '개</div><ul>' + c.W.map(function (x) {
      return '<li>' + esc(x.t) + (x.add ? ' <button type="button" class="btn sm" data-hdact="addmiss">' + ico('plus') + '표에 넣기</button>' : '') + '</li>';
    }).join('') + '</ul></div>' : '<div class="hd-ok">' + ico('check') + (s.mv.some(function (r) { return !hdBlankMv(r); }) ? '이동현황과 점 인원 현황이 맞아요.' : '이동현황을 적으면 발령 후 인원이 채워져요.') + '</div>';
    var pv = $('#hdPv'); if (pv && !pv.hidden) $('#hdPaper').innerHTML = hdDoc(s, c, true);
    var ta = $('#hdTAuto'); if (ta) ta.innerHTML = s.tAuto ? '(발령 일자로 자동)' : '(직접 고침 · <button type="button" class="link sm" data-hdact="tauto">자동으로 되돌리기</button>)';
  }
  /* 전자결재에 붙일 HTML (모든 서식을 칸에 직접 넣어 붙여 넣어도 모양이 유지되게) */
  function hdDoc(s, c, withTitle) {
    var B = 'border:1px solid #000;padding:6px 8px;text-align:center;vertical-align:middle;', H = B + 'background:#f2f2f2;font-weight:normal;';
    var T = 'border-collapse:collapse;margin:6px 0 14px;font-size:13px;', P = 'margin:0 0 12px;';
    var d = hdDate(s.date), v = function (x) { return esc(x == null ? '' : String(x).trim()); }, br = function (x) { return v(x).replace(/\n/g, '<br>'); };
    var mv = s.mv.filter(function (r) { return !hdBlankMv(r); }), hcI = [];
    s.hc.forEach(function (r, i) { if (!hdBlankHc(r)) hcI.push(i); });
    var h = '<div style="font-family:\'맑은 고딕\',\'Malgun Gothic\',sans-serif;font-size:14px;color:#000;line-height:1.5">';
    if (withTitle) h += '<table style="' + T + 'width:100%"><tr><td style="' + H + 'width:90px">제&nbsp;&nbsp;&nbsp;&nbsp;목</td><td style="' + B + 'text-align:left">' + v(hdTitle(s)) + '</td></tr></table>';
    h += '<p style="' + P + '">1. 발령 목적 : ' + v(s.purpose) + '</p>';
    h += '<p style="' + P + '">2. 발령 일자 : ' + (d ? d.y + '년 ' + d.m + '월 ' + d.d + '일' : '') + '</p>';
    h += '<p style="' + P + '">3. 발령내용 :&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;이동발령 ' + (s.kMove ? '☑' : '☐') + '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;직책변경 ' + (s.kPos ? '☑' : '☐') + '</p>';
    h += '<table style="' + T + '"><tr><th rowspan="2" style="' + H + 'width:80px">성명</th><th rowspan="2" style="' + H + 'width:80px">사번</th><th rowspan="2" style="' + H + 'width:80px">직책</th><th colspan="2" style="' + H + '">이동현황</th><th rowspan="2" style="' + H + 'width:180px">비고</th></tr>' +
      '<tr><th style="' + H + 'width:150px">소속매장</th><th style="' + H + 'width:150px">이동매장</th></tr>' +
      (mv.length ? mv.map(function (r) { return '<tr><td style="' + B + '">' + v(r.n) + '</td><td style="' + B + '">' + v(r.id) + '</td><td style="' + B + '">' + v(r.pos) + '</td><td style="' + B + '">' + v(r.from) + '</td><td style="' + B + '">' + v(r.to) + '</td><td style="' + B + '">' + br(r.note) + '</td></tr>'; }).join('')
        : '<tr>' + '<td style="' + B + '">&nbsp;</td>'.repeat(6) + '</tr>') + '</table>';
    h += '<p style="' + P + 'margin-bottom:0">4. 점 인원 현황</p>';
    h += '<table style="' + T + '"><tr><th rowspan="2" style="' + H + 'width:160px">매장명</th><th colspan="2" style="' + H + '">발령 전 인원</th><th colspan="2" style="' + H + '">발령 후 인원</th><th rowspan="2" style="' + H + 'width:210px">비고</th></tr>' +
      '<tr><th style="' + H + 'width:85px">정규직</th><th style="' + H + 'width:85px">단시간</th><th style="' + H + 'width:85px">정규직</th><th style="' + H + 'width:85px">단시간</th></tr>' +
      (hcI.length ? hcI.map(function (i) { var r = s.hc[i], a = c.after[i]; return '<tr><td style="' + B + '">' + v(r.s) + '</td><td style="' + B + '">' + v(r.r) + '</td><td style="' + B + '">' + v(r.p) + '</td><td style="' + B + '">' + v(a.r) + '</td><td style="' + B + '">' + v(a.p) + '</td><td style="' + B + '">' + br(r.note) + '</td></tr>'; }).join('')
        : '<tr>' + '<td style="' + B + '">&nbsp;</td>'.repeat(6) + '</tr>') + '</table>';
    return h + '</div>';
  }
  function hdText(s, c, withTitle) {
    var d = hdDate(s.date), L = [], t = function (x) { return String(x == null ? '' : x).replace(/[\t\n]+/g, ' ').trim(); };
    if (withTitle) L.push('제목\t' + hdTitle(s));
    L.push('1. 발령 목적 : ' + s.purpose, '2. 발령 일자 : ' + (d ? d.y + '년 ' + d.m + '월 ' + d.d + '일' : ''), '3. 발령내용 : 이동발령 ' + (s.kMove ? '☑' : '☐') + '  직책변경 ' + (s.kPos ? '☑' : '☐'), '');
    L.push(['성명', '사번', '직책', '소속매장', '이동매장', '비고'].join('\t'));
    s.mv.filter(function (r) { return !hdBlankMv(r); }).forEach(function (r) { L.push([r.n, r.id, r.pos, r.from, r.to, r.note].map(t).join('\t')); });
    L.push('', '4. 점 인원 현황', ['매장명', '발령 전 정규직', '발령 전 단시간', '발령 후 정규직', '발령 후 단시간', '비고'].join('\t'));
    s.hc.forEach(function (r, i) { if (hdBlankHc(r)) return; var a = c.after[i]; L.push([r.s, r.r, r.p, a.r, a.p, r.note].map(t).join('\t')); });
    return L.join('\n');
  }
  function hdClip(html, text, done) {
    var fb = function () {
      var box = document.createElement('div'); box.contentEditable = 'true'; box.style.cssText = 'position:fixed;left:-9999px;top:0;background:#fff;color:#000';
      box.innerHTML = html; document.body.appendChild(box);
      var r = document.createRange(), sel = window.getSelection(); r.selectNodeContents(box); sel.removeAllRanges(); sel.addRange(r);
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      sel.removeAllRanges(); box.remove(); done(ok);
    };
    if (navigator.clipboard && window.ClipboardItem && window.isSecureContext) {
      navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })]).then(function () { done(true); }, fb);
    } else fb();
  }
  function hdRedraw(part) {
    var s = hdS();
    if (part === 'mv') $('#hdMv').innerHTML = hdMvHtml(s);
    else if (part === 'hc') $('#hdHc').innerHTML = hdHcHtml(s);
    else { var c = $('#hdCard'); if (c) c.outerHTML = hdCardHtml(); }
    hdPaint();
  }
  function hdBind() {
    var card = $('#hdCard'); if (!card || card.dataset.b) return; card.dataset.b = 1;
    card.addEventListener('input', function (e) {
      var el = e.target, s = hdS();
      if (el.dataset.hd) {
        var k = el.dataset.hd;
        if (el.type === 'checkbox') s[k] = el.checked;
        else if (k === 'title') { s.title = el.value; s.tAuto = el.value === hdAutoTitle(s); }
        else s[k] = el.value;
        if (k === 'date' && s.tAuto) { var ti = card.querySelector('[data-hd="title"]'); if (ti) ti.value = hdAutoTitle(s); }
      } else if (el.dataset.hdt) {
        var v = el.value;
        if (el.classList.contains('num') && el.dataset.hdt === 'hc') { v = v.replace(/[^\d]/g, ''); if (v !== el.value) el.value = v; }
        s[el.dataset.hdt][+el.dataset.i][el.dataset.k] = v;
      } else return;
      hdPaint();
    });
    card.addEventListener('change', function (e) { if (e.target.type === 'checkbox' && e.target.dataset.hd) { hdS()[e.target.dataset.hd] = e.target.checked; hdPaint(); } });
    card.addEventListener('click', function (e) {
      var s = hdS(), b = e.target.closest('button'); if (!b || !card.contains(b)) return;
      if (b.id === 'hdTog') { s.open = false; card.remove(); return; }
      if (b.dataset.hddel) {
        var f = b.dataset.hddel, i = +b.dataset.i, r = s[f][i];
        if (!(f === 'mv' ? hdBlankMv(r) : hdBlankHc(r)) && !confirm((i + 1) + '번 줄을 지울까요?')) return;
        s[f].splice(i, 1); hdRedraw(f); return;
      }
      var a = b.dataset.hdact; if (!a) return;
      if (a === 'addmv') { s.mv.push({ n: '', id: '', pos: '', from: '', to: '', note: '' }); hdRedraw('mv'); var L = card.querySelectorAll('[data-hdt="mv"][data-k="n"]'); L[L.length - 1].focus(); }
      else if (a === 'addhc') { s.hc.push({ s: '', r: '', p: '', note: '' }); hdRedraw('hc'); var M = card.querySelectorAll('[data-hdt="hc"][data-k="s"]'); M[M.length - 1].focus(); }
      else if (a === 'addmiss') {
        var miss = (hdCalc(s).W.filter(function (x) { return x.add; })[0] || {}).add || [];
        miss.forEach(function (nm) {
          var j = -1; s.hc.some(function (h, k) { if (hdBlankHc(h)) { j = k; return true; } });
          if (j >= 0) s.hc[j].s = nm; else s.hc.push({ s: nm, r: '', p: '', note: '' });
        });
        hdRedraw('hc'); toast('매장 ' + miss.length + '곳을 넣었어요. 발령 전 인원을 적어 주세요.');
      }
      else if (a === 'tauto') { s.tAuto = true; s.title = ''; var ti = card.querySelector('[data-hd="title"]'); if (ti) ti.value = hdAutoTitle(s); hdPaint(); }
      else if (a === 'ctitle') { var tt = hdTitle(s); hdClip(esc(tt), tt, function (ok) { toast(ok ? '제목을 복사했어요.' : '복사가 막혔어요. 제목 칸을 직접 복사해 주세요.'); }); }
      else if (a === 'prev') { var pv = $('#hdPv'); pv.hidden = !pv.hidden; b.querySelector('span').textContent = pv.hidden ? '붙여 넣을 모양 보기' : '모양 보기 닫기'; hdPaint(); if (!pv.hidden && pv.scrollIntoView) pv.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
      else if (a === 'reset') { if (!confirm('쓴 내용을 모두 지우고 새로 쓸까요?')) return; st.hd = hdNew(); st.hd.open = true; card.dataset.b = ''; hdRedraw(); hdBind(); }
      else if (a === 'copy') {
        var c = hdCalc(s), n = c.W.length;
        hdClip(hdDoc(s, c, s.withTitle), hdText(s, c, s.withTitle), function (ok) {
          if (!ok) { toast('복사가 막혔어요. 「붙여 넣을 모양 보기」를 열고 직접 끌어 선택해 복사해 주세요.'); return; }
          toast(n ? '복사했어요. 확인할 것 ' + n + '개가 남아 있으니 붙여 넣기 전에 봐 주세요.' : '복사했어요. 전자결재 본문에 붙여 넣으세요 (Ctrl+V).');
        });
      }
    });
    hdPaint();
  }

  /* ---------- 매출 경신 (2026-12-29) ----------
     매출 자료(주차 갱신, 2025-01-01부터 매장별 일매출)와 매장이 적은 최고 기록을 이 화면에서 비교함. 매장매출 + 재고통합 (지역장 결정). 재고통합의 날짜별 금액은 주·월 공식값을 나눈 추정이라 매장이 실제 금액으로 고칠 수 있게 함.
     기준(본사 시트): 일매출은 백만 원 자리, 월매출은 억 원 자리가 올라가야 경신. 오픈·리뉴얼 뒤 일 3개월, 월 1년이 지나야 대상 */
  var REC_BASE = '2026-12-27', RU = { d: 1e6, m: 1e8 }, RNM = { d: '일매출', m: '월매출' };   // REC_BASE: 2025년 이후 문을 연 매장은 이날까지의 최고를 처음 기록으로 봄
  function b64u(t) { return Uint8Array.from(atob(t), function (c) { return c.charCodeAt(0); }); }
  function gunz(u8) {
    if (window.DecompressionStream) return new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer().then(function (b) { return new Uint8Array(b); });
    return (window.fflate ? Promise.resolve() : new Promise(function (ok, no) { var e = document.createElement('script'); e.src = 'fflate.min.js'; e.onload = ok; e.onerror = no; document.head.appendChild(e); })).then(function () { return window.fflate.gunzipSync(u8); });
  }
  function recSeq(day, d0, asof) {   // 일별 매장매출·재고통합 → 그때까지의 최고를 넘긴 날(달)만 [[날짜, 합계, 재고통합], …]
    var d = [], m = [], top = 0, mt = 0, sum = 0, si = 0, F = day.off || [], N = day['int'] || [], t = Date.parse(d0 + 'T00:00:00Z');
    for (var i = 0; i < F.length; i++) {
      var k = new Date(t + i * 864e5).toISOString().slice(0, 10), n = Number(N[i]) || 0, v = (Number(F[i]) || 0) + n; if (k > asof) break; if (k.slice(8) === '01') sum = si = 0; sum += v; si += n;
      if (v > top) { top = v; d.push([k, v, n]); }
      if (new Date(t + (i + 1) * 864e5).toISOString().slice(8, 10) === '01' && sum > mt) { mt = sum; m.push([k.slice(0, 7), sum, si]); }   // 끝난 달만
    }
    return { d: d, m: m };
  }
  var recP = null;
  function openSealed(b, ek, km) {   // 새 잠금(DGE1): 주간 자동 갱신 자료. app.js의 openSealed와 같음
    var c = crypto.subtle, P = { name: 'ECDH', namedCurve: 'P-256' }, ep = b.slice(4, 69), pk, A = { name: 'AES-GCM', length: 256 };
    return c.deriveKey({ name: 'PBKDF2', salt: b64u(ek.salt), iterations: ek.iter, hash: 'SHA-256' }, km, A, false, ['decrypt'])
      .then(function (w) { return c.decrypt({ name: 'AES-GCM', iv: b64u(ek.iv) }, w, b64u(ek.key)); }).then(function (x) { return c.importKey('pkcs8', x, P, false, ['deriveBits']); })
      .then(function (x) { pk = x; return c.importKey('raw', ep, P, false, []); }).then(function (x) { return c.deriveBits({ name: 'ECDH', public: x }, pk, 256); })
      .then(function (x) { return c.importKey('raw', x, 'HKDF', false, ['deriveKey']); }).then(function (z) { return c.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: ep, info: new TextEncoder().encode('dg-part-v1') }, z, A, false, ['decrypt']); })
      .then(function (k) { return c.decrypt({ name: 'AES-GCM', iv: b.slice(69, 81) }, k, b.slice(81)); });
  }
  function recData() {   // 매출 자료는 주 1회 바뀌므로 한 번 계산한 것을 이 기기에 두고 다시 씀
    if (recP) return recP; var key = load(K_KEY), enc = new TextEncoder(), man; if (!key || !window.crypto || !crypto.subtle) return Promise.reject(new Error('nokey'));
    recP = fetch('manifest.json?v=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (x) {
      man = x; var f = man.parts.wk.f, who = isAdmin() ? '*' : st.home.account, old = null; try { old = JSON.parse(load('dg_rec') || 'null'); } catch (e) { old = null; }
      if (old && old.f === f && old.who === who) return old;
      return crypto.subtle.importKey('raw', enc.encode(key), 'PBKDF2', false, ['deriveKey']).then(function (km) { man.km = km; return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64u(man.salt), iterations: man.iter, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, ['decrypt']); })
        .then(function (k) { return fetch(f).then(function (r) { if (!r.ok) throw new Error('file'); return r.arrayBuffer(); }).then(function (b) { b = new Uint8Array(b); if (man.ek && b[0] === 68 && b[1] === 71 && b[2] === 69 && b[3] === 49) return openSealed(b, man.ek, man.km); return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, k, b.slice(12)); }); })
        .then(function (b) { return gunz(new Uint8Array(b)); }).then(function (b) {
          var w = JSON.parse(new TextDecoder().decode(b)), o = { f: f, who: who, asof: w.asof, d0: w.d0, s: {} };
          Object.keys(w.day).forEach(function (n) { if (n !== '대경지역' && (who === '*' || n === who)) o.s[n] = recSeq(w.day[n], w.d0, w.asof); });
          try { save('dg_rec', JSON.stringify(o)); } catch (e) { /* 저장 공간이 모자라면 그냥 넘어감 */ } return o;
        });
    }).then(function (o) { st.recD = o; return o; }, function (e) { recP = null; throw e; }); return recP;
  }
  function recTop(q, k, till) { var L = (q && q[k]) || [], o = null; L.forEach(function (x) { if (!till || x[0] <= till) o = { day: x[0], amt: x[1], int: x[2] }; }); return o; }
  function addMon(d, n) { var x = new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1 + n, 1)), last = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate(); x.setUTCDate(Math.min(+d.slice(8, 10), last)); return x.toISOString().slice(0, 10); }
  function monEnd(m) { return new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)).toISOString().slice(0, 10); }
  /** 매장 하나의 지금 기록과 경신 목록. need: 매장이 확인해야 함, now: 지금 최고, ev: 확인 안 한 경신 */
  function recCalc(x, k) {
    var D = st.recD, q = D && D.s[x.store], auto = !!(D && x.open && x.open >= D.d0), e = x[k] || (auto ? recTop(q, k, k === 'm' ? REC_BASE.slice(0, 7) : REC_BASE) : null), o = { need: !x[k] && !auto, now: e, ev: [], auto: !x[k] && auto };
    if (!e || !q) return o; var u = RU[k], from = [x.open, x.renew].sort().pop(), okD = from ? addMon(from, k === 'm' ? 12 : 3) : '';
    q[k].forEach(function (r) { if (r[0] <= e.day || r[1] <= o.now.amt) return; if (Math.floor(r[1] / u) > Math.floor(o.now.amt / u) && (k === 'm' ? monEnd(r[0]) : r[0]) >= okD) o.ev.push({ store: x.store, k: k, p: o.now, day: r[0], amt: r[1], int: r[2], x: x }); o.now = { day: r[0], amt: r[1] }; });
    return o;
  }
  function recNeed(x) { return x && st.recD && st.recD.s[x.store] ? (recCalc(x, 'd').need ? 1 : 0) + (recCalc(x, 'm').need ? 1 : 0) : 0; }
  function recEvAll() { var o = []; if (st.recD && st.home.rec) st.home.rec.list.forEach(function (x) { o = o.concat(recCalc(x, 'd').ev, recCalc(x, 'm').ev); }); return o; }
  function recNames(E) { var n = []; E.forEach(function (e) { if (n.indexOf(e.store) < 0) n.push(e.store); }); return n.slice(0, 3).join(', ') + (n.length > 3 ? ' 등 ' + n.length + '곳' : ''); }
  function recHome() { if (!st.home.rec || st.recD || st.recTry) return; st.recTry = 1; setTimeout(function () { recData().then(function () { if (st.page === 'home' && (recEvAll().length || (!isAdmin() && recNeed(st.home.rec.list[0])))) { var y = window.scrollY; drawHome(); window.scrollTo(0, y); } }, function (e) { console.warn('매출 자료', e); }); }, 1200); }
  function rDay(d) { return d.length === 7 ? d.slice(0, 4) + '년 ' + (+d.slice(5)) + '월' : d.replace(/-0?/g, '.'); }
  function drawRec() {
    $$('#sbnav [data-p="sched"], #mbar [data-p="sched"]').forEach(function (b) { b.classList.add('on'); });
    $('#page').innerHTML = '<div class="ph"><div><div class="crumb"><a href="#sched">할 일</a><span>›</span>매출 경신</div><h1>매출 경신' + phs('매장매출과 재고통합(온라인)을 더한 금액입니다') + '</h1></div></div><div id="rB"><section class="card">' + skel(5) + '</section></div>';
    recData().then(function () { if (st.page === 'rec') recPaint(); }, function () { if (st.page === 'rec') $('#rB').innerHTML = '<section class="card"><p class="empty">매출 자료를 열지 못했습니다. 로그아웃했다가 다시 로그인해 보세요.</p></section>'; });
  }
  function recSend(store, items, msg, btn) {
    if (btn) btn.disabled = true;
    api('recSave', { store: store, items: items }).then(function (r) { if (btn) btn.disabled = false; if (!r.ok) { if (!told(r)) toast(oldServer(r)); return; } st.home.rec = { list: r.list }; if ($('#dlg').open) closeDlg(); if (st.page === 'rec') recPaint(); toast(msg); });
  }
  function recEvHtml(E, A) {
    return '<ul class="wl">' + E.map(function (e, i) {
      return '<li class="wr"><div class="wm"><div class="wt"><i class="chp c-s">' + ico('chart') + (e.k === 'm' ? '월매출' : '일매출') + ' 경신</i>' + (A ? '<b>' + esc(e.store) + '</b>' : '') + '</div><div class="rcv"><strong>' + won0(e.amt) + '</strong><span>' + rDay(e.day) + (e.k === 'd' ? ' (' + '일월화수목금토'.charAt(new Date(e.day + 'T00:00:00Z').getUTCDay()) + ')' : '') + '</span></div><div class="wx"><span>기존 ' + won0(e.p.amt) + '</span><span>' + rDay(e.p.day) + '</span></div>' + (e.int ? '<div class="wx"><span>매장 ' + won0(e.amt - e.int) + '</span><span>재고통합 ' + won0(e.int) + ' (추정)</span></div>' : '') + (A ? '' : '<label class="fld rca">실제 금액 (다르면 고쳐 주세요)<input data-rcm="' + i + '" inputmode="numeric" maxlength="14" value="' + e.amt.toLocaleString('ko-KR') + '"></label>') + '</div>' +
        (A ? '' : '<div class="wa"><button class="btn" data-rcp="' + i + '">' + ico('copy') + '시트에 적을 줄 복사</button></div>') + '</li>';
    }).join('') + '</ul>';
  }
  function recLine(e) { var end = function (k, d) { return k === 'm' ? monEnd(d) : d; }; return [e.store, e.x.open || '', e.x.renew || '', end(e.k, e.p.day), e.p.amt.toLocaleString('ko-KR'), end(e.k, e.day), e.amt.toLocaleString('ko-KR')].join('\t'); }
  function recPaint() {
    var B = $('#rB'), A = isAdmin(), L = st.home.rec.list, E = recEvAll(), D = st.recD, u = safeUrl(st.home.recUrl), xl = (/\/spreadsheets\/d\/([\w-]{20,})/.exec(u) || [])[1], sheet = u ? '<a class="link" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">경신 내역 시트 열기 ›</a>' : '';
    if (xl) xl = 'https://docs.google.com/spreadsheets/d/' + xl + '/export?format=xlsx';
    var foot = '<details class="card wrule"><summary>경신 기준</summary><ul class="endu"><li>일매출: 백만 원 자리가 올라가야 합니다 (예: 886만 → 938만). 오픈·리뉴얼 뒤 3개월이 지난 매장</li><li>월매출: 억 원 자리가 올라가야 합니다 (예: 2.8억 → 3.1억). 오픈·리뉴얼 뒤 1년이 지난 매장</li><li>매장매출과 재고통합을 더한 금액으로 봅니다</li><li>리뉴얼한 매장도 처음 문을 연 때부터의 최고 매출과 비교합니다</li></ul></details><p class="sm mut fxf">' + rDay(D.asof) + '까지의 매출 자료와 비교했습니다. 자료는 매주 바뀝니다.</p>';
    if (A) {
      var need = L.filter(recNeed);
      B.innerHTML = '<section class="card"><h2>' + ico('chart') + '최고 매출을 넘긴 매장 <span class="cnt">' + E.length + '</span><span class="rcdl">' + (xl ? '<a class="btn sm" href="' + esc(xl) + '" target="_blank" rel="noopener noreferrer">' + ico('down') + '경신 내역 엑셀로 받기</a>' : '') + sheet + '</span></h2>' + (xl ? '<p class="sm mut">매장이 허브에서 낸 경신은 경신 내역 시트에 바로 들어갑니다. 월초에 엑셀로 받아 본사에 내면 됩니다.</p>' : '') + (E.length ? recEvHtml(E, true) : '<p class="empty">새로 넘긴 매장이 없습니다.</p>') + '</section>' +
        '<section class="card"><h2>' + ico('list') + '매장별 최고 매출' + (need.length ? ' <span class="chp c-y">확인 안 한 매장 ' + need.length + '곳</span><button class="btn sm" id="rNm" style="margin-left:auto">' + ico('copy') + '이름 복사</button>' : '') + '</h2><div class="rct"><table><thead><tr><th>매장</th><th>최고 일매출</th><th>최고 월매출</th><th></th></tr></thead><tbody>' + L.map(function (x, i) {
          var c = function (k) { var r = recCalc(x, k); return r.need ? '<i class="chp c-y">확인 전</i>' : r.now ? '<b>' + won0(r.now.amt) + '</b><small>' + rDay(r.now.day) + '</small>' : '<small>자료 없음</small>'; }; return '<tr><td>' + esc(x.store) + '</td><td>' + c('d') + '</td><td>' + c('m') + '</td><td><button class="btn sm" data-red="' + i + '" aria-label="' + esc(x.store) + ' 고치기">고치기</button></td></tr>'; }).join('') + '</tbody></table></div></section>' + foot;
      if ($('#rNm')) $('#rNm').onclick = function () { copyText(need.map(function (x) { return x.store; }).join(', '), '매장 이름을 복사했습니다.'); };
      B.querySelectorAll('[data-red]').forEach(function (b) { b.onclick = function () { recDlg(L[+b.dataset.red]); }; }); return;
    }
    var x = L[0]; if (!x || !D.s[x.store]) { B.innerHTML = '<section class="card"><p class="empty">우리 매장 매출 자료가 아직 없습니다.</p></section>'; return; }
    var cd = recCalc(x, 'd'), cm = recCalc(x, 'm'), need2 = cd.need || cm.need, box = function (k, r) { return '<div class="rcb"><span>최고 ' + RNM[k] + '</span>' + (r.now ? '<b>' + won0(r.now.amt) + '</b><small>' + rDay(r.now.day) + '</small><p>다음 경신은 <strong>' + won0((Math.floor(r.now.amt / RU[k]) + 1) * RU[k]) + '</strong>부터</p>' : '<small>아직 기록이 없습니다</small>') + '</div>'; };
    B.innerHTML = (E.length ? '<section class="card" id="rRep"><h2>' + ico('chart') + '최고 매출을 넘겼습니다 <span class="cnt">' + E.length + '</span></h2><p class="sm mut rci">금액을 확인하고 근무 인원을 적은 뒤 내면 <b>경신 내역 시트에 바로 들어갑니다.</b> 시트에 따로 적지 않아도 됩니다.</p>' + recRepHtml(x, E) + '</section>' : '') +
      (need2 ? '<section class="card" id="rF"></section>' : '<section class="card"><h2>' + ico('store') + '우리 매장 기록<button class="btn sm" id="rEd" style="margin-left:auto">고치기</button></h2><div class="rcg">' + box('d', cd) + box('m', cm) + '</div></section>') + foot;
    if (E.length) recRepBind(x, E);
    if ($('#rEd')) $('#rEd').onclick = function () { recDlg(x); }; if (need2) recForm($('#rF'), x);
  }
  /* ---------- 매출 경신 허브에서 적기 (2027-01-01): 금액 확인 + 근무 인원 명단 → 서버가 경신 내역 시트(본사 양식)에 바로 적음 ---------- */
  var REC_JOBS = ['점장', '부점장', '매니저', '판매사원(정규직1)', '판매사원(정규직0)'], RP = null;
  function recPrev(E, i) { var e = E[i], pi = -1; E.forEach(function (z, j) { if (j < i && z.k === e.k) pi = j; }); return pi < 0 ? e.p : { day: E[pi].day, amt: null, pi: pi }; }
  function recPplHtml(E, i) {
    var L = RP[i], e = E[i];
    return '<div class="rcph"><b>' + (e.k === 'm' ? '그달' : '그날') + ' 근무 인원</b><span class="cnt">' + L.length + '명</span></div><p class="sm mut">사번·이름·직책을 적고, 상금을 받을 점장(KM은 부점장)을 고릅니다.</p>' +
      '<div class="rcpt"><div class="rcpr h" aria-hidden="true"><span>사번</span><span>이름</span><span>직책</span><span>지급대상</span><i></i></div>' + L.map(function (p, j) {
        var a = ' data-pi="' + i + '" data-pj="' + j + '"';
        return '<div class="rcpr"><label class="cdc"><span class="cdcl">사번</span><input' + a + ' data-f="no" inputmode="numeric" maxlength="7" placeholder="사번 7자리" value="' + esc(p.no) + '" aria-label="' + (j + 1) + '번째 사번"></label>' +
          '<label class="cdc"><span class="cdcl">이름</span><input' + a + ' data-f="name" maxlength="20" placeholder="이름" value="' + esc(p.name) + '" aria-label="' + (j + 1) + '번째 이름"></label>' +
          '<label class="cdc"><span class="cdcl">직책</span><input' + a + ' data-f="job" list="rcJobs" maxlength="30" placeholder="직책" value="' + esc(p.job) + '" aria-label="' + (j + 1) + '번째 직책"></label>' +
          '<label class="rcbo"><input type="radio" name="rcb' + i + '"' + a + ' data-f="boss"' + (p.boss ? ' checked' : '') + '><span>지급대상</span></label>' +
          '<button type="button" class="cdx" data-pdel="' + i + '" data-pj="' + j + '" aria-label="' + (j + 1) + '번째 사람 지우기">' + ico('trash') + '</button></div>';
      }).join('') + '</div><div class="rcpa"><button type="button" class="btn sm" data-padd="' + i + '">' + ico('plus') + '사람 추가</button>' + (i ? '<button type="button" class="btn sm" data-pcopy="' + i + '">' + ico('copy') + '위 명단과 같게</button>' : '') + '</div>';
  }
  function recRepHtml(x, E) {
    var base = (x.ppl && x.ppl.length ? x.ppl : [{ no: '', name: '', job: '점장', boss: true }]);
    RP = E.map(function () { return base.map(function (p) { return { no: String(p.no || ''), name: String(p.name || ''), job: String(p.job || ''), boss: !!p.boss }; }); });
    return '<datalist id="rcJobs">' + REC_JOBS.map(function (j) { return '<option value="' + j + '">'; }).join('') + '</datalist><ul class="wl rcl">' + E.map(function (e, i) {
      var p = recPrev(E, i);
      return '<li class="wr rce"><div class="wm"><div class="wt"><i class="chp c-s">' + ico('chart') + (e.k === 'm' ? '월매출' : '일매출') + ' 경신</i></div><div class="rcv"><strong>' + won0(e.amt) + '</strong><span>' + rDay(e.day) + (e.k === 'd' ? ' (' + '일월화수목금토'.charAt(new Date(e.day + 'T00:00:00Z').getUTCDay()) + ')' : '') + '</span></div><div class="wx"><span>기존 ' + (p.pi != null ? '바로 위 경신' : won0(p.amt)) + '</span><span>' + rDay(p.day) + '</span></div>' + (e.int ? '<div class="wx"><span>매장 ' + won0(e.amt - e.int) + '</span><span>재고통합 ' + won0(e.int) + ' (추정)</span></div>' : '') +
        '<label class="fld rca">실제 금액 (ARS 금액과 다르면 고쳐 주세요)<input data-rcm="' + i + '" inputmode="numeric" maxlength="14" value="' + e.amt.toLocaleString('ko-KR') + '"></label><div class="rcp" data-rcpl="' + i + '">' + recPplHtml(E, i) + '</div></div></li>';
    }).join('') + '</ul><p class="err" id="rErr" role="alert"></p><div class="wgo"><button class="btn pri" id="rOk">' + ico('send') + '경신 내역 시트에 내기</button></div>';
  }
  function recRepBind(x, E) {
    var B = $('#rRep'), amtOf = function (i) { return Number(B.querySelector('[data-rcm="' + i + '"]').value.replace(/\D/g, '')) || 0; };
    B.querySelectorAll('[data-rcm]').forEach(function (a) { a.addEventListener('input', function () { var n = Number(a.value.replace(/\D/g, '')); a.value = n ? n.toLocaleString('ko-KR') : ''; }); });
    var redraw = function (i, focusLast) { var w = B.querySelector('[data-rcpl="' + i + '"]'); w.innerHTML = recPplHtml(E, i); bindP(w); if (focusLast) { var r = w.querySelectorAll('.rcpr:not(.h)'); if (r.length) r[r.length - 1].querySelector('input').focus(); } };
    var bindP = function (w) {
      w.querySelectorAll('[data-f]').forEach(function (el) {
        var i = +el.dataset.pi, j = +el.dataset.pj;
        if (el.dataset.f === 'boss') el.onchange = function () { RP[i].forEach(function (p, k) { p.boss = k === j; }); };
        else el.oninput = function () { if (el.dataset.f === 'no') el.value = el.value.replace(/\D/g, ''); RP[i][j][el.dataset.f] = el.value; };
      });
      w.querySelectorAll('[data-pdel]').forEach(function (b) { b.onclick = function () { var i = +b.dataset.pdel, j = +b.dataset.pj, r = RP[i].splice(j, 1)[0]; if (!RP[i].length) RP[i].push({ no: '', name: '', job: '', boss: true }); else if (r.boss) RP[i][0].boss = true; redraw(i); if ((r.no + r.name).trim()) toastUndo('한 사람을 지웠습니다.', function (z, end) { RP[i].splice(j, 0, r); if (r.boss) RP[i].forEach(function (p) { p.boss = p === r; }); end(); if (document.body.contains(w)) redraw(i); }); }; });
      w.querySelectorAll('[data-padd]').forEach(function (b) { b.onclick = function () { var i = +b.dataset.padd; RP[i].push({ no: '', name: '', job: '', boss: !RP[i].length }); redraw(i, true); }; });
      w.querySelectorAll('[data-pcopy]').forEach(function (b) { b.onclick = function () { var i = +b.dataset.pcopy; RP[i] = RP[i - 1].map(function (p) { return Object.assign({}, p); }); redraw(i); toast('위 명단을 그대로 가져왔습니다.'); }; });
    };
    B.querySelectorAll('[data-rcpl]').forEach(bindP);
    $('#rOk').onclick = function () {
      var er = $('#rErr'), bad = '', items = E.map(function (e, i) {
        var p = recPrev(E, i), a = amtOf(i), L = RP[i].map(function (z) { return { no: z.no.trim(), name: z.name.replace(/\s+/g, ' ').trim(), job: z.job.trim(), boss: !!z.boss }; }).filter(function (z) { return z.no || z.name || z.job; }), nm = (E.length > 1 ? (e.k === 'm' ? '월매출 ' : '일매출 ') + rDay(e.day) + ': ' : '');
        if (!bad && !a) bad = nm + '실제 금액을 적어 주세요.';
        if (!bad && !L.length) bad = nm + '근무 인원을 한 명 이상 적어 주세요.';
        L.forEach(function (z) { if (bad) return; if (!/^\d{6,7}$/.test(z.no)) bad = nm + (z.name || '이름 없는 줄') + '의 사번은 숫자 7자리입니다.'; else if (!z.name) bad = nm + z.no + '의 이름을 적어 주세요.'; else if (!z.job) bad = nm + z.name + '의 직책을 적어 주세요.'; });
        if (!bad && L.filter(function (z) { return z.boss; }).length !== 1) bad = nm + '지급대상(점장)을 한 명 골라 주세요.';
        return { k: e.k, day: e.day, amt: a, pday: p.day, pamt: p.pi != null ? amtOf(p.pi) : p.amt, people: L };
      });
      if (bad) { er.textContent = bad; er.scrollIntoView({ block: 'center' }); return; } er.textContent = '';
      var b = $('#rOk'), h0 = b.innerHTML; b.disabled = true; b.textContent = '시트에 적는 중…';
      api('recReport', { store: x.store, items: items }).then(function (r) {
        b.disabled = false; b.innerHTML = h0; if (!r.ok) { if (!told(r)) er.textContent = oldServer(r); return; }
        st.home.rec = { list: r.list }; if (st.page === 'rec') recPaint(); toast(r.dup ? '이미 시트에 적힌 경신이라 시트는 그대로 두었습니다.' : '경신 내역 시트에 적었습니다. 홈 알림이 사라집니다.');
      });
    };
  }
  function recDlg(x) { openDlg(x.store + ' 최고 매출', '<div id="rDF"></div>', false); recForm($('#rDF'), x, true); }
  function recForm(W, x, dlg) {
    var q = st.recD.s[x.store], id = dlg ? 'd' : 'f', T = { d: recTop(q, 'd'), m: recTop(q, 'm') }, y0 = st.recD.d0.slice(0, 4);
    var part = function (k) {
      var t = T[k], e = x[k], older = e && (!t || e.day !== t.day || e.amt !== t.amt), v = older ? e : t;
      return '<fieldset class="rcf" data-k="' + k + '"><legend>최고 ' + RNM[k] + '</legend>' + (t ? '<p>' + y0 + '년부터 자료에서 가장 높은 ' + (k === 'm' ? '달은' : '날은') + ' <b>' + rDay(t.day) + ', ' + won0(t.amt) + '</b>입니다.' + (t.int ? ' (재고통합 ' + won0(t.int) + (k === 'd' ? ' 추정' : '') + ' 포함)' : '') + '</p>' : '') +
        '<label class="ro"><input type="radio" name="rc' + k + id + '" value="0"' + (!older && t ? ' checked' : '') + (t ? '' : ' disabled') + '><span>이 기록이 가장 높습니다</span></label><label class="ro"><input type="radio" name="rc' + k + id + '" value="1"' + (older || !t ? ' checked' : '') + '><span>금액이 다르거나, ' + (+y0 - 1) + '년까지 중에 더 높은 ' + (k === 'm' ? '달이' : '날이') + ' 있습니다</span></label>' +
        '<div class="row2" hidden><label class="fld">' + (k === 'm' ? '달<input type="month" data-rd max="' + st.recD.asof.slice(0, 7) + '"' : '날짜<input type="date" data-rd max="' + st.recD.asof + '"') + ' value="' + (v ? esc(v.day) : '') + '"></label><label class="fld">금액(원)<input data-ra inputmode="numeric" maxlength="14" placeholder="' + (k === 'm' ? '310,000,000' : '9,388,100') + '" value="' + (v ? v.amt.toLocaleString('ko-KR') : '') + '"></label></div></fieldset>';
    };
    W.innerHTML = (dlg ? '' : '<h2>' + ico('edit') + '우리 매장 최고 매출 확인</h2><p class="sm mut" style="margin:0 0 10px">한 번만 하면 됩니다. 다음부터는 매출 자료가 바뀔 때 허브가 비교해서 알려 줍니다.</p>') + '<form class="wf" novalidate>' + part('d') + part('m') + '<p class="err" role="alert"></p><div class="wfb">' + (dlg ? '<button type="button" class="btn" data-wx>취소</button>' : '') + '<button class="btn pri" type="submit">' + ico('check') + '저장</button></div></form>';
    var F = W.querySelectorAll('.rcf'), on = function (f) { return f.querySelector('input[value="1"]').checked; }, sync = function () { F.forEach(function (f) { f.querySelector('.row2').hidden = !on(f); }); }; sync();
    F.forEach(function (f) { f.addEventListener('change', sync); var a = f.querySelector('[data-ra]'); a.addEventListener('input', function () { var n = Number(a.value.replace(/\D/g, '')); a.value = n ? n.toLocaleString('ko-KR') : ''; }); });
    var er = W.querySelector('.err'); if (dlg) W.querySelector('[data-wx]').onclick = function () { closeDlg(); };
    W.querySelector('form').onsubmit = function (ev) {
      ev.preventDefault(); er.textContent = ''; var it = [], bad = null;
      F.forEach(function (f) {
        var k = f.dataset.k, t = T[k]; if (bad) return; if (!on(f)) { it.push({ k: k, day: t.day, amt: t.amt }); return; }
        var d = f.querySelector('[data-rd]').value, a = Number(f.querySelector('[data-ra]').value.replace(/\D/g, '')), nm = '최고 ' + RNM[k] + ': ';
        if (!d) bad = [f, nm + (k === 'm' ? '달을' : '날짜를') + ' 골라 주세요.']; else if (!a) bad = [f, nm + '금액을 적어 주세요.']; else if (t && a < t.amt * (d >= st.recD.d0.slice(0, d.length) ? 0.9 : 1)) bad = [f, nm + '자료의 ' + won0(t.amt) + '보다 낮습니다. 날짜와 금액을 확인하거나 「이 기록이 가장 높습니다」를 골라 주세요.'];
        else it.push({ k: k, day: d, amt: a });
      });
      if (bad) { er.textContent = bad[1]; bad[0].querySelector('[data-rd]').focus(); return; }
      recSend(x.store, it, '최고 매출을 저장했습니다.', W.querySelector('[type=submit]'));
    };
  }

  /* ---------- 우리 매장 수선 현황 (2026-12-29) ----------
     수선처 시트를 읽기만 함. 매장이 할 일은 수선비가 나왔을 때 진행·반송을 고르는 것 하나 → 시트의 그 칸을 바로 열어 줌 */
  var FX = { ask: ['답 필요', 'c-r', 'alert'], pre: ['입고 전', '', 'clock'], wait: ['입고 · 판정 대기', 'c-s', 'clock'], work: ['수선 중', 'c-s', 'wrench'], back: ['반송 준비', 'c-y', 'swap'], ship: ['출고 대기', 'c-gn', 'send'], out: ['수선 출고', 'c-ok', 'check'], ret: ['반송 출고', 'c-y', 'swap'], rej: ['접수 반려', 'c-y', 'alert'] };
  function fixAsk() { return st.fix && st.fix.acc === st.home.account ? st.fix.rows.filter(function (o) { return o.k === 'ask'; }).length : 0; }
  function fixIn(r) { r.acc = st.home.account; st.fix = r; st.fixAt = Date.now(); }
  function fixHome() {   // 매장 홈: 수선 시트는 느려서 홈을 먼저 그리고 뒤에서 확인. 답할 것이 있을 때만 한 줄
    if (!st.home.fix || Date.now() - (st.fixAt || 0) < 6e5) return; st.fixAt = Date.now(); var was = fixAsk();
    api('fixGet', {}).then(function (r) { if (!r.ok || !st.home) return; fixIn(r); if (st.page === 'home' && fixAsk() !== was) { var y = window.scrollY; drawHome(); window.scrollTo(0, y); } });
  }
  function drawFix() {
    $$('#sbnav [data-p="tools"], #mbar [data-p="tools"]').forEach(function (b) { b.classList.add('on'); });
    var A = isAdmin(), n = A ? '매장 수선 현황' : '우리 매장 수선 현황';
    $('#page').innerHTML = '<div class="ph"><div><div class="crumb"><a href="#ops">매장 운영</a><span>›</span>' + n + '</div><h1>' + n + phs('수선처(리더스코리아) 시트를 읽어서 보여 줍니다. 접수는 지금처럼 구글 폼으로 합니다') + '</h1></div><div class="pha"><button class="btn" id="fxRe">' + ico('swap') + '새로 읽기</button></div></div><div id="fB"><section class="card">' + skel(5) + '</section></div>';
    $('#fxRe').onclick = function () { fixGo(true); }; fixGo(false);
  }
  function fixGo(fresh) {
    var b = $('#fxRe'); if (b) b.disabled = true;
    api('fixGet', { fresh: fresh ? 1 : 0 }).then(function (r) {
      if (r.ok) fixIn(r); if (st.page !== 'fix') return; if (b) b.disabled = false;
      if (!r.ok) { if (!told(r)) { if (fresh && $('#fB .fxl')) toast(r.err); else $('#fB').innerHTML = '<section class="card"><p class="empty">' + esc(oldServer(r)) + '</p></section>'; } return; }
      fixPaint(r); if (fresh) toast('새로 읽었습니다.');
    });
  }
  function fixRow(o, r) {
    var A = isAdmin(), f = FX[o.k] || FX.wait, d = function (x) { return Math.round((new Date(r.today) - new Date(x)) / 864e5); }, end = o.k === 'out' || o.k === 'ret', w = '';
    if (o.k === 'pre' && d(o.day) >= 10) w = '접수한 지 ' + d(o.day) + '일인데 입고 기록이 없습니다. 보냈는지 확인해 주세요.';
    else if (['wait', 'work', 'back', 'ship'].indexOf(o.k) >= 0 && o.in && d(o.in) >= 14) w = '입고한 지 ' + d(o.in) + '일 됐습니다. 수선처에 확인해 보세요.';
    var job = o.fix || o.want;
    return '<li class="wr' + (o.k === 'ask' ? ' ask' : '') + '"><div class="wm"><div class="wt"><i class="chp ' + f[1] + '">' + ico(f[2]) + f[0] + (end ? ' ' + md(o.out) : '') + '</i><b>' + esc(o.no) + '</b>' + (A ? '<em>' + esc(o.store) + '</em>' : '') + '</div>' +
      '<div class="wp">' + esc(o.b + ' ' + o.s) + ' <span>' + esc(o.z) + '</span></div>' +
      (job || o.cost ? '<div class="wp">' + (o.cost ? '<strong>수선비 ' + esc(/^[\d,]+$/.test(o.cost) ? won0(o.cost.replace(/,/g, '')) : o.cost) + '</strong>' : '') + (job ? (o.cost ? ' ' : '') + '<span>' + esc(job) + '</span>' : '') + '</div>' : '') +
      '<div class="wx"><span>접수 ' + md(o.day) + '</span>' + (o.in ? '<span>입고 ' + md(o.in) + '</span>' : '') + (o.ans ? '<span>매장 답: ' + esc(o.ans.replace('요청', '')) + '</span>' : '') + '</div>' +
      (o.memo ? '<p class="ww mm"><span>수선처: ' + esc(o.memo) + '</span></p>' : '') + (w ? '<p class="ww">' + ico('alert') + '<span>' + w + '</span></p>' : '') + '</div>' +
      (o.k === 'ask' ? '<div class="wa"><a class="btn sm' + (A ? '' : ' pri') + '" data-fxgo target="_blank" rel="noopener noreferrer" href="' + esc(r.url + '#gid=' + o.gid + '&range=' + o.col + o.row) + '">' + (A ? '시트에서 보기' : '시트에서 답하기') + '</a></div>' : '') + '</li>';
  }
  function fixPaint(r) {
    var B = $('#fB'), P = function (L) { return '<ul class="wl fxl">' + L.map(function (o) { return fixRow(o, r); }).join('') + '</ul>'; }, G = function (ks) { return r.rows.filter(function (o) { return ks.indexOf(o.k) >= 0; }); };
    var a = G(['ask']), g = G(['pre', 'wait', 'work', 'back', 'ship']), e = G(['out', 'ret', 'rej']), top = e.slice(0, 5), more = e.slice(5);
    B.innerHTML = (a.length ? '<section class="card fxa"><h2>' + ico('alert') + '매장 답이 필요한 수선 <span class="cnt">' + a.length + '</span></h2><p class="sm mut" style="margin:0 0 8px">고객에게 수선비를 안내한 뒤, 시트의 「진행여부」 칸에서 진행요청이나 반송요청을 골라 주세요. 답이 없으면 수선하지 않고 돌아올 수 있습니다.</p>' + P(a) + '</section>' : '') +
      '<section class="card"><h2>' + ico('wrench') + '진행 중 <span class="cnt">' + g.length + '</span></h2>' + (g.length ? P(g) : '<p class="empty">진행 중인 수선이 없습니다.</p>') + '</section>' +
      '<section class="card"><h2>' + ico('check') + '끝난 수선 <span class="mut sm">최근 4개월</span></h2>' + (e.length ? P(top) + (more.length ? '<details class="fxm"><summary>' + more.length + '건 더 보기</summary>' + P(more) + '</details>' : '') : '<p class="empty">최근 4개월 동안 끝난 수선이 없습니다.</p>') + '</section>' +
      '<p class="sm mut fxf">' + esc(r.at.slice(5).replace('-', '/')) + ' 기준 · 10분마다 새로 읽습니다. 매장명을 다르게 적은 접수는 안 보일 수 있습니다. <a class="link" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">수선 시트 열기 ›</a></p>';
    B.querySelectorAll('[data-fxgo]').forEach(function (x) { x.addEventListener('click', function () { st.fxWait = 1; }); });
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden || !st.fxWait) return; st.fxWait = 0; if (st.page === 'fix') fixGo(true); });   // 시트에서 답하고 돌아오면 저절로 새로 읽음

  /* ---------- 의류 구매 대장 (2026-12-29) ----------
     매장: 구매를 적음 → 지역장: 확인하고 「본사 시트에 넣기」 → 본사 시트 다음 빈 줄에 들어감. 규정 안내는 표시만 하고 막지 않음 */
  var WD = null, wEd = null;   // WD: 서버 자료, wEd: 고치는 건 ID
  function drawWear() {
    $$('#sbnav [data-p="sched"], #mbar [data-p="sched"]').forEach(function (b) { b.classList.add('on'); });
    var A = isAdmin(); $('#page').innerHTML = '<div class="ph"><div><div class="crumb"><a href="#sched">할 일</a><span>›</span>의류 구매 대장</div><h1>의류 구매 대장' + phs(A ? '매장이 적은 구매를 확인하고 본사 시트에 한 번에 넣습니다' : '직원이 산 의류를 적으면 지역장이 확인하고 본사에 냅니다') + '</h1></div>' + (A ? '<div class="pha"><button class="btn" id="wAdd">' + ico('plus') + '대신 적기</button></div>' : '') + '</div><div id="wB">' + '<section class="card">' + skel(5) + '</section></div>';
    if (A) $('#wAdd').onclick = function () { wearDlg(null); };
    api('wearGet', {}).then(function (r) { if (st.page !== 'wear') return; if (!r.ok) { if (!told(r)) $('#wB').innerHTML = '<section class="card"><p class="empty">' + esc(oldServer(r)) + '</p></section>'; return; } wPaint(r); });
  }
  function wPaint(r) {
    WD = r; if (st.home.wear) st.home.wear.n = r.open.filter(function (o) { return o.st === (isAdmin() ? '확인전' : '돌려보냄'); }).length;
    var B = $('#wB'); if (!B || st.page !== 'wear') return;
    B.innerHTML = (r.err ? '<div class="hb-alert y">' + ico('info') + '<span>' + esc(r.err) + '</span></div>' : '') + (isAdmin() ? wAdmin(r) : wStore(r));
    if (!isAdmin()) wearForm($('#wF'), null);
    B.querySelectorAll('[data-wed]').forEach(function (b) { b.onclick = function () { wearDlg(r.open.filter(function (o) { return o.id === b.dataset.wed; })[0]); }; });
    B.querySelectorAll('[data-wdel]').forEach(function (b) { b.onclick = function () { var o = r.open.filter(function (x) { return x.id === b.dataset.wdel; })[0]; if (!confirm(o.name + '님 구매를 지울까요?')) return; api('wearDel', { id: o.id }).then(function (x) { if (!x.ok) { if (!told(x)) toast(x.err); return; } wPaint(x); toast('지웠습니다.'); }); }; });
    B.querySelectorAll('[data-wbk]').forEach(function (b) { b.onclick = function () { var o = r.open.filter(function (x) { return x.id === b.dataset.wbk; })[0], w = prompt(o.store + '에 돌려보내는 까닭을 적어 주세요.', o.w[0] || ''); if (!w || !w.trim()) return; api('wearBack', { id: o.id, why: w }).then(function (x) { if (!x.ok) { if (!told(x)) toast(x.err); return; } wPaint(x); toast('매장에 돌려보냈습니다. 매장 홈에 알림이 뜹니다.'); }); }; });
    var ck = B.querySelectorAll('[data-wck]'), go2 = $('#wPush'); if (!go2) return;
    var cnt = function () { var n = Array.prototype.filter.call(ck, function (c) { return c.checked; }).length; go2.disabled = !n; go2.innerHTML = ico('send') + '본사 시트에 ' + n + '건 넣기'; }; ck.forEach(function (c) { c.onchange = cnt; }); cnt();
    go2.onclick = function () {
      var ids = Array.prototype.filter.call(ck, function (c) { return c.checked; }).map(function (c) { return c.dataset.wck; }); if (!confirm('본사 시트 대경지역 탭에 ' + ids.length + '건을 넣을까요?\n넣은 뒤에는 허브에서 고칠 수 없습니다.')) return;
      go2.disabled = true; go2.textContent = '넣는 중…';
      api('wearPush', { ids: ids }).then(function (x) {
        if (!x.ok) { cnt(); if (!told(x)) toast(x.err); return; } wPaint(x);
        var ok = x.res.filter(function (z) { return z.ok; }), bad = x.res.filter(function (z) { return !z.ok; }), nt = ok.filter(function (z) { return z.note || z.dup; });
        if (!bad.length && !nt.length) { toast('본사 시트에 ' + ok.length + '건을 넣었습니다. (' + ok[0].row + (ok.length > 1 ? '~' + ok[ok.length - 1].row : '') + '행)'); return; }
        openDlg('넣은 결과', '<p><b>' + ok.length + '건을 넣었습니다.</b></p>' + (bad.length ? '<p class="err">넣지 못한 ' + bad.length + '건</p><ul class="endu">' + bad.map(function (z) { return '<li>' + esc(z.store + ' ' + z.name) + ': ' + esc(z.err) + '</li>'; }).join('') + '</ul>' : '') + (nt.length ? '<p class="sm"><b>확인할 것</b></p><ul class="endu">' + nt.map(function (z) { return '<li>' + z.row + '행 ' + esc(z.name) + ': ' + (z.dup ? '본사 시트에 이미 있어 새로 적지 않았습니다' : esc(z.note)) + '</li>'; }).join('') + '</ul>' : ''));
      });
    };
  }
  function won0(n) { return n ? Number(n).toLocaleString('ko-KR') + '원' : ''; }
  function wRow(o, A) {
    var p = o.prod, back = o.st === '돌려보냄', done = o.st === '넣음';
    return '<li class="wr' + (back ? ' bk' : '') + '">' + (A && !done ? (back ? '<span class="wck0"></span>' : '<input type="checkbox" class="wck" data-wck="' + esc(o.id) + '"' + (o.w.length ? '' : ' checked') + ' aria-label="' + esc(o.name) + ' 고르기">') : '') +
      '<div class="wm"><div class="wt"><b>' + esc(o.name) + '</b><span>' + esc(o.no) + '</span>' + (A ? '<em>' + esc(o.store) + '</em>' : '') + (done ? '<i class="chp c-ok">' + ico('check') + '본사 ' + esc(o.row) + '행</i>' : back ? '<i class="chp c-r">돌려보냄</i>' : A ? '' : '<i class="chp">지역장 확인 전</i>') + '</div>' +
      '<div class="wp">' + (p ? esc((p.b + ' ' + p.n).trim()) + ' <span>' + (p.man ? '직접 적음 · 입고 ' + md(p.d) : esc(p.s + ' / ' + p.c)) + '</span>' : '<span>상품 정보 없음</span>') + '</div><div class="wx"><span>' + esc(o.code) + '</span><span>' + esc(o.kind + ' ' + o.size) + '</span><span>구매 ' + md(o.day) + '</span>' + (p && p.p ? '<span>결제 ' + won0(Math.round(p.p / 2)) + '</span>' : '') + '</div>' +
      (back && o.why ? '<p class="ww rd">' + ico('alert') + '<span>지역장: ' + esc(o.why) + '</span></p>' : '') + ((o.w || []).map(function (w) { return '<p class="ww">' + ico('info') + '<span>' + esc(w) + '</span></p>'; }).join('')) + '</div>' +
      (done ? '' : '<div class="wa"><button class="btn sm' + (back && !A ? ' pri' : '') + '" data-wed="' + esc(o.id) + '">' + (back && !A ? ico('edit') + '고쳐서 다시 내기' : '고치기') + '</button>' + (A ? (back ? '' : '<button class="btn sm" data-wbk="' + esc(o.id) + '">돌려보내기</button>') : '') + '<button class="btn sm" data-wdel="' + esc(o.id) + '" aria-label="' + esc(o.name) + ' 구매 지우기">' + ico('trash') + '</button></div>') + '</li>';
  }
  function wAdmin(r) {
    var P = r.open.filter(function (o) { return o.st === '확인전'; }), K = r.open.filter(function (o) { return o.st === '돌려보냄'; }), warn = P.filter(function (o) { return o.w.length; }).length;
    return '<section class="card"><h2>' + ico('hglass') + '확인할 구매 <span class="cnt">' + P.length + '</span></h2>' + (P.length ? (warn ? '<p class="sm mut" style="margin:0 0 8px">확인할 점이 있는 ' + warn + '건은 체크를 풀어 두었습니다. 괜찮으면 체크하고 넣어 주세요.</p>' : '') + '<ul class="wl">' + P.map(function (o) { return wRow(o, true); }).join('') + '</ul><div class="wgo"><button class="btn pri" id="wPush"></button></div>' : '<p class="empty">새로 적은 구매가 없습니다.</p>') + '</section>' +
      (K.length ? '<section class="card"><h2>' + ico('swap') + '매장에 돌려보낸 것 <span class="cnt">' + K.length + '</span></h2><ul class="wl">' + K.map(function (o) { return wRow(o, true); }).join('') + '</ul></section>' : '') +
      '<section class="card"><h2>' + ico('check') + '본사 시트에 넣은 것 <span class="mut sm">최근 20건</span><a class="link" style="margin-left:auto" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">본사 시트 열기 ›</a></h2>' + (r.done.length ? '<ul class="wl">' + r.done.map(function (o) { return wRow(o, true); }).join('') + '</ul>' : '<p class="empty">아직 없습니다.</p>') + '</section>';
  }
  function wStore(r) {   // 2027-01-01: 고칠 것(돌려받은 것)을 맨 위에, 목록은 상태별로 나눔
    var bk = r.open.filter(function (o) { return o.st === '돌려보냄'; }), wt = r.open.filter(function (o) { return o.st !== '돌려보냄'; });
    var grp = function (t, L) { return L.length ? '<div class="wgp"><h3>' + t + ' <span class="cnt">' + L.length + '</span></h3><ul class="wl">' + L.map(function (o) { return wRow(o, false); }).join('') + '</ul></div>' : ''; };
    return (bk.length ? '<section class="card wbk"><h2>' + ico('alert') + '지역장이 돌려보낸 구매 <span class="cnt">' + bk.length + '</span></h2><p class="sm mut">까닭을 보고 「고치기」를 눌러 다시 내 주세요.</p><ul class="wl">' + bk.map(function (o) { return wRow(o, false); }).join('') + '</ul></section>' : '') +
      '<div class="wg"><section class="card" id="wF"></section><section class="card"><h2>' + ico('clist') + '우리 매장 구매</h2>' + (wt.length + r.done.length ? grp('지역장 확인 전', wt) + grp('본사 시트에 들어감', r.done) : '<p class="empty">아직 적은 구매가 없습니다.</p>') + '</section></div>';
  }
  function wearDlg(o) { openDlg(o ? '구매 고치기' : '구매 대신 적기', '<div id="wDF"></div>', false); wearForm($('#wDF'), o, true); }
  function wearForm(W, o, dlg) {
    var A = isAdmin(), x = o || { store: A ? '' : st.home.account, name: '', no: '', code: '', size: '', kind: '', day: st.home.today }, prod = o ? o.prod : null, asked = o ? o.code : '';
    var id = dlg ? 'd' : 'f', F = function (k) { return W.querySelector('[data-w="' + k + '"]'); };
    W.innerHTML = (dlg ? '' : '<h2>' + ico('edit') + '구매 적기</h2>') + (A || dlg ? '' : '<div class="wrl"><b>사기 전에 확인</b><ul>' + ['한 사람이 한 달에 한 번, 상·하의 1벌까지', '같은 상품은 한 매장에서 2장까지', '정상가의 50% (카드 결제 가능)', '입고 후 3주가 지난 상품만', '근무할 때 입을 수 있는 옷만 (파카·패딩·민소매·스커트 등은 안 됨)'].map(function (x) { return '<li>' + ico('check') + '<span>' + x + '</span></li>'; }).join('') + '</ul></div>') + '<form class="wf" autocomplete="off" novalidate><p class="wsh">' + ico('people') + '구매한 사람</p>' + (A ? '<label class="fld">매장<select data-w="store"><option value="">매장 고르기</option>' + WD.stores.map(function (n) { return '<option' + (n === x.store ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select></label>' : '') +
      '<div class="row2"><label class="fld">구매자 이름<input data-w="name" maxlength="20" list="wNm' + id + '" value="' + esc(x.name) + '" placeholder="이름"></label><label class="fld">사번<input data-w="no" inputmode="numeric" maxlength="7" value="' + esc(x.no) + '" placeholder="숫자 7자리"></label></div><datalist id="wNm' + id + '"></datalist>' +
      '<p class="wsh">' + ico('box') + '산 옷</p><label class="fld">상품코드<input data-w="code" inputmode="numeric" maxlength="7" value="' + esc(x.code) + '" placeholder="0으로 시작하는 숫자 7자리"></label><div class="wpd" aria-live="polite" hidden></div><div class="wmn" hidden><label class="fld">상품명<input data-w="mn" maxlength="60" placeholder="브랜드와 상품명"></label><div class="row2"><label class="fld">정가<input data-w="mp" inputmode="numeric" maxlength="9" placeholder="109,000"></label><label class="fld">입고일<input type="date" data-w="md" max="' + esc(st.home.today) + '"></label></div></div>' +
      '<div class="row2"><div class="fld">구분<div class="seg">' + ['상의', '하의'].map(function (k) { return '<label><input type="radio" name="wk' + id + '" value="' + k + '"' + (x.kind === k ? ' checked' : '') + '><span>' + k + '</span></label>'; }).join('') + '</div></div><label class="fld">사이즈<input data-w="size" maxlength="10" value="' + esc(x.size) + '" placeholder="M, 095 등"></label></div>' +
      '<label class="fld">구매일<input type="date" data-w="day" max="' + esc(st.home.today) + '" value="' + esc(x.day) + '"></label><p class="err" role="alert"></p><div class="wfb">' + (dlg ? '<button type="button" class="btn" data-wx>취소</button>' : '') + '<button class="btn pri" type="submit">' + ico('check') + (o ? (o.st === '돌려보냄' ? '고쳐서 다시 내기' : '저장') : '적기') + '</button></div></form>';
    var buyers = function () { var s = A ? F('store').value : x.store; return WD.buyers.filter(function (b) { return b.store === s; }); };
    var dl = function () { W.querySelector('datalist').innerHTML = buyers().map(function (b) { return '<option value="' + esc(b.name) + '">' + esc(b.no) + '</option>'; }).join(''); }; dl(); if (A) F('store').onchange = dl;
    F('name').addEventListener('input', function () { var n = F('name').value.trim(), b = buyers().filter(function (z) { return z.name === n; })[0]; if (b) F('no').value = b.no; });
    var pd = W.querySelector('.wpd'), show2 = function (h, c) { pd.hidden = !h; pd.className = 'wpd' + (c ? ' ' + c : ''); pd.innerHTML = h; };
    var mb = W.querySelector('.wmn'), mpv = function () { return Number(F('mp').value.replace(/\D/g, '')) || 0; };
    if (prod && prod.man) { F('mn').value = prod.n; F('mp').value = prod.p.toLocaleString('ko-KR'); F('md').value = prod.d; prod = null; }
    var pp = function () { var none = !prod && F('code').value.length === 7; mb.hidden = !none;
      if (!prod) { var ok1 = none && F('md').value ? addDays(F('md').value, 21) : '', bad1 = ok1 && F('day').value < ok1; return show2(none ? '<b>본사 상품 목록에 없는 코드입니다.</b><span>숫자를 다시 확인해 주세요. 새 상품이면 아래를 직접 적어 주세요.</span>' + (mpv() ? '<span><strong>결제 ' + won0(Math.round(mpv() / 2)) + '</strong></span>' : '') + (bad1 ? '<em>' + ico('alert') + md(ok1) + '부터 살 수 있는 상품입니다 (입고 후 3주)</em>' : '') : '', 'y'); } var d = F('day').value, e = prod.ok && d < prod.ok; show2('<b>' + esc(prod.b + ' ' + prod.n) + '</b><span>' + esc(prod.s + ' / ' + prod.c) + '</span><span>정가 ' + won0(prod.p) + ' → <strong>결제 ' + won0(Math.round(prod.p / 2)) + '</strong></span>' + (e ? '<em>' + ico('alert') + md(prod.ok) + '부터 살 수 있는 상품입니다 (입고 후 3주)</em>' : ''), e ? 'y' : ''); };
    if (o) pp(); F('day').onchange = pp; F('md').onchange = pp; F('mp').addEventListener('input', function () { var n = mpv(); F('mp').value = n ? n.toLocaleString('ko-KR') : ''; pp(); });
    F('code').addEventListener('input', function () {
      var i = F('code'), c = i.value.replace(/\D/g, ''); if (c !== i.value) i.value = c; if (c.length !== 7) { prod = null; asked = ''; mb.hidden = true; show2(''); return; } if (c === asked) return; asked = c; prod = null; mb.hidden = true; show2('<span>상품 찾는 중…</span>');
      api('wearLook', { code: c }).then(function (r) { if (F('code').value !== c) return; if (!r.ok) { show2(''); return; } prod = r.prod; pp(); });
    });
    F('no').addEventListener('input', function () { F('no').value = F('no').value.replace(/\D/g, ''); });
    var cx = W.querySelector('[data-wx]'); if (cx) cx.onclick = askClose;
    W.querySelector('form').onsubmit = function (e) {
      e.preventDefault(); var k = W.querySelector('input[type=radio]:checked'), v = { store: A ? F('store').value : x.store, name: F('name').value.trim(), no: F('no').value, code: F('code').value, size: F('size').value.trim(), kind: k ? k.value : '', day: F('day').value };
      var bad = A && !v.store ? ['store', '매장을 골라 주세요.'] : !v.name ? ['name', '구매자 이름을 적어 주세요.'] : !/^\d{6,7}$/.test(v.no) ? ['no', '사번은 숫자 7자리입니다.'] : v.code.length !== 7 ? ['code', '상품코드는 숫자 7자리입니다.'] : !v.kind ? ['', '상의인지 하의인지 골라 주세요.'] : !v.size ? ['size', '사이즈를 적어 주세요.'] : !v.day ? ['day', '구매일을 골라 주세요.'] : null, man = !mb.hidden;
      if (!bad && man) { bad = !F('mn').value.trim() ? ['mn', '상품명을 적어 주세요.'] : !mpv() ? ['mp', '정가를 적어 주세요.'] : !F('md').value ? ['md', '입고일을 골라 주세요.'] : null; v.man = { n: F('mn').value.trim(), p: mpv(), d: F('md').value }; }
      var E = W.querySelector('.err'); if (bad) { E.textContent = bad[1]; if (bad[0]) F(bad[0]).focus(); return; } E.textContent = ''; var b = W.querySelector('[type=submit]'), h0 = b.innerHTML; b.disabled = true; b.textContent = '저장 중…';
      api('wearSave', { id: o ? o.id : '', x: v, manOk: 1 }).then(function (r) { b.disabled = false; b.innerHTML = h0; if (!r.ok) { if (!told(r)) E.textContent = r.err; return; } if (dlg) closeDlg(); wPaint(r); toast(o ? '고쳤습니다.' : '적었습니다.' + (A ? '' : ' 지역장이 확인하면 본사 시트에 들어갑니다.')); });
    };
  }

  /* ---------- 월 관리지표 (2026-12-31): 보고서 시트를 그대로 화면에 그리고 그 자리에서 고침 ----------
   * 노란 칸(점장이 쓰는 칸)은 누르면 바로 적고, 다른 칸은 틀린 경우에만 확인 창에서 고침(기록이 남음). 칸을 벗어나면 저절로 저장.
   * 어느 칸이 노란 칸인지는 서버(Code.gs kpiCells_)가 제목 글자를 보고 정함 */
  var MG = null, mgQ = Promise.resolve(), MG_W = [9, 14, 9.4, 10.4, 10.4, 10.4, 10.4, 10.4, 10.4, 10.4, 10.4, 14, 10.4, 10.4, 10.4, 10.4, 10.4, 7, 10.4, 10];   // L(전년 브랜드)도 B(금년 브랜드)와 같은 너비
  function mgA(r, c) { return String.fromCharCode(65 + c) + (r + 1); }
  function mgP(a) { return { r: +a.slice(1) - 1, c: a.charCodeAt(0) - 65 }; }
  function mgVal(a) { var p = mgP(a); return String((MG.r.sheet.v[p.r] || [])[p.c] || ''); }
  function mgBlank(v) { return !String(v).replace(/^\s*-\s*$/, '').trim(); }
  function mgMob() { return window.matchMedia('(max-width:760px)').matches; }
  function mgRO() { var r = MG && MG.r; return !r || r.closed || !!VIEW; }
  function mgEd() { return document.querySelector('.mgi'); }
  function mgDirty() { var e = st.page === 'mgmt' && mgEd(); return !!(e && e.value !== e.dataset.was); }
  function mgLb(r) { var g = r.mg; return isAdmin() ? (g.wait ? '매장에 열기' : '작성 현황') : !g.ym ? '준비 중' : r.done ? '보기' : '작성하기'; }
  function mgNote(g) { return !isAdmin() && !g.ym ? '지역장이 열면 여기서 작성합니다' : !isAdmin() ? (+g.ym.slice(5)) + '월 보고서' + (g.closed ? ' · 마감됨' : g.st === '완료' ? ' · 작성 완료' : g.st ? ' · 작성 중' : '') : g.wait ? (+g.wait.slice(5)) + '월 보고서가 폴더에 올라왔습니다' : g.ym && !g.closed && g.n === g.done ? '모두 작성 · 월 마감을 눌러 주세요' : g.ym ? (+g.ym.slice(5)) + '월' + (g.closed ? ' 마감함' : '') : ''; }
  function drawMg(ym, store) {
    if (!MG || !$('#mgB')) { $('#page').innerHTML = '<div class="ph"><div><div class="crumb"><a href="#sched">할 일</a><span>›</span>월 관리지표</div><h1 id="mgH">월 관리지표</h1></div><div class="pha" id="mgT"></div></div><div id="mgB"><section class="card">' + skel(8) + '</section></div>'; }
    else $('#mgB').classList.add('mgload');
    var id = drawMg.n = (drawMg.n || 0) + 1, keep = !!store;
    return mgQ.then(function () { return api('kpiGet', { ym: ym || '', store: store || '' }); }).then(function (r) {
      if (st.page !== 'mgmt' || id !== drawMg.n) return; var B = $('#mgB'); B.classList.remove('mgload');
      if (!r.ok) { if (!told(r)) B.innerHTML = '<section class="card"><p class="empty">' + esc(oldServer(r)) + '</p></section>'; return; }
      MG = { r: r }; mgPaint(); if (keep) { var s = $('#mgS'); if (s && s.getBoundingClientRect().top < 0) s.scrollIntoView({ block: 'start' }); }
    });
  }
  function mgReg() { return ((st.home && st.home.reg) || []).filter(function (x) { return x.mg; })[0]; }
  function mgPaint() {
    var r = MG.r, A = isAdmin(), mo = r.ym ? (+r.ym.slice(5)) + '월' : '월', s = r.sheet, h = '';
    $('#mgH').innerHTML = mo + ' 관리지표' + phs('드라이브 관리지표 폴더의 보고서 시트를 그대로 보여 줍니다. 여기서 고치면 시트에 바로 저장됩니다');
    $('#mgT').innerHTML = A ? ((r.files || []).length > 1 ? '<select class="inp mgym" id="mgY" aria-label="달 고르기">' + r.files.map(function (f) { return '<option value="' + f.ym + '"' + (f.ym === r.ym ? ' selected' : '') + '>' + f.ym.slice(2, 4) + '년 ' + (+f.ym.slice(5)) + '월</option>'; }).join('') + '</select>' : '') +
      (r.xlsx ? '<a class="btn" href="' + esc(r.xlsx) + '" target="_blank" rel="noopener noreferrer">' + ico('down') + '엑셀 받기</a>' : '') + (r.open && !r.closed ? '<button class="btn pri" id="mgC">' + ico('lock') + '월 마감하고 저장</button>' : '') :
      s && !r.closed && !mgMob() ? mgBtn() : '';
    if (r.none || r.nofile) h = '<section class="card"><p class="empty">' + (A ? '관리지표 폴더에 보고서가 없습니다. 「2612_대경_관리지표 보고서」처럼 앞에 연도와 달 네 자리를 붙여 구글 시트로 넣어 주세요.' : '아직 이번 달 관리지표가 열리지 않았습니다.<br>지역장이 열면 홈에 뜨고, 이 화면에서 바로 작성합니다.') + '</p></section>';
    else if (r.excel) h = '<section class="card"><p class="empty"><b>' + esc(r.excel) + '</b>은 엑셀 파일이라 여기서 고칠 수 없습니다.<br>드라이브에서 열고 「파일 → Google Sheets로 저장」을 누른 뒤 새로 고쳐 주세요.</p></section>';
    else {
      if (A && !r.open && (!r.cur || r.ym > r.cur)) h += '<section class="mgbar y"><b>아직 매장에 보이지 않습니다.</b><span>내용을 확인하고 작성 마감일을 넣어 열어 주세요.</span><label>마감일 <input type="date" class="inp" id="mgDue" min="' + st.home.today + '"></label><button class="btn pri" id="mgO">매장에 열기</button></section>';
      if (r.closed) h += '<section class="mgbar b">' + ico('lock') + '<b>마감했습니다.</b><span>' + esc(String(r.closed === true ? '' : r.closed)) + (A ? ' 점장은 더 고칠 수 없습니다.' : ' 고칠 내용이 있으면 지역장에게 알려 주세요.') + '</span>' + (A ? (r.final ? '<a class="btn sm" href="' + esc(r.final.url) + '" target="_blank" rel="noopener noreferrer">마감본 열기</a>' : '') + '<button class="btn sm" id="mgR">마감 풀기</button>' : '') + '</section>';
      if (A) h += mgStores();
      if (r.noTab) h += '<section class="card"><p class="empty">보고서에 <b>' + esc(r.store) + '</b> 탭이 없습니다.' + (A ? ' 시트의 탭 이름을 매장 이름과 같게 해 주세요.' : ' 지역장에게 알려 주세요.') + '</p></section>';
      else if (s) h += '<section class="mgs" id="mgS">' + mgGuide() + (mgMob() ? mgForm() + '<details class="mgall"' + (A || mgRO() ? ' open' : '') + '><summary>전체 표 보기</summary><div class="mgw">' + mgTable() + '</div></details>' : '<div class="mgw">' + mgTable() + '</div>') + '</section>';
      if (A && r.fix && r.fix.length) h += '<details class="card mgfx"><summary><b>노란 칸 밖에서 고친 곳 ' + r.fix.length + '</b></summary><ul>' + r.fix.map(function (x) { return '<li><b>' + esc(x.store) + '</b> ' + esc(x.name || x.cell) + '<span>' + esc(x.was || '빈칸') + ' → <strong>' + esc(x.now || '빈칸') + '</strong></span><small>' + esc(x.who + ' · ' + x.at.slice(5).replace('-', '/')) + '</small></li>'; }).join('') + '</ul></details>';
    }
    $('#mgB').innerHTML = h; mgBind(); mgNeed(); mgFit();
  }
  function mgBtn() { var r = MG.r; return r.mine && r.mine.st === '완료' ? '<button class="btn" id="mgU">완료 취소</button>' : '<button class="btn pri" id="mgD">' + ico('check') + '작성 완료</button>'; }
  function mgStores() {
    var r = MG.r, L = r.rows || [], left = L.filter(function (x) { return x.st !== '완료'; }), ok = L.filter(function (x) { return x.st === '완료'; }), g = mgReg();
    var chip = function (x) { return '<button type="button" class="mgc' + (x.store === r.store ? ' on' : '') + (x.st === '완료' ? ' ok' : '') + '" data-mgs="' + esc(x.store) + '"' + (x.store === r.store ? ' aria-current="true"' : '') + '>' + (x.st === '완료' ? '✓ ' : '') + esc(x.store) + (r.open && x.st !== '완료' ? '<small>' + (x.st ? '작성 중' : '안 함') + '</small>' : '') + '</button>'; };
    var gone = (r.gone || []).map(function (x) { return chip({ store: x, st: '폐점' }).replace('작성 중', '폐점'); }).join('');
    return '<section class="card mgst"><h2>' + (r.open ? '아직인 매장 <span class="cnt">' + left.length + '</span>' : '매장') + (r.open ? '<span class="mgdu">마감 ' + (r.due ? md(r.due) : '미정') + (r.closed ? '' : ' <button class="link" id="mgDd">바꾸기</button>') + '</span>' + (g && !r.closed && left.length && g.mg.ym === r.ym ? ndBtn('r', g.id, left.length, 1) : '') : '') + '</h2>' +
      (left.length ? '<div class="mgcs">' + left.map(chip).join('') + '</div>' : '<p class="tdn">' + ico('check') + '모든 매장이 작성했습니다.</p>') +
      (ok.length || gone ? '<details' + (ok.some(function (x) { return x.store === r.store; }) || (r.gone || []).indexOf(r.store) >= 0 ? ' open' : '') + '><summary>' + (ok.length ? '완료 ' + ok.length + '곳' : '') + (ok.length && gone ? ' · ' : '') + (gone ? '폐점 ' + r.gone.length + '곳' : '') + '</summary><div class="mgcs">' + ok.map(chip).join('') + gone + '</div></details>' : '') + '</section>';
  }
  function mgGuide() {
    var r = MG.r, A = isAdmin();
    return '<div class="mgg"><div>' + (A ? '<b class="mgn">' + esc(r.store) + '</b>' : '') + (r.closed ? '' : '<span><i class="mgk"></i><b>노란 칸만 작성해 주세요.</b> 다른 칸은 틀린 정보가 있을 때만 눌러서 고칩니다.</span>') + '</div><div class="mgr"><span id="mgM" role="status"></span>' +
      (A ? '<button class="btn sm" data-mgv="-1">이전 매장</button><button class="btn sm" data-mgv="1">다음 매장</button>' : '') + '</div></div><p class="mgq" id="mgN" hidden></p>';
  }
  function mgNeed() {   // 빈칸 안내와 빨간 테두리
    var r = MG.r, s = r.sheet, el = $('#mgN'); if (!s || !el) return; var L = s.need || [];
    el.hidden = !L.length || !!r.closed; el.innerHTML = '<b>빈칸 ' + L.length + '개</b>' + L.map(function (a) { return '<button type="button" class="link" data-mgj="' + a + '">' + esc(s.y[a]) + '</button>'; }).join('');
    el.querySelectorAll('[data-mgj]').forEach(function (b) { b.onclick = function () { mgJump(b.dataset.mgj); }; });
    $$('#mgS [data-a]').forEach(function (t) { t.classList.toggle('need', L.indexOf(t.dataset.a) >= 0 && !r.closed); });
  }
  function mgJump(a) { var f = $('#mgS .mgf [data-a="' + a + '"] .inp'), t = f || $('#mgS td[data-a="' + a + '"]'); if (!t) return; t.scrollIntoView({ block: 'center', behavior: 'smooth' }); if (f) f.focus({ preventScroll: true }); else mgCell(t); }
  function mgLum(c) { var m = /^#([0-9a-f]{6})$/i.exec(c || ''); if (!m) return 1; var n = parseInt(m[1], 16); return (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; }
  /* 예전 모양 보고서도 잘 읽히게: 진한 회색 제목 → 연파랑, 밝은 바탕의 흰 글씨 → 진하게, +/- → ▲▼ */
  function mgTx(v) {
    var t = String(v), m = /^([+\-])(\d[\d.,]*%p?)$/.exec(t.trim()); if (m) t = /^0(\.0+)?%p?$/.test(m[2]) ? m[2] : (m[1] === '+' ? '▲' : '▼') + m[2];
    if (/^[▲▼] \d[\d.,]*%p?$/.test(t)) t = t.replace(' ', '');
    var k = /^▲/.test(t) ? ' up' : /^▼/.test(t) ? ' dn' : ''; return { t: t === '전년比' ? '전년비' : t, k: /^[▲▼] ?0(\.0+)?%/.test(t) ? '' : k };
  }
  function mgTable() {
    var s = MG.r.sheet, R = s.v.length, C = s.v[0].length, sp = {}, hide = {}, h = '', W = MG_W.slice(0, C), sum = W.reduce(function (a, b) { return a + b; }, 0), ro = mgRO();
    s.m.forEach(function (m) { sp[m[0] + ',' + m[1]] = m; for (var i = m[0]; i < m[0] + m[2]; i++) for (var j = m[1]; j < m[1] + m[3]; j++) if (i !== m[0] || j !== m[1]) hide[i + ',' + j] = 1; });
    for (var r = 0; r < R; r++) {
      h += '<tr>';
      for (var c = 0; c < C; c++) {
        if (hide[r + ',' + c]) continue;
        var m = sp[r + ',' + c], a = mgA(r, c), y = s.y[a], bg = String(s.bg[r][c]).toLowerCase(), fc = String(s.fc[r][c]).toLowerCase(), z = Math.max(12, Math.round((+s.fs[r][c] || 10) * 1.22)) - (/^\d{4}-\d\d-\d\d$/.test(s.v[r][c]) ? 1 : 0), x = mgTx(s.v[r][c]);
        if (bg === '#595959') { bg = s.v[r][c] ? '#dce6f2' : '#ffffff'; fc = '#1f3864'; }
        if (mgLum(bg) > .6 && mgLum(fc) > .6) fc = '#404040';
        var cl = (y ? 'y' : s.k[a] ? 'k' : s.f[r][c] ? 'f' : 'v') + x.k + (String(s.v[r][c]).indexOf('\n') >= 0 || (y && r > 30) ? ' tx' : x.t.length < 13 ? ' n' : '');
        h += '<td data-a="' + a + '" class="' + cl + '"' + (m ? (m[2] > 1 ? ' rowspan="' + Math.min(m[2], R - r) + '"' : '') + (m[3] > 1 ? ' colspan="' + Math.min(m[3], C - c) + '"' : '') : '') + (y && !ro ? ' tabindex="0" role="button" aria-label="' + esc(y) + ' ' + (x.t ? esc(x.t.slice(0, 60)) : '빈칸') + ' 고치기"' : '') +
          ' style="' + (bg !== '#ffffff' && !y ? 'background:' + bg + ';' : '') + 'color:' + fc + ';font-size:' + z + 'px;' + (s.b[r][c] ? 'font-weight:700;' : '') + (s.ha[r][c] ? 'text-align:' + (s.ha[r][c] === 'c' ? 'center' : 'right') + ';' : '') + '">' + esc(x.t) + '</td>';
      }
      h += '</tr>';
    }
    return '<table class="mgt' + (ro ? ' ro' : '') + '"><colgroup>' + W.map(function (w) { return '<col style="width:' + (w / sum * 100).toFixed(2) + '%">'; }).join('') + '</colgroup><tbody>' + h + '</tbody></table>';
  }
  function mgForm() {   // 휴대폰: 적을 칸만 세로로
    var s = MG.r.sheet, L = Object.keys(s.y), row = function (a) { return mgP(a).r; }; if (mgRO()) return '';
    var one = function (a) { var v = mgVal(a), big = row(a) > 30; return '<label class="fld" data-a="' + a + '">' + esc(s.y[a]) + (big ? '<textarea class="inp" rows="6"' : '<input class="inp"' + (/매출/.test(s.y[a]) ? ' inputmode="numeric" placeholder="숫자만"' : '')) + ' data-was="' + esc(v) + '"' + (big ? '>' + esc(v) + '</textarea>' : ' value="' + esc(mgBlank(v) ? '' : v) + '">') + '</label>'; };
    var a = L.filter(function (x) { return row(x) > 30; }), b = L.filter(function (x) { return row(x) <= 30 && row(x) > 10 && !/^동업계/.test(s.y[x]); }), c = L.filter(function (x) { return row(x) <= 10; }), d = L.filter(function (x) { return row(x) <= 30 && /^동업계/.test(s.y[x]); });
    return '<div class="card mgf">' + b.concat(a).map(one).join('') + (d.length ? '<details><summary>동업계 매출 · 있을 때만</summary>' + d.map(one).join('') + '</details>' : '') + '<details><summary>기본 정보 · 바뀌었을 때만</summary>' + c.map(one).join('') + '</details>' + (isAdmin() ? '' : '<div class="mgfb">' + mgBtn() + '</div>') + '</div>';
  }
  function mgMsg(t, bad) { var m = $('#mgM'); if (m) { m.textContent = t; m.className = bad ? 'bad' : ''; } }
  /* 저장: 한 번에 하나씩 차례로. 다른 곳에서 먼저 고친 칸이면 두 내용을 보여 주고 고르게 함 */
  function mgSave(a, val, was, sure) {
    var r = MG.r, my = MG; mgMsg('저장하는 중…');
    var p = mgQ.then(function () { return api('kpiSave', { ym: r.ym, store: r.store, cells: [{ c: a, v: val, was: was, sure: sure || undefined }] }); }).then(function (x) {
      if (MG !== my) { if (!x.ok && !told(x)) toast(r.store + ' ' + (r.sheet.y[a] || a) + ' 저장 실패: ' + oldServer(x)); return x; }
      if (!x.ok) { mgMsg('저장하지 못했습니다', 1); if (/먼저 고친/.test(x.err || '')) mgClash(a, val, sure); else if (!told(x)) { toast(oldServer(x)); mgBack(a, val, was, sure); } return x; }
      r.sheet.v = x.v; r.sheet.need = x.need; if (x.st) { if (r.mine || !isAdmin()) r.mine = { st: x.st, at: x.at }; var h = mgReg(); if (h && !isAdmin()) h.mg.st = x.st; }
      if (sure && isAdmin()) r.fix = [{ store: r.store, cell: a, name: '', was: was, now: val, who: '지역장', at: '0000-방금' }].concat(r.fix || []);
      mgFill(); mgNeed(); mgFit(); mgMsg('저장됨 ' + String(x.at || new Date(Date.now() + 9 * 36e5).toISOString().replace('T', ' ')).slice(11, 16)); return x;
    });
    mgQ = p.catch(function () {}); return p;
  }
  function mgBack(a, val, was, sure) {   // 저장 못 한 글은 버리지 않고 그 칸에 그대로 다시 열어 둠
    if (sure) { mgFix(a, val); return; } var f = $('#mgS .mgf [data-a="' + a + '"] .inp'); if (f) { f.value = val; f.dataset.was = was; return; }
    var t = $('#mgS td[data-a="' + a + '"]'); if (t && !mgEd()) { mgCell(t); var e = mgEd(); if (e) e.value = val; } else if (t) { openDlg('저장하지 못한 내용', '<p class="hint">아래 내용을 복사해 두었다가 다시 넣어 주세요.</p><textarea class="inp" rows="8" readonly>' + esc(val) + '</textarea>'); }
  }
  function mgClash(a, val, sure) {
    var my = MG; api('kpiGet', { ym: MG.r.ym, store: MG.r.store }).then(function (x) {
      if (MG !== my || !x.ok || !x.sheet) return; MG.r.sheet = x.sheet; mgFill(); mgNeed(); var now = mgVal(a); if (now === val) return;
      openDlg('다른 곳에서 먼저 고쳤습니다', '<p class="hint">' + esc(x.sheet.y[a] || '이 칸') + ' 내용이 조금 전에 바뀌었습니다. 어느 쪽으로 할까요?</p><div class="mgcl"><div><b>지금 저장된 내용</b><p>' + esc(now || '빈칸') + '</p></div><div><b>내가 적은 내용</b><p>' + esc(val || '빈칸') + '</p></div></div>', '<button class="btn" data-close>저장된 내용 그대로</button><button class="btn pri" id="mgCy">내 내용으로 바꾸기</button>');
      $('#mgCy').onclick = function () { closeDlg(); mgSave(a, val, now, sure); };
    });
  }
  function mgFit() { $$('#mgS td.n').forEach(function (t) { t.style.letterSpacing = ''; if (t.scrollWidth <= t.clientWidth) return; t.style.letterSpacing = '-.05em'; if (t.scrollWidth > t.clientWidth) t.style.fontSize = '11px'; if (t.scrollWidth > t.clientWidth && / /.test(t.textContent)) { t.classList.remove('n'); t.style.letterSpacing = t.style.fontSize = ''; } }); }   // 좁은 칸에서 숫자가 잘리지 않게
  function mgFill() {   // 다시 계산된 누계·전년비까지 글자만 바꿈 (적는 중인 칸은 그대로)
    var s = MG.r.sheet;
    $$('#mgS td[data-a]').forEach(function (t) { if (t.querySelector('.mgi')) return; var x = mgTx(mgVal(t.dataset.a)); if (t.textContent !== x.t) t.textContent = x.t; t.classList.remove('up', 'dn'); if (x.k) t.classList.add(x.k.trim()); });
    $$('#mgS .mgf [data-a] .inp').forEach(function (i) { if (i === document.activeElement) return; var v = mgVal(i.closest('[data-a]').dataset.a); if (i.dataset.was !== v) { i.dataset.was = v; i.value = i.tagName === 'INPUT' && mgBlank(v) ? '' : v; } });
  }
  function mgCell(t) {
    var a = t.dataset.a, s = MG.r.sheet; if (t.querySelector('.mgi')) return; if (VIEW) { viewStop(); return; }
    if (MG.r.closed) { toast(isAdmin() ? '마감한 달입니다. 「마감 풀기」를 누르면 고칠 수 있습니다.' : '마감되어 고칠 수 없습니다. 고칠 내용은 지역장에게 알려 주세요.'); return; }
    if (s.k[a]) return; var p = mgP(a); if (s.f[p.r][p.c]) { toast('저절로 계산되는 칸입니다. 바탕이 되는 숫자를 고치면 같이 바뀝니다.'); return; }
    if (!s.y[a]) { mgFix(a); return; }
    var was = mgVal(a), big = p.r > 30, e = document.createElement(big ? 'textarea' : 'input'), H = t.offsetHeight, gone = false;
    e.className = 'mgi'; e.value = !big && mgBlank(was) ? '' : was; e.dataset.was = e.value; e.setAttribute('aria-label', s.y[a]); if (/매출/.test(s.y[a])) e.inputMode = 'numeric';
    t.textContent = ''; t.appendChild(e); if (big) { e.style.height = Math.max(H - 4, 190) + 'px'; } e.focus(); if (!big) e.select(); else e.setSelectionRange(e.value.length, e.value.length);
    var end = function (sv) { if (gone) return; gone = true; var v = e.value; e.remove(); if (sv && v !== e.dataset.was) { t.textContent = v; mgSave(a, v, was); } else { var x = mgTx(mgVal(a)); t.textContent = x.t; } };
    e.onblur = function () { end(true); }; e.onclick = function (ev) { ev.stopPropagation(); };
    e.onkeydown = function (ev) { ev.stopPropagation(); if (ev.isComposing) return; if (ev.key === 'Escape') { end(false); t.focus(); } else if (ev.key === 'Enter' && (!big || ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); end(true); t.focus(); } };
  }
  /* 노란 칸 밖: 틀린 정보일 때만 확인하고 고침 */
  function mgFix(a, val) {
    var s = MG.r.sheet, p = mgP(a), was = mgVal(a), lf = '', up = ''; for (var i = p.r - 1; i >= 0 && !up; i--) if (s.k[mgA(i, p.c)]) up = s.v[i][p.c].trim(); for (var j = p.c - 1; j >= 0 && !lf; j--) if (s.v[p.r][j].trim() && (s.k[mgA(p.r, j)] || j < 3)) lf = s.v[p.r][j].trim();
    var nm = [lf, up].filter(Boolean).join(' · ').replace(/■ ?/g, '').slice(0, 60) || '이 칸', big = was.length > 40 || was.indexOf('\n') >= 0;
    openDlg('틀린 정보 고치기', '<p class="mgwarn">' + ico('alert') + '<span><b>노란 칸이 아닙니다.</b> 월마감 자료로 채운 칸이라 원래는 고치지 않습니다. 정보가 틀린 경우에만 확인하고 고쳐 주세요.</span></p><div class="mgwas"><span>' + esc(nm) + '</span><b>' + esc(was || '빈칸') + '</b></div>' +
      '<label class="fld">바르게 고친 내용' + (big ? '<textarea class="inp" id="mgX" rows="4">' + esc(val != null ? val : was) + '</textarea>' : '<input class="inp" id="mgX" autocomplete="off" value="' + esc(val != null ? val : mgBlank(was) ? '' : was) + '">') + '</label><label class="chk"><input type="checkbox" id="mgOk"> 틀린 정보인 것을 확인했습니다</label><p class="hint">고치기 전과 뒤 내용이 기록에 남고 지역장이 볼 수 있습니다.</p>',
      '<button class="btn" data-close>그대로 두기</button><button class="btn pri" id="mgXs" disabled>고치기</button>');
    var X = $('#mgX'), O = $('#mgOk'), S = $('#mgXs'), ck = function () { S.disabled = !O.checked || X.value === was; }; X.oninput = ck; O.onchange = ck; X.focus(); if (X.select) X.select();
    S.onclick = function () { var v = X.value; closeDlg(); mgSave(a, v, was, true); };
  }
  function mgDone(on) {
    var r = MG.r, go2 = function () {
      mgQ.then(function () { return api('kpiSave', { ym: r.ym, done: on }); }).then(function (x) {
        if (!x.ok) { if (!told(x)) toast(oldServer(x)); return; } r.mine = { st: x.st, at: x.at }; var g = mgReg(); if (g) { g.mg.st = x.st; g.done = on; }
        if (st.page === 'mgmt') mgPaint(); toast(on ? '작성을 마쳤습니다. 마감 전까지는 다시 들어와 고칠 수 있습니다.' : '작성 완료를 취소했습니다.');
      });
    };
    if (!on) { go2(); return; }
    mgQ.then(function () {   // 적던 칸이 저장된 뒤에 빈칸을 셈
      var L = r.sheet.need || []; if (!L.length) { go2(); return; }
      openDlg('아직 빈칸이 있습니다', '<ul class="mgbl">' + L.map(function (a) { return '<li>' + esc(r.sheet.y[a]) + '</li>'; }).join('') + '</ul><p class="hint">적을 내용이 없으면 이대로 마쳐도 됩니다.</p>', '<button class="btn" id="mgBy">이대로 완료</button><button class="btn pri" id="mgBn">빈칸 적기</button>');
      $('#mgBy').onclick = function () { closeDlg(); go2(); }; $('#mgBn').onclick = function () { closeDlg(); mgJump(L[0]); };
    });
  }
  function mgBind() {
    var r = MG.r, on = function (id, f) { var e = $(id); if (e) e.onclick = f; }, y = $('#mgY'), re = function (m) { reload(true).then(function () { if (st.page === 'mgmt') drawMg(r.ym, r.store); }); if (m) toast(m); };
    if (y) y.onchange = function () { drawMg(y.value); };
    $$('#mgB [data-mgs]').forEach(function (b) { b.onclick = function () { drawMg(r.ym, b.dataset.mgs); }; });
    $$('#mgB [data-mgv]').forEach(function (b) { b.onclick = function () { var L = r.rows.map(function (x) { return x.store; }).concat(r.gone || []), i = L.indexOf(r.store); drawMg(r.ym, L[(i + +b.dataset.mgv + L.length) % L.length]); }; });
    $$('#mgS .mgt td').forEach(function (t) { t.onclick = function () { mgCell(t); }; if (t.tabIndex === 0) t.onkeydown = function (e) { if (e.key === 'Enter' && e.target === t) { e.preventDefault(); mgCell(t); } }; });
    $$('#mgS .mgf [data-a] .inp').forEach(function (i) { i.onchange = function () { var a = i.closest('[data-a]').dataset.a, was = i.dataset.was; if (i.value === was || (mgBlank(i.value) && mgBlank(was))) return; mgSave(a, i.value, was).then(function (x) { if (x.ok) i.dataset.was = mgVal(a); }); }; });
    $$('#mgS .mgf textarea').forEach(function (t) { var f = function () { t.style.height = 'auto'; t.style.height = t.scrollHeight + 4 + 'px'; }; f(); t.addEventListener('input', f); });
    var al = document.querySelector('.mgall'); if (al) al.ontoggle = mgFit;
    on('#mgD', function () { mgDone(true); }); on('#mgU', function () { mgDone(false); });
    var open = function (d) { if (!d) { toast('마감일을 골라 주세요.'); return; } api('kpiOpen', { ym: r.ym, due: d }).then(function (x) { if (!x.ok) { if (!told(x)) toast(oldServer(x)); return; } closeDlg(); re('마감일 ' + md(d) + (r.open ? '로 바꿨습니다.' : '로 매장에 열었습니다.') + (x.miss.length ? ' 탭이 없는 매장: ' + x.miss.join(', ') : '') + (x.noReg ? ' 「할 일」에 「월 관리지표」 정기 업무가 없어 매장 홈에는 뜨지 않습니다.' : '')); }); };
    on('#mgO', function () { open($('#mgDue').value); });
    on('#mgDd', function () { openDlg('작성 마감일', '<label class="fld">마감일<input type="date" class="inp" id="mgD2" min="' + st.home.today + '" value="' + esc(r.due) + '"></label>', '<button class="btn" data-close>닫기</button><button class="btn pri" id="mgDs">저장</button>'); $('#mgDs').onclick = function () { open($('#mgD2').value); }; });
    var shut = function (v) { api('kpiClose', { ym: r.ym, on: v }).then(function (x) { if (!x.ok) { if (!told(x)) toast(oldServer(x)); return; } re(v ? '마감했습니다. 엑셀 마감본을 관리지표 폴더에 저장했습니다.' : '마감을 풀었습니다. 점장이 다시 고칠 수 있습니다.'); }); };
    on('#mgR', function () { shut(false); });
    on('#mgC', function () {
      var left = r.rows.filter(function (x) { return x.st !== '완료'; }); openDlg('월 마감하고 저장', (left.length ? '<p class="mgwarn">' + ico('alert') + '<span><b>아직 작성을 마치지 않은 매장이 ' + left.length + '곳 있습니다.</b> ' + esc(left.map(function (x) { return x.store; }).join(', ')) + '</span></p>' : '<p>모든 매장이 작성을 마쳤습니다.</p>') + '<p>마감하면 점장은 더 고칠 수 없고, 엑셀 마감본이 드라이브 관리지표 폴더에 저장됩니다. 나중에 풀 수 있습니다.</p>', '<button class="btn" data-close>닫기</button><button class="btn pri" id="mgCs">마감하고 저장</button>');
      $('#mgCs').onclick = function () { closeDlg(); mgQ.then(function () { shut(true); }); };
    });
  }

  /* ---------- 관리자 카드 (2026-12-25): 점장은 지난 내용에서 바뀐 것만 고쳐 제출 → 취합 시트에 자동 기입. 지역장은 취합 현황 ----------
     평가 이력·지역장 종합의견·현재 등급은 서버가 점장에게 보내지 않음. 적던 내용은 이 기기에 저장하지 않음(개인정보) */
  var CD = null, cdPass = '';   // CD: {ym, due, cards:[{id, who, mgr, f, t, F(고친 값), T(고친 표), pic, sub}], i(보는 카드)}
  var CD_SEC = [   // [제목, 칸들] 칸: [이름, 표시, 고를 것 | 보기 글, 넓게]
    ['기본 정보', [['no', '사번', '숫자'], ['join', '입사일자', '예: 2024.03.02'], ['birth', '생년월일', '예: 2000.01.02'], ['marry', '혼인 여부', ['미혼', '기혼']], ['home', '본가 주소', '예: 대구광역시 달서구 ○○동', 1, '부모님·가족이 함께 사는 주소입니다. 상세주소(동·호수)는 생략합니다.'], ['live', '현 거주지', '예: 대구광역시 달서구 ○○동', 1, '본가가 아니라 <b>지금 본인이 실제로 살고 있는 주소</b>입니다. 상세주소는 생략합니다. 회사숙소를 지원받고 있으면 끝에 [회사숙소]라고 적습니다.'], ['up1', '점장(인턴) 승급일', '예: 2026.01'], ['up2', '점장(연봉) 승급일', '예: 2026.01'], ['upm', '매니저 승급일', '예: 2026.01']]],
    ['근무 조건', [['car', '차량 보유', ['보유', '미보유']], ['drive', '운전 가능', ['가능', '불가']], ['hope', '점장 승급 희망', ['희망', '미희망']], ['nohope', '미희망 사유', '승급을 희망하지 않는 까닭', 1], ['away', '타지역 근무 가능', ['가능', '불가'], 1, '<b>타지역</b>은 출퇴근이 안 되는 거리라 숙소 지원이 필요한 지역입니다.'], ['noaway', '타지역 이동 불가 사유', '이동이 어려운 까닭', 1]]],
    ['자사 근무 이력', 'hist', ['근무 매장', '근무기간', '비고'], ['ST 대구○○점', '2024.03~현재', '2026.01 승급'], '처음 근무한 매장부터 지금 매장까지 적습니다. 승급한 달은 비고에 적습니다.'],
    ['타지역 근무 경험', 'far', ['근무 매장', '근무기간'], ['ST 부산○○점', '2022.03~2023.02'], '출퇴근이 어려운 거리라 <b>회사 숙소를 지원받아 근무한 매장</b>만 적습니다.'],
    ['자사 재입사 경력', 're', ['퇴사 시 최종직책', '재입사 전 근무기간'], ['매니저', '2019.03~2021.05'], '퇴사했다가 다시 입사한 사람만 적습니다.'],
    ['동종업계 근무 이력', 'peer', ['근무처', '직책', '근무기간'], ['회사·매장', '매니저', '2018.01~2019.02']],
    ['어학능력', 'lang', ['외국어', '회화 수준', '시험·점수'], ['영어', ['상', '중', '하'], 'TOEIC 800']],
    ['보유 자격증', 'cert', ['자격증명', '등급', '취득연도'], ['유통관리사', '2급', '2023']],
    ['점장 종합의견', [['opinion', '매니저에 대한 점장 의견', '강점, 보완할 점, 승급 준비 정도', 2]]],
    ['기타·특이사항', [['etc', '알릴 내용이 있으면 적어 주세요', '예: 휴직 예정, 일본연수 가능', 2]]]
  ];
  function cdDirty() { return !!(CD && st.page === 'card' && CD.cards && CD.cards.some(function (c) { return cdDiff(c).length; })); }
  function cdRows(L) { return (L || []).map(function (r) { return r.map(function (x) { return String(x || '').trim(); }); }).filter(function (r) { return r.join(''); }); }
  function cdDiff(c) {   // 바뀐 항목 이름들
    var o = [];
    CD_SEC.forEach(function (s) {
      if (Array.isArray(s[1])) s[1].forEach(function (f) { if (f[0] in c.F && String(c.F[f[0]]).trim() !== c.f[f[0]]) o.push(s[1].length === 1 ? s[0] : f[1]); });
      else if (c.T[s[1]] && JSON.stringify(cdRows(c.T[s[1]])) !== JSON.stringify(c.t[s[1]])) o.push(s[0]);
    });
    if (c.pic) o.push('사진'); return o;
  }
  function cdVal(c, k) { return k in c.F ? c.F[k] : c.f[k]; }
  function cdHead() {
    return '<div class="ph"><div><div class="crumb"><a href="#hr" data-cdback>인사·근태</a><span>›</span>관리자 카드</div><h1>관리자 카드' + phs(isAdmin() ? '매장이 낸 관리자 카드를 한눈에 봅니다' : '지난 내용에서 바뀐 것만 고쳐서 냅니다') + '</h1></div></div>';
  }
  function cdYm(ym) { return +String(ym).slice(5) + '월'; }
  function cdDue(r) { if (!r.due) return ''; var n = dDiff(st.home.today, r.due); return dchip(n, r.due); }
  function drawCard() {
    $$('#sbnav [data-p="tools"], #mbar [data-p="tools"]').forEach(function (b) { b.classList.add('on'); });
    if (isAdmin()) return cdAdmin();
    if (CD && Date.now() - CD.t0 > 18e5) { CD = null; cdPass = ''; }   // 30분 지나면 다시 비밀번호
    if (CD) return cdDraw();
    if (cdPass) return cdOpen({ pass: cdPass });
    cdGate('');
  }
  function cdPaint(h) { $('#page').innerHTML = cdHead() + h; var b = $('[data-cdback]'); if (b) b.onclick = function (e) { e.preventDefault(); go('hr'); }; }
  function cdHeld() {
    CD = null; cdPass = '';
    cdPaint('<section class="card cdgate" id="cdHeld"><h2>' + ico('lock') + '지역장 확인을 기다리고 있어요</h2><p class="mut sm">비밀번호를 새로 정해서 관리자 카드만 잠시 잠갔습니다. 개인정보를 지키기 위한 절차이고, 지역장님이 확인하면 열립니다. 다른 업무는 그대로 쓸 수 있습니다.</p><button class="btn" id="cdRe">다시 확인</button></section>');
    $('#cdRe').onclick = function () { cdOpen({}); };
  }
  function cdGate(err) {
    if (st.home.cardHold) return cdHeld();
    CD = null; cdPass = '';
    cdPaint('<form class="card cdgate" id="cdG"><h2>' + ico('lock') + '비밀번호 확인</h2><p class="mut sm">개인정보가 있어 한 번 더 확인합니다. 허브에 들어올 때 쓰는 비밀번호입니다.</p>' +
      '<label class="fld">비밀번호<input type="password" id="cdPw" autocomplete="current-password" maxlength="60"></label>' + (err ? '<p class="hb-alert r" role="alert">' + ico('alert') + '<span>' + esc(err) + '</span></p>' : '') +
      '<button class="btn pri" type="submit">열기</button></form>');
    var f = $('#cdG'), i = $('#cdPw'); if (window.matchMedia('(hover:hover)').matches || err) i.focus();
    f.onsubmit = function (e) { e.preventDefault(); if (!i.value) { i.focus(); return; } cdOpen({ pw: i.value }); };
  }
  function cdOpen(q, done) {
    if (!done) cdPaint('<section class="card">' + skel(6) + '</section>');
    api('cardOpen', q).then(function (r) {
      if (r.code === 'AUTH') return;
      st.home.cardHold = r.code === 'HOLD';
      if (!r.ok) { cdPass = ''; if (st.page === 'card') cdGate(q.pw || r.code !== 'PW' ? oldServer(r) : ''); return; }
      cdPass = r.pass; var i = CD ? CD.i : 0; r.i = Math.min(i, Math.max(0, r.cards.length - 1)); r.cards.forEach(function (c) { c.F = {}; c.T = {}; }); r.t0 = Date.now(); var w = CD && CD.want; CD = r; if (w) r.cards.forEach(function (c, i) { if (c.id === w) r.i = i; });
      if (st.page === 'card') cdDraw();
    });
  }
  /* 비어 있는 꼭 필요한 칸 (서버 cardMiss_와 같은 기준) */
  function cdMiss(c) {
    var o = [], v = function (k) { return String(cdVal(c, k) || '').trim(); }, has = function (k) { return k in c.f; };
    [['no', '사번'], ['join', '입사일자'], ['birth', '생년월일'], ['marry', '혼인 여부'], ['home', '본가 주소'], ['live', '현 거주지'], ['upm', '매니저 승급일'], ['car', '차량 보유'], ['drive', '운전 가능'], ['hope', '점장 승급 희망'], ['away', '타지역 근무 가능'], ['opinion', '점장 종합의견']].forEach(function (x) { if (has(x[0]) && !v(x[0])) o.push(x[1]); });
    if (has('up1') && !v('up1') && !/부점장/.test(c.f.job)) o.push('점장(인턴) 승급일');
    if (v('hope') === '미희망' && !v('nohope')) o.push('미희망 사유');
    if (v('away') === '불가' && !v('noaway')) o.push('타지역 이동 불가 사유');
    if (!cdRows(c.T.hist || c.t.hist).length) o.push('자사 근무 이력');
    if (!c.photo && !c.pic) o.push('사진');
    return o;
  }
  function cdField(c, f) {
    var k = f[0], v = cdVal(c, k), ch = k in c.F && String(v).trim() !== c.f[k], h = f[2];
    if ((k === 'nohope' && cdVal(c, 'hope') !== '미희망' && !v) || (k === 'noaway' && cdVal(c, 'away') !== '불가' && !v)) return '';   // 해당할 때만 보임
    var tip = f[4] ? '<p class="cdtip" id="cdh_' + k + '">' + f[4] + (k === 'away' && c.mgr ? ' 점장으로 승급하고 숙소를 지원받는 경우를 기준으로 고릅니다.' : '') + '</p>' : '';
    var cls = 'cdf' + (f[3] ? ' w' : '') + (ch ? ' ch' : ''), tag = ch ? '<em class="cdt y">바뀜</em>' : v ? '' : '<em class="cdt">비어 있음</em>', was = ch && c.f[k] ? '<small>전: ' + esc(c.f[k]) + '</small>' : '';
    if (Array.isArray(h)) {
      var L = v && h.indexOf(v) < 0 ? h.concat(v) : h;
      return '<fieldset class="' + cls + '"><legend>' + f[1] + tag + '</legend>' + tip + '<div class="cdseg">' + L.map(function (x) { return '<button type="button" data-cdk="' + k + '" data-v="' + esc(x) + '" aria-pressed="' + (x === v) + '"' + (x === v ? ' class="on"' : '') + '>' + esc(x) + '</button>'; }).join('') + '</div>' + was + '</fieldset>';
    }
    var dorm = k === 'live' ? '<button type="button" class="btn sm cddorm" data-cddorm aria-pressed="' + /회사숙소/.test(v) + '">' + ico('home') + '회사숙소 지원받고 있어요</button>' : '';
    return '<div class="cdw' + (f[3] ? ' w' : '') + '"><label class="' + cls + '"><span>' + f[1] + tag + '</span>' + tip + (f[3] === 2 ? '<textarea rows="3" maxlength="1000" data-cdi="' + k + '" placeholder="' + h + '">' + esc(v) + '</textarea>' : '<input data-cdi="' + k + '" maxlength="200" value="' + esc(v) + '" placeholder="' + h + '">') + was + '</label>' + dorm + '</div>';
  }
  function cdTable(c, s) {
    var k = s[1], L = c.T[k] || c.t[k], n = s[2].length;
    return (L.length ? '<div class="cdtb n' + n + '"><div class="cdth" aria-hidden="true">' + s[2].map(function (x) { return '<span>' + x + '</span>'; }).join('') + '<i></i></div>' + L.map(function (r, i) {
      return '<div class="cdtr">' + s[2].map(function (nm, j) {
        var p = s[3][j], a = ' data-cdr="' + k + '" data-r="' + i + '" data-c="' + j + '" aria-label="' + nm + ' ' + (i + 1) + '번째 줄"';
        var cl = function (h) { return '<label class="cdc"><span class="cdcl" aria-hidden="true">' + nm + '</span>' + h + '</label>'; };   // 폰에서는 칸 위에 이름이 보임
        if (Array.isArray(p)) return cl('<select' + a + '><option value="">' + nm + '</option>' + (r[j] && p.indexOf(r[j]) < 0 ? p.concat(r[j]) : p).map(function (x) { return '<option' + (x === r[j] ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select>');
        return cl('<input' + a + ' maxlength="200" value="' + esc(r[j]) + '" placeholder="' + p + '">');
      }).join('') + '<button type="button" class="cdx" data-cddel="' + k + '" data-r="' + i + '" aria-label="' + (i + 1) + '번째 줄 지우기">' + ico('trash') + '</button></div>';
    }).join('') + '</div>' : '<p class="mut sm cdno">없음</p>') +
      '<button type="button" class="btn sm" data-cdadd="' + k + '">' + ico('plus') + '줄 추가</button>';
  }
  /* 사진·이름 머리 (2027-01-01): 사진 칸을 크게, 상태를 글로, 바꾸기 단추를 잘 보이게. 사람 바뀜(승급·이동·퇴사)도 여기로 */
  function cdPhoto(c) {
    var k = c.pic ? 'new' : c.photo ? 'ok' : 'no', job = c.f.job || (c.mgr ? '매니저' : '점장');
    var fr = c.pic ? '<img src="' + c.pic + '" alt="새로 고른 사진">' : '<span class="cdpe">' + ico(c.photo ? 'check' : 'people') + '<b>' + (c.photo ? '사진 있음' : '사진 없음') + '</b>' + (c.photo ? '<small>시트에 등록됨</small>' : '') + '</span>';
    var msg = { 'new': '새 사진을 골랐습니다. 제출하면 바뀝니다.', ok: '등록된 사진이 있습니다. 바꿀 때만 누르세요.', no: '사진이 없습니다. 증명사진을 넣어 주세요.' }[k];
    return '<section class="card cdman"><div class="cdpf ' + k + '">' + fr + (c.pic ? '<em>새 사진</em>' : '') + '</div><div class="cdmi"><div class="cdnm"><b>' + esc(c.who) + '</b><span>' + esc(job) + '</span></div>' +
      '<p class="cdps ' + k + '">' + ico(k === 'no' ? 'alert' : k === 'new' ? 'img' : 'check') + '<span>' + msg + '</span></p>' +
      '<div class="cdpa"><label class="btn' + (k === 'no' ? ' pri' : '') + '">' + ico('img') + (k === 'no' ? '사진 넣기' : '사진 바꾸기') + '<input type="file" accept="image/*" id="cdPic" class="vh"></label>' + (c.pic ? '<button type="button" class="btn" data-cdpicx>' + ico('undo') + '새 사진 빼기</button>' : '') + '</div>' +
      '<p class="cdtip">얼굴이 가운데 오는 사진을 고르면 증명사진 비율(3:4)로 맞춰 넣습니다.</p></div>' +
      (CD.others ? '<div class="cdmv"><span>사람이 바뀌었나요?</span>' + (c.up && c.up.length ? '<button type="button" class="btn sm" data-cdmv="승급">승급</button>' : '') + '<button type="button" class="btn sm" data-cdmv="이동">매장 이동</button><button type="button" class="btn sm" data-cdmv="퇴사">퇴사</button></div>' : '') + '</section>';
  }
  function cdDraw() {
    if (!CD.cards.length) { cdPaint(cdMoves() + '<section class="card"><p class="empty">' + (CD.others ? '아직 우리 매장 관리자 카드가 없습니다.' : '취합 시트에 우리 매장 카드가 아직 없습니다. 지역장에게 알려 주세요.') + '</p>' + (CD.others ? '<p class="cdemp"><button type="button" class="btn pri" data-cdnew>' + ico('plus') + '관리자 추가</button></p>' : '') + '</section>'); cdMvBind(); return; }
    var c = CD.cards[CD.i], all = CD.cards.every(function (x) { return x.sub; });
    var at = CD.cards.map(function (x) { return x.sub ? x.sub.at : ''; }).sort().pop();
    cdPaint('<div class="cdtop">' + cdMoves() + (all ? '<p class="hb-alert b">' + ico('check') + '<span><b>' + cdYm(CD.ym) + ' 제출 완료</b> · ' + esc(at) + '<br>고칠 것이 생기면 바꿔서 다시 내면 됩니다.</span></p>'
        : '<p class="cdlead"><b>' + cdYm(CD.ym) + ' 관리자 카드</b>' + cdDue(CD) + '<span>바뀐 내용만 고치고 아래 단추를 누르면 끝납니다.</span></p>') +
      (CD.cards.length > 1 || CD.others ? '<div class="cdtabs" role="tablist">' + CD.cards.map(function (x, i) { return '<button type="button" role="tab" aria-selected="' + (i === CD.i) + '" data-cdt="' + i + '"' + (i === CD.i ? ' class="on"' : '') + '><b>' + esc(x.who) + '</b><span>' + esc(x.f.job || (x.mgr ? '매니저' : '점장')) + '</span><em data-cdn="' + i + '"></em></button>'; }).join('') + (CD.others ? '<button type="button" class="cdnew" data-cdnew>' + ico('plus') + '관리자 추가</button>' : '') + '</div>' : '') + '</div>' +
      cdPhoto(c) + '<div class="cdg">' + CD_SEC.map(function (s, si) {   // 한 줄로 위에서 아래 차례대로 (2027-01-01 사용자 선택)
        var F = Array.isArray(s[1]) ? s[1].filter(function (f) { return f[0] in c.f; }) : null; if (F && !F.length) return '';
        var body = F ? '<div class="cdfs">' + F.map(function (f) { return cdField(c, f); }).join('') + '</div>' : cdTable(c, s);
        return '<section class="card cds' + (!F && !(c.T[s[1]] || c.t[s[1]]).length ? ' no' : '') + '" data-si="' + si + '"><h2>' + s[0] + '</h2>' + (!F && s[4] ? '<p class="cdtip">' + s[4] + '</p>' : '') + body + '</section>';
      }).join('') + '</div><div class="cdbar"><span id="cdSum"></span><button class="btn pri" id="cdGo"></button></div>');
    cdBind(); cdBarUp();
  }
  function cdBarUp() {
    var n = 0, w = []; CD.cards.forEach(function (c, i) { var d = cdDiff(c), e = $('[data-cdn="' + i + '"]'); n += d.length; if (d.length) w.push((CD.cards.length > 1 ? c.who + ': ' : '') + d.join(', ')); if (e) e.textContent = d.length ? d.length + '건 바뀜' : ''; });
    var again = CD.cards.every(function (x) { return x.sub; }), b = $('#cdGo'); if (!b) return;
    var ms = CD.cards.reduce(function (a, c) { return a + cdMiss(c).length; }, 0);
    $('#cdSum').innerHTML = (ms ? '<b class="cdmb">빈칸 ' + ms + '</b> ' : '') + esc(n ? w.join(' / ') : again ? '이번 달은 이미 냈습니다.' : '바뀐 것이 없으면 그대로 누르세요.');
    b.textContent = n ? '바뀐 ' + n + '건 제출' : '변경 없음으로 제출'; b.hidden = !n && again;
  }
  function cdSec(el) {   // 그 칸 묶음만 다시 그림
    var sc = el.closest('.cds'), y = window.scrollY; if (!sc) return; var si = +sc.dataset.si; cdDraw(); window.scrollTo(0, y); return $('.cds[data-si="' + si + '"]');
  }
  function cdBind() {
    var c = CD.cards[CD.i], P = $('#page');
    $$('[data-cdt]').forEach(function (b) { b.onclick = function () { CD.i = +b.dataset.cdt; cdDraw(); }; });
    P.querySelectorAll('[data-cdk]').forEach(function (b) { b.onclick = function () { var k = b.dataset.cdk, v = b.dataset.v; c.F[k] = cdVal(c, k) === v ? c.f[k] === v ? v : '' : v; var s = cdSec(b), x = s && s.querySelector('[data-cdk="' + k + '"][data-v="' + v + '"]'); if (x) x.focus({ preventScroll: true }); }; });
    P.querySelectorAll('[data-cdi]').forEach(function (i) {
      i.oninput = function () { var k = i.dataset.cdi, w = i.closest('.cdf'), ch = i.value.trim() !== c.f[k], e = w.querySelector('.cdt'), s; c.F[k] = i.value; w.classList.toggle('ch', ch);
        if (e) e.remove(); if (ch || !i.value.trim()) { s = document.createElement('em'); s.className = 'cdt' + (ch ? ' y' : ''); s.textContent = ch ? '바뀜' : '비어 있음'; w.querySelector('span').appendChild(s); }
        cdBarUp(); };
    });
    var dm = $('[data-cddorm]'); if (dm) dm.onclick = function () { var i = $('[data-cdi="live"]'), v = i.value, on = /회사숙소/.test(v); i.value = on ? v.replace(/\s*\[?회사숙소\]?\s*/g, ' ').trim() : (v.trim() + ' [회사숙소]').trim(); dm.setAttribute('aria-pressed', !on); i.oninput(); };
    var T = function (k) { return c.T[k] || (c.T[k] = c.t[k].map(function (r) { return r.slice(); })); };
    P.querySelectorAll('[data-cdr]').forEach(function (i) { i.oninput = i.onchange = function () { T(i.dataset.cdr)[+i.dataset.r][+i.dataset.c] = i.value; cdBarUp(); }; });
    P.querySelectorAll('[data-cddel]').forEach(function (b) { b.onclick = function () {
      var k = b.dataset.cddel, i = +b.dataset.r, r = T(k).splice(i, 1)[0]; cdSec(b);
      if (r.join('').trim()) toastUndo('한 줄을 지웠습니다.', function (x, end) { T(k).splice(i, 0, r); end(); if (st.page === 'card' && CD) cdDraw(); });
    }; });
    P.querySelectorAll('[data-cdadd]').forEach(function (b) { b.onclick = function () {
      var k = b.dataset.cdadd, n = CD_SEC.filter(function (s) { return s[1] === k; })[0][2].length, r = []; while (r.length < n) r.push(''); T(k).push(r);
      var s = cdSec(b), x = s && s.querySelectorAll('.cdtr'); if (x && x.length) x[x.length - 1].querySelector('input').focus();
    }; });
    var p = $('#cdPic'); if (p) p.onchange = function () {
      if (!p.files[0]) return; cdShrink(p.files[0]).then(function (d) { var y = window.scrollY; c.pic = d; cdDraw(); window.scrollTo(0, y); }, function (e) { toast(e.message || '사진을 읽지 못했습니다.'); });
    };
    var px = $('[data-cdpicx]'); if (px) px.onclick = function () { var y = window.scrollY; c.pic = ''; cdDraw(); window.scrollTo(0, y); };
    $('#cdGo').onclick = cdTry; cdMvBind();
  }
  /* ---------- 관리자 추가 · 매장 이동 · 승급 · 퇴사 (2026-12-26): 점장이 누르면 취합 시트에 바로 적용 ---------- */
  function cdMvText(m) { return m.kind === '추가' ? '새로 추가' : m.kind === '퇴사' ? '퇴사' : m.to + '으로 ' + m.kind; }
  function cdMoves() {   // 최근 처리한 것과 되돌리기
    var L = (CD.moves || []).filter(function (m) { return m.undo; }).slice(0, 3); if (!L.length) return '';
    return '<ul class="cdmvs">' + L.map(function (m) { return '<li><span><b>' + esc(m.who) + '</b> ' + esc(cdMvText(m)) + (m.kind === '추가' ? '' : ' · ' + md(m.day)) + '</span><button type="button" class="link" data-cdundo="' + esc(m.id) + '">' + (m.kind === '추가' ? '추가 취소' : '되돌리기') + '</button></li>'; }).join('') + '</ul>';
  }
  function cdMvBind() {
    $$('#page [data-cdnew]').forEach(function (b) { b.onclick = function () { if (cdFree()) cdNew(); }; });
    $$('#page [data-cdmv]').forEach(function (b) { b.onclick = function () { if (cdFree()) (b.dataset.cdmv === '승급' ? cdUp : cdLeave)(b.dataset.cdmv, CD.cards[CD.i]); }; });
    $$('#page [data-cdundo]').forEach(function (b) { b.onclick = function () {
      if (!cdFree()) return; var m = CD.moves.filter(function (x) { return x.id === b.dataset.cdundo; })[0], add = m.kind === '추가';
      openDlg(add ? '추가 취소' : '되돌리기', '<p class="cdq"><b>' + esc(m.who) + '</b> ' + (add ? '카드를 지울까요? 방금 만든 빈 카드가 시트에서 없어집니다.' : '카드를 ' + esc(m.kind) + ' 처리하기 전으로 되돌릴까요?') + '</p>', '<button class="btn" data-close>닫기</button><button class="btn pri" id="cdUd">' + (add ? '추가 취소' : '되돌리기') + '</button>');
      $('#cdUd').onclick = function () { cdMove({ kind: '되돌리기', id: m.id }, add ? '추가를 취소했습니다.' : '되돌렸습니다.'); };
    }; });
  }
  function cdFree() { if (!cdDirty()) return true; toast('적은 내용을 먼저 제출한 뒤 눌러 주세요.'); return false; }
  function cdErr(t) { var e = $('#cdE'); e.innerHTML = t ? '<p class="hb-alert r" role="alert">' + ico('alert') + '<span>' + t + '</span></p>' : ''; if (t) e.scrollIntoView({ block: 'nearest' }); }
  function cdMove(q, msg) {
    q.pass = cdPass;
    api('cardMove', q).then(function (r) {
      if (!r.ok) {
        if (r.code === 'PW') { closeDlg(); cdGate('시간이 지나 닫혔습니다. 비밀번호를 다시 넣고 한 번 더 해 주세요.'); return; }
        if (!told(r)) { if ($('#dlg').open && $('#cdE')) cdErr(esc(oldServer(r))); else toast(oldServer(r)); } return;
      }
      if (r.code === 'DUP') { cdErr('<b>' + esc(r.err) + '</b><br>' + (r.same ? '직책이 오른 것이면 추가하지 말고, 그 사람 카드에서 「승급」을 누르면 내용이 그대로 옮겨집니다.' : '우리 매장으로 옮겨 온 사람이면 추가하지 말고, ' + esc(r.store) + '에서 「매장 이동」을 누르면 내용이 그대로 넘어옵니다.')); var g = $('#cdMk'); if (g) { g.textContent = '다른 사람입니다. 추가'; g.dataset.force = '1'; } return; }
      closeDlg(); toast(msg); window.scrollTo(0, 0); if (r.id) CD.want = r.id; cdOpen({ pass: cdPass }, 1);
    });
  }
  function cdPick(id, L, on) { return '<div class="cdseg" id="' + id + '">' + L.map(function (x) { return '<button type="button" data-v="' + x + '" aria-pressed="' + (x === on) + '"' + (x === on ? ' class="on"' : '') + '>' + x + '</button>'; }).join('') + '</div>'; }
  function cdPickOn(id, f) { $$('#' + id + ' button').forEach(function (b) { b.onclick = function () { $$('#' + id + ' button').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); f(b.dataset.v); }; }); }
  function cdUp(kind, c) {
    var job = c.up.length === 1 ? c.up[0] : '', nm = c.who + ' ' + (c.f.job || '');
    openDlg('승급', '<p class="cdq"><b>' + esc(nm) + '</b></p><fieldset class="cdf cdjb"><legend>승급한 직책</legend>' + cdPick('cdJb', c.up, job) + '</fieldset><label class="fld">승급일<input type="date" id="cdDy" value="' + esc(st.home.today) + '"></label><div class="cdeff"><b>누르면 시트에 바로 적용됩니다</b><ul id="cdEf"></ul></div><div id="cdE"></div>', '<button class="btn" data-close>닫기</button><button class="btn pri" id="cdLv">승급 처리</button>');
    var eff = function () { cdErr(''); $('#cdEf').innerHTML = (c.mgr ? ['적어 둔 내용을 새 양식으로 옮깁니다. 매니저 카드는 지우지 않고 지역장 시트에 남깁니다.', '근무 이력 비고' + (job === '점장' ? '와 점장(인턴) 승급일' : '') + '에 승급한 달을 적습니다.', '사진은 옮겨지지 않을 수 있습니다. 비어 있으면 다시 넣어 주세요.'] : ['직책이 점장으로 바뀝니다.', '근무 이력 비고와 점장(인턴) 승급일에 승급한 달을 적습니다.']).map(function (x) { return '<li>' + x + '</li>'; }).join(''); };
    cdPickOn('cdJb', function (v) { job = v; eff(); }); eff();
    $('#cdLv').onclick = function () { var d = $('#cdDy').value; if (!job) { cdErr('승급한 직책을 골라 주세요.'); return; } if (!d) { cdErr('날짜를 넣어 주세요.'); return; } cdMove({ kind: kind, id: c.id, job: job, day: d }, c.who + ' ' + job + '으로 승급 처리했습니다. 빈칸을 확인하고 제출해 주세요.'); };
  }
  function cdNew() {
    var job = '';
    openDlg('관리자 추가', '<label class="fld">이름<input id="cdNm" maxlength="20" autocomplete="off" placeholder="예: 홍길동"></label><fieldset class="cdf cdjb"><legend>직책</legend>' + cdPick('cdJb', ['점장', '부점장', '매니저'], '') + '</fieldset>' +
      '<p class="mut sm">우리 매장에 새로 온 관리자의 빈 카드를 만듭니다. 다른 대경 매장에서 옮겨 온 사람은 이전 매장에서 「매장 이동」을 누르면 됩니다.</p><div id="cdE"></div>', '<button class="btn" data-close>닫기</button><button class="btn pri" id="cdMk">추가하고 작성하기</button>');
    cdPickOn('cdJb', function (v) { job = v; reset(); });
    var g = $('#cdMk'), reset = function () { cdErr(''); g.textContent = '추가하고 작성하기'; g.dataset.force = ''; };
    $('#cdNm').oninput = reset; $('#cdNm').focus();
    g.onclick = function () { var n = $('#cdNm').value.replace(/\s+/g, ' ').trim(); if (n.length < 2) { cdErr('이름을 적어 주세요.'); $('#cdNm').focus(); return; } if (!job) { cdErr('직책을 골라 주세요.'); return; } cdMove({ kind: '추가', name: n, job: job, force: g.dataset.force === '1' }, n + ' ' + job + ' 카드를 만들었습니다. 이어서 작성해 주세요.'); };
  }
  function cdLeave(kind, c) {
    var out = kind === '퇴사', nm = c.who + (/\s/.test(c.who) || !c.f.job ? '' : ' ' + c.f.job);
    openDlg(out ? '퇴사 처리' : '매장 이동', '<p class="cdq"><b>' + esc(nm) + '</b></p>' + (out ? '' : '<label class="fld">옮길 매장<select id="cdTo"><option value="">고르세요</option>' + CD.others.map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('') + '<option value="*">다른 지역 매장 (직접 적기)</option></select></label><label class="fld" id="cdFar" hidden>다른 지역 매장 이름<input id="cdFn" maxlength="30" placeholder="예: ST 부산○○점"></label>') +
      '<label class="fld">' + (out ? '퇴사일' : '이동일') + '<input type="date" id="cdDy" value="' + esc(st.home.today) + '"></label><div class="cdeff"><b>누르면 시트에 바로 적용됩니다</b><ul id="cdEf"></ul></div><div id="cdE"></div>', '<button class="btn" data-close>닫기</button><button class="btn pri" id="cdLv">' + (out ? '퇴사 처리' : '이동 처리') + '</button>');
    var far = function () { return !out && $('#cdTo').value === '*'; }, eff = function () {
      cdErr(''); if (!out) $('#cdFar').hidden = !far(); var to = out ? '' : far() ? '' : $('#cdTo').value;
      $('#cdEf').innerHTML = (out ? ['이번 취합부터 빠집니다.', '카드는 지우지 않고 지역장 시트에 「퇴사」로 남깁니다.'] : far() ? ['대경지역 취합에서 빠집니다.', '카드는 지우지 않고 지역장 시트에 「타지역이동」으로 남깁니다.'] : ['카드가 ' + (to ? '<b>' + esc(to) + '</b>' : '새 매장') + '으로 그대로 넘어가고, 우리 매장에서는 안 보입니다.', '근무 이력에 옮긴 매장이 한 줄 추가됩니다.']).map(function (x) { return '<li>' + x + '</li>'; }).join('');
    };
    if (!out) $('#cdTo').onchange = function () { eff(); if (far()) $('#cdFn').focus(); }; eff();
    $('#cdLv').onclick = function () {
      var f = far(), to = out ? '' : f ? $('#cdFn').value.trim() : $('#cdTo').value, d = $('#cdDy').value;
      if (!out && !to) { cdErr(f ? '옮길 매장 이름을 적어 주세요.' : '옮길 매장을 골라 주세요.'); return; } if (!d) { cdErr('날짜를 넣어 주세요.'); return; }
      cdMove({ kind: kind, id: c.id, to: to, far: f, day: d }, nm + ' ' + (out ? '퇴사' : '이동') + ' 처리했습니다.');
    };
  }
  function cdShrink(file) {   // 증명사진 비율(3:4)로 가운데를 잘라 480×640
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var w = im.naturalWidth, h = im.naturalHeight, cw = Math.min(w, h * 3 / 4), ch = cw * 4 / 3, c = document.createElement('canvas'); c.width = 480; c.height = 640;
        var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 480, 640); g.drawImage(im, (w - cw) / 2, (h - ch) * .3, cw, ch, 0, 0, 480, 640); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .85));
      };
      im.onerror = function () { URL.revokeObjectURL(u); no(new Error('이 사진은 열 수 없습니다. 다른 사진을 골라 주세요.')); }; im.src = u;
    });
  }
  function cdTry() {   // 빈칸이 있으면 한 번 알려 주고, 없으면 바로 제출
    var L = CD.cards.map(function (c, i) { return [c, i, cdMiss(c)]; }).filter(function (x) { return x[2].length; }); if (!L.length) return cdSend();
    openDlg('빈칸이 남아 있습니다', L.map(function (x) { return '<div class="cdms"><b>' + esc(x[0].who) + '</b><span>' + x[2].map(esc).join(', ') + '</span></div>'; }).join('') + '<p class="mut sm">해당 없는 칸이면 그대로 내도 됩니다. 지역장 화면에 빈칸으로 표시됩니다.</p>',
      '<button class="btn" id="cdSkip">그대로 제출</button><button class="btn pri" id="cdFill">빈칸 채우기</button>');
    $('#cdSkip').onclick = function () { closeDlg(); cdSend(); };
    $('#cdFill').onclick = function () {
      closeDlg(); CD.i = L[0][1]; cdDraw(); var e = $$('#page .cds .cdt').filter(function (x) { return !x.classList.contains('y') && L[0][2].some(function (n) { return x.parentElement.textContent.indexOf(n) === 0; }); })[0];
      if (e) { e.scrollIntoView({ block: 'center' }); var q = e.closest('.cdf').querySelector('input,textarea,button'); if (q) q.focus({ preventScroll: true }); }
      else if (L[0][2].indexOf('사진') >= 0 && $('.cdman')) { $('.cdman').scrollIntoView({ block: 'center' }); $('#cdPic').focus({ preventScroll: true }); }
    };
  }
  function cdSend() {
    var n = 0, body = CD.cards.map(function (c) {
      var o = { id: c.id, f: {}, t: {} }; n += cdDiff(c).length;
      Object.keys(c.F).forEach(function (k) { if (String(c.F[k]).trim() !== c.f[k]) o.f[k] = [c.f[k], c.F[k]]; });
      Object.keys(c.T).forEach(function (k) { var L = cdRows(c.T[k]); if (JSON.stringify(L) !== JSON.stringify(c.t[k])) o.t[k] = [c.t[k], L]; });
      if (c.pic) o.photo = c.pic.split(',')[1]; return o;
    });
    api('cardSave', { pass: cdPass, cards: body }).then(function (r) {
      if (!r.ok) {
        if (r.code === 'PW') { toast('시간이 지나 저장하지 못했습니다. 비밀번호를 넣으면 이어서 낼 수 있습니다.'); cdAgain(); return; }
        if (!told(r)) toast(oldServer(r)); return;
      }
      (st.home.reg || []).forEach(function (x) { if (x.card) { x.done = true; x.card.done = x.card.n; } });
      CD.cards.forEach(function (c) { c.F = {}; c.T = {}; c.pic = ''; });
      toast(n ? '제출했습니다. 바뀐 ' + n + '건이 시트에 저장됐습니다.' : '「변경 없음」으로 제출했습니다.'); window.scrollTo(0, 0); cdOpen({ pass: cdPass }, 1);
    });
  }
  function cdAgain() {   // 30분이 지났을 때: 적은 내용은 그대로 두고 비밀번호만 다시
    openDlg('비밀번호 확인', '<label class="fld">비밀번호<input type="password" id="cdPw2" autocomplete="current-password" maxlength="60"></label>', '<button class="btn" data-close>닫기</button><button class="btn pri" id="cdPwGo">확인하고 제출</button>');
    var f = function () { var v = $('#cdPw2').value; if (!v) return; api('cardOpen', { pw: v }).then(function (r) { if (!r.ok) { if (!told(r)) toast(r.err); return; } cdPass = r.pass; closeDlg(); cdSend(); }); };
    $('#cdPwGo').onclick = f; $('#cdPw2').onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); $('#cdPwGo').click(); } }; $('#cdPw2').focus();
  }
  /* 지역장: 취합 현황 */
  function cdAdmin() {
    cdPaint('<section class="card">' + skel(6) + '</section>');
    api('cardOpen', {}).then(function (r) {
      if (st.page !== 'card' || r.code === 'AUTH') return;
      if (!r.ok) { cdPaint('<div class="hb-alert r">' + ico('alert') + '<span>' + esc(oldServer(r)) + '</span></div>'); return; }
      var ok = function (s) { return s.cards.every(function (c) { return c.sub; }); }, D = r.stores.filter(ok), W = r.stores.filter(function (s) { return !ok(s); });
      var chg = D.filter(function (s) { return s.cards.some(function (c) { return c.sub.diff.length; }); }), same = D.filter(function (s) { return chg.indexOf(s) < 0; });
      cdPaint('<section class="card cdsum"><div class="cdl"><b>' + cdYm(r.ym) + ' 취합</b>' + (W.length ? cdDue(r) : '<span class="chp c-ok">' + ico('check') + '모두 제출</span>') + '<a class="btn sm" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + ico('ext') + '취합 시트 열기</a></div>' +
        '<div class="cdnum"><div><b>' + D.length + '</b><small>/ ' + r.stores.length + '곳</small><span>제출</span></div><div class="' + (W.length ? 'w' : '') + '"><b>' + W.length + '</b><small>곳</small><span>아직</span></div><div><b>' + chg.length + '</b><small>곳</small><span>바뀐 내용 있음</span></div></div>' +
        '<div class="cdpg"><i style="width:' + (r.stores.length ? D.length / r.stores.length * 100 : 0) + '%"></i></div></section><div class="cda">' +
        (W.length ? '<section class="card"><h2>' + ico('hglass') + '아직 안 낸 매장 <span class="cnt">' + W.length + '</span><span style="margin-left:auto">' + ndBtn('c', 'card', W.length, 1) + '</span></h2><div class="cdch">' + W.map(function (s) { var n = s.cards.filter(function (c) { return !c.sub; }); return '<span>' + esc(s.store) + (n.length < s.cards.length ? ' <small>' + esc(n[0].who) + ' 남음</small>' : '') + '</span>'; }).join('') + '</div></section>' : '') +
        (function () { var B = []; r.stores.forEach(function (s) { s.cards.forEach(function (c) { if (c.sub && c.sub.miss) B.push('<li><b>' + esc(s.store) + '</b> ' + esc(c.who) + '<span>' + esc(c.sub.miss) + '</span></li>'); }); }); return B.length ? '<section class="card"><h2>' + ico('alert') + '빈칸이 남은 사람 <span class="cnt">' + B.length + '</span></h2><ul class="cdbl">' + B.join('') + '</ul></section>' : ''; })() +
        (r.moves && r.moves.length ? '<section class="card"><h2>' + ico('people') + '추가·이동·승급·퇴사 <span class="cnt">' + r.moves.length + '</span></h2><ul class="cdbl cdml">' + r.moves.map(function (m) { return '<li><em class="' + (m.kind === '추가' || m.kind === '승급' ? 'a' : m.kind === '퇴사' ? 'x' : 'm') + '">' + esc(m.kind) + '</em><b>' + esc(m.store) + '</b> ' + esc(m.who) + '<span>' + (m.to ? esc(m.to) + '으로 · ' : '') + md(m.day) + '</span></li>'; }).join('') + '</ul></section>' : '') +
        '<section class="card cdc"><h2>' + ico('edit') + '바뀐 내용 <span class="cnt">' + chg.length + '</span></h2>' + (chg.length ? chg.map(function (s) {
          return s.cards.filter(function (c) { return c.sub.diff.length; }).map(function (c) {
            var K = []; c.sub.diff.forEach(function (d) { if (K.indexOf(d[0]) < 0) K.push(d[0]); });
            return '<details class="cdd"><summary><b>' + esc(s.store) + '</b><span>' + esc(c.who) + '</span><em>' + esc(K.join(', ')) + '</em></summary><ul>' + c.sub.diff.map(function (d) {
              return '<li><b>' + esc(d[0]) + '</b><div>' + (d[1] ? '<s>' + esc(d[1]).replace(/\n/g, '<br>') + '</s>' : '') + (d[2] ? '<ins>' + esc(d[2]).replace(/\n/g, '<br>') + '</ins>' : '<ins class="x">지움</ins>') + '</div></li>'; }).join('') + '</ul><p class="mut sm">' + esc(c.sub.at) + ' 제출 · 시트에 저장됨</p></details>'; }).join('');
        }).join('') : '<p class="empty">아직 바뀐 내용을 낸 매장이 없습니다.</p>') + '</section>' +
        '<section class="card"><h2>' + ico('check') + '변경 없음 <span class="cnt">' + same.length + '</span></h2>' + (same.length ? '<div class="cdch ok">' + same.map(function (s) { return '<span>' + esc(s.store) + '</span>'; }).join('') + '</div>' : '<p class="empty">아직 없습니다.</p>') +
        (r.none.length ? '<p class="cdnote">' + ico('info') + '<span><b>' + esc(r.none.join(', ')) + '</b>' + (r.moves ? '은 관리자 카드가 없어 취합에서 빠져 있습니다. 그 매장이 허브에서 「관리자 추가」를 누르면 들어옵니다.' : '은 시트에 카드가 없어 취합에서 빠져 있습니다. 시트에 카드 탭을 추가하면 10분 안에 저절로 들어옵니다.') + '</span></p>' : '') +
        (r.lost.length ? '<p class="cdnote y">' + ico('alert') + '<span>탭 이름의 매장명을 확인해 주세요: <b>' + esc(r.lost.join(', ')) + '</b></span></p>' : '') + '</section></div>');
    });
  }

  /* ---------- 실비정산 (2026-12-27, 지역장만): 운행·식대만 적으면 회사 양식 시트에 자동 기입하고, 카드 내역과 저절로 대조 ----------
     자료는 달별 구글 시트가 원본. 개인 정보(이름·주소·차량)는 모두 서버가 보내며 이 공개 파일에는 적지 않음 */
  var CS = null, csYm = '', csTab = 'trip';   // CS: 서버가 보낸 그 달 자료 (costGet)
  var CS_TABS = [['trip', '운행'], ['exp', '계정·사용내역'], ['chk', '신청·대조'], ['fin', '결의서']];
  function won(n) { return n === null || n === undefined ? '–' : Math.round(n).toLocaleString('ko-KR'); }
  function csDays(ym) { return new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5), 0)).getUTCDate(); }
  function csMove(ym, n) { return ymdOf(new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5) - 1 + n, 1))).slice(0, 7); }
  function csKey(p) { return String(p || '').replace(/\([^)]*\)/g, '').replace(/^\s*[A-Za-z]{2}\s+/, '').replace(/\s/g, '').replace(/(구역|점)$/, ''); }   // 서버 costKey_와 같은 기준
  function csDist(a, b) {   // 거리표: 같은 방향 먼저, 없으면 반대 방향 거리만
    var f = function (x, y) { return CS.dist.filter(function (d) { return csKey(d.from) === csKey(x) && csKey(d.to) === csKey(y); })[0]; }, d = f(a, b), r = d ? null : f(b, a);
    return d ? { km: d.km, t1: d.t1, t2: d.t2 } : r ? { km: r.km, t1: '', t2: '' } : { km: null, t1: '', t2: '' };
  }
  function csLeg(d, a, b, why) { var x = csDist(a, b); return { d: d, from: a, to: b, why: why, km: x.km, t1: x.t1, t2: x.t2, over: false, nocar: false, how: '', x: [null, null, null, ''] }; }
  function csBack(to) { return to === CS.home ? '퇴근 자가이동' : to === CS.stay ? '퇴근 숙소이동' : '퇴근 이동'; }
  function csFix(k) { return CS.exps.filter(function (e) { return e.fix === k; })[0] || null; }
  function csMeal() { return CS.exps.reduce(function (a, e) { return a + (e.acct === '복리-업무식대' ? e.amt || 0 : 0); }, 0); }
  function csTotal() { return CS.exps.reduce(function (a, e) { return a + (e.amt || 0); }, 0); }
  /* 광주 자가 왕복 한도 (서버 costCap_과 같은 기준): 광주로 출발한 달 기준으로 왕복을 세어 3번째 왕복부터 가는 길·돌아오는 길 모두 0원.
     지난달 끝에 광주로 간 왕복은 CS.carry로 이어받음. 차 안 쓴 구간은 세지 않고, 광주와 상관없는 구간의 지원초과는 직접 고른 대로 둠 */
  function csHomeLeg(t) { return t.nocar ? '' : t.to === CS.home ? 'a' : t.from === CS.home ? 'b' : ''; }
  function csCap(L) {
    var n = 0, open = CS.carry === 'over' ? true : CS.carry === 'ok' ? false : null;
    L.map(function (t, i) { return [t, i]; }).sort(function (a, b) { return a[0].d < b[0].d ? -1 : a[0].d > b[0].d ? 1 : a[1] - b[1]; }).forEach(function (x) {
      var t = x[0], k = csHomeLeg(t); if (t.nocar) { t.over = false; return; } if (!k) return;
      if (k === 'a') { n++; t.over = n > CS.homeMax; t.nth = n; open = t.over; } else { t.over = open === true; open = null; }
      t.auto = true; if (t.over) t.km = null; else if (t.km === null) t.km = csDist(t.from, t.to).km;
    });
    return L;
  }
  /* 그날 간 곳: 근무현황 비고 → 없으면 그날 식대 내용에서 매장 이름을 찾음 */
  function csPlaces(d) {
    var S = st.home.stores || [], sh = CS.shift[d] || {}, one = function (t) { var p = planPlaces(t, S); return p.ask.length || !p.text ? [] : p.text.split(/,(?![^(]*\))/).map(function (x) { var m = x.match(/^(.*?)\s*(?:\((.*)\))?$/); return { p: m[1].trim(), why: /폐점/.test(m[2] || '') ? '폐점작업' : '매장방문' }; }); };
    var L = one(sh.n || ''); if (L.length) return { L: L, by: '근무현황' };
    var e = CS.exps.filter(function (x) { return x.date === d && !x.fix; }); for (var i = 0; i < e.length; i++) { L = one(e[i].text.replace(/\([^)]*,[^)]*\)/g, '')); if (L.length) return { L: L.slice(0, 1), by: '식대 내역' }; }
    return { L: [], by: '' };
  }
  function csOn(d) { var s = (CS.shift[d] || {}).s; return !!s && (isWork(s) || /반차$/.test(s)); }
  /* 이틀 넘게 쉬기 전날은 자가로 가고, 쉬고 나서는 자가에서 출발. 하루만 쉬면 숙소에 머무는 것으로 봄 */
  function csRest(d, dir) { var n = 0, x = addDays(d, dir); while (CS.shift[x] && !csOn(x) && n < 9) { n++; x = addDays(x, dir); } return n > 1 ? CS.home : CS.stay; }
  function csLegs(d, P) {
    var a = csRest(d, -1), z = csRest(d, 1), L = [], at = a;
    P.forEach(function (p, i) { L.push(csLeg(d, at, p.p, i ? '매장 이동' : '출근 ' + p.why)); at = p.p; });
    L.push(csLeg(d, at, z, csBack(z))); return L;
  }
  function csDrafts() {   // 근무일인데 운행이 없는 날 (오늘까지)
    var out = [], n = csDays(CS.ym);
    for (var i = 1; i <= n; i++) {
      var d = CS.ym + '-' + ('0' + i).slice(-2); if (d > st.home.today) break;
      if (!csOn(d) || CS.no.indexOf(d) >= 0 || CS.trips.some(function (t) { return t.d === d; })) continue;
      var P = csPlaces(d); out.push({ d: d, by: P.by, legs: P.L.length ? csLegs(d, P.L) : [] });
    }
    var all = CS.trips.map(function (t) { return Object.assign({}, t); }); out.forEach(function (o) { all = all.concat(o.legs); }); csCap(all); return out;
  }
  function csReady(o) { return o.legs.length && o.legs.every(function (t) { return t.over || t.nocar || t.km; }); }

  function csSure(o) { return csReady(o) && o.by === '근무현황'; }   // 식대로 짐작한 날은 차를 썼는지 알 수 없어 「모두 맞아요」에서 뺌

  /* 카드 내역과 대조: 금액+날짜 → 금액 → 날짜+계정 순으로 짝을 찾음 */
  function csMatch() {
    var A = CS.exps.filter(function (e) { return e.amt; }), B = CS.cards.filter(function (c) { return c.state !== '기안취소'; }), ub = {}, ua = {}, bad = [], ok = 0;
    var amt = function (c) { return c.req === null ? c.sale : c.req; };
    var pass = function (f, why) { A.forEach(function (e, i) { if (ua[i]) return; for (var j = 0; j < B.length; j++) if (!ub[j] && f(e, B[j])) { ua[i] = ub[j] = 1; var w = why(e, B[j]); if (w) bad.push({ k: w, e: e, c: B[j] }); else ok++; return; } }); };
    var acct = function (e, c) { return e.acct === c.acct ? '' : '계정 다름'; };
    pass(function (e, c) { return amt(c) === e.amt && c.date === e.date && c.acct === e.acct; }, function () { return ''; });
    pass(function (e, c) { return amt(c) === e.amt && c.date === e.date; }, acct);
    pass(function (e, c) { return amt(c) === e.amt && c.acct === e.acct && (e.fix || Math.abs(dDiff(c.date, e.date)) <= 3); }, function (e) { return e.fix ? '' : '날짜 다름'; });
    pass(function (e, c) { return c.date === e.date && c.acct === e.acct; }, function () { return '금액 다름'; });
    A.forEach(function (e, i) { if (!ua[i]) bad.push({ k: '카드 내역에 없음', e: e }); });
    B.forEach(function (c, j) { if (!ub[j]) bad.push({ k: '내 기록에 없음', c: c }); });
    return { ok: ok, bad: bad, sum: B.reduce(function (a, c) { return a + (amt(c) || 0); }, 0), part: B.filter(function (c) { return c.req !== null && c.sale !== null && c.req !== c.sale; }), n: B.length };
  }

  /* ----- 화면 ----- */
  function csHead() {
    var ym = csYm || st.home.today.slice(0, 7);
    return '<div class="ph"><div><div class="crumb">홈<span>›</span>실비정산</div><h1>실비정산' + phs('운행과 식대만 적으면 회사 양식 시트에 자동으로 들어갑니다. 지역장만 볼 수 있습니다') + '</h1></div>' +
      '<div class="csnav"><button class="btn sm" data-csm="-1" aria-label="지난달">' + ico('left') + '</button><b>' + ym.slice(0, 4) + '년 ' + +ym.slice(5) + '월</b><button class="btn sm" data-csm="1" aria-label="다음 달">' + ico('right') + '</button></div></div>';
  }
  function drawCost() {
    if (!isAdmin()) return go('home');
    if (!csYm) csYm = st.home.today.slice(0, 7);
    if (CS && CS.ym === csYm) return csPaint();
    $('#page').innerHTML = csHead() + '<section class="card">' + skel(6) + '</section>'; csNavBind();
    var ym = csYm; api('costGet', { ym: ym }).then(function (r) { if (st.page !== 'cost' || csYm !== ym) return; if (!r.ok) { if (r.code !== 'AUTH') { $('#page').innerHTML = csHead() + '<section class="card"><p class="hb-alert r" role="alert">' + ico('alert') + '<span>' + esc(oldServer(r)) + '</span></p></section>'; csNavBind(); } return; } CS = r; csPaint(); });
  }
  function csNavBind() { $$('[data-csm]').forEach(function (b) { b.onclick = function () { csYm = csMove(csYm, +b.dataset.csm); drawCost(); }; }); }
  function csPaint() {
    if (!CS.file) {
      $('#page').innerHTML = csHead() + '<section class="card csnew">' + ico('file') + '<b>' + +CS.ym.slice(5) + '월 정산 파일이 아직 없습니다</b><p class="muted sm">' + (CS.prev ? +CS.prev.slice(5) + '월 파일의 양식과 차량 정보를 복사하고 내용은 비워서 새로 만듭니다.' : '복사할 지난 파일을 찾지 못했습니다.') + '</p>' + (CS.prev ? '<button class="btn pri" id="csNew">' + ico('plus') + +CS.ym.slice(5) + '월 정산 시작</button>' : '') + '</section>';
      csNavBind(); var nb = $('#csNew'); if (nb) nb.onclick = function () { nb.disabled = true; api('costNew', { ym: CS.ym }).then(function (r) { if (!r.ok) { nb.disabled = false; if (!told(r)) alert(oldServer(r)); return; } CS = r; csTab = 'trip'; toast('새 정산 파일을 만들었습니다.'); csPaint(); }); };
      return;
    }
    var dr = csDrafts(), m = CS.cards.length ? csMatch() : null, meal = csMeal(), left = CS.mealMax - meal, p = Math.min(100, Math.round(meal / CS.mealMax * 100)), lv = left < 0 ? 'r' : p >= 90 ? 'y' : 'b';
    var one = function (t, v, s, c) { return '<div class="csk' + (c ? ' ' + c : '') + '"><span>' + t + '</span><b>' + v + '</b><small>' + s + '</small></div>'; };
    var F = csFix('fuel'), T = csFix('toll'), U = csFix('sub'), cnt = { trip: dr.length, chk: m ? m.bad.length : 0 };
    $('#page').innerHTML = csHead() +
      '<section class="card cssum"><div class="cstot"><span>이번 달 합계</span><b>' + won(csTotal()) + '<small>원</small></b><a class="btn sm" href="' + esc(safeUrl(CS.file.url)) + '" target="_blank" rel="noopener noreferrer">' + ico('ext') + '정산 시트</a></div>' +
      '<div class="csmeal ' + lv + '"><div><span>업무식대</span><b>' + won(meal) + '</b><small>/ ' + won(CS.mealMax) + '원</small><em>' + (left < 0 ? won(-left) + '원 초과 · 블럭장 승인 필요' : won(left) + '원 남음') + '</em></div><div class="csbar"><i style="width:' + p + '%"></i></div></div>' +
      '<div class="csks">' + one('유류비', won(F && F.amt), won(CS.km) + 'km') + one('자가운전보조금', won(U && U.amt), '운행거리로 자동') + one('통행료', won(T && T.amt), T && T.amt ? '하이패스 합계' : '하이패스 엑셀 전', T && T.amt ? '' : 'y') + '</div></section>' +
      '<div class="cstabs" role="tablist">' + CS_TABS.map(function (t, i) { return '<button role="tab" aria-selected="' + (t[0] === csTab) + '" class="' + (t[0] === csTab ? 'on' : '') + '" data-cst="' + t[0] + '"><i>' + (i + 1) + '</i>' + t[1] + (cnt[t[0]] ? '<span class="cnt">' + cnt[t[0]] + '</span>' : '') + '</button>'; }).join('') + '</div>' +
      '<div id="csB">' + (csTab === 'trip' ? csTripHtml(dr) : csTab === 'exp' ? csExpHtml() : csTab === 'chk' ? csChkHtml(m) : csFinHtml(m, dr)) + '</div>';
    csNavBind(); csBind(dr);
  }
  function csRoute(L) { return L.map(function (t, i) { return (i ? '' : '<span>' + esc(t.from) + '</span>') + '<i>→</i><span>' + esc(t.to) + '</span>'; }).join(''); }
  function csLegKm(L) { return L.reduce(function (a, t) { return a + (t.km || 0); }, 0); }
  function csOdd() {   // 같은 구간인데 이 달 안에서 거리가 다른 것
    var m = {}, o = []; CS.trips.forEach(function (t) { if (t.over || !t.km) return; var k = csKey(t.from) + '>' + csKey(t.to); (m[k] = m[k] || []).push(t); });
    Object.keys(m).forEach(function (k) { var c = {}; m[k].forEach(function (t) { (c[t.km] = c[t.km] || []).push(t); }); var v = Object.keys(c); if (v.length < 2) return; v.sort(function (a, b) { return c[a].length - c[b].length; }); o.push({ t: c[v[0]][0], km: +v[0], usual: +v[v.length - 1] }); }); return o;
  }
  function csTripHtml(dr) {
    var ready = dr.filter(csSure), odd = csOdd(), days = [], h = '';
    CS.trips.forEach(function (t) { var x = days[days.length - 1]; if (!x || x.d !== t.d) days.push(x = { d: t.d, L: [] }); x.L.push(t); });
    if (CS.unitAsk) h += '<p class="hb-alert y">' + ico('alert') + '<b>유류 단가 확인</b><span>지난달 단가 ' + won(CS.unit) + '원이 들어 있습니다. 이번 달 공지 단가로 바꿔 주세요.</span><button class="btn sm" data-csu>단가 바꾸기</button></p>';
    odd.forEach(function (o) { h += '<p class="hb-alert y">' + ico('alert') + '<b>거리가 다릅니다</b><span>' + md(o.t.d) + ' ' + esc(o.t.from) + ' → ' + esc(o.t.to) + '이 ' + o.km + 'km입니다. 다른 날은 ' + o.usual + 'km입니다.</span><button class="btn sm" data-csed="' + o.t.d + '">고치기</button></p>'; });
    if (dr.length) h += '<section class="card"><h2>' + ico('cal') + '운행을 확인할 날 <span class="mut sm">' + dr.length + '일</span>' + (ready.length > 1 ? '<button class="btn sm pri" data-csall>' + ico('check') + ready.length + '일 모두 맞아요</button>' : '') + '</h2><p class="hint csh">근무현황에 적은 곳과 지난번 거리·시각으로 만든 초안입니다. 실제와 다르면 고쳐 주세요.' + (dr.some(function (o) { return o.by === '식대 내역'; }) ? ' 「식대 내역 기준」인 날은 차를 썼는지 알 수 없으니 하루씩 골라 주세요.' : '') + '</p><ul class="csl">' + dr.map(function (o) {
      var ok = csReady(o), over = o.legs.some(function (t) { return t.over; });
      return '<li class="dr"><div class="csd"><b>' + md(o.d) + '</b><small>' + (o.by ? o.by + ' 기준' : '간 곳 모름') + '</small></div><div class="csr">' + (o.legs.length ? csRoute(o.legs) + '<em>' + (ok ? csLegKm(o.legs) + 'km' + (over ? ' · 자가 왕복 ' + CS.homeMax + '회 초과분 0원' : '') : '처음 가는 구간이라 거리를 적어야 합니다') + '</em>' : '<em>어디로 갔는지 근무현황에 적혀 있지 않습니다</em>') + '</div>' +
        '<div class="csa">' + (ok ? '<button class="btn sm pri" data-csok="' + o.d + '">맞아요</button>' : '') + '<button class="btn sm' + (ok ? '' : ' pri') + '" data-csed="' + o.d + '">' + (o.legs.length ? '고치기' : '간 곳 고르기') + '</button><button class="btn sm" data-csno="' + o.d + '">운행 없음</button></div></li>';
    }).join('') + '</ul></section>';
    h += '<section class="card"><h2>' + ico('swap') + '운행 기록 <span class="mut sm">' + days.length + '일 · ' + won(CS.km) + 'km</span><button class="btn sm" data-csed="">' + ico('plus') + '운행 추가</button></h2><p class="csunit">유류 단가 <b>' + won(CS.unit) + '원/km</b><button class="link" data-csu>바꾸기</button></p>' +
      (days.length ? '<ul class="csl">' + days.map(function (x) {
        var km = csLegKm(x.L), over = x.L.filter(function (t) { return t.over; }).length, nc = x.L.filter(function (t) { return t.nocar; }).length;
        return '<li data-csed="' + x.d + '" role="button" tabindex="0"><div class="csd"><b>' + md(x.d) + '</b></div><div class="csr">' + csRoute(x.L) + (over || nc ? '<em>' + [over ? '지원초과 ' + over + '구간 0원' : '', nc ? '차 안 씀 ' + nc + '구간' : ''].filter(Boolean).join(' · ') + '</em>' : '') + '</div><div class="csn"><b>' + won(km * CS.unit) + '원</b><small>' + won(km) + 'km</small></div></li>';
      }).join('') + '</ul>' : '<p class="empty">아직 적은 운행이 없습니다.</p>') + '</section>';
    if (CS.no.length) h += '<p class="hint">운행 없는 날: ' + CS.no.map(function (d) { return md(d) + ' <button class="link" data-csyes="' + d + '">되돌리기</button>'; }).join(', ') + '</p>';
    return h + csTableHtml();
  }
  /* 거리표: 대구 숙소·광주 자가 ↔ 장소. 같은 건물 매장(ST·KM 등)은 서버 costKey_처럼 한 줄로 봄. 거리는 서버가 보내며 이 파일에는 적지 않음 */
  function csTable() {
    var ks = csKey(CS.stay), kh = csKey(CS.home), m = {};
    var row = function (p) { var k = csKey(p); return m[k] = m[k] || { p: p, s: null, h: null, memo: '' }; };
    CS.dist.forEach(function (d) {
      var a = csKey(d.from), b = csKey(d.to), out = a === ks || a === kh, base = out ? a : b === ks || b === kh ? b : '', p = out ? d.to : d.from;
      if (!base || csKey(p) === ks || csKey(p) === kh) return;
      var o = row(p), f = base === ks ? 's' : 'h';
      if (d.km !== null && (o[f] === null || out)) o[f] = d.km;   // 같은 방향(숙소·자가 → 장소) 값을 먼저 씀
      if (d.memo) o['m' + f] = d.memo;
    });
    (st.home.stores || []).forEach(row);
    return Object.keys(m).map(function (k) { var o = m[k]; o.memo = o.ms && o.mh && o.ms === o.mh ? o.ms : [o.ms ? '숙소: ' + o.ms : '', o.mh ? '광주: ' + o.mh : ''].filter(Boolean).join(' · '); return o; }).sort(function (x, y) { return (x.s === null ? 9e3 : x.s) - (y.s === null ? 9e3 : y.s) || (x.p < y.p ? -1 : 1); });
  }
  function csTableHtml() {
    var T = csTable(), chk = T.filter(function (o) { return o.memo || o.s === null || o.h === null; }).length, v = function (n) { return n === null ? '<b class="cy">기록 없음</b>' : '<b>' + n + '<small>km</small></b>'; };
    return '<details class="card csdt"><summary><h2>' + ico('flow') + '거리표 <span class="mut sm">' + T.length + '곳</span>' + (chk ? '<span class="tag y">확인 ' + chk + '곳</span>' : '') + '</h2></summary>' +
      '<p class="hint csh">대구 숙소·광주 자가 기준 거리입니다. 운행을 적을 때 이 거리가 먼저 들어갑니다. 같은 건물 매장은 한 줄로 보고, 가는 길·오는 길은 같은 거리입니다. 줄을 누르면 고칠 수 있습니다.</p>' +
      '<ul class="csl csdl"><li class="hd" aria-hidden="true"><div class="csr one"><span>장소</span></div><div class="csn"><span>대구 숙소</span></div><div class="csn"><span>광주 자가</span></div></li>' + T.map(function (o, i) {
        return '<li data-csdt="' + i + '" role="button" tabindex="0"><div class="csr one"><span>' + esc(o.p) + '</span>' + (o.memo ? '<em class="cy">' + esc(o.memo) + '</em>' : '') + '</div><div class="csn">' + v(o.s) + '</div><div class="csn">' + v(o.h) + '</div></li>';
      }).join('') + '</ul></details>';
  }
  function csDistDlg(o) {
    openDlg('거리 고치기', '<p class="csbig">' + esc(o.p) + '</p><div class="cs2"><label class="fld">대구 숙소 ↔ (km)<input id="csKs" inputmode="decimal" value="' + (o.s === null ? '' : o.s) + '"></label><label class="fld">광주 자가 ↔ (km)<input id="csKh" inputmode="decimal" value="' + (o.h === null ? '' : o.h) + '"></label></div>' +
      '<p class="hint">네이버 길찾기에서 소요시간 차이가 5분 이내면 거리가 긴 경로로 적습니다. 가는 길·오는 길 모두 이 거리로 바뀌고, 이미 적은 운행 기록은 그대로입니다.</p>' + (o.memo ? '<p class="hb-alert y">' + ico('alert') + '<span>' + esc(o.memo) + '</span></p>' : '') + '<p class="err" id="csE" role="alert"></p>', '<span style="flex:1"></span><button class="btn pri" id="csGo">저장</button>');
    $('#csGo').onclick = function () {
      var num = function (id) { var t = $(id).value.replace(/[^\d.]/g, ''); return t === '' ? '' : +t; }, a = num('#csKs'), b = num('#csKh');
      if (a === '' && b === '') { $('#csE').textContent = '거리를 하나 이상 적어 주세요.'; return; }
      if ([a, b].some(function (x) { return x !== '' && (!(x > 0) || x > 999); })) { $('#csE').textContent = '거리를 다시 확인해 주세요.'; return; }
      var go = $('#csGo'); go.disabled = true;
      api('costDist', { ym: CS.ym, place: o.p, stay: a, home: b }).then(function (r) {
        go.disabled = false; if (!r.ok) { if (!told(r)) alert(oldServer(r)); return; }
        CS = r; closeDlg(); if (st.page === 'cost') csPaint(); toast(o.p + ' 거리를 바꿨습니다.');
      });
    };
  }
  function csExpHtml() {
    var L = CS.exps.map(function (e, i) { return [e, i]; }).filter(function (x) { return !x[0].fix; });
    return '<section class="card"><h2>' + ico('list') + '계정·사용내역 <span class="mut sm">' + L.length + '건</span><button class="btn sm pri" data-cse="-1">' + ico('plus') + '내역 추가</button></h2>' +
      (L.length ? '<ul class="csl">' + L.map(function (x) {
        var e = x[0];
        return '<li data-cse="' + x[1] + '" role="button" tabindex="0"><div class="csd"><b>' + md(e.date) + '</b></div><div class="csr one"><span>' + esc(e.text) + '</span><em>' + esc(e.acct) + (e.r ? ' · 현금·타카드 · ' + (e.pic ? '사진 있음' : '<b class="cy">사진 없음</b>') : '') + (e.note ? ' · ' + esc(e.note.replace(/\s+/g, ' ')) : '') + '</em></div><div class="csn">' + (e.amt === null ? '<b class="cy">금액 없음</b>' : '<b>' + won(e.amt) + '원</b>') + '</div></li>';
      }).join('') + '</ul>' : '<p class="empty">아직 적은 내역이 없습니다.</p>') + '</section>';
  }
  /* 매달 고정으로 현금경비신청하는 3줄: 금액이 아직 없어도 늘 보여 줌 (서버 costAuto_와 같은 적요·계정) */
  var CS_FIX3 = [['fuel', '자차유류비', '여비-시외교통비', '운행을 적으면 채워집니다'], ['toll', '하이패스', '여비-시외교통비', '위 1번에서 하이패스 엑셀을 올리면 채워집니다'], ['sub', '자가운전보조금', '기타소모품비', '운행을 적으면 채워집니다']];
  function csAsk() {   // Nobill에 직접 넣을 현금경비신청 목록: 고정 3줄 먼저, 그다음 현금·다른 카드
    var last = CS.ym + '-' + ('0' + csDays(CS.ym)).slice(-2);
    return CS_FIX3.map(function (f) { var e = csFix(f[0]); return e ? Object.assign({ wait: f[3] }, e) : { fix: f[0], text: CS.me + ' ' + f[1], acct: f[2], date: last, amt: null, wait: f[3] }; })
      .concat(CS.exps.filter(function (e) { return e.amt && !e.fix && e.r; }));
  }
  function csCopyRow(e, i) {
    var no = e.amt === null || e.amt === undefined;
    return '<li><div class="csr one"><span>' + esc(e.text) + '</span><em>' + esc(e.acct) + ' · ' + md(e.date) + (no ? ' · ' + esc(e.wait || '금액을 적어 주세요') : '') + '</em></div><div class="csa"><button class="btn sm" data-csc="t' + i + '">' + ico('copy') + '적요</button>' + (no ? '<span class="tag y">금액 대기</span>' : '<button class="btn sm" data-csc="a' + i + '">' + ico('copy') + won(e.amt) + '</button>') + '</div></li>';
  }
  function csChkHtml(m) {
    var A = csAsk(), T = csFix('toll');
    var h = '<section class="card"><h2><i class="csno">1</i>하이패스 엑셀 올리기' + (CS.tollRows ? '<span class="tag ok">올림</span>' : '') + '</h2><p class="hint csh">하이패스 사이트에서 받은 엑셀을 그대로 올리면 증빙 시트에 들어가고 합계가 계산됩니다.</p><div class="csup"><label class="btn' + (CS.tollRows ? '' : ' pri') + '">' + ico('file') + (CS.tollRows ? '다시 올리기' : '엑셀 고르기') + '<input type="file" accept=".xls,.xlsx,.csv" data-csf="toll" hidden></label>' + (T && T.amt ? '<span>통행료 <b>' + won(T.amt) + '원</b></span>' : '') + '</div></section>' +
      '<section class="card"><h2><i class="csno">2</i>경비카드 사이트에서 현금경비신청 <span class="mut sm">' + A.length + '건</span><a class="btn sm" href="https://www.nobill.co.kr" target="_blank" rel="noopener noreferrer">' + ico('ext') + 'Nobill 열기</a></h2><p class="hint csh">신청은 직접 하셔야 합니다. 단추를 누르면 적요와 금액이 복사됩니다.</p>' +
        '<p class="cssub">매달 고정 3줄</p><ul class="csl">' + A.slice(0, 3).map(csCopyRow).join('') + '</ul>' +
        '<p class="cssub">현금·다른 카드 <span class="mut sm">' + (A.length - 3) + '건</span></p>' + (A.length > 3 ? '<ul class="csl">' + A.slice(3).map(function (e, j) { return csCopyRow(e, j + 3); }).join('') + '</ul>' : '<p class="empty">이번 달은 없습니다.</p>') + '</section>' +
      '<section class="card"><h2><i class="csno">3</i>경비카드 내역 올리고 대조' + (m ? '<span class="tag ' + (m.bad.length ? 'r' : 'ok') + '">' + (m.bad.length ? '확인 ' + m.bad.length + '건' : '모두 일치') + '</span>' : '') + '</h2><p class="hint csh">신청을 마친 뒤 Nobill에서 받은 엑셀을 올리면 「1. 요약」 시트가 채워지고, 직접 적은 내역과 맞는지 바로 보여 줍니다.</p><div class="csup"><label class="btn' + (m ? '' : ' pri') + '">' + ico('file') + (m ? '다시 올리기' : '엑셀 고르기') + '<input type="file" accept=".xls,.xlsx,.csv" data-csf="card" hidden></label>' + (m ? '<span>카드 내역 <b>' + won(m.sum) + '원</b> · 내 기록 <b>' + won(csTotal()) + '원</b></span>' : '') + '</div>';
    if (m) {
      h += '<p class="csok">' + ico('check') + '일치 ' + m.ok + '건</p>' + (m.bad.length ? '<ul class="csl">' + m.bad.map(function (b) {
        var e = b.e, c = b.c, ca = c ? (c.req === null ? c.sale : c.req) : null;
        return '<li class="bad"><div class="csd"><span class="tag r">' + b.k + '</span></div><div class="csr one"><span>' + esc(e ? e.text : c.text || c.shop) + '</span><em>' + (e ? '내 기록 ' + md(e.date) + ' ' + won(e.amt) + '원 ' + esc(e.acct) : '') + (e && c ? ' / ' : '') + (c ? '카드 ' + (dt(c.date) ? md(c.date) : esc(c.date)) + ' ' + won(ca) + '원 ' + esc(c.acct) : '') + '</em></div>' + (e && !e.fix ? '<div class="csa"><button class="btn sm" data-cse="' + CS.exps.indexOf(e) + '">내 기록 고치기</button></div>' : '') + '</li>';
      }).join('') + '</ul>' : '');
      if (m.part.length) h += '<p class="hb-alert y">' + ico('alert') + '<b>신청금액이 결제금액과 다른 건 ' + m.part.length + '건</b><span>회사 양식의 요약 시트는 결제금액(매출금액)을 가져옵니다. 결의서 금액과 다를 수 있으니 확인해 주세요.</span></p>';
      if (CS.cards.length > 47) h += '<p class="hb-alert r">' + ico('alert') + '<span>요약 시트는 47줄까지만 가져옵니다. 카드 내역이 ' + CS.cards.length + '줄이라 뒤쪽은 빠집니다.</span></p>';
    }
    return h + '</section>';
  }
  function csNoPic() { return CS.exps.filter(function (e) { return e.r && !e.fix && !e.pic; }).length; }
  function csKind(c) { return c.cash ? '현금' : /버스|기차|철도|ktx|srt|코레일|항공|택시|고속/i.test(c.text + ' ' + c.shop + ' ' + c.biz) ? '불공' : '개인'; }
  function csFinHtml(m, dr) {
    var S = {}, T = csFix('toll'); CS.cards.forEach(function (c) { var k = c.state || '상태 없음'; S[k] = (S[k] || 0) + 1; });
    var ck = [[!dr.length, '운행 확인', dr.length ? '확인할 날 ' + dr.length + '일' : '모두 확인함'], [!!(T && T.amt), '통행료', T && T.amt ? won(T.amt) + '원' : '하이패스 엑셀 전'], [!!m && !m.bad.length, '카드 내역 대조', !m ? '경비카드 엑셀 전' : m.bad.length ? '확인할 것 ' + m.bad.length + '건' : '모두 일치'], [csMeal() <= CS.mealMax, '업무식대 한도', csMeal() <= CS.mealMax ? '한도 안' : '초과 · 블럭장 승인 필요'], [!csNoPic(), '영수증 사진', csNoPic() ? '사진 없는 현금·타카드 ' + csNoPic() + '건' : '모두 붙음']];
    var h = '<section class="card"><h2>' + ico('clist') + '상신 전 확인</h2><ul class="csck">' + ck.map(function (c) { return '<li class="' + (c[0] ? 'ok' : 'no') + '">' + ico(c[0] ? 'check' : 'alert') + '<b>' + c[1] + '</b><span>' + c[2] + '</span></li>'; }).join('') + (m ? '<li class="info">' + ico('info') + '<b>결재 상태</b><span>' + Object.keys(S).map(function (k) { return esc(k) + ' ' + S[k] + '건'; }).join(' · ') + '. Nobill에서 최종 승인된 건만 결의서에 불러올 수 있습니다.</span></li>' : '') + '</ul>' +
      '<div class="csup"><a class="btn pri" href="' + esc(safeUrl(CS.file.xlsx)) + '" target="_blank" rel="noopener noreferrer">' + ico('down') + '첨부할 엑셀 받기</a><a class="btn" href="https://erp.abcmartkorea.com/" target="_blank" rel="noopener noreferrer">' + ico('ext') + '결의서 입력 열기</a></div></section>';
    if (!m) return h + '<p class="hint">경비카드 엑셀을 올리면 결의서 증빙유형별 목록이 여기에 나옵니다.</p>';
    var G = { '개인': [], '현금': [], '불공': [] }; CS.cards.forEach(function (c, i) { if (c.state !== '기안취소') G[csKind(c)].push([c, i]); });
    var tip = { '개인': '사용내역 불러오기 → 적요 붙여넣기 → 예산계정', '현금': '거래처에 ABC-MART 본사 → 적요 → 공급가액에 신청금액', '불공': '버스·기차·항공·택시처럼 부가세 공제가 안 되는 것' };
    Object.keys(G).forEach(function (k) {
      if (!G[k].length) return;
      h += '<section class="card"><h2>경비카드(' + k + ') <span class="mut sm">' + G[k].length + '건 · ' + won(G[k].reduce(function (a, x) { return a + ((x[0].req === null ? x[0].sale : x[0].req) || 0); }, 0)) + '원</span><button class="btn sm" data-csg="' + G[k].map(function (x) { return x[1]; }).join(',') + '">' + ico('copy') + '적요 모두</button></h2><p class="hint csh">' + tip[k] + '</p><ul class="csl">' + G[k].map(function (x) {
        var c = x[0], a = c.req === null ? c.sale : c.req; return '<li><div class="csd"><b>' + (dt(c.date) ? md(c.date) : esc(c.date)) + '</b></div><div class="csr one"><span>' + esc(c.text || c.shop) + '</span><em>' + esc(c.acct) + '</em></div><div class="csa"><button class="btn sm" data-csc="q' + x[1] + '">' + ico('copy') + '적요</button><button class="btn sm" data-csc="b' + x[1] + '">' + ico('copy') + won(a) + '</button></div></li>';
      }).join('') + '</ul></section>';
    });
    return h;
  }

  /* ----- 저장·동작 ----- */
  function csSave(b, msg, back) {   // 저장하면 서버가 시트에 쓰고 새 자료를 통째로 돌려줌
    return api('costSave', Object.assign({ ym: CS.ym, sig: CS.sig }, b)).then(function (r) {
      if (r.ok) { CS = r; closeDlg(); if (st.page === 'cost') csPaint(); if (back) toastUndo(msg, back); else toast(msg); return r; }
      if (r.code === 'STALE') { closeDlg(); CS = null; if (st.page === 'cost') drawCost(); }
      if (!told(r)) alert(oldServer(r)); return r;
    });
  }
  function csPut(d, legs) { return CS.trips.filter(function (t) { return t.d !== d; }).concat(legs); }
  function csBind(dr) {
    var P = $('#page');
    $$('[data-cst]').forEach(function (b) { b.onclick = function () { csTab = b.dataset.cst; csPaint(); }; });
    var each = function (k, f) { P.querySelectorAll('[data-' + k + ']').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); f(b.dataset[k], b); }; if (b.tagName === 'LI') b.onkeydown = function (e) { if (e.target === b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); b.click(); } }; }); };
    var draft = function (d) { return dr.filter(function (o) { return o.d === d; })[0]; };
    each('csok', function (d) { csSave({ trips: csCap(csPut(d, draft(d).legs)) }, md(d) + ' 운행을 적었습니다.'); });
    each('csall', function () { var L = CS.trips.slice(); dr.filter(csSure).forEach(function (o) { L = L.concat(o.legs); }); csSave({ trips: csCap(L) }, '운행을 모두 적었습니다.'); });
    each('csno', function (d) { csSave({ no: CS.no.concat(d) }, md(d) + '은 운행 없는 날로 두었습니다.'); });
    each('csyes', function (d) { csSave({ no: CS.no.filter(function (x) { return x !== d; }) }, '되돌렸습니다.'); });
    each('csed', function (d) { var o = d && draft(d); csTripDlg(d, d ? (o ? o.legs : CS.trips.filter(function (t) { return t.d === d; })) : [], !!o); });
    each('cse', function (i) { csExpDlg(+i); });
    each('csu', csUnitDlg);
    each('csdt', function (i) { csDistDlg(csTable()[+i]); });
    each('csc', function (k) { var i = +k.slice(1), A = csAsk(), x = { t: function () { return A[i].text; }, a: function () { return A[i].amt; }, q: function () { return CS.cards[i].text; }, b: function () { var c = CS.cards[i]; return c.req === null ? c.sale : c.req; } }[k[0]](); copyText(String(x), '복사했습니다: ' + String(x).slice(0, 40)); });
    each('csg', function (v) { copyText(v.split(',').map(function (i) { return CS.cards[+i].text; }).join('\n'), '적요를 모두 복사했습니다. 결의서 적요 맨 윗칸에 붙여 넣으세요.'); });
    P.querySelectorAll('[data-csf]').forEach(function (i) { i.onchange = function () { var f = i.files[0]; i.value = ''; if (f) csFile(f, i.dataset.csf); }; });
  }
  function csUnitDlg() {
    openDlg('유류 단가', '<label class="fld">1km당 금액 (원)<input id="csU" inputmode="numeric" value="' + esc(CS.unit === null ? '' : CS.unit) + '"></label><p class="hint">매월 공지되는 유종별 단가를 적습니다. 이 달 유류비 전체가 다시 계산됩니다.</p>', '<button class="btn pri" id="csUs">저장</button>');
    $('#csUs').onclick = function () { var v = +$('#csU').value.replace(/[^\d.]/g, ''); if (!v) { $('#csU').focus(); return; } csSave({ unit: v }, '단가를 바꿨습니다.'); };
  }
  function csPlaceList() {   // 고를 곳: 숙소·자가 → 가 본 곳 → 매장
    var o = [CS.stay, CS.home]; CS.dist.forEach(function (d) { [d.from, d.to].forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); }); (st.home.stores || []).forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); return o;
  }
  /* 구간 한 줄: 거리 칸 또는 0원 표시, 그 아래 이동 방법 (광주 자가 구간의 지원초과는 왕복 횟수로 저절로 정해져 고를 수 없음) */
  var CS_OC = '타카드 사용 시트6 첨부', CS_HOW = ['KTX·기차', '택시', '버스·지하철'];
  function csSegKm(t, j) {
    if (t.nocar) return '<span class="tag g">차 안 씀 · 0원</span>';
    if (t.over) return '<span class="tag g">' + (csHomeLeg(t) ? '광주 왕복 ' + CS.homeMax + '회 초과 · 지원초과 0원' : '지원초과 · 0원') + '</span>';
    return '<label><input inputmode="decimal" value="' + (t.km || '') + '" data-k="km" data-i="' + j + '" aria-label="거리" placeholder="거리">km</label>';
  }
  function csSegMode(t, j) {
    var home = !!(t.to === CS.home || t.from === CS.home), on = t.nocar ? 'nocar' : t.over && !home ? 'over' : 'car';
    var M = [['car', '내 차'], ['over', '지원초과'], ['nocar', '차 안 씀']].filter(function (m) { return !(home && m[0] === 'over'); });
    var h = '<div class="csmode" role="group" aria-label="이동 방법">' + M.map(function (m) { return '<button type="button" class="' + (m[0] === on ? 'on' : '') + '" aria-pressed="' + (m[0] === on) + '" data-md="' + m[0] + '" data-i="' + j + '">' + m[1] + '</button>'; }).join('') + '</div>';
    if (home && on === 'car') h += '<p class="csmh">광주 왕복은 한 달 ' + CS.homeMax + '번까지 거리를 넣고, 3번째부터는 저절로 지원초과가 됩니다.</p>';
    if (t.nocar) h += '<div class="csmode" role="group" aria-label="이동 수단">' + CS_HOW.map(function (w) { return '<button type="button" class="' + (t.how === w ? 'on' : '') + '" aria-pressed="' + (t.how === w) + '" data-how="' + w + '" data-i="' + j + '">' + w + '</button>'; }).join('') + '</div>' +
      '<label class="csoc"><input type="checkbox" data-oc="' + j + '"' + (t.x && t.x[3] === CS_OC ? ' checked' : '') + '>경비카드 말고 다른 카드·현금으로 냈어요 <span class="mut">(비고에 「' + CS_OC + '」)</span></label>';
    return h;
  }
  /* 하루 운행 고치기: 들른 곳만 차례로 고르면 구간이 저절로 이어짐 */
  function csTripDlg(d, legs, isDraft) {
    var S = legs.map(function (t) { return Object.assign({}, t); }), had = CS.trips.some(function (t) { return t.d === d; }), day = d || (st.home.today.slice(0, 7) === CS.ym ? st.home.today : CS.ym + '-01');
    if (!S.length) { var a = d ? csRest(d, -1) : CS.stay, z = d ? csRest(d, 1) : CS.stay; S = [csLeg(day, a, '', '출근 매장방문'), csLeg(day, '', z, csBack(z))]; }
    var pt = [S[0].from].concat(S.map(function (t) { return t.to; }));
    openDlg((d ? md(d) + ' ' : '') + '운행 ' + (had ? '고치기' : '적기'), '<div id="csT"></div>', (had ? '<button class="btn warn" id="csDel">이 날 지우기</button>' : '') + '<span style="flex:1"></span><button class="btn pri" id="csGo">저장</button>');
    var draw = function () {
      var L = csPlaceList(), all = CS.trips.filter(function (t) { return t.d !== d && t.d !== day; }).map(function (t) { return Object.assign({}, t); }); S.forEach(function (t) { t.d = day; }); csCap(all.concat(S));
      $('#csT').innerHTML = (d ? '' : '<label class="fld">날짜<input type="date" id="csDay" value="' + day + '" min="' + CS.ym + '-01" max="' + CS.ym + '-' + csDays(CS.ym) + '"></label>') + '<datalist id="csPl">' + L.map(function (x) { return '<option value="' + esc(x) + '">'; }).join('') + '</datalist>' +
        '<div class="csst">' + pt.map(function (p, i) {
          var t = S[i - 1], lb = !i ? '출발' : i === pt.length - 1 ? '도착' : '들른 곳';
          return (t ? '<div class="csseg' + (t.over ? ' ov' : '') + '"><input type="time" value="' + esc(t.t1) + '" data-k="t1" data-i="' + (i - 1) + '" aria-label="출발 시각"><i>→</i><input type="time" value="' + esc(t.t2) + '" data-k="t2" data-i="' + (i - 1) + '" aria-label="도착 시각">' + csSegKm(t, i - 1) + (i === 1 || i < pt.length - 1 ? '<select data-k="why" data-i="' + (i - 1) + '" aria-label="목적">' + [t.why].concat(['출근 매장방문', '출근 폐점작업', '매장 이동'].filter(function (x) { return x !== t.why; })).map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('') + '</select>' : '') + csSegMode(t, i - 1) + '</div>' : '') +
            '<div class="cspt"><span>' + lb + '</span><input list="csPl" value="' + esc(p) + '" data-pt="' + i + '" placeholder="매장 이름을 적거나 고르기" aria-label="' + lb + '">' + (i && i < pt.length - 1 && pt.length > 3 ? '<button class="btn sm" data-ptx="' + i + '" aria-label="빼기">' + ico('trash') + '</button>' : '') + '</div>';
        }).join('') + '</div><button class="btn sm" id="csAdd">' + ico('plus') + '들른 곳 추가</button>' + (isDraft && S.some(function (t) { return t.t1; }) ? '<p class="hint">시각은 지난번 같은 구간의 시각입니다. 다르면 고쳐 주세요.</p>' : '') + '<p class="err" id="csE" role="alert"></p>';
      var dd = $('#csDay'); if (dd) dd.onchange = function () { if (dd.value.slice(0, 7) === CS.ym) { day = dd.value; draw(); } };
      $$('#csT [data-k]').forEach(function (e) { e.onchange = function () { var t = S[+e.dataset.i], k = e.dataset.k; t[k] = k === 'km' ? +e.value.replace(/[^\d.]/g, '') || null : e.value; if (k === 'km' && t.km) S.forEach(function (r, i) { if (!r.over && !r.nocar && !r.km && csKey(r.from) === csKey(t.to) && csKey(r.to) === csKey(t.from)) { r.km = t.km; var q = $('#csT [data-k="km"][data-i="' + i + '"]'); if (q) q.value = t.km; } }); }; });   // 갈 때 거리를 적으면 돌아오는 거리도 채움
      /* 구간마다 이동 방법: 내 차 / 지원초과 / 차 안 씀 */
      $$('#csT [data-md]').forEach(function (b) { b.onclick = function () {
        var t = S[+b.dataset.i], m = b.dataset.md; t.nocar = m === 'nocar'; t.over = m === 'over'; t.auto = false;
        if (m === 'car') t.km = t.km || csDist(t.from, t.to).km; else t.km = null;
        if (m !== 'nocar') { t.how = ''; if (t.x && t.x[3] === CS_OC) { t.x = t.x.slice(); t.x[3] = ''; } }
        draw();
      }; });
      $$('#csT [data-how]').forEach(function (b) { b.onclick = function () { S[+b.dataset.i].how = b.dataset.how; draw(); }; });
      $$('#csT [data-oc]').forEach(function (c) { c.onchange = function () { var t = S[+c.dataset.oc]; t.x = (t.x || [null, null, null, '']).slice(); t.x[3] = c.checked ? CS_OC : t.x[3] === CS_OC ? '' : t.x[3]; }; });
      $$('#csT [data-pt]').forEach(function (e) {
        e.onfocus = function () { e.dataset.old = e.value; e.select(); };
        e.onchange = function () {
          var i = +e.dataset.pt, v = e.value.trim(), f = L.indexOf(v) < 0 ? planFind(v, '', st.home.stores || []) : []; if (f.length === 1) v = f[0]; pt[i] = v;
          if (S[i - 1]) { var w = S[i - 1].why; S[i - 1] = csLeg(day, pt[i - 1], v, i === pt.length - 1 ? csBack(v) : w); } if (S[i]) { var w2 = S[i].why; S[i] = csLeg(day, v, pt[i + 1], i + 1 === pt.length - 1 ? csBack(pt[i + 1]) : w2); } draw();
        };
      });
      $$('#csT [data-ptx]').forEach(function (b) { b.onclick = function () { var i = +b.dataset.ptx; pt.splice(i, 1); S.splice(i - 1, 2, csLeg(day, pt[i - 1], pt[i], i === pt.length - 1 ? csBack(pt[i]) : S[i - 1].why)); draw(); }; });
      $('#csAdd').onclick = function () { var n = pt.length - 1, z = pt[n]; pt.splice(n, 0, ''); S.splice(n - 1, 1, csLeg(day, pt[n - 1], '', n === 1 ? '출근 매장방문' : '매장 이동'), csLeg(day, '', z, csBack(z))); draw(); $('#csT [data-pt="' + n + '"]').focus(); };
    };
    draw();
    $('#csGo').onclick = function () {
      var bad = pt.some(function (p) { return !p; }) ? '빈 곳이 있습니다. 매장을 골라 주세요.' : S.some(function (t) { return !t.over && !t.nocar && !t.km; }) ? '거리를 적어 주세요. 한 번 적으면 다음부터 자동으로 들어갑니다.' : S.some(function (t) { return t.nocar && !t.how; }) ? '차 안 쓴 구간은 무엇으로 이동했는지 골라 주세요.' : S.some(function (t) { return !t.t1 || !t.t2; }) ? '시각을 적어 주세요.' : !d && CS.trips.some(function (t) { return t.d === day; }) ? md(day) + '에는 이미 운행이 있습니다. 목록에서 그 날을 눌러 고쳐 주세요.' : '';
      if (bad) { $('#csE').textContent = bad; return; }
      csSave({ trips: csCap(csPut(d || day, S)), no: CS.no.filter(function (x) { return x !== day; }) }, md(day) + ' 운행을 저장했습니다.');
    };
    var x = $('#csDel'); if (x) x.onclick = function () { var old = CS.trips.slice(), ym = CS.ym; csSave({ trips: csCap(csPut(d, [])) }, md(d) + ' 운행을 지웠습니다.', function () { if (CS && CS.ym === ym) csSave({ trips: old }, '되돌렸습니다.'); }); };
  }
  function csShrink(f) {
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(f), im = new Image();
      im.onload = function () {
        var k = Math.min(1, 1000 / Math.max(im.width, im.height)), c = document.createElement('canvas'), x = c.getContext('2d');
        c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
        x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.82));
      };
      im.onerror = function () { URL.revokeObjectURL(u); no(); }; im.src = u;
    });
  }
  var CS_AC = [['복리-업무식대', '업무식대'], ['여비-시외교통비', '시외교통비'], ['여비-시내교통비', '시내교통비'], ['기타소모품비', '기타소모품비']];
  function csExpDlg(i) {
    var e = i >= 0 ? Object.assign({}, CS.exps[i]) : { acct: '복리-업무식대', date: st.home.today.slice(0, 7) === CS.ym ? st.home.today : CS.ym + '-01', text: '', amt: null, note: '', r: 0 }, nw = i < 0, cash = e.r > 0;
    var place = function () { var P = csPlaces(e.date).L[0] || {}, t = CS.trips.filter(function (x) { return x.d === e.date && x.to !== CS.home && x.to !== CS.stay; })[0]; return t ? t.to : P.p || ''; };
    var other = CS_AC.some(function (a) { return a[0] === e.acct; }) ? '' : e.acct, me = CS.me, auto = nw;
    openDlg(nw ? '내역 추가' : '내역 고치기', '<div class="cdseg" id="csA">' + CS_AC.map(function (a) { return '<button type="button" data-a="' + a[0] + '">' + a[1] + '</button>'; }).join('') + '</div><select class="inp" id="csAo" aria-label="다른 계정"><option value="">다른 계정 고르기</option>' + CS.accts.filter(function (a) { return !CS_AC.some(function (b) { return b[0] === a; }); }).map(function (a) { return '<option' + (a === other ? ' selected' : '') + '>' + esc(a) + '</option>'; }).join('') + '</select>' +
      '<div class="cs2"><label class="fld">날짜<input type="date" id="csD" value="' + esc(e.date) + '"></label><label class="fld">금액 (원)<input id="csM" inputmode="numeric" value="' + (e.amt === null ? '' : won(e.amt)) + '" placeholder="0"></label></div>' +
      (nw ? '<div class="cs2" id="csW"><label class="fld">매장<input id="csS" list="csPl2" value="' + esc(place()) + '"></label><label class="fld">함께한 사람<input id="csP" placeholder="예: 김○○, 이○○"></label></div><datalist id="csPl2">' + csPlaceList().slice(2).map(function (x) { return '<option value="' + esc(x) + '">'; }).join('') + '</datalist>' : '') +
      '<label class="fld">내용 (적요)<input id="csX" value="' + esc(e.text) + '" maxlength="200"></label><div class="fld">무엇으로 냈나요?<div class="cdseg" id="csC"><button type="button" data-c="0">경비카드</button><button type="button" data-c="1">현금·다른 카드</button></div></div><p class="hint" id="csCh"></p><div class="fld" id="csPicW">영수증 사진<div class="cspic"><label class="btn">' + ico('img') + '<span id="csPicB">사진 고르기</span><input type="file" accept="image/*" id="csPic" hidden></label><img id="csPicV" alt="고른 영수증 사진" hidden><span class="mut sm" id="csPicS"></span></div><p class="hint cspc">컴퓨터에서는 저장된 사진 파일을 고르거나 여기로 끌어다 놓아도 되고, 캡처한 화면은 Ctrl+V로 붙여 넣으면 됩니다.</p></div><label class="fld">특이사항 <span class="mut">(없으면 비움)</span><input id="csN" value="' + esc(e.note.replace(/\n/g, ' ')) + '"></label><p class="err" id="csE" role="alert"></p>',
      (nw ? '' : '<button class="btn warn" id="csDel">지우기</button>') + '<span style="flex:1"></span><button class="btn pri" id="csGo">저장</button>');
    var paint = function () {
      $$('#csA button').forEach(function (b) { b.classList.toggle('on', b.dataset.a === e.acct); }); $$('#csC button').forEach(function (b) { b.classList.toggle('on', (b.dataset.c === '1') === cash); });
      $('#csCh').textContent = cash ? '6번 영수증 시트에 이 내역과 사진이 같이 들어갑니다. Nobill 현금경비신청은 직접 하셔야 합니다.' : '';
      $('#csPicW').hidden = !cash; $('#csPicB').textContent = e.photo || e.pic ? '사진 바꾸기' : '사진 고르기';
      $('#csPicS').textContent = e.photo ? '저장하면 시트에 붙습니다' : e.pic ? '시트에 사진이 붙어 있습니다' : '아직 사진이 없습니다';
      if (!nw) return; $('#csW').hidden = e.acct !== '복리-업무식대';
      if (auto) $('#csX').value = e.acct === '복리-업무식대' && $('#csS').value.trim() ? $('#csS').value.trim() + ' 업무식대(' + [me].concat($('#csP').value.split(/[,\s]+/).filter(Boolean)).join(',') + ')' : '';
    };
    paint();
    $$('#csA button').forEach(function (b) { b.onclick = function () { e.acct = b.dataset.a; $('#csAo').value = ''; paint(); }; }); $('#csAo').onchange = function () { if (this.value) { e.acct = this.value; paint(); } };
    $$('#csC button').forEach(function (b) { b.onclick = function () { cash = b.dataset.c === '1'; paint(); }; });
    /* 영수증 사진: 휴대폰은 찍거나 앨범에서, 컴퓨터는 저장된 파일 고르기·끌어다 놓기·캡처 화면 붙여 넣기(Ctrl+V) */
    var take = function (f) {
      if (!f) return; if (!/^image\//.test(f.type || '')) { $('#csPicS').textContent = '사진 파일(JPG·PNG)만 올릴 수 있습니다.'; return; }
      $('#csPicS').textContent = '사진을 줄이는 중…';
      csShrink(f).then(function (u) { e.photo = u; var v = $('#csPicV'); v.src = u; v.hidden = false; paint(); }, function () { $('#csPicS').textContent = '사진을 읽지 못했습니다. JPG·PNG 사진을 골라 주세요.'; });
    };
    $('#csPic').onchange = function () { var f = this.files[0]; this.value = ''; take(f); };
    var zone = $('#csPicW');
    zone.ondragover = function (ev) { ev.preventDefault(); zone.classList.add('dz'); };
    zone.ondragleave = function () { zone.classList.remove('dz'); };
    zone.ondrop = function (ev) { ev.preventDefault(); zone.classList.remove('dz'); if (cash) take(ev.dataTransfer && ev.dataTransfer.files[0]); };
    var dlgEl = $('#dlg'); if (dlgEl) dlgEl.onpaste = function (ev) {
      var w = $('#csPicW'); if (!w || w.hidden) return;
      var it = [].slice.call((ev.clipboardData && ev.clipboardData.items) || []).filter(function (x) { return x.kind === 'file' && /^image\//.test(x.type); })[0];
      if (it) { ev.preventDefault(); take(it.getAsFile()); }
    };
    $('#csM').oninput = function () { var v = this.value.replace(/\D/g, ''); this.value = v ? won(+v) : ''; };
    $('#csX').oninput = function () { auto = false; };
    $('#csD').onchange = function () { e.date = this.value; if (nw && auto) { $('#csS').value = place(); paint(); } };
    if (nw) { $('#csS').oninput = paint; $('#csP').oninput = paint; }
    $('#csGo').onclick = function () {
      e.date = $('#csD').value; e.text = $('#csX').value.trim(); var v = $('#csM').value.replace(/\D/g, ''); e.amt = v ? +v : null; if (nw || $('#csN').value !== e.note.replace(/\n/g, ' ')) e.note = $('#csN').value.trim(); e.cash = cash; if (!cash) { e.r = 0; e.photo = ''; }
      var bad = !e.date ? '날짜를 골라 주세요.' : !e.text ? '내용을 적어 주세요.' : nw && e.amt === null ? '금액을 적어 주세요.' : ''; if (bad) { $('#csE').textContent = bad; return; }
      var L = CS.exps.map(function (x) { return Object.assign({}, x); }); if (nw) L.push(e); else L[i] = e;
      csSave({ exps: L }, '저장했습니다.' + (e.acct === '복리-업무식대' ? ' 업무식대는 위쪽에서 남은 금액을 확인하세요.' : ''));
    };
    var x = $('#csDel'); if (x) x.onclick = function () { var old = CS.exps.slice(), ym = CS.ym; csSave({ exps: CS.exps.filter(function (q, j) { return j !== i; }) }, '내역을 지웠습니다.', function () { if (CS && CS.ym === ym) csSave({ exps: old }, '되돌렸습니다.'); }); };
  }

  /* ----- 엑셀 읽기 ----- */
  function csFile(f, kind) {
    if (f.size > 5e6) { alert('파일이 너무 큽니다. 5MB 이하 엑셀을 골라 주세요.'); return; }
    Promise.all([loadJs(XLSXJS), f.arrayBuffer()]).then(function (z) {
      var u8 = new Uint8Array(z[1]), o = { type: 'array', cellDates: false };
      if (u8[0] !== 0x50 && u8[0] !== 0xD0) { var t = new TextDecoder('utf-8').decode(u8); if (t.indexOf('\uFFFD') >= 0) t = new TextDecoder('euc-kr').decode(u8); u8 = t; o.type = 'string'; }   // CSV·웹 표 엑셀은 글자로 읽음 (한글 깨짐 방지)
      var wb = XLSX.read(u8, o), ws = wb.Sheets[wb.SheetNames[0]], R = XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' }).filter(function (r) { return r.join('').trim(); });
      if (kind === 'card') csCardIn(R); else csTollIn(R);
    }).catch(function (e) { console.error(e); alert('엑셀을 읽지 못했습니다. 파일을 엑셀에서 한 번 열어 .xlsx로 저장한 뒤 다시 올려 주세요.'); });
  }
  var CS_CH = ['거래일자', '거래시간', '매출금액', '신청금액', '할부구분', '구분', '카드구분', '가맹점명', '가맹점사업자등록번호', '업종명', '프로젝트명', '세부프로젝트명', '비고', '계정코드', '계정명', '사용용도', '결재상태'];
  function csCardIn(R) {
    var hr = -1, at = []; R.some(function (r, i) { var h = r.map(function (x) { return String(x).replace(/\s/g, ''); }); if (h.indexOf('거래일자') < 0 || h.indexOf('계정명') < 0) return false; hr = i; at = CS_CH.map(function (k) { return h.indexOf(k); }); return true; });
    var miss = CS_CH.filter(function (k, i) { return [0, 2, 4, 14, 15, 16].indexOf(i) >= 0 && at[i] < 0; });
    if (hr < 0 || miss.length) { alert('경비카드 엑셀이 아닌 것 같습니다. ' + (hr < 0 ? '「거래일자」와 「계정명」 제목 줄' : miss.join('·') + ' 칸') + '을 찾지 못했습니다.'); return; }
    var L = R.slice(hr + 1).map(function (r) { return at.map(function (c) { return c < 0 ? '' : String(r[c]).trim(); }); }).filter(function (r) { return r[0] && r[2]; });
    L.forEach(function (r) { var m = r[0].match(/^(\d{4})\D?(\d{2})\D?(\d{2})/); if (m) r[0] = m[1] + '-' + m[2] + '-' + m[3]; });
    if (!L.length) { alert('엑셀에 사용 내역이 없습니다.'); return; }
    var off = L.filter(function (r) { return r[0].slice(0, 7) !== CS.ym; }).length, sum = L.reduce(function (a, r) { return a + (+(r[3] || r[2]).replace(/[^\d.\-]/g, '') || 0); }, 0);
    openDlg('경비카드 내역 올리기', '<p class="csbig">' + L.length + '건 · ' + won(sum) + '원</p>' + (off ? '<p class="hb-alert y">' + ico('alert') + '<span>이 달이 아닌 거래가 ' + off + '건 있습니다. 조회 기간을 확인해 주세요.</span></p>' : '') + '<p class="muted sm">정산 시트의 「2. 경비카드」 내용을 이 엑셀로 바꿉니다.' + (CS.cards.length ? ' 전에 올린 ' + CS.cards.length + '건은 지워집니다.' : '') + '</p>', '<button class="btn pri" id="csGo">시트에 넣고 대조하기</button>');
    $('#csGo').onclick = function () { csSave({ cards: L }, '카드 내역을 넣고 대조했습니다.'); };
  }
  function csTollIn(R) {
    var hr = -1, cs = []; R.some(function (r, i) { var c = []; r.forEach(function (x, j) { var h = String(x).replace(/\s/g, ''); if (h.length < 16 && /(금액|요금|통행료)(\(원\))?$/.test(h)) c.push([j, h]); }); if (!c.length || r.filter(function (x) { return String(x).trim(); }).length < 3) return false; hr = i; cs = c; return true; });
    if (hr < 0) { alert('하이패스 엑셀에서 금액 칸을 찾지 못했습니다. 다른 파일인지 확인해 주세요.'); return; }
    var num = function (x) { var t = String(x).replace(/[,원\s]/g, ''); return /^-?\d+(\.\d+)?$/.test(t) ? +t : null; };
    var body = R.slice(hr + 1).filter(function (r) { return !r.some(function (x) { return /^(합계|총계|소계|총합계|계)$/.test(String(x).replace(/\s/g, '')); }); });
    var sum = function (j) { var a = 0, n = 0; body.forEach(function (r) { var v = num(r[j]); if (v !== null) { a += v; n++; } }); return { a: a, n: n }; };
    var rank = [/^(통행요금|통행료|통행금액)/, /(청구|납부|결제|출금|이용)/, /./], pick = cs[0][0]; for (var k = 0; k < 3; k++) { var g = cs.filter(function (c) { return rank[k].test(c[1]) && sum(c[0]).n; })[0]; if (g) { pick = g[0]; break; } }
    openDlg('하이패스 내역 올리기', (cs.length > 1 ? '<label class="fld">더할 금액 칸<select id="csCol">' + cs.map(function (c) { return '<option value="' + c[0] + '"' + (c[0] === pick ? ' selected' : '') + '>' + esc(c[1]) + '</option>'; }).join('') + '</select></label>' : '<p class="muted sm">「' + esc(cs[0][1]) + '」 칸을 더했습니다.</p>') + '<label class="fld">통행료 합계 (원)<input id="csM" inputmode="numeric"></label><p class="hint" id="csH"></p><p class="muted sm">업무와 상관없는 통행이 섞여 있으면 합계를 고쳐 주세요. 엑셀 내용은 「4. 증빙_하이패스」 시트에 그대로 들어갑니다.</p>', '<button class="btn pri" id="csGo">시트에 넣기</button>');
    var set = function (j) { var s = sum(j); $('#csM').value = won(s.a); $('#csH').textContent = '통행 ' + s.n + '건을 더한 금액입니다.'; }; set(pick);
    var c = $('#csCol'); if (c) c.onchange = function () { set(+c.value); };
    $('#csGo').onclick = function () { var v = $('#csM').value.replace(/\D/g, ''); if (!v) { $('#csM').focus(); return; } csSave({ toll: { rows: R, amt: +v } }, '하이패스 내역을 넣었습니다.'); };
  }

  /* ---------- 계정 관리 (지역장) ---------- */
  /* 스스로 비밀번호를 새로 정한 매장: 지역장이 점장에게 물어보고 확인하면 관리자 카드가 열림 */
  function holdDlg(store, at) {
    openDlg('비밀번호를 새로 정한 매장', '<p><b>' + esc(store) + '</b>에서 비밀번호를 새로 정했습니다.' + (at ? ' <span class="mut">' + esc(String(at).slice(5).replace('-', '/')) + '</span>' : '') + '</p><p class="muted sm">점장님 본인이 바꾼 것인지 확인해 주세요. 확인하기 전까지 이 매장의 관리자 카드(개인정보)만 잠겨 있습니다.</p>',
      '<button class="btn" id="hdNo">본인이 아니에요</button><button class="btn pri" id="hdOk">본인이 맞아요 · 잠금 풀기</button>');
    $('#hdOk').onclick = function () {
      api('cardHoldOff', { account: store }).then(function (r) {
        if (!r.ok) { if (!told(r)) toast(oldServer(r)); return; }
        st.home.holds = (st.home.holds || []).filter(function (x) { return x.store !== store; }); closeDlg(); toast(store + ' 관리자 카드를 열었습니다.');
        if (st.page === 'acct') drawAcct(); else if (st.page === 'home') drawHome();
      });
    };
    $('#hdNo').onclick = function () { closeDlg(); go('acct'); setTimeout(function () { toast(store + ' 줄의 「초기화」를 누르면 그 비밀번호를 쓸 수 없게 됩니다.'); }, 300); };
  }
  /* 매장 운영 종료·되돌리기 */
  function endDlg(store, day) {
    var add = !store; openDlg(add ? '운영 종료 매장 추가' : store + ' 운영 종료', (add ? '<label class="fld">매장<select id="enS"><option value="">매장 고르기</option>' + (st.home.stores || []).filter(function (x) { return !(st.home.ended || {})[x]; }).map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('') + '</select></label>' : '') + '<label class="fld">마지막 영업일<input type="date" id="enD" value="' + esc(day || st.home.today) + '"></label><ul class="endu"><li>다음 날부터 「전체 매장」 취합·공지·정기 업무와 근무현황에서 빠집니다.</li><li>지난 기록과 이미 낸 답은 그대로 남습니다.</li><li>그 매장을 직접 골라 보낸 취합은 계속 보입니다. 로그인도 됩니다.</li></ul>',
      (day ? '<button class="btn" id="enX" style="margin-right:auto">다시 운영 중으로</button>' : '') + '<button class="btn" data-close>취소</button><button class="btn pri" id="enOk">저장</button>');
    var send = function (d) { api('storeEnd', { store: store, day: d }).then(function (r) { if (!r.ok) { if (!told(r)) toast(oldServer(r)); return; } st.home.ended = r.ended; closeDlg(); toast(d ? store + ' 마지막 영업일 ' + md(d) + ' 저장했습니다.' : store + ' 운영 중으로 되돌렸습니다.'); drawAcct(); reload(true); }); };
    $('#enOk').onclick = function () { if (add) { store = $('#enS').value; if (!store) { $('#enS').focus(); return; } } var v = $('#enD').value; if (v) send(v); else $('#enD').focus(); }; if (day) $('#enX').onclick = function () { send(''); };
  }
  function drawAcct() {
    var head = '<div class="ph"><div><div class="crumb">홈<span>›</span>계정 관리</div><h1>계정 관리' + phs('매장 계정의 비밀번호 발급·초기화와 잠금 해제') + '</h1></div></div>';
    $('#page').innerHTML = head + '<div class="card">' + skel(7) + '</div>';
    apiC('acct', 'accounts', {}, function (r) {
      if (st.page !== 'acct') return;
      if (!r.ok) { if (!told(r)) $('#page').innerHTML = head + '<div class="hb-alert r">' + esc(r.err) + '</div>'; return; }
      var rows = r.rows.filter(function (x) { return !x.ended || x.ended >= st.home.today; }), gone = r.rows.filter(function (x) { return x.ended; }), stores = rows.filter(function (x) { return x.account !== '지역장'; }), n = stores.length;
      var issued = stores.filter(function (x) { return x.issued; }).length, changed = stores.filter(function (x) { return x.issued && !x.mustChange; }).length,
        locked = rows.filter(function (x) { return x.locked; }).length, noG = rows.filter(function (x) { return !x.google; }).length;
      var kp = [['t-b', 'key', '발급', issued, '/ ' + n + '곳'], ['t-g', 'check', '본인 비밀번호로 변경', changed, '/ ' + n + '곳'], ['t-r', 'lock', '잠김', locked, '곳'], ['t-y', 'alert', '구글계정 없음', noG, '곳']];
      $('#page').innerHTML = head + (noG ? '<div class="hb-alert y">' + ico('alert') + '<span>매장정보 MASTER에 구글계정이 비어 있는 매장 ' + noG + '곳은 로그인할 수 없습니다.</span></div>' : '') +
        '<div class="grid">' + kp.map(function (x) { return '<div class="card kpi c3" style="cursor:default"><span class="ki ' + x[0] + '">' + ico(x[1]) + '</span><div><div class="kt">' + x[2] + '</div><div class="kv">' + x[3] + '<small>' + x[4] + '</small></div></div></div>'; }).join('') +
        '<section class="card c12"><div class="tblw" style="max-height:none"><table class="tbl"><thead><tr><th>계정</th><th>상태</th><th class="hide-m">마지막 로그인</th><th><span class="vh">비밀번호 발급</span></th></tr></thead><tbody>' +
        rows.map(function (x) {
          var s = !x.google ? '<span class="stt r">구글계정 없음</span>' : !x.issued ? '<span class="stt w">미발급</span>' : x.locked ? '<span class="stt r">잠김</span>' : x.hold ? '<span class="stt w">새로 정함 · 확인 필요</span>' : x.mustChange ? '<span class="stt w">초기 비번 사용 중</span>' : '<span class="stt ok">정상</span>';
          var btns = x.account === '지역장' ? '' : (x.hold ? '<button class="btn sm pri" data-hold="' + esc(x.account) + '" data-at="' + esc(x.hold) + '">확인</button> ' : '') + (x.locked ? '<button class="btn sm" data-unlock="' + esc(x.account) + '">잠금 해제</button> ' : '') + '<button class="btn sm" data-reset="' + esc(x.account) + '">' + (x.issued ? '초기화' : '발급') + '</button>';
          return '<tr><td>' + esc(x.account) + '</td><td>' + s + '</td><td class="hide-m mut">' + esc(x.lastLogin || '-') + '</td><td style="text-align:right;white-space:nowrap">' + btns + '</td></tr>';
        }).join('') + '</tbody></table></div><p class="hint">초기화하면 그 매장은 모든 기기에서 로그아웃되고, 새 초기 비밀번호로 다시 로그인해 바꿔야 합니다. 초기 비밀번호는 이 화면에서 한 번만 보입니다.</p></section>' +
        (r.rows.some(function (x) { return x.ended !== undefined; }) ? '<section class="card c12 goneb"><h2>' + ico('store') + '운영 종료 매장 <span class="mut sm">새 취합과 근무현황에서 빠짐</span><button class="link" data-end="">+ 추가</button></h2>' + (gone.length ? '' : '<p class="empty">운영을 마친 매장이 없습니다.</p>') + gone.map(function (x) { return '<div class="goner"><b>' + esc(x.account) + '</b><span>마지막 영업일 ' + md(x.ended) + '</span><button class="btn sm" data-end="' + esc(x.account) + '" data-day="' + esc(x.ended) + '">바꾸기</button></div>'; }).join('') + '</section>' : '') + '</div>';
      $$('#page [data-end]').forEach(function (b) { b.onclick = function () { endDlg(b.dataset.end, b.dataset.day); }; });
      $$('#page [data-hold]').forEach(function (b) { b.onclick = function () { holdDlg(b.dataset.hold, b.dataset.at); }; });
      $$('#page [data-reset]').forEach(function (b) {
        b.onclick = function () {
          var a = b.dataset.reset;
          if (!confirm(a + ' 비밀번호를 새로 발급할까요?\n지금 쓰는 비밀번호는 더 이상 쓸 수 없습니다.')) return;
          b.disabled = true;
          api('resetPassword', { account: a }).then(function (r) {
            b.disabled = false;
            if (!r.ok) { if (!told(r)) alert(r.err); return; }
            openDlg(r.account + ' 초기 비밀번호', '<div class="pwbox">' + esc(r.initial) + '</div><p class="muted sm">이 창을 닫으면 다시 볼 수 없습니다. 점장님께 직접(카톡 1:1 등) 전달해 주세요. 첫 로그인 때 새 비밀번호로 바꾸게 됩니다.</p>', undefined, drawAcct);
          });
        };
      });
      $$('#page [data-unlock]').forEach(function (b) {
        b.onclick = function () { api('unlockAccount', { account: b.dataset.unlock }).then(function (r) { if (!r.ok) { if (!told(r)) alert(r.err); return; } drawAcct(); }); };
      });
    });
  }

  /* ---------- 근무현황 (v10 근무연차현황 서식: 색 도장·카드형 칸·비고 줄) ---------- */
  var STAMP = {
    '근무': ['W', '근무', '', '1'], '교육': ['E', '교육', '', ''], '타매장지원': ['S', '타점', '지원', ''], '초과근무(휴무이월)': ['T', '초과', '이월', '9'],
    '휴무': ['O', '휴무', '', '3'], '이월휴무': ['V', '이월', '휴무', '0'], '공휴일휴무': ['P', '공휴', '휴무', '7'], '휴일의대체': ['R', '대체', '휴무', '8'],
    '연차': ['A', '연차', '', '4'], '오전반차': ['HA', '반차', '오전', '5'], '오후반차': ['HP', '반차', '오후', '6'], '오전반반차': ['QA', '반반', '오전', ''], '오후반반차': ['QP', '반반', '오후', ''],
    '보상휴가': ['C', '보상', '휴가', ''], '경조휴가': ['F', '경조', '휴가', ''], '병역': ['M', '병역', '', ''], '포상휴가': ['G', '포상', '휴가', '']
  };
  var STAMP_GRP = [['근무', ['근무', '교육', '타매장지원', '초과근무(휴무이월)']], ['휴무', ['휴무', '이월휴무']], ['공휴일', ['공휴일휴무', '휴일의대체']],
    ['연차', ['연차', '오전반차', '오후반차', '오전반반차', '오후반반차']], ['기타', ['포상휴가', '보상휴가', '경조휴가', '병역']]];
  var SHORT = { '휴일의대체': '대체휴무', '오전반차': '오전반차', '오후반차': '오후반차', '오전반반차': '오전반반', '오후반반차': '오후반반', '공휴일휴무': '공휴휴무',
    '초과근무(휴무이월)': '초과근무', '타매장지원': '타점지원' };
  function stampOf(v) { return STAMP[v] || ['Z', String(v || '').slice(0, 2), String(v || '').slice(2, 4), '']; }
  function stampHtml(v, cls) {
    if (!v) return '<span class="stp k-0' + (cls ? ' ' + cls : '') + '">－</span>';
    var s = stampOf(v);
    return '<span class="stp k-' + s[0] + (cls ? ' ' + cls : '') + '" title="' + esc(v) + '"><b>' + esc(s[1]) + '</b>' + (s[2] ? '<i>' + esc(s[2]) + '</i>' : '') + '</span>';
  }
  function chip(v) { return v ? '<span class="sc k-' + stampOf(v)[0] + '">' + esc(SHORT[v] || v) + '</span>' : '<span class="sc k-0">-</span>'; }
  function isWork(v) { return /^(근무|교육|타매장지원|초과근무)/.test(v || ''); }
  function sendSum(o) { return ((o && o.send) || []).reduce(function (a, x) { return a + (x.n || 0); }, 0); }
  function recvOf(d, store, date) { return (d.recv && d.recv[store + '|' + date]) || []; }
  function recvSum(d, store, date) { return recvOf(d, store, date).reduce(function (a, x) { return a + x.n; }, 0); }
  function realN(d, o, store, date) {   // 실 근무 = 인원 − 보낸 인원 + 받은 인원 + 기타 받음
    if (!o || o.staff == null || o.staff === '') return null;
    return Number(o.staff) - sendSum(o) + (Number(o.etc) || 0) + recvSum(d, store, date);
  }
  function rnCls(n) { return n == null ? 'na' : n <= 1 ? 'r' : n === 2 ? 'o' : 'g'; }
  function weekDays(from, n) { var a = []; for (var i = 0; i < (n || 7); i++) a.push(addDays(from, i)); return a; }
  function holMap(d) { var m = {}; (d.hol || []).forEach(function (h) { m[h.date] = h; }); return m; }
  function holNote(h, v) {   // 공휴일에 근무하면 수당 또는 대체휴무
    if (!h) return '';
    if (isWork(v)) return h.pay ? '<span class="hn pay">휴일 근무수당</span>' : '<span class="hn sub">대체휴무 생김</span>';
    return '';
  }
  function shortStore(s) { return String(s).replace(/^([A-Z]+)\s+/, '<i class="chn">$1</i>'); }
  function shiftState() { if (!st.sh) st.sh = { view: 'grid', span: 7 }; if (!st.sh.span) st.sh.span = 7; if (!st.sh.from) st.sh.from = weekRange(st.home.today)[0]; return st.sh; }
  function mobStore(s) { var m = String(s).match(/^([A-Z]+)\s+(.*)$/); if (!m) return s; var n = m[2].replace(/^대구(?=.{3,})/, '').replace(/점$/, ''); return '<i class="chn">' + m[1] + '</i>' + n; }
  function shMob() { return !!(window.matchMedia && window.matchMedia('(max-width:700px)').matches); }   // 휴대폰: 근무표는 늘 한 주
  function spanEff() { return shMob() ? 7 : st.sh.span; }
  function spanRange(S) {
    if (shMob()) return { from: weekRange(S.from)[0], n: 7 };
    if (S.span === 31) { var y = +S.from.slice(0, 4), m = +S.from.slice(5, 7), last = new Date(Date.UTC(y, m, 0)).getUTCDate(); return { from: S.from.slice(0, 8) + '01', n: last }; }
    return { from: S.from, n: S.span };
  }
  function dayCard(dd, hm, extra) {
    var h = hm[dd], dow = dt(dd).getUTCDay(), today = dd === st.home.today;
    var cls = today ? ' today' : h || dow === 0 ? ' hol' : dow === 6 ? ' sat' : '';
    return '<div class="dc' + cls + '"><b>' + (+dd.slice(8)) + '</b><span>' + '일월화수목금토'.charAt(dow) + (today ? ' · 오늘' : '') + '</span>' +
      (h ? '<em title="' + esc(h.name) + '">' + esc(h.name) + '</em>' : '') + (h && h.pay ? '<i class="pay">수당일</i>' : '') + (extra || '') + '</div>';
  }

  function drawShift() {
    var S = shiftState(), A = isAdmin();
    var head = A ? '<div class="ph ph2"><h1>근무현황</h1><div class="seg2 shv"><button data-shv="grid" class="' + (S.view !== 'month' ? 'on' : '') + '">근무표</button><button data-shv="month" class="' + (S.view === 'month' ? 'on' : '') + '">월 집계</button></div>' +
      '<span class="phs"></span><button class="btn sm" data-hol>' + ico('cal') + '공휴일·수당일</button></div>' :
      '<div class="ph"><div><div class="crumb">홈<span>›</span>근무현황</div><h1>근무현황' + phs('도장을 고르고 날짜를 눌러 적은 뒤 저장하면 바로 반영됩니다') + '</h1></div>' +
      '<div class="pha"><button class="btn" data-hol>' + ico('cal') + '공휴일·수당일</button></div></div>';
    var tabs = '';
    $('#page').innerHTML = head + tabs + '<div id="shBody"><div class="card">' + skel(9) + '</div></div>';
    bindShiftHead();
    if (A && S.view === 'month') return drawShiftMonth();
    var R = A ? spanRange(S) : { from: S.from, n: 7 }, from = R.from, to = addDays(from, R.n - 1);
    var tk = S.tk = (S.tk || 0) + 1, shown = false;
    apiC('shift|' + from + '|' + to, 'shiftGet', { from: from, to: to }, function (d) {
      if (st.page !== 'shift' || S.tk !== tk || S.view === 'month' && A || shown && (shiftDirty() || document.querySelector('dialog[open]'))) return;
      shown = true;
      if (!d.ok) { if (!told(d)) $('#shBody').innerHTML = '<div class="hb-alert r">' + ico('alert') + '<span>' + esc(oldServer(d)) + '</span></div>'; return; }
      S.data = d; d.days = weekDays(from, R.n);
      if (A) { $('#shBody').innerHTML = shiftAdminHtml(d); bindShiftBody(d); }
      else { $('#shBody').innerHTML = shiftStoreHtml(d); bindShiftBody(d); var sf = $('.shf'); if (sf) sf.ontoggle = function () { st.shfOpen = sf.open; }; }
    });
  }
  function bindShiftHead() {
    $$('#page [data-shv]').forEach(function (b) { b.onclick = function () { st.sh.view = b.dataset.shv; drawShift(); }; });
    $$('#page [data-hol]').forEach(function (b) { b.onclick = function () { holDlg(Number(st.sh.from.slice(0, 4))); }; });
  }
  function rangeNav(d, A, kpi) {
    var S = st.sh, first = d.days[0], last = d.days[d.days.length - 1];
    var lbl = A && spanEff() === 31 ? (+first.slice(0, 4)) + '년 ' + (+first.slice(5, 7)) + '월' : md(first) + ' ~ ' + md(last);
    var isNow = st.home.today >= first && st.home.today <= last;
    return '<div class="sgbar"><div class="wnav"><button class="btn sm" data-wk="-1" aria-label="이전">‹</button><b>' + lbl + '</b><button class="btn sm" data-wk="1" aria-label="다음">›</button>' +
      (isNow ? '<span class="nowb">오늘 포함</span>' : '<button class="link" data-wk="0">오늘로</button>') + '</div>' +
      (kpi || '') +
      (A ? '<div class="sgopt"><div class="seg2">' + [[7, '1주'], [14, '2주'], [31, '한 달']].map(function (x) { return '<button data-span="' + x[0] + '" class="' + (S.span === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>' +
        '<button class="btn sm" data-full title="Esc로 닫기">' + (S.full ? '작게 보기' : '표 크게 보기') + '</button></div>' : '') + '</div>';
  }
  function miniLabel(v) { var s = stampOf(v); return s[1] === '반차' ? s[2] + '반' : s[1] === '반반' ? s[2] + '¼' : s[1]; }
  function miniStamp(v) { return v ? '<span class="ms k-' + stampOf(v)[0] + '">' + esc(miniLabel(v)) + '</span>' : '<span class="ms k-0">－</span>'; }
  function cellTip(s, dd, sh, rn, sn, rv, pend) {
    var t = s + ' · ' + md(dd);
    if (!sh || !sh.status && sh.staff == null && !sh.note) return t + '\n아직 안 적음';
    t += '\n' + (sh.status || '근무 미입력') + (rn != null ? ' · 실 근무 ' + rn + '명' : '') + (sn ? ' · 보냄 ' + sn : '') + (rv ? ' · 받음 ' + rv : '');
    if (sh.note) t += '\n비고: ' + sh.note;
    if (pend) t += '\n(확인 대기)';
    return t;
  }

  /* 지역장: 근무표 (1주·2주·한 달 / 한눈에·자세히) */
  function shiftAdminHtml(d, ro) {   // ro: 점장 화면의 지역 전체 보기 (읽기만)
    var days = d.days, hm = holMap(d), today = st.home.today, nOn = function (dd) { return d.allStores.filter(function (s) { return !goneOn(s, dd); }).length; }, S = st.sh, dense = true, SP = ro || shMob() ? 7 : S.span, MOB = shMob();
    var focus = days.indexOf(today) >= 0 ? today : days[0], out = '';
    var cellOf = function (s, dd) { var k = s + '|' + dd, o = d.rows[k], p = d.pend[k]; return { o: o, p: p, show: p && p.state === '대기' ? p : o }; };
    var fk = { mgr: 0, real: 0, any: 0, low: 0, notes: 0 };
    d.allStores.forEach(function (s) {
      var o = cellOf(s, focus).o; if (o && isWork(o.status)) fk.mgr++;
      var rn = realN(d, o, s, focus); if (rn != null) { fk.real += rn; fk.any++; if (rn <= 1) fk.low++; }
    });
    days.forEach(function (dd) { d.stores.forEach(function (s) { var c = cellOf(s, dd); if (c.show && c.show.note) fk.notes++; }); });
    var kp = [['b', (focus === today ? '오늘' : md(focus)) + ' 점장 근무', fk.mgr, '/ ' + nOn(focus)], ['g', '실 근무 합계', fk.any ? fk.real : '-', fk.any ? '명' : ''],
      ['r', '1명 이하', fk.low, '곳'], ['y', '확인 대기', d.pendList.length, '일'], ['n', '비고', fk.notes, '건']];
    var kpi = '<div class="kch">' + kp.filter(function (x) { return x[0] !== 'y' && !(ro && x[0] === 'n'); }).map(function (x) { return '<span class="kc ' + x[0] + (x[0] === 'r' && x[2] ? ' on' : '') + '">' + x[1] + ' <b>' + x[2] + '</b><small>' + x[3] + '</small></span>'; }).join('') + '</div>';
    if (!ro && !d.imported) out += '<div class="hb-alert y">' + ico('alert') + '<span>예전 구글 시트의 12월 근무 기록을 아직 옮기지 않았습니다.</span><button class="btn sm" data-imp>12월 기록 가져오기</button></div>';
    if (!ro && d.pendList.length) {
      var by = {}; d.pendList.forEach(function (p) { by[p.store] = (by[p.store] || 0) + 1; });
      out += '<div class="pbar">' + ico('bell') + '<b>확인 대기 ' + d.pendList.length + '일</b><span class="pbs">' +
        Object.keys(by).map(function (s) { return '<button class="pchip" data-pview="' + esc(s) + '">' + esc(s) + ' <em>' + by[s] + '일</em></button>'; }).join('') +
        '</span><button class="btn sm pri" data-okall>모두 확인</button></div>';
    }
    var mon = function (dd, i) { return i > 0 && dt(dd).getUTCDay() === 1; };
    var dcls = function (dd, i) {
      var h = hm[dd], dow = dt(dd).getUTCDay();
      return (mon(dd, i) ? ' wk' : '') + (dd === today ? ' today' : '') + (h || dow === 0 ? ' hd' : dow === 6 ? ' sa' : '');
    };
    var cnt = days.map(function () { return { mgr: 0, real: 0, any: 0, low: 0 }; }), notes = [], prevBrand = '';
    var body = d.stores.map(function (s) {
      var self = s === '지역장', brand = (String(s).match(/^([A-Z]+)\s/) || [])[1] || '';
      var gsep = !self && prevBrand && brand !== prevBrand; prevBrand = self ? '' : brand;
      var tds = days.map(function (dd, i) {
        var c = cellOf(s, dd), sh = c.show, pend = !!(c.p && c.p.state === '대기'), rej = !!(c.p && c.p.state === '반려');
        var rn = self ? null : realN(d, sh, s, dd), cr = self ? null : realN(d, c.o, s, dd);
        var sn = sendSum(sh), rv = recvSum(d, s, dd) + (Number(sh && sh.etc) || 0), note = sh && sh.note;
        if (!self && c.o && isWork(c.o.status)) cnt[i].mgr++;
        if (cr != null) { cnt[i].real += cr; cnt[i].any++; if (cr <= 1) cnt[i].low++; }
        if (note) notes.push({ dd: dd, s: s, t: note, pend: pend });
        var cls = 'c' + dcls(dd, i) + (pend ? ' pend' : rej ? ' rej' : '') + (!sh || !sh.status ? ' blank' : '');
        var inner;
        if (dense) {
          if (SP === 31) inner = '<div class="cx m" style="--k2:' + (sh && sh.status ? 'var(--k)' : 'transparent') + '"><span class="mb k-' + (sh && sh.status ? stampOf(sh.status)[0] : '0') + '"></span>' + (self ? '<span class="ms1">' + (sh && sh.status ? esc(miniLabel(sh.status).charAt(0)) : '') + '</span>' : '<b class="rn ' + rnCls(rn) + '">' + (rn == null ? '·' : rn) + '</b>') + '</div>';
          else if (MOB) inner = '<div class="cx mo">' + miniStamp(sh && sh.status) + (self ? '' : '<b class="rn ' + rnCls(rn) + '">' + (rn == null ? '·' : rn) + '</b>') + '</div>' + (note ? '<i class="ncr"></i>' : '');
          else inner = '<div class="cx">' + miniStamp(sh && sh.status) + (self ? '' : '<b class="rn ' + rnCls(rn) + '">' + (rn == null ? '·' : rn) + '</b>') +
            (SP === 7 && (sn || rv) ? '<i class="mv">' + (sn ? '<span class="mo">−' + sn + '</span>' : '') + (rv ? '<span class="mi">+' + rv + '</span>' : '') + '</i>' : '') +
            (note && SP === 7 ? '<span class="nx">' + esc(note) + '</span>' : '') + '</div>';
          if (note && SP !== 7 && !MOB) inner += '<i class="ncr"></i>';
          if (pend) inner += '<i class="pdot"></i>';
        } else {
          inner = stampHtml(sh && sh.status) + (self ? '' : '<span class="rn ' + rnCls(rn) + '">' + (rn == null ? '·' : rn) + (sn || rv ? '<i class="mv">' + (sn ? '−' + sn : '') + (rv ? '+' + rv : '') + '</i>' : '') + '</span>') +
            (note ? '<span class="nt">' + esc(note) + '</span>' : '') + (pend ? '<i class="pd">대기</i>' : rej ? '<i class="pd r">반려</i>' : '');
        }
        return '<td class="' + cls + '"' + (ro ? '' : ' data-cell="' + esc(s) + '|' + dd + '"') + ' title="' + esc(cellTip(s, dd, sh, rn, sn, rv, pend)) + '">' + inner + '</td>';
      }).join('');
      return '<tr class="' + (self ? 'self' : '') + (gsep ? ' gsep' : '') + (ro && s === d.me ? ' me' : '') + '"><th class="sl">' + (ro ? '<span class="shn" title="' + esc(s) + '">' + (MOB ? mobStore(esc(s)) : shortStore(esc(s))) + (s === d.me ? '<i class="meb">우리</i>' : '') + '</span>' : '<button class="shn" data-edit="' + esc(s) + '" title="' + esc(s) + ' 한 주 고치기">' + (MOB ? mobStore(esc(s)) : shortStore(esc(s))) + '</button>') + '</th>' + tds + '</tr>';
    }).join('');
    var head = days.map(function (dd, i) {
      var h = hm[dd], dow = dt(dd).getUTCDay();
      return '<th class="sdh' + dcls(dd, i) + '" title="' + esc(md(dd) + (h ? ' ' + h.name + (h.pay ? ' (수당일)' : '') : '')) + '"><b>' + (SP === 31 || MOB ? '' : (+dd.slice(5, 7)) + '월 ') + (+dd.slice(8)) + (MOB ? '' : '일') + '</b><span>' + '일월화수목금토'.charAt(dow) + '</span>' +
        (h && SP !== 31 && !MOB ? '<em>' + esc(h.name) + '</em>' : '') + (h && h.pay ? '<i class="pay">수당</i>' : '') + '</th>';
    }).join('');
    var thead = '<tr><th class="sl"><span class="vh">매장</span></th>' + head + '</tr>';
    var foot = '<tr class="ft"><th class="sl">' + (MOB ? '점장' : '점장 근무') + '</th>' + cnt.map(function (c, i) { return '<td class="' + dcls(days[i], i).trim() + '"><b>' + c.mgr + '</b><small>/' + nOn(days[i]) + '</small></td>'; }).join('') + '</tr>' +
      '<tr class="ft low"><th class="sl">' + (MOB ? '1명↓' : '1명 이하') + '</th>' + cnt.map(function (c, i) { return '<td class="' + (c.low ? 'on' : '') + dcls(days[i], i) + '">' + (c.low ? c.low + (MOB ? '' : '곳') : '–') + '</td>'; }).join('') + '</tr>' +
      '<tr class="ft tot"><th class="sl">' + (MOB ? '실 근무' : '실 근무 합계') + '</th>' + cnt.map(function (c, i) { return '<td class="' + dcls(days[i], i).trim() + '">' + (c.any ? c.real : '–') + '</td>'; }).join('') + '</tr>';
    out += '<section class="card c12 sgcard' + (S.full ? ' sgfull' : '') + '">' + (ro ? '<div class="sgbar"><h2 class="sgh">' + ico('people') + '지역 전체 근무 <small>' + md(days[0]) + ' ~ ' + md(days[days.length - 1]) + ' · 모든 매장에 똑같이 보입니다 · 지역장 확인을 마친 내용</small></h2>' + kpi + '</div>' : rangeNav(d, true, kpi)) +
      '<div class="sgw"><table class="sg s' + SP + (dense ? ' dense' : '') + (MOB ? ' mob' : '') + '"><thead>' + thead + '</thead><tbody>' + body + '</tbody><tfoot>' + foot + '</tfoot></table></div>' +
      '<div class="sglg"><span><b class="lg r"></b>1명 이하</span><span><b class="lg o"></b>2명</span><span><b class="lg g"></b>3명 이상</span><span><b class="lg y"></b>비고</span>' +
      '<span>숫자 = 실 근무(인원 − 보냄 + 받음) · ' + (ro ? '우리 매장 줄은 파란색으로 표시' : MOB ? '칸을 누르면 그 주를 고칩니다 · 노란 모서리 = 비고(아래 목록)' : '칸에 마우스를 올리면 비고까지 보이고, 누르면 그 주를 고칩니다') + '</span></div></section>';
    if (ro) return out;
    notes.sort(function (a, b) { return a.dd < b.dd ? -1 : a.dd > b.dd ? 1 : a.s.localeCompare(b.s, 'ko'); });
    out += '<section class="card c12 ntcard"><h2>' + ico('edit') + (SP === 7 ? '이번 주' : SP === 14 ? '2주' : '이달') + ' 비고 <span class="mut sm" style="font-weight:600">' + notes.length + '건</span></h2>' +
      (notes.length ? '<div class="ntl">' + notes.map(function (n) {
        return '<button class="ntr" data-cell="' + esc(n.s) + '|' + n.dd + '"><b class="' + (n.dd === today ? 'td' : '') + '">' + md(n.dd) + '</b><span class="stn">' + esc(n.s) + '</span><span class="ntt">' + esc(n.t) + '</span>' + (n.pend ? '<i class="pd">대기</i>' : '') + '</button>';
      }).join('') + '</div>' : '<p class="empty">이 기간에 적힌 비고가 없습니다.</p>') + '</section>';
    return out;
  }
  /* 점장: 이번 주 적기 */
  function shiftStoreHtml(d) {
    var s = d.stores[0], days = d.days, mine = d.mine || {}, msg = '';
    var rej = days.filter(function (dd) { var p = d.pend[s + '|' + dd]; return p && p.state === '반려'; });
    var wait = days.filter(function (dd) { var p = d.pend[s + '|' + dd]; return p && p.state === '대기'; });
    if (rej.length) msg += '<div class="hb-alert r">' + ico('alert') + '<span><b>반려 ' + rej.length + '일</b> · ' + esc(d.pend[s + '|' + rej[0]].reason || '사유 없음') + ' · 고쳐서 다시 보내 주세요.</span></div>';
    else if (wait.length) msg += '<div class="hb-alert y">' + ico('clock') + '<span>이번 주 ' + wait.length + '일이 아직 반영 전입니다. 「저장하기」를 한 번 더 누르면 바로 반영됩니다.</span></div>';
    else if (mine['대기']) msg += '<div class="hb-alert y">' + ico('clock') + '<span>다른 주에 확인 대기 ' + mine['대기'] + '일이 있습니다.</span></div>';
    return msg + '<section class="card c12 sgcard">' + rangeNav(d, false) + '<div id="shEd"></div>' +
      '<div class="shbar"><button class="btn" data-copy>' + ico('copy') + '지난주 복사</button><span style="flex:1"></span><button class="btn pri" data-send>' + ico('check') + '저장하기</button></div>' +
      '<p class="hint">저장하면 바로 반영됩니다. 다른 매장이 보낸 지원 인원은 자동으로 더해집니다.</p></section>' +
      shareHtml(d);
  }
  /* 점장: 지역 전체 근무 (모든 매장 공유, 읽기만) */
  function shareHtml(d) {
    if (!d.share) return '<section class="card c12"><p class="hint">지역 전체 근무는 서버를 새 버전으로 배포하면 보입니다.</p></section>';
    var rows = d.share.rows, self = d.share.self;   // 지역장 줄: 도장만 (비고는 서버가 보내지 않음)
    if (self) { rows = Object.assign({}, rows); Object.keys(self).forEach(function (dd) { rows['지역장|' + dd] = { store: '지역장', date: dd, status: self[dd], staff: null, send: [], etc: 0 }; }); }
    var v = { days: d.days, hol: d.hol, rows: rows, recv: d.share.recv, pend: {}, pendList: [], imported: true, allStores: d.allStores, stores: self ? ['지역장'].concat(d.allStores) : d.allStores, me: d.stores[0] };
    var H = shiftAdminHtml(v, true);
    return window.matchMedia('(max-width:700px)').matches ? '<details class="shf"' + (st.shfOpen ? ' open' : '') + '><summary>' + ico('people') + '지역 전체 근무 보기</summary>' + H + '</details>' : H;   // 휴대폰은 접어 둠 (2026-12-29)
  }

  /* ---------- 지역장 일정 시트에 넣을 글자 (2026-12-25) ----------
   * 쉬는 날 = 도장 이름, 근무일 = 비고에서 매장명·구역만 (개인 메모는 뺌). 짧게 적은 매장명은 정식 이름으로 바꿈.
   * 괄호는 업무 말(특판·재고조사 등)이 들어 있을 때만 같이 넣음. 이름이 같은 매장이 둘 이상이면 ask 로 돌려줌 */
  var PLAN_BR = /특판|재고|실사|조사|인수|인계|회의|오픈|폐점|작업|준비|행사|교육|코칭|라운딩|점검|답사|철수|지원|면담|면접|리뉴얼|공사/;
  function planKey(s) { var k = String(s).replace(/\s/g, '').replace(/점$/, ''), c = k.replace(/^대구/, ''); return c.length > 1 ? c : k; }
  function planFind(w, code, stores) {   // 적은 말 → 맞는 매장들
    var k = planKey(w); if (k.length < 2) return [];
    var L = stores.map(function (s) { var m = s.match(/^([A-Z]+)\s+(.*)$/) || [0, '', s]; return { s: s, c: m[1], k: planKey(m[2]) }; }).filter(function (x) { return !code || x.c === code; });
    var hit = function (f) { return L.filter(f).map(function (x) { return x.s; }); };
    var a = hit(function (x) { return x.k === k; }); if (a.length) return a;
    a = hit(function (x) { return x.k.indexOf(k) === 0; }); if (a.length) return a;
    return k.length > 2 ? hit(function (x) { return x.k.indexOf(k) > 0; }) : [];
  }
  function planPlaces(note, stores) {
    var out = [], ask = [], re = /(\([^)]*\)?)|([^,、\/\n(]+)/g, m, last = -1, t = String(note || '').replace(/（/g, '(').replace(/）/g, ')');
    var add = function (x) { var i = out.map(function (o) { return o.t; }).indexOf(x); if (i < 0) { out.push({ t: x, b: '' }); i = out.length - 1; } last = i; };
    while ((m = re.exec(t))) {
      if (m[1]) { var br = m[1].replace(/^\(|\)$/g, '').trim(); if (last >= 0 && !out[last].b && PLAN_BR.test(br)) out[last].b = '(' + br + ')'; last = -1; continue; }
      last = -1;
      var W = [], wr = /\S+/g, w; while ((w = wr.exec(m[2]))) W.push({ t: w[0], a: m.index + w.index, z: m.index + w.index + w[0].length });
      for (var i = 0; i < W.length;) {
        var x = W[i].t, nx = W[i + 1] && W[i + 1].t;
        if (/.구역$/.test(x)) { add(x); i++; continue; }
        if (nx === '구역') { add(x + ' 구역'); i += 2; continue; }
        var code = /^[A-Za-z]{2,3}$/.test(x) && nx ? x.toUpperCase() : '', st0 = code ? i + 1 : i, done = 0;
        if (code && /.구역$/.test(nx)) { add(nx); i += 2; continue; }
        for (var n = Math.min(3, W.length - st0); n > 0 && !done; n--) {
          var part = W.slice(st0, st0 + n), f = planFind(part.map(function (q) { return q.t; }).join(''), code, stores);
          if (f.length === 1) { add(f[0]); done = n; }
          else if (f.length) { ask.push({ w: t.slice(W[i].a, part[n - 1].z), a: W[i].a, z: part[n - 1].z, o: f }); last = -1; done = n; }
        }
        if (!done && code && /[가-힣]점$/.test(nx)) { add(code + ' ' + nx); done = 1; }   // 목록에 없는 매장 (특판장 ES·다른 지역): 적은 그대로
        i = done ? st0 + done : i + 1;
      }
    }
    return { text: out.map(function (o) { return o.t + o.b; }).join(','), ask: ask };
  }
  function planOf(status, note, stores) {
    var half = /반차$/.test(status || '');
    if (status && !isWork(status) && !half) return { text: status, ask: [] };
    var p = planPlaces(note, stores);
    if (half) p.text = p.text ? p.text + '(' + status + ')' : status;
    return p;
  }
  function planFail(v) { try { if (v) localStorage.setItem('dg_planFail', JSON.stringify(v)); return JSON.parse(localStorage.getItem('dg_planFail') || '[]'); } catch (e) { return []; } }
  function planChanged(o) { return o.pf || o.status !== o.p0.status || String(o.note || '').trim() !== o.p0.note; }
  function planHtml(ed, dd) {   // 고친 날만 「저장하면 시트에 무엇이 들어가는지」 미리 보여 줌
    var o = ed.m[dd]; if (!ed.plan || !planChanged(o)) return '';
    var p = planOf(o.status, o.note, ed.d.allStores), h = '';
    p.ask.forEach(function (q, i) { h += '<div class="plq"><b>「' + esc(q.w) + '」 어느 매장인가요?</b>' + q.o.map(function (s) { return '<button type="button" class="btn sm" data-pls="' + i + '|' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</div>'; });
    if (p.text) h += '<span class="plt1">' + ico('check') + '시트에 「' + esc(p.text) + '」</span>';
    else if (!p.ask.length) h += '<span class="plt0">' + (String(o.note || '').trim() ? '매장명이 없어 시트에 넣지 않습니다' : '시트에 넣을 매장명이 없습니다') + '</span>';
    return h;
  }

  /* ---------- 한 매장 한 주 입력 (점장 화면·지역장 고치기 창 공용) ---------- */
  function shiftEditor(d, s, from) {
    var days = weekDays(from, 7), m = {};
    days.forEach(function (dd) {
      var k = s + '|' + dd, o = d.pend[k] || d.rows[k] || {};
      m[dd] = { status: o.status || '', staff: o.staff == null || o.staff === '' ? null : Number(o.staff), send: (o.send || []).map(function (x) { return { to: x.to, n: x.n }; }),
        etc: Number(o.etc) || 0, note: o.note || '', had: !!(d.pend[k] || d.rows[k]), tag: d.pend[k] ? d.pend[k].state : d.rows[k] ? '반영' : '' };
      m[dd].p0 = { status: m[dd].status, note: String(m[dd].note).trim() };
      m[dd].pf = s === '지역장' && planFail().indexOf(dd) >= 0;   // 지난번에 시트에 넣지 못한 날: 고치지 않아도 다시 보냄
    });
    var cur = days.indexOf(st.home.today) >= 0 ? st.home.today : days[0];
    return { d: d, s: s, self: s === '지역장', plan: s === '지역장' && !!d.plan, days: days, m: m, sel: '근무', cur: cur, dirty: false };
  }
  function edCellHtml(ed, dd, row) {
    var o = ed.m[dd], d = ed.d;
    if (row === 'st') return stampHtml(o.status);
    if (row === 'n') return '<button class="stb" data-step="-1" aria-label="' + md(dd) + ' 한 명 빼기">－</button><input class="sn" data-sn="' + dd + '" inputmode="numeric" maxlength="2" value="' + (o.staff == null ? '' : o.staff) + '" placeholder="-" aria-label="' + md(dd) + ' 근무 인원"><button class="stb" data-step="1" aria-label="' + md(dd) + ' 한 명 더">＋</button>';
    if (row === 'mv') {
      var r = recvSum(d, ed.s, dd) + (o.etc || 0), sn = sendSum(o);
      return (sn ? '<span class="mo">보냄 ' + sn + '</span>' : '') + (r ? '<span class="mi">받음 ' + r + '</span>' : '') + (!sn && !r ? '<span class="madd">＋ 지원</span>' : '');
    }
    if (row === 'rn') { var rn = realN(d, o, ed.s, dd); return '<span class="rn ' + rnCls(rn) + '">' + (rn == null ? '·' : rn) + '</span>'; }
    if (row === 'nt') return '<input class="nti" data-nt="' + dd + '" maxlength="300" placeholder="' + (ed.plan ? '예: 신매, 동성로구역' : '비고 (예: 재고조사, 11시 출근)') + '" value="' + esc(o.note) + '" aria-label="' + md(dd) + ' 비고">' + (ed.plan ? '<div class="plv" data-plv="' + dd + '" aria-live="polite">' + planHtml(ed, dd) + '</div>' : '');
    return '';
  }
  function edDateHtml(ed, dd, hm) {
    var h = hm[dd], dow = dt(dd).getUTCDay(), o = ed.m[dd];
    var cls = dd === st.home.today ? 'today' : h || dow === 0 ? 'hd' : dow === 6 ? 'sa' : '';
    var tag = o.tag === '대기' ? '<i class="tg y">확인 대기</i>' : o.tag === '반려' ? '<i class="tg r">반려</i>' : o.tag === '반영' ? '<i class="tg g">반영됨</i>' : '';
    return '<div class="edt ' + cls + '"><b>' + (+dd.slice(5, 7)) + '/' + (+dd.slice(8)) + '</b><span>' + '일월화수목금토'.charAt(dow) + (dd === st.home.today ? ' · 오늘' : '') + '</span></div>' +
      '<div class="edx">' + (h ? '<em>' + esc(h.name) + (h.pay ? ' · 수당일' : '') + '</em>' : '') + tag + '<span class="hnw">' + holNote(h, o.status) + '</span></div>';
  }
  /* 매장 휴대폰 (2026-12-24): 이번 주의 지난 날을 모두 적었으면 접고 오늘부터 보임. 하나라도 덜 적었으면(근무·인원) 접지 않음 */
  function edPast(ed) {
    var t = st.home.today; if (isAdmin() || ed.self || !shMob() || ed.days.indexOf(t) < 1) return [];
    var P = ed.days.filter(function (dd) { return dd < t; });
    return P.every(function (dd) { var o = ed.m[dd]; return o.status && o.staff != null; }) ? P : [];
  }
  /* 휴대폰 도장판 (2026-12-24): 자주 쓰는 근무·휴무·연차와 지우기만 먼저, 나머지는 「다른 도장」에. 하나 고르면 다시 접히고 버튼에 고른 도장 이름이 보임 */
  var STAMP_TOP = ['근무', '휴무', '연차'];
  function palMob(ed) {
    var bt = function (v) { return '<button type="button" class="pst k-' + (v ? stampOf(v)[0] : 'ERASE') + (ed.sel === v ? ' on' : '') + '" data-pick="' + esc(v) + '" aria-pressed="' + (ed.sel === v) + '">' + (v ? esc(SHORT[v] || v) : '지우기') + '</button>'; };
    var has = function (v) { return ed.d.statuses.indexOf(v) >= 0; };
    var grp = STAMP_GRP.map(function (g) {
      var L = g[1].filter(function (v) { return has(v) && STAMP_TOP.indexOf(v) < 0; }); if (g[0] === '기타') L = L.concat(ed.d.statuses.filter(function (v) { return !STAMP[v]; }));
      return L.length ? '<div class="plg"><span class="plt">' + g[0] + '</span><div>' + L.map(bt).join('') + '</div></div>' : '';
    }).join('');
    return '<div class="pal palm" role="toolbar" aria-label="도장 고르기"><div class="ptop">' + STAMP_TOP.filter(has).map(bt).join('') + bt('') + (grp ? '<button type="button" class="pmoreb" data-pmore aria-expanded="false"></button>' : '') + '</div>' + (grp ? '<div class="pgs" id="pMore" hidden>' + grp + '</div>' : '') + '</div>';
  }
  function edHtml(ed) {
    var d = ed.d, hm = holMap(d);
    if (!ed.past) ed.past = edPast(ed);   // 처음 열 때 한 번만 정함 (적는 도중에 접히지 않게)
    var P = ed.past, pb = P.length ? '<button type="button" class="pastb" data-past aria-expanded="' + !!ed.pastOn + '"><span>' + ico('check') + '지난 날 ' + P.length + '일 <small>' + md(P[0]) + (P.length > 1 ? ' ~ ' + md(P[P.length - 1]) : '') + ' · 모두 적음</small></span><b>' + (ed.pastOn ? '접기 ▲' : '펼치기 ▼') + '</b></button>' : '';
    var pal = shMob() ? palMob(ed) : '<div class="pal" role="toolbar" aria-label="도장 고르기"><div class="pcur">선택한 도장 <span id="pcurV">' + (ed.sel ? stampHtml(ed.sel) : '<span class="stp k-ERASE">지우기</span>') + '</span></div><div class="pgs">' + STAMP_GRP.map(function (g) {
      var list = g[1].filter(function (v) { return d.statuses.indexOf(v) >= 0; });
      if (g[0] === '기타') list = list.concat(d.statuses.filter(function (v) { return !STAMP[v]; }));
      return list.length ? '<div class="plg"><span class="plt">' + g[0] + '</span><div>' + list.map(function (v) {
        var k = stampOf(v);
        return '<button class="pst k-' + k[0] + (ed.sel === v ? ' on' : '') + '" data-pick="' + esc(v) + '" title="' + esc(v) + (k[3] ? ' (단축키 ' + k[3] + ')' : '') + '">' + esc(SHORT[v] || v) + (k[3] ? '<kbd>' + k[3] + '</kbd>' : '') + '</button>';
      }).join('') + '</div></div>' : '';
    }).join('') + '<div class="plg"><span class="plt">&nbsp;</span><div><button class="pst k-ERASE' + (ed.sel === '' ? ' on' : '') + '" data-pick="">지우기</button></div></div></div></div>';
    var cell = function (r, dd, extra) { return '<div class="ec e-' + r + '" data-r="' + r + '" data-d="' + dd + '"' + (extra || '') + '>' + edCellHtml(ed, dd, r) + '</div>'; };
    var head = '<div class="erow ehd' + (ed.self ? ' self' : '') + '"><div>날짜</div><div>' + (ed.self ? '근무' : '점장 근무') + '<small>도장</small></div>' +
      (ed.self ? '' : '<div>근무 인원<small>− / ＋</small></div><div>지원<small>보냄·받음</small></div><div>실 근무<small>자동 계산</small></div>') + '<div>비고</div></div>';
    var rows = ed.days.map(function (dd) {
      var dow = dt(dd).getUTCDay();
      return '<div class="erow' + (ed.self ? ' self' : '') + (P.indexOf(dd) >= 0 ? ' past' : '') + (dd === ed.cur ? ' cur' : '') + (dd === st.home.today ? ' today' : '') + (hm[dd] || dow === 0 ? ' hd' : dow === 6 ? ' sa' : '') + '" data-row="' + dd + '">' +
        '<div class="ec e-h" data-r="h" data-d="' + dd + '">' + edDateHtml(ed, dd, hm) + '</div>' + cell('st', dd, ' title="도장 찍기"') +
        (ed.self ? '' : cell('n', dd) + cell('mv', dd, ' title="지원 보냄·받음 적기"') + cell('rn', dd)) + cell('nt', dd) + '</div>';
    }).join('');
    return pal + '<div class="etb' + (P.length && !ed.pastOn ? ' pshut' : '') + '">' + pb + head + rows + '</div>' + (ed.self || !window.matchMedia('(max-width:700px)').matches ? '<div class="edet" id="edDet">' + edDetHtml(ed) + '</div>' : '<details class="edf"><summary>' + ico('people') + '지원 인원 보냄·받음</summary><div class="edet" id="edDet">' + edDetHtml(ed) + '</div></details>') +
      '<div class="etools">' + (ed.self ? '' : '<button class="btn sm" data-fill>' + ico('copy') + '빈 날 인원을 앞 날과 같게</button>') +
      '<span class="mut sm">① 도장을 고르고 ② 날짜의 점장 근무 칸을 누르세요' + (window.matchMedia && matchMedia('(hover:hover)').matches ? ' · 아래로 끌면 여러 날 · 숫자키로 도장 바꾸기' : '') + ' · 같은 도장을 다시 누르면 지워집니다</span></div>';
  }
  function edDetHtml(ed) {
    var dd = ed.cur, o = ed.m[dd], d = ed.d, rcv = recvOf(d, ed.s, dd);
    if (ed.self) return '<div class="edh"><b>' + md(dd) + '</b></div><p class="mut sm" style="margin:0">지역장 줄은 근무 도장과 비고만 적습니다.' + (ed.plan ? ' 고친 날은 「지역장 일정 등록」 시트에도 들어갑니다. 쉬는 날은 도장 이름, 근무일은 비고의 매장명·구역만 넣습니다.<br>점장에게는 도장만 보이고 비고는 보이지 않습니다.' : '') + '</p>';
    var lines = (o.send.length ? o.send : [{ to: '', n: 0 }]).map(function (x, i) {
      return '<div class="sl2"><select data-sto="' + i + '" aria-label="지원 보낼 매장"><option value="">보낼 매장 고르기</option>' + d.allStores.filter(function (z) { return z !== ed.s; }).map(function (z) {
        return '<option' + (x.to === z ? ' selected' : '') + '>' + esc(z) + '</option>'; }).join('') + '<option value="기타"' + (x.to === '기타' ? ' selected' : '') + '>기타(행사 등)</option></select>' +
        '<span class="mini"><button class="stb" data-sstep="' + i + '|-1" aria-label="빼기">－</button><input data-sn2="' + i + '" inputmode="numeric" maxlength="2" value="' + (x.n || '') + '" placeholder="0" aria-label="보낼 인원"><button class="stb" data-sstep="' + i + '|1" aria-label="더하기">＋</button></span><span class="u">명</span></div>';
    }).join('');
    return '<div class="edh"><b>' + md(dd) + '</b> 지원 인원 <span class="mut sm">표에서 다른 날짜를 누르면 그 날로 바뀝니다</span></div>' +
      '<div class="edg">' +
      '<div class="edbx"><div class="edl">' + ico('send') + '다른 매장에 보냄</div>' + lines + (o.send.length < 4 ? '<button class="link" data-addsend>+ 보낼 매장 더하기</button>' : '') + '</div>' +
      '<div class="edbx"><div class="edl">' + ico('people') + '기타로 받음</div><span class="mini"><button class="stb" data-estep="-1" aria-label="빼기">－</button><input data-etc inputmode="numeric" maxlength="2" value="' + (o.etc || '') + '" placeholder="0"><button class="stb" data-estep="1" aria-label="더하기">＋</button></span><span class="u">명</span><p class="mut sm">행사 지원 등 매장이 아닌 곳에서 온 인원</p></div>' +
      '<div class="edbx"><div class="edl">' + ico('check') + '다른 매장에서 받음</div>' + (rcv.length ? '<p class="mi">' + rcv.map(function (x) { return esc(x.from) + ' ' + x.n + '명'; }).join('<br>') + '</p>' : '<p class="mut sm">없음</p>') + '<p class="mut sm">보낸 매장이 적으면 자동으로 들어옵니다</p></div>' +
      '</div>';
  }
  function edMount(root, ed) {
    root.innerHTML = edHtml(ed); st.sh.ed = ed; ed.root = root;
    var q = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
    var cellEl = function (r, dd) { return root.querySelector('.ec[data-r="' + r + '"][data-d="' + dd + '"]'); };
    var refresh = function (dd) {
      ['st', 'mv', 'rn'].forEach(function (r) { var c = cellEl(r, dd); if (c) c.innerHTML = edCellHtml(ed, dd, r); });
      var n = cellEl('n', dd), inp = n && n.querySelector('.sn'); if (inp && document.activeElement !== inp) inp.value = ed.m[dd].staff == null ? '' : ed.m[dd].staff;
      var h = cellEl('h', dd); if (h) h.innerHTML = edDateHtml(ed, dd, holMap(ed.d));
      plv(dd);
    };
    var plv = function (dd) {
      var c = root.querySelector('[data-plv="' + dd + '"]'); if (!c) return;
      c.innerHTML = planHtml(ed, dd);
      c.querySelectorAll('[data-pls]').forEach(function (b) {
        b.onclick = function () {   // 고른 매장 이름으로 비고 글자를 바꿈
          var i = b.dataset.pls.indexOf('|'), o = ed.m[dd], q = planOf(o.status, o.note, ed.d.allStores).ask[+b.dataset.pls.slice(0, i)]; if (!q) return;
          o.note = o.note.slice(0, q.a) + b.dataset.pls.slice(i + 1) + o.note.slice(q.z); ed.dirty = true;
          root.querySelector('[data-nt="' + dd + '"]').value = o.note; plv(dd);
        };
      });
    };
    if (ed.plan) ed.days.forEach(plv);
    var setCur = function (dd) {
      if (ed.cur === dd) return; ed.cur = dd;
      q('[data-row]').forEach(function (r) { r.classList.toggle('cur', r.dataset.row === dd); });
      root.querySelector('#edDet').innerHTML = edDetHtml(ed); bindDet();
    };
    var paint = function (dd, toggle) { var o = ed.m[dd], v = ed.sel; o.status = toggle && o.status === v ? '' : v; ed.dirty = true; refresh(dd); };
    var showSel = function () {
      q('[data-pick]').forEach(function (x) { x.classList.toggle('on', x.dataset.pick === ed.sel); if (x.hasAttribute('aria-pressed')) x.setAttribute('aria-pressed', x.dataset.pick === ed.sel); });
      moreSync(false);
      var c = root.querySelector('#pcurV'); if (c) c.innerHTML = ed.sel ? stampHtml(ed.sel) : '<span class="stp k-ERASE">지우기</span>';
    };
    var moreSync = function (open) {   // 휴대폰 「다른 도장」 버튼
      var b = root.querySelector('[data-pmore]'); if (!b) return;
      var o = ed.sel && STAMP_TOP.indexOf(ed.sel) < 0; $('#pMore').hidden = !open; b.setAttribute('aria-expanded', open);
      b.className = 'pmoreb' + (o ? ' pst on k-' + stampOf(ed.sel)[0] : ''); b.textContent = (o ? SHORT[ed.sel] || ed.sel : '다른 도장') + (open ? ' ▲' : ' ▼');
    };
    moreSync(false); q('[data-pmore]').forEach(function (b) { b.onclick = function () { moreSync($('#pMore').hidden); }; });
    ed.showSel = showSel;
    q('[data-pick]').forEach(function (b) { b.onclick = function () { ed.sel = b.dataset.pick; showSel(); }; });
    /* 도장 칠하기: 누르기(같은 도장 다시 = 지우기), PC는 끌어서 여러 날 */
    ed.drag = null;
    q('.ec[data-r="st"]').forEach(function (c) {
      c.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button === 0) { e.preventDefault(); ed.drag = { first: c.dataset.d }; paint(c.dataset.d, true); setCur(c.dataset.d); } });
      c.addEventListener('pointerenter', function () { var g = ed.drag; if (g && c.dataset.d !== g.first && ed.m[c.dataset.d].status !== ed.sel) paint(c.dataset.d, false); });
      c.onclick = function () { if (ed.drag) return; paint(c.dataset.d, true); setCur(c.dataset.d); };
    });
    if (!edMount.up) { edMount.up = true; document.addEventListener('pointerup', function () { var E = st.sh && st.sh.ed; if (E && E.drag) setTimeout(function () { E.drag = null; }, 0); }); }
    if (!edMount.key) {
      edMount.key = true;
      document.addEventListener('keydown', function (e) {
        var E = st.sh && st.sh.ed; if (!E || !E.root || !document.body.contains(E.root)) return;
        if (/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '') || e.ctrlKey || e.metaKey || e.altKey) return;
        var hit = Object.keys(STAMP).filter(function (v) { return STAMP[v][3] === e.key && E.d.statuses.indexOf(v) >= 0; })[0];
        if (hit === undefined && e.key !== 'Delete' && e.key !== 'Backspace') return;
        E.sel = hit === undefined ? '' : hit; if (E.showSel) E.showSel();
      });
    }
    /* 근무 인원 −/+ 와 직접 입력 */
    q('.ec[data-r="n"]').forEach(function (c) {
      var dd = c.dataset.d, inp = c.querySelector('.sn');
      c.querySelectorAll('[data-step]').forEach(function (b) {
        b.onclick = function () { var o = ed.m[dd], v = (o.staff == null ? (+b.dataset.step > 0 ? 0 : 1) : o.staff) + (+b.dataset.step); o.staff = Math.max(0, Math.min(99, v)); ed.dirty = true; inp.value = o.staff; refresh(dd); setCur(dd); };
      });
      inp.oninput = function () { var v = inp.value.replace(/\D/g, '').slice(0, 2); inp.value = v; ed.m[dd].staff = v === '' ? null : Number(v); ed.dirty = true; refresh(dd); };
      inp.onfocus = function () { setCur(dd); if (inp.select) inp.select(); };
    });
    q('[data-past]').forEach(function (b) {
      b.onclick = function () { ed.pastOn = !ed.pastOn; root.querySelector('.etb').classList.toggle('pshut', !ed.pastOn); b.setAttribute('aria-expanded', ed.pastOn); b.querySelector('b').textContent = ed.pastOn ? '접기 ▲' : '펼치기 ▼'; };
    });
    /* 비고: 줄 안에서 바로 적기 */
    q('[data-nt]').forEach(function (inp) {
      var dd = inp.dataset.nt;
      inp.oninput = function () { ed.m[dd].note = inp.value; ed.dirty = true; plv(dd); };
      inp.onfocus = function () { setCur(dd); };
    });
    q('.ec[data-r="mv"], .ec[data-r="rn"], .ec[data-r="h"]').forEach(function (c) {
      c.onclick = function () { setCur(c.dataset.d); if (c.dataset.r === 'mv') { var w = root.querySelector('.edf'); if (w && !w.open) { w.open = true; w.scrollIntoView({ block: 'nearest' }); } var f = root.querySelector('[data-sto="0"]'); if (f && f.focus) f.focus(); } };
    });
    q('[data-fill]').forEach(function (b) {
      b.onclick = function () {
        var prev = null, k = 0;
        ed.days.forEach(function (dd) { var o = ed.m[dd]; if (o.staff != null) prev = o.staff; else if (prev != null && o.status) { o.staff = prev; k++; refresh(dd); } });
        ed.dirty = ed.dirty || k > 0; toast(k ? '인원 ' + k + '일을 채웠습니다.' : '채울 빈 날이 없습니다. (도장이 있고 인원이 빈 날만 채웁니다)');
      };
    });
    /* 지원 칸 (보냄·기타 받음) */
    var bindDet = function () {
      var D = root.querySelector('#edDet'), dd = ed.cur, o = ed.m[dd], qq = function (s) { return Array.prototype.slice.call(D.querySelectorAll(s)); };
      var syncSend = function () {
        var list = qq('.sl2').map(function (sl) { return { to: sl.querySelector('select').value, n: Number(sl.querySelector('input').value) || 0 }; });
        o.send = list.filter(function (x) { return x.to || x.n; }); ed.dirty = true; refresh(dd);
      };
      qq('[data-sto]').forEach(function (sel) { sel.onchange = syncSend; });
      qq('[data-sn2]').forEach(function (inp) { inp.oninput = function () { inp.value = inp.value.replace(/\D/g, '').slice(0, 2); syncSend(); }; });
      qq('[data-sstep]').forEach(function (b) {
        b.onclick = function () { var p = b.dataset.sstep.split('|'), inp = D.querySelector('[data-sn2="' + p[0] + '"]'); inp.value = Math.max(0, Math.min(99, (Number(inp.value) || 0) + (+p[1]))) || ''; syncSend(); };
      });
      qq('[data-addsend]').forEach(function (b) { b.onclick = function () { syncSend(); o.send.push({ to: '', n: 0 }); D.innerHTML = edDetHtml(ed); bindDet(); }; });
      var etc = D.querySelector('[data-etc]');
      if (etc) {
        etc.oninput = function () { etc.value = etc.value.replace(/\D/g, '').slice(0, 2); o.etc = Number(etc.value) || 0; ed.dirty = true; refresh(dd); };
        qq('[data-estep]').forEach(function (b) { b.onclick = function () { o.etc = Math.max(0, Math.min(99, (o.etc || 0) + (+b.dataset.estep))); etc.value = o.etc || ''; ed.dirty = true; refresh(dd); }; });
      }
    };
    bindDet();
    return ed;
  }
  function edRows(ed) {   // 입력 → 저장할 줄 (빈 날은 빼되, 예전에 적은 날은 지운 내용도 보냄)
    var rows = [];
    ed.days.forEach(function (dd) {
      var o = ed.m[dd], send = o.send.filter(function (x) { return x.to && x.n > 0; });
      var r = { date: dd, status: o.status, staff: o.staff == null ? '' : String(o.staff), send: send, etc: o.etc ? String(o.etc) : '', note: String(o.note || '').trim() };
      var empty = !r.status && r.staff === '' && !send.length && !r.etc && !r.note;
      if (!empty || o.had) rows.push(r);
    });
    return rows;
  }
  function copyLastWeek(ed) {
    var from = addDays(ed.days[0], -7);
    api('shiftGet', { from: from, to: addDays(from, 6) }).then(function (r) {
      if (!r.ok) { if (!told(r)) alert(oldServer(r)); return; }
      var n = 0;
      ed.days.forEach(function (dd, i) {
        var k = ed.s + '|' + addDays(from, i), o = r.rows[k] || (r.pend[k] && r.pend[k].state === '대기' ? r.pend[k] : null); if (!o) return;
        var m = ed.m[dd]; m.status = o.status || ''; m.staff = o.staff == null || o.staff === '' ? null : Number(o.staff); m.send = (o.send || []).map(function (x) { return { to: x.to, n: x.n }; }); m.etc = Number(o.etc) || 0; n++;
      });
      ed.dirty = ed.dirty || n > 0; if (n) ed.pastOn = true;   // 지난 날도 지난주 내용으로 바뀌므로 펼쳐서 보여 줌
      edMount(ed.root, ed);
      toast(n ? '지난주 도장·인원 ' + n + '일을 넣었습니다. 비고는 넣지 않았습니다. 확인 후 보내 주세요.' : '지난주 기록이 없습니다.');
    });
  }
  function sendShift(ed, btn) {
    var rows = edRows(ed); if (!rows.length) { alert('적은 내용이 없습니다.'); return; }
    var noN = ed.self ? [] : rows.filter(function (r) { return isWork(r.status) && r.staff === ''; });
    if (noN.length && !confirm('근무 인원을 안 적은 날이 ' + noN.length + '일 있습니다 (' + noN.map(function (r) { return md(r.date); }).join(', ') + ').\n그래도 보낼까요?')) return;
    var body = { store: ed.s, rows: rows }, askD = [];
    if (ed.plan) {
      body.plan = ed.days.filter(function (dd) { return planChanged(ed.m[dd]); }).map(function (dd) {
        var o = ed.m[dd], p = planOf(o.status, o.note, ed.d.allStores), q = planOf(o.p0.status, o.p0.note, ed.d.allStores);
        if (p.ask.length) askD.push(md(dd));
        return { date: dd, text: p.ask.length ? '' : p.text, was: q.ask.length ? '' : q.text };
      });
      if (askD.length && !confirm(askD.join(', ') + '에 어느 매장인지 고르지 않은 이름이 있습니다.\n그대로 저장하면 그날은 일정 시트에 넣지 않습니다. 저장할까요?')) return;
    }
    btn.disabled = true;
    api('shiftSave', body).then(function (r) {
      btn.disabled = false;
      if (!r.ok) { if (!told(r)) alert(oldServer(r)); return; }
      var pl = r.plan, sent = (body.plan || []).map(function (x) { return x.date; });
      if (pl) planFail(planFail().filter(function (x) { return sent.indexOf(x) < 0; }).concat(pl.err ? sent : []));
      if (pl && pl.err) { st.shHome = null; alert('허브에는 저장했지만 「지역장 일정 등록」 시트에는 넣지 못했습니다.\n「저장」을 한 번 더 눌러 주세요.\n\n이유: ' + pl.err); return; }
      ed.dirty = false;
      if (pl && (pl.miss.length || pl.old.length)) alert('저장했습니다.' + (pl.old.length ? '\n\n시트에 있던 글을 바꿨습니다:\n' + pl.old.map(function (x) { return md(x.date) + ' 「' + x.text + '」'; }).join('\n') : '') +
        (pl.miss.length ? '\n\n시트에 날짜 칸이 없어 넣지 못한 날: ' + pl.miss.map(md).join(', ') : ''));
      toast(pl && pl.n ? '저장했습니다. 일정 시트에도 넣었습니다.' : r.pending ? '저장했습니다. 서버 업데이트 전이라 지역장 확인 후 반영됩니다.' : '저장했습니다. 바로 반영됩니다.');
      st.shHome = null; closeDlg(); if (st.page === 'shift') drawShift(); else if (st.page === 'home') loadShiftCard();
    });
  }
  function openEdit(d, s, date) {   // 지역장: 한 매장 한 주 고치기 창
    var from = weekRange(date || d.days[0])[0];
    var go2 = function (dd) {
      var need = !(dd >= d.from && addDays(dd, 6) <= d.to);
      var show = function (dx) {
        openDlg(s + ' · ' + md(dd) + ' 주', '<div class="dlgwk"><button class="btn sm" data-ew="-7">‹ 지난주</button><button class="btn sm" data-ew="7">다음 주 ›</button></div><div id="edDlg"></div>' +
          '<p class="hint">저장하면 바로 반영됩니다.</p>',
          '<button class="btn" data-copy2>' + ico('copy') + '지난주 복사</button><span style="flex:1"></span><button class="btn" data-close>닫기</button><button class="btn pri" data-save2>' + ico('check') + '저장</button>',
          function () { $('#dlg').classList.remove('dwide'); });
        $('#dlg').classList.add('dwide');
        var ed = edMount($('#edDlg'), shiftEditor(dx, s, dd));
        $('#dlgF').querySelector('[data-copy2]').onclick = function () { copyLastWeek(ed); };
        var sv = $('#dlgF').querySelector('[data-save2]'); sv.onclick = function () { sendShift(ed, sv); };
        $$('#dlg [data-ew]').forEach(function (b) { b.onclick = function () { if (ed.dirty && !confirm('저장하지 않은 내용이 있습니다. 다른 주로 넘어갈까요?')) return; go2(addDays(dd, +b.dataset.ew)); }; });
      };
      if (!need) return show(d);
      api('shiftGet', { from: dd, to: addDays(dd, 6) }).then(function (r) { if (!r.ok) { if (!told(r)) alert(oldServer(r)); return; } show(r); });
    };
    go2(from);
  }
  function bindShiftBody(d) {
    var A = isAdmin(), S = st.sh;
    $$('#page [data-wk]').forEach(function (b) {
      b.onclick = function () {
        if (!leaveOk()) return;
        var n = +b.dataset.wk;
        if (n === 0) S.from = A && spanEff() === 31 ? st.home.today.slice(0, 8) + '01' : weekRange(st.home.today)[0];
        else if (A && spanEff() === 31) { var y = +d.days[0].slice(0, 4), m = +d.days[0].slice(5, 7); S.from = new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 10); }
        else S.from = addDays(d.days[0], n * (A ? spanEff() : 7));
        drawShift();
      };
    });
    $$('#page [data-full]').forEach(function (b) { b.onclick = function () { S.full = !S.full; drawShift(); }; });
    if (!bindShiftBody.esc) { bindShiftBody.esc = true; document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && st.sh && st.sh.full && !document.querySelector('dialog[open]')) { st.sh.full = false; drawShift(); } }); }
    $$('#page [data-span]').forEach(function (b) {
      b.onclick = function () {
        var sp = +b.dataset.span; if (sp === S.span) return; S.span = sp;
        var base = st.home.today >= d.days[0] && st.home.today <= d.days[d.days.length - 1] ? st.home.today : d.days[0];
        S.from = sp === 31 ? base.slice(0, 8) + '01' : weekRange(base)[0]; drawShift();
      };
    });
    if (!A) {
      var ed = edMount($('#shEd'), shiftEditor(d, d.stores[0], d.days[0]));
      $$('#page [data-copy]').forEach(function (b) { b.onclick = function () { copyLastWeek(ed); }; });
      $$('#page [data-send]').forEach(function (b) { b.onclick = function () { sendShift(ed, b); }; });
      return;
    }
    $$('#page [data-edit]').forEach(function (b) { b.onclick = function () { openEdit(d, b.dataset.edit, st.home.today >= d.days[0] && st.home.today <= d.days[d.days.length - 1] ? st.home.today : d.days[0]); }; });
    $$('#page [data-cell]').forEach(function (c) { c.onclick = function () { var p = c.dataset.cell.split('|'); openEdit(d, p[0], p[1]); }; });
    $$('#page [data-pview]').forEach(function (b) { b.onclick = function () { pendView(d, b.dataset.pview); }; });
    $$('#page [data-pok]').forEach(function (b) { b.onclick = function () { decide(b.dataset.pok, true); }; });
    $$('#page [data-pno]').forEach(function (b) { b.onclick = function () { decide(b.dataset.pno, false); }; });
    $$('#page [data-okall]').forEach(function (b) { b.onclick = function () { if (confirm('확인 대기 ' + d.pendList.length + '일을 모두 반영할까요?')) decide('', true); }; });
    $$('#page [data-imp]').forEach(function (b) {
      b.onclick = function () {
        if (!confirm('예전 구글 시트(근무인원 일정)의 12월 기록을 허브로 옮길까요?\n허브에 이미 적힌 날은 그대로 둡니다.')) return;
        b.disabled = true;
        api('shiftImport').then(function (r) {
          b.disabled = false;
          if (!r.ok) { if (!told(r)) alert(oldServer(r)); return; }
          alert('12월 기록 ' + r.n + '칸을 옮겼습니다.' + (r.missing && r.missing.length ? '\n매장 이름이 맞지 않아 빠진 줄: ' + r.missing.join(', ') : ''));
          drawShift();
        });
      };
    });
  }
  function decide(store, ok) {
    var reason = '';
    if (!ok) { reason = prompt(store + ' 반려 사유를 적어 주세요. (점장 화면에 보입니다)', ''); if (reason === null) return; }
    api('shiftDecide', { store: store, ok: ok, reason: reason }).then(function (r) {
      if (!r.ok) { if (!told(r)) alert(r.err); return; }
      toast((ok ? '반영했습니다: ' : '반려했습니다: ') + r.n + '일'); st.shHome = null; closeDlg(); drawShift();
    });
  }
  function pendView(d, store) {
    var ds = d.pendList.filter(function (p) { return p.store === store; }).map(function (p) { return p.date; }).sort();
    var from = ds[0], to = ds[ds.length - 1];
    if ((dt(to) - dt(from)) / 864e5 > 60) to = addDays(from, 60);
    openDlg(store + ' 확인 대기', '<p class="empty">불러오는 중…</p>', false);
    api('shiftGet', { from: from, to: to }).then(function (r) {
      if (!r.ok) { if (!told(r)) $('#dlgB').innerHTML = '<p class="err">' + esc(r.err) + '</p>'; return; }
      var rows = ds.filter(function (x) { return x <= to; }).map(function (dd) {
        var p = r.pend[store + '|' + dd] || {}, o = r.rows[store + '|' + dd];
        var txt = function (x) { return x ? chip(x.status) + ' 인원 ' + (x.staff == null ? '-' : x.staff) + (sendSum(x) ? ' · 보냄 ' + x.send.map(function (y) { return esc(y.to) + ' ' + y.n; }).join(', ') : '') + (x.etc ? ' · 기타 받음 ' + x.etc : '') + (x.note ? '<br><span class="mut sm">' + esc(x.note) + '</span>' : '') : '<span class="mut">없음</span>'; };
        return '<tr><td>' + md(dd) + '</td><td>' + txt(p) + '</td><td class="hide-m">' + txt(o) + '</td></tr>';
      }).join('');
      $('#dlgB').innerHTML = '<div class="tblw"><table class="tbl"><thead><tr><th>날짜</th><th>보낸 내용</th><th class="hide-m">지금 반영된 내용</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
      $('#dlgF').hidden = false;
      $('#dlgF').innerHTML = '<button class="btn warn" data-dno>반려</button><span style="flex:1"></span><button class="btn" data-close>닫기</button><button class="btn pri" data-dok>확인(반영)</button>';
      $$('#dlg [data-close]').forEach(function (b) { b.onclick = askClose; });
      $('#dlgF').querySelector('[data-dok]').onclick = function () { decide(store, true); };
      $('#dlgF').querySelector('[data-dno]').onclick = function () { decide(store, false); };
    });
  }

  /* 지역장: 월 집계 */
  function drawShiftMonth() {
    var S = st.sh; if (!S.ym) S.ym = st.home.today.slice(0, 7);
    api('shiftMonth', { ym: S.ym }).then(function (r) {
      if (st.page !== 'shift') return;
      if (!r.ok) { if (!told(r)) $('#shBody').innerHTML = '<div class="hb-alert r">' + esc(r.err) + '</div>'; return; }
      var y = +S.ym.slice(0, 4), m = +S.ym.slice(5, 7);
      var cols = [['work', '근무'], ['off', '휴무'], ['leave', '연차'], ['sub', '대체휴무 사용'], ['holPay', '수당일 근무'], ['holSub', '공휴일 근무(대체 생김)'], ['holOff', '공휴일휴무'], ['blank', '미입력']];
      $('#shBody').innerHTML = '<section class="card c12"><div class="wnav"><button class="btn sm" data-ym="-1" aria-label="지난달">‹</button><b>' + y + '년 ' + m + '월</b><button class="btn sm" data-ym="1" aria-label="다음 달">›</button></div>' +
        '<div class="shw" tabindex="0" role="region" aria-label="월 집계 표"><table class="sht mt"><thead><tr><th class="shs">매장</th>' + cols.map(function (c) { return '<th>' + c[1] + '</th>'; }).join('') + '</tr></thead><tbody>' +
        r.rows.map(function (t) {
          return '<tr><th class="shs">' + esc(t.store) + '</th>' + cols.map(function (c) {
            var v = t[c[0]], cls = c[0] === 'blank' && v ? ' class="wv"' : c[0] === 'holPay' && v ? ' class="pv"' : '';
            return '<td' + cls + '>' + (v ? v : '<span class="mut">0</span>') + '</td>';
          }).join('') + '</tr>';
        }).join('') + '</tbody></table></div><p class="hint">저장된 기록만 셉니다. 연차는 반차 0.5일, 반반차 0.25일로 셉니다. 미입력은 ' + r.days + '일 중 아무것도 없는 날입니다.</p></section>';
      $$('#page [data-ym]').forEach(function (b) {
        b.onclick = function () { var d = new Date(Date.UTC(y, m - 1 + (+b.dataset.ym), 1)); S.ym = d.toISOString().slice(0, 7); drawShift(); };
      });
    });
  }

  /* 공휴일·수당일 (지역장은 고치기, 점장은 보기만) */
  function holDlg(year) {
    var A = isAdmin();
    openDlg(year + '년 공휴일·수당일', '<p class="empty">불러오는 중…</p>', false);
    api('holList', { year: String(year) }).then(function (r) {
      if (!r.ok) { if (!told(r)) $('#dlgB').innerHTML = '<p class="err">' + esc(r.err) + '</p>'; return; }
      var grp = function (h) { return /설날/.test(h.name) && !/대체/.test(h.name) ? '설날' : /추석/.test(h.name) && !/대체/.test(h.name) ? '추석' : ''; };
      var warn = ['설날', '추석'].filter(function (g) { return r.hol.some(function (h) { return grp(h) === g; }) && !r.hol.some(function (h) { return grp(h) === g && h.pay; }); });
      var nav = '<div class="wnav"><button class="btn sm" data-hy="-1"' + (year <= 2026 ? ' disabled' : '') + ' aria-label="지난해">‹</button><b>' + year + '년</b><button class="btn sm" data-hy="1" aria-label="다음 해">›</button></div>';
      var list = r.hol.map(function (h) {
        var g = grp(h);
        return '<div class="hrow' + (h.pay ? ' pay' : '') + '"><b>' + md(h.date) + '</b><span>' + esc(h.name) + '</span>' + (h.pay ? '<span class="tag b">수당일</span>' : '') +
          '<span style="flex:1"></span>' +
          (A && g && !h.pay ? '<button class="btn sm" data-hpay="' + h.date + '">수당일로</button>' : '') +
          (A && h.pay && h.date.slice(5) !== '05-01' ? '<button class="btn sm" data-hunpay="' + h.date + '">수당 해제</button>' : '') +
          (A ? '<button class="btn sm warn" data-hdel="' + h.date + '" aria-label="지우기">' + ico('trash') + '</button>' : '') + '</div>';
      }).join('');
      var add = A ? '<div class="hadd"><b>공휴일 추가</b> <span class="mut sm">선거일·임시공휴일이 발표되면 넣어 주세요</span><div class="row2"><input id="hD" type="date" value="' + year + '-01-01"><input id="hN" placeholder="이름 (예: 국회의원 선거일)" maxlength="40"></div>' +
        '<label class="chk"><input type="checkbox" id="hP"> 근무하면 수당 지급하는 날</label><button class="btn pri" data-hadd>' + ico('plus') + '추가</button></div>' : '';
      $('#dlgB').innerHTML = nav + (warn.length ? '<div class="hb-alert y">' + ico('alert') + '<span>' + warn.join('·') + ' 수당일 미정 · 연휴 중 수당 줄 날을 「수당일로」로 골라 주세요</span></div>' : '') +
        '<div class="hl">' + (list || '<p class="empty">공휴일이 없습니다.</p>') + '</div>' +
        '<p class="hint">5월 1일 노동절은 해마다 수당일입니다. 설·추석은 연휴 중 하루만 수당일로 고를 수 있습니다. 공휴일에 근무하면 수당일은 휴일 근무수당, 나머지는 대체휴무가 생깁니다. 2026년 6월 3일 지방선거일까지 넣어 두었고, 그 뒤 선거일·임시공휴일은 발표되면 추가해 주세요.</p>' + add;
      $('#dlgF').hidden = false; $('#dlgF').innerHTML = '<button class="btn" data-close>닫기</button>';
      $$('#dlg [data-close]').forEach(function (b) { b.onclick = askClose; });
      var B = $('#dlgB'), q = function (s) { return Array.prototype.slice.call(B.querySelectorAll(s)); };
      var save = function (body) { api('holSave', body).then(function (x) { if (!x.ok) { if (!told(x)) alert(x.err); return; } st.shHome = null; holDlg(year); if (st.page === 'shift') drawShift(); }); };
      q('[data-hy]').forEach(function (b) { b.onclick = function () { holDlg(year + (+b.dataset.hy)); }; });
      q('[data-hpay]').forEach(function (b) { b.onclick = function () { save({ date: b.dataset.hpay, pay: true, payOnly: true }); }; });
      q('[data-hunpay]').forEach(function (b) { b.onclick = function () { save({ date: b.dataset.hunpay, pay: false, payOnly: true }); }; });
      q('[data-hdel]').forEach(function (b) { b.onclick = function () { if (confirm(md(b.dataset.hdel) + ' 공휴일을 지울까요?')) save({ date: b.dataset.hdel, del: true }); }; });
      q('[data-hadd]').forEach(function (b) { b.onclick = function () { save({ date: $('#hD').value, name: $('#hN').value, pay: $('#hP').checked }); }; });
    });
  }

  /* 홈 카드: 지역장 이번 주 일정 (2027-01-01) — 근무현황 「지역장」 줄의 도장·비고. 날을 누르면 그 주 고치기 창 */
  function myWeekHtml(d, days) {
    var t = st.home.today, n = 0;
    var row = days.map(function (dd) {
      var k = '지역장|' + dd, o = d.pend[k] || d.rows[k] || {}, v = o.status || '', note = String(o.note || '').trim(), dow = dt(dd).getUTCDay();
      if (v || note) n++;
      var pl = note ? esc(note) : v && isWork(v) ? '<span class="mut">갈 곳 안 적음</span>' : v ? '' : '<span class="mut">안 적음</span>';
      return '<button type="button" class="mywd' + (dd === t ? ' today' : dd < t ? ' past' : '') + (dow === 0 || (holMap(d))[dd] ? ' hd' : dow === 6 ? ' sa' : '') + '" data-myd="' + dd + '" title="' + esc(md(dd) + ' 내 일정 고치기') + '">' +
        '<span class="myt"><b>' + md(dd) + '</b>' + (dd === t ? '<small>오늘</small>' : '') + '</span>' + (v ? chip(v) : '<span class="sc k-0">-</span>') + '<span class="myp">' + pl + '</span></button>';
    }).join('');
    return '<div class="myw"><div class="mywh"><b>' + ico('cal') + '내 이번 주 일정</b><span class="mut sm">' + md(days[0]) + ' ~ ' + md(days[6]) + (n ? '' : ' · 아직 안 적음') + '</span><span class="mywtip">날을 누르면 고칩니다</span></div><div class="mywl">' + row + '</div></div>';
  }
  /* 홈 카드: 오늘 근무현황 */
  function shiftCardHtml() { return '<section class="card c12" id="shiftCard"><h2>' + ico('people') + '오늘 근무현황<button class="link" data-goto="shift">근무현황 ›</button></h2>' + skel(4) + '</section>'; }
  /* 매장 홈 맨 위 (2026-12-24): 이번 주 근무를 안 적은 날이 있으면 바로 적는 버튼. 「급한 마감 없음」 줄이 있으면 그 자리에 대신 보임 */
  function shiftTop(L) {
    var t = $('#shTop'), nu = $('#noUrg'); if (!t) return;
    if (nu) nu.hidden = !!L.length;
    t.innerHTML = L.length ? '<div class="hb-alert y shtop">' + ico('calu') + '<b>이번 주 근무 미입력 ' + L.length + '일</b><span>' + (L.length === 7 ? '이번 주를 아직 적지 않았습니다.' : L.map(md).join(', ')) + '</span><button class="btn sm pri" id="shTopGo">' + ico('edit') + '근무 적기</button></div>' : '';
    if (L.length) $('#shTopGo').onclick = function () { shiftState().from = weekRange(st.home.today)[0]; go('shift'); };
  }
  function loadShiftCard() {
    var h = st.home, w = weekRange(h.today), A = isAdmin();
    var paint = function (d) {
      var c = $('#shiftCard'); if (!c || st.page !== 'home') return;
      var head = '<h2>' + ico('people') + '오늘 근무현황 <span class="mut sm" style="font-weight:600">' + md(h.today) + '</span><button class="link" data-goto="shift">근무현황 ›</button></h2>';
      if (!d.ok) { c.innerHTML = head + '<p class="empty">' + esc(d.err || '불러오지 못했습니다.') + '</p>'; bindPage(); return; }
      var hm = holMap(d), ho = hm[h.today], body, nm = function (s) { return shortStore(esc(s)); };   // 채널(KM·ST 등)을 붙여 이름이 같은 매장을 구분 (2026-12-24). 이미 esc 된 HTML
      var hol = ho ? '<div class="hb-alert ' + (ho.pay ? 'y' : 'b') + '">' + ico('cal') + '<span>오늘은 ' + esc(ho.name) + ' · 근무하면 ' + (ho.pay ? '휴일 근무수당' : '대체휴무가 생깁니다') + '</span></div>' : '';
      if (A) {
        var off = [], low = [], notes = [], work = 0, blank = 0, real = 0, any = 0, AS = d.allStores.filter(function (s) { return !goneOn(s, h.today); });
        AS.forEach(function (s) {
          var k = s + '|' + h.today, o = d.rows[k], p = d.pend[k], sh = p && p.state === '대기' ? p : o;
          if (sh && sh.note) notes.push({ s: nm(s), t: sh.note, pend: sh === p });
          if (!o || !o.status) { blank++; return; }
          if (isWork(o.status)) work++; else off.push({ s: nm(s), v: o.status });
          var rn = realN(d, o, s, h.today); if (rn != null) { real += rn; any++; if (rn <= 1) low.push({ s: nm(s), n: rn }); }
        });
        var k = [['b', '점장 근무', work, '/ ' + AS.length, 'calu'], ['g', '실 근무 합계', any ? real : '-', any ? '명' : '', 'people'], ['r', '1명 이하', low.length, '곳', 'alert'], ['y', '미입력', blank, '곳', 'hglass']];
        body = hol + myWeekHtml(d, weekDays(w[0])) + '<div class="shkp hc">' + k.map(function (x) { return '<div class="kpc ' + x[0] + '"><span>' + ico(x[4]) + x[1] + '</span><b>' + x[2] + '<small>' + x[3] + '</small></b></div>'; }).join('') + '</div>' +
          (low.length ? '<div class="hcl r"><b>1명 이하</b>' + low.map(function (x) { return '<span class="hcp r">' + x.s + ' <em>' + x.n + '</em></span>'; }).join('') + '</div>' : '') +
          (off.length ? '<div class="hcl"><b>휴무·연차</b>' + off.map(function (x) { return '<span class="hcp">' + x.s + ' ' + chip(x.v) + '</span>'; }).join('') + '</div>' : '') +
          (notes.length ? '<div class="hcn"><b>' + ico('edit') + '오늘 비고 ' + notes.length + '건</b>' + notes.map(function (x) { return '<p><span class="stn">' + x.s + '</span>' + esc(x.t) + (x.pend ? ' <i class="pd">대기</i>' : '') + '</p>'; }).join('') + '</div>' : '') +
          (blank ? '<p class="shl mut">오늘 아직 안 적은 매장 ' + blank + '곳</p>' : '');
      } else {
        var s = d.stores[0], days = weekDays(w[0]);
        var wait = days.filter(function (dd) { var p = d.pend[s + '|' + dd]; return p && p.state === '대기'; }).length;
        var rej = days.filter(function (dd) { var p = d.pend[s + '|' + dd]; return p && p.state === '반려'; }).length;
        var blankN = days.filter(function (dd) { return !goneOn(s, dd) && !d.rows[s + '|' + dd] && !d.pend[s + '|' + dd]; }).length;
        shiftTop(days.filter(function (dd) { return !goneOn(s, dd) && !d.rows[s + '|' + dd] && !d.pend[s + '|' + dd]; }));
        var tn = (function () { var k = s + '|' + h.today, o = d.pend[k] || d.rows[k]; return o && o.note; })();
        body = hol + '<div class="shwk">' + days.map(function (dd) {
          var k = s + '|' + dd, o = d.pend[k] || d.rows[k], rn = realN(d, o, s, dd);
          return '<div class="shwd' + (dd === h.today ? ' today' : '') + (hm[dd] ? ' hol' : '') + (d.pend[k] ? ' pend' : '') + '"><small>' + md(dd) + '</small>' + stampHtml(o && o.status, 'sm') +
            '<span class="rn ' + rnCls(rn) + '">' + (rn != null ? rn : '·') + '</span>' + (o && o.note ? '<i class="ndot" title="' + esc(o.note) + '"></i>' : '') + '</div>';
        }).join('') + '</div>' +
          (tn ? '<div class="hcn"><b>' + ico('edit') + '오늘 비고</b><p>' + esc(tn) + '</p></div>' : '') +
          (rej ? '<p class="shl r"><b>반려 ' + rej + '일</b> 고쳐서 다시 보내 주세요.</p>' : wait ? '<p class="shl"><b>확인 대기 ' + wait + '일</b> 근무현황에서 「저장하기」를 누르면 바로 반영됩니다.</p>' : blankN ? '<p class="shl">이번 주 ' + blankN + '일을 아직 적지 않았습니다.</p>' : '<p class="shl">이번 주 모두 반영됐습니다.</p>') +
          '<button class="btn sm pri" data-goto="shift">' + ico('edit') + '이번 주 적기</button>';
      }
      c.innerHTML = head + body; bindPage();
      if (A) $$('#shiftCard [data-myd]').forEach(function (b) { b.onclick = function () { shiftState(); openEdit(d, '지역장', b.dataset.myd); }; });
    };
    if (st.shHome && st.shHome.at > Date.now() - 60000 && st.shHome.today === h.today) return paint(st.shHome.d);
    api('shiftGet', { from: w[0], to: w[1] }).then(function (d) { if (d.code === 'AUTH') return; st.shHome = { at: Date.now(), today: h.today, d: d }; paint(d); });
  }

  /* ---------- 시작 ---------- */
  function start() {
    if (!CFG.API || /여기에/.test(CFG.API)) { show('#v-login'); step(1); $('#gbtn').innerHTML = '<p class="err">관리자 설정이 아직 끝나지 않았습니다. (서버 주소)</p>'; return; }
    if (!load(K_TOK)) { if (VIEW) viewOff(); return toLogin(); }
    if (VIEW) viewBar();   // 띠 자리를 먼저 잡아 화면이 밀리지 않게
    var c = homeCached();
    if (c) {   // 같은 날 다시 열면 지난 내용으로 바로 그리고, 뒤에서 최신으로 바꿈
      homeIn(c); st.me = { account: c.account, role: c.role }; st.fast = true;
      show('#v-app'); drawShell(); go('home'); syncTag(1, '최신 내용 확인 중…');
    }
    enterApp();   // 예전엔 로그인 확인(me)을 먼저 따로 물어봤음 → 홈 자료 요청 하나로 합침 (로그인이 끝났으면 홈 요청이 알려 줌)
  }
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href="#card"],a[href="#wear"],a[href="#fix"],a[href="#rec"],a[href="#mgmt"]'); if (!a) return; e.preventDefault(); if ($('#dlg').open) closeDlg(); go(a.getAttribute('href').slice(1)); });
  window.__hubTest = { regEdit: regEdit, regFocus: regFocus, editNotice: editNotice, noticeReads: noticeReads, drawHome: drawHome,  st: st, go: go, drawShell: drawShell, show: show, editItem: editItem, results: results, fillForm: fillForm, find: find, drawShift: drawShift, holDlg: holDlg, shiftEditor: shiftEditor, edMount: edMount, edRows: edRows, openEdit: openEdit, loadAtt: loadAtt, attHtml: attHtml };
  start();
})();
