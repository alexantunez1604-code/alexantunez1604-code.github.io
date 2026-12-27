/* Común a todas las páginas: estilos, letras, menú de celular e imagen ampliada */
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-300-italic.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "@fontsource/barlow/latin-400.css";
import "@fontsource/barlow/latin-500.css";
import "../css/base.css";
import "../css/paginas.css";
import "../css/ampliar.css";

export const $ = (id) => document.getElementById(id);
export const todos = (sel, en = document) => [...en.querySelectorAll(sel)];
export const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
if (quieto) document.documentElement.classList.add("rm");

/* ---------- menú de celular ---------- */
{
  const b = document.querySelector(".men"), m = $("menu"), ancho = matchMedia("(min-width:901px)");
  const fondo = todos("main,footer");
  const poner = (on, foco) => { m.classList.toggle("on", on); b.setAttribute("aria-expanded", on); b.textContent = on ? "Cerrar" : "Menú"; document.body.classList.toggle("quieto", on); fondo.forEach((x) => (x.inert = on)); if (on) m.querySelector("a").focus(); else if (foco) b.focus(); };
  b.addEventListener("click", () => poner(!m.classList.contains("on"), true));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && m.classList.contains("on")) poner(false, true); });
  ancho.addEventListener("change", () => poner(false));
  addEventListener("pageshow", (e) => { if (e.persisted) poner(false); });
}

/* ---------- imagen ampliada ----------
   Con teclado: Tab recorre los controles, + y − acercan y alejan, las flechas pasan de imagen o, de cerca, recorren la que está abierta; Escape cierra */
{
  const lb = $("lb"), im = $("lbImg"), caja = $("lbC"), T = $("lbT"), D = $("lbD"), H = $("lbH"), Z = $("lbZ"), A = $("lbA"), S = $("lbS"), X = $("lbX");
  let origen = null, lista = [], i = 0;
  const cerca = () => caja.classList.contains("z");
  /* de cerca se ve a su tamaño real y, si es pequeña, al doble de como cabía; el punto pedido queda al centro */
  const acercar = (on, fx = .5, fy = .5) => {
    if (on === cerca()) return; const w = im.clientWidth;
    caja.classList.toggle("z", on); im.style.width = on ? Math.max(im.naturalWidth, w * 2) + "px" : ""; Z.textContent = on ? "Ver entera" : "Ver el detalle"; Z.setAttribute("aria-pressed", on);
    if (on) { caja.tabIndex = 0; caja.setAttribute("aria-label", "Imagen de cerca. Recórrela con las flechas"); caja.scrollTo(caja.scrollWidth * fx - caja.clientWidth / 2, caja.scrollHeight * fy - caja.clientHeight / 2); }
    else { if (document.activeElement === caja) Z.focus(); caja.removeAttribute("tabindex"); caja.setAttribute("aria-label", "Imagen"); }
  };
  const poner = (n) => {
    i = (n + lista.length) % lista.length; const el = lista[i], g = el.querySelector("img") || el;
    acercar(false); im.src = el.dataset.lb; im.alt = g.alt || el.dataset.t || ""; T.textContent = el.dataset.t || ""; D.textContent = el.dataset.d || "";
    $("lbN").hidden = lista.length < 2; H.textContent = `${i + 1} de ${lista.length}`;
  };
  const abrir = (el) => {
    const vistas = new Set(); lista = todos("[data-lb]").filter((x) => x === el || (x.dataset.lb !== el.dataset.lb && !vistas.has(x.dataset.lb) && vistas.add(x.dataset.lb)));
    origen = el; lb.hidden = false; document.body.classList.add("lbo"); poner(lista.indexOf(el)); X.focus({ preventScroll: true });
  };
  const cerrar = () => { if (lb.hidden) return; acercar(false); lb.hidden = true; document.body.classList.remove("lbo"); im.removeAttribute("src"); origen?.focus({ preventScroll: true }); };
  document.addEventListener("click", (e) => { const el = e.target.closest?.("[data-lb]"); if (el) { e.preventDefault(); abrir(el); } });
  todos("[data-lb]:not(button)").forEach((el) => { el.tabIndex = 0; el.setAttribute("role", "button"); if (!el.hasAttribute("aria-label")) el.setAttribute("aria-label", "Ampliar: " + (el.dataset.t || "imagen")); el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrir(el); } }); });
  caja.addEventListener("click", (e) => { const r = im.getBoundingClientRect(); acercar(!cerca(), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
  Z.addEventListener("click", () => { acercar(!cerca()); if (cerca()) caja.focus({ preventScroll: true }); });
  A.addEventListener("click", () => poner(i - 1)); S.addEventListener("click", () => poner(i + 1));
  X.addEventListener("click", cerrar); lb.querySelector("[data-lbx]").addEventListener("click", cerrar);
  document.addEventListener("keydown", (e) => {
    if (lb.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key, dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
    if (k === "Escape") cerrar();
    else if (k === "+" || k === "-") acercar(k === "+");
    else if (dir && cerca()) { e.preventDefault(); caja.scrollBy({ left: dir[0] * 120, top: dir[1] * 120 }); }
    else if (dir && dir[0] && lista.length > 1) { e.preventDefault(); poner(i + dir[0]); }
    else if (k === "Tab") {   /* el foco no sale del diálogo */
      const f = [caja, Z, A, S, X].filter((x) => (x !== caja || cerca()) && x.getClientRects().length), n = f.indexOf(document.activeElement);
      e.preventDefault(); f[(n + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
}

/* ---------- copiar con respuesta en el propio botón ---------- */
export function copiar(b, texto, listo, elemento) {
  const antes = b.dataset.t0 || (b.dataset.t0 = b.textContent), decir = (t) => { b.textContent = t; b.classList.add("ok"); setTimeout(() => { b.textContent = antes; b.classList.remove("ok"); }, 1900); };
  const aMano = () => { getSelection().selectAllChildren(elemento); decir("Seleccionado, cópialo"); };
  try { navigator.clipboard.writeText(texto).then(() => decir(listo), aMano); } catch { aMano(); }
}
