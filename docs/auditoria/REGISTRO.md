# Registro de auditorías

Auditor externo: Codex (ChatGPT), invocado con `codex exec` en modo de solo lectura sobre una copia del commit indicado. Las notas y los veredictos son los que devolvió; Claude Code no se califica. «Atendida» significa corregida y pendiente de verificación; «resuelta», verificada por Codex en una revisión posterior.

| Etapa | Iteración | Commit | Veredicto | Etapa | Matriz ponderada |
|---|---|---|---|---|---|
| 1 | 1 | `9ba9ac0` | Rechazada | 6.8 | 6.83 (califica la versión publicada de referencia) |

## Etapa 1 · Iteración 1

| Id | Severidad | Observación | Estado |
|---|---|---|---|
| E1-01 | alta | El inventario no incluía los datos que arma `main.js` ni comparaba versiones | Atendida: `base`, `comparar` y `prueba` en `tools/inventario.mjs` |
| E1-02 | alta | Faltaban activos (59 de 145), créditos de modelos y pies de ampliación | Atendida: 145 activos clasificados, 10 modelos con crédito y cifras, 82 pies |
| E1-03 | media | Los 20 registros no tenían mapa de migración ni reparto con `registry.py` | Atendida: `docs/MAPA_CONTENIDO.md` y sección 3 del plan |
| E1-04 | media | Anclas antiguas incompletas | Atendida: tabla completa en la sección 2 |
| E1-05 | alta | Sin evidencia de las cinco hojas ni del visor funcionando | Atendida: capturas y `base-mediciones.json` |
| E1-06 | media | GSAP, AC11 y mediciones de referencia sin definir | Atendida: secciones 1, 3 y 5 |
| E1-07 | media | Decisiones del propietario y borradores fuera del contrato | Atendida: sección 4 y validador `tools/sitio/datos.mjs` |
| E1-08 | baja | Navegación móvil recortada, cartel rojo y tarjetas cargadas | Prevista para las etapas 2, 3 y 6 |
| E1-09 | baja | Panel vacío sin WebGL y cifras que parten de cero | Prevista para las etapas 4 y 5 |
