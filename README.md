# Vejer Games

Juegos de navegador en pixel art sobre Vejer de la Frontera, para móvil, tableta y ordenador.

**Jugar:** https://nandomunoz.com/vejergames/

## En local

    node servidor.mjs          # solo este ordenador
    node servidor.mjs --red    # también móvil y tableta en la misma wifi

## Añadir un juego

1. Mete el juego en su propia carpeta. La landing no toca nada de dentro: lo abre a pantalla completa y pone el botón de volver.
2. Añade su bloque en `juegos.js`.
3. Publica con `node publicar.mjs`.

Opcional: mientras hay partida en marcha el juego puede mandar `parent.postMessage({ vejer: "estado", jugando: true }, "*")` (y `false` al pausar o volver a sus menús). La landing esconde entonces su lengüeta de volver para no tapar los mandos.

Las carpetas de los juegos tienen su propio git y no se guardan aquí: añádelas a `.gitignore`.

La letra es Lilita One, con licencia SIL OFL (`portada/lilita-LICENCIA.txt`).
