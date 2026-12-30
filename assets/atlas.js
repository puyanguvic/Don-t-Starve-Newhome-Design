// Coordinate rendering, planar connectivity and takeoffs on the level-14 outline.
window.BayAtlas=(()=>{
 'use strict';
 const {W,H,regions,cells,grey,spans,paths,routes}=window.BayPlan;
 const col=x=>x<26?String.fromCharCode(x+65):'A'+String.fromCharCode(x+39);
 const code=(x,y)=>col(x)+(y+1),get=(x,y)=>cells[y]?.[x]??-1,index=(x,y)=>y*W+x;
 const rect=(x,y,w,h,fill,other='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" '+other+'/>';
 const text=(x,y,msg,n=19,c='#23493e',a='middle',w=600)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="'+a+'" font-size="'+n+'" font-weight="'+w+'">'+msg+'</text>';
 const ink='#153f37',gold='#b5662b',bg='#fbfaf4';
 const names=['主地块','西北片','东北片','西南片','东南片'];
 const palette=['#f6db94','#c6dfb2','#efd0a4','#d3cce9','#b7d9e0','#efc4bd'];
 const deep=['#956029','#3c6a44','#9d542f','#615585','#346476','#924e53'];
 const blocks=Array.from({length:H},()=>Array(W).fill(-1));
 const nSize=Array(6).fill(0);
 const around=[[1,0],[0,1],[-1,0],[0,-1]];
 function flood(x,y,k){
   if(get(x,y)<0)return 0;
   const q=[[x,y]];blocks[y][x]=k;
   for(let j=0;j<q.length;j++){
    const [x,y]=q[j];nSize[get(x,y)]++;
    for(const [dx,dy] of around){
     if(get(x+dx,y+dy)<0||blocks[y+dy][x+dx]>=0)continue;
     blocks[y+dy][x+dx]=k;q.push([x+dx,y+dy]);
    }
   }
   return q.length
 }
 const sizes=[[18,19],[3,4],[28,3],[8,26],[30,26]].map(([x,y],k)=>flood(x,y,k));
 const count=sizes.reduce((a,b)=>a+b,0);
 const unit=30,px=51,py=45,vw=W*unit+px*2,vh=H*unit+py*2;
 const root=(w,h,body)=>'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" font-family="Noto Sans CJK SC,Microsoft YaHei,PingFang SC,sans-serif" role="img" aria-label="14 级家园地形，38 列 42 行" viewBox="0 0 '+w+' '+h+'">'+body+'</svg>';
 const lines=(y)=>spans[y].map(([l,r])=>l===r?l:l+'–'+r).join('、')||'无';
 const rowCount=y=>spans[y].reduce((n,[l,r])=>n+r-l+1,0);
 const span=(x1,y1,x2,y2)=>{
   let n=0,mark=0,road=0;const kinds=new Set();
   const left=Math.min(x1,x2),top=Math.min(y1,y2),w=Math.abs(x1-x2)+1,h=Math.abs(y1-y2)+1;
   for(let y=top;y<top+h;y++)for(let x=left;x<left+w;x++)if(get(x,y)>=0){
     n++;mark+=+grey(x,y);road+=+paths.has(index(x,y));kinds.add(blocks[y][x])
   }
   return {n,mark,road,left,top,w,h,pieces:kinds.size}
 };
 const tag=(x,y,t,fill=ink,fg=bg,sz=22)=>{
  const width=sz*Array.from(t).reduce((n,ch)=>n+(ch.charCodeAt(0)<128?.58:1),0)+24;
  return rect(x-width/2,y-sz*.93,width,sz*1.64,fill,'rx="9"')+text(x,y+sz*.24,t,sz,fg)
 };
 const line=(d,c,w,extra='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" '+extra+'/>';
 const gridDefs='<defs><pattern id="at-water" width="105" height="78" patternUnits="userSpaceOnUse"><rect width="105" height="78" fill="#dcece8"/><path d="M9 20q6 5 12 0t12 0M53 59q6 5 12 0t12 0" stroke="#b8d5ce" stroke-width="1.6" fill="none"/></pattern><pattern id="at-dots" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#e5eee8"/><circle cx="2.5" cy="2.5" r="1" fill="#a9bdb6"/></pattern></defs>';
 const place=(a,b,w,h)=>rect(a*unit,b*unit,w*unit,h*unit,'none','stroke="#b25126" stroke-width="3" stroke-dasharray="7 4"');
 function sheet(mode='zone',marks=true){
   const pure=mode==='land',route=mode==='route';
   let svg=gridDefs+rect(0,0,vw,vh,bg)+'<g transform="translate('+px+' '+py+')">';
   svg+=rect(0,0,W*unit,H*unit,pure?'url(#at-dots)':'url(#at-water)','stroke="#cad8cf" stroke-width="1.4"');
   const land=[],shore=[],border=[];
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){
     const z=get(x,y);if(z<0)continue;
     const l=x*unit,t=y*unit,r=l+unit,b=t+unit;
     const c=grey(x,y)?'#acb3b7':pure?'#fffefb':route?(blocks[y][x]===0?'#f5f3e5':'#dae1cd'):palette[z];
     land.push(rect(l,t,unit,unit,c,'stroke="'+(pure?'#859b8f':'#556c5a')+'" stroke-opacity="'+(pure?'.8':'.43')+'" stroke-width="1"'));
     const d=['M'+r+' '+t+'v30','M'+l+' '+b+'h30','M'+l+' '+t+'v30','M'+l+' '+t+'h30'];
     around.forEach(([dx,dy],j)=>{
       const adj=get(x+dx,y+dy);
       if(adj<0)shore.push(d[j]);else if(!pure&&!route&&adj!==z&&j<2)border.push(d[j])
     });
   }
   svg+=land.join('')+line(border.join(' '),'#6e7358',2.4)+line(shore.join(' '),ink,3.2,'stroke-linecap="square"');
   for(let x=0;x<W;x++){
     const v=x*unit+15,h=x===18||x===19;
     svg+=text(v,-13,x+1,19,h?gold:ink,'middle',h?800:550)+text(v,H*unit+28,col(x),17,h?gold:ink);
   }
   for(let y=0;y<H;y++){
     const v=y*unit+22,c=y===19||y===20?gold:ink;
     svg+=text(-25,v,y+1,19,c)+text(W*unit+25,v,y+1,19,c)
   }
   if(route){
    for(const road of routes){
      const d=road.map(([x,y],i)=>(i?'L':'M')+(x*unit-15)+' '+(y*unit-15)).join('');
      svg+=line(d,'#2c7363',10,'stroke-linecap="round" stroke-linejoin="round"')
    }
    for(const [x,y] of [[8,19],[14,13],[27,12],[27,25],[27,29],[27,37],[20,29],[11,32],[19,25],[18,22],[21,22]])svg+='<circle cx="'+(x*30-15)+'" cy="'+(y*30-15)+'" r="8" fill="#fff9e4" stroke="#235b4d" stroke-width="4"/>';
   }
   if(!pure){
     svg+=place(18,19,2,2)+rect(690,840,30,30,'#eb9a55','stroke="#8b411b" stroke-width="3"');
     if(route)svg+=line('M692 855h26','#8b411b',5);
   }
   if(marks&&!pure){
    if(!route){
     svg+=tag(570,422,'家园之门',ink,bg,22)+line('M570 440V563','#815834',2.2,'stroke-dasharray="7 6"');
     for(const [x,y,i] of [[585,690,0],[296,443,1],[879,386,2],[565,896,3],[685,1109,4],[330,978,5]])svg+=tag(x,y,regions[i].name,deep[i],'#fffdf6',23)
    }else{
     for(const [x,y,k] of [[295,451,'农田'],[886,409,'工坊'],[582,423,'家园之门'],[573,905,'侧台'],[641,1145,'南台地'],[332,994,'入口待核']])svg+=tag(x,y,k,ink,bg,23);
     svg+=line('M584 441V563','#815834',2.2,'stroke-dasharray="7 6"')
    }
    for(const [x,y,n] of [[193,189,1],[955,180,2],[330,1086,3],[960,902,4]])svg+=tag(x,y,names[n]+' '+sizes[n],bg,ink,20);
    svg+=line('M705 873V952H657',gold,2.5)+tag(592,957,'X29 窄口','#9a5123','#fffbee',20);
   }
   return svg+'</g>'
 }
 const art=(mode,marks=true)=>root(vw,vh,sheet(mode,marks));
 function poster(mode='zone'){
   const pure=mode==='land',route=mode==='route',w=1816,h=1606;
   const title=pure?'地形底图':route?'通行路线':'全岛分区图';
   const t=(x,y,a,n=23,c=ink,b=550)=>text(x,y,a,n,c,'start',b);
   let body=rect(0,0,w,h,bg)+rect(0,0,w,122,ink);
   body+=t(45,78,'松灯湾   /   14 级家园'+title,44,'#fffdf2',650)+text(w-50,71,'38 列   ×   42 行      /      827 格地形',29,'#f2d49c','end');
   body+='<g transform="translate(18 146)">'+sheet(mode)+'</g>';
   const x=1313;
   body+=line('M1280 174V1476','#b5c7bc',2);
   body+=t(x,204,'地形核算',32,ink,700)+t(x,254,'823 格白地  +  4 格家园之门',24)+t(x,297,'按上下左右相邻，合计 5 块。',23);
   names.forEach((name,i)=>{
    const y=360+i*46;
    body+=t(x,y,name,23)+text(1754,y,sizes[i]+' 格',23,ink,'end')+line('M'+x+' '+(y+15)+'H1754','#d0dbd2',1.5);
   });
   if(!pure&&!route){
    body+=t(x,632,'功能分区建议',31,ink,700);
    regions.forEach((r,i)=>{
      const y=699+i*50;
      body+=rect(x,y-23,26,26,palette[i],'rx="5" stroke="'+deep[i]+'"')+t(x+44,y,r.name)+text(1754,y,nSize[i]+' 格',23,ink,'end')
    });
    body+=t(x,1005,'分区数字含分配到该区的独立地块。',21,'#50695f')
   }else{
    body+=t(x,632,route?'通路预留':'数格方法',31,ink,700);
    const copy=route?['深绿线表示建议保留的走道。','第 19、22 行串起左右两翼。','往南先到第 25 行，再向东转。','第 27 列穿过南廊，中途向西可到侧台。','第 37 行横穿最南台地。','四个分离区域的连接方式仍需核实。']:['上、左、右沿用原图的数字编号。','下边的字母列与精排图对应。','每格按原图的格线计数。','格内铺装纹样不参与计算。','点纹区不在地形轮廓内。','灰色四格为家园之门，已计入总量。'];
    copy.forEach((a,i)=>body+=t(x,698+49*i,a,22));
   }
   body+=t(x,1082,'关键位置',31,ink,700);
   body+=t(x,1149,'S20–T21    /    家园之门',25,gold,650)+t(x,1195,'第 19–20 列、第 20–21 行，正好 2 × 2。',22)+t(x,1239,'小院 P16–W24 范围内有 69 格。',22);
   body+=t(x,1320,'X29    /    第 24 列 · 第 29 行',25,gold,650)+t(x,1364,'左侧 8 × 6 平台仅通过此格连入南廊。',22)+t(x,1408,'该格和两侧入口都建议保持通畅。',22);
   body+=line('M42 1517H1774','#bccbc2',2)+t(48,1572,'地形参考十七里《家园地图》   /   14 级全开按来图说明。地形格数包含预留空间，实际可建范围以游戏内为准。',23,'#476459');
   return root(w,h,body)
 }
 return {art,poster,get,code,col,lines,rowCount,sizes,blocks,count,names,nSize,palette,span,deep,vw,vh,unit,px,py,rect}
})();
