# -*- coding: utf-8 -*-
"""대시보드 통합 자료 11월 갱신: 직전 자료(live_dash2.json, 1~10월) + 11월 원본 → live_dash11.json
- kpi·인시·추이: 기간별 매출분석·근태(1~11월)로 다시 계산(사후 수정분 반영)
- 분류·브랜드·시간대·미분류 재고통합: 1~10월은 직전 자료, 11월은 원본, 누계 = 직전 누계 + 11월(재고는 11월 말)
- adv(재고·상세·주차·베스트): 11월 새로 계산, 문장은 adv_text.py가 전부 다시 씀
- 베스트상품(prod): 1~11월 판매·재고로 다시 계산
"""
import sys, json, pickle, collections, copy, calendar, datetime as dt
sys.path.insert(0, '.')
import raw, blocks, setup11, advnum, kpi11

SP = blocks.SP
N = 11
D = json.load(open(SP + 'live_dash2.json', encoding='utf-8'))
# 상권: 저장소의 공개 d/area.json(일요일 갱신)으로 예비본을 맞춘다 — 화면은 로그인 후 이 파일을 직접 받아 덮어씀
import os
_AREA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'd', 'area.json')
if os.path.exists(_AREA):
    D['area'] = json.load(open(_AREA, encoding='utf-8'))
ST = D['meta']['stores']; G = ['대경지역'] + ST
OY, NY = '누계(1-10월)', f'누계(1-{N}월)'
MS = [f'{m}월' for m in range(1, N + 1)]
NM = f'{N}월'
ym, pym = f'2026-{N:02d}', f'2025-{N:02d}'
setup11.use_stock(ym, pym)

def rename(d):
    if isinstance(d, dict) and OY in d: d[NY] = d.pop(OY)
    return d

# ---------- meta
D['meta']['periods'] = [NY] + MS
D['meta']['tzMonths'] = [NY] + MS
D['meta']['asof'] = '2026-12-01'
D['meta']['note'] = D['meta']['note'].replace('최신 마감월(10월)', f'최신 마감월({N}월)')

# ---------- kpi·인시·추이
K = {f'{m}월': kpi11.kpi_month(m) for m in range(1, N + 1)}
K[NY] = {g: {f: sum(K[p][g][f] for p in MS) for f in kpi11.F} for g in G}
D['kpi'] = K
A6, A5 = raw.att(2026), raw.att(2025)
def ins_of(months, g):
    sto = ST if g == '대경지역' else [g]
    c = {'tot': 0, 'off': 0, 'h': 0.0, 'd': 0}; p = {'tot': 0, 'off': 0, 'h': 0.0, 'd': 0}
    for m in months:
        k = K[f'{m}월']
        for s in sto:
            c['tot'] += k[s]['cy_tot']; c['off'] += k[s]['cy_off']; p['tot'] += k[s]['py_tot']; p['off'] += k[s]['py_off']
            a6 = A6.get((m, s), [0, 0, 0]); a5 = A5.get((m, s), [0, 0, 0])
            c['h'] += a6[0]; c['d'] += a6[1]; p['h'] += a5[0]; p['d'] += a5[1]
    return {'cy': c, 'py': p}
D['ins'] = {f'{m}월': {g: ins_of([m], g) for g in G} for m in range(1, N + 1)}
D['ins'][NY] = {g: ins_of(list(range(1, N + 1)), g) for g in G}
for b, f in (('tot', 'tot'), ('off', 'off'), ('int', 'int')):
    D['trend'][b] = {g: {'cy': [K[p][g][f'cy_{f}'] for p in MS], 'py': [K[p][g][f'py_{f}'] for p in MS]} for g in G}

# ---------- 시간대
TZ = D['tz']['months']; rename(TZ)
BC, WC = blocks.tz_agg(raw.ej(ym)); BP, WP = blocks.tz_agg(raw.ej(pym))
bands = [f'{a} ~ {b}' for a, b in blocks.BANDS]
TZ[NM] = {}
for g in G:
    if g not in TZ[NY]: continue
    TZ[NM][g] = {'cy': [round(BC.get((g, x), 0)) for x in bands], 'py': [round(BP.get((g, x), 0)) for x in bands],
                 # 하루 전체 = 같은 전자저널의 전 시간 합계(시간대 막대와 같은 원본) — KPI 매장매출과 섞지 않음
                 'cday': round(sum(WC.get((g, i), 0) for i in range(7))), 'pday': round(sum(WP.get((g, i), 0) for i in range(7)))}
    t = TZ[NY][g]; n = TZ[NM][g]
    TZ[NY][g] = {'cy': [a + b for a, b in zip(t['cy'], n['cy'])], 'py': [a + b for a, b in zip(t['py'], n['py'])],
                 'cday': t['cday'] + n['cday'], 'pday': t['pday'] + n['pday']}

# ---------- 분류(bun)·브랜드(brd)·미분류(miss)
S, Sp = raw.sales(ym), raw.sales(pym)
SC, SPk = raw.stock(ym)['q'], raw.stock(pym)['q']
rows = D['bun']['rows']
# 새 소분류(직전 자료에 없는 중분류×소분류) → 해당 중분류 소계 바로 위에 행 추가, 과거 달은 0
have = {(r[1], r[2]) for r in rows if r[2]}
newk = sorted({(m, sm) for src in (S['aggc'], Sp['aggc']) for (s_, st_, b_, m, sm) in src if m and sm and (m, sm) not in have})
for m, sm in newk:
    at = next(i for i, r in enumerate(rows) if r[1] == m and r[2] is None)
    rows.insert(at, [None, m, sm])
    for base in ('off', 'int'):
        for pd_ in D['bun']['data'][base].values():
            for g_ in pd_: pd_[g_].insert(at, [0, 0, 0, 0])
    print('새 소분류 행 추가:', m, sm)
def keyrows():
    # 대분류 이름은 각 묶음의 소계 행(대분류만 있는 행)에 붙어 있다 → 다음 소계 행의 이름을 위로 채운다
    out = []; pend = []
    for b, m, s in rows:
        if b and m is None:
            out += [(b, mm, ss) for mm, ss in pend] + [(b, None, None)]; pend = []
        else:
            pend.append((m, s))
    return out
KR = keyrows()
def cat_rows_for(base, g):
    sto = ST if g == '대경지역' else [g]
    idx = 1 if base == 'off' else 3
    A = collections.defaultdict(float); P = collections.defaultdict(float); C = collections.defaultdict(float); Q = collections.defaultdict(float)
    for src, tgt in ((S['aggc'], A), (Sp['aggc'], P)):
        for (s, st, b, m, sm), v in src.items():
            if s in sto:
                for k in ((b, m, sm), (b, m), (b,), ('T',)): tgt[k] += v[idx]
    for src, tgt in ((SC, C), (SPk, Q)):
        for (s, st), q in src.items():
            if s not in sto: continue
            k = setup11.SM.get(st); tgt[('T',)] += q
            if k:
                for kk in ((k[0], k[1], k[2]), (k[0], k[1]), (k[0],)): tgt[kk] += q
    out = []
    for big, m, s in KR:
        if big == '합계': key = ('T',)
        elif m is None: key = (big,)
        elif s is None: key = (big, m)
        else: key = (big, m, s)
        out.append([round(A.get(key, 0)), round(P.get(key, 0)), round(C.get(key, 0)), round(Q.get(key, 0))])
    return out
for base in ('off', 'int'):
    d = D['bun']['data'][base]; rename(d)
    d[NM] = {g: cat_rows_for(base, g) for g in G}
    for g in G:
        d[NY][g] = [[o[0] + n[0], o[1] + n[1], n[2], n[3]] for o, n in zip(d[NY][g], d[NM][g])]
# 브랜드(신발)
brands = D['brd']['brands']
U = setup11.brand_universe(10, [ym])['신발']
new_b = [b for b in sorted(U, key=str) if b not in brands]
if new_b:
    brands[:] = brands[:-1] + new_b + [brands[-1]]
    for base in ('off', 'int'):
        for p, gd in D['brd']['data'][base].items():
            for g, rr in gd.items():
                tot = rr[-1]; gd[g] = rr[:-1] + [[0, 0, 0, 0] for _ in new_b] + [tot]
def brd_rows_for(base, g):
    sto = ST if g == '대경지역' else [g]; idx = 1 if base == 'off' else 3
    A = collections.defaultdict(float); P = collections.defaultdict(float); C = collections.defaultdict(float); Q = collections.defaultdict(float)
    for src, tgt in ((S['aggc'], A), (Sp['aggc'], P)):
        for (s, st, b, m, sm), v in src.items():
            if s in sto and b == '신발': tgt[setup11.BR.get(st)] += v[idx]; tgt['합계'] += v[idx]
    for src, tgt, sb in ((SC, C, blocks.SBR_CY), (SPk, Q, blocks.SBR_PY)):
        for (s, st), q in src.items():
            if s not in sto: continue
            k = setup11.SM.get(st)
            if not k or k[0] != '신발': continue
            br = setup11.BR.get(st) or sb.get(st); tgt[br] += q; tgt['합계'] += q
    return [[round(A.get(b, 0)), round(P.get(b, 0)), round(C.get(b, 0)), round(Q.get(b, 0))] for b in brands]
for base in ('off', 'int'):
    d = D['brd']['data'][base]; rename(d)
    d[NM] = {g: brd_rows_for(base, g) for g in G}
    for g in G:
        d[NY][g] = [[o[0] + n[0], o[1] + n[1], n[2], n[3]] for o, n in zip(d[NY][g], d[NM][g])]
# 미분류 재고통합 = 월 KPI 재고통합 - 판매상세 재고통합
MI = D['miss']; rename(MI)
MI[NM] = {}
for g in G:
    sto = ST if g == '대경지역' else [g]
    dc = sum(v[3] for (s, st, b, m, sm), v in S['aggc'].items() if s in sto)
    dp = sum(v[3] for (s, st, b, m, sm), v in Sp['aggc'].items() if s in sto)
    MI[NM][g] = [round(K[NM][g]['cy_int'] - dc), round(K[NM][g]['py_int'] - dp)]
    MI[NY][g] = [MI[NY][g][0] + MI[NM][g][0], MI[NY][g][1] + MI[NM][g][1]]

# ---------- adv 11월(숫자) + 문장 자리
A = D['adv']['months']
o = advnum.month_adv(2026, N, K[NM], [f'2026-{N-1:02d}'])
last = A['10월']
M = {'brief': copy.deepcopy(last['brief']), 'sbrief': copy.deepcopy(last['sbrief']), 'todo': copy.deepcopy(last['todo']),
     'detail': o['detail'], 'best': o['best'], 'inv': o['inv'], 'check': o['check']}
M['brief']['weeks'] = o['weeks']['대경지역']
M['brief']['verified'] = []          # 명절 설명은 해당 월만
for s_ in ST: M['sbrief'][s_]['ai'] = ['']   # 상권 머리말은 상권 자료 갱신 때만
for s in ST:
    M['sbrief'][s]['weeks'] = o['weeks'][s]; M['todo'][s]['weeks'] = o['weeks'][s]
A[NM] = M
D['adv']['latest'] = NM
D['adv']['note'] = f'{NM} 점검·조치 이력이 없어 지난달 제안의 이행 여부와 효과는 판단하지 않습니다. 상권 내용은 상권 레이더(Notion) 기록 기준입니다.'

# ---------- 베스트상품(prod): 1~11월
SPK = pickle.load(open(SP + 'sales26b.pkl', 'rb')); SKK = pickle.load(open(SP + 'stock26b.pkl', 'rb')); DQ = pickle.load(open(SP + 'daily26.pkl', 'rb'))
agg = {k: v for k, v in SPK['agg'].items() if k[1] in set(ST) and k[0] <= 10}
for (s, st), v in S['agg'].items():
    if s in set(ST): agg[(N, s, st)] = [v[0], v[1], v[0], v[1]]
mast = dict(SPK['mast'])
for st, v in S['meta'].items(): mast.setdefault(st, v)
SK = {k: v for k, v in SKK.items() if k[0] <= 10}
for (s, st), q in SC.items(): SK[(N, s, st)] = q
for (d0, s, st), q in S['daily'].items(): DQ[(d0, s, st)] = q
Q4 = collections.defaultdict(int)
for (d0, s, st), q in DQ.items():
    if s not in set(ST): continue
    for m in range(1, N + 1):
        e = dt.date(2026, m, calendar.monthrange(2026, m)[1])
        if e - dt.timedelta(days=27) <= d0 <= e: Q4[(m, s, st)] += q
def rows_for(months, g, topn, sm):
    acc = collections.defaultdict(lambda: [0, 0])
    for (m, store, st), v in agg.items():
        if m in months and (g == '대경지역' or store == g):
            a = acc[st]; a[0] += v[0]; a[1] += v[1]
    ordered = [x for x in sorted(acc.items(), key=lambda x: -x[1][1]) if x[1][1] > 0]
    keep = set(st for st, _ in ordered[:topn])
    cat = lambda st: (mast.get(st) or ['', '기타', '기타', '기타'])[1:4]
    lim = (20, 10, 5) if g == '대경지역' else (8, 5, 3)
    for lv, n in enumerate(lim):
        cnt = collections.Counter()
        for st, _ in ordered:
            k = tuple(cat(st)[:lv + 1])
            if cnt[k] < n: cnt[k] += 1; keep.add(st)
    out = []
    for rk, (st, (q, sl)) in enumerate(ordered, 1):
        if st not in keep: continue
        stock = sum(SK.get((sm, s, st), 0) for s in ST) if g == '대경지역' else SK.get((sm, g, st), 0)
        q4 = sum(Q4.get((sm, s, st), 0) for s in ST) if g == '대경지역' else Q4.get((sm, g, st), 0)
        w = round(stock / (q4 / 4), 1) if q4 > 0 else None
        out.append([st, int(q), int(sl), stock, w, rk])
    return out
PM = {}
for m in range(1, N + 1):
    PM[f'{m}월'] = {g: rows_for([m], g, 150 if g == '대경지역' else 40, m) for g in G}
PM[NY] = {g: rows_for(list(range(1, N + 1)), g, 300 if g == '대경지역' else 60, N) for g in G}
used = set(r[0] for p in PM.values() for x in p.values() for r in x)
ST2 = {}
OLD = D['prod']['st']
for st in used:
    mm = mast.get(st)
    if mm: ST2[st] = [mm[0], mm[4], mm[1] or '기타', mm[2] or '기타', mm[3] or '기타', int(mm[5] or 0), 0]
    elif st in OLD: ST2[st] = OLD[st]
    else: ST2[st] = ['', st, '기타', '기타', '기타', 0, 1]
    if st in OLD and OLD[st][5]: ST2[st][5] = OLD[st][5]
IMG = json.load(open(SP + 'img_map.json', encoding='utf-8'))
D['prod'].update({'st': ST2, 'm': PM, 'img': {k: v for k, v in IMG.items() if k in ST2}, 'noimg': [k for k in ST2 if k not in IMG],
                  'full': f'1~{N}월', 'stockTo': NM, 'nAll': {p: {g: 0 for g in G} for p in PM},
                  'src': f'스타일별 판매현황상세(1~{N}월) · 스타일 재고현황(1~{N}월 말)'})
t = sum(r[2] for r in rows_for([N], '대경지역', 99999, N)); print(f'{N}월 check', t, K[NM]['대경지역']['cy_off'])
json.dump(D, open(SP + 'live_dash11.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('saved', len(json.dumps(D, ensure_ascii=False)) // 1024, 'KB', 'new brands', new_b)
