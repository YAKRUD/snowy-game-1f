import {chromium,expect} from '@playwright/test';
import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
const server=spawn('python3',['-m','http.server','8091','--bind','127.0.0.1','--directory','dist'],{stdio:'ignore'});
let browser;const checks=[];
try{
 for(let i=0;i<50;i++){try{if((await fetch('http://127.0.0.1:8091')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1440,height:1100}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8091');await page.evaluate(()=>document.fonts.ready);
 await page.waitForFunction(()=>performance.getEntriesByType('resource').filter(r=>r.name.includes('/images/')).length===4);
 await page.waitForTimeout(250);
 await mkdir('test-results/artwork',{recursive:true});
 await page.screenshot({path:'test-results/artwork/menu.png',fullPage:true});
 const composition=await page.locator('.scene-canvas').evaluate(async canvas=>{
  const load=path=>new Promise(resolve=>{const i=new Image();i.onload=()=>resolve(i);i.src=path;});
  const bg=await load('/images/courtyard.png'),character=await load('/images/ded-moroz.png');
  const expected=document.createElement('canvas');expected.width=960;expected.height=540;
  const c=expected.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(bg,0,14,960,512);
  c.drawImage(character,325,359,67,124);
  const actual=canvas.getContext('2d');
  const a=actual.getImageData(330,360,55,110).data,b=c.getImageData(330,360,55,110).data;
  let matches=0;for(let i=0;i<a.length;i++)if(a[i]===b[i])matches++;
  return {ratio:matches/a.length,tv:[...actual.getImageData(635,433,1,1).data]};
 });
 expect(composition.ratio).toBeGreaterThan(.98);expect(composition.tv).toEqual([80,91,117,255]);
 checks.push('Меню: новый фон, прозрачный Дед Мороз и старый телевизор точно присутствуют');
 await expect(page.getByRole('button',{name:'Играть: Ловля подарков',exact:true})).toBeEnabled();
 await page.getByRole('button',{name:'Как открыть новогодний сюрприз',exact:true}).click();await expect(page.getByText('Сюрприз ещё дремлет',{exact:true})).toBeVisible();await page.keyboard.press('Escape');
 for(const [id,title] of [['catch','Ловля подарков'],['workshop','Мастерская'],['corridor','Тише, Дед Мороз!']]){
  await page.getByRole('button',{name:`Играть: ${title}`,exact:true}).click();await page.getByRole('button',{name:'Начать волшебство',exact:false}).click();
  if(id==='catch'){await page.keyboard.down('KeyD');await page.waitForTimeout(200);await page.keyboard.up('KeyD');await expect(page.locator('.game-hud')).toBeVisible();}
  if(id==='workshop'){await expect(page.locator('.toy-button')).toHaveCount(8);await page.locator('.toy-button').first().click();await page.getByRole('button',{name:'Положить в коробку',exact:false}).click();for(let i=1;i<=3;i++)await page.getByRole('button',{name:`Сложить клапан ${i}`,exact:true}).click();await page.getByRole('button',{name:'Закрыть крышку и отправить',exact:false}).click();}
  if(id==='corridor'){await page.keyboard.down('Space');await page.waitForTimeout(7300);await expect(page.locator('.corridor-hint')).toHaveClass(/watching/);}
  await page.screenshot({path:`test-results/artwork/${id}.png`,fullPage:true});
  await page.keyboard.up('Space');await page.getByRole('button',{name:'Во двор',exact:true}).click();await page.getByRole('button',{name:'Выйти во двор',exact:true}).click();checks.push(`${id}: новая графика и сохранённые кнопки/управление`);
 }
 expect(errors).toEqual([]);await writeFile('test-results/artwork/report.json',JSON.stringify({status:'passed',checks,errors},null,2));console.log(checks.join('\n'));
}finally{await browser?.close();server.kill();}
