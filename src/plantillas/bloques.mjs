/* Bloques de contenido de las fichas de proyecto. Un tipo desconocido detiene la compilación. */
import { esc, img, amp, si } from "./base.mjs";
import { enLetras } from "../../tools/sitio/datos.mjs";
const sec = (t, h, c = "", nota = "", n = "h2") => `<section class="blo ${c}"><div class="blo-t">${si(t, `<${n}>${esc(t)}</${n}>`)}${si(nota, `<p>${esc(nota)}</p>`)}</div><div class="blo-c">${h}</div></section>`;
const defs = (f) => `<dl class="dl">${f.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>`;
export const foto = (f, sizes) => `<figure class="ft"><button type="button" class="ft-b" ${amp(f)} aria-label="Ampliar: ${esc(f.titulo || f.rotulo)}">${img(f, { sizes })}</button><figcaption><b>${esc(f.rotulo)}.</b> ${esc(f.pie)}</figcaption></figure>`;
const N = (n) => Number(n).toLocaleString("en-US");

export const modelo = (m) => `<article class="mo" data-modelo="${m.slug}"><a class="mo-i sin-js-fija" href="/bim/?modelo=${m.slug}#visor" tabindex="-1" aria-hidden="true">${img({ src: `cub-${m.slug}.webp`, alt: "" }, { sizes: "(max-width:700px) 92vw, 44vw" })}</a>
  <div class="mo-t"><h3>${esc(m.title)}</h3><p>${esc(m.lede)}</p><div class="mo-r">${si(m.credit, `<p class="mo-c">${esc(m.credit)}</p>`)}<p class="mo-d">${N(m.n)} elementos · ${N(m.types)} tipos · ${m.levels} niveles</p><a class="bot con-js" href="/bim/?modelo=${m.slug}#visor">Recorrer en 3D<span class="vh">: ${esc(m.title)}</span></a></div></div></article>`;

/* cuando la ficha ya abre con la maqueta de su único modelo, aquí van solo la explicación, las cifras, el crédito y el acceso */
const modeloBreve = (m) => `<article class="mo mo-1" data-modelo="${m.slug}"><h3 class="vh">${esc(m.title)}</h3><p>${esc(m.lede)}</p>${si(m.credit, `<p class="mo-c">${esc(m.credit)}</p>`)}<p class="mo-d">${N(m.n)} elementos · ${N(m.types)} tipos · ${m.levels} niveles</p><a class="bot con-js" href="/bim/?modelo=${m.slug}#visor">Recorrer en 3D<span class="vh">: ${esc(m.title)}</span></a></article>`;

export const figura = (b) => `<div class="fig" data-fig="${b.figura}"${si(b.lecturas, () => ` data-l="${esc(JSON.stringify(b.lecturas))}"`)}><div class="m-fig" tabindex="0" role="group" aria-label="${esc(`${b.cifra}. ${b.rotulo}`)}">
  <div class="big">${esc(b.cifra)}</div><ul class="bkey">${b.leyenda.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
  <div class="fig-${{ balanza: "bal", obra: "obra", bim: "bim", docencia: "doc", concursos: "con", diseno: "dis" }[b.figura]} iso" data-theme="light" aria-hidden="true"></div>
  <span class="lbl" aria-live="polite">${esc(b.rotulo)}</span></div></div>`;

const T = {
  ficha: (b) => sec(b.titulo, defs(b.filas), "", b.nota),
  modelos: (b, p, D) => b.slugs.length === 1 && p.portada.src === `cub-${b.slugs[0]}.webp` ? sec(b.titulo, modeloBreve(D.modelos[b.slugs[0]])) : sec(b.titulo, b.slugs.map((s) => modelo(D.modelos[s])).join(""), "blo-a"),
  /* la figura de Docencia narra las sesiones que enumera la ficha. Con «une», la figura explica el bloque anterior y no abre una sección nueva */
  figura: (b, p) => sec(b.titulo, figura(b.figura === "docencia" ? { ...b, lecturas: p.bloques.find((x) => x.tipo === "sesiones").sesiones.map((s) => s[0]) } : b), b.une ? "blo-u" : "", "", b.une ? "h3" : "h2"),
  cifras: (b) => sec(b.titulo, `<div class="nums">${b.cifras.map((c) => `<div class="num on"${si(c.clave === "met", () => ` style="--b:${(1e4 / (100 + c.n)).toFixed(1)}%"`)} data-k="${c.clave}" data-total="${c.clave === "met" ? "" : c.n}" data-l="${esc(JSON.stringify(c.lecturas))}"><strong>${esc(c.valor)}</strong><p>${esc(c.texto)}</p><div class="viz" role="img" aria-label="${esc(c.alt)}"></div><p class="vd" aria-live="polite">Recorre el dibujo con el cursor o el dedo, o con las flechas.</p></div>`).join("")}</div>`, "blo-a"),
  pasos: (b) => sec(b.titulo, `<ol class="pasos">${b.pasos.map(([t, d]) => `<li><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join("")}</ol>`),
  barras: (b) => { const m = Math.max(...b.barras.map((x) => x[1])); return sec(b.titulo, `<dl class="bars">${b.barras.map(([t, v]) => `<div><dt>${esc(t)}</dt><dd><i style="width:${(v / m * 100).toFixed(1)}%"></i><b>${v} ${b.unidad}</b></dd></div>`).join("")}</dl>`, "", b.nota); },
  alcance: (b) => sec(b.titulo, `<ul class="lis">${b.items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>${si(b.exigio, `<div class="exi"><h3>Lo que exigió</h3><p>${esc(b.exigio)}</p></div>`)}`),
  galeria: (b) => sec(b.titulo, `<div class="gal">${b.fotos.map((f) => foto(f, "(max-width:700px) 92vw, (max-width:1100px) 46vw, 31vw")).join("")}</div>`, "blo-a", b.nota),
  laminas: (b) => sec(b.titulo, `<div class="lam${si(b.ancho, " lam-1")}">${b.fotos.map((f) => foto(f, b.ancho ? "92vw" : "(max-width:700px) 92vw, 46vw")).join("")}</div>`, "blo-a"),
  dias: (b) => sec(b.titulo, `<ol class="dias" aria-label="${b.dias} días calendario">${Array.from({ length: b.dias }, (_, i) => `<li>${i + 1}</li>`).join("")}</ol><p class="cap">${esc(b.rotulo)}</p><ul class="part">${b.partidas.map((t) => `<li>${t}</li>`).join("")}</ul>`, "", b.nota),
  departamentos: (b) => sec(b.titulo, `<div class="oxa" data-l="${esc(b.lectura)}"><div class="oxa-g" aria-hidden="true">${Array.from({ length: b.n }, (_, i) => `<i>${i + 1}</i>`).join("")}</div><p class="cap" aria-live="polite">${esc(b.nota)}</p></div><dl class="tot">${b.totales.map(([v, t, d]) => `<div><dt>${esc(t)}</dt><dd><b>${esc(v)}</b><span>${esc(d)}</span></dd></div>`).join("")}</dl><p class="cap">${esc(b.pie)}</p>`),
  sesiones: (b) => sec(b.titulo, `<div class="ses">${b.sesiones.map((s, i) => `<details${si(!i, " open")}><summary><span>${i + 1}</span>${esc(s[1])}</summary><div class="ses-c"><ul class="lis">${s[2].map((t) => `<li>${esc(t)}</li>`).join("")}</ul><div><p><b>Criterio pedagógico.</b> ${esc(s[3])}</p><p><b>Lo que se logra.</b> ${esc(s[4])}</p></div></div></details>`).join("")}</div>`, "", b.nota),
  correlaciones: (b, p, D) => sec(b.titulo, `<div class="corr in" id="corr"><div class="corr-rows" id="corrRows">
      <div class="cscale" aria-hidden="true"><span></span><div><span>−1</span><span>0</span><span>+1</span></div><span class="tech">r</span><span class="tech">explica</span></div>
      ${D.CORRELACIONES.map((c, i) => `<button type="button" class="cr" data-i="${i}" data-n="${esc(`${c[0]} · r = ${c[1]} · explica ${c[4]}`)}" data-x="${esc(c[5])}"><span class="cn">${c[0]}<small>correlación ${c[2]}</small></span><span class="ct"><b class="${c[3] < 0 ? "neg" : "pos"}" style="--a:${Math.abs(c[3])};--i:${i}"></b></span><span class="cv">${c[1]}</span><span class="cx">${c[4]}</span></button>`).join("")}</div>
      <p class="corr-d" id="corrD" aria-live="polite">${esc(b.guia)}</p>
      <details class="corr-l"><summary>Leer la interpretación de los ${enLetras(D.CORRELACIONES.length)} indicadores</summary><dl class="dl">${D.CORRELACIONES.map((c) => `<div><dt>${c[0]}, r = ${c[1]}</dt><dd>${esc(c[5])}</dd></div>`).join("")}</dl></details></div>`, "blo-a", b.nota),
  lectura: (b) => sec(b.titulo, `<p class="lead">${esc(b.texto)}</p>${si(b.enlace, () => `<p class="acc"><a class="bot" href="${b.enlace[1]}">${esc(b.enlace[0])}</a></p>`)}`),
  metodo: () => ""
};
export function bloques(p, D, extra = {}) {
  return p.bloques.map((b) => { const f = extra[b.tipo] || T[b.tipo]; if (!f) throw new Error(`${p.slug}: tipo de bloque desconocido «${b.tipo}»`); return f(b, p, D); }).join("\n");
}
