import "./comun.js";
import { ANCLAS } from "../../contenido/sitio.mjs";
import { portada3d } from "./portada3d.js";
import "./metodo.js";
import "./figuras.js";
/* Enlaces de la versión anterior (#bim, #obra…): se resuelven sin dejar rastro en el historial */
const resolver = () => { const d = Object.hasOwn(ANCLAS, location.hash.slice(1)) && ANCLAS[location.hash.slice(1)]; if (d) location.replace(d); return d; };
addEventListener("hashchange", resolver);
if (!resolver()) portada3d();
