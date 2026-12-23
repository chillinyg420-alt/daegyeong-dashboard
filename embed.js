/* 업무 허브 안에 넣어 볼 때(?embed=1)의 화면 정리
   - 매출 화면 자체의 왼쪽 메뉴·상단 바를 숨기고, 허브의 메뉴·상단 바만 보이게 함
   - ①결과 ~ ⑥할 일 메뉴는 화면 맨 위 가로 탭으로 보여 줌 (휴대폰 포함)
   - 자료 기준일 표시는 제목 옆으로 옮김 */
(function(){
if(typeof document==='undefined')return;
if(!(/[?&]embed=1/.test(location.search)&&window.parent!==window))return;
document.documentElement.classList.add('emb');
var css=
'html.emb:not(.dk),html.emb:not(.dk) body{background:#e6eaf1}'+
'html.emb .sb,html.emb .topbar,html.emb .sb-foot{display:none!important}'+
'html.emb .hw{margin-left:0!important}'+
'html.emb .hub{flex-direction:column;min-height:0}'+
'html.emb .mbar{display:flex!important;order:-1;position:sticky!important;top:0;left:auto;right:auto;bottom:auto;z-index:45;background:rgba(230,234,241,.96);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:0;border-bottom:1px solid #e6eaf2;box-shadow:none;gap:6px;padding:10px 26px;justify-content:flex-start;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none}'+
'html.emb .mbar::-webkit-scrollbar{display:none}'+
'html.emb .mb-i{flex:0 0 auto;flex-direction:row;gap:7px;font-size:14px;font-weight:700;color:#56607a;padding:8px 15px;border-radius:999px;background:#fff;border:1px solid #e3e8f1;white-space:nowrap}'+
'html.emb .mb-i .svi{width:17px;height:17px}'+
'html.emb .mb-i.on{background:#0f2552;border-color:#0f2552;color:#fff}html.emb .mb-i.on .svi{color:#9cc0ff}'+
'html.emb .hc{padding-top:14px;padding-bottom:40px}'+
'html.emb .hc .ctrl{top:var(--embT,58px)}'+
'html.emb .ph{display:flex;align-items:flex-end;gap:12px;flex-wrap:wrap}html.emb .ph .tb-live{margin-left:auto;margin-bottom:2px}'+
'html.emb .ph .hbtn.qa{border-radius:999px;padding:6px 12px;font-size:12px;font-weight:700;border:1px solid #cfe9d8;background:#effaf3;color:#15803d;cursor:pointer;margin-bottom:2px}'+
'html.emb #totop{bottom:16px}'+
'@media(max-width:700px){html.emb .ph{flex-wrap:nowrap;align-items:center;gap:6px;margin:0 0 8px}html.emb .ph .crumb,html.emb .ph h1{display:none}html.emb .ph .tb-live{display:block;flex:1 1 auto;min-width:0;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px;padding:5px 10px}html.emb .ph .tb-live i{display:inline-block;vertical-align:1px;margin-right:6px}html.emb .ph .hbtn.qa{flex:0 0 auto;margin:0;padding:5px 10px;font-size:12px}html.emb .hc{padding-top:8px}}'+
'@media(max-width:1000px){html.emb .mbar{padding:8px 12px}html.emb .mb-i{font-size:13px;padding:7px 12px}html.emb .hc{padding-left:12px;padding-right:12px}}';
var st=document.createElement('style');st.textContent=css;(document.head||document.documentElement).appendChild(st);
function setup(){
 var ph=document.querySelector('.ph'),live=document.querySelector('.tb-live'),qa=document.getElementById('qaBtn');
 if(ph&&live)ph.appendChild(live);if(ph&&qa)ph.appendChild(qa);
 var mb=document.getElementById('mbar');
 var fit=function(){if(mb)document.documentElement.style.setProperty('--embT',(mb.offsetHeight||58)+'px')};
 fit();window.addEventListener('resize',fit);
 // 탭을 누르면 선택한 탭이 보이도록 가로 스크롤
 if(mb)new MutationObserver(function(){fit();var on=mb.querySelector('.on');if(on&&on.scrollIntoView)on.scrollIntoView({block:'nearest',inline:'center'})}).observe(mb,{childList:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
})();
