import React,{useState,useRef} from 'react';
import {Mail,Check,ArrowDown} from 'lucide-react';
import {children} from '../content.js';
import {shuffle} from '../domain.js';
import {audio} from '../services/audio.js';
import PixelIcon from '../components/PixelIcon.jsx';
import PackingBox from './PackingBox.jsx';
export default function Workshop({onFinish}){
 const [letters]=useState(()=>shuffle(children)),[toys]=useState(()=>shuffle(children));
 const [index,setIndex]=useState(0),[selected,setSelected]=useState(null),[packed,setPacked]=useState(null),[drag,setDrag]=useState(null);
 const score=useRef(0),box=useRef(null),dragging=useRef(null),finished=useRef(false);const child=letters[index];
 function put(id){if(packed||!id)return;setSelected(id);setPacked(id);audio.effect('catch');}
 function close(){if(finished.current)return;if(packed===child.id)score.current++;audio.effect('catch');if(index===7){finished.current=true;onFinish(score.current);return;}setIndex(index+1);setSelected(null);setPacked(null);}
 function start(e,id){if(packed)return;setSelected(id);dragging.current={id,x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId);}
 function move(e){if(!dragging.current)return;if(Math.abs(e.clientX-dragging.current.x)+Math.abs(e.clientY-dragging.current.y)>5)setDrag({id:dragging.current.id,x:e.clientX,y:e.clientY});}
 function end(e){if(dragging.current&&box.current){const r=box.current.getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)put(dragging.current.id);}dragging.current=null;setDrag(null);}
 return <div className="workshop-ui"><aside className="letters-panel"><span className="workshop-label"><Mail size={15}/> ПОЧТА ДЕДА МОРОЗА</span><div className="letter-tabs">{letters.map((l,i)=><span key={l.id} className={i===index?'current':i<index?'sent':''}>{i<index?<Check size={11}/>:i+1}</span>)}</div><div className="letter-paper"><small>Дорогой Дедушка Мороз!</small><h3>Письмо от {child.name ==='Лев'?'Льва':({Миша:'Миши',Аня:'Ани',Соня:'Сони',Тим:'Тима',Мила:'Милы',Ваня:'Вани',Даша:'Даши'}[child.name])}</h3><p>{child.wish}</p><span className="letter-signature">С любовью, {child.name} ♡</span></div><p className="letter-footnote">У каждого письма своя маленькая мечта.</p></aside>
 <section className="packing-panel"><div className="workshop-step">{!packed?'01 / ВЫБЕРИ ПОДАРОК':'02 / СЛОЖИ КОРОБКУ ВЗМАХАМИ'}</div><div className="toy-shelf">{toys.map(t=><button key={t.id} className={`toy-button ${selected===t.id?'selected':''}`} disabled={!!packed} aria-label={t.toy} onPointerDown={e=>start(e,t.id)} onPointerMove={move} onPointerUp={end} onPointerCancel={()=>{dragging.current=null;setDrag(null);}} onClick={()=>!packed&&setSelected(t.id)}><PixelIcon type={t.id} size={49}/><span>{t.toy}</span></button>)}</div>
 <div className="packing-bottom">{packed?<PackingBox key={index} toyId={packed} onPacked={close}/>:<><div className="package-box" ref={box} aria-label="Зона упаковки"><div className="box-back"/><div className="drop-hint"><ArrowDown size={24}/><span>Перенеси подарок сюда</span></div><div className="box-front"/></div><div className="packing-controls"><p>Коснись игрушки<br/>и нажми «Положить».</p><button className="small-button" disabled={!selected} onClick={()=>put(selected)}>Положить в коробку <ArrowDown size={14}/></button></div></>}</div></section>{drag&&<div className="drag-toy" style={{left:drag.x,top:drag.y}}><PixelIcon type={drag.id} size={76}/></div>}</div>;
}
