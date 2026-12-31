import {useEffect,useRef} from 'react';
import {Capacitor} from '@capacitor/core';
import {App as NativeApp} from '@capacitor/app';
import {audio} from '../services/audio.js';
export default function usePlatform({onBackground,onBack}){
 const handlers=useRef({onBackground,onBack});handlers.current={onBackground,onBack};
 useEffect(()=>{
  let disposed=false;const handles=[];
  const state=active=>{audio.setForeground(active);if(!active){document.querySelectorAll('video').forEach(v=>v.pause());handlers.current.onBackground();}};
  const visibility=()=>state(!document.hidden);
  document.addEventListener('visibilitychange',visibility);
  async function subscribe(name,fn){const h=await NativeApp.addListener(name,fn);if(disposed)await h.remove();else handles.push(h);}
  if(Capacitor.isNativePlatform()){
   void subscribe('appStateChange',s=>state(s.isActive));
   void subscribe('backButton',()=>handlers.current.onBack());
  }
  return()=>{disposed=true;document.removeEventListener('visibilitychange',visibility);handles.forEach(h=>void h.remove());};
 },[]);
}
