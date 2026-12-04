import {readFile,writeFile,mkdir,rename} from 'node:fs/promises';
import sharp from 'sharp';
const root='public/media/';await mkdir(root,{recursive:true});
const sources=[
 ['jar.jpg',10650946,'https://www.pexels.com/photo/box-of-cream-10650946/'],
 ['macro.jpg',28117004,'https://www.pexels.com/photo/a-white-substance-on-a-brown-surface-28117004/'],
 ['face.jpg',9253757,'https://www.pexels.com/photo/close-up-photo-of-woman-s-face-9253757/'],
 ['model.jpg',9774687,'https://www.pexels.com/photo/portrait-of-woman-holding-cosmetic-product-9774687/'],
 ['serum-study.jpg',7796311,'https://www.pexels.com/photo/7796311/'],
];
const onlyFonts=process.argv.includes('--fonts-only');
const manifest=onlyFonts?JSON.parse(await readFile(root+'manifest.json','utf8')).filter(x=>x.file.endsWith('.jpg')):[];
const save=async(file,data)=>{await writeFile(root+file+'.tmp',data);await rename(root+file+'.tmp',root+file);};
for(const [file,id,sourcePage] of onlyFonts?[]:sources){
 const source=`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1920`;
 const response=await fetch(source);if(!response.ok)throw new Error(`${file}: HTTP ${response.status}`);
 const data=Buffer.from(await response.arrayBuffer());const md=await sharp(data).metadata();await sharp(data).raw().toBuffer();if(data.length<15000)throw new Error(`${file}: too small`);
 await save(file,data);manifest.push({file,bytes:data.length,width:md.width,height:md.height,source,sourcePage,license:'https://www.pexels.com/license/',use:'Independent stock styling photograph. Not an HR packshot, clinic photo or clinical before/after.'});
}
const mountain='https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=1600&q=85&fit=crop&fm=jpg';
if(!onlyFonts){const r=await fetch(mountain);if(!r.ok)throw new Error('Mountain '+r.status);const b=Buffer.from(await r.arrayBuffer());const md=await sharp(b).metadata();await sharp(b).raw().toBuffer();if(b.length<15000)throw new Error('Mountain too small');await save('mountain.jpg',b);manifest.push({file:'mountain.jpg',bytes:b.length,width:md.width,height:md.height,source:mountain,license:'https://unsplash.com/license',use:'Editorial landscape, not a photograph of Laclinic Montreux'});}
let text='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789%–—·™.,:;/()+¥!?& ';
for(const file of ['src/App.tsx','src/data.ts'])text+=await readFile(file,'utf8');
text=[...new Set(text)].filter(c=>c.charCodeAt(0)>31).join('');
const latin='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789%–—·™.,:;/()+¥!?& ';
const fontGroups=[['Cormorant+Garamond:wght@400;500;600',latin],['Cormorant+Garamond:ital,wght@1,400;1,500',latin],['Noto+Serif+SC:wght@400;500;600',text]];
let css='';
for(let group=0;group<fontGroups.length;group++){
 const [family,chars]=fontGroups[group];const request='https://fonts.googleapis.com/css2?family='+family+'&display=swap&text='+encodeURIComponent(chars);
 const cssResponse=await fetch(request,{headers:{'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'}});if(!cssResponse.ok)throw new Error('Font CSS '+cssResponse.status);
 let groupCss=await cssResponse.text();const urls=[...new Set(groupCss.match(/https:\/\/fonts\.gstatic\.com\/[^)\s]+/g)||[])];if(!urls.length)throw new Error('Missing font URLs');
 for(let i=0;i<urls.length;i++){const response=await fetch(urls[i]);if(!response.ok)throw new Error(`Font group ${group}: ${response.status}`);const data=Buffer.from(await response.arrayBuffer());const file=`editorial-${group}-${i}.woff2`;await save(file,data);groupCss=groupCss.replaceAll(urls[i],`./${file}`);manifest.push({file,bytes:data.length,source:urls[i],license:'SIL Open Font License / Google Fonts'});console.log(file,data.length);}
 css+=groupCss+'\n';
}
await save('fonts.css',css);await save('manifest.json',JSON.stringify(manifest,null,2));console.log(JSON.stringify(manifest.map(({file,bytes,width,height})=>({file,bytes,width,height})),null,2));
