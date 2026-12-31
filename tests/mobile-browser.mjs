import {chromium,expect} from '@playwright/test';
import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
const out='test-results/mobile';await mkdir(out,{recursive:true});
const server=spawn('python3',['-m','http.server','8094','--bind','127.0.0.1','--directory','dist'],{stdio:'ignore'});
let browser;const report={status:'running',checks:[],errors:[],limitations:['Android APK/CI and real device not executed','Background event simulated via document.hidden; native App listener requires device','Real reward MP4 absent']};
try{
 for(let i=0;i<60;i++){try{if((await fetch('http://127.0.0.1:8094')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 const page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));
 await page.goto('http://127.0.0.1:8094');
 const cdp=await context.newCDPSession(page);
 async function touch(type,x,y){await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'||type==='touchCancel'?[]:[{x,y,id:1}]});}
 async function hold(locator,ms){const b=await locator.boundingBox();await touch('touchStart',b.x+b.width/2,b.y+b.height/2);await page.waitForTimeout(ms);await touch('touchEnd',0,0);}
 async function begin(name){await page.getByRole('button',{name:'Играть: '+name,exact:true}).tap();await page.getByRole('button',{name:/Начать волшебство/}).tap();}
 async function background(){await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});await expect(page.locator('.screen-menu')).toBeVisible();await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'));});await page.locator('.reset-notice').tap();}
 await expect(page.getByRole('button',{name:'Играть: Мастерская',exact:true})).toBeEnabled();
 for(const size of [{width:844,height:390},{width:667,height:375},{width:960,height:432}]){await page.setViewportSize(size);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:out+'/menu-'+size.width+'.png'});}
 report.checks.push('landscape menu 667/844/960 without horizontal overflow');
 await page.setViewportSize({width:390,height:844});await expect(page.locator('.rotate-phone')).toBeVisible();report.checks.push('portrait rotate overlay');await page.setViewportSize({width:844,height:390});
 await begin('Ловля подарков');const left=page.getByRole('button',{name:'Двигаться влево',exact:true});expect((await left.boundingBox()).height).toBeGreaterThanOrEqual(44);await hold(left,500);await hold(page.getByRole('button',{name:'Двигаться вправо',exact:true}),500);await page.screenshot({path:out+'/catch.png'});await background();report.checks.push('catch real touch hold/release and background resets round');
 await begin('Тише, Дед Мороз!');await hold(page.getByRole('button',{name:'Удерживать, чтобы спрятаться'}),600);await page.screenshot({path:out+'/corridor.png'});await background();report.checks.push('corridor touch hold and background reset');
 await begin('Мастерская');const directions=[[1,0],[-1,0],[0,-1],[0,1]];
 for(let letter=0;letter<8;letter++){
  await page.locator('.toy-button').first().tap();await page.getByRole('button',{name:/Положить в коробку/}).tap();
  if(letter===0){await page.screenshot({path:out+'/workshop.png'});await page.locator('.box-flap.active').tap();await expect(page.locator('.flap-0')).toHaveClass(/active/);}
  for(let i=0;i<4;i++){
   await page.waitForTimeout(340);const flap=page.locator('.flap-'+i);await flap.scrollIntoViewIfNeeded();const b=await flap.boundingBox();const x=b.x+b.width/2,y=b.y+b.height/2;
   await touch('touchStart',x,y);for(let j=1;j<=6;j++)await touch('touchMove',x+directions[i][0]*48*j/6,y+directions[i][1]*48*j/6);await touch('touchEnd',0,0);
   await expect(flap).toHaveClass(/complete/);
  }
  if(letter===0){await page.waitForTimeout(400);await page.screenshot({path:out+'/sealed.png'});}
  if(letter<7)await expect(page.locator('.letter-tabs .sent')).toHaveCount(letter+1);else await expect(page.getByText('Маленькое чудо случилось!',{exact:true})).toBeVisible();
 }
 report.checks.push('all eight letters via touch swipes; tap does not fold; completed result saved');
 await page.getByRole('button',{name:'Во двор',exact:true}).last().tap();await page.reload();await expect(page.locator('.spot-workshop .place-label svg')).toBeVisible();
 const stored=await page.evaluate(async()=>new Promise((resolve,reject)=>{const r=indexedDB.open('snowy-stories',1);r.onsuccess=()=>{const d=r.result;const q=d.transaction('progress').objectStore('progress').get('player');q.onsuccess=()=>{resolve(q.result);d.close();};q.onerror=()=>reject(q.error);};r.onerror=()=>reject(r.error);}));expect(stored.games.workshop.completed).toBe(true);expect(stored.games.catch).toBeUndefined();expect(stored.games.corridor).toBeUndefined();report.checks.push('reload retains workshop; discarded games have no saved result');
 await begin('Мастерская');await page.locator('.toy-button').first().tap();await page.getByRole('button',{name:/Положить в коробку/}).tap();await background();report.checks.push('workshop background discards incomplete package');
 // Accelerated clock still uses production mechanics and rendering, no result injection.
 await begin('Ловля подарков');await expect(page.locator('.game-hud strong')).not.toHaveText('2:00',{timeout:5000});await page.clock.install();await page.clock.fastForward(121000);await expect(page.locator('.result-actions')).toBeVisible();await page.getByRole('button',{name:'Во двор',exact:true}).last().tap();report.checks.push('120-second catch completion under accelerated browser clock');
 await begin('Тише, Дед Мороз!');let held=false;
 for(let i=0;i<220;i++){
  if(await page.locator('.result-actions').count())break;
  const watching=await page.locator('.corridor-hint').evaluate(el=>!el.classList.contains('idle'));
  const button=page.getByRole('button',{name:'Удерживать, чтобы спрятаться'});const b=await button.boundingBox();
  if(watching&&!held){await touch('touchStart',b.x+b.width/2,b.y+b.height/2);held=true;}
  else if(!watching&&held){await touch('touchEnd',0,0);held=false;}
  await page.clock.runFor(500);
 }
 if(held)await touch('touchEnd',0,0);await expect(page.locator('.result-actions')).toBeVisible();report.checks.push('corridor completes with touch hide and accelerated time');
 expect(report.errors).toEqual([]);report.status='passed';console.log('Mobile browser PASS',report.checks);
}catch(error){report.status='failed';report.failure=String(error);console.error(error);process.exitCode=1;}finally{await writeFile(out+'/report.json',JSON.stringify(report,null,2));await browser?.close();server.kill();}
