# -*- coding: utf-8 -*-
"""동업계 매출(전국 3사 월별 매장 순위 시트) → 대시보드 peer 자료.
사용: python3 peer_build.py <동업계.xlsx> <대시보드자료.json> [연도=2026]
- 시트명 'YY_M' (예: 26_11). 각 시트 1행=브랜드(폴더/S마켓/슈마커…), 2행=머리글.
- 브랜드 블록마다 '매장명' 열을 찾고, 합계 열은 머리글 '합계'·'총매출'·'매출'·'N년 N월' 순으로 고른다(시트마다 위치가 다름).
- 매핑은 peer_map.json. 금년 cy[월-1], 전년 py[월-1]. 자료 없는 달은 null(=미수령 → 비교 제외).
"""
import sys, os, re, json
import openpyxl

HERE = os.path.dirname(os.path.abspath(__file__))


def total_col(hdr, sc, end):
    cand = [(j, str(hdr[j] or '').strip()) for j in range(sc + 1, end)]
    for pat in (r'합계', r'총매출', r'^매출$', r'\d{4}년\s*\d{1,2}월'):
        for j, h in cand:
            if re.search(pat, h):
                return j
    return sc + 1


def parse(path):
    wb = openpyxl.load_workbook(path, data_only=True, read_only=True)
    out = {}
    for t in wb.sheetnames:
        m = re.fullmatch(r'(\d\d)_(\d{1,2})', t.strip())
        if not m:
            continue
        rows = list(wb[t].iter_rows(values_only=True))
        if len(rows) < 3:
            continue
        brands, hdr = rows[0], rows[1]
        starts = [(j, b.strip()) for j, b in enumerate(brands) if isinstance(b, str) and b.strip()]
        for bi, (j0, b) in enumerate(starts):
            j1 = starts[bi + 1][0] if bi + 1 < len(starts) else len(hdr)
            sc = next((j for j in range(j0, j1) if str(hdr[j] or '').strip() == '매장명'), None)
            if sc is None:
                continue
            vc = total_col(hdr, sc, j1)
            for r in rows[2:]:
                if sc >= len(r) or not isinstance(r[sc], str) or not r[sc].strip():
                    continue
                try:
                    v = float(r[vc])
                except (TypeError, ValueError, IndexError):
                    continue
                out.setdefault(b, {}).setdefault(r[sc].strip(), {})[(2000 + int(m.group(1)), int(m.group(2)))] = v
    return out


def label(brand, name):
    return f"{brand} {re.sub(r'\(직\)$', '', name).strip()}"


def build(path, year=2026):
    src = parse(path)
    mp = json.load(open(os.path.join(HERE, 'peer_map.json'), encoding='utf-8'))
    peer, last, miss = {}, 0, []
    for ym in [k for b in src.values() for s in b.values() for k in s]:
        if ym[0] == year:
            last = max(last, ym[1])
    for store, lst in mp.items():
        if store.startswith('_'):
            continue
        rows = []
        for brand, name in lst:
            s = src.get(brand, {}).get(name)
            if s is None:
                miss.append(f'{store} ← {brand} {name}')
                continue
            rows.append({'n': label(brand, name), 'b': brand,
                         'cy': [s.get((year, i)) for i in range(1, 13)],
                         'py': [s.get((year - 1, i)) for i in range(1, 13)]})
        if rows:
            peer[store] = rows
    info = {'asof': last, 'src': os.path.basename(path), 'brands': sorted(src.keys()),
            'note': '동업계 자료는 수령 시점이 일정하지 않음 — 자료 있는 달끼리만 비교'}
    return peer, info, miss


if __name__ == '__main__':
    xl, js = sys.argv[1], sys.argv[2]
    yr = int(sys.argv[3]) if len(sys.argv) > 3 else 2026
    peer, info, miss = build(xl, yr)
    D = json.load(open(js, encoding='utf-8'))
    D['peer'] = peer
    D['meta']['peer'] = info
    json.dump(D, open(js, 'w', encoding='utf-8'), ensure_ascii=False)
    print('동업계 반영:', len(peer), '매장 · 자료', info['asof'], '월까지')
    for x in miss:
        print('  ! 원본에 없음:', x)
