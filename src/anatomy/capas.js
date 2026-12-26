/* Actualiza una figura por capas: cada parte vive en su propio <g> y solo se vuelve a escribir la que
   cambió. Lo que no se mueve no se toca, y eso es lo que la hace fluida en equipos lentos. */
const NS = "http://www.w3.org/2000/svg";
export const grupo = () => document.createElementNS(NS, "g");

export function capas(host) {
  const nodes = [], drawn = [];
  return (parts) => {
    if (!nodes.length) {
      host.textContent = "";
      for (let i = 0; i < parts.length; i++) nodes.push(host.appendChild(grupo()));
    }
    parts.forEach((html, i) => { if (html !== drawn[i]) { nodes[i].innerHTML = html; drawn[i] = html; } });
  };
}

/* guarda el resultado de una parte que nunca cambia */
export const fija = (make) => { let svg; return () => (svg ??= make()); };
