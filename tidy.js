/* 매출 화면 정리 (2026-12-24)
   - 큰 탭 4개: 요약 · 매장 · 상품 · 분석. 기간(주차·월·연도)은 맨 위 한 곳에서만 고르고 모든 탭에 똑같이 적용
   - 요약은 큰 지표 → 세부 지표 → 이유 → 먼저 볼 매장·할 일 순서
   - 계산은 app.js·cockpit.js·weekly.js·hub.js·area.js의 것을 그대로 씀. 여기서는 배치만 맡음
   - 월 마감 자료만 있는 항목은 주차에서 '최근 마감월'을 보여 주고 그렇다고 적음
   - 누계와 연도는 「연도」 하나로 합침(2026-12-30). 월 마감이 있는 해는 월 마감, 없는 해(2027년 초)는 주차 합으로 같은 화면을 만듦(weekly.js virtYear) */
(function(){
if(typeof document==='undefined')return;
const R0='대경지역',C=window.CK,K=window.WKV,A=window.AREA,U=window.HUBUI;
const isR=()=>S.group===R0,YTD=()=>S.D.meta.periods.find(p=>p.startsWith('누계'));
const sn=C.SN,wk=()=>S.pm==='wk',yr=()=>S.pm==='yr',vir=()=>K.isVirt(),mon=()=>S.pm==='m'||(yr()&&!vir());   // mon: 월 마감 자료로 보는 중
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{if(typeof viewing==='function'&&viewing())return;try{localStorage.setItem(k,v)}catch(e){}};
S.pm=S.pm||'wk';

// ── 탭
const GRP=[['sum','요약','res',['sum','kpi']],['sto','매장','st',['sto']],['prd','상품','prd',['brd','bun','best','inv']],['ana','분석','why',['tr','why','sb','tz','ins','peer','area']]];
const NM={sum:'요약',kpi:'KPI 목표',sto:'매장',brd:'브랜드',bun:'분류',best:'베스트',inv:'재고',tr:'추이',why:'원인',sb:'매장×브랜드',tz:'시간대',ins:'인시',peer:'동업계',area:'상권',brief:'월간 브리핑',ai:'AI 분석'};
const subsOf=g=>g[3].filter(x=>!(x==='inv'&&!mon())&&!(x==='sb'&&!isR())&&!(vir()&&['sb','tz','ins','peer'].includes(x)));
const grpOf=t=>GRP.find(g=>g[3].includes(t))||GRP[0];
NAV.length=0;GRP.forEach(g=>NAV.push([g[0],g[1],g[3]]));
Object.keys(SUBN).forEach(k=>delete SUBN[k]);Object.assign(SUBN,NM);
TABS.length=0;Object.entries(NM).forEach(x=>TABS.push(x));
// 예전 화면 이름(주소·링크) → 새 자리
const OLD={cock:['sum','yr'],summary:['sum','yr'],wk:['sum','wk'],yr:['sum','yr'],home:['sto'],todo:['sum']};

// ── 기간
const lastM=()=>LASTM()+'월';
const mP=()=>wk()?lastM():yr()?YTD():S.period;                       // 월 마감 자료를 볼 때 쓰는 기간
const withP=(P,f)=>{const o=S.period;S.period=P;try{return f()}finally{S.period=o}};
const YL=()=>K.yy(K.yrOf()),PL=()=>wk()?(S.D.wk?K.wname(K.curW()):'주차'):yr()?`${YL()} ${K.srcL()}`:mL(S.period);
const mL=p=>K.years().length>1?`${K.yy(K.monY())} ${p}`:p;   // 새해 주차가 들어오면 월 마감에도 해를 적음
window.PLAB=PL;
const monNote=()=>mon()?'':`<div class="ti-info">이 항목은 월 마감 자료만 있어 <b>${plabel(mP())}</b> 기준으로 보여 줍니다.</div>`;

// ── 작은 부품
const sgn=(v,t)=>v==null||isNaN(v)?'<span class="ti-0">-</span>':`<span class="${Math.abs(v)<0.0005?'ti-0':v<0?'neg':'pos'}">${t}</span>`;
const pS=v=>sgn(v,(v>0?'+':'')+(v*100).toFixed(1)+'%'),ppS=v=>sgn(v,(v>0?'+':'')+(v*100).toFixed(1)+'%p');
const box=(t,body,o={})=>`<section class="cp ${o.cls||''}">${t?`<div class="cp-h"><h3>${t}</h3>${o.sub?`<span class="cp-s">${o.sub}</span>`:''}${o.go?`<a class="ti-go" data-tt="${o.go[0]}">${o.go[1]} ›</a>`:''}${o.tools||''}</div>`:''}${body}</section>`;
const fold=(t,body,o={})=>body?`<details class="ti-fold" data-fold="${o.k||t}" ${S.fo&&S.fo[o.k||t]?'open':''}><summary>${t}${o.sub?`<small>${o.sub}</small>`:''}</summary><div class="ti-fb">${body}</div></details>`:'';
const seg=(attr,cur,L)=>`<div class="ti-seg" role="group">${L.map(([k,t])=>`<button ${attr}="${k}" class="${cur===k?'on':''}" aria-pressed="${cur===k}">${t}</button>`).join('')}</div>`;
const big=(o)=>`<section class="cp ti-big"><div class="ti-l">${o.lab}</div><div class="ti-v">${o.v}</div><div class="ti-3">${o.L.map(x=>`<div><span>${x[0]}</span><b>${x[1]}</b><small>${x[2]||''}</small></div>`).join('')}</div>${o.ach!=null?`<div class="ti-bar" title="목표 달성률"><i class="${o.ach>=1?'ok':''}" style="width:${Math.min(100,o.ach*100)}%"></i></div>`:''}${o.x||''}</section>`;
const achB=a=>a==null?'<span class="ti-0">목표 없음</span>':`<span class="${a>=1?'pos':'neg'}">${C.pc(a)}</span>`;
const gapT=(t,g)=>g?`${fA(Math.abs(t-g))} ${t>=g?'초과':'부족'}`:'';
// 세부 지표 표: [이름, 금년, 전년비, 전년, 비교 매장 값]
const mtab=(L,h)=>`<table class="ti-m"><thead><tr><th>지표</th><th>${h||'금년'}</th><th>전년비</th></tr></thead><tbody>${L.filter(Boolean).map(r=>`<tr class="${r[5]||''}"><td>${r[0]}</td><td><b>${r[1]}</b>${r[3]&&!/^(0|-|0\.0%)$/.test(r[3])?`<small>전년 ${r[3]}</small>`:''}</td><td>${r[2]}${r[4]?`<small>비교 매장 ${r[4]}</small>`:''}</td></tr>`).join('')}</tbody></table>`;
const cmpv=(a,b,f)=>a==null||b==null||f(a)===f(b)?'':f(b);
// 요약의 금액: 억 단위에서도 1억이 안 되면 만으로(0.14억 → 1,379만)
const fA=v=>v!=null&&S.unit==='억'&&Math.abs(v)<1e8?fEok(v):C.fU(v);
const won=v=>v==null?'-':fN(v)+'원';

// ══════════ 요약
function whyLine(k,lab){const d=drv(k);if(!d)return '<p class="ti-p">전년 비교 자료가 없어 이유를 나눠 볼 수 없습니다(신규·리뉴얼 기간).</p>';
 const o=[0,1,2].sort((a,b)=>d.D<0?d.c[a]-d.c[b]:d.c[b]-d.c[a]);
 return `<p class="ti-p">매장매출이 전년보다 ${C.fUs(d.D)}. <b>${DN[o[0]].replace('(매장)','')}</b> ${pS(d.g[o[0]])}의 영향이 가장 큽니다.</p><div class="ti-w">${[0,1,2].map(i=>`<span>${DN[i].replace('(매장)','')} <b>${C.fUs(d.c[i])}</b></span>`).join('')}</div>`}
const stRows=(L,h)=>`<table class="ti-s"><thead><tr><th>매장</th>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${L.map(r=>`<tr class="clk" data-g="${r[0]}"><td>${sn(r[0])}</td>${r.slice(1).map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
function sumMonth(){const P=S.period,G=S.group,c=C.core(P,G);if(!c)return '<div class="banner">자료가 없습니다.</div>';
 const Y=yr()?K.yrData():null,e=Y&&Y.asof.slice(5).replace(/^0?(\d+)-0?(\d+)$/,'$1/$2');
 const m=MX(P,G),b=S.basis,tr=S.D.trend[BK[b]][G],hap=b==='합계';
 let h=big({lab:`${b==='합계'?'실적합계':b} · ${gname(G)} · ${PL()}`,v:fA(m.hv),ach:c.ach,
  L:[['목표 달성률',achB(c.ach),c.tgt?gapT(c.tot,c.tgt)+(hap?'':' (합계 기준)'):''],['전년비',pS(m.yoy),m.hp?`전년 ${fA(m.hp)}${cmpv(m.hv,m.hm,fA)?` · 비교 매장 ${fA(m.hm)}`:''}`:'신규·리뉴얼'],...(Y?[[Y.done?'연간 실적':'연말 예상',Y.fc==null?'<span class="ti-0">-</span>':fA(Y.fc),Y.fc==null?(Y.y==null?'전년 비교 없음':'8주 자료부터'):Y.py?`${K.yy(Y.Y-1)} ${fA(Y.py)} 대비 ${pS(Y.fc/Y.py-1)}`:'추정']]:[])],
  x:Y&&!Y.done&&Y.a>m.hv?`<div class="ti-now">1/1~${e} 매출은 <b>${fA(Y.a)}</b>${Y.pre?` (${Y.pre} 포함)`:''}</div>`:''});
 if(Y)h+=Y.verdict;
 h+=box('세부 지표',mtab([
  hap&&['매장매출',fA(m.off),pS(m.yoyOff),fA(m.poff),cmpv(m.off,m.moff,fA)],
  !hap&&['실적합계',fA(m.tot),pS(m.yoyTot),fA(m.ptot),cmpv(m.tot,m.mtot,fA)],
  b!=='재고통합'&&['재고통합',fA(m.intv),pS(m.yoyInt),fA(m.pint),''],['재고통합 비중',C.pc(m.intShare),'',''],
  ['입점객',fN(c.k.cy_vis)+'명',pS(dv(yc(c.k,'vis'),c.k.py_vis)),fN(c.k.py_vis),cmpv(c.k.cy_vis,yc(c.k,'vis'),fN),'g'],
  ['구매전환율'+dqB(G,P,'입점객'),C.pc(m.conv),ppS(m.convM!=null&&m.pconv!=null?m.convM-m.pconv:null),C.pc(m.pconv),cmpv(m.conv,m.convM,C.pc)],
  ['객단가 · 합계',won(m.atv),pS(dv(m.atvM,m.patv)),fN(m.patv),cmpv(m.atv,m.atvM,fN),'g'],['객단가 · 매장',won(m.atvOff),pS(dv(m.atvOffM,m.patvOff)),fN(m.patvOff),cmpv(m.atvOff,m.atvOffM,fN)],['객단가 · 재고통합',won(m.atvInt),pS(dv(m.atvIntM,m.patvInt)),fN(m.patvInt),cmpv(m.atvInt,m.atvIntM,fN)],
  ['인시생산성',c.ip?won(c.ip):'-',pS(c.ipy),fN(c.pip),cmpv(c.ip,c.ipm,fN),'g'],
  ['이익율',C.pc(m.prof),ppS(m.profM!=null&&m.pprof!=null?m.profM-m.pprof:null),C.pc(m.pprof),cmpv(m.prof,m.profM,C.pc)],['에누리율',C.pc(m.disc),ppS(m.discM!=null&&m.pdisc!=null?m.discM-m.pdisc:null),C.pc(m.pdisc),cmpv(m.disc,m.discM,C.pc)]])+
  `<div class="note">객단가 매장 = 재고통합을 뺀 매장매출 ÷ 매장 구매객 · 인시생산성 = 실적합계 ÷ 근무시간 · 전년비는 전년 실적이 있는 매장·월끼리 비교하고, 신규점 때문에 값이 다르면 「비교 매장」 값을 함께 적음 · 입점객이 없는 매장·월의 구매객은 전환율에서 뺌${Y?` · 이 화면은 모두 ${K.srcL()} 기준${vir()?'(월 마감 전이라 주차 자료를 더함, 전년비는 회사 기준 전년 같은 날짜, 인시생산성 전년은 작년 같은 달 마감)':''}${Y.done?'':` · 연말 예상 = 1/1~${e} 매출 + 남은 기간의 전년 같은 요일 매출 × (1+전년비), 문 닫은 매장은 뺌 · 추정`}`:''}</div>`,{cls:'ti-a'});
 h+=`<div class="ti-col">`+box('왜 이렇게 됐나',whyLine(c.k),{go:['why','원인']});
 h+=isR()?worstMonth(P):rankMonth(P,G);
 if(!Y)h+=box('월별 흐름',legend([[CY,'금년'],[PY,'전년']])+barChart(MONTHS().map(x=>x+'월'),[{name:'금년',color:CY,vals:tr.cy},{name:'전년',color:PY,vals:tr.py}],{h:200})+'<div class="note">전년 막대가 없는 달은 신규·리뉴얼로 비교에서 뺀 기간</div>',{sub:b,go:['tr','추이']});h+=`</div>`;
 h+=isR()||vir()?'':todoCards(P,G);
 return `<div class="ti-g">${h}</div>`+(Y?Y.ach:'')+exBanner(G,P)+(vir()?'':moreLinks())}
function worstMonth(P){const L=S.D.meta.stores.map(s=>({s,c:C.core(P,s)})).filter(x=>x.c&&x.c.ach!=null),bad=L.filter(x=>x.c.ach<1&&x.c.yoy!=null&&x.c.yoy<0).sort((a,b)=>a.c.ach-b.c.ach);
 return box('먼저 볼 매장',bad.length?stRows(bad.slice(0,5).map(x=>[x.s,achB(x.c.ach),pS(x.c.yoy)]),['달성률','전년비']):'<p class="ti-p">목표 미달과 역신장이 겹친 매장이 없습니다.</p>',{sub:`목표 미달·역신장 ${bad.length}곳${bad.length>5?' 중 5곳':''}`,go:['sto','전체']})}
function rankMonth(P,G){const all=S.D.meta.stores.map(s=>({s,c:C.core(P,s)})).filter(x=>x.c),rk=(f)=>{const L=all.filter(x=>f(x.c)!=null&&x.c.tot).sort((a,b)=>f(b.c)-f(a.c)),i=L.findIndex(x=>x.s===G);return i<0?'-':`${i+1}<small> / ${L.length}위</small>`};
 return box('지역 안에서의 위치',`<div class="ti-3 r">${[['매출',c=>c.tot],['달성률',c=>c.ach],['전년비',c=>c.yoy],['인시생산성',c=>c.ip]].map(x=>`<div><span>${x[0]}</span><b>${rk(x[1])}</b></div>`).join('')}</div>`,{sub:'22곳 중'})}
// 점장 면담에 바로 쓰는 카드: 할 일 · 좋아진 점/나빠진 점 · 자세히
function todoCards(P,G){if(!S.D.adv)return '';return withP(P,()=>{const M=AV(),t=M.todo&&M.todo[G];if(!t)return '';const st=t.status,am=AM();
 const li=a=>a.length?ul(a):'<p class="ti-p ti-0">해당 없음</p>';
 return box('이 매장 할 일',t.todo.map((x,i)=>`<div class="todo"><div class="n">${i+1}</div><div><b>${x[1]}</b><div class="w">${x[0]} · ${x[2]}</div></div></div>`).join('')+(A?A.todoItems(G,t.todo.length):''),{sub:`${am} 마감 기준`,cls:'ti-a'})+
  box('면담 자료',`<div class="ti-gb"><div><h4>좋아진 점</h4>${li(t.good)}</div><div><h4>나빠진 점</h4>${li(t.bad)}</div></div>`+
   fold('왜 이런 흐름이었을까 · 점검할 것',`<p class="ti-p">${t.ai}</p><h4>확인된 사실</h4>${li(t.facts)}<h4>매장에서 점검할 것</h4>${li(t.checks)}<h4>주의해서 볼 지표</h4><p class="ti-p">${t.watch.map(w=>w.join(' ')).join(' · ')}</p><h4>다음 달에 확인할 숫자</h4>${li(t.next)}`,{k:'why2'})+
   fold('주차별 상세',`<p class="ti-p">1~${am} 누계 달성률 <b>${fP(st.cum)}</b> · 목표와 차이 ${fDM(st.cgap)}</p><div class="tw"><table class="t"><thead><tr><th>주차</th><th>기간</th><th>매장매출</th><th>전년</th><th>전년비</th><th>주간 달성률</th></tr></thead><tbody>${wkRows(t.weeks)}</tbody></table></div>`,{k:'wkd'}),{sub:`${am} 마감 기준`})})}
const moreLinks=()=>`<div class="ti-more"><a data-tt="brief">월간 브리핑 문장 ›</a><a data-tt="ai">AI 분석에 물어보기 ›</a></div>`;
function sumWeek(){const G=S.group,i=K.curW(),b=S.basis,k=K.kpW(G,i),kl=K.kpLike(G,i),k0=K.kpW(G,i-1),v=K.amt(G,i),pv=i>=52?K.amt(G,i-52):null,yo=K.yoyW(G,i),wo=K.wowW(G,i),[a,z]=K.dts(i),sk=K.streak(G,i);
 const ach=k&&k.target?k.cy_tot/k.target:null,q=(x,y)=>x!=null&&y?x/y:null,noK='<span class="ti-0">자료 없음</span>';
 let h=big({lab:`${b==='합계'?'실적합계':b} · ${gname(G)} · ${K.wname(i)} (${a}~${z})`,v:fA(v),ach,
  L:[['목표 달성률',ach==null?noK:achB(ach),k&&k.target?gapT(k.cy_tot,k.target)+(b==='합계'?'':' (합계 기준)'):'26년 12월부터'],['전년비',pS(yo),sk>=2?`<em>${sk}주 연속 전년 미달</em>`:pv?`전년 ${fA(pv)}`:''],['전주비',pS(wo),i>0?`전주 ${fA(K.amt(G,i-1))}`:'']]});
 const ip=k&&k.h?k.cy_tot/k.h:null,ip0=k0&&k0.h?k0.cy_tot/k0.h:null;
 h+=box('세부 지표',k&&k.cy_tot?mtab([
  ['매장매출',fA(K.amt(G,i,'off')),pS(K.yoyW(G,i,'off')),i>=52?fA(K.amt(G,i-52,'off')):''],['재고통합',fA(K.amt(G,i,'int')),pS(K.yoyW(G,i,'int')),i>=52?fA(K.amt(G,i-52,'int')):''],
  k.cy_vis&&['입점객',fN(k.cy_vis)+'명',pS(dv(kl.cy_vis,kl.py_vis)),fN(kl.py_vis),cmpv(k.cy_vis,kl.cy_vis,fN),'g'],
  k.cy_vis&&['구매전환율',C.pc(q(k.cy_buy,k.cy_vis)),ppS(kl.py_vis?q(kl.cy_buy,kl.cy_vis)-q(kl.py_buy,kl.py_vis):null),kl.py_vis?C.pc(q(kl.py_buy,kl.py_vis)):'',cmpv(q(k.cy_buy,k.cy_vis),q(kl.cy_buy,kl.cy_vis),C.pc)],
  k.cy_cnt&&['객단가 · 합계',won(q(k.cy_tot,k.cy_cnt)),pS(dv(q(kl.cy_tot,kl.cy_cnt),q(kl.py_tot,kl.py_cnt))),fN(q(kl.py_tot,kl.py_cnt)),cmpv(q(k.cy_tot,k.cy_cnt),q(kl.cy_tot,kl.cy_cnt),fN),'g'],
  k.cy_buy&&['객단가 · 매장',won(q(k.cy_off,k.cy_buy)),pS(dv(q(kl.cy_off,kl.cy_buy),q(kl.py_off,kl.py_buy))),fN(q(kl.py_off,kl.py_buy)),cmpv(q(k.cy_off,k.cy_buy),q(kl.cy_off,kl.cy_buy),fN)],
  k.cy_cnt&&['구매 객수',fN(k.cy_cnt)+'명',pS(dv(kl.cy_cnt,kl.py_cnt)),fN(kl.py_cnt),cmpv(k.cy_cnt,kl.cy_cnt,fN)],
  ip&&['인시생산성',won(ip),ip0?`${pS(dv(ip,ip0))}<small>전주비</small>`:'','','','g'],k.h&&['근무시간',fN(k.h)+'시간','','']])+
  `<div class="note">객단가 매장 = 재고통합을 뺀 매장매출 ÷ 매장 구매객 · 인시생산성 = 실적합계 ÷ 근무시간 · 매출 전년비 = 364일 전 같은 요일 주, 입점객·전환율·객단가 전년비 = 전년 같은 날짜(회사 기준) · 지역은 비교 가능 매장끼리 · ${S.D.wk.note}. 재고통합 과거 주차는 월 공식값을 그 달 매장매출 날짜 비중으로 나눈 값, 26년 12월부터는 주차 공식값</div>`:`<p class="ti-p">입점객·객단가·목표는 주차 기간별 매출분석을 받은 주(26년 12월 1주부터)만 있습니다.</p>`,{cls:'ti-a'});
 h+=`<div class="ti-col">`+(isR()?worstWeek(i):K.rankCard(G,i))+K.cumCard(G,i)+`</div>`;
 if(!isR())h+=todoCards(lastM(),G);
 return `<div class="ti-g">${h}</div>`+moreLinks()}
function worstWeek(i){const L=S.D.meta.stores.map(s=>{const k=K.kpW(s,i);return {s,sk:K.streak(s,i),y:K.yoyW(s,i),a:k&&k.target?k.cy_tot/k.target:null}}).filter(x=>x.y!=null&&x.y<0&&(x.a==null||x.a<1)).sort((a,b)=>(a.a??9)-(b.a??9)||a.y-b.y);
 return box('먼저 볼 매장',L.length?stRows(L.slice(0,5).map(x=>[x.s,achB(x.a),pS(x.y),x.sk>=2?`<em class="ti-k">${x.sk}주</em>`:'-']),['달성률','전년비','연속 미달']):'<p class="ti-p">목표 미달과 역신장이 겹친 매장이 없습니다.</p>',{sub:`목표 미달·역신장 ${L.length}곳${L.length>5?' 중 5곳':''}`,go:['sto','전체']})}

// ══════════ 매장
const SV={ach:'달성률',yoy:'전년비',drv:'감소 요인',amt:'매출',kpi:'지표',yr:'연간'};
function stoMonth(){const P=S.period,v=S.sv==='yr'&&!yr()?'ach':S.sv||'ach',b=S.basis,Y=v==='yr'?K.yrData():null,YS=Y?Y.stores():{},ye=g=>{const o=YS[g]||{};return {ya:o.a,fc:o.fc,fd:o.fc&&o.py?o.fc/o.py-1:null,hit:o.hn?o.hit:null,hn:o.hn}};
 const rows=S.D.meta.stores.map(s=>{const m=MX(P,s),c=C.core(P,s),d=c&&drv(c.k);return Object.assign({},m,ye(s),{s,gap:c&&c.tgt?c.tot-c.tgt:null,dl:m.hp?m.hm-m.hp:null,D:d&&d.D,g0:d&&d.g[0],g1:d&&d.g[1],g2:d&&d.g[2],w:d?(()=>{const i=[0,1,2].sort((x,y)=>d.c[x]-d.c[y])[0];return d.c[i]<0?DN[i].replace('(매장)',''):'모두 증가'})():null,sus:suspect(d)})});
 const heat=x=>x==null?'-':`<i class="ti-h" style="background:${C.yoyC(x)};color:${C.txtOn(C.yoyC(x))}">${(x>=0?'+':'')+(x*100).toFixed(1)}%</i>`,dot=a=>`<span class="dot" style="background:${dotC(a)}"></span>`,f1=x=>C.pc(x);
 const COL={ach:[['ach','달성률',(x)=>dot(x)+achB(x),1],['gap','목표 차이',C.fUs],['yoyTot','전년비',pS]],
  yoy:[['yoy','전년비',pS,1],['dl','증감액',C.fUs],['ach','달성률',achB]],
  drv:[['D','매장매출 증감',C.fUs,1],['g0','입점객',heat],['g1','전환율',heat],['g2','객단가',heat],['w','가장 큰 감소',x=>x||'-']],
  amt:[['hv',b==='합계'?'실적합계':b,C.fU,-1],['off','매장매출',C.fU],['intv','재고통합',C.fU],['share0','지역 비중',f1]],
  kpi:[['atv','객단가 합계',fN,-1],['atvOff','객단가 매장',fN],['atvInt','객단가 재고통합',fN],['conv','전환율',f1],['ip','인시생산성',fN],['prof','이익율',f1],['disc','에누리율',f1]],
  yr:Y&&[['ya','1/1~'+Y.asof.slice(5).replace(/^0?(\d+)-0?(\d+)$/,'$1/$2'),x=>x?C.fU(x):'-',-1],...(Y.done?[]:[['fc','연말 예상',C.fU]]),['fd',K.yy(Y.Y-1)+' 대비',pS],['hit','목표 넘긴 달',(x,r)=>x==null?'-':`${x}<small> / ${r.hn}</small>`]]}[v];
 const T=rows.reduce((a,r)=>a+(r.hv||0),0);rows.forEach(r=>r.share0=T?r.hv/T:null);
 const so=S.ss&&S.ss.v===v?S.ss:{v,k:COL[0][0],d:COL[0][3]};
 rows.sort((x,y)=>{const p=x[so.k],q=y[so.k];if(p==null)return 1;if(q==null)return -1;return typeof p==='string'?so.d*p.localeCompare(q):so.d*(p-q)});
 const R=MX(P,R0),rc=C.core(P,R0),rd=drv(rc.k),tot={ach:rc.ach,gap:rc.tot-rc.tgt,yoyTot:R.yoyTot,yoy:R.yoy,dl:R.hm-R.hp,D:rd&&rd.D,g0:rd&&rd.g[0],g1:rd&&rd.g[1],g2:rd&&rd.g[2],w:null,hv:R.hv,off:R.off,intv:R.intv,share0:1,atv:R.atv,atvOff:R.atvOff,atvInt:R.atvInt,conv:R.conv,ip:rc.ip,prof:R.prof,disc:R.disc,...ye(R0)};
 const th=c=>`<th class="srt ${so.k===c[0]?'on':''}" data-ss="${c[0]}" aria-sort="${so.k===c[0]?(so.d>0?'ascending':'descending'):'none'}">${c[1]}${so.k===c[0]?(so.d>0?' ▲':' ▼'):''}</th>`;
 const note={ach:'파랑 100% 이상 · 빨강 100% 미만 · PC의 동그라미: 파랑 100% 이상, 노랑 90~100%, 빨강 90% 미만 · 달성률은 항상 실적합계(재고통합 포함) ÷ 목표',yoy:`${b} 기준 · 전년 실적이 있는 매장·월끼리 · 「-」는 신규·리뉴얼로 비교에서 뺀 매장`,drv:'매장매출 = 입점객 × 구매전환율 × 객단가 · 칸 색 = 전년비(빨강 감소, 파랑 증가)',amt:'재고통합 = online, 매장매출 = offline',kpi:'객단가 매장 = 재고통합을 뺀 매장 기준 · 인시생산성 = 실적합계 ÷ 근무시간',yr:'연말 예상 = 지금까지 매출 + 남은 기간의 전년 같은 요일 매출 × (1+그 매장 전년비) · 추정 · 「-」는 전년 비교를 할 수 없거나 자료가 8주보다 적은 매장'}[v];
 let h=seg('data-sv',v,Object.entries(SV).filter(x=>x[0]!=='yr'||yr()))+box('',`<div class="tw"><table class="t ti-t v-${v}"><thead><tr><th class="stk">매장</th>${COL.map(th).join('')}</tr></thead><tbody>${rows.map(r=>`<tr class="clk" data-g="${r.s}"><td class="stk">${sn(r.s)}${r.sus?' <span class="dqb" title="입점객과 전환율이 함께 크게 움직임 — 카운터 확인">⚠</span>':''}</td>${COL.map(c=>`<td>${c[2](r[c[0]],r)}${c[0]==='conv'?dqB(r.s,P,'입점객'):''}</td>`).join('')}</tr>`).join('')}<tr class="tot"><td class="stk">지역 전체</td>${COL.map(c=>`<td>${c[2](tot[c[0]],tot)}</td>`).join('')}</tr></tbody></table></div><div class="ti-hint">매장을 누르면 그 매장만 봅니다 · 제목을 누르면 순서가 바뀝니다</div><div class="note">${note}</div>`);
 h+=fold('월별 색 지도',seg('data-hm',S.hm,[['ach','달성률'],['yoy','전년비']])+C.heat()+`<div class="note">${S.hm==='ach'?'목표 달성률(%) · 회색 95~100 · 주황 90~95 · 빨강 90 미만(80 미만 진하게) · 연파랑 100 이상':'전년비(%) · 회색 ±3% 안 · 빨강 역신장(클수록 진하게) · 연파랑 성장'} · 칸을 누르면 그 매장·그 달</div>`,{k:'heat',sub:'22곳 × 1~'+LASTM()+'월'});
 h+=fold('매장별 증감 기여',C.contrib(P,0),{k:'ctb',sub:'지역 증감 = 매장 증감의 합'});
 h+=fold('매장 지도',C.quad(P)+'<div class="qlg"><span><i style="background:#1f56c9"></i>달성·성장</span><span><i style="background:#e3a400"></i>달성·역신장</span><span><i style="background:#7b8bb0"></i>미달·성장</span><span><i style="background:#d4342b"></i>미달·역신장</span><span><i style="background:#9aa3b5"></i>신규</span></div>',{k:'quad',sub:'달성률 × 전년비 점 그림'});
 return h+promo(R0)+dataCheck(P,rows)+exBanner(R0,P)}
function dataCheck(P,rows){const D=(S.D.meta.dq||[]).filter(x=>x[1]===P||P.startsWith('누계')),X=rows.filter(r=>r.sus);if(!D.length&&!X.length)return '';
 return fold('자료 확인이 필요한 매장',`<ul class="blist">${X.map(r=>`<li><b class="clk" data-g="${r.s}">${sn(r.s)}</b> 입점객 ${pS(r.g0)} · 전환율 ${pS(r.g1)}가 함께 크게 움직임 — 입점 카운터 교체·위치·집계 기준 확인</li>`).join('')}${D.map(x=>`<li><b class="clk" data-g="${x[0]}">${sn(x[0])}</b> ${x[1]} ${x[2]} — ${x[3]}</li>`).join('')}</ul>`,{k:'dq',sub:`${D.length+X.length}건`})}
function promo(G){const L=promoOf(G);return L.length?fold('운영 중·최근 행사',ul(L.map(x=>`${G===R0?`<b>${x.s.map(sn).join(' · ')}</b> — `:''}${x.from}${x.to?'~'+x.to:'~ 진행 중'} · ${x.t}`))+`<div class="note">지역장 입력 기준(${(S.D.promo||{}).asof||''}) · 행사 효과는 행사가 없는 비슷한 매장과 같은 기간 전년비로 비교</div>`,{k:'pro',sub:`${L.length}건`}):''}
function stoOne(){const G=S.group,P=mP();let h=`<a class="ti-back" data-tg="${R0}">‹ 22곳 표로</a>`;
 h+=wk()?K.rankCard(G,K.curW()):rankMonth(S.period,G);
 const tr=S.D.trend.tot[G];if(!wk()&&tr)h+=box('월별 실적합계',legend([[CY,'금년'],[PY,'전년']])+barChart(MONTHS().map(x=>x+'월'),[{name:'금년',color:CY,vals:tr.cy},{name:'전년',color:PY,vals:tr.py}],{h:200}));
 const pc=window.peerCard&&!vir()?window.peerCard(G,P,false):'';
 h+=(A?A.homeCard(G):'')+(pc?(mon()?'':monNote())+pc:'')+promo(G);
 return h+`<div class="ti-more"><a data-tt="sum">이 매장 지표·할 일 ›</a><a data-tt="why">매출 변화의 원인 ›</a></div>`}
function vSto(){if(!isR())return stoOne();return wk()?K.storeTable(K.curW()):stoMonth()}

// ══════════ 상품
const o1={bun:VIEWS.bun,brd:VIEWS.brd,best:VIEWS.best,inv:VIEWS.inv,tz:VIEWS.tz,ins:VIEWS.ins,peer:VIEWS.peer};
const spikesOf=(kind)=>fold('평소와 다르게 튄 항목',C.spikeTable(kind,S.period,S.group,10),{k:'spk',sub:'직전 3개월 평균과 비교'});
const mvBox=(t,kind,n)=>box(t,C.moveTable(kind,S.period,S.group,n||5),{sub:'전년 대비 증감액이 큰 순'})+'';
function vP(kind){return ()=>{const G=S.group,k=kind==='brd'?'b':'c';S.prk=k;
 if(wk()){const i=K.curW();return K.wkMovers(G,i,k)+K.prodWeek(G,i,'tab')}
 if(vir())return K.prodYear(G,K.yrData().wi);
 return mvBox(kind==='brd'?'신발 브랜드 증감':'분류 증감',kind==='brd'?'brand':'small')+spikesOf(kind==='brd'?'brand':'small')+(kind==='brd'?vBrd()+fold('상위 10개 막대로 보기',window.tiBars,{k:'bars'}):vBun())}}
function vBst(){if(vir())return `<div class="ti-info">연간 상품 순위는 월 마감 뒤에 나옵니다. 지금은 <b>${K.wname(K.last())}</b> 기준입니다.</div>`+K.prodWeek(S.group,K.last(),'best');if(wk())return K.prodWeek(S.group,K.curW(),'best');return monNote()+withP(mP(),()=>latestNote()+bestPanel()+o1.best())}

// ══════════ 분석
function vWhy2(){return monNote()+withP(mP(),()=>{const P=S.period,G=S.group,c=C.core(P,G),d=c&&drv(c.k),k=c&&c.k;if(!c)return '';
 let h='';
 if(d){const mx=Math.max(...d.c.map(Math.abs))||1;h+=box('매장매출 요인 분해',`<p class="ti-p">전년 ${C.fU(k.py_off)} → 금년 ${C.fU(k.py_off+d.D)} <b>(${C.fUs(d.D)})</b>${Math.abs(k.cy_off-k.py_off-d.D)>Math.abs(k.cy_off)*0.003?` · 신규·리뉴얼 ${C.fU(k.cy_off-k.py_off-d.D)} 별도`:''}</p>`+
   d.c.map((v,i)=>`<div class="ti-d"><span>${DN[i].replace('(매장)',' (매장)')}</span><b>${C.fUs(v)}</b><em>${pS(d.g[i])}</em><i><u class="${v<0?'n':'p'}" style="width:${Math.abs(v)/mx*100}%"></u></i></div>`).join('')+
   (suspect(d)?`<div class="banner">입점객 ${pS(d.g[0])}·전환율 ${pS(d.g[1])}가 동시에 크게 움직였습니다. 입점 카운터 교체·기준 변경을 먼저 확인해 주세요.</div>`:'')+
   `<div class="note">매장매출 = 입점객 × 구매전환율 × 객단가(매장매출 ÷ 매장 구매객). 세 요인의 몫을 전년 대비 증감액으로 나눔(로그 비율) · 재고통합 제외 · 전년 실적이 있는 매장·월끼리 · 전환율은 비율로 비교한 값이라 요약의 %p와 다르게 보일 수 있음</div>`)}
 else h+=box('매장매출 요인 분해',`<p class="ti-p">입점객 또는 전년 자료가 없어 나눌 수 없습니다${exNote(G,P)}.</p>`);
 h+=box('채널별 증감',k.py_off?`<table class="ti-m"><tbody>${[['매장매출','off'],['재고통합','int']].map(x=>`<tr><td>${x[0]}</td><td><b>${C.fUs(yc(k,x[1])-(k['py_'+x[1]]||0))}</b></td><td>${pS(dv(yc(k,x[1]),k['py_'+x[1]]))}</td></tr>`).join('')}</tbody></table>`:'<p class="ti-p">전년 비교 없음</p>',{sub:'전년 대비'});
 h=`<div class="ti-2">${h}</div>`;
 h+=`<div class="ti-more in"><a data-tt="sto" data-v="drv">매장별 요인 ›</a><a data-tt="brd">브랜드별 증감 ›</a><a data-tt="bun">분류별 증감 ›</a><a data-tt="area">상권 사건과 함께 보기 ›</a></div>`;
 return h})}
function vSb(){return monNote()+withP(mP(),()=>mvBox('매장 × 브랜드 증감','sb',8)+spikesOf('sb'))}
// 월별 지표 흐름(달성률·전환율·객단가·인시생산성·재고통합 비중)
function trKpi(){const G=S.group,f=m=>C.core(m,G),L=[...MONTHS().map(m=>m+'월'),YTD()];
 return box('월별 지표 흐름',`<div class="tw"><table class="t ti-t"><thead><tr><th class="stk">월</th><th>전년비</th><th>달성률</th><th>이익율</th><th>전환율</th><th>객단가 합계</th><th>객단가 매장</th><th>인시생산성</th><th>재고통합 비중</th></tr></thead><tbody>${L.map(m=>{const c=f(m);return c?`<tr class="${C.isY(m)?'tot':''}"><td class="stk">${C.isY(m)?'누계':m}</td><td>${pS(MX(m,G).yoy)}</td><td>${achB(c.ach)}</td><td>${C.pc(MX(m,G).prof)}</td><td>${C.pc(c.conv)}</td><td>${fN(c.atv)}</td><td>${fN(c.atvOff)}</td><td>${fN(c.ip)}</td><td>${C.pc(c.intSh)}</td></tr>`:''}).join('')}</tbody></table></div>`,{sub:S.basis==='합계'?'합계 기준':`전년비는 ${S.basis}, 나머지는 합계 기준`})}
// 월별 이익율: 금년(파랑)·전년(빨강) 선 + 월마다 전년 차이. 합계 기준, 차이는 전년 실적이 있는 매장끼리
function trProf(){const G=S.group,ms=MONTHS(),row=l=>{let t=0,p=0,mt=0,mp=0,pt=0,pp=0;l.forEach(m=>{const k=KXP(m+'월')[G];if(!k||!k.cy_tot||k.cy_prof==null)return;t+=k.cy_tot;p+=k.cy_prof;if(k.py_tot){mt+=yc(k,'tot')||0;mp+=yc(k,'prof')||0;pt+=k.py_tot;pp+=k.py_prof||0}});
  return {c:t?p/t:null,p:pt?pp/pt:null,d:mt&&pt?mp/mt-pp/pt:null}};
 const R=ms.map(m=>row([m])),ok=R.filter(r=>r.c!=null);if(!ok.length)return '';
 const nar=innerWidth<700,W=nar?350:780,H=nar?210:240,L=nar?34:44,T=24,B=nar?44:46,n=ms.length,ax=n<6?12:n,iw=W-L-10,ih=H-T-B;
 const all=R.flatMap(r=>[r.c,r.p]).filter(v=>v!=null).map(v=>v*100),mn=Math.min(...all),mx=Math.max(...all),st=mx-mn>12?5:2,lo=Math.floor((mn-.6)/st)*st,hi=Math.ceil((mx+.6)/st)*st;
 const x=i=>L+iw*(i+.5)/ax,y=v=>T+ih*(1-(v*100-lo)/(hi-lo));let g='';   // 해 초에는 1~12월 자리를 비워 두고 채워 감
 for(let i=n;i<ax;i++)g+=`<text class="ax" x="${x(i)}" y="${H-25}" text-anchor="middle">${i+1}월</text>`;
 for(let v=lo;v<=hi;v+=st)g+=`<line x1="${L}" x2="${W-10}" y1="${y(v/100)}" y2="${y(v/100)}" stroke="#eef1f6"/><text class="ax" x="${L-6}" y="${y(v/100)+4}" text-anchor="end">${v}%</text>`;
 const ln=(k,c,w)=>{let d='';R.forEach((r,i)=>{if(r[k]!=null)d+=(i&&R[i-1][k]!=null?'L':'M')+x(i)+' '+y(r[k])+' '});return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`+R.map((r,i)=>r[k]==null?'':`<circle cx="${x(i)}" cy="${y(r[k])}" r="3" fill="${k==='c'?c:'#fff'}" stroke="${c}" stroke-width="1.8"/>`).join('')};
 g+=ln('p','#e0675d',2)+ln('c','#2f5fd0',2.6);
 R.forEach((r,i)=>{if(r.c!=null)g+=`<text class="bv" x="${x(i)}" y="${y(r.c)+(r.p!=null&&r.p>r.c?16:-9)}" text-anchor="middle" style="fill:#1f3f99">${(r.c*100).toFixed(nar?0:1)}</text>`;
  g+=`<text class="ax" x="${x(i)}" y="${H-25}" text-anchor="middle">${ms[i]}월</text>`;
  if(r.d!=null)g+=`<text class="ax" x="${x(i)}" y="${H-7}" text-anchor="middle" style="font-weight:700;fill:${Math.abs(r.d)<.0005?'#5a6680':r.d<0?'#d0342c':'#1f56c9'}">${Math.abs(r.d)<.0005?'0.0':(r.d>=0?'+':'')+(r.d*100).toFixed(1)}</text>`});
 const P=[[n>1?'1~'+ms[n-1]+'월':ms[0]+'월',ms],['상반기',ms.filter(m=>m<7)],[ms[n-1]<12?`하반기(7~${ms[n-1]}월)`:'하반기',ms.filter(m=>m>6)]].filter((q,i)=>q[1].length&&(i===0||ms[n-1]>6));
 const YY=K.monY?(yr()?K.yrOf():K.monY()):null;
 return box('월별 이익율',`<div class="pf-s">${P.map(q=>{const r=row(q[1]);return `<div><span>${q[0]}</span><b>${C.pc(r.c)}</b><em>${r.d==null?'전년 비교 없음':ppS(r.d)}</em></div>`}).join('')}</div><div class="lcw"><svg viewBox="0 0 ${W} ${H}" class="lc${nar?' nar':''}" role="img" aria-label="월별 이익율 금년 전년 비교">${g}</svg></div><div class="qlg"><span><i style="background:#2f5fd0"></i>${YY?K.yy(YY):'금년'}</span><span><i style="background:#e0675d"></i>${YY?K.yy(YY-1):'전년'}</span></div>`,{sub:(vir()?K.srcL()+' · ':'')+'합계 기준 · 월 아래 숫자 = 전년보다 몇 %p'})}
function vTr(){if(wk())return K.wkTrend(S.group,K.curW());const Y=K.yrData();return Y.trend+trProf()+trKpi()+Y.cum+(yr()?'':Y.ach)}
function vArea2(){if(!A||!S.D.area)return '<div class="banner">상권 자료가 없습니다.</div>';const G=S.group,P=mP();return A.homeCard(G)+(isR()?A.todoAll():box('상권 할 일',A.todoItems(G,0)||'<p class="ti-p">상권 할 일이 없습니다.</p>'))+A.whyLink(P,G)+A.whyFold(G)}
const monV=f=>()=>monNote()+withP(mP(),f);
const back=f=>()=>`<a class="ti-back" data-tt="sum">‹ 요약으로</a>`+f();
Object.keys(VIEWS).forEach(k=>{if(!['brief','ai'].includes(k))delete VIEWS[k]});
const oBrief=VIEWS.brief,oAi=VIEWS.ai;
Object.assign(VIEWS,{kpi:()=>window.KPIV(),sum:()=>wk()?sumWeek():sumMonth(),sto:vSto,brd:vP('brd'),bun:vP('bun'),best:vBst,inv:()=>vInv()+detailPanel('brand'),tr:vTr,why:vWhy2,sb:vSb,tz:monV(o1.tz),ins:monV(o1.ins),peer:()=>{const P=mP(),a=(S.D.meta.peer||{}).asof;   // 고른 달의 동업계 자료가 아직 없으면 받은 달까지의 누계로
  return !P.startsWith('누계')&&a&&parseInt(P)>a?`<div class="ti-info">${P} 동업계 자료를 아직 받지 못해 <b>받은 달(${a}월)까지의 누계</b>로 보여 줍니다.</div>`+withP(YTD(),o1.peer):monNote()+withP(P,o1.peer)},area:vArea2,brief:back(monV(oBrief)),ai:back(oAi)});

// ── 자료 조각: 화면·기간에 필요한 것만
const needOf=()=>{const t=S.tab,w=['wk'],y=yr()?w:[],R=(...a)=>y.concat(a);if(yr()&&!S.D.wk)return w;   // 연도: 어느 해가 있는지 주차 자료로 앎
 if(t==='sum')return wk()?w.concat(isR()?[]:['adv']):isR()||vir()?y:R('adv');if(t==='sto')return wk()?w:y;if(t==='tr')return w;
 if(t==='brd'||t==='bun')return mon()?R('bun','brd'):w;if(t==='best')return mon()?R('prod','adv'):w;if(t==='inv')return R('adv','bun','brd');if(t==='sb')return R('bun','brd');if(t==='ins'||t==='brief')return R('adv');if(t==='ai')return R('adv','bun','brd','prod');return y};
Object.keys(NEED).forEach(k=>delete NEED[k]);Object.keys(NM).forEach(k=>Object.defineProperty(NEED,k,{get:needOf,enumerable:true}));

// ── 위쪽 줄: 기간 · 대상 · 기준 (한 곳)
const esc=hesc;
function bar(){let c=document.getElementById('tbar');if(!c){const ctrl=document.querySelector('.hc .ctrl');c=document.createElement('div');c.id='tbar';
  c.innerHTML='<div id="tm" class="ti-seg mode" role="group" aria-label="기간 종류"></div>';ctrl.after(c);const p=document.createElement('div');p.id='tpick';c.after(p);const s=document.createElement('div');s.id='tsub';p.after(s)}
 document.getElementById('tm').innerHTML=[['wk','주차'],['m','월'],['yr','연도']].map(([k,t])=>`<button data-pm="${k}" class="${S.pm===k?'on':''}" aria-pressed="${S.pm===k}">${t}</button>`).join('');
 let per='';const st=(o,n,t)=>`<button class="ti-st" data-st="${o}" ${n?'disabled':''} aria-label="${t}">${o<0?'‹':'›'}</button>`;
 if(wk()&&S.D.wk){const i=K.curW(),n=K.last(),W=S.D.wk.weeks;let op='';for(let j=n;j>=0;j--){const [a,b]=K.dts(j);op+=`<option value="${j}" ${j===i?'selected':''}>${K.wname(j)} (${a}~${b})</option>`}
  per=`<div class="ti-per">${st(-1,i<=0,'이전 주')}<label><span>${K.wname(i)}</span><select id="tper" aria-label="주차 고르기">${op}</select></label>${st(1,i>=n,'다음 주')}</div>`}
 else if(S.pm==='m'){const L=MONTHS(),m=parseInt(S.period);per=`<div class="ti-per">${st(-1,m<=Math.min(...L),'이전 달')}<label><span>${mL(m+'월')}</span><select id="tper" aria-label="월 고르기">${[...L].sort((a,b)=>b-a).map(x=>`<option value="${x}월" ${x===m?'selected':''}>${x}월</option>`).join('')}</select></label>${st(1,m>=LASTM(),'다음 달')}</div>`}
 else if(S.D.wk){const L=K.years(),y=K.yrOf(),i=L.indexOf(y);per=L.length<2?`<div class="ti-per fix"><span>${y}년</span></div>`:`<div class="ti-per">${st(-1,i<=0,'이전 해')}<label><span>${y}년</span><select id="tper" aria-label="해 고르기">${[...L].reverse().map(x=>`<option value="${x}" ${x===y?'selected':''}>${x}년</option>`).join('')}</select></label>${st(1,i>=L.length-1,'다음 해')}</div>`}
 const my=myStore(),bs={'합계':'합계','매장매출':'매장','재고통합':'재고통합'};
 document.getElementById('tpick').innerHTML=per+`<label class="ti-sel g"><span>${S.group===R0?'지역 전체':sn(S.group)}</span><select id="tgrp" aria-label="대상 매장">${S.D.meta.groups.map(g=>`<option value="${esc(g)}" ${g===S.group?'selected':''}>${g===my?'★ ':''}${gname(g)}</option>`).join('')}${S.group!==my?`<option value="__my">★ 「${sn(S.group)}」을 첫 화면으로 정하기</option>`:''}</select></label><label class="ti-sel b"><span>${bs[S.basis]}</span><select id="tbas" aria-label="매출 기준">${BASES.map(b=>`<option value="${b}" ${b===S.basis?'selected':''}>${b}${b==='합계'?' (매장매출 + 재고통합)':b==='매장매출'?' (offline)':' (online)'}</option>`).join('')}</select></label>`;
 const g=grpOf(S.tab),L=subsOf(g),hid=S.tab==='brief'||S.tab==='ai';
 document.getElementById('tsub').innerHTML=(L.length>1&&!hid?`<div class="ti-subs">${L.map(x=>`<button data-tt="${x}" class="${x===S.tab?'on':''}">${NM[x]}</button>`).join('')}</div>`:'<div class="ti-subs"></div>');
 const on=document.querySelector('.ti-subs .on');if(on&&on.parentNode.scrollWidth>on.parentNode.clientWidth)on.parentNode.scrollLeft=on.offsetLeft-60}
navHTML=function(){const cur=grpOf(S.tab);S.lastSub[cur[0]]=NM[S.tab]&&!['brief','ai'].includes(S.tab)?S.tab:cur[3][0];
 const go=g=>S.lastSub[g[0]]&&subsOf(g).includes(S.lastSub[g[0]])?S.lastSub[g[0]]:subsOf(g)[0];
 document.getElementById('mbar').innerHTML=GRP.map(g=>`<a class="mb-i ${g===cur?'on':''}" data-t="${go(g)}" role="button" tabindex="0" ${g===cur?'aria-current="page"':''}>${U.ico(g[2])}<span>${g[1]}</span></a>`).join('');
 U.hubChrome();return ''};

// ── 그린 뒤 다듬기: 이모지·긴 설명·매장 이름
const EMO=/[\u{1F300}-\u{1FAFF}\u2705\u2714\u2753\u26A0\u{1F5D3}\uFE0F]\s*/gu;
function polish(m){
 m.querySelectorAll('h3,h4,summary,.dft').forEach(h=>h.childNodes.forEach(n=>{if(n.nodeType===3&&EMO.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(EMO,'')}));
 const full=S.D.meta.stores,rx=new RegExp(full.map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g'),w=document.createTreeWalker(m,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())if(n.nodeValue.length>5&&n.parentNode.tagName!=='OPTION')n.nodeValue=n.nodeValue.replace(rx,sn);
 // 두 줄이 넘는 설명은 접어 둠
 m.querySelectorAll('.note').forEach(e=>{if(e.closest('.ti-n,h3,summary,td,label,.afd')||e.tagName!=='DIV'||e.querySelector('a,button,.sn-go,.clk')||e.textContent.trim().length<44)return;
  const d=document.createElement('details');d.className='ti-n';const s=document.createElement('summary');s.textContent=/제외:/.test(e.textContent)&&/전년비/.test(e.textContent)?'전년비 비교에서 뺀 매장':'계산 기준';e.before(d);d.append(s,e)})}
// 표 머리글을 그 아래 숫자와 같은 쪽으로 맞춤 (2026-12-24): PC에서 머리글은 가운데, 숫자는 오른쪽이라 어긋나 보였음
function heads(m){m.querySelectorAll('table').forEach(T=>{const h=T.tHead&&T.tHead.rows[T.tHead.rows.length-1];if(!h)return;const L=[...T.tBodies].flatMap(b=>[...b.rows]).filter(r=>r.cells.length===h.cells.length&&![...r.cells].some(c=>c.colSpan>1)).slice(0,6);if(!L.length)return;
 [...h.cells].forEach((th,i)=>{if(!i)return;const c=(L.find(r=>r.cells[i].textContent.trim())||L[0]).cells[i];th.style.textAlign=c.querySelector('.hstrip')?'left':getComputedStyle(c).textAlign})})}
// 허브 안에서 열렸을 때만 「업데이트 내역」 단추를 보임 (hub-app.js hubUpd)
function pptOk(){try{return EMB&&parent!==window&&typeof parent.hubPpt==='function'}catch(e){return false}}
function updOk(){try{return EMB&&parent!==window&&typeof parent.hubUpd==='function'}catch(e){return false}}
function info(){const q=S.D.meta.qa,N=(S.D.meta.dq||[]).length,W=S.D.wk;
 return `${pptOk()?'<div class="ti-more"><a onclick="parent.hubPpt(\'매출 대시보드\')">자세한 사용안내 (슬라이드) ›</a></div>':''}<details class="ti-fold ti-set" data-fold="set" ${S.fo&&S.fo.set?'open':''}><summary>자료 기준·설정<small>월 마감 ~${parseInt((S.D._real||S.D).meta.periods.slice(-1)[0])}월${W?` · 주차 ~${W.asof.slice(5).replace('-','/')}`:''}</small></summary><div class="ti-fb"><div class="ti-line"><span>금액 단위</span>${seg('data-u',S.unit,[['억','억'],['만','만'],['원','원']])}</div>
 <div class="ti-line"><span>자료 점검</span><button class="ti-btn" id="tqa">${q?`${q.pass}/${q.total} 통과 · 자세히`:'-'}</button></div><div class="ti-line"><span>첫 화면 매장</span><button class="ti-btn" id="tmy">${myStore()?gname(myStore()):'정하기'} · 바꾸기</button></div>${updOk()?'<div class="ti-line"><span>바뀐 내용</span><button class="ti-btn" onclick="parent.hubUpd(\'sales\')">업데이트 내역</button></div>':''}<div id="tal"></div><p class="ti-p ti-0">${esc(S.D.meta.note)}</p></div></details>`}
const _r=render;
render=function(){
 if(S.D){if(OLD[S.tab]){const o=OLD[S.tab];S.tab=o[0];if(o[1])S.pm=o[1]}
  if(S.pm==='c')S.pm='yr';if(['brief','ai'].includes(S.tab)&&vir())S.pm='m';
  K.useYear();if(yr())S.period=YTD();else if(S.pm==='m'&&S.period.startsWith('누계'))S.period=lastM();
  const g=grpOf(S.tab);if(!['brief','ai'].includes(S.tab)&&!subsOf(g).includes(S.tab))S.tab=subsOf(g)[0]}
 document.querySelectorAll('.dlbar').forEach(x=>x.remove());   // 옛 PDF 단추가 남으면 새 단추에 연결이 안 됨
 _r();if(!S.D)return;const m=document.getElementById('main');bar();
 const pdf=m.querySelector('.dlbar'),ts=document.getElementById('tsub');
 polish(m);heads(m);m.insertAdjacentHTML('beforeend',info());
 // PDF 단추: PC는 위 오른쪽, 휴대폰은 맨 아래(첫 화면을 숫자에 내줌)
 if(pdf){pdf.querySelector('button').textContent=NAR()?'이 화면 PDF로 받기':'PDF';if(NAR())m.lastElementChild.before(pdf);else document.getElementById('tpick').append(pdf)}
 document.documentElement.classList.toggle('k-on',S.tab==='kpi');   // KPI는 기간·매출 기준을 고르지 않음
 ts.style.display=ts.querySelector('button')?'':'none';
 // 옆으로 넘치는 표: 첫 열을 고정하고 넘친다는 것을 알려 줌
 m.querySelectorAll('.tw').forEach(w=>{const f=()=>w.classList.toggle('ov',w.scrollWidth>w.clientWidth+2&&w.scrollLeft+w.clientWidth<w.scrollWidth-4);if(w.closest('details:not([open])'))w.closest('details').addEventListener('toggle',f,{once:true});f();w.addEventListener('scroll',f,{passive:true})});
 const al=document.getElementById('hbanner'),T=document.getElementById('tal');if(al&&T)T.innerHTML=[...al.querySelectorAll('.hb-alert span,.bn')].map(x=>`<p class="ti-p">· ${x.innerHTML}</p>`).join('');
 const q=S.D.meta.qa;al.style.display=q&&q.pass!==q.total?'':'none';};
window.HX=()=>`&m=${S.pm}${wk()&&S.wk!=null?'&w='+S.wk:yr()&&S.yr?'&y='+S.yr:''}`;   // 주소에 기간도 적어 새로고침해도 같은 화면
if(window.__app)window.__app.render=render;
// 주소에 기간이 있으면 그대로, 없으면 주차부터
{const h=new URLSearchParams(location.hash.slice(1));S.pm=['wk','m','c','yr'].includes(h.get('m'))?h.get('m').replace(/^c$/,'yr'):'wk';if(+h.get('y'))S.yr=+h.get('y');if(h.get('w')&&!isNaN(+h.get('w')))S.wk=+h.get('w')}

// ── 누르기
const top=()=>window.scrollTo(0,0);
document.addEventListener('click',e=>{if(!S.D)return;const t=e.target,q=s=>t.closest(s);let x;
 if(x=q('[data-pm]')){S.pm=x.dataset.pm;render();top();return}
 if(x=q('[data-tt]')){e.preventDefault();e.stopPropagation();S.tab=x.dataset.tt;if(x.dataset.v)S.sv=x.dataset.v;render();top();return}
 if(x=q('[data-tg]')){S.group=x.dataset.tg;render();top();return}
 if(x=q('[data-sv]')){S.sv=x.dataset.sv;S.ss=null;render();return}
 if(x=q('[data-ss]')){e.stopPropagation();const k=x.dataset.ss,v=S.sv||'ach',o=S.ss&&S.ss.v===v?S.ss:null;S.ss={v,k,d:o&&o.k===k?-o.d:x.classList.contains('on')?-1:1};render();return}
 if(x=q('[data-st]')){const d=+x.dataset.st;if(wk())S.wk=Math.min(K.last(),Math.max(0,K.curW()+d));else if(yr()){const L=K.years();S.yr=L[Math.min(L.length-1,Math.max(0,L.indexOf(K.yrOf())+d))]}else S.period=Math.min(LASTM(),Math.max(1,parseInt(S.period)+d))+'월';render();return}
 if(t.id==='tqa'){showQA();return}if(t.id==='tmy'){openPicker(false);return}
 if(x=q('b.clk[data-g]')){S.group=x.dataset.g;render();top()}},true);
document.addEventListener('toggle',e=>{const k=e.target.dataset&&e.target.dataset.fold;if(k){S.fo=S.fo||{};S.fo[k]=e.target.open}},true);
document.addEventListener('change',e=>{const t=e.target;if(t.id==='tper'){if(wk())S.wk=+t.value;else if(yr())S.yr=+t.value;else S.period=t.value;render()}
 else if(t.id==='tbas'){S.basis=t.value;render()}
 else if(t.id==='tgrp'){if(t.value==='__my'){put('dg_store',S.group);toast('첫 화면 매장: '+gname(S.group));bar()}else{S.group=t.value;render();top()}}});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('mb-i')){e.preventDefault();e.target.click()}});
// ── 모양
const css=`
.hc>.ctrl,.hc>.ph{display:none!important}
html.emb .hc{padding-top:10px}
#tbar{display:flex;margin:0 0 8px}
.ti-seg{display:inline-flex;gap:2px;background:#dfe5ef;border-radius:12px;padding:3px}
.ti-seg button{border:0;background:transparent;font:inherit;font-size:14px;font-weight:700;color:#46536e;padding:8px 14px;border-radius:9px;cursor:pointer;white-space:nowrap;min-height:38px}
.ti-seg button.on{background:#fff;color:#0f2552;box-shadow:0 1px 3px rgba(16,24,40,.16)}
#main>.ti-seg{margin:0 0 10px;max-width:100%;overflow-x:auto;scrollbar-width:none}
#tpick{display:flex;gap:8px;position:sticky;top:var(--embT,58px);z-index:40;background:#e6eaf1;padding:2px 0 8px;margin:0}
.ti-per,.ti-sel{position:relative;display:flex;align-items:center;background:#fff;border:1px solid #d5dbe7;border-radius:12px;min-height:44px;font-size:15px;font-weight:700;color:#0f2552}
.ti-per label{position:relative;display:flex;align-items:center;justify-content:center;min-width:84px;padding:0 4px;min-height:42px}.ti-per.fix{padding:0 16px;color:#46536e}
.ti-per select,.ti-sel select{position:absolute;inset:0;width:100%;height:100%;min-width:0;opacity:0;cursor:pointer;font-size:16px}
.ti-per label:focus-within,.ti-sel:focus-within{outline:2px solid #1f56c9;outline-offset:1px;border-radius:12px}
.ti-st{border:0;background:transparent;font:inherit;font-size:22px;line-height:1;color:#0f2552;width:40px;min-height:42px;cursor:pointer}.ti-st[disabled]{opacity:.25;cursor:default}
.ti-sel{padding:0 30px 0 14px}.ti-sel::after,.ti-per label::after{content:'';width:7px;height:7px;border-right:2px solid #5a6680;border-bottom:2px solid #5a6680;transform:rotate(45deg);margin-top:-4px}.ti-sel::after{position:absolute;right:13px;top:50%;margin-top:-6px}.ti-per label::after{margin-left:8px}
.ti-sel span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#tsub{display:flex;align-items:center;gap:8px;margin:0 0 10px}.ti-subs{display:flex;gap:6px;flex:1;min-width:0;overflow-x:auto;scrollbar-width:none}.ti-subs::-webkit-scrollbar{display:none}
.ti-subs button{border:0;background:transparent;font:inherit;font-size:14.5px;font-weight:700;color:#46536e;padding:9px 11px;border-radius:10px;cursor:pointer;white-space:nowrap;min-height:40px}.ti-subs button.on{background:#0f2552;color:#fff}
#tpick .dlbar{margin:0 0 0 auto;flex:0 0 auto}#tpick .dlbtn{background:transparent;border:1px solid #b9c3d6;color:#0f2552;border-radius:10px;min-height:36px;padding:6px 12px;font-size:13px}
#main section.cp,#main .panel,#main .kt,#main .card,#main details.afd,#main .yr-v{background:#fff;box-shadow:none;border:0;border-radius:14px}
#main section.cp,#main .panel{padding:16px 18px;margin:0 0 12px}#main .yr-v{padding:14px 18px;margin:0 0 12px}
#main section.cp .kt,#main .panel .card{background:transparent;padding:6px 0;border-radius:0}
#main .card.big{background:#fff;color:inherit}#main .card.big .t,#main .card.big .s{color:#5a6680}#main .card.big .v{color:#0c1d3e}#main .card.big .pos{color:var(--pos)}#main .card.big .neg{color:var(--neg)}#main .card:hover{transform:none;box-shadow:none}
#main .wk-alert{background:#fff;border:0;border-radius:14px}#main .cum3 div,#main .yr-q div,#main .yr-gs div{background:transparent;padding:4px 0}
#main .cb-b i.n,#main .mb i.n{background:#d4342b}#main .cb-b i.p,#main .mb i.p{background:#1f56c9}
#main .cp-top{margin:0 0 10px}#main .cp-top>div:first-child{display:none}
.ti-big{padding:18px 20px!important}.ti-l{font-size:13.5px;color:#46536e;font-weight:600}.ti-v{font-size:42px;line-height:1.15;font-weight:800;letter-spacing:-.035em;color:#0c1d3e;font-variant-numeric:tabular-nums;margin:2px 0 12px}
.ti-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.ti-3:not(.r)>div:nth-child(2):last-child{grid-column:span 2}.ti-3.r{grid-template-columns:repeat(4,minmax(0,1fr))}
.ti-3>div>span{display:block;font-size:13px;color:#46536e;font-weight:600}.ti-3 b{display:block;font-size:24px;font-weight:800;letter-spacing:-.03em;font-variant-numeric:tabular-nums;color:#0c1d3e}.ti-3 b .pos,.ti-3 b .neg,.ti-3 b .ti-0{font-weight:800}.ti-3 b small{display:inline;font-size:13px;color:#5a6680;font-weight:600}.ti-3>div>small{display:block;font-size:12.5px;color:#5a6680;line-height:1.4}.ti-3 em{font-style:normal;color:#b42318;font-weight:700}
.ti-3 b .ti-0{font-size:15px}
.ti-bar{height:8px;border-radius:4px;background:#e6eaf2;margin-top:14px;overflow:hidden}.ti-bar i{display:block;height:100%;background:#d4342b;border-radius:4px}.ti-bar i.ok{background:#1f56c9}
.ti-0{color:#5a6680;font-weight:600}
.ti-now{margin-top:12px;font-size:14px;color:#46536e}.ti-now b{color:#0c1d3e}
.ti-g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 12px;align-items:start}.ti-g>.ti-big,.ti-g>.yr-v{grid-column:1/-1}.ti-2{display:grid;grid-template-columns:3fr 2fr;gap:0 12px;align-items:start}
table.ti-m,table.ti-s{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}.ti-m th,.ti-s th{font-size:12.5px;color:#5a6680;font-weight:600;text-align:right;padding:0 0 6px}.ti-m th:first-child,.ti-s th:first-child,.ti-m td:first-child,.ti-s td:first-child{text-align:left}
.ti-m td{padding:8px 0;text-align:right;font-size:15px;vertical-align:baseline}.ti-m tr.g td{border-top:1px solid #e3e8f1}.ti-m td b{font-weight:700;color:#0c1d3e}.ti-m td b .pos{color:var(--pos)}.ti-m td b .neg{color:var(--neg)}.ti-m td small{display:block;font-size:12.5px;color:#5a6680;font-weight:500}.ti-m td:last-child{width:31%}
.ti-s td{padding:11px 0;text-align:right;font-size:15px;border-top:1px solid #e8ecf3;font-weight:600}.ti-s tr.clk{cursor:pointer}.ti-s td:first-child{color:#0c1d3e;font-weight:700}.ti-k{font-style:normal;color:#b42318;font-weight:700}
.ti-p{font-size:15px;line-height:1.6;margin:0 0 8px;color:#243047}.ti-w{display:flex;gap:6px 18px;flex-wrap:wrap;font-size:14px;color:#46536e}
.ti-go{margin-left:auto;color:#1f56c9;font-weight:700;font-size:14px;cursor:pointer;padding:6px 0 6px 12px;white-space:nowrap}
.ti-back{display:inline-block;color:#1f56c9;font-weight:700;font-size:15px;cursor:pointer;padding:8px 0;margin:0 0 6px}
.ti-more{display:flex;flex-wrap:wrap;gap:4px 20px;margin:2px 4px 12px}.ti-more a{color:#1f56c9;font-weight:700;font-size:14.5px;cursor:pointer;padding:9px 0}
.ti-info{font-size:14px;color:#46536e;margin:0 2px 10px}
.pf-s{display:flex;flex-wrap:wrap;gap:8px 34px;margin:2px 0 8px}.pf-s div{display:flex;align-items:baseline;gap:7px}.pf-s div>span{font-size:13px;color:#5a6680}.pf-s b{font-size:20px;color:#0c1d3e}.pf-s em{font-style:normal;font-size:14px;font-weight:700}@media(max-width:700px){.pf-s{gap:4px 18px}.pf-s b{font-size:17px}}details.ti-fold{background:#fff;border-radius:14px;margin:0 0 12px}details.ti-fold>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:10px;padding:14px 18px;font-size:16px;font-weight:700;color:#0c1d3e;min-height:52px}details.ti-fold>summary::-webkit-details-marker{display:none}
details.ti-fold>summary small{font-size:13px;color:#5a6680;font-weight:500;flex:1;min-width:0}details.ti-fold>summary::after{content:'';width:8px;height:8px;border-right:2px solid #5a6680;border-bottom:2px solid #5a6680;transform:rotate(45deg);margin-left:auto;margin-top:-4px;flex:0 0 auto}details.ti-fold[open]>summary::after{transform:rotate(225deg);margin-top:4px}
.ti-fb{padding:0 18px 16px}section.cp details.ti-fold{margin:0;border-radius:0;border-top:1px solid #e3e8f1}section.cp details.ti-fold>summary{padding:12px 0;font-size:15px}section.cp .ti-fb{padding:0 0 8px}.ti-fb h4,.ti-gb h4{margin:10px 0 2px;font-size:14px;color:#0c1d3e}.ti-gb{display:grid;grid-template-columns:1fr 1fr;gap:14px}.ti-gb h4{margin-top:0}
.ti-set{opacity:.95}.ti-line{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 0;font-size:14.5px}.ti-btn{border:1px solid #c9d2e2;background:#fff;color:#0f2552;font:inherit;font-size:14px;font-weight:700;border-radius:10px;min-height:40px;padding:6px 14px;cursor:pointer}
details.ti-n{margin:8px 0 0}#main>details.ti-n{margin:0 4px 12px}details.ti-n>summary{list-style:none;cursor:pointer;display:inline-flex;align-items:center;min-height:32px;font-size:13px;color:#5a6680;text-decoration:underline;text-underline-offset:3px;text-decoration-color:#b9c3d6}details.ti-n>summary::-webkit-details-marker{display:none}details.ti-n .note{margin:0;font-size:13px;line-height:1.6;color:#46536e}
#main .yr-v ol:has(>li:only-child){padding:0;list-style:none}#main .mvr{grid-template-columns:minmax(70px,1fr) minmax(0,1.4fr) 76px 44px}#main .mvr small{color:#5a6680;font-size:12px}
.ti-hint{font-size:13px;color:#5a6680;margin-top:10px}
.tw{position:relative}.tw.ov{-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 26px),rgba(0,0,0,.25));mask-image:linear-gradient(90deg,#000 calc(100% - 26px),rgba(0,0,0,.25))}td.bn2{white-space:normal!important;min-width:140px}td.bn2 b{display:block;line-height:1.35}td.bn2 small{font-size:12px;color:#5a6680}#main table.t tr:not(.l0):not(.tot):not(.sum) td.cyc,#main table.t td.pyc{background:transparent}#main table.t tr.l0 td.cyc,#main table.t tr.tot td.cyc{background:#eef3fb}
#main .hbar{flex-wrap:nowrap;margin:6px 0;gap:2px;align-items:stretch;width:100%;height:24px}#main .hbar div{min-width:4px}#main a.topn{color:#46536e;text-decoration:none;padding:8px 5px}#main .abd{display:block}#main .abx{border:0;border-top:1px solid #e8ecf3;border-radius:0;background:transparent;padding:12px 0}#main .abx:first-child{border-top:0;padding-top:2px}#main .ahs{font-size:13.5px;margin:5px 0 7px}#main .acard{border-left:0}#main .acp{background:transparent;padding:0}#main>.dlbar{justify-content:center;margin:4px 0 12px}#main>.dlbar .dlbtn{background:transparent;color:#0f2552;border:1px solid #b9c3d6;border-radius:12px;min-height:44px;padding:8px 20px;font-size:14px}#main table.t tr.fade td{opacity:.62}
table.ti-t td,table.ti-t th{padding:10px 8px}table.ti-t td{font-size:14.5px}table.ti-t th{cursor:pointer;text-align:right}table.ti-t th.stk{text-align:left;cursor:default}table.ti-t th.on{color:#0f2552}table.ti-t .stk{position:sticky;left:0;z-index:1;background:#fff;font-weight:700;color:#0c1d3e}table.ti-t th.stk{background:#f4f6fb;z-index:2}table.ti-t tr.tot td.stk{background:#eef3fb}
.ti-h{font-style:normal;display:inline-block;min-width:58px;border-radius:6px;padding:3px 6px;font-weight:700}
.ti-d{display:grid;grid-template-columns:1fr auto 68px;gap:2px 10px;padding:9px 0;font-size:15px;align-items:baseline}.ti-d b,.ti-d em{text-align:right;font-style:normal;font-variant-numeric:tabular-nums}.ti-d i{grid-column:1/-1;height:12px;border-radius:4px;background:#eef1f6;overflow:hidden}.ti-d u{display:block;height:100%;border-radius:4px}.ti-d u.n{background:#d4342b}.ti-d u.p{background:#1f56c9}
#main .todo{border:0;border-top:1px solid #e8ecf3;border-radius:0;margin:0;padding:12px 0;font-size:15px;line-height:1.5}#main .todo:first-of-type{border-top:0;padding-top:2px}#main .todo .n{background:#e6ecf8;color:#0f2552;flex-basis:26px;height:26px;font-size:14px}#main .todo .w{font-size:13px;color:#5a6680}
#totop{right:12px;opacity:.7;width:40px;height:40px;background:#fff;color:#0f2552;border:1px solid #c9d2e2;font-size:14px}
@media(max-width:700px){
 html.emb .mbar{padding:0 4px;gap:0;background:#fff;border-bottom:1px solid #d9dfea}html.emb .mb-i{flex:1 1 0;justify-content:center;border:0;border-radius:0;background:transparent;font-size:15.5px;padding:0;min-height:46px;color:#46536e;box-shadow:none}html.emb .mb-i .svi{display:none}html.emb .mb-i.on{background:transparent;color:#0f2552;font-weight:800;box-shadow:inset 0 -3px #1f56c9}
 html.emb .hc{padding:10px 12px 24px}body{padding-bottom:0}
 #tbar .ti-seg{display:flex;width:100%}#tbar .ti-seg button{flex:1;padding:8px 0}
 #main>.ti-seg button{padding:8px 9px}#main table.ti-t.v-yr td,#main table.ti-t.v-yr th{padding-left:2px;padding-right:2px}.v-yr .dqb{display:none}table.v-yr td:last-child:not(:first-child),table.v-yr th:last-child:not(:first-child){display:none}#tpick{gap:6px}.ti-per{flex:0 0 auto}.ti-sel.g{flex:1 1 0;min-width:0}.ti-sel{padding:0 24px 0 11px;font-size:14.5px}.ti-sel::after{right:10px}.ti-st{width:32px}.ti-per label{min-width:74px}.ti-per.fix{padding:0 11px;font-size:14.5px}
 #main section.cp,#main .panel{padding:15px 14px;margin-bottom:10px}.ti-big{padding:16px 16px!important}.ti-v{font-size:38px}
 .ti-g,.ti-2{grid-template-columns:minmax(0,1fr)}.ti-g>.ti-col{order:0}.ti-3.r{grid-template-columns:repeat(2,minmax(0,1fr))}.ti-3 b{font-size:22px}
 .ti-fb{padding:0 14px 14px}details.ti-fold>summary{padding:13px 14px}details.ti-fold{margin-bottom:10px}.ti-gb{grid-template-columns:1fr;gap:4px}
 #main .cp-s{flex-basis:auto;font-size:13px}table.ti-t td,table.ti-t th{padding:11px 5px;font-size:14px}table.ti-t th{font-size:12.5px;white-space:normal;word-break:keep-all;min-width:44px;line-height:1.25;vertical-align:bottom}.v-drv .ti-h{min-width:0;padding:3px 4px;font-size:13px}table.ti-t.v-drv td,table.ti-t.v-drv th{padding-left:3px;padding-right:3px}table.ti-t .dot{display:none}#main table.wkt td,#main table.wkt th{padding-left:4px;padding-right:4px}#main .fl{display:grid;grid-template-columns:1fr 1fr;gap:10px}#main .fl label{display:grid;gap:3px}#main .fl select{min-width:0;width:100%;min-height:42px}#main .fl .abtn{min-height:42px;align-self:end}table.ti-t td:last-child,table.ti-t th:last-child{padding-right:1px}table.ti-t .stk{padding-left:4px}table.ti-t:not(.v-drv):not(.v-kpi) td{font-size:13.5px;letter-spacing:-.02em}
 table.cumt td,table.cumt th{padding:9px 4px}table.wkt th{line-height:1.25}#main .tw table.t:not(.ti-t) td:first-child,#main .tw table.t:not(.ti-t) th:first-child{position:sticky;left:0;z-index:1;background:#fff}#main .tw table.t:not(.ti-t) th:first-child{background:#f4f6fb;z-index:2}#main .tw table.t tr.tot td:first-child,#main .tw table.t tr.l0 td:first-child{background:#eef3fb}#main .tw table.t.an td:first-child{position:static}#main .tw table.t td,#main .tw table.t th{padding-left:7px;padding-right:7px}#main .tw table.t.mv td.mn{max-width:128px}
 .cpg i{display:none!important}#totop{bottom:14px}
}
/* 누르는 크기·아이콘 (2026-12-24): 휴대폰 44 이상, PC 32 이상 */
#main .sg,#main [data-wr]{min-height:32px;font-size:13px}#main table.pt th small{font-size:12px}#main a.topn{display:inline-flex;align-items:center;min-height:32px;padding:0 6px}#main .plk{gap:6px}#main .plk a{display:inline-flex;align-items:center;justify-content:center;min-height:32px;padding:0 9px}#main #bmore{min-height:44px;padding:0 18px;font-size:14px}
@media(min-width:701px){#tbar{position:sticky!important;top:var(--embT,58px);z-index:41;background:#e6eaf1;margin:0!important;padding:0 8px 8px 0;min-height:52px}html.dk #tbar{background:#120f0c!important}#main .cwrap{display:flex;flex-wrap:wrap;gap:4px 14px}#main .cgrp{flex:0 1 calc(var(--n)*210px - 10px);min-width:200px}#main .cgrp .pgrid{grid-template-columns:repeat(auto-fill,minmax(190px,1fr))}#main .chd{min-height:34px}html.emb .mb-i{min-height:38px;display:inline-flex;flex-direction:row;align-items:center}html.emb .mb-i .svi{display:block;flex:none}}
@media(max-width:700px){#main .sg,#main [data-wr]{min-height:44px;min-width:48px;border-radius:12px}#tbar .ti-seg button,#main .seg.wtm button,#main .ti-set .ti-seg button{min-height:44px}#main .ti-set .ti-seg button,#main .ti-btn{min-height:44px}#main a.topn{min-height:44px}#main .plk{display:grid;grid-template-columns:1fr 1fr}#main .plk a{min-height:44px;padding:0 4px;text-align:center;line-height:1.25}#main .plk a.m{grid-column:1/-1}#main .chg,#main .phd a{min-height:44px}}
html.dk .ti-seg{background:#2a241e!important}html.dk .ti-seg button.on{background:#4a4037!important;color:#fff!important}html.dk #tpick{background:#120f0c!important}html.dk .ti-per,html.dk .ti-sel,html.dk .ti-btn{border-color:#4a4037!important}
@media(min-width:701px){#tbar{float:left;margin:0 8px 0 0;position:relative}#tbar .ti-seg{min-height:44px}#tpick{min-height:52px;flex-wrap:nowrap}.ti-sel.g{min-width:200px}.ti-m td small{display:inline;margin-left:8px}}
`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
})();
