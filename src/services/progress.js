import {openDB} from 'idb';
import {z} from 'zod';
import {emptyProgress,mergeResult} from '../domain.js';
const result=z.object({last:z.number().int().min(0),best:z.number().int().min(0),completed:z.boolean()});
const schema=z.object({version:z.literal(1),games:z.object({catch:result.optional(),workshop:result.extend({last:z.number().int().min(0).max(8),best:z.number().int().min(0).max(8)}).optional(),corridor:result.optional()}),unlocked:z.boolean()});
let memory=emptyProgress(),database,degraded=false,warning=()=>{};
export function onStorageWarning(fn){warning=fn;}
async function db(){database??=openDB('snowy-stories',1,{upgrade(d){d.createObjectStore('progress');}});return database;}
function validated(value){if(!value)return emptyProgress();const parsed=schema.safeParse(value);if(parsed.success)return parsed.data;warning('Сохранение повреждено. Начинаем новую историю.');return emptyProgress();}
export async function loadProgress(){if(degraded)return memory;try{memory=validated(await(await db()).get('progress','player'));}catch{degraded=true;warning('Браузер не разрешает сохранения. Прогресс останется только до закрытия страницы.');}return memory;}
export async function saveResult(id,value){if(degraded){memory=mergeResult(memory,id,value);return memory;}try{const d=await db(),tx=d.transaction('progress','readwrite');const current=validated(await tx.store.get('player'));const next=mergeResult(current,id,value);await tx.store.put(next,'player');await tx.done;memory=next;}catch(e){if(e.message==='Invalid result')throw e;degraded=true;memory=mergeResult(memory,id,value);warning('Не удалось сохранить прогресс на устройстве. Не закрывай страницу.');}return memory;}
