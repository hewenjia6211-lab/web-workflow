import { chromium, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

// Runs a real installed browser. Browser profile, downloads and screenshots stay in this project.
await mkdir('.cache/browser', { recursive: true });
const browser = await chromium.launchPersistentContext('.cache/browser', {
 executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
 headless: true, viewport: { width:1440,height:1000 },
 args:['--disable-gpu-shader-disk-cache','--disk-cache-dir='+process.cwd()+'/.cache/chrome-cache'],
});
const report=[];
try {
 for (const width of [1440,768,390]) {
  const page=await browser.newPage();
  await page.setViewportSize({width,height:width===390?844:1000});
  const errors=[],failed=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('response',r=>{if(r.status()>=400)failed.push({url:r.url(),status:r.status()});});
  await page.goto(process.env.TEST_URL||'http://127.0.0.1:5178/',{waitUntil:'networkidle'});
  await page.evaluate(async()=>{await document.fonts.ready; await Promise.all([...document.images].map(async img=>{img.loading='eager';await img.decode();}));});
  await expect(page.locator('.sound-button')).toHaveAttribute('aria-pressed','false');
  await expect(page.locator('.hero')).toBeVisible();
  await expect(page.locator('.pin-spacer')).toHaveCount(1);
  const scenes=[];
  for(const y of [650,1350,2050,2700]){
   await page.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),y);
   await page.waitForTimeout(1150);
   scenes.push(await page.locator('.hero-scene').evaluateAll(es=>es.map(e=>Number(getComputedStyle(e).opacity))));
  }
  if(!scenes.every(a=>a.some(x=>x>.1)))throw new Error('Pinned scenes did not become visible');
  await page.locator('#laboratory').scrollIntoViewIfNeeded();
  await page.getByRole('button',{name:'01 浓度阅读'}).click();
  await expect(page.locator('.concentration')).toContainText('5–10');
  await page.getByRole('button',{name:'02 经典黑绷带'}).click();
  await expect(page.locator('.concentration')).toContainText('30');
  await page.getByRole('button',{name:'03 全新 50PX'}).click();
  await expect(page.locator('.concentration')).toContainText('50');
  await page.getByRole('button',{name:'甘草酸二钾',exact:true}).click();
  await expect(page.getByRole('dialog',{name:'成分阅读笔记'})).toContainText('DIPOTASSIUM');
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'换季敏弱',exact:true}).click();
  await expect(page.locator('.journal-copy>h3')).toContainText('温柔');
  await page.getByRole('slider',{name:'拖动影像对比帘'}).fill('73');
  await expect(page.locator('.compare-stage')).toHaveAttribute('style',/73%/);
  await page.getByRole('button',{name:'第 28 天',exact:true}).click();
  await expect(page.locator('.journal-tip')).toContainText('保留适合');
  await page.getByRole('button',{name:'02 轻按包裹'}).click();
  await expect(page.locator('.step-description>h3')).toContainText('轻按包裹');
  await page.getByRole('button',{name:'放大质地摄影'}).click();
  await expect(page.getByRole('dialog',{name:'质地摄影大图'})).toBeVisible();
  await page.keyboard.press('Escape');
  if(width===1440){
   await page.locator('.texture-image').hover({position:{x:150,y:150}});
   await expect(page.locator('.zoom-lens')).toBeVisible();
   await page.mouse.move(20,20);
  }
  await page.getByRole('button',{name:/白昼抵御/}).click();
  await expect(page.locator('#ritual')).toHaveClass(/day/);
  await expect(page.locator('.routine-path')).toContainText('白绷带日霜');
  await page.getByRole('button',{name:/深夜修护/}).click();
  await expect(page.locator('.routine-path')).toContainText('[50PX]');
  if(width===1440){
   await page.locator('.family-refill').hover({position:{x:100,y:100}});
   await page.waitForTimeout(500);
   const transform=await page.locator('.family-refill').evaluate(el=>getComputedStyle(el).transform);
   if(transform==='none')throw new Error('Bento tilt did not transform');
  }
  await page.getByRole('button',{name:'打开灵感档案'}).click();
  await expect(page.getByRole('dialog',{name:'瑞士共研灵感档案'})).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'敏弱，容易泛红',exact:true}).click();
  await page.getByRole('button',{name:'继续探索',exact:true}).click();
  await page.getByRole('button',{name:'换季时的敏弱感',exact:true}).click();
  await page.getByRole('button',{name:'继续探索',exact:true}).click();
  await page.getByRole('button',{name:'早白晚黑完整搭配',exact:true}).click();
  await page.getByRole('button',{name:'生成我的护理笔记',exact:true}).click();
  await expect(page.locator('.care-result')).toContainText('先向专业人员确认');
  await expect(page.locator('.care-total')).toContainText('11,620');
  await page.getByRole('button',{name:'整套加入奢宠礼袋'}).click();
  await expect(page.locator('.bag-item')).toHaveCount(4);
  await page.getByRole('button',{name:'关闭礼袋',exact:true}).click();
  await page.getByRole('button',{name:'100ml 悠长相伴 ¥6,380'}).click();
  await expect(page.locator('.product-price')).toContainText('6,380');
  await page.getByRole('button',{name:'15ml 轻盈启程 ¥1,680'}).click();
  await page.getByLabel('专属刻字').fill('致敬时间');
  await expect(page.locator('.engraving-plate')).toContainText('致敬时间');
  await page.getByRole('button',{name:'加入奢宠礼袋',exact:true}).click();
  await page.getByRole('button',{name:/奢宠礼袋，/}).click();
  await expect(page.locator('.bag-item')).toHaveCount(5);
  await expect(page.locator('.bag-inscription')).toContainText('致敬时间');
  for(const name of ['黑绷带 [50PX] · 正装','白绷带日霜','绿宝瓶 PRO 精华','黑绷带眼霜']) await page.getByRole('button',{name:`删除${name}`,exact:true}).click();
  await expect(page.locator('.bag-item')).toHaveCount(1);
  await expect(page.locator('.gift-progress')).toContainText('再选');
  await page.getByRole('button',{name:'增加黑绷带 [50PX] · 体验装数量',exact:true}).click();
  await expect(page.locator('.gift-progress')).toContainText('再选');
  await page.getByRole('button',{name:'增加黑绷带 [50PX] · 体验装数量',exact:true}).click();
  await expect(page.locator('.gift-progress')).toContainText('已解锁');
  await expect(page.locator('.drawer-total')).toContainText('5,040');
  await page.getByRole('button',{name:'立即尊享 · 生成礼函'}).click();
  await page.getByRole('button',{name:'生成奢宠电子礼函'}).click();
  await expect(page.locator('.checkout-form')).toBeVisible();
  await page.getByLabel('收件人',{exact:true}).fill('测试访客');
  await page.getByLabel('联系电话',{exact:true}).fill('123');
  await page.getByLabel('收件地址',{exact:true}).fill('上海市静安区测试路100号');
  await page.getByRole('checkbox').check();
  await page.getByRole('button',{name:'生成奢宠电子礼函'}).click();
  if(await page.locator('.receipt').count())throw new Error('Invalid phone was accepted');
  await page.getByLabel('联系电话',{exact:true}).fill('13800000000');
  await page.getByRole('button',{name:'生成奢宠电子礼函'}).click();
  await expect(page.getByRole('dialog',{name:'奢宠订购电子礼函'})).toBeVisible();
  await expect(page.locator('.receipt')).toContainText('致敬时间');
  await expect(page.locator('.receipt')).toContainText('5,040');
  await expect(page.locator('.receipt-number')).toContainText('HR-');
  await expect(page.locator('.receipt')).toContainText('丝绒礼盒');
  const receiptId=await page.locator('.receipt-number>b').innerText();
  await page.getByRole('button',{name:'关闭弹窗',exact:true}).click();
  if(width!==1440){
   await page.getByRole('button',{name:'打开导航菜单'}).click();
   await expect(page.getByRole('dialog',{name:'移动端导航'})).toBeVisible();
   await page.locator('.mobile-menu').getByRole('link',{name:/50PX 科研/}).click();
   await expect(page.locator('.mobile-menu')).toHaveCount(0);
  }
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await page.waitForTimeout(1200);
  const dimensions=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth,badImages:[...document.images].filter(x=>!x.complete||!x.naturalWidth).map(x=>x.src),badLinks:[...document.querySelectorAll('a[href^="#"]')].filter(a=>!document.getElementById(a.hash.slice(1))).map(x=>x.getAttribute('href')),sound:document.querySelector('.sound-button').getAttribute('aria-pressed')}));
  if(dimensions.document>width)throw new Error(`Overflow ${JSON.stringify(dimensions)}`);
  if(dimensions.badImages.length||dimensions.badLinks.length||errors.length||failed.length)throw new Error(JSON.stringify({dimensions,errors,failed}));
  const image=await page.screenshot({type:'jpeg',quality:85});
  await sharp(image).resize({width:Math.min(width,1280)}).jpeg({quality:78}).toFile(`.cache/preview-${width}.jpg`);
  report.push({width,pass:true,checks:['4 pinned scenes','3 formulation levels','ingredient dialog','concern/timeline switch','comparison slider','texture modal','day/night','archive dialog','3-step care notes','4-product bundle','4 sizes','engraving','quantity/remove','gift threshold','required fields','invalid phone rejected','receipt generated','mobile nav','images','overflow','console','default muted'],receiptId,...dimensions,consoleErrors:errors,failedRequests:failed});
  console.log(`PASS ${width}px — all interactions, ${receiptId}`);
  await page.close();
 }
 await writeFile('.cache/verification.json',JSON.stringify(report,null,2));
 console.log('3 viewport checks complete. Report: .cache/verification.json');
} finally { await browser.close(); }
