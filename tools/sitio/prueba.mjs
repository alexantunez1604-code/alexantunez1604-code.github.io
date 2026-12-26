/* Prueba del filtro de publicación: compila en una carpeta temporal con un proyecto privado y otro en borrador, ambos con modelos,
   y comprueba que ni sus páginas, ni sus modelos, ni sus imágenes exclusivas, ni su registro llegan a la salida. Uso: node tools/sitio/prueba.mjs */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { leer } from "./datos.mjs";
const casos = { "gocta-andes-lodge": "privado", "casa-nilo": "borrador" };
process.env.SITIO_SIMULAR = Object.entries(casos).map((x) => x.join(":")).join(",");
const { build } = await import("vite"), dir = fs.mkdtempSync(path.join(os.tmpdir(), "sitio-")), raiz = path.resolve(import.meta.dirname, "../..");
await build({ root: raiz, logLevel: "error", build: { outDir: dir, emptyOutDir: true } });
const archivos = fs.readdirSync(dir, { recursive: true }).map((f) => f.replace(/\\/g, "/")), texto = archivos.filter((f) => /\.(html|js|xml)$/.test(f)).map((f) => fs.readFileSync(path.join(dir, f), "utf8")).join("\n");
const D = await leer(casos), fallos = [], no = (c, t) => c && fallos.push(t);
no(D.proyectos.length !== 18, `se esperaban 18 proyectos y hay ${D.proyectos.length}`);
no(Object.keys(D.modelos).length !== 7, `se esperaban 7 modelos y hay ${Object.keys(D.modelos).length}`);
Object.keys(casos).forEach((s) => { no(archivos.some((f) => f.startsWith(`proyectos/${s}/`)), `existe la página de ${s}`); no(texto.includes(`proyectos/${s}/`), `queda un enlace a ${s}`); });
D.reservados.archivos.forEach((f) => no(archivos.includes(f), `se publicó ${f}`));
D.reservados.modelos.forEach((s) => no(new RegExp(`slug"?: ?["'\`]${s}["'\`]`).test(texto), `el registro del navegador incluye ${s}`));
no(!archivos.includes("models/m-pumarrinri-mod3a.bim"), "se retiró por error un modelo publicado");
fs.rmSync(dir, { recursive: true, force: true });
console.log(fallos.length ? "FALLA:\n - " + fallos.join("\n - ") : `Correcto: ${D.reservados.modelos.length} modelos y ${D.reservados.archivos.length} archivos reservados quedan fuera de la salida.`);
process.exit(fallos.length ? 1 : 0);
