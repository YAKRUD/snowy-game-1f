import {chromium,expect} from '@playwright/test';
import fs from 'node:fs';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
const context=await browser.newContext({viewport:{width:1440,height:1100}});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
const report=[];fs.mkdirSync('test-results',{recursive:true});
try{
 await page.goto('http://localhost:5173');await page.getByRole('button',{name:'Играть: Ловля подарков',exact:true}).waitFor();await page.evaluate(()=>document.fonts.ready);
 await page.screenshot({path:'test-results/01-menu.png',fullPage:true});report.push('Меню и локальные шрифты загружены');
 await page.getByRole('button',{name:'Как играть',exact:false}).click();await expect(page.getByRole('dialog')).toBeVisible();await page.keyboard.press('Escape');
 await page.getByRole('button',{name:'Включить звук',exact:true}).click();await expect(page.getByRole('button',{name:'Выключить звук',exact:true})).toHaveAttribute('aria-pressed','true');await page.keyboard.press('KeyM');await expect(page.getByRole('button',{name:'Включить звук',exact:true})).toHaveAttribute('aria-pressed','false');
 await page.getByRole('button',{name:'Как открыть новогодний сюрприз',exact:true}).click();await expect(page.getByText('Сюрприз ещё дремлет')).toBeVisible();await page.keyboard.press('Escape');report.push('Справка, звук M/кнопка, закрытый бонус');
 await page.getByRole('button',{name:'Играть: Мастерская',exact:true}).click();await expect(page.getByRole('button',{name:'Начать волшебство',exact:false})).toBeVisible();await page.screenshot({path:'test-results/02-instruction.png',fullPage:true});await page.getByRole('button',{name:'Начать волшебство',exact:false}).click();
 await page.screenshot({path:'test-results/03-workshop.png',fullPage:true});
 const match=[['поезде','Поезд'],['куклу','Кукла'],['ракета','Ракета'],['медведь','Медведь'],['барабан','Барабан'],['красках','Краски'],['мяч','Мяч'],['книгу','Книга']];
 for(let i=0;i<8;i++){
  const wish=await page.locator('.letter-paper p').innerText();const target=match.find(([word])=>wish.toLowerCase().includes(word))[1];const btn=page.getByRole('button',{name:target,exact:true});
  if(i===0){const a=await btn.boundingBox(),b=await page.getByLabel('Зона упаковки',{exact:true}).boundingBox();await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:12});await page.mouse.up();}
  else{await btn.click();await page.getByRole('button',{name:'Положить в коробку',exact:false}).click();}
  for(let f=1;f<=3;f++)await page.getByRole('button',{name:`Сложить клапан ${f}`,exact:true}).click();
  await page.getByRole('button',{name:'Закрыть крышку и отправить',exact:false}).click();
 }
 await expect(page.getByText('Маленькое чудо случилось!',{exact:true})).toBeVisible();await page.screenshot({path:'test-results/04-result.png',fullPage:true});await page.getByRole('dialog').getByRole('button',{name:'Во двор',exact:false}).click();await expect(page.locator('.complete-tag')).toHaveCount(1);report.push('Мастерская: drag/drop, все восемь правильных подарков, упаковка, сохранение');
 await page.getByRole('button',{name:'Играть: Ловля подарков',exact:true}).click();await page.getByRole('button',{name:'Начать волшебство',exact:false}).click();await page.keyboard.down('KeyA');await page.waitForTimeout(400);await page.keyboard.up('KeyA');await page.keyboard.down('KeyD');await page.waitForTimeout(400);await page.keyboard.up('KeyD');
 await page.getByRole('button',{name:'Во двор',exact:false}).click();await expect(page.getByText('Вернуться во двор?',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Остаться',exact:true}).click();
 await page.screenshot({path:'test-results/05-catch.png',fullPage:true});await expect(page.getByText('Маленькое чудо случилось!',{exact:true})).toBeVisible({timeout:125000});await page.getByRole('dialog').getByRole('button',{name:'Во двор',exact:false}).click();report.push('Ловля: реальные 120 секунд, движение, подтверждение выхода без паузы, завершение');
 await page.getByRole('button',{name:'Играть: Тише, Дед Мороз!',exact:true}).click();await page.getByRole('button',{name:'Начать волшебство',exact:false}).click();
 const deadline=Date.now()+90000;let hidden=false;while(Date.now()<deadline){if(await page.getByText('Маленькое чудо случилось!',{exact:true}).isVisible())break;const phase=await page.locator('.corridor-hint').getAttribute('class');const need=!phase.includes('idle');if(need&&!hidden){await page.keyboard.down('Space');hidden=true;}if(!need&&hidden){await page.keyboard.up('Space');hidden=false;}await page.waitForTimeout(100);}
 await page.keyboard.up('Space');await expect(page.getByText('Маленькое чудо случилось!',{exact:true})).toBeVisible();await page.getByRole('dialog').getByRole('button',{name:'Во двор',exact:false}).click();await expect(page.locator('.complete-tag')).toHaveCount(3);report.push('Коридор: видимые предупреждения, пробел, успешный проход');
 await page.reload();await expect(page.locator('.complete-tag')).toHaveCount(3);await page.getByRole('button',{name:'Смотреть новогодний сюрприз',exact:true}).click();await expect(page.getByText('Телевизор ждёт свою историю',{exact:true})).toBeVisible();await page.screenshot({path:'test-results/06-video-fallback.png',fullPage:true});report.push('Прогресс после перезагрузки, разблокировка бонуса, отсутствие видео');
 await page.getByRole('button',{name:'Вернуться во двор',exact:true}).click();await page.setViewportSize({width:390,height:844});await page.screenshot({path:'test-results/07-mobile.png',fullPage:true});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);report.push('Компактная вёрстка без горизонтального скролла');
 expect(errors).toEqual([]);fs.writeFileSync('test-results/browser-report.json',JSON.stringify({status:'passed',checks:report,errors},null,2));console.log(report.join('\n'));console.log('Browser integration PASSED');
}catch(e){await page.screenshot({path:'test-results/failure.png',fullPage:true});fs.writeFileSync('test-results/browser-report.json',JSON.stringify({status:'failed',checks:report,error:e.message,errors},null,2));throw e;}finally{await browser.close();}
