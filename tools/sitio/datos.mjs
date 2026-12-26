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

/* simular: { slug: "privado" | "borrador" } cambia la publicación en memoria; lo usa tools/sitio/prueba.mjs */
export async function leer(simular = {}) {
  const sitio = await cargar(path.join(RAIZ, "contenido/sitio.mjs"));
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
  const variantes = (x) => [x, x.replace(".webp", "-640.webp"), x.replace(".webp", "-1200.webp")];
  const existe = (x) => fs.existsSync(path.join(RAIZ, "public", x));
  const reservados = { modelos: so, archivos: [...new Set([...ocultos.filter((p) => p.modelo3d).map((p) => "models/" + p.modelo3d), ...so.flatMap((s) => [`models/m-${s}.bim`, `img/bx-${s}.webp`, ...variantes(`cub-${s}.webp`).map((x) => "img/" + x)]), ...fo.flatMap((x) => variantes(x).map((y) => "img/" + y))])].filter(existe) };
  /* referencias transversales resueltas contra lo publicado */
  const ruta = (u) => { const m = u.match(/^\/proyectos\/([^/]+)\//); return m && !visible.has(m[1]) ? "/archivo/" : u; };
  const comunes = { ANCLAS: Object.fromEntries(Object.entries(sitio.ANCLAS).map(([k, u]) => [k, ruta(u)])), COORDINACION: sitio.COORDINACION.filter((c) => !c[2] || visible.has(c[2])) };
  return { ...sitio, ...comunes, proyectos: lista, modelos: Object.fromEntries(Object.entries(modelos).filter(([s]) => sp.has(s))), grupos: REG.groups, reservados };
}
