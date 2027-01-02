---
name: juego
description: "Crear o ampliar un juego de Vejer Games: juego 2D en pixel art para el navegador que se juega igual con toque, deslizando, con clic y con teclado, en móvil, tableta y escritorio. Úsalo siempre que se pida un juego nuevo en esta carpeta, añadir uno a la landing, o revisar que un juego existente cumple estas reglas."
---

# Crear un juego para Vejer Games

Cada juego es una carpeta propia que la landing abre a pantalla completa en un iframe.
El modelo a seguir es `pescaitos/`: léelo antes de empezar (`juego/juego.js`, `juego/estilo.css`).

## 1. Antes de escribir código

- Pregunta o deduce: de qué lugar o costumbre de Vejer va, y cuál es el verbo principal (correr, saltar, atrapar, empujar...). Un juego, una mecánica clara.
- El juego tiene que ser original. Se puede hacer un juego de un género o con mecánicas parecidas a otros; no se recrea un juego existente concreto (su nombre, personajes, arte, música, niveles o aspecto), aunque se le cambie el nombre.
- Puede haber otras sesiones trabajando en la misma carpeta. Toca solo la carpeta de tu juego; en los archivos compartidos (`juegos.js`, `index.html`, `.gitignore`) añade solo tu línea y no reformatees el resto. Haz commit por ruta, nunca `git add -A`, y no cambies de rama en la raíz.

## 2. Estructura

```
<carpeta>/            git propio (git init). Añádela a .gitignore de la raíz
  juego/              lo único que se publica
    index.html        entrada
    juego.js  estilo.css
    img/              .webp
  assets/ brutos/     originales: no se publican
```

- Sin dependencias, sin compilación, sin CDN: HTML, CSS y JS a mano. Todas las rutas relativas.
- Textos, nombres de variables, comentarios y commits en español. Commits del tipo `feat: ...`, `fix: ...`.
- Fuente del juego: copia `portada/lilita.woff2` y su licencia dentro de `juego/`.
- Colores comunes: azul marino `#0b1a4a`, amarillo `#ffc928`, azul `#1d4fb8`. Botones gordos y redondeados con borde marino, como en la landing.

## 3. Pixel art 2D

- Un solo `<canvas>` 2D con resolución lógica fija y baja (por ejemplo 320x180 o 384x216). Se escala por CSS hasta llenar la pantalla; nunca se cambia la resolución lógica según el dispositivo.
- Nitidez: `image-rendering: pixelated` en el canvas y `ctx.imageSmoothingEnabled = false`. Dibuja en coordenadas enteras (`Math.round`).
- Sprites en hojas con celdas de tamaño fijo y pies alineados. Paleta corta y coherente en todo el juego. Nada de degradados suaves ni sombras difuminadas dentro del canvas.
- Textos del marcador y de los menús en HTML encima del canvas, no pintados en él: se leen mejor y escalan solos.
- Simulación a paso fijo de 1/60 con acumulador; el dibujo va aparte. Pausa automática al perder el foco o al ocultarse la pestaña.

## 4. Mandos: toque, deslizar, clic y teclado

Regla principal: **todas las acciones del juego y todos los menús se pueden hacer de estas cuatro formas, sin excepción.** Nadie debe necesitar un teclado, y nadie debe necesitar una pantalla táctil.

- Una sola función `accion(nombre)` recibe las órdenes. Teclado, botones, gestos y mando solo traducen a nombres de acción; la lógica del juego no sabe de dónde vienen.
- Usa **Pointer Events** (`pointerdown`, `pointermove`, `pointerup`, `pointercancel`) para que dedo, ratón y lápiz sean el mismo código. No uses `touchstart`/`mousedown` por separado, ni `click` para acciones de juego (llega tarde).
- **Toque y clic**: botones en pantalla para cada acción, de 64 px como mínimo, con dibujo y texto. Se muestran también con ratón. Responden en `pointerdown`.
- **Deslizar**: se escucha en `window`, en toda la pantalla salvo sobre botones. Umbral de unos 28 px; la dirección dominante decide la acción. Tiene que funcionar arrastrando con el ratón igual que con el dedo.
- **Teclado**: flechas y WASD, espacio, Intro; `Esc` o `P` para pausa. Los menús se recorren con flechas e Intro, con foco visible.
- **Mando**: opcional, sondeado por fotograma con la Gamepad API.
- Si una acción necesita mantener pulsado, da también una forma de hacerla con un toque.
- CSS obligatorio: `touch-action: none` en la página del juego, `user-select: none`, sin resaltado al tocar, y `oncontextmenu` anulado en los botones.
- El primer toque o tecla arranca el audio (`AudioContext.resume()`); siempre hay botón de silencio.

## 5. Encajar en cualquier pantalla

Una función `encuadre()` se llama al cargar, en `resize` y al entrar o salir de partida, y decide tamaño y disposición:

| Pantalla | Plaza | Botones táctiles |
|---|---|---|
| Vertical (alto > ancho x 1,15) | arriba, con cámara que sigue al jugador si no cabe entera | debajo |
| Apaisado estrecho (móvil) | centrada | en los márgenes izquierdo y derecho |
| Apaisado ancho (tableta) | arriba | en una fila debajo |
| Ratón y teclado | toda la pantalla | pequeños, en una esquina |

- **Los botones nunca tapan la zona de juego.** Se reserva su sitio y la escena se encoge lo justo.
- Respeta `env(safe-area-inset-*)` y usa `viewport-fit=cover`.
- Los menús se pueden desplazar si no caben (`overflow-y: auto; touch-action: pan-y`). Texto de 16 px como mínimo en móvil.
- No obligues a girar el móvil: el juego se juega en vertical y en apaisado.

## 6. Pantallas mínimas

Carga con barra de progreso, título (Jugar, Cómo jugar, sonido, pantalla completa), partida con marcador y botón de pausa, pausa (Continuar, Reiniciar, Sonido, Salir), y final con puntos, récord y Reintentar. El récord se guarda en `localStorage` con clave `<carpeta>-record`, siempre dentro de `try`.

«Cómo jugar» enseña los mandos del dispositivo que se está usando en ese momento (teclas, botones o gestos), y el primer nivel los recuerda en pantalla.

Todos los juegos tienen una pantalla de Ajustes, a la que se llega desde el título y desde la pausa, con la opción «Vidas infinitas». Siempre viene desactivada: la enciende el jugador. Se guarda en `localStorage` con clave `<carpeta>-infinitas`, dentro de `try`. Con ella activa no se acaba la partida por quedarse sin vidas, y el marcador lo indica con «∞».

## 7. Conectar con la landing

1. Añade el bloque del juego en `juegos.js` (carpeta, entrada, nombre, texto, logo, fondo, imagen).
2. Añade la carpeta a `.gitignore` de la raíz.
3. Avisa a la landing de cuándo hay partida, para que esconda su lengüeta de volver y no tape los mandos:

```js
let avisado;
function avisa(jugando) {
  if (jugando === avisado || parent == window) return;
  avisado = jugando;
  try { parent.postMessage({ vejer: "estado", jugando }, "*"); } catch {}
}
```

Llámala con `true` durante la partida y con `false` en pausa y menús.

## 8. Comprobar antes de dar por terminado

Arranca `node servidor.mjs` (o `--red` para probar en un móvil real de la misma wifi) y comprueba en navegador, con capturas, al menos estos tamaños: 360x640, 390x844, 844x390, 820x1180, 1180x820 y 1440x900.

- [ ] Se completa una partida entera solo con toques, solo deslizando, solo con clics de ratón y solo con teclado.
- [ ] En ningún tamaño un botón tapa al personaje o la pista, ni hay texto cortado.
- [ ] Los píxeles se ven nítidos, sin suavizado.
- [ ] Sin errores en la consola.
- [ ] Dentro de la landing: se abre, la lengüeta desaparece al jugar y «Volver a Vejer Games» funciona.

Publicar (`node publicar.mjs`) y hacer push solo cuando se pida.
