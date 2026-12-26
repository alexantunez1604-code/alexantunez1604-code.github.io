/* Modelo de la balanza de Presupuestos. El exceso, en porcentaje sobre el contractual, llega de la ficha: de él salen
   la inclinación del brazo y la altura de la pesa roja. */

export const CONTRACTUAL = 100;

/* Escala del fiel: la desviación es proporcional a la diferencia entre platillos,
   y el fondo de escala (16°) equivale a ±100 % del contractual. */
export const PHI_MAX = (16 * Math.PI) / 180;
export const phiOf = (pct) => (Math.min(100, Math.max(-100, pct)) / 100) * PHI_MAX;

/* Pesas: mismo radio, altura proporcional a la masa. */
export const WEIGHT_R = 6.4;
export const H_CONTRACTUAL = 18;
export const alturaDe = (exceso) => H_CONTRACTUAL * (exceso / CONTRACTUAL);
