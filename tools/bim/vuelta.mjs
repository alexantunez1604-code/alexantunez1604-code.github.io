/* Comprueba que cada modelo cabe en el visor durante toda la vuelta automática, al cambiar el tamaño de la ventana y al reiniciar.
   Uso: VITE_DEBUG=1 npx vite build --outDir <carpeta>  y  node tools/bim/vuelta.mjs <carpeta> */
import path from "node:path";
import { serve, open, sleep } from "../pruebas/navegador.mjs";
import REG from "../../src/bimreg.js";
const s = await serve(path.resolve(process.argv[2])), U = s.url.replace(/\/$/, ""), cola = REG.models.map((m) => m.slug), R = [];
/* todos los vértices dibujados, proyectados en 24 posiciones de la vuelta: la coordenada más lejana del centro, donde 1 es el borde */
const vuelta = `(()=>{const V=__bim.V,c=V._cam.clone(),t=V.target(),P=V._cells().map(x=>x.geom.attributes.position.array),d=c.position.clone().sub(t),r=Math.hypot(d.x,d.z),a0=Math.atan2(d.x,d.z),v=d.clone();let m=0;for(let i=0;i<24;i++){const a=a0+i*Math.PI/12;c.position.set(t.x+Math.sin(a)*r,t.y+d.y,t.z+Math.cos(a)*r);c.lookAt(t);c.updateMatrixWorld();c.matrixWorldInverse.copy(c.matrixWorld).invert();const M=c.projectionMatrix.clone().multiply(c.matrixWorldInverse);for(const p of P)for(let k=0;k<p.length;k+=9){v.set(p[k],p[k+1],p[k+2]).applyMatrix4(M);m=Math.max(m,Math.abs(v.x),Math.abs(v.y))}}return +m.toFixed(3)})()`;
await Promise.all([0, 1].map(async () => { const p = await open();
  for (let m; (m = cola.shift()); ) {
    await p.size(1440, 900); await p.send("Page.navigate", { url: `${U}/bim/?modelo=${m}&debug` }); for (let i = 0; i < 80 && !(await p.ev("!!window.__bim?.V?.ready()")); i++) await sleep(150);
    const f = [m, await p.ev(vuelta)]; for (const [w, h] of [[1024, 768], [768, 1024], [390, 844]]) { await p.size(w, h); await sleep(250); f.push(await p.ev(vuelta)); }
    await p.size(1440, 900); await sleep(250); await p.ev("__bim.V._cam.position.multiplyScalar(.6);__bim.V.reset()"); await sleep(900); f.push(await p.ev(vuelta)); R.push(f);
  }
  await p.close(); }));
const mal = R.filter((f) => f.slice(1).some((x) => !(x <= 1))); console.log("modelo · 1440×900 · 1024×768 · 768×1024 · 390×844 · tras reiniciar (1 = borde del visor)"); R.sort().forEach((f) => console.log(f.join(" · ")));
console.log(mal.length ? "FALLA: " + mal.map((f) => f[0]) : "Los diez modelos caben durante toda la vuelta."); s.close(); process.exit(mal.length ? 1 : 0);
