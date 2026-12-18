// Scheme coordinates are zero-based tile reservations, not game collision or unlock data.
window.BayPlan=(()=>{
  const regions=[
    ['归家小院',11,5,8,9,'#e6efdd','北侧第 1 排是草带参考范围。第 4、7 排留横路，第 5、6 排门庭居中。'],
    ['池畔菜园',0,6,11,8,'#deebcc','先认淡水，再选田址。每块田内的九点只表示种植坑。'],
    ['驿站与秋林',19,0,17,14,'#fae8c9','从仓库接驿站，向右到工坊，右上留出巴士小路。'],
    ['桥南广场',11,14,16,8,'#ede4ef','桥口向下接广场。右侧沼泽位置为推定，不跨水铺路。'],
    ['石岸遗迹',11,16,24,13,'#e5e5dc','沿右侧石笋绕到下方方台。冰面位置为推定。'],
    ['温泉松林',1,16,10,13,'#fae5de','从广场一侧木桥到泉边，再沿留白走进白树林。']
  ].map(([name,x,y,w,h,color,note],i)=>({name,x,y,w,h,color,note,i}));
  const W=36,H=29;
  const cells=Array.from({length:H},()=>Array(W).fill(-1)),paths=new Set(),bridges=new Set();
  function ground(z,x,y,w,h){for(let b=y;b<y+h;b++)for(let a=x;a<x+w;a++)cells[b][a]=z}
  function road(x,y,w,h,bridge=false){
    for(let b=y;b<y+h;b++)for(let a=x;a<x+w;a++){
      if(cells[b][a]<0)throw Error('Road outside plan '+a+','+b);
      paths.add(b*W+a);if(bridge)bridges.add(b*W+a)
    }
  }
  ground(0,11,6,8,8);ground(1,0,6,11,8);ground(-1,0,6,1,1);ground(-1,0,13,1,1);
  ground(2,19,6,16,8);ground(2,35,7,1,5);ground(2,21,2,13,5);ground(2,22,1,11,1);ground(2,23,0,9,1);
  ground(3,14,14,2,2);ground(3,11,16,9,6);ground(3,21,16,6,6);
  ground(4,28,16,7,5);ground(4,21,22,6,6);ground(4,11,23,10,5);ground(4,12,28,13,1);
  ground(5,10,18,1,1);ground(5,1,16,9,12);ground(5,2,28,7,1);
  road(1,8,33,1);road(1,11,32,1);road(13,6,1,8);road(16,6,1,8);
  road(14,6,2,2);road(14,12,2,2);road(14,14,2,2,true);road(14,16,2,6);road(11,18,9,1);
  road(23,3,1,9);road(22,3,10,1);road(31,3,1,3);road(28,4,1,5);road(33,8,1,4);
  road(23,18,1,8);road(12,25,12,1);road(29,18,5,1);
  road(10,18,1,1,true);road(8,18,2,1);road(3,17,5,1);road(3,18,1,6);road(7,18,1,4);road(4,21,3,1);road(3,24,4,1);road(6,25,1,3);
  road(5,6,1,2);road(4,9,1,2);
  const items=[],numbers=[0,0,0,0,0,0];
  const add=(z,name,key,x,y,w,h,tip,type='build')=>{
    const id='ABCDEF'[z]+String(++numbers[z]).padStart(2,'0');
    items.push({id,z,name,key,x,y,w,h,tip,type,kind:0,mw:null,mh:null})
  };
  const mark='mark',green='green';
  add(0,'家园之门','gate',14,9,2,2,'门框左上角为量距原点。先对齐电话，再确定左右。',mark);
  add(0,'仓库','store',17,6,2,2,'对准已有仓库，入口朝第 4 行横路。',mark);
  add(0,'烹饪锅 ①','pot',11,7,1,1,'先建这一口，朝下接菜园与仓库之间的路。');
  add(0,'烹饪锅 ②','pot',12,7,1,1,'备用位。第一口锅不够用时再补。');
  add(0,'普通木箱','chest',11,6,1,1,'放在锅旁，用普通木箱收纳厨房杂物。右侧留空，方便操作。');
  add(0,'晾肉架','rack',11,9,1,2,'靠近田边，操作侧面向下方横路。');
  add(0,'鸟笼','cage',12,9,1,2,'与晾架并排，留种后沿纵路回锅。');
  add(0,'电话','phone',17,9,1,1,'按原电话位置定向，前方留出操作位。',mark);
  add(0,'留空','empty',18,9,1,1,'电话右侧默认留空。想就近拿取火把或工具时，可在这里放一个普通木箱。',mark);
  add(0,'帐篷','tent',11,12,2,2,'出口向上，先留位置，解锁后搭建。');
  add(0,'科学机器','tool',17,12,1,2,'从第 7 行横路进入制作区。');
  add(0,'炼金引擎','tool',18,12,1,2,'解锁后再放，过窄时优先移到工坊一侧。');
  add(1,'淡水池','pond',1,6,2,2,'优先按实际水源定位，南边留出取水位。',mark);
  add(1,'衣柜','wardrobe',4,6,1,2,'作为门左区域的方向参照。',mark);
  add(1,'农田 ①','farm',2,9,1,1,'先在淡水旁试种，九点代表坑位。',green);
  add(1,'农田 ②','farm',3,9,1,1,'与第一块并排，东侧留出农具小路。',green);
  add(1,'农具箱','chest',5,9,1,1,'在田畔放一个普通木箱收纳农具。');
  add(1,'浆果丛','berry',5,10,6,1,'沿厨房方向种 6 丛，位置按实际间距调整。',green);
  add(1,'草丛','grass',1,12,8,1,'横向试排 8 丛，给移植后的草补肥。',green);
  add(1,'树苗','twig',1,13,8,1,'横向试排 8 株，留出岸边空位。',green);
  add(1,'田边灯','lamp',9,9,1,1,'照亮回厨房的路，避开出入口。');
  add(2,'幸存者驿站','post',20,6,3,2,'按已有木台接路，朝下留操作面。',mark);
  add(2,'货栈','shop',20,9,2,2,'正对驿站，从上方主路操作。',mark);
  add(2,'工坊','workshop',29,6,3,2,'工坊下方接主路，门口保留空地。',mark);
  add(2,'蠕虫巴士站','bus',23,1,3,2,'以实际站址为准，从下方小路直达。',mark);
  add(2,'木石箱','chest',29,9,1,1,'用普通木箱存放常用木石，靠近工坊。');
  add(2,'出行箱','chest',24,4,1,1,'在去巴士站的竖路东侧放普通木箱，收纳出行用品。');
  add(2,'蜂箱','hive',29,4,1,2,'蜂箱朝向采蜜小路。');
  add(2,'花带 ①','flower',26,4,2,1,'两格一段，留出纵路。',green);
  add(2,'花带 ②','flower',32,4,2,1,'第二段收在林缘。',green);
  add(2,'秋树群','tree',28,1,4,2,'优先保留原树，只疏理挡路位置。',green);
  add(2,'周转箱','chest',31,9,1,1,'在东侧用普通木箱暂存成品，避免绕回仓库。');
  add(3,'兽栏','pen',16,19,3,2,'入口朝上，接桥头广场。');
  add(3,'桥头灯 ①','lamp',13,16,1,1,'左灯位在通道外。');
  add(3,'桥头灯 ②','lamp',16,16,1,1,'与左灯对称，勿堵桥口。');
  add(3,'广场石柱','column',12,19,1,1,'保留原有石柱。',mark);
  add(3,'广场花带','flower',11,21,3,1,'左侧保持低矮视线。',green);
  add(3,'芦苇水塘','pond',24,16,2,2,'沼泽方向待核，暂作保护范围。',mark);
  add(4,'石笋群','rocks',24,23,2,2,'小路从石笋左侧绕行。',mark);
  add(4,'遗迹方台','ruin',14,23,2,2,'沿下侧进入，不从广场直接跨水。',mark);
  add(4,'冰岸','ice',30,16,2,2,'冰面方位为推定，先核实入口。',mark);
  add(4,'采集箱','chest',22,24,1,1,'在石径折角处用普通木箱暂存采集物。');
  add(4,'石径灯','lamp',20,26,1,1,'标记折返回程。');
  add(4,'方台矮花','flower',13,26,3,1,'沿方台南侧排布，留出石径。',green);
  add(5,'贝壳温泉','spring',4,18,3,3,'原泉口保留，北侧和南侧均留缺口。',mark);
  add(5,'泉边灯 ①','lamp',2,17,1,1,'照亮入口西侧。');
  add(5,'泉边灯 ②','lamp',8,17,1,1,'照亮入口东侧。');
  add(5,'白树林','pine',7,24,2,3,'高树靠水岸，前方小径向下转。',green);
  add(5,'矮花境','flower',4,22,3,1,'温泉以南延伸浅色花带。',green);
  add(5,'短栅','fence',2,26,3,1,'只围靠岸一段，转角处留口。');
  // The northern reference strip stays outside the buildable design cells.
  const yard=regions[0];
  const isBank=(x,y)=>y===yard.y && x>=yard.x && x<yard.x+yard.w;
  return {W,H,regions,items,cells,paths,bridges,isBank};
})();
