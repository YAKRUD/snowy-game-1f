import React,{useState,useRef,useEffect} from 'react';
import PixelIcon from '../components/PixelIcon.jsx';
import {foldDirections,gestureProgress} from './packingGesture.js';
import {audio} from '../services/audio.js';
import './packing.css';
export default function PackingBox({toyId,onPacked}){
 const [step,setStep]=useState(0),[progress,setProgress]=useState(0),[dragging,setDragging]=useState(false);
 const start=useRef(null),timer=useRef(null),locked=useRef(false),callback=useRef(onPacked);
 callback.current=onPacked;
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 function complete(){
  if(locked.current)return;locked.current=true;setDragging(false);setProgress(0);setStep(s=>s+1);audio.effect('catch');
  if(step===3)timer.current=setTimeout(()=>callback.current(),700);
  else timer.current=setTimeout(()=>{locked.current=false;},320);
 }
 function down(e){
  if(locked.current||step>3||e.button!==0)return;
  e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);
  const r=e.currentTarget.parentElement.getBoundingClientRect();
  start.current={x:e.clientX,y:e.clientY,distance:Math.max(28,Math.min(r.width,r.height)*.3)};setDragging(true);
 }
 function move(e){if(!start.current)return;setProgress(gestureProgress(e.clientX-start.current.x,e.clientY-start.current.y,step,start.current.distance));}
 function up(e){
  if(!start.current)return;const p=gestureProgress(e.clientX-start.current.x,e.clientY-start.current.y,step,start.current.distance);
  start.current=null;setDragging(false);if(p>=.65)complete();else setProgress(0);
 }
 function cancel(){start.current=null;setDragging(false);setProgress(0);}
 const names=['Левый клапан','Правый клапан','Передний клапан','Крышка'];
 return <div className={`packing-assembly ${step===4?'sealed':''}`}>
  <div className="fold-instruction" role="status">{step<4?<><strong>{step+1} / 4 · {names[step]}</strong><span>Коснись и проведи {foldDirections[step].label} {foldDirections[step].arrow}</span></>:<strong>Подарок готов! Отправляем…</strong>}</div>
  <div className={`fold-stage ${dragging?'is-dragging':''}`}>
   <div className="fold-base"/><div className="packed-toy"><PixelIcon type={toyId} size={76}/></div>
   {names.map((name,i)=>{
    const p=i<step?1:i===step?progress:0,active=i===step;
    return <button key={name} type="button" className={`box-flap flap-${i} ${active?'active':''} ${i<step?'complete':''}`} style={{'--fold':p,'--angle':`${p*175}deg`}} aria-label={`${name}: провести ${foldDirections[i].label}`} disabled={!active||step===4} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)complete();}}}>
     {active&&<span className="swipe-guide" aria-hidden="true">{foldDirections[i].arrow}</span>}
    </button>;
   })}
   <div className="box-wall wall-left"/><div className="box-wall wall-right"/><div className="box-wall wall-front"/>
   <div className="package-ribbon ribbon-v"/><div className="package-ribbon ribbon-h"/><div className="package-bow">✦</div>
  </div>
  <small className="fold-help">Веди пальцем по стрелке · На компьютере: мышь или Tab и Enter</small>
 </div>;
}
