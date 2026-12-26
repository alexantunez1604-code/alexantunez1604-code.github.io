/* Común a todas las páginas: estilos, letras, menú de celular e imagen ampliada */
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-300-italic.css";
import "@fontsource/cormorant-garamond/latin-500-italic.css";
import "@fontsource/barlow/latin-400.css";
import "@fontsource/barlow/latin-500.css";
import "../css/base.css";
import "../css/paginas.css";
import "../css/muestra.css";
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

/* ---------- imagen ampliada ---------- */
{
  const lb = $("lb"), im = $("lbImg"), caja = im.parentNode, T = $("lbT"), D = $("lbD"), H = $("lbH"); let origen = null;
  const abrir = (el) => {
    origen = el; const i = el.querySelector("img") || el;
    caja.classList.remove("z"); im.src = el.dataset.lb; im.alt = i.alt || el.dataset.t || ""; T.textContent = el.dataset.t || ""; D.textContent = el.dataset.d || "";
    H.textContent = "Haz clic o toca la imagen para ver el detalle"; lb.hidden = false; document.body.classList.add("lbo"); $("lbX").focus({ preventScroll: true });
  };
  const cerrar = () => { if (lb.hidden) return; lb.hidden = true; document.body.classList.remove("lbo"); im.removeAttribute("src"); origen?.focus({ preventScroll: true }); };
  document.addEventListener("click", (e) => { const el = e.target.closest?.("[data-lb]"); if (el) { e.preventDefault(); abrir(el); } });
  todos("[data-lb]:not(button)").forEach((el) => { el.tabIndex = 0; el.setAttribute("role", "button"); el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrir(el); } }); });
  caja.addEventListener("click", () => { const z = caja.classList.toggle("z"); H.textContent = z ? "Haz clic o toca la imagen para volver a verla entera" : "Haz clic o toca la imagen para ver el detalle"; caja.scrollTo(0, 0); });
  $("lbX").addEventListener("click", cerrar); lb.querySelector("[data-lbx]").addEventListener("click", cerrar);
  document.addEventListener("keydown", (e) => { if (lb.hidden) return; if (e.key === "Escape") cerrar(); if (e.key === "Tab") { e.preventDefault(); $("lbX").focus(); } });
}

/* ---------- copiar con respuesta en el propio botón ---------- */
export function copiar(b, texto, listo, elemento) {
  const antes = b.dataset.t0 || (b.dataset.t0 = b.textContent), decir = (t) => { b.textContent = t; b.classList.add("ok"); setTimeout(() => { b.textContent = antes; b.classList.remove("ok"); }, 1900); };
  const aMano = () => { getSelection().selectAllChildren(elemento); decir("Seleccionado, cópialo"); };
  try { navigator.clipboard.writeText(texto).then(() => decir(listo), aMano); } catch { aMano(); }
}
