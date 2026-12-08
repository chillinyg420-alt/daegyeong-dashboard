// ===== 상권 레이더 통합(2026-12): d/area.json(공개 · 매주 일요일 갱신)을 ② 원인 · ③ 매장 · ⑤ 할 일에 나눠 표시 =====
// app.js·cockpit.js 뒤에 로드. 매출 수치는 area.json에 없고, 여기서 로그인 후 암호화 자료(KXP)와 엮어 계산한다.
(function(){
const AR=()=>S.D&&S.D.area;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=u=>/^https?:\/\//.test(u||'')?esc(u):'';
const SN=s=>s.replace(/대구|점$/g,'').replace(/\s+/g,' ').trim();
// 등급 4단계 — 상태 색 규칙: 위험=레드 · 주의=연노랑 · 정상=네이비·블루 · 모니터링=회색
const gi=c=>{const i=AR().grades.indexOf(c.grade);return i<0?3:i};
const badge=c=>`<span class="ab ab${gi(c)}">${esc(c.grade)}</span>`;
const clOf=g=>{const A=AR();return A?A.clusters.find(c=>c.stores.includes(g)):null};
const md=d=>String(d||'').replace(/^0?(\d+)-0?(\d+)$/,'$1/$2');
// 날짜(MM-DD) → Date. area.json 기준일(asof)보다 뒤의 달이면 전년으로 본다.
function toD(s){const m=/^(\d\d)-(\d\d)$/.exec(s||'');if(!m)return null;const a=AR().asof||'',ay=+a.slice(0,4)||new Date().getFullYear(),am=+a.slice(5,7)||12;
 const mo=+m[1];return new Date(mo>am?ay-1:ay,mo-1,+m[2])}
// 매출 기간(선택한 월 또는 누계) 범위
function range(P){const y=+((/(20\d\d)/.exec(S.D.meta.asof||'')||[])[1])||+(AR().asof||'').slice(0,4);const last=LASTM();
 if(P.startsWith('누계'))return {a:new Date(y,0,1),b:new Date(y,last,0)};const m=parseInt(P);return {a:new Date(y,m-1,1),b:new Date(y,m,0)}}
// 클러스터 사건: 사건 흐름(tl) + 그 클러스터 뉴스(같은 날짜는 tl 우선)
function events(c){const A=AR(),L=(c.tl||[]).map(x=>({d:x[0],t:x[1],D:toD(x[0])}));const ds=new Set(L.map(x=>x.d));
 (A.news||[]).filter(n=>n[2]===c.id&&!ds.has(n[0])).forEach(n=>L.push({d:n[0],t:n[3],D:toD(n[0]),u:n[5]}));
 return L.filter(x=>x.D).sort((a,b)=>a.D-b.D)}
// 매장·클러스터 전년비(전년 실적이 있는 매장·월끼리)
function yo(P,ss){const K=KXP(P);let c=0,p=0,t=0;ss.forEach(s=>{const k=K[s];if(!k)return;t+=k.cy_tot||0;if(k.py_tot){c+=yc(k,'tot')||0;p+=k.py_tot}});return {t,d:p?c-p:null,y:p?c/p-1:null}}
const evTxt=(L,cls='')=>L.map(x=>`<span class="aev ${cls}"><b>${md(x.d)}</b> ${esc(x.t)}</span>`).join('');

// ---------- ② 원인: 매출 변동 ← 상권 이벤트
function whyLink(P,G){const A=AR();if(!A)return '';const isR=G==='대경지역',R=range(P);
 const list=isR?[...A.clusters]:[clOf(G)].filter(Boolean);if(!list.length)return '';
 const rows=list.map(c=>{const ev=events(c),inP=ev.filter(x=>x.D>=R.a&&x.D<=R.b),aft=ev.filter(x=>x.D>R.b);const cy=yo(P,c.stores);
  const st=c.stores.map(s=>{const v=yo(P,[s]);return `<span class="ast${s===G?' me':''}" data-g="${esc(s)}">${esc(SN(s))} ${v.y==null?'<span class="note">비교 제외</span>':fY(v.y)}</span>`}).join('');
  return {c,cy,inP,aft,st}});
 if(isR)rows.sort((a,b)=>gi(a.c)-gi(b.c)||(a.cy.y??9)-(b.cy.y??9));
 const body=rows.map(r=>`<div class="awr"><div class="awh">${badge(r.c)} <b>${esc(r.c.name)}</b> <span class="awy">${r.cy.y==null?'':'합계 '+fY(r.cy.y)}</span></div>
  <div class="awl"><div class="aws">${r.st}</div><div class="awa">←</div><div class="awe">${r.inP.length?evTxt(r.inP.slice(-3)):`<span class="note" style="margin:0">이 기간 상권 사건 없음${r.c.unv?' (최신 기사 미확인)':''}</span>`}${r.aft.length?`<div class="aaf"><span class="ac">매출 기간 이후</span>${evTxt(r.aft.slice(-2),'af')}</div>`:''}</div></div></div>`).join('');
 return `<section class="cp b-12"><div class="cp-h"><h3>🧭 매출 변동 ← 상권 사건</h3><span class="cp-s">${plabel(P)} 전년비 옆에 같은 기간 상권 사건 · 상권 ${esc(md(A.asof.slice(5)))} 기준</span></div>${body}<div class="note">전년비는 전년 실적이 있는 매장·월끼리. 상권 사건은 함께 나타난 일이며 원인을 확정한 것은 아닙니다. '매출 기간 이후'는 아직 매출 자료에 반영되지 않은 최근 변화입니다.</div></section>`}

// ---------- ② 원인 아래: 접힌 패널 2개(이번 주 상권 뉴스 · 등급 추이)
function whyFold(G){const A=AR();if(!A)return '';const me=G==='대경지역'?null:clOf(G);
 const nw=(A.news||[]).filter(n=>!me||!n[2]||n[2]===me.id);const cn=id=>{const c=A.clusters.find(x=>x.id===id);return c?c.name.split(/[ ·\/]/).slice(0,2).join(' '):'대구·경북 공통'};
 const tag=k=>`<span class="ac ${k==='정규'?'k0':k==='참고'?'k1':'k2'}">${esc(k==='정규'?'최근 7일':k==='참고'?'4주 내':k)}</span>`;
 let h=`<details class="afd b-12"><summary>📰 이번 주 상권 뉴스 · ${esc(A.cover)} <span class="note" style="margin:0">${nw.length}건${me?' · '+esc(me.name)+' 관련':''}</span></summary><div class="tw"><table class="t an"><tbody>`+
  nw.map(n=>`<tr><td>${esc(md(n[0]))}</td><td>${tag(n[1])}</td><td>${esc(cn(n[2]))}</td><td class="ant"><b>${url(n[5])?`<a href="${url(n[5])}" target="_blank" rel="noopener">${esc(n[3])}</a>`:esc(n[3])}</b><br><span class="note" style="margin:0">${esc(n[4])}</span></td></tr>`).join('')+
  `</tbody></table></div>${(A.unverified||[]).length?`<div class="note">이번 회차 확인 못 한 항목(없음이 아니라 미확인): ${A.unverified.map(esc).join(' · ')}</div>`:''}<div class="note">출처: ${esc(A.src)} · 제목을 누르면 기사 원문</div></details>`;
 const C=['#d4342b','#f2c94c','#2f5fd0','#b8c0ce'];
 h+=`<details class="afd b-12"><summary>📈 상권 등급 추이 · ${esc(md(A.dates[0]))} ~ ${esc(md(A.dates[A.dates.length-1]))}</summary><div class="tw"><table class="hm ag"><thead><tr><th>상권</th>${A.dates.map(d=>`<th>${esc(md(d))}</th>`).join('')}<th>현재</th></tr></thead><tbody>`+
  [...A.clusters].sort((a,b)=>gi(a)-gi(b)).map(c=>`<tr class="${c===me?'me':''}"><td class="hn">${esc(c.name)}</td>${(A.hist[c.id]||[]).map((v,i)=>`<td><i class="agc" style="background:${C[v]||'#eee'}" title="${esc(A.grades[v])} · ${esc(md(A.dates[i]))}"></i></td>`).join('')}<td>${badge(c)}</td></tr>`).join('')+
  `</tbody></table></div><div class="alg">${A.grades.map((g,i)=>`<span><i style="background:${C[i]}"></i>${esc(g)}</span>`).join('')}</div>`+
  `<div class="sec">등급이 바뀐 기록</div><ul class="blist">${(A.changes||[]).slice().reverse().map(x=>{const c=A.clusters.find(y=>y.id===x[1]);return `<li><b>${esc(md(x[0]))}</b> ${esc(c?c.name:x[1])}: ${esc(x[2])} → <b>${esc(x[3])}</b> — ${esc(x[4])}</li>`}).join('')}</ul></details>`;
 return h}

// ---------- ③ 매장: 내 매장 상권 카드 / 지역 전체는 11개 상권 한눈에
function homeCard(G){const A=AR();if(!A)return '';
 if(G!=='대경지역'){const c=clOf(G);if(!c)return '';const n=(c.act||[]).length;
  return `<div class="panel acard ag${gi(c)}"><h3>🧭 우리 상권 ${badge(c)} <span class="acn">${esc(c.name)}</span> <span class="note" style="margin:0">${esc(A.asof)} 기준${c.unv?' · 최신 기사 일부 미확인':''}</span></h3>
  <div class="ahd">${esc(c.head)}</div><ul class="blist">${(c.now||[]).slice(0,2).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
  <div class="acp"><b>경쟁사 현황</b> ${esc(c.comp||'미확인')}</div>
  <div class="alk"><span class="sn-go" data-t="why">② 원인에서 매출과 함께 보기 →</span>${n?`<span class="sn-go" data-t="todo">⑤ 상권 할 일 ${n}건 →</span>`:''}</div></div>`}
 const L=[...A.clusters].sort((a,b)=>gi(a)-gi(b));const cnt=A.grades.map(g=>A.clusters.filter(c=>c.grade===g).length);
 return `<div class="panel"><h3>🧭 상권 등급 한눈에 <span class="note" style="margin:0">${A.grades.map((g,i)=>`${esc(g)} ${cnt[i]}`).join(' · ')} · ${esc(A.asof)} 기준</span></h3><div class="abd">`+
  L.map(c=>`<div class="abx ag${gi(c)}"><div>${badge(c)} <b>${esc(c.name)}</b></div><div class="ahs">${esc(c.head)}</div><div class="ass">${c.stores.map(s=>`<span class="ast" data-g="${esc(s)}">${esc(SN(s))}</span>`).join('')}</div></div>`).join('')+
  `</div><div class="note">매장 이름을 누르면 그 매장 현황판 · 매출과 엮어 보기는 <span class="sn-go" data-t="why" style="cursor:pointer;color:var(--blue);font-weight:700">② 원인</span></div></div>`}

// ---------- ⑤ 할 일: 상권 출처 할 일
function todoItems(G,start){const c=clOf(G);if(!c||!(c.act||[]).length)return '';
 return c.act.map((x,i)=>`<div class="todo"><div class="n">${start+i+1}</div><div><div>${chip('상권','mid')} <b>${esc(x)}</b></div><div class="w">근거: ${badge(c)} ${esc(c.name)} — ${esc(c.head)} (상권 ${esc(AR().asof)})</div></div></div>`).join('')}
function todoAll(){const A=AR();if(!A)return '';
 return `<div class="panel"><h3>🧭 상권 할 일 · 상권별 <span class="note">(${esc(A.asof)} 기준 · 등급 높은 순)</span></h3>`+
  [...A.clusters].sort((a,b)=>gi(a)-gi(b)).filter(c=>(c.act||[]).length).map(c=>`<div class="ato"><div>${badge(c)} <b>${esc(c.name)}</b> <span class="note" style="margin:0">${c.stores.map(s=>esc(SN(s))).join(' · ')}</span></div><ul class="blist">${c.act.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')+'</div>'}

window.AREA={whyLink,whyFold,homeCard,todoItems,todoAll,clOf,badge};
// 상권 하위 화면은 ② ③ ⑤로 흡수 — 옛 주소(#t=area)는 매장 현황판으로
const ti=TABS.findIndex(t=>t[0]==='area');if(ti>=0)TABS.splice(ti,1);
VIEWS.area=()=>{S.tab='home';setTimeout(render,0);return ''};
document.addEventListener('click',e=>{const s=e.target.closest('.ast[data-g]');if(s&&S.D){e.stopPropagation();S.group=s.dataset.g;render();window.scrollTo({top:0,behavior:'smooth'})}},true);
const css=`
.ab{display:inline-block;border-radius:999px;padding:1px 9px;font-size:11.5px;font-weight:800;vertical-align:1px;white-space:nowrap}
.ab0{background:#d4342b;color:#fff}.ab1{background:#fff1b8;color:#7a5a00;border:1px solid #f2d36b}.ab2{background:#1f3f8f;color:#fff}.ab3{background:#eceff4;color:#55607a}
.awr{border-top:1px solid #eef1f6;padding:9px 0}.awr:first-of-type{border-top:0}.awh{font-size:13.5px;margin-bottom:5px}.awy{font-size:12.5px;margin-left:4px}
.awl{display:grid;grid-template-columns:minmax(150px,36%) 18px 1fr;gap:8px;align-items:start}.awa{color:#9aa3b5;font-weight:800;text-align:center}
.aws{display:flex;flex-wrap:wrap;gap:4px}.ast{background:#f4f6fa;border-radius:8px;padding:2px 8px;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap}.ast:hover{background:#e8eefc}.ast.me{outline:2px solid #2f5fd0}
.awe{display:grid;gap:3px}.aev{font-size:12.5px;line-height:1.45}.aev b{color:#0c1d3e;margin-right:3px}.aev.af{color:#56607a}.aaf{display:grid;gap:3px;border-left:3px solid #f2c94c;padding-left:7px;margin-top:3px}
.ac{display:inline-block;border-radius:6px;padding:0 6px;font-size:10.5px;font-weight:800;background:#fff7e0;color:#8a6100;width:max-content}.ac.k0{background:#e6eeff;color:#1f3f8f}.ac.k1{background:#eef1f6;color:#55607a}.ac.k2{background:#fff7e0;color:#8a6100}
details.afd{background:#fff;border:1px solid #eef1f6;border-radius:18px;padding:12px 18px;box-shadow:0 1px 2px rgba(16,24,40,.04),0 6px 20px rgba(16,24,40,.06)}details.afd>summary{cursor:pointer;font-weight:800;font-size:15px;color:#0c1d3e}details.afd[open]>summary{margin-bottom:10px}
table.an td{vertical-align:top;white-space:nowrap}table.an td.ant{text-align:left;white-space:normal;min-width:240px}table.an a{color:#1f3f8f}
table.ag td{text-align:center;padding:2px}i.agc{display:inline-block;width:16px;height:16px;border-radius:4px}table.ag tr.me td.hn{color:#2f5fd0}
.alg{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;color:#66708a;margin:6px 0}.alg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px}
.acard{border-left:5px solid #b8c0ce}.acard.ag0{border-left-color:#d4342b}.acard.ag1{border-left-color:#f2c94c}.acard.ag2{border-left-color:#1f3f8f}
.acn{font-weight:800}.ahd{font-weight:700;font-size:14px;margin:6px 0 2px}.acp{font-size:13px;background:#f7f9fc;border-radius:10px;padding:7px 10px;margin-top:6px}
.alk{display:flex;gap:14px;flex-wrap:wrap;margin-top:8px}.alk .sn-go{cursor:pointer;color:var(--blue);font-weight:700;font-size:13px}
.abd{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px}.abx{border:1px solid #eef1f6;border-left:4px solid #b8c0ce;border-radius:12px;padding:8px 10px;font-size:13px}
.abx.ag0{border-left-color:#d4342b;background:#fff8f7}.abx.ag1{border-left-color:#f2c94c;background:#fffcf0}.abx.ag2{border-left-color:#1f3f8f}.ahs{font-size:12px;color:#56607a;margin:3px 0 5px;line-height:1.45}.ass{display:flex;flex-wrap:wrap;gap:4px}
.ato{border-top:1px solid #eef1f6;padding:8px 0}.ato:first-of-type{border-top:0}
@media(max-width:700px){.awl{grid-template-columns:1fr}.awa{display:none}.abd{grid-template-columns:1fr}}
`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
})();
