/* Genera las páginas del sitio como HTML estático a partir de contenido/ y src/plantillas/.
   Cada ruta existe como carpeta con su index.html: se puede abrir o recargar directamente en GitHub Pages. */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { leer } from "./datos.mjs";
const RAIZ = path.resolve(import.meta.dirname, "../..").replace(/\\/g, "/");

const SIMULAR = Object.fromEntries((process.env.SITIO_SIMULAR || "").split(",").filter(Boolean).map((x) => x.split(":")));
let reservados = { modelos: [], archivos: [] }, modelos = {};
/* ajuste de texto en las páginas ya revisadas: el punto medio no empieza línea, y los ciclos y años no se parten */
const ajusta = (h) => { const i = h.indexOf("<body"); return i < 0 ? h : h.slice(0, i) + h.slice(i).split(/(<(?:script|textarea|pre|svg)\b[\s\S]*?<\/(?:script|textarea|pre|svg)>|<[^>]+>)/).map((t, k) => (k % 2 ? t : t.replace(/ · /g, "\u00a0· ").replace(/La Huaraca/g, "La\u00a0Huaraca").replace(/\b(20\d\d-\d|as-built)\b/g, '<span class="nw">$1</span>'))).join(""); };
/* al compilar, las plantillas se importan una vez; en la vista previa las carga Vite, que descarta las que cambian */
async function paginas(cargar = () => import(pathToFileURL(`${RAIZ}/src/plantillas/rutas.mjs`).href)) {
  const { rutas } = await cargar();
  const D = await leer(SIMULAR);
  reservados = D.reservados; modelos = D.modelos;
  return Object.fromEntries(Object.entries(D.revisar(rutas(D))).map(([r, t]) => [r, r.endsWith(".html") ? ajusta(t) : t]));
}

export default function sitio() {
  let mapa, salida;
  const id = (ruta) => `${RAIZ}/${ruta}`;
  return {
    name: "sitio",
    enforce: "pre",
    async config() {
      mapa = await paginas();
      return { appType: "mpa", build: { rollupOptions: { input: Object.fromEntries(Object.keys(mapa).filter((r) => r.endsWith(".html")).map((r) => [r.replace(/\/?index\.html$|\.html$/, "") || "inicio", id(r)])) } } };
    },
    resolveId(s) { const r = s.replace(/\\/g, "/"); if (r.startsWith(RAIZ + "/") && mapa[r.slice(RAIZ.length + 1)] != null) return r; },
    load(s) { const r = s.replace(/\\/g, "/"); if (r.startsWith(RAIZ + "/") && r.endsWith(".html")) return mapa[r.slice(RAIZ.length + 1)]; },
    configResolved(c) { salida = path.resolve(c.root, c.build.outDir); },
    /* Las figuras de proyectos no publicados no llegan al navegador: se quita su importación si ninguna página la usa */
    /* el registro BIM que llega al navegador solo contiene los modelos publicados, con sus citas resueltas */
    transform(t, s) {
      if (s.replace(/\\/g, "/").endsWith("src/js/figuras.js")) { const todo = Object.values(mapa).join(""); return t.replace(/(\w+): \(\) => import\("\.\.\/anatomy\/\w+\.js"\),?/g, (m, k) => (todo.includes(`data-fig="${k}"`) ? m : "")); }
      if (!s.replace(/\\/g, "/").endsWith("src/bimreg.js")) return;
      const R = Function(t.replace(/^[\s\S]*?export default/, "return "))(); R.models = R.models.filter((m) => modelos[m.slug]).map((m) => modelos[m.slug]);
      return "export default " + JSON.stringify(R);
    },
    /* las letras que todas las páginas usan se piden junto con el HTML (en la portada, también las cursivas del nombre y del lema):
       así el texto se compone una sola vez y no cambia de letra a la vista */
    transformIndexHtml: { order: "post", handler(h, c) {
      if (!c.bundle) return h;
      const usa = ["cormorant-garamond-latin-500-normal", "barlow-latin-400-normal", "barlow-latin-500-normal", ...(c.path === "/index.html" ? ["cormorant-garamond-latin-300-italic", "cormorant-garamond-latin-500-italic"] : [])];
      return Object.keys(c.bundle).filter((f) => f.endsWith(".woff2") && usa.some((n) => f.includes(n))).map((f) => ({ tag: "link", attrs: { rel: "preload", href: "/" + f, as: "font", type: "font/woff2", crossorigin: true }, injectTo: "head" }));
    } },
    closeBundle() { for (const f of reservados.archivos) fs.rmSync(path.join(salida, f), { force: true }); },
    generateBundle() { for (const [r, t] of Object.entries(mapa)) if (!r.endsWith(".html")) this.emitFile({ type: "asset", fileName: r, source: t }); },
    configureServer(s) {
      s.watcher.add([`${RAIZ}/contenido`, `${RAIZ}/src/plantillas`]);
      s.watcher.on("change", (f) => /[\\/](contenido|plantillas)[\\/]/.test(f) && s.ws.send({ type: "full-reload" }));
      s.middlewares.use(async (q, r, sig) => {
        const u = decodeURIComponent(q.url.split("?")[0]);
        if (!/(\/|\.html|sitemap\.xml|robots\.txt)$/.test(u)) return sig();
        try {
          const m = await paginas(() => s.ssrLoadModule("/src/plantillas/rutas.mjs")), k = (u.endsWith("/") ? u + "index.html" : u).slice(1), t = m[k] ?? m["404.html"];
          r.statusCode = m[k] ? 200 : 404;
          r.setHeader("content-type", k.endsWith(".xml") ? "application/xml" : k.endsWith(".txt") ? "text/plain" : "text/html; charset=utf-8");
          r.end(k.endsWith(".xml") || k.endsWith(".txt") ? t : await s.transformIndexHtml(u, t));
        } catch (e) { sig(e); }
      });
    }
  };
}
