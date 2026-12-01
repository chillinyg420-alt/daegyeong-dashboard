# -*- coding: utf-8 -*-
"""GS 대구동성로중앙점 ABC-MART SPORTS 매출분석 — 10·11월 블록 추가(작업용 파일)
- 판매내역: '월 × 스타일 × 컬러' 합계로 압축(정상매출일자 = 해당 월 1일), 보조열 AH~AN = 261102 상품리스트 기준 값 고정
- 상품 LIST: 261102 축소본으로 교체 / 신규 브랜드(ALTRA) 브랜드행 추가 → 전 블록 수식 재생성
"""
import sys, re, copy, datetime as dt, collections
import openpyxl
from openpyxl.formula.translate import Translator
from openpyxl.utils import get_column_letter as CL, column_index_from_string as CI
from openpyxl.chart import LineChart, Reference

SP = '/tmp/claude-0/-home-claude/8061a408-6f71-550b-86a2-3e754e2d42b9/scratchpad/'
SRC = SP + 'gsa/gs_latest.xlsx'
LST = SP + 'gsa/261102SPORTS_상품리스트_축소본.xlsx'
OUT = SP + 'gsa/2611_GS_SPORTS_work.xlsx'
STORE = 'GS 대구동성로중앙점'
CUR, PRV = f'{STORE} 금년 판매내역', f'{STORE} 전년 판매내역'
LS, MD, SU = 'ABC-MART SPORTS 상품 LIST', '매출 데이터', '분석 요약'
N = 11
NUM = [15, 16, 17, 18, 19, 20, 21, 22, 24, 25]

# ---------- 1. 상품리스트
lst_rows = []
LK = {}
for r in openpyxl.load_workbook(LST, read_only=True).worksheets[0].iter_rows(min_row=2, values_only=True):
    if not r[0]: continue
    st, br, col, big, mid, sm = [(str(x).strip() if x is not None else '') for x in r[:6]]
    lst_rows.append([st, br, col, big, mid, sm])
    LK.setdefault(st + col, (len(lst_rows) + 4, big, br, mid, sm))   # LIST 시트 행번호(5부터)

# ---------- 2. 판매내역 읽기·압축
def read_sheet(ws):
    out = []
    for r in ws.iter_rows(min_row=19, max_col=32, values_only=True):
        if isinstance(r[1], dt.datetime) and r[3] == STORE: out.append(list(r))
    return out
def read_src(ym):
    ws = openpyxl.load_workbook(SP + f'src11/sales_{ym}.xlsx', read_only=True).worksheets[0]
    return read_sheet(ws)

wb = openpyxl.load_workbook(SRC)
cur = read_sheet(wb[CUR]); prv = read_sheet(wb[PRV])
cur = [r for r in cur if r[1].month <= 9] + read_src('2026-10') + read_src('2026-11')
prv = [r for r in prv if r[1].month <= 9] + read_src('2025-10') + read_src('2025-11') + read_src('2025-12')
NAME = {}
for r in cur + prv:
    NAME.setdefault(str(r[8]).strip() + str(r[12] or '').strip(), r[10])

def compress(rows):
    g = collections.OrderedDict()
    for r in sorted(rows, key=lambda x: (x[1], str(x[8]), str(x[12]))):
        k = (r[1].year, r[1].month, str(r[8]).strip(), str(r[12] or '').strip())
        if k not in g:
            n = list(r); n[1] = dt.datetime(k[0], k[1], 1); n[13] = None; n[23] = None; n[26] = None
            for i in NUM: n[i] = float(r[i] or 0)
            g[k] = n
        else:
            for i in NUM: g[k][i] += float(r[i] or 0)
    out = []
    for i, n in enumerate(g.values(), 1):
        n[0] = str(i)
        key = str(n[8]).strip() + str(n[12] or '').strip()
        m = LK.get(key)
        n = n[:32] + [None] * (32 - len(n[:32]))
        n += [None, key, m[0] if m else None, (m[1] if m else None), (m[2] if m else None), 1 if m else 0, (m[3] if m else None), (m[4] if m else None)]
        out.append(n)
    return out
C2, P2 = compress(cur), compress(prv)
print('압축:', len(cur), '→', len(C2), '/', len(prv), '→', len(P2))

def rewrite(name, rows, period):
    old = wb[name]; idx = wb.sheetnames.index(name)
    new = wb.create_sheet(name + '_n', idx)
    for r in range(1, 19):
        for c in range(1, 41):
            o = old.cell(r, c); n = new.cell(r, c, o.value)
            if o.has_style: n._style = copy.copy(o._style)
        if old.row_dimensions[r].height: new.row_dimensions[r].height = old.row_dimensions[r].height
    for k, d in old.column_dimensions.items():
        new.column_dimensions[k].width = d.width
    for m in old.merged_cells.ranges:
        if m.max_row <= 18: new.merge_cells(str(m))
    new.cell(6, 1).value = f' ▩ 기간 : {period}  (월 × 스타일 × 컬러 합계로 압축, 정상매출일자 = 해당 월 1일)'
    new.cell(17, 34).value = '매칭키(값)'; new.cell(17, 35).value = '매칭행(값)'; new.cell(17, 36).value = '대분류(값)'
    new.cell(17, 37).value = '브랜드(값)'; new.cell(17, 38).value = 'SPORTS여부(값,1/0)'; new.cell(17, 39).value = '중분류(값)'; new.cell(17, 40).value = '소분류(값)'
    sty = {c: copy.copy(old.cell(19, c)._style) for c in range(1, 41)}
    for i, row in enumerate(rows):
        for c, v in enumerate(row, 1):
            cell = new.cell(19 + i, c, v)
            cell._style = copy.copy(sty[c])
            if c == 2: cell.number_format = 'yyyy-mm'
    new.freeze_panes = old.freeze_panes
    wb.remove(old); new.title = name
rewrite(CUR, C2, '2026-01-01 ~ 2026-11-30')
rewrite(PRV, P2, '2025-01-01 ~ 2025-12-31')

# ---------- 3. 상품 LIST 교체
L = wb[LS]
sty = {c: copy.copy(L.cell(5, c)._style) for c in range(1, 14)}
tmpl = {c: L.cell(5, c).value for c in range(9, 14)}
for r in range(5, L.max_row + 1):
    for c in range(1, 14): L.cell(r, c).value = None
last = 4 + len(lst_rows)
for i, (st, br, col, big, mid, sm) in enumerate(lst_rows):
    r = 5 + i
    vals = [st + col, big, mid, sm, br, NAME.get(st + col), st, col]
    for c, v in enumerate(vals, 1):
        L.cell(r, c, v)._style = copy.copy(sty[c])
    for c in range(9, 14):
        f = Translator(tmpl[c], origin=f'{CL(c)}5').translate_formula(f'{CL(c)}{r}')
        L.cell(r, c, f)._style = copy.copy(sty[c])
for c in range(10, 14):
    L.cell(1, c).value = f'=SUM({CL(c)}5:{CL(c)}{last})'
L['E2'] = 'ABC Sports 상품 리스트 (261102)'
L['L2'] = N
for r in range(5, last + 1):
    for c in (10, 12, 13):
        L.cell(r, c).value = L.cell(r, c).value.replace('$30000', '$30000')

# ---------- 4. 매출 데이터: 브랜드행 재구성 + 10·11월 블록
W = wb[MD]
old_brands = [W.cell(r, 2).value for r in range(6, 31)]
brands = sorted(set(old_brands) | {x[1] for x in lst_rows}, key=lambda s: s.upper())
new_b = [b for b in brands if b not in old_brands]
print('신규 브랜드:', new_b)
NB = len(brands); SPR = 6 + NB; TOT = SPR + 1           # SPORTS 합계 행, 총 실적 행
nblk = 1 + N                                             # 누계 + 1..N월
# 원본 템플릿(9월 블록, 누계 블록) — 행 6 / 31 / 32
T = {}
for rr in (6, 30, 31, 32):
    for c in range(1, 103):
        T[(rr, c)] = (W.cell(rr, c).value, copy.copy(W.cell(rr, c)._style))
hdr = {(r, c): (W.cell(r, c).value, copy.copy(W.cell(r, c)._style)) for r in (3, 4, 5) for c in range(93, 103)}
widths = {c: W.column_dimensions[CL(c)].width for c in range(93, 103)}
h3 = W.row_dimensions[3].height; h4 = W.row_dimensions[4].height; h5 = W.row_dimensions[5].height
for r in range(6, 40):
    for c in range(1, 130): W.cell(r, c).value = None

def fx(f, src_col, dst_col, src_row, dst_row, month=None):
    if not isinstance(f, str) or not f.startswith('='): return f
    g = Translator(f, origin=f'{CL(src_col)}{src_row}').translate_formula(f'{CL(dst_col)}{dst_row}')
    g = g.replace('$32', f'${TOT}').replace('$31', f'${SPR}')
    if month: g = g.replace('DATE(기준연도,9,1)', f'DATE(기준연도,{month},1)')
    return g

def blk_start(k): return 3 + 10 * k            # k=0 누계, k=m 월
for k in range(nblk):
    c0 = blk_start(k)
    tc0 = 3 if k == 0 else 93                    # 템플릿 블록
    for j in range(10):
        sc, dc = tc0 + j, c0 + j
        for i, b in enumerate(brands):
            r = 6 + i
            v, s = T[(6, sc)] if i < NB - 1 else T[(30, sc)]
            W.cell(r, dc).value = fx(T[(6, sc)][0], sc, dc, 6, r, k if k else None); W.cell(r, dc)._style = copy.copy(s)
        for srow, drow in ((31, SPR), (32, TOT)):
            v, s = T[(srow, sc)]
            W.cell(drow, dc).value = fx(v, sc, dc, srow, drow, k if k else None); W.cell(drow, dc)._style = copy.copy(s)
for i, b in enumerate(brands):
    W.cell(6 + i, 2).value = b; W.cell(6 + i, 2)._style = copy.copy((T[(6, 2)] if i < NB - 1 else T[(30, 2)])[1])
    W.cell(6 + i, 1)._style = copy.copy(T[(6, 1)][1])
for srow, drow in ((31, SPR), (32, TOT)):
    for c in (1, 2):
        W.cell(drow, c).value = T[(srow, c)][0]; W.cell(drow, c)._style = copy.copy(T[(srow, c)][1])
# 10·11월 헤더
for m in range(10, N + 1):
    c0 = blk_start(m)
    for (r, c), (v, s) in hdr.items():
        d = W.cell(r, c - 93 + c0); d.value = (f'{m}월' if (r == 3 and c == 93) else v); d._style = copy.copy(s)
    for mg in [x for x in list(W.merged_cells.ranges) if x.min_col >= 93 and x.max_col <= 102 and x.max_row <= 5]:
        W.merge_cells(start_row=mg.min_row, start_column=mg.min_col - 93 + c0, end_row=mg.max_row, end_column=mg.max_col - 93 + c0)
    for j in range(10): W.column_dimensions[CL(c0 + j)].width = widths[93 + j]
for r in range(6, TOT + 1):
    W.row_dimensions[r].height = W.row_dimensions[6].height

# ---------- 5. 분석 요약
S = wb[SU]
S['N2'] = N
def mcol(m): return CL(blk_start(m))
def mref(m, off, row): return f"'{MD}'!{CL(blk_start(m) + off)}{row}"
S['B1'] = f'📊  GS 대구동성로중앙점 ABC-MART SPORTS  |  26년 1~{N}월 매출 분석 보고서 (전년대비)'
S['B2'] = f'보고대상 : 영업부 블록장   |   보고월 : {N}월 (1~{N}월 누계)'
S['B4'] = f'0.  핵심 KPI 요약 (1~{N}월 누계 기준)'
S['J5'] = f'{N}월 총매출 (당월)'
S['B6'] = '=SUM(' + ','.join(mref(m, 5, TOT) for m in range(1, N + 1)) + ')'
S['D6'] = '=IFERROR(B6/N12-1,"-")'
S['F6'] = '=IFERROR(SUM(' + ','.join(mref(m, 5, SPR) for m in range(1, N + 1)) + ')/B6,"-")'
S['H6'] = '=IFERROR(SUM(' + ','.join(mref(m, 4, TOT) for m in range(1, N + 1)) + ')/B6,"-")'
S['J6'] = '=' + mref(N, 5, TOT)
S['D7'] = f'전년 동기간(1~{N}월) 대비'
S['J7'] = '="전년동월 대비 "&TEXT(M13,"+0.0%;-0.0%")'
# 월 표: L(누계) → N, L·M = 10·11월
for r in range(10, 22):
    o = S.cell(r, 12); n = S.cell(r, 14); n.value = o.value; n._style = copy.copy(o._style)
    k = S.cell(r, 11)
    for c in (12, 13):
        S.cell(r, c)._style = copy.copy(k._style)
        S.cell(r, c).value = Translator(k.value, origin=f'K{r}').translate_formula(f'{CL(c)}{r}') if isinstance(k.value, str) and k.value.startswith('=') else k.value
S['L10'] = '10월'; S['M10'] = '11월'; S['N10'] = '누계'
for r in (11, 15, 19, 20):
    src = {11: (5, TOT), 15: (5, SPR), 19: (3, TOT), 20: (4, TOT)}[r]
    for m in range(1, N + 1):
        S.cell(r, 2 + m).value = '=' + mref(m, src[0], src[1])
    S.cell(r, 14).value = f'=SUM(C{r}:M{r})'
for r in (12, 16):
    for m in (10, 11):
        f = S.cell(r, 11).value
        S.cell(r, 2 + m).value = f.replace('DATE(기준연도-1,9,1)', f'DATE(기준연도-1,{m},1)')
    S.cell(r, 14).value = f'=SUM(C{r}:M{r})'
for r in (13, 17, 21):
    for c in (12, 13, 14):
        a, b = {13: (11, 12), 17: (15, 16), 21: (20, 11)}[r]
        S.cell(r, c).value = f'=IFERROR({CL(c)}{a}/{CL(c)}{b}-1,"-")' if r != 21 else f'=IFERROR({CL(c)}{a}/{CL(c)}{b},"-")'
S.column_dimensions['M'].width = S.column_dimensions['C'].width or 12.43
S.column_dimensions['N'].width = 14.43
for mg in list(S.merged_cells.ranges):
    if mg.min_col == 2 and mg.max_col == 12 and mg.min_row not in (1,):
        S.unmerge_cells(str(mg)); S.merge_cells(start_row=mg.min_row, start_column=2, end_row=mg.max_row, end_column=14)
    elif mg.min_col == 5 and mg.max_col == 12 and 50 <= mg.min_row <= 54:
        S.unmerge_cells(str(mg)); S.merge_cells(start_row=mg.min_row, start_column=5, end_row=mg.max_row, end_column=14)
for r in range(1, 90):   # 섹션 머리 서식 N열까지
    st = S.cell(r, 12)
    if st.fill and st.fill.fgColor and st.fill.fgColor.rgb in ('FF1F3B57', 'FFD9D9D9') and r not in range(10, 22) and r not in (57, 76):
        for c in (13, 14): S.cell(r, c)._style = copy.copy(st._style)
# 차트
ch = LineChart(); ch.title = f'월별 총매출·SPORTS 매출 (금년 vs 전년)'; ch.height = 8.5; ch.width = 30
ch.y_axis.number_format = '#,##0'; ch.y_axis.title = '원'
for r in (11, 12, 15, 16):
    ch.add_data(Reference(S, min_col=2, max_col=13, min_row=r), from_rows=True, titles_from_data=True)
ch.set_categories(Reference(S, min_col=3, max_col=13, min_row=10))
S.add_chart(ch, 'B24')
# 섹션 5·6 헤더 문구
S['B56'] = f'5.  상품 세부분류별 실적 — SPORTS 상품 (대분류 > 중분류), {N}월 / 1~{N}월 누계 (단위 : 원)'
for c, t in (('E57', f'{N}월 금년'), ('F57', f'{N}월 전년'), ('G76', f'{N}월 금년'), ('H76', f'{N}월 전년')):
    S[c] = t
S['B75'] = f'6.  소분류 TOP 8 — {N}월 SPORTS 매출 상위 (대분류 > 중분류 > 소분류, 단위 : 원)'
# TOP 8 소분류 (11월 금년 SPORTS 기준)
agg = collections.Counter()
for n in C2:
    if n[37] == 1 and n[1].month == N: agg[(n[35] or '', n[38] or '', n[39] or '')] += n[21]
top = [k for k, v in agg.most_common(8)]
t77 = {c: S.cell(77, c).value for c in range(7, 13)}
for i, (big, mid, sm) in enumerate(top):
    r = 77 + i
    S.cell(r, 2).value, S.cell(r, 3).value, S.cell(r, 5).value = big, mid, sm
    for c in range(7, 13):
        f = Translator(t77[c], origin=f'{CL(c)}77').translate_formula(f'{CL(c)}{r}')
        f = f.replace('"신발"', f'"{big}"', 1).replace('"SPORTS SHOES"', f'"{mid}"', 1).replace('"RUNNING"', f'"{sm}"', 1)
        S.cell(r, c).value = f
S.print_area = 'A1:N' + str(S.max_row)
S.page_setup.fitToWidth = 1; S.page_setup.fitToHeight = 0
S.sheet_properties.pageSetUpPr = openpyxl.worksheet.properties.PageSetupProperties(fitToPage=True)
wb.active = 0
wb.save(OUT)
import pickle; pickle.dump({'C2': C2, 'P2': P2, 'brands': brands, 'SPR': SPR, 'TOT': TOT, 'top': top}, open(SP + 'gsa/gs11.pkl', 'wb'))
print('saved', OUT, 'SPR', SPR, 'TOT', TOT, top)
