# -*- coding: utf-8 -*-
"""11월 관리지표 보고서: 10월 보고서(원본 양식) 항목 구조 + 11월 원본 → 매장당 A4 2쪽 양식
- 숫자: 기간별 매출분석·판매상세·재고·전자저널·근태(11월)
- 코멘트: 데이터 문장 자동 작성(⊙ 분석 / ▷ 방안), 상권은 상권 레이더 기록(11/30까지), 고객층·동업계는 10월 내용 유지 + 11월 변동 추가
"""
import sys, json, collections, copy, datetime as dt
sys.path.insert(0, '.'); sys.path.insert(0, '/home/claude/daegyeong-dashboard/build')
import openpyxl
import raw, blocks, setup11, advnum, kpi11
import kpi_onepage as KO

N = 11; ym, pym = '2026-11', '2025-11'
SRC10 = '/tmp/claude-0/-home-claude/8061a408-6f71-550b-86a2-3e754e2d42b9/scratchpad/kpi/2610_관리지표.xlsx'
OUT = raw.SRC + '2611_대경_관리지표_보고서.xlsx'
ST = blocks.STORES
setup11.use_stock(ym, pym)
P = raw.period(N); P10 = raw.period(10)
S, Sp = raw.sales(ym), raw.sales(pym)
D11 = json.load(open(blocks.SP + 'live_dash11t.json', encoding='utf-8'))
ADV = D11['adv']['months'][f'{N}월']
MASK = json.load(open('/home/claude/daegyeong-dashboard/build/yoy_mask.json', encoding='utf-8'))
EX = {s: why for s, why, ms in D11['meta']['yoyEx'] for m in ms if m == N}

def won(v): return f'{round(v):,}원'
def man(v):
    v = round(v / 1e4); return f'{v:+,}만원'
def pc(v, d=1): return '-' if v is None else f'{v*100:.{d}f}%'
def ps(v, d=1): return '-' if v is None else f'{v*100:+.{d}f}%'
def pp(v): return '-' if v is None else f'{v*100:+.1f}%p'
def dv(a, b): return (a / b - 1) if (a is not None and b) else None

# ---------- 상권 (상권 레이더 기록 기준, 2026-11-30까지)
AREA = {
 'ds': ['대구백화점 본점 매각: 1차 중도금 25억 완납(11/10 정정공시) 후 2차 중도금 30억 중 15억만 납입(11/27 정정공시, 누적 55억) — 세경인베스트 직무집행정지 가처분 추가 신청, 앵커 공백 장기화·계약 유지 불확실',
        '삼성 라이온즈 우승 카퍼레이드(11/29 14시, 반월당~종각 1.54km, 1만 명 이상·교통 통제) — 도심 유동 일시 증가(매장 매출 영향은 미확인)',
        '무신사 동성로 3년 누적 방문 660만(10/26 보도), 2026년 아디다스·미쏘 플래그십 등 신규 출점 서술(아디다스 위치·규모 미확인)'],
 'hp': ['홈플러스 11/27부터 대형마트 전 점포 임시휴업(성서점 포함, M&A 마무리까지·재개 미정) — 입점매장 영업은 가능하나 방문객 급감 우려',
        '11/26 온라인 배송 전면 중단, 9~11월 급여 체불·납품업체 공급 중단, 인수의향서 제출사는 부동산 개발사 중심 컨소시엄으로 알려짐(마트 재개장 불확실)',
        '대구시 부지 사용료 체납(성서점 약 46억 미납 보도) — 상권 레이더 11주 이상 연속 긴급'],
 'sf': ['홈플러스 경산점 지하2층 마트 폐쇄(6/4) 이후 임대매장·주차장만 운영, 11/2 단석가 스타필드마켓 입점(영향 미미)',
        '경산시의회 상권 유형 연구(11/25) — 스타필드마켓 직접 언급 없음, 11월 직접 기사 미확인'],
 'is': ['롯데아울렛 서프라이스위크(10/30~11/8, 나이키 등 스포츠 추가 할인) 종료 — 범안로 통행료 무료화(9/1) 효과 지속',
        '11/16 이후 이시아폴리스 신규 소식 없음(2025년엔 12월 초 더블랙위크 진행 — 2026년 일정 미발표)'],
 'yh': ['롯데아울렛 서프라이스위크(10/30~11/8)·율하점 스트릿 편집샵 팝업(~11/12) 종료, 율하점 11/27~12/3 의류 행사',
        '범안로 통행료 무료화(9/1) 이후 안심~고모 통행량 증가 지속'],
 'wb': ['상인동 일대 입주물량 2027년 급감(11~12월 입주 0)·2028년 상인센트럴자이 1,498가구로 반등 예정',
        '이마트 월배점 11월 직접 기사 미확인'],
 'lt': ['롯데백화점 대구점 겨울 정기세일(11/13~29)·방한 슈즈 특집전(11/26 보도)·수험생 행사 — 백화점 3사 연말 행사 경쟁'],
 'hd': ['대구신세계 이케아(9/17)·해외디자이너관(9/20)·3층 패션잡화 리뉴얼(10/27, 오니츠카 타이거·어그·닥터마틴) 등 동대구 앵커 강화 — 신발 수요 경합 주시',
        '현대아울렛 대구점 11월 직접 기사 미확인'],
 'gc': ['김천 송천 택지 2,782세대 승인(실시계획인가 2027년 2월 예정)·공공기관 2차 이전 유치 추진, 11/19 지역 결의대회 보도'],
 'gm': ['구미 온누리 페이백(11/10)·문화로 페스타(11/17) 등 지역 소비 행사, 형곡 센트럴 아테라 청약(11/9~11)·구미 미분양 557가구',
        '대구경북 광역철도(동구미역)·삼성SDS AI데이터센터·7개 기업 약 25조 투자 — 중장기 기반 강화, 단기 매출 효과는 제한적'],
 'st': ['홈플러스 칠곡·수성·남대구점도 11/27 임시휴업 대상 — 인근 개별 스트리트(칠곡·신매) 대체 수요 유입 여부 점검',
        '대구 11월 입주전망지수 77.2, 미분양 9월 3,889가구(정점 대비 감소) — 성서·신매·칠곡 직접 11월 기사 미확인'],
}
PEER11 = {'ds': ['뉴발란스 이랜드 유통 → 본사 2027년 직진출 예정·이랜드 직영점 정리(대구 직영 2곳 유지, 위치 미확인)']}
CL = {s: c['id'] for c in D11['area']['clusters'] for s in c['stores']}

def tb_hours(tx, s):
    H = collections.defaultdict(float)
    for (x, d, pos, no), (g, fm, t, amt, has) in tx.items():
        if x != s or fm not in ('정상', '반품'): continue
        tt = t.strftime('%H:%M') if isinstance(t, dt.time) else str(t)[:5]
        try: h = int(tt[:2])
        except Exception: continue
        H['~10시' if h < 10 else '22시' if h >= 22 else f'{h}시'] += amt
    return H

def pos_floor_map(d10, s):
    """10월 층별 값과 전자저널 POS 합계를 맞춰 POS→층 대응"""
    fl = [f for f in d10['floor'] if f[0] != '재고통합' and f[1]]
    if len(fl) < 2: return None
    pos = collections.Counter()
    for (x, d, p, no), (g, fm, t, amt, has) in raw.ej('2026-10').items():
        if x == s and fm in ('정상', '반품'): pos[p] += amt
    mp = {}
    for p, v in pos.items():
        best = min(fl, key=lambda f: abs((f[1] or 0) - v)); mp[p] = best[0]
    return mp

def floors(d10, s, k, kp):
    fl = copy.deepcopy(d10['floor'])
    mp = pos_floor_map(d10, s)
    cy_f = collections.Counter(); py_f = collections.Counter()
    if mp:
        for src, tgt in ((raw.ej(ym), cy_f), (raw.ej(pym), py_f)):
            for (x, d, p, no), (g, fm, t, amt, has) in src.items():
                if x == s and fm in ('정상', '반품') and p in mp: tgt[mp[p]] += amt
    out = []
    for nm, cu, mpos, pv in fl:
        if nm == '재고통합': out.append((nm, k['cy_int'], None, kp))
        elif mp: out.append((nm, cy_f.get(nm) if cu else None, None, py_f.get(nm) or None if cu else None))
        else: out.append((nm, k['cy_off'] if cu else None, None, k['py_off'] if cu else None))
    return out

GROUP = [('신발', 'SPORTS', 'SPORTS SHOES'), ('신발', 'KIDS', 'KIDS'), ('신발', 'LADIES', 'LADIESSHOES'), ('신발', 'LEATHER', 'LEATHER CASUAL'),
         ('신발', 'BUSINESS', 'BUSINESS SHOES'), ('신발', 'SANDAL', 'SANDAL'), ('용품', '용품(대분류)', None), ('의류', '의류(대분류)', None),
         ('의류', 'KNIT', 'KNIT'), ('의류', 'WOVEN', 'WOVEN'), ('의류', 'KIDS WEAR', 'KIDS WEAR'), ('의류', 'DENIM', 'DENIM')]
def cat_rows(s):
    A = collections.defaultdict(float); Pp = collections.defaultdict(float)
    for src, tgt in ((S['aggc'], A), (Sp['aggc'], Pp)):
        for (x, st, b, m, sm), v in src.items():
            if x == s: tgt[(b, m)] += v[1] + v[3]; tgt[(b,)] += v[1] + v[3]
    out = []
    for big, lab, mid in GROUP:
        if mid: out.append((big, lab, A.get((big, mid), 0.0), Pp.get((big, mid), 0.0)))
        elif big == '용품': out.append((big, lab, A.get(('용품',), 0.0), Pp.get(('용품',), 0.0)))
        else:
            used = [g[2] for g in GROUP if g[0] == '의류' and g[2]]
            out.append((big, lab, A.get(('의류',), 0.0) - sum(A.get(('의류', u), 0) for u in used), Pp.get(('의류',), 0.0) - sum(Pp.get(('의류', u), 0) for u in used)))
    return out

def best5(src, s):
    rows = [(st, c, v) for (x, st, c), v in src['color'].items() if x == s and v[1] > 0]
    rows.sort(key=lambda r: -r[2][1])
    out = []
    for i, (st, c, v) in enumerate(rows[:5], 1):
        m = src['meta'].get(st, [setup11.BR.get(st), None, None, None, st])
        out.append([float(i), m[0], st, m[4], c, float(v[0]), float(v[1])])
    while len(out) < 5: out.append([None] * 7)
    return out
def top_item(src, s, brand):
    rows = [(st, c, v) for (x, st, c), v in src['color'].items() if x == s and setup11.BR.get(st) == brand and v[1] > 0]
    if not rows: return None
    st, c, v = max(rows, key=lambda r: r[2][1]); m = src['meta'].get(st, [brand, None, None, None, st])
    return f'{m[4]}({st}/{c}) {round(v[0])}족 {won(v[1])}'

def staff(s):
    ws = openpyxl.load_workbook(raw.SRC + 'att2026.xlsx', read_only=True, data_only=True).worksheets[0]
    return None

def basic(d10, s, roster):
    b = copy.deepcopy(d10['basic'])
    R = roster.get(s, {})
    cnt = collections.Counter()
    for nm, (pos, st) in R.items():
        if pos == '지역장' or st == '퇴사': continue
        if pos == '점장': cnt['점장'] += 1
        elif pos in ('매니저', '부점장'): cnt['매니저'] += 1
        elif '정규직1' in pos: cnt['정1'] += 1
        elif '정규직0' in pos: cnt['정0'] += 1
        elif '인턴' in pos: cnt['인턴'] += 1
        elif '단시간' in pos: cnt['단기'] += 1
    head = [nm for nm, (pos, st) in R.items() if pos == '점장' and st != '퇴사']
    out = []
    for lab, val in b:
        L = str(lab)
        if L == '점장명' and head: val = head[0]
        elif L == '점장': val = float(cnt['점장'])
        elif L.startswith('매니저'): val = float(cnt['매니저'])
        elif L.startswith('정규직(1)'): val = float(cnt['정1'])
        elif L.startswith('정규직(0)'): val = float(cnt['정0'])
        elif L == '인턴': val = float(cnt['인턴'])
        elif L == '단기사원': val = float(cnt['단기'])
        elif L.startswith('총인원\n(원표기)'): val = float(sum(cnt.values()))
        out.append((lab, val))
    return out

def roster_last_day():
    ws = openpyxl.load_workbook(raw.SRC + 'att2026.xlsx', read_only=True, data_only=True).worksheets[0]
    R = collections.defaultdict(dict); last = dt.date(2026, N, 30)
    for r in ws.iter_rows(min_row=16, values_only=True):
        if not r or len(r) < 22 or not isinstance(r[1], dt.datetime) or r[1].date() != last: continue
        R[str(r[4]).strip()][r[7]] = (r[5], r[21] if r[18] != '퇴사' else '퇴사')
    return R

def comments(d10, s, k, k10, cats, brands, tb, inv, det, kcum):
    ok = s not in EX
    tot, ptot = k['cy_tot'], (k['py_tot'] if ok else None)
    G = []
    # 카테고리
    shoes = [c for c in cats if c[0] == '신발']; st_ = sum(c[2] for c in shoes) or 1
    L = ['▪ 신발 중분류 실적 (매출 상위순, 합계=매장+재고통합)']
    for big, lab, c, p in sorted(shoes, key=lambda x: -x[2]):
        y = (f'전년비 {ps(dv(c, p))}' if ok and p else ('실적 없음' if not c else ('전년비 제외(신규 오픈)' if not ok else '전년 실적 없음')))
        L.append(f'  - {lab}: {won(c)} (신발 내 비중 {c/st_*100:.1f}%, {y})')
    for big in ('용품', '의류'):
        c = sum(x[2] for x in cats if x[0] == big); p = sum(x[3] for x in cats if x[0] == big)
        L.append(f'▪ {big}: {won(c)} ({("전년비 " + ps(dv(c, p))) if ok and p else ("실적 없음" if not c else "전년비 제외")})')
    G.append(['카테고리(중분류) 실적', L])
    # 브랜드
    L = ['▪ 매출 TOP5 브랜드 (금년 · 신발 매장매출 기준)']
    for b in brands:
        if not b[1]: continue
        L.append(f'  - {b[1]}: {won(b[3])} ({("전년비 " + ps(dv(b[3], b[5]))) if ok and b[5] else "전년비 제외" if not ok else "전년 실적 없음"})')
    shoe_tot = sum(v[1] for (x, st, bb, m, sm), v in S['aggc'].items() if x == s and bb == '신발') or 1
    top5 = sum(b[3] for b in brands if b[1])
    L.append(f'  ※ 상위 5개 브랜드가 신발 매장매출의 {top5/shoe_tot*100:.1f}% 차지')
    L.append('▪ TOP5 브랜드별 판매 1위 상품 (금년 vs 전년, 신발 매장매출)')
    for b in brands:
        if not b[1]: continue
        c = top_item(S, s, b[1]); p = top_item(Sp, s, b[1]) if ok else None
        L.append(f'  - {b[1]}: 금년 1위 [{c or "-"}]' + (f' / 전년 1위 [{p}]' if p else ''))
    G.append(['매출 TOP5 브랜드 실적', L])
    # 상권·고객층·동업계
    cid = CL.get(s)
    L = ['▪ ' + x for x in AREA.get(cid, [])] + ['  ※ 상권 레이더(Notion) 기록 기준(11/30까지) — 확정되지 않은 내용은 표기대로 확인 필요']
    G.append(['상권 분석', L])
    old = {lab: lines for lab, lines in d10['cmt']}
    if '고객층 분석' in old:
        L = [x for x in old['고객층 분석'] if '작성 내용 유지' not in x] + ['  ※ 10월 작성 내용 유지 — 11월 변동 사항 있으면 수정']
        G.append(['고객층 분석', L])
    if '동업계 특이사항' in old or cid in PEER11:
        L = [x.replace('[10월]', '[10월]') for x in old.get('동업계 특이사항', [])] + ['▪ [11월] ' + x for x in PEER11.get(cid, [])]
        G.append(['동업계 특이사항', L])
    # 손익·실적 개선
    L = ['⊙ [요약] 매출 실적분석']
    yo = f'전년비 {ps(dv(tot, ptot))} · ' if ok else f'전년비 제외({EX.get(s)}) · '
    L.append(f'  - 실적 합계 {won(tot)} ({yo}전월비 {ps(dv(tot, k10["cy_tot"]))}) · 목표 달성률 {pc(tot / k["target"]) if k["target"] else "-"}')
    cy_c = kcum['cy']; py_c = kcum['py']; m_c = kcum['m']
    L.append(f'  - 누계(1~11월) 실적 {won(cy_c)}' + (f' (전년비 {ps(dv(m_c, py_c))}, 전년 실적 있는 달 기준)' if py_c else ' (전년비 제외)') + f' · 누계 달성률 {pc(cy_c / kcum["tg"]) if kcum["tg"] else "-"}')
    shares = [(b[1], b[3] / shoe_tot) for b in brands if b[1]][:4]
    if shares: L.append('⊙ ' + '·'.join(f'{n}({v*100:.0f}%)' for n, v in shares) + ' 순 (신발 매장매출 비중).')
    if ok:
        tot_c = sum(c[2] for c in cats) or 1
        diffs = [(lab, c - p, dv(c, p)) for big, lab, c, p in cats if (c / tot_c >= 0.01 or p / (sum(x[3] for x in cats) or 1) >= 0.01)]
        y = dv(tot, ptot)
        if y is not None and y < 0:
            dn = sorted([x for x in diffs if x[1] < 0], key=lambda x: x[1])[:2]
            if dn: L.append('⊙ ' + '·'.join(f'{n} {man(d)}({ps(r)})' for n, d, r in dn) + f' 동반 감소가 매출 {ps(y)}의 직접 원인.')
        elif y is not None:
            up = sorted([x for x in diffs if x[1] > 0], key=lambda x: -x[1])[:2]
            if up: L.append('⊙ ' + '·'.join(f'{n} {man(d)}({ps(r)})' for n, d, r in up) + f' 증가가 매출 {ps(y)}를 견인.')
    disc, pdisc = k['cy_disc'] / 100, k['py_disc'] / 100; pr, ppr = k['cy_pr'] / 100, k['py_pr'] / 100
    if ok:
        if disc > pdisc and pr < ppr: why = ' → 감가율 상승(할인 의존도 확대)이 이익율 하락으로 연결'
        elif disc < pdisc and pr > ppr: why = ' → 할인 축소(정상가 판매 비중 확대)가 이익율 개선으로 연결'
        elif disc > pdisc: why = ' → 할인 확대에도 이익율 유지 — 할인 대비 판매 증가 여부 확인'
        else: why = ''
        if cid == 'hp': why += ' · 몰 집객 약화(구조적 요인) 동반'
        L.append(f'⊙ 이익율 {pc(pr)}(전년동월비 {pp(pr - ppr)})·감가율 {pc(disc)}(전년동월비 {pp(disc - pdisc)}){why}')
        atv, patv = (tot / k['cy_cnt'] if k['cy_cnt'] else None), (ptot / k['py_cnt'] if k['py_cnt'] else None)
        cv, pcv = (k['cy_buy'] / k['cy_vis'] if k['cy_vis'] else None), (k['py_buy'] / k['py_vis'] if k['py_vis'] else None)
        L.append(f'⊙ 객단가 {won(atv) if atv else "-"}(전년비 {ps(dv(atv, patv))}) / 구매전환율 {pc(cv)}(전년동월비 {pp(cv - pcv) if (cv is not None and pcv is not None) else "-"})')
    else:
        L.append(f'⊙ 이익율 {pc(pr)}·감가율 {pc(disc)} (전년 비교 제외)')
    t = inv['total']; hl = inv['health']; ht = sum(hl.values()) or 1
    L.append(f'⊙ 11월 말 재고 {round(t[0]):,}개' + (f'(전년비 {ps(dv(t[0], t[1]))})' if ok and t[1] else '') + f' · 재고주수 {t[4] if t[4] is not None else "-"}주 · 과다 스타일 비중 {hl.get("과다", 0)/ht*100:.0f}%')
    if ok:
        upb = [b for b in brands if b[1] and b[5] and b[3] > b[5]][:2]; dnb = [b for b in brands if b[1] and b[5] and b[3] < b[5]][:2]
        if upb: L.append('▷ 신장 브랜드(' + ', '.join(f'{b[1]} {ps(dv(b[3], b[5]))}' for b in upb) + ') 결품방지 및 SKU 보존')
        if dnb: L.append('▷ 역신장 브랜드(' + ', '.join(f'{b[1]} {ps(dv(b[3], b[5]))}' for b in dnb) + ') 구색 재편 및 재고 불출 검토')
        if disc > pdisc + 0.005: L.append(f'▷ 감가율 {pc(disc)}(전년동월비 {pp(disc - pdisc)}) — 감가율 상한 가이드 적용·정상가 신상품 전면 진열')
    if tb:
        h, v = max(tb.items(), key=lambda x: x[1]); tt = sum(tb.values()) or 1
        L.append(f'▷ 매출 피크 {h.replace("시", "")}시대(일 매출의 {v/tt*100:.1f}%) 근무 인력 집중 배치')
    rows = det['brand']; Ts = sum(r[1] for r in rows) or 1; Tk = sum(r[4] for r in rows) or 1
    over = [r for r in sorted(rows, key=lambda r: -r[4]) if r[7] == '과다' and (r[1] / Ts >= 0.01 or r[4] / Tk >= 0.01)][:2]
    short = [r for r in sorted(rows, key=lambda r: -r[2]) if r[7] == '부족' and r[2] >= 10][:1]
    if over: L.append('▷ [재고] ' + ' / '.join(r[0] for r in over) + f' 과다 재고 점간 이동 요청 리스트 작성 (재고주수 {over[0][6]}주)')
    if short: L.append(f'▷ [재고] {short[0][0]} 인기 사이즈 추가 입고·점간 이동 요청 (재고주수 {short[0][6]}주)')
    if cid == 'hp': L.append('▷ 홈플러스 임시휴업(11/27~) 기간 입점매장 영업시간·인력 운영안 및 재고 점간 이동 사전 점검')
    if cid == 'st' and s == 'ST 대구칠곡점': L.append('▷ 홈플러스 칠곡점 휴업(11/27~)에 따른 대체 수요 유입 여부(주말 입점객·전환율) 주간 점검')
    G.append(['손익 및 실적 개선 방안', L])
    return G

def main():
    wv = openpyxl.load_workbook(SRC10, data_only=True); wf = openpyxl.load_workbook(SRC10)
    K = kpi11.kpi_month(N); K10 = kpi11.kpi_month(10)
    o = ADV
    roster = roster_last_day()
    ej_c, ej_p = raw.ej(ym), raw.ej(pym)
    dd = {}
    for s in ST:
        d = KO.extract(wv[s], wf[s]); d10 = copy.deepcopy(d)
        k = P[s]; ok = s not in EX
        d['title'] = f'{s} · 2026년 {N}월 관리 지표'
        d['basic'] = basic(d10, s, roster)
        cur = ['금년', k['cy_tot'], k['cy_off'], k['cy_int'], k['cy_int'], 0.0, k['cy_disc'] / 100, k['cy_pr'] / 100, k['cy_rel'],
               float(round(k['cy_tot'] / k['cy_cnt'])) if k['cy_cnt'] else None, k['cy_buy'] / k['cy_vis'] if k['cy_vis'] else None]
        prev = ['전년', k['py_tot'], k['py_off'], k['py_int'], k['py_int'], 0.0, k['py_disc'] / 100, k['py_pr'] / 100, k['py_rel'],
                float(round(k['py_tot'] / k['py_cnt'])) if k['py_cnt'] else None, k['py_buy'] / k['py_vis'] if k['py_vis'] else None]
        d['kpi_cur'], d['kpi_prev'] = cur, prev
        own = list(d['monthly']['own'])
        for m in range(1, N + 1):
            pm = raw.period(m).get(s) or {}
            own[m - 1] = (pm.get('cy_off') or None, pm.get('py_off') or own[m - 1][1])
        d['monthly']['own'] = own
        d['peers'] = [[p[0], None, None, None, None] for p in d['peers']]   # 11월 동업계 매출유형: 원본 미수령 → 수기 입력
        cats = cat_rows(s); d['cat'] = cats
        H = tb_hours(ej_c, s); Hp = tb_hours(ej_p, s)
        d['tb'] = [(lab, H.get(lab, 0.0), Hp.get(lab, 0.0)) for lab, _, _ in d10['tb']]
        det = o['detail'][s]
        pys = collections.defaultdict(float)
        for (x, st, b, m, sm), v in Sp['aggc'].items():
            if x == s and b == '신발': pys[setup11.BR.get(st)] += v[1]
        br = [[float(i + 1), r[0], r[4], r[1], r[5], pys.get(r[0], 0.0)] for i, r in enumerate(det['brand'][:5])]
        while len(br) < 5: br.append([None] * 6)
        d['brand'] = br
        d['shoe_tot'] = (sum(v[1] for (x, st, b, m, sm), v in S['aggc'].items() if x == s and b == '신발'), sum(pys.values()))
        d['prod_cur'], d['prod_prev'] = best5(S, s), best5(Sp, s)
        d['floor'] = floors(d10, s, k, k['py_int'])
        inv = o['inv'][s]
        d['stock'] = [(b[0], b[1], b[2]) for b in inv['big'] if b[0] in ('신발', '의류', '용품')]
        tg = sum((raw.period(m).get(s) or {}).get('target', 0) for m in range(1, N + 1))
        cyc = sum((raw.period(m).get(s) or {}).get('cy_tot', 0) for m in range(1, N + 1))
        vm = [m for m in range(1, N + 1) if blocks.valid(s, m, {mm: raw.period(mm) for mm in range(1, N + 1)})]
        kc = {'cy': cyc, 'tg': tg, 'py': sum(raw.period(m)[s]['py_tot'] for m in vm), 'm': sum(raw.period(m)[s]['cy_tot'] for m in vm)}
        d['cmt'] = comments(d10, s, k, P10[s], cats, br, H, inv, det, kc)
        dd[s] = d
    # 파일: 10월 파일을 바탕으로 매장 시트 교체 + 요약 시트 갱신
    for s in ST:
        idx = wf.sheetnames.index(s); tab = wf[s].sheet_properties.tabColor
        wf.remove(wf[s]); ws = wf.create_sheet(s, idx)
        if tab is not None: ws.sheet_properties.tabColor = tab
        KO.build(ws, dd[s])
    return wf, dd, K

if __name__ == '__main__':
    wf, dd, K = main()
    import pickle; pickle.dump(dd, open(raw.SRC + 'report11_d.pkl', 'wb'))
    wf.save(raw.SRC + 'report11_stores.xlsx'); print('ok')
