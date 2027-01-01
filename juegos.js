/* LA LISTA DE JUEGOS. Es lo único que hay que tocar para añadir uno.

   1. Mete el juego en su carpeta, con su index.html:   mi-juego/index.html
   2. Añade aquí su bloque (o cambia listo a true).

   carpeta   nombre de la carpeta del juego
   nombre    lo que pone en el azulejo
   texto     una frase corta
   puerta    color de la puerta (en Vejer: granate, madera o verde)
   portada   opcional: imagen vertical dentro de la carpeta, p. ej. "portada.webp"
   dibujo    opcional, si no hay portada: cometa, molino, fuente, ibis, cobijada, gato
   listo     true = puerta abierta y se puede jugar; false = puerta entornada, en obras

   Los seis de abajo son ideas de ejemplo: cámbialos o bórralos. */
window.JUEGOS = [
  { carpeta: "levante", nombre: "Levante", texto: "Vuela la cometa en El Palmar sin que el viento te la quite de las manos.",
    puerta: "#5b1f22", dibujo: "cometa", listo: false },
  { carpeta: "molinos", nombre: "Los molinos", texto: "Orienta las aspas y muele el trigo antes de que cambie el aire.",
    puerta: "#4b2e1e", dibujo: "molino", listo: false },
  { carpeta: "ranas", nombre: "Las ranas de la plaza", texto: "Salta de azulejo en azulejo por la fuente de la plaza de España.",
    puerta: "#1f4f3a", dibujo: "fuente", listo: false },
  { carpeta: "ibis", nombre: "El ibis de la Barca", texto: "Planea junto al tajo de La Barca y vuelve al nido.",
    puerta: "#1f4f3a", dibujo: "ibis", listo: false },
  { carpeta: "cobijada", nombre: "La cobijada", texto: "Cruza el pueblo de noche sin que nadie te reconozca.",
    puerta: "#5b1f22", dibujo: "cobijada", listo: false },
  { carpeta: "azoteas", nombre: "Gato de azotea", texto: "De azotea en azotea hasta la torre de la iglesia.",
    puerta: "#4b2e1e", dibujo: "gato", listo: false },
];
