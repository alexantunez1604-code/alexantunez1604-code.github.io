/* Comprueba, elemento por elemento, que todo lo que un modelo anuncia como visible se puede elegir en el visor y que su envolvente es la suya.
   Lee el archivo .bim por su cuenta, sin usar el código del visor. Uso: VITE_DEBUG=1 npx vite build --outDir <carpeta>  y  node tools/bim/integridad.mjs <carpeta> */
import fs from "node:fs"; import path from "node:path"; import { unzlibSync } from "fflate";
import { serve, open, sleep } from "../pruebas/navegador.mjs"; import REG from "../../src/bimreg.js";
const dir = path.resolve(process.argv[2]), s = await serve(dir), U = s.url.replace(/\/$/, ""), cola = REG.models.map((m) => m.slug), mal = [];
function rangos(slug) {
  const r = Buffer.from(unzlibSync(fs.readFileSync(path.join(dir, `models/m-${slug}.bim`)))), jl = r.readUInt32LE(4), lp = r.readUInt32LE(8), h = JSON.parse(r.subarray(16, 16 + jl)), P = r.subarray(16 + jl, 16 + jl + lp), I = r.subarray(16 + jl + lp), R = {};
  for (const c of h.cells) {
    const p = P.subarray(c.op), i = I.subarray(c.oi), n = c.nt * 3, xyz = [0, 1, 2].map((a) => { let q = 0; return Array.from({ length: c.nv }, (_, k) => (q = (q + p.readUInt8(a * c.nv + k) + 256 * p.readUInt8((3 + a) * c.nv + k)) % 65536) * h.sc); });
    let v = 0; const ix = Array.from({ length: n }, (_, j) => (v = (v + (i[j] | (i[n + j] << 8) | (i[2 * n + j] << 16) | (i[3 * n + j] << 24))) | 0));
    for (const [e, t, k] of c.r) { const u = [...new Set(ix.slice(t * 3, (t + k) * 3))]; R[e] = xyz.map((x) => u.reduce((m, j) => Math.max(m, x[j]), -Infinity) - u.reduce((m, j) => Math.min(m, x[j]), Infinity)); }
  }
  return { R, vis: h.el.map((e, i) => (e[15] ? i : -1)).filter((i) => i >= 0) };
}
await Promise.all([0, 1].map(async () => { const p = await open();
  for (let m; (m = cola.shift()); ) {
    await p.send("Page.navigate", { url: `${U}/bim/?modelo=${m}&debug` }); for (let i = 0; i < 80 && !(await p.ev("!!window.__bim?.V?.ready()&&document.getElementById('bxload').classList.contains('off')")); i++) await sleep(150);
    const { R, vis } = rangos(m), v = await p.ev(`(()=>{const V=__bim.V,L=${JSON.stringify(vis)},fuera=L.filter(e=>!V.tiene(e)),n=document.querySelectorAll('#bxBe option').length,d={};V.completo(true);const falta=L.filter(e=>!V.tiene(e));V.completo(false);for(const e of L)d[e]=V.medida(e);return {fuera,falta,n,d}})()`);
    const dif = vis.filter((e) => !v.d?.[e] || ["x", "y", "z"].some((k, a) => Math.abs(v.d[e][k] - R[e][a]) > 0.002));
    console.log(`${m} · ${vis.length} visibles · ${v.n} en la lista · ${v.fuera?.length} fuera del recorte · ${v.falta?.length} sin geometría en Completo · ${dif.length} con otra envolvente`); if (v.n !== vis.length || v.falta?.length || dif.length || typeof v !== "object") mal.push(m);
  }
  await p.close(); }));
console.log(mal.length ? "FALLA: " + mal : "Cada elemento visible se puede elegir y muestra su propia envolvente."); s.close(); process.exit(mal.length ? 1 : 0);
