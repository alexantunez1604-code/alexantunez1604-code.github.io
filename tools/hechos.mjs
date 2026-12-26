/* Hechos: cada dato con el rótulo, la unidad y la fila donde se lee. Un hecho es una fila completa de una página (una cifra con su
   texto, una barra con su casa, una correlación con su lectura…). Se compara entera, así que cambiar un 12 por un 11, perder un total
   o intercambiar dos valores entre filas se detecta aunque los textos sueltos sigan en la página. Lo usa tools/inventario.mjs. */
const VACIAS = new Set(["img", "br", "input", "link", "meta", "hr", "source", "path"]);
const ent = (s) => s.replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
export const limpio = (s) => ent(s).replace(/[\s\u00a0]+/g, " ").trim();
/* atributos que llevan datos: los que leen los gráficos y las tarjetas de modelos, y las medidas de barras y ejes */
const DATOS = ["data-total", "data-l", "data-n", "data-x", "data-s", "data-y", "data-v", "data-kb", "data-o", "data-c", "data-t", "aria-label"];

export function arbol(html) {
  const raiz = { t: "raíz", c: "", h: [], x: [], a: [] }, pila = [raiz];
  for (const m of html.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, "").matchAll(/<(\/?)([a-z0-9]+)\b([^>]*)>|([^<]+)/gi)) {
    const e = pila.at(-1);
    if (m[4]) { const s = limpio(m[4]); if (s) e.x.push(s), e.h.push(s); continue; }
    if (m[1]) { const i = pila.findLastIndex((p) => p.t === m[2]); if (i > 0) pila.length = i; continue; }
    const at = Object.fromEntries([...m[3].matchAll(/([a-z-]+)="([^"]*)"/g)].map((q) => [q[1], ent(q[2])])), n = { t: m[2], c: at.class || "", at, h: [], x: [], a: DATOS.filter((k) => at[k]).map((k) => `${k}=${limpio(at[k])}`) };
    if (/^(width|--a|left):/.test(at.style || "")) n.a.push("medida=" + at.style.replace(/;--i:.*/, ""));
    e.h.push(n); if (!VACIAS.has(m[2])) pila.push(n);
  }
  return raiz;
}
const andar = (n, f, padre) => { if (typeof n === "string") return; f(n, padre); n.h.forEach((h) => andar(h, f, n)); };
export const hojas = (n) => { const l = []; const v = (e) => { l.push(...(e.a || [])); e.h.forEach((h) => (typeof h === "string" ? l.push(h) : v(h))); }; v(n); return l; };
const esFila = (n, p) => (n.t === "div" && p?.t === "dl") || /(^| )(num|fg|cr|m-fig|bl|mo|ten|oxa)( |$)/.test(n.c) || (n.t === "li" && /pasos|dias|fn/.test(p?.c || "")) || (n.t === "details" && p?.c === "ses") || (n.t === "article" && n.at?.["data-empleador"]);
const RUIDO = /^(Recorre el dibujo|Recorrer en 3D|aria-label=Ampliar|: )/;

/* filas de una página; las que enumeran (los once días) se guardan juntas */
export function filas(html) {
  const out = []; andar(arbol(html.replace(/<aside class="sec rel"[\s\S]*?<\/aside>/, "")), (n, p) => { if (esFila(n, p)) { const l = hojas(n).filter((x) => !RUIDO.test(x)); if (l.length) out.push(l); } });
  return out;
}

/* ¿La versión de referencia reunía estos datos? «fila»: juntos en una misma fila o registro. «valores»: todos, pero en lugares distintos. */
export function referencia(html, registros) {
  const k = (s) => limpio(String(s)).toLowerCase().replace(/^[a-z-]+=/, "").replace(/[\s·|.:]+/g, "").replace(/−/g, "-"), nodos = [], todo = [];
  andar(arbol(html), (n) => { const l = hojas(n).map(k); if (l.length > 1 && l.length <= 24) nodos.push([l.length, l.join("\u0001")]); });
  registros.forEach((r) => { const l = []; const v = (x) => (x && typeof x === "object" ? Object.values(x).forEach(v) : l.push(k(x))); v(r); nodos.push([0, l.join("\u0001")]); });
  todo.push(hojas(arbol(html)).map(k).join("\u0001"), ...nodos.map((x) => x[1])); const T = todo.join("\u0002");
  return (hojasFila) => { const u = hojasFila.filter((x) => !/^(medida|data-l|data-total|aria-label)=/.test(x)), d = u.filter((x) => /\d/.test(x) || x.length > 24), t = (d.length ? d : u).map(k).filter(Boolean);     // los rótulos cortos pudieron cambiar; los datos no
    if (nodos.some(([n, s]) => n <= t.length + 4 && t.every((x) => s.includes(x)))) return "fila";
    const no = t.filter((x) => !T.includes(x)); return no.length ? "nuevo" : "valores"; };
}
