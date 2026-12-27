/* Archivo: búsqueda, filtros combinables, orden y forma de ver. El estado vive en la dirección, así que se puede compartir. */
import { $, todos } from "./comun.js";
const f = $("fil"), ol = $("arch"), filas = todos(".ar", ol), dis = todos("[data-d]", f), vis = todos("[data-v]"), total = filas.length;
const plano = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
filas.forEach((l) => (l._q = plano(l.dataset.q)));
const CAMPOS = ["q", "disciplina", "tipologia", "naturaleza", "anio", "orden", "vista"], SEL = ["tipologia", "naturaleza", "anio", "orden"], valido = { disciplina: new Set(dis.map((b) => b.dataset.d)), vista: new Set(["", "galeria"]) };
SEL.forEach((k) => (valido[k] = new Set([...f[k].options].map((o) => o.value))));
let E = {};
/* en celular los filtros se pliegan para que los registros queden a la vista */
const mas = $("mas");
mas.addEventListener("click", () => mas.setAttribute("aria-expanded", f.classList.toggle("abierto")));
const leer = () => { const p = new URLSearchParams(location.search); CAMPOS.forEach((k) => { const v = p.get(k) || ""; E[k] = valido[k] && !valido[k].has(v) ? "" : v; }); };
/* en pantallas anchas, media presentación es del registro señalado: su imagen llena el panel y al pie van los datos que la fila no repite */
const panel = $("arp"), zona = $("arz"), cabe = matchMedia("(min-width:1080px)"); let vista = null;
function mostrar(l) {
  if (!cabe.matches || E.vista) return; if (!l) { vista?.classList.remove("on"); vista = null; zona.replaceChildren(); $("art").replaceChildren(); return; }
  if (l === vista && zona.firstChild) return; vista?.classList.remove("on"); vista = l; l.classList.add("on");
  const c = l.querySelector(".ar-i").cloneNode(true), img = c.querySelector("img"), antes = zona.firstElementChild;
  if (img) { img.loading = "eager"; img.sizes = /cub-/.test(img.getAttribute("src")) ? "46vw" : "max(46vw, 120vh)"; c.classList.toggle("mod", /cub-/.test(img.getAttribute("src"))); }
  /* la imagen anterior queda debajo hasta que la nueva carga y termina de aparecer */
  if (antes) antes.className = "arp-v"; zona.replaceChildren(c, ...(antes ? [antes] : []));
  const ver = () => { c.classList.add("ve"); setTimeout(() => { if (c.isConnected && c.classList.contains("ve")) [...zona.children].forEach((x) => x !== c && !x.classList.contains("ar-i") && x.remove()); }, 320); };
  img ? img.decode().then(ver, ver) : requestAnimationFrame(ver);
  panel.href = l.querySelector("a").href;
  const e = (t, x) => { const n = document.createElement(t); n.textContent = x; return n; };
  $("art").replaceChildren(e("b", l.querySelector("b").textContent), e("span", [...l.querySelectorAll(".ar-p > *, .ar-t")].map((x) => x.textContent).join(" · ")));
}
["pointerover", "focusin"].forEach((t) => ol.addEventListener(t, (e) => { const l = e.target.closest(".ar"); if (l) mostrar(l); }));
cabe.addEventListener("change", () => mostrar(vista && !vista.hidden ? vista : ol.querySelector(".ar:not([hidden])")));
/* La ficha sigue con el resultado siguiente. La lista se guarda junto a su consulta en cuanto cambia, así que da igual abrirla desde la fila, la galería o el panel */
function recordar() { try { sessionStorage.setItem("archivo-lista", JSON.stringify({ q: location.search, l: todos(".ar:not([hidden])", ol).map((l) => [l.querySelector("a").getAttribute("href"), l.querySelector("b").textContent]) })); } catch { /* sin almacenamiento, la ficha sigue su orden propio */ } }
function aplicar(guardar) {
  const pal = plano(E.q).split(/\s+/).filter(Boolean); let n = 0;
  filas.forEach((l) => { const d = l.dataset, ok = (!E.disciplina || d.dis.split(" ").includes(E.disciplina)) && (!E.tipologia || d.tip === E.tipologia) && (!E.naturaleza || d.nat === E.naturaleza) && (!E.anio || d.anios.split(" ").includes(E.anio)) && pal.every((w) => l._q.includes(w)); l.hidden = !ok; n += ok; });
  const nom = (l) => l.querySelector("b").textContent, orden = [...filas].sort(E.orden === "nombre" ? (a, b) => nom(a).localeCompare(nom(b), "es") : E.orden === "antiguo" ? (a, b) => (a.dataset.orden || 1e12) - (b.dataset.orden || 1e12) || a.dataset.i - b.dataset.i : (a, b) => a.dataset.i - b.dataset.i);
  orden.forEach((l) => ol.append(l));
  dis.forEach((b) => b.setAttribute("aria-pressed", b.dataset.d === E.disciplina)); vis.forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === E.vista));
  if (f.q.value !== E.q) f.q.value = E.q; SEL.forEach((k) => (f[k].value = E[k]));
  ol.dataset.vista = E.vista || "indice"; ol.hidden = !n; $("arh").hidden = !n; $("vac").hidden = !!n;
  mostrar(filas.includes(vista) && !vista.hidden ? vista : ol.querySelector(".ar:not([hidden])"));
  const filtra = E.q || E.disciplina || E.tipologia || E.naturaleza || E.anio;
  $("res").textContent = filtra ? `${n} de ${total} registros` : `${total} registros`; $("limpiar").hidden = !filtra;
  /* la consulta activa, en palabras: se entiende aunque los filtros estén plegados */
  const dice = [E.q && `«${E.q}»`, E.disciplina && dis.find((b) => b.dataset.d === E.disciplina).firstChild.textContent.trim(), ...["tipologia", "naturaleza", "anio"].map((k) => E[k] && f[k].selectedOptions[0].textContent)].filter(Boolean).join(", "); $("con").textContent = dice; $("con").hidden = !dice;
  const n2 = [E.disciplina, ...SEL.map((k) => E[k])].filter(Boolean).length; mas.textContent = "Filtros y orden" + (n2 ? ` (${n2})` : "");
  if (guardar) { const p = new URLSearchParams(); CAMPOS.forEach((k) => E[k] && p.set(k, E[k])); const u = location.pathname + (p.size ? "?" + p : ""); if (u !== location.pathname + location.search) history[guardar === "nuevo" ? "pushState" : "replaceState"](null, "", u); }
  recordar();
}
const poner = (k, v, modo = "nuevo") => { E[k] = v; aplicar(modo); };
f.addEventListener("submit", (e) => e.preventDefault());
f.q.addEventListener("input", () => poner("q", f.q.value, "mismo"));
SEL.forEach((k) => f[k].addEventListener("change", () => poner(k, f[k].value)));
dis.forEach((b) => b.addEventListener("click", () => poner("disciplina", b.dataset.d)));
vis.forEach((b) => b.addEventListener("click", () => poner("vista", b.dataset.v)));
["limpiar", "limpiar2"].forEach((id) => $(id).addEventListener("click", () => { ["q", "disciplina", "tipologia", "naturaleza", "anio"].forEach((k) => (E[k] = "")); aplicar("nuevo"); f.q.focus(); }));
addEventListener("popstate", () => { leer(); aplicar(); });
/* al volver con la página en memoria, la lista guardada puede ser de otra consulta */
addEventListener("pageshow", (e) => e.persisted && recordar());
leer(); aplicar();
