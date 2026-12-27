import { $ } from "./comun.js";
import "./metodo.js";
import "./figuras.js";
import "./graficos.js";

/* El regreso y la continuación siguen la procedencia. Desde el archivo, vuelven a la misma búsqueda, filtros, orden y vista, y «Siguiente» es el
   resultado siguiente; también al pasar de una ficha a otra. Desde cualquier otro lugar quedan los de la página: el grupo de Proyectos o el archivo. */
{
  const CLAVE = "archivo-consulta", de = document.referrer.startsWith(location.origin + "/") ? new URL(document.referrer) : null;
  try {
    if (de?.pathname === "/archivo/") sessionStorage.setItem(CLAVE, de.search); else if (!de?.pathname.startsWith("/proyectos/") || de.pathname === "/proyectos/") sessionStorage.removeItem(CLAVE);
    const q = sessionStorage.getItem(CLAVE), v = $("volver");
    if (q !== null) { v.href = "/archivo/" + q; v.textContent = q ? "Volver a los resultados del archivo" : "Archivo"; }
    if (q !== null) {
      /* la lista solo vale si es la de esta consulta; sin ella, o fuera de ella, se vuelve a los resultados y nunca a un proyecto ajeno */
      const g = JSON.parse(sessionStorage.getItem("archivo-lista")), l = g?.q === q ? g.l : [], i = l.findIndex((x) => x[0] === location.pathname), n = i >= 0 && l[i + 1];
      let s = $("sig"); if (!s) { s = document.createElement("a"); s.id = "sig"; s.className = "mas"; document.querySelector(".rel .st-a").prepend(s); }
      if (n) { s.href = n[0]; s.textContent = (q ? "Siguiente resultado: " : "Siguiente en el archivo: ") + n[1]; } else { s.href = "/archivo/" + q; s.textContent = q ? "Volver a los resultados" : "Volver al archivo"; }
    }
  } catch { /* sin almacenamiento, quedan los enlaces de la página */ }
}
