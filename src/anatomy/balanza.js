/* Balanza de Presupuestos: anima la figura generada. En reposo marca la lectura del modelo;
   al pasar el cursor (o enfocar la tarjeta) se traba, se nivela y se suelta, y el fiel sigue
   un resorte amortiguado hasta asentarse. La animación la dispara quien mira, así que corre
   también con movimiento reducido; no hay ningún bucle automático. */
import "./kit/iso.css";
import "./balanza.css";
import { translateAlong } from "./kit/iso-kit.mjs";
import SVG from "./balanza.gen.js";
import { P, PAD_UP, PAD_DOWN, beamSvg, needleSvg, padSvg, knobMarkSvg, hangOffset, padLimit } from "./balanza.geo.mjs";
import { PHI_TARGET, lectura } from "./balanza.model.mjs";

const STIFF = 30, DAMP = 5;            // ω₀ ≈ 5.5 rad/s, ζ ≈ 0.45: un vaivén y se asienta
const LOCK = 1.1;                      // segundos trabada antes de soltar

export function mount(stage, readout, card) {
  stage.innerHTML = SVG;
  const svg = stage.querySelector("svg");
  const part = (name) => svg.querySelector(`[data-part="${name}"]`);
  const beam = part("beam"), needle = part("needle"), knob = part("knob");
  const pads = { ejecutado: part("pad-ejecutado"), contractual: part("pad-contractual") };
  const hang = ["ejecutado", "contractual"].map((side) => [side, part("low-" + side), part("high-" + side)]);

  let phi = PHI_TARGET, rate = 0, pad = PAD_DOWN;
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
    const text = lectura(phi);
    if (readout.textContent !== text) readout.textContent = text;
  }

  function tick(now) {
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    if (phase === "lock" && (clock += dt) > LOCK) phase = "release";
    const padTarget = phase === "lock" ? PAD_UP : PAD_DOWN;
    pad += (padTarget - pad) * (1 - Math.exp(-dt / 0.22));
    if (Math.abs(padTarget - pad) < 0.01) pad = padTarget;
    for (let i = 0; i < 4; i++) {
      rate += (-(phi - PHI_TARGET) * STIFF - rate * DAMP) * (dt / 4);
      phi += rate * (dt / 4);
      const limit = padLimit(pad);
      if (phi > limit) { phi = limit; rate = Math.min(rate, 0); }
    }
    if (phase === "release" && pad === PAD_DOWN && Math.abs(phi - PHI_TARGET) < 1e-4 && Math.abs(rate) < 1e-4) {
      phi = PHI_TARGET; rate = 0; phase = "rest";
    }
    draw();
    frame = visible && phase !== "rest" ? requestAnimationFrame(tick) : 0;
  }

  const run = () => { if (!frame && visible && phase !== "rest") { last = 0; frame = requestAnimationFrame(tick); } };
  const play = () => { if (phase === "rest") { phase = "lock"; clock = 0; } run(); };
  card.addEventListener("pointerenter", play);
  card.addEventListener("focus", play);
  new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "80px 0px" }).observe(stage);
  draw();
}
