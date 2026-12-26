/* Figura de Concursos: al pasar el cursor (o enfocar la tarjeta, o en pantallas táctiles al quedar
   a la vista) los cajones del planero se abren por turno, de arriba abajo, cada uno con su rótulo,
   y vuelven a cerrarse. No hay ningún bucle automático. */
import "./kit/iso.css";
import "./concursos.css";
import SVG from "./concursos.gen.js";
import { partsAt, viewAt } from "./concursos.geo.mjs";
import { capas } from "./capas.js";
import { CAJONES } from "./concursos.model.mjs";

const OPEN = 0.6, HOLD = 1.1, CLOSE = 0.45, EACH = OPEN + HOLD + CLOSE;
const smooth = (t) => t * t * (3 - 2 * t);

export function mount(stage, card, caption, L) {
  CAJONES.forEach((c, i) => Object.assign(c, L[i]));
  stage.innerHTML = SVG;
  const svg = stage.querySelector("svg"), pinta = capas(stage.querySelector('[data-part="planero"]'));
  const resting = caption ? caption.textContent : "";
  let said = resting, swap = 0;
  const say = (text) => {
    if (!caption || text === said) return;
    said = text;
    caption.classList.add("swap");
    clearTimeout(swap);
    swap = setTimeout(() => { caption.textContent = text; caption.classList.remove("swap"); }, 180);
  };

  let clock = -1, last = 0, frame = 0, visible = false;
  function draw() {
    const i = clock < 0 ? -1 : Math.floor(clock / EACH);
    const t = CAJONES.map(() => 0);
    if (i >= 0 && i < CAJONES.length) {
      const u = clock - i * EACH;
      t[i] = u < OPEN ? smooth(u / OPEN) : u < OPEN + HOLD ? 1 : 1 - smooth((u - OPEN - HOLD) / CLOSE);
      say(CAJONES[i].dice);
    } else say(resting);
    pinta(partsAt(t));
    svg.setAttribute("viewBox", viewAt(Math.max(...t)));
  }
  function tick(now) {
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    clock += dt;
    if (clock >= EACH * CAJONES.length) clock = -1;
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
