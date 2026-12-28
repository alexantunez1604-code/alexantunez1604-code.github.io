/* Prueba del filtro de publicación. Compila en carpetas temporales con proyectos ocultos y comprueba que sus páginas, modelos, imágenes
   exclusivas, enlaces y registro no llegan a la salida, que nada publicado quedó roto y que una dependencia obligatoria detiene la compilación.
   Uso: node tools/sitio/prueba.mjs */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { leer, propias, llano, enLetras } from "./datos.mjs";
import { rutas } from "../../src/plantillas/rutas.mjs";
import { esc } from "../../src/plantillas/base.mjs";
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
const COMPLETO = await leer(), mayus = (t) => t[0].toUpperCase() + t.slice(1);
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
/* alta mínima: solo los campos obligatorios. Y diferencia entre un alta ordinaria (archivo) y una con recorrido (además, Proyectos) o con lugar en el inicio */
{
  const minima = (extra = {}) => (p) => (p.slug === "plantilla" ? { slug: p.slug, titulo: p.titulo, subtitulo: p.subtitulo, disciplinas: p.disciplinas, naturaleza: p.naturaleza, resumen: p.resumen, portada: p.portada, bloques: p.bloques, ...extra } : p), igual = (s) => s, en = (h) => h.includes("proyectos/plantilla/");
  for (const estado of ["publicado", "borrador"]) { const f = []; try { const D = await leer({ plantilla: estado }, igual, minima()), w = D.revisar(rutas(D)), h = w["proyectos/plantilla/index.html"] || ""; if (en(w["archivo/index.html"]) !== (estado === "publicado")) f.push("su presencia en el archivo no corresponde"); if (estado === "publicado" && (/undefined|\[object|NaN/.test(h.replace(/<script[\s\S]*?<\/script>/g, "")) || (h.match(/class="tj /g) || []).length !== 3)) f.push("la ficha queda incompleta"); } catch (e) { f.push(e.message); } salida.push([`Alta mínima, ${estado}`, "se genera solo con los campos obligatorios", f]); }
  { const e = await leer({ plantilla: "borrador" }, igual, minima({ naturaleza: "Colaboración profesional" })).then(() => "", (x) => x.message); salida.push(["Alta mínima de una colaboración sin créditos", "la compilación se rechaza", /debe llevar créditos/.test(e) ? [] : [e || "se aceptó"]]); }
  for (const [n, per, motivo] of [["mal escrito", { inicio: "2026-13", fin: 2026, etiqueta: "2026" }, /inicio y fin/], ["invertido", { inicio: "2026-05", fin: "2026-02", etiqueta: "2026" }, /antes de empezar/]]) { const e = await leer({ plantilla: "borrador" }, igual, minima({ periodo: per })).then(() => "", (x) => x.message); salida.push([`Periodo ${n}`, "la compilación se rechaza", motivo.test(e) ? [] : [e || "se aceptó"]]); }
  for (const [n, sel, sitios] of [["ordinaria", {}, [true, false, false]], ["con recorrido y primera en el inicio", { recorrido: ["bim", 3], inicio: 0.5 }, [true, true, true]], ["con recorrido y quinta en el inicio", { recorrido: ["docencia", 9], inicio: 9 }, [true, true, false]]]) { const D = await leer({ plantilla: "publicado" }, igual, minima(sel)), w = rutas(D), v = ["archivo/index.html", "proyectos/index.html", "index.html"].map((r) => en(w[r])), li = w["archivo/index.html"].match(/<li class="ar"(?:(?!<\/li>)[\s\S])*proyectos\/plantilla\/[\s\S]*?<\/li>/)?.[0] || ""; salida.push([`Alta ${n}`, "aparece donde corresponde: archivo, proyectos, inicio", [...(String(v) === String(sitios) ? [] : ["apareció en " + v]), ...(/class="ar-n"/.test(li) && /class="ar-i[\s\S]*<img/.test(li) ? [] : ["le falta su fila de índice o su imagen de galería"])]]); }
  /* una sola fuente: el cambio en la ficha llega a todas las páginas que lo muestran */
  const cambia = (p) => (p.slug === "la-huaraca" ? { ...p, titulo: "Título Prueba", lugar: "Lugar Prueba", resumen: "Resumen de prueba.", estado: "Estado Prueba", periodo: { ...p.periodo, etiqueta: "Fecha Prueba" }, participacion: { ...p.participacion, alcance: "Rol de prueba." }, cantidades: { ...p.cantidades, alto: 99 }, creditos: [["Institución", "Escuela Prueba"], ["Equipo", "Equipo Prueba"]] } : p.slug === "pumarrinri-amazon-lodge" ? { ...p, titulo: "Lodge Prueba", creditos: [["Proyecto", "Estudio Prueba"]] } : p);
  const w = rutas(await leer({}, igual, cambia)), f = [], met = (h) => h.match(/<div class="etp[^"]*"[\s\S]*?class="pl-scan"[\s\S]*?<\/span>[\s\S]*?<\/span>/)[0];
  for (const r of ["index.html", "proyectos/la-huaraca/index.html"]) { const m = met(w[r]); for (const t of ["Título Prueba", "Lugar Prueba", "Resumen de prueba.", "Estado Prueba · fecha prueba", "Rol de prueba.", ">99<", ">99 m<", "Escuela Prueba", "Equipo Prueba"]) if (!m.includes(t)) f.push(`${r}: el Método no muestra «${t}»`); if (/>12<|>12 m<|Ejecutada · febrero/.test(m)) f.push(`${r}: queda un dato anterior`); if (/AOZ Arquitectos|Escuela de Teatro Puckllay/.test(w[r])) f.push(`${r}: queda un crédito anterior`); }
  if (!/hx-cap[\s\S]{0,120}Módulo 3A · Lodge Prueba[\s\S]{0,60}Proyecto: Estudio Prueba</.test(w["index.html"])) f.push("la portada no toma el título y el crédito de su proyecto");
  salida.push(["Un cambio en la ficha de La Huaraca y en la de Pumarrinri", "llega al Método y a la portada", f]);
  /* créditos de los modelos: salen de su proyecto, y solo cambian los suyos */
  const antes = rutas(COMPLETO), n = (h, t) => h.split(t).length - 1, g = [], quiere = (r, t, x) => { const v = n(w[r], t); if (v !== x) g.push(`${r}: «${t}» aparece ${v} veces, no ${x}`); }, B = "Bienestudio Arquitectura";
  quiere("proyectos/pumarrinri-amazon-lodge/index.html", "Estudio Prueba", 3); quiere("proyectos/pumarrinri-amazon-lodge/index.html", B, 0); quiere("bim/index.html", "Proyecto: Estudio Prueba", 2); quiere("bim/index.html", "<small>Lodge Prueba</small>", 2); quiere("bim/index.html", "<small>Pumarrinri Amazon Lodge</small>", 0); quiere("bim/index.html", B, n(antes["bim/index.html"], B) - 2); quiere("index.html", "Estudio Prueba", 1); quiere("index.html", B, 0);
  for (const r of ["proyectos/gocta-andes-lodge/index.html", "proyectos/hotel-tucan-suites/index.html"]) if (n(w[r], B) !== n(antes[r], B)) g.push(`${r} cambió y no debía`);
  salida.push(["Un cambio de estudio en Pumarrinri", "llega a la portada, su ficha, sus dos modelos y la biblioteca, sin tocar otros proyectos", g]);
  /* un campo a la vez, en cada proyecto: título, subtítulo, lugar, fecha, cada crédito y su nombre corto. Ni el valor anterior ni sus partes (nombres unidos por «y»,
     lugares entre comas) pueden quedar en su ficha y sus metadatos, su fila del archivo, sus tarjetas, sus modelos, el Método, la portada ni la coordinación.
     Perfil conserva los datos laborales, que son independientes */
  const NOMBRE = { "alpes-2.mueble": "ml|mueb", "alpes-2.puertas": "puertas|por dep", "revit-i-oasis-studio.sesiones": "sesi[oó]n|lámina", "revit-i-oasis-studio.horas": "horas? por|de (3|tres) h", "la-huaraca.alto": "alto", "la-huaraca.meses": "meses" };
  const viejos = []; let cambios = 0;
  /* coincidencias que describen otro hecho: se listan una por una */
  const HECHOS = {
    "": ["· Alexander Antúnez</title>"],                                    // el nombre del sitio en el título de la página
    "edificio-bicameralidad": ["Gestión y coordinación de proyecto"],       // el rubro del encargo, no el subtítulo
    "pumarrinri-amazon-lodge": ["Módulo 3A"],                               // nombre propio de uno de sus modelos
    "casa-nilo": ["Tipología</dt><dd>Vivienda", "Vivienda Proyecto propio", 'data-tip="vivienda"'],
    "creatividad-01-faua-uni": ["EXPO FAUA 2023-1 y 2023-2"],               // nombre de los eventos
    "alameda-central-uni": ["tramo entre la FAUA, la FIC y el Pabellón J"]  // lo que se dibuja en la lámina
  };
  const FIJAS = new Set(["Lima", "BIM"]);
  const zonas = (w, p) => {
    const f = w[`proyectos/${p.slug}/index.html`], z = { metadatos: f.match(/<head>[\s\S]*<\/head>/)[0].replace(/<script>[\s\S]*/, ""), ficha: f.match(/<article>[\s\S]*?(?=<aside)/)[0], archivo: w["archivo/index.html"].match(new RegExp(`<li class="ar"(?:(?!</li>)[\\s\\S])*/proyectos/${p.slug}/[\\s\\S]*?</li>`))[0] };
    for (const x of p.bloques.flatMap((b) => b.slugs || [])) z["modelo " + x] = w["bim/index.html"].match(new RegExp(`<li><a class="bl" href="[^"]*" data-slug="${x}"[\\s\\S]*?</li>`))[0];
    for (const [n, r] of [["inicio", "index.html"], ["proyectos", "proyectos/index.html"]]) { const t = [...w[r].matchAll(new RegExp(`<article class="[^"]*">(?:(?!</article>)[\\s\\S])*/proyectos/${p.slug}/[\\s\\S]*?</article>`, "g"))].map((m) => m[0]).join(""); if (t) z["tarjeta en " + n] = t; }
    if (p.slug === "pumarrinri-amazon-lodge") z.portada = w["index.html"].match(/<section class="hero[\s\S]*?<\/section>/)[0]; if (p.slug === "la-huaraca") z["Método del inicio"] = met(w["index.html"]);
    if (p.slug === "las-lagunas") z.coordinación = w["bim/index.html"].match(/<section class="blo" id="coord-bim">[\s\S]*?<\/section>/)[0]; if (p.slug === "paisaje-costero-tuquillo") z["frente de concursos"] = w["proyectos/index.html"].match(/<section class="sec gru" id="concursos-investigacion"[\s\S]*?<section class="sec gru" id="docencia"/)[0];
    return z;
  };
  const partes = (v) => [...new Set([v, ...v.split(/, | y | \(/), v[0].toLowerCase() + v.slice(1)])].filter((t) => t.length > 3 && !FIJAS.has(t) && !/^\d{1,3}$/.test(t));
  const hay = (h, v) => { const re = new RegExp(`(?<![\\p{L}\\d])${esc(v).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\d])`, "u"), m = h.match(re); return m && h.slice(Math.max(0, m.index - 50), m.index + 60).replace(/\s+/g, " "); };
  const crudos = new Map(); await leer({}, igual, (q) => (crudos.set(q.slug, q), q));
  for (const p of COMPLETO.proyectos) {
    const o = crudos.get(p.slug), casos = [["titulo", p.titulo, { titulo: "Obra Nueva" }], ["subtitulo", p.subtitulo, { subtitulo: "Subtítulo nuevo" }], ...(p.lugar ? [["lugar", p.lugar, { lugar: "Sitio Nuevo, Otra Ciudad" }]] : []), ...(p.periodo ? [["fecha", p.periodo.etiqueta, { periodo: { inicio: "1999-01", fin: "1999-03", etiqueta: "Fecha nueva, de 1999" } }]] : []),
      ...p.creditos.map((c, k) => ["crédito " + c[0], c[1] + (o.creditos[k][1].corto ? `, ${o.creditos[k][1].corto}` : ""), { creditos: o.creditos.map((x, y) => (y === k ? [x[0], "Entidad Nueva"] : x)) }])];
    const A = zonas(antes, p);
    for (const [campo, v, cambio] of casos) {
      cambios++; let Z; try { Z = zonas(rutas(await leer({}, igual, (q) => (q.slug === p.slug ? { ...q, ...cambio } : q))), p); } catch (e) { viejos.push(`${p.slug}, ${campo}: ${e.message.slice(0, 160)}`); continue; }
      for (const t of partes(v)) for (const [z, h] of Object.entries(Z)) { const m = hay(h, t); if (m && hay(A[z], t) && ![...HECHOS[""], ...(HECHOS[p.slug] || [])].some((x) => m.includes(x))) viejos.push(`${p.slug}, ${campo}, ${z}: queda «${t}» en «${m}»`); }
    }
  }
  /* las cantidades: se cambia una por una. La cifra anterior no puede quedar, ni en números ni en letras, en ningún texto de la ficha, sus alternativos,
     sus lecturas ni las zonas que la citan; o bien la compilación se detiene porque lo enumerado ya no coincide. Las de un solo dígito se buscan junto a su sustantivo */
  const sinCambio = []; let nCant = 0, rechazos = 0;
  const OTRAS = { "monte-alegre": ["Cada celda es 1 m²"], "edificio-bicameralidad": ["es la base, 100"], "paisaje-costero-tuquillo": ["20 registros:"] };
  const visibles = (h) => h.replace(/<(i|li)>\d+<\/\1>/g, " ").replace(/<(style|script)[\s\S]*?<\/\1>/g, " ").replace(/ (href|src|srcset|sizes|class|id|style|width|height|data-(?!l=|alt|q)[a-z-]+)="[^"]*"/g, " ").replace(/&quot;/g, '"');
  /* una lista cuenta como tantas cantidades como elementos tiene */
  const sueltas = (p) => Object.entries(p.cantidades).flatMap(([k, v]) => (Array.isArray(v) ? v.map((x, i) => [k, x, (n) => v.map((y, j) => (j === i ? n : y))]) : [[k, v, (n) => n]]));
  for (const p of COMPLETO.proyectos) for (const [k, v, poner] of sueltas(p)) {
    nCant++; const nuevo = typeof v === "string" ? "1987" : v > 1000 ? 1777 : v === 37 ? 41 : 37; let W;
    try { W = rutas(await leer({}, igual, (q) => (q.slug === p.slug ? { ...q, cantidades: { ...q.cantidades, [k]: poner(nuevo) } } : q))); } catch (e) { if (/enumera|ya no lo es/.test(e.message)) rechazos++; else sinCambio.push(`${p.slug}, ${k}: ${e.message.slice(0, 140)}`); continue; }
    const Z = zonas(W, p), A = zonas(antes, p), num = v.toLocaleString("en-US").replace(/^(\d{4})$/, "$1"), f = [num, ...(enLetras(v) !== String(v) ? [enLetras(v), mayus(enLetras(v))] : []), ...(v === 1 ? ["un milímetro", "Un milímetro"] : v === 1.5 ? ["mes y medio"] : [])];
    const uso = (zs, t) => Object.entries(zs).flatMap(([z, h]) => { const re = new RegExp(`(?<![\\p{L}\\d.,-])${t.replace(/\./g, "\\.")}(?![\\p{L}\\d]|[.,-]\\d)[ \\u00a0]?(?:\\p{L}+ ?){0,2}`, "gu"), x = visibles(h); return [...x.matchAll(re)].map((m) => `[${m[0].trim()}] ${z}: «${x.slice(Math.max(0, m.index - 30), m.index + m[0].length + 20).replace(/\s+/g, " ")}»`); });
    const quedan = f.flatMap((x) => uso(Z, x)), habia = f.flatMap((x) => uso(A, x)), nv = nuevo.toLocaleString("en-US"), hay2 = uso(Z, nv);
    const otros = Object.entries(p.cantidades).some(([o, x]) => o !== k && x === v);
    for (const q of quedan) if (!(OTRAS[p.slug] || []).some((x) => q.includes(x))) { if (otros || String(num).length < 2) { if (quedan.length < habia.length && !new RegExp(NOMBRE[p.slug + "." + k] || k.slice(0, 5), "i").test(q.match(/^\[(.*?)\]/)[1])) continue; } sinCambio.push(`${p.slug}, ${k}=${v}: queda en ${q}`); }
    if (!hay2.length) sinCambio.push(`${p.slug}, ${k}: la cifra nueva no aparece`);
  }
  salida.push(["Una cantidad cambiada a la vez, también las de uno a tres dígitos", `${nCant} cantidades; ${rechazos} se rechazan porque lo enumerado no coincide y las demás llegan a todos sus textos, alternativos y lecturas`, sinCambio]);
  { const cant = { "alpes-2": { departamentos: 18 }, "tiendas-3a": { dias: 9, operarios: 17 }, "edificio-bicameralidad": { informes: 15, drenaje: 175, exceso: 50 }, "paisaje-costero-tuquillo": { paginas: 55 }, "las-lagunas": { casas: [400, 345, 370, 240, 300] }, "monte-alegre": { tolerancia: 2 }, "la-huaraca": { meses: 2 }, "casa-violeta": { ancho: 12, fondo: 25 }, "pumarrinri-amazon-lodge": { habitaciones: 4 } }, W = rutas(await leer({}, igual, (q) => ({ ...q, cantidades: { ...q.cantidades, ...cant[q.slug] }, ...(q.slug === "paisaje-costero-tuquillo" ? { lugar: "Playa Nueva, Costa" } : {}) }))), f = [];
    const pide = (r, ...l) => l.forEach((x) => { if (!W[r].replace(/&quot;/g, '"').replace(/\u00a0/g, " ").includes(x)) f.push(`${r}: falta «${x}»`); });
    pide("proyectos/alpes-2/index.html", "18 departamentos", "<b>108 ml</b><span>6 ml por departamento × 18</span>", "<b>108</b><span>6 por departamento × 18</span>", "<b>270 m²</b><span>15 m² por departamento × 18</span>", "por los 18 departamentos"); if (W["proyectos/alpes-2/index.html"].match(/class="oxa-g"[\s\S]*?<\/div>/)[0].match(/<i>\d+<\/i>/g).length !== 18) f.push("Alpes 2 no dibuja 18 celdas");
    pide("proyectos/tiendas-3a/index.html", "nueve días calendario", 'aria-label="9 días calendario"', "Diecisiete operarios", "17 operarios a cargo", "los 17 operarios"); pide("perfil/index.html", "con 17 operarios", "en 9 días");
    pide("proyectos/edificio-bicameralidad/index.html", 'data-total="15"', "Quince hojas", "Matriz de 175 puntos", "+50 %", "150 sobre esa base", "--b:66.7%", '"exceso":"50"');
    pide("proyectos/index.html", "Playa Nueva, Costa · informe de 55 páginas", "Informe: 55 páginas", "<span>Informe de 55 páginas</span>", '"paginas":55'); pide("proyectos/las-lagunas/index.html", "Cinco viviendas en La Molina", "1,655 m²", "suma de las cinco viviendas", "de 240 a 400 m²", "Casa 5", "300 m²"); pide("bim/index.html", "As-built de cinco viviendas", "sobre un lote de 12×25 m"); pide("perfil/index.html", "de 5 viviendas");
    pide("proyectos/monte-alegre/index.html", "Dos milímetros", "Galga de 2 mm", "máxima de 2 mm", "Juntas, con galga de 2 mm"); for (const r of ["index.html", "proyectos/la-huaraca/index.html"]) pide(r, "Dos meses del encargo al montaje"); pide("proyectos/casa-violeta/index.html", "sobre un lote de 12×25 m"); pide("index.html", "Pumarrinri Amazon Lodge, de cuatro habitaciones"); pide("proyectos/pumarrinri-amazon-lodge/index.html", "de cuatro habitaciones");
    salida.push(["Cifras cambiadas en nueve fichas", "rótulos, multiplicaciones, totales, proporciones, cajones y Perfil salen calculados", f]); }
  for (const [n, cambio, espera] of [["Una cita a una parte que no existe", (p) => (p.slug === "casa-violeta" ? { ...p, resumen: "En {{lugar:9}}." } : p), /casa-violeta\.mjs: cita \{\{lugar:9\}\}/], ["Un lugar de una sola parte donde se cita la segunda", (p) => (p.slug === "paisaje-costero-tuquillo" ? { ...p, lugar: "Tuquillo" } : p), /tuquillo\.mjs: cita \{\{lugar:1\}\}/], ["Una cifra escrita en «datos» en vez de citarla", (p) => (p.slug === "alpes-2" ? { ...p, datos: [["18", "departamentos controlados"]] } : p), /alpes-2\.mjs: «datos» lleva la cifra «18»/], ["Siete sesiones enumeradas y ocho declaradas", (p) => (p.slug === "revit-i-oasis-studio" ? { ...p, cantidades: { ...p.cantidades, sesiones: 8 } } : p), /enumera 7 y la cantidad declarada es 8/], ["La casa 4 deja de ser la menor", (p) => (p.slug === "las-lagunas" ? { ...p, cantidades: { ...p.cantidades, casas: [200, 345, 370, 240] } } : p), /casa 4 es la menor, y ya no lo es/]]) { const e = await leer({}, igual, cambio).then(() => "", (x) => x.message); salida.push([n, "la compilación se rechaza y nombra el proyecto", espera.test(e) ? [] : [e || "se aceptó"]]); }
  /* un texto propio de cada proyecto se cambia y llega a todos sus destinos: ficha, biblioteca, modelos, portada, Método, frentes y Perfil */
  { const f = []; let n = 0; const textosDe = (W) => Object.values(W).map((h) => h.replace(/&quot;/g, '"')).join("\n");
    for (const p of COMPLETO.proyectos) for (const campo of ["frases", "menciones"]) for (const [k, v] of Object.entries(p[campo])) { if (v.length < 12) continue; const crudo = crudos.get(p.slug)[campo][k]; if ((crudo.replace(/\{\{[^}]*\}\}/g, " ").match(/\p{L}+/gu) || []).length < 2) continue; /* solo une citas, ya probadas */ n++;
      const W = textosDe(rutas(await leer({}, igual, (q) => (q.slug === p.slug ? { ...q, [campo]: { ...q[campo], [k]: "Texto de prueba" } } : q)))); if (!/texto de prueba/i.test(W)) f.push(`${p.slug}, ${k}: nadie lo cita`); const veces = (t) => t.split(esc(v).replace(/&quot;/g, '"')).length - 1; const comparten = COMPLETO.proyectos.filter((q) => q !== p && Object.values(q[campo]).includes(v)).length; if (veces(W) && !comparten && !/^Coordinación/.test(v)) f.push(`${p.slug}, ${k}: queda «${v.slice(0, 50)}»`); }
    salida.push(["Cada texto citado, cambiado en su ficha", `${n} textos llegan a todos sus destinos y el anterior desaparece`, f]); }
  /* ninguna frase de un proyecto puede estar escrita también en los datos comunes, el registro BIM o una plantilla: cinco palabras seguidas bastan */
  { const PERMITIDAS = [[/estudio empieza a/, "describe el grupo de la biblioteca, no un proyecto"], [/^(modelado y coordinación bim|asistente principal de cátedra)/, "términos del oficio"], [/^empieza a trabajar en bim/, "ídem"], [/^informes técnicos de adicionales metrados/, "servicio que se ofrece en ese frente"], [/variación de la/, "giro estadístico, sin datos"]];
    const cad = (r, sin = (t) => t) => [...sin(fs.readFileSync(path.join(raiz, r), "utf8").replace(/\/\*[\s\S]*?\*\//g, " ")).matchAll(/"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|`([^`]*)`/g)].map((m) => m[1] ?? m[2] ?? m[3]);
    const grupos = (l) => { const s = new Map(); for (const t of l) { const w = t.replace(/<[^>]*>|\{\{[^}]*\}\}|\[\[[^\]]*\]\]|\$\{[^}]*\}/g, " # ").toLowerCase().match(/[\p{L}\d#×]+/gu) || []; for (let i = 0; i + 5 <= w.length; i++) { const g = w.slice(i, i + 5).join(" "); if (!g.includes("#")) s.set(g, 1); } } return s; };
    const comunes = [["contenido/sitio.mjs", grupos(cad("contenido/sitio.mjs", (t) => t.replace(/export const (TRAYECTORIA|TEXTOS_COMPARTIDOS|DEPENDENCIAS|ANCLAS) =[\s\S]*?\n?[\]}];/g, "")))], ["tools/bim/registry.py", grupos(cad("tools/bim/registry.py"))], ...fs.readdirSync(path.join(raiz, "src/plantillas")).map((x) => ["src/plantillas/" + x, grupos(cad("src/plantillas/" + x))])], f = [];
    for (const x of fs.readdirSync(path.join(raiz, "contenido/proyectos")).filter((x) => x[0] !== "_")) for (const g of grupos(cad("contenido/proyectos/" + x)).keys()) for (const [r, s] of comunes) if (s.has(g) && !PERMITIDAS.some(([re]) => re.test(g))) f.push(`${x} y ${r} escriben «${g}»`);
    salida.push(["Frases de proyecto escritas en dos archivos", "ninguna coincidencia de cinco palabras fuera de las permitidas", f]); }
  /* el planero depende de qué es cada bloque, no de su ancho; con una o ninguna lámina sigue siendo válido y su geometría también */
  { const f = [], { partsAt } = await import("../../src/anatomy/concursos.geo.mjs"), { CAJONES } = await import("../../src/anatomy/concursos.model.mjs"), sano = () => [[1, 0, 0], [0, 1, 0], [0, 0, 1]].every((t) => !/NaN|undefined/.test(partsAt(t).join("")));
    const lam = (s, g) => (q) => (q.slug === s ? { ...q, bloques: q.bloques.map((b) => (b.tipo === "laminas" ? g(b) : b)) } : q);
    for (const [n, cambio, cifra, k, enlaces, rotulo] of [["láminas principales a todo el ancho", lam("nuevo-pabellon-faua", (b) => ({ ...b, ancho: true })), "5 láminas", 3, ["2 láminas", "3 láminas", "Informe de 42 páginas"]], ["una sola lámina", lam("nuevo-pabellon-faua", (b) => ({ ...b, fotos: b.fotos.slice(0, 1) })), "3 láminas", 3, ["2 láminas", "1 lámina", "Informe de 42 páginas"]], ["una propuesta sin láminas", lam("nuevo-pabellon-faua", (b) => ({ ...b, fotos: [] })), "2 láminas", 2, ["2 láminas", "Informe de 42 páginas"], "De una de las dos propuestas presentadas a concurso, y un informe de investigación"], ["ninguna propuesta con láminas", (q) => (/^(nuevo-pabellon-faua|alameda-central-uni)$/.test(q.slug) ? { ...q, bloques: q.bloques.map((b) => (b.tipo === "laminas" && !b.detalle ? { ...b, fotos: [] } : b)) } : q), "42 páginas", 1, ["Informe de 42 páginas"], "Del informe de investigación"]]) {
      const h = rutas(await leer({}, igual, cambio))["proyectos/index.html"], L = JSON.parse(h.match(/data-fig="concursos" data-l="([^"]*)"/)[1].replace(/&quot;/g, '"')), e = [...h.matchAll(/data-cajon="\d"><b>[^<]*<\/b><span>([^<]*)</g)].map((m) => m[1]);
      if (!h.includes(`<div class="big">${cifra}</div>`)) f.push(`${n}: no dice ${cifra}`); const pl = h.match(/<section class="pla"[\s\S]*?<\/section>/)[0]; if (rotulo && !pl.toLowerCase().includes(rotulo.toLowerCase())) f.push(`${n}: el rótulo no dice «${rotulo}»`); if (/Láminas: *<|\b0 láminas|cero|de uno de/.test(pl)) f.push(`${n}: texto vacío o mal formado`); if (L.length !== k || L.some((x) => !x.laminas && !x.paginas)) f.push(`${n}: ${L.length} documentos`); if (String(e) !== String(enlaces)) f.push(`${n}: enlaces ${e}`);
      CAJONES.forEach((c, i) => Object.assign(c, { laminas: 0, paginas: 0, dice: "" }, L[i])); if (!sano()) f.push(`${n}: geometría inválida`); }
    salida.push(["El planero con láminas anchas, con una sola y sin ninguna", "cifra, enlaces y cajones coinciden, y la geometría es válida", f]); }
  /* inicio, proyectos y continuación: cada página cumple su función */
  { const f = [], G = COMPLETO.RECORRIDO, casos = G.flatMap((g) => g.casos), ini = [...antes["index.html"].match(/<section class="lz sele"[\s\S]*?<\/section>/)[0].matchAll(/\/proyectos\/([a-z0-9-]+)\//g)].map((m) => m[1]);
    if (ini.length !== 4 || new Set(ini).size !== 4) f.push("el inicio no muestra cuatro trabajos distintos"); for (const s of ini) if (!casos.some((p) => p.slug === s)) f.push(`${s} está en el inicio y no en Proyectos`);
    casos.forEach((p, i) => { const h = antes[`proyectos/${p.slug}/index.html`], n = casos[i + 1]; if (!h.includes(n ? `id="sig" href="/proyectos/${n.slug}/"` : 'id="sig" href="/archivo/"')) f.push(`${p.slug}: su continuación no sigue el recorrido`); if (!h.includes(`href="/proyectos/#${p.recorrido[0]}" id="volver"`)) f.push(`${p.slug}: no vuelve a su grupo`); });
    for (const p of COMPLETO.proyectos.filter((x) => !x.recorrido)) { const h = antes[`proyectos/${p.slug}/index.html`]; if (!h.includes('href="/archivo/" id="volver"') || !h.includes('"name":"Archivo"') || h.includes('href="/proyectos/" aria-current')) f.push(`${p.slug}: su procedencia no es el archivo`); }
    const e = await leer({}, igual, (p) => (p.slug === "casa-h" ? { ...p, recorrido: ["inventado", 1] } : p)).then(() => "", (x) => x.message); if (!/recorrido: va como/.test(e)) f.push("se aceptó un grupo inexistente");
    salida.push(["Función de cada página", `${ini.length} trabajos en el inicio, ${casos.length} casos en ${G.length} grupos y los demás ligados al archivo`, f]); }
  /* una tercera propuesta, sin tocar ningún listado */
  for (const [caso, extra] of [["con láminas", { bloques: [{ tipo: "laminas", titulo: "Láminas", fotos: [{ src: "co-al-1.webp", rotulo: "Lámina 1", pie: "Prueba.", alt: "Prueba" }] }] }], ["sin láminas, en otro lugar", { lugar: "Distrito, ciudad" }]]) {
    const W = rutas(await leer({ plantilla: "publicado" }, igual, (q) => (q.slug === "plantilla" ? { ...q, naturaleza: "Propuesta presentada a concurso", disciplinas: ["Concursos"], lugar: "Campus de la UNI, Lima", ...extra } : q))), fig = W["proyectos/index.html"].match(/data-fig="concursos"[\s\S]*?class="lbl"[^<]*<\/span>/)[0], fre = W["proyectos/index.html"], f = [];
    for (const [t, h] of [["5 láminas", fig], ["de dos de las tres propuestas presentadas a concurso", fig], ["Láminas: 2 + 3", fig], [caso === "con láminas" ? "Tres propuestas presentadas a concurso para el campus de la UNI y" : "Tres propuestas presentadas a concurso y", fre]]) if (!h.includes(t)) f.push(`falta «${t}»`);
    if (JSON.parse(fig.match(/data-l="([^"]*)"/)[1].replace(/&quot;/g, '"')).length !== 3) f.push("los cajones no son tres");
    salida.push([`Una tercera propuesta ${caso}`, "Proyectos cuenta tres; el planero dice cuáles muestra y de cuántas", f]); }
  { const dir = path.join(raiz, "src/anatomy"), f = []; for (const a of fs.readdirSync(dir).filter((x) => /\.(js|mjs)$/.test(x))) { const x = fs.readFileSync(path.join(dir, a), "utf8"); for (const p of COMPLETO.proyectos) for (const v of [p.titulo, p.lugar?.split(", ")[0], ...p.creditos.map((c) => c[1])]) if (v && v !== "Lima" && v !== "Alexander Antúnez" && x.includes(v)) f.push(`src/anatomy/${a} escribe «${v}»`); if (/68\.1.?%|42 páginas|21 horas|351 uniones|galga de 1/i.test(x)) f.push(`src/anatomy/${a} guarda una cifra de una ficha`); }
    const { default: U } = await import("../../src/anatomy/union.data.js"), g = COMPLETO.proyectos.find((p) => p.slug === "gocta-andes-lodge"); if (U.fuente.uniones !== g.cantidades.uniones) f.push(`el modelo tiene ${U.fuente.uniones} uniones y la ficha dice ${g.cantidades.uniones}`);
    salida.push(["Las figuras interactivas no guardan nombres ni cifras de las fichas", "lo que narran llega por data-l desde la página", f]); }
  salida.push(["Un campo cambiado a la vez, en los 20 proyectos", `${cambios} cambios; ni el valor anterior ni sus partes quedan en ficha, metadatos, archivo, tarjetas, modelos, portada, Método o coordinación`, viejos]);
  { const e = await leer({}, igual, (p) => (p.slug === "mastil-2" ? { ...p, bloques: [...p.bloques, { tipo: "modelos", titulo: "Otro", slugs: ["gocta-1b"] }] } : p)).then(() => "", (x) => x.message); salida.push(["Un modelo reclamado por dos proyectos", "la compilación se rechaza y nombra a ambos", /gocta-1b/.test(e) && /mastil-2/.test(e) && /gocta-andes-lodge/.test(e) ? [] : [e || "se aceptó"]]); }
  { const e = await leer({}, igual, (p) => (p.slug === "la-huaraca" ? { ...p, creditos: [["Institución", "Escuela"]] } : p)).then(() => "", (x) => x.message); salida.push(["Una fila cita un crédito que no existe", "la compilación se rechaza", /cita \{\{credito:Equipo\}\}/.test(e) ? [] : [e || "se aceptó"]]); }
}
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
    const sueltos = [...COMPLETO.TEXTOS_COMPARTIDOS, ...COMPLETO.TRAYECTORIA.map((j) => j.n), ...p.disciplinas, p.participacion?.cargo || "", "Recorre el dibujo con el cursor o el dedo, o con las flechas.", "Escríbeme con el tipo de encargo, la ubicación y el plazo previsto."].filter(Boolean).sort((a, b) => b.length - a.length);     // cargo, empleador, disciplinas e interfaz no se protegen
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
