# -*- coding: utf-8 -*-
"""대시보드 자료 정합성 점검(대사) — 암호화(pack) 직전에 반드시 실행
사용: python3 qa_check.py 입력.json 출력.json
- 12개 대사 항목을 점검해 meta.qa 에 결과, meta.dq 에 이상치 목록, meta.intCov 에 재고통합 집계 매장을 기록
- 실패 항목이 하나라도 있으면 종료코드 1 → 다음 단계(pack) 진행 금지
"""
import sys, json, collections, datetime as dt

TOL = 1e-6      # 같은 원본끼리: 사실상 0 오차
TOLR = 0.001    # 반올림 허용(0.1%)


def rel(a, b):
    return abs((a or 0) - (b or 0)) / max(abs(b or 0), 1)


def main(src, out):
    D = json.load(open(src, encoding='utf-8'))
    M = D['meta']; ST = M['stores']; P = M['periods']
    MO = [p for p in P if not p.startswith('누계')]; CU = [p for p in P if p.startswith('누계')][0]
    K = D['kpi']; G = ST + ['대경지역']
    res = []; dq = []

    def item(no, name, bad, detail_fn=lambda b: ''):
        res.append([no, name, not bad, len(bad), detail_fn(bad) if bad else ''])

    num = [f for f, v in K[MO[-1]][ST[0]].items() if isinstance(v, (int, float))]
    # 1 지역 = 매장 합
    bad = [(p, f) for p in P for f in num
           if K[p]['대경지역'].get(f) is not None and rel(sum(K[p][s].get(f) or 0 for s in ST), K[p]['대경지역'][f]) > TOL]
    item(1, '지역 합계 = 22개 매장 합', bad, lambda b: f'{b[:3]}')
    # 2 누계 = 월 합
    bad = [(g, f) for g in G for f in num
           if K[CU][g].get(f) is not None and rel(sum(K[m][g].get(f) or 0 for m in MO), K[CU][g][f]) > TOL]
    item(2, '누계 = 1~N월 합', bad, lambda b: f'{b[:3]}')
    # 재고통합 집계 매장(판매상세에 재고통합 매출이 잡히는 매장)
    rows = D['bun']['rows']; TOT = len(rows) - 1
    intcov = [s for s in ST if D['bun']['data']['int'][CU][s][TOT][0] > 0]
    M['intCov'] = intcov
    # 3 분류 합계 행 = KPI (매장매출 전 매장 / 재고통합은 집계 매장만)
    bad = []
    for ch in ('off', 'int'):
        for p in P:
            for g in (G if ch == 'off' else intcov):
                if rel(D['bun']['data'][ch][p][g][TOT][0], K[p][g]['cy_' + ch]) > TOLR: bad.append((ch, p, g))
    item(3, '분류별 합계 = KPI 매출', bad, lambda b: f'{b[:3]}')
    # 4 분류 계층: 소분류 합 = 중분류 소계, 중분류 합 = 대분류 소계, 대분류 합 = 합계
    lv = []
    for i, (b, m, s) in enumerate(rows):
        lv.append(3 if s is not None else 2 if m is not None else 1 if b != '합계' else 0)
    bad = []
    for ch in ('off', 'int'):
        for p in P:
            for g in G:
                a = D['bun']['data'][ch][p][g]
                for col in (0,):   # 매출(재고는 분류 미매칭 재고가 있어 합계 행에만 포함 → 별도 안내)
                    acc = {3: 0, 2: 0, 1: 0}
                    for i, L in enumerate(lv):
                        v = a[i][col] or 0
                        if L == 3: acc[3] += v
                        elif L == 2:
                            if acc[3] and rel(acc[3], v) > TOLR: bad.append((ch, p, g, rows[i][1]))
                            acc[2] += v; acc[3] = 0
                        elif L == 1:
                            if rel(acc[2], v) > TOLR: bad.append((ch, p, g, rows[i][0]))
                            acc[1] += v; acc[2] = 0
                        else:
                            if rel(acc[1], v) > TOLR: bad.append((ch, p, g, '합계'))
    item(4, '분류 계층 합(소→중→대→합계)', bad, lambda b: f'{b[:3]}')
    # 5 브랜드(신발) 합 = 분류 신발 소계
    shoe = next(i for i, r in enumerate(rows) if r[0] == '신발' and r[1] is None)
    bad = []
    for ch in ('off', 'int'):
        for p in P:
            for g in G:
                br = D['brd']['data'][ch][p][g]
                if rel(sum(r[0] or 0 for r in br[:-1]), D['bun']['data'][ch][p][g][shoe][0]) > TOLR: bad.append((ch, p, g))
                if rel(sum(r[0] or 0 for r in br[:-1]), br[-1][0]) > TOLR: bad.append((ch, p, g, '합계행'))
    item(5, '브랜드 합 = 신발 소계', bad, lambda b: f'{b[:3]}')
    # 6 시간대: 구간 합 ≤ 하루 합, 하루 합(전자저널) ≈ KPI 매장매출(±3%)
    bad = []
    for p, v in D['tz']['months'].items():
        for g in G:
            t = v[g]
            if sum(t['cy']) > t['cday'] * (1 + TOLR): bad.append((p, g, '구간합>하루합'))
            k = K[p][g]['cy_off']
            if k and abs(t['cday'] / k - 1) > 0.03:
                dq.append([g, p, '전자저널', f"전자저널 {t['cday'] / k - 1:+.1%} (KPI 매장매출 대비)"])
    item(6, '시간대 구간 합 ≤ 하루 합', bad, lambda b: f'{b[:3]}')
    # 7 인시: 매출 = KPI, 매출 있는 달 근무시간 > 0
    bad = []
    for p in P:
        for g in G:
            i = D['ins'][p][g]
            if rel(i['cy']['tot'], K[p][g]['cy_tot']) > TOL: bad.append((p, g, '매출'))
            if K[p][g]['cy_tot'] > 0 and not i['cy'].get('h'): bad.append((p, g, '근무시간 0'))
    item(7, '인시생산성 매출 = KPI · 근무시간 존재', bad, lambda b: f'{b[:3]}')
    # 8 월별 추이 = KPI
    bad = [(c, g, m) for c in ('tot', 'off', 'int') for g in G for j, m in enumerate(MO)
           if rel(D['trend'][c][g]['cy'][j], K[m][g]['cy_' + c]) > TOL]
    item(8, '월별 추이 = KPI', bad, lambda b: f'{b[:3]}')
    # 9 전년비 제외 달: 전년 값 비움
    ex = {(e[0], m) for e in M.get('yoyEx', []) for m in e[2]}
    bad = [(s, m) for m in MO for s in ST if (s, int(m[:-1])) in ex and K[m][s].get('py_tot') not in (None, 0)]
    item(9, '전년비 제외 달 전년 값 비움', bad, lambda b: f'{b[:3]}')
    # 10 재고: 건강도 합 + 음수재고 = 총재고
    bad = []
    for mk, a in D['adv']['months'].items():
        for g, v in a['inv'].items():
            h = sum(v['health'].values()); t = v['total'][0]
            if h < t * (1 - 0.05): bad.append((mk, g))
            if t - h > 0.5 and g != '대경지역' and mk == D['adv']['latest']:
                dq.append([g, mk, '재고', f'음수 재고 추정 {t - h:,.0f}개 (건강도 분류 제외분)'])
    item(10, '재고 건강도 합 ≈ 총재고(±5%)', bad, lambda b: f'{b[:3]}')
    # 11 값 형식: 음수 매출·중복 키
    bad = [(p, g, f) for p in P for g in G for f in ('cy_tot', 'cy_off', 'cy_buy', 'cy_vis', 'cy_cnt')
           if (K[p][g].get(f) or 0) < 0]
    if len(set(D['brd']['brands'])) != len(D['brd']['brands']): bad.append('브랜드 중복')
    if len(set(map(tuple, rows))) != len(rows): bad.append('분류 행 중복')
    item(11, '음수 매출·중복 행 없음', bad, lambda b: f'{b[:3]}')
    # 12 기간 목록 일치
    bad = []
    for part, per in (('ins', D['ins']), ('kpi', K), ('tz', D['tz']['months']), ('bun', D['bun']['data']['off']), ('brd', D['brd']['data']['off'])):
        if set(per) != set(P): bad.append(part)
        for p in P:
            if p in per and set(G) - set(per[p]): bad.append((part, p, '매장 누락'))
    item(12, '탭별 기간·매장 목록 일치', bad, lambda b: f'{b[:3]}')

    # 이상치(데이터 품질) — 화면 배지용
    for p in P:
        for s in ST:
            k = K[p][s]
            if k.get('cy_buy') and not k.get('cy_vis'):
                dq.append([s, p, '입점객', '입점객 0 — 구매전환율 계산 제외'])
            elif k.get('cy_vis') and k.get('cy_buy') and k['cy_buy'] / k['cy_vis'] > 0.5:
                dq.append([s, p, '입점객', f"구매전환율 {k['cy_buy'] / k['cy_vis']:.0%} — 입점객 카운터 누락 의심"])
    M['dq'] = dq
    ok = sum(1 for r in res if r[2])
    M['qa'] = {'at': dt.datetime.now(dt.timezone(dt.timedelta(hours=9))).strftime('%Y-%m-%d %H:%M'),
               'pass': ok, 'total': len(res), 'items': res}
    for r in res:
        print(('통과' if r[2] else '실패'), f'{r[0]:>2}.', r[1], '' if r[2] else f'({r[3]}건) {r[4]}')
    print(f'→ {ok}/{len(res)} 통과 · 이상치 {len(dq)}건 · 재고통합 집계 매장 {len(intcov)}/{len(ST)}')
    json.dump(D, open(out, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    return ok == len(res)


if __name__ == '__main__':
    sys.exit(0 if main(*sys.argv[1:3]) else 1)
