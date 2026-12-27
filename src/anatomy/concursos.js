/* Figura de Concursos: al pasar el cursor (o enfocar la tarjeta, o en pantallas táctiles al quedar
   a la vista) los cajones del planero se abren por turno, de arriba abajo, cada uno con su rótulo,
   y vuelven a cerrarse. Al señalar o enfocar uno de los enlaces de al lado se abre solo su cajón.
   No hay ningún bucle automático. */
import "./kit/iso.css";
import "./concursos.css";
import SVG from "./concursos.gen.js";
import { partsAt, viewAt } from "./concursos.geo.mjs";
import { capas } from "./capas.js";
import { CAJONES } from "./concursos.model.mjs";

const OPEN = 0.6, HOLD = 1.1, CLOSE = 0.45, EACH = OPEN + HOLD + CLOSE;
const smooth = (t) => t * t * (3 - 2 * t);

export function mount(stage, card, caption, L, enlaces = [], deUnaVez = false) {
  /* un documento por cajón, en el orden de la página; un cajón sin documento queda cerrado */
  CAJONES.forEach((c, i) => Object.assign(c, { laminas: 0, paginas: 0, dice: "" }, L[i]));
  const n = Math.min(L.length, CAJONES.length);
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

  /* a: apertura de cada cajón; fijo: el que pide un enlace. Uno se abre cuando los demás ya se cerraron */
  let clock = -1, last = 0, frame = 0, visible = false, fijo = -1;
  const a = CAJONES.map(() => 0);
  const pedido = () => { if (fijo >= 0) return fijo; const i = clock < 0 ? -1 : Math.floor(clock / EACH); return i >= 0 && clock - i * EACH < OPEN + HOLD ? i : -1; };
  function draw() {
    const i = fijo >= 0 ? fijo : clock < 0 ? -1 : Math.floor(clock / EACH);
    say(i >= 0 && i < n ? CAJONES[i].dice : resting);
    const t = a.map(smooth);
    pinta(partsAt(t));
    svg.setAttribute("viewBox", viewAt(Math.max(...t)));
  }
  function tick(now) {
    const dt = deUnaVez ? 10 : last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    if (clock >= 0 && fijo < 0) clock += dt;
    if (clock >= EACH * n) clock = -1;
    const p = pedido(), libre = a.every((v, i) => i === p || v === 0);
    a.forEach((v, i) => { a[i] = i === p && libre ? Math.min(1, v + dt / OPEN) : i === p ? v : Math.max(0, v - dt / CLOSE); });
    draw();
    const quieto = fijo >= 0 ? a[fijo] === 1 : clock < 0 && a.every((v) => v === 0);
    frame = visible && !quieto ? requestAnimationFrame(tick) : 0;
  }
  const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
  const fija = (i) => { fijo = i < n ? i : -1; clock = -1; run(); };
  enlaces.forEach((e) => { const i = Number(e.dataset.cajon); for (const t of ["pointerenter", "focus"]) e.addEventListener(t, () => fija(i)); for (const t of ["pointerleave", "blur"]) e.addEventListener(t, () => fija(-1)); });
  const play = () => { if (clock < 0) { clock = 0; run(); } };
  card.addEventListener("pointerenter", play);
  card.addEventListener("focus", play);
  if (matchMedia("(hover: none)").matches) new IntersectionObserver((entries) => { if (entries[0].intersectionRatio >= 0.6) play(); }, { threshold: [0.6] }).observe(card);
  new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "80px 0px" }).observe(stage);
}
