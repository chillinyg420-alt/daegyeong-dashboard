/* DAEGYEONG TOTAL HUB 틀 + 동업계 비교 (2026-12)
   - 좌측 네이비 사이드바(허브 메뉴) · 상단 검색/알림 바 · 모바일 하단바
   - 매출·실적 하위 탭: ① 결과 ② 원인 ③ 매장 ④ 상품·재고 ⑤ 동업계 ⑥ 할 일
   - 동업계: 자료 있는 달끼리만 비교(수령 지연 대응), 자사 = 매장매출(offline) 기준 */
(function(){
if(typeof document==='undefined')return;
const HUB_URL='hub.html';   // 업무 허브(로그인 화면) — 다른 메뉴가 그쪽으로 연결됨

// ── 아이콘(선 아이콘)
const IC={
 home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
 chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 people:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.7"/><path d="M16.5 14.6c2.7.2 4.4 2 5 5.4"/>',
 box:'<path d="M12 3l8.5 4.5v9L12 21l-8.5-4.5v-9z"/><path d="M3.5 7.5L12 12l8.5-4.5M12 12v9"/>',
 store:'<path d="M3 9l1.5-5h15L21 9"/><path d="M3 9c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3s3-1.3 3-3"/><path d="M5 12v8h14v-8M10 20v-5h4v5"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7.5 14h2M11 14h2M14.5 14h2M7.5 17.5h2M11 17.5h2"/>',
 file:'<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>',
 spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2.5 12h3M18.5 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
 out:'<path d="M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5"/><path d="M9 8l-4 4 4 4M5 12h11"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="M20.5 20.5L16 16"/>',
 bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
 res:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 why:'<circle cx="11" cy="11" r="7"/><path d="M20.5 20.5L16 16M11 8v3.5l2 1.5"/>',
 st:'<path d="M3 9l1.5-5h15L21 9"/><path d="M5 12v8h14v-8M10 20v-5h4v5"/><path d="M3 9h18"/>',
 prd:'<path d="M12 3l8.5 4.5v9L12 21l-8.5-4.5v-9z"/><path d="M3.5 7.5L12 12l8.5-4.5M12 12v9"/>',
 peer:'<path d="M4 20V9l4-3 4 3v11M12 20v-7l4-3 4 3v7M2 20h20"/>',
 act:'<rect x="4" y="4" width="16" height="17" rx="2"/><path d="M8 3v3M16 3v3M8 12l2.5 2.5L16 9"/>'};
const ico=(k,cls='')=>`<svg class="svi ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[k]||''}</svg>`;

// ── 메뉴: 동업계 탭 추가(⑤), 할 일은 ⑥
const actI=NAV.findIndex(n=>n[0]==='act');
NAV.splice(actI<0?NAV.length:actI,0,['peer','⑤ 동업계',['peer']]);
NAV.forEach(n=>{if(n[0]==='act')n[1]='⑥ 할 일'});
SUBN.peer='동업계 비교';TABS.push(['peer','동업계 비교']);NEED.peer=[];
const SHORT={res:'결과',why:'원인',st:'매장',prd:'상품·재고',peer:'동업계',act:'할 일'};
const HUBM=[['home','home','홈'],['sales','chart','매출·실적'],['hr','people','인사·근태'],['stock','box','재고·상품'],['ops','store','매장 운영'],['week','cal','일정·취합'],['ai','spark','AI 업무 도우미']];
const curGrp=()=>NAV.find(g=>g[2].includes(S.tab))||NAV[0];
const plain=t=>t.replace(/^[①-⑳]\s*/,'');

// 사이드바·모바일바·제목·하위 탭은 render() 때마다 갱신(render가 navHTML을 부름)
navHTML=function(){
 const cur=curGrp();S.lastSub[cur[0]]=S.tab;
 const go=k=>S.lastSub[k]||NAV.find(n=>n[0]===k)[2][0];
 const sales=NAV.map(([k,t])=>`<a class="sb-sub ${k===cur[0]?'on':''}" data-t="${go(k)}">${ico(k)}<span>${plain(t)}</span></a>`).join('');
 $('#sbnav').innerHTML=HUBM.map(([k,ic,t])=>k==='sales'
   ?`<div class="sb-grp open"><a class="sb-i on">${ico(ic)}<span>${t}</span></a><div class="sb-subs">${sales}</div></div>`
   :`<a class="sb-i ${k==='ai'&&S.tab==='ai'?'on':''}" ${k==='ai'?'data-t="ai"':`data-x="${k}"`}>${ico(ic)}<span>${t}</span></a>`).join('');
 $('#mbar').innerHTML=NAV.map(([k])=>`<a class="mb-i ${k===cur[0]?'on':''}" data-t="${go(k)}">${ico(k)}<span>${SHORT[k]||k}</span></a>`).join('');
 $('#crumb').innerHTML=`매출·실적 <span>›</span> ${cur[1]}`;
 $('#phT').textContent=`${plain(cur[1])}${cur[2].length>1?' · '+SUBN[S.tab]:''}`;
 hubChrome();
 return cur[2].length>1?`<div class="subnav">${cur[2].map(x=>`<span class="sn ${x===S.tab?'on':''}" data-t="${x}">${SUBN[x]}</span>`).join('')}</div>`:'';
};

// ── 상단바: 자료 상태 · 알림 · 사용자
const PI=()=>(S.D&&S.D.meta.peer)||{};
function notices(){
 const L=[],pa=PI().asof,lm=LASTM();
 if(pa&&pa<lm)L.push(['warn',`동업계 매출 ${pa+1}${pa+1<lm?'~'+lm:''}월 자료 미수령 — 받는 대로 반영합니다. 그 전까지는 자료 있는 달끼리만 비교합니다.`]);
 const stale=[];Object.values(S.D.peer||{}).flat().forEach(c=>{const li=lastIdx(c.cy);if(li>=0&&pa&&li+1<pa&&!stale.includes(c.n))stale.push(c.n+` (${li+1}월까지)`)});
 if(stale.length)L.push(['info','동업계 자료 끊김: '+stale.join(', ')+' — 폐점·집계 제외 여부 확인 필요']);
 const q=S.D.meta.qa;if(q&&q.pass!==q.total)L.push(['warn',`자료 점검 ${q.pass}/${q.total} — 점검 결과 확인 필요`]);
 (S.D.meta.dq||[]).slice(0,4).forEach(x=>L.push(['info','자료 경고: '+(Array.isArray(x)?`${gname(x[0])} ${x[1]} — ${x[3]||x[2]||''}`:(x.msg||x.m||JSON.stringify(x))).toString().slice(0,90)]));
 return L}
function hubChrome(){
 if(!S.D)return;const pa=PI().asof;
 $('#peerAsof').textContent=pa?` · 동업계 ${pa}월까지`:'';
 const N=notices();$('#bellN').textContent=N.length||'';$('#bellN').style.display=N.length?'':'none';
 $('#bellList').innerHTML=N.length?N.map(([t,m])=>`<div class="bn ${t}">${m}</div>`).join(''):'<div class="bn">새 알림이 없습니다.</div>';
 const w=N.filter(x=>x[0]==='warn');
 if(document.documentElement.classList.contains('emb')){   // 허브 안: 종 아이콘이 없으므로 알림을 제목 위에 직접 표시
  const inf=N.filter(x=>x[0]!=='warn');
  $('#hbanner').innerHTML=w.map(x=>`<div class="hb-alert">${ico('bell')}<b>확인 필요</b><span>${x[1]}</span></div>`).join('')+
   (inf.length?`<details class="hb-info"><summary>${ico('bell')}<b>알림 ${inf.length}건</b><span>${inf[0][1].slice(0,60)}${inf[0][1].length>60?'…':''}</span><em>펼치기</em></summary>${inf.map(x=>`<div class="bn">${x[1]}</div>`).join('')}</details>`:'');
 }else $('#hbanner').innerHTML=w.length?`<div class="hb-alert">${ico('bell')}<b>확인 필요</b><span>${w[0][1]}</span>${w.length>1?`<em>외 ${w.length-1}건</em>`:''}</div>`:'';
 let my='';try{my=localStorage.getItem('dg_store')||''}catch(e){}
 $('#userNm').textContent=my?gname(my):'내 매장 미설정';$('#userAv').textContent=my?(my.split(' ')[1]||my).slice(0,1):'⭐';
}
function lastIdx(a){for(let i=a.length-1;i>=0;i--)if(typeof a[i]==='number')return i;return -1}

// ── 클릭: 사이드바·모바일바·허브 메뉴·알림·사용자
document.addEventListener('click',e=>{
 if(!S.D)return;
 const t=e.target.closest('#sbnav [data-t],#mbar [data-t]');
 if(t){e.preventDefault();S.tab=t.dataset.t;render();window.scrollTo(0,0);return}
 const x=e.target.closest('#sbnav [data-x]');
 if(x){e.preventDefault();if(HUB_URL)location.href=HUB_URL+'#'+x.dataset.x;else toast('종합 허브와 연결 준비 중입니다 — 지금은 매출·실적만 열립니다');return}
 if(e.target.closest('#bell')){$('#bellPop').classList.toggle('on');return}
 if(!e.target.closest('#bellPop'))$('#bellPop').classList.remove('on');
 if(e.target.closest('#userChip')){let my='';try{my=localStorage.getItem('dg_store')||''}catch(_){}
  if(my&&S.D.meta.groups.includes(my)){S.group=my;render();window.scrollTo(0,0)}else toast('필터의 「⭐ 내 매장 정하기」로 첫 화면 매장을 정하세요');return}
 const pg=e.target.closest('[data-pg]');if(pg){S.group=pg.dataset.pg;S.tab='peer';render();window.scrollTo({top:0,behavior:'smooth'});return}
});
// ── 통합 검색: 매장명 또는 메뉴명 (Ctrl+K)
function searchGo(v){v=(v||'').trim().replace(/\s/g,'');if(!v||!S.D)return false;
 const g=S.D.meta.groups.find(x=>x.replace(/\s/g,'')===v)||S.D.meta.groups.find(x=>x.replace(/\s/g,'').includes(v));
 if(g){S.group=g;render();return true}
 const m=Object.entries(SUBN).find(([k,t])=>t.replace(/\s/g,'').includes(v))||NAV.map(n=>[n[2][0],plain(n[1])]).find(([k,t])=>t.replace(/\s/g,'').includes(v));
 if(m&&VIEWS[m[0]]){S.tab=m[0];render();return true}
 toast('찾는 매장·메뉴가 없습니다');return false}
document.addEventListener('DOMContentLoaded',()=>{
 document.querySelectorAll('.ic[data-ic]').forEach(el=>el.outerHTML=ico(el.dataset.ic));
 const hs=$('#hsearch');if(!hs)return;
 hs.addEventListener('focus',()=>{if(!S.D)return;$('#hsl').innerHTML=S.D.meta.groups.map(g=>`<option value="${g}">`).join('')+Object.values(SUBN).map(t=>`<option value="${t}">`).join('')});
 hs.addEventListener('change',()=>{if(searchGo(hs.value)){hs.value='';hs.blur();window.scrollTo(0,0)}});
 hs.addEventListener('keydown',e=>{if(e.key==='Enter'&&searchGo(hs.value)){hs.value='';hs.blur()}});
 document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();const t=hs.offsetParent?hs:$('#gsearch');if(t){t.focus();t.select&&t.select()}}});
});

// ══════════ 동업계 비교 ══════════
const mos=P=>P.startsWith('누계')?MONTHS():[parseInt(P)];
const own=(G,m)=>{const k=S.D.kpi[m+'월']&&S.D.kpi[m+'월'][G];return k?[yc(k,'off'),k.py_off]:[null,null]};
const num=v=>typeof v==='number'&&!isNaN(v);
const pa=()=>PI().asof||0;
// 한 매장: 자사 vs 그 매장의 동업계 합(모든 동업계가 자료 있는 달 + 자사 전년 있는 달만)
function storeCmp(G,ms){const L=(S.D.peer||{})[G]||[];let oc=0,op=0,cc=0,cp=0,n=0;const used=[];
 ms.forEach(m=>{const i=m-1,[a,b]=own(G,m);if(!num(a)||!num(b)||!b)return;
  if(!L.length||!L.every(c=>num(c.cy[i])&&num(c.py[i])))return;
  oc+=a;op+=b;L.forEach(c=>{cc+=c.cy[i];cp+=c.py[i]});n++;used.push(m)});
 const A=dv(oc,op),B=dv(cc,cp);return {a:A,b:B,gap:A!=null&&B!=null?A-B:null,share:oc?cc/oc:null,oc,cc,mo:n,used}}
function compCmp(c,ms){let cc=0,cp=0,n=0;ms.forEach(m=>{const i=m-1;if(num(c.cy[i])&&num(c.py[i])&&c.py[i]){cc+=c.cy[i];cp+=c.py[i];n++}});return {cy:cc,b:dv(cc,cp),mo:n}}
// 지역: 매핑된 매장 합 vs 중복 없는 동업계 매장 합, 월별
function regionMonth(m){const i=m-1,P=S.D.peer||{};let oc=0,op=0;const seen={};let cc=0,cp=0,ok=false;
 Object.keys(P).forEach(G=>{const[a,b]=own(G,m);if(num(a)&&num(b)&&b){oc+=a;op+=b}
  P[G].forEach(c=>{if(seen[c.n])return;seen[c.n]=1;if(num(c.cy[i])&&num(c.py[i])&&c.py[i]){cc+=c.cy[i];cp+=c.py[i];ok=true}})});
 return ok&&op?{oc,op,cc,cp,a:dv(oc,op),b:dv(cc,cp)}:null}
const gp=v=>v==null?'<span style="color:#9aa3b5">-</span>':`<span class="${v<0?'neg':'pos'}">${v>=0?'+':''}${(v*100).toFixed(1)}%p</span>`;
const yy=v=>v==null?'<span style="color:#9aa3b5">-</span>':fY(v);
const sig=g=>g==null?'<span class="sgl na">비교 불가</span>':g>=0.03?'<span class="sgl up">우위</span>':g<=-0.03?'<span class="sgl dn">열세</span>':'<span class="sgl eq">비슷</span>';
const card=(t,s,b,cls='',tools='')=>`<section class="cp ${cls}"><div class="cp-h"><h3>${t}</h3>${s?`<span class="cp-s">${s}</span>`:''}${tools?`<span class="cp-tools">${tools}</span>`:''}</div>${b}</section>`;
const tile=(t,v,s,cls='')=>`<div class="kt ${cls}"><div class="kt-t">${t}</div><div class="kt-v">${v}</div><div class="kt-s">${s||''}</div></div>`;
const mlab=ms=>ms.length?(ms.length===1?ms[0]+'월':`${ms[0]}~${ms[ms.length-1]}월 중 ${ms.length}개월`):'비교 가능한 달 없음';

// 선 그래프(전년비 %)
function lineChart(labels,series,o={}){
 const N=NAR(),W=N?350:760,H=N?200:o.h||240,L=N?38:44,R=N?10:14,T=14,B=28,iw=W-L-R,ih=H-T-B;
 const vals=series.flatMap(s=>s.vals.filter(num));if(!vals.length)return '<div class="note">표시할 자료가 없습니다.</div>';
 let lo=Math.min(0,...vals),hi=Math.max(0,...vals);
 const raw=(hi-lo)/4||0.05,mag=Math.pow(10,Math.floor(Math.log10(raw))),step=[1,2,2.5,5,10].map(f=>f*mag).find(f=>f>=raw);
 lo=Math.floor(lo/step)*step;hi=Math.ceil(hi/step)*step;if(hi-lo<step*2)hi+=step;
 const x=i=>L+(labels.length===1?iw/2:iw*i/(labels.length-1)),y=v=>T+ih*(hi-v)/(hi-lo);
 let g='';for(let v=lo;v<=hi+1e-9;v+=step){g+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="#eef1f6"/><text class="ax" x="${L-6}" y="${y(v)+4}" text-anchor="end">${Math.round(v*100)}%</text>`}
 g+=`<line x1="${L}" x2="${W-R}" y1="${y(0)}" y2="${y(0)}" stroke="#c9d1e0"/>`;
 labels.forEach((l,i)=>{g+=`<text class="ax" x="${x(i)}" y="${H-8}" text-anchor="middle">${l}</text>`});
 (o.miss||[]).forEach(i=>{g+=`<rect x="${x(i)-(N?11:14)}" y="${T}" width="${N?22:28}" height="${ih}" fill="#fff4e5"/><text class="ax" x="${N?Math.min(x(i),W-20):x(i)}" y="${T+12}" text-anchor="middle" fill="#b26a00">미수령</text>`});
 series.forEach((s,si)=>{let d='',pen=false;s.vals.forEach((v,i)=>{if(num(v)){d+=(pen?'L':'M')+x(i)+' '+y(v)+' ';pen=true}else pen=false});
  g+=`<path d="${d}" fill="none" stroke="${s.color}" stroke-width="${s.w||2.6}" ${s.dash?'stroke-dasharray="6 5"':''} stroke-linejoin="round" stroke-linecap="round"/>`;
  s.vals.forEach((v,i)=>{if(num(v))g+=`<circle cx="${x(i)}" cy="${y(v)}" r="${s.w?3:3.6}" fill="#fff" stroke="${s.color}" stroke-width="2"><title>${s.name} ${labels[i]} ${(v*100).toFixed(1)}%</title></circle>`});
  const li=lastIdx(s.vals);if(li>=0&&series.length<=2&&!o.noLast)g+=`<text class="bv" x="${x(li)-8}" y="${series.length>1&&num(series[1-si].vals[li])?(s.vals[li]>=series[1-si].vals[li]?y(s.vals[li])-9:Math.min(H-B-2,y(s.vals[li])+17)):y(s.vals[li])-9}" text-anchor="end" style="fill:${s.color}">${(s.vals[li]*100).toFixed(1)}%</text>`});
 return `<div class="lcw"><svg viewBox="0 0 ${W} ${H}" class="lc${N?' nar':''}">${g}</svg></div><div class="qlg">${series.map(s=>`<span><i style="background:${s.color}${s.dash?';opacity:.6':''}"></i>${s.name}</span>`).join('')}</div>`}
const PAL=['#e0675d','#e3a400','#8e6fd8','#12a594','#7a8499'];

function vPeer(){
 const P=S.period,G=S.group,ms=mos(P),info=PI(),PE=S.D.peer||{};
 const head=`<div class="cp-top"><div><div class="cp-k">동업계 비교 · ${plabel(P)}</div><div class="cp-t">${G==='대경지역'?'자사 vs 동업계 — 지역 전체':gname(G)+' vs 동업계'}</div></div>
  <div class="pchip">${ico('file')}자료: ${info.src||'-'} · <b>${info.asof||'-'}월까지</b> · ${(info.brands||[]).join('·')}</div></div>`;
 const rule=`<div class="note">※ 자사 = <b>매장매출(offline)</b> 기준. 동업계 자료는 받는 시점이 일정하지 않아 <b>양쪽 자료가 다 있는 달끼리만</b> 비교합니다(미수령 달은 자동 제외 → 자료가 오면 다시 계산). 차이 = 자사 전년비 − 동업계 전년비, +면 자사가 동업계보다 잘한 것.</div>`;
 if(G==='대경지역'){
  // 월별 지역 추이
  const all=MONTHS(),RM=all.map(regionMonth),miss=all.map((m,i)=>m>(info.asof||0)?i:-1).filter(i=>i>=0);
  let oc=0,op=0,cc=0,cp=0,n=0;ms.forEach(m=>{const r=RM[m-1];if(r){oc+=r.oc;op+=r.op;cc+=r.cc;cp+=r.cp;n++}});
  const A=dv(oc,op),B=dv(cc,cp),gap=A!=null&&B!=null?A-B:null;
  const rows=Object.keys(PE).map(g=>[g,storeCmp(g,ms)]).sort((x,y)=>(y[1].gap??-9)-(x[1].gap??-9));
  const up=rows.filter(r=>r[1].gap!=null&&r[1].gap>=0.03).length,dn=rows.filter(r=>r[1].gap!=null&&r[1].gap<=-0.03).length;
  let h=head+`<div class="kts">`+
   tile('비교 매장',`${Object.keys(PE).length}<small style="font-size:15px;color:#8a93a8"> / ${S.D.meta.stores.length}개점</small>`,`동업계 ${new Set(Object.values(PE).flat().map(c=>c.n)).size}곳과 짝지음`)+
   tile('자사 전년비',yy(A),`매핑 매장 매장매출 · ${mlab(ms.filter(m=>RM[m-1]))}`)+
   tile('동업계 전년비',yy(B),'중복 없이 동업계 매장 합')+
   tile('차이 (자사−동업계)',gp(gap),`우위 ${up} · 열세 ${dn}개점`,gap==null?'':gap>=0?'up':'dn')+`</div>`;
  h+=card('월별 전년비 추이',`자사(매핑 매장 합) vs 동업계 · 주황 칸 = 동업계 미수령`,lineChart(all.map(m=>m+'월'),[{name:'자사 매장매출',color:'#2f5fd0',vals:RM.map(r=>r?r.a:null)},{name:'동업계',color:'#e0675d',vals:RM.map(r=>r?r.b:null)}],{miss}));
  h+=card('매장별 동업계 대비',`${plabel(P)} · 차이 큰 순 · 줄을 누르면 매장 상세`,
   `<div class="tw"><table class="t pt"><thead><tr><th>매장</th><th>판정</th><th>차이</th><th>자사<br>전년비</th><th>동업계<br>전년비</th><th class="pnh">비교 동업계</th><th>동업계 규모<br><small>(자사=100)</small></th><th>비교 달</th></tr></thead><tbody>`+
   rows.map(([g,r])=>`<tr class="clk" data-pg="${g}"><td><b>${g}</b></td><td>${sig(r.gap)}</td><td>${gp(r.gap)}</td><td>${yy(r.a)}</td><td>${yy(r.b)}</td><td class="pn">${PE[g].map(c=>c.n).join('<br>')}</td><td>${r.share==null?'-':Math.round(r.share*100)}</td><td>${r.mo||'-'}</td></tr>`).join('')+
   `</tbody></table></div>`+rule);
  const none=S.D.meta.stores.filter(s=>!PE[s]);
  if(none.length)h+=`<div class="note">비교 동업계 없음(${none.length}개점): ${none.join(', ')} — 매핑은 지역장 확정 기준, 바뀌면 알려주세요.</div>`;
  return h}
 const L=PE[G];
 if(!L)return head+card('비교할 동업계 없음',gname(G),`<p style="margin:4px 0">이 매장은 지역장이 정한 비교 동업계가 없습니다. 지역 전체 화면에서 다른 매장의 동업계 비교를 볼 수 있습니다.</p><div class="more"><a data-pg="대경지역">→ 지역 전체 동업계 비교</a></div>`);
 const r=storeCmp(G,ms),all=MONTHS();
 let h=head+`<div class="kts">`+
  tile('자사 전년비',yy(r.a),`매장매출 · ${mlab(r.used)}`)+
  tile('동업계 전년비',yy(r.b),`${L.length}곳 합`)+
  tile('차이 (자사−동업계)',gp(r.gap),sig(r.gap),r.gap==null?'':r.gap>=0?'up':'dn')+
  tile('동업계 규모',r.share==null?'-':Math.round(r.share*100),`자사 매장매출=100 · 동업계 ${fEok(r.cc)}원`)+`</div>`;
 const ownY=all.map(m=>{const[a,b]=own(G,m);return num(a)&&num(b)&&b?a/b-1:null});
 const miss=all.map((m,i)=>m>(info.asof||0)?i:-1).filter(i=>i>=0);
 h+=card('월별 전년비 추이',`자사 vs 동업계 매장별`,lineChart(all.map(m=>m+'월'),[{name:'자사 매장매출',color:'#2f5fd0',vals:ownY,w:3}].concat(L.map((c,j)=>({name:c.n,color:PAL[j%PAL.length],dash:true,w:2,vals:all.map(m=>{const i=m-1;return num(c.cy[i])&&num(c.py[i])&&c.py[i]?c.cy[i]/c.py[i]-1:null})}))),{miss}));
 // 동업계 카드
 h+=`<div class="pcs">`+L.map((c,j)=>{const x=compCmp(c,ms),li=lastIdx(c.cy),stop=li>=0&&li+1<(info.asof||0);
  return `<div class="kt pc"><div class="kt-t"><i style="background:${PAL[j%PAL.length]}"></i>${c.n}</div><div class="kt-v">${fEok(x.cy)}<small>원</small></div><div class="kt-s">전년비 ${yy(x.b)} · ${plabel(P)} ${x.mo}개월</div>${stop?`<div class="pwarn">⚠ ${li+1}월 이후 자료 없음 — 폐점·집계 제외 여부 확인</div>`:''}</div>`}).join('')+`</div>`;
 // 월별 표
 h+=card('월별 매출 비교','단위: 원 · 미수령 = 동업계 자료 아직 안 옴',
  `<div class="tw"><table class="t pt"><thead><tr><th>월</th><th>자사 매장매출</th><th>자사 전년비</th>${L.map(c=>`<th>${c.n}</th><th>전년비</th>`).join('')}</tr></thead><tbody>`+
  all.map(m=>{const i=m-1,[a,b]=own(G,m);return `<tr${ms.includes(m)?' class="sel"':''}><td>${m}월</td><td>${fEok(a)}</td><td>${yy(num(a)&&num(b)&&b?a/b-1:null)}</td>`+
   L.map(c=>num(c.cy[i])?`<td>${fEok(c.cy[i])}</td><td>${yy(num(c.py[i])&&c.py[i]?c.cy[i]/c.py[i]-1:null)}</td>`:`<td colspan="2" class="ms">${m>(info.asof||0)?'미수령':'자료 없음'}</td>`).join('')+'</tr>'}).join('')+
  `</tbody></table></div>`+rule);
 return h}
VIEWS.peer=vPeer;

// ③ 매장 화면용 비교 카드 (기존 동업계 표 대체)
window.peerCard=function(G,P,isR){
 const PE=S.D.peer||{},ms=mos(P);
 if(isR){const rows=Object.keys(PE).map(g=>[g,storeCmp(g,ms)]).filter(x=>x[1].gap!=null).sort((a,b)=>a[1].gap-b[1].gap);if(!rows.length)return '';
  const pick=rows.slice(0,3).concat(rows.length>3?rows.slice(-2).reverse():[]);
  return card('🏪 동업계 대비',`${plabel(P)} · 열세 3곳 · 우위 2곳`,`<div class="cbs">${pick.map(([g,r])=>`<div class="pr" data-pg="${g}"><span class="pr-n">${g}</span>${sig(r.gap)}<span>자사 ${yy(r.a)} · 동업계 ${yy(r.b)}</span><b>${gp(r.gap)}</b></div>`).join('')}</div><div class="more"><a class="sn-go" data-t="peer">동업계 전체 보기 ›</a></div>`)}
 const L=PE[G];if(!L)return '';const r=storeCmp(G,ms);
 return card('🏪 동업계 대비',`${plabel(P)} · ${mlab(r.used)} · 자사=매장매출`,
  `<div class="kts two-c" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${tile('자사 전년비',yy(r.a),'')}${tile('동업계 전년비',yy(r.b),L.map(c=>c.n).join(' · '))}${tile('차이',gp(r.gap),sig(r.gap),r.gap==null?'':r.gap>=0?'up':'dn')}${tile('동업계 규모',r.share==null?'-':Math.round(r.share*100),'자사=100')}</div><div class="more"><a data-pg="${G}">동업계 월별 비교 보기 ›</a></div>`)};

// ── 스타일 (허브 시안 기준)
const css=`
:root{--hub:#0f2552;--hub2:#16306b;--acc:#2f5fd0;--bg:#f3f5fa}
html,body{background:var(--bg);font-family:'Pretendard Variable',Pretendard,'Malgun Gothic','Apple SD Gothic Neo',system-ui,sans-serif}
.svi{width:20px;height:20px;flex:0 0 auto}
#app>header{display:none}
.hub{display:flex;min-height:100vh}
.sb{position:fixed;left:0;top:0;bottom:0;width:224px;background:linear-gradient(180deg,#132c63,#0d2150);color:#c9d6f2;display:flex;flex-direction:column;padding:22px 14px 16px;z-index:60;overflow-y:auto}
.sb-logo{display:flex;gap:10px;align-items:flex-start;color:#fff;font-weight:900;font-size:16px;line-height:1.2;letter-spacing:.01em;padding:0 8px 22px}
.gem{display:inline-block;width:18px;height:18px;border-radius:5px;background:linear-gradient(135deg,#9cc0ff,#4f86ff);transform:rotate(45deg);margin-top:3px;box-shadow:0 0 12px rgba(120,170,255,.6);flex:0 0 auto}
.sb-nav{display:flex;flex-direction:column;gap:3px;flex:1}
.sb-i{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;color:#c9d6f2;font-size:14.5px;font-weight:600;cursor:pointer;text-decoration:none;border:0;background:transparent;font-family:inherit;width:100%;text-align:left}
.sb-i:hover{background:rgba(255,255,255,.07);color:#fff}.sb-i.on{background:linear-gradient(90deg,#2a52b8,#2348a3);color:#fff;box-shadow:0 4px 14px rgba(20,50,140,.45)}
.sb-subs{display:flex;flex-direction:column;gap:1px;margin:4px 0 8px 18px;padding-left:12px;border-left:1px solid rgba(255,255,255,.14)}
.sb-sub{display:flex;align-items:center;gap:9px;padding:7px 10px;border-radius:9px;color:#aebce0;font-size:13.5px;cursor:pointer;text-decoration:none}
.sb-sub .svi{width:16px;height:16px}.sb-sub:hover{color:#fff;background:rgba(255,255,255,.06)}.sb-sub.on{color:#fff;background:rgba(122,163,255,.18);font-weight:700}
.sb-foot{border-top:1px solid rgba(255,255,255,.12);padding-top:12px;display:flex;flex-direction:column;gap:2px}.sb-foot .sb-i{font-size:13.5px;padding:8px 12px}
.hw{flex:1;margin-left:224px;min-width:0}
.topbar{position:sticky;top:0;z-index:50;display:flex;align-items:center;gap:12px;padding:12px 26px;background:rgba(243,245,250,.92);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid #e6eaf2}
.tb-brand{display:none}
.tb-search{flex:1;max-width:520px;display:flex;align-items:center;gap:8px;background:#e9edf5;border-radius:14px;padding:9px 14px;color:#56607a;cursor:text}
.tb-search input{border:0;background:transparent;flex:1;font:15px inherit;font-family:inherit;outline:none;color:#1d2433;min-width:0}.tb-search kbd{font:12px inherit;font-family:inherit;color:#8a93a8;border:1px solid #d5dbe7;border-radius:6px;padding:1px 6px;background:#fff}
.tb-live{display:inline-flex;align-items:center;gap:7px;background:#fff;border:1px solid #e3e8f1;border-radius:999px;padding:7px 14px;font-size:12.5px;color:#2b3550;font-weight:600;white-space:nowrap}.tb-live i{width:8px;height:8px;border-radius:50%;background:#16a34a;box-shadow:0 0 0 3px rgba(22,163,74,.15)}
#peerAsof{color:#56607a;font-weight:500}
.topbar .hbtn.qa{border-radius:999px;padding:6px 12px;font-size:12px;font-weight:700;border:1px solid #cfe9d8;background:#effaf3;color:#15803d;cursor:pointer;white-space:nowrap}.topbar .hbtn.qa.ng{border-color:#f5c2bd;background:#fdeeec;color:#b42318}
.tb-ico{position:relative;border:0;background:transparent;color:#2b3550;cursor:pointer;padding:6px;border-radius:10px;margin-left:auto}.tb-ico:hover{background:#e9edf5}
.tb-ico .bd{position:absolute;top:0;right:-1px;min-width:17px;height:17px;border-radius:9px;background:#e5484d;color:#fff;font-size:12px;line-height:17px;text-align:center;padding:0 4px}
.tb-user{display:flex;align-items:center;gap:8px;border:0;background:transparent;cursor:pointer;font:600 14px inherit;font-family:inherit;color:#1d2433;padding:4px 6px;border-radius:12px;white-space:nowrap}.tb-user:hover{background:#e9edf5}
.av{width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,#2f5fd0,#0f2552);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:13px}
.bellpop{display:none;position:absolute;right:26px;top:58px;width:360px;max-width:calc(100vw - 24px);background:#fff;border:1px solid #e3e8f1;border-radius:16px;box-shadow:0 20px 40px rgba(16,24,40,.16);padding:12px;z-index:70}.bellpop.on{display:block}
.bn{font-size:13px;line-height:1.5;padding:9px 10px;border-radius:10px;margin-bottom:6px;background:#f5f7fb;color:#2b3550}.bn.warn{background:#fdeeec;color:#9f1f17}.bellpop details{font-size:12px;color:#56607a;margin-top:4px}.bellpop details summary{cursor:pointer;font-weight:700}
.hc{padding:18px 26px 40px;max-width:1320px}
.hb-alert{display:flex;align-items:center;gap:10px;background:#fdecec;border:1px solid #f7c9c7;color:#b42318;border-radius:14px;padding:12px 16px;margin-bottom:14px;font-size:14px}.hb-alert b{font-weight:800}.hb-alert span{color:#2b3550}.hb-alert em{margin-left:auto;font-style:normal;font-size:12px;color:#b42318}
.ph{margin:2px 2px 12px}.crumb{font-size:12.5px;color:#8a93a8;font-weight:600}.crumb span{margin:0 4px}.ph h1{margin:2px 0 0;font-size:24px;font-weight:800;letter-spacing:-.03em;color:#0c1d3e}
.hc .ctrl{position:sticky;top:61px;z-index:40;background:#fff;border:1px solid #e6eaf2;border-radius:16px;padding:8px 14px;margin-bottom:14px;box-shadow:0 1px 2px rgba(16,24,40,.04),0 6px 20px rgba(16,24,40,.05)}
.hc main{padding:0;max-width:none}
.hc .tabs{margin-top:4px;border-top:1px solid #eef1f6;padding-top:6px}
.subnav{display:flex;gap:6px;flex-wrap:wrap}.subnav .sn{padding:6px 14px;border-radius:999px;background:#f1f4f9;color:#56607a;font-size:13px;font-weight:700;cursor:pointer}.subnav .sn.on{background:#0f2552;color:#fff}
.hc .tabs:empty{display:none}
.mbar{display:none}
.pill.on{background:#0f2552;border-color:#0f2552}
.kt.up .kt-v{color:#1f56c9}.kt.dn .kt-v{color:#d4342b}
.pchip{display:inline-flex;align-items:center;gap:6px;background:#fff;border:1px solid #e3e8f1;border-radius:999px;padding:6px 12px;font-size:12px;color:#56607a}.pchip .svi{width:15px;height:15px}
.sgl{display:inline-block;border-radius:999px;padding:1px 9px;font-size:12px;font-weight:800}.sgl.up{background:#e8f0ff;color:#1f56c9}.sgl.dn{background:#fde8e6;color:#b42318}.sgl.eq{background:#eef1f6;color:#56607a}.sgl.na{background:#f5f5f5;color:#9aa3b5}
table.pt td.pn{text-align:left;font-size:12px;color:#56607a;line-height:1.45}table.pt td.ms{text-align:center;color:#b26a00;background:#fff8ec;font-size:12px}table.pt tr.sel td{background:#f3f7ff}
.pcs{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;margin-bottom:14px}.kt.pc .kt-t{display:flex;align-items:center;gap:7px}.kt.pc .kt-t i{width:10px;height:10px;border-radius:3px;display:inline-block}.kt.pc .kt-v small{font-size:14px;color:#8a93a8;margin-left:2px}
.pwarn{margin-top:6px;font-size:12px;color:#a15c00;background:#fff3dc;border-radius:8px;padding:4px 8px}
svg.lc{width:100%;height:auto;display:block}
.pr{display:grid;grid-template-columns:minmax(120px,200px) 56px 1fr 80px;gap:10px;align-items:center;font-size:13px;padding:6px 8px;border-radius:10px;cursor:pointer}.pr:hover{background:#f6f9ff}.pr-n{font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.pr b{text-align:right}
#gate .g-logo{display:flex;align-items:center;justify-content:center;gap:10px;font-weight:900;color:#0f2552;font-size:13px;letter-spacing:.04em;margin-bottom:10px}
.hb-info{background:#f5f7fb;border:1px solid #e3e8f1;border-radius:14px;padding:10px 16px;margin-bottom:14px;font-size:13px;color:#2b3550}.hb-info summary{display:flex;align-items:center;gap:10px;cursor:pointer;list-style:none}.hb-info summary::-webkit-details-marker{display:none}.hb-info summary span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#56607a}.hb-info summary em{font-style:normal;font-size:12px;color:#2f5fd0;font-weight:700}.hb-info[open] summary em{visibility:hidden}.hb-info .bn{margin:8px 0 0;background:#fff}.hb-info .svi{width:16px;height:16px;color:#2f5fd0}
@media(min-width:1001px){html:not(.emb) #gsearch{display:none}}
@media(max-width:1000px){
 .sb{display:none}.hw{margin-left:0}
 .topbar{padding:10px 14px;gap:8px;background:#fff}
 .tb-brand{display:block;font-weight:900;font-size:14px;line-height:1.1;color:#0c1d3e;letter-spacing:.01em}
 .tb-search{flex:0 0 auto;max-width:none;background:transparent;padding:6px;margin-left:auto}.tb-search input,.tb-search kbd{display:none}
 .tb-search:focus-within{position:absolute;left:10px;right:10px;top:8px;background:#e9edf5;z-index:3}.tb-search:focus-within input{display:block}
 .tb-live,.topbar .hbtn.qa{display:none}.tb-ico{margin-left:0}.tb-user #userNm{display:none}.av{width:30px;height:30px}
 .bellpop{right:10px;top:54px}
 html.emb .ph .tb-live{display:inline-flex;margin-left:0;font-size:12px;padding:5px 11px;white-space:normal}.hb-alert{font-size:13px;padding:10px 12px}
 .hc{padding:12px 12px 90px}.ph h1{font-size:20px}.hc .ctrl{top:55px;border-radius:14px;padding:6px 10px}
 .mbar{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:55;background:#fff;border-top:1px solid #e6eaf2;padding:6px 4px calc(6px + env(safe-area-inset-bottom));justify-content:space-around;box-shadow:0 -4px 16px rgba(16,24,40,.08)}
 .mb-i{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:12px;font-weight:700;color:#8a93a8;padding:4px 0;border-radius:10px;cursor:pointer;text-decoration:none}.mb-i .svi{width:21px;height:21px}.mb-i.on{color:#0f2552}.mb-i.on .svi{color:#2f5fd0}
 svg.nar .ax{font-size:12px}svg.nar .bv{font-size:12px}table.pt td.pn,table.pt th.pnh{display:none}table.pt td,table.pt th{padding:6px 6px}
 .pr{grid-template-columns:1fr auto 70px}.pr>span:nth-child(3){display:none}
}`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
window.HUBUI={hubChrome,card,tile,lineChart,ico,yy,gp,IC,SHORT};   // weekly.js에서 같은 모양으로 쓰기 위해
})();
