# -*- coding: utf-8 -*-
"""관리지표 보고서 보기 좋게 다듬기 (2026-12-31, 지역장 확정 모양). newform.build 끝에서 부름.
- 전년비 ▲▼·색, 누계 전년비(금년·전년이 둘 다 있는 달끼리), 기울임 없음, 흰 글씨 이름칸 없음, 분석 칸 높이 맞춤
- 본사로 가는 파일이라 상권 칸의 내부 문구(상권 레이더 메모·기사 미확인)는 지움
- 색을 바꾸면 허브 Code.gs KPI_BAR(제목 칸 색)도 같이 고칠 것
"""
import re,math
from copy import copy
from openpyxl.styles import PatternFill,Font,Alignment,Border,Side
from openpyxl.formatting.rule import CellIsRule,FormulaRule
from openpyxl.utils import get_column_letter as L
F=lambda c:PatternFill('solid',fgColor=c)
NAVY,HEAD,CUR,PREV,TXT,SUB='FF1F3864','FFDCE6F2','FFF3F8FE','FFF2F2F2','FF1A1A1A','FF404040'
UP,DN='FF0B5CAD','FFC00000'
PCT='"▲ "0.0%;"▼ "0.0%;0.0%'; PP='"▲ "0.0%"p";"▼ "0.0%"p";0.0%"p"'
def ft(c,**k):
    f=copy(c.font);d=dict(name='Malgun Gothic',sz=f.sz or 10,b=f.b,i=False,color=f.color);d.update(k);c.font=Font(**d)
def al(c,**k):
    a=copy(c.alignment)
    for x,v in k.items(): setattr(a,x,v)
    c.alignment=a
def yoy(s,rg,fmt=PCT):
    for r in s[rg]:
        for c in r:
            if type(c).__name__=='MergedCell': continue
            c.number_format=fmt;ft(c,b=True,color=TXT);al(c,horizontal='center')
    a=rg.split(':')[0]
    # 화면에 0.0%로 보이는 값은 색을 넣지 않음
    s.conditional_formatting.add(rg,FormulaRule(formula=[f'AND(ISNUMBER({a}),{a}>=0.0005)'],font=Font(color=UP,b=True)))
    s.conditional_formatting.add(rg,FormulaRule(formula=[f'AND(ISNUMBER({a}),{a}<=-0.0005)'],font=Font(color=DN,b=True)))
def lines(t,w):
    n=0
    for l in str(t or '').rstrip().split('\n'):
        u=sum(2 if ord(ch)>0x2000 else 1.05 for ch in l);n+=max(1,math.ceil(u/w))
    return n
def clean(t):
    out=[]
    for l in str(t or '').split('\n'):
        l=re.sub(r'\s*※\s*(상권 레이더|\d+월 작성 내용 유지).*$','',l)
        l=re.sub(r'\s*—\s*상권 레이더[^\n]*$','',l)
        if re.search(r'기사 미확인\s*$',l):   # 다른 내용이 앞에 있으면 꼬리만, 그 말뿐이면 줄째로
            m=re.search(r'(,\s*|\s—\s)[^,—]*기사 미확인\s*$',l); l=l[:m.start()] if m else ''
        if l.strip() and l.strip()!='▪': out.append(l.rstrip())
    return '\n'.join(out)
def polish(s):
    s['H41']=clean(s['H41'].value)
    for r in s['A1:T46']:
        for c in r:
            if c.fill.fgColor.rgb=='FF595959': c.fill=F(HEAD);ft(c,color=NAVY,b=True)
            elif c.fill.fgColor.rgb=='FFE4E4E4': c.fill=F(PREV);ft(c,color=SUB)
            elif c.fill.fgColor.rgb=='FFD6E4F7' and c.row>4: c.fill=F(CUR);ft(c)
            elif c.value is not None or c.font.i: ft(c)
            if c.value=='전년比': c.value='전년비'
    # 전년·전년비 이름칸: 흰 글씨 → 진한 글씨
    for a in('G8','A14','A16','A18','A22'): s[a].fill=F(PREV);ft(s[a],color=SUB,b=True)
    for a in('G9','A23'): s[a].fill=F('FFFFFFFF');ft(s[a],color=TXT,b=True)
    for r in s['A9:F9']:
        for c in r:c.fill=F('FFFFFFFF')
    for rg in('G9:T9','A23:T23'):
        for r in s[rg]:
            for c in r:c.fill=F('FFFFFFFF')
    for a in('H9','J9','L9','O9','R9'): yoy(s,f'{a}:{a}')
    for a in('M9','N9','Q9'): yoy(s,f'{a}:{a}',PP)
    for a in('H','J','L','O','R'):
        r='R' ;s[f'{a}9']=f'=IFERROR({a}7/{a}8-1,"-")'
    for c in 'HJLMNOQR':
        for r in(7,8): al(s[f'{c}{r}'],horizontal='center')
    yoy(s,'D23:N23')
    # 월별 표 + 누계 전년비
    peer=0
    for g in(13,15,17):
        p=g+1;nm=str(s[f'A{g}'].value)
        s[f'P{g}']=f'=IF(SUM(D{g}:O{g})=0,"-",SUM(D{g}:O{g}))'
        s[f'P{p}']=f'=IF(SUMIFS(D{p}:O{p},D{g}:O{g},">0")=0,"-",SUMIFS(D{p}:O{p},D{g}:O{g},">0"))'
        s.unmerge_cells(f'R{g}:T{g}');s.unmerge_cells(f'R{p}:T{p}')
        s[f'R{p}']=None;s.merge_cells(f'R{g}:T{p}')
        # 금년·전년 실적이 둘 다 있는 달끼리만 비교
        s[f'R{g}']=f'=IFERROR(SUMIFS(D{g}:O{g},D{p}:O{p},">0")/SUMIFS(D{p}:O{p},D{g}:O{g},">0")-1,"-")'
        yoy(s,f'R{g}:R{g}');ft(s[f'R{g}'],sz=14,b=True,color=TXT);s[f'R{g}'].fill=F('FFFFFFFF');al(s[f'R{g}'],vertical='center')
        if nm.startswith('동업계 있을'):
            peer+=1
            for r,x in((g,'금년'),(p,'전년')):
                s[f'A{r}']=f'동업계 (있으면 작성) {x}';s[f'A{r}'].fill=F('FFFFFFFF');ft(s[f'A{r}'],color='FF6B6B6B',b=False)
    s['A14']='자사 전년';s['P12']='연누계';s['R12']='누계 전년비 (같은 달끼리)'
    yoy(s,'F26:F31');yoy(s,'M26:M31')
    # 큰 숫자 아래 줄
    m=re.match(r'(누계\(.*?\)) ([\d,]+)원 · (누계 달성률 .*)',str(s['H4'].value or ''))
    if m: s['H4']=f"{m[1]} {int(int(m[2].replace(',',''))/1000):,}천원 · {m[3]}"
    s['N4']='=IF(ISNUMBER(R13),"누계 매장매출 전년비 "&IF(R13>=0,"▲ ","▼ ")&TEXT(ABS(R13),"0.0%"),"")'
    # 식으로 바꿔도 지금 글자와 똑같을 때만 바꿈 (천원 버림 때문에 0.1%p 달라지는 매장은 글자 그대로 둠)
    h7,h8,j7,l7=(s[a].value for a in('H7','H8','J7','L7')); T=lambda x:f'{x:,}천원'
    if s['A3'].value==T(h7): s['A3']='=TEXT(H7,"#,##0")&"천원"'   # 실적을 고치면 맨 위 큰 숫자도 같이 바뀜
    m=re.match(r'매장 [\d,]+천원 · 재고통합 [\d,]+천원(.*)$',str(s['A4'].value or ''))
    if m and str(s['A4'].value).startswith(f'매장 {T(j7)} · 재고통합 {T(l7)}'): s['A4']='="매장 "&TEXT(J7,"#,##0")&"천원 · 재고통합 "&TEXT(L7,"#,##0")&"천원'+m[1]+'"'
    n3=str(s['N3'].value or ''); same=h8 and n3==f'{"▲" if h7>=h8 else "▼"} {abs(h7/h8-1)*100:.1f}%'
    if n3[:1] in('▲','▼') and not same: ft(s['N3'],color=UP if n3[0]=='▲' else DN)
    if same: s['N3']='=IFERROR(H7/H8-1,"-")';s['N3'].number_format=PCT;ft(s['N3'],color=TXT);s.conditional_formatting.add('N3',FormulaRule(formula=['AND(ISNUMBER(N3),N3>=0.0005)'],font=Font(color=UP,b=True)));s.conditional_formatting.add('N3',FormulaRule(formula=['AND(ISNUMBER(N3),N3<=-0.0005)'],font=Font(color=DN,b=True)))
    for a in('A4','H4','N4'): ft(s[a],sz=11,b=True,color=TXT);al(s[a],horizontal='center',vertical='center')
    s.row_dimensions[4].height=19
    if str(s['N3'].value).startswith('제외'): ft(s['N3'],sz=18,b=True,color=SUB)
    if '정상' in str(s['A10'].value):
        s['A10']='✔ 신호: 정상';ft(s['A10'],color=UP)
    for a in('C%d'%r for r in range(34,39)): al(s[a],wrap_text=False,shrink_to_fit=True)
    for r in range(34,39):
        for a in('B','L','M'): al(s[f'{a}{r}'],wrap_text=False,shrink_to_fit=True)
    ft(s['A46'],sz=9,color=SUB)
    # 분석 칸: 글이 잘리지 않게 높이 맞춤
    cw=lambda a,b:sum((s.column_dimensions[L(i)].width if L(i) in s.column_dimensions else 10.4) for i in range(a,b+1))
    n=max(lines(s['A41'].value,cw(1,7)*1.02),lines(s['H41'].value,cw(8,14)*1.02),lines(s['O41'].value,cw(15,20)*1.02))
    for r in range(41,46): s.row_dimensions[r].height=max(24.75,(n*15.5+8)/5)
    for a in('A41','H41','O41'): ft(s[a],sz=10,color=TXT);al(s[a],wrap_text=True,vertical='top',indent=0)
    s.print_area='A1:T46';s.page_setup.fitToWidth=1;s.page_setup.fitToHeight=1
    for r in range(47,s.max_row+1):
        if r in s.row_dimensions: del s.row_dimensions[r]
