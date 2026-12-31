import {rect,poly,gift,television} from './pixels.js';
import {drawBackground,drawCharacter} from './images.js';

/** Original television retained, aligned with the unchanged menu hotspot. */
export function courtyard(c,t,unlocked=false){
 drawBackground(c,'courtyard');
 drawCharacter(c,'moroz',358,483,124);
 television(c,653,471,1.1,unlocked);
}

function doorLight(c,m){
 if(m.phase!=='warning'&&m.phase!=='watching')return;
 const open=m.phase==='watching';
 const amount=open?1:Math.max(0,Math.min(1,1-m.remaining/2));
 c.save();
 if(open){
  // Mask only the closed leaf baked into room.png, retaining its outer frame.
  const doorway=c.createLinearGradient(65,0,135,0);
  doorway.addColorStop(0,'#211d2e');doorway.addColorStop(.72,'#3b2e3a');doorway.addColorStop(1,'#725440');
  c.fillStyle=doorway;c.fillRect(65,195,70,196);
  rect(c,65,387,70,5,'#b39069');
 }
 c.globalAlpha=.18+amount*.36;
 // The only door in room.png is x=51..144, bottom y=393 in scene space.
 poly(c,[[55,393],[141,393],[186,449],[14,449]],'#ffd88b');
 c.globalAlpha=.5+amount*.5;rect(c,56,390,85,4,'#ffe6a1');
 rect(c,135,190,open?8:Math.max(1,Math.round(amount*5)),201,'#f4d18e');
 // A turning handle and a slim dark reveal read clearly without sound.
 if(!open){c.translate(123,303);c.rotate(-amount*.65);rect(c,-1,-1,10,3,'#ffe4a0');}
 c.restore();
}

function corridor(c,t,m){
 drawBackground(c,'room');doorLight(c,m);
 if(m.phase==='watching')drawCharacter(c,'mama',102,401,136);
 drawCharacter(c,'moroz',m.x??145,419,138,m.hidden,m.hidden?0:t);
 if(m.notice>0){
  c.save();c.fillStyle='#17263fe8';c.fillRect(222,295,520,45);
  c.fillStyle='#ffe6b4';c.font='18px Nunito';c.textAlign='center';
  c.fillText('Ой, кажется, кто-то не спит… Попробуем ещё раз!',482,324);c.restore();
 }
}

export function render(c,kind,t,m={}){
 c.clearRect(0,0,960,540);c.imageSmoothingEnabled=false;
 if(kind==='corridor'){corridor(c,t,m);return;}
 if(kind==='workshop'){drawBackground(c,'room');return;}
 if(kind==='catch'){
  drawBackground(c,'courtyard');
  // Eight fixed additional places; falling gifts and game rules are unchanged.
  for(let i=0;i<Math.min(8,m.caught||0);i++)gift(c,405+(i%4)*47,461+Math.floor(i/4)*25,1,i%5);
  (m.gifts||[]).forEach(g=>gift(c,g.x,g.y,1.3,g.color));
  drawCharacter(c,'moroz',m.x??480,479,124,false,t);return;
 }
 courtyard(c,t,m.unlocked);
}
