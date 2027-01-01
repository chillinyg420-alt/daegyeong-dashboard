# -*- coding: utf-8 -*-
"""12월 마감: 지금 대시보드 자료(live.json, 전년비 제외가 이미 적용됨) + 12월 원본 → dash12.json
- kpi·인시·추이: 원본으로 전부 다시 계산 / 분류·브랜드·시간대·미분류: 12월만 계산, 누계 = 1~12월 합(재고는 12월 말)
- 베스트상품: 12월·누계만 다시 / 1~11월 분석 글은 그대로"""
import sys, json, collections, copy, calendar, datetime as dt
sys.path.insert(0, '.')
import raw, blocks, setup11, advnum, kpi11
N = 12; W = '/home/claude/w/'; R = '/home/claude/daegyeong-dashboard/'
D = json.load(open(W + 'live.json', encoding='utf-8')); L = json.loads(json.dumps(D))
D['area'] = json.load(open(R + 'd/area.json', encoding='utf-8'))
ST = D['meta']['stores']; G = ['대경지역'] + ST; assert ST == blocks.STORES
OY, NY = '누계(1-11월)', '누계(1-12월)'; MS = [f'{m}월' for m in range(1, 13)]; NM = '12월'; ym, pym = '2026-12', '2025-12'
setup11.use_stock(ym, pym); nz = lambda x: x or 0
M = D['meta']; M['periods'] = [NY] + MS; M['tzMonths'] = [NY] + MS; M['asof'] = '2027-01-01'; M['year'] = 2026
import re
M['note'] = re.sub(r'상권=상권 레이더.*?기준', f"상권=상권 레이더 {D['area']['asof']} 기준", M['note'].replace('최신 마감월(11월)', '최신 마감월(12월)'))
K = {f'{m}월': kpi11.kpi_month(m) for m in range(1, 13)}
K[NY] = {g: {f: sum(K[p][g][f] for p in MS) for f in kpi11.F} for g in G}; D['kpi'] = K
A6, A5 = raw.att(2026), raw.att(2025)
def ins_of(ms, g):
    c = {'tot': 0, 'off': 0, 'h': 0.0, 'd': 0}; p = dict(c)
    for m in ms:
        for s in (ST if g == '대경지역' else [g]):
            k = K[f'{m}월'][s]; c['tot'] += k['cy_tot']; c['off'] += k['cy_off']; p['tot'] += k['py_tot']; p['off'] += k['py_off']
            a, b = A6.get((m, s), [0, 0, 0]), A5.get((m, s), [0, 0, 0]); c['h'] += a[0]; c['d'] += a[1]; p['h'] += b[0]; p['d'] += b[1]
    return {'cy': c, 'py': p}
D['ins'] = {f'{m}월': {g: ins_of([m], g) for g in G} for m in range(1, 13)}; D['ins'][NY] = {g: ins_of(range(1, 13), g) for g in G}
for b in ('tot', 'off', 'int'): D['trend'][b] = {g: {'cy': [K[p][g]['cy_' + b] for p in MS], 'py': [K[p][g]['py_' + b] for p in MS]} for g in G}
# 시간대
TZ = D['tz']['months']; TZ.pop(OY); BC, WC = blocks.tz_agg(raw.ej(ym)); BP, WP = blocks.tz_agg(raw.ej(pym)); bands = [f'{a} ~ {b}' for a, b in blocks.BANDS]
TZ[NM] = {g: {'cy': [round(BC.get((g, x), 0)) for x in bands], 'py': [round(BP.get((g, x), 0)) for x in bands], 'cday': round(sum(WC.get((g, i), 0) for i in range(7))), 'pday': round(sum(WP.get((g, i), 0) for i in range(7)))} for g in G}
TZ[NY] = {g: {'cy': [sum(x) for x in zip(*(TZ[p][g]['cy'] for p in MS))], 'py': [sum(nz(v) for v in x) for x in zip(*(TZ[p][g]['py'] for p in MS))], 'cday': sum(TZ[p][g]['cday'] for p in MS), 'pday': sum(nz(TZ[p][g]['pday']) for p in MS)} for g in G}
# 분류·브랜드
S, Sp = raw.sales(ym), raw.sales(pym); SC, SPk = raw.stock(ym)['q'], raw.stock(pym)['q']
def order_last(d): d[NY] = d.pop(NY) if NY in d else None
def put(node, fn):
    for base in ('off', 'int'):
        d = node['data'][base]; d.pop(OY); d[NM] = {g: fn(base, g) for g in G}
        d[NY] = {g: [[sum(nz(d[p][g][i][0]) for p in MS), sum(nz(d[p][g][i][1]) for p in MS), d[NM][g][i][2], d[NM][g][i][3]] for i in range(len(d[NM][g]))] for g in G}
rows = D['bun']['rows']; have = {(r[1], r[2]) for r in rows if r[2]}
bigof = {m: b for src in (S, Sp) for (_, _, b, m, sm) in src['aggc']}
for m, sm in sorted({(m, sm) for src in (S['aggc'], Sp['aggc']) for (_, _, b, m, sm) in src if m and sm and (m, sm) not in have}):
    at = [i for i, r in enumerate(rows) if r[1] == m and r[2] is None]; assert at, ('새 중분류', m, sm)
    rows.insert(at[0], [None, m, sm]); print('새 소분류', m, sm)
    for base in ('off', 'int'):
        for pdx in D['bun']['data'][base].values():
            for g in pdx: pdx[g].insert(at[0], [0, 0, 0, 0])
KR = []; pend = []
for b, m, s in rows:
    if b and m is None: KR += [(b, x, y) for x, y in pend] + [(b, None, None)]; pend = []
    else: pend.append((m, s))
def acc(base, g, keyf):
    sto = set(ST if g == '대경지역' else [g]); i = 1 if base == 'off' else 3; o = [collections.defaultdict(float) for _ in range(4)]
    for j, src in enumerate((S, Sp)):
        for (s, st, b, m, sm), v in src['aggc'].items():
            if s in sto:
                for k in keyf(st, (b, m, sm), None): o[j][k] += v[i]
    for j, (src, sb) in enumerate(((SC, blocks.SBR_CY), (SPk, blocks.SBR_PY))):
        for (s, st), q in src.items():
            if s in sto:
                for k in keyf(st, setup11.SM.get(st), sb): o[2 + j][k] += q
    return o
def kc(st, k, sb): return [('T',)] + ([tuple(k), tuple(k[:2]), (k[0],)] if k else [])
def fcat(base, g):
    o = acc(base, g, kc); return [[round(x.get(('T',) if b == '합계' else (b,) if m is None else (b, m) if s is None else (b, m, s), 0)) for x in o] for b, m, s in KR]
put(D['bun'], fcat)
brands = D['brd']['brands']; cur = {setup11.BR.get(st) for src in (S, Sp) for (s, st, b, m, sm) in src['aggc'] if b == '신발' and s in ST}
nb = sorted(x for x in cur if x not in brands); print('새 브랜드', nb)
if nb:
    brands[:] = brands[:-1] + nb + [brands[-1]]
    for base in ('off', 'int'):
        for gd in D['brd']['data'][base].values():
            for g, rr in gd.items(): gd[g] = rr[:-1] + [[0, 0, 0, 0] for _ in nb] + [rr[-1]]
def kb(st, k, sb): return [setup11.BR.get(st) or (sb or {}).get(st), '합계'] if k and k[0] == '신발' else []
put(D['brd'], lambda base, g: (lambda o: [[round(x.get(b, 0)) for x in o] for b in brands])(acc(base, g, kb)))
MI = D['miss']; MI.pop(OY); MI[NM] = {}
for g in G:
    sto = set(ST if g == '대경지역' else [g]); f = lambda src: sum(v[3] for (s, *_), v in src['aggc'].items() if s in sto)
    MI[NM][g] = [round(K[NM][g]['cy_int'] - f(S)), round(K[NM][g]['py_int'] - f(Sp))]
MI[NY] = {g: [sum(nz(MI[p][g][j]) for p in MS) for j in (0, 1)] for g in G}
# 브리핑 자리
A = D['adv']['months']; o = advnum.month_adv(2026, N, K[NM], ['2026-11']); last = A['11월']
Z = {'brief': copy.deepcopy(last['brief']), 'sbrief': copy.deepcopy(last['sbrief']), 'todo': copy.deepcopy(last['todo']), 'detail': o['detail'], 'best': o['best'], 'inv': o['inv'], 'check': o['check']}
Z['brief']['weeks'] = o['weeks']['대경지역']; Z['brief']['verified'] = []
for s in ST: Z['sbrief'][s]['ai'] = ['']; Z['sbrief'][s]['weeks'] = o['weeks'][s]; Z['todo'][s]['weeks'] = o['weeks'][s]
A[NM] = Z; D['adv']['latest'] = NM
D['adv']['note'] = D['adv']['note'].replace('11월 점검', '12월 점검').replace('상권 레이더(Notion)', '상권 레이더')
# 베스트상품
agg = {m: collections.defaultdict(lambda: [0, 0]) for m in range(1, 13)}; mast = {}
for m in range(1, 13):
    x = raw.sales(f'2026-{m:02d}')
    for (s, st), v in x['agg'].items():
        if s in ST: agg[m][(s, st)] = [v[0], v[1]]
    for st, v in x['meta'].items(): mast.setdefault(st, v)
def q4of(m):
    e = dt.date(2026, m, calendar.monthrange(2026, m)[1]); Q = collections.defaultdict(int)
    for mm in (m - 1, m):
        for (d, s, st), q in raw.sales(f'2026-{mm:02d}')['daily'].items():
            if s in ST and e - dt.timedelta(days=27) <= d <= e: Q[(s, st)] += q
    return Q
def rows_for(ms, g, topn, sm, Q4):
    sk = raw.stock(f'2026-{sm:02d}')['q']; a = collections.defaultdict(lambda: [0, 0])
    for m in ms:
        for (s, st), v in agg[m].items():
            if g in ('대경지역', s): a[st][0] += v[0]; a[st][1] += v[1]
    od = [x for x in sorted(a.items(), key=lambda x: -x[1][1]) if x[1][1] > 0]; keep = {st for st, _ in od[:topn]}
    cat = lambda st: (mast.get(st) or ['', '기타', '기타', '기타'])[1:4]
    for lv, n in enumerate((20, 10, 5) if g == '대경지역' else (8, 5, 3)):
        c = collections.Counter()
        for st, _ in od:
            k = tuple(cat(st)[:lv + 1])
            if c[k] < n: c[k] += 1; keep.add(st)
    out = []; sto = ST if g == '대경지역' else [g]
    for rk, (st, (q, sl)) in enumerate(od, 1):
        if st in keep:
            t = sum(sk.get((s, st), 0) for s in sto); q4 = sum(Q4.get((s, st), 0) for s in sto); out.append([st, int(q), int(sl), t, round(t / (q4 / 4), 1) if q4 > 0 else None, rk])
    return out
PM = D['prod']['m']; Q11, Q12 = q4of(11), q4of(12)
c0 = {r[0]: r for r in PM[OY]['대경지역']}; c1 = {r[0]: r for r in rows_for(range(1, 12), '대경지역', 300, 11, Q11)}
print('누계 1~11월 베스트 다시 계산 대조:', len(c0), len(c1), '값 다른 상품', sum(1 for k in c0 if k not in c1 or c0[k][1:3] != c1[k][1:3]))
PM.pop(OY); PM[NM] = {g: rows_for([12], g, 150 if g == '대경지역' else 40, 12, Q12) for g in G}; PM[NY] = {g: rows_for(range(1, 13), g, 300 if g == '대경지역' else 60, 12, Q12) for g in G}
OLD = D['prod']['st']; used = {r[0] for p in PM.values() for x in p.values() for r in x}; ST2 = {}
for st in used:
    mm = mast.get(st)
    if st in OLD: ST2[st] = OLD[st]
    elif mm: ST2[st] = [mm[0], mm[4], mm[1] or '기타', mm[2] or '기타', mm[3] or '기타', int(mm[5] or 0), 0]
    else: ST2[st] = ['', st, '기타', '기타', '기타', 0, 1]
IMG = D['prod']['img']
D['prod'].update({'st': ST2, 'img': {k: v for k, v in IMG.items() if k in ST2}, 'noimg': [k for k in ST2 if k not in IMG], 'full': '1~12월', 'stockTo': NM, 'nAll': {p: {g: 0 for g in G} for p in PM}, 'src': '스타일별 판매현황상세(1~12월) · 스타일 재고현황(1~12월 말)'})
print('사진 없는 상품', len(D['prod']['noimg']), '/', len(ST2), '(전', len(L['prod']['noimg']), ')')
# 기간 순서: 누계 먼저
for d in (D['kpi'], D['ins'], TZ, MI, PM, *D['bun']['data'].values(), *D['brd']['data'].values()):
    t = {p: d[p] for p in [NY] + MS}; d.clear(); d.update(t)
M.pop('py12', None)
json.dump(D, open(W + 'dash12.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
