/* Figura BIM: la unión de Gocta 1B. Armada en reposo; al pasar el cursor (o enfocar la tarjeta)
   se despieza en etapas y se mantiene despiezada mientras el cursor siga encima; al salir se arma.
   En pantallas táctiles se despieza al quedar a la vista y se vuelve a armar sola. */
import "./kit/iso.css";
import "./bim.css";
import SVG from "./bim.gen.js";
import U from "./union.data.js";
import { piecesAt, fondo, moveOf, viewAt, PIEZAS } from "./bim.geo.mjs";
import { grupo } from "./capas.js";

const RUN = 2.2;                         // segundos de armada a despiezada
/* rótulos del despiece, con los nombres del plano CM-02 y las piezas de la geometría */
const SAYS = [
  [0.02, "Despiece de la unión CM-02"],
  [0.95, `Platina, ${U.cartela.length} alas, ${U.anclaje.length} anclajes, ${U.perno.length} pernos · ${PIEZAS.tornilleria} tuercas y arandelas`],
];

export function mount(stage, card, caption, _L, _enlaces, quieto) {
  stage.innerHTML = SVG;
  const svg = stage.querySelector("svg"), union = stage.querySelector('[data-part="union"]');
  const resting = caption ? caption.textContent : "";
  let said = resting, swap = 0;
  const say = (text) => {
    if (!caption || text === said) return;
    said = text;
    caption.classList.add("swap");
    clearTimeout(swap);
    swap = setTimeout(() => { caption.textContent = text; caption.classList.remove("swap"); }, 180);
  };

  /* cada pieza conserva su nodo: por cuadro se traslada, y solo se reordena si cambia quién tapa a quién */
  const nodes = new Map();
  let order = "", front = null;
  function pinta(s) {
    if (!front) { union.innerHTML = `<g>${fondo()}</g>`; front = union.appendChild(grupo()); }
    const pieces = piecesAt(s), seen = pieces.map((p) => p.id).join(" ");
    for (const { id, svg, move } of pieces) {
      let n = nodes.get(id);
      if (!n) nodes.set(id, (n = { g: grupo(), svg: "", move: "" }));
      if (n.svg !== svg) { n.g.innerHTML = svg; n.svg = svg; }
      const t = moveOf(move);
      if (n.move !== t) { n.g.setAttribute("transform", t); n.move = t; }
    }
    if (seen !== order) { front.replaceChildren(...pieces.map((p) => nodes.get(p.id).g)); order = seen; }
  }

  let share = 0, target = 0, last = 0, frame = 0, visible = false, drawn = 0;
  function draw() {
    if (share !== drawn) { pinta(share); svg.setAttribute("viewBox", viewAt(share)); drawn = share; }
    let text = resting;
    for (const [from, t] of SAYS) if (share >= from) text = t;
    say(text);
  }
  function tick(now) {
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    share = quieto ? target : share + Math.sign(target - share) * Math.min(Math.abs(target - share), dt / RUN);
    draw();
    frame = visible && share !== target ? requestAnimationFrame(tick) : 0;
  }
  const run = () => { if (!frame && visible && share !== target) { last = 0; frame = requestAnimationFrame(tick); } };
  const set = (t) => { target = t; run(); };
  card.addEventListener("pointerenter", () => set(1));
  card.addEventListener("pointerleave", () => set(0));
  card.addEventListener("focus", () => set(1));
  card.addEventListener("blur", () => set(0));
  if (!quieto && matchMedia("(hover: none)").matches) {
    let timer = 0;
    new IntersectionObserver((entries) => {
      if (entries[0].intersectionRatio < 0.6 || target === 1) return;
      set(1); clearTimeout(timer); timer = setTimeout(() => set(0), RUN * 1000 + 3500);
    }, { threshold: [0.6] }).observe(card);
  }
  new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "80px 0px" }).observe(stage);
}
