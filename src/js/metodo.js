/* Método: cinco hojas que se apilan sobre una mesa de dibujo al desplazar la página.
   La fijación es position:sticky, sin interceptar la rueda; aquí solo se calcula la posición de cada hoja. */
import "../css/metodo.css";
import "@fontsource/barlow-condensed/latin-500.css";
import "@fontsource/barlow-condensed/latin-600.css";
import { $, todos, quieto } from "./comun.js";

const etp = $("etp");
if (etp) {
  const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const TRAMO = 600, AT = [0, 1.45, 2.45, 3.45, 4.6];     // px por etapa; punto de reposo
  /* cuánto ha entrado cada hoja (0 a 1). Con MANDA ya domina la mesa: desde ahí es la etapa activa, la del índice y la que responde */
  const MANDA = 0.5, entra = (v, k) => (k ? 1 - (1 - cl((v - (k - 0.25)) / 0.7)) ** 3 : 1), CAMBIO = [0, 1, 2, 3, 4].map((k) => (k ? k - 0.25 + 0.7 * (1 - Math.cbrt(1 - MANDA)) : 0)).concat(5);
  const marco = etp.firstElementChild, hojas = todos(".pl-st", etp), S = hojas.length, lis = todos("#etNav li", etp), bot = todos("#etNav button", etp), pares = todos(".pl-pairs .pr", etp);
  const sello = etp.querySelector(".pl-stamp"), mas = $("etMore"), fi = $("etFicha"), xb = $("etClose"), mq = matchMedia(`(min-width:${document.body.classList.contains("p-inicio") ? 1200 : 960}px) and (min-height:660px)`);
  let modo = "", actual = -1, s = 0, meta = 0, cuadro = 0, io = null, vista = null, relojes = [];
  const activa = (a) => { lis.forEach((l, k) => { l.classList.toggle("on", k === a); l.classList.toggle("ok", k < a); }); bot.forEach((b, k) => b.setAttribute("aria-pressed", k === a)); };
  etp.style.setProperty("--tramo", S * TRAMO + "px");

  const ficha = (on) => { if (on) fi.inert = false; fi.classList.toggle("open", on); mas.setAttribute("aria-expanded", on); fi.setAttribute("aria-hidden", !on); xb.tabIndex = on ? 0 : -1;
    /* en la mesa fija la ficha tapa el panel: lo de debajo queda inerte y el foco pasa a Cerrar; al cerrar vuelve al botón que la abrió */
    const tapa = on && modo === "pin", dentro = fi.contains(document.activeElement); [...fi.parentElement.children].forEach((e) => e !== fi && (e.inert = tapa));
    if (tapa) xb.focus({ preventScroll: true }); else if (!on && dentro) mas.focus({ preventScroll: true });
    fi.inert = !on; };
  mas.addEventListener("click", () => ficha(!fi.classList.contains("open")));
  xb.addEventListener("click", () => { ficha(false); mas.focus(); });
  etp.addEventListener("keydown", (e) => { if (e.key === "Escape" && fi.classList.contains("open")) { ficha(false); mas.focus(); } });

  /* una hoja que todavía entra no responde, pero tampoco deja pasar la pulsación a la imagen que tapa */
  $("etView").addEventListener("click", (e) => { if (modo === "pin" && hojas.some((h, k) => { const r = k > actual && h.style.visibility === "visible" && h.getBoundingClientRect(); return r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; })) { e.stopPropagation(); e.preventDefault(); } }, true);

  /* plano y obra: cada par se marca al pasar el cursor y una vez al llegar a la etapa */
  const marcar = (k) => pares.forEach((p, j) => p.classList.toggle("hl", j === k)), parar = () => { relojes.forEach(clearTimeout); relojes = []; };
  const recorrer = () => { parar(); if (!quieto) relojes = [[700, 0], [2300, 1], [3900, -1]].map(([t, k]) => setTimeout(marcar, t, k)); };
  pares.forEach((p, k) => { p.addEventListener("pointerenter", () => { parar(); marcar(k); }); p.addEventListener("pointerleave", () => marcar(-1)); });

  function dibujar(v) {
    const eo = hojas.map((_, k) => entra(v, k));
    hojas.forEach((h, k) => {
      if (eo[k] <= 0) { h.style.visibility = "hidden"; return; }
      const d = eo.slice(k + 1).reduce((a, x) => a + x, 0), en = quieto ? 0 : 1 - eo[k], st = h.style;
      st.visibility = "visible"; st.opacity = Math.min(1, eo[k] * 3).toFixed(3);
      st.transform = `translate(calc(${(en * 58).toFixed(2)}% - ${d.toFixed(3)}*var(--dx,18px)),calc(${(en * 16).toFixed(2)}% - ${d.toFixed(3)}*var(--dy,24px))) rotate(${(en * 5.5).toFixed(2)}deg)`;
      st.setProperty("--en", en.toFixed(3)); st.setProperty("--en2", Math.min(1, en * 1.6).toFixed(3)); st.setProperty("--dim", Math.min(d, 2.2).toFixed(3));
    });
    const a = CAMBIO.findLastIndex((c, k) => k < S && c <= v);
    if (a !== actual) {
      actual = a; activa(a);
      hojas.forEach((h, k) => (h.inert = k !== a));
      if (fi.classList.contains("open")) ficha(false);
      if (a === 3) recorrer(); else { parar(); marcar(-1); }
    }
    lis.forEach((l, k) => l.style.setProperty("--f", (k < a ? 1 : k > a ? 0 : cl((v - CAMBIO[k]) / (CAMBIO[k + 1] - CAMBIO[k]))).toFixed(3)));
    sello.classList.toggle("on", v > S - 0.75);
  }
  const inicioPx = () => etp.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(marco).top) || 0);
  const leer = () => { meta = Math.min(S, Math.max(0, ((scrollY - inicioPx()) / (S * TRAMO)) * S)); };
  /* la hoja sigue a la página con una inercia corta; se detiene sola al alcanzarla */
  const paso = () => { cuadro = 0; if (modo !== "pin") return; s += (meta - s) * 0.22; if (Math.abs(meta - s) < 0.002) s = meta; dibujar(s); if (s !== meta) cuadro = requestAnimationFrame(paso); };
  addEventListener("scroll", () => { if (modo !== "pin") return; leer(); if (quieto) { s = AT[CAMBIO.findLastIndex((c) => c <= meta)] ?? AT[S - 1]; dibujar(s); } else if (!cuadro && s !== meta) cuadro = requestAnimationFrame(paso); }, { passive: true });

  bot.forEach((b) => b.addEventListener("click", (e) => {
    const i = +b.dataset.i;
    if (modo === "pin") scrollTo({ top: inicioPx() + AT[i] * TRAMO, behavior: quieto ? "auto" : "smooth" });
    else { hojas[i].scrollIntoView({ behavior: quieto ? "auto" : "smooth", block: "start" }); if (!e.detail) { hojas[i].tabIndex = -1; hojas[i].focus({ preventScroll: true }); } }     // con teclado, el foco va a la hoja
  }));

  function decidir() {
    const m = mq.matches ? "pin" : "flat"; if (m === modo) return; modo = m; cancelAnimationFrame(cuadro); cuadro = 0;     // un cuadro pendiente de la mesa ocultaría hojas en la secuencia vertical
    actual = -1; parar(); marcar(-1); ficha(false); io?.disconnect(); vista?.disconnect();
    hojas.forEach((h) => { h.style.cssText = ""; h.inert = false; h.classList.remove("in"); }); lis.forEach((l) => l.style.removeProperty("--f"));
    etp.classList.add("viva"); etp.classList.toggle("pin", m === "pin"); etp.classList.toggle("flat", m === "flat");
    if (m === "pin") { leer(); s = meta; dibujar(s); }
    else { io = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" }); hojas.forEach((h) => (quieto ? h.classList.add("in") : io.observe(h)));
      activa(0); vista = new IntersectionObserver((en) => en.forEach((e) => e.isIntersecting && activa(hojas.indexOf(e.target))), { rootMargin: "-35% 0px -60% 0px" }); hojas.forEach((h) => vista.observe(h)); }
  }
  hojas.forEach((h) => h.addEventListener("focusin", () => modo === "flat" && h.classList.add("in")));     // una hoja con el foco se ve siempre
  mq.addEventListener("change", decidir); decidir();
}
