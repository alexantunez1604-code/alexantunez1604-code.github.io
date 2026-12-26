/* Prueba del filtro de publicación. Compila en carpetas temporales con proyectos ocultos y comprueba que sus páginas, modelos, imágenes
   exclusivas, enlaces y registro no llegan a la salida, que nada publicado quedó roto y que una dependencia obligatoria detiene la compilación.
   Uso: node tools/sitio/prueba.mjs */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { leer, propias, llano } from "./datos.mjs";
const raiz = path.resolve(import.meta.dirname, "../..");
const compilar = (casos, dir) => new Promise((r) => execFile(process.execPath, [path.join(raiz, "node_modules/vite/bin/vite.js"), "build", "--outDir", dir, "--emptyOutDir", "--logLevel", "error"], { cwd: raiz, env: { ...process.env, SITIO_SIMULAR: Object.entries(casos).map((x) => x.join(":")).join(",") } }, (e, so, se) => r({ bien: !e, texto: so + se })));
const CASOS = [
  ["Gocta privado y Casa Nilo en borrador", { "gocta-andes-lodge": "privado", "casa-nilo": "borrador" }],
  ["Bicameralidad y Las Lagunas privados", { "edificio-bicameralidad": "privado", "las-lagunas": "privado" }],
  ["Un proyecto nuevo: solo se agrega su archivo", { "plantilla": "publicado" }],
  ["Alpes 2, Mástil 2, Tiendas 3A y Monte Alegre privados", { "alpes-2": "privado", "mastil-2": "privado", "tiendas-3a": "privado", "monte-alegre": "privado" }],
  ["Una propuesta de concurso privada", { "alameda-central-uni": "privado" }, "alameda-central-uni"],
  ["La Huaraca privada", { "la-huaraca": "privado" }, "la-huaraca"],
  ["Pumarrinri en borrador", { "pumarrinri-amazon-lodge": "borrador" }, "pumarrinri-amazon-lodge"]
];
const COMPLETO = await leer();
const salida = await Promise.all(CASOS.map(async ([nombre, casos, detiene]) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sitio-")), fallos = [], no = (c, t) => c && fallos.push(t), c = await compilar(casos, dir); let nota = "", frases = 0;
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
    /* ningún texto propio de un proyecto oculto, ni en las páginas ni dentro del JavaScript */
    const plano = llano(texto.replace(/&quot;/g, '"').replace(/&amp;/g, "&"));
    for (const p of COMPLETO.proyectos.filter((q) => casos[q.slug])) { const l = propias(p, D.TEXTOS_COMPARTIDOS, COMPLETO.modelos); frases += l.length; for (const t of l) no(plano.includes(t), `queda un texto de ${p.slug}: «${t.slice(0, 70)}»`); }
    for (const f of D.reservados.archivos) { no(archivos.has(f), `se publicó ${f}`); no(texto.includes(path.basename(f)), `se sigue pidiendo ${f}`); }
    for (const s of D.reservados.modelos) no(new RegExp(`slug"?: ?["'\`]${s}["'\`]`).test(texto), `el registro del navegador incluye ${s}`);
    for (const f of archivos) if (f.endsWith(".html")) for (const m of leerF(f).matchAll(/(?:href|src|data-lb)="\/([^"#?]*)/g)) { const u = m[1] === "" || m[1].endsWith("/") ? m[1] + "index.html" : m[1]; no(!archivos.has(u), `${f} apunta a /${m[1]}, que no existe`); }
    for (const f of archivos) if (f.endsWith(".html")) no(/undefined|NaN|\[\[|\[object/.test(leerF(f).replace(/<script[\s\S]*?<\/script>/g, "")), `${f} muestra un valor sin resolver`);
    { const h = leerF("bim/index.html"), n = ["cero", "un", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez"], g = h.match(/bg-inf[\s\S]*?<\/section>/)?.[0] || "", c = (g.match(/data-slug=/g) || []).length; no(c && !new RegExp(`<p>${n[c]} modelos? `, "i").test(g), `la biblioteca anuncia una cantidad distinta de ${c}`); no(Object.keys(D.modelos).length !== (h.match(/data-slug=/g) || []).length, "modelos y tarjetas no coinciden"); }
    { const h = leerF("proyectos/index.html"), a = leerF("archivo/index.html"); for (const m of h.matchAll(/archivo\/\?disciplina=([a-z-]+)/g)) no(!a.includes(`data-d="${m[1]}"`), `Proyectos enlaza a la disciplina ausente ${m[1]}`); }
    nota = `${D.proyectos.length} proyectos, ${Object.keys(D.modelos).length} modelos; ${D.reservados.archivos.length} archivos retirados; ${frases} textos propios ausentes`;
  }
  fs.rmSync(dir, { recursive: true, force: true }); return [nombre, nota, [...new Set(fallos)]];
}));
/* una mención escrita sin marcar se rechaza, esté el proyecto publicado, privado o en borrador */
for (const estado of ["publicado", "privado", "borrador"]) {
  const literal = (s) => ({ ...s, TRAYECTORIA: s.TRAYECTORIA.map((j) => (j.n === "Bienestudio Arquitectura" ? { ...j, pts: [...j.pts, "Proyecto: Gocta Andes Lodge."] } : j)) });
  const enSitio = (s) => ({ ...s, SITIO: { ...s.SITIO, descripcion: s.SITIO.descripcion + " Proyecto: Gocta Andes Lodge." } });
  const resumen = COMPLETO.proyectos.find((p) => p.slug === "gocta-andes-lodge").resumen, enFicha = (p) => (p.slug === "casa-h" ? { ...p, participacion: { ...p.participacion, alcance: resumen } } : p);
  for (const [donde, ...cambio] of [["la trayectoria", literal], ["la descripción del sitio", enSitio], ...(estado === "publicado" ? [] : [["la ficha de Casa H", undefined, enFicha]])]) {
    const e = await leer({ "gocta-andes-lodge": estado }, ...cambio).then(() => "", (x) => x.message);
    salida.push([`Gocta ${estado}, con un texto suyo sin marcar en ${donde}`, "la compilación se rechaza", /Gocta Andes Lodge/.test(e) && /marca/.test(e) ? [] : ["se aceptó"]]);
  }
  if (estado !== "publicado") { const D = await leer({ "gocta-andes-lodge": estado }); let e = ""; try { D.revisar({ "index.html": "<p>Gocta Andes Lodge</p>" }); } catch (x) { e = x.message; } salida.push([`Gocta ${estado}, escrito dentro de una plantilla`, "la compilación se rechaza", e ? [] : ["se aceptó"]]); }
}
/* textos reales con espacio inseparable, en mayúsculas o breves: copiarlos sin citar también se rechaza */
const enPerfil = (t) => [(s) => ({ ...s, TRAYECTORIA: s.TRAYECTORIA.map((j, i) => (i ? j : { ...j, pts: [...j.pts, t] })) })], enCasaH = (t) => [undefined, (p) => (p.slug === "casa-h" ? { ...p, participacion: { ...p.participacion, alcance: t } } : p)];
for (const [slug, donde, cambio, frases] of [
  ["edificio-bicameralidad", "Perfil", enPerfil, ["12 informes técnicos de adicionales con evidencia fotográfica georreferenciada.", "Diferencia de +68.1\u00a0% entre el metrado contractual y el modelado en BIM.", "Diferencia de +68.1 % entre el metrado contractual y el modelado en BIM."]],
  ["gocta-andes-lodge", "Casa H", enCasaH, ["351 uniones", "Acero A36: 13 piezas + pernería", "GOCTA ANDES LODGE", "Podio de concreto, 351\u202funiones"]]
]) for (const estado of ["privado", "borrador"]) for (const t of frases) {
  const e = await leer({ [slug]: estado }, ...cambio(t)).then(() => "", (x) => x.message);
  salida.push([`«${t.slice(0, 44)}» en ${donde}, con ${slug} ${estado}`, "la compilación se rechaza", /no está publicado/.test(e) ? [] : [e || "se aceptó"]]);
}
{ const e = await leer({}, (s) => ({ ...s, SITIO: { ...s.SITIO, descripcion: "[[casa-h:inexistente]]" } })).then(() => "", (x) => x.message); salida.push(["Cita a un texto que no existe", "la compilación se rechaza", /no existe/.test(e) ? [] : ["se aceptó"]]); }
for (const [n, nota, f] of salida) console.log(f.length ? `FALLA ${n}\n - ${f.slice(0, 8).join("\n - ")}` : `bien  ${n}: ${nota}`);
process.exit(salida.some((x) => x[2].length) ? 1 : 0);
