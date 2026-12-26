/* Mapa de rutas: archivo de salida → contenido */
import { inicio, proyectos, archivo, ficha, bim, perfil, contacto, error404 } from "./paginas.mjs";
export function rutas(D) {
  const u = D.SITIO.url, r = { "index.html": inicio(D), "proyectos/index.html": proyectos(D), "archivo/index.html": archivo(D), "bim/index.html": bim(D), "perfil/index.html": perfil(D), "contacto/index.html": contacto(D), "404.html": error404(D) };
  for (const p of D.proyectos) r[`proyectos/${p.slug}/index.html`] = ficha(p, D);
  const pub = Object.keys(r).filter((k) => k !== "404.html").map((k) => `  <url><loc>${u}/${k.replace("index.html", "")}</loc></url>`);
  r["sitemap.xml"] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pub.join("\n")}\n</urlset>\n`;
  r["robots.txt"] = `User-agent: *\nAllow: /\nSitemap: ${u}/sitemap.xml\n`;
  return r;
}
