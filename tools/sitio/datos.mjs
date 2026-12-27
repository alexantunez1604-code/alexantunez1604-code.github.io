/* Lee contenido/proyectos/, valida cada registro y devuelve la lista ordenada.
   Un dato obligatorio ausente, una etiqueta fuera del vocabulario o un recurso inexistente detienen la compilación. */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { medidas } from "./recursos.mjs";
import { filas } from "../hechos.mjs";
const RAIZ = path.resolve(import.meta.dirname, "../..");
const CAMPOS = ["slug", "titulo", "subtitulo", "periodo", "lugar", "disciplinas", "tipologia", "naturaleza", "estado", "publicacion", "recorrido", "inicio", "resumen", "participacion", "creditos", "cantidades", "datos", "portada", "relacionados", "activos", "modelo3d", "menciones", "frases", "bloques"];
const OBLIGATORIOS = ["slug", "titulo", "subtitulo", "disciplinas", "naturaleza", "resumen", "portada", "bloques"];
/* Un campo opcional que falta equivale a vacío, en publicados y en borradores: ninguna plantilla tiene que comprobarlo */
const VACIOS = { periodo: null, lugar: null, tipologia: null, estado: null, publicacion: "publicado", recorrido: null, inicio: null, participacion: null, creditos: [], cantidades: {}, datos: [], relacionados: [], activos: [], menciones: {}, frases: {} };
const completar = (o) => ({ ...VACIOS, ...Object.fromEntries(Object.entries(o).filter(([k, v]) => v != null || !(k in VACIOS))) });
/* Clave temporal en meses. Sin mes confirmado, el año entero: empieza en enero y termina en diciembre. Se ordena por el final y luego por el inicio */
/* El crédito de un modelo sale de su proyecto: nadie lo escribe dos veces. En los propios se agrega el año, y «Para» cierra la línea */
export function creditoModelo(p) {
  const c = p.creditos.filter(([a]) => a !== "Para"), para = p.creditos.find(([a]) => a === "Para")?.[1];
  if (p.naturaleza === "Modelo de muestra") return `Plantilla desarrollada por ${c[0]?.[1]}${para ? ` para ${para}` : ""} · modelo de muestra`;
  const l = c.map(([a, b], i) => `${a}: ${b}${!i && p.naturaleza === "Proyecto propio" && p.periodo ? `, ${p.periodo.etiqueta}` : ""}`);
  return [...l, ...(para ? [`para ${para}`] : [])].join(" · ");
}
/* Citas dentro de una ficha y en las descripciones de sus modelos. Así un nombre, un lugar, una fecha, una cifra o una atribución se escriben una sola vez:
     {{titulo}} {{subtitulo}} {{lugar}} {{periodo}}   el campo completo; con :0 o :1, solo esa parte entre comas ({{lugar:0}})
     {{credito:Rótulo}} {{entidad:Rótulo}} {{corto:Rótulo}}   el crédito con su precisión, solo el nombre, o el nombre corto
     {{cantidad:clave}}                               una cifra de «cantidades», también con sumas y productos: {{cantidad:viviendas*area+patio}}
     {{suma:lista}} {{minimo:lista}} {{maximo:lista}} {{cuenta:lista}}   lo mismo, cuando la cantidad es una lista: casas: [320, 345]
     {{rotulo:0}} {{alt:foto.webp}} {{frase:clave}}   el rótulo de un dato, el alternativo de una foto de la ficha, y un texto de «frases» o «menciones»
     {{meses}}                                        cuántos meses abarca el periodo
   Variantes al final, una o varias: |min y |may (primera letra), |letras (once), |palabra (la primera), |de:mes (un mes, dos meses, un mes y medio).
   Una cita que no se puede resolver, incluida una parte que no existe, detiene la compilación. */
const LETRAS = "cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte".split(" ");
export const enLetras = (n) => LETRAS[n] || String(n);
const cifra = (v) => (typeof v === "string" ? Number(v.replace(/,/g, "")) : v);
const VARIANTE = { min: (v) => v[0].toLowerCase() + v.slice(1), may: (v) => v[0].toUpperCase() + v.slice(1), letras: enLetras, palabra: (v) => v.split(" ")[0] };
const entidad = (c) => c && (typeof c[1] === "object" ? c[1] : { nombre: c[1] });
const credito = (c) => c && [entidad(c).nombre, entidad(c).precision].filter(Boolean).join(", ");
/* suma y producto de cifras con nombre; un texto («2008») solo se cita tal cual */
const LISTA = { suma: (l) => l.reduce((a, b) => a + b, 0), minimo: (l) => Math.min(...l), maximo: (l) => Math.max(...l), cuenta: (l) => l.length };
/* «un mes», «dos meses», «un mes y medio» */
const contar = (v, s) => { const n = cifra(v), e = Math.floor(n), m = n - e; return ![0, 0.5].includes(m) ? undefined : `${e === 1 ? "un" : enLetras(e)} ${e === 1 ? s : s + (/[aeiou]$/.test(s) ? "s" : "es")}${m ? " y medio" : ""}`; };
const calcular = (e, q) => { if (typeof q[e] === "string") return q[e]; const v = e.split("+").reduce((s, t) => s + t.split("*").reduce((m, f) => m * (/^[\d.]+$/.test(f) ? Number(f) : typeof q[f] === "number" ? q[f] : NaN), 1), 0); return Number.isFinite(v) ? v.toLocaleString("en-US", { maximumFractionDigits: 2 }) : undefined; };
export function citar(x, p, mal) {
  const valor = (k) => {
    const [, t, r] = k.match(/^([a-z]+)(?::(.+))?$/) || [], c = (p.creditos || []).find((y) => y[0] === r);
    if (t === "credito") return credito(c); if (t === "entidad") return entidad(c)?.nombre; if (t === "corto") return entidad(c)?.corto || entidad(c)?.nombre;
    if (t === "cantidad") return calcular(r || "", { ...p.cantidades, ...p.calculadas }); if (LISTA[t]) return Array.isArray(p.cantidades?.[r]) ? LISTA[t](p.cantidades[r]).toLocaleString("en-US") : undefined;
    if (t === "frase") return p.frases?.[r] ?? p.menciones?.[r]; if (t === "rotulo") return p.datos?.[r]?.[1]; if (t === "alt") return (p.bloques || []).flatMap((b) => b.fotos || []).find((f) => f.src === r)?.alt; if (t === "meses") return p.periodo && /-/.test(p.periodo.inicio) && /-/.test(p.periodo.fin) ? String(mes(p.periodo.fin) - mes(p.periodo.inicio) + 1) : undefined;
    const v = { titulo: p.titulo, subtitulo: p.subtitulo, lugar: p.lugar, periodo: p.periodo?.etiqueta }[t]; if (!v || r == null) return v;
    const l = v.split(", "); return /^\d$/.test(r) ? l[r] : undefined;
  };
  const de = (t) => t.replace(/\{\{([^}|]*)((?:\|[a-z]+(?::\p{L}+)?)*)\}\}/gu, (m, k, f) => { let v = valor(k); if (v?.includes("{{")) v = de(v); for (const x of f.split("|").slice(1)) v = v && (x.startsWith("de:") ? contar(v, x.slice(3)) : VARIANTE[x]?.(v)); if (!v) { mal(`cita ${m}, que no existe en contenido/proyectos/${p.slug}.mjs`); return ""; } return v; });
  return typeof x === "string" ? de(x) : Array.isArray(x) ? x.map((y) => citar(y, p, mal)) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, y]) => { const v = citar(y, p, mal); return [k, (k === "n" || k === "dias" || k === "cuenta") && typeof v === "string" ? cifra(v) : v]; })) : x;      // el total de un gráfico es el mismo dato, como número
}
const mes = (f, sin) => { const [a, m] = String(f).split("-"); return a * 12 + (Number(m) || sin); };
export const clave = (p) => (p.periodo ? mes(p.periodo.fin, 12) * 1e5 + mes(p.periodo.inicio, 1) : 0);
export const anios = (p) => { if (!p.periodo) return []; const [a, b] = [p.periodo.inicio, p.periodo.fin].map((f) => parseInt(f, 10)); return Array.from({ length: b - a + 1 }, (_, i) => a + i); };
const cargar = (f) => import(`${pathToFileURL(f).href}?v=${fs.statSync(f).mtimeMs}`);

/* Resuelve las citas «[[slug:clave]]» de los datos comunes con el texto que guarda cada proyecto publicado. Lo que queda vacío desaparece. */
export function resolver(x, visible) {
  const texto = (t) => t.replace(/\[\[([a-z0-9-]+):([a-z0-9]+)(?:\|([^\]]*))?\]\]/g, (m, s, k, pre = "") => { if (!visible.has(s)) return ""; const p = visible.get(s), v = k === "titulo" ? p.titulo : p.menciones?.[k]; if (!v) throw new Error(`contenido/sitio.mjs cita ${m}, que no existe en contenido/proyectos/${s}.mjs`); return pre + v; });
  if (typeof x === "string") return texto(x);
  if (Array.isArray(x)) return x.map((y) => resolver(y, visible)).filter((y, i) => y !== "" || x[i] === "").filter((y) => y !== undefined);
  if (x && typeof x === "object") {
    if (x.lista) { const l = x.lista.map(texto).filter(Boolean); return l.length ? x.antes + l.join(", ") + "." : undefined; }
    return Object.fromEntries(Object.entries(x).map(([k, y]) => [k, resolver(y, visible)]));
  }
  return x;
}
const textos = (x) => (typeof x === "string" ? [x] : x && typeof x === "object" ? Object.values(x).flatMap(textos) : []);
/* Para comparar: sin tildes, mayúsculas, espacios especiales ni puntuación que no cambie el dato */
export const llano = (t) => t.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[\u2212\u2013\u2014]/g, "-").replace(/["'«»“”‘’]/g, "").replace(/[.,;:](?=\s|$)/g, " ").replace(/\s+/g, " ").trim();
/* Cifras con su descripción: toda fila breve de valores de una ficha (datos, totales, barras, correlaciones…), con la unidad del bloque y en ambos órdenes */
const parejas = (x, u = "") => {
  if (!x || typeof x !== "object") return [];
  if (!Array.isArray(x)) return Object.values(x).flatMap((y) => parejas(y, x.unidad || u));
  const v = x.filter((y) => typeof y === "string" || typeof y === "number").slice(0, 3), n = (y) => (typeof y === "number" ? `${y.toLocaleString("en-US")} ${u}`.trim() : y), l = [];
  if (v.length > 1 && v.length === Math.min(x.length, 3)) for (const [i, j] of [[0, 1], [1, 0], [0, 2], [1, 2]]) if (v[i] != null && v[j] != null) l.push(`${n(v[i])} ${n(v[j])}`, ...(u ? [`${v[i]} ${v[j]}`] : []));
  return [...l, ...x.flatMap((y) => parejas(y, u))];
};
/* Lecturas que un gráfico escribe al recorrerlo: con el total ya puesto, se protege lo que rodea al número señalado, sea cual sea */
const lecturas = (x) => (!x || typeof x !== "object" ? [] : [...textos([x.lectura, x.lecturas].filter(Boolean)).flatMap((t) => t.replaceAll("{n}", x.n ?? "").split("{k}")), ...Object.values(x).flatMap(lecturas)]);
/* Un párrafo entero y cada una de sus frases */
const frases = (t) => (t.length > 24 ? [t, ...t.split(/(?<=[.;:!?])\s+/).filter((f) => f.length > 24)] : [t]);
/* Frases que delatan a un proyecto: su título, su subtítulo si lleva un nombre propio o una cifra, sus créditos, sus menciones, lo que dicen sus figuras, las cifras con su descripción, cualquier texto
   que combine letras y cifras o pase de 24 letras, y la descripción y el crédito de sus modelos. Solo se descuentan los TEXTOS_COMPARTIDOS de
   contenido/sitio.mjs. No cuentan el cargo, el empleador ni las fechas del empleo: son datos laborales que Perfil conserva. */
export function propias(p, compartidos, modelos = {}) {
  const B = p.bloques || [], figuras = B.filter((b) => b.figura).map((b) => [b.cifra, b.rotulo, b.leyenda]), fuera = new Set(compartidos.flatMap(frases).map(llano));
  const dato = (t) => t.length > 24 || (t.length > 7 && /\d/.test(t) && /\p{L}{3,}/u.test(t));
  const sueltos = textos({ s: p.subtitulo, r: p.resumen, a: p.participacion?.alcance, b: B, o: p.portada, m: B.flatMap((b) => b.slugs || []).map((s) => [modelos[s]?.lede || "", modelos[s]?.credit || ""]) }).filter((t) => !/^[\w-]+\.webp$|^\/|^[a-z0-9-]+$/.test(t));
  return [...new Set([p.titulo, ...(/\p{Ll} .*\p{Lu}|\d/u.test(p.subtitulo) ? [p.subtitulo] : []), ...(p.creditos || []).map((c) => c[1]), ...Object.values(p.menciones || {}).flatMap(frases), ...textos(p.datos).filter((t) => /^\W*\d[\d,.]{3,}/.test(t)), ...textos(figuras).filter((t) => t.length > 5), ...[...textos(p.datos), ...parejas(p.datos), ...parejas(B), ...lecturas(B), ...sueltos].flatMap(frases).filter(dato)].map(llano))].filter((t) => !fuera.has(t));
}
/* Toda cita de los datos comunes debe apuntar a un proyecto y a una clave que existan, esté publicado o no: una errata no puede borrar una frase */
export function revisarCitas(sitio, todos) {
  const cat = new Map(todos.map((p) => [p.slug, p])), mal = [];
  for (const t of textos(sitio)) for (const m of t.matchAll(/\[\[([^\]]*)\]\]/g)) { const [, s, k] = m[1].match(/^([^:|]+):([^|]+)(?:\||$)/) || [], p = cat.get(s); if (!p) mal.push(`${m[0]}: no existe el proyecto «${s || m[1]}»`); else if (k !== "titulo" && !p.menciones?.[k]) mal.push(`${m[0]}: contenido/proyectos/${s}.mjs no tiene la mención «${k}»`); }
  for (const c of sitio.COORDINACION) if (c[2] && !cat.has(c[2])) mal.push(`COORDINACION: no existe el proyecto «${c[2]}»`);
  for (const s of [...sitio.MODALIDADES.flatMap((m) => m[3] || []), ...sitio.PRINCIPIOS.map((x) => x[2]).filter(Boolean)]) if (!cat.has(s)) mal.push(`MODALIDADES o PRINCIPIOS: no existe el proyecto «${s}»`);
  for (const [s] of sitio.DEPENDENCIAS) if (!cat.has(s)) mal.push(`DEPENDENCIAS: no existe el proyecto «${s}»`);
  for (const [a, u] of Object.entries(sitio.ANCLAS)) { const s = u.match(/^\/proyectos\/([^/]+)\//)?.[1]; if (s && !cat.has(s)) mal.push(`ANCLAS: #${a} apunta a «${s}», que no existe`); }
  if (mal.length) throw new Error("contenido/sitio.mjs tiene referencias que no existen:\n - " + mal.join("\n - "));
}
/* Los datos con cifras tal como los muestra la ficha ya dibujada: cada texto y cada par de textos vecinos de una fila. No cuentan los que
   solo llevan el año o la fecha del proyecto. */
export function mostradas(html, p) {
  const l = [], sinFecha = (t) => t.replaceAll(p.periodo?.etiqueta || "\u0001", "").replace(/(19|20)\d\d(?!\d)/g, ""), util = (t) => t.length > 7 && /\p{L}{3,}/u.test(t) && /\d/.test(sinFecha(t));
  for (const f of filas(html)) { if (f[0] === "en relacionados") continue; const h = f.slice(1).filter((x) => !/^(medida|imagen|ficha|signo|data-k|data-lb|secuencia)=/.test(x)).map((x) => x.replace(/^[a-z-]+=/, "")); h.forEach((t, i) => { if (util(t)) l.push(t); if (i && util(`${h[i - 1]} ${t}`) && !util(t) && !util(h[i - 1])) l.push(`${h[i - 1]} ${t}`); }); }
  return l.flatMap(frases);
}
/* Primera frase propia de p que aparece, completa, en un texto */
export function delata(p, texto, compartidos, modelos, vistas = []) {
  const T = llano(texto), letra = /[\p{L}\d]/u;
  const fuera = new Set(compartidos.flatMap(frases).map(llano));
  return [...propias(p, compartidos, modelos), ...vistas.map(llano).filter((t) => !fuera.has(t))].find((t) => { for (let i = T.indexOf(t); i >= 0; i = T.indexOf(t, i + 1)) if (!(letra.test(T[i - 1] || " ") && letra.test(t[0])) && !(letra.test(T[i + t.length] || " ") && letra.test(t.at(-1)))) return true; return false; });
}

/* simular: { slug: "privado" | "borrador" } cambia la publicación en memoria; lo usa tools/sitio/prueba.mjs */
/* alterar y alterarFicha: cambian los datos comunes o una ficha en memoria; también son solo para esa prueba */
export async function leer(simular = {}, alterar = (s) => s, alterarFicha = (p) => p) {
  const sitio = alterar({ ...(await cargar(path.join(RAIZ, "contenido/sitio.mjs"))) });
  const dir = path.join(RAIZ, "contenido/proyectos"), todos = [], fallos = [], dueno = {};
  const { default: REG } = await cargar(path.join(RAIZ, "src/bimreg.js"));
  const modelos = Object.fromEntries(REG.models.map(({ credit, ...m }) => [m.slug, m]));
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".mjs") && (!x.startsWith("_") || simular[x.slice(1, -4)]))) {
    const o = completar(alterarFicha((await cargar(path.join(dir, f))).default)), mal = (t) => fallos.push(`${f}: ${t}`);
    /* resúmenes de la tabla de correlaciones, para citarlos como cantidades */
    if ((o.bloques || []).some((b) => b.tipo === "correlaciones")) { const C = sitio.CORRELACIONES, por = (s) => C.filter((c) => Math.sign(c[3]) === s).map((c) => parseFloat(c[4])); Object.defineProperty(o, "calculadas", { value: { indicadores: C.length, negativos: por(-1).length, negativomin: Math.min(...por(-1)), negativomax: Math.max(...por(-1)), positivomax: Math.max(...por(1)) } }); }
    const p = { ...citar(o, o, mal), ...(simular[o.slug] ? { publicacion: simular[o.slug] } : {}) };
    p.creditos = p.creditos.map((c) => [c[0], credito(c)]);
    /* cada cifra se escribe una vez, en «cantidades»; aquí solo se cita. Y lo que se cuenta debe coincidir con lo que se enumera */
    o.datos.forEach(([v]) => /\d/.test(v.replace(/\{\{[^}]*\}\}/g, "")) && mal(`«datos» lleva la cifra «${v}» escrita; guárdala en «cantidades» y cítala con {{cantidad:clave}}`));
    p.bloques?.forEach((b) => { if (typeof b.barras !== "string") return; const l = p.cantidades[b.barras]; if (!Array.isArray(l)) return mal(`«${b.titulo}» necesita la lista «${b.barras}» en «cantidades»`); if (b.menor && l.indexOf(Math.min(...l)) !== b.menor - 1) mal(`el texto dice que la ${b.nombre.toLowerCase()} ${b.menor} es la menor, y ya no lo es`); b.barras = l.map((n, i) => [`${b.nombre} ${i + 1}`, n]); });
    p.bloques?.forEach((b) => { const l = b.barras || b.partidas || b.sesiones; if (b.cuenta != null && l && b.cuenta !== l.length) mal(`«${b.titulo}» enumera ${l.length} y la cantidad declarada es ${b.cuenta}`); });
    Object.keys(p).forEach((k) => CAMPOS.includes(k) || mal(`campo desconocido «${k}»`));
    OBLIGATORIOS.forEach((k) => o[k] || mal(`falta «${k}»`));
    if (p.slug + ".mjs" !== f.replace(/^_/, "")) mal("el nombre del archivo debe ser igual al slug");
    (p.disciplinas || []).forEach((d) => sitio.DISCIPLINAS.includes(d) || mal(`disciplina «${d}» fuera del vocabulario`));
    if (p.tipologia && !sitio.TIPOLOGIAS.includes(p.tipologia)) mal(`tipología «${p.tipologia}» fuera del vocabulario`);
    if (!sitio.NATURALEZAS.includes(p.naturaleza)) mal(`naturaleza «${p.naturaleza}» fuera del vocabulario`);
    if (p.periodo) { const F = /^\d{4}(-(0[1-9]|1[0-2]))?$/, { inicio, fin, etiqueta } = p.periodo; if (!F.test(inicio) || !F.test(fin)) mal("periodo: inicio y fin van como 2026 o \"2026-02\""); else if (mes(inicio, 1) > mes(fin, 12)) mal("periodo: termina antes de empezar"); if (!etiqueta) mal("periodo sin etiqueta"); }
    ["disciplinas", "creditos", "datos", "relacionados", "activos", "bloques"].forEach((k) => p[k] && !Array.isArray(p[k]) && mal(`«${k}» debe ser una lista`));
    if (p.recorrido && !(Array.isArray(p.recorrido) && sitio.RECORRIDO.some((g) => g.id === p.recorrido[0]) && typeof p.recorrido[1] === "number")) mal(`recorrido: va como ["grupo", orden], con un grupo de RECORRIDO (${sitio.RECORRIDO.map((g) => g.id).join(", ")})`);
    if (p.inicio != null && typeof p.inicio !== "number") mal("inicio: es el número de orden en la portada");
    if (p.publicacion && !["publicado", "borrador", "privado"].includes(p.publicacion)) mal("publicacion debe ser publicado, borrador o privado");
    if (p.naturaleza === "Colaboración profesional" && !(p.creditos || []).length) mal("una colaboración debe llevar créditos");
    const fotos = [p.portada, ...(p.bloques || []).flatMap((b) => b.fotos || [])].filter((x) => x && x.src);
    (p.activos || []).forEach((x) => { try { medidas(x); } catch (e) { mal(e.message); } });
    fotos.forEach((x) => { try { medidas(x.src); } catch (e) { mal(e.message); } if (!x.alt) mal(`${x.src} sin texto alternativo`); });
    (p.bloques || []).flatMap((b) => b.slugs || []).forEach((s) => modelos[s] || mal(`modelo BIM «${s}» inexistente`));
    /* cada modelo tiene un solo proyecto dueño, y de él salen su crédito y las citas de sus textos */
    for (const s of new Set((p.bloques || []).flatMap((b) => b.slugs || []))) { const m = modelos[s]; if (!m) continue; if (dueno[s]) { mal(`el modelo «${s}» ya pertenece a contenido/proyectos/${dueno[s]}.mjs; un modelo solo puede tener un proyecto`); continue; } dueno[s] = p.slug; modelos[s] = { ...citar({ ...m, proj: m.proj || "{{titulo}}" }, p, (t) => mal(`modelo «${s}» (tools/bim/registry.py): ${t}`)), credit: creditoModelo(p) }; }
    todos.push(p);
  }
  const publicos = todos.filter((p) => (p.publicacion || "publicado") === "publicado"), ids = new Set(todos.map((p) => p.slug));
  todos.forEach((p) => (p.relacionados || []).forEach((s) => ids.has(s) || fallos.push(`${p.slug}: relacionado «${s}» inexistente`)));
  if (fallos.length) throw new Error("Contenido con errores:\n - " + fallos.join("\n - "));
  revisarCitas(sitio, todos);
  /* del más reciente al más antiguo; los que no tienen fecha confirmada van al final */
  publicos.sort((a, b) => clave(b) - clave(a) || a.titulo.localeCompare(b.titulo, "es"));
  /* Catálogo público: solo lo que usa algún proyecto publicado. Los modelos e imágenes que solo pertenecen a borradores
     o privados se devuelven en «reservados», y el generador los retira de la salida. */
  const visible = new Map(publicos.map((p) => [p.slug, p])), afin = (p, q) => p.disciplinas.filter((d) => q.disciplinas.includes(d)).length * 2 + (p.tipologia && p.tipologia === q.tipologia ? 1 : 0);
  /* sin relacionados escritos, se proponen los tres más afines por disciplina y tipología */
  const lista = publicos.map((p) => ({ ...p, relacionados: p.relacionados.length ? p.relacionados.filter((s) => visible.has(s)) : publicos.filter((q) => q !== p && afin(p, q)).sort((a, b) => afin(p, b) - afin(p, a)).slice(0, 3).map((q) => q.slug) }));
  const slugs = (l) => new Set(l.flatMap((p) => (p.bloques || []).flatMap((b) => b.slugs || []))), fotos = (l) => new Set(l.flatMap((p) => [...(p.activos || []).map((src) => ({ src })), p.portada, ...(p.bloques || []).flatMap((b) => b.fotos || [])]).filter((x) => x?.src).map((x) => x.src));
  const ocultos = todos.filter((p) => !visible.has(p.slug)), sp = slugs(publicos), fp = fotos(publicos), so = [...slugs(ocultos)].filter((s) => !sp.has(s)), fo = [...fotos(ocultos)].filter((x) => !fp.has(x));
  Object.keys(modelos).filter((s) => !sp.has(s) && !so.includes(s)).forEach((s) => { throw new Error(`El modelo «${s}» no pertenece a ningún proyecto`); });
  sitio.DEPENDENCIAS.forEach(([s, que]) => { if (!visible.has(s)) throw new Error(`«${s}» no está publicado y ${que} depende de él. Cambia esa experiencia o su entrada en DEPENDENCIAS (contenido/sitio.mjs) antes de compilar.`); });
  /* guardia: con cada proyecto oculto por separado, los datos comunes no pueden conservar nada suyo */
  const { DEPENDENCIAS, ANCLAS, TEXTOS_COMPARTIDOS, ...comun } = { ...sitio }, fijos = new Set(DEPENDENCIAS.map(([s]) => s));
  const comunesA = [...TEXTOS_COMPARTIDOS, ...sitio.TRAYECTORIA.map((j) => j.n)];
  const escrito = (v) => textos(resolver({ ...comun, COORDINACION: comun.COORDINACION.filter((c) => !c[2] || v.has(c[2])) }, v)).join("\n");
  for (const p of publicos) if (!fijos.has(p.slug)) {
    const queda = delata(p, escrito(new Map([...visible].filter(([s]) => s !== p.slug))), comunesA, modelos);
    if (queda) throw new Error(`contenido/sitio.mjs menciona a «${p.titulo}» sin marcarlo: «${queda.slice(0, 90)}». Guárdalo en «menciones» de ese proyecto y cítalo con [[${p.slug}:clave]].`);
  }
  /* y nada de lo que no se publica puede estar escrito en los datos comunes ni en la ficha de otro proyecto */
  const final = [escrito(visible), ...textos(publicos.map(({ relacionados, slug, menciones, ...p }) => p))].join("\n");
  const vistas = new Map();
  if (ocultos.length) { const { ficha } = await import("../../src/plantillas/paginas.mjs"), T = { ...resolver({ ...sitio }, new Map(todos.map((p) => [p.slug, p]))), proyectos: todos, modelos, grupos: REG.groups }; ocultos.forEach((p) => vistas.set(p.slug, mostradas(ficha(p, T), p))); }
  for (const p of ocultos) { const queda = delata(p, final, comunesA, modelos, vistas.get(p.slug)); if (queda) throw new Error(`«${p.titulo}» no está publicado, pero sus datos siguen escritos en otro lugar sin marcar: «${queda.slice(0, 90)}». En contenido/sitio.mjs cítalo con [[${p.slug}:clave]]; en otra ficha, retíralo.`); }
  const variantes = (x) => [x, x.replace(".webp", "-640.webp"), x.replace(".webp", "-900.webp"), x.replace(".webp", "-1200.webp")];
  const existe = (x) => fs.existsSync(path.join(RAIZ, "public", x));
  const reservados = { modelos: so, archivos: [...new Set([...ocultos.filter((p) => p.modelo3d).map((p) => "models/" + p.modelo3d), ...ocultos.map((p) => `img/og-${p.slug}.jpg`), ...so.flatMap((s) => [`models/m-${s}.bim`, `img/bx-${s}.webp`, ...variantes(`cub-${s}.webp`).map((x) => "img/" + x)]), ...fo.flatMap((x) => variantes(x).map((y) => "img/" + y))])].filter(existe) };
  /* última barrera, sobre las páginas ya generadas: cubre también lo que escriban las plantillas */
  const revisar = (mapa) => { for (const [r, h] of Object.entries(mapa)) { const t = h.replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"); for (const p of ocultos) { const queda = delata(p, t + "\n" + t.replace(/<[^>]+>/g, " "), comunesA, modelos, vistas.get(p.slug)); if (queda) throw new Error(`/${r} contiene datos de «${p.titulo}», que no está publicado, sin marcar: «${queda.slice(0, 90)}»`); } } return mapa; };
  /* referencias transversales resueltas contra lo publicado */
  const ruta = (u) => { const m = u.match(/^\/proyectos\/([^/]+)\//); return m && !visible.has(m[1]) ? "/archivo/" : u; }, hayCoord = sitio.COORDINACION.some((c) => !c[2] || visible.has(c[2]));
  const comunes = { ANCLAS: Object.fromEntries(Object.entries(sitio.ANCLAS).map(([k, u]) => [k, !hayCoord && u === "/bim/#coord-bim" ? "/bim/" : ruta(u)])), COORDINACION: resolver(sitio.COORDINACION.filter((c) => !c[2] || visible.has(c[2])), visible) };
  /* las propuestas se cuentan; el destino se nombra solo si es el mismo para todas */
  const con = lista.filter((p) => p.naturaleza === "Propuesta presentada a concurso"), donde = [...new Set(con.map((p) => p.lugar?.split(", ")[0]))], s = con.length === 1 ? "" : "s";
  const propuestas = `${con.length === 1 ? "Una" : VARIANTE.may(enLetras(con.length))} propuesta${s} presentada${s} a concurso${donde.length === 1 && donde[0] ? ` para el ${VARIANTE.min(donde[0])}` : ""}`;
  comunes.FRENTES = resolver(sitio.FRENTES, visible).map((f) => ({ ...f, lead: f.lead.replace("{propuestas}", propuestas) }));
  /* los ejemplos solo enlazan lo publicado; en la trayectoria, los proyectos que ya nombra cada empleo */
  const hay = (l) => (l || []).filter((s) => visible.has(s)), junto = resolver({ ...sitio }, visible);
  comunes.MODALIDADES = junto.MODALIDADES.map((m, i) => [...m.slice(0, 3), hay(sitio.MODALIDADES[i][3])]); comunes.PRINCIPIOS = junto.PRINCIPIOS.map(([a, b, s]) => [a, b, hay([s])[0]]);
  comunes.TRAYECTORIA = junto.TRAYECTORIA.map((j, i) => ({ ...j, ver: hay([...new Set([...JSON.stringify(sitio.TRAYECTORIA[i]).matchAll(/\[\[([a-z0-9-]+):/g)].map((m) => m[1]))]) }));
  /* el recorrido de Proyectos, en orden: grupos con sus casos, y la lista seguida que usa «Siguiente» */
  const grupos = sitio.RECORRIDO.map((g) => ({ ...g, casos: lista.filter((p) => p.recorrido?.[0] === g.id).sort((a, b) => a.recorrido[1] - b.recorrido[1]) })).filter((g) => g.casos.length);
  comunes.RECORRIDO = grupos.map((g) => ({ ...g, frentes: comunes.FRENTES.filter((f) => g.frentes.includes(f.disciplina)) }));
  return { ...junto, ...comunes, proyectos: lista, modelos: Object.fromEntries(Object.entries(modelos).filter(([s]) => sp.has(s))), grupos: REG.groups, reservados, revisar };
}
