import sharp from 'sharp';
import fs from 'node:fs/promises';
const colors=['#b9b0d8','#c4d6b1','#e9bd9e','#9cbfcf','#d8abc1','#d9d19b'];
await fs.mkdir('src/assets/placeholders',{recursive:true});
for (const [i,color] of colors.entries()) {
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="768"><rect width="480" height="768" fill="${color}"/><circle cx="240" cy="310" r="135" fill="none" stroke="#ffffff" stroke-opacity=".4" stroke-width="2"/><circle cx="240" cy="310" r="95" fill="none" stroke="#ffffff" stroke-opacity=".25" stroke-width="35"/><path d="M105 310H375M240 175V445" stroke="#ffffff" stroke-opacity=".45"/><text x="240" y="565" text-anchor="middle" font-family="Helvetica,Arial" font-size="20" fill="#253044">Work in progress</text><text x="240" y="600" text-anchor="middle" font-family="Helvetica,Arial" font-size="13" fill="#253044" opacity=".65">Study ${String(i+1).padStart(2,'0')}</text></svg>`;
 await sharp(Buffer.from(svg)).webp({quality:90}).toFile(`src/assets/placeholders/study-${i+1}.webp`);
}
const palette={};
for (const file of await fs.readdir('src/assets/textures')) {
 if (!file.endsWith('.webp')) continue;
 const {data}=await sharp(`src/assets/textures/${file}`).resize(48,48).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const bins=new Map();
 for(let i=0;i<data.length;i+=3){const key=[...data.subarray(i,i+3)].map(v=>Math.floor(v/24)).join(','); const bin=bins.get(key)??{n:0,sum:[0,0,0]}; bin.n++; for(let c=0;c<3;c++)bin.sum[c]+=data[i+c]; bins.set(key,bin);}
 const largest=[...bins.values()].sort((a,b)=>b.n-a.n)[0];
 palette[file.replace('.webp','')]='#'+largest.sum.map(v=>Math.round(v/largest.n).toString(16).padStart(2,'0')).join('');
}
await fs.writeFile('src/content/edge-colors.json',JSON.stringify(palette,null,2)+'\n');
console.log(palette);
