/* 주차별·연도별 매출 (2026-12)
   - 구분 줄에 [주차 | 월 | 누계 | 연도] 전환 버튼 → 주차·연도 화면은 ② 주차·연도 탭
   - 주차 = 월~일, 이름은 목요일이 속한 달 기준(11/30~12/06 = 12월 1주)
   - 주차 전년비 = 364일 전 같은 요일 주(같은 월~일 구성) · 신규 오픈·리뉴얼 달 제외
   - 입점객·전환율·객수·이익·목표 = 주차 '기간별 매출분석'을 받은 주만(회사 기준: 전년 같은 날짜 비교) */
(function(){
if(typeof document==='undefined')return;
const U=()=>window.HUBUI;
const WK=()=>S.D&&S.D.wk;
const K3=()=>BK[S.basis];                       // tot / off / int
const CIRC='①②③④⑤⑥⑦⑧⑨⑩';
const plain=t=>t.replace(/^[①-⑳]\s*/,'');

// ── 메뉴: ② 주차·연도 (결과 다음), 번호 다시 매김
const resI=NAV.findIndex(n=>n[0]==='res');
NAV.splice(resI+1,0,['wk','주차·연도',['wk','yr']]);
NAV.forEach((n,i)=>{n[1]=CIRC[i]+' '+plain(n[1])});
SUBN.wk='주차별';SUBN.yr='연도별';TABS.push(['wk','주차별'],['yr','연도별']);
NEED.wk=['wk'];NEED.yr=['wk'];PNAME.wk='주차·연도 자료';
if(U()){U().IC.wk='<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M7 17l3-3 2 2 5-5"/>';U().SHORT.wk='주차·연도'}

// ── 값 꺼내기
const st=()=>S.D.meta.stores;
const amt=(g,i,k=K3())=>{const s=WK().s[g];if(!s||i<0)return null;return k==='tot'?s.off[i]+s.int[i]:s[k][i]};
const pyOK=i=>i>=52&&WK().weeks[i].y===2026;
// 전년비: 매장은 비교 가능 주만, 지역은 비교 가능 매장끼리만 더함
function yoyW(g,i,k=K3()){if(!pyOK(i))return null;const C=WK().cmp;
 if(g!=='대경지역')return C[g]&&C[g][i]?dv(amt(g,i,k),amt(g,i-52,k)):null;
 let a=0,b=0;st().forEach(s=>{if(C[s]&&C[s][i]){a+=amt(s,i,k);b+=amt(s,i-52,k)}});return b?a/b-1:null}
function cmpParts(g,i,k=K3()){if(!pyOK(i))return null;const C=WK().cmp;let a=0,b=0;(g==='대경지역'?st():[g]).forEach(s=>{if(C[s]&&C[s][i]){a+=amt(s,i,k);b+=amt(s,i-52,k)}});return b?[a,b]:null}
const wowW=(g,i,k=K3())=>i>0?dv(amt(g,i,k),amt(g,i-1,k)):null;
const kpW=(g,i)=>(WK().kp[g]||{})[i];
const dts=i=>{const s=new Date(WK().weeks[i].s+'T00:00:00'),e=new Date(s);e.setDate(e.getDate()+6);const f=d=>`${d.getMonth()+1}/${String(d.getDate()).padStart(2,'0')}`;return [f(s),f(e),s,e]};
const wname=i=>`${WK().weeks[i].y!==2026?(WK().weeks[i].y%100)+'년 ':''}${WK().weeks[i].l}`;
const last=()=>WK().weeks.length-1;
const curW=()=>{const n=last();if(S.wk==null||S.wk>n||S.wk<0)S.wk=n;return S.wk};
const streak=(g,i)=>{let n=0;for(let j=i;j>=0;j--){const y=yoyW(g,j);if(y==null||y>=0)break;n++}return n};
const dayIdx=d=>Math.round((d-new Date(WK().d0+'T00:00:00'))/864e5);
const dayAmt=(g,k)=>{const D=WK().day[g];if(!D||k<0||k>=D.off.length)return null;const b=K3();return b==='tot'?D.off[k]+D.int[k]:D[b][k]};
const fE=v=>v==null?'-':fEok(v);
const arrow=v=>v==null?'':v>=0?'▲':'▼';
const yyA=v=>v==null?'<span style="color:#9aa3b5">-</span>':`<span class="${v<0?'neg':'pos'}">${arrow(v)} ${Math.abs(v*100).toFixed(1)}%</span>`;

// ── 작은 그림들
function spark(vals,w=120,h=34,col='#2f5fd0'){const v=vals.filter(x=>x!=null);if(v.length<2)return '';const lo=Math.min(...v),hi=Math.max(...v)||1;
 const x=i=>2+(w-4)*i/(vals.length-1),y=a=>h-3-(h-6)*(a-lo)/((hi-lo)||1);let d='';vals.forEach((a,i)=>{if(a!=null)d+=(d?'L':'M')+x(i).toFixed(1)+' '+y(a).toFixed(1)});
 const li=vals.length-1;return `<svg viewBox="0 0 ${w} ${h}" class="spk" preserveAspectRatio="none" style="width:100%;height:${h}px"><path d="${d}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round"/>${vals[li]!=null?`<circle cx="${x(li)}" cy="${y(vals[li])}" r="3" fill="${col}"/>`:''}</svg>`}
const heat=v=>{if(v==null)return 'background:#f3f4f7;color:#b0b6c3';const a=Math.min(Math.abs(v)/0.25,1);return v>=0?`background:rgba(47,95,208,${0.12+a*0.6});color:${a>0.55?'#fff':'#163a8a'}`:`background:rgba(217,48,37,${0.12+a*0.6});color:${a>0.55?'#fff':'#8f1c14'}`};
function strip(g,i,n=8){let h='<div class="hstrip">';for(let j=i-n+1;j<=i;j++){if(j<0)continue;const y=yoyW(g,j);h+=`<span style="${heat(y)}" title="${wname(j)} 전년비 ${y==null?'-':(y*100).toFixed(1)+'%'}">${y==null?'·':Math.round(y*100)}</span>`}return h+'</div>'}
// 막대(금년) + 선(전년) 차트
function barLine(labels,cy,py,o={}){
 const W=780,H=o.h||250,L=o.L||48,R=12,T=18,B=30,iw=W-L-R,ih=H-T-B,n=labels.length;
 const all=[...cy,...py].filter(v=>v!=null);if(!all.length)return '<div class="note">표시할 자료가 없습니다.</div>';
 const hi0=Math.max(...all)*1.08||1,raw=hi0/4,mag=Math.pow(10,Math.floor(Math.log10(raw))),step=[1,2,2.5,5,10].map(f=>f*mag).find(f=>f>=raw),hi=Math.ceil(hi0/step)*step;
 const bw=Math.max(3,Math.min(34,iw/n*0.62)),x=i=>L+iw*(i+0.5)/n,y=v=>T+ih*(1-v/hi);
 let g='';for(let v=0;v<=hi+1e-6;v+=step)g+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="#eef1f6"/><text class="ax" x="${L-6}" y="${y(v)+4}" text-anchor="end">${fEok(v)}</text>`;
 const every=Math.ceil(n/(o.maxLab||14));
 labels.forEach((l,i)=>{if(cy[i]!=null)g+=`<rect x="${x(i)-bw/2}" y="${y(cy[i])}" width="${bw}" height="${Math.max(0,ih-(y(cy[i])-T))}" rx="3" fill="${i===o.hl?'#1f3f99':o.part&&o.part.includes(i)?'url(#hatch)':'#9db8f0'}"><title>${l} 금년 ${fEok(cy[i])}${py[i]!=null?' · 전년 '+fEok(py[i])+' ('+((cy[i]/py[i]-1)*100).toFixed(1)+'%)':''}</title></rect>`;
  if((i%every===0||i===n-1)&&l)g+=`<text class="ax" x="${x(i)}" y="${H-10}" text-anchor="middle"${i===o.hl?' style="font-weight:800;fill:#0c1d3e"':''}>${l}</text>`});
 let d='';py.forEach((v,i)=>{if(v!=null)d+=(d&&py[i-1]!=null?'L':'M')+x(i)+' '+y(v)+' '});
 g+=`<path d="${d}" fill="none" stroke="#e0675d" stroke-width="2.2" stroke-linejoin="round"/>`;
 py.forEach((v,i)=>{if(v!=null&&n<=31)g+=`<circle cx="${x(i)}" cy="${y(v)}" r="2.8" fill="#fff" stroke="#e0675d" stroke-width="1.8"/>`});
 if(o.hl!=null&&cy[o.hl]!=null)g+=`<text class="bv" x="${x(o.hl)}" y="${y(cy[o.hl])-6}" text-anchor="middle" style="fill:#1f3f99">${fEok(cy[o.hl])}</text>`;
 return `<div class="lcw"><svg viewBox="0 0 ${W} ${H}" class="lc"><defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#c9d8f7"/><line x1="0" y1="0" x2="0" y2="6" stroke="#9db8f0" stroke-width="3"/></pattern></defs>${g}</svg></div>
 <div class="qlg"><span><i style="background:#9db8f0"></i>${o.cyName||'금년'}</span><span><i style="background:#e0675d"></i>${o.pyName||'전년 같은 요일 주'}</span>${o.hl!=null?'<span><i style="background:#1f3f99"></i>선택한 주</span>':''}${o.part?'<span><i style="background:#c9d8f7"></i>진행 중</span>':''}</div>`}

// ══════════ 주차별 ══════════
function vWk(){
 const i=curW(),G=S.group,W=WK(),[s0,e0]=dts(i),b=S.basis,K=kpW(G,i),Kp=kpW(G,i-1);
 const v=amt(G,i),pv=pyOK(i)?amt(G,i-52):null,yo=yoyW(G,i),wo=wowW(G,i),sk=streak(G,i);
 const series=[];for(let j=Math.max(0,i-11);j<=i;j++)series.push(amt(G,j));
 // 한 줄 요약
 const head=`<div class="cp-top"><div><div class="cp-k">주차별 · ${b} · 월~일 기준</div><div class="cp-t">${wname(i)} <small class="wkd">${s0} ~ ${e0}</small> — ${gname(G)}</div></div>
  <div class="pchip">${U().ico('cal')}판매 자료 <b>${W.asof.slice(5).replace('-','/')}까지</b> · 입점객·목표는 주차 기간별 매출분석 받은 주만</div></div>`;
 const say=[`${gname(G)} ${wname(i)} ${b} <b>${fE(v)}</b>`,wo!=null?`전주 대비 <b class="${wo<0?'neg':'pos'}">${wo>=0?'+':''}${(wo*100).toFixed(1)}%</b>`:'',
  yo!=null?`전년 같은 요일 주 대비 <b class="${yo<0?'neg':'pos'}">${yo>=0?'+':''}${(yo*100).toFixed(1)}%</b>`:'(전년 비교 제외 주)',
  K&&K.target?`주간 목표 달성률 <b>${fP(K.cy_tot/K.target,0)}</b>`:''].filter(Boolean).join(', ')+'.'+(sk>=2?` <span class="wk-warn">${sk}주 연속 전년 미달</span>`:'');
 let h=head+`<div class="wk-say">${say}</div>`;
 // 타일
 const T=U().tile;let t='<div class="bento">';
 t+=`<div class="kt hero b-4 ${yo==null?'':yo>=0?'up':'dn'}"><div><div class="kt-t">${wname(i)} ${b}</div><div class="kt-v">${fE(v)}</div><div class="kt-s">전주 ${yyA(wo)} · 전년 ${yyA(yo)}<br><small>전년 같은 요일 주 ${fE(pv)}</small>${(()=>{const cp=cmpParts(G,i);return cp&&Math.abs(cp[0]-v)>Math.abs(v)*0.003?`<br><small title="전년비는 전년 같은 주에 실적이 있던 매장끼리 비교">비교 매장 ${fE(cp[0])} vs ${fE(cp[1])}</small>`:''})()}</div></div>${spark(series)}<div class="kt-s"><small>최근 12주 흐름</small></div></div>`;
 if(K&&K.target)t+=`<div class="b-4">${T('주간 목표 달성률',fP(K.cy_tot/K.target,0),`목표 ${fE(K.target)} · 실적 ${fE(K.cy_tot)}<br><small>합계 기준 · 주차 기간별 매출분석</small>`,K.cy_tot>=K.target?'up':'dn')}</div>`;
 else t+=`<div class="b-4">${T('주간 목표 달성률','—','<small>주차 기간별 매출분석을 받은 주(26년 12월~)만 표시</small>')}</div>`;
 if(K&&K.cy_vis){const cv=K.cy_buy/K.cy_vis,pc=K.py_vis?K.py_buy/K.py_vis:null;
  t+=`<div class="b-4">${T('입점객 · 구매전환율',`${fN(K.cy_vis)}<small style="font-size:14px;color:#8a93a8">명</small> · ${fP(cv)}`,`입점객 전년 ${yyA(dv(K.cy_vis,K.py_vis))} · 전환율 ${pc==null?'-':U().gp(cv-pc)}<br><small>회사 기준(전년 같은 날짜)</small>`)}</div>`}
 else t+=`<div class="b-4">${T('입점객 · 구매전환율','—','<small>주차 기간별 매출분석을 받은 주만 표시</small>')}</div>`;
 if(K&&K.cy_cnt){const at=K.cy_tot/K.cy_cnt,pa=K.py_cnt?K.py_tot/K.py_cnt:null;t+=`<div class="b-4">${T('객단가',fN(at)+'<small style="font-size:14px;color:#8a93a8">원</small>',`전년 ${yyA(dv(at,pa))} · 객수 ${fN(K.cy_cnt)}명 (${yyA(dv(K.cy_cnt,K.py_cnt))})`)}</div>`}
 if(K&&K.h){const ip=K.cy_off/K.h,pi=Kp&&Kp.h?Kp.cy_off/Kp.h:null;t+=`<div class="b-4">${T('인시생산성',fN(ip)+'<small style="font-size:14px;color:#8a93a8">원</small>',`근무 ${fN(K.h)}시간 · 전주 ${yyA(dv(ip,pi))}<br><small>매장매출 ÷ 근무시간</small>`)}</div>`}
 // 이번 달 누계(주차 합: 그 달 1주~선택 주) — 아래 「N월 주차 누계」 표와 같은 기준
 {const c=cumW(G,i),M=W.weeks[i].m;
  t+=`<div class="b-4">${T(`${M}월 누계 (${W.weeks[i].n>1?'1~':''}${W.weeks[i].n}주)`,fE(c.v),`목표 달성 ${c.ach==null?'-':`<b class="${c.ach>=1?'pos':'neg'}">${fP(c.ach,0)}</b>`} · 전년 ${yyA(c.yo)}<br><small>주차 합 · 아래 「${M}월 주차 누계」와 같은 기준</small>`,c.yo==null?'':c.yo>=0?'up':'dn')}</div>`}
 t+='</div>';h+=t;
 h+=cumCard(G,i);
 // 주차 추이
 const rng=S.wkRange||26,from=Math.max(0,i-rng+1),idx=[];for(let j=from;j<=i;j++)idx.push(j);
 const tools=[13,26,52].map(n=>`<button class="pill sm ${rng===n?'on':''}" data-wr="${n}">${n}주</button>`).join('');
 h+=U().card('주차별 추이',`${b} · 막대 = 금년, 선 = 전년 같은 요일 주 · 막대를 누르면 그 주로 이동`,
  `<div class="wkc" data-from="${from}">`+barLine(idx.map(j=>W.weeks[j].n===1||j===from?`${W.weeks[j].m}월`:''),idx.map(j=>amt(G,j)),idx.map(j=>pyOK(j)?amt(G,j-52):null),{hl:i-from,maxLab:26})+
  `</div><div class="yrow">${idx.map(j=>`<span data-wj="${j}" style="${heat(yoyW(G,j))}" title="${wname(j)}">${yoyW(G,j)==null?'·':Math.round(yoyW(G,j)*100)}</span>`).join('')}</div><div class="note">아래 띠 = 주차별 전년비(%) · 파랑 = 증가, 빨강 = 감소, 진할수록 폭이 큼 · 칸을 누르면 그 주로 이동</div>`,'',tools);
 // 요일별
 {const s=dts(i)[2],lab=['월','화','수','목','금','토','일'],cy=[],py=[];for(let j=0;j<7;j++){const d=new Date(s);d.setDate(d.getDate()+j);const k=dayIdx(d);cy.push(dayAmt(G,k));py.push(dayAmt(G,k-364))}
  h+=`<div class="wk2">`+U().card('요일별 매출',`${wname(i)} · 전년 같은 요일과 비교`,barLine(lab.map((l,j)=>{const d=new Date(s);d.setDate(d.getDate()+j);return `${l} ${d.getMonth()+1}/${d.getDate()}`}),cy,py,{h:220}));
  h+=U().card('많이 움직인 브랜드·분류',`${wname(i)} vs 전년 같은 요일 주 · ${PR()?'매장매출 기준'+(G==='대경지역'?' · 비교 가능 매장끼리':''):'판매상세 합계 기준'}`,movers(G,i))+`</div>`}
 h+=prodWeek(G,i);
 // 매장 표 / 지역 내 위치
 if(G==='대경지역')h+=storeTable(i);else h+=rankCard(G,i);
 h+=`<div class="note">※ ${W.note}. 재고통합 과거 주차는 월 공식값을 그 달 매장매출 날짜 비중으로 나눈 값(월 합계는 공식값과 같음), 26년 12월부터는 주차 공식값.</div>`;
 return h}

// ── 월 누계(주차 합): 그 달(목요일 기준 같은 달) 1주 ~ i주
const W_n=i=>WK().weeks[i].n;
const mStart=i=>{const W=WK();let j=i;while(j>0&&W.weeks[j-1].y===W.weeks[i].y&&W.weeks[j-1].m===W.weeks[i].m)j--;return j};
function cumW(g,i,k=K3()){const W=WK(),j0=mStart(i),C=W.cmp;let v=0,a=0,b=0,tg=0,act=0,tOK=true;
 for(let j=j0;j<=i;j++){v+=amt(g,j,k)||0;
  if(pyOK(j))(g==='대경지역'?st():[g]).forEach(s=>{if(C[s]&&C[s][j]){a+=amt(s,j,k);b+=amt(s,j-52,k)}});
  const K=kpW(g,j);if(K&&K.target){tg+=K.target;act+=K.cy_tot}else tOK=false}
 return {v,yo:b?a/b-1:null,ach:tOK&&tg?act/tg:null,n:i-j0+1}}
function cumCard(G,i){
 const W=WK(),j0=mStart(i),M=W.weeks[i].m,Y=W.weeks[i].y,c=cumW(G,i);
 // 그 달 남은 주(목요일이 같은 달인 주)도 회색 줄로 보여 줌
 const more=[];{const d=new Date(W.weeks[i].s+'T00:00:00');for(;;){d.setDate(d.getDate()+7);const th=new Date(d);th.setDate(th.getDate()+3);if(th.getMonth()+1!==M)break;more.push(new Date(d))}}
 const f=d=>`${d.getMonth()+1}/${String(d.getDate()).padStart(2,'0')}`;
 const bar=v=>v==null?'<span style="color:#9aa3b5">-</span>':`<span class="cpg"><i><span style="width:${Math.min(v,1)*100}%;background:${v>=1?'#9db8f0':'#f0b4ae'}"></span></i><b class="${v>=1?'pos':'neg'}">${fP(v,0)}</b></span>`;
 let rows='';for(let j=j0;j<=i;j++){const [a,b]=dts(j),cj=cumW(G,j);rows+=`<tr class="${j===i?'cur':''} clk" data-wj="${j}"><td class="stk"><b>${W.weeks[j].l}</b><small>${a}~${b}</small></td><td>${fE(amt(G,j))}</td><td class="mh">${yyA(yoyW(G,j))}</td><td><b>${fE(cj.v)}</b></td><td>${bar(cj.ach)}</td><td>${yyA(cj.yo)}</td></tr>`}
 more.forEach((d,q)=>{const e=new Date(d);e.setDate(e.getDate()+6);rows+=`<tr class="fut"><td class="stk">${M}월 ${W.weeks[i].n+q+1}주<small>${f(d)}~${f(e)}</small></td><td>-</td><td class="mh">-</td><td>-</td><td>-</td><td>-</td></tr>`});
 return U().card(`${M}월 주차 누계`,`${S.basis} · ${Y%100}년 ${M}월 1주${W.weeks[i].n>1?' ~ '+W.weeks[i].n+'주':''} · 주차 합(1주 월요일부터) · 줄을 누르면 그 주로 이동`,
  `<div class="cum3"><div><small>누계 매출</small><b>${fE(c.v)}</b></div><div><small>누계 목표 달성</small><b class="${c.ach==null?'':c.ach>=1?'pos':'neg'}">${c.ach==null?'-':fP(c.ach,0)}</b></div><div><small>누계 전년비</small><b>${yyA(c.yo)}</b></div></div>
  <div class="tw"><table class="t wkt cumt"><thead><tr><th class="stk">주차</th><th>주간 매출</th><th class="mh">주간 전년비</th><th>누계 매출</th><th>누계 목표 달성</th><th>누계 전년비</th></tr></thead><tbody>${rows}</tbody></table></div>
  <div class="note">누계 목표 달성 = 지난 주들의 주간 목표 합 대비(합계 기준, 주차 기간별 매출분석을 받은 주가 모두 있을 때만) · 100% 이상 파랑, 미만 빨강 · 누계 전년비 = 전년 같은 요일 주, 비교 가능 매장·주만 · 회색 줄 = 아직 자료가 없거나 고른 주 뒤의 주</div>`)}

function movers(G,i){
 const one=(M,lab)=>{if(!M||!pyOK(i))return '<div class="note">전년 비교 자료가 없습니다.</div>';
  const kk=lab==='브랜드'?'b':'c',r=Object.entries(M).filter(([n])=>n!=='기타').map(([n,a])=>{const q=prCmp(G,kk,n,i);return q?[n,...q]:[n,a[i]||0,a[i-52]||0]}).map(([n,c,p])=>[n,c,p,c-p]).filter(x=>x[1]||x[2]);
  const up=r.filter(x=>x[3]>0).sort((a,b)=>b[3]-a[3]).slice(0,4),dn=r.filter(x=>x[3]<0).sort((a,b)=>a[3]-b[3]).slice(0,4),mx=Math.max(1,...[...up,...dn].map(x=>Math.abs(x[3])));
  const row=x=>`<div class="mvr"><span class="mvn" title="${x[0]}">${x[0].replace('>',' · ')}</span><span class="mvb"><i style="width:${Math.abs(x[3])/mx*100}%;background:${x[3]>=0?'#5b86e5':'#e0675d'}"></i></span><b class="${x[3]<0?'neg':'pos'}">${x[3]>=0?'+':''}${fEok(x[3])}</b><small>${x[2]?((x[1]/x[2]-1)*100).toFixed(0)+'%':'신규'}</small></div>`;
  return `<div class="mvh">${lab}</div>${up.map(row).join('')||'<div class="note">증가 없음</div>'}${dn.map(row).join('')||'<div class="note">감소 없음</div>'}`};
 return `<div class="mvw"><div>${one(WK().brd[G],'브랜드')}</div><div>${one(WK().cat[G],'분류 (대 · 중)')}</div></div>`}

// ══ 상품·재고 요약 (2026-12-21) — wk.pr(wk_prod.py). 판매는 모두 매장매출, 주차 재고는 그 주 일요일 마감
const PR=()=>WK().pr;
const KEY={b:'brd',c:'cat'};
const nm=n=>hesc(n.replace('>',' · '));
// 비교용 [금년, 전년]: 지역은 비교 가능 매장끼리, 매장은 비교 가능 주만
function prCmp(g,k,n,i){const P=PR();if(!P||!pyOK(i))return null;
 if(g==='대경지역'){const r=P.rc[k][n];return r?[r[0][i-P.f0],r[1][i-P.f0]]:null}
 const a=(WK()[KEY[k]][g]||{})[n];return a&&WK().cmp[g]&&WK().cmp[g][i]?[a[i],a[i-52]]:null}
const wks=v=>v&&v[1]>0?v[0]/v[1]:null;
const fW=w=>w==null?'-':(w>=99.5?'99주+':Math.round(w)+'주');
// 판정은 월 화면(재고 과부족)과 같은 기준: 52주 초과, 또는 재고 증가율이 판매 증가율보다 40%p 이상 높고 26주 초과 = 과다 · 8주 미만(판매 유지·증가) = 부족
const stk=(v,yo,sy)=>{if(!v)return '';const q=wks(v);if(q==null)return v[0]>0?'무판매':'';const w=Math.round(q);return w>52||(sy!=null&&yo!=null&&sy-yo>=0.4&&w>26)?'과다':w<8&&(yo==null||yo>=0)?'부족':'적정'};
const wChip=(v,tag)=>tag?chip(`${tag==='무판매'?'':fW(wks(v))+' '}${tag}`,chipS[tag]):'-';
const pct=v=>v==null?'-':(v>=0?'+':'')+(v*100).toFixed(0)+'%';
const cls=v=>v==null?'':v<0?'neg':'pos';
const segB=()=>`<span class="seg wtm" role="group" aria-label="묶음 기준">${[['b','브랜드'],['c','분류']].map(([k,l])=>`<button data-prk="${k}" class="${(S.prk||'b')===k?'on':''}" aria-pressed="${(S.prk||'b')===k}">${l}</button>`).join('')}</span>`;
const say3=(t,s,L)=>`<div class="yr-v"><div class="yr-vh"><b>${t}</b><span>${s}</span></div><ol>${L.filter(Boolean).map(x=>`<li>${x}</li>`).join('')}</ol></div>`;
// 늘어난·줄어든 항목 한 줄 (비교 매장끼리 증감액 큰 순)
function moveLine(lab,rows){const r=rows.filter(x=>x.cp).map(x=>({n:x.n,d:x.cp[0]-x.cp[1],y:x.cp[1]>0?x.cp[0]/x.cp[1]-1:null})),up=r.filter(x=>x.d>0).sort((a,b)=>b.d-a.d).slice(0,2),dn=r.filter(x=>x.d<0).sort((a,b)=>a.d-b.d).slice(0,2);
 const f=x=>`${nm(x.n)} <b class="${cls(x.d)}">${x.d>=0?'+':'−'}${fE(Math.abs(x.d))}</b>(${x.y==null?'신규':pct(x.y)})`;
 return up.length||dn.length?`${lab}: ${[dn.length?'줄어든 곳 '+dn.map(f).join(', '):'',up.length?'늘어난 곳 '+up.map(f).join(', '):''].filter(Boolean).join(' · ')}`:''}
function weekRows(G,i,k){const M=WK()[KEY[k]][G]||{},T=WK().s[G].off[i],sx=PR().st[i],sv=sx&&sx[G][k];
 return Object.entries(M).filter(([n])=>n!=='기타').map(([n,a])=>{const cp=prCmp(G,k,n,i),yo=cp&&cp[1]>0?cp[0]/cp[1]-1:null,v=sv?sv[n]||[0,0]:null;return {n,v:a[i],sh:T?a[i]/T:null,wo:dv(a[i],a[i-1]),cp,yo,st:v,w:wks(v),tag:stk(v,yo)}}).sort((a,b)=>b.v-a.v)}
function prodWeek(G,i){
 if(!PR())return '';const k=S.prk||'b',sx=PR().st[i],sp=PR().st[i-1],B=weekRows(G,i,'b'),C=weekRows(G,i,'c'),best=(PR().best[i]||{})[G];
 const L=[moveLine('브랜드',B),moveLine('분류',C)];
 if(sx){const t=sx[G].t,o=sp&&sp[G].t,ov=B.filter(x=>x.tag==='과다'&&(x.sh>=0.01||x.st[0]/t[0]>=0.01)).sort((a,b)=>b.st[0]-a.st[0]).slice(0,3),rk=(best||[]).filter(r=>bestTag(r)!=='안정');
  L.push(`재고 <b>${fN(t[0])}개</b>${o?` (전주 ${t[0]>=o[0]?'+':'−'}${fN(Math.abs(t[0]-o[0]))}개)`:''} · 재고주수 <b>${fW(wks(t))}</b>${ov.length?` · 과다 브랜드 ${ov.map(x=>`${nm(x.n)} ${fW(x.w)}`).join(', ')}`:' · 과다 브랜드 없음'}${best?(rk.length?` · 많이 팔린 10개 중 <span class="neg">보충 필요 ${rk.length}개</span>`:' · 많이 팔린 10개는 재고 안정'):''}`)}
 let h=say3('상품·재고 핵심',`${wname(i)} · 매장매출 기준 · 전년 같은 요일 주와 비교`,L);
 const rows=(k==='b'?B:C).filter(x=>x.sh>=0.01).slice(0,15);
 h+=U().card(`${k==='b'?'브랜드':'분류'}별 판매와 재고`,`${wname(i)} · 매장매출 비중 1% 이상`,
  `<div class="tw"><table class="t wkt prt"><thead><tr><th class="stk">${k==='b'?'브랜드':'분류 (대 · 중)'}</th><th>매장매출</th><th class="mh">비중</th><th class="mh">전주비</th><th>전년비</th>${sx?'<th class="mh">재고</th><th>재고주수</th>':''}</tr></thead><tbody>`+
  rows.map(r=>`<tr><td class="stk"><b>${nm(r.n)}</b></td><td>${fE(r.v)}</td><td class="mh">${fP(r.sh)}</td><td class="mh">${yyA(r.wo)}</td><td>${yyA(r.yo)}</td>${sx?`<td class="mh">${fN(r.st[0])}</td><td>${wChip(r.st,r.tag)}</td>`:''}</tr>`).join('')+`</tbody></table></div>
  <div class="note">${sx?'재고 = 그 주 일요일 마감 · 재고주수 = 재고 ÷ 최근 4주 주평균 판매수량 · 과다 52주 초과, 부족 8주 미만(판매가 줄지 않은 경우)':'주차 재고는 26년 12월 1주부터 있습니다'}${G==='대경지역'?' · 전년비는 비교 가능 매장끼리':''}</div>`,'',segB());
 if(best&&best.length){const isR=G==='대경지역';
  h+=U().card('이번 주 많이 팔린 상품 10',`${wname(i)} · 신발·의류 · 매장 판매수량 순`,
  `<div class="tw"><table class="t wkt prt prb"><thead><tr><th class="stk">상품</th><th>판매</th><th class="mh">매장매출</th><th class="mh">${isR?'지역 재고':'매장 재고'}</th><th>재고주수</th>${isR?'<th class="mh">재고 있는 매장</th>':''}<th>물류 재고</th></tr></thead><tbody>`+
  best.map((r,q)=>`<tr><td class="stk"><b>${q+1}. ${hesc(r[1])}</b><small>${hesc(r[2])} · ${hesc(r[0])}</small></td><td>${fN(r[3])}</td><td class="mh">${fE(r[4])}</td><td class="mh">${fN(r[5])}</td><td>${r[5]<=0?chip('재고 없음','bad'):wChip([r[5],r[6]],bestTag(r))}</td>${isR?`<td class="mh">${r[8]} / ${st().length}</td>`:''}<td>${r[7]==null?'-':r[7]>0?fN(r[7]):'<span class="neg">없음</span>'}</td></tr>`).join('')+`</tbody></table></div>
  <div class="note">품절위험 = 2주 미만, 재고확보 = 4주 미만 · 재고는 스타일 합계라 사이즈 빠짐은 따로 확인 · 물류 재고 = 출하창고(스마트), 전 지역 공용</div>`)}
 return h}
const bestTag=r=>{const w=wks([r[5],r[6]]);return r[5]<=0||(w!=null&&w<2)?'품절위험':w!=null&&w<4?'재고확보':'안정'};
function prodYear(G,wi){
 if(!PR())return '';const k=S.prk||'b',W=WK(),ys=PR().ys,sm=(a,f)=>a.reduce((x,j)=>x+(f(j)||0),0),T=sm(wi,j=>W.s[G].off[j]);
 const mk=k=>{const all=Object.entries(W[KEY[k]][G]||{}).filter(([n])=>n!=='기타');
  let ca=0,cb=0;(G==='대경지역'?st():[G]).forEach(s=>wi.forEach(j=>{if(W.cmp[s]&&W.cmp[s][j]){ca+=W.s[s].off[j];cb+=W.s[s].off[j-52]}}));
  return all.map(([n,a])=>{let c=0,p=0;wi.forEach(j=>{const q=prCmp(G,k,n,j);if(q){c+=q[0];p+=q[1]}});const v=sm(wi,j=>a[j]),y=(ys[G][k]||{})[n],yo=p>0?c/p-1:null,sy=y&&y[2]>0?y[1]/y[2]-1:null;
   return {n,v,sh:T?v/T:null,cp:p||c?[c,p]:null,yo,ds:ca&&cb?c/ca-p/cb:null,s:y,sy,gap:sy!=null&&yo!=null?sy-yo:null,tag:y?stk([y[0],y[3]],yo,sy):''}}).sort((a,b)=>b.v-a.v)};
 const B=mk('b'),C=mk('c'),t=ys[G].t,big=x=>x.sh>=0.01,ov=B.filter(x=>big(x)&&x.gap>=0.4&&x.sy>0).sort((a,b)=>b.s[1]-b.s[2]-(a.s[1]-a.s[2])).slice(0,3);
 const L=[moveLine('브랜드',B),moveLine('분류',C),`${ys.m} 말 재고 <b>${fN(t[0])}개</b>${t[2]?` · 전년 ${ys.m} 말보다 <b>${t[1]>=t[2]?'+':'−'}${Math.abs((t[1]/t[2]-1)*100).toFixed(1)}%</b>`:''}${ov.length?` · 판매보다 재고가 훨씬 많이 늘어난 브랜드 ${ov.map(x=>`${nm(x.n)}(판매 ${pct(x.yo)}, 재고 ${pct(x.sy)})`).join(', ')}`:''}`];
 const rows=(k==='b'?B:C).filter(big).slice(0,15);
 return say3('상품·재고 핵심',`26년 누계 · 매장매출 기준 · 전년 같은 요일 기간과 비교`,L)+
 U().card(`${k==='b'?'브랜드':'분류'}별 연간 판매와 재고`,`26년 누계 · 매장매출 비중 1% 이상`,
  `<div class="tw"><table class="t wkt prt"><thead><tr><th class="stk">${k==='b'?'브랜드':'분류 (대 · 중)'}</th><th>26년 누계</th><th class="mh">비중</th><th class="mh">비중 변화</th><th>판매 전년비</th><th class="mh">증감액</th><th class="mh">${ys.m} 말 재고</th><th class="mh">재고 전년비</th><th>재고주수</th></tr></thead><tbody>`+
  rows.map(r=>`<tr><td class="stk"><b>${nm(r.n)}</b></td><td>${fE(r.v)}</td><td class="mh">${fP(r.sh)}</td><td class="mh">${r.ds==null?'-':U().gp(r.ds)}</td><td>${yyA(r.yo)}</td><td class="mh">${r.cp&&r.yo!=null?`<span class="${cls(r.cp[0]-r.cp[1])}">${r.cp[0]>=r.cp[1]?'+':'−'}${fE(Math.abs(r.cp[0]-r.cp[1]))}</span>`:'-'}</td><td class="mh">${r.s?fN(r.s[0]):'-'}</td><td class="mh">${r.sy==null?'-':`${arrow(r.sy)} ${Math.abs(r.sy*100).toFixed(1)}%`}</td><td>${r.s?wChip([r.s[0],r.s[3]],r.tag):'-'}</td></tr>`).join('')+`</tbody></table></div>
  <div class="note">과다 = 재고주수 52주 초과, 또는 재고 증가율이 판매 증가율보다 40%p 이상 높고 26주 초과 · 부족 = 8주 미만(판매가 줄지 않은 경우)${G==='대경지역'?` · 전년비는 비교 가능 매장끼리${ys.ex.length?`(${ys.ex.map(sn2).join('·')} 제외)`:''}`:''} · 재고는 ${ys.m} 말끼리 비교</div>`,'',segB())}

function storeTable(i){
 const cm=S.wtm==='c',M=WK().weeks[i].m;
 const rows=st().map(g=>{const K=kpW(g,i);if(cm){const c=cumW(g,i);return {g,v:c.v,yo:c.yo,ach:c.ach}}
  return {g,v:amt(g,i),wo:wowW(g,i),yo:yoyW(g,i),sk:streak(g,i),ach:K&&K.target?K.cy_tot/K.target:null,cv:K&&K.cy_vis?K.cy_buy/K.cy_vis:null,ip:K&&K.h?K.cy_off/K.h:null}});
 const tot=rows.reduce((a,r)=>a+(r.v||0),0);rows.forEach(r=>r.sh=tot?r.v/tot:null);
 let so=S.wsort||{k:'yo',d:1};if(cm&&!['g','v','sh','yo','ach'].includes(so.k))so={k:'yo',d:1};
 rows.sort((a,b)=>{const x=a[so.k],y=b[so.k];if(x==null)return 1;if(y==null)return -1;return so.k==='g'?so.d*x.localeCompare(y):so.d*(x-y)});
 const th=(k,t,c='')=>`<th class="srt ${c} ${so.k===k?'on':''}" data-ws="${k}">${t}${so.k===k?(so.d>0?' ▲':' ▼'):''}</th>`;
 const sw=`<span class="seg wtm" role="group" aria-label="매장 표 기간"><button data-wtm="w" class="${cm?'':'on'}" aria-pressed="${!cm}">이번 주</button><button data-wtm="c" class="${cm?'on':''}" aria-pressed="${cm}">${M}월 누계</button></span>`;
 if(cm){const R=cumW('대경지역',i);
  return U().card(`매장별 ${M}월 누계`,`${M}월 1주${W_n(i)>1?'~'+wname(i):''} · ${S.basis} · 주차 합 · 머리글을 누르면 정렬 · 줄을 누르면 매장 화면`,
  `<div class="tw"><table class="t wkt"><thead><tr>${th('g','매장','stk')}${th('v',M+'월 누계')}${th('sh','비중','mh')}${th('yo','누계 전년비')}${th('ach','누계 목표 달성')}</tr></thead><tbody>`+
  rows.map(r=>`<tr class="clk" data-g="${r.g}"><td class="stk"><b>${r.g}</b></td><td>${fE(r.v)}</td><td class="mh">${fP(r.sh)}</td><td>${yyA(r.yo)}</td><td>${r.ach==null?'-':`<span class="${r.ach>=1?'pos':'neg'}">${fP(r.ach,0)}</span>`}</td></tr>`).join('')+
  `<tr class="sum"><td class="stk"><b>지역 전체</b></td><td><b>${fE(R.v)}</b></td><td class="mh">100%</td><td>${yyA(R.yo)}</td><td>${R.ach==null?'-':fP(R.ach,0)}</td></tr></tbody></table></div>
  <div class="note">누계 전년비 = 전년 같은 요일 주 · 비교 가능 매장·주만 · 누계 목표 달성은 그 달 주차 기간별 매출분석을 모두 받은 경우만 · 전주비·연속 미달·전환율·인시생산성은 「이번 주」에서 봅니다</div>`,'',sw)}
 const warn=rows.filter(r=>r.sk>=2).sort((a,b)=>b.sk-a.sk);
 let h=warn.length?`<div class="wk-alert"><b>연속 전년 미달</b>${warn.map(r=>`<span class="clk" data-g="${r.g}">${r.g} <em>${r.sk}주</em></span>`).join('')}</div>`:'';
 h+=U().card('매장별 이번 주',`${wname(i)} · ${S.basis} · 머리글을 누르면 정렬 · 줄을 누르면 매장 화면`,
  `<div class="tw"><table class="t wkt"><thead><tr>${th('g','매장','stk')}${th('v','매출')}${th('sh','비중','mh')}${th('wo','전주비')}${th('yo','전년비')}<th class="mh">최근 8주 전년비(%)</th>${th('sk','연속 미달','mh')}${th('ach','목표 달성')}${th('cv','전환율','mh')}${th('ip','인시생산성','mh')}</tr></thead><tbody>`+
  rows.map(r=>`<tr class="clk" data-g="${r.g}"><td class="stk"><b>${r.g}</b></td><td>${fE(r.v)}</td><td class="mh">${fP(r.sh)}</td><td>${yyA(r.wo)}</td><td>${yyA(r.yo)}</td><td class="mh">${strip(r.g,i)}</td><td class="mh">${r.sk?`<span class="sgl dn">${r.sk}주</span>`:''}</td><td>${r.ach==null?'-':`<span class="${r.ach>=1?'pos':'neg'}">${fP(r.ach,0)}</span>`}</td><td class="mh">${fP(r.cv)}</td><td class="mh">${r.ip==null?'-':fN(r.ip)}</td></tr>`).join('')+
  `<tr class="sum"><td class="stk"><b>지역 전체</b></td><td><b>${fE(amt('대경지역',i))}</b></td><td class="mh">100%</td><td>${yyA(wowW('대경지역',i))}</td><td>${yyA(yoyW('대경지역',i))}</td><td class="mh">${strip('대경지역',i)}</td><td class="mh"></td><td>${(()=>{const K=kpW('대경지역',i);return K&&K.target?fP(K.cy_tot/K.target,0):'-'})()}</td><td class="mh">${(()=>{const K=kpW('대경지역',i);return K&&K.cy_vis?fP(K.cy_buy/K.cy_vis):'-'})()}</td><td class="mh">${(()=>{const K=kpW('대경지역',i);return K&&K.h?fN(K.cy_off/K.h):'-'})()}</td></tr></tbody></table></div>
  <div class="note">전년비 = 364일 전 같은 요일 주 · 신규 오픈·리뉴얼 달은 '-' · 목표 달성·전환율·인시생산성은 주차 기간별 매출분석·근태를 받은 주만</div>`,'',sw);
 return h}

function rankCard(G,i){
 const ys=st().map(g=>[g,yoyW(g,i)]).filter(x=>x[1]!=null).sort((a,b)=>b[1]-a[1]),rk=ys.findIndex(x=>x[0]===G)+1;
 const vs=st().map(g=>[g,amt(g,i)||0]).sort((a,b)=>b[1]-a[1]),rv=vs.findIndex(x=>x[0]===G)+1;
 const ry=yoyW('대경지역',i),my=yoyW(G,i);
 return U().card('지역 안에서의 위치',`${wname(i)} · 22개점 중`,`<div class="kts">`+U().tile('매출 순위',`${rv}<small style="font-size:15px;color:#8a93a8"> / ${vs.length}위</small>`,`${fE(amt(G,i))}`)+
  U().tile('전년비 순위',rk?`${rk}<small style="font-size:15px;color:#8a93a8"> / ${ys.length}위</small>`:'-',`이 매장 ${yyA(my)} · 지역 ${yyA(ry)}`)+
  U().tile('지역 대비',my!=null&&ry!=null?U().gp(my-ry):'-','전년비 차이 (+면 지역보다 좋음)',my!=null&&ry!=null?(my>=ry?'up':'dn'):'')+
  U().tile('연속 전년 미달',streak(G,i)?streak(G,i)+'주':'없음','이번 주까지 연속으로 전년보다 낮은 주 수',streak(G,i)>=2?'dn':'')+`</div><div style="margin-top:10px">${strip(G,i,12)}</div><div class="note">띠 = 최근 12주 전년비(%)</div>`)}

// ── 연도별 보강(2026-12-21): 월 마감(1~N월) 기준 판정·월별 달성률·미달액 출처·매장 표 열
const KM=(m,g)=>(S.D.kpi[m+'월']||{})[g];
function ksum(g,ms){let t=0,tg=0,c=0,p=0,pr=0,pt=0,pp=0;ms.forEach(m=>{const k=KM(m,g);if(!k)return;t+=k.cy_tot||0;tg+=k.target||0;pr+=k.cy_prof||0;
 if(k.py_tot){c+=yc(k,'tot')||0;p+=k.py_tot;pp+=k.py_prof||0;pt+=k.py_tot}});return {t,tg,ach:tg?t/tg:null,yoy:p?c/p-1:null,gap:t-tg,pr:t?pr/t:null,ppr:pt?pp/pt:null}}
const achCol=a=>a==null?'#e8ecf3':a>=1?'#1f56c9':a>=0.95?'#9db8f0':a>=0.9?'#f2c96b':'#d4342b';
const mR=ms=>ms.length===1?ms[0]+'월':ms[0]+'~'+ms[ms.length-1]+'월';
const sn2=s=>s.replace(/대구|점$/g,'').replace(/\s+/g,' ').trim();
function yrMonths(){return MONTHS().filter(m=>m>=1&&m<=12)}
function yrVerdict(G){const ms=yrMonths();if(!ms.length)return '';const N=ms[ms.length-1],A=ksum(G,ms),isR=G==='대경지역';
 const mk=ms.map(m=>({m,a:ksum(G,[m]).ach})).filter(x=>x.a!=null);const hit=mk.filter(x=>x.a>=1),low=[...mk].sort((a,b)=>a.a-b.a)[0];
 const L=[];
 L.push(`${mR(ms)} <b>${fE(A.t)}</b> · 목표 ${A.ach==null?'없음':`<b class="${A.ach>=1?'pos':'neg'}">${fP(A.ach)}</b> (${fE(Math.abs(A.gap))} ${A.gap>=0?'초과':'미달'})`} · 전년비 ${yyA(A.yoy)}`);
 if(N>=7){const h1=ksum(G,ms.filter(m=>m<=6)),h2s=ms.filter(m=>m>=7),h2=ksum(G,h2s),l2=ms.slice(-2);
  L.push(`상반기 ${yyA(h1.yoy)} → 하반기(${mR(h2s)}) ${yyA(h2.yoy)}${h2s.length>=4?` · 최근 2개월(${mR(l2)}) ${yyA(ksum(G,l2).yoy)}`:''}`)}
 let l3=mk.length?`${mk.length}개월 중 목표를 넘긴 달 <b>${hit.length}개월</b>${hit.length&&hit.length<=3?`(${hit.map(x=>x.m+'월').join('·')})`:''}${low&&low.a<1?` · 가장 낮은 달 ${low.m}월 <span class="neg">${fP(low.a,0)}</span>`:''}`:'';
 if(isR&&A.gap<0){const gs=st().map(s=>({s,g:ksum(s,ms)})).filter(x=>x.g.tg&&x.g.gap<0).sort((a,b)=>a.g.gap-b.g.gap).slice(0,4);const t4=gs.reduce((a,x)=>a+x.g.gap,0);
  if(gs.length)l3+=` · 미달액의 ${Math.round(t4/A.gap*100)}%는 ${gs.map(x=>sn2(x.s)).join('·')} ${gs.length}개점`}
 if(l3)L.push(l3);
 return `<div class="yr-v"><div class="yr-vh"><b>연간 판정</b><span>${mR(ms)} 월 마감 · 합계 기준</span></div><ol>${L.map(x=>`<li>${x}</li>`).join('')}</ol></div>`}
function yrMonthAch(G){const ms=yrMonths();if(!ms.length)return '';const M=ms.map(m=>({m,...ksum(G,[m])}));const v=M.map(x=>x.ach).filter(x=>x!=null);if(!v.length)return '';
 const lo=Math.min(0.75,Math.min(...v)-0.05),hi=Math.max(1.1,Math.max(...v)+0.03),H=a=>Math.max(3,(Math.min(a,hi)-lo)/(hi-lo)*100);let ct=0,ctg=0;
 const cols=M.map(x=>x.ach==null?`<div class="c"><em>-</em></div>`:`<div class="c"><em${x.ach<0.9?' class="neg"':''}>${Math.round(x.ach*100)}</em><i style="height:${H(x.ach)}%;background:${achCol(x.ach)}" title="${x.m}월 달성 ${fP(x.ach)} · 실적 ${fE(x.t)} · 목표 ${fE(x.tg)}"></i></div>`).join('');
 const labs=M.map(x=>{ct+=x.t;ctg+=x.tg;return `<span>${x.m}월<b>${ctg?Math.round(ct/ctg*100):'-'}</b></span>`}).join('');
 const Q=[[1,2,3],[4,5,6],[7,8,9],[10,11,12]].map((q,i)=>{const qm=q.filter(m=>ms.includes(m));if(!qm.length)return '';const k=ksum(G,qm);return `<div><small>${i+1}분기${qm.length<3?`(${mR(qm)})`:''}</small><b>${fP(k.ach)}</b> ${yyA(k.yoy)}</div>`}).join('');
 const hs=[ms.filter(m=>m<=6),ms.filter(m=>m>=7)].map((hm,i)=>{if(!hm.length)return '';const k=ksum(G,hm);return `<div class="h"><small>${i?`하반기(${mR(hm)})`:'상반기'}</small><b>${fP(k.ach)}</b> ${yyA(k.yoy)}</div>`}).join('');
 const n=M.length;
 return U().card('월별 목표 달성률',`${mR(ms)} 월 마감 · 막대 = 그달 달성률(%) · 월 아래 작은 숫자 = 1월부터 누계 달성률`,
  `<div class="yr-ma" style="grid-template-columns:repeat(${n},minmax(0,1fr))"><div class="ln" style="bottom:${(1-lo)/(hi-lo)*100}%"><span>목표 100%</span></div>${cols}</div><div class="yr-ml" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${labs}</div>
  <div class="yr-q">${Q}${hs}</div><div class="note">색: 파랑 100% 이상 · 연파랑 95~100 · 노랑 90~95 · 빨강 90 미만 · 분기·반기 칸 = 달성률 · 전년비(신규·리뉴얼 달 제외)</div>`)}
function yrGap(){const ms=yrMonths();if(!ms.length)return '';const R=ksum('대경지역',ms);
 const gs=st().map(s=>({s,...ksum(s,ms)})).filter(x=>x.tg).sort((a,b)=>a.gap-b.gap);if(!gs.length)return '';
 const mx=Math.max(...gs.map(x=>Math.abs(x.gap)))||1,neg=gs.filter(x=>x.gap<0),t4=neg.slice(0,4).reduce((a,x)=>a+x.gap,0);
 const part=s=>{const n=ms.filter(m=>{const k=KM(m,s);return k&&k.target}).length;return n<ms.length?` <small>(목표 ${n}개월)</small>`:''};
 const row=x=>{const w=Math.abs(x.gap)/mx*75;return `<div class="yr-gb clk" data-g="${x.s}"><span class="n" title="${x.s}">${sn2(x.s)}${part(x.s)}</span><span class="t"><i style="${x.gap<0?`right:25%;width:${w}%;background:#d4342b`:`left:75%;width:${Math.min(25,w/3)}%;background:#1f56c9`}"></i></span><b class="${x.gap<0?'neg':'pos'}">${x.gap>=0?'+':'−'}${fE(Math.abs(x.gap))}</b></div>`};
 return U().card('목표 미달액은 어디서 나왔나',`${mR(ms)} 월 마감 · 실적 − 목표 · 미달 큰 순 · 줄을 누르면 매장`,
  `<div class="yr-gs"><div><small>지역 ${R.gap<0?'미달액':'초과액'}</small><b class="${R.gap<0?'neg':'pos'}">${fE(Math.abs(R.gap))}</b></div><div><small>목표 넘긴 매장</small><b>${gs.filter(x=>x.gap>=0).length}개점</b></div>${R.gap<0&&neg.length?`<div><small>상위 4개점 몫</small><b>${Math.round(t4/R.gap*100)}%</b></div>`:''}</div>${gs.map(row).join('')}`)}
// ══════════ 연도별 ══════════
function vYr(){
 const G=S.group,W=WK(),asof=new Date(W.asof+'T00:00:00'),d0=new Date(W.d0+'T00:00:00'),b=S.basis;
 // 월별 금액(일별 합) 25·26
 const M={2025:Array(12).fill(0),2026:Array(12).fill(0)};const D=W.day[G];
 for(let k=0;k<D.off.length;k++){const d=new Date(d0);d.setDate(d.getDate()+k);const y=d.getFullYear();if(M[y])M[y][d.getMonth()]+=dayAmt(G,k)||0}
 const am=asof.getMonth(),endDay=new Date(asof.getFullYear(),am+1,0).getDate(),partial=asof.getDate()<endDay;
 // 누계(같은 요일 기준): 26년 1/1~기준일 vs 364일 전 같은 기간
 const k1=dayIdx(new Date(2026,0,1)),k2=dayIdx(asof);let ytd=0,pytd=0;for(let k=k1;k<=k2;k++){ytd+=dayAmt(G,k)||0;pytd+=dayAmt(G,k-364)||0}
 const y25=M[2025].reduce((a,x)=>a+x,0);
 // 비교 가능 매장 기준 전년비(주차 합)
 const wi=W.weeks.map((w,i)=>w.y===2026?i:-1).filter(i=>i>=0);
 const cyoy=(g)=>{let a=0,p=0;wi.forEach(i=>{const ss=g==='대경지역'?st():[g];ss.forEach(s=>{if(W.cmp[s]&&W.cmp[s][i]){a+=amt(s,i);p+=amt(s,i-52)}})});return p?a/p-1:null};
 const yo=cyoy(G);
 // 잔여기간 전망: 25년 같은 요일 잔여기간 × (1+누계 전년비)
 let rest=0;for(let d=new Date(asof);d.getFullYear()===2026;d.setDate(d.getDate()+1)){if(+d===+asof)continue;rest+=dayAmt(G,dayIdx(d)-364)||0}
 const fc=yo!=null?ytd+rest*(1+yo):null;
 const tgt=MONTHS().reduce((a,m)=>{const k=S.D.kpi[m+'월'][G];return a+(k&&k.target||0)},0),act=MONTHS().reduce((a,m)=>{const k=S.D.kpi[m+'월'][G];return a+(k&&k.cy_tot||0)},0);
 let h=`<div class="cp-top"><div><div class="cp-k">연도별 · ${b}</div><div class="cp-t">2026년 vs 2025년 — ${gname(G)}</div></div><div class="pchip">${U().ico('cal')}26년 1/1 ~ <b>${W.asof.slice(5).replace('-','/')}</b> 기준</div></div>`;
 h+=`<div class="kts">`+U().tile('26년 누계',fE(ytd),`1/1~${asof.getMonth()+1}/${asof.getDate()} · 전년 같은 요일 기간 ${fE(pytd)}<br><small>전 매장 단순 비교 ${yyA(dv(ytd,pytd))} (신규 매장 포함)</small>`)+
  U().tile(`1/1~${asof.getMonth()+1}/${asof.getDate()} 전년비`,yyA(yo),'같은 요일 주 기준 · 비교 가능 매장·주만<br><small>월 마감 1~'+LASTM()+'월 전년비는 ① 결과</small>',yo==null?'':yo>=0?'up':'dn')+
  U().tile('1~'+LASTM()+'월 목표 달성률',tgt?fP(act/tgt,1):'-',`합계 기준 · 목표 ${fE(tgt)} · 월 마감 실적`,tgt?(act>=tgt?'up':'dn'):'')+
  U().tile('26년 연간 전망',fE(fc),`25년 연간 ${fE(y25)} → ${fc&&y25?yyA(fc/y25-1):'-'}<br><small>남은 기간 = 25년 같은 요일 기간 × (1+누계 전년비) · 추정</small>`)+`</div>`;
 h+=yrVerdict(G)+yrMonthAch(G);
 h+=U().card('월별 매출',`${b} · 막대 = 26년, 선 = 25년${partial?` · ${am+1}월은 ${asof.getDate()}일까지(빗금)`:''}`,barLine([...Array(12)].map((_,m)=>m+1+'월'),M[2026].map((v,m)=>m>am?null:v),M[2025],{cyName:'26년',pyName:'25년',part:partial?[am]:null}));
 // 누적 곡선(주차)
 {const cy=[],py=[];let a=0,p=0;wi.forEach(i=>{a+=amt(G,i)||0;p+=amt(G,i-52)||0;cy.push(a);py.push(p)});
  h+=`<div class="wk2">`+U().card('누적 매출 곡선',`주차 누적 · 26년 vs 25년 같은 요일 주`,barLine(wi.map(i=>W.weeks[i].n===1?W.weeks[i].m+'월':''),cy,py,{cyName:'26년 누적',pyName:'25년 누적',h:220,maxLab:99,L:64}));
  // 월별 전년비 띠
  h+=U().card('월별 전년비',`${b} · 월 마감 공식값(1~${LASTM()}월) · 신규·리뉴얼 제외 기준`,`<div class="mstrip">${MONTHS().map(m=>{const k=S.D.kpi[m+'월'][G],f=BK[b],y=k?dv(yc(k,f),k['py_'+f]):null;return `<div><span style="${heat(y)}">${y==null?'-':(y>=0?'+':'')+(y*100).toFixed(1)+'%'}</span><small>${m}월</small></div>`}).join('')}</div><div class="note">월 화면(① 결과)의 전년비와 같은 숫자입니다.</div>`)+`</div>`}
 h+=prodYear(G,wi);
 // 매장별 연간 표
 if(G==='대경지역'){
  h+=yrGap();
  const YM=yrMonths();
  const rows=st().map(g=>{let a=0,p=0;for(let k=k1;k<=k2;k++){a+=dayAmt(g,k)||0;p+=dayAmt(g,k-364)||0}const y=cyoy(g);let r=0;for(let d=new Date(asof);d.getFullYear()===2026;d.setDate(d.getDate()+1)){if(+d===+asof)continue;r+=dayAmt(g,dayIdx(d)-364)||0}
   let p25=0;for(let k=dayIdx(new Date(2025,0,1));k<=dayIdx(new Date(2025,11,31));k++)p25+=dayAmt(g,k)||0;const K=ksum(g,YM),hit=YM.filter(m=>{const k=KM(m,g);return k&&k.target&&k.cy_tot>=k.target}).length,hn=YM.filter(m=>{const k=KM(m,g);return k&&k.target}).length;return {g,a,p,y,p25,fc:y!=null?a+r*(1+y):null,ach:K.ach,pr:K.pr,ppr:K.ppr,hit,hn}});
  const YS=S.ysort||'ach';rows.sort(YS==='ach'?(x,z)=>(x.ach??9)-(z.ach??9):YS==='yoy'?(x,z)=>(x.y??9)-(z.y??9):(x,z)=>z.a-x.a);
  const ysb=`<span class="seg wtm">${[['ach','달성률 낮은 순'],['yoy','전년비 낮은 순'],['amt','매출 큰 순']].map(([k,t])=>`<button data-ysort="${k}" class="${YS===k?'on':''}">${t}</button>`).join('')}</span>`;
  const pg=a=>a==null?'-':`<span class="cpg"><i><span style="width:${Math.min(100,a*100)}%;background:${achCol(a)}"></span></i><b class="${a>=1?'pos':a<0.9?'neg':''}">${fP(a)}</b></span>`;
  const ML=YM.length?mR(YM):'';
  h+=U().card('매장별 연간',`${b} · 줄을 누르면 매장`,`<div class="tw"><table class="t wkt"><thead><tr><th class="stk">매장</th><th>26년 누계</th><th class="mh">25년 같은 기간</th><th>누계 전년비</th><th>목표 달성<br><small>${ML} 마감</small></th><th>넘긴 달</th><th class="mh">이익률<br><small>${ML} 마감</small></th><th class="mh">25년 연간</th><th>26년 전망</th><th class="mh">전망 증감</th></tr></thead><tbody>`+
   rows.map(r=>`<tr class="clk" data-g="${r.g}"><td class="stk"><b>${r.g}</b></td><td>${fE(r.a)}</td><td class="mh">${fE(r.p)}</td><td>${yyA(r.y)}</td><td>${pg(r.ach)}</td><td>${r.hn?r.hit+'/'+r.hn:'-'}</td><td class="mh">${fP(r.pr)}<small>${r.pr!=null&&r.ppr!=null?`<span class="${r.pr>=r.ppr?'pos':'neg'}">${fPP(r.pr-r.ppr)}</span>`:'-'}</small></td><td class="mh">${fE(r.p25)}</td><td>${fE(r.fc)}</td><td class="mh">${r.fc&&r.p25?yyA(r.fc/r.p25-1):'-'}</td></tr>`).join('')+`</tbody></table></div>
   <div class="note">누계 전년비는 비교 가능 매장·주만(신규 오픈·리뉴얼 달 제외). 목표 달성·넘긴 달·이익률은 ${ML} 월 마감 공식값(합계 기준) · 넘긴 달 = 목표를 넘긴 달 수 / 목표가 있던 달 수 · 이익률 아래 = 전년 대비. 전망은 추정치이며 월 마감 실적이 들어오면 다시 계산됩니다.</div>`,'',ysb)}
 return h}

VIEWS.wk=vWk;VIEWS.yr=vYr;

// ── 구분 줄: [주차 | 월 | 누계 | 연도] + 주차 고르기
function modeBar(){
 const isW=S.tab==='wk',isY=S.tab==='yr',isM=!isW&&!isY,isC=S.period&&S.period.startsWith('누계');
 return `<div class="seg mode"><button data-mode="wk" class="${isW?'on':''}">주차</button><button data-mode="m" class="${isM&&!isC?'on':''}">월</button><button data-mode="c" class="${isM&&isC?'on':''}">누계</button><button data-mode="yr" class="${isY?'on':''}">연도</button></div>`}
function weekPicker(){
 const i=curW(),W=WK(),n=last(),from=Math.max(0,n-5);
 let opts='';for(let j=n;j>=0;j--){if(W.weeks[j].y<2025)continue;const [a,b]=dts(j);opts+=`<option value="${j}" ${j===i?'selected':''}>${wname(j)} (${a}~${b})</option>`}
 let ch='';for(let j=from;j<=n;j++)ch+=`<button class="pill ${j===i?'on':''}" data-w="${j}">${W.weeks[j].l}</button>`;
 return `<button class="pill nav" data-wstep="-1" ${i<=0?'disabled':''} title="이전 주 (←)">◀</button>${ch}<button class="pill nav" data-wstep="1" ${i>=n?'disabled':''} title="다음 주 (→)">▶</button><select class="wsel" id="wsel" title="주차 고르기">${opts}</select>`}
const _render=render;
render=function(){
 _render();
 const P=$('#periods');if(!P||!S.D)return;
 const live=document.querySelector('.tb-live');if(live&&S.D.wk&&!document.getElementById('wkAsof')){const sp=document.createElement('span');sp.id='wkAsof';live.insertBefore(sp,document.getElementById('peerAsof'))}
 const wa=document.getElementById('wkAsof');if(wa&&S.D.wk)wa.textContent=` · 주차 ${S.D.wk.asof.slice(5).replace('-','/')}까지`;
 let mb=document.getElementById('modeBox');if(!mb){mb=document.createElement('div');mb.id='modeBox';P.parentNode.insertBefore(mb,P)}
 mb.innerHTML=modeBar();
 let ms=document.getElementById('miniSum');if(!ms){ms=document.createElement('button');ms.id='miniSum';ms.className='mini-sum';ms.title='필터 펼치기';P.parentNode.appendChild(ms)}
 {const c=document.querySelector('.hc .ctrl');if(c&&!c.dataset.cmp0){c.dataset.cmp0=1;if(MOB.matches)c.classList.add('cmp')}}   // 휴대폰: 처음엔 필터를 접어 둠
 syncMini();
 if(S.tab==='wk'&&S.D.wk)P.innerHTML=`<span class="wkp">${weekPicker()}</span>`;
 else if(S.tab==='yr')P.innerHTML=`<span class="note" style="margin:0">26년 1/1부터 기준일까지 · 25년 같은 기간과 비교</span>`;
};
function setMode(m){
 if(m==='wk'||m==='yr'){if(S.tab!=='wk'&&S.tab!=='yr')S.prevTab=S.tab;S.tab=m}
 else{if(S.tab==='wk'||S.tab==='yr')S.tab=S.prevTab||'cock';
  const ps=S.D.meta.periods;if(m==='c')S.period=ps.find(p=>p.startsWith('누계'));else if(S.period.startsWith('누계'))S.period=LASTM()+'월'}
 render();window.scrollTo(0,0)}
document.addEventListener('click',e=>{
 if(!S.D)return;const t=e.target;
 const md=t.closest('[data-mode]');if(md){e.preventDefault();e.stopPropagation();setMode(md.dataset.mode);return}
 const w=t.closest('[data-w]');if(w){S.wk=+w.dataset.w;render();return}
 const st_=t.closest('[data-wstep]');if(st_){S.wk=Math.min(last(),Math.max(0,curW()+(+st_.dataset.wstep)));render();return}
 const wj=t.closest('[data-wj]');if(wj){S.wk=+wj.dataset.wj;render();return}
 const ysr=t.closest('[data-ysort]');if(ysr){S.ysort=ysr.dataset.ysort;render();return}
 const pk=t.closest('[data-prk]');if(pk){S.prk=pk.dataset.prk;render();return}
 const wt=t.closest('[data-wtm]');if(wt){S.wtm=wt.dataset.wtm;render();return}
 const wr=t.closest('[data-wr]');if(wr){S.wkRange=+wr.dataset.wr;render();return}
 const ws=t.closest('[data-ws]');if(ws){const k=ws.dataset.ws,o=S.wsort||{k:'yo',d:1};S.wsort={k,d:o.k===k?-o.d:(k==='g'?1:-1)};render();return}
 const bar=t.closest('.wkc rect');if(bar&&S.tab==='wk'){const c=bar.closest('.wkc'),rs=[...c.querySelectorAll('svg rect:not(pattern rect)')].filter(r=>r.parentNode.tagName==='svg');const k=rs.indexOf(bar);if(k>=0){S.wk=+c.dataset.from+k;render()}return}
 if((S.tab==='wk'||S.tab==='yr')){const g=t.closest('[data-g]');if(g&&S.D.meta.groups.includes(g.dataset.g)){S.group=g.dataset.g;render();window.scrollTo({top:0,behavior:'smooth'})}}
},true);
// 아래로 내리면 필터를 '구분' 한 줄로 접음 (화면을 넓게) · 요약 단추를 누르면 펼침
let miniOff=false;
// 접힘·펼침에 여유 구간을 둬서(260px 넘으면 접고 100px 안쪽에서만 펼침) 경계에서 깜빡이지 않게 함.
// 브라우저의 '스크롤 위치 자동 보정'도 끔 — 필터 높이가 바뀔 때 위치를 고치면서 접힘↔펼침이 반복되던 원인
document.documentElement.style.overflowAnchor='none';
let miniOn=false,miniTick=false;
window.addEventListener('scroll',()=>{if(miniTick)return;miniTick=true;requestAnimationFrame(()=>{miniTick=false;
 const c=document.querySelector('.hc .ctrl');if(!c)return;const y=window.scrollY;
 if(y<100){miniOff=false;if(miniOn){miniOn=false;c.classList.remove('mini');syncMini()}}
 else if(y>260&&!miniOn&&!miniOff){miniOn=true;c.classList.add('mini');syncMini()}})},{passive:true});
// 휴대폰(700px 이하): 필터를 한 줄 요약으로 접어 두고, 요약 단추로 펼치고 접음 (2026-12-21)
const MOB=window.matchMedia('(max-width:700px)');
function syncMini(){const ms=document.getElementById('miniSum'),c=document.querySelector('.hc .ctrl');if(!ms||!c||!S.D)return;
 const shut=c.classList.contains('mini')||c.classList.contains('cmp');
 ms.textContent=shut?`${S.basis} · ${S.group==='대경지역'?'지역 전체':gname(S.group).replace(/^\S+\s/,'')} ▾`:'접기 ▴';ms.title=shut?'기준·대상 바꾸기':'필터 접기';ms.setAttribute('aria-expanded',shut?'false':'true')}
document.addEventListener('click',e=>{if(e.target.id!=='miniSum')return;const c=document.querySelector('.hc .ctrl');if(!c)return;
 if(c.classList.contains('mini')){miniOff=true;miniOn=false;c.classList.remove('mini');c.classList.remove('cmp')}
 else if(MOB.matches)c.classList.toggle('cmp');
 syncMini()});
document.addEventListener('change',e=>{if(e.target.id==='wsel'){S.wk=+e.target.value;render()}});
document.addEventListener('keydown',e=>{if(S.tab!=='wk'||!S.D||/input|select|textarea/i.test((e.target.tagName||'')))return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){S.wk=Math.min(last(),Math.max(0,curW()+(e.key==='ArrowLeft'?-1:1)));render()}});

const css=`
.seg.mode{flex:0 0 auto;display:inline-flex;background:#eef1f7;border-radius:12px;padding:3px;gap:2px;margin-right:8px;vertical-align:middle}
.seg.mode button{border:0;background:transparent;font:inherit;font-size:13px;font-weight:800;color:#56607a;padding:6px 13px;border-radius:9px;cursor:pointer;white-space:nowrap}
.seg.mode button.on{background:#0f2552;color:#fff;box-shadow:0 2px 6px rgba(15,37,82,.25)}
.wkp{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap}.pill.nav{min-width:34px}.pill[disabled]{opacity:.35;cursor:default}
.wsel{border:1px solid var(--line);border-radius:10px;padding:6px 8px;font:inherit;font-size:13px;background:#fff;max-width:220px}
.pill.sm{padding:3px 10px;font-size:12px}
.mini-sum{display:none;margin-left:auto;border:1px solid #dfe5f0;background:#f6f8fc;color:#2b3550;border-radius:999px;padding:5px 12px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;white-space:nowrap}
.ctrl.mini>.row:not(:nth-child(2)),.ctrl.mini>#tabs{display:none}.ctrl.mini .mini-sum{display:inline-block}.ctrl.mini>.row .lbl{display:none}
.wkd{font-size:14px;color:#8a93a8;font-weight:700;margin-left:4px}
.wk-say{background:linear-gradient(135deg,#f4f7ff,#fff);border:1px solid #dfe7fb;border-radius:16px;padding:13px 18px;margin:0 0 14px;font-size:15px;line-height:1.6;color:#2b3550}
.wk-warn{display:inline-block;background:#fdecec;color:#b42318;border-radius:999px;padding:1px 10px;font-size:12.5px;font-weight:800;margin-left:4px}
.wk-alert{display:flex;flex-wrap:wrap;align-items:center;gap:8px;background:#fff7f6;border:1px solid #f7d3cf;border-radius:14px;padding:10px 14px;margin-bottom:12px;font-size:13px}
.wk-alert b{color:#b42318;margin-right:4px}.wk-alert span{background:#fff;border:1px solid #f1c6c1;border-radius:999px;padding:3px 10px;cursor:pointer}.wk-alert em{font-style:normal;font-weight:800;color:#b42318}
.hstrip{display:flex;gap:2px}.hstrip span{min-width:26px;text-align:center;font-size:11px;font-weight:700;border-radius:5px;padding:3px 2px;font-variant-numeric:tabular-nums}
.yrow{display:flex;gap:2px;margin:6px 1.5% 0 6.15%}.yrow span{flex:1;min-width:0;text-align:center;font-size:10.5px;font-weight:700;border-radius:4px;padding:3px 0;cursor:pointer;overflow:hidden}
.wkc svg rect{cursor:pointer}
.wk2{display:grid;grid-template-columns:1fr 1fr;gap:14px}.wk2>*{min-width:0;margin-bottom:14px}
.mvw{display:grid;grid-template-columns:1fr 1fr;gap:14px}.mvh{font-size:12px;font-weight:800;color:#66708a;margin-bottom:6px}
.mvr{display:grid;grid-template-columns:minmax(70px,1.2fr) 1fr auto 40px;gap:6px;align-items:center;font-size:12.5px;padding:3px 0}
.mvn{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700}.mvb{height:8px;background:#f1f3f8;border-radius:4px;overflow:hidden}.mvb i{display:block;height:100%;border-radius:4px}
.mvr b{font-variant-numeric:tabular-nums;text-align:right}.mvr small{color:#8a93a8;text-align:right}
table.wkt th.srt{cursor:pointer;user-select:none}table.wkt th.srt.on{color:#1f3f99}table.wkt tr.sum td{background:#f6f8fc;border-top:2px solid #dfe5f0}
table.wkt td.stk,table.wkt th.stk{position:sticky;left:0;background:#fff;z-index:1}table.wkt tr.sum td.stk{background:#f6f8fc}
.mstrip{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:6px}.mstrip div{text-align:center}.mstrip span{display:block;border-radius:8px;padding:8px 2px;font-weight:800;font-size:13px;font-variant-numeric:tabular-nums}.mstrip small{color:#8a93a8;font-size:11px}
.cum3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:10px}.cum3 div{background:#f6f8fc;border-radius:12px;padding:10px 12px}.cum3 small{display:block;font-size:12px;font-weight:700;color:#56607a}.cum3 b{font-size:21px;font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
table.cumt td small{display:block;font-size:11.5px;color:#667085;font-weight:500}table.cumt tr.cur td{background:#eef3ff}table.cumt tr.cur td.stk{background:#eef3ff}table.cumt tr.fut td{color:#9aa3b5}
.cpg{display:inline-flex;align-items:center;gap:7px}.cpg i{display:block;width:80px;height:8px;border-radius:4px;background:#f1f3f8;overflow:hidden;position:relative}.cpg i span{position:absolute;left:0;top:0;bottom:0;border-radius:4px}
.yr-v{background:#fff;border:1px solid #dfe5f0;border-left:5px solid #0f2552;border-radius:16px;padding:12px 16px;margin:0 0 14px}
.yr-vh{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:baseline;margin-bottom:4px}.yr-vh b{font-size:15px;color:#0c1d3e}.yr-vh span{font-size:12.5px;color:#667085}
.yr-v ol{margin:0;padding-left:20px}.yr-v li{margin:3px 0;font-size:14.5px;line-height:1.6;color:#2b3550}
.yr-ma{display:grid;gap:6px;align-items:end;height:170px;position:relative;padding-top:18px;border-bottom:1px solid #dfe5f0}
.yr-ma .ln{position:absolute;left:0;right:0;border-top:2px dashed #8a93a8;opacity:.7}.yr-ma .ln span{position:absolute;right:0;top:-18px;font-size:11.5px;color:#56607a;font-weight:700}
.yr-ma .c{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%}.yr-ma i{display:block;width:72%;border-radius:5px 5px 0 0}
.yr-ma em{font-style:normal;font-size:12px;font-weight:800;font-variant-numeric:tabular-nums;margin-bottom:2px;color:#2b3550}.yr-ma em.neg{color:#d4342b}
.yr-ml{display:grid;gap:6px;text-align:center;font-size:12px;color:#56607a;margin-top:4px}.yr-ml b{display:block;font-size:11.5px;color:#8a93a8;font-weight:600}
.yr-q{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:12px}.yr-q div{background:#f6f8fc;border-radius:12px;padding:9px 11px}.yr-q small{display:block;font-size:12px;color:#56607a;font-weight:700}.yr-q b{font-size:17px;font-variant-numeric:tabular-nums}.yr-q .h{grid-column:span 2}
.yr-gs{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px}.yr-gs div{background:#f6f8fc;border-radius:12px;padding:8px 12px}.yr-gs small{display:block;font-size:12px;color:#56607a;font-weight:700}.yr-gs b{font-size:18px;font-variant-numeric:tabular-nums}
.yr-gb{display:grid;grid-template-columns:170px minmax(0,1fr) 80px;gap:8px;align-items:center;padding:4px 0;font-size:13px;cursor:pointer;border-radius:6px}.yr-gb:hover{background:#f6f8fc}
.yr-gb .n{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700}.yr-gb .n small{color:#8a93a8;font-weight:500}
.yr-gb .t{position:relative;height:16px;background:#f1f3f8;border-radius:4px}.yr-gb .t::after{content:'';position:absolute;left:75%;top:-3px;bottom:-3px;border-left:1px solid #8a93a8}.yr-gb .t i{position:absolute;top:0;bottom:0;border-radius:4px}
.yr-gb b{text-align:right;font-variant-numeric:tabular-nums}
table.prb td.stk b{display:block;white-space:normal;max-width:260px;min-width:120px}
table.wkt th small{font-size:10.5px;color:#8a93a8;font-weight:600}table.wkt td small{display:block;font-size:11.5px;font-weight:500}
.seg.wtm{display:inline-flex;background:#eef1f7;border-radius:10px;padding:3px;gap:2px}.seg.wtm button{border:0;background:transparent;font:inherit;font-size:12.5px;font-weight:800;color:#56607a;padding:6px 12px;border-radius:8px;cursor:pointer;white-space:nowrap;min-height:32px}.seg.wtm button.on{background:#0f2552;color:#fff}
@media(max-width:1000px){.yr-q{grid-template-columns:repeat(2,minmax(0,1fr))}.yr-q .h{grid-column:span 1}.yr-gb{grid-template-columns:96px minmax(0,1fr) 64px;font-size:12px}.yr-ma{gap:3px}.yr-ml{gap:3px;font-size:10.5px}.yr-ma em{font-size:10px}.yr-ml b{font-size:10px}.yr-v li{font-size:14px}.cum3{gap:6px}.cum3 div{padding:8px}.cum3 b{font-size:16px}.cpg i{width:40px}.wk2,.mvw{grid-template-columns:1fr}.wk2{gap:0}#modeBox{width:100%}.seg.mode{margin:0 0 4px;width:100%}.seg.mode button{flex:1;padding:7px 0}
 table.wkt .mh{display:none}.wkp .pill:not(.nav):not(.on){display:none}.wsel{max-width:170px}.wk-say{font-size:14px;padding:11px 13px}}
@media(max-width:700px){
 table.prt th,table.prt td{padding-left:5px;padding-right:5px}table.prt .chip{margin:0;padding:2px 6px}table.prt td.stk{white-space:normal;max-width:128px;overflow-wrap:break-word}table.prb td.stk b{min-width:0}table.prt td{font-size:12.5px}
 .ctrl.cmp>.row:nth-child(1),.ctrl.cmp>.row:nth-child(3){display:none}
 .ctrl .mini-sum{display:inline-block;order:1;margin-left:auto;max-width:46%;overflow:hidden;text-overflow:ellipsis;padding:6px 11px}
 .ctrl>.row:nth-child(2){flex-wrap:wrap;row-gap:6px}.ctrl>.row:nth-child(2)>.lbl{display:none}
 #modeBox{width:auto;flex:0 1 auto;order:0}.seg.mode{width:auto;margin:0}.seg.mode button{flex:0 0 auto;padding:6px 10px}
 .ctrl>.row:nth-child(2)>#periods{order:2;flex:1 1 100%;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}
 .ctrl>.row:nth-child(2)>#periods::-webkit-scrollbar{display:none}
 #tabs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}#tabs::-webkit-scrollbar{display:none}
}
`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
})();
