/* Prueba del filtro de publicación. Compila en carpetas temporales con proyectos ocultos y comprueba que sus páginas, modelos, imágenes
   exclusivas, enlaces y registro no llegan a la salida, que nada publicado quedó roto y que una dependencia obligatoria detiene la compilación.
   Uso: node tools/sitio/prueba.mjs */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { leer } from "./datos.mjs";
const raiz = path.resolve(import.meta.dirname, "../..");
const compilar = (casos, dir) => new Promise((r) => execFile(process.execPath, [path.join(raiz, "node_modules/vite/bin/vite.js"), "build", "--outDir", dir, "--emptyOutDir", "--logLevel", "error"], { cwd: raiz, env: { ...process.env, SITIO_SIMULAR: Object.entries(casos).map((x) => x.join(":")).join(",") } }, (e, so, se) => r({ bien: !e, texto: so + se })));
const CASOS = [
  ["Gocta privado y Casa Nilo en borrador", { "gocta-andes-lodge": "privado", "casa-nilo": "borrador" }],
  ["Bicameralidad y Las Lagunas privados", { "edificio-bicameralidad": "privado", "las-lagunas": "privado" }],
  ["Un proyecto nuevo: solo se agrega su archivo", { "plantilla": "publicado" }],
  ["La Huaraca privada", { "la-huaraca": "privado" }, "la-huaraca"],
  ["Pumarrinri en borrador", { "pumarrinri-amazon-lodge": "borrador" }, "pumarrinri-amazon-lodge"]
];
const salida = await Promise.all(CASOS.map(async ([nombre, casos, detiene]) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sitio-")), fallos = [], no = (c, t) => c && fallos.push(t), c = await compilar(casos, dir); let nota = "";
  if (detiene) { no(c.bien, "la compilación debió detenerse"); no(!c.texto.includes(`«${detiene}» no está publicado`), "falta el motivo"); nota = "la compilación se detiene y explica la dependencia"; }
  else if (!c.bien) fallos.push("no compiló: " + c.texto.slice(0, 300));
  else {
    const archivos = new Set(fs.readdirSync(dir, { recursive: true }).map((f) => f.replace(/\\/g, "/"))), leerF = (f) => fs.readFileSync(path.join(dir, f), "utf8"), texto = [...archivos].filter((f) => /\.(html|js|css|xml)$/.test(f)).map(leerF).join("\n"), D = await leer(casos);
    for (const s of Object.keys(casos).filter((x) => casos[x] === "publicado")) {
      for (const f of [`proyectos/${s}/index.html`]) no(!archivos.has(f), `falta ${f}`);
      for (const f of ["archivo/index.html", "sitemap.xml"]) no(!leerF(f).includes(`proyectos/${s}/`), `${f} no lo incluye`);
      no(!leerF("archivo/index.html").includes(`${D.proyectos.length} registros`), "el contador del archivo no cambió");
    }
    for (const s of Object.keys(casos).filter((x) => casos[x] !== "publicado")) { no(archivos.has(`proyectos/${s}/index.html`), `existe la página de ${s}`); no(texto.includes(`proyectos/${s}/`), `queda un enlace a ${s}`); }
    for (const f of D.reservados.archivos) { no(archivos.has(f), `se publicó ${f}`); no(texto.includes(path.basename(f)), `se sigue pidiendo ${f}`); }
    for (const s of D.reservados.modelos) no(new RegExp(`slug"?: ?["'\`]${s}["'\`]`).test(texto), `el registro del navegador incluye ${s}`);
    for (const f of archivos) if (f.endsWith(".html")) for (const m of leerF(f).matchAll(/(?:href|src|data-lb)="\/([^"#?]*)/g)) { const u = m[1] === "" || m[1].endsWith("/") ? m[1] + "index.html" : m[1]; no(!archivos.has(u), `${f} apunta a /${m[1]}, que no existe`); }
    nota = `${D.proyectos.length} proyectos, ${Object.keys(D.modelos).length} modelos; ${D.reservados.archivos.length} archivos retirados`;
  }
  fs.rmSync(dir, { recursive: true, force: true }); return [nombre, nota, [...new Set(fallos)]];
}));
for (const [n, nota, f] of salida) console.log(f.length ? `FALLA ${n}\n - ${f.slice(0, 8).join("\n - ")}` : `bien  ${n}: ${nota}`);
process.exit(salida.some((x) => x[2].length) ? 1 : 0);
