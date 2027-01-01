/* 주차별·연도별 매출 (2026-12)
   - 기간은 [주차 | 월 | 연도]. 누계는 연도로 합침(2026-12-30). 연도는 해를 골라 봄
   - 주차 = 월~일, 이름은 목요일이 속한 달 기준(11/30~12/06 = 12월 1주)
   - 주차 전년비 = 364일 전 같은 요일 주(같은 월~일 구성) · 신규 오픈·리뉴얼 달 제외
   - 입점객·전환율·객수·이익·목표 = 주차 '기간별 매출분석'을 받은 주만(회사 기준: 전년 같은 날짜 비교) */
(function(){
if(typeof document==='undefined')return;
const U=()=>window.HUBUI;
const WK=()=>S.D&&S.D.wk;
const K3=()=>BK[S.basis];                       // tot / off / int

PNAME.wk='주차·연도 자료';

// ── 값 꺼내기
const st=()=>S.D.meta.stores;
const amt=(g,i,k=K3())=>{const s=WK().s[g];if(!s||i<0)return null;return k==='tot'?s.off[i]+s.int[i]:s[k][i]};
const pyOK=i=>i>=52&&WK().weeks[i].y>=2026;
// 전년비: 매장은 비교 가능 주만, 지역은 비교 가능 매장끼리만 더함
function yoyW(g,i,k=K3()){if(!pyOK(i))return null;const C=WK().cmp;
 if(g!=='대경지역')return C[g]&&C[g][i]?dv(amt(g,i,k),amt(g,i-52,k)):null;
 let a=0,b=0;st().forEach(s=>{if(C[s]&&C[s][i]){a+=amt(s,i,k);b+=amt(s,i-52,k)}});return b?a/b-1:null}
function cmpParts(g,i,k=K3()){if(!pyOK(i))return null;const C=WK().cmp;let a=0,b=0;(g==='대경지역'?st():[g]).forEach(s=>{if(C[s]&&C[s][i]){a+=amt(s,i,k);b+=amt(s,i-52,k)}});return b?[a,b]:null}
const wowW=(g,i,k=K3())=>i>0?dv(amt(g,i,k),amt(g,i-1,k)):null;
const kpW=(g,i)=>(WK().kp[g]||{})[i];
// 지역 비율 지표(전환율·객단가)의 전년비는 비교 가능 매장끼리: 신규점이 섞이면 변화가 가려짐
function kpLike(g,i){if(g!=='대경지역')return kpW(g,i);const o={},C=WK().cmp;st().forEach(s=>{const k=kpW(s,i);if(!k||!C[s]||!C[s][i])return;['cy_vis','py_vis','cy_buy','py_buy','cy_cnt','py_cnt','cy_tot','py_tot','cy_off','py_off'].forEach(f=>o[f]=(o[f]||0)+(k[f]||0))});return o.py_tot?o:kpW(g,i)}
const dts=i=>{const s=new Date(WK().weeks[i].s+'T00:00:00'),e=new Date(s);e.setDate(e.getDate()+6);const f=d=>`${d.getMonth()+1}/${String(d.getDate()).padStart(2,'0')}`;return [f(s),f(e),s,e]};
const last=()=>WK().weeks.length-1;
const wname=i=>`${WK().weeks[i].y!==WK().weeks[last()].y?(WK().weeks[i].y%100)+'년 ':''}${WK().weeks[i].l}`;   // 올해(가장 최근 주)가 아닌 해만 연도를 붙임
const curW=()=>{const n=last();if(S.wk==null||S.wk>n||S.wk<0)S.wk=n;return S.wk};
const streak=(g,i)=>{let n=0;for(let j=i;j>=0;j--){const y=yoyW(g,j);if(y==null||y>=0)break;n++}return n};
const dayIdx=d=>Math.round((d-new Date(WK().d0+'T00:00:00'))/864e5);
const dayAmt=(g,k)=>{const D=WK().day[g];if(!D||k<0||k>=D.off.length)return null;const b=K3();return b==='tot'?D.off[k]+D.int[k]:D[b][k]};
const fE=v=>v==null?'-':fEok(v);
const arrow=v=>v==null?'':v>=0?'▲':'▼';
const yyA=v=>v==null?'<span style="color:#9aa3b5">-</span>':`<span class="${v<0?'neg':'pos'}">${v>=0?'+':'-'}${Math.abs(v*100).toFixed(1)}%</span>`;

// ── 작은 그림들
function spark(vals,w=120,h=34,col='#2f5fd0'){const v=vals.filter(x=>x!=null);if(v.length<2)return '';const lo=Math.min(...v),hi=Math.max(...v)||1;
 const x=i=>2+(w-4)*i/(vals.length-1),y=a=>h-3-(h-6)*(a-lo)/((hi-lo)||1);let d='';vals.forEach((a,i)=>{if(a!=null)d+=(d?'L':'M')+x(i).toFixed(1)+' '+y(a).toFixed(1)});
 const li=vals.length-1;return `<svg viewBox="0 0 ${w} ${h}" class="spk" preserveAspectRatio="none" style="width:100%;height:${h}px"><path d="${d}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round"/>${vals[li]!=null?`<circle cx="${x(li)}" cy="${y(vals[li])}" r="3" fill="${col}"/>`:''}</svg>`}
const heat=v=>{if(v==null)return 'background:#f3f4f7;color:#b0b6c3';const a=Math.min(Math.abs(v)/0.25,1);return v>=0?`background:rgba(47,95,208,${0.12+a*0.6});color:${a>0.55?'#fff':'#163a8a'}`:`background:rgba(217,48,37,${0.12+a*0.6});color:${a>0.55?'#fff':'#8f1c14'}`};
function strip(g,i,n=8){let h='<div class="hstrip">';for(let j=i-n+1;j<=i;j++){if(j<0)continue;const y=yoyW(g,j);h+=`<span style="${heat(y)}" title="${wname(j)} 전년비 ${y==null?'-':(y*100).toFixed(1)+'%'}">${y==null?'·':Math.round(y*100)}</span>`}return h+'</div>'}
// 막대(금년) + 선(전년) 차트
function barLine(labels,cy,py,o={}){
 const N=NAR(),W=N?350:780,H=N?200:o.h||250,L=N?46:o.L||48,R=N?4:12,T=18,B=30,iw=W-L-R,ih=H-T-B,n=labels.length;
 const all=[...cy,...py].filter(v=>v!=null);if(!all.length)return '<div class="note">표시할 자료가 없습니다.</div>';
 const hi0=Math.max(...all)*1.08||1,raw=hi0/4,mag=Math.pow(10,Math.floor(Math.log10(raw))),step=[1,2,2.5,5,10].map(f=>f*mag).find(f=>f>=raw),hi=Math.ceil(hi0/step)*step;
 const bw=Math.max(3,Math.min(34,iw/n*0.62)),x=i=>L+iw*(i+0.5)/n,y=v=>T+ih*(1-v/hi);
 let g='';for(let v=0;v<=hi+1e-6;v+=step)g+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="#eef1f6"/><text class="ax" x="${L-6}" y="${y(v)+4}" text-anchor="end">${fAx(v)}</text>`;
 const every=Math.ceil(n/(o.maxLab||14));
 labels.forEach((l,i)=>{if(cy[i]!=null)g+=`<rect x="${x(i)-bw/2}" y="${y(cy[i])}" width="${bw}" height="${Math.max(0,ih-(y(cy[i])-T))}" rx="3" fill="${i===o.hl?'#1f3f99':o.part&&o.part.includes(i)?'url(#hatch)':'#9db8f0'}"><title>${l} 금년 ${fEok(cy[i])}${py[i]!=null?' · 전년 '+fEok(py[i])+' ('+((cy[i]/py[i]-1)*100).toFixed(1)+'%)':''}</title></rect>`;
  if((i%every===0||i===n-1)&&l)g+=`<text class="ax" x="${x(i)}" y="${H-10}" text-anchor="middle"${i===o.hl?' style="font-weight:800;fill:#0c1d3e"':''}>${l}</text>`});
 let d='';py.forEach((v,i)=>{if(v!=null)d+=(d&&py[i-1]!=null?'L':'M')+x(i)+' '+y(v)+' '});
 g+=`<path d="${d}" fill="none" stroke="#e0675d" stroke-width="2.2" stroke-linejoin="round"/>`;
 py.forEach((v,i)=>{if(v!=null&&n<=31)g+=`<circle cx="${x(i)}" cy="${y(v)}" r="2.8" fill="#fff" stroke="#e0675d" stroke-width="1.8"/>`});
 if(o.hl!=null&&cy[o.hl]!=null)g+=`<text class="bv" x="${Math.min(x(o.hl),W-24)}" y="${y(cy[o.hl])-6}" text-anchor="middle" style="fill:#1f3f99">${fEok(cy[o.hl])}</text>`;
 return `<div class="lcw"><svg viewBox="0 0 ${W} ${H}" class="lc${N?' nar':''}"><defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#c9d8f7"/><line x1="0" y1="0" x2="0" y2="6" stroke="#9db8f0" stroke-width="3"/></pattern></defs>${g}</svg></div>
 <div class="qlg"><span><i style="background:#9db8f0"></i>${o.cyName||'금년'}</span><span><i style="background:#e0675d"></i>${o.pyName||'전년 같은 요일 주'}</span>${o.hl!=null?'<span><i style="background:#1f3f99"></i>선택한 주</span>':''}${o.part?'<span><i style="background:#c9d8f7"></i>진행 중</span>':''}</div>`}

// ══════════ 주차별 ══════════
// 주차 추이 · 요일별 매출 (분석 탭 「추이」)
function wkTrend(G,i){const b=S.basis,W=WK();let h='';
 // 주차 추이
 const nr=NAR(),rng=S.wkRange||(nr?13:26),from=Math.max(0,i-rng+1),idx=[];for(let j=from;j<=i;j++)idx.push(j);
 const tools=[13,26,52].map(n=>`<button class="pill sm ${rng===n?'on':''}" data-wr="${n}">${n}주</button>`).join('');
 h+=U().card('주차별 추이',`${b} · 막대 = 금년, 선 = 전년 같은 요일 주 · 막대를 누르면 그 주로 이동`,
  `<div class="wkc" data-from="${from}">`+barLine(idx.map(j=>W.weeks[j].n===1||j===from?`${W.weeks[j].m}월`:''),idx.map(j=>amt(G,j)),idx.map(j=>pyOK(j)?amt(G,j-52):null),{hl:i-from,maxLab:26})+
  `</div><div class="yrow">${idx.map(j=>`<span data-wj="${j}" style="${heat(yoyW(G,j))}" title="${wname(j)}">${j===i?'<u></u>':''}${nr&&rng>13?'&nbsp;':yoyW(G,j)==null?'·':Math.round(yoyW(G,j)*100)}</span>`).join('')}</div><div class="note">아래 띠 = 주차별 전년비(%) · 파랑 = 증가, 빨강 = 감소, 진할수록 폭이 큼 · 칸을 누르면 그 주로 이동${nr&&rng>13?' · 숫자는 13주에서 보입니다':''}</div>`,'',tools);
 // 요일별
 {const s=dts(i)[2],lab=['월','화','수','목','금','토','일'],cy=[],py=[];for(let j=0;j<7;j++){const d=new Date(s);d.setDate(d.getDate()+j);const k=dayIdx(d);cy.push(dayAmt(G,k));py.push(dayAmt(G,k-364))}
  h+=U().card('요일별 매출',`${wname(i)} · 전년 같은 요일과 비교`,barLine(lab.map((l,j)=>{const d=new Date(s);d.setDate(d.getDate()+j);return NAR()?`${l} ${d.getDate()}`:`${l} ${d.getMonth()+1}/${d.getDate()}`}),cy,py,{h:220}));
 }
 return h}
const wkMovers=(G,i,k)=>U().card(k?`많이 움직인 ${k==='b'?'브랜드':'분류'}`:'많이 움직인 브랜드·분류',`${wname(i)} vs 전년 같은 요일 주 · ${PR()?'매장매출 기준'+(G==='대경지역'?' · 비교 가능 매장끼리':''):'판매상세 합계 기준'}`,movers(G,i,k));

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
 return U().card(`${M}월 주차 누계`,`${S.basis} · 1주부터 더한 값 · 줄을 누르면 그 주로`,
  `<div class="cum3"><div><small>누계 매출</small><b>${fE(c.v)}</b></div><div><small>누계 목표 달성</small><b class="${c.ach==null?'':c.ach>=1?'pos':'neg'}">${c.ach==null?'-':fP(c.ach,0)}</b></div><div><small>누계 전년비</small><b>${yyA(c.yo)}</b></div></div>
  <div class="tw"><table class="t wkt cumt"><thead><tr><th class="stk">주차</th><th>주간<br>매출</th><th class="mh">주간 전년비</th><th>누계<br>매출</th><th>누계<br>달성률</th><th>누계<br>전년비</th></tr></thead><tbody>${rows}</tbody></table></div>
  <div class="note">누계 목표 달성 = 지난 주들의 주간 목표 합 대비(합계 기준, 주차 기간별 매출분석을 받은 주가 모두 있을 때만) · 100% 이상 파랑, 미만 빨강 · 누계 전년비 = 전년 같은 요일 주, 비교 가능 매장·주만 · 회색 줄 = 아직 자료가 없거나 고른 주 뒤의 주</div>`)}

function movers(G,i,only){
 const one=(M,lab)=>{if(!M||!pyOK(i))return '<div class="note">전년 비교 자료가 없습니다.</div>';
  const kk=lab==='브랜드'?'b':'c',r=Object.entries(M).filter(([n])=>n!=='기타').map(([n,a])=>{const q=prCmp(G,kk,n,i);return q?[n,...q]:[n,a[i]||0,a[i-52]||0]}).map(([n,c,p])=>[n,c,p,c-p]).filter(x=>x[1]||x[2]);
  const up=r.filter(x=>x[3]>0).sort((a,b)=>b[3]-a[3]).slice(0,4),dn=r.filter(x=>x[3]<0).sort((a,b)=>a[3]-b[3]).slice(0,4),mx=Math.max(1,...[...up,...dn].map(x=>Math.abs(x[3])));
  const row=x=>`<div class="mvr"><span class="mvn" title="${x[0]}">${x[0].replace('>',' · ')}</span><span class="mvb"><i style="width:${Math.abs(x[3])/mx*100}%;background:${x[3]>=0?'#5b86e5':'#e0675d'}"></i></span><b class="${x[3]<0?'neg':'pos'}">${x[3]>=0?'+':''}${fEok(x[3])}</b><small>${x[2]?((x[1]/x[2]-1)*100).toFixed(0)+'%':'신규'}</small></div>`;
  return `<div class="mvh">${lab}</div>${up.map(row).join('')||'<div class="note">증가 없음</div>'}${dn.map(row).join('')||'<div class="note">감소 없음</div>'}`};
 if(only)return only==='b'?one(WK().brd[G],'브랜드').replace('<div class="mvh">브랜드</div>',''):one(WK().cat[G],'분류 (대 · 중)').replace('<div class="mvh">분류 (대 · 중)</div>','');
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
const say3=(t,s,L)=>`<div class="yr-v"><div class="yr-vh"><b>${t}</b><span>${s}</span></div><ol>${L.filter(Boolean).map(x=>`<li>${x}</li>`).join('')}</ol></div>`;
// 늘어난·줄어든 항목 한 줄 (비교 매장끼리 증감액 큰 순)
function moveLine(lab,rows){const r=rows.filter(x=>x.cp).map(x=>({n:x.n,d:x.cp[0]-x.cp[1],y:x.cp[1]>0?x.cp[0]/x.cp[1]-1:null})),up=r.filter(x=>x.d>0).sort((a,b)=>b.d-a.d).slice(0,2),dn=r.filter(x=>x.d<0).sort((a,b)=>a.d-b.d).slice(0,2);
 const f=x=>`${nm(x.n)} <b class="${cls(x.d)}">${x.d>=0?'+':'-'}${fE(Math.abs(x.d))}</b>(${x.y==null?'신규':pct(x.y)})`;
 return up.length||dn.length?`${lab}: ${[dn.length?'줄어든 곳 '+dn.map(f).join(', '):'',up.length?'늘어난 곳 '+up.map(f).join(', '):''].filter(Boolean).join(' · ')}`:''}
function weekRows(G,i,k){const M=WK()[KEY[k]][G]||{},T=WK().s[G].off[i],sx=PR().st[i],sv=sx&&sx[G][k];
 return Object.entries(M).filter(([n])=>n!=='기타').map(([n,a])=>{const cp=prCmp(G,k,n,i),yo=cp&&cp[1]>0?cp[0]/cp[1]-1:null,v=sv?sv[n]||[0,0]:null;return {n,v:a[i],sh:T?a[i]/T:null,wo:dv(a[i],a[i-1]),cp,yo,st:v,w:wks(v),tag:stk(v,yo)}}).sort((a,b)=>b.v-a.v)}
function prodWeek(G,i,part){
 if(!PR())return part==='best'?'<div class="note">상품 자료가 없습니다.</div>':'';const k=S.prk||'b',sx=PR().st[i],sp=PR().st[i-1],B=weekRows(G,i,'b'),C=weekRows(G,i,'c'),best=(PR().best[i]||{})[G];
 const L=part?[]:[moveLine('브랜드',B),moveLine('분류',C)];   // 상품 탭에서는 「많이 움직인」 카드에 있으므로 되풀이하지 않음
 if(sx){const t=sx[G].t,o=sp&&sp[G].t,ov=B.filter(x=>x.tag==='과다'&&(x.sh>=0.01||x.st[0]/t[0]>=0.01)).sort((a,b)=>b.st[0]-a.st[0]).slice(0,3),rk=(best||[]).filter(r=>bestTag(r)!=='안정');
  L.push(`재고 <b>${fN(t[0])}개</b>${o?` (전주 ${t[0]>=o[0]?'+':'-'}${fN(Math.abs(t[0]-o[0]))}개)`:''} · 재고주수 <b>${fW(wks(t))}</b>${ov.length?` · 과다 브랜드 ${ov.map(x=>`${nm(x.n)} ${fW(x.w)}`).join(', ')}`:' · 과다 브랜드 없음'}${best?(rk.length?` · 많이 팔린 10개 중 <span class="neg">보충 필요 ${rk.length}개</span>`:' · 많이 팔린 10개는 재고 안정'):''}`)}
 let h=part==='best'||!L.length?'':say3(part?'재고':'상품·재고 핵심',`${wname(i)} ${part?' · 일요일 마감':' · 매장매출 기준 · 전년 같은 요일 주와 비교'}`,L);
 const rows=(k==='b'?B:C).filter(x=>x.sh>=0.01).slice(0,15);
 if(part!=='best')h+=U().card(`${k==='b'?'브랜드':'분류'}별 판매와 재고`,`${wname(i)} · 매장매출 비중 1% 이상`,
  `<div class="tw"><table class="t wkt prt"><thead><tr><th class="stk">${k==='b'?'브랜드':'분류 (대 · 중)'}</th><th>매장매출</th><th class="mh">비중</th><th class="mh">전주비</th><th>전년비</th>${sx?'<th class="mh">재고</th><th>재고주수</th>':''}</tr></thead><tbody>`+
  rows.map(r=>`<tr><td class="stk"><b>${nm(r.n)}</b></td><td>${fE(r.v)}</td><td class="mh">${fP(r.sh)}</td><td class="mh">${yyA(r.wo)}</td><td>${yyA(r.yo)}</td>${sx?`<td class="mh">${fN(r.st[0])}</td><td>${wChip(r.st,r.tag)}</td>`:''}</tr>`).join('')+`</tbody></table></div>
  <div class="note">${sx?'재고 = 그 주 일요일 마감 · 재고주수 = 재고 ÷ 최근 4주 주평균 판매수량 · 과다 52주 초과, 부족 8주 미만(판매가 줄지 않은 경우)':'주차 재고는 26년 12월 1주부터 있습니다'}${G==='대경지역'?' · 전년비는 비교 가능 매장끼리':''}</div>`);
 if(part==='best'&&!(best&&best.length))h+='<div class="banner">이 주의 상품별 재고 자료가 없습니다. 26년 12월 1주부터 볼 수 있습니다.</div>';
 if(part!=='tab'&&best&&best.length){const isR=G==='대경지역';
  h+=U().card('이번 주 많이 팔린 상품 10',`${wname(i)} · 신발·의류 · 매장 판매수량 순`,
  `<div class="tw"><table class="t wkt prt prb"><thead><tr><th class="stk">상품</th><th>판매</th><th class="mh">매장매출</th><th class="mh">${isR?'지역 재고':'매장 재고'}</th><th>재고주수</th>${isR?'<th class="mh">재고 있는 매장</th>':''}<th>물류 재고</th></tr></thead><tbody>`+
  best.map((r,q)=>`<tr><td class="stk"><b>${q+1}. ${hesc(r[1])}</b><small>${hesc(r[2])} · ${hesc(r[0])}</small></td><td>${fN(r[3])}</td><td class="mh">${fE(r[4])}</td><td class="mh">${fN(r[5])}</td><td>${r[5]<=0?chip('재고 없음','bad'):wChip([r[5],r[6]],bestTag(r))}</td>${isR?`<td class="mh">${r[8]} / ${st().length}</td>`:''}<td>${r[7]==null?'-':r[7]>0?fN(r[7]):'<span class="neg">없음</span>'}</td></tr>`).join('')+`</tbody></table></div>
  <div class="note">품절위험 = 2주 미만, 재고확보 = 4주 미만 · 재고는 스타일 합계라 사이즈 빠짐은 따로 확인 · 물류 재고 = 출하창고(스마트), 전 지역 공용</div>`)}
 return h}
const bestTag=r=>{const w=wks([r[5],r[6]]);return r[5]<=0||(w!=null&&w<2)?'품절위험':w!=null&&w<4?'재고확보':'안정'};
function prodYear(G,wi){
 if(!PR())return '';const k=S.prk||'b',W=WK(),n=wi[wi.length-1],Y=W.weeks[n].y,sx=PR().st[n]&&PR().st[n][G],sm=(a,f)=>a.reduce((x,j)=>x+(f(j)||0),0),T=sm(wi,j=>W.s[G].off[j]);let ca=0,cb=0;
 (G==='대경지역'?st():[G]).forEach(s=>wi.forEach(j=>{if(W.cmp[s]&&W.cmp[s][j]){ca+=W.s[s].off[j];cb+=W.s[s].off[j-52]}}));
 const L0=Object.entries(W[KEY[k]][G]||{}).filter(([n])=>n!=='기타').map(([nm_,a])=>{let c=0,p=0;wi.forEach(j=>{const q=prCmp(G,k,nm_,j);if(q){c+=q[0];p+=q[1]}});const v=sm(wi,j=>a[j]),yo=p>0?c/p-1:null,s=sx?sx[k][nm_]||[0,0]:null;
  return {n:nm_,v,sh:T?v/T:null,cp:p||c?[c,p]:null,yo,ds:ca&&cb?c/ca-p/cb:null,s,tag:s?stk(s,yo):''}}).sort((a,b)=>b.v-a.v),big=L0.filter(x=>x.sh>=0.01),ov=big.filter(x=>x.tag==='과다').sort((a,b)=>b.s[0]-a.s[0]).slice(0,3);
 return say3('상품·재고 핵심',`${yy(Y)} ${srcL()} · 매장매출 기준`,[moveLine(k==='b'?'브랜드':'분류',L0),sx?`${wname(n)} 마감 재고 <b>${fN(sx.t[0])}개</b> · 재고주수 <b>${fW(wks(sx.t))}</b>${ov.length?` · 과다 ${ov.map(x=>`${nm(x.n)} ${fW(wks(x.s))}`).join(', ')}`:''}`:''])+
 U().card(`${k==='b'?'브랜드':'분류'}별 판매와 재고`,`${yy(Y)} ${srcL()} · 매장매출 비중 1% 이상`,
  `<div class="tw"><table class="t wkt prt"><thead><tr><th class="stk">${k==='b'?'브랜드':'분류 (대 · 중)'}</th><th>매장매출</th><th class="mh">비중</th><th class="mh">비중 변화</th><th>전년비</th><th class="mh">증감액</th><th class="mh">재고</th><th>재고주수</th></tr></thead><tbody>`+
  big.slice(0,15).map(r=>`<tr><td class="stk"><b>${nm(r.n)}</b></td><td>${fE(r.v)}</td><td class="mh">${fP(r.sh)}</td><td class="mh">${r.ds==null?'-':U().gp(r.ds)}</td><td>${yyA(r.yo)}</td><td class="mh">${r.cp&&r.yo!=null?`<span class="${cls(r.cp[0]-r.cp[1])}">${r.cp[0]>=r.cp[1]?'+':'-'}${fE(Math.abs(r.cp[0]-r.cp[1]))}</span>`:'-'}</td><td class="mh">${r.s?fN(r.s[0]):'-'}</td><td>${r.s?wChip(r.s,r.tag):'-'}</td></tr>`).join('')+`</tbody></table></div>
  <div class="note">전년비 = 364일 전 같은 요일 주, 비교 가능 매장끼리 · 재고 = ${wname(n)} 일요일 마감 · 재고주수 = 재고 ÷ 최근 4주 주평균 판매수량 · 과다 52주 초과, 부족 8주 미만(판매가 줄지 않은 경우)</div>`)}

function storeTable(i){
 const cm=S.wtm==='c',M=WK().weeks[i].m;
 const rows=st().map(g=>{const K=kpW(g,i);if(cm){const c=cumW(g,i);return {g,v:c.v,yo:c.yo,ach:c.ach}}
  return {g,v:amt(g,i),wo:wowW(g,i),yo:yoyW(g,i),sk:streak(g,i),ach:K&&K.target?K.cy_tot/K.target:null,cv:K&&K.cy_vis?K.cy_buy/K.cy_vis:null,ip:K&&K.h?K.cy_tot/K.h:null}});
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
  `<tr class="sum"><td class="stk"><b>지역 전체</b></td><td><b>${fE(amt('대경지역',i))}</b></td><td class="mh">100%</td><td>${yyA(wowW('대경지역',i))}</td><td>${yyA(yoyW('대경지역',i))}</td><td class="mh">${strip('대경지역',i)}</td><td class="mh"></td><td>${(()=>{const K=kpW('대경지역',i);return K&&K.target?fP(K.cy_tot/K.target,0):'-'})()}</td><td class="mh">${(()=>{const K=kpW('대경지역',i);return K&&K.cy_vis?fP(K.cy_buy/K.cy_vis):'-'})()}</td><td class="mh">${(()=>{const K=kpW('대경지역',i);return K&&K.h?fN(K.cy_tot/K.h):'-'})()}</td></tr></tbody></table></div>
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
 if(N>=7){const h1=ksum(G,ms.filter(m=>m<=6)),h2s=ms.filter(m=>m>=7),h2=ksum(G,h2s),l2=ms.slice(-2);
  L.push(`상반기 ${yyA(h1.yoy)} → 하반기(${mR(h2s)}) ${yyA(h2.yoy)}${h2s.length>=4?` · 최근 2개월(${mR(l2)}) ${yyA(ksum(G,l2).yoy)}`:''}`)}
 if(!L.length&&mk.length<2)return '';   // 새해 첫 달은 판정할 것이 없음
 let l3=mk.length?`${mk.length}개월 중 목표를 넘긴 달 <b>${hit.length}개월</b>${hit.length&&hit.length<=3?`(${hit.map(x=>x.m+'월').join('·')})`:''}${low&&low.a<1?` · 가장 낮은 달 ${low.m}월 <span class="neg">${fP(low.a,0)}</span>`:''}`:'';
 if(isR&&A.gap<0){const gs=st().map(s=>({s,g:ksum(s,ms)})).filter(x=>x.g.tg&&x.g.gap<0).sort((a,b)=>a.g.gap-b.g.gap).slice(0,4);const t4=gs.reduce((a,x)=>a+x.g.gap,0);
  if(gs.length)l3+=` · 미달액의 ${Math.round(t4/A.gap*100)}%는 ${gs.map(x=>sn2(x.s)).join('·')} ${gs.length}개점`}
 if(l3)L.push(l3);
 return `<div class="yr-v"><div class="yr-vh"><b>연간 판정</b><span>${srcL()} · 합계 기준</span></div><ol>${L.map(x=>`<li>${x}</li>`).join('')}</ol></div>`}
function yrMonthAch(G){const ms=yrMonths();if(!ms.length)return '';const M=ms.map(m=>({m,...ksum(G,[m])}));const v=M.map(x=>x.ach).filter(x=>x!=null);if(v.length<2)return '';   // 한 달뿐이면 맨 위 달성률과 같음
 const lo=Math.min(0.75,Math.min(...v)-0.05),hi=Math.max(1.1,Math.max(...v)+0.03),H=a=>Math.max(3,(Math.min(a,hi)-lo)/(hi-lo)*100);let ct=0,ctg=0;
 const cols=M.map(x=>x.ach==null?`<div class="c"><em>-</em></div>`:`<div class="c"><em${x.ach<0.9?' class="neg"':''}>${Math.round(x.ach*100)}</em><i style="height:${H(x.ach)}%;background:${achCol(x.ach)}" title="${x.m}월 달성 ${fP(x.ach)} · 실적 ${fE(x.t)} · 목표 ${fE(x.tg)}"></i></div>`).join('');
 const labs=M.map(x=>{ct+=x.t;ctg+=x.tg;return `<span>${x.m}월<b>${ctg?Math.round(ct/ctg*100):'-'}</b></span>`}).join('');
 const Q=[[1,2,3],[4,5,6],[7,8,9],[10,11,12]].map((q,i)=>{const qm=q.filter(m=>ms.includes(m));if(!qm.length)return '';const k=ksum(G,qm);return `<div><small>${i+1}분기${qm.length<3?`(${mR(qm)})`:''}</small><b>${fP(k.ach)}</b> ${yyA(k.yoy)}</div>`}).join('');
 const hs=[ms.filter(m=>m<=6),ms.filter(m=>m>=7)].map((hm,i)=>{if(!hm.length)return '';const k=ksum(G,hm);return `<div class="h"><small>${i?`하반기(${mR(hm)})`:'상반기'}</small><b>${fP(k.ach)}</b> ${yyA(k.yoy)}</div>`}).join('');
 const n=M.length;
 return U().card('월별 목표 달성률',`${srcL()} · 막대 = 그달 달성률(%) · 월 아래 작은 숫자 = 1월부터 누계 달성률`,
  `<div class="yr-ma" style="grid-template-columns:repeat(${n},minmax(0,1fr))"><div class="ln" style="bottom:${(1-lo)/(hi-lo)*100}%"><span>목표 100%</span></div>${cols}</div><div class="yr-ml" style="grid-template-columns:repeat(${n},minmax(0,1fr))">${labs}</div>
  <div class="yr-q">${Q}${hs}</div><div class="note">색: 파랑 100% 이상 · 연파랑 95~100 · 노랑 90~95 · 빨강 90 미만 · 분기·반기 칸 = 달성률 · 전년비(신규·리뉴얼 달 제외)</div>`)}
// ══════════ 연도별 ══════════
/* 해 고르기 (2026-12-30)
   - 월 마감 자료의 해(meta.year, 없으면 2026)는 월 마감 실적을 그대로 씀
   - 그보다 뒤의 해(2027~)는 월 마감이 없으므로, 받은 주차 '기간별 매출분석'을 달(목요일 기준)끼리 더해 월 마감과 같은 모양(kpi·ins·trend·meta)으로 만들어 같은 화면에 씀
   - 2027년은 그해 1주차(1/4~1/10) 자료가 올라오면 저절로 고를 수 있게 됨 */
const monY=()=>+((S.D._real||S.D).meta.year||2026);
const years=()=>{const o=new Set([monY()]);if(WK())WK().weeks.forEach(w=>{if(w.y>monY())o.add(w.y)});return [...o].sort()};
const yrOf=()=>{const L=years();if(!L.includes(S.yr))S.yr=L[L.length-1];return S.yr};
const yy=y=>String(y).slice(2)+'년';
const yrWeeks=Y=>WK().weeks.map((w,i)=>w.y===Y?i:-1).filter(i=>i>=0);
const VF=['tot','off','int','norm','prof','buy','cnt','vis'];
function virtYear(Y){const W=WK(),R=S.D._real||S.D,wi=yrWeeks(Y).filter(i=>kpW('대경지역',i)&&kpW('대경지역',i).cy_tot),ms=[...new Set(wi.map(i=>W.weeks[i].m))],YT=`누계(1~${ms[ms.length-1]}월)`;
 const G=['대경지역',...st()],kpi={},ins={},trend={tot:{},off:{},int:{}},ex={};
 const blank=()=>{const o={target:0,h:0,hm:0,has:0};VF.forEach(f=>{o['cy_'+f]=0;o['py_'+f]=0;o['m_'+f]=0});return o};
 const add=(o,s,i)=>{const k=kpW(s,i);if(!k||k.cy_tot==null)return;const c=W.cmp[s]&&W.cmp[s][i]&&k.py_tot;o.target+=k.target||0;o.h+=k.h||0;
  VF.forEach(f=>{o['cy_'+f]+=k['cy_'+f]||0;if(c){o['py_'+f]+=k['py_'+f]||0;o['m_'+f]+=k['cy_'+f]||0}});if(c){o.has=1;o.hm+=k.h||0}};
 const end=o=>{if(!o.has)VF.forEach(f=>{o['py_'+f]=null;delete o['m_'+f]});return o};
 // 인시생산성 전년: 작년 근무시간은 주차 자료가 없어(26년 11/30부터) 작년 같은 달 월 마감 값을 씀. 비교 가능 매장·달만
 const pyIns=(g,L)=>{const mm=[...new Set(L.map(i=>W.weeks[i].m))],o={tot:0,off:0,h:0,d:null};if(Y-1!==+(R.meta.year||2026)||mm.some(m=>!R.ins[m+'월']))return {tot:null,off:null,h:null,d:null};
  (g==='대경지역'?st():[g]).forEach(s=>mm.forEach(m=>{const c=R.ins[m+'월'][s];if(c&&c.cy.h&&L.some(i=>W.weeks[i].m===m&&W.cmp[s]&&W.cmp[s][i]))['tot','off','h'].forEach(f=>o[f]+=c.cy[f]||0)}));return o.h?o:{tot:null,off:null,h:null,d:null}};
 const put=(P,L)=>{kpi[P]={};ins[P]={};G.forEach(g=>{const o=blank();(g==='대경지역'?st():[g]).forEach(s=>L.forEach(i=>add(o,s,i)));end(o);kpi[P][g]=o;
  ins[P][g]={cy:{tot:o.cy_tot,off:o.cy_off,h:o.h,d:null},m:{tot:o.m_tot||0,off:o.m_off||0,h:o.hm,d:null},py:pyIns(g,L)}})};
 ms.forEach(m=>put(m+'월',wi.filter(i=>W.weeks[i].m===m)));put(YT,wi);
 ['tot','off','int'].forEach(b=>G.forEach(g=>trend[b][g]={cy:ms.map(m=>kpi[m+'월'][g]['cy_'+b]),py:ms.map(m=>kpi[m+'월'][g]['py_'+b])}));
 st().forEach(s=>wi.forEach(i=>{const k=kpW(s,i);if(k&&k.cy_tot&&!(W.cmp[s]&&W.cmp[s][i]))(ex[s]=ex[s]||new Set()).add(W.weeks[i].m)}));
 return {kpi,ins,trend,meta:Object.assign({},R.meta,{periods:[YT,...ms.map(m=>m+'월')],asof:W.asof,dq:[],yoyEx:Object.entries(ex).map(([s,m])=>[s,'오픈·리뉴얼',[...m]])}),wi}}
const isVirt=()=>S.pm==='yr'&&!!WK()&&yrOf()!==monY();
// 화면을 그리기 직전에 부름: 고른 해에 맞는 자료로 바꿔 끼움(원본은 S.D._real에 둠)
function useYear(){const D=S.D;if(!D._real)Object.defineProperty(D,'_real',{value:{kpi:D.kpi,ins:D.ins,trend:D.trend,meta:D.meta},enumerable:false});
 const Y=isVirt()?yrOf():0;if((D._face||0)===Y)return;if(!Object.getOwnPropertyDescriptor(D,'_face'))Object.defineProperty(D,'_face',{value:0,writable:true,enumerable:false});
 const V=Y?virtYear(Y):D._real;['kpi','ins','trend','meta'].forEach(k=>D[k]=V[k]);D._face=Y;Object.keys(_KX).forEach(k=>delete _KX[k])}
// 이 화면 숫자가 무엇을 더한 것인지: 월 마감 '1~11월 마감' / 주차 '1월 1~3주 합'
const srcL=()=>{if(!isVirt())return `${mR(yrMonths())} 마감`;const L=yrWeeks(yrOf()).filter(i=>kpW('대경지역',i)),a=WK().weeks[L[0]],b=WK().weeks[L[L.length-1]];return L.length===1?`${a.l}`:a.m===b.m?`${a.m}월 ${a.n}~${b.n}주 합`:`${a.l}~${b.l} 합`};
function yrData(){
 const G=S.group,W=WK(),Y=S.pm==='yr'?yrOf():monY(),lim=Y+'-12-31',done=W.asof>=lim,asofS=done?lim:W.asof,asof=new Date(asofS+'T00:00:00'),d0=new Date(W.d0+'T00:00:00'),b=S.basis;
 // 월별 금액(일별 합): 그해·전년
 const M={[Y-1]:Array(12).fill(0),[Y]:Array(12).fill(0)},D=W.day[G];
 for(let k=0;k<D.off.length;k++){const d=new Date(d0);d.setDate(d.getDate()+k);const y=d.getFullYear();if(M[y])M[y][d.getMonth()]+=dayAmt(G,k)||0}
 const am=asof.getMonth(),partial=asof.getDate()<new Date(Y,am+1,0).getDate(),k1=dayIdx(new Date(Y,0,1)),k2=dayIdx(asof),wi=yrWeeks(Y);
 const pyAll=M[Y-1].reduce((a,x)=>a+x,0);
 // 연말 예상 = 지금까지 + 전년의 남은 같은 요일 기간 × (1+비교 가능 매장·주 전년비). 문을 닫은 매장(최근 7일 매출 0)의 남은 기간은 넣지 않음
 const cyoy=g=>{let a=0,p=0;wi.forEach(i=>(g==='대경지역'?st():[g]).forEach(s=>{if(W.cmp[s]&&W.cmp[s][i]){a+=amt(s,i);p+=amt(s,i-52)}}));return p?a/p-1:null};
 const sum=(g,a,z,o=0)=>{let v=0;for(let k=a;k<=z;k++)v+=dayAmt(g,k+o)||0;return v},kE=dayIdx(new Date(Y,11,31));
 const open=s=>sum(s,k2-6,k2)>0,enough=wi.length>=8;
 const one=g=>{const a=sum(g,k1,k2),y=cyoy(g),rest=(g==='대경지역'?st():[g]).filter(open).reduce((x,s)=>x+sum(s,k2+1,kE,-364),0);return {g,a,y,fc:done?a:enough&&y!=null?a+rest*(1+y):null,py:g===G?pyAll:sum(g,dayIdx(new Date(Y-1,0,1)),dayIdx(new Date(Y-1,11,31)))}};
 // 그해 12월까지 월 마감이 끝났으면 예상 대신 마감 실적 (주차 자료가 12/31까지 오기 전에도)
 const shut=!isVirt()&&LASTM()===12,kb={'합계':'cy_tot','매장매출':'cy_off','재고통합':'cy_int'}[b],fin=(o,g)=>{if(shut)o.a=o.fc=MONTHS().reduce((t,m)=>t+((KM(m,g)||{})[kb]||0),0);return o};
 const R=Object.assign(fin(one(G),G),{Y,done:done||shut,asof:shut?lim:asofS,wi});
 if(isVirt()&&wi.length){const e=new Date(W.weeks[wi[0]].s+'T00:00:00');e.setDate(e.getDate()-1);if(e.getFullYear()===Y)R.pre=`1/1~${e.getMonth()+1}/${e.getDate()}`}   // 1주차 앞의 며칠
 R.verdict=yrVerdict(G);R.ach=yrMonthAch(G);
 R.trend=U().card('월별 매출',`${b} · 막대 = ${yy(Y)}, 선 = ${yy(Y-1)}${partial?` · ${am+1}월은 ${asof.getDate()}일까지(빗금)`:''}`,barLine([...Array(12)].map((_,m)=>m+1+'월'),M[Y].map((v,m)=>m>am?null:v),M[Y-1],{cyName:yy(Y),pyName:yy(Y-1),part:partial?[am]:null}));
 {const cy=[],py=[];let a=0,p=0;wi.forEach(i=>{a+=amt(G,i)||0;p+=amt(G,i-52)||0;cy.push(a);py.push(p)});
  R.cum='';if(wi.length>1)R.cum=U().card('누적 매출 곡선',`주차 누적 · ${yy(Y)} vs ${yy(Y-1)} 같은 요일 주`,barLine(wi.map(i=>W.weeks[i].n===1?W.weeks[i].m+'월':''),cy,py,{cyName:yy(Y)+' 누적',pyName:yy(Y-1)+' 누적',h:220,maxLab:99,L:64}))}
 // 매장 표 「연간」 칸
 R.stores=()=>{const ms=yrMonths();return Object.fromEntries(['대경지역',...st()].map(g=>{const o=fin(one(g),g),t=ms.filter(m=>{const k=KM(m,g);return k&&k.target});o.hn=t.length;o.hit=t.filter(m=>KM(m,g).cy_tot>=KM(m,g).target).length;return [g,o]}))};
 return R}

window.WKV={WK,curW,last,amt,yoyW,wowW,kpW,kpLike,cumW,cumCard,streak,dts,wname,strip,wkTrend,wkMovers,prodWeek,prodYear,storeTable,rankCard,yrData,weekRows,years,yrOf,yy,monY,isVirt,useYear,srcL};

document.addEventListener('click',e=>{
 if(!S.D)return;const t=e.target;
 const w=t.closest('[data-w]');if(w){S.wk=+w.dataset.w;render();return}
 const st_=t.closest('[data-wstep]');if(st_){S.wk=Math.min(last(),Math.max(0,curW()+(+st_.dataset.wstep)));render();return}
 const wj=t.closest('[data-wj]');if(wj){S.wk=+wj.dataset.wj;render();return}
 const pk=t.closest('[data-prk]');if(pk){S.prk=pk.dataset.prk;render();return}
 const wt=t.closest('[data-wtm]');if(wt){S.wtm=wt.dataset.wtm;render();return}
 const wr=t.closest('[data-wr]');if(wr){S.wkRange=+wr.dataset.wr;render();return}
 const ws=t.closest('[data-ws]');if(ws){const k=ws.dataset.ws,o=S.wsort||{k:'yo',d:1};S.wsort={k,d:o.k===k?-o.d:(k==='g'?1:-1)};render();return}
 const bar=t.closest('.wkc rect');if(bar&&S.pm==='wk'){const c=bar.closest('.wkc'),rs=[...c.querySelectorAll('svg rect:not(pattern rect)')].filter(r=>r.parentNode.tagName==='svg');const k=rs.indexOf(bar);if(k>=0){S.wk=+c.dataset.from+k;render()}return}
 if((S.pm==='wk'||S.pm==='yr')){const g=t.closest('[data-g]');if(g&&S.D.meta.groups.includes(g.dataset.g)){S.group=g.dataset.g;render();window.scrollTo({top:0,behavior:'smooth'})}}
},true);
document.addEventListener('keydown',e=>{if(S.pm!=='wk'||!S.D||/input|select|textarea/i.test((e.target.tagName||'')))return;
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
.hstrip{display:flex;gap:2px}.hstrip span{min-width:26px;text-align:center;font-size:12px;font-weight:700;border-radius:5px;padding:3px 2px;font-variant-numeric:tabular-nums}
.yrow{display:flex;gap:2px;margin:6px 1.5% 0 6.15%}.yrow span{position:relative}.yrow u{position:absolute;inset:0;border:2px solid #0f2552;border-radius:4px;pointer-events:none}@media(max-width:700px){.yrow{margin:6px 1.14% 0 13.14%;gap:1px}.yrow span{font-size:12px!important;letter-spacing:-.05em}}.yrow span{flex:1;min-width:0;text-align:center;font-size:12px;font-weight:700;border-radius:4px;padding:3px 0;cursor:pointer;overflow:hidden}
.wkc svg rect{cursor:pointer}
.wk2{display:grid;grid-template-columns:1fr 1fr;gap:14px}.wk2>*{min-width:0;margin-bottom:14px}
.mvw{display:grid;grid-template-columns:1fr 1fr;gap:14px}.mvh{font-size:12px;font-weight:800;color:#66708a;margin-bottom:6px}
.mvr{display:grid;grid-template-columns:minmax(70px,1.2fr) 1fr auto 40px;gap:6px;align-items:center;font-size:12.5px;padding:3px 0}
.mvn{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700}.mvb{height:8px;background:#f1f3f8;border-radius:4px;overflow:hidden}.mvb i{display:block;height:100%;border-radius:4px}
.mvr b{font-variant-numeric:tabular-nums;text-align:right}.mvr small{color:#8a93a8;text-align:right}
table.wkt th.srt{cursor:pointer;user-select:none}table.wkt th.srt.on{color:#1f3f99}table.wkt tr.sum td{background:#f6f8fc;border-top:2px solid #dfe5f0}
table.wkt td.stk,table.wkt th.stk{position:sticky;left:0;background:#fff;z-index:1}table.wkt tr.sum td.stk{background:#f6f8fc}
.cum3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:10px}.cum3 div{background:#f6f8fc;border-radius:12px;padding:10px 12px}.cum3 small{display:block;font-size:12px;font-weight:700;color:#56607a}.cum3 b{font-size:21px;font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
table.cumt td small{display:block;font-size:12px;color:#667085;font-weight:500}table.cumt tr.cur td{background:#eef3ff}table.cumt tr.cur td.stk{background:#eef3ff}table.cumt tr.fut td{color:#9aa3b5}
.cpg{display:inline-flex;align-items:center;gap:7px}.cpg i{display:block;width:80px;height:8px;border-radius:4px;background:#f1f3f8;overflow:hidden;position:relative}.cpg i span{position:absolute;left:0;top:0;bottom:0;border-radius:4px}
.yr-v{background:#fff;border:1px solid #dfe5f0;border-left:5px solid #0f2552;border-radius:16px;padding:12px 16px;margin:0 0 14px}
.yr-vh{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:baseline;margin-bottom:4px}.yr-vh b{font-size:15px;color:#0c1d3e}.yr-vh span{font-size:12.5px;color:#667085}
.yr-v ol{margin:0;padding-left:20px}.yr-v li{margin:3px 0;font-size:14.5px;line-height:1.6;color:#2b3550}
.yr-ma{display:grid;gap:6px;align-items:end;height:170px;position:relative;padding-top:18px;border-bottom:1px solid #dfe5f0}
.yr-ma .ln{position:absolute;left:0;right:0;border-top:2px dashed #8a93a8;opacity:.7}.yr-ma .ln span{position:absolute;right:0;top:-18px;font-size:12px;color:#56607a;font-weight:700}
.yr-ma .c{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%}.yr-ma i{display:block;width:72%;border-radius:5px 5px 0 0}
.yr-ma em{font-style:normal;font-size:12px;font-weight:800;font-variant-numeric:tabular-nums;margin-bottom:2px;color:#2b3550}.yr-ma em.neg{color:#d4342b}
.yr-ml{display:grid;gap:6px;text-align:center;font-size:12px;color:#56607a;margin-top:4px}.yr-ml b{display:block;font-size:12px;color:#8a93a8;font-weight:600}
.yr-q{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:12px}.yr-q div{background:#f6f8fc;border-radius:12px;padding:9px 11px}.yr-q small{display:block;font-size:12px;color:#56607a;font-weight:700}.yr-q b{font-size:17px;font-variant-numeric:tabular-nums}.yr-q .h{grid-column:span 2}
table.prb td.stk b{display:block;white-space:normal;max-width:260px;min-width:120px}
table.wkt th small{font-size:12px;color:#8a93a8;font-weight:600}table.wkt td small{display:block;font-size:12px;font-weight:500}
.seg.wtm{display:inline-flex;background:#eef1f7;border-radius:10px;padding:3px;gap:2px}.seg.wtm button{border:0;background:transparent;font:inherit;font-size:12.5px;font-weight:800;color:#56607a;padding:6px 12px;border-radius:8px;cursor:pointer;white-space:nowrap;min-height:32px}.seg.wtm button.on{background:#0f2552;color:#fff}
@media(max-width:1000px){.yr-q{grid-template-columns:repeat(2,minmax(0,1fr))}.yr-q .h{grid-column:span 1}
 .yr-ma{gap:3px}.yr-ml{gap:2px;font-size:12px;letter-spacing:-.04em}.yr-ma em{font-size:12px;letter-spacing:-.05em}.yr-ml b{font-size:12px;letter-spacing:-.05em}.yr-v li{font-size:14px}.cum3{gap:6px}.cum3 div{padding:8px}.cum3 b{font-size:16px}.cpg i{width:40px}.wk2,.mvw{grid-template-columns:1fr}.wk2{gap:0}#modeBox{width:100%}.seg.mode{margin:0 0 4px;width:100%}.seg.mode button{flex:1;padding:7px 0}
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
