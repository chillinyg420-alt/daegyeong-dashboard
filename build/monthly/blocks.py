import pickle, json, collections, raw
SP = '/tmp/claude-0/-home-claude/8061a408-6f71-550b-86a2-3e754e2d42b9/scratchpad/'
H = pickle.load(open(raw.SRC + 'summary10_hidden.pkl', 'rb'))
STORES = json.load(open(SP + 'live_data.json', encoding='utf-8'))['meta']['stores']
G = ['대경지역'] + STORES

def stylemap(extra_months):
    m = {}
    for st, v in pickle.load(open(SP + 'sales26b.pkl', 'rb'))['mast'].items(): m[st] = (v[1], v[2], v[3], v[0])
    for ym in extra_months:
        for st, v in raw.sales(ym)['meta'].items(): m.setdefault(st, (v[1], v[2], v[3], v[0]))
    return m

def ratio(c, p):
    if p: return c / p
    return '신규' if c else 0.0

def cat_rows():
    B = H['_분류별']; return [tuple(r[1:4]) for r in B[5:5 + 152]]   # 10월 이전 블록의 행 목록(누계 블록 기준)

def cat_block(label, cy, py, scy, spy, SMAP, rows, SMAPP=None):
    """cy/py: {(store,style):[q_off,amt_off,q_int,amt_int]}, scy/spy: {(store,style):qty}"""
    out = [[None, label] + [None] * 2 + [g for g in G for _ in range(10)]]
    out.append([None, '대분류', '중분류', '소분류'] + ['금년'] * 3 + ['전년'] * 3 + ['대비실적[증감,대비%]'] * 4)
    out.append([None, '대분류', '중분류', '소분류'] + ['실적', '비중', '재고', '실적', '비중', '재고', '실적', '대비율', '비중', '재고'])
    def acc(src, field, SM=None):
        d = collections.defaultdict(float)
        for key0, v in src.items():
            if field == 'amt':
                s, st, b, m_, sm_ = key0; k = (b, m_, sm_); val = v[1]
            else:
                s, st = key0; k = SM.get(st); val = v
            if s not in STORES: continue
            for g in ('대경지역', s):
                d[(g, 'T')] += val
                if k: d[(g, k[0], k[1], k[2])] += val; d[(g, k[0], k[1])] += val; d[(g, k[0])] += val
        return d
    A, P, SC, SPv = acc(cy, 'amt'), acc(py, 'amt'), acc(scy, 'q', SMAP), acc(spy, 'q', SMAPP or SMAP)
    for big, mid, sm in rows:
        if big == '합계': key = ('T',)
        elif big.endswith(' 합계'): key = (big[:-3],)
        elif mid.endswith(' 소계'): key = (big, mid[:-3])
        else: key = (big, mid, sm)
        row = [None, big, mid, sm]
        for g in G:
            c, p = A.get((g,) + key, 0.0), P.get((g,) + key, 0.0)
            sc, sp = SC.get((g,) + key, 0), SPv.get((g,) + key, 0)
            tc, tp = A.get((g, 'T'), 0.0), P.get((g, 'T'), 0.0)
            shc = c / tc if tc else 0.0; shp = p / tp if tp else 0.0
            row += [c, shc, sc, p, shp, sp, c - p, ratio(c, p), shc - shp, sc - sp]
        out.append(row)
    return out

def brand_block(label, gubun, cy, py, scy, spy, SMAP, SMAPP=None, order=None):
    """gubun: 신발/의류/용품/합계 · 실적=매장매출 · 브랜드 행은 대경 금년 실적 순"""
    SMAPP = SMAPP or SMAP
    def acc_s(src):
        d = collections.defaultdict(float)
        for (s, st, b, m_, sm_), v in src.items():
            if s not in STORES or (gubun != '합계' and b != gubun): continue
            br = BRAND.get(st)
            for g in ('대경지역', s): d[(g, br)] += v[1]; d[(g, 'T')] += v[1]
        return d
    def acc_k(src, SM, brands_of):
        d = collections.defaultdict(float)
        for (s, st), q in src.items():
            if s not in STORES: continue
            k = SM.get(st)
            if gubun != '합계' and (not k or k[0] != gubun): continue
            br = brands_of.get(st) or BRAND.get(st)
            for g in ('대경지역', s): d[(g, br)] += q; d[(g, 'T')] += q
        return d
    A, P = acc_s(cy), acc_s(py)
    SC, SPv = acc_k(scy, SMAP, SBR_CY), acc_k(spy, SMAPP, SBR_PY)
    if order is not None:
        order = sorted(order, key=lambda n: (-A.get(('대경지역', n), 0), -P.get(('대경지역', n), 0), str(n)))
    else:
        names = set(k[1] for k in list(A) + list(P) + list(SC) + list(SPv) if k[0] == '대경지역' and k[1] != 'T')
        order = sorted(names, key=lambda n: (-A.get(('대경지역', n), 0), -P.get(('대경지역', n), 0), -SC.get(('대경지역', n), 0), str(n)))
    tot = f'{gubun} 합계' if gubun != '합계' else '합계'
    out = [[None, f'{label} · [{gubun}]'] + [g for g in G for _ in range(10)],
           [None, '브랜드'] + ['금년'] * 3 + ['전년'] * 3 + ['대비실적[증감,대비%]'] * 4,
           [None, '브랜드'] + ['실적', '비중', '재고', '실적', '비중', '재고', '실적', '대비율', '비중', '재고']]
    for n in list(order) + [tot]:
        key = 'T' if n == tot else n
        row = [None, n]
        for g in G:
            c, p = A.get((g, key), 0.0), P.get((g, key), 0.0); sc, sp = SC.get((g, key), 0), SPv.get((g, key), 0)
            tc, tp = A.get((g, 'T'), 0.0), P.get((g, 'T'), 0.0)
            shc = c / tc if tc else 0.0; shp = p / tp if tp else 0.0
            row += [c, shc, sc, p, shp, sp, c - p, ratio(c, p), shc - shp, sc - sp]
        out.append(row)
    return out
BRAND = {}; SBR_CY = {}; SBR_PY = {}

import datetime as _dt
BANDS = [('09:30', '10:00'), ('10:00', '10:30'), ('10:30', '11:00'), ('11:00', '11:30'), ('11:30', '12:00')] + \
        [(f'{h:02d}:00', f'{h+1:02d}:00') for h in range(12, 20)] + \
        [('20:00', '20:30'), ('20:30', '21:00'), ('21:00', '21:30'), ('21:30', '22:00'), ('22:00', '22:30')]
WD = ['월요일', '화요일', '수요일', '목요일', '금요일', '토요일', '일요일']
def _band(t):
    if isinstance(t, _dt.time): t = t.strftime('%H:%M')
    t = str(t)[:5]
    for a, b in BANDS:
        if a <= t < b: return f'{a} ~ {b}'
    return None
def tz_agg(tx):
    B = collections.defaultdict(float); W = collections.defaultdict(float)
    for (s, d, pos, no), (g, fm, t, amt, has) in tx.items():
        if fm not in ('정상', '반품') or s not in STORES: continue
        bd = _band(t)
        for gg in ('대경지역', s):
            if bd: B[(gg, bd)] += amt
            W[(gg, d.weekday())] += amt
    return B, W
def yoyv(c, p):
    if p: return c / p - 1
    return '신규' if c else 0.0
def tz_block(label, cy, py):
    """cy/py: tz_agg 결과 (월 또는 합산)"""
    (BC, WC), (BP, WP) = cy, py
    out = [[None, label, '재고통합·타사온라인 실적 제외'],
           [None, None, None] + [g for g in G for _ in range(6)],
           [None, '구분', '시간대'] + ['금년', '금년', '전년', '전년', '대비', '대비'] * len(G),
           [None, '구분', '시간대'] + ['매출', '비중', '매출', '비중', '증감', '전년비'] * len(G)]
    lines = [('30분 단위' if (a < '12:00' or a >= '20:00') else '1시간 단위', f'{a} ~ {b}', 'B') for a, b in BANDS] + \
            [('평일' if i < 5 else '주말', WD[i], i) for i in range(7)]
    for kind, lab, key in lines:
        row = [None, kind, lab]
        for g in G:
            tc = sum(WC.get((g, i), 0) for i in range(7)); tp = sum(WP.get((g, i), 0) for i in range(7))
            c = BC.get((g, lab), 0.0) if key == 'B' else WC.get((g, key), 0.0)
            p = BP.get((g, lab), 0.0) if key == 'B' else WP.get((g, key), 0.0)
            row += [c, c / tc if tc else 0.0, p, p / tp if tp else 0.0, c - p, yoyv(c, p)]
        out.append(row)
    return out

# ---------------- 요약·인시 (전년비 제외 기준 적용)
MASK = json.load(open('/home/claude/daegyeong-dashboard/build/yoy_mask.json', encoding='utf-8'))['valid']
def valid(s, m, P):
    return MASK.get(s, {}).get(f'2026-{m:02d}', True) and bool(P[m].get(s, {}).get('py_tot'))
F_ADD = ['target', 'cy_off', 'cy_int', 'cy_tot', 'py_off', 'py_int', 'py_tot', 'cy_norm', 'cy_real', 'cy_prof', 'py_norm', 'py_real', 'py_prof',
         'cy_buy', 'cy_ibuy', 'cy_cnt', 'cy_vis', 'py_buy', 'py_ibuy', 'py_cnt', 'py_vis']
def kpi_sum(months, P, A6, A5, s, apply_mask=True):
    """s: 점 또는 '대경지역' → 합계값 + 비교용 금년(m_)"""
    st = STORES if s == '대경지역' else [s]
    o = collections.defaultdict(float); n_valid = 0
    for m in months:
        for x in st:
            k = P[m].get(x)
            if not k: continue
            ok = valid(x, m, P) if apply_mask else True
            c6 = A6.get((m, x), [0, 0, 0]); c5 = A5.get((m, x), [0, 0, 0])
            for f in F_ADD:
                if f.startswith('py_'):
                    if ok: o[f] += k[f]
                else:
                    o[f] += k[f]
                    if ok and f.startswith('cy_'): o['m' + f[2:]] += k[f]
            o['wd'] += k['cy_off'] * k['cy_disc'] / 100; o['wp'] += k['cy_off'] * k['cy_pr'] / 100
            if ok: o['pwd'] += k['py_off'] * k['py_disc'] / 100; o['pwp'] += k['py_off'] * k['py_pr'] / 100
            o['h'] += c6[0]; o['d'] += c6[1]; o['avg'] += (c6[1] / c6[2]) if c6[2] else 0
            if ok:
                o['ph'] += c5[0]; o['pd'] += c5[1]; o['pavg'] += (c5[1] / c5[2]) if c5[2] else 0
                o['mh'] += c6[0]; n_valid += 1
    o['n_valid'] = n_valid
    return o
def dv_(a, b): return (a / b - 1) if (b and a is not None) else None
def sd_(a, b): return (a / b) if (b and a is not None) else None
def summary_block(label, months, P, A6, A5, stock_cy, stock_py, last_m):
    rows = [[None, label],
            [None, '점'] + ['실적합계'] * 3 + ['목표'] * 2 + ['매장매출'] * 3 + ['재고통합'] * 2 + ['에누리율'] * 3 + ['이익율'] * 3 + ['구매전환율'] * 3 +
            ['객단가-오프라인(원)'] * 3 + ['객단가-온라인(원)'] * 3 + ['객단가-합계(원)'] * 3 + ['인시생산성(원/h)'] * 3 + ['재고수량(기말, 참고)'] * 2,
            [None, '점', '금년', '전년', '전년비', '목표', '달성율', '금년', '전년', '전년비', '금년', '비중', '금년', '전년', '증감(%p)', '금년', '전년', '증감(%p)',
             '금년', '전년', '증감(%p)', '금년', '전년', '전년비', '금년', '전년', '전년비', '금년', '전년', '전년비', '금년', '전년', '전년비', '금년', '전년']]
    def stk(src, s):
        return sum(q for (x, st), q in src.items() if (x == s or (s == '대경지역' and x in STORES)))
    for s in ['대경지역'] + STORES:
        o = kpi_sum(months, P, A6, A5, s)
        has_py = o['n_valid'] > 0
        py = lambda f: o[f] if has_py else None
        # 에누리율·이익율: 점별 비율을 매장매출로 가중(대경·누계)
        disc = sd_(o['wd'], o['cy_off']); pdisc = sd_(o['pwd'], o['py_off']) if has_py else None
        pr = sd_(o['wp'], o['cy_off']); ppr = sd_(o['pwp'], o['py_off']) if has_py else None
        cv = sd_(o['cy_buy'], o['cy_vis']); pcv = sd_(o['py_buy'], o['py_vis']) if has_py else None
        a_off = sd_(o['cy_off'], o['cy_buy']); pa_off = sd_(o['py_off'], o['py_buy']) if has_py else None
        a_int = sd_(o['cy_int'], o['cy_ibuy']); pa_int = sd_(o['py_int'], o['py_ibuy']) if has_py else None
        a_tot = sd_(o['cy_tot'], o['cy_cnt']); pa_tot = sd_(o['py_tot'], o['py_cnt']) if has_py else None
        ip = sd_(o['cy_tot'], o['h']); pip = sd_(o['py_tot'], o['ph']) if has_py else None
        ipm = sd_(o['m_tot'], o['mh'])
        pp = lambda a, b: (a - b) * 100 if (a is not None and b is not None) else None
        rows.append([None, s, o['cy_tot'], py('py_tot'), dv_(o['m_tot'], py('py_tot')), o['target'], sd_(o['cy_tot'], o['target']),
                     o['cy_off'], py('py_off'), dv_(o['m_off'], py('py_off')), o['cy_int'], sd_(o['cy_int'], o['cy_tot']),
                     disc, pdisc, pp(disc, pdisc), pr, ppr, pp(pr, ppr), cv, pcv, pp(cv, pcv),
                     a_off, pa_off, dv_(sd_(o['m_off'], o['m_buy']), pa_off), a_int, pa_int, dv_(sd_(o['m_int'], o['m_ibuy']), pa_int),
                     a_tot, pa_tot, dv_(sd_(o['m_tot'], o['m_cnt']), pa_tot), ip, pip, dv_(ipm, pip), stk(stock_cy, s), stk(stock_py, s)])
    return rows
def ins_block(label, months, P, A6, A5):
    rows = [[None, label], [None, '점', '금년 실적합계', '금년 근무인시(h)', '금년 근무인일', '금년 인시생산성(원/h)', '금년 인시생산성(매장매출 기준)',
            '전년 실적합계', '전년 근무인시(h)', '전년 근무인일', '전년 인시생산성(원/h)', '전년 인시생산성(매장매출 기준)', '인시생산성 증감(원/h)',
            '인시생산성 전년비', '근무인시 전년비', '일평균 근무인원(금년)', '일평균 근무인원(전년)']]
    for s in STORES + ['대경지역']:
        o = kpi_sum(months, P, A6, A5, s); has = o['n_valid'] > 0
        ip, ipo = sd_(o['cy_tot'], o['h']), sd_(o['cy_off'], o['h'])
        if has:
            pip, pipo = sd_(o['py_tot'], o['ph']), sd_(o['py_off'], o['ph']); ipm = sd_(o['m_tot'], o['mh'])
            row = [o['py_tot'], o['ph'], o['pd'], pip, pipo, (ipm - pip) if (ipm is not None and pip is not None) else None, dv_(ipm, pip), dv_(o['mh'], o['ph'])]
        else:
            row = [None] * 8
        nm = len(months)
        rows.append([None, s, o['cy_tot'], o['h'], o['d'], ip, ipo] + row + [o['avg'] / nm, (o['pavg'] / nm) if has else None])
    return rows
