/* Modelo de la figura de Docencia. Fuente: claude/BANCO_DE_LOGROS.md, L-10 (Oasis Studio, Revit I):
   21 horas en 4 semanas, 3 horas por sesión, virtual, sobre un solo proyecto de vivienda unifamiliar.
   Los nombres de las 7 sesiones son los de la lista "Sesión por sesión" de la ventana (src/main.js, SES). */

export const SESIONES = ["Estructura", "Muros", "Vanos y losas", "Lectura espacial", "Escaleras y cubiertas", "Documentación", "Cierre"];
export const HORAS_SESION = 3;
export const HORAS = SESIONES.length * HORAS_SESION;
export const dice = (i) => `Sesión ${i + 1} de ${SESIONES.length} · ${SESIONES[i]}`;
