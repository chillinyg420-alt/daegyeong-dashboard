# 기간별 매출분석 → 대시보드 kpi 형식
import raw, blocks
F = ['cy_tot', 'py_tot', 'cy_off', 'py_off', 'cy_int', 'py_int', 'target', 'cy_norm', 'py_norm', 'cy_prof', 'py_prof', 'cy_buy', 'py_buy', 'cy_cnt', 'py_cnt', 'cy_vis', 'py_vis']
def kpi_month(m):
    P = raw.period(m); o = {}
    for s in blocks.STORES:
        k = P.get(s)
        o[s] = {f: (round(k[f]) if k else 0) for f in F}
    o['대경지역'] = {f: sum(o[s][f] for s in blocks.STORES) for f in F}
    return o
