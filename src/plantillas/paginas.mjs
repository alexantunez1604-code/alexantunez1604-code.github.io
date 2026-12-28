/* Páginas del sitio. Cada función devuelve el HTML completo. */
import fs from "node:fs";
import { esc, slug, si, img, amp, pagina, portada, tarjeta, aporte, cierre } from "./base.mjs";
import { bloques, foto, figura } from "./bloques.mjs";
import { metodo } from "./metodo.mjs";
import { visor } from "./visor.mjs";
import { clave, anios, enLetras as letras } from "../../tools/sitio/datos.mjs";

/* cabecera de página: título, texto y un acceso opcional; indice: los destinos dentro de la propia página */
const cab = (titulo, texto, acceso = "") => `<header class="pg"><div class="ancho pg-f"><h1>${titulo}</h1>${si(texto, `<div class="pg-d"><p>${texto}</p>${si(acceso, `<p>${acceso}</p>`)}</div>`)}</div></header>`;
const indice = (l) => `<nav class="ix ancho" aria-label="En esta página"><ul>${l.map(([u, n, c]) => `<li><a href="${u}">${n}${si(c, ` <i>${c}</i>`)}</a></li>`).join("")}</ul></nav>`;
const plural = (n, s, p = s + "s") => `${n} ${n === 1 ? s : p}`;
/* los cuatro trabajos del inicio, por su orden editorial */
const portadas = (D) => D.proyectos.filter((p) => p.inicio).sort((a, b) => a.inicio - b.inicio).slice(0, 4);
const alArchivo = (d, dis) => `<a class="mas" href="/archivo/?disciplina=${slug(d)}">${d} en el archivo <i>${dis.get(d)}</i></a>`;
/* tema del cajetín de contacto que corresponde a la primera disciplina de un trabajo */
const TEMA = { BIM: "Modelado y coordinación BIM", Obra: "Supervisión y coordinación de obra", "Gestión y presupuestos": "Presupuestos y adicionales", Concursos: "Concursos e investigación", "Investigación": "Concursos e investigación", Docencia: "Docencia", Arquitectura: "Asistencia de diseño", "Diseño": "Asistencia de diseño" };
const mayus = (t) => t[0].toUpperCase() + t.slice(1);
const N = (n) => Number(n).toLocaleString("en-US");
const cuenta = (D, campo) => { const c = new Map(); D.proyectos.forEach((p) => [p[campo]].flat().filter(Boolean).forEach((v) => c.set(v, (c.get(v) || 0) + 1))); return c; };

/* ---------- inicio ----------
   Siete láminas de 24 × 12 tercios, según los bocetos de Alex. q: pieza colocada por su línea base; --x y --y van en tercios. c: Cormorant; b: Barlow; d: dato; r: alineada a la derecha.
   En pantallas angostas las piezas vuelven al flujo normal y --x, --y no cuentan (src/css/inicio.css) */
const SILUETA = { "casa-h": "sil-casa-h.webp", "gocta-andes-lodge": "sil-gocta-1b.webp" };
const PASARELA = ["hotel-tucan", "casa-nilo", "pumarrinri-banos", "mastil-2", "gocta-1a", "casa-h", "plantilla-jjcc", "pumarrinri-mod3a", "casa-violeta", "gocta-1b"];
export function inicio(D) {
  const S = D.SITIO, sel = portadas(D), dis = cuenta(D, "disciplinas"), pum = D.proyectos.find((p) => p.slug === "pumarrinri-amazon-lodge"), hua = D.proyectos.find((p) => p.slug === "la-huaraca"), tuq = D.proyectos.find((p) => p.slug === "paisaje-costero-tuquillo"), M = Object.values(D.modelos);
  const xy = (x, y) => `style="--x:${x};--y:${y}"`, lugar = (m) => PASARELA.indexOf(m.slug) + 1 || 99;
  const caso = (p, i) => { const par = i === 1 || i === 2, x = [18, 1, 13, 1][i], s = par && SILUETA[p.slug]; return `<article class="cs cs-${["f", "a", "b", "d"][i]}${si(par, " cs-m")}"><a href="/proyectos/${p.slug}/">
      <div class="cs-i${si(!p.portada.src, " tj-d")}">${s ? img({ src: s, alt: p.portada.alt }, { sizes: "(max-width:599px) 92vw, 42vw" }) : portada(p, D, { sizes: par ? "(max-width:599px) 92vw, 42vw" : "(max-width:959px) 92vw, 67vw" })}</div>
      <h3 class="q c" ${xy(x, 10)}>${esc(p.titulo)}</h3><p class="q b" ${xy(x, 10.625)}>${esc(p.subtitulo)}</p><p class="q b d" ${xy(x, 11)}>${esc([aporte(p), p.periodo?.etiqueta].filter(Boolean).join(" · "))}</p></a></article>`; };
  /* todas las siluetas ocupan un área parecida: se compara la forma de cada edificio, no su escala real */
  const paso = (m) => { const f = img({ src: `cin-${m.slug}.webp`, alt: "" }, { sizes: "(max-width:959px) 60vw, 25vw" }), [, w, h] = f.match(/width="(\d+)" height="(\d+)"/).map(Number), p = D.proyectos.find((q) => q.bloques.some((b) => b.tipo === "modelos" && b.slugs.includes(m.slug)));
    return `<li style="--w:${(Math.sqrt(118000 * w / h) / 80).toFixed(3)}"><a data-modelo="${m.slug}" href="/proyectos/${p.slug}/"><span>${esc(m.title + (m.g === "inf" ? " · " + m.proj : ""))}</span>${f}</a></li>`; };
  return pagina(D, { ruta: "/", clase: "p-inicio", js: "inicio", cuerpo: `
<section class="hero hx lz" aria-label="Presentación"><div class="tb">
  <figure class="hx-stage" id="h3stage"><div class="hx-view" id="h3view">
    <img class="hx-poster" src="/img/hero-3d.webp" srcset="/img/hero-3d-640.webp 640w, /img/hero-3d-900.webp 900w, /img/hero-3d-1200.webp 1200w, /img/hero-3d.webp 1600w" sizes="(max-width:959px) 92vw, 42vw" width="1600" height="1412" fetchpriority="high" alt="Módulo 3A del ${esc(`${pum.titulo}, ${pum.frases.habitaciones}: ${pum.frases.terreno}`)}, con cubierta a dos aguas y un camino de acceso.">
    <canvas id="h3cv" aria-label="Modelo 3D del Módulo 3A. Se puede girar arrastrando; la barra vertical lo abre en cuatro niveles." role="img"></canvas>
    <div class="hx-tip" id="h3tip" hidden><b></b><span></span></div>
  </div></figure>
  <div class="hx-ov">
    <div class="hx-id">
      <p class="hx-fr q c" ${xy(1, 5.25)}>Del dibujo al modelo y del modelo a la obra.</p>
      <h1 class="q c" ${xy(1, 9)}><span class="nm1">Alexander</span> <span class="nm2">Antúnez</span></h1>
      <p class="hx-rol q b" ${xy(1, 9.75)}>${S.cargo}. Bachiller en Arquitectura. ${S.ciudad}.</p>
      <p class="hx-cta"><a class="bot bot-c" href="/proyectos/">Explorar proyectos</a><a class="bot" href="/archivo/">Archivo completo</a><a class="bot" href="/bim/">Biblioteca BIM</a></p>
    </div>
    <p class="hx-cap"><a href="/proyectos/${pum.slug}/"><b>Módulo 3A · ${esc(pum.titulo)}</b></a><span>${pum.creditos.map((c) => esc(c.join(": "))).join("<i> · </i><br>")}</span></p>
    <button class="hx-giro" id="h3giro" type="button" hidden>Pausar giro</button>
    <div class="hx-bar" id="xbar" inert>
      <p class="hx-hint" aria-hidden="true">Despiece</p>
      <div class="hx-rail" id="xrail" role="slider" tabindex="0" aria-orientation="vertical" aria-label="Despiece del modelo en niveles" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span class="hx-line"></span><span class="hx-fill" id="xfill"></span><span class="hx-knob" id="xknob"></span></div>
      <ol class="hx-lv" id="xlv" inert aria-label="Niveles del modelo"></ol>
    </div>
  </div>
</div></section>

<section class="lz metodo" id="metodo" aria-labelledby="t-met">
  ${metodo(hua, `<h2 id="t-met" class="q c" ${xy(1, 1.5)}>Un proyecto, cinco etapas</h2>
    <p class="q b d r lz-a" ${xy(23, 1.5)}><a href="/proyectos/${hua.slug}/">Ver el proyecto completo</a><a href="#archivo">Seguir al archivo</a></p>`,
    `Del boceto a la estructura montada: lo que se dibujó, contrastado con lo que se construyó. ${esc(hua.portada.pie)}`)}
</section>

<section class="lz sele" id="seleccion" aria-labelledby="t-sel">
  <div class="tb">
    <h2 id="t-sel" class="q c" ${xy(1, 2)}>Proyectos seleccionados</h2>
    <p class="q b d lz-a" ${xy(18, 2)}><a href="/proyectos/">Ver todos los casos</a></p>
    ${sel.slice(0, 1).map((p) => caso(p, 0)).join("")}
  </div>
  <div class="tb tb-2">${sel.slice(1, 3).map((p, i) => caso(p, i + 1)).join("")}</div>
  ${sel.slice(3).map((p) => `<div class="tb">${caso(p, 3)}</div>`).join("")}
</section>

<section class="lz biar" aria-label="Biblioteca BIM y archivo"><div class="tb">
  <h2 id="biblioteca-bim" class="q c" ${xy(1, 2)}>Biblioteca BIM interactiva</h2>
  <p class="q b d lz-a" ${xy(13, 2)}><a href="/bim/">${mayus(letras(M.length))} modelos de Revit para recorrer en 3D</a></p>
  <button class="q b d r cin-b" id="cinB" type="button" ${xy(23, 2)} hidden>Pausar la cinta</button>
  <div class="cin" id="cin" role="group" aria-labelledby="biblioteca-bim"><ul>${[...M].sort((a, b) => lugar(a) - lugar(b)).map(paso).join("")}</ul></div>
  <div class="arc" id="archivo">
    <h2 class="q c" ${xy(1, 9)}>Archivo completo</h2>
    <p class="q b d arc-p" ${xy(13, 9)}>${D.proyectos.length} registros: proyectos, obras, concursos, investigación y docencia, con sus créditos y sus pruebas.</p>
    <p class="q b d r lz-a" ${xy(23, 9)}><a href="/archivo/">Abrir el archivo</a></p>
    <nav aria-label="Archivo por disciplina"><ul class="arc-l">${D.DISCIPLINAS.filter((d) => dis.get(d)).map((d) => `<li><a href="/archivo/?disciplina=${slug(d)}"><span>${d}</span><i>${dis.get(d)}</i></a></li>`).join("")}</ul></nav>
  </div>
</div></section>

<section class="lz fin" aria-label="Paisaje y contacto"><div class="tb">
  <figure class="pano" id="paisaje">${img({ src: "tq-panorama.webp", alt: "Render al atardecer de una cubierta ligera sobre una playa, con una plataforma larga y una cadena de cerros al fondo, con el trazo a línea superpuesto." }, { sizes: "(max-width:959px) 160vw, 100vw" })}</figure>
  <h2 class="q c fin-f" ${xy(1, 5.375)}>Dibujo para entender el lugar; <br>modelo para comprobar que se construye.</h2>
  <p class="q b d r fin-c" ${xy(23, 5.375)}><em>Primero el lugar.</em> <span>Render de paisaje · <a href="/proyectos/${tuq.slug}/">${esc(tuq.titulo)}</a></span></p>
  <div class="fin-o" id="contacto">
    <h2 class="q c" ${xy(1, 9)}>Cuéntame tu proyecto</h2>
    <p class="q b lz-a" ${xy(1, 10.14)}><a href="/perfil/">Sobre mí</a></p>
    <p class="q b d fin-p" ${xy(1, 11)}>Soy bachiller en Arquitectura por la UNI, en proceso de titulación, y he coordinado proyectos BIM y obras en Lima. <a href="/perfil/">Perfil y trayectoria</a></p>
    <p class="q b fin-t" ${xy(13, 9)}>Escríbeme con el tipo de encargo, la ubicación y el plazo previsto.</p>
    <p class="fin-b"><a class="bot bot-c" href="/contacto/">Escribir</a><a class="bot" href="/proyectos/">Explorar proyectos</a></p>
  </div>
</div></section>
<script type="application/json" id="anclas">${JSON.stringify(D.ANCLAS)}</script>` });
}

/* ---------- proyectos: casos agrupados por lo que demuestran ---------- */
/* Planero: hasta tres cajones, con las láminas de las dos primeras propuestas y el informe de la investigación. Los enlaces de al lado dicen lo mismo
   sin depender de la animación. Los detalles de una lámina («detalle» en su bloque) no cuentan como láminas */
function planero(D) {
  const con = D.proyectos.filter((p) => p.naturaleza === "Propuesta presentada a concurso"), hojas = (p) => p.bloques.filter((b) => b.tipo === "laminas" && !b.detalle).flatMap((b) => b.fotos).length;
  const inf = D.proyectos.find((p) => p.slug === "paisaje-costero-tuquillo"), caj = con.filter(hojas).sort((a, b) => (a.recorrido?.[1] || 99) - (b.recorrido?.[1] || 99)).slice(0, 2).map((p) => ({ p, n: hojas(p), dice: plural(hojas(p), "lámina") }));
  const docs = [...caj, { p: inf, dice: `Informe de ${inf.menciones.paginas}` }], total = caj.reduce((s, c) => s + c.n, 0), k = caj.length;
  /* sin láminas, el planero presenta solo el informe */
  const de = con.length > k ? `de ${k === 1 ? "una" : letras(k)} de las ${letras(con.length)} propuestas presentadas a concurso` : k === 1 ? "de una propuesta presentada a concurso" : `de ${letras(k)} propuestas presentadas a concurso`;
  return `<section class="pla" data-fig-grupo aria-labelledby="t-pla"><div class="pla-t"><h3 id="t-pla">${k ? "Láminas de concurso e investigación" : "Informe de investigación"}</h3>
    <ul class="pla-l">${docs.map((c, i) => `<li><a href="/proyectos/${c.p.slug}/" data-cajon="${i}"><b>${esc(c.p.titulo)}</b><span>${c.dice}</span></a></li>`).join("")}</ul></div>
    ${figura({ figura: "concursos", cifra: k ? plural(total, "lámina") : inf.menciones.paginas, rotulo: k ? `${de}, y un informe de investigación` : "del informe de investigación", lecturas: [...caj.map((c) => ({ dice: `${c.p.titulo} · ${c.dice}`, laminas: c.n })), { dice: inf.menciones.cajon, paginas: Number(inf.menciones.hojas) }], leyenda: [...(k ? [`Láminas: ${caj.map((c) => c.n).join(" + ")}`] : []), `Informe: ${inf.menciones.paginas}`, "Un cajón por trabajo"] })}</section>`;
}
/* accesos directos de un caso: sus etapas o su modelo en la biblioteca */
function accesos(p, D) {
  const m = p.bloques.flatMap((b) => b.slugs || []), l = [];
  if (p.bloques.some((b) => b.tipo === "metodo")) l.push([`/proyectos/${p.slug}/#metodo`, "Ver sus cinco etapas"]);
  if (m.length) l.push([`/bim/?modelo=${m[0]}#visor`, `Recorrer en 3D: ${D.modelos[m[0]].title}`]);
  return si(l.length, () => `<p class="tj-l">${l.map(([u, n]) => `<a class="mas${u.startsWith("/bim/?") ? " con-js" : ""}" href="${u}">${esc(n)}</a>`).join("")}</p>`);
}
export function proyectos(D) {
  const dis = cuenta(D, "disciplinas"), sz = "(max-width:900px) 92vw, 62vw";
  /* la imagen dominante cambia de lado en cada grupo; con tres casos, el tercero comparte fila con el planero */
  const anchos = { diseno: ["s4", "s8"], bim: ["s8", "s4"], "obra-presupuestos": ["s4", "s8"], "concursos-investigacion": ["s8", "s4"] };
  const caso = (p, c, eager) => tarjeta(p, D, { clase: c, sizes: sz, eager, nota: [aporte(p), p.lugar, p.periodo?.etiqueta].filter(Boolean).join(" · "), mas: `<div class="tj-x"><p>${esc(p.resumen)}</p>${si(p.creditos.length && p.naturaleza !== "Proyecto propio", () => `<p class="tj-c">${esc(p.creditos.map((c) => c.join(": ")).join(" · "))}</p>`)}${accesos(p, D)}</div>` });
  const breve = (p) => `<li><h3><a href="/proyectos/${p.slug}/">${esc(p.titulo)}</a></h3><p class="tj-m">${[p.participacion?.cargo, p.creditos.find((c) => c[0] === "Institución")?.[1], p.periodo?.etiqueta].filter(Boolean).map(esc).join(" · ")}</p></li>`;
  const frente = (f, g) => `<li><div class="fre-t">${si(f.titulo !== g.titulo, () => `<h3>${f.titulo}</h3><p>${f.lead}</p>`)}${si(dis.get(f.disciplina) && !g.ver.length, () => `<p class="st-a">${alArchivo(f.disciplina, dis)}</p>`)}${si(g.ver.length, () => `<p class="st-a">${g.ver.filter((d) => dis.get(d)).map((d) => alArchivo(d, dis)).join("")}${si(g.breve, '<a class="mas" href="/perfil/#docencia">Docencia en Perfil</a>')}</p>`)}</div><dl class="fre-d">${f.datos.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl></li>`;
  return pagina(D, { ruta: "/proyectos/", titulo: "Proyectos", actual: "/proyectos/", clase: "p-proy", js: "proyectos", descripcion: "Proyectos seleccionados de Alexander Antúnez: estructura metálica, coordinación BIM, obra, presupuestos, concursos e investigación.", migas: [["Inicio", "/"], ["Proyectos"]], cuerpo: `
${cab("Proyectos", "Una selección que cubre todo el recorrido: diseño, modelo, obra, presupuesto e investigación.", `<a class="mas" href="/archivo/">Archivo completo: ${D.proyectos.length} registros</a>`)}
${indice(D.RECORRIDO.map((g) => [`#${g.id}`, g.corto, g.casos.length]))}
${D.RECORRIDO.map((g, n) => `<section class="sec gru" id="${g.id}" aria-labelledby="t-${g.id}"><div class="ancho">
  <header class="st"><h2 id="t-${g.id}">${g.titulo}</h2><p>${g.lead || g.frentes[0]?.lead || ""}</p></header>
  ${g.breve ? `<ul class="gru-b">${g.casos.map(breve).join("")}</ul>` : `<div class="sel">${g.casos.map((p, i) => caso(p, (anchos[g.id] || [])[i] || "s4", !n && !i)).join("")}${si(g.id === "concursos-investigacion", () => planero(D))}</div>`}
  ${g.frentes.length ? `<ul class="fre">${g.frentes.map((f) => frente(f, g)).join("")}</ul>` : `<p class="st-a gru-a">${g.ver.filter((d) => dis.get(d)).map((d) => alArchivo(d, dis)).join("")}</p>`}
</div></section>`).join("\n")}
<section class="sec gru-f"><div class="ancho"><header class="st"><h2>Los demás trabajos</h2><p>El archivo reúne los ${D.proyectos.length} registros, con búsqueda y filtros por disciplina, tipología, naturaleza y año.</p></header><p class="acc"><a class="bot bot-c" href="/archivo/">Archivo completo</a><a class="bot" href="/bim/">Biblioteca BIM</a></p></div></section>
${cierre()}` });
}

/* ---------- archivo ---------- */
export function archivo(D) {
  const dis = cuenta(D, "disciplinas"), op = (l, c) => l.filter((x) => c.get(x)).map((x) => `<option value="${slug(x)}">${x}</option>`).join("");
  return pagina(D, { ruta: "/archivo/", titulo: "Archivo", actual: "/archivo/", clase: "p-arch", js: "archivo", descripcion: `Archivo completo: ${D.proyectos.length} proyectos, obras, concursos, investigación y docencia, con búsqueda y filtros por disciplina, tipología, naturaleza y año.`, migas: [["Inicio", "/"], ["Archivo"]], cuerpo: `
${cab("Archivo", "Todo el trabajo publicado, en un solo índice. Los modelos que se recorren en 3D también están reunidos en la biblioteca BIM.", `<a class="mas" href="/bim/">Biblioteca BIM: ${plural(Object.keys(D.modelos).length, "modelo")}</a>`)}
<div class="ancho">
<form class="fil" id="fil" role="search" aria-label="Filtrar el archivo">
  <div class="fil-b"><label for="f-q">Buscar</label><input id="f-q" name="q" type="search" placeholder="Nombre, lugar, crédito o tema" autocomplete="off"></div>
  <button type="button" class="bot fil-m" id="mas" aria-expanded="false" aria-controls="fil-d fil-s">Filtros y orden</button>
  <fieldset class="fil-d" id="fil-d"><legend>Disciplina</legend><button type="button" data-d="" aria-pressed="true">Todas</button>${D.DISCIPLINAS.filter((d) => dis.get(d)).map((d) => `<button type="button" data-d="${slug(d)}" aria-pressed="false">${d} <i>${dis.get(d)}</i></button>`).join("")}</fieldset>
  <div class="fil-s" id="fil-s"><label>Tipología<select name="tipologia"><option value="">Todas</option>${op(D.TIPOLOGIAS, cuenta(D, "tipologia"))}</select></label>
  <label>Naturaleza<select name="naturaleza"><option value="">Todas</option>${op(D.NATURALEZAS, cuenta(D, "naturaleza"))}</select></label>
  <label>Año<select name="anio"><option value="">Todos</option>${[...new Set(D.proyectos.flatMap(anios))].sort((a, b) => b - a).map((a) => `<option>${a}</option>`).join("")}</select></label>
  <label>Orden<select name="orden"><option value="">Más reciente</option><option value="antiguo">Más antiguo</option><option value="nombre">Alfabético</option></select></label></div>
</form>
<div class="res"><p id="res" role="status">${D.proyectos.length} registros</p><p class="res-c" id="con" hidden></p><button type="button" class="mas" id="limpiar" hidden>Quitar filtros</button><div class="vis" role="group" aria-label="Forma de ver"><button type="button" data-v="" aria-pressed="true">Índice</button><button type="button" data-v="galeria" aria-pressed="false">Galería</button></div></div>
<div class="arch-c"><div class="arch-g"><p class="ar-h" id="arh" aria-hidden="true"><span>Proyecto</span><span>Disciplinas</span><span>Tipología</span><span>Naturaleza</span><span>Fecha</span></p>
<ol class="arch" id="arch" data-vista="indice">${D.proyectos.map((p, i) => `<li class="ar" data-dis="${p.disciplinas.map(slug).join(" ")}" data-tip="${p.tipologia ? slug(p.tipologia) : ""}" data-nat="${slug(p.naturaleza)}" data-anios="${anios(p).join(" ")}" data-orden="${clave(p) || ""}" data-i="${i}" data-q="${esc([p.titulo, p.subtitulo, p.lugar, p.resumen, p.tipologia, p.naturaleza, p.disciplinas.join(" "), p.participacion?.cargo, p.creditos.flat().join(" "), p.periodo?.etiqueta, anios(p).join(" "), p.estado].filter(Boolean).join(" "))}"><a href="/proyectos/${p.slug}/">
  <span class="ar-i${si(!p.portada.src, " tj-d")}">${portada({ ...p, portada: { ...p.portada, alt: "" } }, D, { sizes: "(max-width:700px) 92vw, 31vw" })}</span>
  <span class="ar-n"><b>${esc(p.titulo)}</b><small>${esc(p.subtitulo)}</small></span><span class="ar-d">${p.disciplinas.join(", ")}</span><span class="ar-m">${si(p.tipologia || p.estado, () => `<span class="ar-p">${si(p.tipologia, () => `<span>${esc(p.tipologia)}</span>`)}${si(p.estado, () => `<em>${esc(p.estado)}</em>`)}</span>`)}<span class="ar-t">${esc(p.naturaleza)}</span></span><span class="ar-f">${esc(p.periodo?.etiqueta || "")}</span></a></li>`).join("")}</ol></div><a class="arch-p" id="arp" href="/archivo/" tabindex="-1" aria-hidden="true"><span class="arp-z" id="arz"></span><span class="arp-t" id="art"></span></a></div>
<div class="vac" id="vac" hidden><h2>Ningún registro coincide</h2><p>Prueba con otra palabra o quita alguno de los filtros.</p><button type="button" class="bot" id="limpiar2">Quitar filtros</button></div>
</div>` });
}

/* ---------- ficha de proyecto ---------- */
export function ficha(p, D) {
  /* procedencia y continuación: los casos de Proyectos siguen su recorrido; los demás pertenecen al archivo y continúan por su disciplina */
  const G = D.RECORRIDO, gru = p.recorrido && G.find((g) => g.id === p.recorrido[0]), fila = G.flatMap((g) => g.casos || []), sig = gru && fila[fila.findIndex((x) => x.slug === p.slug) + 1], dis = cuenta(D, "disciplinas"), d0 = p.disciplinas[0];
  const rel = p.relacionados.map((s) => D.proyectos.find((x) => x.slug === s)), esM = p.bloques.some((b) => b.tipo === "metodo");
  /* las cifras que ya desarrolla un bloque de la ficha no se repiten arriba */
  const ya = p.bloques.flatMap((b) => (b.cifras || []).map((c) => c.valor)), sueltos = esM ? [] : p.datos.filter(([v]) => !ya.includes(v));
  /* encabezado: quién lo hizo, con qué participación y cuándo; si faltan datos, se completa con lugar y naturaleza. Lo demás va bajo la imagen */
  const par = p.participacion || {}, propio = p.creditos.some((c) => c[1].includes(D.SITIO.nombre)), cabeza = [...p.creditos, ...(par.cargo ? [["Cargo", par.cargo]] : !propio && par.alcance ? [["Participación", par.alcance]] : [])];
  if (p.periodo?.etiqueta) cabeza.push(["Fecha", p.periodo.etiqueta]);
  for (const x of [["Lugar", p.lugar], ["Naturaleza", p.naturaleza]]) if (cabeza.length < 3 && x[1]) cabeza.push(x);
  const resto = [["Lugar", p.lugar], ["Disciplinas", p.disciplinas.join(", ")], ["Tipología", p.tipologia], ["Naturaleza", p.naturaleza], ["Estado", p.estado], ["Participación", par.alcance]].filter((x) => x[1] && !cabeza.some((c) => c[0] === x[0]));
  const dl = (l, c) => { const n = l.filter((x) => c !== "fd-m" || x[0] !== "Participación").length; return `<dl class="${c}${si(c === "fh-a" && l.some((x) => x[1].length > 60), " den")}" style="--n:${Math.max(3, n)}">${l.map(([a, b]) => `<div${c === "fd-m" && a === "Participación" ? ' class="an"' : ""}><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>`; };
  return pagina(D, { ruta: `/proyectos/${p.slug}/`, titulo: p.titulo, actual: gru ? "/proyectos/" : "/archivo/", clase: "p-ficha", js: "ficha", descripcion: p.resumen, social: fs.existsSync(new URL(`../../public/img/og-${p.slug}.jpg`, import.meta.url)) ? [`/img/og-${p.slug}.jpg`, p.portada.alt] : null, migas: [["Inicio", "/"], gru ? ["Proyectos", "/proyectos/"] : ["Archivo", "/archivo/"], [p.titulo]], cuerpo: `
<article>
<header class="fh"><div class="ancho rej">
  <div class="fh-t"><p class="migas">${gru ? `<a href="/proyectos/#${gru.id}" id="volver">Proyectos: ${gru.corto}</a>` : `<a href="/archivo/" id="volver">Archivo</a>`}</p><h1>${esc(p.titulo)}</h1><p class="fh-s">${esc(p.subtitulo)}</p></div>
  <p class="fh-r lead">${esc(p.resumen)}</p>
  ${dl(cabeza, "fh-a")}
</div></header>
<div class="ancho">
<figure class="fp${p.portada.src ? (/^cub-/.test(p.portada.src) ? " fp-m" : "") : " tj-d"}">${p.portada.src ? `<button type="button" class="ft-b" ${amp({ titulo: p.titulo, detalle: p.portada.pie || p.subtitulo, ...p.portada })} aria-label="Ampliar la imagen principal">${portada(p, D, { sizes: "(max-width:1440px) 92vw, 1320px", eager: true })}</button>` : portada(p, D)}${si(p.portada.pie || p.portada.rotulo, `<figcaption>${esc(p.portada.pie || p.portada.rotulo)}</figcaption>`)}</figure>
${dl(resto, "fd-m")}
${si(sueltos.length, `<ul class="fn">${sueltos.map(([v, t]) => `<li><b>${esc(v)}</b><span>${esc(t)}</span></li>`).join("")}</ul>`)}
${bloques(p, D, { metodo: () => `<section class="metodo fm" id="metodo"><header class="st"><h2>Cinco etapas</h2><div class="st-d"><p>Del boceto a la estructura montada.</p><p class="st-a"><a class="mas" href="#relacionados">Seguir a los relacionados</a></p></div></header>${metodo(p)}</section>` })}
</div>
</article>
<aside class="sec rel" id="relacionados" aria-labelledby="t-rel"><div class="ancho"><header class="st"><h2 id="t-rel">${rel.length ? "Relacionados" : "Seguir viendo"}</h2><p class="st-a">${sig ? `<a class="mas" id="sig" href="/proyectos/${sig.slug}/">Siguiente caso: ${esc(sig.titulo)}</a>` : gru ? '<a class="mas" id="sig" href="/archivo/">Archivo completo</a>' : ""}${si(dis.get(d0), () => alArchivo(d0, dis))}</p></header><div class="sel3">${rel.map((r) => tarjeta(r, D, { sizes: "(max-width:700px) 92vw, 31vw" })).join("")}</div></div></aside>
${cierre(undefined, undefined, TEMA[d0])}` });
}

/* ---------- biblioteca BIM ---------- */
export function bim(D) {
  const G = ["inf", "mue", "dis"], M = Object.values(D.modelos), KIND = { inf: "Modelo de información BIM", mue: "Plantilla de muestra", dis: "Modelo de diseño" };
  /* qué contiene cada tipo de modelo, para saberlo antes de abrir el visor */
  const QUE = { inf: "Con sistemas, tipos y niveles que se pueden consultar.", mue: "Una base de trabajo, no un edificio.", dis: "Volumetría y distribución de proyectos propios." };
  /* los modelos de un mismo proyecto van juntos */
  const porProyecto = (ms) => [...new Set(ms.map((m) => reg[m.slug].slug))].map((s) => ms.filter((m) => reg[m.slug].slug === s));
  const reg = Object.fromEntries(D.proyectos.flatMap((p) => p.bloques.flatMap((b) => (b.slugs || []).map((s) => [s, p]))));
  const nom = (m) => esc(m.title + (m.g === "inf" ? " · " + m.proj : "")), peso = (kb) => (kb >= 1000 ? (kb / 1024).toFixed(1) + " MB" : kb + " KB"), m0 = M[0];
  /* la ficha del primer modelo va escrita en la página; bim-pagina.js la cambia al elegir otro */
  const ficha0 = { k: KIND[m0.g], t: nom(m0), l: esc(m0.lede), d: [["Origen", esc(`${m0.app} → ${m0.schema}`)], ["Elementos en el IFC", N(m0.n)], ["En el visor", N(m0.shown)], ["Tipos de elemento", N(m0.types)], ["Niveles", m0.levels], ["Peso del modelo", peso(m0.kb)]] };
  /* cada tarjeta lleva de fábrica a su proyecto; bim-pagina.js la convierte en el acceso al visor cuando ya puede abrirlo */
  const li = (m) => `<li><a class="bl" href="/proyectos/${reg[m.slug].slug}/" data-slug="${m.slug}" data-k="${KIND[m.g]}" data-t="${nom(m)}" data-l="${esc(m.lede)}" data-c="${esc(m.credit)}" data-o="${esc(`${m.app} → ${m.schema}`)}" data-n="${N(m.n)}" data-s="${N(m.shown)}" data-y="${N(m.types)}" data-v="${m.levels}" data-kb="${m.kb}" data-p="/proyectos/${reg[m.slug].slug}/">
    <span class="bl-i"><img src="/img/bx-${m.slug}.webp" width="640" height="420" alt="Vista 3D del modelo ${esc(m.title)} (${esc(m.proj)}), coloreado por sistemas${m.g === "dis" ? "" : " constructivos"}." loading="lazy" decoding="async">${img({ src: `cub-${m.slug}.webp`, alt: "" }, { sizes: m.g === "mue" ? "(max-width:900px) 92vw, 62vw" : "(max-width:620px) 92vw, 46vw" })}</span><span class="bl-t"><b>${esc(m.title)}</b><small>${esc(m.proj)}</small><em>${N(m.n)} elementos · ${N(m.types)} tipos · ${m.levels} niveles</em></span></a></li>`;
  return pagina(D, { ruta: "/bim/", titulo: "Biblioteca BIM", actual: "/archivo/", clase: "p-bim", js: "bim-pagina", descripcion: mayus(letras(M.length)) + " modelos de Revit para recorrer en 3D: sistemas, niveles, materiales, fases, fichas de elemento, metrados, calidad del IFC y cortes.", migas: [["Inicio", "/"], ["Archivo", "/archivo/"], ["Biblioteca BIM"]], cuerpo: `
${cab("Biblioteca BIM", D.FRENTES[0].lead + " Aquí se pueden recorrer " + letras(M.length) + ", en 3D.", '<a class="mas" href="/archivo/?disciplina=bim">Volver al archivo</a>')}
${indice([["#biblioteca", "Modelos", M.length], ["#modalidades", "Modalidades de trabajo"], ...(D.COORDINACION.length ? [["#coord-bim", "Coordinación"]] : [])])}
<div class="ancho"><dl class="bib-q">${G.filter((g) => M.some((m) => m.g === g)).map((g) => `<div><dt>${D.grupos[g][0]} <i>${M.filter((m) => m.g === g).length}</i></dt><dd>${QUE[g]}</dd></div>`).join("")}</dl></div>
<div class="ancho">
<section class="vz" id="visor" aria-label="Visor de modelos"><div class="bxv" id="bxv" data-estado="ficha">
${visor(ficha0).replace('<div class="bxload"', `<div class="bxp0" id="bxp0"><img id="bxImg" src="/img/cub-${M[0].slug}.webp" width="1600" height="1200" alt="Vista del modelo ${esc(M[0].title)}"><div class="bxp0-c"><p id="bxAviso" role="status" hidden></p><button class="bot bot-c" type="button" id="bxAbrir">Recorrer en 3D</button><small id="bxPeso">Descarga: ${peso(m0.kb)}</small></div></div>\n        <div class="bxload off"`)}
</div>
<p class="cap" id="bxCred">${si(m0.credit, () => esc(m0.credit) + " · ")}<a href="/proyectos/${reg[m0.slug].slug}/">Ver la ficha del proyecto</a></p></section>
<section class="bib" id="biblioteca" aria-labelledby="t-bib"><h2 class="vh" id="t-bib">Modelos</h2>${G.map((g) => { const ms = M.filter((m) => m.g === g); return !ms.length ? "" : `<section class="bg bg-${g}"><header><h3>${D.grupos[g][0]}</h3><p>${D.grupos[g][1].replace(/^Cinco modelos/, ms.length === 1 ? "Un modelo" : `${mayus(letras(ms.length))} modelos`)}</p></header>${g === "inf" ? `<div class="bps">${porProyecto(ms).map((l) => `<div class="bp" style="--n:${l.length}"><h4><a href="/proyectos/${reg[l[0].slug].slug}/">${esc(reg[l[0].slug].titulo)}</a></h4><ul class="bls">${l.map(li).join("")}</ul></div>`).join("")}</div>` : `<ul class="bls">${ms.map(li).join("")}</ul>`}</section>`; }).join("")}</section>
<p class="cap bib-n">Los modelos se exportaron de Revit a IFC y se comprimieron para la web. Las cifras salen del propio archivo IFC, y la pestaña Calidad muestra qué tan completa está la información de cada modelo.</p>
<section class="blo" id="modalidades"><div class="blo-t"><h2>Modalidades de trabajo</h2></div><div class="blo-c dos">
  ${D.MODALIDADES.map(([t, l, i, e]) => `<div><h3>${t}</h3><p class="lead">${l}</p><ul class="lis">${i.map((x) => `<li>${x}</li>`).join("")}</ul>${ejemplos(e, D)}</div>`).join("")}</div></section>
${si(D.COORDINACION.length, () => `<section class="blo" id="coord-bim"><div class="blo-t"><h2>Coordinación sobre el modelo</h2></div><div class="blo-c"><dl class="dl">
${D.COORDINACION.map(([t, d, e]) => `<div><dt>${t}</dt><dd>${d}${si(e, () => ` <a href="/proyectos/${e}/">${esc(D.proyectos.find((p) => p.slug === e).titulo)}</a>`)}</dd></div>`).join("")}</dl></div></section>`)}
</div>${cierre("Cuéntame qué modelo necesitas", "Desde cero o integrándome a uno en marcha.", "Modelado y coordinación BIM")}` });
}

/* ---------- perfil ---------- */
const ejemplos = (l, D) => si(l?.length, () => `<p class="ej"><span>Se ve en</span> ${l.map((s) => `<a href="/proyectos/${s}/">${esc(D.proyectos.find((p) => p.slug === s).titulo)}</a>`).join(", ")}</p>`);
export function perfil(D) {
  return pagina(D, { ruta: "/perfil/", titulo: "Perfil", actual: "/perfil/", clase: "p-perfil", js: "perfil", descripcion: "Alexander Antúnez, bachiller en Arquitectura por la UNI: criterio, trayectoria en estudios y obras, formación y certificaciones.", migas: [["Inicio", "/"], ["Perfil"]], cuerpo: `
<header class="pg"><div class="ancho rej pe-h"><h1>${D.PRESENTACION.titulo}</h1><div class="pe-t">
  ${D.PRESENTACION.parrafos.map((t, i) => `<p${si(!i, ' class="lead"')}>${t}</p>`).join("\n  ")}
  <p class="epi">«${D.PRESENTACION.epigrafe[0]}» <span>${D.PRESENTACION.epigrafe[1]}, <i>${D.PRESENTACION.epigrafe[2]}</i></span></p></div></div></header>
<div class="ancho">
<section class="blo"><div class="blo-t"><h2>Cómo trabajo</h2></div><div class="blo-c"><dl class="dl">${D.PRINCIPIOS.map(([a, b, s]) => `<div><dt>${a}</dt><dd>${b}${ejemplos(s && [s], D)}</dd></div>`).join("")}</dl></div></section>
<section class="blo blo-a" id="criterio"><div class="blo-t"><h2>Criterio de diseño</h2><p>Así ubico mi criterio en ocho ejes. Cada eje va de un polo al otro; el punto marca dónde me ubico.</p></div><div class="blo-c rej2">
  <ul class="tens in" id="tens">${D.EJES.map(([a, b, v]) => `<li class="ten"><span aria-hidden="true">${a}</span><i aria-hidden="true"><b style="left:${Math.max(4, Math.min(96, v))}%"></b></i><span aria-hidden="true">${b}</span><em class="vh">${a} o ${b}: ${v} de 100</em></li>`).join("")}</ul>
  ${figura({ figura: "diseno", cifra: "3 formatos", rotulo: "Dibujo para entender el lugar", leyenda: ["Croquis a mano", "Observaciones", "Tablero con tecnígrafo"] })}</div></section>
<section class="blo blo-a" id="cuaderno"><div class="blo-t"><h2>Cuaderno</h2></div><div class="blo-c gal">${D.CUADERNO.map((f) => foto(f, "(max-width:700px) 92vw, 31vw")).join("")}</div></section>
<section class="blo" id="trayectoria"><div class="blo-t"><h2>Trayectoria</h2></div><div class="blo-c tra">${[...D.TRAYECTORIA].reverse().sort((a, b) => /Universidad/.test(a.n) - /Universidad/.test(b.n)).map((j) => `<article data-empleador="${esc(j.n)}"><header><h3>${j.r}</h3><p>${j.n}</p><p class="tj-m">${j.sub}</p></header><ul class="lis">${j.pts.map((t) => `<li>${t}</li>`).join("")}</ul>${ejemplos(j.ver, D)}</article>`).join("")}</div></section>
${((l) => si(l.length, () => `<section class="blo" id="docencia"><div class="blo-t"><h2>Docencia</h2><p><a class="mas" href="/archivo/?disciplina=docencia">Ver en el archivo</a></p></div><div class="blo-c"><ul class="doc">${l.map((p) => `<li><h3><a href="/proyectos/${p.slug}/">${esc(p.titulo)}</a></h3><p class="tj-m">${[p.participacion?.cargo, p.creditos.find((c) => c[0] === "Institución")?.[1], p.periodo?.etiqueta].filter(Boolean).map(esc).join(" · ")}</p><p>${esc(p.resumen)}</p></li>`).join("")}</ul></div></section>`))(D.proyectos.filter((p) => p.disciplinas.includes("Docencia")))}
<section class="blo blo-a" id="formacion"><div class="blo-t"><h2>Formación y herramientas</h2></div><div class="blo-c tres">${D.FORMACION.map(([t, l]) => `<div><h3>${t}</h3><dl>${l.map(([a, b]) => `<div><dt>${a}</dt>${si(b, `<dd>${b}</dd>`)}</div>`).join("")}</dl></div>`).join("")}</div></section>
<section class="blo" id="servicios"><div class="blo-t"><h2>Diseño y asistencia</h2><p>${D.SERVICIOS.lead}</p></div><div class="blo-c"><dl class="dl">${D.SERVICIOS.items.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl><p class="acc"><a class="bot" href="/contacto/?tema=asistencia-de-diseno">Consultar por asistencia</a></p></div></section>
</div>${cierre()}` });
}

/* ---------- contacto ---------- */
const TEMAS = [["Modelado y coordinación BIM", "BIM"], ["Supervisión y coordinación de obra", "Obra"], ["Presupuestos y adicionales", "Presupuestos"], ["Asistencia de diseño", "Diseño"], ["Concursos e investigación", "Concursos"], ["Docencia", "Docencia"]];
export function contacto(D) {
  const S = D.SITIO;
  return pagina(D, { ruta: "/contacto/", titulo: "Contacto", actual: "/contacto/", clase: "p-cont", js: "contacto", descripcion: "Escribe a Alexander Antúnez: modelado y coordinación BIM, obra, presupuestos, asistencia de diseño, concursos y docencia.", migas: [["Inicio", "/"], ["Contacto"]], cuerpo: `
<div class="ancho rej con"><div class="con-t"><h1>Cuéntame tu proyecto</h1><p class="lead">Escríbeme directamente o prepara tu consulta con el tipo de encargo, la ubicación y el plazo previsto.</p>
  <p class="con-m"><a id="mailT" href="mailto:${S.correo}">${S.correo}</a></p><p><button class="bot" id="mailB" type="button">Copiar correo</button></p><p class="cap">${S.ciudad}</p></div>
<form class="enc" id="enc" autocomplete="off" novalidate aria-label="Cajetín de encargo" data-correo="${S.correo}">
  <fieldset class="enc-r"><legend>Tipo de encargo</legend><div class="topics" id="topics">${TEMAS.map(([t, c]) => `<button type="button" data-t="${t}" data-s="${slug(t)}" aria-pressed="false" title="${t}">${c}</button>`).join("")}</div></fieldset>
  <div class="enc-2"><p class="enc-r"><label for="encU">Ubicación</label><input id="encU" type="text" maxlength="80" placeholder="Distrito y ciudad" autocomplete="off"></p><p class="enc-r"><label for="encP">Plazo previsto</label><input id="encP" type="text" maxlength="80" placeholder="Inicio y duración" autocomplete="off"></p></div>
  <p class="enc-r"><label for="encN">Tu nombre</label><input id="encN" type="text" maxlength="80" placeholder="Opcional" autocomplete="name"></p>
  <p class="enc-r"><label for="encD">Detalle</label><textarea id="encD" rows="3" maxlength="600" placeholder="Opcional: qué necesitas, en pocas líneas"></textarea></p>
  <div class="enc-pv" role="group" aria-label="Vista previa del mensaje"><p class="enc-sb"><span>Asunto</span> <b id="subjT">Consulta de proyecto</b></p><pre id="encPv"></pre></div>
  <div class="enc-a"><a class="bot bot-c" id="encMail" href="mailto:${S.correo}">Abrir en mi correo</a><button class="bot" type="button" id="encCopy">Copiar mensaje</button><button class="bot" type="button" id="subjB">Copiar asunto</button></div>
  <p class="cap">Si el botón no abre tu correo, copia el mensaje y pégalo en uno nuevo dirigido a esta dirección.</p>
</form></div>` });
}

export const error404 = (D) => pagina(D, { ruta: "/404.html", titulo: "Página no encontrada", clase: "p-404", js: "comun", noindex: true, cuerpo: `<div class="ancho e404"><h1>Esta página no existe</h1><p class="lead">Puede que el enlace sea antiguo. El archivo reúne todo lo publicado.</p><p class="acc"><a class="bot bot-c" href="/archivo/">Ir al archivo</a><a class="bot" href="/">Volver al inicio</a></p></div>` });
