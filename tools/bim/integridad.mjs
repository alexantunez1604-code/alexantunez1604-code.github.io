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
    /* ninguna medida que exista se escribe como cero ni pierde más de medio punto por ciento al redondearse: ni en la ficha de los elementos pequeños ni en el cuadro de metrados desplegado, cuyo desglose debe dar el total de cada sistema */
    const c = await p.ev(`(()=>{const V=__bim.V,H=V.head(),cero=(t)=>/^-?0([.]0+)?( |$)/.test(t.trim()),lejos=(t,v)=>Math.abs(parseFloat(t.replace(/,/g,''))-v)>Math.abs(v)*.0051,mal=[];let vistos=0,unas=0;V.completo(true);
      H.el.forEach((e,i)=>{if(!e[15]||!(e[9]<.01&&e[9]!=null||e[10]<.05&&e[10]!=null||e[11]<.05&&e[11]!=null))return;vistos++;V.select(i);const d=document.querySelector('#bxFic dl'),t=[...d.querySelectorAll('dt')].map((x,k)=>[x.textContent,d.querySelectorAll('dd')[k].textContent]).filter(x=>/Volumen|Área|Longitud/.test(x[0]));const q=[9,10,11].filter(k=>e[k]!=null);if(t.length!==q.length||t.some((x,k)=>cero(x[1])||lejos(x[1],e[q[k]])))mal.push('ficha '+i+' '+t)});V.select(null);V.completo(false);
      document.getElementById('bxt-met').click();const M=document.getElementById('bxMet');M.querySelectorAll('.bxmas').forEach(b=>b.click());const F=[...M.querySelectorAll('tbody tr')];let s=null,sum=0,filas=0;const cierra=()=>{if(s!==null&&s!==sum)mal.push('total '+s+' y desglose '+sum)};
      F.forEach(f=>{if(f.classList.contains('bxgh')){cierra();s=+f.querySelector('small').textContent.replace(/[^0-9]/g,'');sum=0}else if(!f.classList.contains('bxmore')){filas++;const q=[...f.children].map(x=>x.textContent);sum+=+q[1].replace(/,/g,'');if(f.getBoundingClientRect().height<1||q.slice(2).some(cero))mal.push('metrado '+q)}});cierra();
      const ter=H.sys.indexOf('ter'),L=H.sys.flatMap((k,s)=>s===ter?[]:H.sched.filter(r=>r[0]===s)),T=F.filter(f=>!/bxgh|bxmore/.test(f.className)).map(f=>[...f.children].map(x=>x.textContent));V.completo(true);
      /* cada fila dice la suma guardada, esa suma es la de sus elementos y, si es de una sola unidad, coincide letra por letra con la ficha */
      L.forEach((r,n)=>{const es=H.el.map((e,i)=>[e,i]).filter(([e])=>e[8]===r[0]&&e[2]===r[1]);[9,10,11].forEach((c,k)=>{const trae=es.filter(([e])=>e[c]!=null),t=T[n][k+2],sum=trae.reduce((a,[e])=>a+e[c],0);if(!trae.length){if(t!=='·')mal.push('sin medida '+T[n]);return}if(lejos(t,r[k+3])||Math.abs(sum-r[k+3])>Math.max(.0051,Math.abs(sum)*.001))mal.push('suma '+T[n]+' / '+sum)});
        if(es.length===1&&es[0][0][15]){unas++;V.select(es[0][1]);const d=document.querySelector('#bxFic dl'),f=Object.fromEntries([...d.querySelectorAll('dt')].map((x,k)=>[x.textContent,d.querySelectorAll('dd')[k].textContent.split(' ')[0]]));['Volumen','Área','Longitud'].forEach((q,k)=>{if((f[q]||'·')!==T[n][k+2])mal.push('una unidad '+T[n]+' / '+f[q])})}});V.select(null);V.completo(false);
      if(filas!==H.sched.filter(r=>r[0]!==ter).length)mal.push('filas '+filas);const pr=H.el.findIndex(e=>e[15]&&e[16]>e[14]);let corto='';if(pr>=0){V.select(pr);const t=document.getElementById('bxFic').textContent;corto=H.el[pr][14]+' de '+H.el[pr][16];if(!t.includes('Propiedades del IFC · '+corto))mal.push('propiedades '+pr)}
      return {mal,vistos,filas,corto,unas}})()`);
    if (!c.mal || c.mal.length) mal.push(m + " cantidades: " + JSON.stringify(c.mal?.slice(0, 5) || c));
    const dif = vis.filter((e) => !v.d?.[e] || ["x", "y", "z"].some((k, a) => Math.abs(v.d[e][k] - R[e][a]) > 0.002));
    console.log(`${m} · ${vis.length} visibles · ${v.n} en la lista · ${v.fuera?.length} fuera del recorte · ${v.falta?.length} sin geometría en Completo · ${dif.length} con otra envolvente · ${c.vistos} medidas pequeñas revisadas · ${c.filas} filas de metrados, ${c.unas} de una unidad iguales a su ficha${c.corto ? ` · propiedades: ${c.corto}` : ""}`); if (v.n !== vis.length || v.falta?.length || dif.length || typeof v !== "object") mal.push(m);
  }
  await p.close(); }));
console.log(mal.length ? "FALLA: " + mal : "Cada elemento visible se puede elegir y muestra su propia envolvente, ninguna medida existente se escribe como cero ni se aleja más de 0.5 % del valor guardado, y los metrados coinciden con sus elementos y sus fichas."); s.close(); process.exit(mal.length ? 1 : 0);
