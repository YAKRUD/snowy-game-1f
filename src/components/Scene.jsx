import React,{useEffect,useRef,useState} from 'react';
import {render} from '../art/scenes.js';
import {loadArtwork} from '../art/images.js';
import {createCatch,createCorridor,updateCatch,updateCorridor} from '../domain.js';
import {audio} from '../services/audio.js';
export default function Scene({kind='menu',active=false,run=0,onFinish,unlocked=false,input}){
 const canvas=useRef(null),callback=useRef(onFinish),[hud,setHud]=useState({seconds:120,phase:'idle'}),[artError,setArtError]=useState('');
 callback.current=onFinish;
 useEffect(()=>{
  const c=canvas.current.getContext('2d'),keys=new Set();
  const model=kind==='corridor'?createCorridor():createCatch();model.unlocked=unlocked;
  let frame,last=0,clock=0,notified=false,lastHud=0,cancelled=false;
  setArtError('');setHud({seconds:120,phase:'idle'});
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function down(e){if(['Space','ArrowLeft','ArrowRight'].includes(e.code)&&active&&e.target.tagName!=='BUTTON')e.preventDefault();if(!e.repeat)keys.add(e.code);}
  function up(e){keys.delete(e.code);}function blur(){keys.clear();input?.current.clear();}
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',blur);
  function loop(now){let dt=(now-last)/1000;last=now;clock+=dt;
   if(active&&!model.done&&!document.hidden){const combined=new Set([...keys,...(input?.current||[])]);while(dt>0&&!model.done){const step=Math.min(dt,.05);if(kind==='catch')updateCatch(model,step,combined);if(kind==='corridor')updateCorridor(model,step,combined);if(model.event)audio.effect(model.event);dt-=step;}
    if(now-lastHud>100){lastHud=now;setHud({seconds:Math.max(0,Math.ceil(120-model.elapsed)),phase:model.phase});}
    if(model.done&&!notified){notified=true;callback.current?.(model.result);}
   }
   render(c,kind,reduced?0:clock,model);frame=requestAnimationFrame(loop);
  }
  loadArtwork().then(()=>{if(!cancelled){last=performance.now();frame=requestAnimationFrame(loop);}}).catch(error=>{if(!cancelled)setArtError(error.message);});
  return()=>{cancelled=true;cancelAnimationFrame(frame);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);};
 },[kind,active,run,unlocked,input]);
 return <>{artError&&<div className="overlay" role="alert"><p className="saving-label">{artError}</p></div>}<canvas ref={canvas} width="960" height="540" className="scene-canvas" role="img" aria-label={kind==='menu'?'Заснеженный двор Деда Мороза: мастерская, ёлка и уютный дом':'Новогодняя игровая сцена'}/>{active&&kind==='catch'&&<div className="game-hud"><span>До праздника</span><strong>{Math.floor(hud.seconds/60)}:{String(hud.seconds%60).padStart(2,'0')}</strong></div>}{active&&kind==='corridor'&&<div className={`corridor-hint ${hud.phase}`} role="status">{hud.phase==='warning'?'Свет под дверью! Зажми пробел':hud.phase==='watching'?'Мама осматривается. Не отпускай пробел!':'Можно идти… тихонько'}</div>}</>;
}
