'use strict';
const $=id=>document.getElementById(id), q=s=>document.querySelector(s), each=(s,f)=>document.querySelectorAll(s).forEach(f);
const icons={
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16M15 5v16',
 menu:'M3 6h18M3 12h18M3 18h18',checklist:'M9 5H5v16h14V5h-4M9 3h6v4H9ZM8 13l3 3 5-6',image:'M3 4h18v16H3ZM3 17l6-6 5 5 3-3 4 4M16 8a1.4 1.4 0 1 0 .01 0',left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',layers:'M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',route:'M5 16a2.5 2.5 0 1 0 .01 0M19 3a2.5 2.5 0 1 0 .01 0M7.5 18.5H17a3.2 3.2 0 0 0 0-6.4H7a3.3 3.3 0 0 1 0-6.6h9.4',star:'M12 2l3 6.3 7 .9-5 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-5 7-.9Z',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',center:'M12 2v4m0 12v4m-10-10h4m12 0h4M12 4a8 8 0 1 0 .01 0M12 10a2 2 0 1 0 .01 0',expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',close:'M5 5l14 14M19 5 5 19',grid:'M3 3h18v18H3ZM9 3v18m6-18v18M3 9h18M3 15h18',
 sprout:'M12 21v-6C12 7 20 5 21 5q0 10-9 10M12 16C12 9 6 7 3 7q0 9 9 9M5 21h14',lamp:'M7 7l5-4 5 4M5 9h14M6 20h12M8 20 7 9h10l-1 11M12 9v11',book:'M12 6Q6 2 2 5v15q5-3 10 0 5-3 10 0V5q-5-3-10 1v14',house:'M2 11 12 3l10 8M5 9v12h14V9m-9 12v-7h4v7',hammer:'M12 3 6 9l2 2 6-6 5 5 2-2-5-5ZM12 9 3 18l3 3 9-9Z',bridge:'M2 16Q12 4 22 16M2 11Q12 0 22 11M5 6v11M19 6v11M12 6v4M2 20q2 2 5 0t5 0 5 0 5 0',mountain:'M1 20 10 4l5 9 3-5 5 12ZM7 10l2 2 2-2 3 2',spring:'M4 13q-5 5 8 5t8-5M4 16q0 5 8 5t8-5M7 11q-2-2 0-4t0-4m5 8q-2-2 0-4t0-4m5 8q-2-2 0-4t0-4',clock:'M12 3a9 9 0 1 0 .01 0M12 7v5l3 2'
};
const icon=name=>'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
each('[data-icon]',el=>el.outerHTML=icon(el.dataset.icon));
const txt=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const pressed=(e,v)=>e.setAttribute('aria-pressed',v?'true':'false');
const bind=(root,key,cb)=>$(root).addEventListener('click',e=>{const b=e.target.closest('[data-'+key+']');if(b)cb(b.dataset[key],b)});
const clamp=(n,l,h)=>Math.min(h,Math.max(l,Math.round(+n||0)));
const scroll=id=>$(id).scrollIntoView({block:'start'});
const storageKey='songdengbay-plan-v1';
let data={};
try{data=JSON.parse(localStorage.getItem(storageKey))||{}}catch{}
const state=Object.assign({done:{},times:{},minutes:30,home:4,homeTo:5,store:4,storeTo:7,gear:{烹饪锅:1,帐篷:1},stock:{},tails:3,rack:'木头',misc:'',batch:0},data);
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{$('saveHint').textContent='当前浏览器未允许本地存储，关闭页面前请先导出清单。工时仅估算单人摆放和施工。'}}
const toggleMenu=visible=>{q('.burger').setAttribute('aria-expanded',String(visible));$('navigation').classList.toggle('open',visible)};
q('.burger').onclick=()=>toggleMenu(!$('navigation').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('.burger'))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
const navs=Array.from(document.querySelectorAll('nav a'));
function track(){let active=navs.filter(a=>q(a.hash).getBoundingClientRect().top<window.innerHeight*.31).pop()||navs[0];for(const a of navs)a.classList.toggle('active',a===active)}
window.addEventListener('scroll',track,{passive:true});track();

let phase=0,zone=0,slide=0,layer='zone',scale=1,dx=0,dy=0;
const artPath=i=>'assets/'+paints[i][0]+'.webp';
const zonePath=i=>'assets/'+zones[i].art;
$('paintings').innerHTML=paints.map(([k,n,desc],i)=>'<button data-zoom="art'+i+'"><div><img src="'+artPath(i)+'" loading="lazy" alt="'+n+'"><span class="expand">'+icon('expand')+'</span></div><h3>'+n+'</h3><p>'+desc+'</p></button>').join('');
function rotate(step){slide=(slide+step+4)%4;$('cover').src=artPath(slide);$('cover').alt=paints[slide][1]+' · 概念效果图';$('sceneLabel').textContent=paints[slide][1];$('slideNum').textContent=pad(slide+1)+' / 04';$('overview').classList.toggle('other',!!slide)}
$('prev').onclick=()=>rotate(-1);$('next').onclick=()=>rotate(1);
const large={paving:['assets/gate-course.png?v=52ffe974','门庭铺地对缝图'],atlas:['images/松灯湾_家园全景.png?v=a58bd9f6','全景图与地块星级'],yard:['images/松灯湾_四星施工图.png?v=fd0dcd17','四星摆位详图'],farm:['assets/farm-plan.svg','种植与生产详图'],lighting:['assets/lighting.svg','门庭与灯景详图'],schedule:['assets/schedule.svg','施工与备料']};
let magnification=1;
function pictureZoom(v){magnification=Math.max(1,Math.min(4,v));$('picture').style.width=(100*magnification)+'%';$('picture').style.height=magnification===1?'100%':'auto';$('enlarge').disabled=magnification===4;$('shrink').disabled=magnification===1}
function view(id){
 const idx=Number(id.slice(3));
 const [src,name]=id.startsWith('art')?[artPath(idx),paints[idx][1]+' · 概念效果图']:id==='zone'?[zonePath(zone),zones[zone].name+' · 布局示意']:large[id];
 $('imageDownload').href=src;$('imageTitle').textContent=name;$('picture').src=src;$('picture').alt=name;pictureZoom(1);
 $('viewer').showModal();$('canvas').scrollTo(0,0)
}
$('viewScene').onclick=()=>view('art'+slide);
each('[data-zoom]',b=>b.onclick=()=>view(b.dataset.zoom));$('dismiss').onclick=()=>$('viewer').close();
$('viewer').onclick=e=>{if(e.target===$('viewer'))$('viewer').close()};
$('enlarge').onclick=()=>pictureZoom(magnification+.5);$('shrink').onclick=()=>pictureZoom(magnification-.5);
$('picture').onclick=()=>pictureZoom(magnification>1?1:2);
function move(){
 const v=$('viewport');const a=v.clientWidth*(scale-1)*.5,b=v.clientHeight*(scale-1)*.5;
 dx=Math.max(-a,Math.min(a,dx));dy=Math.max(-b,Math.min(b,dy));
 $('world').style.transform='translate('+dx+'px,'+dy+'px) scale('+scale+')';
 $('markers').style.setProperty('--inverse',1/scale);
 v.classList.toggle('pannable',scale>1);$('minus').disabled=scale<=1;$('plus').disabled=scale>=3
}
const zoomTo=n=>{scale=Math.min(3,Math.max(1,n));move()};
$('plus').onclick=()=>zoomTo(scale+.5);$('minus').onclick=()=>zoomTo(scale-.5);$('origin').onclick=()=>zoomTo(1);
window.addEventListener('resize',move);
let drag;
const viewport=$('viewport');
viewport.onpointerdown=e=>{if(scale===1||e.target.closest('button'))return;viewport.setPointerCapture(e.pointerId);drag=[e.clientX-dx,e.clientY-dy]};
viewport.onpointermove=e=>{if(!drag)return;dx=e.clientX-drag[0];dy=e.clientY-drag[1];move()};
viewport.onlostpointercapture=()=>drag=null;
viewport.onkeydown=e=>{let step={ArrowUp:[0,40],ArrowDown:[0,-40],ArrowLeft:[40,0],ArrowRight:[-40,0]}[e.key];if(scale>1&&step){e.preventDefault();dx+=step[0];dy+=step[1];move()}};
function pin(x,y,id,html,kind,label){return '<button class="pin '+kind+'" style="left:'+x/18+'%;top:'+y/12.8+'%" data-zone="'+id+'" aria-label="'+label+'" aria-pressed="'+(id===zone)+'">'+html+'</button>'}
function drawMap(){
 each('[data-layer]',b=>pressed(b,b.dataset.layer===layer));
 let z=zones[zone],route=layer==='route';
 $('routes').innerHTML=route?'<path class="outline-stroke" d="'+z.route+'"/><path class="main-stroke" d="'+z.route+'"/>':'';
 $('markers').innerHTML=layer==='star'?stars.map(([n,key,x,y,id])=>pin(x,y,id,n+'★<span>'+key+'</span>','star-pin',n+'星'+key)).join(''):zones.map((v,i)=>pin(...v.at,i,icon(v.icon)+'<span>'+v.name+'</span>','zone-pin',v.name)).join('');
 $('mapNote').innerHTML=icon(route?'route':layer==='star'?'star':'map')+'<span>'+(route?z.road+' 虚线示意本区常用走法。':layer==='star'?'四星和十五星新增位置待核。八星沼泽、十星冰面为推定。点击星级查看所属分区。':'选择地图标记查看分区。图中岸线经过简化，图标不代表实际占地。')+'</span>';
 each('.zone-item',b=>{const sel=+b.dataset.zone===zone;pressed(b,sel);b.nextElementSibling.hidden=!sel});
}
$('zoneList').innerHTML=zones.map((v,i)=>'<div><button class="zone-item" data-zone="'+i+'">'+icon(v.icon)+'<b>'+v.name+'</b><small>'+v.stage+'</small>'+icon('right')+'</button><div class="zone-lead" hidden><p>'+v.role+'</p><button class="link" data-detail="'+i+'">查看分区设计</button></div></div>').join('');
$('zoneTabs').innerHTML=zones.map((v,i)=>'<button data-zone="'+i+'">'+v.name+'</button>').join('');
function pickZone(i){
 zone=+i;drawMap();each('#zoneTabs button',b=>pressed(b,+b.dataset.zone===zone));
 const z=zones[zone];$('detailImg').src=zonePath(zone);$('detailImg').alt=z.name+'分区布局示意';
 $('detailText').innerHTML='<small>'+z.stage+'　/　'+z.role+'</small><h3>'+z.title+'</h3><p>'+z.text+'</p><dl>'+z.details.map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('')+'</dl><button id="goBuild" class="action dark">'+icon('checklist')+'查看本期任务</button>';
 $('goBuild').onclick=()=>{phase=zone;build();scroll('build')}
}
function fitZone(i){pickZone(i);zoomTo(1)}
bind('zoneTabs','zone',fitZone);bind('zoneList','zone',fitZone);bind('markers','zone',v=>pickZone(v));
bind('zoneList','detail',v=>{pickZone(v);scroll('design')});
bind('layers','layer',v=>{layer=v;zoomTo(1);drawMap()});pickZone(0);move();
$('goRoute').onclick=()=>{layer='route';fitZone(phase);scroll('map')};
const duration=t=>t>=60?Math.floor(t/60)+' 小时'+(t%60?' '+(t%60)+' 分':''):t+' 分钟';
const minutes=k=>state.times[k]??zones[Math.floor(k/4)].todo[k%4][1];
function timeUpdate(){
 let total=0,left=0,finished=0;
 zones.forEach((z,i)=>{
  let count=0,sum=0;
  z.todo.forEach((_,j)=>{let k=4*i+j,m=minutes(k);total+=m;sum+=m;if(state.done[k]){finished++;count++}else left+=m});
  $('p'+i).textContent=count+'/4 · '+sum+' 分钟';
  if(i===phase)$('checkAll').textContent=count===4?'取消本期勾选':'勾选本期全部'
 });
 $('totalTime').textContent=duration(total);$('timeLeft').textContent=duration(left);$('sessions').textContent=Math.ceil(left/state.minutes)+' 次';
 $('done').value=finished;$('progressText').textContent='已完成 '+finished+' / 24 项';
}
$('phases').innerHTML=zones.map((z,i)=>'<button data-step="'+i+'"><span>'+pad(i+1)+'</span><b>'+z.name+'</b><small id="p'+i+'"></small></button>').join('');
function build(){
 each('#phases button',b=>pressed(b,+b.dataset.step===phase));
 const z=zones[phase];$('stage').textContent='第'+(phase+1)+'期  ·  '+z.stage;$('phaseTitle').textContent=z.title;$('phaseDesc').textContent=z.text;
 $('todos').innerHTML=z.todo.map(([s],j)=>{let k=phase*4+j;return '<div><label><input type="checkbox" data-check="'+k+'" '+(state.done[k]?'checked':'')+'><span>'+s+'</span></label><label><input type="number" min="1" max="600" data-time="'+k+'" aria-label="任务'+(j+1)+'用时" value="'+minutes(k)+'"> 分钟</label></div>'}).join('');
 $('result').textContent='验收 · '+z.ok;timeUpdate()
}
$('todos').onchange=({target:t})=>{
 if(t.dataset.check!==undefined)state.done[t.dataset.check]=t.checked;
 else if(t.dataset.time!==undefined)state.times[t.dataset.time]=Number(t.value=clamp(t.value,1,600));
 timeUpdate();persist()
};
$('minutes').value=state.minutes;$('minutes').onchange=e=>{state.minutes=clamp(e.target.value,5,600);e.target.value=state.minutes;timeUpdate();persist()};
$('checkAll').onclick=()=>{const keys=[0,1,2,3].map(i=>phase*4+i),flag=!keys.every(i=>state.done[i]);keys.forEach(k=>state.done[k]=flag);build();persist()};
bind('phases','step',i=>{phase=+i;build()});build();

// 汇总本次未交付的材料，以材料名为键，只在合计后扣一次库存。
const {home,warehouse,recipes}=window.BOM;
const maxStore=h=>Math.max(...Object.keys(warehouse).filter(k=>warehouse[k].stars<=h).map(Number));

let rows=[];
function range(id,min,max){
 state[id]=clamp(state[id],min,max);
 $(id).innerHTML=Array.from({length:max-min+1},(_,i)=>'<option>'+(min+i)+'</option>').join('');
 $(id).value=state[id];
}
const eqs=Object.keys(recipes);
$('gear').innerHTML=eqs.map((n,i)=>'<label>'+n+'<input type="number" min="0" max="99" data-gear="'+i+'" aria-label="'+n+'待建数量"></label>').join('');
function refreshTargets(){
 range('home',4,14);range('homeTo',state.home,14);
 range('store',4,maxStore(state.home));range('storeTo',state.store,maxStore(state.homeTo));
 for(let id of ['misc','rack','tails'])$(id).value=state[id];
 each('[data-gear]',t=>t.value=state.gear[eqs[t.dataset.gear]]||0);
 recalculate()
}
function markBatch(){each('[data-batch]',b=>pressed(b,+b.dataset.batch===state.batch))}
function calc(){
 let items=new Map();
 function add(name,qty,why){
  if(!qty)return;
  if(!items.has(name))items.set(name,{name,need:0,where:[]});
  let item=items.get(name);item.need+=qty;item.where.push(why+' ×'+qty)
 }
 for(let i=state.home+1;i<=state.homeTo;i++)for(let [n,v] of Object.entries(home[i].materials))add(n,v,'家园 '+i+' 星');
 for(let i=state.store+1;i<=state.storeTo;i++)for(let [n,v] of Object.entries(warehouse[i].materials))add(n,i===11&&n==='浣猫尾巴'?+state.tails:v,'仓库 '+i+' 级');
 for(let facility of eqs)for(let [n,v] of Object.entries(recipes[facility]))add(facility==='晾肉架'&&n==='木头'?state.rack:n,v*(state.gear[facility]||0),facility);
 let errors=[];
 state.misc.split(/\n/).forEach((s,i)=>{
  if(!s.trim())return;
  let f=s.trim().match(/^([^=+@\-\s][^\t]{0,29}?)\s+(\d{1,5})$/u);
  if(f&&f[1].trim()!=='__proto__')add(f[1].trim(),Number(f[2]),'自定义');else errors.push(i+1)
 });
 $('miscError').textContent=errors.length?'未计入第 '+errors.join('、')+' 行，请按「名称 数量」填写。':'';
 return [...items.values()].map(r=>({...r,have:clamp(state.stock[r.name],0,9999999)}));
}
function sumUp(){
 let total=0,stock=0;
 rows.forEach((r,i)=>{
  total+=r.need;stock+=Math.min(r.have,r.need);
  const gap=Math.max(0,r.need-r.have),el=$('line'+i);
  el.lastElementChild.textContent=gap||'齐备';el.classList.toggle('enough',!gap)
 });
 $('matcounts').innerHTML=['需用合计','已备可用','还缺'].map((s,i)=>'<div><small>'+s+'</small><b>'+[total,stock,total-stock][i]+' <small>件</small></b></div>').join('');
}
function filter(){
 let left=0;
 rows.forEach(({name,have,need},i)=>{
 const hide=($('shortOnly').checked&&have>=need)||!name.toLowerCase().includes($('search').value.trim().toLowerCase());
 $('line'+i).hidden=hide;if(!hide)left++
 });
 $('empty').hidden=!!left;$('noItems').textContent=!rows.length?'暂无用料，请调整升级目标或待建数量。':$('search').value?'没有匹配的材料。':'所需材料已经备齐。'
}
function recalculate(){
 markBatch();rows=calc();
 let goal=home[state.homeTo];
 let hint=state.homeTo>state.home?'目标家园累计需繁荣度 '+goal.prosperity.toLocaleString()+'、活跃宝箱 '+goal.chests+' 个。':'家园保持当前星级。';
 hint+='该星级仓库最高按 '+maxStore(state.homeTo)+' 级规划。';
 if(state.home<6&&state.homeTo>=6)hint+='六星需获得 10 个冰，交付计 5 个。';
 if(state.homeTo===14)hint+='现有升星材料统计至 14 星。';
 $('gates').textContent=hint;
 $('gearCount').textContent=Object.values(state.gear).reduce((s,v)=>s+v,0)+' 件';
 $('materials').innerHTML=rows.map(({name,where,need,have},i)=>'<tr id="line'+i+'"><td><b>'+txt(name)+'</b><small>'+txt(where.join('、'))+'</small></td><td>'+need+'</td><td><input type="number" min="0" max="9999999" data-stock="'+i+'" value="'+have+'" aria-label="'+txt(name)+'已有数量"></td><td></td></tr>').join('')+'<tr id="empty"><td id="noItems" colspan="4"></td></tr>';
 sumUp();filter()
}
function recalcCustom(){state.batch=-1;recalculate();persist()}
for(let id of ['home','homeTo','store','storeTo']){
 $(id).onchange=()=>{
  state[id]=Number($(id).value);state.batch=-1;refreshTargets();persist()
 }
}
for(let id of ['tails','rack'])$(id).onchange=()=>{state[id]=$(id).value;recalcCustom()};
$('gear').onchange=e=>{const el=e.target;state.gear[eqs[el.dataset.gear]]=clamp(el.value,0,99);el.value=state.gear[eqs[el.dataset.gear]];recalcCustom()};
$('misc').oninput=()=>{state.misc=$('misc').value;recalcCustom()};
$('materials').oninput=e=>{let t=e.target,k=t.dataset.stock,r=rows[k];if(!r)return;r.have=clamp(t.value,0,9999999);state.stock[r.name]=r.have;sumUp();persist()};
$('materials').onchange=e=>{const t=e.target;if(t.dataset.stock!==undefined){t.value=rows[t.dataset.stock].have;filter()}};
$('search').oninput=filter;$('shortOnly').onchange=filter;
bind('presets','batch',id=>{
 state.batch=+id;
 if(+id!==2){
 const target=[[5,7],[6,11],[],[14,24]][+id];
 state.homeTo=Math.max(state.home,target[0]);state.storeTo=Math.max(state.store,target[1])
 }
 state.gear=[{烹饪锅:1,帐篷:1},{烹饪锅:2,帐篷:1,耕地机:1,园艺锄:1,铲子:1,鸟笼:1,捕鸟陷阱:1},{},Object.fromEntries(eqs.map(n=>[n,n==='烹饪锅'?2:1]))][+id];
 $('search').value='';$('shortOnly').checked=false;refreshTargets();persist()
});
$('csv').onclick=()=>{
 const values=[['材料','计划需用','已有库存','缺口','用料明细'],...rows.map(({name,need,have,where})=>[name,need,have,Math.max(0,need-have),where.join('、')])];
 const csv=values.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8;'}));
 a.download='松灯湾_家园'+state.homeTo+'星_仓库'+state.storeTo+'级_用料.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
};
$('limits').innerHTML=BOM.notes.map(n=>'<p>'+n+'</p>').join('')+'<p>快速选取会保留已有库存和自定义用料。「仅算升级」清空待建设施，其他目标保持不变。「全案参考」按家园 14 星、仓库 24 级及 10 款设施各一件（烹饪锅两件）估算，未涵盖十五星材料或未录入配方的景观摆件。CSV 包含全部预算行。</p>';
$('sources').innerHTML=[...BOM.sources,{name:'六星巴士站录像',url:'https://www.bilibili.com/video/BV1FnyzzMEMm/?t=90'},{name:'十三星温泉录像',url:'https://www.bilibili.com/video/BV1CKkezsEBW/?t=115'}].map(({url,name})=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+name+'</a>').join('');
refreshTargets();
