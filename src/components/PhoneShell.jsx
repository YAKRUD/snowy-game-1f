import React,{useState,useEffect} from 'react';
import {Capacitor} from '@capacitor/core';
export async function enterFullscreen(){
 if(Capacitor.isNativePlatform()||document.fullscreenElement)return;
 try{await document.documentElement.requestFullscreen?.();}catch{/* Optional browser feature. */}
}
export default function PhoneShell(){
 const [full,setFull]=useState(!!document.fullscreenElement),[hint,setHint]=useState('');
 useEffect(()=>{const update=()=>setFull(!!document.fullscreenElement);document.addEventListener('fullscreenchange',update);return()=>document.removeEventListener('fullscreenchange',update);},[]);
 return <><div className="rotate-phone" role="status"><span aria-hidden="true">↻</span><h2>Поверни телефон</h2><p>Все истории играются горизонтально.</p></div>
 {!Capacitor.isNativePlatform()&&<button className="fullscreen-button" aria-label={full?'Выйти из полноэкранного режима':'На весь экран'} onClick={async()=>{if(full){await document.exitFullscreen?.();return;}await enterFullscreen();if(!document.fullscreenElement)setHint('Если браузер не поддерживает полный экран, играй в горизонтальном окне.');}}>{full?'Окно':'Экран'}<span>{full?'Свернуть':'На весь экран'}</span></button>}
 {hint&&<button className="fullscreen-hint" onClick={()=>setHint('')}>{hint} ×</button>}</>;
}
