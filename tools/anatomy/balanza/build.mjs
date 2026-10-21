/* Genera src/anatomy/balanza.gen.js: el SVG de la balanza en reposo, ya suelta y marcando la cifra real.
   Uso: node tools/anatomy/balanza/build.mjs */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../../src/anatomy/kit/iso-kit.mjs";
import { WIDTH, HEIGHT, PAD_DOWN, figureBody } from "../../../src/anatomy/balanza.geo.mjs";
import { PHI_TARGET, EXCESO } from "../../../src/anatomy/balanza.model.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "../../../src/anatomy/balanza.gen.js");

const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label: `Balanza de cruz. En el platillo izquierdo, una pesa de 100: el metrado contractual. En el derecho, la misma pesa de 100 más otra de ${EXCESO}: el metrado ejecutado. Al soltar la traba, el brazo baja hacia el ejecutado y el fiel marca +${EXCESO} % en la escala.`,
  body: figureBody(PHI_TARGET, PAD_DOWN),
});

writeFileSync(OUT, `/* generado por tools/anatomy/balanza/build.mjs: no editar a mano */\nexport default ${JSON.stringify(svg)};\n`);
console.log("escrito", OUT, (svg.length / 1024).toFixed(1) + " KB");
