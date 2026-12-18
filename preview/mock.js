(function(){
 var role=(location.search.match(/role=(\w+)/)||[])[1]||'admin';
 window.HUB_CONFIG={API:'https://mock.invalid/exec',CLIENT_ID:'x.apps.googleusercontent.com'};
 sessionStorage.setItem('dg_hub_tok','t');
 var stores=["KM 대구월배이마트점", "KM 성서홈플러스점", "ST 대구칠곡점", "ST 동성로점", "KM 구미점", "ST 수성점", "ST 경산점", "FH 대구동성로중앙점", "GS 김천점", "MS 구미롯데마트점", "SE 대구신세계점", "SP 대구현대점", "KM 동대구점", "ST 경산하양점", "KM 칠곡롯데점", "ST 구미인동점", "GS 대구반월당점", "MS 대구이시아점", "SE 대구스타디움점", "SP 경산점", "KM 김천혁신점", "ST 대구죽전점"];
 var me='ST 대구칠곡점';
 var items=[
  {id:'a1',type:'양식',title:'(예시) 12월 단독행사 진열 점검',body:'행사 진열 상태를 체크해 주세요.',start:'2026-12-14',due:'2026-12-16',link:'',dday:0,startIn:-2,form:[{q:'진열 완료 여부',t:'one',opts:['완료','미완료'],req:true},{q:'메모',t:'long'}],total:6,done:2,target:'전체',pub:true,targets:[]},
  {id:'a2',type:'링크',title:'(예시) 1월 근무표 시트 작성',body:'',start:'',due:'2026-12-18',link:'https://docs.google.com/spreadsheets/d/x',dday:2,startIn:null,form:[],total:6,done:4,target:'전체',pub:true,targets:[]},
  {id:'a3',type:'일정',title:'(예시) 프로모션 시작',body:'겨울 프로모션',start:'2026-12-19',due:'2026-12-25',link:'',dday:9,startIn:3,form:[],total:6,done:0,target:'전체',pub:true,targets:[]},
  {id:'a4',type:'링크',title:'(예시) 재고 실사 결과',body:'',start:'',due:'2026-12-13',link:'https://docs.google.com/x',dday:-3,startIn:null,form:[],total:3,done:1,target:'KM 성서홈플러스점, ST 대구칠곡점, ST 동성로점',pub:true,targets:['KM 성서홈플러스점','ST 대구칠곡점','ST 동성로점']},
  {id:'a5',type:'일정',title:'(예시) 지역 점장 회의',body:'오후 2시, 대구 사무실',start:'',due:'2026-12-17',link:'',dday:1,startIn:null,form:[],total:6,done:0,target:'전체',pub:false,targets:[]},
  {id:'a6',type:'양식',title:'(예시) 연말 인원 계획',body:'',start:'',due:'2026-12-23',link:'',dday:7,startIn:null,form:[{q:'필요 인원',t:'num',req:true}],total:6,done:6,target:'전체',pub:true,targets:[]}
 ];
 if(role==='store'){items=items.filter(function(i){return i.pub}).map(function(i){var o=JSON.parse(JSON.stringify(i));delete o.target;delete o.pub;delete o.targets;o.mine=i.id==='a2'?{done:true,at:'2026-12-15 10:12',ans:null}:null;return o})}
 var home={ok:true,account:role==='admin'?'지역장':me,role:role,today:'2026-12-16',weekday:'수',items:items,folder:'https://drive.google.com/drive/folders/EXAMPLE',
  notices:[{date:'12/15',title:'(예시) 연말 재고 실사 안내',body:'12/28 전 매장 실사',target:'전체',important:true},{date:'12/14',title:'(예시) 1월 인사발령',body:'',target:'전체',important:false}],
  menus:[{menu:'sched',name:'주요 일정·근무인원',desc:'월간 일정과 근무 인원',url:'https://docs.google.com/x',order:40},{menu:'sched',name:'프로모션 일정',desc:'',url:'https://docs.google.com/y',order:41},{menu:'sched',name:'단독행사 마스터',desc:'',url:'',order:42},{menu:'hr',name:'승급평가',desc:'평가 시트',url:'https://docs.google.com/z',order:1},{menu:'sales',name:'매출 대시보드',desc:'',url:'',order:1}]};
 if(role==='admin')home.stores=stores;
 window.fetch=function(u,o){var b=JSON.parse(o.body),r;
  if(b.action==='me')r={ok:true,account:home.account,role:role};
  else if(b.action==='home')r=home; else if(b.action==='dataKey')r={ok:true,key:'k'};
  else if(b.action==='accounts')r={ok:true,rows:[{account:'지역장',google:true,issued:true,mustChange:false,locked:false,lastLogin:'2026-12-16 09:00'}].concat(stores.map(function(s,i){return {account:s,google:i!==5,issued:i<4,mustChange:i%2===0,locked:i===1,lastLogin:i<3?'2026-12-1'+i+' 10:00':''}}))};
  else if(b.action==='itemResults')r={ok:true,item:items.filter(function(i){return i.id===b.id})[0],rows:stores.map(function(s,i){return {store:s,done:i<2,at:i<2?'2026-12-15 1'+i+':00':'',ans:i<2?['완료','=메모 '+i]:null}})};
  else if(b.action==='shiftGet'){var A=role==='admin',rows={},pend={},recv={};
   var ss=A?stores:[me];
   for(var i=0;i<31;i++){var d='2026-12-'+(i<9?'0':'')+(1+i);ss.forEach(function(s,j){if((i+j)%5===4)return;rows[s+'|'+d]={store:s,date:d,status:(i+j)%4===3?'휴무':(i===2&&j===1?'연차':'근무'),staff:j===2?1:3,send:j===0&&i===1?[{to:'ST 대구칠곡점',n:1}]:[],etc:0,note:i===0&&j===0?'예시 메모':''};});
    if(A)rows['지역장|'+d]={store:'지역장',date:d,status:i%3?'근무':'휴무',staff:null,send:[],etc:0,note:''};}
   recv['ST 대구칠곡점|2026-12-15']=[{from:'KM 성서홈플러스점',n:1}];
   pend['ST 대구칠곡점|2026-12-17']={store:'ST 대구칠곡점',date:'2026-12-17',status:'근무',staff:4,send:[],etc:1,note:'',state:'대기',reason:''};
   pend['ST 대구칠곡점|2026-12-18']={store:'ST 대구칠곡점',date:'2026-12-18',status:'휴무',staff:2,send:[],etc:0,note:'',state:'반려',reason:'인원 다시 확인'};
   r={ok:true,from:b.from,to:b.to,stores:A?['지역장'].concat(stores):[me],allStores:stores,statuses:['근무','휴무','휴일의대체','연차','오전반차','오후반차','오전반반차','오후반반차','공휴일휴무','이월휴무','초과근무(휴무이월)','보상휴가','타매장지원','교육','경조휴가','병역'],
    rows:rows,pend:pend,recv:A?recv:{'ST 대구칠곡점|2026-12-15':recv['ST 대구칠곡점|2026-12-15']},hol:b.from<='2026-12-25'&&b.to>='2026-12-25'?[{date:'2026-12-25',name:'성탄절',pay:false,memo:''}]:[],pendList:A?[{store:'ST 대구칠곡점',date:'2026-12-17'}]:[],mine:A?{}:{'대기':1,'반려':1},imported:!A?true:false};}
  else if(b.action==='shiftMonth')r={ok:true,ym:b.ym,days:31,rows:['지역장'].concat(stores).map(function(s,i){return {store:s,work:20-i,off:8,leave:i%2?1.5:0,sub:1,holPay:0,holSub:i%3?1:0,holOff:0,blank:i}})};
  else if(b.action==='holList')r={ok:true,year:b.year,hol:[{date:b.year+'-01-01',name:'신정',pay:false},{date:b.year+'-02-16',name:'설날 연휴',pay:false},{date:b.year+'-02-17',name:'설날',pay:false},{date:b.year+'-05-01',name:'노동절',pay:true},{date:b.year+'-09-25',name:'추석',pay:true}]};
  else r={ok:true,done:true,at:'2026-12-16 18:50',id:'new'};
  return Promise.resolve({ok:true,json:function(){return Promise.resolve(r)}});};
})();
