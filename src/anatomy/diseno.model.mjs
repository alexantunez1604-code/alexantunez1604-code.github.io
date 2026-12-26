/* Modelo de la figura de Diseño. Los tres formatos son los de la ventana de Diseño y asistencia:
   crítica de proyecto, apoyo en tus modelos y consultas a medida. El croquis es el de la tarjeta
   (public/img/sk-persp.webp, 1873 × 908 px); las marcas rojas ocupan el mismo lugar que tenían sobre él. */

export const CROQUIS = { src: "/img/sk-persp.webp", w: 1873, h: 908 };

/* cada formato con su marca, en coordenadas de la lámina (u de izquierda a derecha, v de arriba abajo) */
const elipse = (cu, cv, ru, rv, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * 1.05 + (i / n) * Math.PI * 2; return [cu + ru * Math.cos(a), cv + rv * Math.sin(a)]; });
export const FORMATOS = [
  { titulo: "Crítica de proyecto", marca: elipse(0.43, 0.49, 0.32, 0.35) },
  { titulo: "Apoyo en tus modelos", marca: [[0.76, 0.06], [0.84, 0.05], [0.9, 0.13], [0.93, 0.29], [0.9, 0.23], [0.93, 0.29], [0.95, 0.21]] },
  { titulo: "Consultas a medida", marca: [[0.8, 0.82], [0.85, 0.92], [0.95, 0.66]] },
];
export const dice = (i) => `0${i + 1} · ${FORMATOS[i].titulo}`;
