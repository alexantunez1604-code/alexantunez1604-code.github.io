/* Geometría de la figura de Obra: un muro de prueba enchapado sobre una base, un nivel de burbuja
   apoyado en vertical contra el enchape y una galga cuya hoja de 1 mm recorre la junta inferior.
   Mundo en unidades de ~1 px: x e y en el suelo, z hacia arriba. El muro mira hacia +y. */
import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";
import { bubbleOf } from "./obra.model.mjs";

export const WIDTH = 400;
export const HEIGHT = 270;
export const AZIMUTH = 62;

const PLATE = { x: -74, y: -24, w: 148, d: 60, r: 5 };
const PLATE_H = 7;
const FOOT_H = 6;
const PANEL = { x: -63, y: -6, w: 126, d: 6, r: 0.8 };
const PANEL_H = 98;
const TILE = 26, JOINT = 3, COLS = 4, ROWS = 3, TILE_T = 1.4;
const X0 = -(COLS * TILE + (COLS - 1) * JOINT) / 2;
const Z0 = 6;                                  // cara superior de la primera fila; debajo, el zócalo y la junta
const CLEAT_H = 3;
export const JOINT_Z = [CLEAT_H, Z0];          // junta inferior: entre el zócalo y la primera fila

const LEV_X = 43, LEV_W = 8, LEV_D = 4.2, LEV_H = 88, CAP = 3;
const LEV_FRONT = TILE_T + LEV_D;
const VIAL_V = 44;

const HOLD = { x: -7, y: 14, w: 14, d: 12, r: 3 };
const HOLD_H = 9;
const LEAF_Z = (JOINT_Z[0] + JOINT_Z[1]) / 2 - 0.5;   // hoja de 1 unidad de espesor, centrada en la junta
export const GAUGE_RANGE = [-40, 24];
const RULER = { x: -66, y: 27, w: 132, d: 6, r: 1 };

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0), ...k.boxCorners({ x: PANEL.x - 1, y: PANEL.y - 1, w: PANEL.w + 2, d: PANEL.d + 2 }, 0, PANEL_H + 2), [LEV_X + 6, LEV_FRONT, LEV_H]],
  WIDTH,
  HEIGHT,
  { pad: 10, azimuth: AZIMUTH },
);

const at = (point) => k.iso(point, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const byDepth = (points) => [...points].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));

/* ---------- piezas estáticas ---------- */

function base() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(PLATE, 12))) {
    out.push(S(k.cylinder(x, y, 5.6, -PLATE_H - FOOT_H, 1.4, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 4.2, -PLATE_H - FOOT_H + 1.4, FOOT_H - 1.4, P, 28), { tone: "mid" }));
    out.push(Ln(k.knurl(x, y, 4.2, -PLATE_H - FOOT_H + 2, -PLATE_H - 0.6, 20, P), { tone: "lo" }));
  }
  out.push(S(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 8, 1.2), { tone: "mid", inner: Ln(k.sideSeam(PLATE, -PLATE_H + 2.2, P, 8), { tone: "faint" }) }));
  out.push(Ln(k.planOutline(k.insetPlan(PLATE, 4), 0, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 7.5);
  out.push(Ln(screws.map(([x, y]) => k.ring(x, y, 1.8, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));

  // regla del frente: guía de la galga
  out.push(S(k.slabOf(RULER, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const t = k.topTicks(RULER.x + 4, RULER.x + RULER.w - 4, 4, 5, RULER.y + 0.6, 0.6, [1.8, 3.4], P);
  out.push(Ln(t.minor, { tone: "lo" }), Ln(t.major, { tone: "mid" }));
  out.push(D([at([RULER.x + 2, RULER.y + 3, 0.6]), at([RULER.x + RULER.w - 2, RULER.y + 3, 0.6])], { size: 0.4 }));

  // placa de identificación
  const label = { x: 50, y: 11, w: 18, d: 11, r: 1 };
  out.push(S(k.slabOf(label, 0, 0.8, P, 3), { tone: "lo", crease: "none" }));
  out.push(Ln(k.planOutline(k.insetPlan(label, 1.3), 0.8, P, 3), { tone: "faint" }));
  [[53, 14.6, 12], [53, 17.4, 8], [53, 20, 10]].forEach(([x, y, w]) => out.push(Ln(k.lineOnTop([x + w, y], [x, y], 0.8, P), { tone: "lo", free: true })));
  return out.join("");
}

function wall() {
  const out = [];
  // cartelas traseras que sostienen el tablero
  for (const x of [-46, 46]) out.push(S(k.slabOf({ x: x - 2, y: -18, w: 4, d: 12, r: 0.6 }, 0, 30, P, 2, 0.3), { tone: "mid" }));
  out.push(S(k.slabOf(PANEL, 0, PANEL_H, P, 3, 0.5), { tone: "lo", crease: "lo" }));
  out.push(S(k.slabOf({ x: PANEL.x - 1, y: PANEL.y - 1, w: PANEL.w + 2, d: PANEL.d + 2, r: 1 }, PANEL_H, 2, P, 3, 0.4), { tone: "mid" }));
  // zócalo al pie del enchape
  out.push(S(k.slabOf({ x: PANEL.x, y: 0, w: PANEL.w, d: 2.4, r: 0.4 }, 0, CLEAT_H, P, 2, 0.3), { tone: "mid" }));
  // cerámicos: las juntas son el tablero que se ve entre ellos
  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < COLS; i++) {
      const x = X0 + i * (TILE + JOINT), z = Z0 + j * (TILE + JOINT);
      out.push(S(k.slabOf({ x, y: 0, w: TILE, d: TILE_T, r: 0.5 }, z, TILE, P, 3, 0.5), { tone: "mid", crease: "faint" }));
    }
  }
  return out.join("");
}

/* ---------- nivel de burbuja: se recalcula cuando se inclina ---------- */

const LEV_F = { o: [LEV_X, LEV_FRONT, 0], a: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] };
const turn = ([u, v], t) => [u * Math.cos(t) + v * Math.sin(t), -u * Math.sin(t) + v * Math.cos(t)];
const rect = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
const onFace = (p, t) => { const [u, v] = turn(p, t); return at([LEV_X + u, LEV_FRONT, v]); };
const closed = (points, t) => k.pathOf(points.map((p) => onFace(p, t)), true);

export function levelSvg(theta) {
  const h = LEV_W / 2;
  const body = G.prismOf(LEV_F, rect(-h, CAP, h, LEV_H - CAP).map((p) => turn(p, theta)), 0, LEV_D, P);
  const caps = [rect(-h - 0.3, 0, h + 0.3, CAP), rect(-h - 0.3, LEV_H - CAP, h + 0.3, LEV_H)].map((r) => S(G.prismOf(LEV_F, r.map((p) => turn(p, theta)), -0.3, LEV_D + 0.3, P), { tone: "lo" }));
  // ventana del vial a lo ancho (aplomo), marcas y burbuja; ojal para colgar arriba
  const win = closed([...Array(13)].map((_, i) => { const a = (i / 12) * Math.PI; return [-2.4 - 1.2 * Math.sin(a), VIAL_V + 1.2 * Math.cos(a)]; }).concat([...Array(13)].map((_, i) => { const a = (i / 12) * Math.PI; return [2.4 + 1.2 * Math.sin(a), VIAL_V - 1.2 * Math.cos(a)]; })), theta);
  const marks = [-1.5, 1.5].map((u) => k.pathOf([onFace([u, VIAL_V - 1.2], theta), onFace([u, VIAL_V + 1.2], theta)])).join("");
  const b = bubbleOf(theta);
  const bubble = closed([...Array(16)].map((_, i) => { const a = (i / 16) * 2 * Math.PI; return [b + 1.05 * Math.cos(a), VIAL_V + 0.7 * Math.sin(a)]; }), theta);
  const hole = closed([...Array(14)].map((_, i) => { const a = (i / 14) * 2 * Math.PI; return [1.6 * Math.cos(a), LEV_H - 9 + 1.6 * Math.sin(a)]; }), theta);
  const rivets = [[0, 12], [0, LEV_H - 16]].map((p) => onFace(p, theta));
  return caps[0] + S(body, { tone: "hi", crease: "lo", inner: Ln(win + hole, { tone: "lo" }) }) + caps[1] + Ln(marks, { tone: "mid" }) + Ln(bubble, { tone: "hi" }) + D(rivets, { size: 0.45 });
}

/* ---------- galga: cuerpo apoyado en la base y hoja de 1 mm dentro de la junta ---------- */

function gaugeSvg() {
  const out = [];
  out.push(`<path class="iso-halo" d="${k.haloOf(k.insetPlan(HOLD, 2), 0, 0.1, P)}" style="filter:blur(3px)"/>`);
  out.push(S(k.slabOf({ x: -3, y: 0.3, w: 6, d: HOLD.y - 0.3 + 1, r: 0.8 }, LEAF_Z, 1, P, 3), { tone: "hi", className: "w-exceso" }));
  out.push(S(k.slabOf(HOLD, 0, HOLD_H, P, 6, 0.6), { tone: "mid", inner: Ln(k.sideSeam(HOLD, HOLD_H / 2, P, 6), { tone: "faint" }) }));
  // hojas guardadas, asomando en abanico por detrás del cuerpo
  [-2, 0, 2].forEach((dx, i) => out.push(S(k.slabOf({ x: dx - 2, y: HOLD.y + HOLD.d - 1, w: 4, d: 3 + i, r: 0.6 }, HOLD_H - 1.6 + i * 0.5, 0.5, P, 2), { tone: "mid", crease: "none" })));
  // tornillo del pivote, moleteado
  out.push(S(k.cylinder(0, HOLD.y + 6, 3, HOLD_H, 2.2, P, 24, 0.4), { tone: "mid" }));
  out.push(Ln(k.knurl(0, HOLD.y + 6, 3, HOLD_H + 0.3, HOLD_H + 2, 20, P), { tone: "lo" }));
  out.push(D([at([0, HOLD.y + 6, HOLD_H + 2.2])], { size: 0.5, tone: "hi" }));
  return out.join("");
}

/* ---------- figura completa ---------- */

export function figureBody(theta, gaugeX) {
  return [
    base(),
    wall(),
    `<g data-part="level">${levelSvg(theta)}</g>`,
    `<g data-part="gauge" transform="${k.translateAlong(P, [gaugeX, 0, 0])}">${gaugeSvg()}</g>`,
  ];
}
