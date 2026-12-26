/* Archivo: búsqueda, filtros combinables, orden y forma de ver. El estado vive en la dirección, así que se puede compartir. */
import { $, todos } from "./comun.js";
const f = $("fil"), ol = $("arch"), filas = todos(".ar", ol), dis = todos("[data-d]", f), vis = todos("[data-v]"), total = filas.length;
const plano = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
filas.forEach((l) => (l._q = plano(l.dataset.q)));
const CAMPOS = ["q", "disciplina", "tipologia", "naturaleza", "orden", "vista"], valido = { disciplina: new Set(dis.map((b) => b.dataset.d)), vista: new Set(["", "galeria"]) };
["tipologia", "naturaleza", "orden"].forEach((k) => (valido[k] = new Set([...f[k].options].map((o) => o.value))));
let E = {};
/* en celular los filtros se pliegan para que los registros queden a la vista */
const mas = $("mas");
mas.addEventListener("click", () => mas.setAttribute("aria-expanded", f.classList.toggle("abierto")));
const leer = () => { const p = new URLSearchParams(location.search); CAMPOS.forEach((k) => { const v = p.get(k) || ""; E[k] = valido[k] && !valido[k].has(v) ? "" : v; }); };
function aplicar(guardar) {
  const pal = plano(E.q).split(/\s+/).filter(Boolean); let n = 0;
  filas.forEach((l) => { const d = l.dataset, ok = (!E.disciplina || d.dis.split(" ").includes(E.disciplina)) && (!E.tipologia || d.tip === E.tipologia) && (!E.naturaleza || d.nat === E.naturaleza) && pal.every((w) => l._q.includes(w)); l.hidden = !ok; n += ok; });
  const nom = (l) => l.querySelector("b").textContent, orden = [...filas].sort(E.orden === "nombre" ? (a, b) => nom(a).localeCompare(nom(b), "es") : E.orden === "antiguo" ? (a, b) => (a.dataset.ini || 9999) - (b.dataset.ini || 9999) || b.dataset.i - a.dataset.i : (a, b) => a.dataset.i - b.dataset.i);
  orden.forEach((l) => ol.append(l));
  dis.forEach((b) => b.setAttribute("aria-pressed", b.dataset.d === E.disciplina)); vis.forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === E.vista));
  if (f.q.value !== E.q) f.q.value = E.q; ["tipologia", "naturaleza", "orden"].forEach((k) => (f[k].value = E[k]));
  ol.dataset.vista = E.vista || "indice"; ol.hidden = !n; $("vac").hidden = !!n;
  const filtra = E.q || E.disciplina || E.tipologia || E.naturaleza;
  $("res").textContent = filtra ? `${n} de ${total} registros` : `${total} registros`; $("limpiar").hidden = !filtra;
  const n2 = [E.disciplina, E.tipologia, E.naturaleza, E.orden].filter(Boolean).length; mas.textContent = "Filtros y orden" + (n2 ? ` (${n2})` : "");
  if (guardar) { const p = new URLSearchParams(); CAMPOS.forEach((k) => E[k] && p.set(k, E[k])); const u = location.pathname + (p.size ? "?" + p : ""); if (u !== location.pathname + location.search) history[guardar === "nuevo" ? "pushState" : "replaceState"](null, "", u); }
}
const poner = (k, v, modo = "nuevo") => { E[k] = v; aplicar(modo); };
f.addEventListener("submit", (e) => e.preventDefault());
f.q.addEventListener("input", () => poner("q", f.q.value, "mismo"));
["tipologia", "naturaleza", "orden"].forEach((k) => f[k].addEventListener("change", () => poner(k, f[k].value)));
dis.forEach((b) => b.addEventListener("click", () => poner("disciplina", b.dataset.d)));
vis.forEach((b) => b.addEventListener("click", () => poner("vista", b.dataset.v)));
["limpiar", "limpiar2"].forEach((id) => $(id).addEventListener("click", () => { ["q", "disciplina", "tipologia", "naturaleza"].forEach((k) => (E[k] = "")); aplicar("nuevo"); f.q.focus(); }));
addEventListener("popstate", () => { leer(); aplicar(); });
leer(); aplicar();
