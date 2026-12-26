/* Prueba del filtro de publicación. Compila en carpetas temporales con proyectos ocultos y comprueba que sus páginas, modelos, imágenes
   exclusivas, enlaces y registro no llegan a la salida, que nada publicado quedó roto y que una dependencia obligatoria detiene la compilación.
   Uso: node tools/sitio/prueba.mjs */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { leer, propias, llano } from "./datos.mjs";
import { rutas } from "../../src/plantillas/rutas.mjs";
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
    for (const p of COMPLETO.proyectos.filter((q) => casos[q.slug])) { const l = propias(p, [...D.TEXTOS_COMPARTIDOS, ...D.TRAYECTORIA.map((j) => j.n)], COMPLETO.modelos); frases += l.length; for (const t of l) no(plano.includes(t), `queda un texto de ${p.slug}: «${t.slice(0, 70)}»`); }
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
  ["gocta-andes-lodge", "Casa H", enCasaH, ["351 uniones", "Acero A36: 13 piezas + pernería", "GOCTA ANDES LODGE", "Podio de concreto, 351\u202funiones"]],
  ["alpes-2", "Casa H", enCasaH, ["144 puertas", "360 m² de enchape en baños y cocinas"]],
  ["las-lagunas", "Casa H", enCasaH, ["Casa 1: 320 m²", "Piscina de la casa 1"]],
  ...[["Casa H", enCasaH], ["Perfil", enPerfil]].flatMap(([d, f]) => [["alpes-2", d, f, ["Departamento 1 de 24: 6 ml de mueblería, 6 puertas y 15 m² de enchape.", "Departamento 24 de 24: 6 ml de mueblería, 6 puertas y 15 m² de enchape.", "de 24: 6 ml de mueblería, 6 puertas y 15 m² de enchape."]], ["edificio-bicameralidad", d, f, ["Informe 3 de 12, con evidencia fotográfica georreferenciada.", "de 12, con evidencia fotográfica georreferenciada.", "Punto 120 de 197, contrastado con el proyecto aprobado.", "de 197, contrastado con el proyecto aprobado."]], ["monte-alegre", d, f, ["1,204 m² controlados. Cada celda es 1 m².", "m² controlados. Cada celda es 1 m²."]], ["tiendas-3a", d, f, ["Cliente: Grupo AJE", "Tienda para Grupo AJE · feb. a mar. 2026"]]])
]) for (const estado of ["privado", "borrador"]) for (const t of frases) {
  const e = await leer({ [slug]: estado }, ...cambio(t)).then(() => "", (x) => x.message);
  salida.push([`«${t.slice(0, 44)}» en ${donde}, con ${slug} ${estado}`, "la compilación se rechaza", /no está publicado/.test(e) ? [] : [e || "se aceptó"]]);
}
for (const [nombre, simular, cambio] of [
  ["Cita a una clave que no existe", {}, (s) => ({ ...s, SITIO: { ...s.SITIO, descripcion: "[[casa-h:inexistente]]" } })],
  ["Cita a una clave que no existe, de un proyecto privado", { "casa-h": "privado" }, (s) => ({ ...s, SITIO: { ...s.SITIO, descripcion: "[[casa-h:inexistente]]" } })],
  ["Cita con una errata en el nombre del proyecto", {}, (s) => ({ ...s, TRAYECTORIA: JSON.parse(JSON.stringify(s.TRAYECTORIA).replace("[[edificio-bicameralidad:informes]]", "[[edificio-bicamerralidad:informes]]")) })],
  ["Fila de coordinación con una errata en el proyecto", {}, (s) => ({ ...s, COORDINACION: s.COORDINACION.map((c, i) => (i ? c : [c[0], c[1], "bicameralida"])) })]
]) { const e = await leer(simular, cambio).then(() => "", (x) => x.message); salida.push([nombre, "la compilación se rechaza", /referencias que no existen/.test(e) ? [] : [e || "se aceptó"]]); }
/* cada proyecto que puede ocultarse, por separado y en los dos estados: las páginas se generan sin él, y ningún dato con cifras de su ficha
   puede escribirse en otra página. Los datos se toman del HTML con un extractor propio, distinto del que usa la guardia */
{
  const fijos = new Set(COMPLETO.DEPENDENCIAS.map(([s]) => s)), web = rutas(COMPLETO), fallos = []; let casos = 0, datos = 0;
  for (const p of COMPLETO.proyectos.filter((q) => !fijos.has(q.slug))) {
    const h = web[`proyectos/${p.slug}/index.html`].replace(/<aside class="sec rel"[\s\S]*?<\/aside>|<(script|style|svg|nav|header class="cab|footer)\b[\s\S]*?<\/(script|style|svg|nav|header|footer)>/g, "").match(/<main[\s\S]*<\/main>/)[0], nodos = h.split(/<\/?(?:p|dt|dd|li|h[1-6]|span|small|div|figcaption|strong|b|td|th|summary|a|section|article)\b[^>]*>/).map((t) => t.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim()).filter(Boolean);
    /* alcance: se copian los datos de más de siete caracteres con al menos una palabra de tres letras. Una cantidad suelta («1 mm», «144 ml», «320 m²»)
       no identifica un proyecto y se admite; unida a su descripción («Casa 1: 320 m²», «144 puertas») se rechaza. El botón del visor no es un dato */
    const conDato = nodos.filter((t) => t !== "Recorrer en 3D" && t.length > 7 && /\p{L}{3,}/u.test(t) && /\d/.test(t.replaceAll(p.periodo?.etiqueta || "\u0001", "").replace(/(19|20)\d\d(?!\d)/g, "")));
    /* además, cada frase larga de la ficha por separado, y lo que sus gráficos escriben al recorrerlos */
    const sueltos = [...COMPLETO.TEXTOS_COMPARTIDOS, ...COMPLETO.TRAYECTORIA.map((j) => j.n), ...p.disciplinas, p.participacion?.cargo || "", "Recorre el dibujo con el cursor o el dedo.", "Escríbeme con el tipo de encargo, la ubicación y el plazo previsto."].filter(Boolean).sort((a, b) => b.length - a.length);     // cargo, empleador, disciplinas e interfaz no se protegen
    const resto = (t) => sueltos.reduce((a, x) => a.replaceAll(x, ""), t).replace(/[^\p{L}]/gu, "").length;
    const largas = nodos.flatMap((t) => t.split(/(?<=[.;:!?])\s+/)).filter((t) => t.length > 24 && !COMPLETO.TEXTOS_COMPARTIDOS.map(llano).includes(llano(t)) && resto(t) > 11), G = [...h.matchAll(/data-l="([^"]*)"/g)].flatMap(([, l], i) => { const t = l.replace(/&quot;/g, '"'), n = [...h.matchAll(/data-total="(\d*)"/g)][i]?.[1] || (h.match(/class="oxa-g"[\s\S]*?<\/div>/)?.[0].match(/<i>/g) || []).length; return (t[0] === "{" && t[1] === '"' ? Object.values(JSON.parse(t)) : [t]).filter((x) => x.includes("{k}")).flatMap((x) => [1, 7].map((k) => x.replace("{k}", k).replace("{n}", n))); });
    conDato.push(...largas, ...G);
    for (const estado of ["privado", "borrador"]) {
      casos++; let D; try { D = await leer({ [p.slug]: estado }); const m = D.revisar(rutas(D)); if (Object.values(m).some((t) => t.includes(`proyectos/${p.slug}/`))) fallos.push(`queda un enlace a ${p.slug}`); if (p.slug === "edificio-bicameralidad" && !/id="coord-bim"[\s\S]*?proyectos\/las-lagunas\//.test(m["bim/index.html"])) fallos.push("la biblioteca pierde la coordinación de Las Lagunas"); } catch (e) { fallos.push(`${p.slug} ${estado}: ${e.message}`); continue; }
      for (const t of new Set(conDato)) { datos++; let e = ""; try { D.revisar({ "prueba.html": `<p>Se ve así: ${t}</p>` }); } catch (x) { e = x.message; } if (!e) fallos.push(`se aceptó «${t.slice(0, 90)}» de ${p.slug}, ${estado}`); }
    }
  }
  salida.push(["Cada proyecto oculto por separado", `${casos} casos se generan sin él; ${datos} datos copiados de su ficha, todos rechazados`, fallos]);
}
for (const [n, nota, f] of salida) console.log(f.length ? `FALLA ${n}\n - ${f.slice(0, 40).join("\n - ")}` : `bien  ${n}: ${nota}`);
process.exit(salida.some((x) => x[2].length) ? 1 : 0);
