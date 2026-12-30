(()=>{
'use strict';
const $=k=>document.getElementById('s-'+k);
const {catalog,groups,stages,plans,create,seed,invalid,hasFront,access,road,nearest,loc,dims,dec,intersects}=window.BayStudio;
const {draw,badge,esc,floors,floor}=window.BayDrawing;
const {regions}=window.BayPlan;
const page=new URLSearchParams(location.search),keys=Object.values(catalog).filter(c=>c.custom&&c.key!=='gate');
const source=['方案试排','手动调整','截图估测','门区定位'], stepNames=['向下','向左','向上','向右'];
const option=(v,t)=>'<option value="'+esc(v)+'">'+esc(t)+'</option>';
const chips=(a,i)=>a.map((t,j)=>'<button data-i="'+j+'" aria-pressed="'+(j===i)+'">'+esc(t)+'</button>').join('');
const counts=a=>Object.entries(a).map(([k,v])=>esc(k)+' × '+v).join('、');
const sum=(o,k,n=1)=>{o[k]=(o[k]||0)+n};
let level=3;
let z=/^[1-6]$/.test(page.get('plan'))?Number(page.get('plan'))-1:0,p=4,group=0,zoom=1,brush='',id='',drag=null,doc,stack=[];
const key=(i=z,j=p)=>'songdeng-studio-'+(i?'garden-v2':'14-gate-v1')+'-'+i+'-'+(i?0:j);
const cache=new Map();
let focusCell=null;
function read(i,j){
 const k=key(i,j);
 if(cache.has(k))return cache.get(k);
 let fallback={list:seed(i,i?0:j),paint:{}};
 const valid=(m,a)=>Object.hasOwn(catalog,m.key)&&/^[A-Za-z0-9_-]+$/.test(m.id)&&Number.isInteger(m.rot)&&m.rot>=0&&m.rot<4&&Number.isInteger(m.stage)&&m.stage>=0&&m.stage<4&&typeof m.note==='string'&&!invalid(i,m,a);
 try{
   const active=JSON.parse(localStorage.getItem(k));
   if(active&&Array.isArray(active.list)&&active.paint&&active.list.every(m=>valid(m,active.list))&&Object.values(active.paint).every(v=>Object.hasOwn(floors,v)))return active;
   if(i===0){
     // Leave the previous layout intact. Move only items that touch the newly reserved gate.
     const old=JSON.parse(localStorage.getItem('songdeng-studio-v1-0-'+j));
     if(Array.isArray(old?.list)&&old.paint&&Object.values(old.paint).every(v=>Object.hasOwn(floors,v))){
       const baseline=fallback.list, a=[baseline[0]], displaced=[];
       for(const m of old.list){
         if(m.key==='gate'||m.id==='A01')continue;
         if(valid(m,a))a.push(m);else displaced.push(m);
       }
       for(const m of displaced){
         const target=baseline.find(q=>q.id===m.id&&q.key===m.key);
         if(!Object.hasOwn(catalog,m.key))continue;
         const dest=nearest(0,m,a,target?.x??m.x,target?.y??m.y,j!==3);
         if(dest&&valid(dest,a))a.push(dest);
       }
       fallback={list:a,paint:old.paint,rebased:true};
     }
   }else{
     const recent=JSON.parse(localStorage.getItem('songdeng-studio-14-v1-'+i+'-0'));
     if(recent?.paint&&Array.isArray(recent.list)&&recent.list.every(m=>valid(m,recent.list))&&Object.values(recent.paint).every(f=>Object.hasOwn(floors,f))){
       const transferred=recent.list.map(m=>({...m}));
       for(const m of fallback.list.filter(m=>m.id.startsWith('V'))){
         if(!transferred.some(o=>o.id===m.id)&&valid(m,transferred)&&
           !transferred.some(o=>hasFront(o)&&intersects(m,access(o)))&&
           (!hasFront(m)||!invalid(i,{...m,...access(m)},transferred)))transferred.push(m)
       }
       return {list:transferred,paint:recent.paint,rebased:true}
     }
     const old=JSON.parse(localStorage.getItem('songdeng-studio-v1-'+i+'-0'));
     if(old&&Array.isArray(old.list)){
       const {items,previousRegions}=window.BayPlan;
       const migrated=[],baseline=fallback.list;
       for(const m of old.list){
         const ref=items.find(o=>o.z===i&&o.id===m.id.split('-')[0]);
         const n={...m};
         if(ref){
           n.x+=(ref.x-regions[i].x-ref.prevX+previousRegions[i][0])*8;
           n.y+=(ref.y-regions[i].y-ref.prevY+previousRegions[i][1])*8;
         }
         migrated.push(n);
       }
       const keep=migrated.every(m=>valid(m,migrated));
       if(keep){for(const extra of baseline.filter(m=>m.id.startsWith('V')))if(valid(extra,migrated))migrated.push(extra);fallback.list=migrated;}
       else{
         for(const m of migrated){
           const a=baseline.find(q=>q.id===m.id);if(!a)continue;
           if(valid(m,baseline))Object.assign(a,m);
         }
       }
       fallback.rebased=true;
     }
   }
 }catch{}
 return fallback
}
const title=()=>z?'分区摆位':plans[p][0];
const curr=()=>doc.list.find(m=>m.id===id);
const base=()=>({list:seed(z,z?0:p),paint:{}});
const off=m=>dec(m.x%8)+' / '+dec(m.y%8);
const size=m=>dec(m.w)+' × '+dec(m.h);
const name=m=>catalog[m.key].name+(m.note?' · '+m.note:'');
function feedback(t,warn=false){$('feedback').textContent=t;$('feedback').className=warn?'alert':''}
function save(){
 cache.set(key(),doc);
 window.dispatchEvent(new Event('bay-layout'));
 try{localStorage.setItem(key(),JSON.stringify(doc));$('save').textContent='当前方案已保存在此浏览器。'}
 catch{$('save').textContent='浏览器未能保存，请在离开前导出。'}
}
function load(){
 doc=read(z,p);stack=[];level=3;brush='';zoom=1;drag=null;focusCell=null;
 $('save').textContent=doc.rebased?(z?'保留了兼容的旧摆位，新增景物请核对。可点「恢复预设」查看完整设计，再用撤销还原。':'已为门区保留四格，兼容的摆位已迁入。请复核门旁摆件，旧存档保留。'):'各方案在此浏览器独立保存。';
 id=doc.list.find(m=>m.id==='A05')?.id||doc.list[0]?.id||'';
 $('pan').scrollTop=$('pan').scrollLeft=0;
 $('zones').innerHTML=chips(regions.map(r=>r.name),z);
 $('plans').hidden=$('chest').hidden=$('lanesLabel').hidden=z!==0;
 $('plans').innerHTML=chips(plans.map(x=>x[0]),p);$('plans').prepend($('plans').lastElementChild);
 $('brief').textContent=z?regions[z].note:plans[p][1];
 shelf();render();feedback('选中后拖动，或用方向键微调。')
}
function snapshot(){
 focusCell=null;
 stack.push({data:JSON.stringify(doc),id});if(stack.length>80)stack.shift();
}
function done(msg,focus=false){
 save();render();feedback(msg);if(focus)center()
}
function edit(fields,msg){
 const m=curr();if(!m)return;
 if(m.lock&&['x','y','w','h','rot'].some(k=>k in fields))return feedback(m.key==='gate'?'家园之门是图纸的定位基准。':'此设施已锁定，解锁后可移动。',true);
 const t={...m,...fields},err=invalid(z,t,doc.list);
 if(err){render();feedback(err+'，已保留原位。',true);return}
 snapshot();Object.assign(m,fields);level=Math.max(level,m.stage);done(msg||name(m)+' 已摆在 '+loc(z,m)+(road(z,m)?'，注意留路。':'。'));
}
function add(k,other=null,atH5=false){
 const m=curr(),a=doc.list;
 let n=1;while(a.some(v=>v.id==='N'+n))n++;
 const b=other?{...other,id:'N'+n,stage:2,lock:false}:create(k,0,0,'N'+n,catalog[k].g===5?3:2);
 let t;
 if(atH5){
   t={...b,x:58,y:35,note:'外出用品'};
   const err=invalid(z,t,a);if(err)return feedback('H5 '+err+'，先挪开再摆。',true)
 }else{
   const x=focusCell?focusCell[0]*8:m?m.x+m.w+2:4,y=focusCell?focusCell[1]*8:m?m.y:10;
   t=nearest(z,b,a,x,y)||nearest(z,b,a,x,y,false);
 }
 if(!t)return feedback('这一区没有足够的连续空位。',true);
 snapshot();level=Math.max(level,t.stage);a.push(t);id=t.id;paintMode('');done('已添加'+name(t)+'，可拖到其他位置。',true)
}
function select(v,focus=false){
 focusCell=null;id=v;level=Math.max(level,curr()?.stage||0);paintMode('');render();if(focus)center();
 const m=curr();if(m)feedback(name(m)+' · '+loc(z,m)+(m.lock?' · 已锁定':''))
}
function move(dx,dy){
 const m=curr();if(m)edit({x:m.x+dx,y:m.y+dy})
}
function paintMode(k){
 brush=k;$('hand').setAttribute('aria-pressed',String(!brush));$('board').classList.toggle('painting',!!brush);
 for(const b of $('palette').children)b.setAttribute('aria-pressed',String(b.dataset.f===k));
 $('brushTip').textContent=k?'正在铺'+floors[k]+'，点大格更换。点「移物」结束铺地。':'选择地面样式，再点图上的大格。地板和设施分层保存。';
}
function shelf(){
 $('groups').innerHTML=chips(groups,group);
 $('amount').textContent=keys.length+' 种';
 $('shelf').innerHTML=keys.filter(c=>c.g===group).map(c=>'<button data-k="'+c.key+'" aria-label="添加'+c.name+'" title="'+esc(c.tip)+'">'+badge(c.key)+esc(c.name)+'<small>'+size(c)+'</small></button>').join('');
 $('shelf').scrollLeft=$('shelf').scrollTop=0;
 $('palette').innerHTML=Object.entries(floors).map(([k,v])=>'<button data-f="'+k+'"><i class="'+k+'"></i>'+v+'</button>').join('');
 paintMode(brush)
}
function info(){
 const m=curr(),a=doc.list;
 $('choose').innerHTML=a.length?a.map(o=>option(o.id,loc(z,o)+'　'+name(o))).join(''):option('','从设施栏开始添加');
 $('choose').value=id;$('inside').hidden=$('lock').hidden=!m;
 if(!m)return;
 const c=catalog[m.key],front=access(m);
 const block=!hasFront(m)?'':invalid(z,{...front,id:m.id,key:m.key},a);
 $('lock').disabled=$('copy').disabled=$('stage').disabled=m.key==='gate';
 $('lock').textContent=m.key==='gate'?'定位基准':m.lock?'解锁':'锁定';
 $('lock').setAttribute('aria-pressed',String(!!m.lock));
 $('facts').innerHTML='<b>'+esc(c.name)+' · '+esc(m.id)+'</b><span>区内 '+loc(z,m)+'　全图 '+loc(z,m,true)+'</span><span>起格左上角 → '+dec(m.x%8)+'　↓ '+dec(m.y%8)+' 小格</span><span>'+dims(m)+' 大格 · '+source[m.source]+'</span>'+
 (c.photo?'<small>照片参考　'+esc(c.photo)+'</small>':'')+
 (m.key==='carpet'?'<small>地毯层可与设施叠放</small>':!hasFront(m)?'':'<small>操作面'+stepNames[m.rot]+' · '+(block?'需留空':'预留 2 小格')+'</small>')+
 (road(z,m)?'<span class="alert">占到预留通路</span>':'')+
 (block?'<span class="alert">操作面'+esc(block)+'</span>':'');
 $('advice').textContent=c.tip||'按游戏内的摆放预览核实。';
 $('stage').value=m.stage;$('note').value=m.note;$('w').value=dec(m.w);$('h').value=dec(m.h);
 for(const k of ['w','h','apply','rotate','ruler','remove'])$(k).disabled=!!m.lock;
 document.querySelectorAll('#studio [data-step]').forEach(b=>b.disabled=!!m.lock)
}
function migration(){
 $('moves').hidden=!!z||p===3;
 if($('moves').hidden)return;
 let from=seed(0,3);
 try{
  const prev=read(0,3);
  if(Array.isArray(prev?.list))from=prev.list;
 }catch{}
 const tips=[
  ['A01','以门区左上角 S20 量距，无需挪动。'],
  ['A10','先挪大件。把帐篷移出横路，再试走一趟。'],
  ['A05','原箱收厨房杂物，先把它挪到锅边。'],
  ['A03','确定主锅位置，再按需要添锅。'],
  ['A11','把科学机器移到制作区，前方留空。'],
  ['A12','左边设备类型待核，若不是炼金引擎就跳过。'],
  ['A08','按电话实际可移动范围调整，旁边可留空。'],
  ['P01','左柱对齐上方棋盘地板下沿。'],
  ['P02','与左柱同排，留出两柱之间的路。']
 ];
 let num=0;
 $('moveRows').innerHTML=tips.map(([key,tip])=>{
  const m=doc.list.find(o=>o.id===key),o=from.find(v=>v.id===key);
  if(!m||!o||m.key!==o.key)return '';
  const same=o.x===m.x&&o.y===m.y;
  if(!same)num++;
  return '<tr><td><button data-pos="'+key+'">'+key+'　'+catalog[m.key].name+'</button></td><td>'+loc(0,o)+'</td><td>'+loc(0,m)+(same?' · 原位':'')+'</td><td>'+off(m)+' 小格</td><td>'+tip+'</td></tr>'
 }).join('');
 $('change').textContent=' · '+num+' 处位置变化';
 $('moveHelp').textContent='先切到「原有设施」，按自己的家园校正照片估位，再切回目标方案。下表对比两张图中编号相同的原有设施，点名称定位。只移动游戏里可搬的物件。固定物可以在目标图上锁定，其他设施绕开。'
}
function rows(){
 const a=doc.list.slice().sort((a,b)=>a.stage-b.stage||a.y-b.y||a.x-b.x),mat={},miss={},surface={},r=regions[z],stat=[];
 for(let y=0;y<r.h;y++)for(let x=0;x<r.w;x++){
   const f=floor(z,x,y,doc.paint);if(f&&f!=='grass')sum(surface,floors[f])
 }
 for(let i=0;i<4;i++){
   const batch=a.filter(o=>o.stage===i),sub={};if(!batch.length)continue;
   for(const m of batch){
     const nm=catalog[m.key].name;sum(sub,nm);
     if(!i)continue;
     const cost=window.BOM.recipes[nm];
     if(!cost)sum(miss,nm);else for(const [k,v] of Object.entries(cost))sum(mat,k,v)
   }
   stat.push('<p><b>'+stages[i]+' · '+batch.length+' 件　</b>'+counts(sub)+'</p>')
 }
 $('summary').innerHTML=stat.join('')+'<p><b>图上铺地 · 大格　</b>'+(counts(surface)||'全草地')+'。含原有铺地，未扣库存。</p>'+
 '<p><b>已知配方小计　</b>'+(counts(mat)||'暂无可累加配方')+'</p><p><b>用料待核　</b>'+(counts(miss)||'无')+'</p><p>仅统计本方案。已有设施不计用料，待核项目未折算成材料。先核对游戏配方，再备料。网站下方的升级预算单独计算。</p>';
 $('tally').textContent=' · '+a.length+' 件，已有 '+a.filter(m=>!m.stage).length+' 件';
 $('rows').innerHTML=a.map(m=>'<tr><td><button data-pos="'+esc(m.id)+'">'+esc(m.id+'  '+name(m))+'</button></td><td>'+stages[m.stage]+'</td><td>'+loc(z,m)+'</td><td>'+loc(z,m,true)+'</td><td>'+off(m)+'</td><td>'+size(m)+'</td><td>'+dims(m)+'</td><td>'+source[m.source]+'</td></tr>').join('')
}
function options(){return {id,stage:level,grid:$('grid').checked,labels:$('labels').checked,lanes:$('lanes').checked}}
function board(){
 $('board').innerHTML=draw(z,doc.list,doc.paint,options());
 if(focusCell){
   const [c,r]=focusCell;
   $('board').querySelector('svg').insertAdjacentHTML('beforeend','<rect x="'+(40+80*c+2)+'" y="'+(40+80*r+2)+'" width="76" height="76" fill="none" stroke="#bd481d" stroke-width="4" stroke-dasharray="9 4" pointer-events="none"/>');
 }
 $('board').style.width=zoom*100+'%';$('fit').textContent=zoom*100+'%';$('out').disabled=zoom<=1;$('in').disabled=zoom>=4;
}
function render(){
 board();info();rows();migration();$('undo').disabled=!stack.length;
 $('levels').innerHTML=chips(['已有','先建','扩建','完整方案'],level);
 const a=doc.list.filter(m=>m.stage<=level),n=a.filter(m=>road(z,m)).length,items=doc.list.filter(m=>m.key!=='carpet'&&intersects(m,{x:56,y:32,w:8,h:8}));
 $('stat').textContent=a.length+' 件 · '+new Set(a.map(m=>m.key)).size+' 种 · '+(n?n+' 件占通路':'通路已留空');
 $('extra').textContent=items.length?'查看 H5 的'+catalog[items[0].key].name:'在 H5 加木箱';
 $('chest').querySelector('b').textContent=items.length?'H5 已摆放'+catalog[items[0].key].name:'电话旁的 H5 可以留空';
}
function scale(){return $('board').getBoundingClientRect().width/(regions[z].w*80+80)}
function center(){
 const m=curr();if(!m)return;
 const v=$('pan'),s=scale();v.scrollLeft=(40+m.x*10+m.w*5)*s-v.clientWidth/2;v.scrollTop=(40+m.y*10+m.h*5)*s-v.clientHeight/2;
}
function resize(a,b,src){
 if(!(a>0&&b>0&&a<=192&&b<=192))return feedback('请输入有效的宽和深。',true);
 edit({w:+dec(a),h:+dec(b),source:src},'已按左上角对齐并更新尺寸。')
}
function bind(id,fn){$(id).onclick=fn}
function groupClick(id,fn){bind(id,e=>{const el=e.target.closest('button');if(el)fn(el.dataset)})}
groupClick('levels',d=>{
 level=+d.i;
 if(!curr()||curr().stage>level)id=doc.list.find(m=>m.stage<=level)?.id||'';
 render();feedback(level===3?'显示完整方案。':'显示截至「'+stages[level]+'」的摆位，后续设施已淡化，预留位置仍生效。')
});
groupClick('zones',d=>{z=+d.i;load()});
groupClick('plans',d=>{p=+d.i;z=0;load();window.dispatchEvent(new Event('bay-layout'))});
groupClick('groups',d=>{group=+d.i;shelf()});
groupClick('shelf',d=>add(d.k));
groupClick('palette',d=>paintMode(brush===d.f?'':d.f));
for(const k of ['moveRows','rows'])groupClick(k,d=>{select(d.pos,true);$('pan').scrollIntoView({block:'center'})});
bind('hand',()=>paintMode(''));
bind('extra',()=>{
 const m=doc.list.find(m=>m.key!=='carpet'&&intersects(m,{x:56,y:32,w:8,h:8}));
 if(m)select(m.id,true);else add('chest',null,true)
});
$('stage').innerHTML=stages.map((n,i)=>option(i,n)).join('');
$('stage').onchange=e=>edit({stage:+e.target.value},'施工清单和材料已同步。');
$('note').onchange=e=>edit({note:e.target.value.trim().slice(0,20)},'已更新用途。');
$('choose').onchange=e=>select(e.target.value,true);
for(const k of ['grid','labels','lanes'])$(k).onchange=board;
for(const [k,f] of [['in',.5],['out',-.5],['fit',0]])bind(k,()=>{zoom=f?Math.max(1,Math.min(zoom+f,4)):1;board();center()});
bind('undo',()=>{const last=stack.pop();if(!last)return;doc=JSON.parse(last.data);id=last.id;done('已撤销。')});
bind('reset',()=>{snapshot();doc=base();level=3;id=doc.list[0]?.id||'';paintMode('');done('已恢复预设。点撤销可找回上一版。')});
bind('lock',()=>edit({lock:!curr().lock},curr().lock?'已解锁。':'已锁住位置和尺寸。'));
bind('copy',()=>add(curr().key,curr()));
bind('rotate',()=>{const m=curr();edit({w:m.h,h:m.w,rot:(m.rot+1)%4})});
bind('apply',()=>resize(+$('w').value,+$('h').value,1));
bind('ruler',()=>window.BayRuler.open(catalog[curr().key].name,(w,h)=>resize(w*8,h*8,2)));
bind('remove',()=>{if(!curr()||curr().lock)return;snapshot();doc.list=doc.list.filter(m=>m.id!==id);id=doc.list[0]?.id||'';done('已从图纸移除，可以撤销。')});
document.querySelectorAll('#studio [data-step]').forEach(b=>b.onclick=()=>move(...b.dataset.step.split(',').map(Number)));
$('pan').onkeydown=e=>{
 const a={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
 if(a&&!drag&&curr()){e.preventDefault();move(...a)}
};
function point(e){
 const box=$('board').getBoundingClientRect(),k=scale();
 return [(e.clientX-box.left)/k/10-4,(e.clientY-box.top)/k/10-4]
}
const canvas=$('board');
canvas.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||drag)return;
 const [x,y]=point(e),node=e.target.closest('[data-m]');
 if(!node&&!brush)return;
 if(!brush)$('pan').focus({preventScroll:true});
 canvas.setPointerCapture(e.pointerId);
 drag={n:e.pointerId,x,y,node,m:node?doc.list.find(o=>o.id===node.dataset.m):null,brush};
};
canvas.onpointermove=e=>{
 if(!drag||drag.n!==e.pointerId||drag.brush||drag.m.lock)return;
 const [x,y]=point(e),{m,node}=drag;
 const nx=m.x+Math.round(x-drag.x),ny=m.y+Math.round(y-drag.y);
 if(nx===drag.to?.x&&ny===drag.to?.y)return;
 drag.to={...m,x:nx,y:ny};
 const err=invalid(z,drag.to,doc.list);
 node.setAttribute('transform','translate('+nx*10+' '+ny*10+')');
 node.firstElementChild.nextElementSibling.setAttribute('stroke',err?'#c23315':'#16734c');
 node.firstElementChild.nextElementSibling.setAttribute('stroke-width','4');
 feedback(err||loc(z,drag.to)+' · 右移 / 下移 '+off(drag.to)+' 小格'+(road(z,drag.to)?' · 占通路':''),!!err)
};
canvas.onpointerup=e=>{
 if(!drag||drag.n!==e.pointerId)return;
 const d=drag;drag=null;
 if(d.brush){
  const [x,y]=point(e).map(v=>Math.floor(v/8));
  if(x!==Math.floor(d.x/8)||y!==Math.floor(d.y/8))return;
  if(x<0||y<0||x>=regions[z].w||y>=regions[z].h||!floor(z,x,y,doc.paint))return feedback('岸边或分区外，暂不铺地。',true);
  snapshot();doc.paint[x+','+y]=d.brush;done(loc(z,{x:x*8,y:y*8,w:8,h:8})+' 已铺'+floors[d.brush]+'。');return
 }
 id=d.m.id;
 if(d.to&&(d.to.x!==d.m.x||d.to.y!==d.m.y))edit({x:d.to.x,y:d.to.y});
 else select(id)
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag&&drag.n===e.pointerId){drag=null;board()}};
function download(blob,ext){
 const el=document.createElement('a');el.href=URL.createObjectURL(blob);el.download='松灯湾_'+regions[z].name+'_'+title()+'.'+ext;
 document.body.appendChild(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(el.href),30000)
}
bind('csv',()=>{
 const lines=[['编号','设施','用途','阶段','区内','全图','向右小格','向下小格','宽小格','深小格','宽大格','深大格','操作方向','依据','占预留路','单件配方参考']];
 for(const m of doc.list.slice().sort((a,b)=>a.stage-b.stage)){
  const n=catalog[m.key].name;
  lines.push([m.id,n,m.note,stages[m.stage],loc(z,m),loc(z,m,true),dec(m.x%8),dec(m.y%8),dec(m.w),dec(m.h),dec(m.w/8),dec(m.h/8),hasFront(m)?stepNames[m.rot]:'',source[m.source],road(z,m)?'是':'否',m.stage?counts(window.BOM.recipes[n]||{})||'待核':'已有'])
 }
 const quote=t=>'"'+String(t).replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"';
 download(new Blob(['\ufeff'+lines.map(row=>row.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}),'csv')
});
bind('png',()=>{
 const s=draw(z,doc.list.filter(m=>m.stage<=level),doc.paint,{...options(),id:'',print:true,title:title()+(level<3?' · '+stages[level]:'')});
 const size=s.match(/viewBox="0 0 (\d+) (\d+)"/),w=+size[1],h=+size[2],q=Math.min(2.5,5700/Math.max(w,h));
 const blob=new Blob([s.replace('<svg ','<svg width="'+w+'" height="'+h+'" ')],{type:'image/svg+xml;charset=utf-8'});
 const url=URL.createObjectURL(blob),im=new Image();
 const fallback=()=>{URL.revokeObjectURL(url);download(blob,'svg');feedback('已导出可缩放的 SVG 图。')};
 im.onerror=fallback;
 im.onload=()=>{
   const c=document.createElement('canvas');c.width=w*q;c.height=h*q;
   try{c.getContext('2d').drawImage(im,0,0,c.width,c.height);c.toBlob(data=>{if(data)download(data,'png');else fallback()})}catch{fallback()}
   URL.revokeObjectURL(url)
 };im.src=url
});
window.BayWorkspace={
 plan:()=>plans[p][0],
 useGarden(){p=4;z=0;load();window.dispatchEvent(new Event('bay-layout'))},
 docs:()=>regions.map((_,i)=>i===z?doc:read(i,p)),
 open(i,x,y){
   if(z!==i){z=i;load()}
   if(x===undefined){focusCell=null;board();return}
   if(window.BayPlan.cells[y]?.[x]!==z)return;
   const c=x-regions[z].x,r=y-regions[z].y;
   focusCell=[c,r];level=3;paintMode('');
   const m=doc.list.find(o=>intersects(o,{x:c*8,y:r*8,w:8,h:8}));
   id=m?.id||'';zoom=z===0?1:2;render();
   const label=window.BayStudio.col(c)+(r+1);
   feedback(x===23&&y===28?'全图 X29 · 区内 I5 · 侧台唯一连接格，保持畅通。':'全图 '+window.BayStudio.col(x)+(y+1)+' · 区内 '+label+(m?' · '+name(m):' · 从设施栏添加后可微调。'));
   requestAnimationFrame(()=>{
     const box=$('pan'),s=scale();
     box.scrollLeft=(c*80+80)*s-box.clientWidth/2;box.scrollTop=(r*80+80)*s-box.clientHeight/2
   })
 }
};
load()
})();
