# -*- coding: utf-8 -*-
"""26_매출자료_요약 월 갱신: 10월 파일(양식·수식) + 원본(월별 분할) → 11월 파일
- 숨김 자료 시트(_분류별·_브랜드별·_시간대별·_인시생산성·_요약)를 기간 블록 단위로 다시 씀
- 새 달 블록 추가, 누계 블록 = 직전 누계 + 새 달(재고는 새 달 말), 요약·인시는 1~N월 원본에서 재계산(전년비 제외 기준 적용)
"""
import sys, copy, json, pickle, collections
import openpyxl
from openpyxl.formula.translate import Translator
sys.path.insert(0, '.')
import raw, blocks, setup11

NEW_M = 11
SRC_FILE = raw.SRC + 'summary10.xlsx'
OUT = raw.SRC + '26_매출자료_요약_업데이트_11월.xlsx'
SIZE = {'_분류별': 157, '_브랜드별': 120, '_시간대별': 31, '_인시생산성': 28, '_요약': 28}
OLD_SIZE = {'_분류별': 157, '_브랜드별': 110, '_시간대별': 31, '_인시생산성': 28, '_요약': 28}
OLD_LABELS = [r[0] for r in blocks.H['_목록'][1:25]]
YTD_OLD, YTD_NEW = '2026년 누계(1-10월)', f'2026년 누계(1-{NEW_M}월)'
NEW_LABEL = f'2026년 {NEW_M}월'
LABELS = [YTD_NEW, '2025년 누계(1-12월)', NEW_LABEL] + OLD_LABELS[2:]
GUBUN = ['신발', '의류', '용품', '합계']

def old_block(sh, label, sub=0):
    i = OLD_LABELS.index(label)
    n = OLD_SIZE[sh]
    if sh == '_브랜드별':
        st = 2 + (i * 4 + sub) * n
    else:
        st = 2 + i * n
    return [list(r) for r in blocks.H[sh][st:st + n]]

def relabel(b, label):
    b = copy.deepcopy(b)
    b[0][1] = b[0][1].replace(YTD_OLD, label) if isinstance(b[0][1], str) else b[0][1]
    return b

# ---------- 원본
ym, pym = f'2026-{NEW_M:02d}', f'2025-{NEW_M:02d}'
SC, SPk = raw.stock(ym)['q'], raw.stock(pym)['q']
setup11.use_stock(ym, pym)
cy, py = raw.sales(ym)['aggc'], raw.sales(pym)['aggc']
P = {m: raw.period(m) for m in range(1, NEW_M + 1)}
A6, A5 = raw.att(2026), raw.att(2025)
U = setup11.brand_universe(10, [ym])

def ratio(c, p): return blocks.ratio(c, p)

def combine_cat(old, new, label):
    """누계 = 직전 누계 + 새 달 (실적), 재고 = 새 달 블록"""
    out = [[None, label] + old[0][2:]] + [list(r) for r in old[1:3]]
    G = blocks.G
    tot_o = next(r for r in old[3:] if r and r[1] == '합계'); tot_n = next(r for r in new[3:] if r and r[1] == '합계')
    def T(row_o, row_n, gi, k): return (row_o[4 + gi * 10 + k] or 0) + (row_n[4 + gi * 10 + k] or 0)
    for ro, rn in zip(old[3:], new[3:]):
        if not ro or ro[1] is None: out.append(ro); continue
        assert tuple(ro[1:4]) == tuple(rn[1:4]), (ro[1:4], rn[1:4])
        row = ro[:4]
        for gi in range(len(G)):
            c, p = T(ro, rn, gi, 0), T(ro, rn, gi, 3)
            tc, tp = T(tot_o, tot_n, gi, 0), T(tot_o, tot_n, gi, 3)
            sc, sp = rn[4 + gi * 10 + 2], rn[4 + gi * 10 + 5]
            shc = c / tc if tc else 0.0; shp = p / tp if tp else 0.0
            row += [c, shc, sc, p, shp, sp, c - p, ratio(c, p), shc - shp, sc - sp]
        out.append(row)
    return out

def combine_brand(old, new, label, gub):
    G = blocks.G
    vals = collections.defaultdict(lambda: [[0.0, 0.0] for _ in G])
    stock = {}
    for blk, is_new in ((old, False), (new, True)):
        for r in blk[3:]:
            if not r or r[1] is None: continue
            for gi in range(len(G)):
                vals[r[1]][gi][0] += r[2 + gi * 10] or 0; vals[r[1]][gi][1] += r[2 + gi * 10 + 3] or 0
                if is_new: stock[(r[1], gi)] = (r[2 + gi * 10 + 2], r[2 + gi * 10 + 5])
    tot = f'{gub} 합계' if gub != '합계' else '합계'
    names = [n for n in vals if n != tot]
    names.sort(key=lambda n: (-vals[n][0][0], -vals[n][0][1], str(n)))
    out = [[None, f'{label} · [{gub}]'] + new[0][2:], new[1], new[2]]
    for n in names + [tot]:
        row = [None, n]
        for gi in range(len(G)):
            c, p = vals[n][gi]; tc, tp = vals[tot][gi]
            sc, sp = stock.get((n, gi), (0, 0))
            shc = c / tc if tc else 0.0; shp = p / tp if tp else 0.0
            row += [c, shc, sc, p, shp, sp, c - p, ratio(c, p), shc - shp, (sc or 0) - (sp or 0)]
        out.append(row)
    return out

def combine_tz(old, new, label):
    G = blocks.G
    out = [[None, label, old[0][2]]] + [list(r) for r in old[1:4]]
    wk = [i for i, r in enumerate(new) if r and r[1] in ('평일', '주말')]
    for ro, rn in zip(old[4:], new[4:]):
        if not ro or ro[1] is None: out.append(ro); continue
        out.append(ro[:3])
    for gi in range(len(G)):
        tc = sum((old[i][3 + gi * 6] or 0) + (new[i][3 + gi * 6] or 0) for i in wk)
        tp = sum((old[i][3 + gi * 6 + 2] or 0) + (new[i][3 + gi * 6 + 2] or 0) for i in wk)
        for k in range(4, len(new)):
            if not new[k] or new[k][1] is None: continue
            c = (old[k][3 + gi * 6] or 0) + (new[k][3 + gi * 6] or 0); p = (old[k][3 + gi * 6 + 2] or 0) + (new[k][3 + gi * 6 + 2] or 0)
            out[k] += [c, c / tc if tc else 0.0, p, p / tp if tp else 0.0, c - p, blocks.yoyv(c, p)]
    return out

# ---------- 블록 만들기
NB = {}
rows = blocks.cat_rows()
new_cat = blocks.cat_block(NEW_LABEL, cy, py, SC, SPk, setup11.SM, rows)
NB['_분류별'] = {YTD_NEW: combine_cat(old_block('_분류별', YTD_OLD), new_cat, YTD_NEW), NEW_LABEL: new_cat}
nb = {}
for gi, gub in enumerate(GUBUN):
    new_b = blocks.brand_block(NEW_LABEL, gub, cy, py, SC, SPk, setup11.SM, order=U[gub])
    nb[(NEW_LABEL, gi)] = new_b
    nb[(YTD_NEW, gi)] = combine_brand(old_block('_브랜드별', YTD_OLD, gi), new_b, YTD_NEW, gub)
NB['_브랜드별'] = nb
new_tz = blocks.tz_block(NEW_LABEL, blocks.tz_agg(raw.ej(ym)), blocks.tz_agg(raw.ej(pym)))
NB['_시간대별'] = {YTD_NEW: combine_tz(old_block('_시간대별', YTD_OLD), new_tz, YTD_NEW), NEW_LABEL: new_tz}
stock_of = {m: (raw.stock(f'2026-{m:02d}')['q'], raw.stock(f'2025-{m:02d}')['q']) for m in (10, NEW_M)}
def sum_blk(m_list, label, last):
    sc, sp = stock_of.get(last, (None, None))
    b = blocks.summary_block(label, m_list, P, A6, A5, sc or {}, sp or {}, last)
    if sc is None:   # 재고(참고)는 직전 파일 값 유지
        ob = old_block('_요약', label); ob_map = {r[1]: r for r in ob[3:] if r and r[1]}
        for r in b[3:]:
            o = ob_map.get(r[1])
            if o and len(o) > 34: r[33], r[34] = o[33], o[34]
    return b
NB['_요약'] = {YTD_NEW: sum_blk(list(range(1, NEW_M + 1)), YTD_NEW, NEW_M)}
NB['_인시생산성'] = {YTD_NEW: blocks.ins_block(YTD_NEW, list(range(1, NEW_M + 1)), P, A6, A5)}
for m in range(1, NEW_M + 1):
    lab = f'2026년 {m}월'
    NB['_요약'][lab] = sum_blk([m], lab, m)
    NB['_인시생산성'][lab] = blocks.ins_block(lab, [m], P, A6, A5)
pickle.dump(NB, open(raw.SRC + 'new_blocks11.pkl', 'wb'))

# ---------- 파일 쓰기
wb = openpyxl.load_workbook(SRC_FILE)
for sh, n in SIZE.items():
    ws = wb[sh]
    for row in ws.iter_rows(min_row=3, max_row=ws.max_row):
        for c in row: c.value = None
    r0 = 3
    for li, lab in enumerate(LABELS):
        subs = range(4) if sh == '_브랜드별' else [None]
        for sub in subs:
            if sh == '_브랜드별':
                b = NB[sh].get((lab, sub)) or old_block(sh, lab, sub)
            else:
                b = NB[sh].get(lab) or old_block(sh, lab)
            assert len([x for x in b if x and any(v is not None for v in x)]) <= n, (sh, lab, len(b))
            for k, r in enumerate(b[:n]):
                for j, v in enumerate(r or []):
                    if v is not None: ws.cell(r0 + k, j + 1, v)
            r0 += n
# 기간 목록·수식
ws = wb['_목록']
for i in range(2, 40): ws.cell(i, 1).value = None
for i, lab in enumerate(LABELS): ws.cell(i + 2, 1, lab)
last = len(LABELS) + 1
for col in 'CDEFG':
    f = ws[col + '1'].value.replace('$A$2:$A$25', f'$A$2:$A${last}').replace(')*110+3', f")*{SIZE['_브랜드별']}+3")
    ws[col + '1'].value = f
for w in wb.worksheets:
    for dvx in w.data_validations.dataValidation:
        if dvx.formula1 and '$A$2:$A$25' in dvx.formula1: dvx.formula1 = dvx.formula1.replace('$A$2:$A$25', f'$A$2:$A${last}')
    if w.title in ('요약', '분류별', '브랜드별', '시간대별', '인시생산성') and w['B2'].value == YTD_OLD: w['B2'].value = YTD_NEW
# 브랜드별 화면: 110 → 120행 (마지막 행 수식·서식 복사)
wsb = wb['브랜드별']; src_r = 110
for k in range(1, SIZE['_브랜드별'] - 110 + 1):
    tr = src_r + k
    for c in wsb[src_r]:
        t = wsb.cell(tr, c.column)
        v = c.value
        if isinstance(v, str) and v.startswith('='):
            v = v.replace(f"$D$1+{107})", f"$D$1+{107 + k})").replace(f"$D$1+{107}))", f"$D$1+{107 + k}))")
        t.value = v
        if c.has_style: t._style = copy.copy(c._style)
    wsb.row_dimensions[tr].height = wsb.row_dimensions[src_r].height
# 안내문
ws = wb['사용안내']
for row in ws.iter_rows():
    for c in row:
        if isinstance(c.value, str):
            c.value = (c.value.replace('2026년 10월 마감', f'2026년 {NEW_M}월 마감').replace('1~10월', f'1~{NEW_M}월')
                       .replace('누계=10월 말', f'누계={NEW_M}월 말').replace('1-10월', f'1-{NEW_M}월'))
ws.cell(ws.max_row + 2, 2, '⑩ 전년비(요약·인시생산성·26Y 요약): 전년 같은 달 실적이 있는 매장·월끼리만 비교합니다(신규 오픈·리뉴얼 달 제외, 기준: 매장 정보 MASTER). 실적은 전부 표시합니다.')
ws.cell(ws.max_row + 1, 2, '⑪ 분류별 재고: 재고 스타일의 분류는 2025년 1월~2026년 11월 판매상세 기준으로 매칭합니다.')
import y26
y26.fill(wb['26Y 요약'], NEW_M)
wb.save(OUT)
print('saved', OUT)
