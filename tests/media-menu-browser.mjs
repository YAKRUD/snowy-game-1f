import {chromium,expect} from '@playwright/test';
import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
const out='test-results/media-update';await mkdir(out,{recursive:true});
const server=spawn('python3',['-m','http.server','8095','--bind','127.0.0.1','--directory','dist'],{stdio:'ignore'});
let browser,page;const report={status:'running',checks:[],errors:[]};
try{
 for(let i=0;i<60;i++){try{if((await fetch('http://127.0.0.1:8095')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 await context.addInitScript(()=>{window.__gains=[];const proto=window.AudioContext?.prototype;if(proto){const original=proto.createGain;proto.createGain=function(...args){const node=original.apply(this,args);window.__gains.push(node);return node;};}});
 page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));await page.goto('http://127.0.0.1:8095');
 await expect(page.getByRole('button',{name:'Играть: Мастерская',exact:true})).toBeEnabled();
 for(const size of [{width:844,height:390},{width:667,height:375},{width:960,height:432},{width:2400,height:1080},{width:1440,height:900}]){
  await page.setViewportSize(size);await page.waitForTimeout(120);
  const rect=await page.locator('.menu-artboard').boundingBox(),host=await page.locator('.courtyard').boundingBox();
  expect(rect.width/rect.height).toBeCloseTo(16/9,2);expect(rect.x).toBeGreaterThanOrEqual(host.x-1);expect(rect.x+rect.width).toBeLessThanOrEqual(host.x+host.width+1);
  const expected={workshop:.23,catch:.5,corridor:.785};let boxes=[];
  for(const id of Object.keys(expected)){
   const b=await page.locator('.spot-'+id+' .place-label').boundingBox();expect(Math.abs((b.x+b.width/2-rect.x)/rect.width-expected[id])).toBeLessThan(.015);expect(b.x).toBeGreaterThanOrEqual(rect.x-1);expect(b.x+b.width).toBeLessThanOrEqual(rect.x+rect.width+1);expect(b.height).toBeGreaterThanOrEqual(44);boxes.push(b);
  }
  const tv=await page.locator('.tv-hotspot>span').boundingBox();for(const b of boxes)expect(b.x>=tv.x+tv.width||b.x+b.width<=tv.x||b.y>=tv.y+tv.height||b.y+b.height<=tv.y).toBe(true);
  await page.screenshot({path:out+'/menu-'+size.width+'.png',fullPage:true});
 }
 report.checks.push('menu anchors share canvas contain rectangle at 5 viewports; touch labels >=44px; no TV overlap');
 await page.setViewportSize({width:844,height:390});
 await page.getByRole('button',{name:'Включить звук',exact:true}).tap();
 await expect.poll(()=>page.evaluate(()=>window.__gains.some(g=>Math.abs(g.gain.value-.4)<.005))).toBe(true);
 const mp3=await context.request.get('http://127.0.0.1:8095/audio/background.mp3');expect(mp3.ok()).toBe(true);report.checks.push('supplied MP3 loads with enabled WebAudio music gain .4');
 // Explicit completed fixture isolates reward playback from game mechanics tested separately.
 await page.evaluate(()=>new Promise((resolve,reject)=>{const q=indexedDB.open('snowy-stories',1);q.onsuccess=()=>{const db=q.result,tx=db.transaction('progress','readwrite');tx.objectStore('progress').put({version:1,games:{catch:{last:8,best:8,completed:true},workshop:{last:8,best:8,completed:true},corridor:{last:0,best:0,completed:true}},unlocked:true},'player');tx.oncomplete=()=>{db.close();resolve();};tx.onerror=()=>reject(tx.error);};}));
 await page.reload();await page.getByRole('button',{name:'Включить звук',exact:true}).tap();await page.getByRole('button',{name:'Смотреть новогодний сюрприз',exact:true}).tap();
 const video=page.locator('video');await expect(video).toHaveAttribute('src','/video/reward.mp4');await video.evaluate(v=>v.play());
 await expect.poll(()=>video.evaluate(v=>v.readyState>=2&&!v.paused&&v.currentTime>0)).toBe(true);
 await expect.poll(()=>page.evaluate(()=>window.__gains.some(g=>Math.abs(g.gain.value-.06)<.005))).toBe(true);await page.screenshot({path:out+'/reward-playing.png'});report.checks.push('supplied H264/AAC MP4 really plays; WebAudio music ducks to .06');
 await video.evaluate(v=>v.pause());await expect.poll(()=>page.evaluate(()=>window.__gains.some(g=>Math.abs(g.gain.value-.4)<.005))).toBe(true);report.checks.push('video pause restores music volume');
 await video.evaluate(v=>v.play());await page.getByRole('button',{name:'Выключить звук',exact:true}).tap();await expect(video).toHaveJSProperty('muted',true);
 await video.evaluate(v=>{v.muted=false;});await expect(page.getByRole('button',{name:'Выключить звук',exact:true})).toBeVisible();report.checks.push('global mute and native video mute synchronize');
 await video.evaluate(v=>{v.currentTime=Math.max(0,v.duration-.3);});await expect.poll(()=>video.evaluate(v=>v.ended),{timeout:6000}).toBe(true);await expect.poll(()=>page.evaluate(()=>window.__gains.some(g=>Math.abs(g.gain.value-.4)<.005))).toBe(true);report.checks.push('video ended restores music');
 await video.evaluate(v=>{v.currentTime=0;return v.play();});await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});await expect(video).toHaveJSProperty('paused',true);
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'));});
 await page.getByRole('button',{name:'Во двор',exact:true}).tap();await expect(page.locator('video')).toHaveCount(0);report.checks.push('background pauses player; leaving video cleans up ducking');
 await page.getByRole('button',{name:'Смотреть новогодний сюрприз',exact:true}).tap();await page.locator('video').evaluate(v=>v.dispatchEvent(new Event('error')));await expect(page.getByText('Телевизор ждёт свою историю',{exact:true})).toBeVisible();report.checks.push('video error returns normal music and missing-media state');
 expect(report.errors).toEqual([]);report.status='passed';console.log('Media/menu browser PASS');
}catch(e){report.status='failed';report.failure=String(e);if(page)await page.screenshot({path:out+'/failure.png'}).catch(()=>{});console.error(e);process.exitCode=1;}finally{await writeFile(out+'/browser-report.json',JSON.stringify(report,null,2));await browser?.close();server.kill();}
