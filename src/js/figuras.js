/* Figuras isométricas: cada una se descarga cuando su tarjeta se acerca */
import { todos, quieto } from "./comun.js";
import "../anatomy/claro.css";
const F = {
  bim: () => import("../anatomy/bim.js"), obra: () => import("../anatomy/obra.js"), balanza: () => import("../anatomy/balanza.js"),
  concursos: () => import("../anatomy/concursos.js"), docencia: () => import("../anatomy/docencia.js"), diseno: () => import("../anatomy/diseno.js")
};
todos("[data-fig]").forEach((el) => new IntersectionObserver((en, io) => {
  if (!en[0].isIntersecting) return; io.disconnect();
  const k = el.dataset.fig, tj = el.querySelector(".m-fig"), st = tj.querySelector(".iso"), lb = tj.querySelector(".lbl"), L = JSON.parse(el.dataset.l || "null");   // lo que narra sale de la ficha
  /* con movimiento reducido, las que cuentan una secuencia no reciben los eventos que la inician; la unión y el planero pasan de un estado a otro de una vez */
  const recibe = quieto && k !== "bim" ? document.createElement("div") : tj;
  F[k]().then((m) => m.mount(st, recibe, lb, L, todos("[data-cajon]", el.closest("[data-fig-grupo]") || el), quieto));
}, { rootMargin: "400px 0px" }).observe(el));
