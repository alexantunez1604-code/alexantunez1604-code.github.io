/* Genera src/anatomy/concursos.gen.js: el planero de Concursos en reposo, con los cajones cerrados.
   Uso: node tools/anatomy/concursos/build.mjs */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../../src/anatomy/kit/iso-kit.mjs";
import { WIDTH, HEIGHT, bodyAt, viewAt } from "../../../src/anatomy/concursos.geo.mjs";
import { CAJONES } from "../../../src/anatomy/concursos.model.mjs";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "../../../src/anatomy/concursos.gen.js");
const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label: `Planero de tres cajones: ${CAJONES.map((c) => (c.laminas ? `${c.titulo}, ${c.laminas} láminas` : `${c.titulo}, un informe de ${c.paginas} páginas`)).join("; ")}. Al pasar el cursor se abre cada cajón.`,
  body: [`<g data-part="planero">${bodyAt(CAJONES.map(() => 0))}</g>`],
});
const framed = svg.replace(/viewBox="[^"]*"/, `viewBox="${viewAt(0)}"`);
writeFileSync(OUT, `/* generado por tools/anatomy/concursos/build.mjs: no editar a mano */\nexport default ${JSON.stringify(framed)};\n`);
console.log("escrito", OUT, (svg.length / 1024).toFixed(1) + " KB");
