# -*- coding: utf-8 -*-
"""주차별 자료(wk) 만들기 — 대시보드 통합 자료 JSON에 'wk' 항목을 넣는다. (자료·암호 없음, 계산 방법만)
사용: python3 -I wk_build.py <판매상세 캐시 폴더> <통합자료.json> <출력.json> --monthly <연도별 기간별매출분석.xlsx ...> [--period 주차 기간별매출분석.xlsx ...] [--att 주차 근태.xlsx ...]
- 판매상세 캐시: parse_sales_daily.py 결과(sales_YYMM.pkl 월별 + sales_w*.pkl 주차별). 같은 날짜는 한 번만 셈(주차 파일 우선)
- 주차 = 월요일~일요일. 이름은 그 주 목요일이 속한 달의 N번째 주 (예: 11/30~12/06 → 12월 1주)
- 전년비 = 364일 전 같은 요일 주. 신규 오픈·리뉴얼 달(meta.yoyEx)과 전년 실적 0인 주는 전년비 제외
- 재고통합: 판매상세에는 일부 매장만 잡혀 있어, 월 공식값(기간별 매출분석 월 시트)을 그 달 매장매출 날짜 비중으로 나눠 넣음(월 합계는 공식값과 같음).
  주차 기간별 매출분석을 받은 주는 그 주 공식값을 그대로 씀
- 입점객·객수·이익·목표 = 주차 '기간별 매출분석'(회사 기준: 전년 같은 날짜와 비교) — 받은 주만
- 근무시간 = 주차 '일별 근태현황' (타매장 지원은 지원 매장 기준, 지역장 제외)
"""
import sys, os, glob, json, pickle, datetime as dt, collections
import openpyxl

def mon(d): return d - dt.timedelta(days=d.weekday())

def label(ws):
    th = ws + dt.timedelta(days=3)
    n = (th.day - 1) // 7 + 1
    return th.year, th.month, n, f'{th.month}월 {n}주'

def load_sales(cdir):
    D, B, C = {}, {}, {}
    files = sorted(glob.glob(os.path.join(cdir, 'sales_2*.pkl'))) + sorted(glob.glob(os.path.join(cdir, 'sales_w*.pkl')))
    for f in files:   # 주차 파일이 뒤에 와서 같은 날짜를 덮어씀
        x = pickle.load(open(f, 'rb')); days = {k[0] for k in x['D']}
        for dct in (D, B, C):
            for k in [k for k in dct if k[0] in days]: del dct[k]
        D.update(x['D']); B.update(x['B']); C.update(x['C'])
    return D, B, C

PCOL = dict(target=4, cy_off=5, cy_int=10, cy_tot=14, py_off=16, py_int=21, py_tot=25, cy_norm=27, cy_real=28, cy_prof=30,
            py_norm=33, py_real=34, py_prof=36, cy_buy=39, cy_ibuy=40, cy_cnt=41, cy_vis=42, py_buy=48, py_ibuy=49, py_cnt=50, py_vis=51)

def load_period(path, sheet=None):
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True); ws = wb[sheet] if sheet else wb.worksheets[0]
    start = None; out = {}
    for r in ws.iter_rows(values_only=True):
        if r and isinstance(r[0], str) and '정상매출기간' in r[0]:
            start = dt.datetime.strptime(r[0].split(':')[1].strip()[:10], '%Y-%m-%d').date()
        if not r or len(r) < 57 or not isinstance(r[2], str) or not str(r[0] or '').strip().replace('.0', '').isdigit(): continue
        out[r[2].strip()] = {k: float(r[i] or 0) for k, i in PCOL.items()}
    return start, out

def hrs(x):
    if isinstance(x, dt.time): return x.hour + x.minute / 60
    if isinstance(x, str) and ':' in x:
        h, m = x.split(':')[:2]; return int(h) + int(m) / 60
    return 0

def load_att(path, stores):
    ws = openpyxl.load_workbook(path, read_only=True, data_only=True).worksheets[0]
    H = collections.defaultdict(float)
    for r in ws.iter_rows(min_row=16, values_only=True):
        if not r or len(r) < 21 or not isinstance(r[1], dt.datetime) or r[5] == '지역장': continue
        v = hrs(r[12])
        if v <= 0: continue
        st = str(r[4]).strip()
        if r[20]:
            if str(r[20]).strip() in stores: st = str(r[20]).strip()
            else: continue
        H[(mon(r[1].date()), st)] += v
    return H

def main():
    a = sys.argv[1:]; cdir, src, out = a[:3]
    per = []; att = []; mon_f = []; cur = None
    for x in a[3:]:
        if x in ('--period', '--att', '--monthly'): cur = x; continue
        {'--period': per, '--att': att, '--monthly': mon_f}[cur].append(x)
    L = json.load(open(src, encoding='utf-8'))
    ST = L['meta']['stores']; G = ['대경지역'] + ST
    D, B, C = load_sales(cdir)
    D = {k: list(v) for k, v in D.items()}
    # 재고통합 보정: 월 공식값을 매장매출 날짜 비중으로 배분
    OFF = collections.defaultdict(float); INT = collections.defaultdict(float); DAYS = collections.defaultdict(list)
    for (d, st), v in D.items():
        OFF[(d.year, d.month, st)] += v[0]; INT[(d.year, d.month, st)] += v[1]; DAYS[(d.year, d.month, st)].append(d)
    est = 0
    for f in mon_f:
        wb = openpyxl.load_workbook(f, read_only=True, data_only=True); wb.close()
        for sh in wb.sheetnames:
            s0, rows = load_period(f, sh)
            if not s0: continue
            for st, r in rows.items():
                k = (s0.year, s0.month, st); O = r['cy_int']
                if k not in OFF or st not in ST: continue
                if abs(O - INT[k]) > max(10000, 0.05 * abs(O)):
                    est += 1; days = DAYS[k]; tot = OFF[k]
                    for d in days: D[(d, st)][1] = O * (D[(d, st)][0] / tot if tot else 1 / len(days))
    print('재고통합 월 공식값 배분 매장·월', est)
    last = max(d for d, s in D)
    lastW = mon(last) if last.weekday() == 6 else mon(last) - dt.timedelta(days=7)   # 끝난 주까지만
    first = mon(dt.date(2025, 1, 1))
    weeks = []; w = first
    while w <= lastW: weeks.append(w); w += dt.timedelta(days=7)
    wi = {w: i for i, w in enumerate(weeks)}; NW = len(weeks)
    def arr(): return [0] * NW
    S = {g: {k: arr() for k in ('off', 'int', 'qo', 'qi', 'norm')} for g in G}
    for (d, st), v in D.items():
        if st not in ST: continue
        i = wi.get(mon(d))
        if i is None: continue
        for g in (st, '대경지역'):
            s = S[g]; s['off'][i] += v[0]; s['int'][i] += v[1]; s['qo'][i] += v[2]; s['qi'][i] += v[3]; s['norm'][i] += v[4]
    for g in G:
        for k in S[g]: S[g][k] = [round(x) for x in S[g][k]]
    # 전년비 대상: 2026 주차 중 (오픈·리뉴얼 달 아님) & 전년 같은 요일 주 실적 > 0 & 금년 > 0
    ex = {s: set(m) for s, _, m in L['meta'].get('yoyEx', [])}
    ex27 = L['meta'].get('yoyEx27', {})   # 2027년: 전년(2026) 같은 달이 오픈·리뉴얼로 온전하지 않은 달
    cmp = {}
    for st in ST:
        f = []
        for i, w in enumerate(weeks):
            y, m, n, _ = label(w); j = i - 52
            ok = y >= 2026 and j >= 0 and weeks[j] >= dt.date(2025, 1, 1) and m not in (ex if y == 2026 else ex27).get(st, ()) \
                and S[st]['off'][j] + S[st]['int'][j] > 0 and S[st]['off'][i] + S[st]['int'][i] > 0
            f.append(1 if ok else 0)
        cmp[st] = f
    # 브랜드·분류 (매장·지역별 상위만, 나머지는 '기타')
    def topmat(X, keyf, topn):
        M = {g: collections.defaultdict(lambda: [0.0] * NW) for g in G}
        for k, v in X.items():
            d, st = k[0], k[1]
            if st not in ST: continue
            i = wi.get(mon(d))
            if i is None: continue
            name = keyf(k)
            M[st][name][i] += v[0]; M['대경지역'][name][i] += v[0]
        res = {}
        for g in G:
            tot = sorted(M[g].items(), key=lambda kv: -sum(kv[1][-52:]))
            keep = dict((n, [round(x) for x in v]) for n, v in tot[:topn] if sum(abs(x) for x in v) > 0)
            etc = [0.0] * NW
            for n, v in tot[topn:]:
                for i, x in enumerate(v): etc[i] += x
            if any(etc): keep['기타'] = [round(x) for x in etc]
            res[g] = keep
        return res
    brd = topmat(B, lambda k: k[2] or '(미지정)', 25)
    cat = topmat(C, lambda k: f'{k[2]}>{k[3]}' if k[3] else k[2], 30)
    # 일별(요일 흐름용)
    d0 = dt.date(2025, 1, 1); ND = (last - d0).days + 1
    DY = {g: {'off': [0] * ND, 'int': [0] * ND} for g in G}
    for (d, st), v in D.items():
        if st not in ST or d < d0: continue
        k = (d - d0).days
        for g in (st, '대경지역'): DY[g]['off'][k] += round(v[0]); DY[g]['int'][k] += round(v[1])
    # 주차 기간별 매출분석·근태 (받은 주만)
    kp = {}
    for p in per:
        s, rows = load_period(p); i = wi.get(s)
        if i is None: continue
        reg = collections.defaultdict(float)
        for st in ST:
            r = rows.get(st)
            if not r: continue
            kp.setdefault(st, {})[str(i)] = {k: round(v) for k, v in r.items()}
            for k, v in r.items(): reg[k] += v
        kp.setdefault('대경지역', {})[str(i)] = {k: round(v) for k, v in reg.items()}
    for p in att:
        for (w, st), h in load_att(p, set(ST)).items():
            i = wi.get(w)
            if i is None or st not in ST: continue
            for g in (st, '대경지역'):
                e = kp.setdefault(g, {}).setdefault(str(i), {}); e['h'] = round(e.get('h', 0) + h, 1)
    for g, byw in kp.items():
        for i, r in byw.items():
            i = int(i)
            if 'cy_off' not in r: continue
            S[g]['off'][i] = r['cy_off']; S[g]['int'][i] = r['cy_int']
            if g == '대경지역': continue
            # 일별 재고통합도 그 주 공식값을 매장매출 비중으로 배분
            ks = [(weeks[i] + dt.timedelta(days=j) - d0).days for j in range(7)]
            ks = [k for k in ks if 0 <= k < ND]; to = sum(DY[g]['off'][k] for k in ks)
            for k in ks: DY[g]['int'][k] = round(r['cy_int'] * (DY[g]['off'][k] / to if to else 1 / len(ks)))
    for k in range(ND): DY['대경지역']['int'][k] = sum(DY[st]['int'][k] for st in ST)
    W = []
    for w in weeks:
        y, m, n, lab = label(w); W.append({'s': w.isoformat(), 'y': y, 'm': m, 'n': n, 'l': lab})
    L['wk'] = {'asof': last.isoformat(), 'weeks': W, 'd0': d0.isoformat(), 's': S, 'cmp': cmp, 'brd': brd, 'cat': cat, 'day': DY, 'kp': kp,
               'note': '주차 = 월~일 · 이름은 목요일이 속한 달 기준 · 전년비 = 364일 전 같은 요일 주(오픈·리뉴얼 달 제외) · 입점객·객수·이익은 회사 기간별 매출분석(전년 같은 날짜 비교) 받은 주만'}
    json.dump(L, open(out, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('주차', NW, '개', W[0]['s'], '~', W[-1]['s'], W[-1]['l'], '· 기간별매출분석 주', sorted(int(k) for k in kp.get('대경지역', {})), '· 판매 마지막 날', last)

if __name__ == '__main__':
    main()
