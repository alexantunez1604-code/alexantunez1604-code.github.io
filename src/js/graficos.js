/* Gráficos de las fichas. Cada dibujo nace completo; el cursor o el dedo solo lo consultan. */
import "../css/graficos.css";
import { $, todos } from "./comun.js";
const REPOSO = "Recorre el dibujo con el cursor o el dedo.", miles = (n) => n.toLocaleString("en-US");
const crear = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const seguir = (viz, mover, salir) => { ["pointermove", "pointerdown"].forEach((t) => viz.addEventListener(t, mover)); viz.addEventListener("pointerleave", salir); };

const V = {
  /* 12 informes: hojas apiladas */
  inf(viz, vd) {
    const h = Array.from({ length: 12 }, (_, k) => { const e = crear("i", "sh1"); e.style.setProperty("--k", k); e.dataset.n = String(k + 1).padStart(2, "0"); viz.append(e); return e; });
    const ver = (k) => { h.forEach((s, i) => s.classList.toggle("hv", i === k)); vd.textContent = k < 0 ? REPOSO : `Informe ${k + 1} de 12, con evidencia fotográfica georreferenciada.`; };
    seguir(viz, (e) => { const b = viz.getBoundingClientRect(); ver(Math.max(0, Math.min(11, Math.round((e.clientX - b.left - 20) / ((b.width - 40) / 11))))); }, () => ver(-1));
  },
  /* +68.1 %: dos barras con la diferencia marcada */
  met(viz, vd) {
    viz.innerHTML = '<div class="row r1"><span class="lb2">Metrado contractual</span><div class="mbar mb1"></div></div><div class="row r2"><span class="lb2">Metrado ejecutado (as-built en BIM)</span><div class="mbar mb2"><i class="base"></i><i class="diff"><b>+68.1 %</b></i></div></div><i class="ref"></i>';
    const T = { r1: "Metrado contractual: es la base, 100.", base: "Metrado ejecutado, validado con el as-built modelado en BIM: 168.1 sobre esa base de 100.", diff: "Lo ejecutado superó al contrato en 68.1 %. El as-built modelado sustentó la diferencia y se aprobaron los adicionales." };
    const ver = (k) => { viz.classList.toggle("hd", k === "diff"); viz.querySelector(".r1").classList.toggle("hv", k === "r1"); viz.querySelector(".r2").classList.toggle("hv", k === "base"); vd.textContent = T[k] || REPOSO; };
    seguir(viz, (e) => { const t = e.target.closest(".diff,.base,.r1"); ver(t && (t.classList.contains("diff") ? "diff" : t.classList.contains("base") ? "base" : "r1")); }, () => ver());
  },
  /* 197 puntos de drenaje */
  dre(viz, vd) {
    const p = Array.from({ length: 200 }, (_, i) => { const e = crear("i", i < 197 ? "ok" : "z"); viz.append(e); return e; }); viz.classList.add("done"); let cur = -1;
    const cerca = (k) => [k - 1, k + 1, k - 20, k + 20].filter((j) => j >= 0 && j < 197);
    const ver = (k) => { if (k === cur) return; if (cur >= 0) { p[cur].classList.remove("hv"); cerca(cur).forEach((j) => p[j].classList.remove("nr")); } cur = k; if (k >= 0) { p[k].classList.add("hv"); cerca(k).forEach((j) => p[j].classList.add("nr")); } vd.textContent = k < 0 ? REPOSO : `Punto ${k + 1} de 197, contrastado con el proyecto aprobado.`; };
    seguir(viz, (e) => { const b = viz.getBoundingClientRect(), c = Math.floor(((e.clientX - b.left) / b.width) * 20), r = Math.floor(((e.clientY - b.top) / b.height) * 10), k = Math.max(0, Math.min(19, c)) + 20 * Math.max(0, Math.min(9, r)); ver(k < 197 ? k : -1); }, () => ver(-1));
  },
  /* 2,981 m²: una celda por metro cuadrado */
  ench(viz, vd) {
    const cv = crear("canvas"), x = cv.getContext("2d"), linea = crear("i", "scan"), F = 24, TOT = 2981, C = Math.ceil(TOT / F); let n = TOT; viz.append(cv, linea);
    const dibujar = () => { const W = viz.clientWidth, H = viz.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!W) return; if (cv.width !== Math.round(W * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); } x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); const w = W / C, h = H / F, g = Math.max(0.6, w * 0.16); for (let i = 0; i < TOT; i++) { const c = Math.floor(i / F), r = i % F; x.fillStyle = i < n ? (((c * 7 + r * 13) % 11) < 2 ? "#3A3F40" : "#181B1C") : "#D9D8D2"; x.fillRect(c * w + g / 2, r * h + g / 2, w - g, h - g); } linea.style.left = (n / TOT) * W + "px"; };
    const ver = (m) => { n = m; viz.classList.toggle("hd", m < TOT); dibujar(); vd.textContent = m < TOT ? `${miles(m)} m² controlados. Cada celda es 1 m².` : REPOSO; };
    seguir(viz, (e) => { const b = viz.getBoundingClientRect(); ver(Math.max(0, Math.min(TOT, Math.round(((e.clientX - b.left) / b.width) * TOT)))); }, () => ver(TOT));
    new ResizeObserver(dibujar).observe(viz); dibujar();
  }
};
todos(".num[data-k]").forEach((c) => { const viz = c.querySelector(".viz"); viz.classList.add("v-" + c.dataset.k); V[c.dataset.k](viz, c.querySelector(".vd")); });

/* 24 departamentos */
todos(".oxa").forEach((o) => { const g = o.querySelector(".oxa-g"), t = o.querySelector(".cap"), base = t.textContent, c = [...g.children], n = c.length;
  const ver = (k) => { c.forEach((e, i) => e.classList.toggle("hv", i === k)); t.textContent = k < 0 ? base : `Departamento ${k + 1} de ${n}: 6 ml de mueblería, 6 puertas y 15 m² de enchape.`; };
  seguir(g, (e) => { const i = c.indexOf(e.target.closest("i")); if (i >= 0) ver(i); }, () => ver(-1)); });

/* correlaciones */
const cr = $("corrRows");
if (cr) { const d = $("corrD"), base = d.textContent, f = todos(".cr", cr);
  const ver = (r) => { f.forEach((x) => x.classList.toggle("hv", x === r)); if (r) d.replaceChildren(crear("b", "", r.dataset.n), crear("span", "", r.dataset.x)); else d.textContent = base; };
  f.forEach((r) => ["pointerenter", "focus", "click"].forEach((t) => r.addEventListener(t, () => ver(r)))); cr.addEventListener("pointerleave", () => ver()); }

/* ocho ejes: al pasar el cursor se marca el polo más cercano al punto */
todos("#tens .ten").forEach((r) => { const der = parseFloat(r.querySelector("b").style.left) >= 50; r.addEventListener("pointerenter", () => r.classList.add("hv", der ? "pr" : "iz")); r.addEventListener("pointerleave", () => r.classList.remove("hv", "iz", "pr")); });
