/* Geometría de la balanza: piezas estáticas (build) y piezas móviles (cada cuadro, en el navegador).
   Mundo en unidades de ~1 px: x e y en el suelo, z hacia arriba. El brazo va a lo largo de x. */
import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";
import { PHI_MAX, WEIGHT_R, H_CONTRACTUAL, alturaDe, phiOf } from "./balanza.model.mjs";

export const WIDTH = 400;
export const HEIGHT = 250;
export const AZIMUTH = 78;

const PLATE = { x: -112, y: -34, w: 224, d: 68, r: 6 };
const PLATE_H = 8;
const FOOT_H = 7;

export const PIVOT = [0, 0, 96];
export const L = 74;                 // distancia del pivote a cada cuchilla
const KNIFE_V = 2.1;                 // altura de la cuchilla sobre el eje del brazo
const PAN_Z = 40;                    // fondo del platillo con el brazo nivelado
const BOSS_H = 3;
export const PAD_UP = PAN_Z - BOSS_H;          // tope del pasador de traba cuando sostiene el platillo
export const PAD_DOWN = PAD_UP - 26;           // retirado: más bajo que la caída máxima (L·sen 16° ≈ 20.4)
const SLEEVE_H = 6;
const ROD_Y = 11;
const PAN_R = 18;
const SLOT = 7.6;                    // en el platillo del ejecutado, cada pesa va a un lado del centro (eje x)
const SCALE_IN = 30, SCALE_OUT = 42, SCALE_SPAN = PHI_MAX + (5 * Math.PI) / 180;
const PLATE_S = [4.8, 6];         // la placa de la escala, detrás del fiel (s crece hacia el fondo)
const KNOB = [-40, PLATE.y + PLATE.d];

/* Con este acimut +x apunta a la derecha de la pantalla y algo hacia el lector:
   el contractual va a la izquierda (−x, más lejos) y el ejecutado a la derecha (+x). */
export const SIDES = { contractual: -L, ejecutado: L };

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0), [L + PAN_R, 0, 0], [-L - PAN_R, 0, 0], [0, -PLATE_S[1], PIVOT[2] + SCALE_OUT + 1], [L + 6, 0, PIVOT[2] + 8], [-L - 6, 0, PIVOT[2] + 8]],
  WIDTH,
  HEIGHT,
  { pad: 10, azimuth: AZIMUTH },
);

const at = (point) => k.iso(point, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const byDepth = (points) => [...points].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));

/* Marco del plano vertical del brazo: u = +x (derecha de pantalla), v hacia arriba, eje hacia el fondo (−y). */
const planeAt = (y) => ({ o: [PIVOT[0], y, PIVOT[2]], a: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] });
const BEAM_F = planeAt(0);
const inPlane = (F, s, [u, v]) => [F.o[0] + F.u[0] * u, F.o[1] + F.a[1] * s, F.o[2] + F.v[2] * v];
/* Girar el brazo φ en sentido horario visto de frente: el extremo derecho (ejecutado) baja. */
const turn = ([u, v], phi) => [u * Math.cos(phi) + v * Math.sin(phi), -u * Math.sin(phi) + v * Math.cos(phi)];

/* Punto donde cuelga cada estribo, en mundo, para una inclinación φ. */
export function knifeOf(side, phi) {
  const u = SIDES[side];
  return inPlane(BEAM_F, 0, turn([u, KNIFE_V], phi));
}
/* Desplazamiento del conjunto colgante respecto del brazo nivelado. */
export function hangOffset(side, phi) {
  const a = knifeOf(side, 0), b = knifeOf(side, phi);
  return [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
}

/* ---------- piezas estáticas ---------- */

function base() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(PLATE, 14))) {
    out.push(S(k.cylinder(x, y, 6.2, -PLATE_H - FOOT_H, 1.6, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 4.6, -PLATE_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 28), { tone: "mid" }));
    out.push(Ln(k.knurl(x, y, 4.6, -PLATE_H - FOOT_H + 2.2, -PLATE_H - 0.6, 22, P), { tone: "lo" }));
  }
  out.push(S(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 8, 1.4), { tone: "mid", inner: Ln(k.sideSeam(PLATE, -PLATE_H + 2.4, P, 8), { tone: "faint" }) }));
  out.push(Ln(k.planOutline(k.insetPlan(PLATE, 4.5), 0, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 8.5);
  out.push(Ln(screws.map(([x, y]) => k.ring(x, y, 2, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));

  // placa de identificación con tres líneas de texto
  const label = { x: 22, y: 17, w: 36, d: 10, r: 1 };
  out.push(S(k.slabOf(label, 0, 0.8, P, 3), { tone: "lo", crease: "none" }));
  out.push(Ln(k.planOutline(k.insetPlan(label, 1.4), 0.8, P, 3), { tone: "faint" }));
  [[26, 20.4, 22], [26, 23.4, 16], [26, 26.2, 19]].forEach(([x, y, w]) => out.push(Ln(k.lineOnTop([x + w, y], [x, y], 0.8, P), { tone: "lo", free: true })));
  out.push(D([at([label.x + 2, label.y + label.d / 2, 0.8]), at([label.x + label.w - 2, label.y + label.d / 2, 0.8])], { size: 0.4 }));

  // nivel de burbuja para nivelar la base
  const vial = { x: -64, y: 17, w: 28, d: 9, r: 2.5 };
  out.push(S(k.slabOf(vial, 0, 3, P, 4, 0.5), { tone: "mid" }));
  out.push(Ln(k.planOutline({ x: vial.x + 5, y: vial.y + 2.5, w: 18, d: 4, r: 2 }, 3, P, 6), { tone: "lo" }));
  out.push(Ln(k.lineOnTop([-48.4, vial.y + 2.5], [-48.4, vial.y + 6.5], 3, P) + k.lineOnTop([-51.6, vial.y + 2.5], [-51.6, vial.y + 6.5], 3, P), { tone: "faint" }));
  out.push(Ln(k.ring(-50, vial.y + 4.5, 1.3, 3, P, 14), { tone: "mid" }));
  out.push(D([at([vial.x + 2.2, vial.y + 4.5, 3]), at([vial.x + vial.w - 2.2, vial.y + 4.5, 3])], { size: 0.4 }));

  // perilla de traba en la cara frontal de la base
  const KF = G.frameAlong([KNOB[0], KNOB[1], -PLATE_H / 2], [0, 1, 0]);
  out.push(S(G.disc(0, 1, 3.6, KF, P), { tone: "mid" }));
  out.push(S(G.disc(1, 4.6, 2.9, KF, P), { tone: "mid" }));
  out.push(k.fadedSvg(G.ribsOf(KF, 1, 4.6, 2.9, 24, P, { fade: [0.1, 0.55] }), { tone: "lo" }));
  return out.join("");
}

function sleeve(x) {
  return S(k.cylinder(x, 0, 6.2, 0, SLEEVE_H, P, 32, 0.5), { tone: "mid" }) + Ln(k.ring(x, 0, 4.2, SLEEVE_H, P, 24), { tone: "lo" });
}

function column() {
  const out = [];
  out.push(S(k.cylinder(0, 0, 11, 0, 3, P, 40, 0.6), { tone: "mid" }));
  out.push(D(byDepth([[8, 0], [-8, 0], [0, 8], [0, -8]]).map(([x, y]) => at([x, y, 3])), { size: 0.45 }));
  out.push(S(k.cylinder(0, 0, 5.4, 3, 77, P, 32), { tone: "mid", crease: "none", inner: Ln([24, 52].map((z) => k.sideArc(0, 0, 5.4, z, P, 20)).join(""), { tone: "faint" }) }));
  const head = { x: -9, y: -9, w: 18, d: 18, r: 2 };
  out.push(S(k.slabOf(head, 80, 6, P, 4, 0.6), { tone: "mid" }));
  out.push(D([at([-6.5, 6.5, 86]), at([6.5, 6.5, 86])], { size: 0.45 }));
  return out.join("");
}

function cheek(y0, y1) {
  return S(k.slabOf({ x: -7, y: y0, w: 14, d: y1 - y0, r: 1.2 }, 86, 13, P, 3, 0.4), { tone: "mid" });
}

function scale() {
  const out = [];
  // poste que sube desde la mejilla trasera hasta la escala
  out.push(S(k.slabOf({ x: -2, y: -7.6, w: 4, d: 2.6, r: 0.6 }, 99, PIVOT[2] + SCALE_IN * Math.cos(SCALE_SPAN) - 99 + 2, P, 2), { tone: "mid" }));
  const F = planeAt(0);
  const arc = (r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const t = a0 + ((a1 - a0) * i) / n; return [r * Math.sin(t), r * Math.cos(t)]; });
  const plate = [...arc(SCALE_OUT, -SCALE_SPAN, SCALE_SPAN, 40), [SCALE_IN * Math.sin(SCALE_SPAN), SCALE_IN * Math.cos(SCALE_SPAN)], [-SCALE_IN * Math.sin(SCALE_SPAN), SCALE_IN * Math.cos(SCALE_SPAN)]];
  out.push(S(G.prismOf(F, plate, PLATE_S[0], PLATE_S[1], P), { tone: "mid" }));
  const face = PLATE_S[0];
  const tick = (pct, len) => { const t = phiOf(pct); return k.segment(inPlane(F, face, [SCALE_OUT * Math.sin(t), SCALE_OUT * Math.cos(t)]), inPlane(F, face, [(SCALE_OUT - len) * Math.sin(t), (SCALE_OUT - len) * Math.cos(t)]), P); };
  let minor = "", major = "";
  for (let pct = -100; pct <= 100; pct += 5) {
    if (pct === 0) continue;
    if (pct % 25 === 0) major += tick(pct, 4.4); else minor += tick(pct, 2.2);
  }
  out.push(Ln(minor, { tone: "lo" }), Ln(major, { tone: "mid" }), Ln(tick(0, 6), { tone: "hi" }));
  // arco guía de las marcas, a ras del borde, y dos tornillos
  out.push(Ln(k.pathOf(arc(SCALE_OUT - 6.8, -SCALE_SPAN, SCALE_SPAN, 40).map((p) => at(inPlane(F, face, p)))), { tone: "faint" }));
  out.push(D([[-5, SCALE_IN + 3], [5, SCALE_IN + 3]].map((p) => at(inPlane(F, face, p))), { size: 0.45 }));
  return out.join("");
}

function pinAndNut() {
  const F = G.frameAlong([PIVOT[0], 0, PIVOT[2]], [0, 1, 0]);
  return S(G.disc(7, 8.4, 2.8, F, P), { tone: "mid" }) + S(G.disc(8.4, 9.2, 1.6, F, P), { tone: "hi" });
}

/* Platillo, pesas y varilla trasera: van detrás del brazo. Se dibujan en reposo y se mueven con translateAlong. */
function panLow(side) {
  const x = SIDES[side];
  const out = [];
  out.push(S(k.cylinder(x, 0, 5, PAN_Z - BOSS_H, BOSS_H, P, 28), { tone: "mid" }));
  out.push(S(k.cylinder(x, 0, PAN_R, PAN_Z, 2.2, P, 48, 0.6), { tone: "mid" }));
  out.push(Ln(k.ring(x, 0, PAN_R - 2.4, PAN_Z + 2.2, P, 56), { tone: "faint" }));
  const top = PAN_Z + 2.2;
  out.push(S(k.cylinder(x, -ROD_Y, 1.8, top, 1.2, P, 16), { tone: "mid" }));
  out.push(S(k.cylinder(x, -ROD_Y, 0.85, top + 1.2, PIVOT[2] + KNIFE_V - top - 1.2, P, 14), { tone: "mid", crease: "none" }));
  out.push(S(k.cylinder(x, ROD_Y, 1.8, top, 1.2, P, 16), { tone: "mid" }));
  out.push(weight(side === "ejecutado" ? x - SLOT : x, top, H_CONTRACTUAL));
  return out.join("");
}

/* Pesa de cuerpo cilíndrico con cuello y perilla, apoyada en z. */
function weight(x, z, h, className) {
  const o = { tone: "hi", crease: "lo", className };
  return (
    S(k.cylinder(x, 0, WEIGHT_R, z, h, P, 36, 0.6), { ...o, inner: Ln(k.sideArc(x, 0, WEIGHT_R, z + 1.6, P, 32), { tone: "faint" }) }) +
    S(k.cylinder(x, 0, 2.2, z + h, 1.8, P, 20), o) +
    S(k.cylinder(x, 0, 3.6, z + h + 1.8, 2.4, P, 28, 0.5), o)
  );
}

/* La pesa del metrado adicional, en el hueco del platillo del ejecutado. Se mueve con su platillo y además cae al llegar. */
export const DROP = 30;
export function excesoSvg(exceso) {
  return weight(SIDES.ejecutado + SLOT, PAN_Z + 2.2, alturaDe(exceso), "w-exceso");
}

/* Varilla delantera y travesaño que apoya sobre la cuchilla: van delante del brazo. */
function panHigh(side) {
  const x = SIDES[side];
  const top = PAN_Z + 2.2;
  const knifeZ = PIVOT[2] + KNIFE_V;
  const bar = { x: x - 2, y: -ROD_Y - 1.6, w: 4, d: ROD_Y * 2 + 3.2, r: 1 };
  return (
    S(k.cylinder(x, ROD_Y, 0.85, top + 1.2, knifeZ - top - 1.2, P, 14), { tone: "mid", crease: "none" }) +
    S(k.slabOf(bar, knifeZ, 2.6, P, 3, 0.4), { tone: "mid" }) +
    D([at([x, -ROD_Y, knifeZ + 2.6]), at([x, ROD_Y, knifeZ + 2.6])], { size: 0.45 })
  );
}

/* ---------- piezas móviles, recalculadas cada cuadro ---------- */

const BEAM = [[-L - 3, 1.8], [-L - 3, -1.2], [0, -5.2], [L + 3, -1.2], [L + 3, 1.8], [0, 6]];
export function beamSvg(phi) {
  const ring = BEAM.map((p) => turn(p, phi));
  const paths = G.prismOf(BEAM_F, ring, -3, 3, P);
  const ends = [L, -L].map((u) => at(inPlane(BEAM_F, -3, turn([u, 0.3], phi))));
  return S(paths, { tone: "mid" }) + D(ends, { size: 0.5 });
}

const NEEDLE = [[-1, 5.6], [1, 5.6], [0.3, SCALE_OUT - 1.4], [-0.3, SCALE_OUT - 1.4]];
const NEEDLE_FOOT = [[-2.2, 4.4], [2.2, 4.4], [1.6, 8.6], [-1.6, 8.6]];
export function needleSvg(phi) {
  return S(G.prismOf(BEAM_F, NEEDLE_FOOT.map((p) => turn(p, phi)), -1.4, 1.4, P), { tone: "mid" }) + S(G.prismOf(BEAM_F, NEEDLE.map((p) => turn(p, phi)), -0.5, 0.5, P), { tone: "hi", lit: true });
}

export function padSvg(side, top) {
  const x = SIDES[side];
  return S(k.cylinder(x, 0, 2.6, SLEEVE_H, top - 1.4 - SLEEVE_H, P, 18), { tone: "mid", crease: "none" }) + S(k.cylinder(x, 0, 4.2, top - 1.4, 1.4, P, 24, 0.4), { tone: "mid" });
}

/* Marca de la perilla de traba: gira 120° entre trabada (0) y suelta (1). */
export function knobMarkSvg(share) {
  const F = G.frameAlong([KNOB[0], KNOB[1], -PLATE_H / 2], [0, 1, 0]);
  const a = -Math.PI / 2 + share * ((2 * Math.PI) / 3);
  return Ln(k.pathOf([G.pointOf(F, 4.6, 0.6, a), G.pointOf(F, 4.6, 2.4, a)].map(at)), { tone: "hi" });
}

/* Ángulo máximo que permiten los pasadores de traba a una altura dada. */
export function padLimit(top) {
  return Math.asin(Math.max(0, Math.min(1, (PAD_UP - top) / L)));
}

/* ---------- figura completa en reposo ---------- */

export function figureBody(phi, padTop) {
  const live = (part, inner, offset) => `<g data-part="${part}"${offset ? ` transform="${k.translateAlong(P, offset)}"` : ""}>${inner}</g>`;
  return [
    base(),
    live("knob", knobMarkSvg(padTop === PAD_UP ? 0 : 1)),
    sleeve(SIDES.ejecutado), sleeve(SIDES.contractual),
    live("pad-ejecutado", padSvg("ejecutado", padTop)),
    live("pad-contractual", padSvg("contractual", padTop)),
    live("low-contractual", panLow("contractual"), hangOffset("contractual", phi)),
    column(),
    cheek(-8, -4),
    scale(),
    live("low-ejecutado", panLow("ejecutado") + live("exceso", ""), hangOffset("ejecutado", phi)),
    live("beam", beamSvg(phi)),
    live("needle", needleSvg(phi)),
    cheek(4, 8),
    pinAndNut(),
    live("high-contractual", panHigh("contractual"), hangOffset("contractual", phi)),
    live("high-ejecutado", panHigh("ejecutado"), hangOffset("ejecutado", phi)),
  ];
}
