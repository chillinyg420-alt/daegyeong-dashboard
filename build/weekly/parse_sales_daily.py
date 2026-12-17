# 판매현황상세(월별·주차별 공통 양식) → 날짜별 매장·브랜드·분류 집계 (pickle)
# 사용: WK_CACHE=<캐시 폴더> python3 -I parse_sales_daily.py <판매상세.xlsx ...>   (파일 이름: sales_YYMM.xlsx 월별 / sales_wN.xlsx 주차별)
import openpyxl, pickle, sys, os, collections, datetime as dt
from multiprocessing import Pool
def parse(path):
    out = os.path.join(os.environ.get('WK_CACHE', 'cache'), os.path.basename(path)).replace('.xlsx', '.pkl')
    if os.path.exists(out): return out
    ws = openpyxl.load_workbook(path, read_only=True, data_only=True).worksheets[0]
    D = collections.defaultdict(lambda: [0.0]*6); B = collections.defaultdict(lambda: [0.0, 0.0]); C = collections.defaultdict(lambda: [0.0, 0.0])
    n = 0
    for r in ws.iter_rows(min_row=19, values_only=True):
        if not r or len(r) < 22 or r[3] is None: continue
        d = r[1]
        if not isinstance(d, dt.datetime):
            try: d = dt.datetime.strptime(str(d)[:10], '%Y-%m-%d')
            except Exception: continue
        d = d.date(); st = str(r[3]).strip(); f = lambda i: float(r[i] or 0)
        a = D[(d, st)]; a[0] += f(17); a[1] += f(19); a[2] += f(16); a[3] += f(18); a[4] += f(15); a[5] += f(22)
        tot = f(17) + f(19); q = f(16) + f(18)
        b = B[(d, st, str(r[7] or '').strip())]; b[0] += tot; b[1] += q
        c = C[(d, st, str(r[4] or '').strip(), str(r[5] or '').strip())]; c[0] += tot; c[1] += q
        n += 1
    pickle.dump({'D': dict(D), 'B': dict(B), 'C': dict(C), 'rows': n}, open(out, 'wb'))
    return out
if __name__ == '__main__':
    with Pool(2) as p:
        for o in p.imap_unordered(parse, sys.argv[1:]): print('done', o, flush=True)
