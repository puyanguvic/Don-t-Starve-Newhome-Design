(()=>{
'use strict';
const $=id=>document.getElementById('at-'+id), A=window.BayAtlas;
const {W,H,regions,grey,paths}=window.BayPlan,{catalog,plans}=window.BayStudio;
const {code,col,sizes,blocks,count,names,nSize,unit,px,py,vw,vh,get,rect}=A;
const presets=[[18,19],[10,17],[28,16],[23,28],[18,34],[11,29]];
const groups=[[18,19],[6,6],[31,5],[11,29],[32,29]];
let x=18,y=19,mode='garden',zoom=1,box=null,measuring=false;
const G=window.GardenView;
let tour=0,night=false;
const sheet=$('map'),area=$('window');
const valid=(a,b)=>a>=0&&a<W&&b>=0&&b<H;
const region=()=>get(x,y);
const head=(a,b)=>code(a,b)+'　·　第 '+(a+1)+' 列，第 '+(b+1)+' 行';
const label=t=>window.BayDrawing.esc(t);
const svg=content=>'<svg viewBox="0 0 '+vw+' '+vh+'" aria-hidden="true"><g transform="translate('+px+' '+py+')">'+content+'</g></svg>';
const files={day:'images/松灯湾_双廊花庭.png?v=fafe8eea',night:'images/松灯湾_灯火夜游.png?v=c110c644',zone:'images/松灯湾_家园全景.png?v=aa02e5d5',land:'assets/level14-terrain.png?v=6677130e',route:'assets/level14-route.png?v=a09491ce'};
const headings={zone:'分区图 PNG',land:'地形图 PNG',route:'路线图 PNG'};
const notes={
 land:'保留来图的数字行列。浅色为白地，灰色四格为家园之门，点纹区不在地形内。',
 zone:'六种颜色表示规划用途。上方读数字列，下方读字母列。点地皮可查与家园之门的相对位置。',
 route:'绿线是建议留路，橙格是 X29。断开的地块没有假设桥梁。点格查位置，放大后可平移。',
 items:''
};
function level(){
 const docs=window.BayWorkspace.docs();let out='';
 docs.forEach((doc,z)=>{
   const r=regions[z];
   for(const it of [...doc.list].sort((a,b)=>(a.key!=='carpet')-(b.key!=='carpet'))){
     const w=it.w*unit/8,h=it.h*unit/8,u=unit*(r.x+it.x/8)+w/2,v=unit*(r.y+it.y/8)+h/2;
     const key=(catalog[it.key].custom?'fit-':'oldfine-')+it.key,a=it.rot%2?h:w,b=it.rot%2?w:h;
     out+='<g transform="translate('+u+' '+v+') rotate('+it.rot*90+')"><use href="#'+key+'" x="'+(-a/2)+'" y="'+(-b/2)+'" width="'+a+'" height="'+b+'"/></g>'
   }
 });
 return out
}
function paint(){
 const illustrated=mode==='garden';
 $('grtools').hidden=$('walk').hidden=!illustrated;
 $('window').classList.toggle('garden-field',illustrated);
 if(illustrated){
   for(const el of $('clock').children)el.setAttribute('aria-pressed',String(+el.dataset.night===+night));
   const t=G.tours[tour];
   $('tours').innerHTML=G.tours.map((r,i)=>'<button data-tour="'+i+'" aria-pressed="'+(i===tour)+'">'+r.name+'</button>').join('');
   $('walk').innerHTML='<b>'+t.h+'</b><p>'+t.t+'</p>'+(tour?'<div class="at-buttons">'+t.stops.map(([a,b,n],i)=>'<button data-stop="'+i+'">'+(i+1)+' '+n+' · '+code(a-1,b-1)+'</button>').join('')+'</div>':'');
 }
 sheet.innerHTML=(illustrated?G.art(night,$('labels').checked,tour,$('lines').checked):A.art(mode==='items'?'zone':mode,mode!=='items'&&$('labels').checked))+(mode==='items'?svg(level()):'')+'<svg viewBox="0 0 '+vw+' '+vh+'" aria-hidden="true" id="at-cursor"></svg>';
 sheet.style.setProperty('--at-scale',zoom);sheet.style.width=zoom*100+'%';$('reset').textContent=zoom*100+'%';
 $('minus').disabled=zoom===1;$('plus').disabled=zoom===4;
 for(const b of $('modes').children)b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
 $('labels').disabled=mode==='items'||mode==='land';
 $('legend').textContent=illustrated?'总图展示设计预设。点格查看设施和铺地，切换「我的摆位」看个人调整。图标为便于辨认适当放大。':mode==='items'?'小院采用「'+window.BayWorkspace.plan()+'」。显示六区当前保存的设施位置，点格可回到精排图。':notes[mode];
 if($('download')){
   $('download').href=illustrated?(night?files.night:files.day):files[mode]||files.zone;
   $('download').textContent=illustrated?(night?'夜景图 PNG':'日景图 PNG'):headings[mode]||headings.zone;
   $('download').hidden=mode==='items';
 }
 details()
}
function details(){
 const z=region(),k=blocks[y][x],ground=mode==='land',span=box&&A.span(...box);
 const art=mode==='garden'&&!span?rect(x*unit+1,y*unit+1,28,28,'none','stroke="#fff8ce" stroke-width="6" rx="4"')+rect(x*unit+1,y*unit+1,28,28,'none','stroke="#be501f" stroke-width="3" rx="4"'):span?rect(span.left*unit+1,span.top*unit+1,span.w*unit-2,span.h*unit-2,'#e68a3b','fill-opacity=".16" stroke="#bd5420" stroke-width="4"'):
 rect(x*unit,-35,30,33,'#df8b38','opacity=".25"')+rect(-44,y*unit,39,30,'#df8b38','opacity=".28"')+
 rect(x*unit+1,y*unit+1,28,28,'#f9b342','fill-opacity=".24" stroke="#a4490b" stroke-width="4" rx="3"');
 $('cursor').innerHTML='<g transform="translate('+px+' '+py+')">'+art+'</g>';
 $('area').setAttribute('aria-pressed',String(measuring||!!box));
 $('area').textContent=measuring||box?'结束框选':'框选算格';
 $('address').value=code(x,y);
 let msg='',info='';
 if(measuring&&!box){msg='点选范围的第一个角';info='再点对角，就能计算范围内的地形格、轮廓外格和家园之门格数。'}
 else if(measuring){msg='起点 '+code(x,y)+' · 再点对角';info='两端都计入范围。可放大地图，也可以输入坐标定位第二个角。'}
 else if(span){
   msg=code(span.left,span.top)+' – '+code(span.left+span.w-1,span.top+span.h-1)+'　·　'+span.w+' × '+span.h;
   info='共 '+span.w*span.h+' 格，轮廓内 <b style="display:inline">'+span.n+' 格</b>（含 '+span.mark+' 格家园之门），轮廓外 '+(span.w*span.h-span.n)+' 格。<br>其中 '+span.road+' 格已规划通路。实际可摆范围请在游戏中核对。';
 }else{
   msg=head(x,y);
   if(z<0)info='图外留白，不计入地形面积。';
   else{
     const r=regions[z];
     info=names[k]+' · '+sizes[k]+' 格　/　'+r.name+' '+code(x-r.x,y-r.y);
     const docs=mode==='garden'?G.scope:window.BayWorkspace.docs();
     const hits=docs[z].list.filter(m=>window.BayStudio.intersects(m,{x:(x-r.x)*8,y:(y-r.y)*8,w:8,h:8}));
     if(x===23&&y===28)info+='<br><span class="caution">左侧平台仅有这一格接入南廊，请留空。</span>';
     else if(grey(x,y))info+='<br>家园之门 S20–T21 · 小院 D5–E6。';
     else if(k>0)info+='<br>与主片无共边连接。入口和通行方式待核。';
     else if(paths.has(y*W+x))info+='<br>建议留路，优先保障通行。';
     const delta=[x===18?'':(x<18?'左':'右')+Math.abs(x-18)+' 格',y===19?'':(y<19?'上':'下')+Math.abs(y-19)+' 格'].filter(Boolean);
     info+='<br>'+(delta.length?'距门左上角 S20　'+delta.join('，'):'门区左上角 · 全图量距原点');
     if(mode==='items'||mode==='garden'){
       info+='<br>'+window.BayDrawing.floors[G.layerAt(x,y,docs)];
       if(hits.length)info+='　'+hits.map(m=>label(catalog[m.key].name+(m.note&&m.note!==catalog[m.key].name?' · '+m.note:''))).join('、')
     }
   }
 }
 $('info').innerHTML='<b>'+msg+'</b><p>'+info+'</p>'+(!box&&!measuring?'<small>第 '+(y+1)+' 行　'+A.lines(y)+' 列 · '+A.rowCount(y)+' 格</small>':'');
 $('edit').disabled=z<0||measuring;
 $('heading').textContent=ground?'按共边分块':'分区面积';
 $('regions').innerHTML=(ground?names:regions.map(r=>r.name)).map((n,i)=>'<button data-ri="'+i+'" aria-pressed="'+((ground?k:z)===i)+'"><i style="background:'+(ground?'#cfe0d3':A.palette[i])+'"></i>'+n+'<span>'+(ground?sizes[i]:nSize[i])+' 格</span></button>').join('');
 $('advice').textContent=ground?'按上、下、左、右相邻统计。分开的轮廓之间是否有桥或传送点，原图未说明。':regions[z]?.note||'选取轮廓内的一格查看设计建议。';
}
function center(){
 const s=sheet.clientWidth/vw;
 area.scrollLeft=(px+(x+.5)*unit)*s-area.clientWidth/2;
 area.scrollTop=(py+(y+.5)*unit)*s-area.clientHeight/2
}
function locate(a,b,pan=true){
 if(!valid(a,b))return;
 x=a;y=b;
 if(measuring&&!box)box=[x,y,x,y];
 else if(measuring){box=[box[0],box[1],x,y];measuring=false}
 else box=null;
 details();if(pan)center()
}
function preset(i,style=mode){
 measuring=false;box=null;[x,y]=presets[i];mode=style;paint();center();
 if(typeof pickZone==='function')pickZone(i);
}
window.BayView={preset};
$('clock').onclick=e=>{const b=e.target.closest('[data-night]');if(!b)return;night=!!+b.dataset.night;paint()};
$('tours').onclick=e=>{
 const b=e.target.closest('[data-tour]');if(!b)return;
 tour=+b.dataset.tour;measuring=false;box=null;
 if(tour){
    night=tour===3;const t=G.tours[tour];x=t.stops[0][0]-1;y=t.stops[0][1]-1
 }else{x=18;y=19}
 paint();if(zoom>1)center()
};
$('walk').onclick=e=>{
 const b=e.target.closest('[data-stop]');if(!b)return;const [a,c]=G.tours[tour].stops[+b.dataset.stop];
 measuring=false;locate(a-1,c-1);
};
$('lines').onchange=paint;
function ledger(){
 const keys=['wood','road','stone','check'],total=[0,0,0,0,0,0,0];
 const tbody=G.scope.map((doc,z)=>{
   const pieces=doc.list,cols=[pieces.length,pieces.filter(m=>m.key==='lamp').length,pieces.filter(m=>m.key==='flower').length,0,0,0,0];
   cellsInRegion(z,(x,y)=>{const i=keys.indexOf(G.layerAt(x,y));if(i>=0)cols[i+3]++});
   cols.forEach((v,i)=>total[i]+=v);
   return '<tr><td>'+regions[z].name+'</td><td>'+cols.join('</td><td>')+'</td></tr>'
 }).join('');
 $('bill').innerHTML='<table><thead><tr><th>分区</th><th>共计</th><th>灯</th><th>矮花</th><th>木板</th><th>砖路</th><th>卵石</th><th>棋盘</th></tr></thead><tbody>'+tbody+'<tr><th>全岛</th><th>'+total.join('</th><th>')+'</th></tr></tbody></table>';
}
function cellsInRegion(z,fn){for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(get(x,y)===z)fn(x,y)}
ledger();
$('places').onclick=()=>{
 const csv=G.placementCSV();
 const el=document.createElement('a');el.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));el.download='松灯湾_双廊花庭摆位总表.csv';el.click();setTimeout(()=>URL.revokeObjectURL(el.href),30000);
};
$('modes').onclick=e=>{const btn=e.target.closest('button');if(!btn)return;mode=btn.dataset.mode;paint()};
$('labels').onchange=paint;
$('regions').onclick=e=>{
 const row=e.target.closest('[data-ri]');if(!row)return;
 const i=+row.dataset.ri;
 if(mode==='land'){measuring=false;locate(...groups[i])}
 else preset(i)
};
$('area').onclick=()=>{measuring=!measuring&&!box;box=null;details()};
$('yard').onclick=()=>{measuring=false;box=[15,15,22,23];x=18;y=19;details();center()};
document.querySelectorAll('[data-at]').forEach(btn=>btn.onclick=()=>{measuring=false;locate(...btn.dataset.at.split(',').map(Number))});
$('jump').onsubmit=e=>{
 e.preventDefault();
 const val=$('address').value.trim().toUpperCase(),ab=val.match(/^([A-Z]|A[A-L])\s*(\d{1,2})$/),xy=val.match(/^(\d{1,2})[\s,，、×]+(\d{1,2})$/);
 const a=ab?ab[1].at(-1).charCodeAt(0)-65+(ab[1].length-1)*26:xy?Number(xy[1])-1:-1;
 const b=+(ab||xy||[])[2]-1;
 if(!valid(a,b)){$('info').textContent='列号 1–38，行号 1–42。可填 X29 或 24,29。';return}
 locate(a,b)
};
$('edit').onclick=()=>{
 if(region()<0)return;
 if(mode==='garden'&&window.BayWorkspace.plan()!=='双廊花庭')window.BayWorkspace.useGarden();
 window.BayWorkspace.open(region(),x,y);
 if(typeof pickZone==='function')pickZone(region());
 document.getElementById('s-pan').scrollIntoView({block:'center'})
};
const old=document.getElementById('goGrid');
if(old){
 const open=old.onclick;
 old.onclick=e=>{if(region()>=0)pickZone(region());open?.(e)}
}
$('rows').innerHTML=Array.from({length:H},(_,i)=>'<tr><td><button data-row="'+i+'">'+(i+1)+'</button></td><td>'+A.lines(i)+'</td><td>'+A.rowCount(i)+'</td><td>'+(i===19||i===20?2:0)+'</td></tr>').join('');
$('rows').onclick=e=>{const btn=e.target.closest('button');if(!btn)return;
 const r=+btn.dataset.row;measuring=false;box=[0,r,37,r];x=window.BayPlan.spans[r][0]?.[0]-1;if(!Number.isInteger(x))x=18;y=r;details();center();area.scrollIntoView({block:'center'})
};
$('csv').onclick=()=>{
 const rows=[['列','行','全图坐标','地形','共边分块','建议分区','区内坐标','建议留路','相对S20向右（格）','相对S20向下（格）']];
 for(let b=0;b<H;b++)for(let a=0;a<W;a++){
   const z=get(a,b),r=regions[z];
   rows.push([a+1,b+1,code(a,b),z<0?'轮廓外':grey(a,b)?'家园之门':'白地',names[blocks[b][a]]||'',r?.name||'',r?code(a-r.x,b-r.y):'',paths.has(indexKey(a,b))?'是':'',a-18,b-19])
 }
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
 link.download='松灯湾_14级逐格坐标.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
};
const indexKey=(a,b)=>b*W+a;
function scale(v){zoom=Math.min(4,Math.max(1,v));paint();center()}
$('minus').onclick=()=>scale(zoom-.5);$('plus').onclick=()=>scale(zoom+.5);$('reset').onclick=()=>scale(1);
let drag;
sheet.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 drag={a:e.clientX,b:e.clientY,l:area.scrollLeft,t:area.scrollTop};
 if(e.pointerType==='mouse')sheet.setPointerCapture(e.pointerId)
};
sheet.onpointermove=e=>{
 if(!drag||!e.isPrimary||e.pointerType!=='mouse')return;
 const dx=e.clientX-drag.a,dy=e.clientY-drag.b;
 if(Math.abs(dx)+Math.abs(dy)>5){drag.moved=true;area.scrollLeft=drag.l-dx;area.scrollTop=drag.t-dy}
};
sheet.onpointercancel=()=>drag=null;
sheet.onpointerup=e=>{
 if(!drag||!e.isPrimary)return;
 const last=drag;drag=null;if(last.moved)return;
 const r=sheet.getBoundingClientRect(),s=vw/r.width;
 locate(Math.floor(((e.clientX-r.left)*s-px)/unit),Math.floor(((e.clientY-r.top)*s-py)/unit),false)
};
area.onkeydown=e=>{
 const delta={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
 if(delta){e.preventDefault();const a=x+delta[0],b=y+delta[1];if(valid(a,b)){x=a;y=b;if(!measuring)box=null;details();center()}}
 if(e.key==='Enter'){e.preventDefault();locate(x,y)}
};
window.addEventListener('bay-layout',()=>mode==='items'?paint():details());
paint()
})();
