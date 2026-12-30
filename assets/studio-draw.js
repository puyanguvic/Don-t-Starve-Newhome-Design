window.BayDrawing=(()=>{
'use strict';
const {regions,cells,W,paths,bridges}=window.BayPlan;
const {catalog,loc,col,dec,dims,hasFront,access,road,lanes,stages}=window.BayStudio;
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const rect=(x,y,w,h,c,attr='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" '+attr+'/>';
const label=(x,y,t,n=17,c='#22493d',anchor='middle',weight=600)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+n+'" text-anchor="'+anchor+'" font-weight="'+weight+'">'+esc(t)+'</text>';
const iconId=k=>(catalog[k].custom?'fit-':'oldfine-')+k;
const symbol=(key,x,y,w,h)=>'<use xlink:href="#'+iconId(key)+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>';
const badge=key=>'<svg xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 100 100" aria-hidden="true">'+symbol(key,2,2,96,96)+'</svg>';
const patterns=[
 ['mini',10,'<path d="M0 10V0H10" fill="none" stroke="#345940" stroke-opacity=".26" stroke-width=".85"/>'],
 ['mid',40,'<path d="M0 40V0H40" fill="none" stroke="#3d684f" stroke-opacity=".29" stroke-width="1.25"/>'],
 ['check',40,'<rect width="40" height="40" fill="#f9f5e7"/><path d="M20 0L40 20L20 40L0 20Z" fill="#7fa8b4"/><path d="M20 5L35 20L20 35L5 20Z" fill="#95b8be"/>'],
 ['road',40,'<rect width="40" height="40" fill="#ddc9a5"/><path d="M0 0H40M0 20H40M10 0V20M30 20V40" stroke="#fff9e6" stroke-width="2" opacity=".65"/>'],
 ['wood',40,'<rect width="40" height="40" fill="#d7ae81"/><path d="M0 0H40M0 10H40M0 20H40M0 30H40M10 0V10M20 10V20M30 20V30M0 30V40" stroke="#a67754" stroke-width="1.1" opacity=".67"/>'],
 ['bank',16,'<path d="M-4 4L4 -4M0 16L16 0M12 20L20 12" stroke="#487267" stroke-opacity=".24" stroke-width="2.5"/>'],
 ['stone',40,'<rect width="40" height="40" fill="#d7d9ce"/><path d="M0 5L15 0L25 10L20 22L8 22L0 14M20 22L30 30L40 28M25 10L40 5M0 28L8 22M30 30L25 40M8 22L15 40" stroke="#b3b8aa" fill="none" stroke-width="1.3"/>']
].map(([k,n,s])=>'<pattern id="st-'+k+'" patternUnits="userSpaceOnUse" width="'+n+'" height="'+n+'">'+s+'</pattern>').join('');
const pattern=k=>'url(#st-'+k+')';
const defs=window.BaySymbols.replaceAll('bay-','oldfine-')+window.BayArt+'<defs>'+patterns+'</defs>';
const floors={grass:'草地',check:'蓝白棋盘',road:'砖路',stone:'卵石',wood:'木板'};
function floor(z,x,y,paint){
 const r=regions[z],u=x+r.x,v=y+r.y,t=v*W+u;
 if(cells[v][u]!==z)return '';
 return paint[x+','+y]||(bridges.has(t)?'wood':z===0&&(x===3||x===4)&&[1,2,4,5].includes(y)?'check':paths.has(t)?(z===3||z===5?'wood':z===4||z===1&&v===16||z===2&&v===11?'stone':'road'):'grass')
}
const at=(m,c,a='')=>rect(m.x*10,m.y*10,m.w*10,m.h*10,c,a);
const fillColors=['#305f51','#ae7028','#437691','#99696a'];
function draw(z,list,paint={},opt={}){
 const r=regions[z], w=r.w*80,h=r.h*80,vw=w+80,vh=h+80,sel=list.find(m=>m.id===opt.id);
 let layer='',axis='',tiles='',top='';
 for(let i=0;i<r.w;i++)axis+=label(40+80*i,-12,col(i),19)+label(40+80*i,h+25,col(i+r.x),16,'#707f72');
 for(let i=0;i<r.h;i++)axis+=label(-20,47+80*i,i+1,19)+label(w+20,46+80*i,r.y+i+1,16,'#707f72');
 for(let y=0;y<r.h;y++)for(let x=0;x<r.w;x++){
   const f=floor(z,x,y,paint),a=x*80,b=y*80;
   if(!f){tiles+=rect(a,b,80,80,'#deece9')+rect(a,b,80,80,pattern('bank'));continue}
   tiles+=rect(a,b,80,80,f==='grass'?((x+y)%2?'#dbe6c5':'#e1eacd'):pattern(f));
   if(opt.grid!==false)tiles+=rect(a,b,80,80,pattern('mini'))+rect(a,b,80,80,pattern('mid'));
   tiles+=rect(a,b,80,80,'none','stroke="#456454" stroke-opacity=".65" stroke-width="1.35"');
 }
 const chip=(x,y,t,bg='#fffaf0',fg='#285142',n=16,len=t.length*n+20)=>rect(x-len/2,y-14,len,27,bg,'rx="8" opacity=".96"')+label(x,y+6,t,n,fg);
 if(z===3)tiles+=chip((23-r.x)*80+40,(28-r.y)*80+40,'X29 留路','#984e22','white',14,76);
 if(z===0){
  if(!list.some(m=>m.y<8)&&!Object.keys(paint).some(k=>k.endsWith(',0')))tiles+=chip(280,40,'B1–F1  ·  草带 5 格','#f8f8e8','#436456',17,200);
  if(opt.lanes!==false){
   for(const [x,y,b,d] of lanes)tiles+=rect(x*10,y*10,b*10,d*10,'#fffae6','fill-opacity=".43" stroke="#966c35" stroke-width="1.4" stroke-dasharray="7 6"');
   tiles+='<path d="M320 80V720" stroke="#194b4b" stroke-width="2" stroke-dasharray="8 6" opacity=".68"/>';
   tiles+=chip(320,280,'双柱横路','#785636','#fff9e9')+chip(320,520,'门前横路','#785636','#fff9e9')+chip(320,670,'向南','#2a554a','#fff9e9',15,68);
  }
  if(!list.some(m=>m.key!=='carpet'&&window.BayStudio.intersects(m,{x:56,y:32,w:8,h:8})))tiles+=rect(566,326,68,68,'#fffdf0','rx="9" fill-opacity=".53" stroke="#628371" stroke-width="2" stroke-dasharray="5 4"')+label(600,356,'H5',17)+label(600,377,'留空',15);
 }
 if(sel&&hasFront(sel))tiles+=at(access(sel),'#ffcf67','fill-opacity=".83" stroke="#b87918" stroke-dasharray="4 3" stroke-width="2"');
 const taken=[];
 for(const m of [...list].sort((a,b)=>(a.key==='carpet'?0:a===sel?2:1)-(b.key==='carpet'?0:b===sel?2:1))){
  const c=catalog[m.key],mw=10*m.w,mh=10*m.h,a=m.rot%2?mh:mw,b=m.rot%2?mw:mh,active=m===sel;
  const name=m.id+'  '+c.name+(m.note?' · '+m.note:'');
  const warn=road(z,m),quiet=opt.stage!==undefined&&m.stage>opt.stage;
  layer+='<g opacity="'+(quiet?(active?'.52':'.15'):'1')+'" data-m="'+esc(m.id)+'" transform="translate('+m.x*10+' '+m.y*10+')" style="touch-action:none;cursor:'+(m.lock?'default':'grab')+'"><title>'+esc(name+'  '+loc(z,m)+'  '+dims(m)+' 格')+'</title>';
  layer+=rect(0,0,mw,mh,active?'#fff5c4':'#fffcf0','fill-opacity="'+(active?'.9':'.43')+'" stroke="'+(active?'#b74d18':warn?'#b44625':'#315143')+'" stroke-opacity="'+(active||warn?1:.65)+'" stroke-width="'+(active?3:1.2)+'" rx="2"');
  layer+='<g transform="translate('+mw/2+' '+mh/2+') rotate('+90*m.rot+')" pointer-events="none">'+(m.key==='gate'?symbol('gate',-a*.39,-b*.39,a*.78,b*.78):symbol(m.key,-a/2,-b/2,a,b))+'</g>';
  if(m.lock)layer+='<circle cx="2" cy="2" r="6" fill="#254c44" stroke="white" stroke-width="1.8"/>';
  layer+='</g>';
  if(active)top+=rect(m.x*10-4,m.y*10-4,mw+8,mh+8,'none','stroke="#ae4b1c" stroke-width="2" rx="5"');
  if(!quiet&&opt.labels!==false&&m.key!=='carpet'&&(c.g<5||c.g===6||m.key==='column')&&m.w>=2.5){
   if(z&&['flower','tree','lamp','fence','grass','shrub','sapling'].includes(m.key)&&!active)continue;
   const nm=({gate:'家园之门',store:'仓库',chest:'木箱',science:'科学',alchemy:'炼金',pot:'锅',rack:'晾架',mill:'加工机',sapling:'苗',grass:'草',shrub:'果丛',column:'柱'})[m.key]||c.name;
   const len=nm.length*15+12, cx=Math.max(len/2,Math.min(w-len/2,m.x*10+mw/2));
   for(const cy of [m.y*10+mh+14,m.y*10-14]){
    const box={x:(cx-len/2)/10,y:(cy-13)/10,w:len/10,h:2.6};
    if(cy<12||cy>h-12||[...list,...taken].some(o=>window.BayStudio.intersects(o,box)))continue;
    taken.push(box);top+=rect(cx-len/2,cy-11,len,22,active?'#9f4218':'#fffdf3','rx="6" opacity=".96"')+label(cx,cy+5,nm,15,active?'white':'#233f38');break
   }
  }
 }
 let board='<g transform="translate(40 40)">'+axis+rect(0,0,w,h,'#e1eedf','stroke="#47695a" stroke-width="2"')+tiles+layer+'<g pointer-events="none">'+top+'</g></g>';
 let width=vw,height=vh;
 if(opt.print){
   const sw=392,lines=Math.max(27,list.length),row=26;
   width=vw+sw+48;height=Math.max(vh,lines*row+70)+190;
   const xx=vw+34;
   let legend=rect(0,0,width,height,'#fbfaf3')+rect(0,0,width,90,'#173e35')+label(30,41,'松灯湾   /   '+r.name+'  ·  '+opt.title,26,'#fffcf2','start')+label(31,69,'上、左读区内坐标    下、右读全图坐标    每个铺地大格分为 8 × 8 小格',16,'#d2e2d3','start',400)+label(width-28,55,'图上试排   /   '+list.length+' 件',18,'#e8cf95','end')+label(xx,132,'设施与用途',17,'#254c44','start')+label(xx+202,132,'起格 + 偏移',16)+label(xx+318,132,'宽 × 深',16);
   [...list].sort((a,b)=>a.y-b.y||a.x-b.x).forEach((m,i)=>{
     const y=158+i*row, k=catalog[m.key],n=m.key==='chest'&&m.note?'木箱·'+m.note:k.name;
     if(i%2===0)legend+=rect(xx-5,y-18,sw-18,row,'#eef1e7');
     legend+=symbol(m.key,xx,y-16,20,20)+label(xx+28,y,n.slice(0,8),14,'#244a3e','start')+label(xx+202,y,loc(z,m).split('–')[0]+' + '+dec(m.x%8)+','+dec(m.y%8),14)+label(xx+318,y,dec(m.w)+' × '+dec(m.h),14,fillColors[m.stage]);
   });
   board=legend+'<g transform="translate(12 102)">'+board+'</g>'+label(28,height-48,'偏移从起格左上角向右、向下计数。偏移和宽深都以小格计。尺寸为设计建议，按游戏摆放预览复核。',16,'#374f42','start')+label(28,height-21,'地形参考十七里《家园地图》。斜线在本区之外。家园之门为 S20–T21，对应小院 D5–E6。',15,'#526b60','start',400)
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 '+width+' '+height+'" role="img" aria-label="'+r.name+'精细摆位图" font-family="Noto Sans CJK SC,Microsoft YaHei,PingFang SC,sans-serif">'+defs+board+'</svg>'
}
return {draw,badge,esc,floors,floor}
})();
