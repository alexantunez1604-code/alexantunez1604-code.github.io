/* Biblioteca BIM. La ficha, la imagen y el crédito de cada modelo están siempre; el visor 3D se abre solo cuando se pide
   y, si no puede iniciar, la ficha sigue ahí con la opción de reintentar. */
import "../css/visor.css";
import { $, todos, quieto } from "./comun.js";
const caja = $("bxv"), enlaces = todos(".bl"), por = Object.fromEntries(enlaces.map((a) => [a.dataset.slug, a])), abrir = $("bxAbrir"), aviso = $("bxAviso");
let actual = null, api = null, cargando = false, turno = 0;
const peso = (kb) => (kb >= 1000 ? (kb / 1024).toFixed(1) + " MB" : kb + " KB");

function datos(slug) {
  const a = por[slug], d = a.dataset; actual = slug;
  enlaces.forEach((x) => x.toggleAttribute("aria-current", x === a)); a.setAttribute("aria-current", "true");
  $("bxK").textContent = d.k; $("bxT").textContent = d.t; $("bxL").textContent = d.l;
  $("bxCred").replaceChildren(d.c + (d.c ? " · " : ""), Object.assign(document.createElement("a"), { href: d.p, textContent: "Ver la ficha del proyecto" }));
  $("bxImg").src = `/img/cub-${slug}.webp`; $("bxImg").alt = "Vista del modelo " + d.t; $("bxPeso").textContent = "Descarga: " + peso(+d.kb); aviso.hidden = true; abrir.textContent = "Recorrer en 3D";
  $("bxD").replaceChildren(...[["Origen", d.o], ["Elementos en el IFC", d.n], ["En el visor", d.s], ["Tipos de elemento", d.y], ["Niveles", d.v], ["Peso del modelo", peso(+d.kb)]].flatMap(([k, v]) => [Object.assign(document.createElement("dt"), { textContent: k }), Object.assign(document.createElement("dd"), { textContent: v })]));
}
/* el lienzo solo recibe el foco cuando está a la vista */
const estado = (e) => { caja.dataset.estado = e; $("bxc").inert = e !== "3d"; };
function falla(t) { datos(actual); estado("ficha"); aviso.textContent = t; aviso.hidden = false; abrir.textContent = "Reintentar"; abrir.disabled = false; cargando = false; }
async function visor() {
  const slug = actual, yo = ++turno; cargando = true;     // si se elige otro modelo a mitad de camino, este pedido ya no escribe nada
  abrir.disabled = true; abrir.textContent = "Cargando…"; aviso.hidden = true;
  try {
    const m = api || (await import("../bim.js")); if (yo !== turno) return;
    if (!api) { const dbg = !!import.meta.env.VITE_DEBUG && /[?&]debug/.test(location.search); api = m.initBim({ reduce: quieto, keepBuffer: dbg }); if (dbg) window.__bim = api; }
  } catch (e) { if (yo !== turno) return; console.warn("visor 3D no disponible:", e.message); return falla("Este navegador no pudo iniciar el visor 3D. La ficha y la imagen del modelo siguen disponibles."); }
  estado("3d");
  const r = await api.open(slug); if (yo !== turno) return;
  if (!r) return falla("No se pudo descargar el modelo. Revisa la conexión y vuelve a intentarlo.");
  cargando = false; abrir.disabled = false; abrir.textContent = "Recorrer en 3D";
}
abrir.addEventListener("click", visor);
function elegir(slug, abrir3d) { if (slug !== actual) datos(slug); if (abrir3d || cargando) visor(); }
enlaces.forEach((a) => { a.href = `/bim/?modelo=${a.dataset.slug}#visor`; });
enlaces.forEach((a) => a.addEventListener("click", (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault();
  history.pushState(null, "", `?modelo=${a.dataset.slug}`); elegir(a.dataset.slug, true); $("visor").scrollIntoView({ behavior: quieto ? "auto" : "smooth" });
  /* con teclado, el foco viaja con la vista: Tab sigue por el modelo elegido y no por el catálogo que quedó atrás */
  if (!e.detail) { $("bxT").tabIndex = -1; $("bxT").focus({ preventScroll: true }); }
}));
const pedido = () => { const s = new URLSearchParams(location.search).get("modelo"); return Object.hasOwn(por, s) ? s : null; };
addEventListener("popstate", () => elegir(pedido() || enlaces[0].dataset.slug, caja.dataset.estado === "3d"));
datos(pedido() || enlaces[0].dataset.slug); if (pedido()) visor();
