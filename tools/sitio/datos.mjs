/* Lee contenido/proyectos/, valida cada registro y devuelve la lista ordenada.
   Un dato obligatorio ausente, una etiqueta fuera del vocabulario o un recurso inexistente detienen la compilación. */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { medidas } from "./recursos.mjs";
const RAIZ = path.resolve(import.meta.dirname, "../..");
const CAMPOS = ["slug", "titulo", "subtitulo", "periodo", "lugar", "disciplinas", "tipologia", "naturaleza", "estado", "publicacion", "destacado", "resumen", "participacion", "creditos", "datos", "portada", "relacionados", "bloques"];
const OBLIGATORIOS = ["slug", "titulo", "subtitulo", "disciplinas", "naturaleza", "resumen", "portada", "bloques"];
const cargar = (f) => import(`${pathToFileURL(f).href}?v=${fs.statSync(f).mtimeMs}`);

export async function leer() {
  const sitio = await cargar(path.join(RAIZ, "contenido/sitio.mjs"));
  const dir = path.join(RAIZ, "contenido/proyectos"), todos = [], fallos = [];
  const { default: REG } = await cargar(path.join(RAIZ, "src/bimreg.js"));
  const modelos = Object.fromEntries(REG.models.map((m) => [m.slug, m]));
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".mjs") && !x.startsWith("_"))) {
    const p = (await cargar(path.join(dir, f))).default, mal = (t) => fallos.push(`${f}: ${t}`);
    Object.keys(p).forEach((k) => CAMPOS.includes(k) || mal(`campo desconocido «${k}»`));
    OBLIGATORIOS.forEach((k) => p[k] || mal(`falta «${k}»`));
    if (p.slug + ".mjs" !== f) mal("el nombre del archivo debe ser igual al slug");
    (p.disciplinas || []).forEach((d) => sitio.DISCIPLINAS.includes(d) || mal(`disciplina «${d}» fuera del vocabulario`));
    if (p.tipologia && !sitio.TIPOLOGIAS.includes(p.tipologia)) mal(`tipología «${p.tipologia}» fuera del vocabulario`);
    if (!sitio.NATURALEZAS.includes(p.naturaleza)) mal(`naturaleza «${p.naturaleza}» fuera del vocabulario`);
    if (p.publicacion && !["publicado", "borrador", "privado"].includes(p.publicacion)) mal("publicacion debe ser publicado, borrador o privado");
    if (p.naturaleza === "Colaboración profesional" && !(p.creditos || []).length) mal("una colaboración debe llevar créditos");
    const fotos = [p.portada, ...(p.bloques || []).flatMap((b) => b.fotos || [])].filter((x) => x && x.src);
    fotos.forEach((x) => { try { medidas(x.src); } catch (e) { mal(e.message); } if (!x.alt) mal(`${x.src} sin texto alternativo`); });
    (p.bloques || []).flatMap((b) => b.slugs || []).forEach((s) => modelos[s] || mal(`modelo BIM «${s}» inexistente`));
    todos.push(p);
  }
  const publicos = todos.filter((p) => (p.publicacion || "publicado") === "publicado"), ids = new Set(publicos.map((p) => p.slug));
  todos.forEach((p) => (p.relacionados || []).forEach((s) => ids.has(s) || fallos.push(`${p.slug}: relacionado «${s}» inexistente o no publicado`)));
  if (fallos.length) throw new Error("Contenido con errores:\n - " + fallos.join("\n - "));
  /* del más reciente al más antiguo; los que no tienen fecha confirmada van al final */
  publicos.sort((a, b) => (b.periodo?.fin || 0) - (a.periodo?.fin || 0) || (b.periodo?.inicio || 0) - (a.periodo?.inicio || 0) || a.titulo.localeCompare(b.titulo, "es"));
  return { ...sitio, proyectos: publicos, modelos, grupos: REG.groups };
}
