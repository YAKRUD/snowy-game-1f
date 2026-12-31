import React,{useEffect,useRef} from 'react';
function HoldButton({code,label,children,input}){
 const pointers=useRef(new Set());
 function release(e){pointers.current.delete(e.pointerId);if(!pointers.current.size)input.current.delete(code);}
 useEffect(()=>{const clear=()=>{pointers.current.clear();input.current.delete(code);};window.addEventListener('blur',clear);return()=>{clear();window.removeEventListener('blur',clear);};},[code,input]);
 return <button type="button" className="hold-button" aria-label={label}
 onContextMenu={e=>e.preventDefault()} onPointerDown={e=>{if(e.button!==0)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);pointers.current.add(e.pointerId);input.current.add(code);}}
 onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
 onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();input.current.add(code);}}}
 onKeyUp={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();input.current.delete(code);}}}
 onBlur={()=>input.current.delete(code)}>{children}</button>;
}
export default function TouchControls({kind,input}){
 if(kind==='workshop')return null;
 return <nav className={'touch-controls '+kind} aria-label="Сенсорное управление">
 {kind==='catch'?<><HoldButton code="KeyA" label="Двигаться влево" input={input}>◀</HoldButton><span>Удерживай стрелки</span><HoldButton code="KeyD" label="Двигаться вправо" input={input}>▶</HoldButton></>:<HoldButton code="Space" label="Удерживать, чтобы спрятаться" input={input}>◉ <span>Спрятаться · удерживай</span></HoldButton>}
 </nav>;
}
