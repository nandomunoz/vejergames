{
const $ = s => document.querySelector(s), raiz = document.documentElement;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
const guarda = (k, v, d = localStorage) => { try { d.setItem(k, v); } catch {} }, lee = (k, d = localStorage) => { try { return d.getItem(k); } catch { return null; } };
const reducido = matchMedia("(prefers-reduced-motion:reduce)");
let mov = !reducido.matches || lee("vejer-mov") === "1", noche, W = 0, H = 0, t = 0;

/* ---------- secciones de juego ---------- */
const JUEGOS = window.JUEGOS || [], ESC = window.ESCENAS || {};
const cenefa = PIXEL.cenefa(), dentro = (j, r) => encodeURI(`${j.carpeta}/${r}`);
const foto = {
  monta() {}, mide() {},
  mueve() {},
};
$("#juegos").innerHTML = JUEGOS.map(j => `<section class="juego" id="${esc(j.carpeta)}" aria-label="${esc(j.nombre)}"><div class="pantalla" style="background:${esc(j.fondo || "#0b1a4a")}">
  <div class="cenefa" style="background-image:url(${cenefa})"></div><div class="nubes" aria-hidden="true"></div>
  <div aria-hidden="true">${ESC[j.carpeta]?.html ?? (j.imagen ? `<img class="foto" src="${esc(dentro(j, j.imagen))}" alt="">` : "")}</div>
  <div class="ficha"><div class="alto"><h2>${j.logo ? `<img src="${esc(dentro(j, j.logo))}" alt="${esc(j.nombre)}">` : esc(j.nombre)}</h2><p>${esc(j.texto)}</p></div>
  <a class="btn gran jugar" href="${esc(dentro(j, j.entrada || "index.html"))}" data-j="${esc(j.carpeta)}">Jugar</a></div></div></section>`).join("");
const secciones = JUEGOS.map(j => {
  const el = document.getElementById(j.carpeta), e = ESC[j.carpeta] || Object.create(foto), n = el.querySelector(".nubes");
  const nubes = [[.1, .1, 0], [.5, .05, 1], [.82, .16, 2]].map(([x, y, i]) => { const c = PIXEL.nube(i, false); c.className = "nube"; n.append(c); return { c, x, y }; });
  e.monta(el); return { el, e, nubes, vista: false, t: 1.4 };
});

/* ---------- portada ---------- */
const titulo = $("#titulo"), marca = $("#marca"), pueblo = $("#pueblo"), aire = $("#aire"), ctx = aire.getContext("2d"), astro = $("#astro");
let letras = [], petalos = [], nubes = [], viento = .2, racha = 0, hasta = 0;
const arte = new Image; arte.src = "portada/img/pescaitos-fondo.webp";   /* provisional, hasta tener la vista de Vejer */
const ALTO = 352, FOCO = 885, VENTANAS = [[1018, 147], [1078, 147], [905, 216], [1018, 222], [1080, 222], [800, 221], [487, 208], [422, 207], [597, 142], [543, 141], [183, 90], [293, 103], [112, 238], [1238, 228], [1316, 218]];
const pintaPueblo = () => {
  if (!arte.complete || !arte.naturalWidth) return;
  pueblo.width = 1344; pueblo.height = ALTO; const g = pueblo.getContext("2d"); g.drawImage(arte, 0, 0);
  if (!noche) return;
  g.globalCompositeOperation = "multiply"; g.fillStyle = "#4457b0"; g.fillRect(0, 0, 1344, ALTO);
  g.globalCompositeOperation = "destination-in"; g.drawImage(arte, 0, 0);
  g.globalCompositeOperation = "source-atop";
  for (const [x, y] of VENTANAS) { g.fillStyle = "#ffb84022"; g.fillRect(x - 22, y - 26, 44, 54); g.fillStyle = "#ffc24a"; g.fillRect(x - 8, y - 13, 16, 27); g.fillStyle = "#8a4b1c"; g.fillRect(x - 1, y - 13, 2, 27); }
  for (const [x, y] of [[168, 240], [1188, 237]]) { const l = g.createRadialGradient(x, y, 2, x, y, 60); l.addColorStop(0, "#ffe9a0"); l.addColorStop(.2, "#ffcf6a99"); l.addColorStop(1, "#ffcf6a00"); g.fillStyle = l; g.fillRect(x - 60, y - 60, 120, 120); }
  g.globalCompositeOperation = "source-over";
};
const CIELOS = [["#0f7fe0", "#2391ee", "#4fb0f5", "#9ad8fa", "#d8f1fb"], ["#070b30", "#111a5c", "#263390", "#5a4aa6", "#b0669e"]];
const pintaCielo = () => {
  const p = W < 700 ? 3 : 4; PIXEL.trama($("#cielo"), Math.ceil(W / p), Math.ceil(H / p), CIELOS[+noche]);
  if (noche) { const g = $("#cielo").getContext("2d"); let s = 7; const az = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { g.fillStyle = i % 4 ? "#aab4f0" : "#fff"; const k = i % 9 ? 1 : 2; g.fillRect(az() * W / p | 0, az() * H / p * .7 | 0, k, k); } }
  astro.replaceChildren(PIXEL.astro(noche));
  $("#nubes").replaceChildren(); nubes = [[.05, .5, 0, .6], [.3, .2, 1, .8], [.55, .44, 2, .5], [.8, .12, 0, 1], [.95, .36, 1, .7]].map(([x, y, i, v]) => { const c = PIXEL.nube(i, noche); c.style.width = c.width * p * (1 + v * .5) + "px"; $("#nubes").append(c); return { c, x, y, v, w: c.width * p * (1 + v * .5) }; });
};
const ponNoche = v => { noche = v; raiz.classList.toggle("noche", v); pintaCielo(); pintaPueblo(); iconos(); dibuja(0); };
{ const h = new Date().getHours(); noche = h < 7 || h > 19; }

const haceTitulo = () => {
  const f = [document.createElement("div"), document.createElement("div")];
  for (const c of "VEJER") f[0].append(PIXEL.letra(c)); f[1].append(PIXEL.placa("GAMES")); f[1].style.marginTop = "-.04em";
  titulo.replaceChildren(...f);
  letras = [...titulo.querySelectorAll("canvas")].map((el, i) => ({ el, x: 0, y: 0, g: 0, vx: 0, vy: 0, vg: 0, k: i === 5 ? .35 : .7 + (i * 37 % 10) / 14 }));
};

/* ---------- medidas ---------- */
let ps = 1, px = 0, py = 0;
const mide = () => {
  W = raiz.clientWidth; H = $("#portada").clientHeight;
  const dpr = Math.min(devicePixelRatio || 1, 2); aire.width = W * dpr; aire.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ps = Math.max(W / 918, H * .55 / ALTO); px = W / 2 - FOCO * ps; py = H - ALTO * ps;
  pueblo.style.width = 1344 * ps + "px"; pueblo.style.height = ALTO * ps + "px"; pueblo.style.bottom = "auto"; pueblo.style.top = "0";
  for (const s of secciones) { const h = s.el.querySelector(".pantalla").clientHeight; s.h = h; s.e.mide(W, h); s.nubes.forEach(n => n.c.style.width = n.c.width * (W < 700 ? 2.4 : 4) + "px"); }
  pintaCielo(); PIXEL.trama($("#estrellas"), Math.ceil(W / 4), Math.ceil($("#proximo").clientHeight / 4), ["#1a2470", "#0f1650", "#0a0f3c"]);
  const g = $("#estrellas").getContext("2d"); let z = 5; const az = () => (z = z * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 110; i++) { g.fillStyle = i % 4 ? "#8f9be6" : "#fff"; g.fillRect(az() * W / 4 | 0, az() * $("#proximo").clientHeight / 4 | 0, 1, 1); }
  dibuja(0);
};

/* ---------- movimiento ---------- */
const sopla = dt => {
  racha = Math.max(0, racha - dt * .85); viento += (.2 + .08 * Math.sin(t * .7) + racha - viento) * Math.min(1, dt * 4);
  for (const l of letras) {
    const f = Math.max(0, viento - .6) * l.k;
    l.vx += (-f * W * 1.9 - l.x * 26 - l.vx * 4.2) * dt; l.x += l.vx * dt;
    l.vy += (-f * 420 * Math.sin(t * 5 + l.k * 20) - l.y * 30 - l.vy * 4) * dt; l.y += l.vy * dt;
    l.vg += (-f * 420 - l.g * 30 - l.vg * 3.4) * dt; l.g += l.vg * dt;
    l.el.style.transform = `translate(${l.x.toFixed(1)}px,${l.y.toFixed(1)}px) rotate(${l.g.toFixed(1)}deg)`;
  }
  if (petalos.length < 110 && Math.random() < dt * (3 + viento * 55)) petalos.push({ x: W + 20, y: Math.random() * H, r: Math.random() < .5 ? 2 : 3, v: .6 + Math.random(), f: Math.random() * 6, c: ["#e0146e", "#ff5fa2", "#b00d55"][Math.random() * 3 | 0] });
  ctx.clearRect(0, 0, W, H); petalos = petalos.filter(p => p.x > -40);
  for (const p of petalos) {
    p.x -= (50 + viento * 620) * p.v * dt; p.y += Math.sin(t * 3 + p.f) * 46 * dt + 9 * dt;
    const k = p.r * 2, x = Math.round(p.x / 2) * 2, y = Math.round(p.y / 2) * 2, a = Math.sin(t * 7 + p.f) > 0; ctx.fillStyle = p.c;
    ctx.fillRect(x, y, k * 2, k); ctx.fillRect(x + (a ? k : -k), y + (a ? -k : k), k * 2, k); ctx.fillStyle = "#ffc0dc"; ctx.fillRect(x, y, k, k);
  }
  if (viento > .8) { ctx.fillStyle = "#ffffff66"; for (let i = 0; i < 14; i++) ctx.fillRect(W - ((t * 1900 + i * 977) % (W + 500)), (i * 613 % H), 120 + i * 9, 3); }
};
const reposo = () => { racha = 0; viento = .2; petalos = []; ctx.clearRect(0, 0, W, H); for (const l of letras) { l.x = l.y = l.g = l.vx = l.vy = l.vg = 0; l.el.style.transform = ""; } };

let raton = 0, ratonS = 0, desl = 0;
const dibuja = dt => {
  if (!W) return;
  desl += dt * viento * 90; ratonS += (raton - ratonS) * Math.min(1, dt * 5);
  if (scrollY < H) {
    marca.style.transform = `translate(${(ratonS * -10).toFixed(1)}px,0)`;
    pueblo.style.transform = `translate(${(px + ratonS * 14).toFixed(1)}px,${py.toFixed(1)}px)`;
    for (const n of nubes) { const a = W + n.w * 2; n.c.style.transform = `translate(${((((n.x * W - desl * n.v) % a) + a) % a - n.w + ratonS * 6).toFixed(1)}px,${(n.y * H * .8).toFixed(1)}px)`; }
  }
  for (const s of secciones) {
    if (!s.vista && dt) continue;
    if (mov) s.t += dt; s.e.mueve(s.t, !mov);
    for (const n of s.nubes) { const w = n.c.width * 4, a = W + w * 2; n.c.style.transform = `translate(${((((n.x * W - (mov ? t * 14 : 0)) % a) + a) % a - w * .3).toFixed(1)}px,${(n.y * s.h + 20).toFixed(1)}px)`; }
  }
};
let antes = 0, cuadro = 0, jugando = null;
const activo = () => !jugando && (mov || performance.now() < hasta);
const anda = a => {
  cuadro = 0; const dt = antes ? Math.min(.033, (a - antes) / 1000) : .016; antes = a; t += dt;
  if (scrollY < H) sopla(dt); dibuja(dt);
  if (activo()) pide(); else { antes = 0; reposo(); dibuja(0); }
};
const pide = () => { if (!cuadro && activo()) cuadro = requestAnimationFrame(anda); };
const vigia = new IntersectionObserver(es => es.forEach(e => secciones.find(s => s.el === e.target).vista = e.isIntersecting), { rootMargin: "10%" });
secciones.forEach(s => vigia.observe(s.el));

/* ---------- mandos ---------- */
const ico = (...f) => `<svg viewBox="0 0 13 13" aria-hidden="true">${f.flatMap((l, y) => [...l].map((c, x) => c === "#" ? `<path d="M${x} ${y}h1.02v1.02h-1.02z"/>` : "")).join("")}</svg>`;
const ALTAVOZ = ["", "", "....#", "...##..#", ".####...#", ".####.#.#", ".####.#.#", ".####.#.#", ".####...#", "...##..#", "....#"], MUDO = ["", "", "....#", "...##", ".####.#...#", ".####..#.#", ".####...#", ".####..#.#", ".####.#...#", "...##", "....#"];
const LUNA = ["", "....###", "..###", ".###", ".###", ".###", ".###......#", ".####....##", "..#########", "...#######", "....#####"], SOL = ["", "......#", "..#...#...#", "...#.....#", ".....###", "....#####", ".##.#####.##", "....#####", ".....###", "...#.....#", "..#...#...#", "......#"];
const JUEGA = ["", "", "...##", "...####", "...######", "...########", "...######", "...####", "...##"], PARA = ["", "", "...###.###", "...###.###", "...###.###", "...###.###", "...###.###", "...###.###", "...###.###", "...###.###"];
function iconos() {
  const b = (e, i, x) => { e.innerHTML = ico(...i); e.setAttribute("aria-label", x); e.title = x; };
  b($("#bson"), SONIDO.puesto ? ALTAVOZ : MUDO, SONIDO.puesto ? "Quitar el sonido" : "Poner el sonido");
  b($("#bnoche"), noche ? SOL : LUNA, noche ? "Hacer de día" : "Hacer de noche");
  b($("#bmov"), mov ? PARA : JUEGA, mov ? "Parar el movimiento" : "Activar el movimiento");
}
const ponSonido = v => { SONIDO.pon(v); guarda("vejer-sonido", v ? "1" : "0"); iconos(); };
const ponMov = v => {
  const s = secciones.find(s => { const r = s.el.getBoundingClientRect(); return r.top < H / 2 && r.bottom > H / 2; });
  mov = v; raiz.classList.toggle("mov", v); raiz.classList.toggle("quieta", !v); iconos(); if (!W) return;
  if (!v) reposo(); mide(); s?.el.scrollIntoView(); antes = 0; pide();
};
/* desplazamiento suave propio: Chrome anula el suyo si Windows tiene las animaciones quitadas */
let viaje = 0;
const ve = el => {
  cancelAnimationFrame(viaje);
  const a = scrollY, b = Math.min(el.getBoundingClientRect().top + a, raiz.scrollHeight - innerHeight), d = lim(Math.abs(b - a) * .9, 450, 1100); let i = 0;
  const anda = h => { i ||= h; const k = Math.min(1, (h - i) / d); scrollTo({ top: a + (b - a) * (k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2), behavior: "instant" }); if (k < 1) viaje = requestAnimationFrame(anda); };
  viaje = requestAnimationFrame(anda);
};
for (const e of ["wheel", "touchstart"]) addEventListener(e, () => cancelAnimationFrame(viaje), { passive: true });
document.querySelector('a[href="#portada"]').addEventListener("click", e => { e.preventDefault(); ve($("#portada")); });
$("#bson").addEventListener("click", () => { ponSonido(!SONIDO.puesto); SONIDO.boton(); });
$("#bnoche").addEventListener("click", () => { SONIDO.boton(); ponNoche(!noche); });
astro.addEventListener("click", () => { SONIDO.boton(); ponNoche(!noche); });
$("#bmov").hidden = !reducido.matches;
$("#bmov").addEventListener("click", () => { SONIDO.boton(); guarda("vejer-mov", mov ? "0" : "1"); ponMov(!mov); });
reducido.addEventListener("change", () => { $("#bmov").hidden = !reducido.matches; ponMov(!reducido.matches || lee("vejer-mov") === "1"); });

/* "Pulsa Start" solo la primera vez en cada visita */
const start = $("#start"), sesion = sessionStorage;
if (lee("vejer-start", sesion)) start.textContent = "Ver los juegos";
start.addEventListener("click", () => {
  if (!lee("vejer-start", sesion)) { guarda("vejer-start", "1", sesion); if (lee("vejer-sonido") !== "0") ponSonido(true); }
  SONIDO.start(); ve(secciones[0]?.el || $("#proximo")); setTimeout(() => start.textContent = "Ver los juegos", 900);
});
addEventListener("keydown", e => { if (e.key === "Enter" && e.target === document.body && scrollY < H / 2) start.click(); });
$("#soplar").addEventListener("click", () => { racha = Math.min(3, racha + 1.9); hasta = performance.now() + 6000; SONIDO.viento(); pide(); });
$("#portada").addEventListener("pointermove", e => { if (!mov) return; raton = e.clientX / W - .5; racha = Math.max(racha, Math.min(1.3, racha + Math.abs(e.movementX || 0) / W)); });

const bloque = $("#bloque"); bloque.append(PIXEL.bloque(false));
bloque.addEventListener("click", () => {
  SONIDO.golpe(); bloque.replaceChildren(PIXEL.bloque(true)); $("#pista").textContent = "Todavía es un secreto. Vuelve pronto.";
  if (mov) bloque.firstChild.animate({ transform: ["none", "translateY(-28px)", "none"] }, { duration: 220 });
});
$("#compartir").addEventListener("click", async e => {
  const b = e.currentTarget, d = { title: "Vejer Games", text: "Juegos en pixel art sobre Vejer de la Frontera", url: location.href.split("#")[0] };
  try { if (navigator.share) return await navigator.share(d); await navigator.clipboard.writeText(d.url); b.textContent = "Enlace copiado"; }
  catch (x) { if (x.name === "AbortError") return; b.textContent = "No se ha podido copiar"; }
  setTimeout(() => b.textContent = "Compartir", 2000);
});

/* entrar en un juego: el círculo se cierra, como en los 90 */
$("#juegos").addEventListener("click", e => {
  const a = e.target.closest(".jugar"); if (!a) return;
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault(); SONIDO.start();
  const j = JUEGOS.find(j => j.carpeta === a.dataset.j);
  /* la pantalla completa solo se puede pedir durante el toque, así que va antes que la animación */
  consola.hidden = false; consola.style.background = "none"; $("#salida").hidden = true; aCompleta();
  const r = a.getBoundingClientRect(), abre = () => { $("#iris")?.remove(); history.pushState({ juego: j.carpeta }, "", "#jugar/" + encodeURIComponent(j.carpeta)); abreJuego(j); };
  if (!mov) return abre();
  const d = document.createElement("div"), R = Math.hypot(innerWidth, innerHeight), x = r.left + r.width / 2, y = r.top + r.height / 2; d.id = "iris"; consola.append(d);
  d.animate([{ left: x - R + "px", top: y - R + "px", width: R * 2 + "px", height: R * 2 + "px" }, { left: x + "px", top: y + "px", width: 0, height: 0 }], { duration: 520, easing: "steps(18)", fill: "forwards" });
  setTimeout(abre, 540);
});

/* ---------- consola: abrir y cerrar juegos ---------- */
const consola = $("#consola"), lengua = $("#lengua"), opciones = $("#opciones"), deFondo = () => [...document.body.children].filter(e => e !== consola && !/SCRIPT|NOSCRIPT/.test(e.tagName));
const enCompleta = () => document.fullscreenElement || document.webkitFullscreenElement;
const puedeCompleta = !!(raiz.requestFullscreen || raiz.webkitRequestFullscreen);
/* en iPhone el navegador no lo permite: ahí el juego ocupa toda la ventana */
function aCompleta() { try { const p = consola.requestFullscreen ? consola.requestFullscreen({ navigationUI: "hide" }) : consola.webkitRequestFullscreen?.(); p?.catch?.(() => {}); } catch {} }
const despliega = v => { opciones.hidden = !v; lengua.setAttribute("aria-expanded", v); $("#completa").hidden = !puedeCompleta || !!enCompleta(); clearTimeout(lengua.reloj); if (v) lengua.reloj = setTimeout(() => despliega(false), 6000); };
let donde = 0;
function abreJuego(j) {
  donde = scrollY; jugando = j; SONIDO.pausa(true);
  consola.hidden = false; consola.style.background = ""; $("#salida").hidden = false; consola.setAttribute("aria-label", j.nombre); despliega(false);
  const f = document.createElement("iframe"); f.src = dentro(j, j.entrada || "index.html"); f.title = j.nombre; f.allow = "fullscreen; autoplay; gamepad; accelerometer; gyroscope"; f.allowFullscreen = true;
  f.addEventListener("load", () => { f.focus(); f.contentWindow?.focus(); });
  consola.querySelector("iframe")?.remove(); consola.prepend(f);
  raiz.classList.add("jugando"); deFondo().forEach(e => e.inert = true); document.title = j.nombre;
}
function cierraJuego() {
  if (!jugando) return;
  const j = jugando; jugando = null; consola.querySelector("iframe")?.remove(); consola.hidden = true;
  if (enCompleta()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  raiz.classList.remove("jugando"); deFondo().forEach(e => e.inert = false); document.title = "Vejer Games"; SONIDO.pausa(false);
  const el = document.getElementById(j.carpeta), ve = () => { mide(); scrollTo({ top: donde || el.offsetTop, behavior: "instant" }); };
  ve(); requestAnimationFrame(ve); el.querySelector(".jugar").focus({ preventScroll: true }); antes = 0; pide();
}
lengua.innerHTML = ico("", "", "....#", "...##", "..###", ".########", ".########", "..###", "...##", "....#");
lengua.addEventListener("click", () => despliega(opciones.hidden));
$("#completa").addEventListener("click", () => { aCompleta(); despliega(false); consola.querySelector("iframe")?.focus(); });
$("#volver").addEventListener("click", () => history.state?.juego ? history.back() : (history.replaceState(null, "", location.pathname + location.search), cierraJuego()));
const segunUrl = () => { const c = location.hash.startsWith("#jugar/") && decodeURIComponent(location.hash.slice(7)), j = c && JUEGOS.find(j => j.carpeta === c); if (j && !jugando) abreJuego(j); else if (!j) cierraJuego(); };
addEventListener("popstate", segunUrl);
/* opcional: el juego puede avisar de que hay partida en marcha y la lengüeta se aparta para no tapar sus mandos */
addEventListener("message", e => {
  if (!jugando || e.source !== consola.querySelector("iframe")?.contentWindow || e.data?.vejer !== "estado") return;
  $("#salida").hidden = !!e.data.jugando; if (e.data.jugando) despliega(false);
});
addEventListener("pageshow", e => { if (e.persisted) { antes = 0; pide(); } });

/* ---------- arranque ---------- */
raiz.classList.add(mov ? "mov" : "quieta"); iconos(); mide();
document.fonts.load('50px "Lilita One"', "VEJERGAMES").catch(() => {}).then(() => { haceTitulo(); pide(); });
arte.onload = pintaPueblo; pintaPueblo();
const medidor = new ResizeObserver(() => { if (!jugando && consola.hidden && (raiz.clientWidth !== W || Math.abs($("#portada").clientHeight - H) > 1)) mide(); });
medidor.observe($("#portada"));
history.scrollRestoration = "manual"; segunUrl();
pide();
}
