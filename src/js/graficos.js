/* Gráficos de las fichas. Cada dibujo nace completo; el cursor o el dedo solo lo consultan. */
import "../css/graficos.css";
import { $, todos } from "./comun.js";
const REPOSO = "Recorre el dibujo con el cursor o el dedo, o con las flechas.", miles = (n) => n.toLocaleString("en-US");
const crear = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
/* Con teclado, el dibujo es un solo punto de foco: las flechas pasan de una lectura a otra, y Inicio y Fin van a los extremos.
   n: lecturas; fila: cuántas salta una flecha vertical en una cuadrícula; paso y salto: avance de las flechas y de Re Pág y Av Pág */
const teclas = (viz, dice, ver, salir, { n, fila = 0, paso = 1, salto = 10, ini = 0 }) => {
  let k = ini; const pon = (i) => { k = Math.max(0, Math.min(n - 1, i)); ver(k); viz.setAttribute("aria-valuenow", k + 1); viz.setAttribute("aria-valuetext", dice.textContent); };
  viz.tabIndex = 0; viz.setAttribute("role", "slider"); viz.setAttribute("aria-valuemin", 1); viz.setAttribute("aria-valuemax", n); viz.setAttribute("aria-valuenow", k + 1); viz.setAttribute("aria-valuetext", dice.textContent); dice.removeAttribute("aria-live");     // la lectura ya se anuncia como valor
  viz.addEventListener("focus", () => viz.matches(":focus-visible") && pon(k)); viz.addEventListener("blur", salir);
  viz.addEventListener("keydown", (e) => {
    const j = { ArrowRight: k + paso, ArrowLeft: k - paso, ArrowUp: fila ? k - fila : k + paso, ArrowDown: fila ? k + fila : k - paso, PageUp: k + salto, PageDown: k - salto, Home: 0, End: n - 1 }[e.key];
    if (j == null || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); if (!fila || (j >= 0 && j < n)) pon(j);
  });
};
const seguir = (viz, mover, salir) => { ["pointermove", "pointerdown"].forEach((t) => viz.addEventListener(t, mover)); viz.addEventListener("pointerleave", salir); };

/* {k} y {n} dentro de una lectura: elemento señalado y total */
const leer = (t, k, n) => t.replace("{k}", k).replace("{n}", n);

/* n: total del dibujo; L: lecturas. Los dos salen del contenido del proyecto (cifras) */
const V = {
  /* informes: hojas apiladas */
  inf(viz, vd, n, L) {
    viz.style.setProperty("--u", Math.max(1, n - 1));
    const h = Array.from({ length: n }, (_, k) => { const e = crear("i", "sh1"); e.style.setProperty("--k", k); e.dataset.n = String(k + 1).padStart(2, "0"); viz.append(e); return e; });
    const ver = (k) => { h.forEach((s, i) => s.classList.toggle("hv", i === k)); vd.textContent = k < 0 ? REPOSO : leer(L.uno, k + 1, n); };
    seguir(viz, (e) => { const b = viz.getBoundingClientRect(); ver(Math.max(0, Math.min(n - 1, Math.round((e.clientX - b.left - 20) / ((b.width - 40) / (n - 1)))))); }, () => ver(-1)); teclas(viz, vd, ver, () => ver(-1), { n });
  },
  /* dos barras con la diferencia marcada */
  met(viz, vd, n, L, valor) {
    viz.innerHTML = `<div class="row r1"><span class="lb2">${L.rotulo1}</span><div class="mbar mb1"></div></div><div class="row r2"><span class="lb2">${L.rotulo2}</span><div class="mbar mb2"><i class="base"></i><i class="diff"><b>${valor}</b></i></div></div><i class="ref"></i>`;
    const ver = (k) => { viz.classList.toggle("hd", k === "diff"); viz.querySelector(".r1").classList.toggle("hv", k === "r1"); viz.querySelector(".r2").classList.toggle("hv", k === "base"); vd.textContent = L[k] || REPOSO; };
    seguir(viz, (e) => { const t = e.target.closest(".diff,.base,.r1"); ver(t && (t.classList.contains("diff") ? "diff" : t.classList.contains("base") ? "base" : "r1")); }, () => ver()); teclas(viz, vd, (k) => ver(["r1", "base", "diff"][k]), () => ver(), { n: 3 });
  },
  /* matriz de puntos */
  dre(viz, vd, n, L) {
    const p = Array.from({ length: Math.ceil(n / 20) * 20 }, (_, i) => { const e = crear("i", i < n ? "ok" : "z"); viz.append(e); return e; }); viz.classList.add("done"); let cur = -1;
    const cerca = (k) => [k - 1, k + 1, k - 20, k + 20].filter((j) => j >= 0 && j < n);
    const ver = (k) => { if (k === cur) return; if (cur >= 0) { p[cur].classList.remove("hv"); cerca(cur).forEach((j) => p[j].classList.remove("nr")); } cur = k; if (k >= 0) { p[k].classList.add("hv"); cerca(k).forEach((j) => p[j].classList.add("nr")); } vd.textContent = k < 0 ? REPOSO : leer(L.uno, k + 1, n); };
    seguir(viz, (e) => { const b = viz.getBoundingClientRect(), c = Math.floor(((e.clientX - b.left) / b.width) * 20), r = Math.floor(((e.clientY - b.top) / b.height) * (p.length / 20)), k = Math.max(0, Math.min(19, c)) + 20 * Math.max(0, Math.min(p.length / 20 - 1, r)); ver(k < n ? k : -1); }, () => ver(-1)); teclas(viz, vd, ver, () => ver(-1), { n, fila: 20, salto: 100 });
  },
  /* una celda por metro cuadrado */
  ench(viz, vd, TOT, L) {
    const cv = crear("canvas"), x = cv.getContext("2d"), linea = crear("i", "scan"), F = 24, C = Math.ceil(TOT / F); let n = TOT; viz.append(cv, linea);
    const dibujar = () => { const W = viz.clientWidth, H = viz.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!W) return; if (cv.width !== Math.round(W * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); } x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); const w = W / C, h = H / F, g = Math.max(0.6, w * 0.16); for (let i = 0; i < TOT; i++) { const c = Math.floor(i / F), r = i % F; x.fillStyle = i < n ? (((c * 7 + r * 13) % 11) < 2 ? "#3A3F40" : "#181B1C") : "#D9D8D2"; x.fillRect(c * w + g / 2, r * h + g / 2, w - g, h - g); } linea.style.left = (n / TOT) * W + "px"; };
    const ver = (m, fija) => { n = m; viz.classList.toggle("hd", m < TOT); dibujar(); vd.textContent = m < TOT || fija ? leer(L.uno, miles(m)) : REPOSO; };
    seguir(viz, (e) => { const b = viz.getBoundingClientRect(); ver(Math.max(0, Math.min(TOT, Math.round(((e.clientX - b.left) / b.width) * TOT)))); }, () => ver(TOT)); teclas(viz, vd, (k) => ver(k + 1, true), () => ver(TOT), { n: TOT, paso: Math.max(1, Math.round(TOT / 100)), salto: Math.max(1, Math.round(TOT / 10)), ini: Math.round(TOT / 2) - 1 });
    new ResizeObserver(dibujar).observe(viz); dibujar();
  }
};
todos(".num[data-k]").forEach((c) => { const viz = c.querySelector(".viz"); viz.classList.add("v-" + c.dataset.k); V[c.dataset.k](viz, c.querySelector(".vd"), +c.dataset.total, JSON.parse(c.dataset.l), c.querySelector("strong").textContent); });

/* departamentos */
todos(".oxa").forEach((o) => { const g = o.querySelector(".oxa-g"), t = o.querySelector(".cap"), base = t.textContent, c = [...g.children], n = c.length;
  const ver = (k) => { c.forEach((e, i) => e.classList.toggle("hv", i === k)); t.textContent = k < 0 ? base : leer(o.dataset.l, k + 1, n); };
  seguir(g, (e) => { const i = c.indexOf(e.target.closest("i")); if (i >= 0) ver(i); }, () => ver(-1)); g.removeAttribute("aria-hidden"); g.setAttribute("aria-label", o.closest("section").querySelector("h2").textContent); teclas(g, t, ver, () => ver(-1), { n, fila: 8 }); });

/* correlaciones */
const cr = $("corrRows");
if (cr) { const d = $("corrD"), base = d.textContent, f = todos(".cr", cr);
  const ver = (r) => { f.forEach((x) => x.classList.toggle("hv", x === r)); if (r) d.replaceChildren(crear("b", "", r.dataset.n), crear("span", "", r.dataset.x)); else d.textContent = base; };
  f.forEach((r) => ["pointerenter", "focus", "click"].forEach((t) => r.addEventListener(t, () => ver(r)))); cr.addEventListener("pointerleave", () => ver()); }

/* ocho ejes: al pasar el cursor se marca el polo más cercano al punto */
todos("#tens .ten").forEach((r) => { const der = parseFloat(r.querySelector("b").style.left) >= 50; r.addEventListener("pointerenter", () => r.classList.add("hv", der ? "pr" : "iz")); r.addEventListener("pointerleave", () => r.classList.remove("hv", "iz", "pr")); });
