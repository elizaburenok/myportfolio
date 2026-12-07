import sharp from 'sharp';
import fs from 'node:fs/promises';
let before=0,after=0;
await fs.mkdir('src/assets/textures', { recursive: true });
for (const name of await fs.readdir('src/assets/projects')) {
 if (!name.endsWith('.svg')) continue;
 const source=await fs.readFile(`src/assets/projects/${name}`);
 let clean=source.toString().replace(/<foreignObject\b[\s\S]*?<\/foreignObject>/g,'');
 for (const match of [...clean.matchAll(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/g)]) {
  const png=await sharp(Buffer.from(match[1], 'base64')).png().toBuffer();
  clean=clean.replace(match[0], 'data:image/png;base64,'+png.toString('base64'));
 }
 // Keep up to twice the previous resolution for Retina displays, without
 // inventing detail by enlarging sources smaller than the target bounds.
 const output=await sharp(Buffer.from(clean)).resize({width:1536,height:1536,fit:'inside',withoutEnlargement:true}).webp({quality:95,smartSubsample:true}).toBuffer();
 await fs.writeFile(`src/assets/textures/${name.replace('.svg','.webp')}`,output);
 before+=source.length; after+=output.length;
}
console.log({before,after});
