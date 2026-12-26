/* Inventario de contenido y comparación entre la versión de referencia y el sitio compilado.
   node tools/inventario.mjs base <commit>        inventario completo de esa versión (HTML, datos de main.js, registro BIM y activos)
   node tools/inventario.mjs comparar <dist>      busca cada elemento del inventario base en el sitio compilado; sale con error si falta algo
   node tools/inventario.mjs prueba <dist>        control: quita una sesión, un coeficiente y un crédito y comprueba que se detectan
   Las ausencias aceptadas se justifican una por una en docs/auditoria/excepciones.json */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
const RAIZ = path.resolve(import.meta.dirname, ".."), AUD = path.join(RAIZ, "docs/auditoria");
const git = (...a) => execFileSync("git", a, { cwd: RAIZ, maxBuffer: 1 << 28 }).toString("utf8").replace(/\r/g, "");
const ent = (s) => s.replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const norm = (s) => ent(s).replace(/\s+/g, " ").trim();
const clave = (s) => ent(s).toLowerCase().replace(/[\s·|]+/g, "");   // comparación sin espacios ni separadores: resiste cambios de marcado
const EN_LINEA = /<\/?(span|b|i|em|strong|small|a|cite|br)\b[^>]*>/g;
const sinCodigo = (h) => h.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style)\b[\s\S]*?<\/\1>/g, "");

function delHtml(html, contexto) {
  const out = [], h = sinCodigo(html), secciones = h.split(/(?=<section\b)/);
  for (const s of secciones) {
    const id = s.match(/^<section[^>]*id="([^"]+)"/)?.[1] || contexto;
    for (const [re, tipo] of [[/\balt="([^"]+)"/g, "alternativo"], [/data-t="([^"]+)"/g, "ampliación"], [/data-d="([^"]+)"/g, "ampliación"]]) for (const m of s.matchAll(re)) out.push([tipo, id, norm(m[1])]);
    for (const t of s.replace(EN_LINEA, " ").split(/<[^>]+>/)) { const n = norm(t); if (n.length > 2) out.push(["texto", id, n]); }
  }
  return out;
}
function arreglo(js, marca) {   // literal de arreglo que sigue a la marca, leído con paréntesis balanceados
  const i = js.indexOf(marca); if (i < 0) throw new Error("no se encontró " + marca);
  let k = js.indexOf("[", i), n = 0, q = null, a = k;
  for (; k < js.length; k++) { const c = js[k]; if (q) { if (c === "\\") k++; else if (c === q) q = null; } else if (c === "'" || c === '"') q = c; else if (c === "[") n++; else if (c === "]" && !--n) break; }
  return Function("return " + js.slice(a, k + 1))();
}
const PROYECTO = [[/puck-/, "la-huaraca"], [/pr-fr-/, "edificio-bicameralidad"], [/ob-lag-/, "las-lagunas"], [/ob-ti-/, "tiendas-3a"], [/ob-ma-/, "monte-alegre"], [/co-al-/, "alameda-central-uni"], [/co-pb-/, "nuevo-pabellon-faua"], [/sk-/, "perfil: cuaderno"], [/tq-/, "inicio: panorama"], [/hero-3d|pumarrinri-modulo/, "inicio: portada 3D"], [/gocta/, "gocta-andes-lodge"], [/tucan/, "hotel-tucan-suites"], [/pumarrinri/, "pumarrinri-amazon-lodge"], [/plantilla/, "plantilla-estructural-lod-300"], [/casa-violeta/, "casa-violeta"], [/casa-nilo/, "casa-nilo"], [/casa-h/, "casa-h"], [/mastil/, "mastil-2"]];

async function base(ref) {
  const html = git("show", `${ref}:index.html`), js = git("show", `${ref}:src/main.js`), reg = git("show", `${ref}:src/bimreg.js`);
  const REG = Function(reg.replace(/^[\s\S]*?export default/, "return "))(), it = delHtml(html, "cabecera"), add = (...a) => it.push(a);
  arreglo(js, "var JOBS=").forEach((j) => { add("trayectoria", j.n, j.r); add("trayectoria", j.n, j.sub); j.pts.forEach((t) => add("trayectoria", j.n, t)); });
  arreglo(js, "var P=[['Sobrio'").forEach(([a, b, v]) => add("eje de diseño", a, `${a} o ${b}: ${v} de 100`));
  arreglo(js, "var STEPS=").forEach(([a, b]) => { add("paso", a, a); add("paso", a, b); });
  arreglo(js, "var C=[\n").forEach((c) => { add("correlación", c[0], `${c[0]} · r = ${c[1]} · explica ${c[4]}`); add("correlación", c[0], c[5]); add("correlación", c[0], c[2]); });
  arreglo(js, "var SES=").forEach((s, i) => { add("sesión", `Sesión ${i + 1}`, s[1]); s[2].forEach((t) => add("sesión", `Sesión ${i + 1}`, t)); add("sesión", `Sesión ${i + 1}`, s[3]); add("sesión", `Sesión ${i + 1}`, s[4]); });
  REG.models.forEach((m) => { add("modelo", m.slug, m.title); add("modelo", m.slug, m.lede); if (m.credit) add("crédito", m.slug, m.credit); add("modelo", m.slug, `${m.n.toLocaleString("en-US")} elementos · ${m.types.toLocaleString("en-US")} tipos · ${m.levels} niveles`); });
  const vistos = new Set(), elementos = it.filter(([t, c, x]) => { const k = t + "|" + c + "|" + clave(x); return !vistos.has(k) && vistos.add(k); }).map(([tipo, contexto, texto], i) => ({ id: "T" + String(i + 1).padStart(4, "0"), tipo, contexto, texto }));
  const src = [html, js, ...["src/bim.js", "src/portada.js"].map((f) => git("show", `${ref}:${f}`))].join("\n");
  const activos = git("ls-tree", "-r", "-l", ref, "public").trim().split("\n").map((l) => { const [, , , , kb, f] = l.match(/^(\S+) (\S+) (\S+)\s+(\d+)\t(.+)$/), n = path.basename(f), der = n.match(/^(.*)-(640|1200)\.webp$/);
    return { ruta: f.replace("public/", ""), bytes: +kb, categoria: /\.bim$/.test(n) ? "modelo BIM" : /\.glb$/.test(n) ? "modelo 3D de portada" : der ? "variante responsiva" : /^bx-/.test(n) ? "miniatura de modelo" : /webp$/.test(n) ? "imagen original" : "icono o tarjeta social", ...(der ? { derivado_de: `img/${der[1]}.webp` } : {}), proyecto: PROYECTO.find(([r]) => r.test(n))?.[1] || "sitio", uso: /\.bim$/.test(n) ? "por slug desde bimreg.js" : src.includes(n) ? "referenciado" : "sin referencia" }; });
  const modelos = REG.models.map((m) => ({ slug: m.slug, credito: m.credit, elementos: m.n, visibles: m.shown, tipos: m.types, niveles: m.levels, origen: `${m.app} → ${m.schema}` }));
  const cta = {}; elementos.forEach((e) => (cta[e.tipo] = (cta[e.tipo] || 0) + 1)); activos.forEach((a) => (cta["activo: " + a.categoria] = (cta["activo: " + a.categoria] || 0) + 1));
  fs.writeFileSync(path.join(AUD, "inventario-base.json"), JSON.stringify({ referencia: ref, resumen: cta, modelos, elementos, activos }, null, 1) + "\n");
  console.log(cta);
}

function leerDist(dir) {
  const html = [], js = []; const ver = (d) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) ver(p); else if (/\.html$/.test(f)) html.push(fs.readFileSync(p, "utf8")); else if (/\.(js|css)$/.test(f)) js.push(fs.readFileSync(p, "utf8")); } }; ver(dir);
  return { html, js: js.join("\n") };
}
function comparar(dir, { html, js }, silencio) {
  const B = JSON.parse(fs.readFileSync(path.join(AUD, "inventario-base.json"), "utf8")), fx = path.join(AUD, "excepciones.json"), X = fs.existsSync(fx) ? JSON.parse(fs.readFileSync(fx, "utf8")) : { textos: [], activos: [] };
  const attrs = [], cuerpo = html.map((h) => { const s = sinCodigo(h); for (const m of s.matchAll(/\b(?:alt|data-t|data-d|data-n|data-x|aria-label|placeholder)="([^"]*)"/g)) attrs.push(clave(m[1])); return clave(s.replace(/<[^>]+>/g, " ")); });
  const bolsa = [...cuerpo, ...attrs].join("\u0001") + "\u0001" + clave(js), todo = html.join("\n") + js;
  const motivoT = new Map(X.textos.flatMap((g) => g.textos.map((t) => [clave(t), g.motivo]))), motivoA = new Map(X.activos.flatMap((g) => g.rutas.map((r) => [r, g.motivo])));
  const faltan = [], justificados = [], sobran = new Set(motivoT.keys());
  for (const e of B.elementos) { const k = clave(e.texto); if (bolsa.includes(k)) continue; if (motivoT.has(k)) { justificados.push(e); sobran.delete(k); } else faltan.push(e); }
  const sinA = B.activos.filter((a) => { if (motivoA.has(a.ruta)) return false; if (!fs.existsSync(path.join(dir, a.ruta))) return true; return a.uso !== "sin referencia" && !/\.bim$/.test(a.ruta) && !todo.includes(path.basename(a.ruta)); });
  if (!silencio) {
    console.log(`Textos: ${B.elementos.length} · presentes ${B.elementos.length - faltan.length - justificados.length} · justificados ${justificados.length} · faltan ${faltan.length}`);
    console.log(`Activos: ${B.activos.length} · justificados ${motivoA.size} · faltan o sin uso ${sinA.length}`);
    faltan.forEach((e) => console.log(`  FALTA ${e.id} [${e.tipo} · ${e.contexto}] ${e.texto}`)); sinA.forEach((a) => console.log(`  FALTA activo ${a.ruta} (${a.categoria})`));
  }
  return { faltan, sinA };
}

const [modo, arg] = process.argv.slice(2);
if (modo === "base") await base(arg);
else if (modo === "comparar") { const r = comparar(arg, leerDist(arg)); process.exit(r.faltan.length || r.sinA.length ? 1 : 0); }
else if (modo === "prueba") {
  const D = leerDist(arg), quitar = ["Circulación vertical y cubiertas", "+0.249", "Proyecto y modelo: Alexander Antúnez, 2022 · para BERMEZ"], esc = (t) => t.replace(/&/g, "&amp;");
  let bien = true; const previo = new Set(comparar(arg, D, true).faltan.map((e) => e.id));
  for (const q of quitar) { const M = { html: D.html.map((h) => h.split(esc(q)).join("")), js: D.js.split(q).join("") }, f = comparar(arg, M, true).faltan.filter((e) => !previo.has(e.id)); const ok = f.length > 0; bien &&= ok; console.log(`${ok ? "detectado" : "NO DETECTADO"}: sin «${q}» → ${f.map((e) => `${e.id} ${e.tipo} ${e.contexto}`).join("; ")}`); }
  process.exit(bien ? 0 : 1);
} else { console.log("Uso: base <commit> | comparar <dist> | prueba <dist>"); process.exit(2); }
