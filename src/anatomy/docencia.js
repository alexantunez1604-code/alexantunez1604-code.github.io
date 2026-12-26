/* Figura de Docencia: al pasar el cursor (o enfocar la tarjeta, o en pantallas táctiles al quedar a la
   vista) el proyector recorre las 7 diapositivas del curso: el carrusel gira a la siguiente y la pantalla
   suma la capa de esa sesión a la vivienda. Al terminar se apaga y queda la vivienda completa. */
import "./kit/iso.css";
import "./docencia.css";
import SVG from "./docencia.gen.js";
import { partsAt } from "./docencia.geo.mjs";
import { capas } from "./capas.js";
import { dice } from "./docencia.model.mjs";

const TURN = 0.38, HOLD = 0.75, EACH = TURN + HOLD;
const smooth = (t) => t * t * (3 - 2 * t);

export function mount(stage, card, caption, SESIONES) {
  stage.innerHTML = SVG;
  const pinta = capas(stage.querySelector('[data-part="aula"]'));
  const resting = caption ? caption.textContent : "";
  let said = resting, swap = 0;
  const say = (text) => {
    if (!caption || text === said) return;
    said = text;
    caption.classList.add("swap");
    clearTimeout(swap);
    swap = setTimeout(() => { caption.textContent = text; caption.classList.remove("swap"); }, 160);
  };

  let clock = -1, last = 0, frame = 0, visible = false, drawn = "";
  function draw() {
    const i = clock < 0 ? -1 : Math.floor(clock / EACH);
    let n = 0, turn = 0;
    if (i >= 0 && i < SESIONES.length) {
      const u = clock - i * EACH;
      n = i + 1;
      turn = i === 0 ? 0 : 1 - smooth(Math.min(1, u / TURN));
      say(dice(i, SESIONES));
    } else say(resting);
    const key = n + ":" + turn.toFixed(3);
    if (key !== drawn) { pinta(partsAt(n, turn)); drawn = key; }
  }
  function tick(now) {
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    clock += dt;
    if (clock >= EACH * SESIONES.length + 0.4) clock = -1;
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
