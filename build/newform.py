# -*- coding: utf-8 -*-
"""관리지표 보고서 — 새 1쪽(A3) 양식 생성 엔진.
per-store 데이터 d(report11 산출)를 받아 새 양식 매장 시트를 그린다.
템플릿(newform_template.xlsx)의 서식·수식·라벨을 복제하고 데이터만 주입.
fin11 등에서: newform.build(ws, d)  (d는 apply_mask 적용 후)
"""
import os, re, datetime
from copy import copy
import openpyxl
from openpyxl.styles import PatternFill, Color

HERE = os.path.dirname(os.path.abspath(__file__))
TEMPLATE = os.path.join(HERE, 'newform_template.xlsx')
DARK = 'FF595959'; WHITE = 'FFFFFFFF'; CUR = 'FFD6E4F7'; PREV = 'FFE4E4E4'

def _k(v):          # 천원값(없으면 None=공란) — 버림(기존 산출 일치)
    if v is None: return None
    if isinstance(v, str): return None
    return int(v / 1000)

def _km(v):         # 월별용 천원값(없으면 '-')
    r = _k(v)
    return '-' if r is None else r

def _won(v):
    return f'{int(round(v)):,}'

def std_name(base):
    b = base.replace(' ', '').upper()
    if '슈마커플러스' in base.replace(' ', '') or 'SHOEMARKER+' in b or 'SHOEMARKERPLUS' in b:
        return 'SHOEMARKER+'
    if '슈마커' in base or 'SHOEMARKER' in b: return 'SHOEMARKER'
    if '무신사' in base or 'MUSINSA' in b: return 'MUSINSA'
    if 'S-KIDS' in b or 'SKIDS' in b: return 'S-KIDS'
    if 'S-MARKET' in b or 'SMARKET' in b: return 'S-MARKET'
    return base

def _basic(d):
    return {str(k): v for k, v in d['basic']}

def _cmtfind(d, title):
    for t, lines in d['cmt']:
        if t == title: return lines
    return []

def _parse(d):
    """cmt 텍스트에서 달성률·누계·전월비 등 계산된 수치 추출"""
    sohik = '\n'.join(_cmtfind(d, '손익 및 실적 개선 방안'))
    o = {}
    m = re.search(r'목표 달성률 ([\d.]+%|-)', sohik); o['ach'] = m.group(1) if m else '-'
    m = re.search(r'전월비 ([+\-]?[\d.]+%|-)', sohik); o['mom'] = m.group(1) if m else '-'
    m = re.search(r'누계\(1~\d+월\) 실적 ([\d,]+)원.*?누계 달성률 ([\d.]+%|-)', sohik)
    if m: o['cum_won'] = m.group(1); o['cum_ach'] = m.group(2)
    else: o['cum_won'] = None; o['cum_ach'] = '-'
    # 누계 라벨의 '1~N월'
    mm = re.search(r'(누계\(1~\d+월\))', sohik); o['cum_label'] = mm.group(1) if mm else '누계'
    return o

def _apply_empty_slot(ws, rg, rj):
    dark = PatternFill('solid', fgColor=DARK); white = PatternFill('solid', fgColor=WHITE)
    for (r, suf) in ((rg, '금년'), (rj, '전년')):
        for c in range(1, 4):
            cell = ws.cell(r, c); cell.fill = dark
            f = copy(cell.font); f.color = Color(rgb=WHITE); f.italic = True; f.bold = False; cell.font = f
        ws.cell(r, 1).value = f'동업계 있을 시 입력 ({suf})'
        for c in list(range(4, 17)) + [18]:
            ws.cell(r, c).fill = white

def _fill_slot(ws, rg, rj, name, cy, py):
    """동업계 슬롯 채우기: 금년 파랑/전년 회색 + 이름 + 월 데이터"""
    curf = PatternFill('solid', fgColor=CUR); prevf = PatternFill('solid', fgColor=PREV)
    for c in range(1, 4):
        ws.cell(rg, c).fill = curf; ws.cell(rj, c).fill = prevf
        f = copy(ws.cell(rg, c).font); f.color = Color(rgb='FF000000'); f.italic = False; ws.cell(rg, c).font = f
        f2 = copy(ws.cell(rj, c).font); f2.color = Color(rgb='FF000000'); f2.italic = False; ws.cell(rj, c).font = f2
    ws.cell(rg, 1).value = f'{name} 금년'; ws.cell(rj, 1).value = f'{name} 전년'
    for i in range(12):
        ws.cell(rg, 4 + i).value = _km(cy[i]); ws.cell(rg, 4 + i).fill = curf
        ws.cell(rj, 4 + i).value = _km(py[i]); ws.cell(rj, 4 + i).fill = prevf

def build(ws, d):
    b = _basic(d); P = _parse(d)
    kc, kp = d['kpi_cur'], d['kpi_prev']
    # ── 타이틀/헤드라인
    store = d['title'].split(' · ')[0].strip()
    mlabel = re.search(r'(\d+월)', d['title']); mm = mlabel.group(1) if mlabel else '11월'
    ws['A1'] = f'{store}  ·  2026년 {mm} 관리지표'
    ws['R6'] = f'{mm}말 재고(EA)'
    ws['A46'] = f'작성 기준: 매출유형·KPI·목표=기간별 매출분석({mm}) / 시간대=전자저널(중복 제거) / 재고=스타일 재고현황 {mm} 말 / 동업계=동업계 매출(받은 달까지)'
    for rr in ws['A26:G30'] + ws['O26:Q28']:      # 양식에 남은 예시 글자 지우기
        for c in rr:
            if type(c).__name__ != 'MergedCell': c.value = None
    ws['A3'] = f'{_k(kc[1]):,}천원'
    ws['A4'] = f'매장 {_k(kc[2]):,}천원 · 재고통합 {_k(kc[4]):,}천원  ·  전월비 {P["mom"]}'
    ws['H3'] = P['ach']
    ws['H4'] = f'{P["cum_label"]} {P["cum_won"]}원 · 누계 달성률 {P["cum_ach"]}' if P['cum_won'] else '누계 -'
    # 전년비 (실적합계)
    if kp[1] in (None, 0):
        ws['N3'] = '제외 (신규)'
    else:
        yo = kc[1] / kp[1] - 1
        ws['N3'] = f'{"▲" if yo >= 0 else "▼"} {abs(yo)*100:.1f}%'
    # ── 기본정보
    _dt = lambda v: v.strftime('%Y-%m-%d') if isinstance(v, datetime.datetime) else v
    ws['A7'] = b.get('점장명'); ws['B7'] = _dt(b.get('오픈일')); ws['C7'] = b.get('영업시간')
    # 정규직 = 매니저/부점장 + 정규직(리더포함) + 정규직  /  단시간 = 단기사원 (점장·인턴 제외, 총인원엔 포함)
    jung = int(b.get('매니저/부점장', 0) + b.get('정규직(1)\n(리더포함)', 0) + b.get('정규직(0)', 0))
    dan = int(b.get('단기사원', 0))
    tot = b.get('총인원\n(원표기)') or b.get('총인원\n(계산)')
    ws['E7'] = f'{jung} / {dan}  ·  {int(tot)}명'
    ryun = b.get('리뉴얼일')
    ws['B8'] = _dt(ryun) if isinstance(ryun, datetime.datetime) else '(없음)'
    ws['C8'] = None
    # 신호 / 할 일
    sig = f'달성률 {P["ach"]}'
    if kp[1] not in (None, 0):
        yp = abs(kc[1]/kp[1]-1)*100
        sig += f' · 전년비 {"" if yp < 0.05 else "+" if kc[1]>=kp[1] else "-"}{yp:.1f}%'
    ws['A10'] = f'⚠ 신호: {sig}'
    sohik = _cmtfind(d, '손익 및 실적 개선 방안')
    jaego = [l.strip() for l in sohik if l.strip().startswith('▷ [재고]')]
    todo1 = jaego[0] if jaego else next((l.strip() for l in sohik if l.strip().startswith('▷')), '')
    ws['G10'] = f'▶ 이번달 할 일 1순위: {todo1}'
    # ── KPI 금년/전년 (H,J,L 천원 / M,N,O,Q 비율·원 / R 재고EA)
    stock_cy = sum(v for _, v, _ in d['stock'] if isinstance(v, (int, float)))
    stock_py = sum(v for _, _, v in d['stock'] if isinstance(v, (int, float)))
    def kpirow(r, k, stk):
        ws.cell(r, 8).value = _k(k[1]); ws.cell(r, 10).value = _k(k[2]); ws.cell(r, 12).value = _k(k[4])
        ws.cell(r, 13).value = k[7]; ws.cell(r, 14).value = k[6]; ws.cell(r, 15).value = k[9]
        ws.cell(r, 17).value = k[10]; ws.cell(r, 18).value = int(stk) if stk else 0
    kpirow(7, kc, stock_cy)
    kpirow(8, kp, stock_py)
    # ── 월별 자사
    own = d['monthly']['own']
    for i in range(12):
        ws.cell(13, 4 + i).value = _km(own[i][0]); ws.cell(14, 4 + i).value = _km(own[i][1])
    # ── 동업계 ①②
    comps = d['monthly'].get('comps', [])
    present = [c for c in comps if any(x not in (None, 0) for row in c['rows'] for x in row)]
    if present:
        c0 = present[0]
        nm = std_name(re.sub(r'\s*\(동업계\d\)\s*$', '', str(c0['name'] or '동업계')))
        _fill_slot(ws, 15, 16, nm, [r[0] for r in c0['rows']], [r[1] for r in c0['rows']])
    else:
        _apply_empty_slot(ws, 15, 16)
    _apply_empty_slot(ws, 17, 18)   # 버퍼 슬롯 항상 비움
    # ── 시간대 (11시~21시)
    tbmap = {lab: (cy, py) for lab, cy, py in d['tb']}
    hours = ['11시','12시','13시','14시','15시','16시','17시','18시','19시','20시','21시']
    for i, h in enumerate(hours):
        cy, py = tbmap.get(h, (None, None))
        ws.cell(21, 4 + i).value = _km(cy); ws.cell(22, 4 + i).value = _km(py)
    # 피크 요약 (분모=전 시간대 합계)
    allt = [(lab, cy or 0, py or 0) for lab, cy, py in d['tb']]
    daytot = sum(c for _, c, _ in allt) or 1
    ph, pv = max(((lab, cy) for lab, cy, _ in allt), key=lambda x: x[1])
    ws['O21'] = f'{ph} 피크 · 일 매출의 {pv/daytot*100:.1f}%'
    dayp = sum(p for _, _, p in allt)
    if dayp:
        php, ppv = max(((lab, py) for lab, _, py in allt), key=lambda x: x[1])
        ws['O22'] = f'전년 {php} 피크 · 일 {ppv/dayp*100:.1f}%'
    else:
        ws['O22'] = '전년 비교 없음'
    # ── 카테고리 (신발 중분류 상위5 + 용/의 소계)
    z = lambda x: x or 0
    shoe = [(bn, cy, py) for dc, bn, cy, py in d['cat'] if dc == '신발' and (z(cy) or z(py))]
    shoe.sort(key=lambda x: -z(x[1]))
    shoe_sum = sum(z(cy) for _, cy, _ in shoe) or 1
    top5 = shoe[:5]
    yongui = sum(z(cy) for dc, _, cy, _ in d['cat'] if dc in ('용품', '의류'))
    yp = sum(z(py) for dc, _, _, py in d['cat'] if dc in ('용품', '의류'))
    for i, (bn, cy, py) in enumerate(top5):
        r = 26 + i
        ws.cell(r, 1).value = '신발'; ws.cell(r, 2).value = bn
        ws.cell(r, 4).value = _k(cy); ws.cell(r, 5).value = _k(py)
        ws.cell(r, 6).value = (cy / py - 1) if py else '-'
        ws.cell(r, 7).value = z(cy) / shoe_sum
    ws.cell(31, 1).value = '용/의'; ws.cell(31, 2).value = '소계'
    ws.cell(31, 4).value = _k(yongui); ws.cell(31, 5).value = _k(yp)
    ws.cell(31, 6).value = (yongui / yp - 1) if yp else '-'; ws.cell(31, 7).value = '-'
    # ── 브랜드 TOP5 (26~30), 합계(31)
    for i, row in enumerate(d['brand'][:5]):
        r = 26 + i
        rank, name, ea, csl, pea, psl = row
        ws.cell(r, 8).value = int(rank); ws.cell(r, 9).value = name
        ws.cell(r, 11).value = _k(csl); ws.cell(r, 12).value = _k(psl)
        ws.cell(r, 13).value = (csl / psl - 1) if psl else '-'; ws.cell(r, 14).value = int(ea) if ea else 0
    tbr = sum((r[3] or 0) for r in d['brand']); tbp = sum((r[5] or 0) for r in d['brand'])
    ws.cell(31, 11).value = _k(tbr); ws.cell(31, 12).value = _k(tbp)
    ws.cell(31, 13).value = (tbr / tbp - 1) if tbp else '-'
    ws.cell(31, 14).value = int(sum((r[2] or 0) for r in d['brand']))
    # ── 재고 층별 (O~T): stock 대분류(26~28)+합계(29), floor 층(26~)
    for i, (cat, cyea, pyea) in enumerate(d['stock'][:3]):
        r = 26 + i
        ws.cell(r, 15).value = cat; ws.cell(r, 16).value = int(cyea) if cyea else 0
        ws.cell(r, 17).value = int(pyea) if pyea else 0
    ws.cell(29, 15).value = '합계'
    ws.cell(29, 16).value = int(sum(v for _, v, _ in d['stock'] if isinstance(v, (int, float))))
    ws.cell(29, 17).value = int(sum(v for _, _, v in d['stock'] if isinstance(v, (int, float))))
    fl = [(f, cy, py) for f, cy, _, py in d['floor'] if f != '재고통합' and isinstance(cy, (int, float)) and cy]
    fltot = sum(cy for _, cy, _ in fl) or 1
    for i, (f, cy, py) in enumerate(fl[:4]):
        r = 26 + i
        ws.cell(r, 18).value = f
        ws.cell(r, 19).value = _k(cy); ws.cell(r, 19).number_format = '#,##0'
        ws.cell(r, 20).value = cy / fltot; ws.cell(r, 20).number_format = '0.0%'
    # ── 상품 TOP5 금년(34~38 A,B,C,I,J) / 전년(K,L,M,S,T)
    for i, p in enumerate(d['prod_cur'][:5]):
        if not p or p[0] is None: continue
        r = 34 + i
        ws.cell(r, 1).value = int(p[0]); ws.cell(r, 2).value = p[1]
        ws.cell(r, 3).value = f'{p[3]} · {p[2]} / {p[4]}'
        ws.cell(r, 9).value = int(p[5]); ws.cell(r, 10).value = _k(p[6])
    for i, p in enumerate(d['prod_prev'][:5]):
        if not p or p[0] is None: continue
        r = 34 + i
        ws.cell(r, 11).value = int(p[0]); ws.cell(r, 12).value = p[1]
        ws.cell(r, 13).value = f'{p[3]} · {p[2]} / {p[4]}'
        ws.cell(r, 19).value = int(p[5]); ws.cell(r, 20).value = _k(p[6])
    # ── 코멘트 3블록
    # A39 매출실적분석 요약
    top4 = sorted(d['brand'], key=lambda x: -(x[3] or 0))[:4]
    _bsum = kc[1] or 1   # 분모 = 실적합계
    bshare = ' · '.join(f'{n} {(csl or 0)/_bsum*100:.0f}%' for _, n, _, csl, _, _ in top4)
    an = (f'▪ 브랜드 비중: {bshare}\n'
          f'▪ 이익률 {kc[7]*100:.1f}% · 감가율 {kc[6]*100:.1f}%\n'
          f'▪ 객단가 {_won(kc[9])}원 · 구매전환율 {kc[10]*100:.2f}%\n'
          f'▪ {mm}말 재고 {_won(stock_cy)}개 (' + ' · '.join(f'{b} {_won(v or 0)}' for b, v, p in _stock_rows(d) if v is not None or p) + ')')
    ws['A41'] = an
    # H41 상권 (상권분석 + 고객층) — ▪ 라인에 [상권]/[고객층] 태그
    def _tag(lines, t):
        out = []
        for l in lines:
            l = l.strip()
            out.append(f'▪ [{t}] {l[2:]}' if l.startswith('▪ ') else l)
        return out
    sang = _tag(_cmtfind(d, '상권 분석'), '상권') + _tag(_cmtfind(d, '고객층 분석'), '고객층')
    ws['H41'] = '\n'.join(sang)
    # O41 손익 (▷ 액션만)
    acts = [l.strip() for l in sohik if l.strip().startswith('▷')]
    ws['O41'] = '\n'.join(acts)
    # 모양 맞춤: 12월 칸·동업계 칸 쉼표, 층별 둘째 줄부터 첫 줄과 같은 모양, 전년비가 ###로 잘리지 않게 폭 넓힘
    for r in range(13, 19):
        for c in range(4, 16):
            x = ws.cell(r, c); x.number_format = '#,##0'
            if c == 15: x.font = copy(ws.cell(r, 14).font); x.alignment = copy(ws.cell(r, 14).alignment)
            if r > 14: x.font = copy(ws.cell(13 if r % 2 else 14, 5).font); x.alignment = copy(ws.cell(13, 5).alignment)
    for r in range(27, 30):
        if ws.cell(r, 18).value:
            for c in (18, 19, 20):
                x, y = ws.cell(r, c), ws.cell(26, c)
                x.font, x.fill, x.border, x.alignment, x.number_format = copy(y.font), copy(y.fill), copy(y.border), copy(y.alignment), y.number_format
    for k in 'LMNQ':
        ws.column_dimensions[k].width = max(ws.column_dimensions[k].width or 0, 10.8)
    import polish; polish.polish(ws)   # 2026-12-31 확정 모양 (색·전년비·내부 문구 지우기)
    _stock3(ws, d, mm)   # 월말 재고를 신발·의류·용품으로 나눔
    for r in range(26, 32): polish.ft(ws.cell(r, 6), sz=9)   # ▲ 305.9% 같은 세 자리 전년비도 들어가게

def _stock_rows(d):
    m = {c: (a, b) for c, a, b in d['stock']}
    return [(c, *m.get(c, (None, None))) for c in ('신발', '의류', '용품')]

def _stock3(ws, d, mm):
    """기본 지표의 월말 재고를 신발·의류·용품 세 칸으로 (2027-01-01 지역장 요청). R·S·T 열"""
    import polish
    ws['G5'] = f'■ 매출유형 · 핵심 KPI (금액: 천원 · 재고: {mm}말 EA)'
    for r in range(6, 10):
        ws.unmerge_cells(f'R{r}:T{r}')
        for c in (19, 20):
            x, y = ws.cell(r, c), ws.cell(r, 18)
            x.font, x.fill, x.border, x.alignment, x.number_format = copy(y.font), copy(y.fill), copy(y.border), copy(y.alignment), y.number_format
    for c, (nm, cy, py) in zip('RST', _stock_rows(d)):
        ws[f'{c}6'] = f'{nm} 재고'
        ws[f'{c}7'] = '-' if cy is None and not py else int(cy or 0); ws[f'{c}8'] = int(py) if py else '-'
        ws[f'{c}9'] = f'=IFERROR({c}7/{c}8-1,"-")'
        for r in (7, 8): ws[f'{c}{r}'].number_format = '#,##0'
        if c != 'R': polish.yoy(ws, f'{c}9:{c}9')
        ws.column_dimensions[c].width = 11

# ── 파이프라인 연결용: 템플릿 시트를 대상 워크북으로 복제(교차 워크북)
def load_template_src():
    return openpyxl.load_workbook(TEMPLATE).worksheets[0]

def clone_into(dst_wb, src, title, idx=None):
    """빈 새 양식 시트를 dst_wb에 생성(서식·수식·병합·열폭·행높이·인쇄설정 복제). 반환 후 build()로 데이터 주입."""
    ws = dst_wb.create_sheet(title) if idx is None else dst_wb.create_sheet(title, idx)
    for row in src.iter_rows():
        for cell in row:
            nc = ws.cell(cell.row, cell.column, cell.value)
            if cell.has_style:
                nc.font = copy(cell.font); nc.fill = copy(cell.fill)
                nc.border = copy(cell.border); nc.alignment = copy(cell.alignment)
                nc.number_format = cell.number_format; nc.protection = copy(cell.protection)
    for m in src.merged_cells.ranges:
        ws.merge_cells(str(m))
    for k, dim in src.column_dimensions.items():
        if dim.width: ws.column_dimensions[k].width = dim.width
    for k, dim in src.row_dimensions.items():
        if dim.height: ws.row_dimensions[k].height = dim.height
    ps, sps = src.page_setup, ws.page_setup
    sps.orientation = ps.orientation; sps.paperSize = ps.paperSize
    sps.fitToWidth = ps.fitToWidth; sps.fitToHeight = ps.fitToHeight
    ws.page_margins = copy(src.page_margins)
    ws.sheet_properties.pageSetUpPr = copy(src.sheet_properties.pageSetUpPr)
    ws.print_area = src.print_area
    return ws

# ── 검증/단독 실행용
def make_from_pkl(pkl, outpath, maskf=None, mod=None):
    import pickle
    dd = pickle.load(open(pkl, 'rb'))
    wb = openpyxl.load_workbook(TEMPLATE)
    tpl = wb.worksheets[0]; tpl.title = '_TPL'
    MK = None
    if maskf and mod is not None:
        import sys; sys.path.insert(0, HERE)
        import kpi_onepage as KO
        MK = KO.load_mask(maskf)
    for s in dd:
        d = dd[s]
        if MK:
            import kpi_onepage as KO
            KO.apply_mask(d, s, MK)
        ws = wb.copy_worksheet(tpl); ws.title = s
        build(ws, d)
    wb.remove(tpl)
    wb.save(outpath)
    print('saved', outpath, len(dd), 'stores')
