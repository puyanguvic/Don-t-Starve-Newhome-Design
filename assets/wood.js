// Small original cartographic illustrations. Each fragment uses a 100 × 100 field.
window.GroveArt = (() => {
  const ink='#253f38',paper='#fff4ce',bark='#a76640',sun='#f4c76c',deep='#31584a';
  const g=(s,t='')=>'<g'+(t?' transform="'+t+'"':'')+'>'+s+'</g>';
  const move=(s,x,y,z=1,a=0)=>g(s,'translate('+x+' '+y+') rotate('+a+') scale('+z+')');
  const p=(d,c='none',w=3,l=ink)=>'<path d="'+d+'" fill="'+c+'" stroke="'+l+'" stroke-width="'+w+'"/>';
  const line=(d,l=ink,w=2)=>p(d,'none',w,l);
  const shape=(d,c)=>p(d,c,0,'none');
  const o=(x,y,rx,ry,c,l='none',w=2)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" stroke="'+l+'" stroke-width="'+w+'"/>';
  const circ=(x,y,r,c,l='none',w=2)=>o(x,y,r,r,c,l,w);
  const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const shadow=(x=55,y=88,w=36,h=9)=>'<g fill-opacity=".22">'+o(x,y,w,h,'#354b3d')+o(x-2,y-1,.7*w,.65*h,'#354b3d')+'</g>';
  const field=(s,w=34)=>'<g stroke-linejoin="round" stroke-linecap="round">'+(w?shadow(55,88,w,8):'')+s+'</g>';
  const gem=(x,y,r,c)=>circ(x,y,r,c,ink,1.8)+circ(x-r*.3,y-r*.35,r*.28,paper);
  const pineLayer=(d,c,bright)=>p(d,c,3.3)+shape(bright,'#85b578');
  const trunk=p('M43 48L43 76L33 88L44 86L49 92L54 86L65 88L55 76L54 46Z',bark)+line('M47 68L46 81L44 83',sun,2.6);
  const pine=field(trunk+
    pineLayer('M49 28Q62 55 88 74L71 73L75 81L56 75L49 82L44 76L21 82L26 74L10 76Q33 54 49 28Z','#26614e','M41 48Q31 65 19 71L34 68L30 75L47 63L40 65L49 52Z')+
    pineLayer('M50 16Q62 40 83 56L65 54L72 63L54 58L49 64L43 58L25 64L31 54L15 58Q36 39 50 16Z','#398165','M46 32L24 53L37 48L33 56L47 46L40 46L51 35Z')+
    pineLayer('M49 3Q56 22 73 38L57 35L61 43L48 37L36 45L40 35L24 40Q39 23 49 3Z','#549969','M48 10L32 35L44 28L42 34L51 25Z')+
    line('M48 11L41 24M37 26L31 34M34 44L27 51M27 63L20 70','#f9edb0',2.6)+
    line('M60 28L65 33M56 45L61 51M65 46L72 51M54 65L56 70M65 65L69 70',deep,2.3),33);
  const autumn=field(trunk+
    p('M14 43Q4 32 22 24Q20 10 39 12Q52 -4 66 14Q85 10 85 33Q99 41 87 55Q94 72 70 73Q56 85 43 73Q23 82 17 67Q1 60 14 43Z','#b55031',3.7)+
    shape('M16 47Q5 37 25 26Q24 14 41 16Q51 1 64 17Q82 12 82 34Q70 26 64 36Q61 57 43 54Q34 70 14 62Q8 52 16 47','#e78237')+
    shape('M13 40Q14 30 26 27Q24 15 41 16Q52 2 64 17L53 23Q39 20 35 34Q21 34 22 47L15 46Z','#ffbc4b')+
    line('M17 37Q17 32 27 29M29 24Q31 18 39 19M45 15Q50 9 55 12',paper,3)+
    line('M63 19Q69 22 68 26M64 38Q71 28 81 35M19 49Q28 44 30 37M39 31Q42 24 52 27M66 63Q77 61 78 54M37 64L31 61','#8d4429',2.2)+
    p('M44 80L43 66L28 48L43 58L50 41L51 63L70 48L54 69L54 80',bark,2.5)+line('M48 78L47 67',sun,2.8)+
    line('M28 30L31 28M19 55L22 57M51 32L55 30M59 47L64 43M73 38L75 40M55 19L58 21M79 50L82 47','#ffd977',3.4),35);
  const willow=field(p('M19 56Q5 22 38 13Q49 -2 65 14Q95 21 85 57L75 51L71 66L57 56L35 66Z','#377562')+
    p('M34 91Q46 82 44 69L25 37L46 53L52 27L57 56L80 38L54 70Q53 82 67 90L51 86L46 93L43 87Z','#a57044')+
    line('M41 86Q51 76 47 64L43 58M51 63L58 58',sun,2.4)+
    [[37,18,14,81],[62,16,86,76],[45,13,27,72],[55,10,73,79],[47,8,40,58],[53,8,59,54]].map(([x,y,u,v],i)=>{
      const s=u<x?-1:1, b=u+12*s;
      return p('M'+x+' '+y+'Q'+b+' '+(y-6)+' '+u+' '+v+'L'+(u-6*s)+' '+(v-12)+'l'+(-3*s)+' 7Q'+(u-15*s)+' '+(y+21)+' '+(x-2*s)+' '+(y+10),['#569260','#367b5b','#79a957','#5a965d','#9ec354','#81ae58'][i],2.7)+
        line('M'+(x+3*s)+' '+(y+3)+'Q'+(u+2*s)+' '+(y+6)+' '+u+' '+(v-17),i%2?'#a9cf68':'#ecf2a6',2.6)
    }).join('')+shape('M42 8Q48 3 55 8L53 22L47 30L44 19Z','#a1c45c'),38);
  const leaf=(x,y,a,z,c)=>move(p('M0 0Q-15 -13 1 -28Q15 -12 0 0Z',c,2.2)+line('M0 -3L0 -16','#d2de8b',1.5),x,y,z,a);
  const flower=(x,y,k,c)=>move(p('M0 -8C6 -20 15 -12 9 -4C22 -5 20 9 9 7C13 18 -2 20 -3 9C-13 19 -21 5 -11 2C-21 -6 -9 -17 0 -8Z',c,2.5)+circ(0,0,5,'#f5b839','#8e5529',1.6)+circ(-1,-1,2,paper),x,y,k);
  const foliage=()=>[[49,87,-65,1.6],[51,87,66,1.6],[40,82,-27,1.7],[58,83,31,1.9],[53,79,7,2.2],[35,75,-59,1.2],[66,73,60,1.25]].map(([x,y,a,z],i)=>leaf(x,y,a,z,i%2?'#387351':'#669753')).join('');
  const bloom=field(foliage()+flower(24,48,.9,'#fff2d7')+flower(46,30,1,'#ed7890')+flower(71,44,.98,'#fff7dc')+flower(58,64,1.02,'#e37772')+flower(34,64,.8,'#ffcec1')+leaf(48,89,-63,1,'#669640')+leaf(53,89,61,1,'#78a94e'));
  const hydrangea=(x,y,z)=>move(circ(0,0,22,'#4d77aa',ink,2.5)+[[0,-12],[-11,-5],[10,-4],[-7,9],[8,9],[0,0]].map(([u,v],i)=>flower(u,v,.49,['#ddeefa','#afdaea','#90bfec','#99bbeb','#7f9ace','#c9e6ee'][i])).join(''),x,y,z);
  const bluebloom=field(foliage()+hydrangea(45,35,1.22)+hydrangea(72,53,.89)+hydrangea(26,57,.94)+leaf(48,89,-65,1.2,'#448859')+leaf(53,89,51,1,'#77a058'));
  const lamp=field('<g fill-opacity=".3">'+circ(50,33,33,'#ffe675')+circ(50,33,25,'#fff1a3')+'</g>'+
    p('M45 51H55V75L63 82V89H37V82L45 75Z','#315655')+line('M49 56V73M44 81H56',sun,2.7)+
    p('M29 23H71L64 50L52 56H47L36 50Z','#ffbd4c',3.6)+p('M40 23H60L57 48H43Z','#fff3ae',2.3)+
    shape('M50 28Q36 45 50 47Q63 43 50 28Z','#fffef1')+p('M24 24L43 11H57L76 24Z','#315955',3.5)+
    line('M36 20L46 14L54 15M40 52H60',sun,2.7)+gem(50,8,5,sun)+line('M15 32L7 30M19 45L12 49M85 32L93 30M81 45L88 49','#e98e28',3.6),23);
  const bench=field([18,73].map(x=>move(p('M1 23H9L10 83H0Z','#785336')+p('M-5 65H3L2 90H-6Z',bark),x,0)).join('')+
    p('M8 20L90 17V46L9 49Z','#b46a3d')+line('M9 32L89 29M9 36L89 33M12 50H86',ink,2.5)+
    line('M11 23L86 20M12 39L85 36','#fac57f',3.5)+
    p('M14 50L83 47L93 66V74L7 77V69Z','#df9353')+line('M8 69L92 66M10 61L88 58',ink,2.6)+line('M17 54L81 51M12 65L86 62',paper,2.2)+
    [17,81].map(x=>circ(x,27,2,ink)+circ(x,42,2,ink)).join(''),42);
  const stone=(x,y,k,c='#839593')=>move(p('M-24 0L-18 -20L-6 -31L11 -28L23 -12L19 1L-4 6Z',c)+shape('M-22 -2L-16 -19L-6 -29L10 -26L1 -14L-5 -7Z','#c8d1bf')+shape('M-4 4L4 -10L20 -13L17 -1Z','#536f73')+line('M-17 -16L-6 -27L7 -25',paper,2.6)+line('M-5 -7L1 -14L5 -13M-7 -2L-15 0',deep,2),x,y,k);
  const rock=field(stone(50,63,1.52)+stone(26,82,.87)+stone(69,81,1.02)+line('M40 87L34 77L44 82L46 70L49 84L55 79','#66814b',3.6),40);
  const fence=field(p('M6 32L94 37V46L6 41ZM6 59L94 64V73L6 68Z','#ae7545')+[11,43,75].map((x,i)=>move(p('M0 81V24L8 13L16 24V81Z','#cc8e52')+line('M4 25L8 18M4 29V76',paper,2.6)+circ(9,35,2.4,ink)+circ(9,63,2.4,ink),x,2*i)).join(''),41);
  const bush=field(p('M21 83Q3 81 10 61Q0 47 21 39Q23 22 37 27Q46 13 61 27Q78 21 79 41Q101 44 89 64Q99 83 68 83Q51 98 21 83Z','#3f8052',3.5)+
    shape('M13 59Q6 47 26 42Q27 26 39 32Q47 18 60 30Q74 26 75 41L68 47Q56 39 51 49Q37 42 31 56Z','#87ae46')+
    line('M15 54L23 48M29 41L33 37M44 30L48 28M66 36L70 40M35 69L40 66M60 54L68 50M56 81L62 77','#cbd875',3.8)+
    [[25,56],[36,57],[30,66],[50,39],[58,34],[59,44],[70,65],[79,60],[78,70],[49,71]].map(([x,y],i)=>gem(x,y,5.2,i%2?'#d94746':'#f1714b')).join(''),40);
  const grass=field([[-41,38],[-15,18],[6,9],[26,21],[43,40]].map(([a,y],i)=>move(line('M0 0Q-1 -31 0 '+(y-58),deep,3)+move(p('M0 0Q-14 -8 -1 -28Q14 -9 0 0Z',i%2?'#e8a654':'#f5d685',2.8)+line('M0 -6L-3 -10M0 -13L2 -16','#fff4ce',2),0,y-58),50,84,1,a)).join('')+
    p('M40 89Q21 84 8 59Q22 59 35 71L29 46L46 71Q48 49 54 39L55 69L77 46L66 72L91 56Q81 85 54 90Z','#9fb947')+line('M28 73L42 83M48 78L51 86M60 83L72 72',paper,2.6));
  const seedling=field(o(49,86,30,7,'#97603e',ink,2.7)+p('M45 88L47 65L30 51L46 57L45 25H53L54 64L69 54L55 73L54 88Z',bark,2.7)+leaf(48,37,-19,1.2,'#9bc447')+leaf(49,44,48,1.55,'#86b844')+leaf(42,59,-55,1.38,'#64a255')+leaf(55,71,61,1.35,'#589551'),31);
  const beehive=field(p('M16 73H84V81H76V90H68V81H31V90H23V81H16Z',bark)+
    p('M21 70L24 35H76L79 70Z',sun)+[28,42,56].map(y=>move(p('M0 0H53V14H0Z','#db9641',2.7)+line('M4 3H48','#ffe79e',3)+line('M8 5V9M46 5V9','#885737',2.5),24,y)).join('')+
    p('M13 33L27 14H73L87 33Z','#8c5037',3.5)+line('M21 28L29 18H70',sun,2.8)+p('M41 70V63Q50 47 59 63V70Z',ink)+line('M38 72H62',paper,3),39);
  const carrot=(x,y)=>move(p('M-8 -3L8 -3Q7 6 1 12Q-6 8 -8 -3Z','#f49939',2.4)+p('M0 -4Q-16 -6 -10 -12L-4 -10Q-3 -22 4 -11Q17 -16 8 -6Z','#84b441',2.4)+line('M-4 0L0 1','#ffe698',2),x,y);
  const garden=field(p('M5 74L15 16H84L95 74V87H5Z','#9c6240',3.2)+p('M10 70L19 22H80L90 70Z','#784931',2.4)+line('M6 76H94M20 20H80M13 65L18 34','#efbc70',3.1)+
    [29,48,66].map((y,i)=>line('M17 '+y+'H83','#573e32',4)+seq(3,j=>carrot(27+(23+i)*j-i,y))).join('')+
    line('M13 82H20M27 82H57M70 82H83','#6b4127',2.3),42);
  const lodgeWindow=(x,y,w=1)=>move(p('M-7 0V-15Q0 -24 7 -15V0Z','#ffe789',2.8)+line('M0 -17V0M-7 -8H7',ink,1.8)+line('M-9 1H9','#725139',2.6),x,y,w);
  const pavilion=field(
    p('M16 36H85V87H16Z','#dcac69',3)+shape('M18 37L83 38V59H65L50 44L37 59H18Z','#a0643b')+
    p('M11 82H89V89H11Z','#a37e5b')+line('M16 85H83','#f0d38b',2)+
    p('M9 49L29 11H71L92 49Z','#387572',3.5)+
    line('M21 30H78M13 42H86M32 12L19 45M42 12L34 42M61 13L65 36M70 14L81 38','#245655',2.7)+
    line('M13 43L30 14H68M25 26H45M19 37H30','#96d7bd',3)+
    p('M24 14L27 8H73L76 14Z','#c99547',2.4)+
    p('M8 46L92 46L97 52H3Z','#915c37',2.8)+
    line('M9 48H91',sun,2.4)+
    p('M33 88V46L50 27L67 46V88Z','#f2d297',3.2)+
    p('M26 51L50 20L74 51L69 55L50 33L31 55Z','#225654',3)+
    line('M29 49L50 23L70 48','#9ccfb6',2.4)+
    p('M41 87V64Q50 52 59 64V87Z','#a15e38')+line('M45 64V82M51 62V85','#d39a55',1.8)+gem(55,73,2.3,sun)+gem(50,46,5,'#6da9a5')+
    lodgeWindow(24,74,.83)+lodgeWindow(76,74,.83)+p('M37 85H63L68 93H32Z','#ae8562')+line('M38 88H62',paper,2.2),41);
  const wheel=move(circ(0,0,22,'#6b5141',ink,3.2)+circ(0,0,17,'#679599',ink,2.5)+seq(8,j=>move(p('M-2 -18V-4H2V-18Z','#e2ac64',1.5)+p('M-6 -24H6V-19H-6Z','#b97e42',1.8),0,0,1,45*j))+gem(0,0,5,sun),72,69,.95,15);
  const mill=field(
    p('M11 38H84V87H11Z','#d9b883')+shape('M13 40H82V62L44 57L24 40L13 62Z','#ab7347')+
    p('M12 79H85V88H12Z','#8a6045')+line('M15 82H82',sun,2.2)+
    p('M25 14H69L94 50H3Z','#b84e32',3.4)+
    line('M31 26H75M41 39H85M45 17L54 30M58 17L65 27M66 27L73 39M54 39L60 48','#7b3023',2.4)+
    line('M27 17H68M43 29H75M52 42H83','#ff9f60',2.6)+
    p('M58 27V11H69V27Z','#a59381')+p('M55 9H72V15H55Z','#dad5b4')+
    p('M9 85V44L26 19L46 44V85Z','#efcf93',3)+
    line('M12 77L42 53M42 77L11 53M10 51H44','#926137',3)+
    p('M3 48L26 9L52 48L48 54L26 22L7 55Z','#b84e32',3)+line('M6 47L26 13L49 47','#fdb465',2.4)+
    lodgeWindow(26,47,.85)+p('M16 86V62L27 54L37 62V86Z','#784834')+line('M20 63V83M26 59V83','#c68e55',2.2)+gem(33,73,2.4,sun)+
    p('M12 85H41L45 93H8Z','#aa8158')+line('M13 88H40',paper,2)+wheel,42);
  const gate=field(
    p('M15 82L19 32Q20 11 50 11Q81 11 82 33L85 82Z','#ede3c3',3.4)+
    p('M23 83L25 40Q27 22 50 21Q76 22 75 43L77 83Z','#307993',3.6)+
    shape('M27 81Q30 57 29 43Q33 26 49 26Q63 27 66 39Q71 52 60 56Q69 44 55 39Q38 32 38 52Q41 68 57 64Q78 58 73 42L75 81Z','#70c8cf')+
    shape('M69 73Q44 83 36 61Q29 40 49 34Q64 30 65 47Q54 31 45 46Q37 63 59 65L69 58Z','#c0f4f1')+
    p('M50 36Q51 48 60 51Q51 55 50 69Q47 54 39 51Q48 47 50 36Z',paper,1,'#ffffea')+
    [false,true].map(mirror=>g(
      p('M8 29H30L26 73H12Z','#7d9e8e',3)+
      p('M16 33H25L21 73H16Z','#e8dcaf',1.9)+
      p('M7 23L28 20L32 32L9 35Z','#c8c7a7')+line('M11 26L27 24',paper,2)+
      p('M10 72L26 69L32 85H7Z','#b8ba98')+
      p('M15 24C8 19 19 12 15 6Q29 17 21 23Z',sun,2.6)+
      line('M8 75C4 60 34 56 14 38','#366749',3)+leaf(18,54,-49,.61,'#689f5e')+leaf(16,62,50,.55,'#7fb35e')+flower(15,66,.47,'#93c4e4')+flower(21,44,.42,'#bddcf8'),
      mirror?'translate(100 0) scale(-1 1)':'')).join('')+
    p('M31 16L42 14L50 4L58 14L69 16L61 25L50 34L39 25Z','#dabc76')+gem(50,18,8,'#67b9c8')+
    p('M8 81H92L97 90H3Z','#8a9284')+p('M31 84H69L76 95H24Z','#e4d4ac')+line('M30 91H69','#837258',2.6),42);
  const pond=field(
    shadow(54,77,41,13)+
    p('M33 24Q63 13 85 40Q104 64 81 77Q65 93 32 83Q3 83 6 56Q5 33 33 24Z','#c8ab7d',3.6)+
    p('M32 30Q67 21 82 43Q98 64 74 75Q51 84 23 75Q8 70 14 49Q17 32 32 30Z','#4d8f98',2.6)+
    shape('M23 51Q45 23 75 45Q90 55 70 71Q38 82 20 64Z','#76c2bc')+
    line('M21 46Q25 37 37 36M51 70Q66 71 75 65M17 62L28 60',paper,2.3)+
    line('M39 45Q49 42 57 45M48 56L59 56M32 66L44 65','#b7e8dd',2.3)+
    [[29,55,1],[68,50,1.08],[54,62,.7]].map(([x,y,s],i)=>move(p('M0 0L12 3C9 10 -11 9 -12 0C-11 -10 10 -9 12 -3Z','#8fbf57',2)+(i===2?'':flower(-2,-6,.45,i?'#f89c9d':'#fff0c9')),x,y,s)).join('')+
    stone(21,32,.48)+stone(38,25,.52)+stone(52,26,.32)+stone(76,80,.43)+stone(63,84,.31)+leaf(82,77,4,.84,'#54935a')+leaf(81,78,40,.77,'#6fac55')+leaf(14,40,-21,.86,'#7daa5b'),0);
  return {pine,autumn,willow,bloom,bluebloom,lamp,bench,rock,fence,bush,grass,seedling,beehive,garden,pavilion,mill,gate,pond};
})();
