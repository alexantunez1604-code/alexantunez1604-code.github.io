/* Figura de Diseño: al pasar el cursor (o enfocar la tarjeta, o en pantallas táctiles al quedar a la
   vista) se borran las observaciones y el cabezal del tecnígrafo las vuelve a trazar sobre el croquis,
   una por formato, con su rótulo. En reposo quedan las tres marcas. */
import "./kit/iso.css";
import "./diseno.css";
import SVG from "./diseno.gen.js";
import { partsAt } from "./diseno.geo.mjs";
import { capas } from "./capas.js";
import { FORMATOS, dice } from "./diseno.model.mjs";

const PAUSE = 0.4, DRAW = 1.1, HOLD = 0.55, EACH = DRAW + HOLD;
const smooth = (t) => t * t * (3 - 2 * t);

export function mount(stage, card, caption) {
  stage.innerHTML = SVG;
  const pinta = capas(stage.querySelector('[data-part="tablero"]'));
  const resting = caption ? caption.textContent : "";
  let said = resting, swap = 0;
  const say = (text) => {
    if (!caption || text === said) return;
    said = text;
    caption.classList.add("swap");
    clearTimeout(swap);
    swap = setTimeout(() => { caption.textContent = text; caption.classList.remove("swap"); }, 160);
  };

  let clock = -1, last = 0, frame = 0, visible = false;
  function draw() {
    if (clock < 0) { pinta(partsAt()); say(resting); return; }
    const u = clock - PAUSE;
    if (u < 0) { pinta(partsAt(-1)); return; }
    const i = Math.floor(u / EACH), f = Math.min(1, (u - i * EACH) / DRAW);
    pinta(partsAt(i, smooth(f)));
    say(dice(Math.min(i, FORMATOS.length - 1)));
  }
  function tick(now) {
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    clock += dt;
    if (clock >= PAUSE + EACH * FORMATOS.length) clock = -1;
    draw();
    frame = visible && clock >= 0 ? requestAnimationFrame(tick) : 0;
  }
  const run = () => { if (!frame && visible && clock >= 0) { last = 0; frame = requestAnimationFrame(tick); } };
  const play = () => { if (clock < 0) { clock = 0; run(); } };
  card.addEventListener("pointerenter", play);
  card.addEventListener("focus", play);
  if (matchMedia("(hover: none)").matches) new IntersectionObserver((entries) => { if (entries[0].intersectionRatio >= 0.6) play(); }, { threshold: [0.6] }).observe(card);
  new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "80px 0px" }).observe(stage);
}
