/* Hechos: cada dato con el rótulo, la unidad y la fila donde se lee. Un hecho es una fila completa de una página (una cifra con su
   texto, una barra con su casa, una correlación con su lectura…). Se compara entera, así que cambiar un 12 por un 11, perder un total
   o intercambiar dos valores entre filas se detecta aunque los textos sueltos sigan en la página. Lo usa tools/inventario.mjs. */
const VACIAS = new Set(["img", "br", "input", "link", "meta", "hr", "source", "path"]);
const ent = (s) => s.replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
export const limpio = (s) => ent(s).replace(/[\s\u00a0]+/g, " ").trim();
/* atributos que llevan datos: los que leen los gráficos y las tarjetas de modelos, y las medidas de barras y ejes */
const DATOS = ["data-k", "data-lb", "data-total", "data-l", "data-n", "data-x", "data-s", "data-y", "data-v", "data-kb", "data-o", "data-c", "data-t", "aria-label"];

export function arbol(html) {
  const raiz = { t: "raíz", c: "", h: [], x: [], a: [] }, pila = [raiz];
  for (const m of html.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, "").matchAll(/<(\/?)([a-z0-9]+)\b([^>]*)>|([^<]+)/gi)) {
    const e = pila.at(-1);
    if (m[4]) { const s = limpio(m[4]); if (s) e.x.push(s), e.h.push(s); continue; }
    if (m[1]) { const i = pila.findLastIndex((p) => p.t === m[2]); if (i > 0) pila.length = i; continue; }
    const at = Object.fromEntries([...m[3].matchAll(/([a-z-]+)="([^"]*)"/g)].map((q) => [q[1], ent(q[2])])), n = { t: m[2], c: at.class || "", at, h: [], x: [], a: DATOS.filter((k) => at[k]).map((k) => `${k}=${limpio(at[k])}`) };
    if (/^(width|--a|left):/.test(at.style || "")) n.a.push("medida=" + at.style.replace(/;--i:.*/, ""));
    const g = n.c.match(/(^| )(neg|pos)( |$)/); if (g) n.a.push("signo=" + g[2]);
    if (m[2] === "img") { if (at.src) n.a.push("imagen=" + at.src); if (at.alt) n.a.push("alt=" + limpio(at.alt)); }
    if (m[2] === "a" && /^\/proyectos\/./.test(at.href || "")) n.a.push("ficha=" + at.href);
    e.h.push(n); if (!VACIAS.has(m[2])) pila.push(n);
  }
  return raiz;
}
const andar = (n, f, padre, sup = []) => { if (typeof n === "string") return; f(n, padre, sup); n.h.forEach((h) => andar(h, f, n, [...sup, n])); };
export const hojas = (n) => { const l = []; const v = (e) => { l.push(...(e.a || [])); e.h.forEach((h) => (typeof h === "string" ? l.push(h) : v(h))); }; v(n); return l; };
const esFila = (n, p) => (n.t === "div" && p?.t === "dl") || /(^| )(num|fg|cr|m-fig|bl|mo|ten|oxa|pr-f|ar|tj|cs|ft|fp|dias)( |$)/.test(n.c) || (n.t === "li" && /pasos|fn|fre/.test(p?.c || "")) || (n.t === "details" && p?.c === "ses") || (n.t === "article" && n.at?.["data-empleador"]);
/* a quién pertenece una fila: el proyecto de su tarjeta o, si no, el título de su sección. Las tarjetas relacionadas se
   guardan aparte: comprueban sus datos, pero no prueban el contenido de la ficha que las muestra */
const duenio = (sup) => { for (const s of [...sup].reverse()) { if (s.t === "aside") { if (/(^| )rel( |$)/.test(s.c)) return "en relacionados"; if (/(^| )pl-cj( |$)/.test(s.c)) return "en el cajetín del Método"; } if (/(^| )(pr-f|tj|mo)( |$)/.test(s.c)) { const f = hojas(s).find((x) => x.startsWith("ficha=")); if (f) return "en " + f; } if (s.t === "section") { let t; andar(s, (n) => { if (!t && /^h[1-3]$/.test(n.t)) t = hojas(n).join(" "); }); if (t) return "en " + t; } } return "en la cabecera"; };
const RUIDO = /^(Recorre el dibujo|Recorrer en 3D|aria-label=Ampliar|: )/;

/* filas de una página; las que enumeran (los once días) se guardan juntas */
export function filas(html) {
  const out = []; andar(arbol(html), (n, p, sup) => { if (esFila(n, p)) { let l = hojas(n).filter((x) => !RUIDO.test(x)); if (/(^| )dias( |$)/.test(n.c)) l = [...l.filter((x) => x.includes("=")), "secuencia=" + l.filter((x) => !x.includes("=")).join(" ")]; if (l.length) out.push([duenio(sup), ...l]); } });
  return out;
}

/* ¿Qué respaldo tiene una fila en la versión de referencia? Cada dato debe coincidir con un texto completo de allá, no con un trozo.
   «fila»: los mismos datos con el mismo rótulo, juntos. «parcial»: los datos juntos, con otro rótulo, o completos pero en lugares
   distintos. «nuevo»: clasificación o redacción que añade la nueva estructura. */
export function referencia(html, registros) {
  const k = (s) => limpio(String(s)).toLowerCase().replace(/^[a-z-]+=/, "").replace(/[\s·|:]+/g, "").replace(/\.(?!\d)/g, "").replace(/−/g, "-"), nodos = [], T = new Set();
  const poner = (l, n) => { l.forEach((x) => T.add(x)); nodos.push([n, new Set(l)]); };
  andar(arbol(html), (n) => { const l = hojas(n).map(k); if (l.length && l.length <= 24) poner([...l, l.join("")], l.length); });
  registros.forEach((r) => { const l = []; const v = (x) => (x && typeof x === "object" ? Object.values(x).forEach(v) : l.push(k(x))); v(r); poner(l, 0); });
  return (fila) => {
    const u = fila.slice(1).filter((x) => !/^(medida|signo|imagen|ficha|secuencia|data-k|data-lb|data-l|data-total|aria-label)=/.test(x)), datos = u.filter((x) => /\d/.test(x) || x.length > 24).map(k), t = u.map(k).filter(Boolean);
    const junto = (l) => l.length && nodos.some(([n, s]) => n <= t.length + 4 && l.every((x) => s.has(x)));
    return junto(t) ? "fila" : junto(datos) || (datos.length ? datos : t).every((x) => T.has(x)) ? "parcial" : "nuevo";
  };
}
