/* Pruebas del sitio compilado en un navegador real. Uso: npx vite build && node tools/pruebas/sitio.mjs [grupo...]
   Grupos: rutas, navegacion, archivo, bim, metodo, graficos, contacto, anchos. Los grupos corren en paralelo, de tres en tres. */
import fs from "node:fs";
import path from "node:path";
import { serve, open, sleep } from "./navegador.mjs";
import { ANCLAS } from "../../contenido/sitio.mjs";
const DIST = path.resolve(import.meta.dirname, "../../dist"), srv = await serve(DIST), U = srv.url.slice(0, -1);
const paginas = fs.readdirSync(DIST, { recursive: true }).map((f) => f.replace(/\\/g, "/")).filter((f) => f.endsWith("index.html")).map((f) => "/" + f.replace("index.html", ""));
const R = [], ok = (g, n, c, d = "") => R.push([g, n, !!c, d]);
const ir = async (p, r, t = 700) => { p.errs.length = 0; await p.send("Page.navigate", { url: "about:blank" }); await p.send("Page.navigate", { url: U + r }); await sleep(t); };
const tecla = async (p, key, code = key, vk = 0, mod = 0) => { for (const type of ["keyDown", "keyUp"]) await p.send("Input.dispatchKeyEvent", { type, key, code, windowsVirtualKeyCode: vk, modifiers: mod, ...(key === "Enter" && type === "keyDown" ? { text: "\r" } : {}) }); };
const espera = async (p, e, ms = 15000) => { const t = Date.now(); let v; while (Date.now() - t < ms) { v = await p.ev(e); if (v && !String(v).startsWith("ERR")) return v; await sleep(150); } return false; };

const G = {
  async rutas() {
    const mal = [], hash = [];
    const html = Object.fromEntries(paginas.map((r) => [r, fs.readFileSync(path.join(DIST, r, "index.html"), "utf8")])); html["/404.html"] = fs.readFileSync(path.join(DIST, "404.html"), "utf8");
    for (const [r, h] of Object.entries(html)) for (const m of h.matchAll(/(?:href|src|data-lb)="(\/[^"]*)"/g)) {
      const [p, a] = m[1].split("#"), u = p.split("?")[0], f = path.join(DIST, u.endsWith("/") ? u + "index.html" : u);
      if (!fs.existsSync(f)) mal.push(r + " → " + m[1]); else if (a && !fs.readFileSync(f, "utf8").includes(`id="${a}"`)) hash.push(r + " → " + m[1]);
    }
    ok("rutas", `${paginas.length} páginas compiladas`, paginas.length === 26, paginas.length); ok("rutas", "sin enlaces ni recursos rotos", !mal.length, mal.slice(0, 5).join("; ")); ok("rutas", "sin destinos internos inexistentes", !hash.length, hash.slice(0, 5).join("; "));
    const uno = Object.entries(html).filter(([, h]) => (h.match(/<h1\b/g) || []).length !== 1).map((x) => x[0]); ok("rutas", "un solo h1 por página", !uno.length, uno.join(" "));
    const tit = Object.values(html).map((h) => h.match(/<title>(.*?)</)[1]); ok("rutas", "títulos únicos", new Set(tit).size === tit.length);
    const map = fs.readFileSync(path.join(DIST, "sitemap.xml"), "utf8"); ok("rutas", "sitemap completo", (map.match(/<loc>/g) || []).length === paginas.length);
    const p = await open(), err = []; for (const r of paginas) { await ir(p, r, 350); if (await p.ev("document.querySelector('main')===null")) err.push(r + " sin main"); if (p.errs.length) err.push(r + ": " + p.errs[0].slice(0, 120)); }
    ok("rutas", "cada página abre directamente y sin errores de consola", !err.length, err.join("; "));
    await ir(p, "/no-existe/"); ok("rutas", "404 propio con salida al archivo", await p.ev("document.querySelector('h1').textContent==='Esta página no existe'&&!!document.querySelector('a[href=\"/archivo/\"]')")); await p.close();
  },
  async navegacion() {
    const p = await open({ W: 390, H: 844 });
    for (const [a, d] of Object.entries(ANCLAS)) { await ir(p, "/#" + a, 300); const aqui = "location.pathname+location.search+location.hash"; await espera(p, `${aqui}===${JSON.stringify(d)}`, 5000); const u = await p.ev(aqui); ok("navegacion", `#${a} → ${d}`, u === d, u); }
    await ir(p, "/#contacto"); ok("navegacion", "#contacto se conserva en el inicio", await p.ev("location.pathname==='/'&&Math.abs(document.getElementById('contacto').getBoundingClientRect().top)<innerHeight"));
    await ir(p, "/"); await p.ev("document.querySelector('.men').click()"); await sleep(300);
    ok("navegacion", "menú de celular: cuatro destinos a la vista", await p.ev("[...document.querySelectorAll('.nav a')].filter(a=>{const r=a.getBoundingClientRect();return r.height>=44&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&getComputedStyle(a.closest('.menu')).visibility==='visible'}).length===4&&document.activeElement.closest('.nav')!==null&&document.querySelector('main').inert"));
    await tecla(p, "Escape", "Escape", 27); await sleep(250); ok("navegacion", "Escape lo cierra y devuelve el foco", await p.ev("!document.querySelector('.menu').classList.contains('on')&&document.activeElement.classList.contains('men')&&!document.querySelector('main').inert"));
    await p.size(1440, 900); await ir(p, "/"); await tecla(p, "Tab", "Tab", 9); ok("navegacion", "primer tabulador: ir al contenido", await p.ev("document.activeElement.classList.contains('saltar')"));
    ok("navegacion", "una sola barra de navegación principal", await p.ev("document.querySelectorAll('nav[aria-label=Principal]').length===1"));
    await ir(p, "/proyectos/las-lagunas/"); await p.ev("document.querySelector('.gal .ft-b').focus()"); await tecla(p, "Enter", "Enter", 13); await sleep(300);
    ok("navegacion", "la imagen se amplía con el teclado", await p.ev("!document.getElementById('lb').hidden&&document.activeElement.id==='lbX'&&document.getElementById('lbT').textContent.length>3")); await tecla(p, "Escape", "Escape", 27); ok("navegacion", "Escape la cierra y devuelve el foco", await p.ev("document.getElementById('lb').hidden&&document.activeElement.classList.contains('ft-b')"));
    await p.send("Emulation.setScriptExecutionDisabled", { value: true }); await ir(p, "/archivo/"); await p.send("Emulation.setScriptExecutionDisabled", { value: false });
    ok("navegacion", "sin JavaScript quedan los 20 registros y el menú", await p.ev("document.querySelectorAll('.ar a').length===20&&getComputedStyle(document.querySelector('.nav')).display!=='none'&&getComputedStyle(document.querySelector('.fil')).display==='none'")); await p.close();
  },
  async archivo() {
    const p = await open(), n = "[...document.querySelectorAll('.ar')].filter(x=>!x.hidden).length", res = "document.getElementById('res').textContent";
    await ir(p, "/archivo/"); ok("archivo", "20 registros al abrir", (await p.ev(n)) === 20);
    const c = await p.ev("[...document.querySelectorAll('[data-d]')].slice(1).map(b=>{b.click();return [b.dataset.d,+b.querySelector('i').textContent,[...document.querySelectorAll('.ar')].filter(x=>!x.hidden).length]})"); ok("archivo", "cada disciplina muestra lo que anuncia su contador", c.length === 8 && c.every((x) => x[1] === x[2]), JSON.stringify(c));
    ok("archivo", "el filtro queda en la dirección", await p.ev("location.search==='?disciplina=docencia'")); await p.ev("history.back()"); await sleep(250); ok("archivo", "Atrás recupera el filtro anterior", await p.ev("location.search==='?disciplina=investigacion'&&document.querySelector('[data-d=investigacion]').getAttribute('aria-pressed')==='true'"));
    await ir(p, "/archivo/?disciplina=bim&naturaleza=proyecto-propio&orden=nombre"); ok("archivo", "filtros combinados desde un enlace directo", (await p.ev(n)) === 4 && (await p.ev("document.querySelector('.ar:not([hidden]) b').textContent")) === "Casa H", await p.ev(res));
    await ir(p, "/archivo/?q=petroleo"); ok("archivo", "estado vacío con salida", await p.ev("!document.getElementById('vac').hidden&&document.getElementById('arch').hidden")); await p.ev("document.getElementById('limpiar2').click()"); ok("archivo", "quitar filtros devuelve los 20", (await p.ev(n)) === 20 && (await p.ev("location.search")) === "");
    await ir(p, "/archivo/?q=CÁTEDRA"); ok("archivo", "la búsqueda ignora tildes y mayúsculas", (await p.ev(n)) >= 2, await p.ev(res)); await ir(p, "/archivo/?vista=galeria"); ok("archivo", "vista en galería", await p.ev("document.getElementById('arch').dataset.vista==='galeria'&&document.querySelector('.ar-i').getBoundingClientRect().width>200"));
    await ir(p, "/archivo/?orden=antiguo"); ok("archivo", "sin fecha confirmada siempre al final", await p.ev("[...document.querySelectorAll('.ar')].slice(-5).every(x=>!x.dataset.ini)&&!!document.querySelector('.ar').dataset.ini"));
    await ir(p, "/archivo/?disciplina=inventada"); ok("archivo", "un valor inválido no deja la página vacía", (await p.ev(n)) === 20);
    await p.size(390, 844); await ir(p, "/archivo/?disciplina=obra"); ok("archivo", "en celular los filtros están plegados y el primer registro se ve al abrir", await p.ev("getComputedStyle(document.getElementById('fil-d')).display==='none'&&document.getElementById('mas').textContent.includes('(1)')&&document.querySelector('.ar:not([hidden])').getBoundingClientRect().top<innerHeight-60"));
    await p.ev("document.getElementById('mas').click()"); ok("archivo", "el botón los despliega y lo anuncia", await p.ev("getComputedStyle(document.getElementById('fil-d')).display!=='none'&&document.getElementById('mas').getAttribute('aria-expanded')==='true'")); await p.close();
  },
  async bim() {
    const p = await open({ W: 1280, H: 850 }); await ir(p, "/bim/"); ok("bim", "la ficha existe antes de abrir el 3D", await p.ev("document.getElementById('bxT').textContent.startsWith('Módulo 1B')&&document.querySelectorAll('#bxD dd').length===6&&document.getElementById('bxCred').textContent.includes('Bienestudio')&&!performance.getEntriesByType('resource').some(r=>/OrbitControls|\\.bim/.test(r.name))"));
    const slugs = await p.ev("[...document.querySelectorAll('.bl')].map(a=>a.dataset.slug)"); ok("bim", "10 modelos", slugs.length === 10);
    await ir(p, "/bim/?modelo=casa-violeta#visor"); ok("bim", "el enlace directo abre el modelo pedido en 3D", await espera(p, "document.getElementById('bxv').dataset.estado==='3d'&&document.getElementById('bxload').classList.contains('off')&&document.getElementById('bxT').textContent.includes('Casa Violeta')&&document.querySelectorAll('#bxSys li').length>0"));
    const mal = []; for (const s of slugs) { await p.ev(`document.querySelector('[data-slug="${s}"]').click()`); if (!(await espera(p, `document.getElementById('bxload').classList.contains('off')&&!document.getElementById('bxAbrir').disabled&&document.querySelector('[aria-current=true]').dataset.slug==='${s}'&&document.querySelectorAll('#bxSys li').length>0`))) mal.push(s); } ok("bim", "los 10 modelos abren con sus sistemas", !mal.length, mal.join(" "));
    const t = await p.ev("[...document.querySelectorAll('#bxTabs [data-t]')].map(b=>{b.click();return document.getElementById('bxp-'+b.dataset.t).hidden===false})"); ok("bim", "cinco pestañas: modelo, ficha, metrados, calidad y corte", t.length === 5 && t.every(Boolean)); const m = await p.ev("[...document.querySelectorAll('#bxModes .bxb:not([hidden])')].map(b=>{b.click();return b.getAttribute('aria-pressed')==='true'})"); ok("bim", "modos de vista", m.length >= 4 && m.every(Boolean)); ok("bim", "sin errores en el recorrido", !p.errs.length, p.errs[0]); await p.close();
    const q = await open({ W: 1280, H: 850, nogl: true }); await ir(q, "/bim/?modelo=hotel-tucan", 2500); ok("bim", "sin WebGL: ficha, imagen, crédito y reintento", await q.ev("document.getElementById('bxv').dataset.estado==='ficha'&&!document.getElementById('bxAviso').hidden&&document.getElementById('bxAbrir').textContent==='Reintentar'&&document.getElementById('bxT').textContent.includes('Tucán')&&document.getElementById('bxImg').naturalWidth>0&&document.querySelectorAll('#bxD dd').length===6"));
    await ir(q, "/", 1500); ok("bim", "sin WebGL la portada conserva la imagen", await q.ev("getComputedStyle(document.querySelector('.hx-poster')).opacity==='1'&&document.getElementById('xbar').hidden")); await q.close();
  },
  async metodo() {
    const p = await open(); await ir(p, "/#metodo", 900); const activa = "[...document.querySelectorAll('#etNav li')].findIndex(l=>l.classList.contains('on'))";
    for (let i = 0; i < 5; i++) { await p.ev(`document.querySelectorAll('#etNav button')[${i}].click()`); const v = await espera(p, `${activa}===${i}&&!document.querySelectorAll('.pl-st')[${i}].inert&&getComputedStyle(document.querySelectorAll('.pl-st')[${i}]).visibility==='visible'`, 4000); ok("metodo", `etapa ${i + 1} por selección directa`, v); }
    await sleep(500); ok("metodo", "la mesa queda fija mientras se recorre", await p.ev("Math.abs(document.querySelector('.pl').getBoundingClientRect().top-82)<3")); await p.ev("document.getElementById('etMore').click()"); await sleep(400); ok("metodo", "la ficha completa abre", await p.ev("document.getElementById('etFicha').classList.contains('open')&&!document.getElementById('etFicha').inert")); await p.ev("document.getElementById('etMore').focus()"); await tecla(p, "Escape", "Escape", 27); ok("metodo", "y cierra con Escape", await p.ev("!document.getElementById('etFicha').classList.contains('open')"));
    await p.ev("scrollTo(0,document.querySelector('.etp').getBoundingClientRect().bottom+scrollY)"); await sleep(300); ok("metodo", "la página sigue al terminar", await p.ev("document.querySelector('.pl').getBoundingClientRect().bottom<=2")); await p.close();
    const q = await open({ W: 390, H: 844 }); await ir(q, "/#metodo", 900); ok("metodo", "en celular las cinco hojas van una tras otra", await q.ev("document.querySelector('.etp').classList.contains('flat')&&[...document.querySelectorAll('.pl-st')].every((h,i,a)=>h.getBoundingClientRect().height>150&&(!i||h.getBoundingClientRect().top>=a[i-1].getBoundingClientRect().bottom-2))")); await q.close();
    const r = await open({ reduced: true }); await ir(r, "/proyectos/la-huaraca/#metodo", 900); await r.ev("document.querySelectorAll('#etNav button')[3].click()"); ok("metodo", "movimiento reducido: cambia de hoja sin animar", await espera(r, `${activa}===3`, 4000)); await r.close();
  },
  async graficos() {
    const p = await open({ W: 1280, H: 850 }), mueve = (q) => `[...document.querySelectorAll('${q}')].map(v=>{const b=v.getBoundingClientRect(),d=v.closest('.num,.oxa').querySelector('.vd,.cap'),o=d.textContent,q=new PointerEvent('pointermove',{clientX:b.left+b.width*.3,clientY:b.top+b.height*.3,bubbles:true});(v.querySelector('.base,.oxa-g i')||v.querySelector('i')||v).dispatchEvent(q);const t=d.textContent;v.dispatchEvent(new PointerEvent('pointerleave'));return [t,t!==o&&!/[{}]|undefined|NaN/.test(t)&&d.textContent===o]})`;
    for (const [r, q, n] of [["edificio-bicameralidad", ".viz", 3], ["monte-alegre", ".viz", 1], ["alpes-2", ".oxa-g", 1]]) { await ir(p, `/proyectos/${r}/`); const l = await p.ev(mueve(q)); ok("graficos", `${r}: cada dibujo da su lectura y vuelve al reposo`, l.length === n && l.every((x) => x[1]), JSON.stringify(l)); }
    await p.close();
  },
  async contacto() {
    const p = await open(); await ir(p, "/contacto/?tema=modelado-y-coordinacion-bim"); ok("contacto", "el tema llega marcado", await p.ev("document.querySelector('#topics [aria-pressed=true]').dataset.t==='Modelado y coordinación BIM'&&document.getElementById('subjT').textContent.includes('Modelado')"));
    await p.ev("(()=>{const e=document.getElementById('encU');e.value='Surco, Lima';e.dispatchEvent(new Event('input',{bubbles:true}))})()"); ok("contacto", "el mensaje se arma y va al correo", await p.ev("document.getElementById('encPv').textContent.includes('Ubicación: Surco, Lima')&&decodeURIComponent(document.getElementById('encMail').href).includes('Surco, Lima')"));
    await ir(p, "/contacto/?tema=informe-de-investigacion"); ok("contacto", "pedido del informe", await p.ev("document.getElementById('subjT').textContent.includes('Informe de investigación')")); await p.close();
  },
  async anchos() {
    const p = await open(), mal = [], chico = []; for (const [w, h] of [[360, 740], [390, 844], [768, 1024], [1024, 768], [1920, 1080]]) { await p.size(w, h); for (const r of ["/", "/proyectos/", "/archivo/", "/bim/", "/perfil/", "/contacto/", "/proyectos/la-huaraca/", "/proyectos/edificio-bicameralidad/", "/proyectos/revit-i-oasis-studio/", "/proyectos/paisaje-costero-tuquillo/", "/proyectos/alpes-2/", "/proyectos/tiendas-3a/"]) { await ir(p, r, 230); const d = await p.ev("document.documentElement.scrollWidth-document.documentElement.clientWidth"); if (d > 0) mal.push(`${r}@${w}: ${d}`); if (w === 360) { const t = await p.ev("[...document.querySelectorAll('main *')].filter(e=>e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<12&&e.getClientRects().length&&!e.closest('[aria-hidden=true]')).length"); if (t) chico.push(`${r}: ${t}`); } } }
    ok("anchos", "sin desborde horizontal en 5 anchos y 12 páginas", !mal.length, mal.join("; ")); ok("anchos", "ningún texto menor de 12 px", !chico.length, chico.join("; ")); await p.close();
  }
};
const pedidos = process.argv.slice(2).filter((g) => G[g]), cola = pedidos.length ? pedidos : Object.keys(G), t0 = Date.now();
await Promise.all([0, 1, 2].map(async () => { for (let g; (g = cola.shift()); ) try { await G[g](); } catch (e) { ok(g, "el grupo terminó", false, e.stack.slice(0, 300)); } }));
srv.close();
let g = ""; for (const [a, n, c, d] of R.sort((x, y) => x[0].localeCompare(y[0]))) { if (a !== g) console.log((g = a).toUpperCase()); console.log(`  ${c ? "bien " : "FALLA"} ${n}${c || !d ? "" : " · " + d}`); }
const f = R.filter((x) => !x[2]).length; console.log(`\n${R.length - f} de ${R.length} pruebas correctas en ${Math.round((Date.now() - t0) / 1000)} s`); process.exit(f ? 1 : 0);
