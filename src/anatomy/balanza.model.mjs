/* Modelo de la balanza de Presupuestos. Es la única fuente de las cifras que muestra la figura.
   Fuente: claude/BANCO_DE_LOGROS.md, L-01 (Fractal): metrado ejecutado +68.1 % sobre el contractual. */

export const CONTRACTUAL = 100;
export const EXCESO = 68.1;
export const EJECUTADO = CONTRACTUAL + EXCESO;

/* Escala del fiel: la desviación es proporcional a la diferencia entre platillos,
   y el fondo de escala (16°) equivale a ±100 % del contractual. */
export const PHI_MAX = (16 * Math.PI) / 180;
export const phiOf = (pct) => (pct / 100) * PHI_MAX;
export const pctOf = (phi) => (phi / PHI_MAX) * 100;
export const PHI_TARGET = phiOf(((EJECUTADO - CONTRACTUAL) / CONTRACTUAL) * 100);

/* Pesas: mismo radio, altura proporcional a la masa. */
export const WEIGHT_R = 6.4;
export const H_CONTRACTUAL = 18;
export const H_EXCESO = H_CONTRACTUAL * (EXCESO / CONTRACTUAL);

export const lectura = (phi) => {
  const pct = pctOf(phi);
  return (pct < 0 ? "−" : "+") + Math.abs(pct).toFixed(1) + " %";
};
