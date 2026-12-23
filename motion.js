/* 짧은 움직임(영상처럼 차례로 나타나기) — 허브 홈·매출 대시보드 공용
   - 화면에 이미 그려진 실제 숫자만 씀: 카드·막대가 짧게 차례로 나타남 (숫자는 처음부터 최종 값)
   - 화면에 보일 때만 움직임, 같은 화면(같은 주소 #)은 한 번만 움직임, 끝나면 원래 화면과 똑같아짐
   - 휴대폰·PC 「동작 줄이기」 켜짐이면 아무것도 하지 않음(바로 결론이 보임)
   - 영상 파일·글꼴·외부 파일 없음 */
(function () {
  'use strict';
  if (!window.IntersectionObserver || !window.MutationObserver || !window.requestAnimationFrame) return;
  var RM = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduced = function () { return !!(RM && RM.matches); };

  /* 화면별 설정: 어느 영역에서 무엇을 움직일지 */
  var HUB = !!document.getElementById('v-app');   // 허브 화면이면 #page, 매출 대시보드면 #main
  var ROOT_ID = HUB ? 'page' : 'main';
  // [이름, 선택자, 방식, 시작 지연(ms), 차례 간격(ms), 숫자 세기 선택자]
  var G = HUB ? [
    ['kpi', '.grid > .kpi', 'up', 0, 70, '.kv'],
    ['gauge', '.gbar .gbt > i', 'bar', 120, 0],
    ['gaugeN', '.gbar .gbh > b', 'num', 120, 0],
    ['flow', '.fn .fb > i', 'bar', 200, 90],
    ['prog', '.prog .bar > i', 'bar', 260, 90],
    ['shiftA', '.shkp > .kpc', 'up', 0, 70, 'b'],
    ['shiftS', '.shwk > .shwd', 'up', 0, 45]
  ] : [
    ['head', '.hl > .hl-i', 'up', 0, 150],
    ['tiles', '.bento > .kt, .kts > .kt, .chs > .kt, .cards > .card', 'up', 120, 60, '.kt-v, .v'],
    ['tbar', '.kt .prog > i, .drv .bw > .b', 'bar', 360, 70],
    ['cols', 'svg.mbars rect', 'col', 300, 28],
    ['spark', 'svg.spk path', 'draw', 420, 40],
    ['quad', 'svg.quad g.qp', 'dot', 100, 25],
    ['area', '.abd > .abx, .panel.acard, .awr', 'up', 60, 50]
  ];
  var DUR = { up: 200, bar: 350, col: 300, dot: 200, draw: 400, num: 0 };   // 2026-12-23: 기다리지 않게 짧게, 숫자 세어 올리기는 없앰(바로 최종 숫자)
  var MAXD = 150;   // 차례 지연은 최대 0.15초까지만

  var css = document.createElement('style');
  css.textContent =
    'html body [data-mo="up"]{opacity:0;transform:translateY(8px)}' +
    'html body [data-mo="bar"]{transform:scaleX(0);transform-origin:0 50%}' +
    'html body [data-mo="col"]{transform:scaleY(0);transform-box:fill-box;transform-origin:50% 100%}' +
    'html body [data-mo="dot"]{opacity:0;transform:scale(.55);transform-box:fill-box;transform-origin:50% 50%}' +
    'html body [data-mo="draw"]{stroke-dasharray:1;stroke-dashoffset:1}' +
    'html body [data-mo="up"].mo-go{opacity:1;transform:none;transition:opacity .2s ease-out var(--mo-d,0s),transform .2s ease-out var(--mo-d,0s)}' +
    'html body [data-mo="bar"].mo-go{transform:none;transition:transform .35s cubic-bezier(.2,.7,.2,1) var(--mo-d,0s)}' +
    'html body [data-mo="col"].mo-go{transform:none;transition:transform .3s cubic-bezier(.2,.7,.2,1) var(--mo-d,0s)}' +
    'html body [data-mo="dot"].mo-go{opacity:1;transform:none;transition:opacity .2s ease-out var(--mo-d,0s),transform .2s ease-out var(--mo-d,0s)}' +
    'html body [data-mo="draw"].mo-go{stroke-dashoffset:0;transition:stroke-dashoffset .4s ease-out var(--mo-d,0s)}' +
    // PDF로 받을 때·인쇄할 때는 움직임 없이 원래 모습
    '.pdfx [data-mo]{opacity:1!important;transform:none!important;stroke-dasharray:none!important;transition:none!important}' +
    '@media print{[data-mo]{opacity:1!important;transform:none!important;stroke-dasharray:none!important;transition:none!important}}' +
    '@media (prefers-reduced-motion:reduce){[data-mo]{opacity:1!important;transform:none!important;stroke-dasharray:none!important;transition:none!important}}';
  (document.head || document.documentElement).appendChild(css);

  var played = {};            // 화면(주소 #) + 묶음 이름 → 이미 움직였음
  var seen = new WeakSet();   // 이미 살펴본 요소
  var waits = new Map();      // 보이면 시작할 요소 → [{el, kind, d, num}]
  var key = function () { return location.pathname + location.hash; };

  /* 숫자 세어 올리기: 요소 안 첫 숫자만, 끝나면 원래 글자 그대로 */
  function numNode(el) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) if (/\d/.test(n.nodeValue)) return n;
    return null;
  }
  function countUp(el, delay) {
    if (!DUR.num) return;   // 숫자는 처음부터 그대로 보임
    var n = numNode(el); if (!n) return;
    if (/\d\s*[-\/:~]\s*\d|\d\s*\.\s*\d+\s*\./.test(n.nodeValue)) return;   // 날짜·시각·「3 / 22」 같은 글자는 세지 않음
    var orig = n.nodeValue, m = /^([\s\S]*?)(-?\d[\d,]*(?:\.\d+)?)([\s\S]*)$/.exec(orig); if (!m) return;
    var to = parseFloat(m[2].replace(/,/g, '')); if (!isFinite(to) || to === 0) return;
    var dec = (m[2].split('.')[1] || '').length, comma = m[2].indexOf(',') >= 0;
    var fmt = function (v) {
      var s = Math.abs(v).toFixed(dec), p = s.split('.');
      if (comma) p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      return (v < 0 ? '-' : '') + p.join('.');
    };
    var last = m[1] + fmt(0) + m[3], t0 = 0;
    n.nodeValue = last;
    var step = function (ts) {
      if (!n.parentNode || n.nodeValue !== last) return;   // 화면이 다시 그려졌거나 다른 코드가 바꿨으면 손대지 않음
      if (!t0) t0 = ts + delay;
      var k = Math.min(1, Math.max(0, (ts - t0) / DUR.num)), e = 1 - Math.pow(1 - k, 3);
      last = k >= 1 ? orig : m[1] + fmt(to * e) + m[3];
      n.nodeValue = last;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function clean(x) {
    var el = x.el;
    el.classList.remove('mo-go'); el.removeAttribute('data-mo'); el.style.removeProperty('--mo-d');
    if (x.kind === 'draw') { if (x.pl == null) el.removeAttribute('pathLength'); else el.setAttribute('pathLength', x.pl); }
    if (!el.getAttribute('class')) el.removeAttribute('class');
    if (!el.getAttribute('style')) el.removeAttribute('style');
  }
  function play(list) {
    list.forEach(function (x) {
      if (!x.el.isConnected) return;
      x.el.classList.add('mo-go');
      if (x.num) x.el.querySelectorAll(x.num).forEach(function (c) { countUp(c, x.d); });
      if (x.kind === 'num') countUp(x.el, x.d);
      setTimeout(function () { clean(x); }, x.d + DUR[x.kind] + 120);
    });
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var list = waits.get(e.target); waits.delete(e.target); io.unobserve(e.target);
      if (list) play(list);
    });
  }, { threshold: 0.12 });

  /* 안전장치: 혹시 보임 감지가 안 되는 브라우저에서도 화면 안 카드는 반드시 나타나게 */
  function inView(t) {
    var r = t.getBoundingClientRect(), h = window.innerHeight || document.documentElement.clientHeight;
    return (r.width || r.height) && r.bottom > 0 && r.top < h;
  }
  var chk = 0;
  function sweep() {
    chk = 0;
    waits.forEach(function (list, t) { if (t.isConnected && inView(t)) { waits.delete(t); io.unobserve(t); play(list); } });
  }
  var later = function (ms) { if (!chk) chk = setTimeout(sweep, ms); };
  window.addEventListener('scroll', function () { later(250); }, { passive: true });
  window.addEventListener('resize', function () { later(250); });

  function triggerOf(el, kind) {
    if (kind === 'col' || kind === 'dot' || kind === 'draw') return el.ownerSVGElement || el;
    if (kind === 'bar' || kind === 'num') return el.parentElement || el;
    return el;
  }
  function scan() {
    var root = document.getElementById(ROOT_ID); if (!root) return;
    if (reduced() || document.hidden) {   // 움직이지 않을 때는 살펴본 것으로만 표시
      G.forEach(function (g) { root.querySelectorAll(g[1]).forEach(function (el) { seen.add(el); }); });
      return;
    }
    waits.forEach(function (l, t) { if (!t.isConnected) { io.unobserve(t); waits.delete(t); } });
    var k = key();
    G.forEach(function (g) {
      var els = [].filter.call(root.querySelectorAll(g[1]), function (el) { return !seen.has(el); });
      if (!els.length) return;
      els.forEach(function (el) { seen.add(el); });
      var pk = k + '|' + g[0]; if (played[pk]) return;
      played[pk] = 1;
      els.forEach(function (el, i) {
        var kind = g[2], d = Math.min(MAXD, g[3] + i * g[4]), x = { el: el, kind: kind, d: d, num: g[5] || '' };
        if (kind === 'draw') {
          if (el.getAttribute('fill') !== 'none' || el.getAttribute('stroke-dasharray')) return;
          x.pl = el.getAttribute('pathLength'); el.setAttribute('pathLength', '1');
        }
        if (kind !== 'num') el.setAttribute('data-mo', kind);
        if (d) el.style.setProperty('--mo-d', d + 'ms');
        var t = triggerOf(el, kind), list = waits.get(t);
        if (!list) { list = []; waits.set(t, list); io.observe(t); }
        list.push(x);
      });
    });
    setTimeout(sweep, 1200);
  }
  var queued = false;
  var mo = new MutationObserver(function () {
    if (queued) return; queued = true;
    Promise.resolve().then(function () { queued = false; scan(); });   // 화면이 그려지기 전에 표시해서 깜빡임 없음
  });
  var start = function () {
    var root = document.getElementById(ROOT_ID);
    if (!root) return;
    mo.observe(root, { childList: true, subtree: true });
    scan();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
