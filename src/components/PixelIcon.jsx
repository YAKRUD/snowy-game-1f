import React,{useEffect,useRef} from 'react';
import {television,toy} from '../art/pixels.js';
import {loadArtwork,drawThumbnail} from '../art/images.js';
export default function PixelIcon({type,size=64}){
 const ref=useRef(null);
 useEffect(()=>{
  let cancelled=false;
  function paint(){
   if(cancelled)return;
   const c=ref.current.getContext('2d');c.clearRect(0,0,100,100);c.imageSmoothingEnabled=false;
   if(type==='tv')television(c,50,82,1,true);
   else if(!['catch','workshop','corridor','moroz'].includes(type))toy(c,type,50,50,1.3);
   else drawThumbnail(c,type);
  }
  paint();loadArtwork().then(paint).catch(()=>{});
  return()=>{cancelled=true;};
 },[type]);
 return <canvas ref={ref} width="100" height="100" style={{width:size,height:size,imageRendering:'pixelated'}} aria-hidden="true"/>;
}
