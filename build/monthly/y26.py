# 26Y 요약(월별 표) 다시 쓰기 — 원본: 기간별 매출분석 1~N월, 전년비 제외 기준 적용
import raw, blocks
MET = [('재고통합', 'int', 'amt'), ('오프라인', 'off', 'amt'), ('감가율', 'disc', 'rate'), ('이익율', 'pr', 'rate'),
       ('구매전환율', 'cvp', 'rate'), ('관련비', 'rel', 'rate'), ('객단가', 'atvp', 'rate')]
def fill(ws, N):
    P = {m: raw.period(m) for m in range(1, N + 1)}
    idx = {}
    for r in range(4, ws.max_row + 1):
        a, c = ws.cell(r, 1).value, ws.cell(r, 3).value
        if a and c: idx[(a, c)] = r
    Q = [(1, 2, 3), (4, 5, 6), (7, 8, 9), (10, 11, 12)]
    r4 = lambda x: round(x, 4)
    for (s, lab), r in idx.items():
        key = next(k for l, k, t in MET if l == lab); typ = next(t for l, k, t in MET if l == lab)
        if s == '대경지역' and typ == 'rate': continue
        def val(m, yr):
            if s == '대경지역':
                return sum(P[m].get(x, {}).get(f'{yr}_{key}', 0) or 0 for x in blocks.STORES)
            k = P[m].get(s)
            if not k: return None
            if key == 'atvp': return round(k[f'{yr}_tot'] / k[f'{yr}_cnt']) if k[f'{yr}_cnt'] else 0
            return k.get(f'{yr}_{key}', 0) or 0
        def ok(m, x): return blocks.valid(x, m, P)
        def valid_pair(m):
            """(금년 비교값, 전년 비교값) — 대경은 대상 매장만"""
            if s == '대경지역':
                st = [x for x in blocks.STORES if ok(m, x)]
                return (sum(P[m].get(x, {}).get(f'cy_{key}', 0) or 0 for x in st), sum(P[m].get(x, {}).get(f'py_{key}', 0) or 0 for x in st))
            return (val(m, 'cy'), val(m, 'py')) if ok(m, s) else None
        months = list(range(1, N + 1))
        has = [m for m in months if s == '대경지역' or (P[m].get(s, {}).get('cy_tot') or 0) != 0]
        for m in months:
            c, p = val(m, 'cy'), val(m, 'py')
            ws.cell(r, 4 + m).value = p; ws.cell(r + 1, 4 + m).value = c
            vp = valid_pair(m)
            if vp is None: y = '신규' if (not p and c) else '제외'
            else: y = r4(vp[0] / vp[1]) if vp[1] else ('신규' if vp[0] else None)
            ws.cell(r + 2, 4 + m).value = y
        def agg(ms, yr):
            v = [val(m, yr) or 0 for m in ms if m in has]
            if not v: return None
            return sum(v) if typ == 'amt' else sum(v) / len(v)
        def agg_y(ms):
            pairs = [valid_pair(m) for m in ms if m in has]
            pairs = [x for x in pairs if x]
            if not pairs: return '신규' if any((val(m, 'cy') or 0) for m in ms) else None
            if typ == 'amt':
                c, p = sum(x[0] for x in pairs), sum(x[1] for x in pairs)
            else:
                c, p = sum(x[0] for x in pairs) / len(pairs), sum(x[1] for x in pairs) / len(pairs)
            return r4(c / p) if p else '신규'
        for qi, ms in enumerate(Q):
            ms = [m for m in ms if m <= N]
            col = 17 + qi
            ws.cell(r, col).value = agg(ms, 'py'); ws.cell(r + 1, col).value = agg(ms, 'cy'); ws.cell(r + 2, col).value = agg_y(ms) if any(m in has for m in ms) else None
        tc, tp = agg(months, 'cy'), agg(months, 'py')
        ws.cell(r, 21).value = tp; ws.cell(r + 1, 21).value = tc; ws.cell(r + 2, 21).value = agg_y(months)
        n = len(has) or 1
        ws.cell(r, 22).value = (tp / n if typ == 'amt' else tp) if tp is not None else None
        ws.cell(r + 1, 22).value = (tc / n if typ == 'amt' else tc) if tc is not None else None
        ws.cell(r + 2, 22).value = ws.cell(r + 2, 21).value
