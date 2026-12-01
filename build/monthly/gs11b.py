# -*- coding: utf-8 -*-
"""GS SPORTS 11월: 인사이트·Action Plan 문구 → 작업용 저장 → 재계산 → 보고용(값 고정 경량본)"""
import copy, subprocess, shutil, os
import openpyxl
from openpyxl.chart import LineChart, Reference
SP = '/tmp/claude-0/-home-claude/8061a408-6f71-550b-86a2-3e754e2d42b9/scratchpad/gsa/'
W = SP + '2611_GS_SPORTS_work.xlsx'
FW = SP + '2611_대경_GS 대구동성로중앙점_ABC MART SPORTS_매출분석_작업용.xlsx'
FR = SP + '2611_대경_GS 대구동성로중앙점_ABC MART SPORTS_매출분석_보고용.xlsx'

INS = [
 '① 11월 총매출 2.07억원 — 전월比 -10.3%, 전년동월比 -10.0%. 10월(-9.5%)에 이어 2개월 연속 역신장, 1~11월 누계 25.89억원(전년 25.09억원 比 +3.2%)으로 누계 증가폭이 9월 말 +6.3%에서 축소',
 '② 역신장은 오프라인 주도 — 오프라인 1.78억원(전년동월比 -13.4%), 온라인 2,888만원(전년동월比 +18.5%) / 온라인 비중 13.9%(전년 10.6%). 매장 방문 고객 감소분을 온라인이 일부 보완',
 '③ SPORTS 11월 1,529만원(총매출 비중 7.4%), 전년동월(1,984만원)比 -22.9% / 10월 1,888만원(전년比 -49.6%) — 8월부터 4개월 연속 역신장(1~11월 누계 2.28억원, +10.6%) · 11월 GS 입고 신규 SPORTS 8개 중 6개가 217만원 판매(11월 SPORTS의 14.2%, NEW BALANCE MMORLA6 133만원·10족 최대)',
 '④ 역신장 직접 원인 = SAUCONY 매출 공백 — 2026년 8월 이후 SAUCONY SPORTS 매출 0원(전년 11월 959만원, 10월 1,272만원). SAUCONY 제외 시 11월 SPORTS는 전년比 +49%(1,025만→1,529만원) / NIKE 806만원(전년 219만원, +268%, VOMERO PLUS·PEGASUS 42 상위), NEW BALANCE 444만원(-5.5%, 신규 입고분 177만원 포함)',
 '⑤ 세부분류 — 11월 SPORTS의 94.9%가 신발, RUNNING 1,354만원(88.5%, 전년比 -28.4%)이 대부분, TRAIL RUNNING 91만원(+14.1%) / 의류 72만원(KNIT 51만원·WOVEN 22만원, 신규 NIKE 자켓 16만원 포함)·용품 6만원은 소액',
 '⑥ 해석 유의 — SPORTS 기준 = 261102 상품리스트(축소본) + 11월 GS 입고 신규 8개(11월부터만 적용: 6·9·10월 판매 98만원과 전년 판매 54만원은 SPORTS 미포함 → 11월 전년비는 다소 유리하게 표시). 전년에도 현 리스트를 소급 매칭하므로 1~4월 증감률(+135~+240%)은 과대, 하반기 추이 중심 판단 필요',
]
ACT = [
 ('단기\n(12월)', 'SAUCONY 공백 원인 확인', 'SAUCONY 8월 이후 매출 0원 — 입점·재고 공급 중단 여부를 MD·영업기획팀에 12월 첫째 주 확인, 공백 지속 시 동일 가격대 러닝화(NIKE VOMERO·ASICS GEL-KAYANO 등)로 진열면 전환'),
 ('단기\n(12월)', 'NIKE 러닝 상위 스타일 재고 확보', '11월 상위 VOMERO PLUS(W·M)·PEGASUS 42·VOMERO 18 WIDE 사이즈 재고 점검 → 결품 사이즈 점간 이동·보충 요청, 연말 선물 수요(12월 주말 14~17시) 대비 진열 전면 배치'),
 ('중기\n(1Q)', '오프라인 객수 회복', '11월 오프라인 전년比 -13.4% — 구매고객 감소(매장 KPI 기준 -9%) 대응, 주말 피크 접객 인원 배치와 러닝 체험(착화) 존 운영으로 구매전환율 회복'),
 ('중기\n(1Q)', '상품리스트·집계 기준 정비', '261102 리스트 + 11월 입고 신규 8개 반영(ALTRA 브랜드행 추가) — 신규 입고 상품은 다음 상품리스트 갱신 때 정식 등록·소급 기준 확정, SAUCONY 등 철수 브랜드 리스트 유지 여부 결정 (영업기획팀)'),
]

wb = openpyxl.load_workbook(W)
S = wb['분석 요약']
for i, t in enumerate(INS): S.cell(42 + i, 2).value = t
for i, (a, b, c) in enumerate(ACT):
    r = 51 + i; S.cell(r, 2).value = a; S.cell(r, 3).value = b; S.cell(r, 5).value = c
for r in range(42, 48): S.row_dimensions[r].height = 31.5
wb.save(W)
shutil.copy(W, FW)

# 재계산 → 값 고정 보고용
rc = SP + 'rc2/'; shutil.rmtree(rc, ignore_errors=True); os.makedirs(rc)
subprocess.run(['soffice', '--headless', '--calc', '--convert-to', 'xlsx', '--outdir', rc, W], capture_output=True, timeout=600)
wv = openpyxl.load_workbook(rc + os.path.basename(W), data_only=True)
wf = openpyxl.load_workbook(W)
for name in ('분석 요약', '매출 데이터'):
    a, b = wf[name], wv[name]
    for row in a.iter_rows():
        for c in row:
            if isinstance(c.value, str) and c.value.startswith('=') or type(c.value).__name__ == 'ArrayFormula':
                c.value = b[c.coordinate].value
for name in list(wf.sheetnames):
    if name not in ('분석 요약', '매출 데이터'): wf.remove(wf[name])
for n in list(wf.defined_names): del wf.defined_names[n]
S = wf['분석 요약']
S['B2'] = S['B2'].value + '   |   값 고정 보고용(원본 판매내역·수식은 작업용 파일)'
ch = LineChart(); ch.title = '월별 총매출·SPORTS 매출 (금년 vs 전년)'; ch.height = 8.5; ch.width = 30
ch.y_axis.number_format = '#,##0'
for r in (11, 12, 15, 16):
    ch.add_data(Reference(S, min_col=2, max_col=13, min_row=r), from_rows=True, titles_from_data=True)
ch.set_categories(Reference(S, min_col=3, max_col=13, min_row=10))
S._charts = []; S.add_chart(ch, 'B24')
wf.save(FR)
print('ok', os.path.getsize(FW), os.path.getsize(FR))
