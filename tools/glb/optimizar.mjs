/* Aligera el modelo de la portada (public/models/pumarrinri-modulo.glb):
   - simplifica la cubierta, que sola tenía 130 mil de los 175 mil triángulos, con un error máximo de 5 mm
   - deja las aristas ya calculadas, como líneas que comparten los vértices de cada malla, para que el
     navegador no las calcule al cargar (nodos «<categoría>_aristas»)
   Uso: node tools/glb/optimizar.mjs <original.glb> <salida.glb>
   La entrada es el GLB que sale de ifc_to_glb.py, no uno ya optimizado. */
import { readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { BufferGeometry, BufferAttribute, EdgesGeometry } from "three";
import { MeshoptSimplifier } from "three/examples/jsm/libs/meshopt_simplifier.module.js";

const [src, out] = process.argv.slice(2);
if (!src || !out) throw new Error("faltan rutas: <original.glb> <salida.glb>");
const ANGLE = 32;                       // ángulo mínimo entre caras para dibujar su arista
const NO_EDGES = new Set(["terreno"]);
const MAX_ERROR = { cubierta: 0.005 };  // en metros
const buf = readFileSync(src), jl = buf.readUInt32LE(12), g = JSON.parse(buf.subarray(20, 20 + jl)), bin = buf.subarray(28 + jl);
if (g.nodes.some((n) => /_aristas$/.test(n.name))) throw new Error("este GLB ya está optimizado; usa el original");
await MeshoptSimplifier.ready;

const read = (i, T) => { const a = g.accessors[i], v = g.bufferViews[a.bufferView], n = a.count * (a.type === "VEC3" ? 3 : 1), o = (v.byteOffset || 0) + (a.byteOffset || 0); return new T(bin.buffer.slice(bin.byteOffset + o, bin.byteOffset + o + n * 4)); };

/* une vértices repetidos, simplifica y quita los que quedan sin uso */
function simplify(pos, idx, error) {
  const first = new Map(), weld = new Uint32Array(pos.length / 3);
  for (let i = 0; i < weld.length; i++) { const k = pos.subarray(i * 3, i * 3 + 3).join(); if (!first.has(k)) first.set(k, i); weld[i] = first.get(k); }
  const [less] = MeshoptSimplifier.simplify(idx.map((v) => weld[v]), pos, 3, 0, error, ["ErrorAbsolute"]);
  const next = new Map(), p = [];
  const i2 = less.map((v) => { if (!next.has(v)) { next.set(v, next.size); p.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]); } return next.get(v); });
  return [Float32Array.from(p), i2];
}

const chunks = [], bufferViews = [], accessors = [], meshes = [], nodes = [];
let size = 0;
function push(arr, target, rest) {
  const b = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength);
  bufferViews.push({ buffer: 0, byteOffset: size, byteLength: b.length, target });
  chunks.push(b); size += b.length;
  accessors.push({ bufferView: bufferViews.length - 1, ...rest });
  return accessors.length - 1;
}
const indices = (list) => push(Uint32Array.from(list), 34963, { componentType: 5125, count: list.length, type: "SCALAR" });   // de 32 bits: comprimen mejor que los de 16

let before = 0, after = 0;
for (const node of g.nodes) {
  const prim = g.meshes[node.mesh].primitives[0];
  let pos = read(prim.attributes.POSITION, Float32Array), idx = read(prim.indices, Uint32Array);
  before += idx.length / 3;
  if (MAX_ERROR[node.name]) [pos, idx] = simplify(pos, idx, MAX_ERROR[node.name]);
  after += idx.length / 3;
  const n = pos.length / 3, ends = (f) => [0, 1, 2].map((a) => { let m = pos[a]; for (let i = a; i < pos.length; i += 3) m = f(m, pos[i]); return m; });
  const POSITION = push(pos, 34962, { componentType: 5126, count: n, type: "VEC3", min: ends(Math.min), max: ends(Math.max) });
  meshes.push({ primitives: [{ attributes: { POSITION }, indices: indices(idx), mode: 4 }] });
  nodes.push({ name: node.name, mesh: meshes.length - 1 });
  if (NO_EDGES.has(node.name)) continue;
  const geo = new BufferGeometry(); geo.setAttribute("position", new BufferAttribute(pos, 3)); geo.setIndex(new BufferAttribute(idx, 1));
  const e = new EdgesGeometry(geo, ANGLE).attributes.position.array, at = new Map(), list = [];
  for (let i = 0; i < n; i++) at.set(pos.subarray(i * 3, i * 3 + 3).join(), i);
  for (let i = 0; i < e.length; i += 3) { const v = at.get(e.subarray(i, i + 3).join()); if (v === undefined) throw new Error("arista sin vértice en " + node.name); list.push(v); }
  if (!list.length) continue;
  meshes.push({ primitives: [{ attributes: { POSITION }, indices: indices(list), mode: 1 }] });
  nodes.push({ name: node.name + "_aristas", mesh: meshes.length - 1 });
  console.log(node.name.padEnd(12), idx.length / 3, "triángulos,", list.length / 2, "aristas");
}

const json = { asset: { version: "2.0", generator: "tools/glb/optimizar.mjs" }, scene: 0, scenes: [{ nodes: nodes.map((_, i) => i) }], nodes, meshes, accessors, bufferViews, buffers: [{ byteLength: size }] };
let js = Buffer.from(JSON.stringify(json)); js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 32)]);
const head = Buffer.alloc(20), bh = Buffer.alloc(8);
head.write("glTF", 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + js.length + size, 8); head.writeUInt32LE(js.length, 12); head.write("JSON", 16);
bh.writeUInt32LE(size, 0); bh.write("BIN\0", 4);
const file = Buffer.concat([head, js, bh, ...chunks]);
writeFileSync(out, file);
const kb = (b) => (b / 1024).toFixed(0) + " KB";
console.log(`${before} → ${after} triángulos · ${kb(buf.length)} (${kb(gzipSync(buf).length)} comprimido) → ${kb(file.length)} (${kb(gzipSync(file).length)} comprimido)`);
