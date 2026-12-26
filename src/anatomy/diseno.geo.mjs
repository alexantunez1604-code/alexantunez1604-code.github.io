/* Geometría de la figura de Diseño: un tablero de dibujo inclinado sobre caballetes, con tecnígrafo
   (riel, carro, brazo, cabezal con transportador y dos reglas). Sobre la lámina va el croquis de la
   tarjeta, proyectado en el plano del tablero, y el cabezal deja encima las marcas rojas.
   Mundo en unidades de ~1 px: x a lo ancho, y hacia el frente, z arriba. En el tablero: u a lo ancho
   (= x), v subiendo por la pendiente desde el borde delantero, h sobre la cara del tablero. */
import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";
import { CROQUIS, FORMATOS } from "./diseno.model.mjs";
import { fija } from "./capas.js";

export const WIDTH = 400;
export const HEIGHT = 250;
export const AZIMUTH = 62;
const ELEVATION = 30;

const TILT = (22 * Math.PI) / 180;
const EDGE = [0, 32, 42];                                   // borde delantero del tablero, al centro
const UP = [0, -Math.cos(TILT), Math.sin(TILT)], N = [0, Math.sin(TILT), Math.cos(TILT)];   // pendiente arriba y normal
const LEN = 84, HALF = 70, THICK = 2.6;
const SHEET = { u: [-58, 58], v: [9, 9 + 116 * (CROQUIS.h / CROQUIS.w)] };
const on = (u, v, h = 0) => [u, EDGE[1] + UP[1] * v + N[1] * h, EDGE[2] + UP[2] * v + N[2] * h];

export const P = k.fitProjection(
  [[-74, 40, 0], [74, 40, 0], [-74, -40, 0], [74, -40, 0], on(-HALF, LEN + 6, 8), on(HALF, LEN + 6, 8), on(-HALF, -6, 0), on(HALF, -6, 0)],
  WIDTH,
  HEIGHT,
  { pad: 8, azimuth: AZIMUTH, elevation: ELEVATION },
);

const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
/* caja apoyada en el tablero: u0..u1 a lo ancho, v0..v1 por la pendiente, h0..h1 sobre la cara */
const BF = { o: [0, EDGE[1], EDGE[2]], a: [1, 0, 0], u: N, v: UP };
const onBoard = (u0, u1, v0, v1, h0, h1, style) => S(G.prismOf(BF, [[h0, v0], [h1, v0], [h1, v1], [h0, v1]], u0, u1, P), style);

function caballetes() {
  const out = [`<path class="iso-halo" d="${k.haloOf({ x: -72, y: -38, w: 144, d: 76, r: 4 }, 0, 3, P)}"/>`];
  for (const x of [-60, 60]) {
    out.push(S(k.cylinder(x, -32, 2.6, 0, 1.2, P, 16), { tone: "lo" }) + S(k.cylinder(x, 32, 2.6, 0, 1.2, P, 16), { tone: "lo" }));
    out.push(S(k.slabOf({ x: x - 2.5, y: -36, w: 5, d: 72, r: 1 }, 1.2, 3, P, 2, 0.3), { tone: "mid" }));   // patín
  }
  // travesaño bajo, entre los dos caballetes
  out.push(S(k.slabOf({ x: -60, y: -2, w: 120, d: 4, r: 0.8 }, 12, 4, P, 2, 0.3), { tone: "mid" }));
  return out.join("");
}
/* parantes: del patín a la cara inferior del tablero, atrás y adelante */
function parantes() {
  const out = [];
  for (const v of [LEN - 6, 6]) {
    const [, y, z] = on(0, v, -THICK);
    for (const x of [-60, 60]) out.push(S(k.slabOf({ x: x - 2, y: y - 2, w: 4, d: 4, r: 0.6 }, 4.2, z - 4.2, P, 2, 0.3), { tone: "mid" }));
  }
  return out.join("");
}

function tablero() {
  const out = [];
  out.push(onBoard(-HALF, HALF, 0, LEN, -THICK, 0, { tone: "mid" }));
  out.push(onBoard(SHEET.u[0], SHEET.u[1], SHEET.v[0], SHEET.v[1], 0, 0.4, { tone: "hi", crease: "faint" }));
  // el croquis, en el plano de la lámina: arriba de la imagen es arriba de la pendiente
  const A = at(on(SHEET.u[0], SHEET.v[1], 0.45)), B = at(on(SHEET.u[1], SHEET.v[1], 0.45)), Cc = at(on(SHEET.u[0], SHEET.v[0], 0.45));
  const m = [(B[0] - A[0]) / CROQUIS.w, (B[1] - A[1]) / CROQUIS.w, (Cc[0] - A[0]) / CROQUIS.h, (Cc[1] - A[1]) / CROQUIS.h, A[0], A[1]].map((v) => v.toFixed(5));
  out.push(`<image class="croquis" href="${CROQUIS.src}" width="${CROQUIS.w}" height="${CROQUIS.h}" preserveAspectRatio="none" transform="matrix(${m.join(" ")})"/>`);
  // cinta en las esquinas de arriba
  for (const u of [SHEET.u[0] - 2, SHEET.u[1] - 6]) out.push(onBoard(u, u + 8, SHEET.v[1] - 4, SHEET.v[1] + 2, 0.4, 0.7, { tone: "hi", crease: "none" }));
  return out.join("");
}

/* punto de la lámina desde coordenadas del croquis (0 a 1, v de arriba abajo) */
const sheetPt = ([u, v]) => [SHEET.u[0] + u * (SHEET.u[1] - SHEET.u[0]), SHEET.v[1] - v * (SHEET.v[1] - SHEET.v[0])];
/* marcas rojas: completas hasta antes de la i, y la i hasta la fracción f; devuelve también la punta */
function marcas(i, f) {
  let d = "", tip = null;
  FORMATOS.forEach((fm, j) => {
    if (j > i) return;
    const pts = fm.marca.map(sheetPt);
    const segs = pts.slice(1).map((p, n) => Math.hypot(p[0] - pts[n][0], p[1] - pts[n][1]));
    let left = (j < i ? 1 : f) * segs.reduce((s, x) => s + x, 0);
    const drawn = [pts[0]];
    for (let n = 0; n < segs.length && left > 0; n++) {
      const t = Math.min(1, left / segs[n]);
      drawn.push([pts[n][0] + (pts[n + 1][0] - pts[n][0]) * t, pts[n][1] + (pts[n + 1][1] - pts[n][1]) * t]);
      left -= segs[n];
    }
    if (drawn.length > 1) d += k.pathOf(drawn.map(([u, v]) => at(on(u, v, 0.5))));
    if (j === i) tip = drawn[drawn.length - 1];
  });
  return { svg: d ? Ln(d, { tone: "red", free: true }) : "", tip };
}

/* tecnígrafo de riel: riel arriba, carro, brazo por la pendiente y cabezal con su esquina en (hu, hv) */
function tecnigrafo(hu, hv) {
  const out = [];
  out.push(onBoard(-HALF + 2, HALF - 2, LEN - 4, LEN, 0, 3, { tone: "mid" }));
  out.push(D([at(on(-HALF + 5, LEN - 2, 3)), at(on(HALF - 5, LEN - 2, 3))], { size: 0.45 }));
  out.push(onBoard(hu - 5, hu + 5, LEN - 6, LEN + 2, 3, 6, { tone: "mid" }));
  out.push(onBoard(hu - 1.4, hu + 1.4, hv + 11.5, LEN - 6, 1, 2.6, { tone: "mid" }));
  // dos reglas en escuadra desde la esquina del cabezal, con su escala
  out.push(onBoard(hu - 1.2, hu + 34, hv - 0.6, hv + 2.4, 0.5, 1.5, { tone: "hi", crease: "faint" }));
  out.push(onBoard(hu - 1.2, hu + 1.8, hv - 26, hv - 0.6, 0.5, 1.5, { tone: "hi", crease: "faint" }));
  let ticks = "";
  for (let n = 1; n <= 16; n++) { const u = hu + n * 2, len = n % 5 === 0 ? 1.6 : 0.9; ticks += k.pathOf([at(on(u, hv - 0.6, 1.5)), at(on(u, hv - 0.6 + len, 1.5))]); }
  out.push(Ln(ticks, { tone: "lo" }));
  // transportador con su perilla moleteada
  const F = G.frameAlong(on(hu + 6, hv + 6, 1.5), N);
  out.push(S(G.disc(0, 1.6, 6, F, P), { tone: "mid" }));
  out.push(Ln(G.circleOf(F, 1.6, 4.6, P), { tone: "faint" }));
  out.push(S(G.disc(1.6, 4, 2.4, F, P), { tone: "mid" }) + k.fadedSvg(G.ribsOf(F, 1.6, 4, 2.4, 18, P, { fade: [0.1, 0.55] }), { tone: "lo" }));
  return out.join("");
}

function bandeja() {
  const [, y, z] = on(0, -2.5, 2.4);
  return onBoard(-HALF, HALF, -5, 0.5, -THICK, 2.4, { tone: "mid" }) + S(k.cylinder(-30, y, 1, z, 1, P, 12), { tone: "hi" });
}

/* figura: i es la marca que se está trazando (−1 ninguna; 3 o más, todas completas) y f su avance (0 a 1) */
export const REST = { u: -50, v: 24 };          // cabezal estacionado abajo a la izquierda, lejos de las marcas
const FONDO = fija(() => caballetes() + parantes() + tablero()), FRENTE = fija(bandeja);
/* por partes, de atrás adelante: solo cambian las marcas y el tecnígrafo */
export function partsAt(i = FORMATOS.length, f = 1) {
  const last = FORMATOS.length - 1;
  const m = i >= 0 ? marcas(Math.min(i, last), i > last ? 1 : f) : { svg: "", tip: null };
  const [hu, hv] = i >= 0 && i <= last && m.tip ? m.tip : [REST.u, REST.v];
  return [FONDO(), m.svg, tecnigrafo(hu, hv), FRENTE()];
}
export const bodyAt = (i, f) => partsAt(i, f).join("");
