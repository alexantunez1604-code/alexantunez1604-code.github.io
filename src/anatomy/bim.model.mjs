/* Modelo de la figura BIM. Las cifras salen de src/bimreg.js, que genera tools/bim/registry.py
   a partir de los archivos IFC; aquí no se copia ninguna a mano. La distribución de muros que
   lleva cada bandeja es ilustrativa: la figura muestra el modelo separado por niveles. */
import REG from "../bimreg.js";

export const MODELO = REG.models.find((m) => m.slug === "gocta-1b");
export const MODELOS = REG.models.length;
export const NIVELES = MODELO.levels;
export const miles = (n) => n.toLocaleString("en-US");

/* Bandejas: cerradas, cada una apoya sobre los muros de la anterior; abiertas, separadas OPEN. */
export const TRAY_T = 2.5;
export const WALL_H = 5;
export const CLOSED = TRAY_T + WALL_H;
export const OPEN = 30;
