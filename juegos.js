/* LA LISTA DE JUEGOS. Cada bloque es una sección a pantalla completa de la landing.

   1. Mete el juego en su carpeta. La landing nunca toca nada de dentro.
   2. Añade aquí su bloque, en el orden en que quieras que salga.

   carpeta   nombre de la carpeta del juego
   entrada   página que abre el juego, dentro de su carpeta
   nombre    nombre del juego
   texto     una frase corta
   logo      opcional: imagen del logo, dentro de la carpeta
   fondo     color de fondo de la sección
   imagen    una imagen grande del juego, dentro de la carpeta: llena la sección

   Para una escena animada a medida, crea portada/escenas/<carpeta>.js (mira pescaitos.js)
   y cárgalo en index.html. Si existe, se usa en lugar de "imagen". */
window.JUEGOS = [
  { carpeta: "pescaitos", entrada: "juego/index.html", nombre: "La Plaza de los Pescaítos",
    texto: "Da vueltas a la fuente, atrapa peces y esquiva los chorros de las ranas.",
    logo: "juego/img/logo.webp", fondo: "#108eee", imagen: "juego/img/plaza.webp" },
  { carpeta: "castillo", entrada: "juego/index.html", nombre: "El Candil de Oro",
    texto: "Entra en el castillo con Lola, baja al aljibe a la luz del candil y sube a la torre esquivando trampas.",
    fondo: "#3a86d8", imagen: "juego/img/portada.webp" },
  { carpeta: "levante", entrada: "juego/index.html", nombre: "Candela y el Levante",
    texto: "Corre y salta por la Judería, los tejados y los molinos para rescatar los pescaítos que se llevó el viento.",
    fondo: "#2a86e8", imagen: "juego/img/portada.webp" },
];
