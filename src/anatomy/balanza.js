/* Balanza de Presupuestos: anima la figura generada. El fiel sigue un resorte amortiguado
   hacia la lectura del modelo; los pasadores de traba sostienen los platillos mientras está trabada. */
import "./kit/iso.css";
import "./balanza.css";
import { translateAlong } from "./kit/iso-kit.mjs";
import SVG from "./balanza.gen.js";
import { P, PAD_UP, PAD_DOWN, beamSvg, needleSvg, padSvg, knobMarkSvg, hangOffset, padLimit } from "./balanza.geo.mjs";
import { PHI_TARGET, lectura } from "./balanza.model.mjs";

const STIFF = 30, DAMP = 5;            // ω₀ ≈ 5.5 rad/s, ζ ≈ 0.45: un vaivén y se asienta
const TOUR = [["trabada", 1.8], ["suelta", 6.5]];

export function mount(stage, readout, card, { motion } = {}) {
  stage.innerHTML = SVG;
  const svg = stage.querySelector("svg");
  const part = (name) => svg.querySelector(`[data-part="${name}"]`);
  const beam = part("beam"), needle = part("needle"), knob = part("knob");
  const pads = { ejecutado: part("pad-ejecutado"), contractual: part("pad-contractual") };
  const hang = ["ejecutado", "contractual"].map((side) => [side, part("low-" + side), part("high-" + side)]);
  const still = motion ? { matches: false } : matchMedia("(prefers-reduced-motion: reduce)");

  let phi = PHI_TARGET, rate = 0, pad = PAD_DOWN;
  let held = false, clock = 0, step = 1, last = 0, frame = 0, visible = false;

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

  const locked = () => !held && TOUR[step][0] === "trabada";

  function tick(now) {
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    if (!held) {
      clock += dt;
      if (clock > TOUR[step][1]) { clock = 0; step = (step + 1) % TOUR.length; }
    }
    const padTarget = locked() ? PAD_UP : PAD_DOWN;
    pad += (padTarget - pad) * (1 - Math.exp(-dt / 0.22));
    if (Math.abs(padTarget - pad) < 0.01) pad = padTarget;
    for (let i = 0; i < 4; i++) {
      rate += (-(phi - PHI_TARGET) * STIFF - rate * DAMP) * (dt / 4);
      phi += rate * (dt / 4);
      const limit = padLimit(pad);
      if (phi > limit) { phi = limit; rate = Math.min(rate, 0); }
    }
    if (pad === PAD_DOWN && Math.abs(phi - PHI_TARGET) < 1e-4 && Math.abs(rate) < 1e-4) { phi = PHI_TARGET; rate = 0; }
    draw();
    const settled = held && pad === PAD_DOWN && phi === PHI_TARGET;
    frame = visible && !settled ? requestAnimationFrame(tick) : 0;
  }

  const run = () => { if (!frame && visible && !still.matches) { last = 0; frame = requestAnimationFrame(tick); } };
  const hold = (on) => { held = on; if (!on) { step = 1; clock = 0; } run(); };
  card.addEventListener("pointerenter", () => hold(true));
  card.addEventListener("pointerleave", () => hold(false));
  card.addEventListener("focus", () => hold(true));
  card.addEventListener("blur", () => hold(false));
  new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "80px 0px" }).observe(stage);
  draw();
}
