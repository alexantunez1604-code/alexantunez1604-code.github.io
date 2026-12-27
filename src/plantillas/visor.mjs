/* Lienzo, controles y panel de datos del visor BIM */
export const visor = (f) => `<div class="bxs" id="bxs">
        <canvas id="bxc" aria-label="Visor 3D del modelo elegido: arrastra para girar, usa la rueda para acercar y toca un elemento para ver su ficha. Con teclado, las flechas giran y los signos más y menos acercan y alejan; los elementos se eligen en la pestaña Ficha" role="application" tabindex="0" inert></canvas>
        <div class="bxload" id="bxload" aria-live="polite">Cargando modelo</div>
        <div class="bxmodes" id="bxModes" role="group" aria-label="Vista del modelo">
          <button class="bxb" type="button" data-m="nat" aria-pressed="false">Natural</button>
          <button class="bxb" type="button" data-m="sis" aria-pressed="true">Sistemas</button>
          <button class="bxb" type="button" data-m="mat" aria-pressed="false">Material</button>
          <button class="bxb" type="button" data-m="niv" aria-pressed="false">Nivel</button>
          <button class="bxb" type="button" data-m="fase" aria-pressed="false" id="bxFase">Fase</button>
        </div>
        <div class="bxsel" id="bxsel" hidden>
          <span class="tech" id="bxsK"></span><b id="bxsT"></b>
          <span class="bxsa"><button class="bxb sm" type="button" id="bxsGo">Ver ficha</button><button class="bxb sm" type="button" id="bxsX" aria-label="Quitar selección">Quitar</button></span>
        </div>
        <div class="bxhud">
          <span class="tech bxhint" id="bxHint">Arrastra para girar · toca un elemento</span>
          <span class="bxhb"><button class="bxb" type="button" id="bxR" aria-pressed="true">Giro automático</button><button class="bxb" type="button" id="bxX">Reiniciar vista</button><button class="bxb" type="button" id="bxF" aria-pressed="false">Girar con un dedo</button></span>
        </div>
      </div>
      <div class="bxp">
        <div class="bxph"><span class="tech" id="bxK">${f.k}</span><h3 id="bxT">${f.t}</h3><p class="small" id="bxL">${f.l}</p></div>
        <div class="bxtabs" id="bxTabs" role="tablist" aria-label="Datos del modelo">
          <button class="bxtab" type="button" role="tab" id="bxt-mod" aria-controls="bxp-mod" data-t="mod" aria-selected="true">Modelo</button>
          <button class="bxtab" type="button" role="tab" id="bxt-fic" aria-controls="bxp-fic" data-t="fic" aria-selected="false">Ficha</button>
          <button class="bxtab" type="button" role="tab" id="bxt-met" aria-controls="bxp-met" data-t="met" aria-selected="false">Metrados</button>
          <button class="bxtab" type="button" role="tab" id="bxt-cal" aria-controls="bxp-cal" data-t="cal" aria-selected="false">Calidad</button>
          <button class="bxtab" type="button" role="tab" id="bxt-cor" aria-controls="bxp-cor" data-t="cor" aria-selected="false">Corte</button>
        </div>
        <div class="bxpn" id="bxp-mod" role="tabpanel" aria-labelledby="bxt-mod" data-t="mod">
          <dl class="bxd" id="bxD">${f.d.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>
          <h4 class="bxsub">Sistemas</h4><ul class="bxli" id="bxSys"></ul>
          <h4 class="bxsub">Niveles</h4><ul class="bxli" id="bxLvl"></ul>
          <div id="bxMatW" hidden><h4 class="bxsub">Materiales</h4><ul class="bxli static" id="bxMat"></ul></div>
          <div id="bxPhW" hidden><h4 class="bxsub">Fases</h4><ul class="bxli static" id="bxPh"></ul></div>
          <div id="bxEnW" hidden><h4 class="bxsub">Entorno</h4>
            <div class="bxex-k" id="bxEn" role="group" aria-label="Cuánto terreno se dibuja"><button class="bxb sm" type="button" data-e="corte" aria-pressed="true">Recortado</button><button class="bxb sm" type="button" data-e="todo" aria-pressed="false">Completo</button></div>
            <p class="small bxempty bxen-n">Recortado: el terreno, las losas y los muros exteriores llegan hasta el borde del edificio. Las medidas y cantidades son siempre las del modelo completo.</p></div>
          <h4 class="bxsub">Despiece</h4>
          <div class="bxex">
            <div class="bxex-k" role="group" aria-label="Criterio de despiece"><button class="bxb sm" type="button" data-k="lvl" aria-pressed="true">Por nivel</button><button class="bxb sm" type="button" data-k="sys" aria-pressed="false">Por sistema</button></div>
            <input type="range" id="bxEx" min="0" max="100" value="0" aria-label="Separar el modelo">
          </div>
        </div>
        <div class="bxpn" id="bxp-fic" role="tabpanel" aria-labelledby="bxt-fic" data-t="fic" hidden>
          <div class="bxbu" role="group" aria-label="Elegir un elemento">
            <label>Sistema<select id="bxBs"></select></label><label>Nivel<select id="bxBn"></select></label>
            <label class="w">Buscar por tipo, material o ID<input id="bxBq" type="search" autocomplete="off" spellcheck="false"></label>
            <label class="w"><span id="bxBc" aria-live="polite">Elementos</span><select id="bxBe" size="5" aria-label="Elementos del modelo: elige uno para ver su ficha"></select></label>
          </div>
          <div id="bxFic"><p class="small bxempty">Toca un elemento del modelo y aquí aparece su ficha: familia, tipo, nivel, material, fase, cantidades y propiedades del IFC.</p></div>
        </div>
        <div class="bxpn" id="bxp-met" role="tabpanel" aria-labelledby="bxt-met" data-t="met" hidden>
          <p class="small bxempty" id="bxMetN"></p>
          <div class="bxtw"><table class="bxtb" id="bxMet"></table></div>
        </div>
        <div class="bxpn" id="bxp-cal" role="tabpanel" aria-labelledby="bxt-cal" data-t="cal" hidden>
          <p class="small bxempty" id="bxCalN"></p>
          <div class="bxbars" id="bxCal"></div>
          <h4 class="bxsub">Composición por sistema</h4>
          <div class="bxbars" id="bxCmp"></div>
        </div>
        <div class="bxpn" id="bxp-cor" role="tabpanel" aria-labelledby="bxt-cor" data-t="cor" hidden>
          <div class="vsec" id="vsec" data-on="false">
            <div class="vsec-h"><span class="tech">Caja de corte</span><span class="small" id="vsOut">Apagado</span></div>
            <div class="ax" data-a="x"><label class="tech">Largo</label>
              <div class="dr"><i class="trk"><b></b></i><input type="range" min="0" max="1000" value="0" data-w="lo" aria-label="Largo, límite inicial"><input type="range" min="0" max="1000" value="1000" data-w="hi" aria-label="Largo, límite final"></div><output></output></div>
            <div class="ax" data-a="z"><label class="tech">Ancho</label>
              <div class="dr"><i class="trk"><b></b></i><input type="range" min="0" max="1000" value="0" data-w="lo" aria-label="Ancho, límite inicial"><input type="range" min="0" max="1000" value="1000" data-w="hi" aria-label="Ancho, límite final"></div><output></output></div>
            <div class="ax" data-a="y"><label class="tech">Altura</label>
              <div class="dr"><i class="trk"><b></b></i><input type="range" min="0" max="1000" value="0" data-w="lo" aria-label="Altura, límite inferior"><input type="range" min="0" max="1000" value="1000" data-w="hi" aria-label="Altura, límite superior"></div><output></output></div>
            <div class="pre">
              <button class="bxb sm" type="button" id="vSB" aria-pressed="false">Activar corte</button>
              <button class="bxb sm" data-p="planta" type="button">Planta</button>
              <button class="bxb sm" data-p="long" type="button">Corte longitudinal</button>
              <button class="bxb sm" data-p="trans" type="button">Corte transversal</button>
              <button class="bxb sm" data-p="full" type="button">Restablecer</button>
            </div>
          </div>
          <p class="small bxempty">Arrastra las flechas en el modelo, o usa las barras, para cortarlo en planta o en sección. La cara cortada se achura para leer el espesor de cada elemento.</p>
        </div>
      </div>`;
