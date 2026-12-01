# -*- coding: utf-8 -*-
"""대시보드 adv(재고·상세·주차·베스트) 숫자 자료 — 월 단위"""
import collections, calendar, datetime as dt
import raw, blocks, setup11

def status_detail(stock, sp, qty, qp, w):
    if w is None:
        return ('과다' if qty else '무판매') if stock else '적정'
    sy = (stock / sp - 1) if sp else None; qy = (qty / qp - 1) if qp else None
    if w > 52 or (sy is not None and qy is not None and sy - qy >= 0.40 and w > 26): return '과다'
    if w < 8 and (qy is None or qy >= 0): return '부족'
    return '적정'

def month_adv(year, m, kpi_m, prev_daily_months):
    ym = f'{year}-{m:02d}'; pym = f'{year-1}-{m:02d}'
    S, Sp = raw.sales(ym), raw.sales(pym)
    K, Kp = raw.stock(ym)['q'], raw.stock(pym)['q']
    SM, BR = setup11.SM, setup11.BR
    last = dt.date(year, m, calendar.monthrange(year, m)[1])
    d28 = last - dt.timedelta(days=27); d56 = last - dt.timedelta(days=55)
    daily = dict(S['daily'])
    for pm in prev_daily_months: daily.update(raw.sales(pm)['daily'])
    ST = blocks.STORES
    q4 = collections.defaultdict(float); q8 = collections.defaultdict(float)
    for (d, s, st), q in daily.items():
        if s not in ST: continue
        if d28 <= d <= last: q4[(s, st)] += q
        if d56 <= d <= last: q8[(s, st)] += q
    out = {'detail': {}, 'inv': {}, 'best': {}, 'check': [], 'weeks': {}}
    G = ['대경지역'] + ST
    def gs(s): return ST if s == '대경지역' else [s]
    for g in G:
        sto = set(gs(g))
        acc = {'brand': collections.defaultdict(lambda: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0]), 'mid': collections.defaultdict(lambda: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0])}
        # [sales, qty, qty_py, stock, stock_py, q4]
        for (s, st, b, mid, sm), v in S['aggc'].items():
            if s not in sto: continue
            if b == '신발': a = acc['brand'][BR.get(st)]; a[0] += v[1]; a[1] += v[0]
            a = acc['mid'][mid]; a[0] += v[1]; a[1] += v[0]
        for (s, st, b, mid, sm), v in Sp['aggc'].items():
            if s not in sto: continue
            if b == '신발': acc['brand'][BR.get(st)][2] += v[0]
            acc['mid'][mid][2] += v[0]
        for src, idx in ((K, 3), (Kp, 4)):
            for (s, st), q in src.items():
                if s not in sto: continue
                k = SM.get(st)
                if not k: continue
                if k[0] == '신발': acc['brand'][BR.get(st) or raw.stock(ym)['brand'].get(st)][idx] += q
                acc['mid'][k[1]][idx] += q
        for (s, st), q in q4.items():
            if s not in sto: continue
            k = SM.get(st)
            if not k: continue
            if k[0] == '신발': acc['brand'][BR.get(st)][5] += q
            acc['mid'][k[1]][5] += q
        det = {}
        for key in ('brand', 'mid'):
            rows = []
            for n, a in acc[key].items():
                if not (a[0] or a[3]): continue
                w = round(a[3] / (a[5] / 4), 1) if a[5] > 0 else None
                rows.append([n, a[0], a[1], a[2], a[3], a[4], w, status_detail(a[3], a[4], a[1], a[2], w)])
            rows.sort(key=lambda r: (-r[1], -r[4]))
            det[key] = rows
        out['detail'][g] = det
        # 재고 요약
        tot = [0.0, 0.0, 0.0, 0.0, 0.0]; big = collections.defaultdict(lambda: [0.0, 0.0, 0.0, 0.0, 0.0])
        for (s, st), q in K.items():
            if s in sto:
                tot[0] += q; k = SM.get(st); big[k[0] if k else '미분류'][0] += q
        for (s, st), q in Kp.items():
            if s in sto:
                tot[1] += q; k = SM.get(st); big[k[0] if k else '미분류'][1] += q
        for (s, st, b, mid, sm), v in S['aggc'].items():
            if s in sto: tot[2] += v[0]; big[b][2] += v[0]
        for (s, st, b, mid, sm), v in Sp['aggc'].items():
            if s in sto: tot[3] += v[0]; big[b][3] += v[0]
        for (s, st), q in q4.items():
            if s in sto:
                tot[4] += q; k = SM.get(st); big[k[0] if k else '미분류'][4] += q
        wk = lambda st_, q_: round(st_ / (q_ / 4), 1) if q_ > 0 else None
        order = ['신발', '의류', '용품', 'FNB', '미분류']
        bl = [[b, big[b][0], big[b][1], big[b][2], big[b][3], wk(big[b][0], big[b][4])] for b in order if b in big and (big[b][0] or big[b][1] or big[b][2])]
        health = collections.Counter()
        for (s, st), q in K.items():
            if s not in sto or q <= 0: continue
            if q8.get((s, st), 0) <= 0: health['무판매'] += q; continue
            w = q / (q4.get((s, st), 0) / 4) if q4.get((s, st), 0) > 0 else 999
            health['부족' if w < 4 else '적정' if w <= 52 else '과다'] += q
        out['inv'][g] = {'total': [tot[0], tot[1], tot[2], tot[3], wk(tot[0], tot[4])], 'big': bl,
                         'health': {k: float(health.get(k, 0)) for k in ('부족', '적정', '과다', '무판매')}}
        # 베스트
        sty = collections.defaultdict(lambda: [0.0, 0.0])
        for (s, st, b, mid, sm), v in S['aggc'].items():
            if s in sto: sty[st][0] += v[0]; sty[st][1] += v[1]
        top = sorted(sty.items(), key=lambda x: (-x[1][1], -x[1][0]))[:10]
        bl2 = []
        for st, (q, amt) in top:
            stock = sum(K.get((s, st), 0) for s in sto); qq = sum(q4.get((s, st), 0) for s in sto)
            w = round(stock / (qq / 4), 1) if qq > 0 else None
            stt = '품절위험' if (stock <= 0 or (w is not None and w < 2)) else '재고확보' if (w is not None and w < 4) else '안정'
            meta = S['meta'].get(st, [BR.get(st), None, None, None, st])
            bl2.append([meta[0], st, meta[4], q, amt, float(stock), w, stt])
        out['best'][g] = bl2
        # 주차
        if g != '대경지역':
            k = kpi_m[g]
            out['weeks'][g] = weeks(year, m, [g], k)
    out['weeks']['대경지역'] = weeks(year, m, ST, kpi_m['대경지역'])
    # 점검 대상: 부족(판매 50개 이상) 전부 + 과다 재고 큰 순 30건 (매장 × 브랜드·분류)
    cand = []
    for s in ST:
        for key, lab in (('brand', '브랜드'), ('mid', '분류')):
            for r in out['detail'][s][key]:
                if r[7] in ('과다', '부족'):
                    cand.append([s, lab, r[0], r[7], r[4], round(r[4] / r[5] - 1, 6) if r[5] else None, r[2], round(r[2] / r[3] - 1, 6) if r[3] else None, r[6]])
    short = sorted([c for c in cand if c[3] == '부족' and c[6] >= 50 and c[4] > 0], key=lambda c: -c[6])
    over = sorted([c for c in cand if c[3] == '과다'], key=lambda c: -c[4])[:30]
    out['check'] = short + over
    return out

DAMT = {}
def damt(ym):
    if ym not in DAMT: DAMT[ym] = raw.sales(ym)['damt']
    return DAMT[ym]
def weeks(year, m, stores, k):
    last = calendar.monthrange(year, m)[1]
    d = dt.date(year, m, 1); res = []
    sh = (k['cy_off'] / k['cy_tot']) if k.get('cy_tot') else 1
    while d.month == m:
        e = min(d + dt.timedelta(days=6 - d.weekday()), dt.date(year, m, last))
        days = (e - d).days + 1
        c = p = 0.0
        x = d
        while x <= e:
            px = x - dt.timedelta(days=364)
            for s in stores:
                c += damt(f'{x.year}-{x.month:02d}').get((x, s), 0)
                try: p += damt(f'{px.year}-{px.month:02d}').get((px, s), 0)
                except Exception: pass
            x += dt.timedelta(days=1)
        tgt = (k.get('target') or 0) * days / last * sh
        res.append([f'W{d.isocalendar()[1]}', f'{d.month}/{d.day}~{e.month}/{e.day}', c, p, round(c / p - 1, 6) if p else None, round(c / tgt, 6) if tgt else None])
        d = e + dt.timedelta(days=1)
    return res
