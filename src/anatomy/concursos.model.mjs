/* Modelo de la figura de Concursos. Cuenta solo lo que el sitio muestra en la ventana de Concursos:
   Alameda Central UNI, láminas L01 y L02; Nuevo Pabellón FAUA, láminas 1 a 3; e investigación sobre
   el paisaje costero de Tuquillo, Huarmey (2008 a 2023), informe de 42 páginas.
   Regla del banco de logros: los concursos se muestran solo como propuesta presentada, sin resultado. */

export const CAJONES = [
  { clave: "alameda", titulo: "Alameda Central UNI", laminas: 2 },
  { clave: "pabellon", titulo: "Nuevo Pabellón FAUA", laminas: 3 },
  { clave: "tuquillo", titulo: "Tuquillo, Huarmey", paginas: 42 },
];
export const PROPUESTAS = CAJONES.filter((c) => c.laminas).length;
export const dice = (c) => (c.laminas ? `${c.titulo} · ${c.laminas} láminas` : `${c.titulo} · informe de ${c.paginas} páginas`);
