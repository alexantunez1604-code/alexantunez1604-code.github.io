/* Medidas y variantes de las imágenes de public/img, leídas del propio archivo WebP. */
import fs from "node:fs";
import path from "node:path";
const DIR = path.resolve(import.meta.dirname, "../../public/img");
const memo = new Map();
export function medidas(src) {
  if (memo.has(src)) return memo.get(src);
  const f = path.join(DIR, src);
  if (!fs.existsSync(f)) throw new Error(`No existe public/img/${src}`);
  const b = fs.readFileSync(f), t = b.toString("latin1", 12, 16);
  let w, h;
  if (t === "VP8X") { w = 1 + b.readUIntLE(24, 3); h = 1 + b.readUIntLE(27, 3); }
  else if (t === "VP8 ") { w = b.readUInt16LE(26) & 0x3fff; h = b.readUInt16LE(28) & 0x3fff; }
  else { const n = b.readUInt32LE(21); w = (n & 0x3fff) + 1; h = ((n >> 14) & 0x3fff) + 1; }
  const base = src.replace(/\.webp$/, ""), set = [640, 900, 1200].filter((x) => fs.existsSync(path.join(DIR, `${base}-${x}.webp`))).map((x) => [`/img/${base}-${x}.webp`, x]);
  const r = { w, h, srcset: set.length ? [...set, [`/img/${src}`, w]].map(([u, x]) => `${u} ${x}w`).join(", ") : "" };
  memo.set(src, r);
  return r;
}
