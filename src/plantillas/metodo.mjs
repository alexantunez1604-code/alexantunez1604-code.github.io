/* Método: un proyecto, cinco etapas (La Huaraca). Se usa en el inicio y en la ficha del proyecto.
   Título, lugar, cifras, encargo, rol, estado, fecha y ficha salen de contenido/proyectos/la-huaraca.mjs; aquí solo queda lo propio de las hojas. */
import { esc, si } from "./base.mjs";
const HOJAS = [
  ["Pensar", "Boceto a escala 1:100 de la estructura y sus nudos."],
  ["Modelar", "Modelo BIM de la estructura en su entorno, base de las láminas."],
  ["Documentar", "Láminas a escala 1:50: cerchas, correas y detalles DET01 a DET06."],
  ["Comprobar en obra", "Cada encuentro construido, contrastado con su detalle."],
  ["Entrega", "La estructura roja, montada {{anclaje}}."]
];
/* titulo: encabezado que la mesa lleva consigo en el inicio; intro: explicación que ahí se lee en «Datos del encargo» */
export function metodo(p, titulo = "", intro = "") {
  const ETAPAS = HOJAS.map(([t, x]) => [t, esc(x.replace("{{anclaje}}", p.frases.anclaje))]), d = (i) => `<p class="pl-d">${ETAPAS[i][1]}</p>`;
  const falta = (q) => { throw new Error(`contenido/proyectos/${p.slug}.mjs: el Método necesita ${q}`); };
  const dato = (r) => p.datos.find((x) => x[1] === r)?.[0] || falta(`el dato «${r}»`), escuela = p.creditos.find((c) => c[0] === "Institución")?.[1] || falta("el crédito «Institución»");
  const filas = p.bloques.find((b) => b.tipo === "ficha")?.filas || falta("un bloque de ficha");
  const cifra = ([v, r]) => { const [n, ...u] = v.split(" "); return `<p class="fg"><b><span data-c="${n}"${si(n.includes("."), () => ` data-d="${n.split(".")[1].length}"`)}>${n}</span><small>${esc(u.join(" "))}</small></b><span class="u tech">${esc(r)}</span></p>`; };
  const foto = esc(p.portada.pie || "");
  return `<div class="etp flat" id="etp"><div class="etp-f">
    ${titulo}
    <div class="pl">
      <aside class="pl-cj" aria-label="El encargo">
        <div class="cj-r cj-top">
          ${si(!titulo, '<span class="tech eb">Un proyecto, cinco etapas</span>')}
          <${titulo ? "h3" : "h2"}>${esc(p.subtitulo).replace(titulo ? /(del )?\S+-\S+/ : /\S+-\S+/, (t) => `<span style="white-space:nowrap">${t}</span>`)} ${esc(p.titulo)}</${titulo ? "h3" : "h2"}>
          <p class="where tech">${esc([escuela, p.lugar].filter(Boolean).join(" · "))}</p>
        </div>
        <div class="cj-r cj-fig" role="group" aria-label="Cifras de la obra">
          ${p.datos.map(cifra).join("\n          ")}
        </div>
        <p class="cj-r en">${esc(p.resumen)}</p>
        <p class="cj-r ro"><b class="tech">Mi rol</b>${esc(p.participacion.alcance)}</p>
        <ol class="cj-r pl-ix" id="etNav" aria-label="Etapas del proyecto">
          ${ETAPAS.map(([t, x], i) => `<li data-i="${i}"${si(!i, ' class="on"')}><button type="button" data-i="${i}" aria-pressed="${!i}"><span class="n tech">0${i + 1}</span><span class="t">${t}</span></button><div class="d"><p>${x}</p></div></li>`).join("\n          ")}
        </ol>
        <button type="button" class="cj-r pl-more tech" id="etMore" aria-expanded="false" aria-controls="etFicha"><i aria-hidden="true"></i><span>Datos del encargo</span></button>
        <div class="pl-fi" id="etFicha" role="region" aria-label="Datos del encargo">
          <button type="button" class="pl-x tech" id="etClose" tabindex="-1">Cerrar</button>
          ${si(intro, `<p class="pl-in">${intro}</p>`)}
          <dl>
            ${filas.map(([t, x]) => `<div><dt class="tech">${esc(t)}</dt><dd>${esc(x)}</dd></div>`).join("\n            ")}
          </dl>
        </div>
      </aside>
      <div class="pl-draw" id="etView">
        <i class="cr tl" aria-hidden="true"></i><i class="cr tr" aria-hidden="true"></i><i class="cr bl" aria-hidden="true"></i><i class="cr br" aria-hidden="true"></i>
        <figure class="pl-st" data-i="0" id="et0">
          <div class="pl-im"><img src="/img/puck-boceto.webp" srcset="/img/puck-boceto-640.webp 640w, /img/puck-boceto-900.webp 900w, /img/puck-boceto-1200.webp 1200w, /img/puck-boceto.webp 1700w" sizes="(max-width:959px) 91vw, 62vw" width="1700" height="1752" loading="lazy" decoding="async" alt="Boceto a mano, a escala 1:100, de la estructura de la cobertura y sus nudos." data-lb="/img/puck-boceto.webp" data-t="Boceto, escala 1:100" data-d="Del cuaderno: la forma de la cobertura y cómo se encuentran sus piezas."></div>
          <figcaption class="tech"><b>Hoja 01 / 05</b><span>Boceto · escala 1:100</span></figcaption>
          ${d(0)}
        </figure>
        <figure class="pl-st" data-i="1" id="et1">
          <div class="pl-im"><img src="/img/puck-modelo.webp" srcset="/img/puck-modelo-640.webp 640w, /img/puck-modelo-900.webp 900w, /img/puck-modelo-1200.webp 1200w, /img/puck-modelo.webp 2600w" sizes="(max-width:959px) 91vw, 62vw" width="2600" height="1932" loading="lazy" decoding="async" alt="Vista isométrica del modelo BIM de la estructura metálica dentro de su entorno, con los detalles DET01 a DET06 marcados." data-lb="/img/puck-modelo.webp" data-t="Modelo BIM en isométrica" data-d="La estructura en su entorno, con los seis encuentros marcados (DET01 a DET06)." loading="lazy"></div>
          <figcaption class="tech"><b>Hoja 02 / 05</b><span>Modelo BIM · isométrica</span></figcaption>
          ${d(1)}
        </figure>
        <figure class="pl-st" data-i="2" id="et2">
          <div class="pl-im"><img src="/img/puck-lamina-a05.webp" srcset="/img/puck-lamina-a05-640.webp 640w, /img/puck-lamina-a05-900.webp 900w, /img/puck-lamina-a05-1200.webp 1200w, /img/puck-lamina-a05.webp 2600w" sizes="(max-width:959px) 91vw, 54vw" width="2600" height="2023" loading="lazy" decoding="async" alt="Lámina A05, cerchas transversales: correas, cercha tipo y tres detalles de encuentros, a escala 1:50." data-lb="/img/puck-lamina-a05.webp" data-t="Lámina A05 · Cerchas transversales" data-d="Escala 1:50, con los detalles DET01 a DET03 de los encuentros." loading="lazy"></div>
          <figcaption class="tech"><b>Hoja 03 / 05</b><span>Lámina A05 · escala 1:50</span></figcaption>
          ${d(2)}
        </figure>
        <figure class="pl-st pl-cmp" data-i="3" id="et3">
          <div class="pl-pairs">
            <div class="pr">
              <div class="pp" data-lb="/img/puck-det03.webp" data-t="DET03 · Encuentro de diagonales" data-d="Detalle de la lámina A05."><img src="/img/puck-det03.webp" srcset="/img/puck-det03-640.webp 640w, /img/puck-det03.webp 1080w" sizes="(max-width:600px) 43vw, (max-width:1000px) 13vw, 283px" width="1080" height="1100" loading="lazy" decoding="async" alt="Detalle DET03 del plano: encuentro de diagonales." loading="lazy"><span class="tech">Plano · DET03</span></div>
              <div class="pp" data-lb="/img/puck-obra-2.webp" data-t="El mismo encuentro, en obra" data-d="Foto del encuentro DET03 ya ejecutado."><img src="/img/puck-obra-2.webp" srcset="/img/puck-obra-2-640.webp 640w, /img/puck-obra-2.webp 900w" sizes="(max-width:600px) 44vw, (max-width:1000px) 29vw, 364px" width="900" height="1200" loading="lazy" decoding="async" alt="Fotografía del encuentro de diagonales DET03 ya ejecutado, en acero pintado de rojo." loading="lazy"><span class="tech">Obra</span></div>
            </div>
            <div class="pr">
              <div class="pp" data-lb="/img/puck-det05.webp" data-t="DET05 · Encuentro de diagonales" data-d="Detalle de la lámina A06."><img src="/img/puck-det05.webp" srcset="/img/puck-det05-640.webp 640w, /img/puck-det05.webp 1100w" sizes="(max-width:600px) 44vw, (max-width:1000px) 13vw, 358px" width="1100" height="885" loading="lazy" decoding="async" alt="Detalle DET05 del plano: encuentro de diagonales." loading="lazy"><span class="tech">Plano · DET05</span></div>
              <div class="pp" data-lb="/img/puck-obra-3.webp" data-t="El mismo encuentro, en obra" data-d="Foto del encuentro DET05 ya ejecutado."><img src="/img/puck-obra-3.webp" srcset="/img/puck-obra-3-640.webp 640w, /img/puck-obra-3.webp 900w" sizes="(max-width:600px) 44vw, (max-width:1000px) 29vw, 364px" width="900" height="1200" loading="lazy" decoding="async" alt="Fotografía del encuentro de diagonales DET05 ya ejecutado, con su plancha de unión." loading="lazy"><span class="tech">Obra</span></div>
            </div>
          </div>
          <figcaption class="tech"><b>Hoja 04 / 05</b><span>Plano frente a obra</span></figcaption>
          ${d(3)}
        </figure>
        <figure class="pl-st pl-fin" data-i="4" id="et4">
          <div class="pl-del">
            <div class="ph" data-lb="/img/puck-obra-1.webp" data-t="La estructura entregada" data-d="${foto}"><img src="/img/puck-obra-1.webp" srcset="/img/puck-obra-1-640.webp 640w, /img/puck-obra-1.webp 1125w" sizes="(max-width:600px) 91vw, (max-width:1000px) 58vw, 444px" width="1125" height="1500" loading="lazy" decoding="async" alt="${esc(p.portada.alt)}" loading="lazy"><span class="tech">Estructura roja</span></div>
            <div class="nt">
              <dl>
                <div><dt class="tech">Estructura</dt><dd>Metálica, pintada de rojo</dd></div>
                <div><dt class="tech">Altura</dt><dd>${esc(dato("de alto"))}</dd></div>
                <div><dt class="tech">Acero</dt><dd>${esc(dato("de acero"))}</dd></div>
                <div><dt class="tech">Apoyo</dt><dd>Columnas y muros existentes</dd></div>
              </dl>
              <p class="aviso">${foto}</p>
            </div>
          </div>
          <figcaption class="tech"><b>Hoja 05 / 05</b><span>Entrega</span></figcaption>
          ${d(4)}
        </figure>
        <span class="pl-scan" aria-hidden="true"></span>
        ${si(p.estado, () => `<span class="pl-stamp tech" aria-hidden="true">${esc([p.estado, p.periodo?.etiqueta.toLowerCase()].filter(Boolean).join(" · "))}</span>`)}
      </div>
    </div>
  </div></div>`;
}
