import pickle, raw, blocks
m26 = pickle.load(open(blocks.SP + 'sales26b.pkl', 'rb'))['mast']
M25 = [f'2025-{m:02d}' for m in range(1, 13)]
SM = {}; BR = {}
for ym in M25:
    for st, v in raw.sales(ym)['meta'].items(): SM.setdefault(st, (v[1], v[2], v[3])); BR.setdefault(st, v[0])
for st, v in m26.items(): SM.setdefault(st, (v[1], v[2], v[3])); BR.setdefault(st, v[0])
for ym in ['2026-10', '2026-11']:
    for st, v in raw.sales(ym)['meta'].items(): SM.setdefault(st, (v[1], v[2], v[3])); BR.setdefault(st, v[0])
blocks.BRAND = BR
def use_stock(cy, py):
    blocks.SBR_CY = raw.stock(cy)['brand']; blocks.SBR_PY = raw.stock(py)['brand']
import collections
def brand_universe(m26_upto, months26_extra=()):
    U = collections.defaultdict(set)
    for ym in M25 + list(months26_extra):
        for (s, st, b, m, sm), v in raw.sales(ym)['aggc'].items():
            if s in blocks.STORES: U[b].add(BR.get(st)); U['합계'].add(BR.get(st))
    for (m, s, st), v in pickle.load(open(blocks.SP + 'sales26b.pkl', 'rb'))['agg'].items():
        if s in blocks.STORES and m <= m26_upto:
            mm = m26.get(st)
            if mm: U[mm[1]].add(mm[0]); U['합계'].add(mm[0])
    return U
