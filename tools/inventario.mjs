/* Inventario de contenido y comparación entre la versión de referencia y el sitio compilado.
   node tools/inventario.mjs base <commit>        inventario completo de esa versión (HTML, datos de main.js, registro BIM y activos)
   node tools/inventario.mjs comparar <dist>      busca cada elemento en la página que le corresponde del sitio compilado; sale con error si falta algo
   node tools/inventario.mjs hechos <dist>        guarda cada fila de datos (rótulo, valor y unidad juntos) en docs/auditoria/hechos.json, con su respaldo en la
                                                  versión de referencia. Se vuelve a ejecutar solo cuando un dato cambia a propósito
   node tools/inventario.mjs prueba <dist>        controles negativos: retira datos concretos y comprueba que se detectan
   node tools/inventario.mjs traza <dist>         escribe docs/auditoria/trazabilidad.md: cada elemento con la página donde quedó
   Un dato que solo queda en el JavaScript no cuenta como publicado, salvo los textos de interacción, que siempre vivieron ahí.
   Las ausencias aceptadas se justifican una por una en docs/auditoria/excepciones.json */
import fs from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { filas, referencia } from "./hechos.mjs";
const RAIZ = path.resolve(import.meta.dirname, ".."), AUD = path.join(RAIZ, "docs/auditoria");
const git = (...a) => execFileSync("git", a, { cwd: RAIZ, maxBuffer: 1 << 28 }).toString("utf8").replace(/\r/g, "");
const ent = (s) => s.replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const norm = (s) => ent(s).replace(/\s+/g, " ").trim();
const clave = (s) => ent(s).toLowerCase().replace(/\.(?!\d)/g, "").replace(/[\s·|]+/g, "");   // comparación sin espacios, separadores ni puntos finales: resiste cambios de marcado
const EN_LINEA = /<\/?(b|i|em|strong|a|cite|br)\b[^>]*>/g;
const sinCodigo = (h) => h.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style)\b[\s\S]*?<\/\1>/g, "");

const attr = (tag, a) => tag.match(new RegExp(`\\b${a}="([^"]*)"`))?.[1] || "";
/* Paneles de la versión anterior que pertenecen a un proyecto concreto: sus datos conservan ese origen */
const PANEL = { "ob-alpes": "alpes-2", "ob-lagunas": "las-lagunas", "ob-tiendas": "tiendas-3a", "ob-monte": "monte-alegre", "ac-revit": "revit-i-oasis-studio", "ac-crea": "creatividad-01-faua-uni", "ac-esan": "maestria-esan", "c-inv": "paisaje-costero-tuquillo", "Alameda": "alameda-central-uni", "Nuevo Pabellón": "nuevo-pabellon-faua" };
const CORTE = /(?=<section\b|<(?:div|button)\b[^>]*\bid="(?:obt?-(?:alpes|lagunas|tiendas|monte)|ac[bp]-(?:revit|crea|esan)|c-inv|c-lam)"|<h4 class="sub2">(?:Alameda|Nuevo Pabellón))/;
/* elemento que abre una ampliación, con la imagen que muestra dentro */
const activadores = (h) => [...h.matchAll(/<([a-z]+)\b[^>]*\bdata-lb="[^"]*"[^>]*>/g)].map((m) => [m[0], m[1] === "img" ? m[0] : h.slice(m.index + m[0].length).split(/<\/button>|data-lb=/)[0].match(/<img\b[^>]*>/)?.[0] || ""]);
function delHtml(html) {
  const out = [], secciones = sinCodigo(html).split(CORTE); let sec = "cabecera", id = sec;
  for (const s of secciones) {
    const n = s.match(/^<section[^>]*?\bid="([^"]+)"/)?.[1], q = s.match(/^<(?:div|button)[^>]*?\bid="([^"]+)"|^<h4 class="sub2">(Alameda|Nuevo Pabellón)/)?.slice(1).find(Boolean);
    if (n) id = sec = n; else if (q) id = sec + "/" + (PANEL[q.replace(/^obt-/, "ob-").replace(/^ac[bp]-/, "ac-")] || q);      // las secciones internas heredan el contexto de la ventana que las contiene
    for (const m of s.matchAll(/<img\b[^>]*>/g)) if (attr(m[0], "alt")) out.push(["alternativo", id, norm(attr(m[0], "alt")), { activo: attr(m[0], "src") }]);
    for (const [b, i] of activadores(s)) out.push(["ampliación", id, norm(attr(b, "data-t")), { activo: attr(b, "data-lb"), miniatura: attr(i, "src"), detalle: norm(attr(b, "data-d")) }]);
    for (const t of s.replace(EN_LINEA, " ").split(/<[^>]+>/)) { const n = norm(t); if (n.length > 2) out.push(["texto", id, n]); }
  }
  return out;
}
/* Textos que el código de la versión de referencia escribe al consultar un gráfico */
const deCodigo = (js) => [...js.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/'((?:[^'\\\n]|\\.)*)'/g)].map((m) => m[1]).filter((t) => t.length > 13 && /[a-záéíóúñ]{3,} [a-záéíóúñ]/i.test(t) && !/^\W*\)|[<>{}=#;]|\.[a-z]\w* |querySelector|px\b/.test(t));
function arreglo(js, marca) {   // literal de arreglo que sigue a la marca, leído con paréntesis balanceados
  const i = js.indexOf(marca); if (i < 0) throw new Error("no se encontró " + marca);
  let k = js.indexOf("[", i), n = 0, q = null, a = k;
  for (; k < js.length; k++) { const c = js[k]; if (q) { if (c === "\\") k++; else if (c === q) q = null; } else if (c === "'" || c === '"') q = c; else if (c === "[") n++; else if (c === "]" && !--n) break; }
  return Function("return " + js.slice(a, k + 1))();
}
const PROYECTO = [[/puck-/, "la-huaraca"], [/pr-fr-/, "edificio-bicameralidad"], [/ob-lag-/, "las-lagunas"], [/ob-ti-/, "tiendas-3a"], [/ob-ma-/, "monte-alegre"], [/co-al-/, "alameda-central-uni"], [/co-pb-/, "nuevo-pabellon-faua"], [/sk-/, "perfil: cuaderno"], [/tq-/, "inicio: panorama"], [/hero-3d|pumarrinri-modulo/, "inicio: portada 3D"], [/gocta/, "gocta-andes-lodge"], [/tucan/, "hotel-tucan-suites"], [/pumarrinri/, "pumarrinri-amazon-lodge"], [/plantilla/, "plantilla-estructural-lod-300"], [/casa-violeta/, "casa-violeta"], [/casa-nilo/, "casa-nilo"], [/casa-h/, "casa-h"], [/mastil/, "mastil-2"]];
const deActivo = (n) => PROYECTO.find(([r]) => r.test(n))?.[1] || "sitio";

async function base(ref) {
  const html = git("show", `${ref}:index.html`), js = git("show", `${ref}:src/main.js`), reg = git("show", `${ref}:src/bimreg.js`);
  const REG = Function(reg.replace(/^[\s\S]*?export default/, "return "))(), it = delHtml(html), add = (...a) => it.push(a);
  arreglo(js, "var JOBS=").forEach((j) => { add("trayectoria", j.n, j.r); add("trayectoria", j.n, j.sub); j.pts.forEach((t) => add("trayectoria", j.n, t)); });
  arreglo(js, "var P=[['Sobrio'").forEach(([a, b, v]) => add("eje de diseño", a, `${a} o ${b}: ${v} de 100`));
  arreglo(js, "var STEPS=").forEach(([a, b]) => { add("paso", a, a); add("paso", a, b); });
  arreglo(js, "var C=[\n").forEach((c) => { add("correlación", c[0], `${c[0]} · r = ${c[1]} · explica ${c[4]}`); add("correlación", c[0], c[5]); add("correlación", c[0], c[2]); });
  arreglo(js, "var SES=").forEach((s, i) => { add("sesión", `Sesión ${i + 1}`, s[1]); s[2].forEach((t) => add("sesión", `Sesión ${i + 1}`, t)); add("sesión", `Sesión ${i + 1}`, s[3]); add("sesión", `Sesión ${i + 1}`, s[4]); });
  REG.models.forEach((m) => { add("modelo", m.slug, m.title); add("modelo", m.slug, m.lede); if (m.credit) add("crédito", m.slug, m.credit); add("modelo", m.slug, `${m.n.toLocaleString("en-US")} elementos · ${m.types.toLocaleString("en-US")} tipos · ${m.levels} niveles`); });
  const ya = new Set(it.map((e) => clave(e[2]))); ["main", "bim", "portada"].forEach((a) => deCodigo(git("show", `${ref}:src/${a}.js`)).forEach((t) => ya.has(clave(t)) || add("interacción", a + ".js", norm(t))));
  const vistos = new Set(), elementos = it.filter(([t, c, x, d]) => { const k = t + "|" + c + "|" + clave(x) + "|" + (d?.activo || ""); return !vistos.has(k) && vistos.add(k); }).map(([tipo, contexto, texto, d], i) => { const a = d?.activo; return { id: "T" + String(i + 1).padStart(4, "0"), tipo, contexto, texto, ...d, ...(a ? { proyecto: deActivo(a) } : {}) }; });
  const src = [html, js, ...["src/bim.js", "src/portada.js"].map((f) => git("show", `${ref}:${f}`))].join("\n");
  const activos = git("ls-tree", "-r", "-l", ref, "public").trim().split("\n").map((l) => { const [, , , , kb, f] = l.match(/^(\S+) (\S+) (\S+)\s+(\d+)\t(.+)$/), huella = l.split(/\s+/)[2], n = path.basename(f), der = n.match(/^(.*)-(640|1200)\.webp$/);
    return { ruta: f.replace("public/", ""), bytes: +kb, huella, categoria: /\.bim$/.test(n) ? "modelo BIM" : /\.glb$/.test(n) ? "modelo 3D de portada" : der ? "variante responsiva" : /^bx-/.test(n) ? "miniatura de modelo" : /webp$/.test(n) ? "imagen original" : "icono o tarjeta social", ...(der ? { derivado_de: `img/${der[1]}.webp` } : {}), proyecto: deActivo(n), uso: /\.bim$/.test(n) ? "por slug desde bimreg.js" : src.includes(n) ? "referenciado" : "sin referencia" }; });
  const modelos = REG.models.map((m) => ({ slug: m.slug, credito: m.credit, elementos: m.n, visibles: m.shown, tipos: m.types, niveles: m.levels, origen: `${m.app} → ${m.schema}` }));
  const cta = {}; elementos.forEach((e) => (cta[e.tipo] = (cta[e.tipo] || 0) + 1)); activos.forEach((a) => (cta["activo: " + a.categoria] = (cta["activo: " + a.categoria] || 0) + 1));
  fs.writeFileSync(path.join(AUD, "inventario-base.json"), JSON.stringify({ referencia: ref, resumen: cta, modelos, elementos, activos }, null, 1) + "\n");
  console.log(cta);
}

/* Página donde debe estar cada dato. «*» = en cualquiera. Una lista = en al menos una; exigir = en todas. */
const P = (...l) => l.map((x) => `proyectos/${x}/`);
const MODELOS = { "gocta-1b": "gocta-andes-lodge", "gocta-1a": "gocta-andes-lodge", "hotel-tucan": "hotel-tucan-suites", "pumarrinri-mod3a": "pumarrinri-amazon-lodge", "pumarrinri-banos": "pumarrinri-amazon-lodge", "plantilla-jjcc": "plantilla-estructural-lod-300", "casa-violeta": "casa-violeta", "casa-h": "casa-h", "casa-nilo": "casa-nilo", "mastil-2": "mastil-2" };
const DESTINO = {
  cabecera: ["*"], inicio: [""], paisaje: [""], metodo: ["", ...P("la-huaraca")], quien: ["perfil/"], contacto: ["contacto/"],
  ventanas: ["", "proyectos/", "bim/", "perfil/", ...P("gocta-andes-lodge", "monte-alegre", "edificio-bicameralidad", "revit-i-oasis-studio")],
  "w-bim": ["bim/", "proyectos/", ...P(...new Set(Object.values(MODELOS)), "edificio-bicameralidad")], "w-obra": ["proyectos/", ...P("alpes-2", "las-lagunas", "tiendas-3a", "monte-alegre")], "w-presupuestos": ["proyectos/", ...P("edificio-bicameralidad")],
  "w-diseno": ["perfil/", ""], "w-concursos": ["proyectos/", ...P("alameda-central-uni", "nuevo-pabellon-faua", "paisaje-costero-tuquillo")], "w-docencia": ["proyectos/", ...P("creatividad-01-faua-uni", "maestria-esan", "revit-i-oasis-studio")]
};
function destinos(e) {
  const propio = Object.values(PANEL).find((p) => e.contexto.endsWith("/" + p)); if (propio) return { alguna: P(propio) };
  if (e.proyecto) return e.proyecto === "perfil: cuaderno" ? { alguna: ["perfil/"] } : /^inicio|^sitio/.test(e.proyecto) ? { alguna: [""] } : e.contexto === "metodo" ? { alguna: ["", ...P("la-huaraca")] } : /bx-/.test(e.activo) ? { alguna: ["bim/"] } : { alguna: P(e.proyecto) };
  if (e.tipo === "trayectoria") return { exigir: [`perfil/#${e.contexto}`] };
  if (e.tipo === "eje de diseño") return { alguna: ["perfil/"] };
  if (e.tipo === "paso") return { alguna: P("edificio-bicameralidad") };
  if (e.tipo === "correlación") return { alguna: P("paisaje-costero-tuquillo") };
  if (e.tipo === "sesión") return { alguna: P("revit-i-oasis-studio") };
  if (e.tipo === "modelo" || e.tipo === "crédito") return { exigir: [`bim/#${e.contexto}`, `${P(MODELOS[e.contexto])[0]}#${e.contexto}`] };
  return { alguna: DESTINO[e.contexto.split("/")[0]] || ["*"] };
}
/* huella de git del contenido de un archivo (en los de texto, sin depender del salto de línea de Windows) */
const huella = (b, f) => { if (/\.(svg|txt|xml|json)$/.test(f)) b = Buffer.from(b.toString("utf8").replace(/\r\n/g, "\n")); return createHash("sha1").update(`blob ${b.length}\0`).update(b).digest("hex"); };
const VISIBLE = /\b(?:alt|data-t|data-d|data-l|data-c|data-n|data-x|data-k|aria-label|placeholder|content)="([^"]*)"/g;
/* lo que una página dice de otro proyecto (relacionados, navegación) no prueba su propio contenido */
const ajeno = /<aside class="sec rel"[\s\S]*?<\/aside>|<nav\b[\s\S]*?<\/nav>/g;
const bolsaDe = (h) => { const s = sinCodigo(h).replace(ajeno, ""); return [clave(s.replace(/<[^>]+>/g, " ")), ...[...s.matchAll(VISIBLE)].map((m) => clave(m[1]))].join("\u0001"); };
function leerDist(dir) {
  const html = {}, js = []; const ver = (d) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) ver(p); else if (/\.html$/.test(f)) html[path.relative(dir, p).replace(/\\/g, "/").replace(/index\.html$/, "")] = fs.readFileSync(p, "utf8").replace(/<span class="nw">([^<]*)<\/span>/g, "$1").replace(/\u00a0/g, " "); else if (/\.(js|css)$/.test(f)) js.push(fs.readFileSync(p, "utf8")); } }; ver(dir);
  return { html, js: js.join("\n") };
}
function comparar(dir, { html, js, bytes = {} }, silencio) {
  const B = JSON.parse(fs.readFileSync(path.join(AUD, "inventario-base.json"), "utf8")), fx = path.join(AUD, "excepciones.json"), X = fs.existsSync(fx) ? JSON.parse(fs.readFileSync(fx, "utf8")) : { textos: [], activos: [] };
  const pag = Object.fromEntries(Object.entries(html).map(([r, h]) => [r, bolsaDe(h)]));
  for (const m of (html["bim/"] || "").matchAll(/<a\b[^>]*data-slug="([^"]+)"[\s\S]*?<\/a>/g)) pag[`bim/#${m[1]}`] = bolsaDe(m[0]);     // cada modelo se comprueba dentro de su propia tarjeta
  for (const m of (html["perfil/"] || "").matchAll(/<article\b[^>]*data-empleador="([^"]+)"[\s\S]*?<\/article>/g)) pag[`perfil/#${ent(m[1])}`] = bolsaDe(m[0]);     // cada cargo, dentro de su experiencia
  for (const [r, h] of Object.entries(html)) for (const m of h.matchAll(/<article\b[^>]*data-modelo="([^"]+)"[\s\S]*?<\/article>/g)) pag[`${r}#${m[1]}`] = bolsaDe(m[0]);     // y dentro de su bloque en la ficha
  /* asociaciones indivisibles por página: ruta + texto alternativo, y ruta + imagen que la abre + título + descripción de una ampliación */
  const ruta = (u) => u.replace(/^\//, "").replace(/-(640|1200)\.webp$/, ".webp"), par = Object.fromEntries(Object.entries(html).map(([r, h]) => { const c = sinCodigo(h).replace(ajeno, ""), P = new Set();
    for (const m of c.matchAll(/<img\b[^>]*>/g)) P.add(["alternativo", ruta(attr(m[0], "src")), clave(attr(m[0], "alt"))].join("\u0001"));
    for (const [b, i] of activadores(c)) P.add(["ampliación", ruta(attr(b, "data-lb")), clave(attr(b, "data-t")), clave(attr(b, "data-d")), ruta(attr(i, "src"))].join("\u0001"));
    return [r, P]; }));
  const codigo = clave(js), todas = Object.keys(pag), todo = Object.values(html).join("\n") + js;
  const motivoT = new Map(X.textos.flatMap((g) => g.textos.map((t) => [clave(t), g.motivo]))), motivoA = new Map(X.activos.flatMap((g) => g.rutas.map((r) => [r, g.motivo])));
  const faltan = [], traza = [], justificados = [], repartidos = [], eq = new Map((X.repartidos || []).map((q) => [clave(q.texto), q])), usados = new Set();
  for (const e of B.elementos) {
    const D = destinos(e), en = (t) => { const k = clave(t); return D.exigir ? D.exigir.every((r) => pag[r]?.includes(k)) : (D.alguna[0] === "*" ? todas : D.alguna).some((r) => pag[r]?.includes(k)); };
    const partes = [e.texto, e.detalle].filter(Boolean), k = clave(e.texto);
    if (e.tipo === "interacción" ? codigo.includes(k) || todas.some((r) => pag[r].includes(k)) : e.activo ? (D.alguna[0] === "*" ? Object.keys(par) : D.alguna).some((r) => par[r]?.has([e.tipo, ruta(e.activo), k, ...(e.tipo === "ampliación" ? [clave(e.detalle), ruta(e.miniatura)] : [])].join("\u0001"))) : partes.every(en)) { traza.push([e, D.exigir ? D.exigir.map((x) => "/" + x).join(" y ") : e.tipo === "interacción" ? "interacción del gráfico" : "/" + (D.alguna[0] === "*" ? todas : D.alguna).find((x) => partes.every((t) => pag[x]?.includes(clave(t))))]); continue; }
    /* frase resumen que se repartió en campos: solo se acepta si cada parte está en la página indicada */
    const q = eq.get(k); if (q && q.partes.every((t) => (q.en === "código" ? codigo : pag[q.en] || "").includes(clave(t)))) { repartidos.push(e); traza.push([e, q.en === "código" ? "interacción del gráfico" : `/${q.en}, en ${q.partes.length} campos`]); continue; }
    if (motivoT.has(k)) { justificados.push(e); traza.push([e, "retirado: " + motivoT.get(k)]); usados.add(k); } else faltan.push({ ...e, donde: (D.exigir || D.alguna).map((r) => "/" + r).join(", "), otra: todas.filter((r) => pag[r].includes(k)), codigo: codigo.includes(k) });
  }
  /* hechos: cada fila guardada debe seguir entera en su página, tantas veces como estaba */
  const fh = path.join(AUD, "hechos.json"), H = fs.existsSync(fh) ? JSON.parse(fs.readFileSync(fh, "utf8")).paginas : {}, sinH = []; let nh = 0;
  for (const [r, l] of Object.entries(H)) { const hay = new Map(); filas(html[r] || "").forEach((f) => { const k = f.join("\u0001"); hay.set(k, (hay.get(k) || 0) + 1); }); for (const { fila } of l) { nh++; const k = fila.join("\u0001"), n = hay.get(k) || 0; if (n) hay.set(k, n - 1); else sinH.push({ id: "/" + r, tipo: "hecho", contexto: r, texto: fila.join(" | ") }); } }
  const sinA = B.activos.filter((a) => { if (motivoA.has(a.ruta)) return false; if (!fs.existsSync(path.join(dir, a.ruta))) return true; return a.uso !== "sin referencia" && !/\.bim$/.test(a.ruta) && !todo.includes(path.basename(a.ruta)); });
  /* identidad: cada archivo conservado tiene el mismo contenido que en la referencia, salvo los regenerados a propósito, que deben ser exactamente la versión aprobada en excepciones.json */
  const regen = new Map((X.regenerados || []).map((g) => [g.ruta, g.huella])), hoy = (a) => huella(bytes[a.ruta] || fs.readFileSync(path.join(dir, a.ruta)), a.ruta), distinto = (a) => { const p = path.join(dir, a.ruta); return (bytes[a.ruta] || fs.existsSync(p)) && hoy(a) !== a.huella; };
  const cambiados = B.activos.filter(distinto), sinI = cambiados.filter((a) => regen.get(a.ruta) !== hoy(a));
  const ociosas = [...motivoT.keys()].filter((k) => !usados.has(k));
  if (!silencio) {
    console.log(`Textos: ${B.elementos.length} · en su destino ${B.elementos.length - faltan.length - justificados.length - repartidos.length} · repartidos en campos y verificados ${repartidos.length} · ausencias justificadas ${justificados.length} · faltan ${faltan.length}`);
    console.log(`Activos: ${B.activos.length} · justificados ${motivoA.size} · faltan o sin uso ${sinA.length}`);
    console.log(`Contenido de los archivos: ${B.activos.length - cambiados.length} idénticos a la referencia · regenerados y justificados ${cambiados.length - sinI.length} · cambiados sin justificar ${sinI.length}`);
    sinI.forEach((a) => console.log(`  CAMBIÓ ${a.ruta}`));
    console.log(`Hechos: ${nh} filas de datos · distintas o ausentes ${sinH.length}`);
    sinH.forEach((h) => console.log(`  FALTA hecho en ${h.id}: ${h.texto.slice(0, 200)}`));
    faltan.forEach((e) => console.log(`  FALTA ${e.id} [${e.tipo} · ${e.contexto}${e.activo ? " · " + path.basename(e.activo) : ""}] ${e.texto}${e.detalle ? " | " + e.detalle : ""}\n        debía estar en ${e.donde.slice(0, 160)}${e.otra.length ? " · está en /" + e.otra.slice(0, 3).join(", /") : e.codigo ? " · solo en el código" : ""}`)); sinA.forEach((a) => console.log(`  FALTA activo ${a.ruta} (${a.categoria})`));
    ociosas.forEach((k) => console.log("  AVISO excepción sin uso: " + k));
  }
  return { faltan, sinI, sinH, sinA, ociosas, traza };
}

const [modo, arg] = process.argv.slice(2);
if (modo === "base") await base(arg);
else if (modo === "comparar") { const r = comparar(arg, leerDist(arg)); process.exit(r.faltan.length || r.sinH.length || r.sinI.length || r.sinA.length ? 1 : 0); }
else if (modo === "hechos") {
  const ref = JSON.parse(fs.readFileSync(path.join(AUD, "inventario-base.json"), "utf8")).referencia, js = git("show", `${ref}:src/main.js`), reg = git("show", `${ref}:src/bimreg.js`);
  const R = Function(reg.replace(/^[\s\S]*?export default/, "return "))().models.map((m) => [m, [m.n, m.shown, m.types].map((n) => n.toLocaleString("en-US")), `${m.app} → ${m.schema}`, `${m.title} · ${m.proj}`, `${m.n.toLocaleString("en-US")} elementos · ${m.types.toLocaleString("en-US")} tipos · ${m.levels} niveles`]);
  const C = arreglo(js, "var C=[\n").map((c) => [c, `${c[0]}, r = ${c[1]}`, `${c[0]} · r = ${c[1]} · explica ${c[4]}`, "correlación " + c[2]]), P8 = arreglo(js, "var P=[['Sobrio'").map(([a, b, v]) => [a, b, `${a} o ${b}: ${v} de 100`]);
  const probar = referencia(git("show", `${ref}:index.html`), [...arreglo(js, "var JOBS="), ...P8, ...arreglo(js, "var STEPS="), ...C, ...arreglo(js, "var SES="), ...R]), { html } = leerDist(arg), paginas = {}, cta = { fila: 0, parcial: 0, nuevo: 0 };
  for (const r of Object.keys(html).sort()) { const l = filas(html[r]).map((fila) => { const respaldo = probar(fila); cta[respaldo]++; return { respaldo, fila }; }); if (l.length) paginas[r] = l; }
  fs.writeFileSync(path.join(AUD, "hechos.json"), JSON.stringify({ referencia: ref, respaldo: { fila: "la referencia ya reunía estos datos con el mismo rótulo", parcial: "los datos están completos en la referencia, con otro rótulo o en lugares distintos", nuevo: "clasificación o redacción añadida por la nueva estructura" }, resumen: cta, paginas }, null, 1).replace(/\n\s+(?=["\]](?!paginas|respaldo|fila|resumen|referencia))/g, " ") + "\n");
  console.log(cta);
}
else if (modo === "traza") {
  const { traza } = comparar(arg, leerDist(arg), true), c = (t) => t.replace(/\|/g, "/").slice(0, 110);
  fs.writeFileSync(path.join(AUD, "trazabilidad.md"), `# Trazabilidad del contenido\n\nGenerado por \`node tools/inventario.mjs traza dist\`. Cada elemento de la versión de referencia y la página donde se comprobó.\n\n| Id | Tipo | Contexto anterior | Texto | Destino |\n|---|---|---|---|---|\n${traza.sort((a, b) => a[0].id.localeCompare(b[0].id)).map(([e, d]) => `| ${e.id} | ${e.tipo} | ${c(e.contexto)} | ${c(e.texto)} | ${d} |`).join("\n")}\n`);
  const { html, js } = leerDist(arg), A = JSON.parse(fs.readFileSync(path.join(AUD, "inventario-base.json"), "utf8")).activos;
  const usa = (a) => { const n = path.basename(a.ruta), slug = n.match(/^m-(.+)\.bim$/)?.[1], en = Object.entries(html).filter(([, h]) => h.includes(n) || (slug && new RegExp(`data-(?:slug|modelo)="${slug}"`).test(h))).map(([r]) => "/" + r); return [...(en.length === Object.keys(html).length ? [`las ${en.length} páginas`] : en), ...(js.includes(n) ? ["desde el código"] : [])].join(", ") || "archivo público, por dirección directa"; };
  fs.appendFileSync(path.join(AUD, "trazabilidad.md"), `\n## Activos\n\n| Archivo | Categoría | Proyecto | Dónde se usa |\n|---|---|---|---|\n${A.map((a) => `| ${a.ruta} | ${a.categoria} | ${a.proyecto} | ${usa(a)} |`).join("\n")}\n`);
  console.log(traza.length + " elementos y " + A.length + " activos con destino");
}
else if (modo === "prueba") {
  const D = leerDist(arg), previo = new Set(comparar(arg, D, true).faltan.map((e) => e.id)); let bien = true;
  const sin = (h, t) => h.split(t.replace(/&/g, "&amp;")).join(""), gocta = "Proyecto: Bienestudio Arquitectura · Modelado y coordinación BIM: Alexander Antúnez";
  const tarjeta = (h, slug, fn) => h.replace(new RegExp(`<a\\b[^>]*data-slug="${slug}"[\\s\\S]*?</a>`), fn);
  const casos = [
    ["una sesión completa del curso", (M) => { for (const r in M.html) M.html[r] = sin(M.html[r], "Circulación vertical y cubiertas"); }, (e) => e.tipo === "sesión"],
    ["un coeficiente de correlación", (M) => { for (const r in M.html) M.html[r] = sin(M.html[r], "+0.249"); }, (e) => e.contexto === "Terreno abierto"],
    ["el crédito repetido, solo en la tarjeta de Gocta 1B", (M) => { M.html["bim/"] = tarjeta(M.html["bim/"], "gocta-1b", (t) => sin(t, gocta)); }, (e) => e.tipo === "crédito" && e.contexto === "gocta-1b"],
    ["el crédito en la ficha de Hotel Tucán, aunque siga en la biblioteca", (M) => { const r = "proyectos/hotel-tucan-suites/"; M.html[r] = sin(M.html[r], gocta); }, (e) => e.tipo === "crédito" && e.contexto === "hotel-tucan"],
    ["un dato que solo queda en el JavaScript", (M) => { const t = "Titulación en proceso: proyecto arquitectónico sensible al paisaje en Tuquillo, Huarmey."; for (const r in M.html) M.html[r] = sin(M.html[r], t); M.js += t; }, (e) => e.tipo === "trayectoria" && e.codigo],
    ["el pie de una fotografía", (M) => { const r = "proyectos/las-lagunas/"; M.html[r] = sin(M.html[r], "Piscina de la casa 1"); }, (e) => e.tipo === "ampliación" && /ob-lag-3/.test(e.activo)],
    ["el crédito de Gocta 1B en la ficha que comparte con el 1A", (M) => { const r = "proyectos/gocta-andes-lodge/"; M.html[r] = M.html[r].replace(/<article\b[^>]*data-modelo="gocta-1b"[\s\S]*?<\/article>/, (t) => sin(t, gocta)); }, (e) => e.tipo === "crédito" && e.contexto === "gocta-1b"],
    ["«Proyectos DMD» solo en Monte Alegre", (M) => { const r = "proyectos/monte-alegre/"; M.html[r] = sin(M.html[r], "Proyectos DMD"); }, (e) => e.contexto.endsWith("/monte-alegre")],
    ["«Proyectos DMD» solo en Tiendas 3A", (M) => { const r = "proyectos/tiendas-3a/"; M.html[r] = sin(M.html[r], "Proyectos DMD"); }, (e) => e.contexto.endsWith("/tiendas-3a")],
    ["nada, pero se intercambian las rutas de dos fotografías ampliadas", (M) => { const r = "proyectos/las-lagunas/", x = 'data-lb="/img/ob-lag-3.webp"', y = 'data-lb="/img/ob-lag-4.webp"'; M.html[r] = M.html[r].split(x).join("\u0002").split(y).join(x).split("\u0002").join(y); }, (e) => e.tipo === "ampliación" && /ob-lag-[34]/.test(e.activo)],
    ["el vínculo de ampliación de una fotografía", (M) => { const r = "proyectos/las-lagunas/"; M.html[r] = sin(M.html[r], 'data-lb="/img/ob-lag-3.webp"'); }, (e) => e.tipo === "ampliación" && /ob-lag-3/.test(e.activo)],
    ["nada, pero se intercambian dos textos alternativos", (M) => { const r = "proyectos/las-lagunas/"; const l = [...M.html[r].matchAll(/<img\b[^>]*src="\/img\/ob-lag-[34]\.webp"[^>]*>/g)].map((m) => m[0].match(/alt="[^"]*"/)[0]); M.html[r] = M.html[r].split(l[0]).join("\u0002").split(l[1]).join(l[0]).split("\u0002").join(l[1]); }, (e) => e.tipo === "alternativo" && /ob-lag-[34]/.test(e.activo)],
    ["el pie de una lámina de Nuevo Pabellón, que se traslada a Alameda Central", (M) => { const a = "proyectos/nuevo-pabellon-faua/", b = "proyectos/alameda-central-uni/", t = "Sección renderizada, axonometría del conjunto, sección y cuatro vistas."; M.html[a] = sin(sin(M.html[a], t), t.slice(0, -1)); M.html[b] = M.html[b].replace("</article>", `<p>${t}</p></article>`); }, (e) => e.contexto.endsWith("/nuevo-pabellon-faua") && e.tipo === "texto"],
    ["el rótulo «Lámina 2», solo en Nuevo Pabellón", (M) => { const a = "proyectos/nuevo-pabellon-faua/"; M.html[a] = sin(sin(M.html[a], "Lámina 2"), "lámina 2"); }, (e) => e.contexto.endsWith("/nuevo-pabellon-faua") && e.texto === "Lámina 2"],
    ["el cargo «Coordinador de obra», solo en BERMEZ", (M) => { M.html["perfil/"] = M.html["perfil/"].replace(/<article\b[^>]*data-empleador="BERMEZ"[\s\S]*?<\/article>/, (t) => sin(t, "Coordinador de obra")); }, (e) => e.contexto === "BERMEZ"],
    ["el cargo «Coordinador de obra», solo en Proyectos DMD", (M) => { M.html["perfil/"] = M.html["perfil/"].replace(/<article\b[^>]*data-empleador="Proyectos DMD"[\s\S]*?<\/article>/, (t) => sin(t, "Coordinador de obra")); }, (e) => e.contexto === "Proyectos DMD"],
    ["nada, pero dos miniaturas abren la fotografía de la otra casa", (M) => { const r = "proyectos/las-lagunas/", l = [3, 4].map((n) => M.html[r].match(new RegExp(`data-lb="/img/ob-lag-${n}\\.webp" data-t="[^"]*" data-d="[^"]*"`))[0]); M.html[r] = M.html[r].split(l[0]).join("\u0002").split(l[1]).join(l[0]).split("\u0002").join(l[1]); }, (e) => e.tipo === "ampliación" && /ob-lag-[34]/.test(e.activo)],
    ["el total de 144 puertas de Alpes 2", (M) => { const r = "proyectos/alpes-2/"; M.html[r] = M.html[r].replace(/<div><dt>puertas<\/dt>[\s\S]*?<\/div>/, ""); }, (e) => e.tipo === "hecho" && /puertas \| 144/.test(e.texto)],
    ["nada, pero se intercambian las áreas de las casas 1 y 2", (M) => { const r = "proyectos/las-lagunas/"; M.html[r] = M.html[r].replace("<b>320 m²</b>", "\u0002").replace("<b>345 m²</b>", "<b>320 m²</b>").replace("\u0002", "<b>345 m²</b>"); }, (e) => e.tipo === "hecho" && /Casa 1.*320/.test(e.texto)],
    ["nada, pero los 12 informes pasan a 11", (M) => { const r = "proyectos/edificio-bicameralidad/"; M.html[r] = M.html[r].replace("<strong>12</strong>", "<strong>11</strong>"); }, (e) => e.tipo === "hecho" && /\| 12 \|/.test(e.texto)],
    ["nada, pero el dibujo de los 12 informes muestra 11", (M) => { const r = "proyectos/edificio-bicameralidad/"; M.html[r] = M.html[r].replace('data-total="12"', 'data-total="11"'); }, (e) => e.tipo === "hecho" && /data-total=12/.test(e.texto)],
    ["nada, pero se intercambian las lecturas de Complejidad y Área edificada", (M) => { const r = "proyectos/paisaje-costero-tuquillo/", l = ["Complejidad", "Área edificada"].map((n) => M.html[r].match(new RegExp(`<dt>${n}, r = [^<]*</dt><dd>([^<]*)`))[1]); M.html[r] = M.html[r].split(l[0]).join("\u0002").split(l[1]).join(l[0]).split("\u0002").join(l[1]); }, (e) => e.tipo === "hecho" && /\| Complejidad, r/.test(e.texto)],
    ["nada, pero La Huaraca y Pumarrinri intercambian su fecha en Proyectos", (M) => { const r = "proyectos/", a = " · Febrero de 2023</p>", b = /(pumarrinri-amazon-lodge[\s\S]*?) · 2025<\/p>/; M.html[r] = M.html[r].replace(a, "\u0002").replace(b, (t, x) => x + a).replace("\u0002", " · 2025</p>"); }, (e) => e.tipo === "hecho" && /la-huaraca/.test(e.texto) && /Febrero de 2023/.test(e.texto)],
    ["nada, pero la tarjeta relacionada de Pumarrinri, dentro de Gocta, dice 2024", (M) => { const r = "proyectos/gocta-andes-lodge/", i = M.html[r].indexOf('<aside class="sec rel"'); M.html[r] = M.html[r].slice(0, i) + M.html[r].slice(i).replace(/(pumarrinri-amazon-lodge[\s\S]*?)2025/, "$12024"); }, (e) => e.tipo === "hecho" && /^en relacionados.*pumarrinri.*2025/.test(e.texto)],
    ["nada, pero una fotografía cambia de contenido con el mismo nombre", (M) => { M.bytes = { "img/ob-lag-2.webp": Buffer.from("otra foto") }; }, (e) => e.tipo === "archivo" && e.texto === "img/ob-lag-2.webp"],
    ["nada, pero la imagen regenerada de la portada se sustituye por otra", (M) => { M.bytes = { "img/hero-3d.webp": Buffer.from("otra portada") }; }, (e) => e.tipo === "archivo" && e.texto === "img/hero-3d.webp"],
    ["nada, pero una correlación negativa se dibuja como positiva", (M) => { const r = "proyectos/paisaje-costero-tuquillo/"; M.html[r] = M.html[r].replace('<b class="neg"', '<b class="pos"'); }, (e) => e.tipo === "hecho" && /signo=neg/.test(e.texto)],
    ["nada, pero los informes usan el dibujo de los puntos", (M) => { const r = "proyectos/edificio-bicameralidad/"; M.html[r] = M.html[r].replace('data-k="inf"', 'data-k="dre"'); }, (e) => e.tipo === "hecho" && /data-k=inf/.test(e.texto)],
    ["la explicación del metrado sobre base 100", (M) => { const t = "168.1 sobre esa base de 100"; M.js = sin(M.js, t); for (const r in M.html) M.html[r] = sin(M.html[r], t); }, (e) => e.tipo === "interacción"]
  ];
  for (const [n, quitar, es] of casos) { const M = { html: { ...D.html }, js: D.js }; quitar(M); const q = comparar(arg, M, true), f = [...q.faltan, ...q.sinH, ...q.sinI.map((a) => ({ id: a.ruta, tipo: "archivo", texto: a.ruta }))].filter((e) => !previo.has(e.id)), ok = f.some(es); bien &&= ok; console.log(`${ok ? "detectado" : "NO DETECTADO"} · se retira ${n} → ${f.slice(0, 4).map((e) => e.id + " " + e.tipo).join(", ") || "nada"}`); }
  process.exit(bien ? 0 : 1);
} else { console.log("Uso: base <commit> | comparar <dist> | prueba <dist>"); process.exit(2); }
