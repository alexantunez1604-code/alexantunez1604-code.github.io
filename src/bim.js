import { createBimViewer, SYS, MG, lvlColor, F } from './bimviewer.js';
import REG from './bimreg.js';

/* Visor de modelos BIM: controles y panel de datos.
   Todo lo que muestra sale del archivo .bim de cada modelo (geometría + datos del IFC). La ficha básica, la imagen y el crédito
   los pone la página (src/js/bim-pagina.js) y existen aunque el visor no pueda iniciar. */
var $ = function (id) { return document.getElementById(id); };
var by = {}; REG.models.forEach(function (m) { by[m.slug] = m; });
var n0 = function (n) { return Number(n).toLocaleString('en-US'); };
var nf = function (n, d) { return Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); };
/* una sola política para ficha, metrados y materiales: d decimales como mínimo y los que hagan falta para tres cifras significativas.
   El archivo guarda cuatro (tools/bim/cantidades.py). max limita los decimales de lo que se mide sobre la malla, como la envolvente */
var DV = 3, DA = 2, DL = 2;
var cant = function (v, d, u, max) { v = Number(v); max = max || 9; for (; v > 0 && d < max && v * Math.pow(10, d) < 99.5; d++); return (v > 0 && !+v.toFixed(d) ? '< ' + nf(Math.pow(10, -d), d) : nf(v, d)) + (u ? ' ' + u : ''); };
function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); return n; }

export function initBim(o) {
  o = o || {};
  var reduce = !!o.reduce, b64 = !!o.b64, stage = $('bxs'), V = null, H = null, metBuilt = false, caja = $('bxv');
  var wide = window.matchMedia ? window.matchMedia('(min-width:901px)') : { matches: true };

  /* ---------- pestañas ---------- */
  function setTab(t) {
    document.querySelectorAll('#bxTabs .bxtab').forEach(function (b) { var si = b.dataset.t === t; b.setAttribute('aria-selected', si); b.tabIndex = si ? 0 : -1; });
    document.querySelectorAll('.bxpn').forEach(function (p) { p.hidden = p.dataset.t !== t; });
    if (t === 'met' && !metBuilt && H) buildMet();
  }
  document.querySelectorAll('#bxTabs .bxtab').forEach(function (b) { b.addEventListener('click', function () { setTab(b.dataset.t); }); });
  $('bxTabs').addEventListener('keydown', function (e) {
    var l = Array.from(this.children), i = l.indexOf(document.activeElement), j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: l.length - 1 }[e.key]; if (i < 0 || j == null) return;
    e.preventDefault(); var b = l[(j + l.length) % l.length]; setTab(b.dataset.t); b.focus();
  });

  /* ---------- elegir un elemento sin puntero ---------- */
  var bs = $('bxBs'), bn = $('bxBn'), bq = $('bxBq'), be = $('bxBe'), LISTA = [], botSys = {}, botLvl = {};
  function opcion(s, v, t) { var o = el('option', null, t); o.value = v; s.appendChild(o); }
  function armaLista() {
    LISTA = []; H.el.forEach(function (e, i) {
      if (!e[F.shown]) return; var l = H.lv[e[F.lvl]], ni = l && l.z != null ? l.n : 'sin nivel', id = str(e[F.tag]), ti = str(e[F.ft]) || SYS[H.sys[e[F.sys]]].l;
      LISTA.push({ i: i, s: H.sys[e[F.sys]], l: e[F.lvl], t: ti + ' · ' + ni + ' · ' + (id ? 'ID ' + id : 'n.º ' + (i + 1)), q: (ti + ' ' + ni + ' ' + id + ' ' + str(e[F.mat]) + ' ' + str(e[F.cls])).toLowerCase() });
    });
    LISTA.sort(function (a, b) { return a.t.localeCompare(b.t, 'es', { numeric: true }); });
    clear(bs); opcion(bs, '', 'Todos'); H.sys.forEach(function (k) { if (LISTA.some(function (x) { return x.s === k; })) opcion(bs, k, SYS[k].l); });
    clear(bn); opcion(bn, '', 'Todos'); H.lv.forEach(function (l, i) { if (LISTA.some(function (x) { return x.l === i; })) opcion(bn, i, l.z != null ? l.n : 'Sin nivel'); });
    bq.value = ''; filtra();
  }
  function filtra() {
    var q = bq.value.trim().toLowerCase(), v = LISTA.filter(function (x) { return (!bs.value || x.s === bs.value) && (!bn.value || x.l === +bn.value) && x.q.indexOf(q) >= 0; }), d = document.createDocumentFragment();
    v.forEach(function (x) { opcion(d, x.i, x.t); }); clear(be).appendChild(d); be.selectedIndex = -1; $('bxBc').textContent = n0(v.length) + (v.length === 1 ? ' elemento' : ' elementos');
  }
  /* la lista acompaña a lo que se toca en el modelo */
  function marcaLista(ei) {
    if (ei == null) { be.selectedIndex = -1; return; } be.value = ei; if (be.selectedIndex < 0) { bs.value = ''; bn.value = ''; bq.value = ''; filtra(); be.value = ei; }
  }
  [bs, bn].forEach(function (s) { s.addEventListener('change', filtra); }); bq.addEventListener('input', filtra);
  be.addEventListener('change', function () {
    if (be.selectedIndex < 0 || !H) return; var ei = +be.value, e = H.el[ei];
    if (!V.tiene(ei)) entorno(true);   /* está fuera del entorno recortado: se muestra el modelo completo */
    [botSys[H.sys[e[F.sys]]], botLvl[e[F.lvl]]].forEach(function (b) { if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); });
    V.select(ei);
  });

  /* ---------- ficha de elemento ---------- */
  function str(i) { return i == null || i < 0 ? '' : H.strs[i]; }
  function row(dl, k, v) { if (v == null || v === '') return; dl.appendChild(el('dt', null, k)); dl.appendChild(el('dd', null, v)); }
  function showSel(info) {
    var chip = $('bxsel'); marcaLista(info ? info.ei : null);
    if (!info) { chip.hidden = true; clear($('bxFic')).appendChild(el('p', 'small bxempty', 'Toca un elemento del modelo y aquí aparece su ficha: familia, tipo, nivel, material, fase, cantidades y propiedades del IFC.')); return; }
    var ei = info.ei, e = H.el[ei], ft = str(e[F.ft]) || 'Elemento', lvl = H.lv[e[F.lvl]], sys = SYS[H.sys[e[F.sys]]];
    $('bxsK').textContent = sys.l + ' · ' + (lvl && lvl.z != null ? lvl.n : 'sin nivel');
    $('bxsT').textContent = ft;
    chip.hidden = false;
    var box = clear($('bxFic'));
    box.appendChild(el('span', 'tech bxfk', sys.l + ' · ' + str(e[F.cls]).replace(/^Ifc/, 'Ifc')));
    box.appendChild(el('h4', 'bxft', ft));
    var dl = el('dl', 'bxd');
    row(dl, 'Nivel', lvl && lvl.z != null ? lvl.n : null);
    row(dl, 'Material', str(e[F.mat]) || 'Sin material');
    row(dl, 'Fase de creación', str(e[F.phase]));
    row(dl, 'Función', str(e[F.fun]));
    row(dl, 'Código de montaje', str(e[F.cod]));
    if (e[F.vol] != null) row(dl, 'Volumen', cant(e[F.vol], DV, 'm³'));
    if (e[F.area] != null) row(dl, 'Área', cant(e[F.area], DA, 'm²'));
    if (e[F.len] != null) row(dl, 'Longitud', cant(e[F.len], DL, 'm'));
    row(dl, 'Envolvente', [Math.max(info.dim.x, info.dim.z), Math.min(info.dim.x, info.dim.z), info.dim.y].map(function (v) { return cant(v, 2, '', 3); }).join(' × ') + ' m');
    row(dl, 'ID Revit', str(e[F.tag]));
    box.appendChild(dl);
    /* propiedades del IFC, agrupadas por conjunto */
    var groups = [], map = {}, p0 = e[F.p0], pn = e[F.pn];
    for (var i = p0; i < p0 + pn; i++) {
      var ps = str(H.pr[i * 3]), g = map[ps]; if (!g) { g = map[ps] = { n: ps, r: [] }; groups.push(g); }
      var pk = str(H.pr[i * 3 + 1]), pv = str(H.pr[i * 3 + 2]); g.r.push([pk, pk === 'Volumen' && pv === '0' && e[F.vol] != null ? cant(e[F.vol], DV) : pv]);
    }
    box.appendChild(el('h4', 'bxsub', 'Propiedades del IFC · ' + n0(pn) + (e[F.np] > pn ? ' de ' + n0(e[F.np]) : '')));
    box.appendChild(el('p', 'small bxempty bxen-n', (e[F.np] > pn ? 'Esta versión web muestra ' + n0(pn) + ' de las ' + n0(e[F.np]) + ' propiedades del elemento. ' : '') + 'Los números llevan hasta cuatro decimales: un 0 puede ser un valor menor.'));
    groups.forEach(function (g, gi) {
      var d = el('details', 'bxps'); if (gi < 2) d.open = true;
      var s = el('summary'); s.appendChild(el('span', null, g.n)); s.appendChild(el('i', null, String(g.r.length))); d.appendChild(s);
      var l = el('dl', 'bxd sm'); g.r.forEach(function (r) { l.appendChild(el('dt', null, r[0])); l.appendChild(el('dd', null, r[1])); }); d.appendChild(l); box.appendChild(d);
    });
    if (wide.matches) setTab('fic');
  }
  $('bxsGo').addEventListener('click', function (ev) { setTab('fic'); if (!ev.detail) { var h = $('bxFic').querySelector('.bxft'); h.tabIndex = -1; h.focus({ preventScroll: wide.matches === false }); } var p = document.querySelector('.bxp'); if (p && !wide.matches) p.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); });
  $('bxsX').addEventListener('click', function () { V.select(null); });
  var fr = $('bxF'); if (fr) fr.addEventListener('click', function () { var on = fr.getAttribute('aria-pressed') !== 'true'; fr.setAttribute('aria-pressed', on); $('bxs').classList.toggle('free', on); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('bxsel').hidden) V.select(null); });

  /* ---------- corte (section box) ---------- */
  var AXES = ['x', 'z', 'y'];
  function syncSec(st) {
    var sec = $('vsec'); sec.dataset.on = st.on; stage.classList.toggle('cuts', st.on);
    $('vSB').setAttribute('aria-pressed', st.on); $('vSB').textContent = st.on ? 'Apagar corte' : 'Activar corte'; $('vsOut').textContent = st.on ? 'Activo' : 'Apagado';
    $('bxHint').textContent = st.on ? 'arrastra las flechas para cortar' : 'arrastra para girar · toca un elemento';
    AXES.forEach(function (a) {
      var r = sec.querySelector('.ax[data-a="' + a + '"]'), ins = r.querySelectorAll('input'), f = st.f[a];
      ins[0].value = Math.round(f[0] * 1000); ins[1].value = Math.round(f[1] * 1000);
      r.querySelector('.trk b').style.cssText = '--a:' + (f[0] * 100) + '%;--b:' + (f[1] * 100) + '%';
      var off = a === 'y' ? st.off : 0;
      r.querySelector('output').textContent = nf(st.m[a][0] + off, 2).replace(/^-0\.00$/, '0.00') + ' – ' + nf(st.m[a][1] + off, 2) + ' m';
    });
  }
  function wireSec() {
    $('vSB').addEventListener('click', function () { V.sec.enable(!V.sec.isOn()); });
    document.querySelectorAll('#vsec .ax').forEach(function (r) {
      r.querySelectorAll('input').forEach(function (inp) { inp.addEventListener('input', function () { V.sec.set(r.dataset.a, inp.dataset.w, (+inp.value) / 1000); }); });
    });
    document.querySelectorAll('#vsec .pre [data-p]').forEach(function (b) { b.addEventListener('click', function () { if (!V.sec.isOn()) V.sec.enable(true); V.sec.preset(b.dataset.p); }); });
  }

  /* ---------- paneles del modelo cargado ---------- */
  function shownBy() {
    var c = {}; H.el.forEach(function (e) { if (e[F.shown]) { var k = H.sys[e[F.sys]]; c[k] = (c[k] || 0) + 1; } }); return c;
  }
  function toggleLi(ul, swatch, label, sub, count, on, handler, solo, guarda, clave) {
    var li = el('li'), b = el('button', 'bxlt', null); b.type = 'button'; b.setAttribute('aria-pressed', on);
    var sw = el('i', 'bxsw'); sw.style.background = swatch; b.appendChild(sw);
    var t = el('span', 'bxlb', label); if (sub) t.appendChild(el('small', null, ' ' + sub)); b.appendChild(t);
    b.appendChild(el('span', 'bxct', count)); b.addEventListener('click', function () { var v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); handler(v); });
    li.appendChild(b);
    if (solo) { var s = el('button', 'bxso', 'Solo'); s.type = 'button'; s.addEventListener('click', solo); li.appendChild(s); }
    if (guarda) guarda[clave] = b; ul.appendChild(li); return b;
  }
  function fillModel(m) {
    var st = H.st, dl = clear($('bxD')); botSys = {}; botLvl = {};
    row(dl, 'Origen', m.app + ' → ' + m.schema);
    row(dl, 'Elementos en el IFC', n0(st.n));
    row(dl, 'En el visor', n0(st.shown));
    row(dl, 'Tipos de elemento', n0(st.types));
    row(dl, 'Niveles', String(m.levels));
    row(dl, 'Peso del modelo', m.kb >= 1000 ? nf(m.kb / 1024, 1) + ' MB' : m.kb + ' KB');
    /* sistemas */
    var sb = shownBy(), ul = clear($('bxSys')), present = {}; H.cells.forEach(function (c) { present[H.sys[c.s]] = 1; });
    if (!present.ter) row(dl, 'Terreno', 'El IFC no trae terreno: el visor muestra una base neutra');
    H.sys.forEach(function (k) { if (!present[k] || k === 'ter') return; toggleLi(ul, SYS[k].c, SYS[k].l, null, n0(sb[k] || 0), true, function (on) { V.setSys(k, on); }, null, botSys, k); });
    /* niveles */
    var lu = clear($('bxLvl')), real = H.lv.length - 1;
    H.lv.forEach(function (l, i) {
      if (l.z == null || !l.c) return;
      var sub = (l.z >= 0 ? '+' : '−') + nf(Math.abs(l.z), 2) + ' m', chk;
      chk = toggleLi(lu, lvlColor(i, real), l.n, sub, n0(l.c), true, function (on) { V.setLevel(i, on); }, function () {
        V.onlyLevel(i); lu.querySelectorAll('.bxlt').forEach(function (b, k) { b.setAttribute('aria-pressed', b === chk); });
      }, botLvl, i);
    });
    var all = el('li'), ab = el('button', 'bxso wide', 'Mostrar todos los niveles'); ab.type = 'button';
    ab.addEventListener('click', function () { V.onlyLevel(null); lu.querySelectorAll('.bxlt').forEach(function (b) { b.setAttribute('aria-pressed', true); }); });
    all.appendChild(ab); lu.appendChild(all);
    /* materiales y fases (solo se ven en esas vistas) */
    var mg = {}, vols = {}; H.el.forEach(function (e) { var k = H.mg[e[F.mg]]; mg[k] = (mg[k] || 0) + 1; if (H.sys[e[F.sys]] !== 'ter' && e[F.vol] != null) vols[k] = (vols[k] || 0) + e[F.vol]; });
    var mu = clear($('bxMat')); H.mg.forEach(function (k) { if (!mg[k]) return; var li = el('li'), b = el('div', 'bxlt'); var sw = el('i', 'bxsw'); sw.style.background = MG[k].c; b.appendChild(sw); b.appendChild(el('span', 'bxlb', MG[k].l)); b.appendChild(el('span', 'bxct', n0(mg[k]) + (vols[k] != null ? ' · ' + cant(vols[k], DV, 'm³') : ''))); li.appendChild(b); mu.appendChild(li); });
    var ph = {}; H.el.forEach(function (e) { var k = e[F.phase] >= 0 ? str(e[F.phase]) : 'Sin fase'; ph[k] = (ph[k] || 0) + 1; });
    var pu = clear($('bxPh')), pc = { 'Nueva construcción': '#DDE1E3', 'Existente': '#E3A74B', 'Sin fase': '#4B555C' };
    Object.keys(ph).forEach(function (k) { var li = el('li'), b = el('div', 'bxlt'); var sw = el('i', 'bxsw'); sw.style.background = pc[k] || '#7A858D'; b.appendChild(sw); b.appendChild(el('span', 'bxlb', k)); b.appendChild(el('span', 'bxct', n0(ph[k]))); li.appendChild(b); pu.appendChild(li); });
    $('bxFase').hidden = !ph['Existente'];
  }
  function buildQuality(m) {
    var st = H.st, box = clear($('bxCal'));
    function bar(l, p) {
      var d = el('div'); d.appendChild(el('span', null, l)); var i = el('i'), b = el('b'); b.style.setProperty('--w', Math.max(0, Math.min(100, p)) + '%'); i.appendChild(b); d.appendChild(i);
      d.appendChild(el('span', null, nf(p, p === 100 || p === 0 ? 0 : 1) + ' %')); box.appendChild(d);
    }
    bar('Con nivel', st.pLvl); bar('Con tipo definido', st.pType); bar('Con material nombrado', st.pMat); bar('Con fase de obra', st.pPhase); bar('Con cantidades', st.pQty);
    var d = el('div', 'bxavg'); d.appendChild(el('span', null, 'Propiedades por elemento')); d.appendChild(el('b', null, nf(st.props, 1))); d.appendChild(el('small', null, 'máximo ' + n0(st.propsMax))); box.appendChild(d);
    var note = 'Medido sobre los ' + n0(st.n) + ' elementos del IFC, tal como salió de Revit. «Cantidades» cuenta los elementos con volumen, área o longitud.';
    if (st.props < 10) note += ' Esta exportación (' + m.schema + ') trae pocas propiedades por elemento; sirve como modelo de diseño, no como modelo de información.';
    $('bxCalN').textContent = note;
    var cb = clear($('bxCmp')), sb = shownBy(), mx = 0; H.sys.forEach(function (k) { if (sb[k] > mx) mx = sb[k]; });
    H.sys.forEach(function (k) {
      if (!sb[k]) return; var d2 = el('div'); d2.appendChild(el('span', null, SYS[k].l)); var i = el('i'), b = el('b'); b.style.setProperty('--w', (sb[k] / mx * 100) + '%'); b.style.background = SYS[k].c; i.appendChild(b); d2.appendChild(i); d2.appendChild(el('span', null, n0(sb[k]))); cb.appendChild(d2);
    });
  }
  function buildMet() {
    metBuilt = true; var T = clear($('bxMet')), tot = 0;
    var th = el('thead'), tr = el('tr'); ['Tipo', 'Cant.', 'm³', 'm²', 'ml'].forEach(function (h, i) { tr.appendChild(el('th', i ? 'n' : null, h)); }); th.appendChild(tr); T.appendChild(th);
    var tb = el('tbody'); T.appendChild(tb);
    /* las sumas vienen hechas con los valores completos del IFC; «·» queda solo para el tipo que no trae la medida */
    var hay = {}; H.el.forEach(function (e) { var h = hay[e[F.sys] + '|' + e[F.ft]] || (hay[e[F.sys] + '|' + e[F.ft]] = {}); [F.vol, F.area, F.len].forEach(function (f) { if (e[f] != null) h[f] = true; }); });
    var fila = function (r) {
      var t = el('tr'), h = hay[r[0] + '|' + r[1]] || {}; t.appendChild(el('td', 'bxtt', H.strs[r[1]])); t.appendChild(el('td', 'n', n0(r[2])));
      [[3, F.vol, DV], [4, F.area, DA], [5, F.len, DL]].forEach(function (c) { t.appendChild(el('td', 'n', h[c[1]] ? cant(r[c[0]], c[2]) : '·')); });
      return t;
    };
    H.sys.forEach(function (k, si) {
      if (k === 'ter') return;
      var rows = H.sched.filter(function (r) { return r[0] === si; }); if (!rows.length) return;
      var sw = el('tr', 'bxgh'), td = el('td'); td.colSpan = 5; td.appendChild(el('i', 'bxsw')).style.background = SYS[k].c; td.appendChild(el('span', null, SYS[k].l)); td.appendChild(el('small', null, n0(rows.reduce(function (a, r) { return a + r[2]; }, 0)) + ' elementos')); sw.appendChild(td); tb.appendChild(sw);
      rows.forEach(function (r, i) { tot += r[2]; });
      rows.slice(0, 10).forEach(function (r) { tb.appendChild(fila(r)); });
      if (rows.length > 10) {
        var resto = rows.slice(10), otras = null, more = el('tr', 'bxmore'), c = el('td'), b = el('button', 'bxmas'), di = '+ ' + resto.length + (resto.length === 1 ? ' tipo más, con ' : ' tipos más, con ') + n0(resto.reduce(function (a, r) { return a + r[2]; }, 0)) + ' elementos';
        c.colSpan = 5; b.type = 'button'; b.textContent = di; b.setAttribute('aria-expanded', false); c.appendChild(b); more.appendChild(c); tb.appendChild(more);
        b.addEventListener('click', function () {
          var ver = b.getAttribute('aria-expanded') !== 'true'; if (!otras) otras = resto.map(function (r) { return tb.insertBefore(fila(r), more); });
          otras.forEach(function (t) { t.hidden = !ver; }); b.setAttribute('aria-expanded', ver); b.textContent = ver ? 'Mostrar solo los diez primeros' : di;
        });
      }
    });
    $('bxMetN').textContent = 'Cuadro de metrados que sale del propio modelo: cantidad, volumen, área y longitud por tipo, agrupados por sistema. Cantidades tal como salen de Revit en el IFC; «·» indica que el tipo no trae esa medida. Total: ' + n0(tot) + ' elementos (terreno aparte).';
  }

  /* ---------- carga de un modelo ---------- */
  /* turno: cada elección tiene el suyo, y solo la vigente puede escribir en la página. listo: el modelo que está de verdad en el visor */
  var loader = $('bxload'), turno = 0, listo = null, espera = false;
  function ocupado(on) { espera = on; caja.toggleAttribute('data-cargando', on); $('bxc').inert = on; loader.classList.toggle('off', !on); }
  function aplica(m, h, mode, mismo) {
    H = h; metBuilt = false; fillModel(m); buildQuality(m); if (!mismo) armaLista(); clear($('bxMet')); $('bxMetN').textContent = '';
    V.setMode(mode); setModeBtn(mode); $('bxEx').value = 0; setExK('lvl');
    V.sec.enable(false); syncSec(V.sec.state()); showSel(null);
    $('bxR').setAttribute('aria-pressed', V.isAuto());
    $('bxEnW').hidden = !V.recortado() && !V.esCompleto(); document.querySelectorAll('#bxEn .bxb').forEach(function (b) { b.setAttribute('aria-pressed', (b.dataset.e === 'todo') === V.esCompleto()); });
  }
  function entorno(todo) { if (espera || !listo || V.esCompleto() === todo) return; var t = document.querySelector('#bxTabs [aria-selected="true"]').dataset.t, m = V.getMode(); aplica(by[listo], V.completo(todo), m, true); if (t === 'met') buildMet(); }
  document.querySelectorAll('#bxEn .bxb').forEach(function (b) { b.addEventListener('click', function () { entorno(b.dataset.e === 'todo'); }); });
  /* true: abierto · false: falló · null: se eligió otro modelo mientras tanto */
  function open(slug) {
    var m = by[slug]; if (!m || !V) return Promise.resolve(false);
    if (listo === slug && !espera) return Promise.resolve(true);
    var yo = ++turno; listo = null; H = null; setTab('mod'); V.select(null);
    loader.textContent = 'Cargando ' + m.title; ocupado(true);
    return V.load('/models/m-' + slug + '.bim', { b64: b64 }).then(function (h) {
      if (yo !== turno || !h) return null;
      listo = slug; aplica(m, h, 'sis'); setTab('mod'); ocupado(false); return true;
    }).catch(function (e) { if (yo !== turno) return null; console.warn('modelo no disponible:', e.message); listo = null; H = null; setTab('mod'); ocupado(false); return false; });
  }
  function setModeBtn(m) {
    document.querySelectorAll('#bxModes .bxb').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.m === m); });
    $('bxMatW').hidden = m !== 'mat'; $('bxPhW').hidden = m !== 'fase';
  }
  var exK = 'lvl';
  function setExK(k) { exK = k; document.querySelectorAll('.bxex-k .bxb').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === k); }); }

  /* ---------- arranque ---------- */
  V = createBimViewer({
    stage: stage, canvas: $('bxc'), reduce: reduce, keepBuffer: !!o.keepBuffer,
    onInteract: function () { $('bxR').setAttribute('aria-pressed', 'false'); },
    onSelect: showSel, onSection: syncSec, onExplodeReset: function () { $('bxEx').value = 0; }
  });
  document.querySelectorAll('#bxModes .bxb').forEach(function (b) { b.addEventListener('click', function () { V.setMode(b.dataset.m); setModeBtn(b.dataset.m); }); });
  document.querySelectorAll('.bxex-k .bxb').forEach(function (b) { b.addEventListener('click', function () { setExK(b.dataset.k); V.explode(exK, (+$('bxEx').value) / 100); }); });
  $('bxEx').addEventListener('input', function () { V.explode(exK, (+this.value) / 100); });
  $('bxR').addEventListener('click', function () { var on = !V.isAuto(); V.auto(on); $('bxR').setAttribute('aria-pressed', on); });
  $('bxX').addEventListener('click', function () { V.reset(); });
  wireSec();
  return { open: open, V: V, setMode: function (m) { V.setMode(m); setModeBtn(m); } };
}
