/* Geometría de la figura BIM: la unión CM-02 del Módulo 1B de Gocta (podio de concreto, platina PB-2,
   columnas de madera CM2-A y CM2-B). Las piezas y su posición salen del modelo (union.data.js, que
   extrae tools/anatomy/bim/extract.mjs); el plano CM-02 corrige lo que el modelo simplifica:
   alas visibles entre columnas (75 + 6 + 100 + 6 + 75), platina apoyada en el podio, podio biselado,
   varillas de 3/4" con arandela y doble tuerca, y pernos de 5/8" con cabeza, arandela y tuerca.
   Mundo: 1 unidad = 4 mm; x a lo largo de la unión, y en profundidad, z hacia arriba (en mm hasta pintar). */
import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";
import U from "./union.data.js";

export const WIDTH = 300;
export const HEIGHT = 340;
export const AZIMUTH = 35;          // como la vista 3D del plano CM-02: de frente la cara de los pernos
export const ELEVATION = 32;
const MM = 4;

/* ---------- piezas en mm ---------- */
const ALA = 5.6;                                          // espesor de ala que el modelo deja dentro de la columna
const PLATINA = U.plancha;
const TOP = PLATINA.z[0];                                 // la platina apoya en el podio (plano CM-02)
const PODIO = { ...U.podio, z: [U.podio.z[0], TOP] };
const CHAMFER = { x: PODIO.x[1] - PLATINA.x[1], z: 45 };   // bisel del podio en sus extremos
const CENTRO = U.relleno;                                 // CM2-B, 100 × 200
const COLUMNAS = U.pilares.map((b) => ({ ...b, x: b.x.map((v) => v + Math.sign(b.x[0] + b.x[1]) * ALA) }));   // CM2-A, 75 × 200
const ALAS = U.cartela;
const VARILLA_R = 19.05 / 2, PERNO_R = 15.88 / 2;          // 3/4" y 5/8"
const VARILLAS = U.anclaje.map((b) => ({ x: (b.x[0] + b.x[1]) / 2, y: (b.y[0] + b.y[1]) / 2, z: b.z }));
const PERNOS = U.perno.map((b) => ({ x: b.x, y: (b.y[0] + b.y[1]) / 2, z: (b.z[0] + b.z[1]) / 2 }));
const NUT34 = { af: 31.75, h: 18.6 }, NUT58 = { af: 26.99, h: 15.5 }, HEAD58 = { af: 23.8, h: 10 };
const WASH34 = { r: 20, h: 4 }, WASH58 = { r: 16, h: 4 };

/* ---------- despiece en etapas (mm) ---------- */
const stage = (s, a, b) => { const t = Math.min(1, Math.max(0, (s - a) / (b - a))); return t * t * (3 - 2 * t); };
/* vista explotada en orden de desmontaje: salen las tuercas de los pernos, los pernos se retiran por
   la cabeza, el conjunto de madera sube con pernos y tuercas alineados a sus agujeros y luego todo se
   abre en fila sobre el eje de los pernos (pernos, CM2-A, CM2-B, CM2-A, arandelas y tuercas).
   La platina con sus alas (PB-2) y los anclajes quedan en el podio; sus tuercas suben al final. */
const LIFT = 450, SPREAD = 240;
const moves = (s) => {
  const nut = stage(s, 0, 0.2), out = stage(s, 0.12, 0.38), lift = LIFT * stage(s, 0.38, 0.65), apart = SPREAD * stage(s, 0.6, 0.9);
  return {
    tuercaPerno: [120 * nut + apart, 0, lift],
    perno: [-320 * out - apart, 0, lift],
    columna: (side) => [side * apart, 0, lift],
    centro: [0, 0, lift],
    tuercaAnclaje: [0, 0, 55 * stage(s, 0.75, 0.95)],
    platina: [0, 0, 0],
    ala: () => [0, 0, 0],
  };
};
const shift = (b, [dx, dy, dz]) => ({ x: [b.x[0] + dx, b.x[1] + dx], y: [b.y[0] + dy, b.y[1] + dy], z: [b.z[0] + dz, b.z[1] + dz] });

/* ---------- cámara: encuadra la unión despiezada, no más ---------- */
const W = (p) => p.map((v) => v / MM);
const EXTENT = [[-720, -125, -310], [530, 125, 1100]];
const corners = [];
for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) corners.push(W([EXTENT[x][0], EXTENT[y][1], EXTENT[z][2]]));
export const P = k.fitProjection(corners, WIDTH, HEIGHT, { pad: 4, azimuth: AZIMUTH, elevation: ELEVATION });

/* encuadres: armada en reposo, despiezada al abrir; la figura pasa de uno a otro */
const frame = (lo, hi, pad) => {
  const pts = [];
  for (const x of [lo[0], hi[0]]) for (const y of [lo[1], hi[1]]) for (const z of [lo[2], hi[2]]) pts.push(k.iso(W([x, y, z]), P));
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) - Math.min(...xs) + 2 * pad, Math.max(...ys) - Math.min(...ys) + 2 * pad];
};
export const VIEW = { armada: frame([-235, -125, -310], [235, 125, 650], 6), despiezada: frame(EXTENT[0], EXTENT[1], 4) };
export const viewAt = (s) => { const t = s * s * (3 - 2 * s); return VIEW.armada.map((v, i) => v + (VIEW.despiezada[i] - v) * t).map((v) => v.toFixed(1)).join(" "); };

const at = (p) => k.iso(W(p), P);
const S = (paths, style) => k.solidSvg(paths, style);
const Ln = (d, style) => k.lineSvg(d, style);
const STEEL = { tone: "hi", crease: "lo", className: "w-exceso" };
const plan = (b, r = 0.3) => ({ x: b.x[0] / MM, y: b.y[0] / MM, w: (b.x[1] - b.x[0]) / MM, d: (b.y[1] - b.y[0]) / MM, r });
const slab = (b, style, steps = 2, bevel = 0.3) => S(k.slabOf(plan(b), b.z[0] / MM, (b.z[1] - b.z[0]) / MM, P, steps, bevel), style);
const hexRing = (cx, cy, af) => [...Array(6)].map((_, i) => { const a = (i / 6) * 2 * Math.PI + Math.PI / 6, r = af / Math.sqrt(3); return [(cx + r * Math.cos(a)) / MM, (cy + r * Math.sin(a)) / MM]; });
const hexAlongX = (x0, x1, y, z, af) => {
  const F = { o: W([0, y, z]), a: [1, 0, 0], u: [0, 1, 0], v: [0, 0, 1] };
  const poly = [...Array(6)].map((_, i) => { const a = (i / 6) * 2 * Math.PI, r = af / Math.sqrt(3) / MM; return [r * Math.cos(a), r * Math.sin(a)]; });
  return S(G.prismOf(F, poly, x0 / MM, x1 / MM, P), STEEL);
};
const discX = (x0, x1, y, z, r) => S(G.disc(x0 / MM, x1 / MM, r / MM, G.frameAlong(W([0, y, z]), [1, 0, 0]), P, { steps: 18 }), STEEL);

/* ---------- pieza fija: podio biselado con textura de concreto ---------- */
function podio() {
  const F = { o: [0, PODIO.y[1] / MM, 0], a: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] };
  const [x0, x1] = PODIO.x, [z0, z1] = PODIO.z;
  const poly = [[x0, z0], [x1, z0], [x1, z1 - CHAMFER.z], [x1 - CHAMFER.x, z1], [x0 + CHAMFER.x, z1], [x0, z1 - CHAMFER.z]].map(([x, z]) => [x / MM, z / MM]);
  const depth = (PODIO.y[1] - PODIO.y[0]) / MM;
  // puntos de concreto en la cara frontal, repartidos sin azar para que el SVG no cambie entre builds
  const dots = [];
  for (let i = 0; i < 46; i++) {
    const u = (0.5 + i * 0.7548777) % 1, v = (0.5 + i * 0.5698403) % 1;   // secuencia R2: reparto parejo en dos ejes
    const x = x0 + 14 + u * (x1 - x0 - 28), z = z0 + 12 + v * (z1 - CHAMFER.z - z0 - 24);
    dots.push([...at([x, PODIO.y[1], z]), 0.35 + (i % 3) * 0.15]);
  }
  return `<path class="iso-halo" d="${k.haloOf(plan(PODIO, 1), z0 / MM, 4, P)}"/>` + S(G.prismOf(F, poly, 0, depth, P), { tone: "mid" }) + k.dotsSvg(dots, { size: 0.42, tone: "lo" });
}

/* madera: veta a lo largo de las caras visibles y en la testa superior, siempre de canto a canto */
function madera(b) {
  const n = Math.max(2, Math.round((b.x[1] - b.x[0]) / 22));
  let grain = "";
  for (let i = 1; i < n; i++) { const x = b.x[0] + ((b.x[1] - b.x[0]) * i) / n; grain += k.segment(W([x, b.y[1], b.z[0]]), W([x + (i % 2 ? 2 : -2), b.y[1], b.z[1]]), P); }
  for (let i = 1; i < 5; i++) { const y = b.y[0] + ((b.y[1] - b.y[0]) * i) / 5; grain += k.segment(W([b.x[1], y, b.z[0]]), W([b.x[1], y + (i % 2 ? -2 : 2), b.z[1]]), P); }
  let testa = "";
  for (let i = 1; i < 6; i++) { const x = b.x[0] + ((b.x[1] - b.x[0]) * i) / 6; testa += k.lineOnTop(W([x, b.y[0]]), W([x, b.y[1]]), b.z[1] / MM, P); }
  return slab(b, { tone: "hi", crease: "faint", inner: Ln(grain, { tone: "faint" }) }, 2, 0.4) + Ln(testa, { tone: "lo" });
}

/* tramos visibles de una barra, quitando lo que ocupan otras piezas */
function spans([a, b], blocks) {
  let out = [[a, b]];
  for (const [lo, hi] of blocks) out = out.flatMap(([s0, s1]) => (hi <= s0 || lo >= s1 ? [[s0, s1]] : [[s0, Math.max(s0, lo)], [Math.min(s1, hi), s1]]).filter(([u, v]) => v - u > 0.6));
  return out;
}
const crosses = (y, z, r, o) => y + r > o.y[0] && y - r < o.y[1] && z + r > o.z[0] && z - r < o.z[1];

/* Orden de pintado exacto para piezas que son cajas alineadas: si dos piezas se superponen en pantalla,
   va delante la que queda más hacia el observador en el eje en que se separan (la cámara mira desde
   +x, +y y +z). Se ordena con un grafo de precedencias; el centro solo desempata. */
const EPS = 0.05;
function paint(items) {
  const scr = items.map(({ box: b }) => {
    const pts = [];
    for (const x of b.x) for (const y of b.y) for (const z of b.z) pts.push(at([x, y, z]));
    return [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))];
  });
  const depth = items.map(({ box: b }) => k.depthOf(W([(b.x[0] + b.x[1]) / 2, (b.y[0] + b.y[1]) / 2, (b.z[0] + b.z[1]) / 2]), P));
  const after = items.map(() => []), need = items.map(() => 0);
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const a = scr[i], c = scr[j];
    if (a[2] <= c[0] || c[2] <= a[0] || a[3] <= c[1] || c[3] <= a[1]) continue;
    // cada eje que separa las dos cajas vota; si los votos se contradicen, las piezas no se tapan
    // de verdad (solo se cruzan sus rectángulos en pantalla) y no se fija orden entre ellas
    const votes = new Set();
    for (const ax of ["x", "y", "z"]) {
      const A = items[i].box[ax], B = items[j].box[ax];
      if (A[1] <= B[0] + EPS) votes.add(-1);
      else if (B[1] <= A[0] + EPS) votes.add(1);
    }
    if (votes.size > 1) continue;
    const order = votes.size ? [...votes][0] : depth[i] <= depth[j] ? -1 : 1;
    const [back, front] = order < 0 ? [i, j] : [j, i];
    after[back].push(front); need[front]++;
  }
  const out = [], done = items.map(() => false), ready = items.map((_, i) => i).filter((i) => !need[i]);
  for (let left = items.length; left > 0; left--) {
    // un ciclo residual se rompe por la pieza más lejana, nunca mandándola al frente
    if (!ready.length) ready.push(items.map((_, i) => i).filter((i) => !done[i]).sort((a, b) => depth[a] - depth[b])[0]);
    ready.sort((a, b) => depth[a] - depth[b]);
    const i = ready.shift(); done[i] = true; out.push(items[i]);
    for (const j of after[i]) if (--need[j] === 0 && !done[j]) ready.push(j);
  }
  return out;
}

/* La proyección es ortográfica: mover una pieza en el espacio es moverla en pantalla. Cada pieza se
   dibuja una sola vez, en su sitio de armado, y el despiece solo la traslada. Las barras se redibujan
   únicamente cuando cambia el tramo que se ve. */
const ORIGEN = k.iso([0, 0, 0], P);
const enPantalla = (d) => { const p = k.iso(W(d), P); return [p[0] - ORIGEN[0], p[1] - ORIGEN[1]]; };
const dibujos = new Map();
function dibujo(id, make, sig = "") {
  const c = dibujos.get(id);
  if (c && c.sig === sig) return c.svg;
  const svg = make();
  dibujos.set(id, { sig, svg });
  return svg;
}
const QUIETA = [0, 0, 0];

/* piezas en orden de pintado: { id, svg, move: [dx, dy] en pantalla } */
export function piecesAt(s) {
  const m = moves(s);
  const items = [];
  const put = (id, box, d, make, sig) => items.push({ id, box, svg: dibujo(id, make, sig), move: d === QUIETA ? QUIETA : enPantalla(d) });
  const rod = (x, y, z, r) => ({ x, y: [y - r, y + r], z: [z - r, z + r] });

  const columnas = COLUMNAS.map((b) => shift(b, m.columna(Math.sign(b.x[0]))));
  const alas = ALAS.map((b) => shift(b, m.ala(Math.sign(b.x[0] + b.x[1]))));
  const centro = shift(CENTRO, m.centro);
  const platina = shift(PLATINA, m.platina);
  columnas.forEach((b, i) => put("columna" + i, b, m.columna(Math.sign(COLUMNAS[i].x[0])), () => madera(COLUMNAS[i])));
  put("centro", centro, m.centro, () => madera(CENTRO));
  put("platina", platina, m.platina, () => slab(PLATINA, STEEL, 2, 0.3));
  alas.forEach((b, i) => put("ala" + i, b, m.ala(Math.sign(ALAS[i].x[0] + ALAS[i].x[1])), () => slab(ALAS[i], STEEL, 1, 0)));

  // varillas de anclaje: embebidas en el podio; sobre él, partidas por la platina que atraviesan
  const tA = m.tuercaAnclaje;
  VARILLAS.forEach((v, j) => {
    const pierced = Math.abs(v.x) < platina.x[1] && Math.abs(v.y) < platina.y[1];
    spans([TOP, v.z[1]], pierced ? [platina.z] : []).forEach(([z0, z1], n) => put(`varilla${j}-${n}`, { x: [v.x - VARILLA_R, v.x + VARILLA_R], y: [v.y - VARILLA_R, v.y + VARILLA_R], z: [z0, z1] }, QUIETA, () => S(k.cylinder(v.x / MM, v.y / MM, VARILLA_R / MM, z0 / MM, (z1 - z0) / MM, P, 16), { ...STEEL, crease: "none" }), `${z0} ${z1}`));
    let z = PLATINA.z[1];                                // cota de armado; la caja lleva además el desplazamiento
    const box = (r, h) => ({ x: [v.x - r, v.x + r], y: [v.y - r, v.y + r], z: [z + tA[2], z + tA[2] + h] });
    { const z0 = z; put("arandela34-" + j, box(WASH34.r, WASH34.h), tA, () => S(k.cylinder(v.x / MM, v.y / MM, WASH34.r / MM, z0 / MM, WASH34.h / MM, P, 22), STEEL)); }
    z += WASH34.h;
    const half = NUT34.af / Math.sqrt(3);
    for (let n = 0; n < 2; n++, z += NUT34.h) { const z0 = z; put(`tuerca34-${j}-${n}`, box(half, NUT34.h), tA, () => S(k.extrude(hexRing(v.x, v.y, NUT34.af), z0 / MM, NUT34.h / MM, P), STEEL)); }
  });

  // pernos pasantes: cabeza a −x; arandela y tuerca a +x; vástago visible fuera de la madera y las alas
  PERNOS.forEach((p, j) => {
    const y = p.y, z = p.z + m.perno[2], dx = m.perno[0];
    const blocks = [...columnas, ...alas, centro].filter((o) => crosses(y, z, PERNO_R, o)).map((o) => o.x);
    const head = [COLUMNAS[0].x[0] - HEAD58.h + dx, COLUMNAS[0].x[0] + dx];
    spans([head[1], p.x[1] + dx], blocks).forEach(([x0, x1], n) => {
      const a = +(x0 - dx).toFixed(2), b = +(x1 - dx).toFixed(2);   // tramo medido sobre el propio perno
      put(`vastago${j}-${n}`, rod([x0, x1], y, z, PERNO_R), m.perno, () => discX(a, b, y, p.z, PERNO_R), `${a} ${b}`);
    });
    put("cabeza" + j, rod(head, y, z, HEAD58.af / Math.sqrt(3)), m.perno, () => hexAlongX(head[0] - dx, head[1] - dx, y, p.z, HEAD58.af));
    const x0 = COLUMNAS[1].x[1] + m.tuercaPerno[0];
    const xa = COLUMNAS[1].x[1], xb = xa + WASH58.h;     // cotas de armado
    put("arandela58-" + j, rod([x0, x0 + WASH58.h], y, z, WASH58.r), m.tuercaPerno, () => discX(xa, xb, y, p.z, WASH58.r));
    put("tuerca58-" + j, rod([x0 + WASH58.h, x0 + WASH58.h + NUT58.h], y, z, NUT58.af / Math.sqrt(3)), m.tuercaPerno, () => hexAlongX(xb, xb + NUT58.h, y, p.z, NUT58.af));
  });
  return paint(items);
}
export const fondo = () => podio();

export const moveOf = ([dx, dy]) => (dx || dy ? `translate(${dx.toFixed(2)} ${dy.toFixed(2)})` : "");
export function bodyAt(s) {
  return fondo() + piecesAt(s).map(({ svg, move }) => (moveOf(move) ? `<g transform="${moveOf(move)}">${svg}</g>` : svg)).join("");
}

/* piezas, para la leyenda y la narración */
export const PIEZAS = {
  acero: 1 + ALAS.length + VARILLAS.length + PERNOS.length,
  tornilleria: VARILLAS.length * 3 + PERNOS.length * 2,
  madera: COLUMNAS.length + 1,
};
