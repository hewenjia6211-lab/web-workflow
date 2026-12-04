import {chromium,expect} from '@playwright/test';
import {readFile,writeFile,readdir} from 'node:fs/promises';
import sharp from 'sharp';
const imageFiles=(await readdir('public/media')).filter(x=>/\.(jpg|webp|png)$/.test(x));
for(const file of imageFiles){const data=await readFile('public/media/'+file);await sharp(data).raw().toBuffer();if(data.length<15000)throw new Error('Undersized '+file);}
const browser=await chromium.launchPersistentContext('.cache/final-browser',{executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,viewport:{width:1440,height:1000}});
try{
 const page=await browser.newPage();const errors=[],requests=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('response',r=>{if(r.status()>=400)errors.push('HTTP '+r.status()+' '+r.url());});page.on('request',r=>requests.push(r.url()));
 await page.addInitScript(()=>{const Native=window.AudioContext;window.__audioContexts=[];window.AudioContext=class extends Native{constructor(...args){super(...args);window.__audioContexts.push(this);}};});
 await page.goto(process.env.TEST_URL||'http://127.0.0.1:5178/',{waitUntil:'networkidle'});
 await page.evaluate(()=>document.fonts.ready);
 if(await page.evaluate(()=>window.__audioContexts.length)!==0)throw new Error('Audio created before consent');
 await page.getByRole('button',{name:'开启氛围声'}).click();
 await expect(page.locator('.sound-button')).toHaveAttribute('aria-pressed','true');
 if(await page.evaluate(()=>window.__audioContexts[0]?.state)!=='running')throw new Error('Audio did not start on click');
 await page.getByRole('button',{name:'关闭氛围声'}).click();
 await expect(page.locator('.sound-button')).toHaveAttribute('aria-pressed','false');
 for(const [id,filename] of [['laboratory','lab'],['journal','journal'],['texture','texture'],['boutique','boutique']]){
  await page.locator('#'+id).scrollIntoViewIfNeeded();await page.waitForTimeout(1000);await page.locator('#'+id).evaluate(el=>el.querySelectorAll('img').forEach(im=>im.loading='eager'));
  const b=await page.locator('#'+id).screenshot({type:'jpeg',quality:82});await sharp(b).resize({width:1100,height:1200,fit:'inside'}).jpeg({quality:75}).toFile(`.cache/${filename}-preview.jpg`);
 }
 const orig=await page.locator('.ritual-film').evaluate(el=>getComputedStyle(el).clipPath);
 await page.locator('.ritual-film').scrollIntoViewIfNeeded();await page.waitForTimeout(1000);
 const now=await page.locator('.ritual-film').evaluate(el=>getComputedStyle(el).clipPath);
 if(!orig||!now)throw new Error('Missing clip-path');
 await page.getByRole('button',{name:'资料与设计说明'}).click();await expect(page.getByRole('dialog',{name:'资料与设计说明'})).toBeVisible();await page.keyboard.press('Escape');
 await page.getByRole('button',{name:'15ml 轻盈启程 ¥1,680'}).click();await page.getByRole('button',{name:'加入奢宠礼袋',exact:true}).click();await page.getByRole('button',{name:/奢宠礼袋，/}).click();await page.getByRole('button',{name:'立即尊享 · 生成礼函'}).click();
 await page.getByLabel('收件人',{exact:true}).fill('  ');await page.getByLabel('联系电话',{exact:true}).fill('13800000000');await page.getByLabel('收件地址',{exact:true}).fill('上海市静安区测试路100号');await page.getByRole('checkbox').check();await page.getByRole('button',{name:'生成奢宠电子礼函'}).click();if(await page.locator('.receipt').count())throw new Error('Whitespace name accepted');
 await page.getByLabel('收件人',{exact:true}).fill('测试访客');await page.getByRole('button',{name:'生成奢宠电子礼函'}).click();await expect(page.locator('.receipt')).toBeVisible();
 await page.keyboard.press('Escape');await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(3500);
 const desktop=await page.screenshot({type:'jpeg',quality:85});await sharp(desktop).resize({width:1280}).jpeg({quality:78}).toFile('.cache/final-desktop.jpg');
 if(errors.length)throw new Error(JSON.stringify(errors));
 const external=requests.filter(x=>!x.startsWith('http://127.0.0.1:')&&!x.startsWith('data:'));
 if(external.length)throw new Error('Unexpected external requests '+external.join(','));
 await writeFile('.cache/final-audit.json',JSON.stringify({images:imageFiles.length,imagesDecoded:true,audioDefaultSilent:true,audioUserToggle:true,whitespaceRejected:true,receiptAfterCorrection:true,noRemoteRequests:true,consoleErrors:errors,photoFilmActive:await page.locator('.hero video').count()===0},null,2));
 console.log('PASS final audit: '+imageFiles.length+' local images decoded, audio consent, whitespace validation, no external requests, no browser errors');
}finally{await browser.close();}
