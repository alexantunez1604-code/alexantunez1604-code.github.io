import { $ } from "./comun.js";
import "./metodo.js";
import "./figuras.js";
import "./graficos.js";

/* Si se llegó desde el archivo, el enlace de regreso conserva la búsqueda, los filtros, el orden y la vista. También al pasar de una ficha a otra.
   Con un acceso directo lleva al archivo completo. */
{
  const CLAVE = "archivo-consulta", de = document.referrer.startsWith(location.origin + "/") ? new URL(document.referrer) : null;
  try {
    if (de?.pathname === "/archivo/") sessionStorage.setItem(CLAVE, de.search); else if (!de?.pathname.startsWith("/proyectos/") || de.pathname === "/proyectos/") sessionStorage.removeItem(CLAVE);
    const q = sessionStorage.getItem(CLAVE); if (q) { const a = $("volver"); a.href = "/archivo/" + q; a.textContent = "Volver a los resultados del archivo"; }
  } catch { /* sin almacenamiento, queda el enlace general */ }
}
