/* Geometría de la figura BIM: una maqueta desmontable. Seis bandejas, una por nivel del modelo,
   corren por cuatro columnas guía; cada una lleva sus muros y la última es la cubierta.
   Mundo en unidades de ~1 px: x e y en el suelo, z hacia arriba. */
import * as k from "./kit/iso-kit.mjs";
import { NIVELES, TRAY_T, WALL_H, CLOSED, OPEN } from "./bim.model.mjs";

export const WIDTH = 300;
export const HEIGHT = 360;
export const AZIMUTH = 45;
export const ELEVATION = 16;          // baja: entre bandejas abiertas se ven los muros de cada nivel, como un corte

const PLATE = { x: -62, y: -46, w: 124, d: 92, r: 5 };
const PLATE_H = 7;
const FOOT_H = 6;
const TRAY = { x: -52, y: -36, w: 104, d: 72, r: 3 };
const POSTS = [[-46, -30], [46, -30], [-46, 30], [46, 30]];
const BACK = (p) => p[0] < 0 && p[1] < 0;      // la columna del fondo va detrás de los muros
const POST_R = 2, Z0 = 4;
export const TOP = Z0 + (NIVELES - 1) * OPEN + TRAY_T + 12;

export const zClosed = (i) => Z0 + i * CLOSED;
export const zOpen = (i) => Z0 + i * OPEN;

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0), ...k.boxCorners(TRAY, 0, TOP + 2)],
  WIDTH,
  HEIGHT,
  { pad: 10, azimuth: AZIMUTH, elevation: ELEVATION },
);

const at = (point) => k.iso(point, P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const byDepth = (points) => [...points].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));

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
  // placa de identificación al frente
  const label = { x: 18, y: 36, w: 30, d: 6, r: 1 };
  out.push(S(k.slabOf(label, 0, 0.8, P, 3), { tone: "lo", crease: "none" }));
  [[21, 38.2, 22], [21, 40.4, 15]].forEach(([x, y, w]) => out.push(Ln(k.lineOnTop([x + w, y], [x, y], 0.8, P), { tone: "lo", free: true })));
  // collarines al pie de cada columna
  for (const [x, y] of byDepth(POSTS)) out.push(S(k.cylinder(x, y, 3.6, 0, Z0, P, 24, 0.4), { tone: "mid" }));
  return out.join("");
}

/* Muros de un nivel (planta ilustrativa): perímetro con vanos y un tabique que cambia por nivel. */
function wallsOf(i) {
  const w = [
    { x: -40, y: -26, w: 80, d: 2 },
    { x: -40, y: 24, w: 32, d: 2 }, { x: 8, y: 24, w: 32, d: 2 },
    { x: -42, y: -26, w: 2, d: 52 },
    { x: 40, y: -26, w: 2, d: 20 }, { x: 40, y: 6, w: 2, d: 20 },
    i % 2 ? { x: -40, y: -2, w: 26, d: 2 } : { x: -8, y: -24, w: 2, d: 28 },
    i % 3 === 1 ? { x: 14, y: -24, w: 2, d: 18 } : { x: 14, y: 4, w: 26, d: 2 },
  ];
  return w.map((p) => ({ ...p, r: 0.3 }));
}

export function traySvg(i) {
  const roof = i === NIVELES - 1;
  const slab = S(k.slabOf(TRAY, 0, TRAY_T, P, 4, 0.6), { tone: "mid", inner: Ln(k.sideSeam(TRAY, TRAY_T / 2, P, 4), { tone: "faint" }) });
  const collars = byDepth(POSTS).map(([x, y]) => Ln(k.ring(x, y, 3.2, TRAY_T, P, 20), { tone: "lo" })).join("");
  let content = "";
  if (roof) {
    // cubierta: losa con pretil y dos lucernarios
    content += Ln(k.planOutline(k.insetPlan(TRAY, 8), TRAY_T, P, 4), { tone: "lo" });
    for (const plan of byDepth([[-20, -8], [14, 6]]).map(([x, y]) => ({ x, y, w: 14, d: 10, r: 1 }))) {
      content += S(k.slabOf(plan, TRAY_T, 3, P, 3, 0.4), { tone: "hi", crease: "lo" }) + Ln(k.planOutline(k.insetPlan(plan, 2), TRAY_T + 3, P, 3), { tone: "faint" });
    }
  } else {
    const walls = wallsOf(i).sort((a, b) => k.depthOf([a.x + a.w / 2, a.y + a.d / 2, 0], P) - k.depthOf([b.x + b.w / 2, b.y + b.d / 2, 0], P));
    content += Ln(k.planOutline(k.insetPlan(TRAY, 6), TRAY_T, P, 4), { tone: "faint" });
    content += walls.map((p) => S(k.slabOf(p, TRAY_T, WALL_H, P, 2), { tone: "hi", crease: "lo" })).join("");
  }
  return { slab: slab + collars, content };
}

/* Tramos de columna entre dos alturas, separados en la del fondo y las demás. */
export function postsSvg(z0, z1, back) {
  if (z1 - z0 < 0.05) return "";
  return byDepth(POSTS.filter((p) => BACK(p) === back)).map(([x, y]) => S(k.cylinder(x, y, POST_R, z0, z1 - z0, P, 18), { tone: "mid", crease: "none" })).join("");
}
export function capsSvg(z) {
  return byDepth(POSTS).map(([x, y]) => S(k.cylinder(x, y, 2.8, z, 2.2, P, 20, 0.4), { tone: "mid" })).join("");
}

/* Orden: base; por cada nivel, su bandeja, el tramo trasero de columna hasta el siguiente nivel,
   sus muros y los tramos delanteros; arriba, el remate de las columnas. */
export function figureBody(zs) {
  const out = [base()];
  for (let i = 0; i < NIVELES; i++) {
    const t = traySvg(i);
    const from = zs[i] + TRAY_T, to = i + 1 < NIVELES ? zs[i + 1] : TOP;
    const move = k.translateAlong(P, [0, 0, zs[i]]);
    if (i === 0) out.push(`<g data-part="post-b-${-1}">${postsSvg(Z0, zs[0], true)}</g><g data-part="post-f-${-1}">${postsSvg(Z0, zs[0], false)}</g>`);
    out.push(`<g data-part="slab-${i}" transform="${move}">${t.slab}</g>`);
    out.push(`<g data-part="post-b-${i}">${postsSvg(from, to, true)}</g>`);
    out.push(`<g data-part="content-${i}" transform="${move}">${t.content}</g>`);
    out.push(`<g data-part="post-f-${i}">${postsSvg(from, to, false)}</g>`);
  }
  out.push(capsSvg(TOP));
  return out;
}
