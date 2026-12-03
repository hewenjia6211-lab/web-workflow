import { chromium } from '@playwright/test';
import { mkdir, writeFile, readdir, stat } from 'node:fs/promises';
import sharp from 'sharp';
import assert from 'node:assert/strict';

const url = process.env.PREVIEW_URL || 'http://127.0.0.1:4175/';
await mkdir('.tmp', { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true,
  downloadsPath: process.cwd() + '/.tmp', args: ['--disk-cache-dir=' + process.cwd() + '/.tmp/browser-cache'] });
const results = [];
try {
  for (const width of [1440, 768, 390]) {
    const context = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 1000 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [], badResponses = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('response', r => { if (r.status() >= 400 && r.url().startsWith(url)) badResponses.push(r.url()); });
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1400);
    assert.equal(await page.getByRole('button', { name: '开启声音', exact: true }).getAttribute('aria-pressed'), 'false');
    const heroImage = await page.locator('.hero-photo').getAttribute('src');
    assert.ok(heroImage);
    const preview = await page.screenshot();
    await sharp(preview).resize({ width: Math.min(width, 1280) }).jpeg({ quality: 72 }).toFile(`.tmp/hero-${width}.jpg`);
    const stages = [];
    for (const y of [0, 800, 1500, 2250, 2750]) {
      await page.evaluate(y => window.scrollTo(0, y), y);
      await page.waitForTimeout(700);
      const layout = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
      assert.ok(layout.scroll <= layout.width + 1, `overflow at ${width}px/y=${y}: ${JSON.stringify(layout)}`);
      stages.push(await page.locator('.act-copy > .mono').textContent());
    }
    assert.ok(new Set(stages).size >= 3, `scroll acts not changing: ${stages}`);
    const quiet = await page.locator('#quiet').evaluate(el => el.getBoundingClientRect().top + scrollY - 85);
    await page.evaluate(y => window.scrollTo(0, y), quiet);
    await page.waitForTimeout(1100);
    await page.getByRole('button', { name: '关闭降噪 地铁轰鸣' }).click();
    await page.waitForTimeout(800);
    assert.equal(await page.locator('.db-value > .mono').textContent(), '86');
    await page.getByRole('button', { name: '深度降噪 55dB 深度降噪' }).click();
    await page.waitForTimeout(800);
    assert.equal(await page.locator('.db-value > .mono').textContent(), '31');
    await page.getByRole('button', { name: '通透模式 清晰人声' }).click();
    await page.waitForTimeout(800);
    assert.equal(await page.locator('.db-value > .mono').textContent(), '58');
    await page.getByRole('button', { name: '开启声音', exact: true }).click();
    await page.getByRole('button', { name: '关闭声音', exact: true }).waitFor();
    await page.getByRole('button', { name: '关闭声音', exact: true }).click();
    await page.getByRole('button', { name: '开启声音', exact: true }).waitFor();
    await page.locator('#acoustic').scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    const acousticClip = await page.locator('.acoustic-picture').evaluate(el => getComputedStyle(el).clipPath);
    if (width === 1440) {
      await page.locator('.drivers').scrollIntoViewIfNeeded();
      const bounds = await page.locator('.drivers').boundingBox();
      await page.mouse.move(bounds.x + bounds.width * .8, bounds.y + Math.min(bounds.height * .2, 100));
      await page.waitForTimeout(600);
      assert.notEqual(await page.locator('.drivers').evaluate(el => getComputedStyle(el).transform), 'none');
    }
    await page.locator('#translate').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);
    await page.getByRole('button', { name: '中文 ↔ 日本語' }).click();
    await page.getByRole('button', { name: '商务会面' }).click();
    await page.waitForTimeout(1500);
    assert.ok((await page.locator('.translated').textContent()).includes('明日の午前10時'));
    await page.getByRole('button', { name: '中文 ↔ 한국어' }).click();
    await page.getByRole('button', { name: '日常点单' }).click();
    await page.waitForTimeout(1500);
    assert.ok((await page.locator('.translated').textContent()).includes('라테'));
    await page.getByRole('button', { name: '中文 ↔ English' }).click();
    await page.getByRole('button', { name: '旅行问路' }).click();
    await page.waitForTimeout(1600);
    assert.ok((await page.locator('.translated').textContent()).includes('boarding gate'));
    await page.locator('#colors').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);
    for (const [name, price] of [['水漾蓝', '399'], ['珠光白', '399'], ['星瀚银', '449']]) {
      await page.getByRole('button', { name: `选择${name}`, exact: true }).click();
      await page.waitForTimeout(800);
      assert.equal(await page.locator('.price strong').textContent(), price);
      assert.equal(await page.locator('.color-config h3').textContent(), name);
    }
    await page.getByRole('button', { name: '选择水漾蓝', exact: true }).click();
    await page.getByRole('button', { name: '选择这一款' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.waitFor();
    assert.equal(await page.locator('#edition').inputValue(), '1');
    await page.getByRole('button', { name: '生成预定体验凭证', exact: true }).click();
    assert.equal(await page.locator('.receipt-ticket').count(), 0, 'empty form must be rejected');
    await page.locator('#customer-name').fill('演示用户');
    await page.locator('#customer-phone').fill('123');
    assert.equal(await page.locator('#customer-phone').evaluate(el => el.checkValidity()), false);
    await page.locator('#customer-phone').fill('13800000000');
    await page.locator('#customer-address').fill('演示省演示市测试路一号（测试数据）');
    await page.locator('.consent input').check();
    await page.getByRole('button', { name: '增加数量', exact: true }).click();
    assert.equal(await page.locator('.drawer-total strong').textContent(), '¥798');
    await page.getByRole('button', { name: '生成预定体验凭证', exact: true }).click();
    await page.locator('.receipt-ticket').waitFor();
    assert.match(await page.locator('.order-id').textContent(), /^EF4-\d{4}-[A-F0-9]{8}$/);
    assert.ok((await page.locator('.receipt-ticket').textContent()).includes('¥798'));
    const receiptShot = await page.screenshot();
    await sharp(receiptShot).resize({ width: Math.min(width, 1280) }).jpeg({ quality: 70 }).toFile(`.tmp/receipt-${width}.jpg`);
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    if (width < 851) {
      await page.getByRole('button', { name: '打开导航菜单', exact: true }).click();
      await page.getByRole('navigation', { name: '移动端导航' }).getByRole('button', { name: '配色参数' }).click();
      await page.waitForTimeout(1500);
      assert.equal(await page.locator('.mobile-nav').count(), 0);
    }
    await page.evaluate(async () => { await Promise.all(Array.from(document.images).map(img => img.decode())); });
    const broken = await page.locator('img').evaluateAll(imgs => imgs.filter(img => !img.complete || !img.naturalWidth).map(img => img.src));
    assert.deepEqual(broken, []);
    for (const selector of ['#quiet', '#acoustic', '#translate', '#colors', '.comparison', '.footer']) {
      await page.locator(selector).scrollIntoViewIfNeeded();
      await page.waitForTimeout(250);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), `overflow ${selector} at ${width}`);
    }
    assert.deepEqual(errors, []); assert.deepEqual(badResponses, []);
    results.push({ width, scrollActs: [...new Set(stages)], acousticClip, sound: 'default off; explicit on/off passed', modes: [86,31,58], translation: '3 languages/3 scenes', colors: '3 colors/prices', receipt: 'invalid rejected; quantity/price/prefill/code passed', images: 4, errors, badResponses, overflow: false });
    console.log('PASS', width, JSON.stringify(results.at(-1)));
    await context.close();
  }
  for (const name of await readdir('public/media')) {
    if (!name.endsWith('.jpg')) continue;
    const path = 'public/media/' + name, info = await stat(path);
    assert.ok(info.size > 15000); await sharp(path).raw().toBuffer();
  }
  await writeFile('.tmp/verification.json', JSON.stringify({ time: new Date().toISOString(), results }, null, 2));
} finally { await browser.close(); }
