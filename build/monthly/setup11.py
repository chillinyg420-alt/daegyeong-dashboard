import raw, blocks
SM = {}; BR = {}
MM = [f'2025-{m:02d}' for m in range(1,13)] + [f'2026-{m:02d}' for m in range(1,13)]
for ym in MM:
    for st, v in raw.sales(ym)['meta'].items(): SM.setdefault(st, (v[1], v[2], v[3])); BR.setdefault(st, v[0])
blocks.BRAND = BR
def use_stock(cy, py):
    blocks.SBR_CY = raw.stock(cy)['brand']; blocks.SBR_PY = raw.stock(py)['brand']
# 판 적이 없어 판매자료에 분류가 없는 상품은 입고년월 자료의 분류로 채움 (2027-01-01)
import openpyxl as _o
def _iny():
    o = {}
    for r in _o.load_workbook(raw.SRC + 'inym.xlsx', read_only=True, data_only=True).worksheets[0].iter_rows(min_row=2, values_only=True):
        if r and len(r) > 8 and r[8] and r[1]: o.setdefault(str(r[8]).strip(), (str(r[1]).strip(), r[2], r[3], r[6]))
    return o
for _st, _v in raw.cache('inym', _iny).items(): SM.setdefault(_st, _v[:3]); BR.setdefault(_st, _v[3])
