/* Figura de Obra: al pasar el cursor (o enfocar la tarjeta, o en pantallas táctiles al quedar a la vista)
   el nivel se inclina y se aploma hasta centrar la burbuja, y luego la galga recorre la junta inferior
   con su hoja de 1 mm. No hay ningún bucle automático. */
import "./kit/iso.css";
import "./obra.css";
import { translateAlong } from "./kit/iso-kit.mjs";
import SVG from "./obra.gen.js";
import { P, GAUGE_RANGE, levelSvg } from "./obra.geo.mjs";
import { TILT, TOLERANCIA_MM } from "./obra.model.mjs";

const STEPS = { lean: 0.6, plumb: 1.6, gauge: 2.4 };
const NEXT = { lean: "plumb", plumb: "gauge", gauge: "rest" };
const SAYS = { lean: "Verticalidad, con nivel", plumb: "Verticalidad, con nivel", gauge: `Juntas, con galga de ${TOLERANCIA_MM} mm` };
const smooth = (t) => t * t * (3 - 2 * t);

export function mount(stage, card, caption) {
  stage.innerHTML = SVG;
  const svg = stage.querySelector("svg");
  const level = svg.querySelector('[data-part="level"]'), gauge = svg.querySelector('[data-part="gauge"]');
  const resting = caption ? caption.textContent : "";
  let said = resting, swap = 0;
  const say = (text) => {
    if (!caption || text === said) return;
    said = text;
    caption.classList.add("swap");
    clearTimeout(swap);
    swap = setTimeout(() => { caption.textContent = text; caption.classList.remove("swap"); }, 180);
  };

  let theta = 0, gx = GAUGE_RANGE[0], from = gx, to = gx;
  let phase = "rest", clock = 0, last = 0, frame = 0, visible = false;

  function draw() {
    level.innerHTML = levelSvg(theta);
    gauge.setAttribute("transform", translateAlong(P, [gx, 0, 0]));
    say(SAYS[phase] || resting);
  }

  function tick(now) {
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    clock += dt;
    const t = Math.min(1, clock / STEPS[phase]);
    if (phase === "lean") theta = TILT * smooth(t);
    if (phase === "plumb") theta = TILT * Math.exp(-4 * t) * Math.cos(5 * t) * (1 - t);   // se aploma con un leve vaivén
    if (phase === "gauge") gx = from + (to - from) * smooth(t);
    if (t === 1) { phase = NEXT[phase]; clock = 0; if (phase === "plumb") theta = TILT; if (phase === "rest") { theta = 0; gx = to; } }
    draw();
    frame = visible && phase !== "rest" ? requestAnimationFrame(tick) : 0;
  }

  const run = () => { if (!frame && visible && phase !== "rest") { last = 0; frame = requestAnimationFrame(tick); } };
  const play = () => {
    if (phase !== "rest") return;
    from = gx; to = gx === GAUGE_RANGE[0] ? GAUGE_RANGE[1] : GAUGE_RANGE[0];
    phase = "lean"; clock = 0; run();
  };
  card.addEventListener("pointerenter", play);
  card.addEventListener("focus", play);
  if (matchMedia("(hover: none)").matches) new IntersectionObserver((entries) => { if (entries[0].intersectionRatio >= 0.6) play(); }, { threshold: [0.6] }).observe(card);
  new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "80px 0px" }).observe(stage);
  draw();
}
