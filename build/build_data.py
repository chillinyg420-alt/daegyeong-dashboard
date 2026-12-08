import json, pickle, os, base64, re, collections, sys
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
B = '/tmp/claude-0/-home-claude/8061a408-6f71-550b-86a2-3e754e2d42b9/scratchpad/'
D = json.load(open(B + 'live_data.json', encoding='utf-8'))
M = pickle.load(open(B + 'shoecard.pkl', 'rb'))

# ---------- 베스트상품: 스타일 마스터(브랜드·대/중/소분류·가격)
rows = D['bun']['rows']
sm2 = collections.defaultdict(list); mid2big = {}
buf = []
for b, m, s in rows:            # 소분류 행들 → 중분류 합계행 → 대분류 합계행 순서
    if b and b != '합계' and m is None:
        for mm in buf: mid2big[mm] = b
        buf = []
    elif m and s is None: buf.append(m)
    if b and m and s:           # 첫 행 형태 ['신발','BUSINESS SHOES','BUSINESS CASUAL']
        pass
for b, m, s in rows:
    if m and s: sm2[s].append(m)
SPORT = {'NIKE', 'ADIDAS', 'NEW BALANCE', 'PUMA', 'FILA', 'ASICS', 'SKECHERS', 'REEBOK', 'MIZUNO', 'HOKA', 'SALOMON', 'UNDER ARMOUR', 'ON', 'SAUCONY', 'BROOKS', 'LE COQ SPORTIF', 'DESCENTE', 'KSWISS', 'K-SWISS', 'PROSPECS'}
def resolve(style, brand, name, sm):
    c = sm2.get(sm, [])
    if len(c) == 1: return c[0], False
    if not c: return '기타', True
    n = (name or '').upper()
    if re.search(r'\b(KIDS|JR|JUNIOR|INFANT|TODDLER)\b|\(PS\)|\(TD\)|\(GS\)| PS$| TD$', n) and 'KIDS' in c: return 'KIDS', True
    if brand in SPORT and 'SPORTS SHOES' in c: return 'SPORTS SHOES', True
    if re.match(r'^(W |WMNS|WOMEN)', n) and 'LADIESSHOES' in c: return 'LADIESSHOES', True
    if 'LEATHER CASUAL' in c: return 'LEATHER CASUAL', True
    return c[0], True
A = D['adv']['months']
styles = {}
for m in A:
    for g, bl in A[m]['best'].items():
        for r in bl: styles.setdefault(r[1], (r[0], r[2]))
ST = {}
for s, (brand, name) in styles.items():
    c = M.get(s)
    sm = c['sm'] if c else '기타'
    mid, est = resolve(s, brand, name, sm)
    big = mid2big.get(mid, '기타')
    ST[s] = [brand, name, big, mid, sm, int(c['price'] or 0) if c else 0, int(c['sale'] or 0) if c else 0, 1 if est else 0, sorted(c['colors'])[:4] if c else []]
import calendar
SP = pickle.load(open(B + 'sales26b.pkl', 'rb')); SK = pickle.load(open(B + 'stock26b.pkl', 'rb'))
agg = {k: v for k, v in SP['agg'].items() if k[1] in set(D['meta']['stores'])}; mast = SP['mast']
import datetime as _dt
DQ = pickle.load(open(B + 'daily26.pkl', 'rb'))
Q4 = collections.defaultdict(int)
for (d, s, st), q in DQ.items():
    if s not in set(D['meta']['stores']): continue
    for m in range(1, 11):
        e = _dt.date(2026, m, calendar.monthrange(2026, m)[1])
        if e - _dt.timedelta(days=27) <= d <= e: Q4[(m, s, st)] += q
LIVE10 = {g: {r[1]: (int(r[5]), r[6]) for r in A['10월']['best'].get(g, [])} for g in ['대경지역'] + D['meta']['stores']}
def rows_for(months, g, topn, sm):
    acc = collections.defaultdict(lambda: [0, 0, 0])
    for (m, store, st), v in agg.items():
        if m in months and (g == '대경지역' or store == g):
            a = acc[st]; a[0] += v[0]; a[1] += v[1]
            if m == sm: a[2] += v[2]
    ordered = [x for x in sorted(acc.items(), key=lambda x: -x[1][1]) if x[1][1] > 0]
    keep = set(st for st, _ in ordered[:topn])
    cat = lambda st: (mast.get(st) or ['', '기타', '기타', '기타'])[1:4]
    lim = (20, 10, 5) if g == '대경지역' else (8, 5, 3)   # 대분류·중분류·소분류별 상위
    for lv, n in enumerate(lim):
        cnt = collections.Counter()
        for st, _ in ordered:
            k = tuple(cat(st)[:lv + 1])
            if cnt[k] < n: cnt[k] += 1; keep.add(st)
    out = []
    for rk, (st, (q, sl, qt)) in enumerate(ordered, 1):
        if st not in keep: continue
        stock = sum(SK.get((sm, s, st), 0) for s in D['meta']['stores']) if g == '대경지역' else SK.get((sm, g, st), 0)
        q4 = sum(Q4.get((sm, s, st), 0) for s in D['meta']['stores']) if g == '대경지역' else Q4.get((sm, g, st), 0)
        w = round(stock / (q4 / 4), 1) if q4 > 0 else None
        out.append([st, int(q), int(sl), stock, w, rk])
    return out
PM = {}; used = set()
G = ['대경지역'] + D['meta']['stores']
for m in range(1, 11):
    PM[f'{m}월'] = {g: rows_for([m], g, 150 if g == '대경지역' else 40, m) for g in G}
ytd = [p for p in D['meta']['periods'] if p.startswith('누계')][0]
PM[ytd] = {g: rows_for(list(range(1, 11)), g, 300 if g == '대경지역' else 60, 10) for g in G}
for p in PM:
    for g in PM[p]:
        for r in PM[p][g]: used.add(r[0])
ST2 = {}
for st in used:
    c = M.get(st); mm = mast.get(st)
    if mm: brand, big, mid, sm, name = mm[0], mm[1] or '기타', mm[2] or '기타', mm[3] or '기타', mm[4]; est = 0
    else: brand, name, big, mid, sm, est = ST[st][0], ST[st][1], ST[st][2], ST[st][3], ST[st][4], ST[st][7]
    ST2[st] = [brand, name, big, mid, sm, int(c['price'] or 0) if c else 0, est]
IMG = json.load(open(B + 'img_map.json', encoding='utf-8'))
D['prod'] = {'st': ST2, 'm': PM, 'img': {k: v for k, v in IMG.items() if k in ST2}, 'noimg': [k for k in ST2 if k not in IMG], 'imgBase': 'https://image.a-rt.com/', 'imgAsof': '2026-11-15', 'full': '1~10월', 'top10': [], 'stockTo': '10월', 'nAll': {p: {g: 0 for g in G} for p in PM}, 'src': '스타일별 판매현황상세(1~10월) · 스타일 재고현황(1~10월 말)'}
print('img', len(D['prod']['img']), 'prod styles', len(ST2), 'rows', sum(len(x) for p in PM.values() for x in p.values()))
t = sum(r[2] for r in rows_for([10], '대경지역', 99999, 10)); print('10월 check', t, D['kpi']['10월']['대경지역']['cy_off']); t = sum(r[2] for r in rows_for([9], '대경지역', 99999, 9)); print('9월 check', t, D['kpi']['9월']['대경지역']['cy_off'])
# ---------- 상권: 2026-12-08부터 이 빌드에서 만들지 않는다.
# 상권 레이더는 공개 파일 d/area.json(매주 일요일 07:23 KST 예약 작업이 갱신)에 있고, 화면이 로그인 후 받아 S.D.area를 덮어쓴다.
# 암호화 자료의 area는 받기 실패 때만 쓰는 예비본 — 여기서는 저장소의 최신 d/area.json을 그대로 복사해 둔다(매출 수치는 넣지 않음).
AREA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'd', 'area.json')
if os.path.exists(AREA):
    D['area'] = json.load(open(AREA, encoding='utf-8'))
    D['meta']['note'] = D['meta']['note'] + ' · 상권=' + D['area']['asof'] + ' 기준'
    allst = set(D['meta']['stores']); cov = [s for c in D['area']['clusters'] for s in c['stores']]
    assert set(cov) == allst and len(cov) == 22, (allst - set(cov), set(cov) - allst)
json.dump(D, open(B + 'dash_data_v5.json', 'w', encoding='utf-8'), ensure_ascii=False)
pw = open('/mnt/user-data/outputs/대시보드_접속암호.txt', encoding='utf-8').readline().strip()
salt = os.urandom(16); iv = os.urandom(12); it = 200000
k = PBKDF2HMAC(hashes.SHA256(), 32, salt, it).derive(pw.encode())
ct = AESGCM(k).encrypt(iv, json.dumps(D, ensure_ascii=False, separators=(',', ':')).encode(), None)
b = lambda x: base64.b64encode(x).decode()
os.makedirs(B + 'docs', exist_ok=True)
json.dump({"v": 1, "iter": it, "salt": b(salt), "iv": b(iv), "data": b(ct)}, open(B + 'docs/data.enc.json', 'w'))
print('enc MB', os.path.getsize(B + 'docs/data.enc.json') / 1e6)
