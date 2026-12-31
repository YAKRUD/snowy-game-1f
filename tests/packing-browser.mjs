import {chromium,expect} from '@playwright/test';
import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
const server=spawn('python3',['-m','http.server','8092','--bind','127.0.0.1','--directory','dist'],{stdio:'ignore'});
let browser;
try{
 for(let i=0;i<50;i++){try{if((await fetch('http://127.0.0.1:8092')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});const page=await browser.newPage({viewport:{width:1440,height:1100}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8092');await page.getByRole('button',{name:'Играть: Мастерская',exact:true}).click();await page.getByRole('button',{name:'Начать волшебство',exact:false}).click();
 await page.locator('.toy-button').first().click();await page.getByRole('button',{name:'Положить в коробку',exact:false}).click();
 await mkdir('test-results/packing',{recursive:true});
 await page.locator('.box-flap.active').click();await expect(page.locator('.flap-0')).toHaveClass(/active/);
 const directions=[[1,0],[-1,0],[0,-1],[0,1]];
 for(let i=0;i<4;i++){
  const flap=page.locator(`.flap-${i}`);await expect(flap).toBeEnabled();await page.waitForTimeout(350);
  const r=await flap.boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;
  await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+directions[i][0]*60,y+directions[i][1]*60,{steps:12});
  if(i===0){const fold=await flap.evaluate(el=>Number(el.style.getPropertyValue('--fold')));expect(fold).toBeGreaterThan(.65);await page.screenshot({path:'test-results/packing/swipe.png',fullPage:true});}
  await page.mouse.up();await expect(flap).toHaveClass(/complete/);
 }
 await expect(page.locator('.packing-assembly')).toHaveClass(/sealed/);await page.screenshot({path:'test-results/packing/sealed.png',fullPage:true});
 await expect(page.locator('.letter-tabs .sent')).toHaveCount(1);await expect(page.getByRole('button',{name:'Положить в коробку',exact:false})).toBeVisible();
 await page.locator('.toy-button').first().click();await page.getByRole('button',{name:'Положить в коробку',exact:false}).click();
 for(let i=0;i<4;i++){const flap=page.locator(`.flap-${i}`);await expect(flap).toBeEnabled();await page.waitForTimeout(350);await flap.focus();await page.keyboard.press('Enter');}
 await expect(page.locator('.letter-tabs .sent')).toHaveCount(2);expect(errors).toEqual([]);
 await writeFile('test-results/packing/report.json',JSON.stringify({status:'passed',checks:['click does not fold','four directed mouse swipes','continuous fold progress','sealed animation and automatic next letter','keyboard alternative'],errors},null,2));console.log('Packing browser PASS');
}finally{await browser?.close();server.kill();}
