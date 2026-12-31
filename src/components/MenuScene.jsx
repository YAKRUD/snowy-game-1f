import React,{useLayoutEffect,useRef,useState} from 'react';
import Scene from './Scene.jsx';
import {fitScene} from '../art/viewport.js';
import './menu-scene.css';
export default function MenuScene({unlocked,children}){
 const host=useRef(null),[rect,setRect]=useState(null);
 useLayoutEffect(()=>{
  const element=host.current;const resize=()=>{const b=element.getBoundingClientRect();setRect(fitScene(b.width,b.height));};
  resize();const observer=new ResizeObserver(resize);observer.observe(element);return()=>observer.disconnect();
 },[]);
 return <div className="stage courtyard" ref={host}><div className="menu-artboard" style={rect||{visibility:'hidden'}}><Scene unlocked={unlocked}/>{children}</div></div>;
}
