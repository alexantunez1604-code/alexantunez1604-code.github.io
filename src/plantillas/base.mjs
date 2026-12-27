/* Piezas comunes a todas las páginas */
import { medidas } from "../../tools/sitio/recursos.mjs";
export const esc = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const slug = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const si = (c, t) => (c ? (typeof t === "function" ? t() : t) : "");

/* Imagen con medidas reales y variantes: el navegador reserva el espacio y descarga solo lo que muestra */
export function img(f, { sizes = "100vw", eager = false, clase = "" } = {}) {
  const m = medidas(f.src);
  return `<img src="/img/${f.src}"${si(m.srcset, ` srcset="${m.srcset}" sizes="${sizes}"`)} width="${m.w}" height="${m.h}" alt="${esc(f.alt)}"${si(clase, ` class="${clase}"`)}${si(f.encuadre, ` style="object-position:${f.encuadre}"`)} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}
/* Atributos para abrir la imagen ampliada */
export const amp = (f) => `data-lb="/img/${f.src}" data-t="${esc(f.titulo || f.rotulo || "")}" data-d="${esc(f.detalle || f.pie || "")}"`;

export function pagina(D, { ruta, titulo, descripcion, clase, js, cuerpo, actual, migas, noindex, social }) {
  const S = D.SITIO, url = S.url + ruta, tit = titulo ? `${titulo} · ${S.nombre}` : `${S.nombre} · ${S.cargo}`, des = descripcion || S.descripcion;
  const ld = [{ "@context": "https://schema.org", "@type": "Person", name: S.completo, alternateName: S.nombre, jobTitle: S.cargo, description: S.descripcion, url: S.url + "/", address: { "@type": "PostalAddress", addressLocality: "Lima", addressCountry: "PE" }, alumniOf: { "@type": "CollegeOrUniversity", name: "Universidad Nacional de Ingeniería" } }];
  if (migas) ld.push({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: migas.map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: S.url + (u || ruta) })) });
  const nav = (c) => `<nav class="${c}" aria-label="Principal">${D.NAV.map(([t, u]) => `<a href="${u}"${si(actual === u, ' aria-current="page"')}>${t}</a>`).join("")}</nav>`;
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(tit)}</title>
<meta name="description" content="${esc(des)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta name="theme-color" content="#F4F3EF">
<meta name="author" content="${S.completo}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_PE">
<meta property="og:site_name" content="${S.nombre}">
<meta property="og:title" content="${esc(tit)}">
<meta property="og:description" content="${esc(des)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${S.url}${social ? social[0] : "/og.png"}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${social ? esc(social[1]) : "Alexander Antúnez, coordinador BIM y de obra. Lima, Perú. Del trazo a lo construido."}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script>document.documentElement.classList.add("js")</script>
<script type="module" src="/src/js/${js}.js"></script>
</head>
<body class="${clase}">
<a class="saltar" href="#contenido">Ir al contenido</a>
<header class="cab" id="inicio"><div class="ancho cab-f">
  <a class="marca" href="/"${si(ruta === "/", ' aria-current="page"')}>${S.nombre}</a>
  <button class="men" type="button" aria-expanded="false" aria-controls="menu">Menú</button>
  <div class="menu" id="menu">${nav("nav")}</div>
</div></header>
<main id="contenido" tabindex="-1">
${cuerpo}
</main>
<footer class="pie"><div class="ancho pie-f">
  <div><p class="pie-n">${S.completo}</p><p>${S.cargo}. ${S.ciudad}.</p></div>
  <nav aria-label="Pie de página"><a href="/proyectos/">Proyectos</a><a href="/archivo/">Archivo</a><a href="/bim/">Biblioteca BIM</a><a href="/perfil/">Perfil</a><a href="/contacto/">Contacto</a></nav>
  <p class="pie-c"><a href="mailto:${S.correo}">${S.correo}</a></p>
</div></footer>
<div class="lb" id="lb" role="dialog" aria-modal="true" aria-label="Imagen ampliada" hidden>
  <div class="lb-bg" data-lbx></div>
  <figure class="lb-f">
    <div class="lb-im" id="lbC" role="group" aria-label="Imagen"><img id="lbImg" alt=""></div>
    <figcaption><b id="lbT"></b><span id="lbD"></span></figcaption>
    <div class="lb-b"><button class="bot" id="lbZ" type="button" aria-pressed="false">Ver el detalle</button><span class="lb-n" id="lbN"><button class="bot" id="lbA" type="button">Anterior</button><button class="bot" id="lbS" type="button">Siguiente</button><small id="lbH" aria-live="polite"></small></span></div>
    <button class="lb-x" id="lbX" type="button" aria-label="Cerrar"><i></i><i></i></button>
  </figure>
</div>
</body>
</html>`;
}

/* Portadas dibujadas con los datos del propio proyecto, para los que no tienen fotografía ni modelo */
export function dibujo(p, D) {
  const d = p.portada, W = 800, H = 600; let g = "";
  if (d.dibujo === "celdas") {
    const c = d.columnas, f = Math.ceil(d.n / c), t = Math.min(620 / c, 420 / f), x0 = (W - c * t) / 2, y0 = (H - f * t) / 2;
    for (let i = 0; i < d.n; i++) g += `<rect x="${(x0 + (i % c) * t + 3).toFixed(1)}" y="${(y0 + Math.floor(i / c) * t + 3).toFixed(1)}" width="${(t - 6).toFixed(1)}" height="${(t - 6).toFixed(1)}" class="${i ? "a" : "r"}"/>`;
  } else if (d.dibujo === "correlaciones") {
    D.CORRELACIONES.forEach((c, i) => { const w = Math.abs(c[3]) * 340, y = 92 + i * 54; g += `<rect x="${c[3] < 0 ? 400 - w : 400}" y="${y}" width="${w.toFixed(1)}" height="28" class="${c[3] < 0 ? "t" : "r"}"/>`; });
    g += '<path d="M400 66V526" class="l"/>';
  } else if (d.dibujo === "sesiones") {
    for (let i = 0; i < d.n; i++) g += `<rect x="${130 + i * 52}" y="${118 + i * 24}" width="228" height="220" class="${i === d.n - 1 ? "h r2" : "h"}"/>`;
  } else if (d.dibujo === "meses") {
    for (let i = 0; i < d.n; i++) g += `<rect x="${110 + i * 118}" y="170" width="108" height="280" class="${i === d.n - 1 ? "r" : "a"}"/>`;
    g += '<path d="M90 450H710" class="l"/>';
  }
  return `<svg class="dib" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(d.alt)}">${g}</svg>`;
}
export const portada = (p, D, o) => (p.portada.src ? img(p.portada, o) : dibujo(p, D));

/* Datos de una línea: disciplina principal y fecha. Lo que no consta no se escribe */
export const linea = (p) => [p.disciplinas[0], p.periodo?.etiqueta].filter(Boolean).join(" · ");

/* Lo que hizo en ese trabajo: su cargo o la primera frase de su alcance; si no constan, la naturaleza del trabajo */
export const aporte = (p) => p.participacion?.cargo || p.participacion?.alcance?.split(". ")[0].replace(/\.$/, "") || p.naturaleza;

/* nota: la línea bajo el subtítulo; mas: contenido adicional fuera del enlace principal */
export const tarjeta = (p, D, { sizes, clase = "", h = "h3", eager, nota = linea(p), mas = "" } = {}) => `<article class="tj ${clase}"><a href="/proyectos/${p.slug}/">
  <div class="tj-i${si(!p.portada.src, " tj-d")}">${portada(p, D, { sizes, eager })}</div>
  <div class="tj-t"><${h}>${esc(p.titulo)}</${h}><p class="tj-s">${esc(p.subtitulo)}</p><p class="tj-m">${esc(nota)}</p></div>
</a>${mas}</article>`;

export const cierre = (titulo = "Cuéntame tu proyecto", texto = "Escríbeme con el tipo de encargo, la ubicación y el plazo previsto.", tema = "") => `<section class="cie"><div class="ancho cie-f"><h2>${titulo}</h2><div><p>${texto}</p><a class="bot bot-c" href="/contacto/${si(tema, `?tema=${slug(tema)}`)}">Escribir</a></div></div></section>`;
