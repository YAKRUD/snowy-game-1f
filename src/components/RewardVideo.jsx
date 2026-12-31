import React,{useEffect,useRef} from 'react';
import {audio} from '../services/audio.js';
export default function RewardVideo({src,sound,onSoundChange,onError}){
 const video=useRef(null),soundRef=useRef(sound);soundRef.current=sound;
 useEffect(()=>{const element=video.current;return()=>{element?.pause();audio.setVideoMode(false);};},[src]);
 return <video ref={video} controls playsInline autoPlay preload="metadata" muted={!sound} src={src} aria-label="Бонусный новогодний ролик"
 onPlaying={()=>audio.setVideoMode(true)} onPause={()=>audio.setVideoMode(false)} onEnded={()=>audio.setVideoMode(false)} onWaiting={()=>audio.setVideoMode(false)}
 onVolumeChange={e=>{const wantsSound=!e.currentTarget.muted;if(wantsSound!==soundRef.current)onSoundChange(wantsSound);}}
 onError={()=>{audio.setVideoMode(false);onError();}}/>;
}
