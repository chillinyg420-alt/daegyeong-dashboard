# -*- coding: utf-8 -*-
"""11월 중 GS 입고 GSA SPORTS 신규 상품(기존 261102 리스트에 없는 스타일·컬러) → 11월부터 SPORTS로 반영"""
import copy, pickle, collections
import openpyxl
SP='/tmp/claude-0/-home-claude/8061a408-6f71-550b-86a2-3e754e2d42b9/scratchpad/'
W=SP+'gsa/2611_GS_SPORTS_work.xlsx'
L=set()
for r in openpyxl.load_workbook(SP+'gsa/261102SPORTS_상품리스트_축소본.xlsx',read_only=True).worksheets[0].iter_rows(min_row=2,values_only=True):
    if r[0]: L.add(str(r[0]).strip()+str(r[2] or '').strip())
A=[r for r in openpyxl.load_workbook(SP+'gsa/in12/add.xlsx',read_only=True).worksheets[0].iter_rows(min_row=3,values_only=True) if r[3]]
D=pickle.load(open(SP+'gsa/gs11.pkl','rb'))
cls={}
for n in D['C2']+D['P2']: cls.setdefault(n[33],(n[4],n[5],n[6]))
NEW=collections.OrderedDict()
for r in A:
    k=str(r[3]).strip()+str(r[4] or '').strip()
    if k not in L and k not in NEW:
        big,mid,sm=cls.get(k,('신발','SPORTS SHOES','RUNNING'))   # 판매 이력 없는 상품은 상품명 기준 러닝화
        NEW[k]=dict(st=str(r[3]).strip(),col=str(r[4]).strip(),br=r[1],nm=r[2].strip(),big=big,mid=mid,sm=sm)
wb=openpyxl.load_workbook(W)
Ls=wb['ABC-MART SPORTS 상품 LIST']
last=max(r for r in range(5,Ls.max_row+1) if Ls.cell(r,7).value)
for i,(k,v) in enumerate(NEW.items()):
    r=last+1+i
    for c in range(1,14): Ls.cell(r,c)._style=copy.copy(Ls.cell(last,c)._style)
    for c,x in enumerate([k,v['big'],v['mid'],v['sm'],v['br'],v['nm'],v['st'],v['col']],1): Ls.cell(r,c).value=x
    for c in range(9,14):
        Ls.cell(r,c).value=Ls.cell(last,c).value.replace(f'{last}',f'{r}') if False else None
    from openpyxl.formula.translate import Translator
    for c in range(9,14):
        Ls.cell(r,c).value=Translator(Ls.cell(last,c).value,origin=f'{openpyxl.utils.get_column_letter(c)}{last}').translate_formula(f'{openpyxl.utils.get_column_letter(c)}{r}')
    Ls.cell(r,14).value='11월 입고 추가(11월~ 적용)'
    v['row']=r
end=last+len(NEW)
for c in range(10,14): Ls.cell(1,c).value=f'=SUM({openpyxl.utils.get_column_letter(c)}5:{openpyxl.utils.get_column_letter(c)}{end})'
Ls['E2']='ABC Sports 상품 리스트 (261102 + 11월 GS 입고 신규 8개)'
ws=wb['GS 대구동성로중앙점 금년 판매내역']; hit=0
for r in range(19,ws.max_row+1):
    k=ws.cell(r,34).value; d=ws.cell(r,2).value
    if k in NEW and d and d.month>=11:
        v=NEW[k]
        for c,x in zip(range(35,41),[v['row'],v['big'],v['br'],1,v['mid'],v['sm']]): ws.cell(r,c).value=x
        hit+=1
wb.save(W)
pickle.dump(NEW,open(SP+'gsa/gs11_new.pkl','wb'))
print('new',len(NEW),'rows hit',hit)
for k,v in NEW.items(): print(v['br'],v['st'],v['col'],v['nm'],v['big'],v['mid'],v['sm'])
