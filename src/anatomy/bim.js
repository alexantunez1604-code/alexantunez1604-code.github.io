/* Figura BIM: en reposo la maqueta está abierta, un nivel por bandeja. Al pasar el cursor (o enfocar
   la tarjeta, o en pantallas táctiles al quedar a la vista) se cierra en un solo modelo, se sostiene
   y vuelve a abrirse nivel por nivel por las columnas guía. No hay ningún bucle automático. */
import "./kit/iso.css";
import "./bim.css";
import { translateAlong } from "./kit/iso-kit.mjs";
import SVG from "./bim.gen.js";
import { P, TOP, zClosed, zOpen, postsSvg } from "./bim.geo.mjs";
import { MODELO, NIVELES, TRAY_T, miles } from "./bim.model.mjs";

const STEPS = { close: 1.3, hold: 0.9, open: 1.5 };
const NEXT = { close: "hold", hold: "open", open: "rest" };
const STAGGER = 0.08, RUN = 0.9;
const SAYS = {
  close: `${MODELO.proj} ${MODELO.title.replace("Módulo ", "")}: un modelo`,
  hold: `${MODELO.proj} ${MODELO.title.replace("Módulo ", "")}: un modelo`,
  open: `${NIVELES} niveles · ${miles(MODELO.n)} elementos`,
};
const smooth = (t) => t * t * (3 - 2 * t);

export function mount(stage, card, caption) {
  stage.innerHTML = SVG;
  const svg = stage.querySelector("svg");
  const part = (name) => svg.querySelector(`[data-part="${name}"]`);
  const trays = [...Array(NIVELES)].map((_, i) => [part("slab-" + i), part("content-" + i)]);
  const posts = [...Array(NIVELES + 1)].map((_, j) => [part("post-b-" + (j - 1)), part("post-f-" + (j - 1))]);
  const resting = caption ? caption.textContent : "";
  let said = resting, swap = 0;
  const say = (text) => {
    if (!caption || text === said) return;
    said = text;
    caption.classList.add("swap");
    clearTimeout(swap);
    swap = setTimeout(() => { caption.textContent = text; caption.classList.remove("swap"); }, 180);
  };

  let open = 1, phase = "rest", clock = 0, last = 0, frame = 0, visible = false;
  const zs = () => [...Array(NIVELES)].map((_, i) => {
    // al abrir sale primero la cubierta; al cerrar, primero el nivel más bajo
    const delay = phase === "close" ? i * STAGGER : (NIVELES - 1 - i) * STAGGER;
    const share = phase === "open" ? smooth(Math.min(1, Math.max(0, (clock - delay) / RUN)))
      : phase === "close" ? 1 - smooth(Math.min(1, Math.max(0, (clock - delay) / RUN))) : open;
    return zClosed(i) + (zOpen(i) - zClosed(i)) * share;
  });

  function draw() {
    const z = zs();
    trays.forEach(([slab, content], i) => { const t = translateAlong(P, [0, 0, z[i]]); slab.setAttribute("transform", t); content.setAttribute("transform", t); });
    posts.forEach(([back, front], j) => {
      const from = j === 0 ? 4 : z[j - 1] + TRAY_T, to = j < NIVELES ? z[j] : TOP;
      back.innerHTML = postsSvg(from, to, true);
      front.innerHTML = postsSvg(from, to, false);
    });
    say(SAYS[phase] || resting);
  }

  function tick(now) {
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    clock += dt;
    if (clock > STEPS[phase]) { open = phase === "open" ? 1 : 0; phase = NEXT[phase]; clock = 0; }
    draw();
    frame = visible && phase !== "rest" ? requestAnimationFrame(tick) : 0;
  }

  const run = () => { if (!frame && visible && phase !== "rest") { last = 0; frame = requestAnimationFrame(tick); } };
  const play = () => { if (phase === "rest") { phase = "close"; clock = 0; run(); } };
  card.addEventListener("pointerenter", play);
  card.addEventListener("focus", play);
  if (matchMedia("(hover: none)").matches) new IntersectionObserver((entries) => { if (entries[0].intersectionRatio >= 0.6) play(); }, { threshold: [0.6] }).observe(card);
  new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "80px 0px" }).observe(stage);
  draw();
}
