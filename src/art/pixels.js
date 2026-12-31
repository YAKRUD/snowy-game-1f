export function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);}
export function poly(c,points,color){c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
export function gift(c,x,y,s=1,color=0){c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,s);const colors=['#eb657f','#49c5bb','#9d8af1','#f6b74e','#6ea4e9'];rect(c,-10,-8,20,18,'#1d3148');rect(c,-9,-7,18,16,colors[color%5]);rect(c,-11,-9,22,5,colors[color%5]);rect(c,-2,-9,4,18,'#ffe6a0');rect(c,-7,-14,6,5,'#ffe6a0');rect(c,1,-14,6,5,'#ffe6a0');rect(c,-7,-14,2,2,'#fff8d5');rect(c,-7,-3,3,8,'#ffffff30');c.restore();}
export function tree(c,x,y,s=1,decorated=true){c.save();c.translate(x,y);c.scale(s,s);
 rect(c,-9,-18,18,26,'#5c3b4b');rect(c,-4,-18,5,24,'#a37568');
 const layers=[[0,-136,39,54],[-1,-106,54,62],[0,-66,72,64]];
 for(const [cx,top,w,h] of layers){poly(c,[[cx,top],[cx+10,top+18],[cx+16,top+18],[cx+16,top+27],[cx+w,top+h],[cx+20,top+h-2],[cx,top+h+6],[cx-w,top+h],[cx-24,top+34],[cx-17,top+34],[cx-17,top+22],[cx-10,top+22]],'#123e47');poly(c,[[cx,top],[cx+8,top+20],[cx+15,top+20],[cx+15,top+30],[cx+w-5,top+h-6],[cx,top+h-1],[cx-w+5,top+h-6],[cx-12,top+28],[cx-12,top+20],[cx-6,top+20]],'#23735e');poly(c,[[cx,top],[cx-6,top+24],[cx-13,top+24],[cx-13,top+34],[cx-w+6,top+h-7],[cx-17,top+h-16],[cx+3,top+28]],'#2c8b6c');poly(c,[[cx,top],[cx+8,top+18],[cx+16,top+23],[cx+12,top+28],[cx+2,top+25],[cx-5,top+30],[cx-16,top+27],[cx-7,top+14]],'#d0eeec');}
 if(decorated){const lights=[[-12,-99],[12,-88],[24,-65],[-22,-65],[-36,-35],[4,-44],[39,-23],[-4,-14]];lights.forEach(([a,b],i)=>{rect(c,a-2,b-2,7,7,['#ffd977','#f48d98','#8ce6ce'][i%3]);rect(c,a,b,2,2,'#fff7d9');});poly(c,[[0,-154],[4,-143],[15,-143],[7,-136],[10,-125],[0,-131],[-10,-125],[-7,-136],[-15,-143],[-4,-143]],'#ffd77b');rect(c,-2,-144,4,8,'#fff5b9');poly(c,[[-29,-82],[-10,-73],[13,-70],[34,-68],[22,-66],[-10,-69],[-30,-78]],'#f6c775');poly(c,[[-46,-43],[-25,-35],[0,-29],[33,-28],[49,-32],[36,-24],[0,-25],[-26,-31]],'#edbf70');}
 c.restore();}
function windowPane(c,x,y,w=28,h=32){rect(c,x-3,y-3,w+6,h+6,'#23314d');rect(c,x,y,w,h,'#e49b66');rect(c,x+3,y+3,w-6,h-6,'#ffda8d');rect(c,x+w/2-1,y,3,h,'#7d5361');rect(c,x,y+h/2-1,w,3,'#7d5361');rect(c,x-4,y+h,w+8,5,'#d3e8ed');rect(c,x+3,y+3,4,8,'#fff2bd');}
export function house(c,x,y,s=1,variant=0){c.save();c.translate(x,y);c.scale(s,s);
 const body=variant?'#595079':'#735674',dark=variant?'#323b64':'#493b60';
 rect(c,-91,-107,182,112,dark);rect(c,-84,-106,168,108,body);
 for(let n=-96;n<0;n+=13){rect(c,-83,n,166,2,'#ffffff0a');rect(c,-86,n+2,5,7,'#c28c8b');rect(c,81,n+2,5,7,'#c28c8b');}
 rect(c,42,-177,18,44,'#604c70');rect(c,38,-180,26,7,'#b7d8e4');
 poly(c,[[-111,-102],[-111,-115],[-100,-115],[-100,-126],[-88,-126],[-88,-136],[-76,-136],[-76,-147],[-61,-147],[-61,-158],[-46,-158],[-46,-170],[-25,-170],[-25,-181],[0,-193],[25,-181],[25,-170],[46,-170],[46,-158],[61,-158],[61,-147],[76,-147],[76,-136],[88,-136],[88,-126],[100,-126],[100,-115],[111,-115],[111,-102]],dark);
 poly(c,[[-111,-115],[-100,-126],[-88,-126],[-88,-137],[-75,-137],[-75,-149],[-60,-149],[-60,-160],[-44,-160],[-44,-172],[-24,-172],[-24,-183],[0,-195],[24,-183],[24,-172],[44,-172],[44,-160],[60,-160],[60,-149],[75,-149],[75,-137],[88,-137],[88,-126],[100,-126],[111,-115],[111,-107],[95,-107],[95,-116],[78,-116],[78,-126],[60,-126],[60,-138],[43,-138],[43,-150],[21,-150],[21,-162],[0,-175],[-21,-162],[-21,-150],[-43,-150],[-43,-138],[-60,-138],[-60,-126],[-78,-126],[-78,-116],[-95,-116],[-95,-107],[-111,-107]],'#d9edf1');
 rect(c,-104,-115,12,10,'#a7c6db');rect(c,88,-115,15,10,'#a7c6db');
 windowPane(c,-65,-80);windowPane(c,36,-80);
 rect(c,-17,-64,34,69,'#30334f');rect(c,-12,-58,24,58,'#ad737e');rect(c,-9,-54,18,15,'#efbd87');rect(c,5,-27,4,4,'#ffe1a5');rect(c,-24,0,48,6,'#a9c9dc');rect(c,-32,6,64,5,'#d4e8ed');
 rect(c,-10,-134,20,22,'#2b384f');rect(c,-7,-131,14,16,'#ffd98d');
 for(let i=0;i<9;i++){const lx=-84+i*21,ly=-104+Math.sin(i/8*Math.PI)*9;rect(c,lx,ly,3,5,['#ffcf73','#ff8f9c','#7ce2c9'][i%3]);}
 // wreath around the door
 rect(c,-9,-43,5,15,'#316b59');rect(c,5,-43,5,15,'#316b59');rect(c,-4,-47,9,5,'#4b9c6c');rect(c,-4,-29,9,5,'#4b9c6c');rect(c,-3,-26,7,5,'#ef7991');
 c.restore();}
export function moroz(c,x,y,s=1,hidden=false,walk=0){c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,s);c.globalAlpha=hidden?.32:1;
 rect(c,-14,0,12,7,'#25354e');rect(c,4,0,12,7,'#25354e');
 rect(c,-17,-36,34,36,'#a73660');rect(c,-20,-27,40,24,'#c94667');rect(c,-13,-36,26,35,'#d95070');rect(c,-3,-33,6,33,'#f0e4dd');rect(c,-18,-3,36,6,'#ecf1e8');
 for(const a of [-11,11]){rect(c,a-2,-16,5,2,'#f4c7d3');rect(c,a,-18,1,6,'#f4c7d3');}
 const swing=hidden?0:Math.round(Math.sin(walk*8)*3);rect(c,-25,-30+swing,9,21,'#ba3c60');rect(c,-25,-12+swing,10,7,'#d3e8e7');rect(c,17,-29-swing,9,20,'#ba3c60');rect(c,17,-13-swing,9,7,'#d3e8e7');
 rect(c,-14,-58,28,24,'#f2c1a7');rect(c,-18,-58,5,12,'#e4e9e4');rect(c,13,-58,5,12,'#e4e9e4');rect(c,-16,-43,32,10,'#eff4e9');rect(c,-11,-33,23,10,'#eff4e9');rect(c,-7,-23,14,6,'#eff4e9');rect(c,-2,-38,5,9,'#fffef5');rect(c,-8,-53,3,3,'#273c53');rect(c,6,-53,3,3,'#273c53');rect(c,-3,-48,7,5,'#df9b8d');rect(c,-12,-72,24,16,'#bf3c61');rect(c,-8,-77,16,8,'#d94f70');rect(c,-18,-61,36,7,'#eff4e9');rect(c,-1,-71,3,5,'#f3b5c1');
 c.restore();}
export function mother(c,x,y){c.save();c.translate(x,y);rect(c,-12,-56,24,24,'#8c6576');rect(c,-9,-51,18,19,'#f5c7a5');rect(c,-15,-28,30,32,'#a396cb');rect(c,-11,-32,22,12,'#c8b1db');rect(c,-4,-26,6,30,'#ead6e4');rect(c,-16,1,14,6,'#dec1b5');rect(c,3,1,14,6,'#dec1b5');rect(c,-6,-45,2,2,'#393851');rect(c,5,-45,2,2,'#393851');c.restore();}
export function television(c,x,y,s=1,on=false){c.save();c.translate(x,y);c.scale(s,s);rect(c,-28,-48,56,39,'#2b2c49');rect(c,-25,-45,50,33,'#b28181');rect(c,-21,-41,34,25,on?'#66d6ba':'#333e5d');rect(c,-18,-38,28,19,on?'#b8f5ce':'#46516b');rect(c,-15,-35,22,3,on?'#e9ffdf':'#505b75');rect(c,17,-37,4,4,'#f9ce8d');rect(c,17,-27,4,4,'#423a56');rect(c,-19,-9,5,11,'#d1b6ad');rect(c,14,-9,5,11,'#d1b6ad');rect(c,-3,-61,3,13,'#a7b6c8');rect(c,-10,-66,7,4,'#a7b6c8');rect(c,0,-64,7,4,'#a7b6c8');rect(c,-30,-49,60,4,'#e4eaf0');c.restore();}
export function toy(c,id,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);
 const r=(a,b,w,h,col)=>rect(c,a,b,w,h,col);
 switch(id){
 case 'train':r(-23,-5,46,17,'#4eaaa9');r(-18,-16,19,12,'#e46c80');r(-15,-13,10,7,'#bce9de');r(12,-18,6,15,'#f4bc66');r(-26,-7,52,4,'#f5bd68');[-15,0,15].forEach(a=>{r(a-4,10,8,7,'#2e3856');r(a-2,11,4,3,'#e8cbb0');});break;
 case 'doll':r(-8,-23,16,16,'#c58464');r(-6,-20,12,12,'#f8c8a1');r(-4,-16,2,2,'#403f5f');r(3,-16,2,2,'#403f5f');poly(c,[[-8,-7],[8,-7],[17,17],[-17,17]],'#e680a4');r(-7,17,5,7,'#a3ccde');r(3,17,5,7,'#a3ccde');r(-15,-6,6,14,'#facfac');r(9,-6,6,14,'#facfac');r(-3,-5,6,4,'#ffde94');break;
 case 'rocket':poly(c,[[0,-26],[10,-9],[10,13],[-10,13],[-10,-9]],'#e8eced');poly(c,[[0,-26],[8,-13],[-8,-13]],'#e86e87');r(-5,-7,10,10,'#69bfc9');r(-3,-5,6,6,'#35597a');poly(c,[[-10,3],[-20,18],[-10,15]],'#e87991');poly(c,[[10,3],[20,18],[10,15]],'#e87991');r(-5,13,10,8,'#ffc66c');r(-2,20,4,5,'#ffe4a6');break;
 case 'bear':r(-15,-21,10,10,'#bd8a65');r(5,-21,10,10,'#bd8a65');r(-13,-16,26,20,'#dca773');r(-14,4,28,20,'#c58e65');r(-21,4,8,17,'#bd8a65');r(13,4,8,17,'#bd8a65');r(-13,21,10,7,'#9e6e59');r(3,21,10,7,'#9e6e59');r(-7,-9,3,3,'#353b50');r(5,-9,3,3,'#353b50');r(-5,-3,10,6,'#f3ca91');r(-2,-3,4,3,'#5b4551');r(-6,3,12,5,'#e88198');break;
 case 'drum':r(-23,-11,46,29,'#db6c88');r(-25,-13,50,6,'#ffdb8b');r(-25,16,50,5,'#ffdb8b');[-19,-6,7,20].forEach(a=>poly(c,[[a,-7],[a+6,15],[a-6,15]],'#f7c78e'));r(-22,-24,38,3,'#ecc495');r(-7,-29,3,30,'#ecc495');break;
 case 'paint':r(-24,-15,48,32,'#f2dfb4');r(-21,-12,42,26,'#d0bfa3');['#e57083','#f2c566','#6fc8ac','#719fd2'].forEach((v,i)=>r(-19+i*10,-9,8,20,v));r(10,-25,4,33,'#8a6170');r(9,-27,6,9,'#8acdc1');break;
 case 'ball':poly(c,[[-9,-23],[9,-23],[23,-9],[23,9],[9,23],[-9,23],[-23,9],[-23,-9]],'#77bebd');poly(c,[[-9,-23],[0,-20],[0,20],[-9,23],[-17,12],[-17,-12]],'#f5cc80');poly(c,[[9,-23],[17,-12],[17,12],[9,23],[5,10],[5,-10]],'#e889a1');r(-7,-15,7,5,'#fff1cc');break;
 case 'book':r(-22,-23,44,46,'#3b415d');r(-19,-21,38,41,'#829bd2');r(-19,-21,5,41,'#c6a2d8');r(-9,-15,23,26,'#ead9ba');r(-5,-10,15,3,'#b28c9e');r(-5,-3,15,2,'#b28c9e');r(-5,3,11,2,'#b28c9e');r(-14,16,32,4,'#fff1cf');break;
 }c.restore();}
