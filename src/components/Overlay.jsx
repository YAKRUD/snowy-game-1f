import React,{useEffect,useRef,useId} from 'react';
import {X} from 'lucide-react';
export default function Overlay({title,children,onClose,wide=false}){
 const panel=useRef(null),titleId=useId();
 useEffect(()=>{const old=document.activeElement;const el=panel.current;el.querySelector('button')?.focus();function trap(e){if(e.key==='Escape'&&onClose){onClose();return;}if(e.key!=='Tab')return;const items=[...el.querySelectorAll('button:not(:disabled),a[href],video,[tabindex="0"]')];const first=items[0],last=items.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}el.addEventListener('keydown',trap);return()=>{el.removeEventListener('keydown',trap);old?.focus();};},[onClose]);
 return <div className="overlay"><section className={`retro-panel ${wide?'wide':''}`} ref={panel} role="dialog" aria-modal="true" aria-labelledby={titleId}>{onClose&&<button className="close-button icon-button" aria-label="Закрыть" onClick={onClose}><X size={19}/></button>}<h2 id={titleId}>{title}</h2>{children}</section></div>;
}
