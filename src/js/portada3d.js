/* Portada con el Módulo 3A en 3D. La imagen fija está desde el primer momento; el modelo la reemplaza cuando termina de cargar. */
import "../css/portada.css";
import { $, quieto as reduce } from "./comun.js";
export function portada3d(){
  var stage=$('h3stage');if(!stage)return;
  var cv=$('h3cv'),view=$('h3view'),rail=$('xrail'),knob=$('xknob'),fillEl=$('xfill'),lvEl=$('xlv'),barEl=$('xbar'),tip=$('h3tip'),ov=document.querySelector('.hx-ov'),H=null,v=0,lis=[],usada=false;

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

  function start(){
    import('../hero3d.js').then(function(m){return new Promise(function(r){setTimeout(function(){r(m)},0)})}).then(function(m){
      H=m.createHero({stage:view,canvas:cv,reduce:reduce,tip:tip,still:!!import.meta.env.VITE_DEBUG&&/[?&]snap/.test(location.search)});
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
      H.render();stage.classList.add('on');   /* mismo encuadre que la imagen fija: el cambio no se nota */
      if(v>0)H.setExplode(v);else if(!reduce)setTimeout(muestra,1500);
    }).catch(function(e){console.warn('modelo 3D no disponible',e);off()});
  }
  /* una sola vez, si nadie tocó la barra: el modelo se abre un tercio y se cierra, para mostrar que se puede despiezar */
  function muestra(){
    var t0=performance.now(),D=3600;
    requestAnimationFrame(function paso(t){
      if(usada)return;var k=(t-t0)/D;if(k>=1){setV(0);return}
      setV(Math.max(0,.36*Math.sin(Math.PI*Math.max(0,k))));requestAnimationFrame(paso);
    });
  }
  view.addEventListener('pointerdown',function(){usada=true});
  /* la imagen fija es la misma vista; el 3D se prepara a la primera señal de interés, y así abrir la página no ocupa el procesador.
     Con el cursor basta moverlo sobre la portada; con el dedo hay que tocar la maqueta o la barra, para no estorbar a quien solo desplaza */
  var pedida=false,pide=function(){if(!pedida){pedida=true;start()}};
  barEl.inert=false;barEl.classList.add('show');
  stage.closest('.hx').addEventListener('pointermove',function(e){if(e.pointerType==='mouse')pide()},{passive:true});
  view.addEventListener('pointerdown',pide);barEl.addEventListener('pointerdown',pide);
  barEl.addEventListener('focusin',function(){usada=true;pide()});
  if(import.meta.env.VITE_DEBUG&&/[?&](snap|dbg)/.test(location.search))pide();
}
