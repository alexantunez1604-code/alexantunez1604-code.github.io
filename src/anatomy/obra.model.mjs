/* Modelo de la figura de Obra. Muestra cómo se controla, no una medición: la tolerancia que narra llega de la ficha. */

/* Nivel de burbuja: el vial es un arco de radio VIAL_R; la burbuja se corre R·θ cuando el nivel se inclina θ. */
export const VIAL_R = 55;
export const TILT = (3.5 * Math.PI) / 180;    // inclinación de la demostración antes de aplomar (no es una medición)
export const bubbleOf = (theta) => -VIAL_R * theta;
