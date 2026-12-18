// Snapshot is decoded locally. Coordinates are stored in the photograph's pixel space.
(() => {
  'use strict';
  const corners = ['左上', '右上', '右下', '左下'];
  const style = `
  dialog.bay-ruler{width:min(94vw,1060px);height:auto;max-width:98vw;max-height:94dvh;overflow:auto;padding:clamp(14px,2vw,24px);background:#fbfaf5;color:#193e35}
  .bay-ruler .br-line{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
  .bay-ruler .br-top,.bay-ruler .br-bottom{justify-content:space-between}
  .bay-ruler .br-top strong{font:700 clamp(1.1rem,2.2vw,1.45rem)/1.45 var(--serif,serif)}
  .bay-ruler button{display:inline-flex;align-items:center;justify-content:center;min-height:40px;font-weight:600;background:#fffef9;border:1px solid #c7d1c5;padding:6px 14px;border-radius:8px;line-height:1.4}
  .bay-ruler button:disabled{opacity:.46;cursor:default}
  .bay-ruler button:enabled:hover{border-color:#194e41}
  .bay-ruler .br-primary{background:#174e42;color:#fff;border-color:#174e42}
  .bay-ruler .br-select{margin:16px 0 12px}
  .bay-ruler .br-tile label{display:flex;align-items:center;gap:6px}
  .bay-ruler .br-tile input{font-size:1rem;width:58px;min-height:38px;padding:4px}
  .bay-ruler .br-guide{font-size:.91rem;line-height:1.55;color:#526760}
  .bay-ruler .br-sign{background:#ebf0e8;border-radius:9px;padding:10px 13px;margin:12px 0 8px;line-height:1.5;font-weight:600}
  .bay-ruler .br-sign.br-warn{background:#fff0da;color:#8d3d1f}
  .bay-ruler .br-view{max-height:50dvh;min-height:90px;overflow:auto;overscroll-behavior:contain;background:#e0e7de;border-radius:9px}
  .bay-ruler .br-view canvas{display:block;cursor:crosshair;margin:0 auto;max-width:none;touch-action:pan-x pan-y;user-select:none}
  .bay-ruler .br-bottom{margin:12px 0;padding-bottom:12px;border-bottom:1px solid #d2dbd0}
  .bay-ruler .br-zoom button{width:38px;padding:4px;font-size:1.18rem}
  .bay-ruler .br-zoom output{font-variant-numeric:tabular-nums;font-size:.9rem}
  .bay-ruler .br-ok{margin-left:auto;align-self:center}
  .bay-ruler .br-tip{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
  .bay-ruler .br-tip p{flex:1 1 260px}
  @media (max-width:600px){
    .bay-ruler .br-line{gap:6px}
    .bay-ruler .br-bottom{row-gap:10px}
    .bay-ruler button{font-size:.9rem;padding:6px 10px}
    .bay-ruler .br-guide{font-size:.85rem}
    .bay-ruler .br-sign{font-size:.93rem}
    .bay-ruler .br-ok{width:100%}
    .bay-ruler .br-view{max-height:43dvh}
    .bay-ruler .br-select .br-tile{flex:1 0 100%;margin-top:4px}
  }`;

  // Homography from the unit square to a plane in the screenshot and its inverse.
  function calibrate(points, width, height) {
    if (points.length < 4 || !Number.isInteger(width) || !Number.isInteger(height) ||
        width < 1 || height < 1 || width > 100 || height > 100) return null;
    const [a,b,c,d] = points;
    const diff = (p,q) => [p[0]-q[0], p[1]-q[1]];
    const cross = (p,q) => p[0]*q[1] - p[1]*q[0];
    const edges = [diff(b,a),diff(c,b),diff(d,c),diff(a,d)];
    const len = e => Math.hypot(...e);
    if (edges.some((e,i) => {
      const f = edges[(i+1)%4];
      return len(e)<4 || cross(e,f) < Math.max(32, .05*len(e)*len(f));
    })) return null;
    const dx = diff(b,c), dy = diff(d,c), off = diff(diff(a,b),diff(d,c));
    const u = cross(off,dy)/cross(dx,dy), v = cross(dx,off)/cross(dx,dy);
    const A = b[0]*(1+u)-a[0], B = d[0]*(1+v)-a[0], C = a[0];
    const D = b[1]*(1+u)-a[1], E = d[1]*(1+v)-a[1], F = a[1];
    const denom = [1, 1+u, 1+v, 1+u+v];
    if (Math.min(...denom) < .04*Math.max(...denom)) return null;
    function project(x,y) {
      x /= width;
      y /= height;
      const z = u*x + v*y + 1;
      return z>1e-7 ? [(A*x+B*y+C)/z, (D*x+E*y+F)/z] : null;
    }
    function unproject([x,y]) {
      const p = A-u*x, q = B-v*x, r = D-u*y, s = E-v*y;
      const det = p*s-q*r;
      if (Math.abs(det) < 1e-8) return null;
      const xx = ((x-C)*s - (y-F)*q) / det, yy = (p*(y-F) - r*(x-C)) / det;
      const z = 1+u*xx+v*yy;
      if (z<=0 || z>10*Math.max(...denom)) return null;
      return [width*xx,height*yy];
    }
    return {project,unproject};
  }

  function measure(frame, start, end) {
    const a = frame.unproject(start), b = frame.unproject(end);
    if (!a || !b || b[0]-a[0]<.01 || b[1]-a[1]<.01) return null;
    const outline = [start,frame.project(b[0],a[1]),end,frame.project(a[0],b[1])];
    if (outline.some(p=>!p)) return null;
    return {w:+(b[0]-a[0]).toFixed(2), h:+(b[1]-a[1]).toFixed(2), outline, a, b};
  }

  function open(name,callback) {
    if (document.querySelector('dialog.bay-ruler[open]')) return;
    const dialog=document.createElement('dialog');
    dialog.className='bay-ruler';
    dialog.setAttribute('aria-labelledby','br-title');
    dialog.innerHTML=`
      <style>${style}</style>
      <div class="br-line br-top"><strong id="br-title"></strong><button data-el="cancel">取消</button></div>
      <div class="br-line br-select">
        <input hidden data-el="file" type="file" accept="image/png,image/jpeg,image/webp" aria-label="本地家园截图">
        <button class="br-primary" data-el="choose">选择本地截图</button>
        <div class="br-line br-tile">
          <span>参照地皮</span>
          <label>横向<input type="number" inputmode="numeric" min="1" max="100" value="2" data-el="cols"></label>
          <label>纵向<input type="number" inputmode="numeric" min="1" max="100" value="2" data-el="rows"></label>
        </div>
      </div>
      <p class="br-guide">选一张同时看得清铺地接缝和建筑底座的截图。在同一平面选一片完整的矩形地皮，填入实际块数。沿边线依次点左上、右上、右下、左下四个外角。</p>
      <div role="status" aria-live="polite" class="br-sign" data-el="status"></div>
      <div class="br-view" data-el="frame" hidden><canvas data-el="canvas" aria-label="在截图上依次点选参照地皮和底座"></canvas></div>
      <div class="br-line br-bottom" data-el="tools" hidden>
        <div class="br-line"><button data-el="undo">退一步</button><button data-el="reset">重选点位</button></div>
        <div class="br-line br-zoom"><button data-el="minus" aria-label="缩小截图">−</button><output data-el="zoom">100%</output><button data-el="plus" aria-label="放大截图">＋</button></div>
      </div>
      <div class="br-tip"><p class="br-guide">图片只在本机临时打开，关闭后释放。按地皮方向量地面上的底座，避开屋檐和阴影。结果是截图估算，游戏碰撞范围请用摆放预览核实。</p>
        <button class="br-primary br-ok" data-el="accept" disabled>采用估算尺寸</button></div>`;
    const ui = Object.fromEntries([...dialog.querySelectorAll('[data-el]')].map(el=>[el.dataset.el,el]));
    dialog.querySelector('#br-title').textContent='截图量格 · '+name;
    const ctx=ui.canvas.getContext('2d');
    let img=null, points=[], scale=1, zoom=1, result=null, photoUrl='', observer;
    const width=()=>Number(ui.cols.value), height=()=>Number(ui.rows.value);
    const status=(text,error=false)=>{
      ui.status.textContent=text;
      ui.status.classList.toggle('br-warn',error);
    };
    const redraw=()=>{
      const n=points.length, w=width(), h=height();
      const frame = calibrate(points,w,h);
      result = n===6 && frame ? measure(frame,points[4],points[5]) : null;
      ui.accept.disabled=!result;
      ui.reset.disabled=ui.undo.disabled=!n;
      ui.minus.disabled=zoom<=1;
      ui.plus.disabled=zoom>=4;
      ui.zoom.value=Math.round(100*zoom)+'%';
      if (!img) return status('先选截图。支持 PNG、JPG 和 WebP。');
      if (!Number.isInteger(w) || !Number.isInteger(h) || Math.min(w,h)<1 || Math.max(w,h)>100) {
        status('参照地皮的横向和纵向块数都需填写 1 到 100 之间的整数。',true);
      } else if (n<4) status('第 1 步 · 参照范围　'+(n+1)+'/4　点选'+corners[n]+'角');
      else if (!frame) status('四角过近、交叉或共线。请退一步，按顺时针重新点选。',true);
      else if (n<6) status('第 2 步 · 底座范围　'+(n-3)+'/2　沿白色网格方向点选底座'+(n===4?'左上':'右下')+'角');
      else if (!result) status('两点未形成有效底座。请退一步，沿地皮方向从左上量到右下。',true);
      else {
        const off=result.a.some(v=>v<-.01)||result.b[0]>w+.01||result.b[1]>h+.01;
        status('横向约 '+result.w+' 格 × 纵向约 '+result.h+' 格'+(off?'　超出参照范围，建议扩大参照区域后复核。':'　1 格对应 1 块地皮。'),off);
      }
      const cssWidth=Math.min(ui.frame.clientWidth, .49*innerHeight*img.naturalWidth/img.naturalHeight)*zoom;
      if (cssWidth<1) return;
      scale=cssWidth/img.naturalWidth;
      ui.canvas.style.width=cssWidth+'px';
      ui.canvas.style.height=(scale*img.naturalHeight)+'px';
      const ratio=Math.min(2,devicePixelRatio||1,4096/(scale*Math.max(img.naturalWidth,img.naturalHeight)));
      ui.canvas.width=Math.round(cssWidth*ratio);
      ui.canvas.height=Math.round(scale*img.naturalHeight*ratio);
      ctx.setTransform(ratio,0,0,ratio,0,0);
      ctx.drawImage(img,0,0,cssWidth,scale*img.naturalHeight);
      const line=(ps,color,thickness,close=false,fill='')=>{
        ctx.beginPath();
        ps.forEach(([x,y],i)=>i ? ctx.lineTo(x*scale,y*scale) : ctx.moveTo(x*scale,y*scale));
        if(close)ctx.closePath();
        if(fill){ctx.fillStyle=fill;ctx.fill()}
        ctx.strokeStyle='#0d292ad9';ctx.lineWidth=thickness+1.6;ctx.stroke();
        ctx.strokeStyle=color;ctx.lineWidth=thickness;ctx.stroke();
      };
      if(frame){
        for(let x=1;x<w;x++)line([frame.project(x,0),frame.project(x,h)],'#ffffffe5',1.2);
        for(let y=1;y<h;y++)line([frame.project(0,y),frame.project(w,y)],'#ffffffe5',1.2);
      }
      if(n>1)line(points.slice(0,4),frame||n<4?'#87ffdc':'#fc8367',2,n>=4);
      if(result)line(result.outline,'#ffda79',2.5,true,'#efae3a55');
      points.forEach(([x,y],i)=>{
        const ax=scale*x, ay=scale*y;
        ctx.beginPath();ctx.arc(ax,ay,4,0,Math.PI*2);
        ctx.fillStyle=i<4?'#87ffdc':'#ffda79';ctx.fill();
        ctx.lineWidth=1.5;ctx.strokeStyle='#143c34';ctx.stroke();
        ctx.font='bold 14px system-ui';ctx.lineWidth=3;
        const nx=ax+(ax>cssWidth-24?-17:7),ny=ay+(ay<22?19:-6);
        ctx.strokeText(i+1,nx,ny);ctx.fillText(i+1,nx,ny);
      });
    };
    ui.canvas.onclick=e=>{
      if(!img||points.length>=6)return;
      const b=ui.canvas.getBoundingClientRect();
      const next=[(e.clientX-b.left)*img.naturalWidth/b.width,(e.clientY-b.top)*img.naturalHeight/b.height];
      const count=points.length;
      if(!(Number.isInteger(width())&&Number.isInteger(height())&&width()>0&&height()>0&&width()<=100&&height()<=100))return redraw();
      if(count===3&&!calibrate([...points,next],width(),height()))return status('四角过近、交叉或共线。请重新点左下角，或退一步调整其他点。',true);
      if(count>=4){
        const frame=calibrate(points,width(),height());
        if(!frame || !frame.unproject(next))return status('该点投影无效，请在参照区域附近重新点选。',true);
        if(count===5&&!measure(frame,points[4],next))return status('请沿地皮方向点选底座的右下角，或退一步重选左上角。',true);
      }
      points.push(next);redraw();
    };
    ui.cols.oninput=ui.rows.oninput=redraw;
    ui.undo.onclick=()=>{points.pop();redraw()};
    ui.reset.onclick=()=>{points=[];redraw()};
    function enlarge(amount) {
      const p=ui.frame, old=ui.canvas.getBoundingClientRect(), box=p.getBoundingClientRect();
      const x=(box.left+p.clientWidth/2-old.left)/old.width, y=(box.top+p.clientHeight/2-old.top)/old.height;
      zoom=Math.max(1,Math.min(4,zoom+amount));
      redraw();
      p.scrollLeft=x*ui.canvas.clientWidth-p.clientWidth/2;
      p.scrollTop=y*ui.canvas.clientHeight-p.clientHeight/2;
    }
    ui.minus.onclick=()=>enlarge(-.5);ui.plus.onclick=()=>enlarge(.5);
    ui.choose.onclick=()=>ui.file.click();
    ui.file.onchange=()=>{
      const file=ui.file.files[0];ui.file.value='';
      if(!file)return;
      if(!['image/png','image/jpeg','image/webp'].includes(file.type))return status('请选择 PNG、JPG 或 WebP 格式的截图。',true);
      if(photoUrl)URL.revokeObjectURL(photoUrl);
      const incoming=new Image(), url=URL.createObjectURL(file);
      photoUrl=url;
      img=result=null;
      ui.accept.disabled=true;
      ui.frame.hidden=ui.tools.hidden=true;
      status('正在读取本地截图…');
      incoming.onload=()=>{
        if(photoUrl!==url)return;
        URL.revokeObjectURL(url);photoUrl='';
        img=incoming;points=[];zoom=1;
        ui.frame.hidden=ui.tools.hidden=false;
        ui.choose.textContent='更换截图';
        redraw();ui.frame.scrollTo(0,0);
      };
      incoming.onerror=()=>{
        if(photoUrl!==url)return;
        URL.revokeObjectURL(url);photoUrl='';
        status('无法解码图片，请换一张完整的截图。',true);
      };
      incoming.src=url;
    };
    ui.cancel.onclick=()=>dialog.close();
    ui.accept.onclick=()=>{
      if(!result)return;
      const {w,h}=result;
      dialog.close();
      callback(w,h);
    };
    dialog.onclose=()=>{
      if(photoUrl)URL.revokeObjectURL(photoUrl);
      photoUrl='';img=null;
      observer?.disconnect();
      window.removeEventListener('resize',redraw);
      ui.canvas.width=ui.canvas.height=0;
      dialog.remove();
    };
    document.body.append(dialog);
    dialog.showModal();
    redraw();
    window.addEventListener('resize',redraw);
    if(window.ResizeObserver){
      let last=0;
      observer=new ResizeObserver(([entry])=>{
        if(img && entry.contentRect.width && Math.abs(entry.contentRect.width-last)>1){last=entry.contentRect.width;redraw()}
      });
      observer.observe(ui.frame);
    }
  }
  window.BayRuler=Object.freeze({open});
})();
