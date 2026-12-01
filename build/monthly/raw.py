# 원본(월별 분할) 읽기 → pickle 캐시
import openpyxl, pickle, os, collections, datetime as dt, sys
SRC = '/tmp/claude-0/-home-claude/8061a408-6f71-550b-86a2-3e754e2d42b9/scratchpad/src11/'
def cache(name, fn):
    p = SRC + name + '.pkl'
    if os.path.exists(p): return pickle.load(open(p, 'rb'))
    v = fn(); pickle.dump(v, open(p, 'wb')); return v

def sales(ym):
    def f():
        ws = openpyxl.load_workbook(SRC + f'sales_{ym}.xlsx', read_only=True, data_only=True).worksheets[0]
        agg = collections.defaultdict(lambda: [0, 0, 0, 0]); meta = {}; daily = collections.defaultdict(int)
        aggc = collections.defaultdict(lambda: [0, 0, 0, 0]); last = {}; damt = collections.defaultdict(float)
        for r in ws.iter_rows(min_row=19, values_only=True):
            if not r or r[8] is None or r[3] is None: continue
            d = r[1]
            if not isinstance(d, dt.datetime):
                try: d = dt.datetime.strptime(str(d)[:10], '%Y-%m-%d')
                except Exception: continue
            st, s = str(r[8]).strip(), str(r[3]).strip()
            a = agg[(s, st)]; a[0] += r[16] or 0; a[1] += r[17] or 0; a[2] += r[18] or 0; a[3] += r[19] or 0
            c = aggc[(s, st, r[4], r[5], r[6])]; c[0] += r[16] or 0; c[1] += r[17] or 0; c[2] += r[18] or 0; c[3] += r[19] or 0
            last[st] = (r[4], r[5], r[6], r[7])
            if st not in meta: meta[st] = [r[7], r[4], r[5], r[6], r[10], r[14] or 0, r[11]]
            daily[(d.date(), s, st)] += r[16] or 0   # 매장 판매수량(재고주수 기준)
            damt[(d.date(), s)] += r[17] or 0
        return {'agg': dict(agg), 'aggc': dict(aggc), 'last': last, 'meta': meta, 'daily': dict(daily), 'damt': dict(damt)}
    return cache(f'sales_{ym}', f)

def stock(ym):
    def f():
        ws = openpyxl.load_workbook(SRC + f'stock_{ym}.xlsx', read_only=True, data_only=True).worksheets[0]
        S = collections.defaultdict(int); B = {}
        for r in ws.iter_rows(min_row=18, values_only=True):
            if not r or r[1] is None or r[6] is None: continue
            try: q = int(r[14] or 0)
            except Exception: continue
            k = (str(r[1]).strip(), str(r[6]).strip()); S[k] += q; B.setdefault(k[1], r[4])
        return {'q': dict(S), 'brand': B}
    return cache(f'stock_{ym}', f)

def ej(ym):
    def f():
        ws = openpyxl.load_workbook(SRC + f'ej_{ym}.xlsx', read_only=True, data_only=True).worksheets[0]
        tx = {}; cur = [None, None, None, None]
        for r in ws.iter_rows(min_row=18, values_only=True):
            if not r: continue
            if r[1]: cur[0] = str(r[1]).strip()
            if r[2]: cur[1] = r[2]
            if r[3]: cur[2] = r[3]
            if r[4]: cur[3] = r[4]
            key = (cur[0], cur[1], cur[2], r[5])
            if key in tx: continue
            tx[key] = (r[6], r[7], cur[3] if r[4] is None else r[4], r[9] or 0, r[4] is not None)
        return tx
    return cache(f'ej_{ym}', f)

def period(month):
    """기간별 매출분석(2026) 월 시트 → 점별 원값"""
    def f():
        ws = openpyxl.load_workbook(SRC + 'period2026.xlsx', read_only=True, data_only=True)[f'{month}월']
        out = {}
        for r in ws.iter_rows(min_row=15, values_only=True):
            if not r or not isinstance(r[2], str) or len(r) < 57: continue
            v = lambda i: (r[i] or 0)
            out[r[2].strip()] = dict(target=v(4), cy_off=v(5), cy_int=v(10), cy_tot=v(14), py_off=v(16), py_int=v(21), py_tot=v(25),
                cy_norm=v(27), cy_real=v(28), cy_prof=v(30), cy_disc=v(31), cy_pr=v(32), py_norm=v(33), py_real=v(34), py_prof=v(36), py_disc=v(37), py_pr=v(38),
                cy_buy=v(39), cy_ibuy=v(40), cy_cnt=v(41), cy_vis=v(42), py_buy=v(48), py_ibuy=v(49), py_cnt=v(50), py_vis=v(51),
                cy_cvp=v(43), cy_atvp=v(44), cy_rel=v(47), py_cvp=v(52), py_atvp=v(53), py_rel=v(56))
        return out
    return cache(f'period_{month}', f)

def att(year):
    """근태: (월, 점) → [근무인시, 근무인일] · 타매장 지원은 지원매장 기준, 22개점 밖 지원 제외, 지역장 제외"""
    def f():
        import json
        ST = json.load(open('/tmp/claude-0/-home-claude/8061a408-6f71-550b-86a2-3e754e2d42b9/scratchpad/live_data.json', encoding='utf-8'))['meta']['stores']
        ws = openpyxl.load_workbook(SRC + f'att{year}.xlsx', read_only=True, data_only=True).worksheets[0]
        H = collections.defaultdict(lambda: [0.0, 0, set()])
        def hrs(x):
            if x is None: return 0
            if isinstance(x, dt.time): return x.hour + x.minute / 60
            if isinstance(x, str) and ':' in x:
                h, m = x.split(':')[:2]; return int(h) + int(m) / 60
            return 0
        for r in ws.iter_rows(min_row=16, values_only=True):
            if not r or len(r) < 21 or not isinstance(r[1], dt.datetime): continue
            if r[5] == '지역장': continue
            v = hrs(r[12])
            if v <= 0: continue
            st = str(r[4]).strip()
            if r[20]:
                if str(r[20]).strip() in ST: st = str(r[20]).strip()
                else: continue
            a = H[(r[1].month, st)]; a[0] += v; a[1] += 1; a[2].add(r[1].day)
        return {k: [v[0], v[1], len(v[2])] for k, v in H.items()}
    return cache(f'att{year}', f)
