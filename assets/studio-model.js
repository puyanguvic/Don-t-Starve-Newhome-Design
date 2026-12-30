// Drawing units are eighths of a proposed paving square. They do not encode game collision data.
window.BayStudio=(()=>{
'use strict';
const {regions,cells,paths,bridges,W,items,isBank}=window.BayPlan;
const plans=[
 ['四星日用','先留好双柱横路和门前横路。左上做饭，右上卸货，帐篷与制作台分居南向步道两侧。'],
 ['丰收工坊','左上四锅靠近冰箱，晾架和鸟笼放左侧。右侧加工作台，下方集中存木石。'],
 ['花园庭院','双柱前留白，棋盘地板两侧配低花和立灯。左下留帐篷，右下做唱片与休息角。'],
 ['原有设施','按照片里的相对位置试摆，保留左侧木箱和右侧帐篷。被遮住的落点及画面外的设施待核对。']
];
const catalog={};
const groups=['收纳','厨房','制作','休息','种植','庭院','地标'];
function entry(k,n,w,h,g,tip,photo='',custom=true){
 catalog[k]={key:k,name:n,w,h,g,tip,photo,custom};
}
// All pairs below are editable layout allocations. Visible silhouette widths stay separate.
entry('chest','普通木箱',3,2,0,'用途由你决定。厨房可放杂物，电话旁可放火把和工具。两个位置都用普通木箱。','左侧箱沿约 0.33 格');
entry('wardrobe','衣柜',6,5,0,'和帐篷放在一起，正面留出换装位置。');
entry('weapon','武器架',7,4,0,'靠近出发路线，别挤占门前的横路。');
entry('pot','烹饪锅',4,4,1,'锅口朝内侧留空。先放一口锅，常排队再并排加锅。','锅脚间约 0.42 格');
entry('icebox','冰箱',5,5,1,'放在锅旁，取放食材时不用绕过整排锅。');
entry('rack','晾肉架',7,4,1,'架前留出取放空间，避免和树冠重叠。');
entry('cage','鸟笼',5,5,1,'靠菜园的一侧留出喂食位置。');
entry('fire','石火坑',6,6,1,'放在开阔位置，周围留空。');
entry('science','科学机器',5,5,2,'靠第 7 排摆放，留出通往仓库的路线。');
entry('alchemy','炼金引擎',6,6,2,'和科学机器相邻，零件周转箱放在侧面。');
entry('mill','多功能加工机',8,8,2,'先预留整格，解锁后按摆放预览重新量尺寸。');
entry('weather','气象仪',5,5,2,'可作为工坊与花园的分界，放在横路外。');
entry('tent','帐篷',10,8,3,'入口朝横路，侧边留换装空间。','帐篷下沿约 0.9 格');
entry('gramophone','唱片机',5,5,3,'靠近长椅，安排在花园边缘。');
entry('bench','长椅',8,4,3,'座位朝庭院，前面别放花盆。');
entry('bed','种植田',8,8,4,'试排为一块地，按实际田界调整。');
entry('hive','蜂箱',6,6,4,'靠近花带，前方留出采蜜位置。');
entry('compost','堆肥处',5,5,4,'留给花园和菜田之间的工具。');
entry('shrub','浆果丛',5,5,4,'种在路外。按实际种植间距调整。');
entry('sapling','树苗',3,3,4,'高低交错，长成后别遮住操作点。');
entry('flower','矮花',3,3,5,'对称摆在门的两侧或长椅边。');
entry('lamp','庭院灯',3,3,5,'优先照亮转角，避开通路中心。');
entry('column','石柱',3,3,5,'和另一根柱子成对，保留中间横路。','柱脚约 0.35 格');
entry('tree','松树',6,6,5,'放在外围，别挡住仓库与锅。');
entry('fence','矮栅',8,2,5,'短段分隔，路口留开。');
entry('carpet','地毯',8,4,5,'铺装层允许叠放设施，是否能铺以游戏预览为准。');
entry('phone','电话',4,5,6,'电话旁不必另加箱子。H5 可以保持空白。','机身约 0.5 格，底脚更窄');
entry('store','家园仓库',14,12,6,'仓库与普通木箱分开标记。先对照自己的仓库入口，再布置厨房。');
entry('gate','家园之门',16,16,6,'四个灰格对应门区。图纸保留 2 × 2 格，以 S20 量距，沿 S、T 两列的中缝铺地。');
const map={twig:'sapling',farm:'bed',berry:'shrub',tool:'science',pine:'tree'};
for(const m of items){
 if(m.id==="A09")continue;
 const k=map[m.key]||m.key;
 if(!catalog[k])entry(k,m.name.replace(/ [①②]/g,''),Math.max(3,m.w*8-2),Math.max(3,m.h*8-2),6,m.tip,'',false)
}
Object.assign(catalog.grass,{w:4,h:4,name:'草丛',custom:false});
const stages=['已有','先建','扩建','装饰'];
function create(key,x,y,id,stage=2,note='',rot=0){
 const c=catalog[key];
 return {key,x,y,id,stage,note,rot,w:rot%2?c.h:c.w,h:rot%2?c.w:c.h,source:0};
}
function yard(n){
 const a=[];
 const add=(key,x,y,id,stage,note='',rot=0)=>a.push(create(key,x,y,id,stage,note,rot));
 const deco=(key,x,y,rot=0)=>add(key,x,y,'D'+String(a.length+1).padStart(2,'0'),3,'',rot);
 add('gate',24,32,'A01',0);
 Object.assign(a[0],{lock:true,source:3});
 if(n===3){
  add('column',22,19,'P01',0);add('column',39,19,'P02',0);
  add('pot',9,38,'A03',0);add('chest',19,32,'A05',0,'门左的箱子');
  add('science',19,25,'A11',0);add('alchemy',13,29,'A12',0,'设备类型待核');
  add('tent',40,26,'A10',0);add('phone',46,36,'A08',0);return a;
 }
 add('store',49,10,'A02',0);
 add('phone',50,34,'A08',0);
 add('column',24,22,'P01',0);add('column',37,22,'P02',0);
 add('pot',2,n===1?21:18,'A03',0,'主锅');add('chest',2,10,'A05',0,'厨房杂物');
 add('tent',3,59,'A10',0,'靠近横路');
 add('rack',1,34,'A06',1);add('cage',10,34,'A07',1);
 add('science',49,57,'A11',0);add('alchemy',57,56,'A12',2);
 if(n!==2){
  add('pot',10,n===1?21:18,'A04',1,'第二口锅');
  add('icebox',10,n===1?8:9,'K01',2);
  add('wardrobe',1,41,'L01',2);
  add('weapon',49,42,'L02',2);
  add('chest',50,68,'W01',1,'制作零件');
  add('chest',58,68,'W02',2,'木石');
  deco('lamp',24,58);deco('lamp',37,58);
  if(n===0){deco('flower',24,15);deco('flower',37,15)}
  if(n===1){
   add('pot',2,15,'K02',2,'第三口锅');add('pot',10,15,'K03',2,'第四口锅');
   add('rack',9,41,'K04',2);add('mill',56,40,'W03',2);
   add('chest',53,64,'W04',2,'成品');add('chest',58,64,'W05',2,'矿石');
   add('compost',25,9,'F01',2);
   add('bed',31,8,'F02',2);
   deco('shrub',24,65);deco('shrub',35,65);
   deco('lamp',15,47);deco('lamp',46,47);
   deco('flower',15,34);deco('flower',46,34);

  }else{
   deco('flower',15,44);deco('flower',46,44);
   deco('flower',24,65);deco('flower',37,65);
   deco('lamp',15,33);deco('lamp',46,33);
   deco('tree',9,41);deco('tree',57,41);
   deco('fence',0,70);deco('fence',8,70);
  }
 }else{
  add('gramophone',54,42,'M01',2);
  add('bench',24,12,'M02',2);add('bench',32,12,'M03',2);
  add('wardrobe',1,41,'L01',2);
  deco('carpet',28,16);
  for(const x of [24,37])for(const y of [8,18,34,44,57,67])deco('flower',y===34||y===44?(x===24?15:46):x,y);
  for(const x of [24,37])for(const y of [39,62])deco('lamp',y===39?(x===24?15:46):x,y);
  for(const x of [1,9])deco('fence',x-1,70);
  deco('tree',9,9);deco('tree',9,41);deco('tree',57,65);
  deco('bench',48,65);deco('lamp',60,41);
  deco('shrub',10,17);deco('flower',49,43);
 }
 const rails=a.filter(m=>m.key==='fence');
 if(rails.length===2){rails[0].w=rails[1].w=6;rails[1].x=10}
 return a;
}
function seed(z,n=0){
 if(z===0)return yard(n);
 const r=regions[z],a=[];
 for(const m of items.filter(m=>m.z===z)){
   const k=map[m.key]||m.key;
   const many=['grass','twig','berry','flower','fence'].includes(m.key);
   const count=many?m.w:1;
   for(let i=0;i<count;i++){
     const q=create(k,(m.x-r.x)*8+i*8,(m.y-r.y)*8,m.id+(many?'-'+(i+1):''),m.type==='mark'?0:m.type==='green'?3:2,m.key==='chest'?m.name:m.name===catalog[k].name?'':m.name);
     q.w=Math.min(q.w,(many?1:m.w)*8);q.h=Math.min(q.h,m.h*8);
     q.x+=Math.floor(((many?1:m.w)*8-q.w)/2);q.y+=Math.floor((m.h*8-q.h)/2);a.push(q)
   }
 }
 return a
}
function intersects(a,b){return a.x<b.x+b.w-1e-6&&b.x<a.x+a.w-1e-6&&a.y<b.y+b.h-1e-6&&b.y<a.y+a.h-1e-6}
function visit(z,m,fn){
 const r=regions[z];
 for(let y=Math.floor(m.y/8);y<Math.ceil((m.y+m.h-1e-6)/8);y++)
 for(let x=Math.floor(m.x/8);x<Math.ceil((m.x+m.w-1e-6)/8);x++){
  if(fn(x+r.x,y+r.y))return true
 }
 return false
}
function invalid(z,m,a){
 const r=regions[z];
 if(![m.x,m.y,m.w,m.h].every(Number.isFinite)||m.x<0||m.y<0||m.w<=0||m.h<=0||m.x+m.w>r.w*8+1e-6||m.y+m.h>r.h*8+1e-6)return '超出分区边缘';
 if(visit(z,m,(x,y)=>cells[y][x]!==z))return '超出本区地形轮廓';
 if(z===3&&m.key!=='carpet'&&visit(z,m,(x,y)=>x===23&&y===28))return 'X29 是侧台唯一陆路，请保持通畅';
 const conflict=a.find(o=>o.id!==m.id&&(m.key==='carpet')===(o.key==='carpet')&&intersects(o,m));
 return conflict?'与'+catalog[conflict.key].name+' '+conflict.id+' 重叠':''
}
const lanes=[[0,26,64,4],[0,50,64,4],[18,8,4,64],[42,8,4,64],[29,48,6,24]];
function road(z,m){
 if(m.key==='carpet')return false;
 if(z!==0)return visit(z,m,(x,y)=>paths.has(y*W+x));
 return lanes.some(([x,y,w,h])=>intersects(m,{x,y,w,h}))
}
function hasFront(m){
 return !['tree','sapling','flower','column','lamp','carpet','fence','ice','rocks','ruin','grass','pond','spring'].includes(m.key)
}
function access(m){
 const {x,y,w,h}=m;
 return [{x,y:y+h,w,h:2},{x:x-2,y,w:2,h},{x,y:y-2,w,h:2},{x:x+w,y,w:2,h}][m.rot]
}
function nearest(z,m,a,tx,ty,avoid=true){
 const r=regions[z];let best=null,min=Infinity;
 for(let y=0;y<=r.h*8-m.h+1e-7;y++)for(let x=0;x<=r.w*8-m.w+1e-7;x++){
   const d=(x-tx)**2+(y-ty)**2;if(d>=min)continue;
   const p={...m,x,y};if(avoid&&road(z,p)||invalid(z,p,a))continue;
   best=p;min=d
 }
 return best
}
const col=i=>i<26?String.fromCharCode(65+i):'A'+String.fromCharCode(65+i-26);
function loc(z,m,world=false){
 const r=regions[z], x=world?r.x:0,y=world?r.y:0;
 const at=(a,b)=>col(x+Math.floor(a/8))+(y+Math.floor(b/8)+1);
 const start=at(m.x,m.y),end=at(m.x+m.w-1e-6,m.y+m.h-1e-6);
 return start===end?start:start+'–'+end
}
const dec=x=>String(+x.toFixed(3)),dims=m=>dec(m.w/8)+' × '+dec(m.h/8);
return {lanes,catalog,groups,plans,stages,create,seed,invalid,hasFront,access,road,nearest,col,loc,dims,dec,intersects};
})();
