/* Modelo de la figura de Obra. Es la única fuente de las cifras que muestra.
   Fuente: claude/BANCO_DE_LOGROS.md, L-04 (Monte Alegre, Surco): enchape de 23 baños (46 ambientes)
   en 9 departamentos; ~2,981 m² controlados; criterios de verticalidad y de espesor de juntas,
   con una tolerancia máxima de 1 mm en las juntas. La figura muestra cómo se controla, no una medición. */

export const TOLERANCIA_MM = 1;
export const BANOS = 23;

/* Nivel de burbuja: el vial es un arco de radio VIAL_R; la burbuja se corre R·θ cuando el nivel se inclina θ. */
export const VIAL_R = 55;
export const TILT = (3.5 * Math.PI) / 180;    // inclinación de la demostración antes de aplomar (no es una medición)
export const bubbleOf = (theta) => -VIAL_R * theta;
