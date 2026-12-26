/* Inventario de lo publicado: textos, recursos y cifras de un conjunto de páginas HTML.
   Uso: node tools/inventario.mjs <archivo.html|carpeta>... > salida.json */
import fs from 'node:fs';import path from 'node:path';
const files=[];const walk=p=>{if(fs.statSync(p).isDirectory())for(const f of fs.readdirSync(p))walk(path.join(p,f));else if(p.endsWith('.html'))files.push(p)};
process.argv.slice(2).forEach(walk);
const norm=s=>s.replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const textos=new Set(),recursos=new Set(),alts=new Set();
for(const f of files){let h=fs.readFileSync(f,'utf8').replace(/<!--[\s\S]*?-->/g,'').replace(/<(script|style)\b[\s\S]*?<\/\1>/g,'');
  for(const m of h.matchAll(/(?:src|data-lb|data-src|href)="([^"]+\.(?:webp|png|jpg|bim|glb))"/g))recursos.add(path.basename(m[1]));
  for(const m of h.matchAll(/alt="([^"]+)"/g))alts.add(norm(m[1]));
  h=h.replace(/<\/?(span|b|i|em|strong|small|a)\b[^>]*>/g,' ');
  for(const t of h.split(/<[^>]+>/)){const n=norm(t);if(n.length>2)textos.add(n)}}
console.log(JSON.stringify({archivos:files.length,textos:[...textos],recursos:[...recursos].sort(),alts:[...alts]},null,1));
