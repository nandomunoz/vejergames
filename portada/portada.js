{
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const quieto = matchMedia("(prefers-reduced-motion:reduce)");
const raiz = document.documentElement;

/* ---------- La calle: una casa por juego ---------- */
const juegos = window.JUEGOS || [];
const listos = juegos.filter(j => j.listo);
const url = j => `${encodeURIComponent(j.carpeta)}/index.html`;
const portada = j => j.portada
  ? `<img src="${encodeURIComponent(j.carpeta)}/${esc(j.portada)}" alt="" loading="lazy">` : dibujo(j.dibujo);
/* macetas de colores colgadas en la cal, como en los patios */
const maceta = (x, y, c, f) => `<g transform="translate(${x} ${y})"><g fill="#2b7a3f"><circle cx="-7" cy="-8" r="8"/><circle cx="7" cy="-9" r="8"/><circle cx="0" cy="-15" r="8"/></g><g fill="${f}"><circle cx="-9" cy="-12" r="3"/><circle cx="4" cy="-18" r="3.4"/><circle cx="10" cy="-9" r="3"/></g><path fill="${c}" d="M-11-3h22L7 17H-7z"/><path fill="#0003" d="M4-3h7L7 17H3z"/><g fill="#fff"><circle cx="-4" cy="3" r="1.7"/><circle cx="2" cy="8" r="1.7"/><circle cx="-3" cy="12" r="1.5"/></g></g>`;
const macetas = i => `<svg class="macetas" viewBox="0 0 40 150" aria-hidden="true">${[0, 1, 2].map(k => maceta(k % 2 ? 24 : 15, 26 + k * 50, ["#1a56c4", "#1f8a4c", "#c9542e"][(i + k) % 3], ["#e0146e", "#e0243a", "#ffffff"][(i + k) % 3])).join("")}</svg>`;
const reja = `<svg viewBox="0 0 100 130" aria-hidden="true"><path fill="#cdb692" d="M0 0h100v130H0z"/><path fill="#26386e" d="M9 9h82v112H9z"/><path stroke="#0b1230" stroke-width="4" fill="none" d="M25 4v122M42 4v122M58 4v122M75 4v122M4 45h92M4 86h92"/></svg>`;
const casas = $("#casas");
$("#fuente").innerHTML = fuente;

casas.innerHTML = juegos.map((j, i) => {
  const tag = j.listo ? "a" : "button";
  return `<li><${tag} class="casa${j.listo ? " lista" : ""}" data-i="${i}" ${j.listo ? `href="${url(j)}"` : 'type="button"'} style="--puerta:${esc(j.puerta || "#1667d9")}">
    <h3 class="placa">${esc(j.nombre)}</h3>
    ${macetas(i)}<span class="portal"><span class="dentro">${portada(j)}</span><span class="hoja i"></span><span class="hoja d"></span></span>
    <span class="pie"><span>${esc(j.texto)}</span><b>${j.listo ? "Jugar" : "En obras"}</b></span>
  </${tag}></li>`;
}).join("");

$("#cuenta").textContent = !juegos.length ? "Todavía no hay vecinos en esta calle."
  : listos.length ? `${listos.length} ${listos.length > 1 ? "puertas abiertas" : "puerta abierta"} para jugar. Las entornadas siguen en obras.`
  : "Todas las casas están en obras. Llama y mira lo que se está preparando dentro.";

if (listos.length > 1) {
  const azar = $("#azar");
  const sortea = () => azar.href = url(listos[Math.floor(Math.random() * listos.length)]);
  azar.hidden = false; sortea(); addEventListener("pageshow", sortea);
}

/* Casas sin puerta para que la última fila no quede con huecos */
const rellena = () => {
  casas.querySelectorAll(".relleno").forEach(e => e.remove());
  const n = getComputedStyle(casas).gridTemplateColumns.split(" ").length;
  for (let k = (n - juegos.length % n) % n; k--;)
    casas.insertAdjacentHTML("beforeend", `<li class="relleno" aria-hidden="true"><div class="vacia">${reja}</div></li>`);
};

casas.addEventListener("click", e => {
  const c = e.target.closest(".casa");
  if (!c) return;
  if (!c.classList.contains("lista")) {
    const b = c.querySelector("b");
    clearTimeout(c.reloj);
    c.classList.add("toc", "abre");
    b.textContent = "Muy pronto";
    c.reloj = setTimeout(() => { c.classList.remove("toc", "abre"); b.textContent = "En obras"; }, 2600);
    return;
  }
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || quieto.matches) return;
  e.preventDefault();
  /* Entramos por la puerta: el dibujo crece hasta llenar la pantalla */
  const p = c.querySelector(".portal").getBoundingClientRect(), s = document.createElement("div");
  s.className = "salto";
  s.style.cssText = `left:${p.left}px;top:${p.top}px;width:${p.width}px;height:${p.height}px`;
  s.innerHTML = c.querySelector(".dentro").innerHTML;
  document.body.append(s);
  const z = Math.max(innerWidth / p.width, innerHeight / p.height) * 1.5;
  s.animate({ transform: ["none", `translate(${innerWidth / 2 - p.left - p.width * z / 2}px,${innerHeight / 2 - p.top - p.height * z * .56}px) scale(${z})`] },
    { duration: 480, easing: "cubic-bezier(.6,0,.9,.5)", fill: "forwards" });
  setTimeout(() => location.href = c.href, 440);
});
addEventListener("pageshow", () => document.querySelectorAll(".salto").forEach(e => e.remove()));

/* ---------- El pueblo ---------- */
const escena = $("#escena"), /* tres capas: lo quieto, lo que mueve el viento y el primer plano; así solo se repinta la del medio */
  svg = $("#pueblo"), vivo = $("#vivo"), frente = $("#frente"), lienzo = $("#aire"), ctx = lienzo.getContext("2d");
let W = 0, H = 0, aspas = [], ropa = [];

const pinta = () => {
  W = escena.clientWidth; H = escena.clientHeight;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  lienzo.width = W * dpr; lienzo.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (const s of [svg, vivo, frente]) s.setAttribute("viewBox", `0 0 ${W} ${H}`);
  let semilla = 11;
  const az = (a = 0, b = 1) => { semilla = semilla * 16807 % 2147483647; return a + (b - a) * semilla / 2147483647; };
  const movil = W < 700, u = Math.min(Math.max(.62, Math.min(1.25, W / 1150)), Math.max(.4, H / 560)), P = [], V = [], F = [];
  /* La silueta de Vejer: una franja blanca que sube en diagonal por la cresta hasta la iglesia */
  const tope = H * (movil ? .56 : .5), pie = H * (movil ? .76 : .8), fin = W * (movil ? .84 : .72);
  const cresta = x => {
    const q = Math.max(0, Math.min(1, (x + W * .1) / (fin + W * .1)));
    const c = pie - (pie - tope) * (q * q * (3 - 2 * q) * .55 + q * .45) + Math.sin(x / 47 / u) * 3 * u;
    const d = Math.max(0, x - fin) / (W - fin + 1);
    return c + Math.sin(Math.min(1, d * 1.7) * Math.PI) * H * .045 + d * H * .02;
  };
  const r = (x, y, w, h, c) => `<path fill="var(--${c})" d="M${x.toFixed(1)} ${y.toFixed(1)}h${w.toFixed(1)}v${h.toFixed(1)}h${(-w).toFixed(1)}z"/>`;

  /* estrellas, nubes y la campiña de La Janda al fondo */
  P.push(`<g class="estrellas" fill="#fff">${Array.from({ length: 60 }, () => `<circle cx="${az(0, W).toFixed()}" cy="${az(0, H * .6).toFixed()}" r="${az(.6, 1.9).toFixed(1)}"/>`).join("")}</g>`);
  const nube = (x, y, e) => `<path fill="var(--nube)" transform="translate(${x} ${y}) scale(${e})" d="M0 0q-4-20 22-20 10-28 42-18 18-22 44-4 34-10 40 18 26 2 24 24z"/>`;
  P.push(nube(W * .02, H * .62, u), nube(W * .3, H * .5, u * .7), nube(W * .78, H * .47, u * 1.1));
  P.push(`<path fill="var(--lejos)" d="M0 ${H * .8}Q${W * .2} ${H * .74} ${W * .45} ${H * .79}T${W} ${H * .74}V${H}H0z"/><path fill="var(--lejos2)" d="M0 ${H * .86}Q${W * .3} ${H * .8} ${W} ${H * .84}V${H}H0z"/>`);

  /* el monte */
  let d = `M0 ${H}`;
  for (let x = 0; x <= W + 16; x += 16) d += `L${x} ${(cresta(x) + 4).toFixed(1)}`;
  P.push(`<path fill="var(--cerro)" d="${d}V${H}z"/>`);

  const ventana = (x, y, w, h) => r(x, y, w, h, az() < .5 ? "luz" : "vano");
  /* casa de azotea plana, con pretil, algún casetón y alguna baranda */
  const casita = (x, y, w, h) => {
    const l = w * .24, a = y - h;
    let s = r(x, a, w, h + 16 * u, az() < .3 ? "cal2" : "cal") + r(x + w - l, a, l, h + 16 * u, "sombra");
    const t = az();
    if (t < .22) { const k = w * .36; s += r(x + w * .12, a - 11 * u, k, 12 * u, "cal") + r(x + w * .12 + k * .7, a - 11 * u, k * .3, 12 * u, "sombra"); }
    else if (t < .36) s += `<path fill="none" stroke="var(--vano)" stroke-width="1" d="M${x} ${a - 6 * u}h${w - l}${Array.from({ length: 7 }, (_, i) => `M${x + (w - l) * i / 6} ${a - 6 * u}v${6 * u}`).join("")}"/>`;
    else if (t < .43) s += r(x - 1, a - 3 * u, w + 2, 5 * u, "teja");
    const n = Math.max(1, Math.floor((w - l) / (14 * u)));
    for (let p = 0; p < (h > 44 * u ? 2 : 1); p++) for (let i = 0; i < n; i++)
      if (az() < .78) s += ventana(x + (w - l) * (i + .5) / n - 2.6 * u, a + 9 * u + p * 19 * u, 5.2 * u, 8 * u);
    return s;
  };
  /* merlones acabados en pirámide, como los de la muralla */
  const merlones = (x, y, n, p) => Array.from({ length: n }, (_, i) => `M${x + i * p} ${y}v-7l${p * .31}-8 ${p * .31} 8v7z`).join("");
  const torreon = (x, y, e, w = 46, h = 84) => `<g transform="translate(${x} ${y}) scale(${e})"><path fill="var(--piedra)" d="M0 24V${-h}h${w}V24z${merlones(0, -h, 4, w / 3.6)}"/><path fill="var(--piedra2)" d="M${w * .68} 24V${-h}h${w * .32}V24z"/><path fill="var(--vano)" d="M${w * .28} ${-h * .6}h6v11h-6zM${w * .28} ${-h * .25}h6v11h-6z"/></g>`;
  const muralla = (x, y, e, inc) => `<g transform="translate(${x} ${y}) skewY(${inc}) scale(${e})"><path fill="var(--piedra)" d="M0 20V-22h130V20z${merlones(1, -22, 10, 13)}"/><path fill="var(--piedra2)" d="M0 4h130v16H0z"/></g>`;
  /* Divino Salvador: la mole de piedra con rosetón y contrafuertes, y la torre con su aguja */
  const iglesia = (x, y, e) => `<g transform="translate(${x} ${y}) scale(${e})"><path fill="var(--piedra)" d="M-112 20v-76h34v-22h62l44 22h18v76z"/><path fill="var(--piedra2)" d="M-16-78l44 22h18v76h-62z"/>
    <path fill="var(--piedra)" d="M-14-64h8v84h-8zM6-54h8v74H6zM26-50h7v70h-7z"/><circle cx="-47" cy="-56" r="12" fill="var(--piedra2)"/><circle cx="-47" cy="-56" r="7.5" fill="var(--vano)"/><path fill="var(--piedra2)" d="M-64 20v-26q2-14 17-22 15 8 17 22v26z"/><path fill="var(--vano)" d="M-56 20V-4h18v24z"/>
    <path fill="var(--piedra)" d="M46 20v-134h34V20z"/><path fill="var(--piedra2)" d="M69 20v-134h11V20z"/><path fill="var(--piedra)" d="M41-114h44v-6H41zM44-78h38v-4H44z"/><path fill="var(--luz)" d="M53-86v-15a7 7 0 0 1 14 0v15z"/><path fill="var(--piedra)" d="M44-120l19-50 19 50z"/><path fill="var(--piedra2)" d="M63-170l19 50H69z"/><path stroke="var(--vano)" stroke-width="2" d="M63-168v-14M59-177h8"/></g>`;
  /* molino ancho, caperuza de óxido, aspas de palo y el palo de gobierno */
  const molino = (x, y, e) => `<g transform="translate(${x} ${y}) scale(${e})"><path stroke="#4b3a2e" stroke-width="4" stroke-linecap="round" d="M24-50L68 14"/><path fill="var(--cal)" d="M-31 14l2-62h58l2 62z"/><path fill="var(--sombra)" d="M11-48h18l2 62H13z"/><path fill="var(--oxido)" d="M-33-46L-3-82h6l30 36q-33 7-66 0z"/><path fill="#0003" d="M0-82h3l30 36q-10 2-19 3z"/><path fill="var(--vano)" d="M-5 14v-26H8v26zM-18-34h8v9h-8z"/>
    <g class="aspas" data-y="-52" data-x="-24"><path fill="none" stroke="#4b3a2e" stroke-width="3" stroke-linecap="round" d="M0-50V50M-50 0H50"/><path fill="none" stroke="#4b3a2e" stroke-width=".9" d="M0-50L50 0 0 50-50 0z"/><circle r="4.5" fill="#2f2018"/></g></g>`;
  const palmera = (x, y, e) => `<g transform="translate(${x} ${y}) scale(${e})"><path stroke="#7a5a3a" stroke-width="6" fill="none" d="M0 14V-52"/><path fill="none" stroke="var(--palma)" stroke-width="5" stroke-linecap="round" d="M0-54q-18-14-30 6M0-54q18-14 30 6M0-54q-24 0-25 24M0-54q24 0 25 24M0-54q-8-20-22-20M0-54q8-20 22-20M0-54q-8 8-10 26M0-54q8 8 10 26M0-54v-22"/></g>`;

  /* molinos en la loma de la derecha */
  for (const [q, e] of movil ? [[.91, .62]] : [[.84, 1.05], [.95, .8]]) V.push(molino(W * q, cresta(W * q) - 6 * u, e * u * 1.15));

  const ini = W * (movil ? -.05 : .05), filas = movil ? 6 : 6, paso0 = H * .034;
  const ix = W * (movil ? .6 : .585);
  P.push(iglesia(ix, cresta(ix) - 20 * u, u * 1.12), palmera(ix - 138 * u, cresta(ix - 138 * u) - 24 * u, u), palmera(ix - 112 * u, cresta(ix - 112 * u) - 22 * u, u * .8));
  for (let f = 0; f < filas; f++) {
    for (let x = ini + az(0, 40) * u; x < fin;) {
      const w = az(26, 60) * u, q = (x + w / 2 - ini) / (fin - ini), hueco = Math.sqrt(Math.max(0, Math.sin(Math.min(1, q) * Math.PI)));
      const y = cresta(x + w / 2) + f * paso0 * hueco + 4 * u;
      if (f === 0 || hueco > .3 + f * .07) P.push(casita(x, y, w, az(24, 50) * u));
      x += w - 1;
    }
    if (f === 1) P.push(torreon(W * .37, cresta(W * .37) + 12 * u, u * 1.15));
    if (f === 3) P.push(torreon(W * .2, cresta(W * .2) + 30 * u, u * .95, 58, 62), muralla(W * .2 + 52 * u, cresta(W * .2 + 52 * u) + 40 * u, u * .95, -Math.atan2(cresta(W * .2) - cresta(W * .2 + 170 * u), 170 * u) * 57));
  }
  /* arboleda de la ladera: copas de atrás adelante */
  const copas = [];
  for (let k = 0; k < (movil ? 110 : 230); k++) {
    const x = az(-20, W + 20), q = Math.max(0, Math.min(1, (x - ini) / (fin - ini)));
    const y0 = cresta(x) + (filas - .6) * paso0 * Math.sqrt(Math.sin(q * Math.PI)) + 20 * u;
    const y = y0 + (H * 1.02 - y0) * az() ** .8; copas.push([y, x, az(13, 26) * u * (.7 + .8 * (y - y0) / (H - y0 + 1)), az()]);
  }
  copas.sort((a, b) => a[0] - b[0]).forEach(([y, x, t, c]) => P.push(`<ellipse cx="${x.toFixed()}" cy="${y.toFixed()}" rx="${(t * 1.3).toFixed()}" ry="${t.toFixed()}" fill="var(--${c < .4 ? "cerro" : c < .75 ? "cerro2" : "ladera"})"/><ellipse cx="${(x - t * .3).toFixed()}" cy="${(y - t * .35).toFixed()}" rx="${(t * .7).toFixed()}" ry="${(t * .45).toFixed()}" fill="#ffffff12"/>`));

  /* tendedero */
  const ly = H * .78, n = movil ? 5 : Math.min(11, Math.round(W / 140)), paso = (W + 40) / n;
  const cuerda = x => ly + Math.sin(x / W * Math.PI) * H * .055;
  V.push(`<path fill="none" stroke="#14213f" stroke-width="2.5" d="M-10 ${cuerda(0)}${Array.from({ length: 21 }, (_, i) => `L${W * i / 20} ${cuerda(W * i / 20).toFixed(1)}`).join("")}"/>`);
  const col = ["#ffffff", "#ffd02e", "#1667d9", "#ffffff", "#e0146e"];
  ropa = [];
  for (let i = 0; i < n; i++) {
    /* el centro se deja libre en pantallas anchas para que se vea el pueblo */
    const x = -10 + paso * i + paso * .14, w = paso * az(.5, .72), m = Math.abs((x + w / 2) / W - .5);
    if (m < (movil ? .18 : .24)) continue;
    ropa.push({ x, w, y: cuerda(x), y2: cuerda(x + w), h: Math.min(H * .15, az(64, 104) * Math.max(u, .8)), f: az(0, 6) });
    V.push(`<g class="paño"><path fill="${col[ropa.length % 5]}"/><path fill="#0000001f"/><path fill="#8a5a2c" d="M${x + 3} ${cuerda(x) - 5}h4v11h-4zM${x + w - 7} ${cuerda(x + w) - 5}h4v11h-4z"/></g>`);
  }
  /* pretil ondulado de la azotea desde la que miramos, con su buganvilla */
  const on = 46 * u, pr = H - 20 * u;
  let pv = `M-10 ${H + 2}V${pr}`;
  for (let x = -10; x < W + on; x += on) pv += `q${on / 2} ${-34 * u} ${on} 0`;
  F.push(`<path fill="var(--muro)" d="${pv}V${H + 2}z"/>`);
  const mata = (x0, y0, a, b, n) => { for (let i = 0; i < n; i++) { const g = az(0, 6.28), m = Math.sqrt(az()), x = x0 + Math.cos(g) * a * m, y = y0 + Math.sin(g) * b * m, t = az(6, 13) * u;
    F.push(`<path transform="translate(${x.toFixed()} ${y.toFixed()}) rotate(${az(0, 90).toFixed()}) scale(${(t / 10).toFixed(2)})" fill="${i % 5 === 0 ? "#2b7a3f" : ["#e0146e", "#c40d5b", "#f2458f"][i % 3]}" d="M0 0Q-14-6-8-15 2-18 0 0 8-16 15-8 18 2 0 0 14 8 5 15-6 16 0 0-16 8-15-2-10-8 0 0z"/>`); } };
  mata(W + 4, H * .93, W * (movil ? .2 : .15), H * .11, movil ? 60 : 130); mata(-6, H * .99, W * .09, H * .06, 45);
  svg.innerHTML = P.join(""); vivo.innerHTML = V.join(""); frente.innerHTML = F.join("");
  aspas = [...vivo.querySelectorAll(".aspas")];
  vivo.querySelectorAll(".paño").forEach((g, i) => { ropa[i].a = g.children[0]; ropa[i].b = g.children[1]; });
  mueve(0);
};

/* ---------- El levante (sopla del este: de derecha a izquierda) ---------- */
const titulo = $("#titulo");
titulo.innerHTML = [..."Vejer Games"].map(c => c === " " ? '<span class="hueco"></span>' : `<span aria-hidden="true">${c}</span>`).join("");
const letras = [...titulo.children].filter(e => !e.className).map((el, i) => ({ el, x: 0, y: 0, g: 0, vx: 0, vy: 0, vg: 0, k: .7 + (i * 37 % 10) / 14 }));
let viento = .25, racha = 0, giro = 20, reloj = 0, petalos = [];
/* Con "reducir movimiento" nada se mueve solo; el levante sopla unos segundos si se pide con el botón */
let hasta = 0;
const parado = () => quieto.matches && performance.now() > hasta;

const mueve = dt => {
  reloj += dt;
  racha = Math.max(0, racha - dt * .8);
  viento += ((parado() ? .25 : .25 + .1 * Math.sin(reloj * .7) + racha) - viento) * Math.min(1, dt * 4);
  giro -= dt * (25 + viento * 260);
  for (const a of aspas) a.setAttribute("transform", `translate(${a.dataset.x} ${a.dataset.y}) rotate(${giro.toFixed(1)})`);
  for (const p of ropa) {
    const ang = Math.min(1.35, viento * .75) + Math.sin(reloj * (2 + viento * 3) + p.f) * .09, o = Math.sin(reloj * (4 + viento * 5) + p.f) * (4 + viento * 7);
    const dx = -Math.sin(ang) * p.h, dy = Math.cos(ang) * p.h, { x, y, y2 } = p, b = x + p.w;
    const q = (i, c) => `M${i} ${i === x ? y : (y + y2) / 2}L${b} ${y2}Q${b + dx / 2 + o} ${y2 + dy / 2} ${b + dx} ${y2 + dy}Q${(i + b) / 2 + dx} ${y + dy + o + c} ${i + dx} ${y + dy - o * .4}Q${i + dx / 2 + o} ${y + dy / 2} ${i} ${i === x ? y : (y + y2) / 2}z`;
    p.a.setAttribute("d", q(x, 5)); p.b.setAttribute("d", q(x + p.w * .62, 2));
  }
  if (!dt) return;
  for (const l of letras) {
    const f = Math.max(0, viento - .6) * l.k;
    l.vx += (-f * W * 1.9 - l.x * 26 - l.vx * 4.2) * dt; l.x += l.vx * dt;
    l.vy += (-f * 420 * Math.sin(reloj * 5 + l.k * 20) - l.y * 30 - l.vy * 4) * dt; l.y += l.vy * dt;
    l.vg += (-f * 420 - l.g * 30 - l.vg * 3.4) * dt; l.g += l.vg * dt;
    l.el.style.transform = `translate(${l.x.toFixed(1)}px,${l.y.toFixed(1)}px) rotate(${l.g.toFixed(1)}deg)`;
  }
  /* brácteas de buganvilla */
  if (petalos.length < 90 && Math.random() < dt * (3 + viento * 45))
    petalos.push({ x: W + 20, y: Math.random() * H, r: 3 + Math.random() * 5, v: .6 + Math.random(), f: Math.random() * 6, c: Math.random() < .7 ? "#e0146e" : "#f2458f" });
  ctx.clearRect(0, 0, W, H);
  petalos = petalos.filter(p => p.x > -30);
  for (const p of petalos) {
    p.x -= (50 + viento * 560) * p.v * dt; p.y += Math.sin(reloj * 3 + p.f) * 40 * dt + 8 * dt;
    ctx.fillStyle = p.c; ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.r * (1 + viento * .4), p.r * (.35 + .3 * Math.abs(Math.sin(reloj * 4 + p.f))), reloj * 2 + p.f, 0, 7); ctx.fill();
  }
};

$("#soplar").addEventListener("click", () => { racha = Math.min(3, racha + 1.9); hasta = performance.now() + 6000; escena.scrollIntoView({ block: "start" }); arranca(); });
/* pasar el dedo o el ratón por el cielo también levanta aire */
escena.addEventListener("pointermove", e => quieto.matches || (racha = Math.min(1.6, Math.max(racha, racha + Math.abs(e.movementX || 0) / W * 1.2))));
$("#compartir").addEventListener("click", async e => {
  const b = e.currentTarget, datos = { title: "Vejer Games", text: "Un pueblo blanco lleno de juegos", url: location.href.split("#")[0] };
  try {
    if (navigator.share) return await navigator.share(datos);
    await navigator.clipboard.writeText(datos.url); b.textContent = "Enlace copiado";
  } catch (x) { if (x.name === "AbortError") return; b.textContent = "No se ha podido copiar"; }
  setTimeout(() => b.textContent = "Compartir", 2000);
});
$("#astro").addEventListener("click", () => raiz.classList.toggle("noche"));

let antes = 0, visible = true, cuadro = 0;
const anda = t => {
  cuadro = 0;
  if (parado()) { reposo(); return; }
  mueve(Math.min(.033, antes ? (t - antes) / 1000 : .016)); antes = t;
  parado() ? reposo() : arranca();
};
const reposo = () => { antes = 0; petalos = []; ctx.clearRect(0, 0, W, H); for (const l of letras) { l.x = l.y = l.g = l.vx = l.vy = l.vg = 0; l.el.style.transform = ""; } };
const arranca = () => { if (visible && !cuadro && !parado()) cuadro = requestAnimationFrame(anda); };
const vigia = new IntersectionObserver(([e]) => { visible = e.isIntersecting; antes = 0; arranca(); });
vigia.observe(escena);
quieto.addEventListener("change", arranca);

const medidor = new ResizeObserver(() => { if (escena.clientWidth !== W || Math.abs(escena.clientHeight - H) > 1) pinta(); });
medidor.observe(escena);
addEventListener("resize", rellena);
pinta(); rellena(); arranca();
}
