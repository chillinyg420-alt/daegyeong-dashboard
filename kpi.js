/* 매출 대시보드 「요약 › KPI 목표」 (2026-12-25)
   - 목표·실적은 허브 서버(goalGet)가 비공개 시트에서 읽어 줌. 이 파일에는 숫자·시트 주소를 적지 않음
   - 등급: 목표 달성률은 연말 예상으로, 나머지는 마감된 달까지의 값으로 매김. 1·2번(전사 공통)은 기준 '초과' */
(function(){
if(typeof document==='undefined')return;
const R0='대경지역',GR=['BEST','BETTER','GOOD','NI'],GC={BEST:'a',BETTER:'b',GOOD:'c',NI:'d'},e=s=>hesc(String(s==null?'':s));
const hub=()=>{try{return EMB&&parent!==window&&parent.hubGoal||null}catch(x){return null}};
let D=null,ERR='',busy=false,edit='';
function load(){const h=hub();if(busy)return;if(!h){ERR='업무 허브에서 열면 볼 수 있습니다.';return}busy=true;
 h.get().then(r=>{busy=false;if(r&&r.ok){D=r;ERR=''}else ERR=r&&r.net?'자료를 받지 못했습니다. 인터넷 연결을 확인해 주세요.':r&&/알 수 없는|지원하지/.test(r.err||'')?'서버를 새 버전으로 배포한 뒤에 보입니다.':(r&&r.err)||'자료를 받지 못했습니다.';if(S.tab==='kpi')render()})}
const low=k=>k==='낮을수록';   // 낮을수록 좋은 항목(슈마커 대비율)
const grade=(v,c,over,lo)=>v==null?null:lo?(v<=c[0]+1e-9?'BEST':v<=c[1]+1e-9?'BETTER':v<=c[2]+1e-9?'GOOD':'NI'):(over?v>c[0]+1e-9:v>=c[0]-1e-9)?'BEST':(over?v>c[1]+1e-9:v>=c[1]-1e-9)?'BETTER':v>=c[2]-1e-9?'GOOD':'NI';
const signed=k=>k==='신장률'||k==='%p';
const pv=(k,v,d)=>(signed(k)&&v>0?'+':'')+(v*100).toFixed(d==null?(k==='%p'?2:1):d)+(k==='%p'?'%p':'%');
const cv=(k,v)=>(signed(k)&&v>0?'+':'')+String(+(v*100).toFixed(1))+(k==='%p'?'%p':'%');
function full(x){const o=Object.assign({},x,{c:[x.c0,x.c1,x.c2]}),i=x.inp&&D.inp[x.inp];if(i){o.v=i.v/100;o.at=i.at}o.r=o.e!=null?o.e:o.v;o.g=grade(o.r,o.c,o.n<3,low(o.k));return o}
const of=s=>D.items.filter(x=>x.s===s).map(full).sort((a,b)=>a.n-b.n);
const chip=(g,t)=>`<span class="k-g ${g?GC[g]:'z'}">${g||'입력 전'}${t||''}</span>`;
const LAB={'목표':'달성률','전년비':'전년비','신장률':'신장률','비중':'비중','낮을수록':'낮을수록 좋음','%p':'전년 대비'};
function nextG(o){if(o.g==null||o.g==='BEST')return '';const i=GR.indexOf(o.g)-1,d=Math.abs(o.c[i]-o.r)*100;return `${GR[i]}까지 ${d<0.05?'0.1%p 미만':d.toFixed(1)+'%p'}`}
function card(o,adm){const has=o.v!=null,est=o.e!=null;
 const crit=low(o.k)?`BEST ${cv(o.k,o.c[0])} 이하 · BETTER ${cv(o.k,o.c[1])} 이하 · GOOD ${cv(o.k,o.c[2])} 이하 · NI 그 위`:`BEST ${cv(o.k,o.c[0])} ${o.n<3?'초과':'이상'} · BETTER ${cv(o.k,o.c[1])} ${o.n<3?'초과':'이상'} · GOOD ${cv(o.k,o.c[2])} 이상 · NI 그 아래`;
 const inp=o.inp?(edit===o.inp?`<form class="k-in" data-kf="${e(o.inp)}"><label>${o.k==='목표'?'목표 대비 달성률':o.k} (%)<input type="text" inputmode="decimal" value="${has?+(o.v*100).toFixed(2):''}" aria-label="${e(o.t)} 값(%)"></label><button class="ti-btn k-sv" type="submit">저장</button><button class="ti-btn" type="button" data-ke="">취소</button></form>`
  :adm?`<button class="ti-btn" data-ke="${e(o.inp)}">${has?'값 고치기':'값 입력'}</button>`:''):'';
 return `<article class="k-c ${o.g?GC[o.g]:'z'}"><div class="k-h"><h4>${e(o.t)}</h4>${chip(o.g,est&&o.g?' 예상':'')}</div>
 <div class="k-v">${has?`<b>${pv(o.k,o.v)}</b><span>${LAB[o.k]||''}</span>`:'<b class="k-no">자료 없음</b>'}</div>
 ${has&&o.k==='목표'?`<div class="k-bar" aria-hidden="true"><i style="width:${Math.min(100,o.v*100)}%"></i>${est&&o.e>o.v?`<u style="width:${Math.min(100,o.e*100)}%"></u>`:''}</div>`:''}
 <p class="k-l">${o.inp&&has?`직접 입력${o.at?' · '+e(o.at.slice(5,10).replace('-','/')):''}`:[o.now,o.base].filter(Boolean).map(e).join(' · ')}</p>
 ${est?`<p class="k-e">${e(o.ef)}</p>`:''}${nextG(o)?`<p class="k-n">${nextG(o)}</p>`:''}${inp}
 <details class="k-d"><summary>기준 보기<small>비중 ${o.w}% · ${e(o.p)}</small></summary><p>${crit}</p>${o.note?`<p>${e(o.note)}</p>`:''}${o.src?`<p>자료: ${e(o.src)}</p>`:''}</details></article>`}
const cnt=L=>GR.map(g=>[g,L.filter(o=>o.g===g).length]);
function head(L,t){const C=cnt(L),no=L.filter(o=>!o.g).length;
 return `<section class="cp k-top"><div class="k-tt"><div><h3>${e(t)}</h3><p>${e(D.asof)} 기준${L.some(o=>o.e!=null)?" · 「예상」이 붙은 항목은 연말 예상 등급":""}</p></div>${D.url?`<a class="ti-btn k-lk" href="${e(D.url)}" target="_blank" rel="noopener noreferrer">KPI 시트 열기</a>`:''}</div>
 <div class="k-cn">${C.map(([g,n])=>`<div class="${GC[g]}${n?'':' z0'}"><span>${g}</span><b>${n}</b></div>`).join('')}${no?`<div class="z"><span>입력 전</span><b>${no}</b></div>`:''}</div></section>`}
function table(){const st=[...new Set(D.items.map(x=>x.s))].filter(s=>s!==R0),L=st.map(s=>{const a=of(s).filter(o=>o.n>2),m=a.find(o=>o.n===3);return {s,a,m,ni:a.filter(o=>o.g==='NI')}}).sort((x,y)=>y.ni.length-x.ni.length||(x.m.r-y.m.r));
 const nm=window.CK.SN;
 return `<section class="cp"><div class="cp-h"><h3>매장별 KPI</h3><span class="cp-s">NI가 많은 매장부터 · 누르면 자세히</span></div><div class="k-tb" role="table">${L.map(r=>`<button class="k-r" data-kg="${e(r.s)}"><b>${e(nm(r.s))}</b><span class="k-m">매출 ${r.m.e!=null?'연말 예상':'달성률'} <em>${pv('목표',r.m.r)}</em></span><span class="k-ds">${r.a.map(o=>`<i class="k-g s ${o.g?GC[o.g]:'z'}">${o.g||'입력 전'}</i>`).join('')}</span><span class="k-bad">${r.ni.length?'NI: '+r.ni.map(o=>e(o.t)).join(', '):''}</span></button>`).join('')}</div></section>`}
window.KPIV=function(){
 if(!D){if(!ERR)load();return ERR?`<div class="banner">${e(ERR)} <button class="pill" data-kr>다시 받기</button></div>`:'<div class="ti-info">KPI 자료를 불러오는 중입니다…</div>'}
 const G=S.group,L=of(G),adm=!!(hub()&&hub().admin());
 if(!L.length)return `<section class="cp"><h3>${e(gname(G))}</h3><p class="ti-p">KPI 목표 시트에 이 매장의 목표가 없습니다.</p><a class="ti-go" data-kg="${R0}" style="margin:0;padding-left:0">지역 KPI 보기 ›</a></section>`;
 const A=L.filter(o=>o.n>2),B=L.filter(o=>o.n<3);
 return (G===R0?'':`<a class="ti-back" data-kg="${R0}">‹ 지역 KPI로</a>`)+head(A,G===R0?'대경지역 KPI':gname(G)+' KPI')+`<div class="k-gd">${A.map(o=>card(o,adm)).join('')}</div>`+(G===R0?table():'')+`<h3 class="k-h3">전사 공통</h3><div class="k-gd">${B.map(o=>card(o,adm)).join('')}</div>`};
document.addEventListener('click',ev=>{const q=s=>ev.target.closest&&ev.target.closest(s);let x;
 if(x=q('[data-kg]')){S.group=x.dataset.kg;edit='';render();window.scrollTo(0,0)}
 else if(q('[data-kr]')){ERR='';D=null;render()}
 else if(x=q('[data-ke]')){edit=x.dataset.ke;const y=window.scrollY;render();window.scrollTo(0,y);const i=document.querySelector('.k-in input');if(i)i.focus({preventScroll:true})}});
document.addEventListener('submit',ev=>{const f=ev.target.closest&&ev.target.closest('.k-in');if(!f)return;ev.preventDefault();const v=f.querySelector('input').value.replace(/[%\s,]/g,''),b=f.querySelector('.k-sv');
 if(v!==''&&!(+v>=0&&+v<=1000)){toast('0에서 1000 사이 숫자(%)로 적어 주세요.');return}
 b.disabled=true;b.textContent='저장 중…';hub().save(f.dataset.kf,v).then(r=>{if(!r||!r.ok){b.disabled=false;b.textContent='저장';toast(r&&r.err||'저장하지 못했습니다.');return}
  if(r.v==null)delete D.inp[r.key];else D.inp[r.key]={v:r.v,at:r.at};edit='';const y=window.scrollY;render();window.scrollTo(0,y);toast('저장했습니다.')})});
const css=`
.k-on #tbar,.k-on .ti-per,.k-on .ti-sel.b{display:none!important}
.k-tt{display:flex;gap:12px;align-items:flex-start;justify-content:space-between}#main .k-tt h3{margin:0;font-size:19px}.k-tt p{margin:4px 0 0;font-size:13.5px;color:#5a6680}
.k-lk{display:inline-flex;align-items:center;text-decoration:none;white-space:nowrap;min-height:44px!important}
.k-cn{display:flex;gap:8px;margin-top:14px}.k-cn div{flex:1;border-radius:10px;padding:8px 10px;display:flex;align-items:baseline;justify-content:space-between;gap:6px}.k-cn span{font-size:12.5px;font-weight:700;white-space:nowrap}.k-cn b{font-size:22px;font-weight:800;font-variant-numeric:tabular-nums}.k-cn .z0{opacity:.45}
.k-g{display:inline-block;border-radius:7px;padding:4px 9px;font-size:12.5px;font-weight:800;white-space:nowrap;font-style:normal}.k-g.s{padding:3px 7px;font-size:12px}
.k-g.a,.k-cn .a{background:#17336e;color:#fff}.k-g.b,.k-cn .b{background:#dbe7ff;color:#123a86}.k-g.c,.k-cn .c{background:#fff0c2;color:#6b4a00}.k-g.d,.k-cn .d{background:#fbdcd9;color:#a01c14}.k-g.z,.k-cn .z{background:#e8ecf3;color:#46536e}
.k-gd{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px;margin:0 0 12px}
.k-c{background:#fff;border-radius:14px;padding:16px 18px 8px;display:flex;flex-direction:column}.k-c>.ti-btn{align-self:flex-start}.k-h{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}#main .k-h h4{margin:0;font-size:15.5px;line-height:1.4;font-weight:700;color:#0c1d3e;word-break:keep-all}
.k-v{display:flex;align-items:baseline;gap:8px;margin:8px 0 2px}.k-v b{font-size:30px;font-weight:800;letter-spacing:-.03em;color:#0c1d3e;font-variant-numeric:tabular-nums}.k-v span{font-size:13.5px;color:#5a6680;font-weight:600}.k-v b.k-no{font-size:20px;color:#5a6680}
.k-bar{position:relative;height:8px;border-radius:4px;background:#e6eaf2;overflow:hidden;margin:6px 0 8px}.k-bar i,.k-bar u{position:absolute;left:0;top:0;height:100%;border-radius:4px}.k-bar i{background:#1f56c9;z-index:1}.k-bar u{background:#b9cdf5}
.k-l,.k-e,.k-n{margin:0 0 4px;font-size:14px;line-height:1.5;color:#243047}.k-e{color:#46536e;font-size:13.5px}.k-n{color:#46536e;font-weight:700;font-size:13.5px}
.k-c>.ti-btn{margin:6px 0 4px;min-height:44px}.k-in{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;margin:8px 0}.k-in label{flex:1 1 100%;font-size:13px;font-weight:600;color:#46536e}.k-in input{display:block;width:100%;box-sizing:border-box;margin-top:4px;font:inherit;font-size:16px;min-height:44px;border:1px solid #8b97ad;border-radius:10px;padding:6px 12px;color:#0c1d3e;background:#fff}.k-in .ti-btn{min-height:44px;flex:1}.k-in .k-sv{background:#0f2552;color:#fff;border-color:#0f2552}
.k-d{margin-top:auto;border-top:1px solid #e8ecf3}.k-d summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;font-size:13.5px;font-weight:700;color:#46536e}.k-d summary::-webkit-details-marker{display:none}.k-d summary small{font-size:12.5px;font-weight:500;color:#5a6680}.k-d p{margin:0 0 8px;font-size:13px;line-height:1.6;color:#46536e;word-break:keep-all}
#main .k-h3{margin:18px 4px 8px;font-size:16px}
.k-r{display:grid;grid-template-columns:minmax(130px,1.1fr) 170px auto minmax(0,2fr);gap:4px 14px;align-items:center;width:100%;text-align:left;border:0;border-top:1px solid #e8ecf3;background:transparent;font:inherit;padding:10px 0;min-height:48px;cursor:pointer;color:#243047}.k-r:first-child{border-top:0}.k-r>b{font-size:15px;color:#0c1d3e}.k-m{font-size:13px;color:#5a6680}.k-m em{font-style:normal;font-weight:800;font-size:15px;color:#0c1d3e;font-variant-numeric:tabular-nums}.k-ds{display:flex;gap:4px;flex-wrap:wrap}.k-bad{font-size:13px;color:#a01c14;font-weight:600}
@media(hover:hover){.k-r:hover>b{color:#1f56c9;text-decoration:underline}}.k-r:focus-visible,.k-d summary:focus-visible{outline:2px solid #1f56c9;outline-offset:2px}
@media(min-width:1000px){.k-ds{width:340px}.k-gd{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:700px){.k-gd{grid-template-columns:minmax(0,1fr);gap:10px}.k-cn{gap:6px}.k-cn div{flex-direction:column;align-items:flex-start;gap:0;padding:8px 9px}.k-cn span{font-size:12px}.k-c{padding:15px 14px 6px}.k-r{grid-template-columns:1fr auto;padding:12px 0}.k-ds,.k-bad{grid-column:1/-1}.k-bad:empty{display:none}.k-lk{padding:6px 11px}}
html.dk .k-c{background:#1d1915}html.dk .k-r{color:#e9e2d8;border-color:#3a322a}html.dk .k-c h4,html.dk .k-v b,html.dk .k-r>b,html.dk .k-m em{color:#f5efe6!important}html.dk .k-l,html.dk .k-e,html.dk .k-n,html.dk .k-d p,html.dk .k-d summary,html.dk .k-d small,html.dk .k-m,html.dk .k-v span,html.dk .k-tt p,html.dk .k-in label{color:#cbbfb0!important}html.dk .k-d{border-color:#3a322a}html.dk .k-bar{background:#3a322a}html.dk .k-bad{color:#ff9d94}html.dk .k-in input{background:#2a241e;color:#fff;border-color:#6d6154}
`;
const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);
})();
