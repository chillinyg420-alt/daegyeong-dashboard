# -*- coding: utf-8 -*-
"""주간 매출자료 자동 갱신: 받은 엑셀 구분 → 빠진 자료 확인 → 계산 → 검사 → (통과할 때만) 잠가서 저장소에 넣기. 암호를 쓰지 않는다.
사용: python3 -I wk_auto.py <저장소> <엑셀 폴더> <작업 폴더> --month26 <올해 월말 재고.xlsx> --month25 <전년 같은 달 재고.xlsx> [--today YYYY-MM-DD] [--apply]
끝나는 값: 0 통과 · 2 자료가 빠짐 · 3 검사 실패(반영 금지). --apply가 없으면 검사까지만 하고 저장소를 고치지 않는다.
엑셀은 파일 이름과 관계없이 안쪽 제목·기간으로 구분한다. 같은 자료가 여러 개면 나중에 뽑은 것을 쓴다."""
import sys, os, re, json, glob, shutil, hashlib, pickle, argparse, subprocess, collections, datetime as dt
from multiprocessing import Pool
import openpyxl
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import wk_build as wb_, seal
D8 = lambda s: dt.date(int(s[:4]), int(s[4:6]), int(s[6:8]))
KIND = {'sales': '스타일별 판매현황', 'per': '기간별 매출분석', 'att': '근태현황', 'stock': '점별 재고현황', 'wh': '물류 재고현황'}

def sniff(path):
    """→ (종류, 시작일, 끝일, 뽑은 때, 시트 수) / 모르는 파일이면 None"""
    w = openpyxl.load_workbook(path, read_only=True, data_only=True); L = []; n = len(w.sheetnames); sn = w.sheetnames[0].strip()
    for r in w.worksheets[0].iter_rows(max_row=16, values_only=True): L.append(' '.join(str(x) for x in r if x is not None))
    w.close(); T = '\n'.join(L); title = L[0] if L else ''
    m = re.search(r'기간 : (\d{4})-?(\d\d)-?(\d\d) ~ (\d{4})-?(\d\d)-?(\d\d)', T)
    if not m: return None
    g = m.groups(); a, b = D8(''.join(g[:3])), D8(''.join(g[3:]))
    if n == 1 and '판매현황상세' in title and re.fullmatch(r'20\d\d-\d\d', sn):   # 1년치를 달별로 나눈 파일: 시트 이름이 달
        a = dt.date(int(sn[:4]), int(sn[5:]), 1); b = (a + dt.timedelta(days=32)).replace(day=1) - dt.timedelta(days=1)
    p = re.search(r'(\d{4})년 (\d+)월 (\d+)일[\s\S]*?(오전|오후) (\d+)시 (\d+)분 (\d+)초', T); at = (0,)
    if p: x = p.groups(); at = (int(x[0]), int(x[1]), int(x[2]), int(x[4]) % 12 + (12 if x[3] == '오후' else 0), int(x[5]), int(x[6]))
    if '판매현황상세' in title and '대경지역' in T: k = 'sales'
    elif '기간별 매출분석' in title: k = 'year' if n > 1 else 'per'
    elif '근태' in title and '대경지역' in T: k = 'att'
    elif '입출고실적조회' in title: k = 'wh' if '점/창고구분 : 창고' in T else 'stock' if '대경지역' in T else None
    else: k = None
    return k and (k, a, b, at, n)

def stop(code, msgs):
    print(('빠진 자료' if code == 2 else '검사 실패') + ' — 반영하지 않음'); [print(' -', m) for m in msgs]; sys.exit(code)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('repo'); ap.add_argument('src'); ap.add_argument('work'); ap.add_argument('--month26', required=True); ap.add_argument('--month25', required=True)
    ap.add_argument('--today'); ap.add_argument('--apply', action='store_true'); a = ap.parse_args()
    C = json.load(open(os.path.join(HERE, 'config.json'), encoding='utf-8')); MK = json.load(open(os.path.join(a.repo, 'build/yoy_mask.json'), encoding='utf-8')); ST = list(MK['valid'])
    today = dt.date.fromisoformat(a.today) if a.today else (dt.datetime.now(dt.timezone.utc) + dt.timedelta(hours=9)).date()
    last = wb_.mon(today) - dt.timedelta(days=7); first = dt.date.fromisoformat(C['first'])   # last: 방금 끝난 주의 월요일
    mo = {os.path.abspath(a.month26), os.path.abspath(a.month25)}; got = {}; odd = []
    F = [p for p in sorted(glob.glob(os.path.join(a.src, '*.xlsx'))) if os.path.abspath(p) not in mo]
    with Pool() as pool: SN = pool.map(sniff, F)
    for p, s in zip(F, SN):
        if not s: odd.append(os.path.basename(p)); continue
        k, b, e, at, _ = s
        if k == 'sales' and b.day == 1 and (e + dt.timedelta(days=1)).day == 1: k = 'msales'
        elif k in ('sales', 'per', 'att') and (b.weekday() or (e - b).days != 6): odd.append(os.path.basename(p)); continue
        if (k, b) not in got or at > got[(k, b)][0]: got[(k, b)] = (at, p)
    # ── 1. 빠진 자료
    miss = []; w = first; weeks = []
    while w <= last:
        weeks.append(w); nx = w + dt.timedelta(days=7)
        for k in ('sales', 'per', 'att'):
            if (k, w) not in got: miss.append(f'{w:%m/%d}~{w + dt.timedelta(days=6):%m/%d} {KIND[k]}')
        for k in ('stock', 'wh'):
            if (k, nx) not in got: miss.append(f'{nx:%m/%d} {KIND[k]}')
        w = nx
    y, m = 2025, 1
    while (y, m) <= (first.year, first.month):   # 주간 자료가 시작되기 전(2025-01~2026-11)은 월 자료
        if ('msales', dt.date(y, m, 1)) not in got: miss.append(f'{y}-{m:02d} 판매현황상세(월)')
        y, m = (y + 1, 1) if m == 12 else (y, m + 1)
    years = [v[1] for (k, b), v in sorted(got.items(), key=lambda x: x[0][1]) if k == 'year']
    if len(years) < 2: miss.append('연도별 기간별 매출분석(2025·2026)')
    if miss: stop(2, miss)
    # ── 2. 계산
    W = a.work; shutil.rmtree(W, ignore_errors=True); os.makedirs(W + '/c'); env = dict(os.environ, WK_CACHE=W + '/c'); S = []
    for (k, b), (_, p) in sorted(got.items(), key=lambda x: (x[0][0] != 'msales', x[0][1])):
        if k == 'msales' or (k == 'sales' and first <= b <= last):
            q = f"{W}/sales_{b:%y%m}.xlsx" if k == 'msales' else f"{W}/sales_w{b:%y%m%d}.xlsx"; shutil.copy(p, q); S.append(q)
    run = lambda *x: subprocess.run([sys.executable, '-I', *x], env=env, check=True, stdout=subprocess.PIPE, text=True).stdout
    run(HERE + '/parse_sales_daily.py', *S)
    ex = collections.defaultdict(set)   # 전년비에서 빼는 매장·달: 오픈·리뉴얼 목록 + 전년 실적이 없는 달
    for s in ST:
        for k, ok in MK['valid'][s].items():
            if k[:4] == '2026' and not ok: ex[s].add(int(k[5:]))
    for f in years:
        z = openpyxl.load_workbook(f, read_only=True, data_only=True); z.close()
        for sh in z.sheetnames:
            s0, R = wb_.load_period(f, sh)
            if s0 and s0.year == 2026:
                for s in ST:
                    if s in R and not R[s]['py_tot']: ex[s].add(s0.month)
    ex27 = {}   # 전년이 2026년인 달: 그 달에 문을 열었거나(오픈 달까지) 2026년 리뉴얼로 쉰 달
    for s, (op, rn) in MK.get('dates', {}).items():
        ms = [m for m in range(1, 13) if op and op[:4] == '2026' and f'2026-{m:02d}-01' < op] + [m for m in range(1, 13) if rn and rn[:4] == '2026' and f'2026-{m:02d}' <= rn[:7] and not MK['valid'][s].get(f'2026-{m:02d}', True)]
        if ms: ex27[s] = sorted(set(ms))
    json.dump({'meta': {'stores': ST, 'yoyEx27': ex27, 'yoyEx': [[s, '', sorted(ex[s])] for s in ST if ex[s]]}}, open(W + '/base.json', 'w'), ensure_ascii=False)
    P = lambda k: [got[(k, x)][1] for x in weeks]
    print(run(HERE + '/wk_build.py', W + '/c', W + '/base.json', W + '/1.json', '--monthly', *years, '--period', *P('per'), '--att', *P('att')).strip())
    nx = [x + dt.timedelta(days=7) for x in weeks]; arg = lambda k: [f'{x:%y%m%d}={got[(k, x)][1]}' for x in nx]
    run(HERE + '/wk_prod.py', W + '/1.json', W + '/2.json', '--sales', *S, '--stock', *arg('stock'), '--wh', *arg('wh'), '--month', '26=' + a.month26, '25=' + a.month25, '--mlabel', C['mlabel'])
    wk = json.load(open(W + '/2.json', encoding='utf-8'))['wk']
    # ── 3. 검사
    bad = []; N = len(wk['weeks']); end = last + dt.timedelta(days=6)
    if wk['weeks'][-1]['s'] != last.isoformat() or wk['asof'] != end.isoformat(): bad.append(f"마지막 주가 {last} 주가 아님 (자료 {wk['asof']}까지)")
    for w in weeks[-1:]:
        x = pickle.load(open(f"{W}/c/sales_w{w:%y%m%d}.pkl", 'rb')); off = collections.defaultdict(float); ds = {k[0] for k in x['D']}
        for (_, s), v in x['D'].items(): off[s] += v[0]
        _, R = wb_.load_period(got[('per', w)][1]); i = str(N - 1); stk, _ = __import__('wk_prod').load_stock(got[('stock', w + dt.timedelta(days=7))][1], 11); sk = {s for s, _ in stk}
        if len(ds) != 7: bad.append(f'판매 자료가 7일이 아니라 {len(ds)}일')
        for s in ST:
            c = C['closed'].get(s); alive = not c or c >= w.isoformat(); still = not c or c > end.isoformat()
            if alive and (s not in R or off.get(s, 0) <= 0): bad.append(f'{s}: 매출이 없음 (문을 닫았으면 config.json closed에 추가)'); continue
            if s in R and abs(off.get(s, 0) - R[s]['cy_off']) > max(1000, 0.001 * abs(R[s]['cy_off'])): bad.append(f'{s}: 판매현황과 매출분석의 매장매출이 다름')
            if alive and not wk['kp'].get(s, {}).get(i, {}).get('h'): bad.append(f'{s}: 근무시간이 없음')
            if still and s not in sk: bad.append(f'{s}: 재고 자료에 없음')
    for i in range(N):
        t = sum(wk['s'][s]['off'][i] for s in ST)
        if abs(t - wk['s']['대경지역']['off'][i]) > 100: bad.append(f"{wk['weeks'][i]['s']} 주: 대경 합계와 매장 합이 다름"); break
    fp = {w['s']: hashlib.sha256(json.dumps([[wk['s'][s][k][i] for k in ('off', 'qo')] for s in sorted(ST)]).encode()).hexdigest()[:16] for i, w in enumerate(wk['weeks'])}
    fpf = HERE + '/weeks.json'; old = json.load(open(fpf)) if os.path.exists(fpf) else {}
    ch = [k for k in old if fp.get(k) != old[k]]
    if ch: bad.append(f'이미 올린 주의 매출이 달라짐: {", ".join(ch[:5])} 등 {len(ch)}주')
    if bad: stop(3, bad)
    g = wk['s']['대경지역']; r = (g['off'][-1] + g['int'][-1]) / ((g['off'][-2] + g['int'][-2]) or 1) - 1
    if abs(r) >= .4: print(f'참고: 대경 매출이 앞 주보다 크게 바뀜 ({"늘어남" if r > 0 else "줄어듦"}) — 명절·행사 주인지 확인')
    if odd: print('참고: 쓰지 않은 파일', len(odd), '개')
    lab = wk['weeks'][-1]['l']; print(f'검사 통과: {lab} ({last:%m/%d}~{end:%m/%d}) · 매장 {len(ST)}곳 · 주차 {N}개 · 지난 주차 {len(old)}개 변동 없음')
    if not a.apply: return
    # ── 4. 저장소에 넣기
    fn = seal.put(a.repo, 'wk', wk); json.dump(fp, open(fpf, 'w'), indent=0)
    up = os.path.join(a.repo, 'updates.json'); t = open(up, encoding='utf-8').read()
    line = json.dumps({'d': today.isoformat(), 't': 'sales', 'c': '자료', 'a': f'주차 {end.month}/{end.day} · 월 {C["mlabel"]}', 'x': f'{lab}({last.month}/{last.day}~{end.month}/{end.day}) 주차 실적과 상품·재고를 추가했습니다.'}, ensure_ascii=False, separators=(',', ':'))
    if line not in t: t = t.replace('"log": [\n', '"log": [\n  ' + line + ',\n', 1); json.loads(t); open(up, 'w', encoding='utf-8').write(t)
    print('저장소에 넣음', fn)
if __name__ == '__main__': main()
