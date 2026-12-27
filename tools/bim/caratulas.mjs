/* Imágenes fijas de los modelos, tomadas del propio visor con la maqueta completa dentro del marco: public/img/cub-<slug>.webp, bx-<slug>.webp y hero-3d.webp.
   Uso: VITE_DEBUG=1 npx vite build --outDir <carpeta>  y  node tools/bim/caratulas.mjs <carpeta> <salida> [slug…]
   Después: copiar a public/img y ejecutar node tools/img/tamanos.mjs cub */
import fs from "node:fs";
import path from "node:path";
import { serve, open, sleep } from "../pruebas/navegador.mjs";
import REG from "../../src/bimreg.js";
const [dir, sal, ...pedidos] = process.argv.slice(2), s = await serve(path.resolve(dir)), U = s.url.replace(/\/$/, ""), lista = pedidos.length ? pedidos : [...REG.models.map((m) => m.slug), "portada"];
fs.mkdirSync(sal, { recursive: true });
const guarda = (n, d) => { if (!String(d).startsWith("data:image")) throw new Error(`${n}: ${String(d).slice(0, 200)}`); fs.writeFileSync(path.join(sal, n), Buffer.from(d.split(",")[1], "base64")); };
await Promise.all([0, 1].map(async () => { const p = await open(); await p.size(1440, 900);
  for (let m; (m = lista.shift()); ) {
    if (m === "portada") {
      await p.send("Page.navigate", { url: U + "/?snap" }); for (let i = 0; i < 60 && !(await p.ev("!!document.querySelector('.hx-stage.on')")); i++) await sleep(250);
      /* la proporción es la del cruce entre ajuste a lo alto y a lo ancho de hero3d.js, para que «contain» coincida con el 3D en cualquier pantalla */
      guarda("hero-3d.webp", await p.ev("(async()=>{const v=document.getElementById('h3view');v.style.cssText='position:fixed;inset:0 auto auto 0;width:1600px;height:1412px';dispatchEvent(new Event('resize'));const i=new Image();i.src=__h3.snap();await i.decode();const c=document.createElement('canvas');c.width=1600;c.height=1412;c.getContext('2d').drawImage(i,0,0,1600,1412);return c.toDataURL('image/webp',.86)})()"));
    } else {
      const sin = m !== "plantilla-jjcc";   // los demás ya traen su losa o su terreno: la base neutra del visor los duplicaría
      await p.send("Page.navigate", { url: `${U}/bim/?modelo=${m}&debug` }); for (let i = 0; i < 80 && !(await p.ev("!!window.__bim?.V?.ready()&&__bim.V.edgesDone()")); i++) await sleep(250);
      await sleep(300); guarda(`bx-${m}.webp`, await p.ev(`(async()=>{__bim.setMode('sis');return __bim.V.snapshot(640,420,0,{sinBase:${sin}})})()`)); guarda(`cub-${m}.webp`, await p.ev(`(async()=>{__bim.setMode('maq');return __bim.V.snapshot(1600,1200,'#E8E7E0',{sinBase:${sin}})})()`));
    }
    console.log(m);
  }
  await p.close(); }));
s.close(); process.exit();
