import React,{useState,useEffect,useRef,useCallback} from 'react';
import {Snowflake,Volume2,VolumeX,ArrowLeft,ArrowRight,Sparkles,Monitor,Heart,ShieldCheck,Lock,RotateCcw} from 'lucide-react';
import Menu from './components/Menu.jsx';
import RewardVideo from './components/RewardVideo.jsx';
import {resolveRewardVideo} from './services/mediaConfig.js';
import TouchControls from './components/TouchControls.jsx';
import PhoneShell from './components/PhoneShell.jsx';
import usePlatform from './hooks/usePlatform.js';
import Scene from './components/Scene.jsx';
import Overlay from './components/Overlay.jsx';
import PixelIcon from './components/PixelIcon.jsx';
import Workshop from './games/Workshop.jsx';
import {games,praise} from './content.js';
import {emptyProgress,tier,isUnlocked,videoFor} from './domain.js';
import {loadProgress,saveResult,onStorageWarning} from './services/progress.js';
import {audio} from './services/audio.js';
export default function App(){
 const [progress,setProgress]=useState(emptyProgress),[ready,setReady]=useState(false),[warning,setWarning]=useState(''),[screen,setScreen]=useState('menu'),[game,setGame]=useState('catch'),[phase,setPhase]=useState('instruction'),[run,setRun]=useState(0),[sound,setSound]=useState(false),[confirm,setConfirm]=useState(false),[help,setHelp]=useState(false),[locked,setLocked]=useState(false),[missing,setMissing]=useState(false),[zero,setZero]=useState(false);
 const virtualInput=useRef(new Set()),generation=useRef(0),live=useRef({}),[resetNotice,setResetNotice]=useState('');
 const saving=useRef(false),active=games.find(g=>g.id===game);
 const toggleSound=useCallback(()=>setSound(audio.toggle()),[]);
 const changeSound=useCallback(value=>setSound(audio.setEnabled(value)),[]);
 const rewardSource=resolveRewardVideo(videoFor(progress));
 useEffect(()=>{onStorageWarning(setWarning);loadProgress().then(p=>{setProgress(p);setReady(true);});const key=e=>{if(e.code==='KeyM'&&!e.repeat)toggleSound();};window.addEventListener('keydown',key);return()=>{window.removeEventListener('keydown',key);};},[toggleSound]);
 live.current={screen,phase,help,locked,confirm};

 const background=useCallback(()=>{
  virtualInput.current.clear();
  if(live.current.screen==='game'&&live.current.phase==='playing'){
   generation.current++;saving.current=true;live.current={...live.current,screen:'menu',phase:'instruction'};
   setScreen('menu');setPhase('instruction');setConfirm(false);setHelp(false);setResetNotice('Раунд сброшен: приложение было свёрнуто. Пройденные истории сохранены.');
  }
 },[]);
 usePlatform({onBackground:background,onBack:()=>{if(help)setHelp(false);else if(locked)setLocked(false);else if(confirm)setConfirm(false);else if(screen==='game')exit();else if(screen==='video')menu();}});
 function choose(id){virtualInput.current.clear();setResetNotice('');setGame(id);setScreen('game');setPhase('instruction');setConfirm(false);setZero(false);window.scrollTo({top:0,behavior:'instant'});}
 function start(){generation.current++;virtualInput.current.clear();saving.current=false;setRun(r=>r+1);setPhase('playing');audio.unlock();}
 async function finish(value){if(saving.current||document.hidden)return;const token=generation.current;saving.current=true;setConfirm(false);setPhase('saving');setZero(game==='catch'&&value===0);const p=await saveResult(game,value);setProgress(p);if(token!==generation.current)return;setPhase('result');if(game!=='catch'||value>0)audio.effect('complete');}
 const menu=useCallback(()=>{generation.current++;virtualInput.current.clear();setScreen('menu');setConfirm(false);},[]);
 function exit(){if(phase==='playing')setConfirm(true);else if(phase!=='saving')menu();}
 function bonus(){if(!isUnlocked(progress)){setLocked(true);return;}setMissing(false);setScreen('video');}
 const closeHelp=useCallback(()=>setHelp(false),[]),closeLocked=useCallback(()=>setLocked(false),[]),cancelExit=useCallback(()=>setConfirm(false),[]);
 return <div className={"app-shell screen-"+screen}><PhoneShell/><header className="site-header"><button className="brand" onClick={()=>screen==='game'?exit():menu()} aria-label="Снежные истории — главная"><span className="brand-symbol"><Snowflake size={24}/></span><span>снежные<span className="brand-second">истории<span className="brand-dot">✦</span></span></span></button><div className="header-right"><span className="holiday-tag">СДЕЛАНО ИЗ НОВОГОДНЕГО НАСТРОЕНИЯ</span><button className="help-button" onClick={()=>setHelp(true)}>Как играть <span>?</span></button><button className={`sound-button ${sound?'on':''}`} onClick={toggleSound} aria-label={sound?'Выключить звук':'Включить звук'} aria-pressed={sound}>{sound?<Volume2 size={17}/>:<VolumeX size={17}/>}<span>Звук {sound?'вкл.':'выкл.'}</span><kbd>M</kbd></button></div></header>
 <main>{resetNotice&&<button className="reset-notice" onClick={()=>setResetNotice('')}>{resetNotice} ×</button>}{warning&&<div className="storage-warning" role="alert">{warning}<button onClick={()=>setWarning('')} aria-label="Скрыть предупреждение">×</button></div>}{screen==='menu'?<Menu progress={progress} ready={ready} onChoose={choose} onBonus={bonus}/>:screen==='game'?<section className="game-page"><div className="game-page-heading"><button className="back-button" onClick={exit} disabled={phase==='saving'}><ArrowLeft size={17}/> Во двор</button><span>{active.tag}</span><h1>{active.name}</h1></div><div className="courtyard-frame"><div className="frame-top"><span><i/> {active.place.toUpperCase()}</span><span>{phase==='playing'?'ВОЛШЕБСТВО В ПРОЦЕССЕ':'ТВОЯ НОВОГОДНЯЯ ИСТОРИЯ'}</span></div><div className="stage game-stage"><Scene input={virtualInput} kind={game} active={phase==='playing'&&game!=='workshop'} run={run} onFinish={finish}/>{game==='workshop'&&phase==='playing'&&<Workshop key={run} onFinish={finish}/>}
 {phase==='instruction'&&<Overlay title={active.name} onClose={menu}><div className="instruction-art"><PixelIcon type={game} size={87}/></div><span className="control-chip">{active.keys}</span><p>{active.instruction}</p><small className="panel-hint">{active.hint}</small><button className="primary-button" onClick={start}>Начать волшебство <ArrowRight size={17}/></button></Overlay>}
 {phase==='saving'&&<div className="overlay"><p className="saving-label">Сохраняем твою историю…</p></div>}
 {phase==='result'&&<Overlay title={zero?'Чудеса ещё впереди!':'Маленькое чудо случилось!'}><PixelIcon type="moroz" size={104}/><p className="result-praise">{zero?'Подарки оказались очень шустрыми. Попробуем поймать их ещё раз?':praise[game][tier(game,progress.games[game].best)]}</p><div className="result-actions"><button className="primary-button" onClick={start}><RotateCcw size={15}/> Ещё раз</button><button className="secondary-button" onClick={menu}>Во двор <ArrowRight size={15}/></button></div></Overlay>}
 {confirm&&phase==='playing'&&<Overlay title="Вернуться во двор?" onClose={cancelExit}><p>Незаконченная история начнётся заново. Уже пройденные игры сохранятся.</p><small className="panel-hint">Игра продолжается, пока ты выбираешь — паузы нет.</small><div className="result-actions"><button className="primary-button" onClick={cancelExit}>Остаться</button><button className="secondary-button" onClick={menu}>Выйти во двор</button></div></Overlay>}</div><div className="frame-bottom"><span>{game==='catch'?<><kbd>A</kbd><kbd>D</kbd> или экранные стрелки — двигаться</>:game==='corridor'?<><kbd>Пробел</kbd> или кнопка — удерживай, чтобы спрятаться</>:<>Пальцем или мышью — выбрать, перенести, упаковать</>}</span><span>Без спешки в душе. Без паузы в игре.</span></div></div>{phase==='playing'&&!confirm&&!help&&<TouchControls kind={game} input={virtualInput}/>}</section>:<section className="video-page"><button className="back-button" onClick={menu}><ArrowLeft size={17}/> Во двор</button><h1>Твой новогодний сюрприз</h1><div className="video-frame">{missing?<><PixelIcon type="tv" size={130}/><h2>Телевизор ждёт свою историю</h2><p>Ты уже открыл сюрприз! Осталось, чтобы хозяин усадьбы добавил видео.</p><code>public{rewardSource}</code><p className="panel-hint">Доступ сохранён — можно вернуться позже.</p><button className="primary-button" onClick={menu}>Вернуться во двор</button></>:<RewardVideo src={rewardSource} sound={sound} onSoundChange={changeSound} onError={()=>setMissing(true)}/>}</div></section>}</main>
 <footer><span><Snowflake size={14}/> Пусть чудеса случаются. Даже самые маленькие.</span><span><ShieldCheck size={13}/> Прогресс сохраняется в этом браузере <i/> Для телефона и компьютера <Monitor size={13}/></span></footer><div className="mobile-note">На телефоне играй горизонтально.</div>
 {help&&<Overlay title="Добро пожаловать в усадьбу" onClose={closeHelp}><Sparkles className="gold-icon" size={36}/><p>Выбирай любую из трёх историй во дворе. Перед началом каждой игры Дед Мороз подскажет, что делать.</p><ul className="help-list"><li>Экранные стрелки или <kbd>A</kbd><kbd>D</kbd> — ловить подарки</li><li>Пальцем или мышью — упаковывать желания</li><li>Кнопка «Спрятаться» или <kbd>Пробел</kbd> — прятаться</li><li><kbd>M</kbd> — включать и выключать весь звук</li></ul><small className="panel-hint">Никаких очков и соревнований. Только ты и немного волшебства. Пройди все три истории — откроется сюрприз.</small><button className="primary-button" onClick={closeHelp}>Всё понятно <Heart size={15}/></button></Overlay>}
 {locked&&<Overlay title="Сюрприз ещё дремлет" onClose={closeLocked}><Lock size={35} className="gold-icon"/><p>Пройди все три истории хотя бы один раз — и волшебный телевизор включится.</p><small className="panel-hint">Хороший результат не обязателен. Главное — помочь празднику случиться!</small><button className="primary-button" onClick={closeLocked}>Пойдём за чудесами <ArrowRight size={15}/></button></Overlay>}
 </div>;
}
