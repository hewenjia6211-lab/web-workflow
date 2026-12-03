import { readFile, writeFile, mkdir } from 'node:fs/promises';
await mkdir('public/media/fonts', { recursive: true });
const text = (await readFile('src/FilmPage.tsx','utf8')) + (await readFile('src/data.ts','utf8'));
const chinese = [...new Set(text.match(/[\u3400-\u9fff，。·、？！：；（）《》↔✓]/g))].join('');
for (const [name,family,chars] of [
  ['noto-sc','Noto Sans SC:wght@400;500;700',chinese],
  ['inter','Inter:wght@400;500;600','ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,-+:/¥%() '],
  ['jetbrains','JetBrains Mono:wght@400','ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,-+:/¥%() '],
]) {
  const url='https://fonts.googleapis.com/css2?family='+encodeURIComponent(family)+'&display=swap&text='+encodeURIComponent(chars);
  const response=await fetch(url);
  if(!response.ok) throw new Error(`font CSS ${response.status}`);
  let css=await response.text();
  const urls=[...new Set([...css.matchAll(/url\((https:[^)]+)\)/g)].map(m=>m[1]))];
  for(let i=0;i<urls.length;i++) {
    const font=await fetch(urls[i]);if(!font.ok)throw new Error(`font ${font.status}`);
    const buffer=Buffer.from(await font.arrayBuffer());
    const filename=`${name}-${i}.woff2`;await writeFile('public/media/fonts/'+filename,buffer);
    css=css.split(urls[i]).join('./'+filename);console.log(filename,buffer.length);
  }
  await writeFile('public/media/fonts/'+name+'.css',css);
}
