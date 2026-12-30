(() => {
'use strict';
const {W,H,regions,items:original,cells,paths}=window.BayPlan;
const $=id=>document.getElementById('g-'+id), storeKey='songdeng-grid-14-v1';
const all={name:'全景总图',x:0,y:0,w:W,h:H,i:-1};
const col=n=>n<26?String.fromCharCode(65+n):'A'+String.fromCharCode(65+n-26);
const addr=(x,y)=>col(x)+(y+1);
function range(m,r=all){
 const a=addr(m.x-r.x,m.y-r.y), b=addr(m.x+m.w-1-r.x,m.y+m.h-1-r.y);
 return a===b?a:a+'–'+b;
}
function parseCell(s){
 const value=String(s).trim().toUpperCase();
 const pair=value.match(/^(\d{1,2})\s*[,，]\s*(\d{1,2})$/);
 const m=value.match(/^([A-Z]|A[A-Z])(\d{1,2})$/);
 if(!pair&&!m)return null;
 const x=pair?+pair[1]-1:m[1].charCodeAt(m[1].length-1)-65+(m[1].length-1)*26;
 const y=+(pair?pair[2]:m[2])-1;
 return x>=0&&x<W&&y>=0&&y<H?[x,y]:null;
}
const offset=(m,gate)=>{
 const x=m.x-gate.x,y=m.y-gate.y;
 return (!x&&!y)?'量距原点':[x?(x<0?'左':'右')+Math.abs(x)+' 格':'',y?(y<0?'上':'下')+Math.abs(y)+' 格':''].filter(Boolean).join('，');
};
const measure=m=>m.id==='A01'?'门区 2 × 2 格':m.key==='empty'?'无需底座':m.kind?m.mw+' × '+m.mh+' · '+(m.kind===1?'个人实测':'截图估测'):'待核实';
function validate(m,list){
 const {x,y,w,h,mw,mh}=m;
 if(m.id==='A01'&&(x!==18||y!==19||w!==2||h!==2))return '家园之门是图纸定位基准，预留范围固定为 S20–T21。';
 if(![x,y,w,h].every(Number.isInteger)||x<0||y<0||w<1||h<1||x+w>W||y+h>H)return '请检查尺寸，预留范围需要在图框以内。';
 if(![0,1,2].includes(m.kind)||(m.kind&&(!Number.isFinite(mw)||!Number.isFinite(mh)||mw<=0||mh<=0)))return '请补全底座宽、深。';
 if(m.kind&&(mw>w||mh>h))return '底座超出预留框，请扩大预留或换一个位置。';
 for(let b=y;b<y+h;b++)for(let a=x;a<x+w;a++){
   if(cells[b][a]<0)return addr(a,b)+' 在地形轮廓之外。';
   if(a===23&&b===28)return 'X29 是侧台唯一的连接格，请保留通道。';
   if(cells[b][a]!==m.z)return addr(a,b)+' 超出本区设计范围。';
   if(paths.has(b*W+a))return addr(a,b)+' 已留作通道，请换个位置。';
   const other=list.find(k=>k.id!==m.id&&a>=k.x&&b>=k.y&&a<k.x+k.w&&b<k.y+k.h);
   if(other)return addr(a,b)+' 与「'+other.name+'」重叠。';
 }
 return '';
}
const fields=['x','y','w','h','kind','mw','mh'];
const pack=m=>fields.map(f=>m[f]);
// Only read legacy entries. Keep the old version untouched so it can be restored.
const previousDefaults=Object.fromEntries(original.map(m=>[m.id,[m.prevX,m.prevY,m.w,m.h]]));
function migrate(previous){
 const proposed=new Map(),failed=new Set();
 for(const ref of original){
  const old=previousDefaults[ref.id], record=previous[ref.id];
  if(!old||!Array.isArray(record)||ref.key==='empty')continue;
  const [x,y,w,h,kind,mw,mh]=record;
  if(!kind&&old.every((v,i)=>record[i]===v))continue;
  const m={...ref,x:ref.x+x-old[0],y:ref.y+y-old[1],w:w===old[2]?ref.w:w,h:h===old[3]?ref.h:h,kind,mw,mh};
  if(validate(m,[])){failed.add(m.id);continue}
  proposed.set(m.id,m)
 }
 // Validate swaps together. Re-check after fallback positions are restored.
 let moved=[];
 for(;;){
   moved=original.map(m=>proposed.get(m.id)||{...m});
   const conflicts=moved.filter(m=>proposed.has(m.id)&&validate(m,moved));
   if(!conflicts.length)break;
   for(const m of conflicts){proposed.delete(m.id);failed.add(m.id)}
 }
 const kept=proposed.size;
 for(const m of moved)if(failed.has(m.id)){
   const [,,,,kind,mw,mh]=previous[m.id];
   const t={...m,kind,mw,mh};
   if(kind&&!validate(t,moved))Object.assign(m,t);
 }
 return {moved,kept,failed:[...failed]};
}
let list=original.map(m=>({...m}));
let migration='';
try{
 const data=JSON.parse(localStorage.getItem(storeKey));
 if(data){
  const candidate=original.map(m=>{const item={...m};if(Array.isArray(data[m.id]))fields.forEach((f,i)=>item[f]=data[m.id][i]);return item});
  if(candidate.every(m=>!validate(m,candidate)))list=candidate;
  else migration='此版记录与图框不符，当前显示默认方案。';
 }else{
  const previous=JSON.parse(localStorage.getItem('songdeng-grid-1'));
  if(previous){
   const {moved,kept,failed}=migrate(previous);
   list=moved;
   if(kept||failed.length)migration='旧版记录已保留，沿用 '+kept+' 项调整。'+(failed.length?'请在新图上复核 '+failed.join('、')+'。':'')
  }
 }
}catch{migration='本次未读取到已保存的图纸。'}
if(migration)$('save').textContent=migration;

const history=[];
function save(){
 $('undo').disabled=!history.length;
 try{localStorage.setItem(storeKey,JSON.stringify(Object.fromEntries(list.map(m=>[m.id,pack(m)]))))}
 catch{$('save').textContent='浏览器未允许保存。关闭前请导出清单。'}
}
let scope=0,selected=list[0],zoom=1,fine=true;
const region=()=>scope===-1?all:regions[scope];
const visible=()=>list.filter(m=>scope===-1||m.z===scope);
const unit=100,pad=48;
const colors={build:['#f9e3bd','#a26835'],mark:['#c7ddd1','#3c7869'],green:['#dae8bd','#6f8b4d']};
const rect=(x,y,w,h,fill,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" '+extra+'/>';
const label=(x,y,msg,size,fill='#234d45',weight=600)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" font-weight="'+weight+'" fill="'+fill+'">'+msg+'</text>';
const art=(key,x,y,w,h)=>'<use xlink:href="#bay-'+key+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>';
function symbol(m,small,exporting){
 const w=m.w*unit,h=m.h*unit,chosen=m===selected&&!exporting;
 const [bg,edge]=colors[m.type],shade=chosen?'#fff2cb':bg;
 const stroke=chosen?'#ae4d15':edge;
 const font=m.name.length>4&&m.w===1?15:18;
 const inner=m.kind?rect((w-m.mw*unit)/2,(h-m.mh*unit)/2,m.mw*unit,m.mh*unit,'#2287751b','stroke="#126e67" stroke-width="3" stroke-dasharray="9 4"'):'';
 const name=m.name.replace('烹饪锅 ','锅').replace('幸存者','').replace('蠕虫巴士站','巴士站');
 const x=(m.x-region().x)*unit,y=(m.y-region().y)*unit;
 if(m.key==='empty'){
   const frame=rect(6,6,w-12,h-12,chosen?'#fff2cb':'none','pointer-events="all" rx="9" stroke="'+(chosen?stroke:'#587b5a')+'" stroke-width="'+(chosen?6:3)+'" stroke-dasharray="10 7"');
   const ink=chosen?'#913a10':'#395f43';
   const text=small?label(w/2,h/2+10,'留空',30,ink,700):label(w/2,h/2-7,range(m,regions[m.z]),m.w*m.h>1?15:19,ink)+label(w/2,h/2+23,'留空',22,ink,700);
   return '<g transform="translate('+x+' '+y+')" data-piece="'+m.id+'" class="g-piece" role="button" aria-label="'+range(m)+' 留空，可选普通木箱"><title>'+range(m)+' · 留空，可选普通木箱</title>'+frame+text+'</g>';
 }
 const box=rect(3,3,w-6,h-6,shade,'rx="9" stroke="'+stroke+'" stroke-width="'+(chosen?6:2.5)+'"');
 let icons='';
 if(['grass','twig','berry','flower','fence'].includes(m.key)&&m.w>1){
   for(let i=0;i<m.w;i++)icons+=art(m.key,i*100+21,9,58,58);
 }else if(m.key==='farm'&&!small){
   icons+=rect(w/2-28,h/2-41,56,56,'#b58352','rx="4"');
   for(let j=0;j<9;j++)icons+='<circle cx="'+(w/2-17+(j%3)*17)+'" cy="'+(h/2-30+Math.floor(j/3)*17)+'" r="5.7" fill="#f6dfa0" stroke="#63482e" stroke-width="2"/>';
 }else{
   const ih=Math.min(h-(small?16:m.h>1?68:42),w-16,small?190:140);
   icons=art(m.key,(w-ih)/2,(h-ih-(small?0:m.h>1?43:23))/2,ih,ih);
 }
 if(!small){
   if(exporting&&m.h===1)icons='<g transform="translate(0,10) translate('+w/2+' 0) scale(.82) translate('+(-w/2)+' 0)">'+icons+'</g>';
   const twoLines=m.h>1;
   icons+=label(w/2,h-(twoLines?35:13),name,font,chosen?'#913a10':'#253f33',700);
   if(m.h>1)icons+=label(w/2,h-12,m.w+' × '+m.h,16,'#526357',500);
   if(exporting&&m.h===1){
     icons='<g transform="translate(0,-11)">'+icons+'</g>'+label(w/2,h-6,m.w+' × '+m.h,12,'#33574b',600);
   }
 }
 return '<g transform="translate('+x+' '+y+')" data-piece="'+m.id+'" class="g-piece" role="button" aria-label="'+m.name+'，全图 '+range(m)+'，预留 '+m.w+' 乘 '+m.h+' 格"><title>'+m.name+' · '+range(m)+' · 预留 '+m.w+' × '+m.h+' 格</title>'+box+rect(5,5,w-10,h-10,'url(#bay-mesh)')+inner+icons+'</g>';
}
// Only the reference plan aligns the door with the four shaded cells.
let course=0;
const courseText={
 0:'第一排五格建议留草，家园之门位于 S20–T21。',
 1:'B1–F1 对应 Q16–U16，共 5 格。A1、G1、H1 在轮廓外。',
 2:'D2–E3 对应 S17–T18，保留蓝白棋盘上方四格。',
 4:'D4、E4 对应 S19、T19，保留双柱间横路。',
 5:'D5–E6 是家园之门，对应全图 S20–T21。',
 7:'D7、E7 对应 S22、T22。沿中轴向南，到第 25 行东折入南廊。'
};
function gateSelected(){return scope===0 && selected===list[0]}
function defaultGate(){return ['x','y','w','h'].every(k=>list[0][k]===original[0][k])}
function activeCourse(){return gateSelected() && defaultGate() ? course : 0}
function courseLayer(){
 if(scope!==0)return '';
 const stage=activeCourse();
 let s='<g pointer-events="none">';
 for(const [row,tag] of [[1,'留草'],[2,'已铺'],[3,'已铺'],[4,'横路'],[7,'横路']]){
   for(const col of (row===1?[1,2,3,4,5]:[3,4])){
     if(list.some(m=>m.z===0&&col+regions[0].x>=m.x&&col+regions[0].x<m.x+m.w&&row-1+regions[0].y>=m.y&&row-1+regions[0].y<m.y+m.h))continue;
     const x=col*unit,y=(row-1)*unit;
     const color=row===1?'#164b34':row===2||row===3?'#17465c':'#784723';
     s+=label(x+50,y+46,addr(col,row-1),28,color,700);
     s+=label(x+50,y+74,tag,20,color,600);
   }
 }
 if(stage){
   const deep=stage===2||stage===5?2:1;
   s+=rect(stage===1?103:303,(stage-1)*unit+3,stage===1?494:194,deep*unit-6,'none','stroke="#bc5318" stroke-width="7" rx="8"');
 }
 return s+'</g>';
}
function drawing(exporting=false){
 const r=region(),w=r.w*unit,h=r.h*unit,small=!exporting&&r.w/zoom>15;
 const ww=w+2*pad,hh=h+2*pad,band=exporting?Math.max(94,ww*.046):0;
 const labels=exporting?label(ww/2,band*.38,'松灯湾   /   '+r.name+'   ·   施工预留图',band*.31,'#174e42',700)+
 label(ww/2,band*.78,scope===-1?'14 级地形   /   上方按原图数列，下方读字母列号   /   827 格，含家园之门 4 格':scope===0?'上、左读区内坐标，下、右读全图坐标。小院范围 P16–W24，轮廓内 69 格。':'上、左读区内坐标，下、右读全图坐标。设施位置为规划建议。',band*.17)+
 label(ww/2,hh+band*1.4,scope===0 && defaultGate()?'门庭铺地 · '+courseText[activeCourse()]:scope===-1?'X29 为侧台唯一连接格，保留通行。家园之门 S20–T21 与小院 D5–E6 对齐。':'分区和地标位置为规划建议，实际占地需在游戏中核对。',band*.18)+
 label(ww/2,hh+band*1.75,'地形参考   十七里《家园地图》    /    '+r.w+' × '+r.h+' 格图框',band*.16):'';
 let out='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 '+ww+' '+(hh+2*band)+'" width="'+ww+'" height="'+(hh+2*band)+'" font-family="Noto Sans CJK SC,Microsoft YaHei,PingFang SC,sans-serif">'+window.BaySymbols+
 '<defs><pattern id="bay-north" width="19" height="19" patternUnits="userSpaceOnUse"><rect width="19" height="19" fill="#eef0e8"/><path d="M0 19L19 0M-2 2L2 -2M17 21L21 17" stroke="#cbd5c9" stroke-width="2"/></pattern>'+
 '<pattern id="bay-check" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="#f6f7ee"/><path d="M25 0L50 25 25 50 0 25Z" fill="#b6d4df"/></pattern>'+
 '<pattern id="bay-mesh"  width="100" height="100" patternUnits="userSpaceOnUse">'+(fine&&!small?'<path d="M25 0V100M50 0V100M75 0V100M0 25H100M0 50H100M0 75H100" stroke="#657b73" stroke-opacity=".26" stroke-width="1"/>':'')+
 '<path d="M0 100V0H100" stroke="#47675e" stroke-opacity=".60" fill="none" stroke-width="2.6"/></pattern>'+
 '<pattern id="bay-water" width="25" height="25" patternUnits="userSpaceOnUse"><rect width="25" height="25" fill="#edf2eb"/><circle cx="12.5" cy="12.5" r="2.9" fill="#becfc4"/></pattern></defs>'+
 rect(0,0,ww,hh+2*band,'#fbfaf1')+labels+'<g transform="translate('+pad+' '+(pad+band)+')">'+rect(0,0,w,h,'url(#bay-water)');
 const fs=small?35:r.w>11?30:23;
 for(let x=0;x<r.w;x++){
   const hot=x+r.x>=selected.x&&x+r.x<selected.x+selected.w&&!exporting;
   if(hot)out+=rect(x*100,-46,100,44,'#f6dfb5');
   out+=label(x*100+50,-24+fs*.34,scope===-1?x+1:col(x),fs,hot?'#943a18':'#375d55',700);
   out+=label(x*100+50,h+24+fs*.34,col(x+r.x),fs,'#59796d');
 }
 for(let y=0;y<r.h;y++){
   const hot=y+r.y>=selected.y&&y+r.y<selected.y+selected.h&&!exporting;
   if(hot)out+=rect(-47,y*100,45,100,'#f6dfb5');
   out+=label(-24,y*100+50+fs*.33,y+1,fs,hot?'#943a18':'#375d55',700);
   out+=label(w+24,y*100+50+fs*.33,y+r.y+1,fs,'#59796d');
 }
 const yard=regions[0], inside=(a,b)=>a>=0&&a<W&&b>=0&&b<H&&cells[b][a]>=0&&(scope<0||cells[b][a]===scope);
 const pole=(a,b)=>a>=yard.x+3&&a<=yard.x+4&&b>=yard.y&&b<yard.y+yard.h;
 const connector=(a,b)=>a===23&&b===28;
 const dashed=(a,b)=>inside(a,b)&&paths.has(b*W+a)&&!(pole(a,b)&&[1,2,7,8].includes(b-yard.y));
 let edge='',boundary='',island='';
 for(let y=0;y<r.h;y++)for(let x=0;x<r.w;x++){
   const v=y+r.y,u=x+r.x,z=cells[v][u],key=v*W+u;
   const a=x*unit,b=y*unit;
   if(!inside(u,v)){
     if(scope===0&&y===0)out+=rect(a,b,100,100,'url(#bay-north)')+label(a+50,b+58,'界外',22,'#647e75');
     continue;
   }
   const path=paths.has(key),rear=pole(u,v)&&[1,2].includes(v-yard.y);
   const bank=z===0&&v===yard.y;
   const cross=scope===0&&pole(u,v)&&[3,6].includes(v-yard.y);
   const f=connector(u,v)?'#ffd890':pole(u,v)&&[4,5].includes(v-yard.y)?'#d1d2cf':rear?'url(#bay-check)':cross?'#f2e2c4':path?'#fffbee':bank?'#c3dda3':regions[z].color;
   out+=rect(a,b,100,100,f);
   for(const [dx,dy,cmd] of [[-1,0,'M'+a+' '+b+'v100'],[0,-1,'M'+a+' '+b+'h100'],[1,0,'M'+(a+100)+' '+b+'v100'],[0,1,'M'+a+' '+(b+100)+'h100']]){
     if(!inside(u+dx,v+dy))edge+=cmd;
     else if((dx>0||dy>0)&&cells[v+dy][u+dx]!==z)boundary+=cmd;
     if(!cross&&dashed(u,v)&&dashed(u+dx,v+dy))out+='<path d="M'+(a+50)+' '+(b+50)+'l'+(dx*50)+' '+(dy*50)+'" stroke="#b68b50" stroke-width="'+(small?11:5)+'" stroke-dasharray="10 8" fill="none"/>';
   }
   if(connector(u,v)){
     island+=rect(a+4,b+4,92,92,'#fbd58a','rx="11" stroke="#984f1d" stroke-width="5"')+label(a+50,b+62,'X29',35,'#753d13',700);
   }
 }
 if(scope===0||scope===-1){
   const a=(yard.x+4-r.x)*100,b=(yard.y+7-r.y)*100;
   const clear=[-1,0].every(dx=>[7,8].every(dy=>paths.has((yard.y+dy)*W+yard.x+4+dx)));
   if(clear)out+='<path d="M'+a+' '+b+'v'+(scope<0?250:200)+'" stroke="#b68b50" stroke-width="'+(small?10:5)+'" stroke-dasharray="12 9"/>';
 }
 out+=rect(0,0,w,h,'url(#bay-mesh)','stroke="#77978a" stroke-width="1.8"');
 out+='<path d="'+edge+'" fill="none" stroke="#245448" stroke-width="'+(small?9:4.8)+'" stroke-linecap="square"/>';
 if(boundary)out+='<path d="'+boundary+'" fill="none" stroke="#4b775c" stroke-width="'+(small?6:3.5)+'" stroke-dasharray="20 10"/>';
 out+=island;
 for(const m of visible())out+=symbol(m,small,exporting);
 out+=courseLayer();
 if((exporting||small)&&scope===-1){
   const bw=small?445:342,bh=small?78:76;
   for(const [i,x,y] of [[0,19,13.4],[1,7.2,3],[2,28,2.5],[3,19.5,32.5],[4,23.5,40.4],[5,11,40.4]]){
     out+='<g data-area="'+i+'" class="g-piece" role="button" aria-label="'+regions[i].name+'" transform="translate('+x*100+' '+y*100+')">'+rect(-bw/2,-bh/2,bw,bh,'#1e5042','rx="'+(bh*.45)+'" stroke="#fcf7e8" stroke-width="4"')+label(0,bh*.24,regions[i].name,small?58:44,'#fff9e8',600)+'</g>';
   }
 }

 return out+'</g></svg>';
}
function download(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='松灯湾_'+name;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
}
$('print').onclick=()=>{
 const name=region().name+'_施工预留图',file=new Blob([drawing(true)],{type:'image/svg+xml;charset=utf-8'});
 const source=new Image(),url=URL.createObjectURL(file);
 const fallback=()=>{URL.revokeObjectURL(url);download(file,name+'.svg')};
 source.onerror=fallback;
 source.onload=()=>{
  try{
   const canvas=document.createElement('canvas'),factor=Math.min(3,5200/Math.max(source.width,source.height));
   canvas.width=Math.round(source.width*factor);canvas.height=Math.round(source.height*factor);
   canvas.getContext('2d').drawImage(source,0,0,canvas.width,canvas.height);
   canvas.toBlob(blob=>{if(blob)download(blob,name+'.png');else fallback();URL.revokeObjectURL(url)},'image/png')
  }catch{fallback()}
 };
 source.src=url;
};
$('csv').onclick=()=>{
 const rows=[['分区','编号','名称','全图起止','原图起列','原图起行','原图末列','原图末行','区内起止','距家园之门左上','预留宽(地皮)','预留深(地皮)','预留面积(地皮)','底座宽(地皮)','底座深(地皮)','底座依据','施工要点']];
 for(const m of visible())rows.push([regions[m.z].name,m.id,m.name,range(m),m.x+1,m.y+1,m.x+m.w,m.y+m.h,range(m,regions[m.z]),offset(m,list[0]),m.w,m.h,m.w*m.h,m.key==='empty'?'':m.mw??'',m.key==='empty'?'':m.mh??'',m.key==='empty'?'无需底座':['待核实','个人实测','截图估测'][m.kind],m.tip]);
 const csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\r\n');
 download(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}),region().name+'_坐标清单.csv')
};

const pan=$('pan'),paper=$('paper');
function size(){
 const r=region(),ratio=(r.w+.96)/(r.h+.96);
 const width=Math.max(1,Math.min(pan.clientWidth,pan.clientHeight*ratio)*zoom);
 paper.style.width=width+'px';paper.style.height=width/ratio+'px';
}
function draw(){
 $('paving').hidden=scope!==0;
 $('paving').querySelector('div').hidden=!defaultGate();
 $('phase').textContent=defaultGate()?courseText[activeCourse()]:'门的位置或预留已调整，详图沿用原设计坐标。';
 for(const b of $('paving').querySelectorAll('button'))b.setAttribute('aria-pressed',String(+b.dataset.course===activeCourse()));
 paper.innerHTML=drawing();size();
 $('fine').parentElement.hidden=region().w/zoom>15;
 $('fit').textContent=Math.round(zoom*100)+'%';$('minus').disabled=zoom<=1;$('plus').disabled=zoom>=4;
}
function center(){
 const r=region(),x=(selected.x-r.x+selected.w/2+.48)/(r.w+.96),y=(selected.y-r.y+selected.h/2+.48)/(r.h+.96);
 pan.scrollLeft=paper.clientWidth*x-pan.clientWidth/2;
 pan.scrollTop=paper.clientHeight*y-pan.clientHeight/2;
}
function magnify(step){zoom=step===0?1:Math.min(4,Math.max(1,zoom+step));draw();center()}
$('fit').onclick=()=>magnify(0);$('minus').onclick=()=>magnify(-.5);$('plus').onclick=()=>magnify(.5);
$('wide').onclick=()=>{const wide=$('work').classList.toggle('g-wide');$('wide').setAttribute('aria-label',wide?'收起图纸':'展开图纸');document.body.classList.toggle('bay-wide',wide);size();center()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('work').classList.contains('g-wide')&&!document.querySelector('dialog[open]'))$('wide').click()});
new ResizeObserver(size).observe(pan);
$('tabs').innerHTML=[all,...regions].map(r=>'<button data-tab="'+r.i+'">'+r.name+'</button>').join('');
$('tabs').onclick=e=>{const t=e.target.closest('[data-tab]');if(t)show(+t.dataset.tab)};
function details(){
 $('choose').value=selected.id;
 const rNote=region().note||'上方 1–38 对应原图列号，下方 A–AL 便于录入。轮廓内 827 格。橙色 X29 是侧台唯一连接格。';
 $('area-note').textContent=gateSelected() && defaultGate()?'家园之门位于 S20–T21。第 1 排有 5 格，建议留草。双柱横路在小院第 4 排，门前横路在第 7 排。':rNote;
 const m=selected,r=regions[m.z];
 const desc=[
  ['全图坐标',range(m)],['原图起点','第 '+(m.x+1)+' 列，第 '+(m.y+1)+' 行'],['区内坐标',range(m,r)],
  ['规划预留',m.w+' × '+m.h+' 格 · 共 '+m.w*m.h+' 格'],
  ['底座尺寸',measure(m)],['从门左上量',offset(m,list[0])]
 ];
 for(const action of ['measure','edit'])$(action).hidden=m.key==='empty'||m.id==='A01';
 $('focus').innerHTML='<div class="g-heading"><span>'+m.id+'</span><h3>'+m.name+'</h3></div><dl>'+desc.map(d=>'<div><dt>'+d[0]+'</dt><dd>'+d[1]+'</dd></div>').join('')+'</dl><p>'+m.tip+'</p>';
 for(const t of $('rows').querySelectorAll('tr'))t.classList.toggle('g-sel',t.dataset.id===m.id);
 $('notice').textContent='';
 $('build').textContent='查看'+r.name+'施工任务';
}
function show(i,id){
 const changed=scope!==i;
 scope=i;
 const current=visible(),r=region();
 selected=current.find(m=>m.id===id)||(current.includes(selected)?selected:current[0]);
 if(changed)zoom=1;
 $('tabs').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.tab===i?'true':'false'));
 $('scale').textContent=r.w+' × '+r.h+' 格图框';
 $('fine').parentElement.title='每格横纵各四等分。大图放大后显示。';
 $('scale').title=r.note||'规划图框，未绘区域不计为可铺地皮。';
 $('count').textContent=current.length+' 项';
 $('choose').innerHTML=current.map(m=>'<option value="'+m.id+'">'+m.id+'　'+m.name+'　·　'+range(m)+'</option>').join('');
 $('reg-label').textContent=(scope===-1?'全景':r.name)+' · '+current.length+' 项';
 $('rows').innerHTML=current.map(m=>'<tr data-id="'+m.id+'"><td><button>'+m.id+'　'+m.name+'</button></td><td>'+range(m)+'</td><td>'+range(m,regions[m.z])+'</td><td>'+m.w+' × '+m.h+'</td><td>'+m.w*m.h+' 格</td><td>'+measure(m)+'</td><td>'+m.tip+'</td></tr>').join('');
 $('readout').textContent=addr(r.x,r.y)+' – '+addr(r.x+r.w-1,r.y+r.h-1);
 details();draw();center();
}
function select(id,move=true){
 const m=list.find(v=>v.id===id);if(!m)return;
 if(scope!==-1&&m.z!==scope){show(m.z,id);return}
 selected=m;details();draw();if(move)center()
}
function openGrid(i,id){
 const legacy=document.getElementById('legacy');
 if(legacy)legacy.open=true;
 show(i,id);
 const target=legacy||$('work');
 target.scrollIntoView({block:'start'});
 historyHash(target.id);
}
$('gate').onclick=()=>{
 course=1;zoom=1;openGrid(0,list[0].id);
};
$('paving').onclick=e=>{
 const b=e.target.closest('button[data-course]');
 if(b){
   course=Number(b.dataset.course);
   selected=list[0];details();draw();center();
   if(course && zoom>1)pan.scrollTop=paper.clientHeight*(course-.05)/(region().h+.96)-pan.clientHeight/2;
 }
};
$('choose').onchange=e=>select(e.target.value);
paper.onclick=e=>{
 const area=e.target.closest('[data-area]'),piece=e.target.closest('[data-piece]');
 if(area)show(+area.dataset.area);
 else if(piece)select(piece.dataset.piece,false);
};
paper.onpointermove=e=>{
 const b=paper.getBoundingClientRect(),r=region();
 const x=Math.floor((e.clientX-b.left)/b.width*(r.w+.96)-.48)+r.x;
 const y=Math.floor((e.clientY-b.top)/b.height*(r.h+.96)-.48)+r.y;
 if(x<r.x||y<r.y||x>=r.x+r.w||y>=r.y+r.h)return;
 const j=cells[y][x];
 $('readout').textContent=(scope!==-1?addr(x-r.x,y-r.y)+' / ':'')+addr(x,y)+' · '+(x+1)+' 列 '+(y+1)+' 行 · '+(j<0||(scope!==-1&&j!==scope)?'区外':x===23&&y===28?'侧台唯一连接格':paths.has(y*W+x)?'留路':regions[j].name)
};
$('rows').onclick=e=>{const tr=e.target.closest('tr');if(!tr)return;
 const m=list.find(v=>v.id===tr.dataset.id);show(m.z,m.id);$('work').scrollIntoView({block:'start'})
};
$('fine').onchange=()=>{fine=$('fine').checked;draw()};
$('more').onclick=()=>{$('basis').open=true;$('basis').scrollIntoView({block:'center'})};
$('proof').innerHTML='<figure class="g-evidence"><figcaption>门前横向铺地 · 8 格</figcaption><div><span>左院 2</span><span>路 1</span><span>门庭 2</span><span>路 1</span><span>右院 2</span></div><p>对照<a href="https://img2-tc.tapimg.com/moment/etag/FqtiA3Ep2hoJC0iMdaNZBl2FESPx_20261205113042.jpg" target="_blank" rel="noopener">玩家实拍右上角小地图</a>，三组铺地与两条间隔约为 2∶1∶2∶1∶2。以一段路宽作一格，合计八格。图纸采用相同比例，纵深按设计预留。</p></figure>'+
 '<p><b>先对方向。</b> 电话摆在家园之门右边，仓库在右上。全岛图上方为原图数字列，下方为字母列。各分区图上、左读区内坐标，下、右读全图坐标。起止两格都算在内，距离按两个预留框的左上角计算。</p>'+
 '<p><b>再量底座。</b> 先铺一段卵石地板，打开游戏设置中的「建造范围及辅助线预览」。看摆放框与接缝的位置，量出宽、深并在「调整摆位」中选择个人实测。也可点「截图量格」，圈定已知铺地区域的四角，再取底座两角。截图仅在本机处理。青色虚框按底座尺寸居中绘制。</p>'+
 '<p><b>区分三种线。</b> 大格用作铺地预留。菱形纹理不代表地皮数量。<a href="https://img2-tc.tapimg.com/moment/etag/FmsNIv931Eu3-kmE1ZzvP6aeyfnH_20261205161251.png" target="_blank" rel="noopener">厨房实拍</a>可见六锅分两排，无法据外观确定单锅碰撞范围。细线把边长四等分，方便读小数，参照<a href="https://www.huya.com/video/play/1134629568.html" target="_blank" rel="noopener">树苗摆放实录约 00:20</a>。实际吸附步长和碰撞范围仍需游戏试放。农田九点代表<a href="https://www.taptap.cn/moment/873619894082470192" target="_blank" rel="noopener">种植坑</a>，<a href="https://bbs.4399.cn/thread-view-tid-44067266" target="_blank" rel="noopener">开发者访谈</a>将耕地和建造网格分开列出。</p>'+
 '<p><b>边界与面积。</b> 依据十七里《家园地图》逐行重绘，38 × 42 为全图画布。轮廓内有 823 格白地和 4 格家园之门，共 827 格。按水平或垂直接边统计，主地块 659 格，西北 33 格、东北 29 格、西南 78 格、东南 28 格。灰色四格 S20–T21 是家园之门。小院 P16–W24 有地 69 格，首排仅 Q16–U16 有地，建议留草。X29 是南部侧台唯一连接格，建议留空。实际通行、可建面积、地标位置及逐级解锁顺序需在游戏中核对。</p>';
function jumpToGrid(){openGrid(zone)}
function historyHash(key){try{window.history.replaceState(null,'','#'+key)}catch{}}
document.getElementById('goGrid').onclick=jumpToGrid;
$('from-detail').onclick=jumpToGrid;
$('build').onclick=()=>{phase=selected.z;fitZone(phase);build();document.getElementById('build').scrollIntoView({block:'start'});historyHash('build')};
function setKind(){
 for(const id of ['mw','mh']){$(id).disabled=$('kind').value==='0';$(id).required=!$(id).disabled}
}
function fill(m){
 $('start').value=addr(m.x,m.y);$('w').value=m.w;$('h').value=m.h;
 $('mw').value=m.mw??'';$('mh').value=m.mh??'';$('kind').value=m.kind;setKind();$('err').textContent='';
}
function edit(m){
 $('form-title').textContent=selected.name+' · 调整摆位';
 const r=regions[selected.z];
 $('form-hint').textContent=r.name+'的全图范围为 '+range(r)+'。'+(r.i===0?'首排仅 Q16–U16 有地。按右、下全图坐标填左上角，如 S20 或 19,20。':'按右、下全图坐标填左上角，可输入字母坐标或“列号，行号”。');
 fill(m);$('dialog').showModal();
}
$('edit').onclick=()=>edit(selected);$('cancel').onclick=()=>$('dialog').close();
$('reset').onclick=()=>fill(original.find(m=>m.id===selected.id));
$('measure').onclick=()=>window.BayRuler.open(selected.name,(mw,mh)=>edit({...selected,kind:2,mw,mh,w:Math.max(selected.w,Math.ceil(mw)),h:Math.max(selected.h,Math.ceil(mh))}));
$('kind').onchange=setKind;
$('form').onsubmit=e=>{
 e.preventDefault();
 const pos=parseCell($('start').value);if(!pos){$('err').textContent='请填左上角全图坐标，如 S20 或 19,20。';return}
 const kind=+$('kind').value;
 const candidate={...selected,x:pos[0],y:pos[1],w:+$('w').value,h:+$('h').value,kind,mw:kind?+$('mw').value:null,mh:kind?+$('mh').value:null};
 const problem=validate(candidate,list);if(problem){$('err').textContent=problem;return}
 history.push({...selected});Object.assign(selected,candidate);save();$('dialog').close();show(scope,selected.id);$('notice').textContent='已更新图纸和定位表。';
};
$('undo').onclick=()=>{
 const prev=history.pop();if(!prev)return;
 Object.assign(list.find(m=>m.id===prev.id),prev);save();show(scope===-1?scope:prev.z,prev.id);$('notice').textContent='已撤销上次调整。';
};
const page=new URLSearchParams(location.search).get('plan');
const preset=page==='all'?-1:/^[1-6]$/.test(page||'')?Number(page)-1:null;
if(preset!==null||['#legacy','#g-work'].includes(location.hash))openGrid(preset??0);
else show(0);
})();
