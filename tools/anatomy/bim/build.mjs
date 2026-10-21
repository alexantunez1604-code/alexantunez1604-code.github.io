/* Genera src/anatomy/bim.gen.js: el SVG de la maqueta BIM en reposo (bandejas abiertas, un nivel por bandeja).
   Uso: node tools/anatomy/bim/build.mjs */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../../src/anatomy/kit/iso-kit.mjs";
import { WIDTH, HEIGHT, figureBody, zOpen } from "../../../src/anatomy/bim.geo.mjs";
import { MODELO, NIVELES } from "../../../src/anatomy/bim.model.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "../../../src/anatomy/bim.gen.js");

const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label: `Maqueta desmontable del ${MODELO.title} de ${MODELO.proj}: ${NIVELES} bandejas, una por nivel del modelo, que corren por cuatro columnas guía y se separan para mostrar los muros de cada nivel.`,
  body: figureBody([...Array(NIVELES)].map((_, i) => zOpen(i))),
});

writeFileSync(OUT, `/* generado por tools/anatomy/bim/build.mjs: no editar a mano */\nexport default ${JSON.stringify(svg)};\n`);
console.log("escrito", OUT, (svg.length / 1024).toFixed(1) + " KB");
