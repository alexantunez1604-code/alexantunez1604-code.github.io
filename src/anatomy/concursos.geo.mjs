/* Geometría de la figura de Concursos: un planero de tres cajones. Arriba, las láminas de Alameda
   Central UNI; al medio, las del el pabellón; abajo, el informe del paisaje (pieza roja).
   Mundo en unidades de ~1 px: x a lo ancho, y hacia el frente (+y), z hacia arriba.
   Un cajón abierto se dibuja solo por fuera del mueble; dentro queda el hueco oscuro. */
import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";
import { CAJONES } from "./concursos.model.mjs";
import { fija } from "./capas.js";

export const WIDTH = 400;
export const HEIGHT = 250;
export const AZIMUTH = 52;
const ELEVATION = 34;

const FRONT = 50, INNER = 46;                          // cara de los costados y cara del cuerpo
const SLOT = 16, Z0 = 6, TOP = Z0 + SLOT * CAJONES.length;
const DEPTH = 90;
export const TRAVEL = 64;
const zSlot = (i) => TOP - SLOT * (i + 1);             // el cajón 0 es el de arriba

export const P = k.fitProjection(
  [...k.boxCorners({ x: -77, y: -52, w: 154, d: FRONT + 52 + TRAVEL + 2 }, 0, TOP + 16)],
  WIDTH,
  HEIGHT,
  { pad: 8, azimuth: AZIMUTH, elevation: ELEVATION },
);

const at = (p) => k.iso(p, P);

/* encuadres: el mueble cerrado, y con un cajón abierto; la figura pasa de uno a otro */
const frame = (y1, pad) => {
  const pts = k.boxCorners({ x: -77, y: -52, w: 154, d: y1 + 52 }, 0, TOP + 16).map((p) => k.iso(p, P));
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) - Math.min(...xs) + 2 * pad, Math.max(...ys) - Math.min(...ys) + 2 * pad];
};
const VIEW = { cerrado: frame(FRONT + 6, 4), abierto: frame(FRONT + TRAVEL + 6, 4) };
export const viewAt = (t) => { const u = t * t * (3 - 2 * t); return VIEW.cerrado.map((v, i) => v + (VIEW.abierto[i] - v) * u).map((v) => v.toFixed(1)).join(" "); };
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const box = (x0, x1, y0, y1, z0, z1, style, steps = 2, bevel = 0.3) => (x1 - x0 > 0.05 && y1 - y0 > 0.05 && z1 - z0 > 0.05 ? S(k.slabOf({ x: x0, y: y0, w: x1 - x0, d: y1 - y0, r: 0.4 }, z0, z1 - z0, P, steps, bevel), style) : "");
const RED = { tone: "hi", crease: "lo", className: "w-exceso" };

function mueble(open) {
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: -74, y: -48, w: 148, d: 96, r: 2 }, 0, 4, P)}"/>`];
  out.push(box(-70, 70, -45, 44, 0, Z0, { tone: "lo" }, 2, 0.4));                       // zócalo
  out.push(box(-72, 72, -50, INNER, Z0, TOP, { tone: "mid" }, 2, 0));                    // cuerpo
  out.push(box(-75, -72, -50, FRONT, Z0, TOP, { tone: "mid" }, 2, 0.4));                 // costado izquierdo
  // huecos de los cajones abiertos, en la cara del cuerpo
  CAJONES.forEach((_, i) => {
    if (open[i] < 0.5) return;
    const z0 = zSlot(i) + 0.4, z1 = zSlot(i) + SLOT - 0.4;
    const d = k.pathOf([at([-71.6, INNER, z0]), at([71.6, INNER, z0]), at([71.6, INNER, z1]), at([-71.6, INNER, z1])], true);
    out.push(`<path class="iso-cav" d="${d}"/>`);
  });
  return out.join("");
}

/* trazos de proyecto sobre una lámina, de canto a canto y solo en la parte visible */
function trazos(x0, x1, y0, y1, z, kind) {
  let d = "";
  if (kind === "alameda") {
    for (const t of [0.3, 0.55, 0.7]) { const y = y0 + (y1 - y0) * t; d += k.lineOnTop([x0, y], [x1, y], z, P); }
    for (const t of [0.25, 0.6]) { const x = x0 + (x1 - x0) * t; d += k.lineOnTop([x, y0], [x, y1], z, P); }
  } else {
    for (let i = 1; i < 6; i++) { const x = x0 + ((x1 - x0) * i) / 6; d += k.lineOnTop([x, y0], [x, y1], z, P); }
    const y = y0 + (y1 - y0) * 0.5; d += k.lineOnTop([x0, y], [x1, y], z, P);
  }
  return d;
}

function cajon(i, t, open) {
  const c = CAJONES[i];
  const z0 = zSlot(i), y = t * TRAVEL;
  const out = [];
  if (open) {
    // caja del cajón: solo lo que sale del mueble
    const yb = Math.max(INNER, INNER + y - DEPTH), yf = INNER + y;
    out.push(box(-69, 69, yb, yf, z0 + 1, z0 + 2, { tone: "mid" }, 2, 0));
    out.push(box(-69, -67.5, yb, yf, z0 + 2, z0 + 11, { tone: "mid" }, 1, 0));
    // contenido
    const floor = z0 + 2;
    if (c.laminas) {
      for (let n = 0; n < c.laminas; n++) {
        const x0 = -60 + n * 2.5, x1 = 58 - n * 1.5, s0 = INNER + y - DEPTH + 6 + n * 2, s1 = INNER + y - 6 - n * 1.5;
        const v0 = Math.max(INNER, s0), z = floor + 0.5 * (n + 1);
        if (s1 - v0 > 0.5) {
          const top = n === c.laminas - 1;
          out.push(box(x0, x1, v0, s1, z - 0.5, z, { tone: "hi", crease: "faint" }, 1, 0));
          if (top) out.push(Ln(trazos(x0, x1, v0, s1, z, c.clave), { tone: "lo" }));
        }
      }
    } else if (c.paginas) {
      const x0 = -32, x1 = 30, s0 = INNER + y - DEPTH + 10, s1 = INNER + y - 10, v0 = Math.max(INNER, s0);
      const h = c.paginas / 10;                          // el grosor sigue a las páginas
      if (s1 - v0 > 0.5) {
        out.push(box(x0, x1, v0, s1, floor, floor + h, RED, 2, 0.3));
        if (s0 >= INNER) out.push(box(x0, x0 + 4, s0, s1, floor + h, floor + h + 0.4, RED, 1, 0));   // lomo
        let rules = "";
        for (const [a, b, w] of [[0.25, 0.3, 30], [0.4, 0.45, 22]]) { const yy = v0 + (s1 - v0) * a; rules += k.lineOnTop([x0 + 10, yy], [x0 + 10 + w, yy], floor + h, P); }
        out.push(Ln(rules, { tone: "lo", free: true }));
      }
    }
    out.push(box(67.5, 69, yb, yf, z0 + 2, z0 + 11, { tone: "mid" }, 1, 0));
  }
  // frente con portaetiquetas y tirador
  const f0 = INNER + y, f1 = FRONT + y, a = z0 + 0.5, b = z0 + SLOT - 0.5;
  out.push(box(-71.6, 71.6, f0, f1, a, b, { tone: "hi", crease: "faint" }, 2, 0.3));
  const holder = [[-14, a + 8.5], [14, a + 8.5], [14, a + 13], [-14, a + 13]].map(([x, z]) => at([x, f1, z]));
  out.push(Ln(k.pathOf(holder, true), { tone: "mid" }));
  out.push(Ln(k.pathOf([at([-10, f1, a + 11.2]), at([6, f1, a + 11.2])]), { tone: "lo", free: true }));
  out.push(box(-12, -10, f1, f1 + 2.6, a + 3.4, a + 5.4, { tone: "mid" }, 1, 0) + box(10, 12, f1, f1 + 2.6, a + 3.4, a + 5.4, { tone: "mid" }, 1, 0));
  out.push(box(-13, 13, f1 + 2.6, f1 + 4, a + 3.2, a + 5.6, open ? RED : { tone: "mid" }, 1, 0.2));
  out.push(D([at([-16, f1, a + 10.75]), at([16, f1, a + 10.75])], { size: 0.4 }));
  return out.join("");
}

/* sobre la tapa: un plano enrollado y un escalímetro (contexto, no cuentan como láminas) */
function encima() {
  const z = TOP + 4, r = 5;
  const F = G.frameAlong([0, -24, z + r], [1, 0, 0]);
  const roll = S(G.disc(-58, 34, r, F, P), { tone: "hi", crease: "faint" }) + Ln(G.circleOf(F, 34, r * 0.55, P) + G.circleOf(F, 34, r * 0.2, P), { tone: "lo" });
  const E = { o: [0, 20, z], a: [1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] };
  const tri = [[-3.2, 0], [3.2, 0], [0, 5.4]];
  const scale = S(G.prismOf(E, tri, -46, 46, P), { tone: "mid" });
  let ticks = "";
  for (let x = -42; x <= 42; x += 4) { const long = x % 20 === 2 ? 2.4 : 1.4; ticks += k.segment([x, 20 + 3.2, z], [x, 20 + 3.2 - long * 0.5, z + long * 0.85], P); }
  return scale + Ln(ticks, { tone: "lo" }) + roll;
}

function cierre() {
  return box(72, 75, -50, FRONT, Z0, TOP, { tone: "mid" }, 2, 0.4) + box(-76.5, 76.5, -51.5, FRONT + 1.5, TOP, TOP + 4, { tone: "mid" }, 3, 0.8) + encima();
}

/* t[i] es la apertura de cada cajón (0 a 1). Orden: mueble, cajones de abajo arriba, costado derecho y tapa. */
const CIERRE = fija(cierre), CERRADO = CAJONES.map((_, i) => fija(() => cajon(i, 0, false)));
const muebles = new Map();                             // solo cambia con los huecos a la vista
function muebleDe(t) {
  const key = t.map((v) => (v < 0.5 ? 0 : 1)).join("");
  if (!muebles.has(key)) muebles.set(key, mueble(t));
  return muebles.get(key);
}
/* por partes, de atrás adelante: solo cambia el cajón que se está moviendo */
export function partsAt(t) {
  const parts = [muebleDe(t)];
  for (let i = CAJONES.length - 1; i >= 0; i--) parts.push(t[i] === 0 ? CERRADO[i]() : cajon(i, t[i], t[i] > 0.01));
  return [...parts, CIERRE()];
}
export const bodyAt = (t) => partsAt(t).join("");
