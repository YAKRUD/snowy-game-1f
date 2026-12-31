import {chromium,expect} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:1440,height:1100}});
 await page.goto('http://127.0.0.1:8080');
 await page.getByRole('button',{name:'Играть: Тише, Дед Мороз!',exact:true}).click();
 await page.getByRole('button',{name:'Начать волшебство',exact:false}).click();
 await page.waitForTimeout(300);
 const sample=()=>page.locator('.scene-canvas').evaluate(c=>[...c.getContext('2d').getImageData(70,250,1,1).data]);
 const closed=await sample();await page.keyboard.down('Space');
 await expect(page.locator('.corridor-hint')).toHaveClass(/watching/,{timeout:10000});
 const open=await sample();expect(open).not.toEqual(closed);
 await mkdir('test-results/tuning',{recursive:true});
 await page.screenshot({path:'test-results/tuning/open-door.png',fullPage:true});
 await expect(page.locator('.corridor-hint')).toHaveClass(/idle/,{timeout:4000});
 const restored=await sample();expect(restored).toEqual(closed);
 await writeFile('test-results/tuning/door.json',JSON.stringify({status:'passed',closed,open,restored},null,2));
 console.log('Door leaf disappears when open and returns when closed: PASS');
}finally{await browser.close();}
