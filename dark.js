/* 매출 대시보드 다크 모드 (2026-12-21)
   - 허브의 다크 모드 설정(이 기기 localStorage 'hubTheme')을 그대로 따름. 허브에서 바꾸면 매출 화면도 바로 바뀜
   - 색을 하나하나 적지 않고, 화면의 밝은 색을 규칙에 따라 어두운 색으로 바꿈
     · 스타일 규칙: 'html.dk ' 를 붙인 덮어쓰기 규칙을 한 번 만들어 넣음 (나중에 추가되는 화면 스타일도 저절로 포함)
     · 화면에 직접 적힌 색(style="…", 그래프 fill·stroke): 그려질 때마다 바꾸고, 원래 색은 data-dk* 에 보관 → 밝은 모드·PDF는 원래 색
   - 색 기준은 허브 다크 모드와 같음: 바탕 #120f0c · 카드 #1d1915 · 글자 #ebe3da · 선 #342c25
   - PDF로 받을 때는 밝은 화면으로 만듦 */
(function () {
  'use strict';
  if (typeof document === 'undefined') return;
  var R = document.documentElement;
  var want = function () { try { return localStorage.getItem('hubTheme') === 'dark'; } catch (e) { return false; } };

  /* ---------- 색 계산 ---------- */
  var NAMED = { white: [255, 255, 255, 1], black: [0, 0, 0, 1] };
  var CRE = /#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3,4}\b|rgba?\([^)]*\)|\b(?:white|black)\b/g;
  function parse(s) {
    s = s.toLowerCase();
    if (NAMED[s]) return NAMED[s].slice();
    if (s[0] === '#') {
      var h = s.slice(1);
      if (h.length <= 4) h = h.split('').map(function (c) { return c + c; }).join('');
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1];
    }
    var m = s.match(/[\d.]+%?/g); if (!m || m.length < 3) return null;
    var n = m.map(function (x) { return /%$/.test(x) ? parseFloat(x) * 2.55 : parseFloat(x); });
    return [n[0], n[1], n[2], m[3] != null ? (/%$/.test(m[3]) ? parseFloat(m[3]) / 100 : parseFloat(m[3])) : 1];
  }
  function lum(c) { var f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); }
  function hsl(c) {
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, h = 0, s = 0;
    if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
    return [h, s, l];
  }
  function fromHsl(h, s, l, a) {
    var C = (1 - Math.abs(2 * l - 1)) * s, X = C * (1 - Math.abs((h / 60) % 2 - 1)), m = l - C / 2, r = 0, g = 0, b = 0;
    if (h < 60) { r = C; g = X; } else if (h < 120) { r = X; g = C; } else if (h < 180) { g = C; b = X; } else if (h < 240) { g = X; b = C; } else if (h < 300) { r = X; b = C; } else { r = C; b = X; }
    return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255), a == null ? 1 : a];
  }
  function str(c) {
    if (c[3] < 1) return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + (+c[3].toFixed(3)) + ')';
    return '#' + [0, 1, 2].map(function (i) { return ('0' + Math.round(c[i]).toString(16)).slice(-2); }).join('');
  }
  var P = parse;
  var PAGE = P('#120f0c'), CARD = P('#1d1915'), RAISE = P('#241f1a'), RAISE2 = P('#2a241e'), LINE = P('#342c25'),
    INK = P('#f7f1ea'), TX = P('#ebe3da'), SUB = P('#c2b4a6'), MUT = P('#a39484'), AXIS = P('#8a7d70'), DIMSH = P('#6b5f53');
  var pageBg = {};   // 밝은 화면의 바탕색(--bg 등) → 가장 어두운 바탕
  ['#f3f5f9', '#f3f5fa', '#f4f6fa', '#f4f6f9'].forEach(function (h) { pageBg[h] = 1; });
  function keyOf(c) { return str([c[0], c[1], c[2], 1]); }
  function withA(c, a) { return [c[0], c[1], c[2], a]; }

  /* 역할별로 색 바꾸기: t 글자 · b 바탕 · l 선 · s 그래프 도형 · h 그림자 */
  function map(c, role) {
    var a = c[3]; if (a === 0) return c;
    var Y = lum(c), H = hsl(c), h = H[0], s = H[1], l = H[2], ch = (Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2])) / 255, N = ch < 0.06 || s < 0.15;   // N: 색기가 거의 없는 회색 계열
    if (role === 't') {
      if (Y > 0.8) return c;                                   // 색 바탕 위 흰 글자
      if (s < 0.25 || l < 0.3) return withA(Y < 0.03 ? INK : Y < 0.12 ? TX : Y < 0.3 ? SUB : MUT, a);
      return fromHsl(h, Math.min(s, 0.85), Math.max(l, 0.72), a);
    }
    if (role === 'b') {
      if (Y > 0.8) {
        if (N) return withA(pageBg[keyOf(c)] ? PAGE : Y > 0.97 ? CARD : Y > 0.88 ? RAISE : RAISE2, a);
        return fromHsl(h, Math.min(0.45, s * 0.6), 0.16, a);     // 옅은 색 바탕(칩·표 강조) → 같은 색조의 어두운 바탕
      }
      if (Y > 0.35) return N ? withA(LINE, a) : fromHsl(h, Math.min(s, 0.5), 0.3, a);
      if (l < 0.3 && s >= 0.2) return fromHsl(h, Math.min(s, 0.45), Math.max(l, 0.36), a);   // 남색 머리글·단추
      return c;
    }
    if (role === 'l') {
      if (Y > 0.6) return N ? withA(LINE, a) : fromHsl(h, Math.min(s, 0.45), 0.26, a);
      if (Y < 0.08 && s < 0.3) return withA(AXIS, a);
      return c;
    }
    if (role === 's') {
      if (Y > 0.85) return N ? withA(Y > 0.97 ? CARD : RAISE2, a) : fromHsl(h, Math.min(s, 0.35), 0.14, a);   // 그래프 옅은 구역 → 은은한 바탕
      if (Y > 0.4) return N ? withA(DIMSH, a) : fromHsl(h, s, Math.min(l, 0.55), a);
      if (Y < 0.1 && s < 0.3) return withA(AXIS, a);
      return c;
    }
    if (role === 'h') return Y > 0.6 ? [0, 0, 0, Math.min(1, a * 1.5)] : c;
    return c;
  }
  function roleOf(prop, isText) {
    if (prop === 'color' || /text-fill-color|caret-color|text-decoration-color|text-emphasis-color/.test(prop)) return 't';
    if (/^background/.test(prop)) return 'b';
    if (/^(border|outline|column-rule)/.test(prop)) return 'l';
    if (/shadow/.test(prop)) return 'h';
    if (prop === 'fill') return isText === true ? 't' : isText === false ? 's' : 'f';
    if (prop === 'stroke' || prop === 'stop-color' || prop === 'flood-color' || prop === 'lighting-color') return 's';
    return '';
  }
  var rootStyle = null;
  function resolveVars(v) {
    if (v.indexOf('var(') < 0) return v;
    rootStyle = rootStyle || getComputedStyle(R);
    for (var i = 0; i < 5 && v.indexOf('var(') >= 0; i++) {
      v = v.replace(/var\(\s*(--[\w-]+)\s*(?:,([^()]*(?:\([^()]*\)[^()]*)*))?\)/g, function (_, n, fb) { var x = rootStyle.getPropertyValue(n).trim(); return x || (fb || '').trim(); });
    }
    return v;
  }
  function conv(v, role) {
    if (!role) return v;
    v = resolveVars(v);
    return v.replace(CRE, function (m) {
      var c = parse(m); if (!c) return m;
      var r = role;
      if (r === 'f') r = lum(c) < 0.3 ? 't' : 's';   // 그래프 fill: 어두운 색은 글자, 밝은 색은 도형으로 봄
      return str(map(c, r));
    });
  }
  var COLORISH = /#[0-9a-fA-F]{3}|rgba?\(|\b(?:white|black)\b|var\(/;

  /* ---------- 스타일 규칙 → 다크 덮어쓰기 ---------- */
  function splitSel(t) {
    var out = [], d = 0, cur = '';
    for (var i = 0; i < t.length; i++) { var ch = t[i]; if (ch === '(' || ch === '[') d++; else if (ch === ')' || ch === ']') d--; if (ch === ',' && !d) { out.push(cur); cur = ''; } else cur += ch; }
    out.push(cur); return out.map(function (x) { return x.trim(); }).filter(Boolean);
  }
  function prefix(sel) {
    return splitSel(sel).map(function (s) {
      if (/\.dk\b/.test(s)) return s;
      if (/^:root\b/.test(s)) return s.replace(/^:root/, 'html.dk');
      if (/^html\b/.test(s)) return s.replace(/^html/, 'html.dk');
      return 'html.dk ' + s;
    }).join(',');
  }
  /* 'a:b;c:d' 를 [속성, 값, 중요] 목록으로 (괄호 안 ; 는 무시) */
  function decls(t) {
    var out = [], d = 0, cur = '';
    for (var i = 0; i <= t.length; i++) {
      var ch = t[i];
      if (ch === '(') d++; else if (ch === ')') d--;
      if ((ch === ';' && !d) || i === t.length) {
        var k = cur.indexOf(':');
        if (k > 0) { var p = cur.slice(0, k).trim().toLowerCase(), v = cur.slice(k + 1).trim(), imp = /!\s*important\s*$/i.test(v); if (imp) v = v.replace(/!\s*important\s*$/i, '').trim(); out.push([p, v, imp]); }
        cur = '';
      } else cur += ch;
    }
    return out;
  }
  function convDecls(t, isText) {
    var ch = [];
    decls(t).forEach(function (x) {
      var p = x[0]; if (p.indexOf('--') === 0 || !COLORISH.test(x[1])) return;
      var nv = conv(x[1], roleOf(p, isText));
      if (nv !== x[1]) ch.push([p, nv, x[2]]);
    });
    return ch;
  }
  function ruleText(rule) {
    if (/\.dk\b/.test(rule.selectorText)) return '';   // 이미 다크용으로 적힌 규칙은 그대로
    var ch = convDecls(rule.style.cssText, /\b(text|tspan)\b|\.ax\b|\.bv\b/.test(rule.selectorText) ? true : undefined);
    return ch.length ? prefix(rule.selectorText) + '{' + ch.map(function (x) { return x[0] + ':' + x[1] + (x[2] ? ' !important' : ''); }).join(';') + '}' : '';
  }
  function walkRules(list, acc) {
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      try {
        if (r.type === 1) { var t = ruleText(r); if (t) acc.push(t); }
        else if (r.type === 4) { if (/print/.test(r.conditionText || r.media.mediaText)) continue; var sub = []; walkRules(r.cssRules, sub); if (sub.length) acc.push('@media ' + (r.conditionText || r.media.mediaText) + '{' + sub.join('') + '}'); }
        else if (r.type === 12 && r.cssRules) { var s2 = []; walkRules(r.cssRules, s2); if (s2.length) acc.push('@supports ' + r.conditionText + '{' + s2.join('') + '}'); }
      } catch (e) { /* 읽지 못하는 규칙은 건너뜀 */ }
    }
  }
  var dkEl = null, built = '';
  function build() {
    rootStyle = null;
    var acc = ['html.dk{color-scheme:dark;background:#120f0c}html.dk body{background:#120f0c;color:#ebe3da}'];
    for (var i = 0; i < document.styleSheets.length; i++) {
      var sh = document.styleSheets[i];
      if (sh.ownerNode === dkEl || (sh.ownerNode && sh.ownerNode.hasAttribute && sh.ownerNode.hasAttribute('data-nodk'))) continue;
      var rules; try { rules = sh.cssRules; } catch (e) { continue; }   // 다른 주소의 글꼴 스타일은 읽을 수 없음
      if (rules) walkRules(rules, acc);
    }
    var txt = acc.join('\n');
    if (txt === built) return;
    built = txt;
    if (!dkEl) { dkEl = document.createElement('style'); dkEl.id = 'dkcss'; }
    dkEl.textContent = txt;
    document.head.appendChild(dkEl);   // 늘 맨 끝에 둠
  }

  /* ---------- 화면에 직접 적힌 색 ---------- */
  var ATTR = [['fill', 'data-dkf'], ['stroke', 'data-dkt'], ['stop-color', 'data-dkc']];
  function isTextEl(el) { return el.namespaceURI === 'http://www.w3.org/2000/svg' && /^(text|tspan|textPath)$/i.test(el.tagName); }
  function darkEl(el) {
    if (el.hasAttribute('data-dkx')) return;
    var txt = isTextEl(el), done = false;
    var s = el.getAttribute('style');
    if (s && COLORISH.test(s)) {
      var ch = convDecls(s, el.namespaceURI === 'http://www.w3.org/2000/svg' ? txt : undefined);
      if (ch.length) { el.setAttribute('data-dks', s); ch.forEach(function (x) { el.style.setProperty(x[0], x[1], x[2] ? 'important' : ''); }); done = true; }
    }
    ATTR.forEach(function (a) {
      var v = el.getAttribute(a[0]); if (!v || !COLORISH.test(v)) return;
      var nv = conv(v, a[0] === 'fill' ? (txt ? 't' : 'f') : 's');
      if (nv !== v) { el.setAttribute(a[1], v); el.setAttribute(a[0], nv); done = true; }
    });
    if (done) el.setAttribute('data-dkx', '');
  }
  function darkTree(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.matches('[style],[fill],[stroke],[stop-color]')) darkEl(root);
    var L = root.querySelectorAll('[style],[fill],[stroke],[stop-color]');
    for (var i = 0; i < L.length; i++) darkEl(L[i]);
  }
  function lightTree(doc) {
    var L = (doc || document).querySelectorAll('[data-dkx]');
    for (var i = 0; i < L.length; i++) {
      var el = L[i];
      if (el.hasAttribute('data-dks')) { el.setAttribute('style', el.getAttribute('data-dks')); el.removeAttribute('data-dks'); }
      ATTR.forEach(function (a) { if (el.hasAttribute(a[1])) { el.setAttribute(a[0], el.getAttribute(a[1])); el.removeAttribute(a[1]); } });
      el.removeAttribute('data-dkx');
    }
  }
  /* PDF·화면 캡처용: 복사본 문서를 밝은 화면으로 */
  window.__dkLight = function (doc) { try { doc.documentElement.classList.remove('dk'); lightTree(doc); } catch (e) { /* 무시 */ } };

  /* ---------- 켜고 끄기 ---------- */
  var mo = null, queued = [], tick = false;
  function flush() { tick = false; var q = queued; queued = []; if (!R.classList.contains('dk')) return; q.forEach(darkTree); }
  function on() {
    build();
    R.classList.add('dk');
    darkTree(document.body);
    if (!mo) {
      mo = new MutationObserver(function (ms) {
        var head = false;
        ms.forEach(function (m) {
          if (m.target === document.head || m.target.parentNode === document.head) { head = true; return; }
          if (m.type === 'childList') m.addedNodes.forEach(function (n) { if (n.nodeType === 1) queued.push(n); });
          else if (m.type === 'attributes' && m.target.nodeType === 1 && !m.target.hasAttribute('data-dkx')) queued.push(m.target);
        });
        if (head) setTimeout(function () { if (R.classList.contains('dk')) build(); }, 50);
        if (queued.length && !tick) { tick = true; Promise.resolve().then(flush); }   // 화면이 그려지기 전에 바꿔서 깜빡임 없음
      });
    }
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'fill', 'stroke'] });
    mo.observe(document.head, { childList: true });
  }
  function off() { if (mo) mo.disconnect(); R.classList.remove('dk'); lightTree(document); }
  function apply() { if (want()) on(); else if (R.classList.contains('dk') || document.querySelector('[data-dkx]')) off(); }
  window.addEventListener('storage', function (e) { if (e.key === 'hubTheme') apply(); });   // 허브에서 바꾸면 바로 따라감
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
})();
