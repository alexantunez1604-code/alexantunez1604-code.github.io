/* Modelo de la figura de Docencia. El dibujo construye la vivienda en siete pasos, uno por sesión. Los nombres de las
   sesiones llegan de la ficha del curso; si dejan de ser siete, el carrusel gira con las que haya y la vivienda queda completa. */
export const PASOS = 7;
export const dice = (i, l) => `Sesión ${i + 1} de ${l.length} · ${l[i]}`;
