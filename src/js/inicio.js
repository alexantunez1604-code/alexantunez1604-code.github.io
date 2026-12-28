import { quieto } from "./comun.js";
import { portada3d } from "./portada3d.js";
import "./metodo.js";
import "../css/inicio.css";
import "./cinta.js";
/* Enlaces de la versión anterior (#bim, #obra…): se resuelven sin dejar rastro en el historial */
const ANCLAS = JSON.parse(document.getElementById("anclas").textContent);
const resolver = () => { const d = Object.hasOwn(ANCLAS, location.hash.slice(1)) && ANCLAS[location.hash.slice(1)]; if (d) location.replace(d); return d; };
addEventListener("hashchange", resolver);
if (!resolver()) portada3d();

/* la línea bajo la cabecera aparece al dejar la primera lámina */
const cab = document.querySelector(".cab"), linea = () => cab.classList.toggle("baja", scrollY > 8);
addEventListener("scroll", linea, { passive: true }); linea();

/* los proyectos entran al llegar a ellos, una vez; los que ya quedaron arriba o reciben el foco se muestran sin esperar */
const sele = document.getElementById("seleccion");
if (sele && !quieto) {
  const casos = sele.querySelectorAll(".cs"), ve = (e) => { e.classList.add("ve"); mira.unobserve(e); };
  const mira = new IntersectionObserver((l) => l.forEach((i) => { if (i.isIntersecting || i.boundingClientRect.bottom < 0) ve(i.target); }), { threshold: .35 });
  sele.classList.add("anima"); casos.forEach((c) => { mira.observe(c); c.addEventListener("focusin", () => ve(c)); });
}
