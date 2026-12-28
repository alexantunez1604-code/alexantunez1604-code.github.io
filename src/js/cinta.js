/* Pasarela de modelos: la cinta avanza sola y sin fin. Se detiene al señalar un modelo, al llegar con el teclado y con «Pausar la cinta»;
   se arrastra con el cursor o el dedo. Con movimiento reducido empieza quieta. Sin JavaScript es una fila que se desplaza a mano. */
import { $, todos, quieto } from "./comun.js";
const c = $("cin"), b = $("cinB");
if (c) {
  const ul = c.firstElementChild, propios = [...ul.children];
  todos("a", ul).forEach((a) => { a.href = `/bim/?modelo=${a.dataset.modelo}#visor`; a.draggable = false; a.firstElementChild.nextElementSibling.draggable = false; });
  propios.forEach((li) => { const k = li.cloneNode(true); k.setAttribute("aria-hidden", "true"); k.querySelector("a").tabIndex = -1; ul.append(k); });
  c.classList.add("viva"); b.hidden = false;
  let x = 0, largo = 1, u = 80, anda = !quieto, visible = false, encima = false, foco = false, toque = null, impulso = 0, antes = 0, cuadro = 0;
  try { const g = localStorage.getItem("cinta"); if (g) anda = g === "si" && !quieto; } catch { /* sin memoria */ }
  const poner = () => { x = ((x % largo) + largo) % largo; ul.style.transform = `translate3d(${-x}px,0,0)`; };
  const medir = () => { const v = x / largo; largo = ul.children[propios.length].offsetLeft - propios[0].offsetLeft; u = largo / 60; x = v * largo; poner(); };
  const mueve = () => visible && !toque && (Math.abs(impulso) > 4 || (anda && !encima && !foco));
  const paso = (t) => { cuadro = 0; const dt = Math.min(50, t - (antes || t)) / 1000; antes = t; if (!mueve()) { antes = 0; return; }
    if (Math.abs(impulso) > 4) { x += impulso * dt; impulso *= Math.exp(-3.5 * dt); } else x += u * .8 * dt;     // ocho décimas de tercio por segundo
    poner(); cuadro = requestAnimationFrame(paso); };
  const sigue = () => { if (!cuadro && mueve()) cuadro = requestAnimationFrame(paso); };
  const rotulo = () => { b.textContent = anda ? "Pausar la cinta" : "Mover la cinta"; };
  b.addEventListener("click", () => { anda = !anda; impulso = 0; try { localStorage.setItem("cinta", anda ? "si" : "no"); } catch { /* sin memoria */ } rotulo(); sigue(); });
  c.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") encima = true; }); c.addEventListener("pointerleave", () => { encima = false; sigue(); });
  /* con teclado, el modelo elegido entra en el cuadro y la cinta espera */
  c.addEventListener("focusin", (e) => { const li = e.target.closest("li"); if (!li || !e.target.matches(":focus-visible")) return; foco = true; impulso = 0; c.scrollLeft = 0; x = li.offsetLeft - Math.max(16, (c.clientWidth - li.offsetWidth) / 2); poner(); });
  c.addEventListener("focusout", () => { foco = false; sigue(); });
  /* arrastre: solo cuenta de lado; un toque sin mover abre el modelo */
  c.addEventListener("pointerdown", (e) => { if (e.button) return; toque = { id: e.pointerId, de: e.clientX, x, ult: e.clientX, t: e.timeStamp, movio: false }; impulso = 0; });
  addEventListener("pointermove", (e) => { if (!toque || e.pointerId !== toque.id) return; const d = e.clientX - toque.de; if (!toque.movio && Math.abs(d) < 7) return;
    if (!toque.movio) { toque.movio = true; c.setPointerCapture(e.pointerId); c.classList.add("arrastra"); } const dt = Math.max(1, e.timeStamp - toque.t); impulso = .7 * impulso + .3 * (-(e.clientX - toque.ult) / dt * 1000); toque.ult = e.clientX; toque.t = e.timeStamp; x = toque.x - d; poner(); });
  const suelta = (e) => { if (!toque || e.pointerId !== toque.id) return; if (toque.movio) addEventListener("click", (k) => { k.preventDefault(); k.stopPropagation(); }, { capture: true, once: true, signal: AbortSignal.timeout(60) }); if (quieto || e.timeStamp - toque.t > 90) impulso = 0; toque = null; c.classList.remove("arrastra"); sigue(); };
  addEventListener("pointerup", suelta); addEventListener("pointercancel", suelta);
  c.addEventListener("wheel", (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); x += e.deltaX; poner(); } }, { passive: false });
  /* los modelos se piden todos juntos poco antes de llegar: así ninguno entra vacío a la pasarela */
  const pide = new IntersectionObserver((l) => { if (!l[0].isIntersecting) return; pide.disconnect(); todos("img", ul).forEach((i) => { i.loading = "eager"; }); }, { rootMargin: "600px 0px" }); pide.observe(c);
  new IntersectionObserver((l) => { visible = l[0].isIntersecting; sigue(); }).observe(c); new ResizeObserver(medir).observe(c);
  medir(); rotulo();
}
