/* Método: un proyecto, cinco etapas (La Huaraca). Se usa en el inicio y en la ficha del proyecto. */
export const metodo = () => `<div class="etp" id="etp"><div class="etp-f">
    <div class="pl">
      <aside class="pl-cj" aria-label="El encargo">
        <div class="cj-r cj-top">
          <span class="tech eb">Un proyecto, cinco etapas</span>
          <h2>Estructura metálica del <span style="white-space:nowrap">patio-teatro</span> La Huaraca</h2>
          <p class="where tech">Escuela de Teatro Puckllay · Lomas de Carabayllo, Lima Norte</p>
        </div>
        <div class="cj-r cj-fig" role="group" aria-label="Cifras de la obra">
          <p class="fg"><b><span data-c="12">12</span><small>m</small></b><span class="u tech">de alto</span></p>
          <p class="fg"><b><span data-c="3">3</span><small>t</small></b><span class="u tech">de acero</span></p>
          <p class="fg"><b><span data-c="1.5" data-d="1">1.5</span><small>meses</small></b><span class="u tech">del encargo al montaje</span></p>
        </div>
        <p class="cj-r en">Cubrir todo el patio-teatro, como primera etapa para techarlo después. Estructura nueva, anclada sobre las columnas y los muros existentes.</p>
        <p class="cj-r ro"><b class="tech">Mi rol</b>Diseño, modelado, documentación, coordinación y supervisión de la ejecución.</p>
        <ol class="cj-r pl-ix" id="etNav" aria-label="Etapas del proyecto">
          <li data-i="0" class="on"><button type="button" data-i="0" aria-pressed="true"><span class="n tech">01</span><span class="t">Pensar</span></button><div class="d"><p>Boceto a escala 1:100 de la estructura y sus nudos.</p></div></li>
          <li data-i="1"><button type="button" data-i="1" aria-pressed="false"><span class="n tech">02</span><span class="t">Modelar</span></button><div class="d"><p>Modelo BIM de la estructura en su entorno, base de las láminas.</p></div></li>
          <li data-i="2"><button type="button" data-i="2" aria-pressed="false"><span class="n tech">03</span><span class="t">Documentar</span></button><div class="d"><p>Láminas a escala 1:50: cerchas, correas y detalles DET01 a DET06.</p></div></li>
          <li data-i="3"><button type="button" data-i="3" aria-pressed="false"><span class="n tech">04</span><span class="t">Comprobar en obra</span></button><div class="d"><p>Cada encuentro construido, contrastado con su detalle.</p></div></li>
          <li data-i="4"><button type="button" data-i="4" aria-pressed="false"><span class="n tech">05</span><span class="t">Entrega</span></button><div class="d"><p>La estructura roja, montada sobre las columnas y los muros existentes.</p></div></li>
        </ol>
        <button type="button" class="cj-r pl-more tech" id="etMore" aria-expanded="false" aria-controls="etFicha"><i aria-hidden="true"></i><span>Ficha completa</span></button>
        <div class="pl-fi" id="etFicha" role="region" aria-label="Ficha completa" aria-hidden="true">
          <button type="button" class="pl-x tech" id="etClose" tabindex="-1">Cerrar</button>
          <dl>
            <div><dt class="tech">Encargo</dt><dd>La escuela necesitaba una estructura que cubriera todo La Huaraca, su patio-teatro: primera etapa para techarlo después y ampliar la asistencia. Ya existían columnas y muros perimetrales de concreto y ladrillo, sobre los que se anclaron las nuevas estructuras metálicas.</dd></div>
            <div><dt class="tech">Escuela</dt><dd>Formación artística y humana de niñez y juventud en contextos comunitarios, en Lomas de Carabayllo, Lima Norte</dd></div>
            <div><dt class="tech">Alcance</dt><dd>Estructura metálica de 3 toneladas de acero, ejecutada en febrero de 2023. La cubierta es un proyecto aparte, a cargo de la administración de Puckllay</dd></div>
            <div><dt class="tech">Plazo y recursos</dt><dd>Un mes y medio del encargo al montaje. Presupuesto limitado, con apoyo financiero del Ministerio de Cultura</dd></div>
            <div><dt class="tech">Equipo</dt><dd>AOZ Arquitectos, coordinado con un equipo independiente privado</dd></div>
          </dl>
        </div>
      </aside>
      <div class="pl-draw" id="etView">
        <i class="cr tl" aria-hidden="true"></i><i class="cr tr" aria-hidden="true"></i><i class="cr bl" aria-hidden="true"></i><i class="cr br" aria-hidden="true"></i>
        <figure class="pl-st" data-i="0" id="et0">
          <div class="pl-im"><img src="/img/puck-boceto.webp" srcset="/img/puck-boceto-640.webp 640w, /img/puck-boceto-1200.webp 1200w, /img/puck-boceto.webp 1700w" sizes="(max-width:600px) 67vw, (max-width:1000px) 31vw, 578px" width="1700" height="1752" decoding="async" alt="Boceto a mano, a escala 1:100, de la estructura de la cobertura y sus nudos." data-lb="/img/puck-boceto.webp" data-t="Boceto, escala 1:100" data-d="Del cuaderno: la forma de la cobertura y cómo se encuentran sus piezas."></div>
          <figcaption class="tech"><b>Hoja 01 / 05</b><span>Boceto · escala 1:100</span></figcaption>
          <p class="pl-d">Boceto a escala 1:100 de la estructura y sus nudos.</p>
        </figure>
        <figure class="pl-st" data-i="1" id="et1">
          <div class="pl-im"><img src="/img/puck-modelo.webp" srcset="/img/puck-modelo-640.webp 640w, /img/puck-modelo-1200.webp 1200w, /img/puck-modelo.webp 2600w" sizes="(max-width:600px) 91vw, (max-width:1000px) 31vw, 765px" width="2600" height="1932" decoding="async" alt="Vista isométrica del modelo BIM de la estructura metálica dentro de su entorno, con los detalles DET01 a DET06 marcados." data-lb="/img/puck-modelo.webp" data-t="Modelo BIM en isométrica" data-d="La estructura en su entorno, con los seis encuentros marcados (DET01 a DET06)." loading="lazy"></div>
          <figcaption class="tech"><b>Hoja 02 / 05</b><span>Modelo BIM · isométrica</span></figcaption>
          <p class="pl-d">Modelo BIM de la estructura en su entorno, base de las láminas.</p>
        </figure>
        <figure class="pl-st" data-i="2" id="et2">
          <div class="pl-im"><img src="/img/puck-lamina-a05.webp" srcset="/img/puck-lamina-a05-640.webp 640w, /img/puck-lamina-a05-1200.webp 1200w, /img/puck-lamina-a05.webp 2600w" sizes="(max-width:600px) 88vw, (max-width:1000px) 31vw, 765px" width="2600" height="2023" decoding="async" alt="Lámina A05, cerchas transversales: correas, cercha tipo y tres detalles de encuentros, a escala 1:50." data-lb="/img/puck-lamina-a05.webp" data-t="Lámina A05 · Cerchas transversales" data-d="Escala 1:50, con los detalles DET01 a DET03 de los encuentros." loading="lazy"></div>
          <figcaption class="tech"><b>Hoja 03 / 05</b><span>Lámina A05 · escala 1:50</span></figcaption>
          <p class="pl-d">Láminas a escala 1:50: cerchas, correas y detalles DET01 a DET06.</p>
        </figure>
        <figure class="pl-st pl-cmp" data-i="3" id="et3">
          <div class="pl-pairs">
            <div class="pr">
              <div class="pp" data-lb="/img/puck-det03.webp" data-t="DET03 · Encuentro de diagonales" data-d="Detalle de la lámina A05."><img src="/img/puck-det03.webp" srcset="/img/puck-det03-640.webp 640w, /img/puck-det03.webp 1080w" sizes="(max-width:600px) 43vw, (max-width:1000px) 13vw, 283px" width="1080" height="1100" decoding="async" alt="Detalle DET03 del plano: encuentro de diagonales." loading="lazy"><span class="tech">Plano · DET03</span></div>
              <div class="pp" data-lb="/img/puck-obra-2.webp" data-t="El mismo encuentro, en obra" data-d="Foto del encuentro DET03 ya ejecutado."><img src="/img/puck-obra-2.webp" srcset="/img/puck-obra-2-640.webp 640w, /img/puck-obra-2.webp 900w" sizes="(max-width:600px) 44vw, (max-width:1000px) 29vw, 364px" width="900" height="1200" decoding="async" alt="Fotografía del encuentro de diagonales DET03 ya ejecutado, en acero pintado de rojo." loading="lazy"><span class="tech">Obra</span></div>
            </div>
            <div class="pr">
              <div class="pp" data-lb="/img/puck-det05.webp" data-t="DET05 · Encuentro de diagonales" data-d="Detalle de la lámina A06."><img src="/img/puck-det05.webp" srcset="/img/puck-det05-640.webp 640w, /img/puck-det05.webp 1100w" sizes="(max-width:600px) 44vw, (max-width:1000px) 13vw, 358px" width="1100" height="885" decoding="async" alt="Detalle DET05 del plano: encuentro de diagonales." loading="lazy"><span class="tech">Plano · DET05</span></div>
              <div class="pp" data-lb="/img/puck-obra-3.webp" data-t="El mismo encuentro, en obra" data-d="Foto del encuentro DET05 ya ejecutado."><img src="/img/puck-obra-3.webp" srcset="/img/puck-obra-3-640.webp 640w, /img/puck-obra-3.webp 900w" sizes="(max-width:600px) 44vw, (max-width:1000px) 29vw, 364px" width="900" height="1200" decoding="async" alt="Fotografía del encuentro de diagonales DET05 ya ejecutado, con su plancha de unión." loading="lazy"><span class="tech">Obra</span></div>
            </div>
          </div>
          <figcaption class="tech"><b>Hoja 04 / 05</b><span>Plano frente a obra</span></figcaption>
          <p class="pl-d">Cada encuentro construido, contrastado con su detalle.</p>
        </figure>
        <figure class="pl-st pl-fin" data-i="4" id="et4">
          <div class="pl-del">
            <div class="ph" data-lb="/img/puck-obra-1.webp" data-t="La estructura entregada" data-d="Solo la estructura roja corresponde a este proyecto."><img src="/img/puck-obra-1.webp" srcset="/img/puck-obra-1-640.webp 640w, /img/puck-obra-1.webp 1125w" sizes="(max-width:600px) 91vw, (max-width:1000px) 58vw, 444px" width="1125" height="1500" decoding="async" alt="Estructura metálica pintada de rojo vista desde abajo, montada sobre el muro de ladrillo de la escuela." loading="lazy"><span class="tech">Estructura roja</span></div>
            <div class="nt">
              <dl>
                <div><dt class="tech">Estructura</dt><dd>Metálica, pintada de rojo</dd></div>
                <div><dt class="tech">Altura</dt><dd>12 m</dd></div>
                <div><dt class="tech">Acero</dt><dd>3 t</dd></div>
                <div><dt class="tech">Apoyo</dt><dd>Columnas y muros existentes</dd></div>
              </dl>
              <p class="aviso">Solo la estructura roja corresponde a este proyecto.</p>
            </div>
          </div>
          <figcaption class="tech"><b>Hoja 05 / 05</b><span>Entrega</span></figcaption>
          <p class="pl-d">La estructura roja, montada sobre las columnas y los muros existentes.</p>
        </figure>
        <span class="pl-scan" aria-hidden="true"></span>
        <span class="pl-stamp tech" aria-hidden="true">Ejecutada · febrero de 2023</span>
      </div>
    </div>
  </div></div>`;
