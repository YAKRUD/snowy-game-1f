import {catchConfig} from './games/catchConfig.js';
export const ids = ['catch','workshop','corridor'];
export function emptyProgress() { return {version:1,games:{},unlocked:false}; }
export function isUnlocked(p) { return p.unlocked || ids.every(id=>p.games[id]?.completed); }
export function tier(id,n) {
 if(id==='catch') return n>=8?2:n>=4?1:0;
 if(id==='workshop') return n>=7?2:n>=4?1:0;
 return n===0?2:n<=3?1:0;
}
export function mergeResult(p,id,value) {
 if(!ids.includes(id)||!Number.isInteger(value)||value<0||(id==='workshop'&&value>8)) throw new Error('Invalid result');
 const old=p.games[id], success=id!=='catch'||value>0;
 const best=old? (id==='corridor'?Math.min(old.best,value):Math.max(old.best,value)):value;
 const next={version:1,games:{...p.games,[id]:{last:value,best,completed:!!old?.completed||success}},unlocked:p.unlocked};
 next.unlocked=isUnlocked(next); return next;
}
export function videoFor(p) {
 const sum=ids.reduce((s,id)=>s+tier(id,p.games[id]?.best??(id==='corridor'?99:0)),0);
 return `/video/${sum>=5?'wonder':sum>=3?'magic':'winter'}.mp4`;
}
export function shuffle(list,random=Math.random) {
 const out=[...list]; for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]];} return out;
}
export function createCatch() { return {x:480,elapsed:0,spawn:0,gifts:[],caught:0,done:false,event:null}; }
export function updateCatch(m,dt,keys,random=Math.random) {
 if(m.done)return; m.event=null; m.elapsed+=dt;
 m.x=Math.max(35,Math.min(925,m.x+((keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0))*360*dt));
 m.spawn-=dt;
 while(m.spawn<=0){m.gifts.push({x:catchConfig.spawnMargin+random()*(960-2*catchConfig.spawnMargin),y:-25,color:Math.floor(random()*5)});m.spawn+=catchConfig.spawnInterval;}
 m.gifts=m.gifts.filter(g=>{
  const old=g.y;g.y+=catchConfig.fallSpeed*dt;
  const overlapsX=Math.abs(g.x-m.x)<catchConfig.playerHalfWidth+catchConfig.giftHalfWidth;
  const overlapsY=old-catchConfig.giftHalfHeight<=catchConfig.catchY&&g.y+catchConfig.giftHalfHeight>=catchConfig.catchY;
  if(overlapsX&&overlapsY){m.caught++;m.event='catch';return false;}
  return g.y-catchConfig.giftHalfHeight<540;
 });
 if(m.elapsed>=120){m.done=true;m.result=m.caught;}
}
export function createCorridor() { return {x:145,elapsed:0,phase:'idle',remaining:5,failed:0,hidden:false,done:false,event:null,notice:0}; }
export function updateCorridor(m,dt,keys,random=Math.random) {
 if(m.done)return; m.event=null;m.elapsed+=dt;m.notice=Math.max(0,m.notice-dt);m.hidden=keys.has('Space');m.remaining-=dt;
 if(m.remaining<=0){if(m.phase==='idle'){m.phase='warning';m.remaining=2;m.event='warning';}else if(m.phase==='warning'){m.phase='watching';m.remaining=2.5;}else{m.phase='idle';m.remaining=5+random()*3;}}
 if(m.phase==='watching'&&!m.hidden){m.failed++;m.x=145;m.phase='idle';m.remaining=5;m.notice=2.5;m.event='warning';return;}
 if(!m.hidden)m.x+=22*dt;
 if(m.x>=843){m.done=true;m.result=m.failed;}
}
