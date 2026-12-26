/* Geometría de la figura de Docencia: un proyector de carrusel con 7 diapositivas, una por sesión
   del curso Revit I, que proyecta sobre una pantalla la misma vivienda unifamiliar, más avanzada en
   cada sesión. Mundo en unidades de ~1 px: x a lo largo (la pantalla en −x), y en profundidad, z arriba. */
import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";
import { SESIONES } from "./docencia.model.mjs";
import { fija } from "./capas.js";

export const WIDTH = 400;
export const HEIGHT = 250;
export const AZIMUTH = 55;

const DESK = { x: -80, y: -48, w: 156, d: 96, r: 4 };
const DESK_H = 5, FOOT_H = 5;
const BODY = { x: 10, y: -22, w: 60, d: 44, r: 3 }, BODY_Z = [0, 20];
const LENS = { y: 0, z: 11 };
const TRAY = { x: 42, y: 0, r: 23, z: BODY_Z[1] };
const N = SESIONES.length;
const SCREEN = { x: -70, y: [-42, 42], z: [22, 84] };
const IMG = { y: [36, -36], z: [27, 79] };            // imagen proyectada: u va de +y a −y (izquierda a derecha en pantalla)

export const P = k.fitProjection(
  [...k.boxCorners(DESK, -DESK_H - FOOT_H, 0), [SCREEN.x, SCREEN.y[0], SCREEN.z[1] + 2], [SCREEN.x, SCREEN.y[1], SCREEN.z[1] + 2], [TRAY.x, TRAY.y, TRAY.z + 16]],
  WIDTH,
  HEIGHT,
  { pad: 8, azimuth: AZIMUTH },
);

const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const byDepth = (points) => [...points].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
const RED = { tone: "hi", crease: "lo", className: "w-exceso" };

function mesa() {
  const out = [`<path class="iso-halo" d="${k.haloOf(DESK, -DESK_H - FOOT_H, DESK_H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(DESK, 10))) {
    out.push(S(k.cylinder(x, y, 4.6, -DESK_H - FOOT_H, 1.2, P, 24), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 3.4, -DESK_H - FOOT_H + 1.2, FOOT_H - 1.2, P, 24), { tone: "mid" }));
  }
  out.push(S(k.slabOf(DESK, -DESK_H, DESK_H, P, 6, 1), { tone: "mid", inner: Ln(k.sideSeam(DESK, -DESK_H + 1.8, P, 6), { tone: "faint" }) }));
  out.push(Ln(k.planOutline(k.insetPlan(DESK, 3.5), 0, P), { tone: "lo" }));
  const screws = k.corners(DESK, 6.5);
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.45 }));
  return out.join("");
}

/* pantalla sobre pie; la imagen va en su cara que mira a +x */
function pantalla() {
  const out = [];
  const [x, y0, y1] = [SCREEN.x, SCREEN.y[0], SCREEN.y[1]];
  out.push(S(k.cylinder(x + 0.8, 0, 9, 0, 1.6, P, 32, 0.4), { tone: "mid" }));
  out.push(S(k.cylinder(x + 0.8, 0, 1.6, 1.6, SCREEN.z[0] - 1.6, P, 16), { tone: "mid", crease: "none" }));
  out.push(S(k.slabOf({ x, y: y0, w: 1.6, d: y1 - y0, r: 0.4 }, SCREEN.z[0], SCREEN.z[1] - SCREEN.z[0], P, 2, 0), { tone: "mid" }));
  out.push(S(k.slabOf({ x: x - 0.4, y: y0 - 1, w: 2.4, d: y1 - y0 + 2, r: 0.8 }, SCREEN.z[1], 2, P, 2, 0.3), { tone: "mid" }));
  return out.join("");
}

/* la vivienda en la pantalla: cada sesión suma su capa al dibujo de las anteriores */
const face = SCREEN.x + 1.65;
const img = (u, v) => at([face, IMG.y[0] + (IMG.y[1] - IMG.y[0]) * u, IMG.z[1] - (IMG.z[1] - IMG.z[0]) * v]);
const seg = (u0, v0, u1, v1) => k.pathOf([img(u0, v0), img(u1, v1)]);
const rect = (u0, v0, u1, v1) => k.pathOf([img(u0, v0), img(u1, v0), img(u1, v1), img(u0, v1)], true);
const H = { u0: 0.2, u1: 0.8, v0: 0.18, v1: 0.82 };   // planta de la vivienda en la imagen
function vivienda(n) {
  const layers = [];
  // 1 · Estructura: ejes y niveles
  let ejes = "";
  for (const u of [H.u0, 0.5, H.u1]) ejes += seg(u, 0.08, u, 0.92);
  for (const v of [H.v0, 0.5, H.v1]) ejes += seg(0.1, v, 0.9, v);
  layers.push(Ln(ejes, { tone: "faint", free: true }));
  // 2 · Muros: perímetro y tabique
  if (n >= 2) layers.push(Ln(rect(H.u0, H.v0, H.u1, H.v1) + seg(0.5, H.v0, 0.5, 0.62), { tone: "hi" }));
  // 3 · Vanos y losas: puerta y ventanas sobre el muro, losa rayada
  if (n >= 3) {
    let losa = "";
    for (let i = 1; i < 6; i++) { const u = 0.5 + (0.3 * i) / 6; losa += seg(u, 0.5, u - 0.06, H.v1); }
    layers.push(Ln(seg(0.3, H.v1, 0.4, H.v1) + seg(H.u1, 0.3, H.u1, 0.42) + seg(H.u0, 0.6, H.u0, 0.72), { tone: "lit" }) + Ln(losa, { tone: "faint" }));
  }
  // 4 · Lectura espacial: línea de corte con sus marcas
  if (n >= 4) layers.push(Ln(seg(0.12, 0.38, 0.88, 0.38) + seg(0.12, 0.34, 0.12, 0.42) + seg(0.88, 0.34, 0.88, 0.42), { tone: "mid", free: true }));
  // 5 · Escaleras y cubiertas: peldaños y cumbrera
  if (n >= 5) {
    let esc = "";
    for (let i = 0; i <= 5; i++) { const v = 0.56 + i * 0.04; esc += seg(0.56, v, 0.7, v); }
    layers.push(Ln(esc + seg(0.56, 0.56, 0.56, 0.76) + seg(0.7, 0.56, 0.7, 0.76), { tone: "mid" }) + Ln(seg(H.u0, H.v0, 0.5, 0.06) + seg(0.5, 0.06, H.u1, H.v0), { tone: "lo" }));
  }
  // 6 · Documentación: cotas y rótulo
  if (n >= 6) layers.push(Ln(seg(H.u0, 0.9, H.u1, 0.9) + seg(H.u0, 0.87, H.u0, 0.93) + seg(H.u1, 0.87, H.u1, 0.93) + rect(0.82, 0.84, 0.97, 0.97), { tone: "mid", free: true }));
  // 7 · Cierre: el marco de la lámina completa
  if (n >= 7) layers.push(Ln(rect(0.03, 0.03, 0.97, 0.97), { tone: "hi" }));
  return layers.join("");
}

/* haz de luz entre la lente y la imagen, detrás de la pantalla y del proyector */
function haz(on) {
  if (!on) return "";
  const lens = at([BODY.x - 16, LENS.y, LENS.z]);
  const hull = [lens, img(0, 0), img(1, 0), img(1, 1), img(0, 1)];
  const cx = hull.reduce((s, p) => s + p[0], 0) / hull.length, cy = hull.reduce((s, p) => s + p[1], 0) / hull.length;
  hull.sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx));
  return `<path class="iso-beam" d="${k.pathOf(hull, true)}"/>`;
}

function proyector() {
  const out = [];
  // lente a lo largo de −x: tubo, anillo de foco moleteado y cristal
  const F = G.frameAlong([BODY.x, LENS.y, LENS.z], [-1, 0, 0]);
  out.push(S(G.disc(0, 6, 8.5, F, P), { tone: "mid" }));
  out.push(S(G.disc(6, 16, 6.5, F, P), { tone: "mid" }));
  out.push(k.fadedSvg(G.ribsOf(F, 7, 12, 6.5, 30, P, { fade: [0.1, 0.55], seams: true }), { tone: "lo" }));
  out.push(Ln(G.circleOf(F, 16, 4.2, P), { tone: "lo" }));
  // cuerpo con rejillas cerradas y patas de nivelación
  for (const [x, y] of byDepth([[BODY.x + 6, BODY.y + 6], [BODY.x + 6, BODY.y + BODY.d - 6], [BODY.x + BODY.w - 6, BODY.y + 6], [BODY.x + BODY.w - 6, BODY.y + BODY.d - 6]])) out.push(S(k.cylinder(x, y, 2.4, 0, 1.5, P, 16), { tone: "lo" }));
  out.push(S(k.slabOf(BODY, BODY_Z[0] + 1.5, BODY_Z[1] - 1.5, P, 6, 1), { tone: "mid", inner: Ln(k.sideSeam(BODY, 7, P, 6), { tone: "faint" }) }));
  let vents = "";
  for (let i = 0; i < 5; i++) vents += k.planOutline({ x: BODY.x + 14 + i * 7, y: BODY.y + BODY.d - 9, w: 3.4, d: 6, r: 1.5 }, BODY_Z[1], P, 4);
  out.push(Ln(vents, { tone: "lo" }));
  // perilla de avance en la cara frontal
  const K = G.frameAlong([BODY.x + BODY.w - 12, BODY.y + BODY.d, 9], [0, 1, 0]);
  out.push(S(G.disc(0, 2.4, 3.4, K, P), { tone: "mid" }));
  return out.join("");
}

/* carrusel: bandeja, anillo y 7 diapositivas radiales; la que está en la ventanilla (hacia la lente) va en rojo */
function carrusel(turn, current) {
  const out = [];
  const { x, y, r, z } = TRAY;
  out.push(S(k.cylinder(x, y, r, z, 2.4, P, 72, 0.6), { tone: "mid" }));
  out.push(Ln(k.ring(x, y, r - 3, z + 2.4, P, 64) + k.ring(x, y, 9, z + 2.4, P, 32), { tone: "faint" }));
  const slides = [];
  for (let i = 0; i < N; i++) {
    const a = Math.PI + turn + ((i - current) * 2 * Math.PI) / N;   // ángulo π: la ventanilla, hacia la lente
    const c = Math.cos(a), s = Math.sin(a), t = 0.7;
    const ring = [[11, -t], [21, -t], [21, t], [11, t]].map(([q, w]) => [x + q * c - w * s, y + q * s + w * c]);
    slides.push({ key: k.depthOf([x + 16 * c, y + 16 * s, 0], P), svg: S(k.extrude(ring, z + 2.4, 9, P), i === current ? RED : { tone: "hi", crease: "faint" }) });
  }
  // las diapositivas del fondo, luego el eje central, luego las de delante
  slides.sort((p, q) => p.key - q.key);
  const hub = k.depthOf([x, y, 0], P);
  slides.filter((s) => s.key <= hub).forEach((s) => out.push(s.svg));
  out.push(S(k.cylinder(x, y, 5.5, z + 2.4, 7, P, 32, 0.4), { tone: "mid" }));
  out.push(S(k.cylinder(x, y, 4, z + 9.4, 2.4, P, 28, 0.4), { tone: "mid" }) + Ln(k.knurl(x, y, 4, z + 9.7, z + 11.6, 24, P), { tone: "lo" }));
  slides.filter((s) => s.key > hub).forEach((s) => out.push(s.svg));
  return out.join("");
}

/* figura completa: sesión n (1 a 7; 0 en reposo, con la vivienda completa y sin luz) y giro del carrusel hacia la siguiente (0 a 1) */
const FIJO = { mesa: fija(mesa), pantalla: fija(pantalla), proyector: fija(proyector), haz: fija(() => haz(true)) };
/* por partes, de atrás adelante: solo cambian el haz, la vivienda y el carrusel */
export function partsAt(n, turn = 0) {
  const current = Math.max(0, n - 1);
  return [FIJO.mesa(), n > 0 ? FIJO.haz() : "", FIJO.pantalla(), `<g class="img">${vivienda(n || N)}</g>`, FIJO.proyector(), carrusel((-turn * 2 * Math.PI) / N, current)];
}
export const bodyAt = (n, turn) => partsAt(n, turn).join("");
