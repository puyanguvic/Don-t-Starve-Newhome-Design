(() => {
'use strict';
const {W,H,regions,items:original,cells,paths,bridges}=window.BayPlan;
const $=id=>document.getElementById('g-'+id), storeKey='songdeng-grid-1';
const all={name:'全景总图',x:0,y:0,w:W,h:H,i:-1};
const col=n=>n<26?String.fromCharCode(65+n):'A'+String.fromCharCode(65+n-26);
const addr=(x,y)=>col(x)+(y+1);
function range(m,r=all){
 const a=addr(m.x-r.x,m.y-r.y), b=addr(m.x+m.w-1-r.x,m.y+m.h-1-r.y);
 return a===b?a:a+'–'+b;
}
function parseCell(s){
 const m=String(s).trim().toUpperCase().match(/^([A-Z]|A[A-J])([1-9]|1[0-9]|2[0-9])$/);
 return m?[m[1].charCodeAt(m[1].length-1)-65+(m[1].length-1)*26,+m[2]-1]:null;
}
const offset=(m,gate)=>{
 const x=m.x-gate.x,y=m.y-gate.y;
 return (!x&&!y)?'量距原点':[x?(x<0?'左':'右')+Math.abs(x)+' 格':'',y?(y<0?'上':'下')+Math.abs(y)+' 格':''].filter(Boolean).join('，');
};
const measure=m=>m.kind?m.mw+' × '+m.mh+' · '+(m.kind===1?'个人实测':'截图估测'):'待核实';
function validate(m,list){
 const {x,y,w,h,mw,mh}=m;
 if(![x,y,w,h].every(Number.isInteger)||x<0||y<0||w<1||h<1||x+w>W||y+h>H)return '请检查尺寸，预留范围需要在图框以内。';
 if(![0,1,2].includes(m.kind)||(m.kind&&(!Number.isFinite(mw)||!Number.isFinite(mh)||mw<=0||mh<=0)))return '请补全底座宽、深。';
 if(m.kind&&(mw>w||mh>h))return '底座超出预留框，请扩大预留或换一个位置。';
 for(let b=y;b<y+h;b++)for(let a=x;a<x+w;a++){
   if(cells[b][a]!==m.z)return addr(a,b)+' 超出本区设计范围。';
   if(paths.has(b*W+a))return addr(a,b)+' 已留作通道，请换个位置。';
   const other=list.find(k=>k.id!==m.id&&a>=k.x&&b>=k.y&&a<k.x+k.w&&b<k.y+k.h);
   if(other)return addr(a,b)+' 与「'+other.name+'」重叠。';
 }
 return '';
}
const fields=['x','y','w','h','kind','mw','mh'];
const pack=m=>fields.map(f=>m[f]);
let list=original.map(m=>({...m}));
try{
 const data=JSON.parse(localStorage.getItem(storeKey));
 if(data){
  const candidate=original.map(m=>{const item={...m};if(Array.isArray(data[m.id]))fields.forEach((f,i)=>item[f]=data[m.id][i]);return item});
  if(candidate.every(m=>!validate(m,candidate)))list=candidate;
 }
}catch{}
const history=[];
function save(){
 $('undo').disabled=!history.length;
 try{localStorage.setItem(storeKey,JSON.stringify(Object.fromEntries(list.map(m=>[m.id,pack(m)]))))}
 catch{$('save').textContent='浏览器未允许保存。关闭前请导出清单。'}
}
let scope=0,selected=list[2],zoom=1,fine=true;
const region=()=>scope===-1?all:regions[scope];
const visible=()=>list.filter(m=>scope===-1||m.z===scope);
const unit=100,pad=48;
const colors={build:['#f9e3bd','#a26835'],mark:['#c7ddd1','#3c7869'],green:['#dae8bd','#6f8b4d']};
const rect=(x,y,w,h,fill,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" '+extra+'/>';
const label=(x,y,msg,size,fill='#234d45',weight=600)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" font-weight="'+weight+'" fill="'+fill+'">'+msg+'</text>';
const art=(key,x,y,w,h)=>'<use href="#bay-'+key+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>';
function symbol(m,small,exporting){
 const w=m.w*unit,h=m.h*unit,chosen=m===selected&&!exporting;
 const [bg,edge]=colors[m.type],shade=chosen?'#fff2cb':bg;
 const stroke=chosen?'#ae4d15':edge;
 const font=m.name.length>4&&m.w===1?15:18;
 const inner=m.kind?rect((w-m.mw*unit)/2,(h-m.mh*unit)/2,m.mw*unit,m.mh*unit,'#2287751b','stroke="#126e67" stroke-width="3" stroke-dasharray="9 4"'):'';
 const name=m.name.replace('烹饪锅 ','锅').replace('幸存者','').replace('蠕虫巴士站','巴士站');
 const x=(m.x-region().x)*unit,y=(m.y-region().y)*unit;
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
// Only the original door reservation has a surveyed paving reference.
let course=2;
const courseText={
 0:'门槛位于四格交点。选择阶段查看铺地范围。',
 2:'橙色两格先试铺。D6、E6 对应 O12、P12。',
 6:'橙色门前试铺，浅黄向上续铺。合计 6 格。',
 10:'下方虚框为可选延伸，确认空地后再铺。共 10 格。'
};
function gateSelected(){return scope===0 && selected===list[0]}
function defaultGate(){return ['x','y','w','h'].every(k=>list[0][k]===original[0][k])}
function activeCourse(){return gateSelected() && defaultGate() ? course : 0}
function courseLayer(){
 const stage=activeCourse();
 if(!stage)return '';
 let s='<g pointer-events="none">';
 const rows=stage===2?[6]:stage===6?[6,3,2]:[6,3,2,7,8];
 for(const row of rows)for(const col of [3,4]){
   const x=col*unit,y=(row-1)*unit,opt=row>6;
   s+=rect(x+2,y+2,96,96,opt?'#f4ecda':row===6?'#ffcf78':'#f8e0ad',
    'stroke="'+(opt?'#997146':'#ae6528')+'" stroke-width="3" '+(opt?'stroke-dasharray="8 5"':''));
   s+=label(x+50,y+48,addr(col,row-1),29,'#744023',700);
   s+=label(x+50,y+76,opt?'可选':row===6?'试铺':'续铺',20,'#704124');
 }
 const top=stage===2?300:100,bottom=stage===10?800:600;
 s+='<path d="M400 '+top+'V300M400 500V'+bottom+'" stroke="#136151" stroke-width="6" stroke-dasharray="11 5"/>';
 return s+'</g>';
}
function drawing(exporting=false){
 const r=region(),w=r.w*unit,h=r.h*unit,small=!exporting&&r.w/zoom>15;
 const ww=w+2*pad,hh=h+2*pad,band=exporting?Math.max(94,ww*.046):0;
 const labels=exporting?label(ww/2,band*.38,'松灯湾   /   '+r.name+'   ·   施工预留图',band*.31,'#174e42',700)+
 label(ww/2,band*.78,'全图坐标  ·  每大格按一格地皮预留  ·  图中宽 × 深为设计预留，实际占地需试放',band*.17)+
 label(ww/2,hh+band*1.4,activeCourse()?'门庭铺地 · '+courseText[course]:'图框为设计范围。棕色虚线是通道，青色虚框仅在录入底座后显示。',band*.18)+
 label(ww/2,hh+band*1.75,'详细尺寸与依据见坐标清单    /    '+r.w+' × '+r.h+' 格图框',band*.16):'';
 let out='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+ww+' '+(hh+2*band)+'" width="'+ww+'" height="'+(hh+2*band)+'" font-family="Noto Sans CJK SC,Microsoft YaHei,PingFang SC,sans-serif">'+window.BaySymbols+
 '<defs><pattern id="bay-mesh" width="100" height="100" patternUnits="userSpaceOnUse">'+(fine&&!small?'<path d="M25 0V100M50 0V100M75 0V100M0 25H100M0 50H100M0 75H100" stroke="#657b73" stroke-opacity=".26" stroke-width="1"/>':'')+
 '<path d="M0 100V0H100" stroke="#47675e" stroke-opacity=".60" fill="none" stroke-width="2.6"/></pattern>'+
 '<pattern id="bay-water" width="116" height="100" patternUnits="userSpaceOnUse"><rect width="116" height="100" fill="#cde5e4"/><path d="M17 28q8 7 16 0t16 0M66 79q8 7 16 0t16 0" fill="none" stroke="#a1cecb" stroke-width="3"/></pattern></defs>'+
 rect(0,0,ww,hh+2*band,'#fbfaf1')+labels+'<g transform="translate('+pad+' '+(pad+band)+')">'+rect(0,0,w,h,'url(#bay-water)');
 const fs=small?35:r.w>11?30:23;
 for(let x=0;x<r.w;x++){
   const hot=x+r.x>=selected.x&&x+r.x<selected.x+selected.w&&!exporting;
   if(hot)out+=rect(x*100,-46,100,44,'#f6dfb5');
   out+=label(x*100+50,-24+fs*.34,col(x+r.x),fs,hot?'#943a18':'#375d55',700);
   out+=label(x*100+50,h+24+fs*.34,col(x+r.x),fs,'#59796d');
 }
 for(let y=0;y<r.h;y++){
   const hot=y+r.y>=selected.y&&y+r.y<selected.y+selected.h&&!exporting;
   if(hot)out+=rect(-47,y*100,45,100,'#f6dfb5');
   out+=label(-24,y*100+50+fs*.33,y+r.y+1,fs,hot?'#943a18':'#375d55',700);
   out+=label(w+24,y*100+50+fs*.33,y+r.y+1,fs,'#59796d');
 }
 for(let y=0;y<r.h;y++)for(let x=0;x<r.w;x++){
   const yy=y+r.y,xx=x+r.x,z=cells[yy][xx],key=yy*W+xx;
   if(z<0||(scope>=0&&z!==scope))continue;
   const path=paths.has(key),color=bridges.has(key)?'#dbaa76':path?'#fffbee':regions[z].color;
   out+=rect(x*100,y*100,100,100,color);
   if(path){
     const center=[x*100+50,y*100+50];
     // Wide facings are clear aprons. Only mark the centre line of through routes.
     if((xx===14||xx===15)&&(yy===6||yy===7))continue;
     if((xx===14||xx===15)&&yy>=12&&yy<22&&yy!==18)continue;
     for(let [dx,dy] of [[-1,0],[0,-1],[1,0],[0,1]])if(paths.has((yy+dy)*W+xx+dx)&&!([14,15].includes(xx+dx)&&([6,7].includes(yy+dy)||(yy+dy>=12&&yy+dy<22&&yy+dy!==18))))
      out+='<path d="M'+center.join(' ')+'l'+(dx*50)+' '+(dy*50)+'" stroke="#b68b50" stroke-width="'+(small?11:4.4)+'" stroke-dasharray="10 8" fill="none"/>';
   }
 }
 if([0,3,-1].includes(scope)){
   const start=scope===3?14:11.5,stop=scope===0?14:18.5;
   out+='<path d="M'+((15-r.x)*100)+' '+((start-r.y)*100)+'V'+((stop-r.y)*100)+'" stroke="#b68b50" stroke-width="'+(small?10:5)+'" stroke-dasharray="12 9"/>';
 }
 out+=rect(0,0,w,h,'url(#bay-mesh)','stroke="#77978a" stroke-width="1.8"');
 out+=courseLayer();
 for(const m of visible())out+=symbol(m,small,exporting);
 if(exporting&&scope===-1){
   for(const [i,x,y] of [[0,15,5.25],[1,5.5,5.25],[2,28,14.72],[3,17.15,15.25],[4,18.12,27.69],[5,5.5,15.25]]){
     out+='<g transform="translate('+x*100+' '+y*100+')">'+rect(-163,-36,326,72,'#204b42','rx="30" stroke="#fdf8ea" stroke-width="4"')+label(0,16,regions[i].name,43,'#fff9e8',600)+'</g>';
   }
 }
 if(small&&scope===-1){
   for(const [i,x,y] of [[0,14.9,11.55],[1,5.6,8.5],[2,27,11.5],[3,15.3,18],[4,17.9,27.61],[5,5.4,23.8]]){
     out+='<g data-area="'+i+'" class="g-piece" transform="translate('+x*100+' '+y*100+')">'+rect(-234,-51,468,102,'#153f38ef','rx="43" stroke="#fcf7e8" stroke-width="5"')+label(0,23,regions[i].name,67,'#fff9e8',600)+'</g>';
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
 const rows=[['分区','编号','名称','全图起止','区内起止','距家园之门左上','预留宽(地皮)','预留深(地皮)','预留面积(地皮)','底座宽(地皮)','底座深(地皮)','底座依据','施工要点']];
 for(const m of visible())rows.push([regions[m.z].name,m.id,m.name,range(m),range(m,regions[m.z]),offset(m,list[0]),m.w,m.h,m.w*m.h,m.mw??'',m.mh??'',['待核实','个人实测','截图估测'][m.kind],m.tip]);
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
 $('paving').hidden=!gateSelected();
 $('paving').querySelector('div').hidden=!defaultGate();
 $('phase').textContent=defaultGate()?courseText[course]:'门的位置或预留已调整，详图沿用原设计坐标。';
 for(const b of $('paving').querySelectorAll('button'))b.setAttribute('aria-pressed',String(+b.dataset.course===course));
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
 const rNote=region().note||'全图采用统一坐标。点分区名进入详图，或放大查看每座建筑。蓝色为水域或未绘范围。';
 $('area-note').textContent=gateSelected() && defaultGate()?'铺地时以门槛中心为准。格内 D、E 是小院列号，图边 O、P 是全图列号。':rNote;
 const m=selected,r=regions[m.z];
 const desc=[
  ['全图坐标',range(m)],['区内坐标',range(m,r)],
  ['规划预留',m.w+' × '+m.h+' 格 · 共 '+m.w*m.h+' 格'],
  ['底座尺寸',measure(m)],['从门左上量',offset(m,list[0])]
 ];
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
$('gate').onclick=()=>{
 course=2;zoom=1;show(0,list[0].id);$('work').scrollIntoView({block:'start'});
};
$('paving').onclick=e=>{
 const b=e.target.closest('button[data-course]');
 if(b){course=Number(b.dataset.course);draw();center()}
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
 $('readout').textContent=addr(x,y)+' · '+(j<0||(scope!==-1&&j!==scope)?'图外':paths.has(y*W+x)?'留路':regions[j].name)
};
$('rows').onclick=e=>{const tr=e.target.closest('tr');if(!tr)return;
 const m=list.find(v=>v.id===tr.dataset.id);show(m.z,m.id);$('work').scrollIntoView({block:'start'})
};
$('fine').onchange=()=>{fine=$('fine').checked;draw()};
$('more').onclick=()=>{$('basis').open=true;$('basis').scrollIntoView({block:'center'})};
$('proof').innerHTML='<figure class="g-evidence"><figcaption>门前横向铺地 · 8 格</figcaption><div><span>左院 2</span><span>路 1</span><span>门庭 2</span><span>路 1</span><span>右院 2</span></div><p>对照<a href="https://img2-tc.tapimg.com/moment/etag/FqtiA3Ep2hoJC0iMdaNZBl2FESPx_20261205113042.jpg" target="_blank" rel="noopener">玩家实拍右上角小地图</a>，三组铺地与两条间隔约为 2∶1∶2∶1∶2。以一段路宽作一格，合计八格。图纸采用相同比例，纵深按设计预留。</p></figure>'+
 '<p><b>先对方向。</b> 电话摆在家园之门右边，仓库在右上。图上用全图坐标，区内坐标从每张分区图的 A1 重新数。起止两格都算在内，距离按两个预留框的左上角计算。</p>'+
 '<p><b>再量底座。</b> 先铺一段卵石地板，打开游戏设置中的「建造范围及辅助线预览」。看摆放框与接缝的位置，量出宽、深并在「调整摆位」中选择个人实测。也可点「截图量格」，圈定已知铺地区域的四角，再取底座两角。截图仅在本机处理。青色虚框按底座尺寸居中绘制。</p>'+
 '<p><b>区分三种线。</b> 大格对应一块铺地地皮。<a href="https://img2-tc.tapimg.com/moment/etag/FmsNIv931Eu3-kmE1ZzvP6aeyfnH_20261205161251.png" target="_blank" rel="noopener">厨房实拍</a>可见六锅分两排，无法据外观确定单锅碰撞范围。细线把边长四等分，方便读小数，参照<a href="https://www.huya.com/video/play/1134629568.html" target="_blank" rel="noopener">树苗摆放实录约 00:20</a>。实际吸附步长和碰撞范围仍需游戏试放。农田九点代表<a href="https://www.taptap.cn/moment/873619894082470192" target="_blank" rel="noopener">种植坑</a>，<a href="https://bbs.4399.cn/thread-view-tid-44067266" target="_blank" rel="noopener">开发者访谈</a>将耕地和建造网格分开列出。</p>'+
 '<p><b>边界与面积。</b> 36 × 29 是总图画布，8 × 8 是小院样板。全岛边界和逐建筑碰撞框缺少完整实测。<a href="https://www.bilibili.com/video/BV1ZbCAzwEaQ/?t=159" target="_blank" rel="noopener">九星桥南实录约 02:39</a>中段横向约 9 个白格，只供该排参考。四、十五星新增地块待定位，八、十星方向为推定。岸线、水体和连接路按设计简化。木桥沿用原方案，从广场向左接入，若实机桥口在温泉上方则以实际入口为准。通道只表示留空，不计入铺地材料。</p>';
function jumpToGrid(){show(zone);document.getElementById('grid').scrollIntoView({block:'start'});historyHash('grid')}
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
 $('form-hint').textContent=r.name+'的全图范围为 '+range(r)+'。位置按左上角的全图坐标填写。';
 fill(m);$('dialog').showModal();
}
$('edit').onclick=()=>edit(selected);$('cancel').onclick=()=>$('dialog').close();
$('reset').onclick=()=>fill(original.find(m=>m.id===selected.id));
$('measure').onclick=()=>window.BayRuler.open(selected.name,(mw,mh)=>edit({...selected,kind:2,mw,mh,w:Math.max(selected.w,Math.ceil(mw)),h:Math.max(selected.h,Math.ceil(mh))}));
$('kind').onchange=setKind;
$('form').onsubmit=e=>{
 e.preventDefault();
 const pos=parseCell($('start').value);if(!pos){$('err').textContent='请输入全图左上角坐标，例如 L8。';return}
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
show(page==='all'?-1:/^[1-6]$/.test(page||'')?Number(page)-1:0);
})();
