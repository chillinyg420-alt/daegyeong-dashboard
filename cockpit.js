// ===== 경영 콕핏(2026-12 개편): ① 결과 · ② 원인 · ③ 매장 · ④ 상품·재고 · ⑤ 할 일 =====
// app.js 뒤에 로드. 기존 화면(VIEWS)은 그대로 두고 새 화면 2개(cock·why)와 탭 구조·편의 기능을 더한다.
(function(){
S.unit=(()=>{try{return localStorage.getItem('dg_unit')||'억'}catch(e){return '억'}})();
S.hm=S.hm||'ach';
const ST=()=>S.D.meta.stores;
const SN=s=>s==='대경지역'?'지역 전체':s.replace(/대구|점$/g,'').replace(/\s+/g,' ').trim();
const fU=v=>{if(v==null||isNaN(v))return '-';const u=S.unit;if(u==='억')return (v/1e8).toFixed(Math.abs(v)>=1e10?1:2)+'억';if(u==='만')return Math.round(v/1e4).toLocaleString('ko-KR')+'만';return Math.round(v).toLocaleString('ko-KR')};
const fUs=v=>v==null?'-':`<span class="${v<0?'neg':'pos'}">${v>=0?'+':''}${fU(v)}</span>`;
const pc=v=>v==null||isNaN(v)?'-':(v*100).toFixed(1)+'%';
const pcs=v=>v==null||isNaN(v)?'-':`<span class="${v<0?'neg':'pos'}">${v>=10?'+1,000%↑':(v>=0?'+':'')+(v*100).toFixed(1)+'%'}</span>`;
const isY=p=>p.startsWith('누계');
const MS=()=>MONTHS().map(m=>m+'월');
// 매장·기간 핵심 수치 (전년비 = 전년 실적이 있는 매장·월끼리)
function core(P,G){const k=KXP(P)[G];if(!k)return null;const i=S.D.ins[P]&&S.D.ins[P][G];
 const cm=yc(k,'tot'),py=k.py_tot||0;
 return {k,...likeM(k),atvOff:(k._rawbuy??k.cy_buy)?k.cy_off/(k._rawbuy??k.cy_buy):null,patvOff:k.py_buy?k.py_off/k.py_buy:null,tot:k.cy_tot,py:k.py_tot,tgt:k.target,ach:k.target?k.cy_tot/k.target:null,yoy:py?cm/py-1:null,yoyAll:py?k.cy_tot/py-1:null,
  dlt:py?cm-py:0,newEff:k.cy_tot-(py?cm:0),off:k.cy_off,int:k.cy_int,intSh:k.cy_tot?k.cy_int/k.cy_tot:null,
  conv:k.cy_vis?k.cy_buy/k.cy_vis:null,pconv:k.py_vis?k.py_buy/k.py_vis:null,atv:k.cy_cnt?k.cy_tot/k.cy_cnt:null,patv:k.py_cnt?k.py_tot/k.py_cnt:null,
  ip:i&&i.cy.h?i.cy.tot/i.cy.h:null,pip:i&&i.py.h?i.py.tot/i.py.h:null,ipy:i&&i.py.h&&(i.m||i.cy).h?((i.m||i.cy).tot/(i.m||i.cy).h)/(i.py.tot/i.py.h)-1:null,ipm:i&&(i.m||i.cy).h?(i.m||i.cy).tot/(i.m||i.cy).h:null,disc:k.cy_norm?1-k.cy_tot/k.cy_norm:null,pdisc:k.py_norm?1-k.py_tot/k.py_norm:null}}
const series=(G,f)=>MS().map(m=>{const c=core(m,G);return c?f(c):null});
// ---------- 작은 차트
// 15) 큰 카드 채우기: 월별 막대(금년) + 전년 눈금 — 마지막 달 진하게
function mbars(cy,py,labs){const w=320,h=118,n=cy.length,mx=Math.max(1,...cy.filter(x=>x!=null),...(py||[]).filter(x=>x)),bw=(w-4)/n;let g='';
 cy.forEach((v,i)=>{const x=2+i*bw,bh=v?(h-18)*v/mx:0,last=i===n-1;g+=`<rect x="${x+bw*0.18}" y="${h-16-bh}" width="${bw*0.64}" height="${bh}" rx="2" fill="${last?'#2f5fd0':'#b9cbf3'}"><title>${labs[i]} ${fU(v)}${py&&py[i]?' · 전년 '+fU(py[i]):''}</title></rect>`;
  if(py&&py[i])g+=`<line x1="${x+bw*0.1}" x2="${x+bw*0.9}" y1="${h-16-(h-18)*py[i]/mx}" y2="${h-16-(h-18)*py[i]/mx}" stroke="#8a93a8" stroke-width="1.6"/>`;
  g+=`<text x="${x+bw/2}" y="${h-3}" text-anchor="middle" style="font-size:9.5px;fill:#8a93a8">${labs[i].replace('월','')}</text>`});
 return `<svg class="mbars" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${g}</svg>`}
function spark(vals,o={}){const w=o.w||120,h=o.h||34,v=vals.map(x=>x==null?null:x),ok=v.filter(x=>x!=null);if(ok.length<2)return '';
 const all=ok.concat((o.pyv||[]).filter(x=>x));let lo=Math.min(...all),hi=Math.max(...all);if(o.ref!=null){lo=Math.min(lo,o.ref);hi=Math.max(hi,o.ref)}const r=hi-lo||1;
 const X=i=>2+i*(w-4)/(v.length-1),Y=x=>h-3-(x-lo)/r*(h-6);let d='',pen=false;
 v.forEach((x,i)=>{if(x==null){pen=false;return}d+=(pen?'L':'M')+X(i).toFixed(1)+' '+Y(x).toFixed(1);pen=true});
 const li=v.length-1-[...v].reverse().findIndex(x=>x!=null);
 return `<svg class="spk" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${o.ref!=null?`<line x1="0" x2="${w}" y1="${Y(o.ref)}" y2="${Y(o.ref)}" stroke="#c9d1e0" stroke-dasharray="3 3"/>`:''}${o.pyv?(()=>{let q='',pn=false;o.pyv.forEach((x,i)=>{if(!x){pn=false;return}q+=(pn?'L':'M')+X(i).toFixed(1)+' '+Y(x).toFixed(1);pn=true});return `<path d="${q}" fill="none" stroke="#c2c9d6" stroke-width="1.5"/>`})():''}<path d="${d}" fill="none" stroke="${o.c||'#2f5fd0'}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(li)}" cy="${Y(v[li])}" r="3" fill="${o.c||'#2f5fd0'}"/></svg>`}
const achC=a=>a==null?'#f3f4f7':a>=1.05?'#cfdcf8':a>=1?'#e6edfb':a>=0.95?'#f3f4f7':a>=0.9?'#fbe3c4':a>=0.8?'#f6a38f':'#d4342b';   // 95~100% 회색 · 90% 미만부터 경고 · 문제일수록 진하게
const yoyC=y=>{if(y==null)return '#f3f4f7';if(Math.abs(y)<0.03)return '#f3f4f7';const t=Math.max(-1,Math.min(1,y/0.3));return t>=0?`rgba(47,95,208,${0.1+0.3*t})`:`rgba(212,52,43,${0.15+0.75*-t})`};   // ±3% 안은 회색 · 증가는 옅은 파랑 · 감소일수록 진한 빨강
const txtOn=bg=>/^#(d4342b)/i.test(bg)||/rgba\([^)]*,(0\.[6-9]|1)/.test(bg)?'#fff':'#141b2d';
// ---------- 결론 3줄
function headline(P,G){const c=core(P,G);if(!c)return '';const isR=G==='대경지역';
 const L1=`<b>${plabel(P)} ${gname(G)}</b> 실적 <b>${fU(c.tot)}</b> · 목표 ${c.ach!=null?`<b class="${c.ach>=1?'pos':'neg'}">${pc(c.ach)}</b> (${c.tgt?(c.tot-c.tgt>=0?'초과 ':'미달 ')+fU(Math.abs(c.tot-c.tgt)):'-'})`:'없음'} · 전년비 ${c.yoy!=null?pcs(c.yoy):'비교 불가(신규·리뉴얼)'}`;
 const d=drv(c.k);let L2='';
 if(d){const ord=[0,1,2].sort((a,b)=>d.c[a]-d.c[b]);const w=ord[0],b=ord[2];
  L2=(d.D<0?`매장매출 ${fUs(d.D)} — <b>${DN[w]} ${pcs(d.g[w])}</b>가 가장 크게 끌어내림`:`매장매출 ${fUs(d.D)} — <b>${DN[b]} ${pcs(d.g[b])}</b>가 가장 크게 기여`)+(d.D<0&&d.c[b]>0?` · ${DN[b]}는 ${pcs(d.g[b])}로 방어`:'');}
 else L2='전년 비교 자료가 없어 요인 분해 불가(신규·리뉴얼 기간)';
 if(isR){const ct=ST().map(s=>({s,c:core(P,s)})).filter(x=>x.c&&x.c.py).sort((a,b)=>a.c.dlt-b.c.dlt);
  if(ct.length)L2+=` · 감소 기여 1위 <b>${SN(ct[0].s)}</b> ${fUs(ct[0].c.dlt)}, 증가 기여 1위 <b>${SN(ct[ct.length-1].s)}</b> ${fUs(ct[ct.length-1].c.dlt)}`}
 let L3='';
 if(isR){const bad=ST().map(s=>({s,c:core(P,s)})).filter(x=>x.c&&x.c.ach!=null&&x.c.ach<1&&x.c.yoy!=null&&x.c.yoy<0).sort((a,b)=>a.c.ach-b.c.ach);
  L3=bad.length?`<b>목표 미달 + 역신장 ${bad.length}개점</b> 우선 점검: ${bad.slice(0,3).map(x=>`<a class="go" data-g="${x.s}">${SN(x.s)}</a>(${pc(x.c.ach)}, ${pcs(x.c.yoy)})`).join(' · ')}`:'목표 미달과 역신장이 겹친 매장 없음 — 미달 매장의 목표 갭 관리에 집중';}
 else{const A=S.D.adv&&S.D.adv.months&&S.D.adv.months[isY(P)?S.D.adv.latest:P];const td=A&&A.todo&&A.todo[G]&&A.todo[G].todo;
  if(td&&td.length)L3=`<b>할 일 1순위</b>: ${String(td[0][1]).replace(/<[^>]+>/g,'')}`;
  else if(d){const w=[0,1,2].sort((a,b)=>d.c[a]-d.c[b])[0];L3=`<b>${DN[w]}</b> 회복이 1순위 — ${['입점 유도(외부 진열·행사 노출)','접객·체험으로 구매 전환','2족·연관 구매로 객단가'][w]} 점검`}}
 return `<div class="hl"><div class="hl-i"><span class="hl-n">결과</span><div>${L1}</div></div><div class="hl-i"><span class="hl-n">원인</span><div>${L2}</div></div><div class="hl-i"><span class="hl-n">할 일</span><div>${L3}</div></div></div>`}
// ---------- KPI 타일
function tiles(P,G){const c=core(P,G);if(!c)return '';const tr=S.D.trend.tot[G];
 const T=(t,v,sub,sp,cls='')=>`<div class="kt ${cls||'b-2'}"><div class="kt-t">${t}</div><div class="kt-v">${v}</div><div class="kt-s">${sub}</div>${sp?`<div class="kt-sp">${sp}</div>`:''}</div>`;
 const bar=c.ach!=null?`<div class="prog"><i style="width:${Math.min(100,c.ach*100)}%;background:${achC(c.ach)}"></i><b style="left:100%"></b></div>`:'';
 let h='<div class="kts">';
 h+=T('실적합계',fU(c.tot),`전년 ${fU(c.py)} · ${pcs(c.yoy)}${c.py?cmpN(c.tot,c.tot-c.newEff,fU):''}`,mbars(tr.cy,tr.py,MS()),'hero b-4 r-2');
 h+=T('목표 달성률',pc(c.ach),(c.tgt?`목표 ${fU(c.tgt)} · ${c.tot>=c.tgt?'초과':'부족'} ${fU(Math.abs(c.tot-c.tgt))}`:'목표 없음')+bar,spark(series(G,x=>x.ach),{ref:1,c:'#7b61ff'}));
 h+=T('구매전환율'+dqB(G,P,'입점객'),pc(c.conv),`전년 ${pc(c.pconv)} · ${c.convM!=null&&c.pconv!=null?`<span class="${c.convM>=c.pconv?'pos':'neg'}">${dPP(c.convM,c.pconv)}</span>`:'-'}${cmpR(c.conv,c.convM,pc)}`,spark(series(G,x=>x.conv),{c:'#0ea5a4'}));
 h+=T('객단가 · 합계',fN(c.atv)+'원',`전년 ${fN(c.patv)} · ${pcs(dv(c.atvM,c.patv))}${cmpR(c.atv,c.atvM,fN)}<br>매장 <b>${fN(c.atvOff)}원</b> · ${pcs(dv(c.atvOffM,c.patvOff))}`,spark(series(G,x=>x.atv),{c:'#e08a1e'}));
 h+=T('인시생산성',c.ip?fN(c.ip)+'원/h':'-',`전년 ${fN(c.pip)} · ${pcs(c.ipy)}${cmpN(c.ip,c.ipm,fN,1)}`,spark(series(G,x=>x.ip),{c:'#16a34a'}));
 h+=T('재고통합 비중',pc(c.intSh),`재고통합 ${fU(c.int)} · 에누리율 ${pc(c.disc)}`,spark(series(G,x=>x.intSh),{c:'#9333ea'}));
 // 연간 전망(추정): 1~N월 실적 + 12월 추정(전년 12월 × (1+최근 3개월 전년비))
 if(LASTM()<12&&S.D.meta.py12){const yt=core(S.D.meta.periods.find(isY),G),p12=S.D.meta.py12[G]||0,ms=MS().slice(-3);
  let a=0,b=0;ms.forEach(m=>{const x=core(m,G);if(x&&x.py){a+=yc(x.k,'tot');b+=x.py}});const g=b?a/b-1:0,e12=p12*(1+g),ann=yt.tot+e12,pann=(yt.py||0)+p12;
  h+=T('연간 전망 (추정)',fU(ann),`전년 연간 ${fU(pann)} · ${pcs(pann?ann/pann-1:null)}<br><small>12월 추정 ${fU(e12)} = 전년 12월 × (1${g>=0?'+':''}${(g*100).toFixed(1)}%, 최근 3개월 전년비)</small>`,'','fc b-6')}
 return h+'</div>'}
// ---------- 매장 지도(4분면)
function quad(P){const pts=ST().map(s=>({s,c:core(P,s)})).filter(x=>x.c&&x.c.ach!=null);
 const W=760,H=420,m={l:54,r:18,t:18,b:42};const xs=pts.map(p=>p.c.yoy).filter(v=>v!=null),ys=pts.map(p=>p.c.ach);
 const x0=Math.min(-0.1,...xs)-0.05,x1=Math.max(0.1,...xs)+0.05,y0=Math.min(0.85,...ys)-0.03,y1=Math.max(1.08,...ys)+0.03;
 const X=v=>m.l+(v-x0)/(x1-x0)*(W-m.l-m.r),Y=v=>H-m.b-(v-y0)/(y1-y0)*(H-m.t-m.b);const mx=Math.max(...pts.map(p=>p.c.tot));
 let g=`<rect x="${X(x0)}" y="${Y(y1)}" width="${X(0)-X(x0)}" height="${Y(1)-Y(y1)}" fill="#fff8e6"/><rect x="${X(0)}" y="${Y(y1)}" width="${X(x1)-X(0)}" height="${Y(1)-Y(y1)}" fill="#eef4ff"/><rect x="${X(x0)}" y="${Y(1)}" width="${X(0)-X(x0)}" height="${Y(y0)-Y(1)}" fill="#fdeceb"/><rect x="${X(0)}" y="${Y(1)}" width="${X(x1)-X(0)}" height="${Y(y0)-Y(1)}" fill="#f4f6fa"/>`;
 g+=`<text x="${X(x0)+8}" y="${Y(y1)+16}" class="qz">목표 달성 · 역신장</text><text x="${X(x1)-8}" y="${Y(y1)+16}" class="qz" text-anchor="end">목표 달성 · 성장 ✔</text><text x="${X(x0)+8}" y="${Y(y0)-8}" class="qz" fill="#c0392b">⚠ 목표 미달 · 역신장</text><text x="${X(x1)-8}" y="${Y(y0)-8}" class="qz" text-anchor="end">목표 미달 · 성장</text>`;
 for(let v=Math.ceil(y0*20)/20;v<=y1;v+=0.05)g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#e8ecf3"/><text x="${m.l-6}" y="${Y(v)+4}" class="ax" text-anchor="end">${Math.round(v*100)}%</text>`;
 for(let v=Math.ceil(x0*10)/10;v<=x1;v+=0.1)g+=`<text x="${X(v)}" y="${H-m.b+16}" class="ax" text-anchor="middle">${v>=0?'+':''}${Math.round(v*100)}%</text>`;
 g+=`<line x1="${X(0)}" x2="${X(0)}" y1="${m.t}" y2="${H-m.b}" stroke="#94a0b8" stroke-width="1.2"/><line x1="${m.l}" x2="${W-m.r}" y1="${Y(1)}" y2="${Y(1)}" stroke="#94a0b8" stroke-width="1.2"/>`;
 g+=`<text x="${(m.l+W-m.r)/2}" y="${H-6}" class="ax" text-anchor="middle">전년비 →</text><text x="14" y="${(m.t+H-m.b)/2}" class="ax" transform="rotate(-90 14 ${(m.t+H-m.b)/2})" text-anchor="middle">목표 달성률 →</text>`;
 const big4=new Set([...pts].sort((a,b)=>b.c.tot-a.c.tot).slice(0,4).map(p=>p.s));
 pts.sort((a,b)=>b.c.tot-a.c.tot).forEach(p=>{const lab=p.s===S.group||big4.has(p.s)||p.c.yoy==null||p.c.ach<0.93||p.c.ach>1.02||Math.abs(p.c.yoy)>0.08;const nx=p.c.yoy==null;const xv=nx?x1-0.02:p.c.yoy,r=5+Math.sqrt(p.c.tot/mx)*13,cx=X(xv),cy=Y(p.c.ach);
  const col=nx?'#9aa3b5':p.c.ach>=1?(p.c.yoy>=0?'#1f56c9':'#e3a400'):(p.c.yoy>=0?'#7b8bb0':'#d4342b'),me=p.s===S.group;
  g+=`<g class="qp" data-g="${p.s}"><title>${p.s}\n실적 ${fU(p.c.tot)} · 달성 ${pc(p.c.ach)} · 전년비 ${nx?'비교 불가':pc(p.c.yoy)}</title><circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" fill-opacity="${me?0.95:0.72}" stroke="${me?'#0c1d3e':'#fff'}" stroke-width="${me?3:1.5}"/>${lab?`<text x="${cx}" y="${cy-r-3}" class="ql" text-anchor="${cx>W-110?'end':cx<m.l+70?'start':'middle'}">${SN(p.s)}${nx?' (신규)':''}</text>`:''}</g>`});
 const Q=[['미달·역신장','r',p=>p.c.ach<1&&p.c.yoy!=null&&p.c.yoy<0],['달성·역신장','y',p=>p.c.ach>=1&&p.c.yoy!=null&&p.c.yoy<0],['미달·성장','g',p=>p.c.ach<1&&p.c.yoy!=null&&p.c.yoy>=0],['달성·성장','b',p=>p.c.ach>=1&&p.c.yoy!=null&&p.c.yoy>=0]];
 const ql=`<div class="qlist">${Q.map(q=>{const a=pts.filter(q[2]).sort((x,y)=>x.c.ach-y.c.ach);return a.length?`<div class="qrow ${q[1]}"><b>${q[0]} <em>${a.length}</em></b>${a.map(p=>`<span class="clk" data-g="${p.s}">${SN(p.s)} <small>${Math.round(p.c.ach*100)}% · ${(p.c.yoy>=0?'+':'')+(p.c.yoy*100).toFixed(1)}%</small></span>`).join('')}</div>`:''}).join('')}</div>`;
 return `<div class="qw"><svg class="quad" viewBox="0 0 ${W} ${H}">${g}</svg></div>${ql}<div class="note qnote" title="다른 점은 마우스를 올리거나(휴대폰은 길게 누르기) 아래 색 지도에서 확인">이름은 눈에 띄는 매장만 표시 ⓘ</div>`}
// ---------- 매장 × 월 히트맵
function heat(){const ms=MONTHS(),yt=S.D.meta.periods.find(isY),f=S.hm;
 const val=(p,s)=>{const c=core(p,s);return c?(f==='ach'?c.ach:c.yoy):null};
 const rows=ST().map(s=>({s,v:ms.map(m=>val(m+'월',s)),t:val(yt,s)})).sort((a,b)=>(a.t??9)-(b.t??9));
 const cell=(v,s,p)=>{const bg=f==='ach'?achC(v):yoyC(v);return `<td class="hc" data-g="${s}" data-p="${p}" style="background:${bg};color:${txtOn(bg)}" title="${s} ${p} ${f==='ach'?'달성률':'전년비'} ${v==null?'-':pc(v)}">${v==null?'·':(f==='ach'?Math.round(v*100):((v>=0?'+':'')+Math.round(v*100)))}</td>`};
 const reg=['대경지역'].map(s=>({s,v:ms.map(m=>val(m+'월',s)),t:val(yt,s)}))[0];
 return `<div class="hmw"><table class="hm"><thead><tr><th>매장</th>${ms.map(m=>`<th>${m}월</th>`).join('')}<th>누계</th></tr></thead><tbody>`+
  rows.map(r=>`<tr class="${r.s===S.group?'me':''}"><td class="hn go" data-g="${r.s}">${SN(r.s)}</td>${r.v.map((v,i)=>cell(v,r.s,ms[i]+'월')).join('')}${cell(r.t,r.s,yt)}</tr>`).join('')+
  `<tr class="hreg"><td class="hn">지역 전체</td>${reg.v.map((v,i)=>cell(v,'대경지역',ms[i]+'월')).join('')}${cell(reg.t,'대경지역',yt)}</tr></tbody></table></div>`}
// ---------- 매장별 기여도(지역 증감 분해)
function contrib(P,lim){const L=ST().map(s=>({s,c:core(P,s)})).filter(x=>x.c);const ne=L.reduce((a,x)=>a+(x.c.py?x.c.newEff:x.c.tot),0);
 let A=L.filter(x=>x.c.py).map(x=>({s:x.s,v:x.c.dlt}));A.sort((a,b)=>a.v-b.v);
 if(lim){const neg=A.filter(x=>x.v<0).slice(0,lim),pos=A.filter(x=>x.v>0).slice(-lim);A=[...neg,...pos]}
 const mx=Math.max(...A.map(x=>Math.abs(x.v)))||1,R=core(P,'대경지역');
 const row=(n,v,g,cls='')=>`<div class="cb ${cls}" ${g?`data-g="${g}"`:''}><span class="cb-n">${n}</span><div class="cb-b"><div class="cb-z"></div><i class="${v<0?'n':'p'}" style="${v<0?`right:50%;width:${Math.min(50,Math.abs(v)/mx*50)}%`:`left:50%;width:${Math.min(50,v/mx*50)}%`}"></i>${Math.abs(v)>mx?'<em class="ov">≫</em>':''}</div><b>${fUs(v)}</b></div>`;
 return `<div class="cbs">${A.map(x=>row(SN(x.s),x.v,x.s)).join('')}${ne?row('신규·리뉴얼 (비교 제외분)',ne,null,'ne'):''}</div><div class="note">지역 전년비 증감 ${fUs(R.dlt)} = 매장별 증감의 합 (전년 실적이 있는 매장·월끼리) · 신규·리뉴얼 매출은 증감에 넣지 않고 별도 표시</div>`}
// ---------- 요인 다리(전년 → 입점객 → 전환율 → 객단가 → 금년)
function bridge(P,G){const c=core(P,G),d=c&&drv(c.k);if(!d)return '<div class="note">전년 비교 자료가 없어 요인 분해를 할 수 없습니다(신규·리뉴얼 기간).</div>';
 const st=[['전년 매장매출',c.k.py_off,'b'],...DN.map((n,i)=>[n,d.c[i],'d',d.g[i]]),['금년 (비교 매장)',c.k.py_off+d.D,'b']];
 const nw=c.k.cy_off-(c.k.py_off+d.D);if(Math.abs(nw)>Math.abs(c.k.cy_off)*0.003){st.push(['신규·리뉴얼',nw,'n'],['금년 전체',c.k.cy_off,'b'])}
 const W=760,H=300,m={l:20,r:20,t:30,b:58},n=st.length,bw=(W-m.l-m.r)/n*0.62;let lo=Infinity,hi=-Infinity,cum=c.k.py_off;
 st.forEach(x=>{if(x[2]==='b'){lo=Math.min(lo,x[1]);hi=Math.max(hi,x[1])}else{lo=Math.min(lo,cum,cum+x[1]);hi=Math.max(hi,cum,cum+x[1]);cum+=x[1]}});
 lo=lo-(hi-lo)*0.6;const Y=v=>m.t+(hi-v)/(hi-lo)*(H-m.t-m.b),X=i=>m.l+(i+0.5)*(W-m.l-m.r)/n;let g='';cum=c.k.py_off;
 st.forEach((x,i)=>{let a,b,col;if(x[2]==='b'){a=lo;b=x[1];col='#0f2552';cum=x[1]}else{a=cum;b=cum+x[1];col=x[2]==='n'?'#b8c0d0':x[1]<0?'#d4342b':'#1f56c9';cum=b}
  const y=Y(Math.max(a,b)),h=Math.max(2,Math.abs(Y(a)-Y(b)));g+=`<rect x="${X(i)-bw/2}" y="${y}" width="${bw}" height="${h}" rx="4" fill="${col}"/>`;
  g+=`<text x="${X(i)}" y="${y-7}" text-anchor="middle" class="bv">${x[2]==='b'?fU(x[1]):(x[1]>=0?'+':'')+fU(x[1])}</text>`;
  g+=`<text x="${X(i)}" y="${H-m.b+18}" text-anchor="middle" class="bl">${x[0]}</text>${x[3]!=null?`<text x="${X(i)}" y="${H-m.b+34}" text-anchor="middle" class="bl ${x[3]<0?'n':'p'}">${x[3]>=0?'+':''}${(x[3]*100).toFixed(1)}%</text>`:''}`;
  if(i<n-1)g+=`<line x1="${X(i)+bw/2}" x2="${X(i+1)-bw/2}" y1="${Y(x[2]==='b'?x[1]:cum)}" y2="${Y(x[2]==='b'?x[1]:cum)}" stroke="#9aa3b5" stroke-dasharray="3 3"/>`});
 return `<svg class="brg" viewBox="0 0 ${W} ${H}">${g}</svg><div class="note">매장매출 = 입점객 × 구매전환율 × 객단가(매장매출÷구매객). 각 요인 기여는 전년 대비 증감률의 로그 비율로 나눔 · 재고통합 제외 · 전년 실적이 있는 매장·월끼리</div>`}
// ---------- 분류 증감 상위
function catMove(P,G){if(!S.D.bun)return '<div class="note">분류 자료를 불러오는 중…</div>';const rows=S.D.bun.rows,d=bunRows(P,G);let big=null;const L=[];
 const bigs=[];rows.forEach((r,i)=>{if(r[0]&&r[1]==null&&r[0]!=='합계')bigs.push(i)});
 let bi=0;rows.forEach((r,i)=>{if(r[1]&&r[2]==null){while(bigs[bi]<i)bi++;const v=d[i];if(v&&v[1]!=null&&(v[0]||v[1]))L.push({n:`${rows[bigs[bi]][0]} › ${r[1]}`,c:ym(v),p:v[1],x:ym(v)-v[1]})}});
 L.sort((a,b)=>a.x-b.x);const T=[...L.slice(0,5),...L.slice(-5).reverse()];const mx=Math.max(...T.map(x=>Math.abs(x.x)))||1;
 const row=x=>`<div class="cb"><span class="cb-n">${x.n}</span><div class="cb-b"><div class="cb-z"></div><i class="${x.x<0?'n':'p'}" style="${x.x<0?`right:50%;width:${Math.abs(x.x)/mx*50}%`:`left:50%;width:${x.x/mx*50}%`}"></i></div><b>${fUs(x.x)} <small>${pcs(dv(x.c,x.p))}</small></b></div>`;
 return `<div class="two"><div><h4 class="sh n">▼ 감소 상위 5</h4><div class="cbs">${L.slice(0,5).map(row).join('')}</div></div><div><h4 class="sh p">▲ 증가 상위 5</h4><div class="cbs">${L.slice(-5).reverse().map(row).join('')}</div></div></div><div class="note">중분류 기준 · ${S.basis} · 증감 = 금년 − 전년(전년 실적이 있는 매장·월끼리)</div>`}
// ---------- 요인 표(매장별)
function drvTable(P){const L=ST().map(s=>{const c=core(P,s);return {s,c,d:c&&drv(c.k)}}).filter(x=>x.d).sort((a,b)=>a.d.D-b.d.D);
 const cl=v=>`style="background:${yoyC(v)};color:${txtOn(yoyC(v))}"`;
 return `<div class="tw"><table class="t"><thead><tr><th>매장</th><th>매장매출 증감</th><th>입점객</th><th>구매전환율</th><th>객단가</th><th style="text-align:left">가장 큰 원인</th></tr></thead><tbody>`+
 L.map(x=>{const w=[0,1,2].sort((a,b)=>x.d.c[a]-x.d.c[b])[0];return `<tr class="clk" data-g="${x.s}"><td>${x.s}${dqB(x.s,P,'입점객')}</td><td>${fUs(x.d.D)}</td>${x.d.g.map(v=>`<td ${cl(v)}>${(v>=0?'+':'')+(v*100).toFixed(1)}%</td>`).join('')}<td style="text-align:left">${x.d.c[w]<0?DN[w]:'모두 증가'}</td></tr>`}).join('')+'</tbody></table></div>'}
const sec=(t,sub,body,tools='',cls='')=>`<section class="cp ${cls}"><div class="cp-h"><h3>${t}</h3>${sub?`<span class="cp-s">${sub}</span>`:''}${tools?`<span class="cp-tools">${tools}</span>`:''}</div>${body}</section>`;
const unitT=()=>`<span class="seg">${['억','만','원'].map(u=>`<button class="sg ${S.unit===u?'on':''}" data-u="${u}">${u}</button>`).join('')}</span>`;
// ---------- 숫자 심층 분석: 브랜드·분류(소분류)·매장×브랜드
function bigOf(){const rows=S.D.bun.rows,out=[];let pend=[];rows.forEach((r,i)=>{if(r[0]&&r[1]==null){pend.forEach(k=>out[k]=r[0]);out[i]=r[0];pend=[]}else pend.push(i)});return out}
function items(kind,P,G){const o=new Map();
 if(kind==='brand'){const B=S.D.brd.brands,R=brdRows(P,G);B.forEach((b,i)=>{if(b!=='합계'&&R[i])o.set(b,{n:b,c:R[i][0]||0,py:R[i][1],m:R[i][4]!=null?R[i][4]:R[i][0]||0})})}
 else if(kind==='small'){const rows=S.D.bun.rows,bg=bigOf(),R=bunRows(P,G);rows.forEach((r,i)=>{if(r[2]!=null&&R[i])o.set(i,{n:`<small class="bg">${bg[i]} › ${r[1]}</small><span class="mnn">${r[2]}</span>`,c:R[i][0]||0,py:R[i][1],m:R[i][4]!=null?R[i][4]:R[i][0]||0})})}
 else{const B=S.D.brd.brands;ST().forEach(st=>{const R=brdRows(P,st);B.forEach((b,i)=>{if(b!=='합계'&&R[i])o.set(st+'|'+b,{n:`${SN(st)} × ${b}`,g:st,c:R[i][0]||0,py:R[i][1],m:R[i][4]!=null?R[i][4]:R[i][0]||0})})})}
 return o}
const KN={brand:'신발 브랜드',small:'분류(소분류)',sb:'매장 × 브랜드'};
function moveRows(kind,P,G){const L=[...items(kind,P,G).values()].filter(x=>x.py!=null&&(x.m||x.py)).map(x=>Object.assign(x,{x:x.m-x.py}));
 const tot=[...items(kind,P,G).values()].reduce((a,x)=>a+x.c,0),dn=L.filter(x=>x.x<0).reduce((a,x)=>a+x.x,0),up=L.filter(x=>x.x>0).reduce((a,x)=>a+x.x,0);
 L.forEach(x=>{x.sh=tot?x.c/tot:null;x.cs=x.x<0?(dn?x.x/dn:null):(up?x.x/up:null)});L.sort((a,b)=>a.x-b.x);return {L,tot,dn,up}}
function moveTable(kind,P,G,n=5){const {L,dn,up}=moveRows(kind,P,G);if(!L.length)return '<div class="note">비교할 전년 자료가 없습니다.</div>';
 const mx=Math.max(...L.map(x=>Math.abs(x.x)))||1;
 const row=x=>`<tr ${x.g?`class="clk" data-g="${x.g}"`:''}><td class="mn">${x.n}</td><td><div class="mb"><i class="${x.x<0?'n':'p'}" style="width:${Math.abs(x.x)/mx*100}%"></i></div></td><td>${fUs(x.x)}</td><td>${pcs(dv(x.m,x.py))}</td><td>${pc(x.sh)}</td><td><b>${pc(x.cs)}</b></td></tr>`;
 const head=`<thead><tr><th>항목</th><th style="width:22%"></th><th>증감액</th><th>전년비</th><th>매출 비중</th><th title="감소(증가) 합계 중 이 항목이 차지하는 몫">기여율</th></tr></thead>`;
 return `<div class="tw"><table class="t mv mvt">${head}<tbody><tr class="sub"><td colspan="6">▼ 감소 상위 · 감소 합계 ${fUs(dn)}</td></tr>${L.filter(x=>x.x<0).slice(0,n).map(row).join('')}<tr class="sub"><td colspan="6">▲ 증가 상위 · 증가 합계 ${fUs(up)}</td></tr>${L.filter(x=>x.x>0).slice(-n).reverse().map(row).join('')}</tbody></table></div>`}
// 평소(직전 3개월 평균) 대비 급변 + 전년 같은 시기 흐름으로 시즌 보정
function spikes(kind,P,G){if(isY(P))return null;const m=parseInt(P);if(m<4)return null;
 const cur=items(kind,P,G),prev=[1,2,3].map(k=>items(kind,(m-k)+'월',G));const tot=[...cur.values()].reduce((a,x)=>a+x.c,0);
 const thr=tot*(kind==='sb'?0.002:0.005),out=[];
 cur.forEach((x,k)=>{const ps=prev.map(p=>p.get(k));const base=ps.reduce((a,v)=>a+(v?v.c:0),0)/3;if(base<thr&&x.c<thr)return;if(!(base>0))return;
  const r=x.c/base;if(Math.abs(r-1)<0.3)return;
  const pb=ps.every(v=>v&&v.py!=null)?ps.reduce((a,v)=>a+v.py,0)/3:null,pr=pb>0&&x.py!=null?x.py/pb:null;
  const exp=pr!=null?base*pr:base,sur=x.c-exp;
  const same=pr!=null&&(pr-1)*(r-1)>0,tag=pr==null?['전년 없음','na']:(same&&Math.abs(pr-1)>=0.6*Math.abs(r-1))?['시즌형','ss']:(same&&Math.abs(pr-1)>=0.3)?['시즌+α','sa']:['돌발형','ev'];
  out.push({n:x.n,g:x.g,c:x.c,base,r,pr,exp,sur,tag})});
 out.sort((a,b)=>Math.abs(b.sur)-Math.abs(a.sur));return out}
function spikeTable(kind,P,G,n=8){const L=spikes(kind,P,G);if(L==null)return '<div class="note">월(4월 이후)을 고르면 표시됩니다 — 누계는 평소 대비 비교가 없습니다.</div>';if(!L.length)return '<div class="note">평소 대비 30% 이상 움직인 큰 항목이 없습니다.</div>';
 return `<div class="tw"><table class="t mv"><thead><tr><th>항목</th><th>이번 달</th><th title="직전 3개월 평균">평소</th><th>평소비</th><th title="전년 같은 달 ÷ 전년 직전 3개월 평균">전년 같은 시기</th><th title="평소 × 전년 같은 시기 흐름 = 시즌 감안 기대값, 실제 − 기대값">시즌 감안 초과분</th><th>판정</th></tr></thead><tbody>`+
 L.slice(0,n).map(x=>`<tr ${x.g?`class="clk" data-g="${x.g}"`:''}><td class="mn">${x.n}</td><td>${fU(x.c)}</td><td>${fU(x.base)}</td><td>${pcs(x.r-1)}</td><td>${x.pr!=null?pcs(x.pr-1):'-'}</td><td><b>${fUs(x.sur)}</b></td><td><span class="tg ${x.tag[1]}">${x.tag[0]}</span></td></tr>`).join('')+'</tbody></table></div><div class="note"><span class="tg ev">돌발형</span> 전년 같은 시기엔 없던 움직임 → 행사·결품·입고 등 원인 확인 · <span class="tg ss">시즌형</span> 전년에도 같은 방향으로 움직임 → 계절 영향 가능성 높음 · <span class="tg sa">시즌+α</span> 계절 흐름은 같지만 올해 폭이 훨씬 큼 → 시즌 외 요인 함께 확인 · 기준: 평소 대비 ±30% 이상, 비중 0.5%(매장×브랜드 0.2%) 이상</div>'}
function deepFind(P,G){const f=[],isR=G==='대경지역';
 const b=moveRows('brand',P,G);if(b.L.length){const lo=b.L[0],hi=b.L[b.L.length-1];if(lo.x<0)f.push(`신발 브랜드 감소 합계 ${fUs(b.dn)} 중 <b>${lo.n}</b>가 ${fUs(lo.x)}(${pc(lo.cs)})로 최대${hi.x>0?` · 증가 1위 <b>${hi.n}</b> ${fUs(hi.x)}`:''}`)}
 const sm=moveRows('small',P,G);if(sm.L.length){const lo=sm.L[0],hi=sm.L[sm.L.length-1];f.push(`분류: 감소 1위 <b>${lo.n}</b> ${fUs(lo.x)} (${pcs(dv(lo.m,lo.py))}) · 증가 1위 <b>${hi.n}</b> ${fUs(hi.x)} (${pcs(dv(hi.m,hi.py))})`)}
 if(isR){const sb=moveRows('sb',P,G);if(sb.L.length){const lo=sb.L[0];const sd=core(P,lo.g);f.push(`매장×브랜드 감소 1위 <b>${lo.n}</b> ${fUs(lo.x)}${sd?(sd.dlt<0&&lo.x/sd.dlt<=1?` — 그 매장 전체 증감 ${fUs(sd.dlt)}의 ${pc(lo.x/sd.dlt)}`:` — 그 매장 전체 증감(${fUs(sd.dlt)})보다 큼: 다른 브랜드가 일부 메움`):''}`)}}
 const sp=[...(spikes('brand',P,G)||[]),...(spikes('small',P,G)||[])].sort((a,b)=>Math.abs(b.sur)-Math.abs(a.sur));const ev=sp.find(x=>x.tag[1]==='ev');if(ev)f.push(`평소 대비 돌발 변동: <b>${ev.n}</b> 평소비 ${pcs(ev.r-1)} (전년 같은 시기 ${ev.pr!=null?pcs(ev.pr-1):'-'}) → 시즌 감안 초과분 ${fUs(ev.sur)}`);
 return f.length?`<ul class="df">${f.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}
// ---------- ① 결과 (bento)
function vCock(){const P=S.period,G=S.group,isR=G==='대경지역';
 let h=`<div class="cp-top"><div><div class="cp-k">① 결과 — 얼마나 했나</div><div class="cp-t">${gname(G)} · ${plabel(P)}</div></div>${unitT()}</div>`;
 h+=`<div class="bento">`+`<div class="b-12">${headline(P,G)}</div>`+tiles(P,G).replace(/^<div class="kts">/,'').replace(/<\/div>$/,'')+`</div>`+exBanner(G,P);
 h+='<div class="bento">';
 h+=sec('매장 지도',`가로 전년비 · 세로 목표 달성률 · 원 크기 실적 · ${plabel(P)}`,`${quad(P)}<div class="qlg"><span><i style="background:#1f56c9"></i>달성·성장</span><span><i style="background:#e3a400"></i>달성·역신장</span><span><i style="background:#7b8bb0"></i>미달·성장</span><span><i style="background:#d4342b"></i>미달·역신장</span><span><i style="background:#9aa3b5"></i>신규</span></div>`,'',isR?'b-7':'b-12');
 if(isR)h+=sec('누가 지역 증감을 만들었나',`매장별 증감 상·하위 5`,contrib(P,5)+`<div class="more"><a class="sn-go" data-t="why">② 원인에서 브랜드·분류까지 보기 →</a></div>`,'','b-5');
 h+=sec('매장 × 월 색 지도',S.hm==='ach'?'목표 달성률(%) · 회색 95~100 · 주황 90~95 · 빨강 90 미만(80 미만 진하게) · 연파랑 100↑':'전년비(%) · 회색 ±3% 안 · 빨강 역신장(클수록 진하게) · 연파랑 성장',heat(),`<span class="seg"><button class="sg ${S.hm==='ach'?'on':''}" data-hm="ach">달성률</button><button class="sg ${S.hm==='yoy'?'on':''}" data-hm="yoy">전년비</button></span>`,'b-12');
 return h+'</div>'}
// ---------- ② 원인 (bento)
function vWhy(){const P=S.period,G=S.group,isR=G==='대경지역';
 let h=`<div class="cp-top"><div><div class="cp-k">② 원인 — 왜 그렇게 됐나</div><div class="cp-t">${gname(G)} · ${plabel(P)} · ${S.basis}</div></div>${unitT()}</div><div class="bento">`;
 const df=deepFind(P,G);if(df)h+=`<div class="b-12 dfw"><div class="dft">🔎 숫자로 찾은 핵심</div>${df}</div>`;
 if(window.AREA&&!isR)h+=AREA.whyLink(P,G);
 h+=sec('요인 다리',`전년 → 입점객 → 전환율 → 객단가 → 금년 (매장매출)`,bridge(P,G),'','b-7');
 const C=S.D.kpi[P][G];
 h+=sec('채널별 증감','매장매출 vs 재고통合'.replace('合','합'),C&&C.py_off?`<div class="chs"><div class="kt"><div class="kt-t">매장매출(오프라인)</div><div class="kt-v">${fUs(yc(C,'off')-C.py_off)}</div><div class="kt-s">${pcs(dv(yc(C,'off'),C.py_off))}</div></div><div class="kt"><div class="kt-t">재고통합(온라인)</div><div class="kt-v">${fUs(yc(C,'int')-(C.py_int||0))}</div><div class="kt-s">${pcs(dv(yc(C,'int'),C.py_int))}</div></div></div>`:'<div class="note">전년 비교 없음</div>','','b-5');
 h+=sec('신발 브랜드 증감','기여율 = 감소(증가) 합계 중 몫',moveTable('brand',P,G),'','b-6');
 h+=sec('분류(소분류) 증감','대분류·중분류 › 소분류',moveTable('small',P,G),'','b-6');
 const sk=S.spk&&(S.spk!=='sb'||isR)?S.spk:'brand';
 h+=sec('평소 대비 튄 값',`직전 3개월 평균 대비 크게 움직인 항목 · 전년 같은 시기 흐름으로 시즌 영향을 걸러냄 · 시즌 감안 초과분이 큰 순`,spikeTable(sk,P,G,10),`<span class="seg">${[['brand','브랜드'],['small','분류'],...(isR?[['sb','매장×브랜드']]:[])].map(([k,t])=>`<button class="sg ${sk===k?'on':''}" data-spk="${k}">${t}</button>`).join('')}</span>`,'b-12');
 if(isR){h+=sec('매장 × 브랜드 증감','어느 매장의 어느 브랜드가 지역 증감을 만들었나 · 행을 누르면 그 매장',moveTable('sb',P,G,8),'','b-6');
  h+=sec('매장별 요인 표',`칸 색 = 전년비`,drvTable(P),'','b-6');
  h+=sec('매장별 기여도 (22개점)',`지역 증감 = 매장 증감의 합`,contrib(P,0),'','b-12');}
 if(window.AREA){if(isR)h+=AREA.whyLink(P,G);h+=AREA.whyFold(G)}
 return h+'</div>'}
window.CK={core,series,mbars,spark,quad,heat,contrib,bridge,drvTable,moveTable,moveRows,spikeTable,sec,unitT,SN,fU,fUs,pc,pcs,isY,yoyC,txtOn};
// ---------- 탭 구조(질문형 5개)
NAV.length=0;NAV.push(['res','① 결과',['cock','summary']],['why','② 원인',['why','tz','ins','brief']],['st','③ 매장',['home']],['prd','④ 상품·재고',['bun','brd','best','inv']],['act','⑤ 할 일',['todo','ai']]);
Object.assign(SUBN,{cock:'핵심 요약',summary:'지표·순위표',why:'원인 분석',tz:'시간대별',ins:'인시생산성',brief:'브리핑 문장',home:'매장 현황판',todo:'매장 TO DO',ai:'AI 분석'});
TABS.push(['cock','핵심 요약'],['why','원인 분석']);VIEWS.cock=vCock;VIEWS.why=vWhy;NEED.cock=[];NEED.why=['bun','brd'];NEED.todo=['adv'];
// ---------- 클릭 처리(차트·히트맵·단위)
document.addEventListener('click',e=>{if(!S.D)return;const st=()=>e.stopPropagation();
 const u=e.target.closest('[data-u]');if(u){st();S.unit=u.dataset.u;try{localStorage.setItem('dg_unit',S.unit)}catch(x){}render();return}
 const sk=e.target.closest('[data-spk]');if(sk){st();S.spk=sk.dataset.spk;render();return}
 const hm=e.target.closest('[data-hm]');if(hm){st();S.hm=hm.dataset.hm;render();return}
 const hc=e.target.closest('td.hc');if(hc){st();S.group=hc.dataset.g;if(!(window.WKV&&WKV.isVirt())){S.period=hc.dataset.p;S.pm=S.period.startsWith('누계')?'yr':'m'}render();window.scrollTo(0,0);return}
 const g=e.target.closest('.qp,.go,.cb[data-g]');if(g&&g.dataset.g){st();S.group=g.dataset.g;render();window.scrollTo({top:0,behavior:'smooth'});return}
 const sn=e.target.closest('.sn-go');if(sn&&sn.dataset.t){st();S.tab=sn.dataset.t;render();window.scrollTo(0,0)}},true);
// ---------- 매장 검색(대상 옆)
document.addEventListener('DOMContentLoaded',()=>{const sel=$('#group');if(!sel)return;const inp=document.createElement('input');inp.id='gsearch';inp.placeholder='🔍 매장 검색';inp.setAttribute('list','gl');
 const dl=document.createElement('datalist');dl.id='gl';sel.after(inp);inp.after(dl);
 inp.addEventListener('focus',()=>{dl.innerHTML=S.D?S.D.meta.groups.map(g=>`<option value="${g}">`).join(''):''});
 inp.addEventListener('change',()=>{const v=inp.value.trim();if(!S.D)return;const g=S.D.meta.groups.find(x=>x===v)||S.D.meta.groups.find(x=>x.replace(/\s/g,'').includes(v.replace(/\s/g,'')));if(g){S.group=g;render();inp.value='';inp.blur()}})});
// ---------- 스타일
const css=`

.bento{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:12px;margin-bottom:12px;grid-auto-flow:row dense}
.bento>*{margin:0!important;min-width:0}.b-2{grid-column:span 2}.b-4{grid-column:span 4}.b-5{grid-column:span 5}.b-6{grid-column:span 6}.b-7{grid-column:span 7}.b-12{grid-column:span 12}.r-2{grid-row:span 2}
.bento .kt.hero{display:flex;flex-direction:column;justify-content:space-between}.bento .kt.hero .kt-v{font-size:38px}.bento .kt.hero .kt-sp,.bento .kt.hero .spk{height:70px}
.bento .hl{margin:0}.dfw{background:#fff;border:1px solid #e6ddff;border-radius:18px;padding:14px 18px;box-shadow:0 6px 20px rgba(80,60,160,.08);background:linear-gradient(135deg,#fff,#f7f4ff)}
.dft{font-weight:800;color:#4b2fb3;font-size:14px;margin-bottom:6px}ul.df{margin:0;padding-left:18px;display:grid;gap:4px;font-size:13.5px;line-height:1.55}
.chs{display:grid;gap:10px}.chs .kt{box-shadow:none;background:#f7f9fc}
table.mv td.mn{text-align:left;white-space:nowrap;max-width:230px;overflow:hidden;text-overflow:ellipsis;font-weight:600}table.mv tr.sub td{background:#f7f9fc;text-align:left;font-weight:700;font-size:12px;color:#56607a}
.mb{height:9px;background:#f0f2f7;border-radius:5px;overflow:hidden}.mb i{display:block;height:100%;border-radius:5px}.mb i.n{background:#e0675d}.mb i.p{background:#4f7be3}
.mn small.bg{display:inline-block;background:#eef1f6;color:#66708a;border-radius:4px;padding:0 4px;margin-right:4px;font-size:12px}
.cb-b i,.mb i{min-width:2px}
.tg{display:inline-block;border-radius:999px;padding:1px 8px;font-size:12px;font-weight:800}.tg.ev{background:#fde8e6;color:#b42318}.tg.ss{background:#e8f0ff;color:#2f5fd0}.tg.sa{background:#fff3dc;color:#a15c00}.tg.na{background:#eef1f6;color:#66708a}
@media(max-width:1000px){.b-5,.b-6,.b-7{grid-column:span 12}}
@media(max-width:700px){table.mvt td:nth-child(2),table.mvt th:nth-child(2){display:none}table.mv td.mn{max-width:none;white-space:normal;overflow:visible;line-height:1.35;min-width:104px}table.mv td.mn small.bg{display:block;background:transparent;padding:0;font-weight:500}table.mv th,table.mv td{padding-left:5px;padding-right:5px}.bento{grid-template-columns:1fr 1fr;gap:8px}.bento>*{grid-column:span 2}.bento>.kt.b-2{grid-column:span 1}.r-2{grid-row:auto}.bento .kt.hero .kt-v{font-size:28px}}
.cp-top{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;margin:2px 2px 12px;flex-wrap:wrap}.cp-k{font-size:12px;font-weight:800;color:#2f5fd0;letter-spacing:.02em}.cp-t{font-size:22px;font-weight:800;letter-spacing:-.03em;color:#0c1d3e}
.seg{display:inline-flex;background:#eef1f6;border-radius:10px;padding:3px;gap:2px}.sg{border:0;background:transparent;padding:5px 11px;border-radius:8px;font:600 12px inherit;font-family:inherit;color:#56607a;cursor:pointer}.sg.on{background:#fff;color:#0c1d3e;box-shadow:0 1px 3px rgba(16,24,40,.12)}
.hl{background:linear-gradient(135deg,#0f2552,#1d3f8f);color:#e8eefc;border-radius:18px;padding:16px 18px;margin-bottom:14px;box-shadow:0 12px 30px rgba(20,45,110,.25);display:grid;gap:10px}
.hl-i{display:flex;gap:12px;align-items:flex-start;font-size:14.5px;line-height:1.55}.hl-i b{color:#fff}.hl-n{flex:0 0 auto;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:2px 10px;font-size:12px;font-weight:800;color:#fff;margin-top:1px}
.hl .pos{color:#8fb4ff}.hl .neg{color:#ff9d93}.hl a.go{color:#fff;text-decoration:underline;text-underline-offset:3px;cursor:pointer;font-weight:700}
.kts{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px;margin-bottom:14px}.kts.two-c{grid-template-columns:1fr 1fr;margin:0}
.kt{background:#fff;border:1px solid #eef1f6;border-radius:16px;padding:14px 16px 10px;box-shadow:0 1px 2px rgba(16,24,40,.04),0 6px 20px rgba(16,24,40,.06);position:relative;overflow:hidden}
.kt-t{font-size:12px;font-weight:700;color:#66708a}.kt-v{font-size:26px;font-weight:800;letter-spacing:-.03em;color:#0c1d3e;font-variant-numeric:tabular-nums;margin:3px 0}.kt-s{font-size:12px;color:#66708a;font-variant-numeric:tabular-nums;line-height:1.5}.kt-s small{color:#8a93a8}
.kt-sp{margin-top:6px;height:34px}.spk{width:100%;height:34px;display:block}
.kt.hero{background:linear-gradient(135deg,#ffffff,#f3f7ff);border-color:#dde7fb}.kt.fc{background:#fbfaff;border-style:dashed;border-color:#d9d2ff}
.prog{position:relative;height:7px;background:#eef1f6;border-radius:99px;margin-top:7px}.prog i{position:absolute;left:0;top:0;bottom:0;border-radius:99px}
section.cp{background:#fff;border:1px solid #eef1f6;border-radius:18px;padding:16px 18px;margin-bottom:14px;box-shadow:0 1px 2px rgba(16,24,40,.04),0 6px 20px rgba(16,24,40,.06)}
.cp-h{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-bottom:10px}.cp-h h3{margin:0;font-size:16px;font-weight:800;letter-spacing:-.02em;color:#0c1d3e}.cp-s{font-size:12px;color:#66708a}.cp-tools{margin-left:auto}
svg.quad,svg.brg{width:100%;height:auto;display:block}.kt.hero .kt-sp svg.mbars{width:100%;height:118px;display:block}.qlist{display:none;flex-direction:column;gap:6px;margin-top:8px}.qrow{display:flex;flex-wrap:wrap;gap:4px;align-items:center;font-size:12.5px}.qrow>b{width:100%;font-size:12px;color:#56607a}.qrow>b em{font-style:normal;color:#8a93a8}.qrow span{background:#f3f5fa;border-radius:999px;padding:3px 9px;cursor:pointer}.qrow span small{color:#8a93a8}.qrow.r span{background:#fdecea;color:#8f1c14}.qrow.r>b{color:#b42318}.qrow.b span{background:#eaf0fd}.qz{font-size:12px;font-weight:700;fill:#8a93a8}.ax{font-size:11px;fill:#8a93a8}.ql{font-size:10.5px;font-weight:700;fill:#2b3550;paint-order:stroke;stroke:#fff;stroke-width:3px}.qp{cursor:pointer}.qp:hover circle{fill-opacity:1}
.qlg{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:#66708a;margin-top:6px}.qlg i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px;vertical-align:-1px}
.hmw{overflow-x:auto}table.hm{border-collapse:separate;border-spacing:3px;width:100%;font-size:12px;font-variant-numeric:tabular-nums}table.hm th{font-weight:700;color:#66708a;padding:4px;font-size:12px}
table.hm td.hc{text-align:center;border-radius:6px;padding:7px 4px;min-width:38px;font-weight:700;cursor:pointer;transition:transform .1s}table.hm td.hc:hover{transform:scale(1.08);box-shadow:0 2px 8px rgba(0,0,0,.18)}
table.hm td.hn{white-space:nowrap;font-weight:700;color:#2b3550;padding-right:8px;cursor:pointer}table.hm tr.me td.hn{color:#2f5fd0}table.hm tr.hreg td{border-top:2px solid #c9d1e0}table.hm tr.hreg td.hn{color:#0c1d3e}
.cbs{display:grid;gap:5px}.cb{display:grid;grid-template-columns:minmax(110px,190px) 1fr 110px;gap:10px;align-items:center;font-size:12.5px;cursor:pointer;padding:2px 4px;border-radius:8px}.cb:hover{background:#f6f9ff}.cb.ne{cursor:default;color:#66708a}
.cb-n{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600}.cb-b{position:relative;height:14px}.cb-z{position:absolute;left:50%;top:-3px;bottom:-3px;border-left:1px solid #c9d1e0}.cb-b i{position:absolute;top:0;bottom:0;border-radius:4px}.cb-b i.n{background:linear-gradient(90deg,#f08a80,#d4342b)}.cb-b i.p{background:linear-gradient(90deg,#2f5fd0,#6f97ef)}.cb.ne .cb-b i{background:repeating-linear-gradient(45deg,#c9d0dd 0 6px,#dde2ea 6px 12px)}.cb-b em.ov{position:absolute;right:2px;top:-3px;font-style:normal;font-weight:800;color:#66708a}
.cb b{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.cb b small{font-weight:500;margin-left:3px}
.bv{font-size:12px;font-weight:800;fill:#0c1d3e}.bl{font-size:12px;fill:#56607a;font-weight:600}.bl.n{fill:#d4342b}.bl.p{fill:#1f56c9}
h4.sh{margin:0 0 6px;font-size:13px}h4.sh.n{color:#d4342b}h4.sh.p{color:#1f56c9}.more{text-align:right;margin-top:8px}.more a{color:#2f5fd0;font-weight:700;cursor:pointer;font-size:13px}
#gsearch{border:1px solid var(--line);border-radius:10px;padding:7px 12px;font-size:14px;font-family:inherit;width:150px}
.navtop{display:flex;gap:4px}.navtop .tab{border-radius:10px 10px 0 0}
@media(max-width:700px){
 .navtop{position:fixed;left:0;right:0;bottom:0;z-index:45;background:rgba(255,255,255,.96);backdrop-filter:blur(12px);border-top:1px solid var(--line);padding:6px 6px calc(6px + env(safe-area-inset-bottom));justify-content:space-around;flex-wrap:nowrap!important;box-shadow:0 -4px 16px rgba(16,24,40,.08)}
 .navtop .tab{flex:1;text-align:center;font-size:12px!important;padding:8px 2px!important;border:0!important;border-radius:10px!important;background:transparent;color:#66708a}
 .navtop .tab.on{background:#0c1d3e!important;color:#fff!important}
 body{padding-bottom:72px}#totop{bottom:84px}
 .ctrl{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:#fff!important}
 .qw{overflow:visible}.qw svg.quad{min-width:0}.ql{font-size:15px}.qz{font-size:16px}.ax{font-size:15px}.qlist{display:flex}
 table.hm td.hn{position:sticky;left:0;background:#fff;z-index:1;box-shadow:4px 0 6px -4px rgba(0,0,0,.15)}
 .ctrl .row>.note{display:none}.ctrl .row{margin:3px 0}#gsearch{flex:1 1 110px;width:auto;padding:6px 10px;font-size:13px}.myb{padding:5px 9px}
 header .hbtn{padding:3px 9px;font-size:12px}details.hn{display:none}
 .cp-t{font-size:19px}.hl{padding:14px}.hl-i{font-size:13.5px}.kts{grid-template-columns:1fr 1fr;gap:8px}.kt{padding:11px 12px 8px}.kt-v{font-size:20px}.kt.hero{grid-column:span 2}
 .cb{grid-template-columns:96px 1fr 84px;gap:6px;font-size:12px}#gsearch{width:100%}
 section.cp{padding:13px 12px;border-radius:14px}
}`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
})();
