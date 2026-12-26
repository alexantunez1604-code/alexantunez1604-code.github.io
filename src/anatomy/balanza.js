/* Balanza de Presupuestos: anima la figura generada. En reposo marca la lectura del modelo.
   Al pasar el cursor (o enfocar la tarjeta): se retira la pesa roja y la traba nivela el brazo;
   al soltarla, contractual y ejecutado quedan en equilibrio; cae la pesa roja del adicional y el fiel,
   con un resorte amortiguado, se asienta en la lectura. La animación la dispara quien mira,
   así que corre también con movimiento reducido; no hay ningún bucle automático. */
import "./kit/iso.css";
import "./balanza.css";
import { translateAlong } from "./kit/iso-kit.mjs";
import SVG from "./balanza.gen.js";
import { P, PAD_UP, PAD_DOWN, DROP, beamSvg, needleSvg, padSvg, knobMarkSvg, hangOffset, padLimit, excesoSvg } from "./balanza.geo.mjs";
import { phiOf } from "./balanza.model.mjs";

const STIFF = 30, DAMP = 5;            // ω₀ ≈ 5.5 rad/s, ζ ≈ 0.45: un vaivén y se asienta
/* Fases y su duración en segundos; "swing" dura hasta que el fiel se asienta. */
const STEPS = { lift: 1.0, equal: 1.3, drop: 0.55 };
const NEXT = { lift: "equal", equal: "drop", drop: "swing" };
const smooth = (t) => t * t * (3 - 2 * t);

export function mount(stage, card, caption, { exceso: cifra }) {
  /* Rótulo de cada fase; en reposo vuelve el texto de la tarjeta. La cifra grande no cambia: es el dato, no la lectura del fiel */
  const PHI_TARGET = phiOf(Number(cifra)), mas = `+${cifra} % de metrado adicional`;
  const SAYS = { lift: "Base contractual, antes del adicional", equal: "Base contractual, antes del adicional", drop: mas, swing: mas };
  const resting = caption ? caption.textContent : "";
  let said = resting, swap = 0;
  const say = (text) => {
    if (!caption || text === said) return;
    said = text;
    caption.classList.add("swap");
    clearTimeout(swap);
    swap = setTimeout(() => { caption.textContent = text; caption.classList.remove("swap"); }, 180);
  };
  stage.innerHTML = SVG;
  const svg = stage.querySelector("svg");
  const part = (name) => svg.querySelector(`[data-part="${name}"]`);
  const beam = part("beam"), needle = part("needle"), knob = part("knob"), exceso = part("exceso");
  const pads = { ejecutado: part("pad-ejecutado"), contractual: part("pad-contractual") };
  const hang = ["ejecutado", "contractual"].map((side) => [side, part("low-" + side), part("high-" + side)]);

  exceso.innerHTML = excesoSvg(Number(cifra));
  let phi = PHI_TARGET, rate = 0, pad = PAD_DOWN;
  let lift = 0, shown = 1;             // pesa roja: altura sobre el platillo (0..1 de DROP) y opacidad
  let phase = "rest", clock = 0, last = 0, frame = 0, visible = false;

  function draw() {
    beam.innerHTML = beamSvg(phi);
    needle.innerHTML = needleSvg(phi);
    for (const side in pads) pads[side].innerHTML = padSvg(side, pad);
    knob.innerHTML = knobMarkSvg((PAD_UP - pad) / (PAD_UP - PAD_DOWN));
    for (const [side, low, high] of hang) {
      const t = translateAlong(P, hangOffset(side, phi));
      low.setAttribute("transform", t);
      high.setAttribute("transform", t);
    }
    exceso.setAttribute("transform", translateAlong(P, [0, 0, lift * DROP]));
    exceso.setAttribute("opacity", shown.toFixed(3));
    say(SAYS[phase] || resting);
  }

  function tick(now) {
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    clock += dt;
    if (phase in STEPS && clock > STEPS[phase]) { phase = NEXT[phase]; clock = 0; }
    if (phase === "lift") { const s = smooth(Math.min(1, clock / 0.5)); lift = s; shown = 1 - s; }
    if (phase === "drop") { const t = Math.min(1, clock / STEPS.drop); lift = 1 - t * t; shown = Math.min(1, t / 0.4); }
    if (phase === "swing") { lift = 0; shown = 1; }

    const padTarget = phase === "lift" ? PAD_UP : PAD_DOWN;
    pad += (padTarget - pad) * (1 - Math.exp(-dt / 0.22));
    if (Math.abs(padTarget - pad) < 0.01) pad = padTarget;
    const target = phase === "swing" ? PHI_TARGET : 0;
    const damp = phase === "swing" ? DAMP : 2 * Math.sqrt(STIFF);   // mientras la traba nivela, sin vaivén
    for (let i = 0; i < 4; i++) {
      rate += (-(phi - target) * STIFF - rate * damp) * (dt / 4);
      phi += rate * (dt / 4);
      const limit = padLimit(pad);     // los pasadores sostienen ambos platillos
      if (phi > limit) { phi = limit; rate = Math.min(rate, 0); }
      if (phi < -limit) { phi = -limit; rate = Math.max(rate, 0); }
    }
    if (Math.abs(phi - target) < 1e-4 && Math.abs(rate) < 1e-4) { phi = target; rate = 0; if (phase === "swing") phase = "rest"; }
    draw();
    frame = visible && phase !== "rest" ? requestAnimationFrame(tick) : 0;
  }

  const run = () => { if (!frame && visible && phase !== "rest") { last = 0; frame = requestAnimationFrame(tick); } };
  const play = () => { if (phase === "rest") { phase = "lift"; clock = 0; } run(); };
  card.addEventListener("pointerenter", play);
  card.addEventListener("focus", play);
  // en pantallas táctiles no hay cursor: se dispara al quedar la tarjeta a la vista
  if (matchMedia("(hover: none)").matches) new IntersectionObserver((entries) => { if (entries[0].intersectionRatio >= 0.6) play(); }, { threshold: [0.6] }).observe(card);
  new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "80px 0px" }).observe(stage);
  draw();
}
