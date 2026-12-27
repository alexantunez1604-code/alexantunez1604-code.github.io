/* Portada con el Módulo 3A en 3D. La imagen fija está desde el primer momento; el modelo la reemplaza cuando termina de cargar. */
import "../css/portada.css";
import { $, quieto as reduce } from "./comun.js";
export function portada3d(){
  var stage=$('h3stage');if(!stage)return;
  var cv=$('h3cv'),view=$('h3view'),rail=$('xrail'),knob=$('xknob'),fillEl=$('xfill'),lvEl=$('xlv'),barEl=$('xbar'),tip=$('h3tip'),ov=document.querySelector('.hx-ov'),H=null,v=0,giroB=$('h3giro'),lis=[],usada=false;

  /* sin WebGL, sin aceleración gráfica o con el ahorro de datos activo queda la imagen fija */
  function off(){stage.classList.add('off');if(barEl)barEl.hidden=true}
  if(!window.WebGL2RenderingContext||(navigator.connection&&navigator.connection.saveData)){off();return}

  /* barra vertical: arrastrarla hacia arriba abre el modelo */
  function setV(x,fromUser){
    x=x<0?0:x>1?1:x;v=x;
    knob.style.bottom='calc('+(x*100).toFixed(2)+'% - 8px)';fillEl.style.height=(x*100).toFixed(2)+'%';
    rail.setAttribute('aria-valuenow',Math.round(x*100));
    barEl.classList.toggle('open',x>.05);lvEl.inert=x<=.05;ov.classList.toggle('xo',x>.05);
    if(fromUser)usada=true;
    if(H)H.setExplode(x);
  }
  function fromY(y){var r=rail.getBoundingClientRect();return 1-(y-r.top)/r.height}
  var drag=false;
  rail.addEventListener('pointerdown',function(e){drag=true;rail.setPointerCapture(e.pointerId);barEl.classList.add('drag');setV(fromY(e.clientY),true);e.preventDefault()});
  rail.addEventListener('pointermove',function(e){if(drag)setV(fromY(e.clientY),true)});
  function endDrag(e){if(!drag)return;drag=false;barEl.classList.remove('drag');try{rail.releasePointerCapture(e.pointerId)}catch(x){}}
  rail.addEventListener('pointerup',endDrag);rail.addEventListener('pointercancel',endDrag);
  rail.addEventListener('keydown',function(e){
    var k=e.key,d=0;
    if(k==='ArrowUp'||k==='ArrowRight')d=.1;else if(k==='ArrowDown'||k==='ArrowLeft')d=-.1;else if(k==='PageUp')d=.3;else if(k==='PageDown')d=-.3;
    else if(k==='Home'){setV(0,true);e.preventDefault();return}else if(k==='End'){setV(1,true);e.preventDefault();return}
    if(d){setV(v+d,true);e.preventDefault()}
  });

  /* pausa del giro: la decisión se recuerda. Con movimiento reducido la maqueta empieza quieta y solo gira si se le pide */
  function quiere(){try{return localStorage.getItem('giro')!=='no'}catch(x){return true}}
  function rotulo(){giroB.textContent=H.auto()?'Pausar giro':'Girar la maqueta'}
  giroB.addEventListener('click',function(){H.auto(!H.auto());usada=true;try{localStorage.setItem('giro',H.auto()?'si':'no')}catch(x){}rotulo()});
  function mandos(){
    rotulo();giroB.hidden=false;cv.tabIndex=0;cv.setAttribute('role','application');
    cv.setAttribute('aria-label',cv.getAttribute('aria-label')+' Con teclado, las flechas la giran.');
  }
  cv.addEventListener('keydown',function(e){
    var g={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.08],ArrowDown:[0,.08]}[e.key];
    if(g&&H&&!e.ctrlKey&&!e.metaKey&&!e.altKey){H.girar(g[0],g[1]);usada=true;e.preventDefault()}
  });

  function start(){
    performance.mark('maqueta-pedida');
    import('../hero3d.js').then(function(m){return new Promise(function(r){setTimeout(function(){r(m)},0)})}).then(function(m){
      H=m.createHero({stage:view,canvas:cv,reduce:reduce,giro:quiere(),tip:tip,still:!!import.meta.env.VITE_DEBUG&&/[?&]snap/.test(location.search)});
      if(import.meta.env.VITE_DEBUG&&/[?&](snap|dbg)/.test(location.search))window.__h3=H;
      /* niveles en el margen de la barra, de abajo hacia arriba */
      lvEl.textContent='';
      H.levels.forEach(function(l,i){
        var li=document.createElement('li');
        li.innerHTML='<button type="button"><b>0'+(i+1)+'</b><em>'+l.t+'</em></button><small>'+l.s+'</small>';
        var b=li.firstChild;
        b.addEventListener('mouseenter',function(){if(v>.05)H.focus(i)});b.addEventListener('mouseleave',function(){H.focus(null)});
        b.addEventListener('focus',function(){if(v>.05)H.focus(i)});b.addEventListener('blur',function(){H.focus(null)});
        b.addEventListener('click',function(){if(v>.05)H.focus(i)});
        lvEl.appendChild(li);lis[i]=li;
      });
      H.on(function(s){
        if(s.focus!==undefined){lis.forEach(function(li,j){li.classList.toggle('f',s.focus===j);li.classList.toggle('dim',s.focus!==null&&s.focus!==j)});barEl.classList.toggle('foc',s.focus!==null)}
      });
      return H.load('/models/pumarrinri-modulo.glb');
    }).then(function(){
      H.render();stage.classList.add('on');mandos();   /* mismo encuadre que la imagen fija: el cambio no se nota */
      if(v>0)H.setExplode(v);else if(!reduce&&H.auto())setTimeout(muestra,1500);
    }).catch(function(e){console.warn('modelo 3D no disponible',e);off()});
  }
  /* una sola vez, si nadie tocó la barra: el modelo se abre un tercio y se cierra, para mostrar que se puede despiezar */
  function muestra(){
    var t0=performance.now(),D=3600;
    requestAnimationFrame(function paso(t){
      if(usada||!H.auto())return;var k=(t-t0)/D;if(k>=1){setV(0);return}
      setV(Math.max(0,.36*Math.sin(Math.PI*Math.max(0,k))));requestAnimationFrame(paso);
    });
  }
  view.addEventListener('pointerdown',function(){usada=true});
  /* la imagen fija es la misma vista; el 3D se prepara a la primera señal de interés, y así abrir la página no ocupa el procesador.
     Con el cursor basta moverlo sobre la portada; con el dedo hay que tocar la maqueta, arrastrarla de lado o usar la barra: quien pasa de largo desplazando la página no la carga */
  var pedida=false,pide=function(){if(!pedida){pedida=true;start()}};
  barEl.inert=false;barEl.classList.add('show');
  stage.closest('.hx').addEventListener('pointermove',function(e){if(e.pointerType==='mouse')pide()},{passive:true});
  var dedo=null;
  view.addEventListener('pointerdown',function(e){dedo=[e.clientX,e.clientY]});
  view.addEventListener('pointermove',function(e){if(dedo&&e.pointerType!=='mouse'){var x=Math.abs(e.clientX-dedo[0]);if(x>10&&x>Math.abs(e.clientY-dedo[1]))pide()}});
  view.addEventListener('pointercancel',function(){dedo=null});view.addEventListener('click',pide);barEl.addEventListener('pointerdown',pide);
  barEl.addEventListener('focusin',function(){usada=true;pide()});
  if(import.meta.env.VITE_DEBUG&&/[?&](snap|dbg)/.test(location.search))pide();
}
