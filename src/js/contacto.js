/* Cajetín de encargo: arma el asunto y el mensaje, que se abren en el correo o se copian. No envía nada por su cuenta. */
import { $, todos, copiar } from "./comun.js";
const f = $("enc"), correo = f.dataset.correo, temas = todos("#topics [data-t]"), campos = ["encU", "encP", "encN", "encD"].map($), [u, p, n, d] = campos;
const extra = { "informe-de-investigacion": "Informe de investigación" };
let tema = "";
const una = (v) => v.replace(/\s+/g, " ").trim();
function armar() {
  const L = ["Hola, Alexander:", "", "Quisiera consultarte por un encargo.", ""];
  if (tema) L.push("Tipo: " + tema); if (una(u.value)) L.push("Ubicación: " + una(u.value)); if (una(p.value)) L.push("Plazo previsto: " + una(p.value));
  if (L.at(-1)) L.push(""); const det = d.value.replace(/\r/g, "").trim(); if (det) L.push(det, "");
  L.push(una(n.value) ? "Gracias,\n" + una(n.value) : "Gracias.");
  return { asunto: tema ? "Consulta · " + tema : "Consulta de proyecto", texto: L.join("\n") };
}
function ver() { const m = armar(); $("subjT").textContent = m.asunto; $("encPv").textContent = m.texto; $("encMail").href = `mailto:${correo}?subject=${encodeURIComponent(m.asunto)}&body=${encodeURIComponent(m.texto.replace(/\n/g, "\r\n"))}`; }
const elegir = (t) => { tema = t; temas.forEach((b) => b.setAttribute("aria-pressed", b.dataset.t === t)); ver(); };
temas.forEach((b) => b.addEventListener("click", () => elegir(tema === b.dataset.t ? "" : b.dataset.t)));
campos.forEach((c) => c.addEventListener("input", ver));
f.addEventListener("submit", (e) => e.preventDefault());
$("subjB").addEventListener("click", (e) => copiar(e.currentTarget, armar().asunto, "Asunto copiado", $("subjT")));
$("encCopy").addEventListener("click", (e) => copiar(e.currentTarget, armar().texto, "Mensaje copiado", $("encPv")));
$("mailB").addEventListener("click", (e) => copiar(e.currentTarget, correo, "Correo copiado", $("mailT")));
const t = new URLSearchParams(location.search).get("tema") || "";
elegir(temas.find((b) => b.dataset.s === t)?.dataset.t || (Object.hasOwn(extra, t) ? extra[t] : ""));
