/* Lee contenido/proyectos/, valida cada registro y devuelve la lista ordenada.
   Un dato obligatorio ausente, una etiqueta fuera del vocabulario o un recurso inexistente detienen la compilación. */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { medidas } from "./recursos.mjs";
const RAIZ = path.resolve(import.meta.dirname, "../..");
const CAMPOS = ["slug", "titulo", "subtitulo", "periodo", "lugar", "disciplinas", "tipologia", "naturaleza", "estado", "publicacion", "destacado", "resumen", "participacion", "creditos", "datos", "portada", "relacionados", "activos", "modelo3d", "bloques"];
const OBLIGATORIOS = ["slug", "titulo", "subtitulo", "disciplinas", "naturaleza", "resumen", "portada", "bloques"];
const cargar = (f) => import(`${pathToFileURL(f).href}?v=${fs.statSync(f).mtimeMs}`);

/* Resuelve las menciones «[[slug|texto]]» de los datos comunes contra lo publicado. Lo que queda vacío desaparece. */
export function resolver(x, visible) {
  const texto = (t) => t.replace(/\[\[([a-z0-9-]+)\|([\s\S]*?)\]\]/g, (_, s, c) => (visible.has(s) ? c : ""));
  if (typeof x === "string") return texto(x);
  if (Array.isArray(x)) return x.map((y) => resolver(y, visible)).filter((y, i) => y !== "" || x[i] === "").filter((y) => y !== undefined);
  if (x && typeof x === "object") {
    if (x.lista) { const l = x.lista.map(texto).filter(Boolean); return l.length ? x.antes + l.join(", ") + "." : undefined; }
    return Object.fromEntries(Object.entries(x).map(([k, y]) => [k, resolver(y, visible)]));
  }
  return x;
}
const textos = (x) => (typeof x === "string" ? [x] : x && typeof x === "object" ? Object.values(x).flatMap(textos) : []);
/* Frases que delatan a un proyecto: su título, las cifras de cuatro signos o más (un «197» suelto coincidiría con medidas y coordenadas) y todo texto largo que no comparta con otro */
export function propias(p, otros) {
  const suyos = [...new Set(textos({ s: p.subtitulo, r: p.resumen, a: p.participacion, d: p.datos, b: p.bloques, o: p.portada }).filter((t) => t.length > 32 && !/[/]|webp/.test(t)))], ajenos = textos(otros).join("\n");
  const cifras = textos([p.datos, (p.bloques || []).flatMap((b) => (b.cifras || []).map((c) => c.valor))]).filter((t) => /^\W*\d[\d,.]{3,}/.test(t));
  return [p.titulo, ...cifras, ...suyos].filter((t) => !ajenos.includes(t));
}

/* simular: { slug: "privado" | "borrador" } cambia la publicación en memoria; lo usa tools/sitio/prueba.mjs */
/* alterar: cambia los datos comunes en memoria; también es solo para esa prueba */
export async function leer(simular = {}, alterar = (s) => s) {
  const sitio = alterar({ ...(await cargar(path.join(RAIZ, "contenido/sitio.mjs"))) });
  const dir = path.join(RAIZ, "contenido/proyectos"), todos = [], fallos = [];
  const { default: REG } = await cargar(path.join(RAIZ, "src/bimreg.js"));
  const modelos = Object.fromEntries(REG.models.map((m) => [m.slug, m]));
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".mjs") && (!x.startsWith("_") || simular[x.slice(1, -4)]))) {
    const o = (await cargar(path.join(dir, f))).default, p = simular[o.slug] ? { ...o, publicacion: simular[o.slug] } : o, mal = (t) => fallos.push(`${f}: ${t}`);
    Object.keys(p).forEach((k) => CAMPOS.includes(k) || mal(`campo desconocido «${k}»`));
    OBLIGATORIOS.forEach((k) => p[k] || mal(`falta «${k}»`));
    if (p.slug + ".mjs" !== f.replace(/^_/, "")) mal("el nombre del archivo debe ser igual al slug");
    (p.disciplinas || []).forEach((d) => sitio.DISCIPLINAS.includes(d) || mal(`disciplina «${d}» fuera del vocabulario`));
    if (p.tipologia && !sitio.TIPOLOGIAS.includes(p.tipologia)) mal(`tipología «${p.tipologia}» fuera del vocabulario`);
    if (!sitio.NATURALEZAS.includes(p.naturaleza)) mal(`naturaleza «${p.naturaleza}» fuera del vocabulario`);
    if (p.publicacion && !["publicado", "borrador", "privado"].includes(p.publicacion)) mal("publicacion debe ser publicado, borrador o privado");
    if (p.naturaleza === "Colaboración profesional" && !(p.creditos || []).length) mal("una colaboración debe llevar créditos");
    const fotos = [p.portada, ...(p.bloques || []).flatMap((b) => b.fotos || [])].filter((x) => x && x.src);
    (p.activos || []).forEach((x) => { try { medidas(x); } catch (e) { mal(e.message); } });
    fotos.forEach((x) => { try { medidas(x.src); } catch (e) { mal(e.message); } if (!x.alt) mal(`${x.src} sin texto alternativo`); });
    (p.bloques || []).flatMap((b) => b.slugs || []).forEach((s) => modelos[s] || mal(`modelo BIM «${s}» inexistente`));
    todos.push(p);
  }
  const publicos = todos.filter((p) => (p.publicacion || "publicado") === "publicado"), ids = new Set(todos.map((p) => p.slug));
  todos.forEach((p) => (p.relacionados || []).forEach((s) => ids.has(s) || fallos.push(`${p.slug}: relacionado «${s}» inexistente`)));
  if (fallos.length) throw new Error("Contenido con errores:\n - " + fallos.join("\n - "));
  /* del más reciente al más antiguo; los que no tienen fecha confirmada van al final */
  publicos.sort((a, b) => (b.periodo?.fin || 0) - (a.periodo?.fin || 0) || (b.periodo?.inicio || 0) - (a.periodo?.inicio || 0) || a.titulo.localeCompare(b.titulo, "es"));
  /* Catálogo público: solo lo que usa algún proyecto publicado. Los modelos e imágenes que solo pertenecen a borradores
     o privados se devuelven en «reservados», y el generador los retira de la salida. */
  const visible = new Set(publicos.map((p) => p.slug)), lista = publicos.map((p) => ({ ...p, relacionados: (p.relacionados || []).filter((s) => visible.has(s)) }));
  const slugs = (l) => new Set(l.flatMap((p) => (p.bloques || []).flatMap((b) => b.slugs || []))), fotos = (l) => new Set(l.flatMap((p) => [...(p.activos || []).map((src) => ({ src })), p.portada, ...(p.bloques || []).flatMap((b) => b.fotos || [])]).filter((x) => x?.src).map((x) => x.src));
  const ocultos = todos.filter((p) => !visible.has(p.slug)), sp = slugs(publicos), fp = fotos(publicos), so = [...slugs(ocultos)].filter((s) => !sp.has(s)), fo = [...fotos(ocultos)].filter((x) => !fp.has(x));
  Object.keys(modelos).filter((s) => !sp.has(s) && !so.includes(s)).forEach((s) => { throw new Error(`El modelo «${s}» no pertenece a ningún proyecto`); });
  sitio.DEPENDENCIAS.forEach(([s, que]) => { if (!visible.has(s)) throw new Error(`«${s}» no está publicado y ${que} depende de él. Cambia esa experiencia o su entrada en DEPENDENCIAS (contenido/sitio.mjs) antes de compilar.`); });
  /* guardia: con cada proyecto oculto por separado, los datos comunes no pueden conservar nada suyo */
  const { DEPENDENCIAS, ANCLAS, SITIO, ...comun } = { ...sitio }, fijos = new Set(DEPENDENCIAS.map(([s]) => s));
  for (const p of publicos) if (!fijos.has(p.slug)) {
    const sin = textos(resolver({ ...comun, COORDINACION: comun.COORDINACION.filter((c) => c[2] !== p.slug) }, new Set([...visible].filter((s) => s !== p.slug)))).join("\n");
    const queda = propias(p, publicos.filter((q) => q !== p)).find((t) => sin.includes(t));
    if (queda) throw new Error(`contenido/sitio.mjs menciona a «${p.titulo}» sin marcarlo: «${queda.slice(0, 90)}». Usa [[${p.slug}|…]].`);
  }
  /* y nada de lo que ya no se publica puede quedar escrito en los datos comunes ni en la ficha de otro proyecto */
  const final = textos(resolver({ ...comun, COORDINACION: comun.COORDINACION.filter((c) => !c[2] || visible.has(c[2])) }, visible)).concat(textos(publicos.map(({ relacionados, slug, ...p }) => p))).join("\n");
  for (const p of todos.filter((q) => !visible.has(q.slug))) {
    const queda = [p.titulo, ...propias(p, publicos)].find((t) => (t === p.titulo ? new RegExp(`(^|[^\\p{L}\\d])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^\\p{L}\\d])`, "u").test(final) : final.includes(t)));
    if (queda) throw new Error(`«${p.titulo}» no está publicado, pero sus datos siguen escritos en otro lugar sin marcar: «${queda.slice(0, 90)}». En contenido/sitio.mjs usa [[${p.slug}|…]].`);
  }
  const variantes = (x) => [x, x.replace(".webp", "-640.webp"), x.replace(".webp", "-1200.webp")];
  const existe = (x) => fs.existsSync(path.join(RAIZ, "public", x));
  const reservados = { modelos: so, archivos: [...new Set([...ocultos.filter((p) => p.modelo3d).map((p) => "models/" + p.modelo3d), ...so.flatMap((s) => [`models/m-${s}.bim`, `img/bx-${s}.webp`, ...variantes(`cub-${s}.webp`).map((x) => "img/" + x)]), ...fo.flatMap((x) => variantes(x).map((y) => "img/" + y))])].filter(existe) };
  /* referencias transversales resueltas contra lo publicado */
  const ruta = (u) => { const m = u.match(/^\/proyectos\/([^/]+)\//); return m && !visible.has(m[1]) ? "/archivo/" : u; };
  const comunes = { ANCLAS: Object.fromEntries(Object.entries(sitio.ANCLAS).map(([k, u]) => [k, ruta(u)])), COORDINACION: sitio.COORDINACION.filter((c) => !c[2] || visible.has(c[2])) };
  return { ...resolver({ ...sitio }, visible), ...comunes, proyectos: lista, modelos: Object.fromEntries(Object.entries(modelos).filter(([s]) => sp.has(s))), grupos: REG.groups, reservados };
}
