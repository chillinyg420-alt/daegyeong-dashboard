# -*- coding: utf-8 -*-
"""연간 전망용 전년 12월 실적합계(meta.py12) 추가 — 매출자료 요약 숨김 시트 '_요약'의 '전년 12월' 블록에서 읽음
사용: python3 enrich_py12.py 입력.json 출력.json  (blocks.H 가 매출자료 요약 숨김 시트를 읽어 둔 상태여야 함)"""
import sys, json, blocks
def main(src, out, label='2025년 12월'):
    v = blocks.H['_요약']; i = next(i for i, r in enumerate(v) if r and len(r) > 1 and r[1] == label)
    py12 = {}
    for r in v[i + 3:i + 30]:
        if not r or len(r) < 2 or r[1] is None: break
        py12[r[1]] = (r[2] if len(r) > 2 else 0) or 0
    D = json.load(open(src, encoding='utf-8')); st = D['meta']['stores']
    D['meta']['py12'] = {s: py12.get(s, 0) for s in st + ['대경지역']}
    json.dump(D, open(out, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
if __name__ == '__main__': main(*sys.argv[1:3])
