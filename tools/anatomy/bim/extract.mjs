/* Extrae del modelo publicado (public/models/m-gocta-1b.bim) la unión podio de concreto + acero +
   pilar doble de madera, y escribe src/anatomy/union.data.js con cada pieza en mm.
   Ejes del modelo: y hacia arriba. Ejes de salida: x a lo largo de la unión, y en profundidad, z arriba,
   con origen en el centro del podio en planta y en su cara superior.
   Uso: node tools/anatomy/bim/extract.mjs */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { unzlibSync } from "fflate";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const raw = unzlibSync(new Uint8Array(readFileSync(join(ROOT, "public/models/m-gocta-1b.bim"))));
const dv = new DataView(raw.buffer, raw.byteOffset, raw.byteLength);
const jl = dv.getUint32(4, true), lp = dv.getUint32(8, true);
const head = JSON.parse(new TextDecoder().decode(raw.subarray(16, 16 + jl)));
const PB = raw.subarray(16 + jl, 16 + jl + lp), IB = raw.subarray(16 + jl + lp);
const typeOf = (ei) => (head.el[ei] ? head.strs[head.el[ei][2]] : "");

/* triángulos de cada elemento, con el mismo decodificado que usa el visor (src/bimviewer.js) */
const tris = new Map();
for (const c of head.cells) {
  const nv = c.nv, nt = c.nt, pb = PB.subarray(c.op, c.op + c.lp), pos = new Float32Array(nv * 3);
  for (let a = 0; a < 3; a++) { let q = 0; const lo = a * nv, hi = 3 * nv + a * nv; for (let i = 0; i < nv; i++) { q = (q + (pb[lo + i] | (pb[hi + i] << 8))) & 0xffff; pos[i * 3 + a] = head.o[a] + q * head.sc; } }
  const ib = IB.subarray(c.oi, c.oi + c.li), n = nt * 3, idx = new Uint32Array(n); let v = 0;
  for (let j = 0; j < n; j++) { v = (v + ((ib[j] | (ib[n + j] << 8) | (ib[2 * n + j] << 16) | (ib[3 * n + j] << 24)) | 0)) | 0; idx[j] = v; }
  for (const [ei, t0, ntri] of c.r) {
    const list = tris.get(ei) || [];
    for (let t = t0; t < t0 + ntri; t++) list.push([0, 1, 2].map((m) => { const k = idx[t * 3 + m]; return [pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]]; }));
    tris.set(ei, list);
  }
}
const boxOf = (list) => list.flat().reduce((b, p) => p.map((x, a) => [Math.min(b[a][0], x), Math.max(b[a][1], x)]), [[1e9, -1e9], [1e9, -1e9], [1e9, -1e9]]);
/* piezas sueltas de un elemento: componentes conexas por vértices compartidos */
function partsOf(list) {
  const key = (p) => p.map((x) => Math.round(x * 2000)).join(",");
  const up = new Map(), find = (a) => { while (up.get(a) !== a) a = up.get(a); return a; };
  for (const t of list) { const ks = t.map(key); ks.forEach((k) => up.has(k) || up.set(k, k)); up.set(find(ks[1]), find(ks[0])); up.set(find(ks[2]), find(ks[0])); }
  const groups = new Map();
  for (const t of list) { const r = find(key(t[0])); (groups.get(r) || groups.set(r, []).get(r)).push(t); }
  return [...groups.values()].map(boxOf);
}
const overlaps = (a, b, pad = 0.01) => a.every(([lo, hi], i) => lo < b[i][1] + pad && hi > b[i][0] - pad);

/* la unión: la primera instancia de "Encuentro Simple Doble de acero" que tiene a su alrededor
   un podio de concreto, el relleno de madera y los dos pilares */
const around = (union) => {
  const ub = boxOf(tris.get(union));
  const near = [...tris.keys()].filter((ei) => ei !== union && overlaps(boxOf(tris.get(ei)), ub));
  return {
    union, ub,
    podio: near.find((ei) => /Hormigón-Rectangular-Pilar/.test(typeOf(ei))),
    relleno: near.find((ei) => /Madera de construcción-Pilar: 10 x 20/.test(typeOf(ei))),
    pilares: near.filter((ei) => /Madera de construcción-Pilar: 7\.5 x 20/.test(typeOf(ei)) && boxOf(tris.get(ei))[1][0] < ub[1][1]),
  };
};
const found = [...tris.keys()].filter((ei) => /Encuentro Simple Doble de acero/.test(typeOf(ei))).map(around);
const { union, ub, podio, relleno, pilares } = found.find((c) => c.podio !== undefined && c.relleno !== undefined && c.pilares.length === 2);
const pb = boxOf(tris.get(podio));
const cx = (pb[0][0] + pb[0][1]) / 2, cz = (pb[2][0] + pb[2][1]) / 2, top = pb[1][1];
/* a mm, en ejes de salida: x = x, y = z del modelo, z = y del modelo */
const mm = (b) => ({ x: [(b[0][0] - cx) * 1000, (b[0][1] - cx) * 1000], y: [(b[2][0] - cz) * 1000, (b[2][1] - cz) * 1000], z: [(b[1][0] - top) * 1000, (b[1][1] - top) * 1000] });
const r1 = (b) => Object.fromEntries(Object.entries(b).map(([k, [lo, hi]]) => [k, [Math.round(lo * 10) / 10, Math.round(hi * 10) / 10]]));
const size = (b) => ["x", "y", "z"].map((k) => b[k][1] - b[k][0]);

const steel = partsOf(tris.get(union)).map(mm).map(r1);
const kind = (b) => { const [sx, sy, sz] = size(b); if (sz > 5 * Math.max(sx, sy)) return "anclaje"; if (sx > 5 * Math.max(sy, sz)) return "perno"; if (sz < 10) return "plancha"; return "cartela"; };
const CUT = 640;   // las columnas CM2-A se muestran hasta 640 mm sobre el podio, cortadas
const out = {
  fuente: { archivo: head.file, modelo: head.slug, union: typeOf(union), podio: typeOf(podio), relleno: typeOf(relleno), pilar: typeOf(pilares[0]), instancias: [...tris.keys()].filter((ei) => typeOf(ei) === typeOf(union)).length, uniones: head.st.bySys.uni },
  podio: r1(mm(pb)),
  relleno: r1(mm(boxOf(tris.get(relleno)))),
  pilares: pilares.map((ei) => { const b = r1(mm(boxOf(tris.get(ei)))); b.z[1] = Math.min(b.z[1], CUT); return b; }).sort((a, b) => a.x[0] - b.x[0]),
  corte: CUT,
};
for (const b of steel) (out[kind(b)] ||= []).push(b);
out.plancha = out.plancha[0];
for (const k of ["anclaje", "perno", "cartela"]) out[k].sort((a, b) => a.x[0] - b.x[0] || a.y[0] - b.y[0] || a.z[0] - b.z[0]);
writeFileSync(join(ROOT, "src/anatomy/union.data.js"), "/* generado por tools/anatomy/bim/extract.mjs desde public/models/m-gocta-1b.bim: no editar a mano */\nexport default " + JSON.stringify(out, null, 1) + ";\n");
console.log(out.fuente, { anclajes: out.anclaje.length, pernos: out.perno.length, cartelas: out.cartela.length, pilares: out.pilares.length });
