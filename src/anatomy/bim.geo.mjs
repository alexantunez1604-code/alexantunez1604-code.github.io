/* Geometría de la figura BIM: la unión podio de concreto + acero + pilar doble de madera del
   Módulo 1B de Gocta, con las piezas y medidas que extrae tools/anatomy/bim/extract.mjs del modelo (src/anatomy/union.data.js).
   Mundo: 1 unidad = 4 mm; x a lo largo de la unión, y en profundidad, z hacia arriba.
   El despiece se describe con share (0 armada, 1 despiezada) y se redibuja ordenando por profundidad. */
import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";
import U from "./union.data.js";

export const WIDTH = 300;
export const HEIGHT = 380;
export const AZIMUTH = 58;
const MM = 4;
const box = (b) => ({ x: b.x.map((v) => v / MM), y: b.y.map((v) => v / MM), z: b.z.map((v) => v / MM) });

const PODIO = box(U.podio), PLANCHA = box(U.plancha), RELLENO = box(U.relleno);
const PILARES = U.pilares.map(box), CARTELAS = U.cartela.map(box), ANCLAJES = U.anclaje.map(box), PERNOS = U.perno.map(box);

/* desplazamientos del despiece, en mm, por etapas: sube el conjunto superior, salen plancha y anclajes,
   se abren pilares y cartelas y el relleno sale al frente; los pernos quedan en su sitio */
const LIFT = 400 / MM, PLATE_UP = 330 / MM, ANCHOR_UP = 260 / MM;
const OUT_PILAR = 220 / MM, OUT_CARTELA = 130 / MM, OUT_RELLENO = 280 / MM;
const stage = (s, a, b) => { const t = Math.min(1, Math.max(0, (s - a) / (b - a))); return t * t * (3 - 2 * t); };
const moves = (s) => {
  const up = stage(s, 0, 0.35) * LIFT, apart = stage(s, 0.45, 0.9);
  return {
    plancha: [0, 0, stage(s, 0.25, 0.55) * PLATE_UP],
    anclaje: [0, 0, stage(s, 0.35, 0.65) * ANCHOR_UP],
    pilar: (i) => [(i ? 1 : -1) * apart * OUT_PILAR, 0, up],
    cartela: (i) => [(i ? 1 : -1) * apart * OUT_CARTELA, 0, up],
    relleno: [0, apart * OUT_RELLENO, up],
    perno: [0, 0, up],
  };
};
const shift = (b, [dx, dy, dz]) => ({ x: [b.x[0] + dx, b.x[1] + dx], y: [b.y[0] + dy, b.y[1] + dy], z: [b.z[0] + dz, b.z[1] + dz] });
const at3 = (b) => [(b.x[0] + b.x[1]) / 2, (b.y[0] + b.y[1]) / 2, (b.z[0] + b.z[1]) / 2];

const EXT = shift({ x: [-345 / MM, 345 / MM], y: [-120 / MM, (100 + 280) / MM], z: [-310 / MM, (500 + 400) / MM] }, [0, 0, 0]);
export const P = k.fitProjection(
  [[EXT.x[0], EXT.y[0], EXT.z[0]], [EXT.x[1], EXT.y[1], EXT.z[1]], [EXT.x[0], EXT.y[1], EXT.z[0]], [EXT.x[1], EXT.y[0], EXT.z[1]], [EXT.x[0], EXT.y[0], EXT.z[1]], [EXT.x[1], EXT.y[1], EXT.z[0]]],
  WIDTH,
  HEIGHT,
  { pad: 8, azimuth: AZIMUTH },
);

const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const plan = (b, r = 0.3) => ({ x: b.x[0], y: b.y[0], w: b.x[1] - b.x[0], d: b.y[1] - b.y[0], r });
const STEEL = { tone: "hi", crease: "lo", className: "w-exceso" };

function podio() {
  const p = plan(PODIO, 0.6), h = PODIO.z[1] - PODIO.z[0];
  return `<path class="iso-halo" d="${k.haloOf(k.insetPlan(p, -2), PODIO.z[0], h, P)}"/>` + S(k.slabOf(p, PODIO.z[0], h, P, 3, 0.8), { tone: "mid", inner: Ln(k.sideSeam(p, PODIO.z[0] + h * 0.35, P, 3), { tone: "faint" }) });
}
/* madera: veta en la cara frontal, de canto a canto */
function madera(b) {
  const p = plan(b), h = b.z[1] - b.z[0], y = b.y[1];
  const n = Math.max(2, Math.round((b.x[1] - b.x[0]) / 6));
  let grain = "";
  for (let i = 1; i < n; i++) { const x = b.x[0] + ((b.x[1] - b.x[0]) * i) / n; grain += k.segment([x, y, b.z[0]], [x + (i % 2 ? 0.6 : -0.5), y, b.z[1]], P); }
  return S(k.slabOf(p, b.z[0], h, P, 2, 0.4), { tone: "hi", crease: "faint", inner: Ln(grain, { tone: "faint" }) });
}
const plancha = (b) => S(k.slabOf(plan(b, 0.4), b.z[0], b.z[1] - b.z[0], P, 2, 0.3), STEEL);
const cartela = (b) => S(k.slabOf(plan(b, 0.1), b.z[0], b.z[1] - b.z[0], P, 1), STEEL);
const varilla = (x, y, r, z0, z1) => S(k.cylinder(x, y, r, z0, z1 - z0, P, 14), { ...STEEL, crease: "none" });
const pernoSeg = (b, x0, x1) => { const r = (b.z[1] - b.z[0]) / 2, c = at3(b); return S(G.disc(x0, x1, r, G.frameAlong([0, c[1], c[2]], [1, 0, 0]), P, { steps: 14 }), { ...STEEL, crease: "none" }); };

/* tramos visibles de una barra a lo largo de un eje, quitando lo que ocupan otras piezas */
function visibleSpans([a, b], blocks) {
  let spans = [[a, b]];
  for (const [lo, hi] of blocks) spans = spans.flatMap(([s0, s1]) => (hi <= s0 || lo >= s1 ? [[s0, s1]] : [[s0, Math.max(s0, lo)], [Math.min(s1, hi), s1]]).filter(([u, v]) => v - u > 0.15));
  return spans;
}
const crosses = (b, o, axes) => axes.every((ax) => b[ax][0] < o[ax][1] && b[ax][1] > o[ax][0]);

export function bodyAt(s) {
  const m = moves(s);
  const items = [];
  const put = (center, svg) => items.push({ key: k.depthOf(center, P), svg });
  const pilares = PILARES.map((b, i) => shift(b, m.pilar(i)));
  const cartelas = CARTELAS.map((b, i) => shift(b, m.cartela(i)));
  const relleno = shift(RELLENO, m.relleno);
  const placa = shift(PLANCHA, m.plancha);

  pilares.forEach((b) => put(at3(b), madera(b)));
  put(at3(relleno), madera(relleno));
  put(at3(placa), plancha(placa));
  // cartelas: solo lo que queda fuera del pilar que las aloja
  cartelas.forEach((b) => {
    const spans = visibleSpans(b.x, pilares.filter((p) => crosses(b, p, ["y", "z"])).map((p) => p.x));
    spans.forEach(([x0, x1]) => { const c = { ...b, x: [x0, x1] }; put(at3(c), cartela(c)); });
  });
  // pernos: tramos fuera de pilares, cartelas y relleno
  PERNOS.map((b) => shift(b, m.perno)).forEach((b) => {
    const blocks = [...pilares, ...cartelas, relleno].filter((o) => crosses(b, o, ["y", "z"])).map((o) => o.x);
    visibleSpans(b.x, blocks).forEach(([x0, x1]) => put([(x0 + x1) / 2, at3(b)[1], at3(b)[2]], pernoSeg(b, x0, x1)));
  });
  // anclajes: lo que sale del podio, partido por la plancha que atraviesan
  ANCLAJES.map((b) => shift(b, m.anclaje)).forEach((b) => {
    const r = (b.x[1] - b.x[0]) / 2, [cx, cy] = at3(b);
    const blocks = [[PODIO.z[0], PODIO.z[1]], crosses(b, placa, ["x", "y"]) ? placa.z : [1e9, 1e9]];
    visibleSpans(b.z, blocks).forEach(([z0, z1]) => put([cx, cy, (z0 + z1) / 2], varilla(cx, cy, r, z0, z1)));
  });
  items.sort((a, b) => a.key - b.key);
  return podio() + items.map((i) => i.svg).join("");
}
