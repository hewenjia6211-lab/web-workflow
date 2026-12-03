import { mkdir, writeFile, stat } from 'node:fs/promises';
const root = new URL('../public/media/', import.meta.url);
await mkdir(root, { recursive: true });
const assets = [
  ['earbuds-dark.jpg', 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=2000&q=90'],
  ['earbuds-detail.jpg', 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=1600&q=88'],
  ['listening-life.jpg', 'https://images.unsplash.com/photo-1484704849700-f032a568e944?auto=format&fit=crop&w=1600&q=88'],
  ['earbuds-light.jpg', 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=1800&q=90'],
];
for (const [name, url] of assets) {
  const r = await fetch(url, {signal: AbortSignal.timeout(45000)});
  if (!r.ok || !r.headers.get('content-type')?.startsWith('image/')) throw new Error(`${name}: HTTP ${r.status}`);
  const data = Buffer.from(await r.arrayBuffer());
  if (data.length <= 15000 || data[0] !== 0xff || data[1] !== 0xd8) throw new Error(`${name}: invalid JPEG`);
  await writeFile(new URL(name, root), data);
  console.log(name, (await stat(new URL(name, root))).size, 'bytes');
}
await writeFile(new URL('SOURCES.md', root), `# 本地摄影素材\n\n${assets.map(([n,u])=>`- ${n}: ${u}`).join('\n')}\n\n来源：Unsplash，按 Unsplash License 使用（https://unsplash.com/license）。图片仅用作声音生活方式与耳机氛围示意，不是 OPPO Enco Free4 官方外观图，不表明摄影作者或被摄品牌背书。不得单独转售未经实质修改的图片。商用发布前应确认画面中可识别品牌与肖像的独立权利。\n\n产品资料：\n- https://www.opposhop.cn/cn/web/products/33453.html\n- https://www.opposhop.cn/cn/web/products/33454.html\n- https://www.oppo.com/tw/accessories/enco-air4-pro/\n\n没有随项目提供 hero-film.mp4。可将拥有使用权的真实影片放于此目录，刷新后自动切换到滚动控帧模式。\n`);
