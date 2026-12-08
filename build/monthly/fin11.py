# -*- coding: utf-8 -*-
"""11월 관리지표 보고서 마무리: 전년비 제외 반영 → 매장 시트 재작성 → 대경 요약 11월 갱신 → 저장"""
import sys, json, pickle
sys.path.insert(0, '.'); sys.path.insert(0, '/home/claude/daegyeong-dashboard/build')
import openpyxl
from openpyxl.styles import Alignment
import raw, blocks
import kpi_onepage as KO
import newform                      # 새 1쪽 A3 양식 엔진

N = 11
ST = blocks.STORES
MK = KO.load_mask('/home/claude/daegyeong-dashboard/build/yoy_mask.json')
dd = pickle.load(open(raw.SRC + 'report11_d.pkl', 'rb'))
wf = openpyxl.load_workbook(raw.SRC + 'report11_stores.xlsx')
D = json.load(open(blocks.SP + 'live_dash11t.json', encoding='utf-8'))
A = D['adv']['months'][f'{N}월']
P = raw.period(N)

# 1) 매장 시트: 전년비 제외 반영 후 새 1쪽 A3 양식으로 재작성
ex = {}
_TSRC = newform.load_template_src()     # 새 양식 템플릿 1회 로드
for s in ST:
    d = dd[s]
    cnt = [v for lab, v in d['basic'] if str(lab) in ('점장', '인턴', '단기사원') or str(lab).startswith(('매니저', '정규직('))]
    d['basic'] = [(lab, (int(sum(cnt)) if str(lab).startswith('총인원\n(계산)') else v)) for lab, v in d['basic']]
    if KO.apply_mask(d, s, MK):
        ex[s] = MK[1](s)
    idx = wf.sheetnames.index(s); tab = wf[s].sheet_properties.tabColor
    wf.remove(wf[s])
    ws = newform.clone_into(wf, _TSRC, s, idx)   # 새 양식 구조 복제
    if tab is not None: ws.sheet_properties.tabColor = tab
    newform.build(ws, d)                         # 데이터 주입
    print(s, d['_pct'], d.get('_yx_note', ''))

# 2) 대경 요약
ws = wf['대경 요약']
ws['A1'] = f'대경지역 2026년 {N}월 관리지표 요약 (실적합계 = 매장매출 + 재고통합)'
ws['A2'] = None
ws['O4'] = f'{N}월 말 재고'
row = {ws.cell(r, 1).value: r for r in range(5, 28)}
def put(r, tot, ptot, tg, off, onl, pr, disc, cv, pcv, atv, ip, stock, sig, todo):
    ws.cell(r, 2).value = tot; ws.cell(r, 3).value = ptot or None
    ws.cell(r, 4).value = f'=IF(N(C{r})=0,"신규",B{r}/C{r}-1)'
    ws.cell(r, 5).value = tg; ws.cell(r, 6).value = f'=IFERROR(B{r}/E{r},"")'
    ws.cell(r, 7).value = off; ws.cell(r, 8).value = onl
    ws.cell(r, 9).value = pr; ws.cell(r, 10).value = disc
    ws.cell(r, 11).value = cv; ws.cell(r, 12).value = (cv - pcv) * 100 if (cv is not None and pcv is not None) else None
    ws.cell(r, 13).value = atv; ws.cell(r, 14).value = ip; ws.cell(r, 15).value = stock
    ws.cell(r, 16).value = sig or None; ws.cell(r, 17).value = todo or None

off_sum = sum(P[s]['cy_off'] for s in ST)
w = lambda f: sum(P[s]['cy_off'] * P[s][f] for s in ST) / off_sum / 100
bm = A['brief']['m']
put(row['대경지역'], sum(P[s]['cy_tot'] for s in ST), sum(P[s]['py_tot'] for s in ST), sum(P[s]['target'] for s in ST),
    off_sum, sum(P[s]['cy_int'] for s in ST), w('cy_pr'), w('cy_disc'), bm['cv'], bm['pcv'], round(bm['atv']), round(bm['ip']),
    A['inv']['대경지역']['total'][0], None, None)
for s in ST:
    k = P[s]; m = A['sbrief'][s]['m']
    sig = ', '.join(t[1] for t in A['sbrief'][s].get('tags', []))
    td = A['todo'][s]['todo']
    put(row[s], k['cy_tot'], k['py_tot'], k['target'], k['cy_off'], k['cy_int'], k['cy_pr'] / 100, k['cy_disc'] / 100,
        m.get('cv'), m.get('pcv'), round(k['cy_tot'] / k['cy_cnt']) if k['cy_cnt'] else None,
        round(m['ip']) if m.get('ip') else None, A['inv'][s]['total'][0], sig, td[0][1] if td else None)

notes = [
    '작성 기준',
    f'· 매출유형·KPI: 기간별 매출분석({N}월) / 목표: 목표대비실적(월) {N}월 / 시간대: 전자저널(매장매출, 거래번호 중복 제거) / 재고: 스타일 재고현황 {N}월 말',
    '· 카테고리 실적 = 합계(매장+재고통합) · 브랜드 TOP5·베스트상품 = 신발 매장매출(재고통합 제외) · 재고(신발) = 판매상세 분류로 매칭된 신발 스타일',
    f'· 노란 칸 = 수기 입력 필요(동업계 {N}월 매출·매출유형: 11월 동업계 원본 미수령 / 복층 매장 층별 매출·M-POS) · 고객층·동업계 코멘트는 10월 작성분 유지 + 11월 변동 추가(확인 필요)',
    '· 상권 분석 = 상권 레이더(Notion) 11/30까지 기록 기준 · 인원 = 근태 11/30 재직자(지역장 제외)',
]
for i in range(29, 40):
    ws.cell(i, 1).value = None
for i, t in enumerate(notes):
    ws.cell(29 + i, 1).value = t

KO.fix_summary(ws, MK, ex)
KO.summary_print(ws)
wf.active = 0
OUT = raw.SRC + f'26{N}_대경_관리지표_보고서.xlsx'
wf.save(OUT); print('saved', OUT, ex)
