# -*- coding: utf-8 -*-
"""주차·연도 화면의 상품·재고 요약(wk.pr) 만들기 — wk_build.py 결과 JSON에 더한다. (자료·암호 없음, 계산 방법만)
사용: WK_CACHE=<캐시> python3 -I wk_prod.py <wk_build 출력.json> <출력.json> --sales <판매상세.xlsx ...> --stock <점별 재고 YYMMDD=파일 ...> --wh <물류 재고 YYMMDD=파일 ...> --month <월말 재고 26=파일 25=파일> --mlabel 11월
기준
- 판매는 모두 매장매출(offline). 판매상세의 재고통합(online)은 일부 매장만 잡혀 있어 브랜드·분류에는 쓰지 않음 → wk.brd·wk.cat도 매장매출로 바꿈
- 주차 재고 = 다음 월요일 파일의 '기초재고'(= 그 주 일요일 마감 재고). 월말 재고는 '현재재고'
- 재고주수 = 재고 ÷ 최근 4주 주평균 매장 판매수량 (월 화면과 같은 계산)
- 지역 전년비는 비교 가능 매장·주(wk.cmp)끼리만
- 분류는 판매상세에서 처음 나온 분류. 판매 이력이 없는 스타일은 '분류 미확인'
"""
import sys, os, json, pickle, collections, datetime as dt
from multiprocessing import Pool
import openpyxl
R = '대경지역'

def parse(path):
    """날짜·매장·스타일별 매장 수량·매출 + 스타일 정보"""
    out = os.path.join(os.environ.get('WK_CACHE', 'cache'), 'prod_' + os.path.basename(path)).replace('.xlsx', '.pkl')
    if os.path.exists(out): return out
    ws = openpyxl.load_workbook(path, read_only=True, data_only=True).worksheets[0]
    X = collections.defaultdict(lambda: [0.0, 0.0]); meta = {}
    for r in ws.iter_rows(min_row=19, values_only=True):
        if not r or len(r) < 20 or r[3] is None or r[8] is None: continue
        d = r[1]
        if not isinstance(d, dt.datetime):
            try: d = dt.datetime.strptime(str(d)[:10], '%Y-%m-%d')
            except Exception: continue
        st, sty = str(r[3]).strip(), str(r[8]).strip()
        meta.setdefault(sty, (str(r[7] or '').strip(), str(r[4] or '').strip(), str(r[5] or '').strip(), str(r[10] or '').strip()))
        a = X[(d.date(), st, sty)]; a[0] += float(r[16] or 0); a[1] += float(r[17] or 0)
    pickle.dump({'X': dict(X), 'meta': meta, 'days': {k[0] for k in X}}, open(out, 'wb'))
    return out

def load_stock(path, col):
    """col: 11=기초재고 14=현재재고 → {(점, 스타일): 수량}, 스타일→브랜드"""
    ws = openpyxl.load_workbook(path, read_only=True, data_only=True).worksheets[0]
    S = collections.defaultdict(float); B = {}
    for r in ws.iter_rows(values_only=True):
        if not r or len(r) < 15 or not str(r[0] or '').strip().isdigit() or r[6] is None: continue
        k = (str(r[1]).strip(), str(r[6]).strip()); S[k] += float(r[col] or 0); B.setdefault(k[1], str(r[4] or '').strip())
    return S, B

def main():
    a = sys.argv[1:]; src, out = a[:2]; O = collections.defaultdict(list); cur = None
    for x in a[2:]:
        if x.startswith('--'): cur = x[2:]
        else: O[cur].append(x)
    L = json.load(open(src, encoding='utf-8')); W = L['wk']; ST = L['meta']['stores']; G = [R] + ST
    weeks = [dt.date.fromisoformat(w['s']) for w in W['weeks']]; NW = len(weeks); wi = {w: i for i, w in enumerate(weeks)}
    mon = lambda d: d - dt.timedelta(days=d.weekday())
    with Pool(2) as p: files = p.map(parse, O['sales'])
    X, meta, sset = {}, {}, set(ST)
    for f in files:   # 월별 → 주차 순서로 넣을 것(같은 날짜는 주차 파일이 덮어씀)
        x = pickle.load(open(f, 'rb'))
        for k in [k for k in X if k[0] in x['days']] if any(k[0] in x['days'] for k in X) else []: del X[k]
        X.update(x['X'])
        for s, m in x['meta'].items(): meta.setdefault(s, m)
    cname = lambda m: f'{m[1]}>{m[2]}' if m and m[1] else '분류 미확인'
    # ── 1. 브랜드·분류 × 주차 매장매출
    M = {'b': {g: collections.defaultdict(lambda: [0.0] * NW) for g in G}, 'c': {g: collections.defaultdict(lambda: [0.0] * NW) for g in G}}
    RC = {k: collections.defaultdict(lambda: [[0.0] * NW, [0.0] * NW]) for k in 'bc'}   # 지역 비교 매장끼리 [금년, 전년]
    Q = collections.defaultdict(float)   # (주, 매장, 스타일) 수량
    A = collections.defaultdict(float)
    for (d, st, sty), (q, v) in X.items():
        i = wi.get(mon(d))
        if st not in sset or i is None: continue
        m = meta[sty]
        for k, n in (('b', m[0] or '(미지정)'), ('c', cname(m))):
            M[k][st][n][i] += v; M[k][R][n][i] += v
            if W['cmp'][st][i]: RC[k][n][0][i] += v
            if i + 52 < NW and W['cmp'][st][i + 52]: RC[k][n][1][i + 52] += v
        if i >= NW - 16: Q[(i, st, sty)] += q; A[(i, st, sty)] += v
    for k, key, top in (('b', 'brd', 25), ('c', 'cat', 30)):
        res = {}
        for g in G:
            t = sorted(M[k][g].items(), key=lambda kv: -sum(kv[1][-52:])); res[g] = {n: [round(x) for x in v] for n, v in t[:top] if any(v)}
            etc = [sum(v[i] for _, v in t[top:]) for i in range(NW)]
            if any(etc): res[g]['기타'] = [round(x) for x in etc]
        W[key] = res
    f0 = next(i for i, w in enumerate(W['weeks']) if w['y'] == 2026)
    PR = {'f0': f0, 'rc': {}, 'st': {}, 'best': {}}
    for k, key in (('b', 'brd'), ('c', 'cat')):
        PR['rc'][k] = {n: [[round(x) for x in RC[k][n][j][f0:]] for j in (0, 1)] for n in W[key][R] if n != '기타'}
    # ── 2. 주차 재고·재고주수·많이 팔린 상품
    wh = dict(x.split('=', 1) for x in O['wh'])
    for item in O['stock']:
        d, path = item.split('=', 1); day = dt.date(2000 + int(d[:2]), int(d[2:4]), int(d[4:])); assert day.weekday() == 0, '월요일 재고만'
        i = wi[day - dt.timedelta(days=7)]; S, SB = load_stock(path, 11); WS = {}
        if d in wh:
            ws, _ = load_stock(wh[d], 11)
            for (_, s), q in ws.items(): WS[s] = WS.get(s, 0) + q
        q4 = collections.defaultdict(float)
        for (j, st, sty), q in Q.items():
            if i - 3 <= j <= i: q4[(st, sty)] += q / 4
        res = {}
        for g in G:
            T = [0, 0]; b = collections.defaultdict(lambda: [0, 0]); c = collections.defaultdict(lambda: [0, 0]); un = 0
            for D, j in ((S, 0), (q4, 1)):
                for (st, sty), q in D.items():
                    if st not in sset or (g != R and st != g): continue
                    m = meta.get(sty); T[j] += q; b[m[0] if m else SB.get(sty, '')][j] += q; c[cname(m)][j] += q
            nb, nc = W['brd'][g], W['cat'][g]
            res[g] = {'t': [round(T[0]), round(T[1], 1)], 'b': {n: [round(v[0]), round(v[1], 1)] for n, v in b.items() if n in nb}, 'c': {n: [round(v[0]), round(v[1], 1)] for n, v in c.items() if n in nc or n == '분류 미확인'}}
        PR['st'][str(i)] = res
        bs = {}
        for g in G:
            t = collections.defaultdict(lambda: [0, 0])
            for (j, st, sty), q in Q.items():
                if j == i and (g == R or st == g): t[sty][0] += q; t[sty][1] += A[(j, st, sty)]
            rows = []
            for sty, (q, v) in sorted(((s, v) for s, v in t.items() if meta[s][1] in ('신발', '의류')), key=lambda kv: (-kv[1][0], -kv[1][1]))[:10]:
                m = meta[sty]; ss = [S.get((s, sty), 0) for s in (ST if g == R else [g])]
                w4 = sum(q4.get((s, sty), 0) for s in (ST if g == R else [g]))
                rows.append([sty, m[3], m[0], round(q), round(v), round(sum(ss)), round(w4, 1), round(WS[sty]) if sty in WS else (0 if WS else None), sum(1 for x in ss if x > 0)])
            bs[g] = rows
        PR['best'][str(i)] = bs
    # ── 3. 월말 재고 전년비(연도 화면)
    mm = dict(x.split('=', 1) for x in O['month'])
    S6, B6 = load_stock(mm['26'], 14); S5, B5 = load_stock(mm['25'], 14)
    has = {st for st, _ in S5}; ok = [s for s in ST if s in has]
    ys = {'m': O['mlabel'][0], 'ex': [s for s in ST if s not in has]}
    yy, mo = max(d for d, _, _ in X).year, int(O['mlabel'][0].rstrip('월')); lastd = max(d for d, _, _ in X)
    end = dt.date(yy + mo // 12, mo % 12 + 1, 1) - dt.timedelta(days=1)
    if end > lastd: end = dt.date(yy - 1 + mo // 12, mo % 12 + 1, 1) - dt.timedelta(days=1)   # 해가 바뀐 뒤에도 지난해 월말 재고(예: 27년 1월에 26년 11월)는 지난해 판매로 셈
    m4 = collections.defaultdict(float)   # 그 달 마지막 4주(28일) 주평균 매장 판매수량
    for (d, st, sty), (q, _) in X.items():
        if end - dt.timedelta(days=27) <= d <= end: m4[(st, sty)] += q / 4
    for g in G:
        r = {'t': [0, 0, 0, 0], 'b': collections.defaultdict(lambda: [0, 0, 0, 0]), 'c': collections.defaultdict(lambda: [0, 0, 0, 0])}
        # [올해 전체, 올해(비교 매장), 전년(비교 매장), 4주 주평균 판매수량]
        for (st, sty), q in m4.items():
            if st not in sset or (g != R and st != g): continue
            m = meta[sty]
            for z in (r['t'], r['b'][m[0]], r['c'][cname(m)]): z[3] += q
        for D, B, y in ((S6, B6, 0), (S5, B5, 1)):
            for (st, sty), q in D.items():
                if st not in sset or (g != R and st != g): continue
                m = meta.get(sty); cells = [r['t'], r['b'][m[0] if m else B.get(sty, '')], r['c'][cname(m)]]
                for z in cells:
                    if y == 0: z[0] += q; z[1] += q if st in ok else 0
                    else: z[2] += q
        ys[g] = {'t': [round(x) for x in r['t']], 'b': {n: [round(x) for x in v] for n, v in r['b'].items() if n in W['brd'][g]}, 'c': {n: [round(x) for x in v] for n, v in r['c'].items() if n in W['cat'][g] or n == '분류 미확인'}}
    PR['ys'] = ys; W['pr'] = PR
    json.dump(L, open(out, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('재고 주', sorted(PR['st']), '· 지역 재고', {i: v[R]['t'] for i, v in PR['st'].items()}, '· 월말', ys[R]['t'])

if __name__ == '__main__': main()
