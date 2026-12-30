// Illustrated plan in the same projection as the survey. Coordinates are cell centres.
window.GardenView=(()=>{
'use strict';
const {W,H,cells,regions,paths}=window.BayPlan;
const {seed,catalog,intersects}=window.BayStudio;
const {floor,floors}=window.BayDrawing;
const {get,px,py,vw,vh,unit,code,blocks}=window.BayAtlas;
const scope=regions.map(r=>({list:seed(r.i,4),paint:{}}));
const ink='#183f39',light='#fff7db';
const flat=scope.flatMap(({list},z)=>list.map(m=>({...m,z,cx:(regions[z].x+(m.x+m.w/2)/8)*30,cy:(regions[z].y+(m.y+m.h/2)/8)*30}))).sort((a,b)=>a.cy-b.cy);
function layerAt(x,y,docs=scope){
 const z=get(x,y),r=regions[z];
 return z<0?'':floor(z,x-r.x,y-r.y,docs[z].paint)
}
const tours=[
 {name:'全岛',h:'两条横路，一个开阔的门庭',t:'第 19 行串起菜园、厨房、仓库和工坊。第 22 行留给回家卸货和出门整备。蓝白地板只铺两组四宫格，高树沿外围排。',route:[],stops:[]},
 {name:'收菜做饭',h:'五块田，共用一条采收道',t:'从门前左转去厨房，沿第 19 行走到 H 列。第 17 行把三块北田和两块南田隔开，田边留出取水和放农具的位置。',route:[[19,22],[18,22],[18,19],[16,19],[8,19],[8,17],[12,17]],stops:[[19,22,'门前'],[16,19,'西厨'],[8,17,'田口'],[12,17,'采收道']]},
 {name:'卸货加工',h:'常用材料留在仓库这一侧',t:'G6 的普通木箱收临时战利品。沿仓库前的横路往东，把需要加工的材料放到 AC20 附近。路上的箱子按用途分开。',route:[[20,22],[22,22],[21,22],[21,19],[22,19],[27,19],[29,19],[32,19]],stops:[[22,22,'卸货'],[22,19,'仓库'],[29,19,'加工'],[32,19,'工坊']]},
 {name:'南岸夜游',h:'沿三对灯走，尽头是听音庭',t:'从第 25 行东转，到 AA 列沿木廊南行。第 29 行往西可到侧台，主路继续向南，在第 37 行依次经过听音庭与遗迹方台。',route:[[20,22],[20,25],[27,25],[27,29],[24,29],[27,29],[27,37],[23,37],[19,37]],stops:[[20,22,'门前'],[27,25,'转角'],[24,29,'窄口'],[23,37,'听音庭'],[19,37,'方台']]}
];
const fix=n=>+n.toFixed(1);
const grp=(s,t)=>'<g transform="'+t+'">'+s+'</g>';
const line=(d,s,w,f='none',a='')=>'<path d="'+d+'" stroke="'+s+'" stroke-width="'+w+'" fill="'+f+'" stroke-linecap="round" stroke-linejoin="round" '+a+'/>';
const rect=(x,y,w,h,f,r=0,a='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" '+a+'/>';
const dot=(x,y,r,c,a='')=>'<circle cx="'+fix(x)+'" cy="'+fix(y)+'" r="'+fix(r)+'" fill="'+c+'" '+a+'/>';
const text=(x,y,v,n,c=ink,w=600,extra='')=>'<text text-anchor="middle" x="'+x+'" y="'+y+'" font-size="'+n+'" fill="'+c+'" font-weight="'+w+'" '+extra+'>'+v+'</text>';
const use=(k,x,y,w,h)=>'<use xlink:href="#'+k+'" x="'+fix(x-w/2)+'" y="'+fix(y-h/2)+'" width="'+fix(w)+'" height="'+fix(h)+'"/>';
const herb=window.GroveArt;
const defs=window.BaySymbols.replaceAll('bay-','isle-')+window.BayArt.replaceAll('fit-','pinefit-')+
 '<defs>'+Object.entries(herb).map(([k,v])=>'<symbol id="grove-'+k+'" viewBox="0 0 100 100">'+v+'</symbol>').join('')+
 '<linearGradient id="b-water" x1="18%" x2="76%" y1="0%" y2="100%"><stop stop-color="#dfede1"/><stop offset=".35" stop-color="#acd9d3"/><stop offset=".75" stop-color="#8bc7c2"/><stop offset="1" stop-color="#aad3c4"/></linearGradient>'+
 '<radialGradient id="b-glow"><stop stop-color="#fff8b2" stop-opacity=".91"/><stop offset=".22" stop-color="#ffcd61" stop-opacity=".71"/><stop offset=".62" stop-color="#ffad40" stop-opacity=".31"/><stop offset="1" stop-color="#ff9e4a" stop-opacity="0"/></radialGradient>'+
 '<radialGradient id="b-ice"><stop stop-color="#d8ffff" stop-opacity=".98"/><stop offset=".47" stop-color="#53f2ed" stop-opacity=".48"/><stop offset="1" stop-color="#8feaf2" stop-opacity="0"/></radialGradient>'+
 '<linearGradient id="b-night" x1="10%" y1="0%" x2="80%" y2="100%"><stop stop-color="#152441" stop-opacity=".72"/><stop offset=".55" stop-color="#0c2148" stop-opacity=".53"/><stop offset="1" stop-color="#051435" stop-opacity=".76"/></linearGradient>'+
 '<pattern id="b-wave" width="127" height="85" patternUnits="userSpaceOnUse">'+line('M7 14q6 4 12 0t12 0M86 54q6 4 12 0t12 0M32 71h9m-1 4h14M67 26h15','#fffff3',1.8,'none','opacity=".46"')+'</pattern>'+
 '<pattern id="b-lawn" width="66" height="66" patternUnits="userSpaceOnUse">'+line('M10 5l2 3 1-5m40 42 1 3 2-4M25 39l3 3v-5','#507443',1.5,'none','opacity=".36"')+dot(43,19,1.8,'#fffad3')+dot(39,17,1,'#fffad3')+dot(6,52,1,'#739554')+'</pattern>'+
 '<pattern id="b-check" width="15" height="15" patternUnits="userSpaceOnUse">'+rect(0,0,15,15,'#fdf8e4')+line('M7.5 0L15 7.5 7.5 15 0 7.5Z','#4d8493',.7,'#79afc1')+'</pattern>'+
 '<pattern id="b-wood" width="30" height="30" patternUnits="userSpaceOnUse">'+rect(0,0,30,30,'#d89957')+line('M0 1H30M0 10H30M0 20H30M1 0V30','#8b5a36',1.6)+line('M3 3H27M3 12H27M3 22H27','#ffcf83',1)+'</pattern>'+
 '<pattern id="b-stone" width="30" height="30" patternUnits="userSpaceOnUse">'+rect(0,0,30,30,'#d9d9c7')+line('M0 0H30V30M0 15H30M15 15V30M7 0V15','#9eaa97',1.2)+'</pattern>'+
 '<pattern id="b-road" width="30" height="30" patternUnits="userSpaceOnUse">'+rect(0,0,30,30,'#f0d8a1')+line('M0 0H30V30M0 15H30M15 15V30M7 0V15','#d3b280',.95)+line('M2 2H27M2 17H27','#ffedbd',1.3)+'</pattern></defs>';
function contour(){
 const links=new Map();
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(get(x,y)>=0){
   const link=(a,b,u,v)=>links.set(a+','+b,[u,v]);
   if(get(x,y-1)<0)link(x,y,x+1,y);
   if(get(x+1,y)<0)link(x+1,y,x+1,y+1);
   if(get(x,y+1)<0)link(x+1,y+1,x,y+1);
   if(get(x-1,y)<0)link(x,y+1,x,y);
 }
 let d='';
 while(links.size){
    const start=links.keys().next().value;let k=start;
    const pts=[];
    do{const p=links.get(k);if(!p)throw Error('Open shoreline');
      links.delete(k);pts.push(p.map(x=>x*30));k=p.join(',')
    }while(k!==start);
    const n=pts.length;
    const mid=(a,b)=>(a[0]+b[0])/2+' '+(a[1]+b[1])/2;
    d+='M'+mid(pts[n-1],pts[0]);
    pts.forEach(([a,b],i)=>{const [c,e]=pts[(i+1)%n], [u,v]=pts[(i+n-1)%n];
      if(c!==u&&v!==e)d+='L'+(a+(u-a)*.22)+' '+(b+(v-b)*.22)+'Q'+a+' '+b+' '+(a+(c-a)*.22)+' '+(b+(e-b)*.22);
      d+='L'+mid([a,b],[c,e])
    });d+='Z'
 }
 return d
}
const shore=contour();
const palette=['#c1d48c','#b1cf7c','#e3c573','#c2c886','#b5bf91','#95c594'];
function grounds(){
 let v='<defs><clipPath id="b-shore"><path d="'+shore+'"/></clipPath></defs>';
 v+=line(shore,'#eaefd7',37,'none','opacity=".45"')+line(shore,'#7ebbb4',26)+line(shore,'#e6f4dc',19)+line(shore,'#76b3ad',13);
 v+=grp(line(shore,'#345e4b',5,'#846e42'),'translate(1 7)')+grp(line(shore,'#bf9052',4,'#dfb161'),'translate(0 4)');
 let bg='',pave='',park='';
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const z=get(x,y);if(z<0)continue;
   const u=x*30,v=y*30;
   bg+=rect(u-.5,v-.5,31,31,palette[z]);
   const f=layerAt(x,y);
   if(f!=='grass')pave+=rect(u,v,30.25,30.25,'url(#b-'+f+')');
 }
 const meadow=(x,y,w,h,c,o)=>'<ellipse cx="'+x*30+'" cy="'+y*30+'" rx="'+w*30+'" ry="'+h*30+'" fill="'+c+'" opacity="'+o+'"/>';
 for(const point of [[6,6,7,4,'#77a876',.5],[8,14,5,6,'#7eb773',.6],[15,8,6,2.5,'#92b362',.5],[12,19,4,4.5,'#e0de91',.75],[20,18,4,7,'#f3dd91',.4],[28,10,5,5,'#eed085',.8],[32,20,7,6,'#e99f54',.5],[26,16,5,4,'#dec888',.6],[19,28,5,5,'#a0bd7b',.8],[32,29,3,5,'#a4c4aa',.9],[23,36,6,2.7,'#d4cfab',.65],[11,35,3,5,'#78ab84',.8]])park+=meadow(...point);
 park+=rect(0,0,1140,1260,'url(#b-lawn)');
 const apron=(x,y,w,h,c,ed)=>rect((x-1)*30+2,(y-1)*30+2,w*30-4,h*30-4,c,8,'stroke="'+ed+'" stroke-width="1.4" opacity=".74"');
 park+=apron(10,16,3,1,'#926639','#86613a')+apron(10,18,2,1,'#926639','#86613a')+apron(16,17,2,2,'#efd5a4','#a47d50')+apron(22,17,2,2,'#ecd39c','#a47d50')+apron(22,23,2,2,'#e9d098','#a47d50')+apron(28,20,6,1,'#e9d098','#a47d50')+apron(22,36,3,3,'#d1d6c1','#688878')+apron(17,27,3,2,'#d9b57b','#925f39');
 v+='<g clip-path="url(#b-shore)">'+bg+park+pave+'</g>'+line(shore,'#446747',2.6);
 return v
}

function renderItem(m){
 const {key:k,cx:x,cy:y}=m;
 const v=m.variant||({tree:m.id==='C10'?'autumn':'pine',bed:'garden',shrub:'bush',flower:'bloom',hive:'beehive',sapling:'seedling',post:'pavilion',workshop:'mill',pond:'pond',gate:'gate'})[k]||k;
 const id=herb[v]?'grove-'+v:(catalog[k].custom?'pinefit-':'isle-')+k;
 const [w,h,dy]=({gate:[66,66,-3],store:[54,53,-4],post:[89,80,-10],workshop:[86,78,-9],shop:[60,59,-6],bus:[87,61,-4],pen:[84,58,-3],ice:[55,55,0],spring:[86,84,0],ruin:[55,58,-4],tree:[42,44,-9],lamp:[22,26,-4],flower:[20,20,0],pond:[58,58,-2],rocks:[56,55,-2],bench:[29,25,-1],shrub:[29,28,-2],hive:[27,30,-4],bed:[30,30,0],sapling:[24,26,-3],grass:[23,23,-1],fence:[31,24,-1],column:[18,20,-4],chest:[21,16,-1],mill:[29,30,-2]})[k]||[Math.max(23,m.w*3.9),Math.max(23,m.h*3.9),-2];
 let s='';
 if(k==='spring'){
   const steam=line('M-20 -20C-33 -35 -9 -36 -20 -52M0 -23C-11 -39 17 -41 0 -59M20 -18C10 -34 32 -38 20 -51','#396f71',5.3)+line('M-20 -20C-33 -35 -9 -36 -20 -52M0 -23C-11 -39 17 -41 0 -59M20 -18C10 -34 32 -38 20 -51','#fffbe4',3.7);
   return use('grove-pond',x,y+6,88,88)+grp(steam,'translate('+x+' '+y+')')
 }
 if(k==='rocks')return use('grove-rock',x+3,y-9,59,59)+use('grove-rock',x-18,y+11,28,28);
 if(k==='ice')return grp('<ellipse rx="27" ry="17" cy="8" fill="#75aeb5" stroke="#3f666c" stroke-width="2"/>'+line('M-24 10L-16 -16 -8 -11 -3 -30 6 -26 11 -12 21 -17 24 10 6 19Z','#316579',2,'#98d7df')+line('M-24 9L-16 -16 -12 3 -7 -9 -4 -28 1 -2 6 -25 10 -7 20 -16 14 9 -3 14Z','white',1.4,'#d0f2f5')+line('M-11 5l6 7 21 -3M-19 9l9 3','#4b9eb2',1.5),'translate('+x+' '+y+')');
 if(k==='ruin')return use('grove-rock',x+16,y+5,35,35)+use('isle-ruin',x-4,y-4,57,56)+use('grove-bluebloom',x-17,y+13,21,21);
 if(m.id==='C10'||m.id==='F04'){
   for(const dx of [-.55,0,.55])s+=use(id,x+w*dx,y+dy+(dx?0:-10),33,39);
 }else{
   const d=m.z?1:k==='pot'||k==='chest'?.75:k==='lamp'||k==='flower'?.8:1;
   if(!herb[v])s+='<ellipse cx="'+fix(x+1)+'" cy="'+fix(y+h*d*.37)+'" rx="'+fix(w*.43*d)+'" ry="'+fix(h*.13*d)+'" fill="#344536" opacity=".24"/>';
   s+=use(id,x,y+dy,w*d,h*d)
 }
 return s
}
// Scattered flecks, moss and surf are illustration textures, not construction entries.
function littoral(){
 const rand=rnd();let moss='',sea='',dust='';
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const side=get(x,y);if(side<0)continue;
   const cx=x*30+15,cy=y*30+15;
   if(layerAt(x,y)==='grass'){
     const q=rand();
     dust+=dot(cx+rand()*18-9,cy+rand()*18-9,rand()*9+6,q>.5?'#faf4a7':'#4e702c','opacity=".09"');
     if(q>.7){
       const dx=cx+rand()*16-8,dy=cy+rand()*16-8;
       dust+=dot(dx-3,dy,1.7,'#fff8c2')+dot(dx,dy+2,1.35,'#fffce1')+dot(dx+2,dy-3,1.25,'#fff9c6');
     }
   }
   for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
     if(get(x+u,y+v)>=0)continue;
     if(get(x+u*2,y+v*2)<0&&rand()>.49){
       const a=fix(cx+u*(27+rand()*10)),b=fix(cy+v*(29+rand()*8));
       sea+=line('M'+(a-7)+' '+b+'q4 3 8 0t9 0','#f6ffe2',1.9,'none','opacity=".85"')+dot(a+8,b+5,1.3,'#edffe1');
       if(rand()<.3)sea+='<ellipse cx="'+a+'" cy="'+(b-3)+'" rx="6" ry="3.1" fill="#63a897" stroke="#417865" stroke-width="1.1"/>'+dot(a-2,b-6,2.7,'#fff2cf')
     }
     if(layerAt(x,y)!=='grass')continue;
     for(let i=-1;i<=1;i++){
        const offset=9*i,a=cx+u*10+v*offset,b=cy+v*10+u*offset;
        if(rand()>.18)moss+=dot(a,b,rand()*3+2,rand()>.4?'#4b7f47':'#ecec93','opacity=".42"');
     }
   }
 }
 return sea+'<g clip-path="url(#b-shore)">'+dust+moss+'</g>'
}
const outline=grounds()+littoral();
const still=flat.map(renderItem).join('');
function lightLayer(night){
 let glow='',lamps='';
 for(const m of flat){
   const x=m.cx,y=m.cy-8;
   if(m.key==='gate'||m.key==='spring'){
     if(night)glow+=dot(x,y,70,'url(#b-ice)','opacity=".8"');
   }else if(['workshop','post','store','tent','shop','bus','mill'].includes(m.key)){
     if(night)glow+=dot(x,m.cy+6,26,'url(#b-glow)')+dot(x-5,m.cy,2.4,'#ffe49a')
   }else if(m.key==='lamp'){
     glow+=dot(x,y,night?46:16,'url(#b-glow)',night?'':'opacity=".6"');
     lamps+=dot(x,y,night?3.4:2.2,'#fffac6');
     if(night)lamps+=line('M'+fix(x-7)+' '+fix(y)+'h14m-7 -7v14','#ffebaf',1.6);
   }
 }
 return (night?rect(-px,-py,vw,vh,'url(#b-night)'):'')+glow+lamps
}
function rnd(){let n=1025;return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)}
function background(night){
 const random=rnd();
 let s=rect(-px,-py,vw,vh,'url(#b-water)')+rect(-px,-py,vw,vh,'url(#b-wave)');
 for(let j=0;j<410;j++){
   const x=fix(random()*1190-25),y=fix(random()*1190+25),l=fix(3+random()*11);
   s+=line('M'+x+' '+y+'h'+l,j%3?'#4a9d9e':'#fffdf1',1.7,'none','opacity="'+(j%3?'.18':'.56')+'"')
 }
 for(let [x,y,sz] of [[50,169,.7],[95,143,.52],[139,117,.82],[330,849,.54],[345,822,.41],[1091,1031,.84],[1051,1048,.64]]){
   s+=grp(line('M-15 3Q-8-3 0 5Q6-6 14-3',night?light:'#355d5a',2.8),'translate('+x+' '+y+') scale('+sz+')')
 }
 return s
}
function finish(night,labels){
 const fg=night?'#fff0cb':'#173f39',secondary=night?'#cbe6d3':'#2d645b';
 const title=night?'松灯湾 · 灯火夜游':'松灯湾 · 双廊花庭';
 let a=text(570,38,title,48,fg,800,'font-family="Noto Serif CJK SC,Songti SC,serif" letter-spacing="5"')+text(570,79,night?'南 廊 木 道    /    石 岸 听 音':'西 畔 菜 园    /    东 岸 秋 林',20,secondary,600,'letter-spacing="4"');
 for(const t of [0,1]){
   const dash=line('M227 23H334m-72 6h49',secondary,1.4)+line('M324 23l11-6 11 6-11 6Z',secondary,1,secondary);
   a+=t?grp(dash,'translate(1140 0) scale(-1 1)'):dash
 }
 if(night){
    for(let [x,y,sz] of [[105,117,5],[145,83,2],[54,726,4],[1074,189,3],[1089,345,5],[180,1048,3],[711,117,4],[837,67,2],[147,844,4],[61,1117,4],[1114,782,5],[254,1166,4],[1022,1032,2],[160,53,3],[1072,61,4]]){
      a+=grp(line('M0 -8Q0 0 6 0Q0 0 0 8Q0 0 -6 0Q0 0 0 -8',light,1,light),'translate('+x+' '+y+') scale('+sz*.25+')')
    }
 }
 const compass=dot(0,0,42,'none','stroke="'+fg+'" stroke-width="1.3"')+dot(0,0,34,'none','stroke="'+fg+'" opacity=".6" stroke-width="1.4" stroke-dasharray="1 5"')+line('M0 -56L10 -8 44 0 10 8 0 44 -10 8 -44 0 -10 -8Z',fg,1.5,light)+line('M0 -56L10 -8 0 0 0 44 -10 8 0 0 -44 0 -10 -8 0 0 44 0 10 8 0 0Z',ink,1,ink)+dot(0,0,4,'#c89753')+text(0,-67,'N',20,fg);
 a+=grp(compass,'translate(1074 1157)');
 if(labels){
   const plaque=(x,y,name,to,sz=22)=>{
     const w=name.length*sz+25;
     return line('M'+x+' '+y+'L'+to.join(' '),fg,1.8)+dot(...to,4.6,fg,'stroke="#f5d48d" stroke-width="1.8"')+rect(x-w/2,y-22,w,43,ink,7,'stroke="#efd39b" stroke-width="1.8"')+text(x,y+7,name,sz,light,700)
   };
   a+=plaque(570,380,'归家小院',[570,442],25)+plaque(43,391,'池畔菜园',[122,402])+plaque(1102,472,'驿站与秋林',[1015,478])+plaque(969,750,'南廊广场',[867,775])+plaque(655,1208,'石岸听音庭',[675,1166])+plaque(139,947,'温泉松林',[239,934]);
 }
 a+=text(570,1260,'家园之门  S20–T21    ·    14 级地形    /    38 × 42    ·    827 格',22,fg,650)+text(570,1290,'地形参考十七里《家园地图》    /    景物和水色为设计示意，尺寸见网格施工图',16,secondary,500);
 return a
}
function trail(i){
 const t=tours[i];
 if(!t.route.length)return '';
 const d=t.route.map(([x,y],j)=>(j?'L':'M')+(x*unit-15)+' '+(y*unit-15)).join('');
 let p=line(d,light,11)+line(d,'#b6411e',6.5);
 t.stops.forEach(([u,v],j)=>{const x=u*unit-15,y=v*unit-15;p+=dot(x,y,17,'#99351b','stroke="'+light+'" stroke-width="3"')+text(x,y+7,j+1,21,light,700)});
 return p
}
const backdrops=[];
function art(night=false,labels=true,tour=0,grid=false){
 const key=+night;
 if(!backdrops[key])backdrops[key]=background(night)+outline+still+lightLayer(night);
 const guides=grid?'<defs><pattern id="pl-grid" width="30" height="30" patternUnits="userSpaceOnUse">'+line('M0 30V0H30',night?light:ink,2,'none','opacity=".55"')+'</pattern></defs>'+rect(0,0,1140,1260,'url(#pl-grid)',0,'clip-path="url(#b-shore)"'):'';
 return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 '+vw+' '+vh+'" font-family="Noto Sans CJK SC, Microsoft YaHei, sans-serif" role="img" aria-label="松灯湾双廊花庭'+(night?'灯火夜景':'日景总图')+'">'+defs+grp(backdrops[key]+guides+finish(night,labels)+trail(tour),'translate('+px+' '+py+')')+'</svg>'
}
function placementCSV(){
 const {loc,stages,hasFront,dec}=window.BayStudio;
 const lines=[['分区','编号','名称','说明','安排','全图坐标','区内坐标','起点向右小格','起点向下小格','宽（小格）','深（小格）','宽（大格）','深（大格）','建议操作面','共边地块','铺地（起点）']];
 for(let z=0;z<6;z++)for(const m of [...scope[z].list].sort((a,b)=>a.stage-b.stage||a.y-b.y||a.x-b.x)){
    const x=regions[z].x+Math.floor(m.x/8),y=regions[z].y+Math.floor(m.y/8);
    const info=m.stage?stages[m.stage]:(z?'原地貌或设施待核':'沿用或待核');
    lines.push([regions[z].name,m.id,catalog[m.key].name,m.note,info,loc(z,m,true),loc(z,m),m.x%8,m.y%8,m.w,m.h,dec(m.w/8),dec(m.h/8),hasFront(m)?['下','左','上','右'][m.rot]:'',window.BayAtlas.names[blocks[y][x]],floors[layerAt(x,y)]])
 }
 return '\ufeff'+lines.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
}
return {art,layerAt,scope,tours,flat,placementCSV}
})();

