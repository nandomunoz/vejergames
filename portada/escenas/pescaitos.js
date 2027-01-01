/* Sección de La Plaza de los Pescaítos. Usa el arte del propio juego y dos copias recortadas de su plaza.
   Las medidas de la lona son las del dibujo original: 1344 x 840. */
(window.ESCENAS ??= {}).pescaitos = (() => {
  const J = "pescaitos/juego/img/", A = { ranaLado: [0, 0, 172, 176], ranaFrente: [174, 0, 168, 176], ranaDetras: [344, 0, 168, 176], ranaDispara: [692, 0, 176, 168], geiser1: [340, 178, 156, 188], geiser2: [498, 178, 148, 180],
    naranja: [356, 368, 130, 162], azul: [488, 368, 130, 162], rosa: [620, 368, 130, 162], dorado: [752, 368, 130, 162], rey: [0, 532, 136, 160] };
  const RANAS = [["ranaDetras", 530, 470, .33], ["ranaDetras", 812, 470, .33], ["ranaLado", 467, 500, .4, -1], ["ranaLado", 876, 500, .4, 1], ["ranaFrente", 572, 526, .44], ["ranaFrente", 770, 526, .44]];
  const PECES = [["naranja", 575, 210, 0], ["azul", 850, 290, .33], ["rosa", 790, 180, .66], ["dorado", 905, 220, .15]];
  const NINOS = [["alma", 0, 0], ["manuel", 190, 34], ["paco", 385, 8], ["basma", 560, 40]];
  const pieza = (n, c = "") => `<i class="${c}" style="width:${A[n][2]}px;height:${A[n][3]}px;background:url(${J}atlas.webp) -${A[n][0]}px -${A[n][1]}px"></i>`;
  const cambia = (e, n) => { if (e.n === n) return; e.n = n; e.style.width = A[n][2] + "px"; e.style.height = A[n][3] + "px"; e.style.backgroundPosition = `-${A[n][0]}px -${A[n][1]}px`; };
  /* coloca una pieza con los pies en x, y */
  const pon = (e, n, x, y, s, f = 1, giro = 0) => e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s * f},${s}) rotate(${giro}deg) translate(${-A[n][2] / 2}px,${-A[n][3]}px)`;

  const html = `<div class="lona">
    <img class="fondo" src="portada/img/pescaitos-fondo.webp" width="1344" height="840" alt="">
    <div class="suelo"><div class="losas"></div><img src="portada/img/pescaitos-suelo.webp" width="1344" height="840" alt="">${RANAS.map(r => pieza(r[0], "rana")).join("")}</div>
    ${PECES.map(p => pieza(p[0], "pez")).join("")}${pieza("geiser1", "geiser")}${pieza("geiser1", "geiser")}
    ${NINOS.map(n => `<i class="nino" style="width:288px;height:320px;background:url(${J}${n[0]}.webp)"></i>`).join("")}</div>
    <div class="delante">${pieza("rey")}</div>
    <style>#pescaitos .suelo i,#pescaitos .suelo img,#pescaitos .losas{position:absolute;left:0;top:0;transform-origin:0 0}#pescaitos .lona>i,#pescaitos .delante i{display:block;transform-origin:0 0}
    #pescaitos .losas{top:836px;width:1344px;height:700px;background:linear-gradient(#a8916f,#a8916f) 0 58px/100% 3px no-repeat,linear-gradient(#a8916f,#a8916f) 0 158px/100% 4px no-repeat,linear-gradient(#a8916f,#a8916f) 0 300px/100% 5px no-repeat,#dcc4a1}</style>`;

  return {
    html,
    monta(el) {
      const $ = s => [...el.querySelectorAll(s)];
      this.p = { lona: $(".lona")[0], fondo: $(".fondo")[0], suelo: $(".suelo")[0], ranas: $(".rana"), peces: $(".pez"), chorros: $(".geiser"), ninos: $(".nino"), del: $(".delante") };
    },
    mide(W, H) {
      const alto = W <= H, cx = alto ? .5 : .58;
      const s = alto ? Math.max(W / 1344, Math.min(W / 620, H * .6 / 815)) : Math.max(cx * W / 672, H / 815);
      const ver = H / s, y0 = alto ? -H * .25 / s : (815 - ver) * .55;
      this.m = { cx, W, H, s, alto, x: cx * W - 672 * s, y: -y0 * s, x0: 672 - cx * W / s, ancho: W / s, pies: alto ? 742 : Math.min(778, y0 + ver - 14) };
      RANAS.forEach((r, i) => pon(this.p.ranas[i], r[0], r[1], r[2], r[3], r[4] || 1));
    },
    /* m: -1,5 entrando, 0 centrada, 1,5 saliendo.  q: avance de 0 a 1 mientras está fija.  t: segundos */
    mueve({ m, q, t }) {
      const { W, H, s, alto, x0, ancho, pies } = this.m, p = this.p, u = H / s;
      /* la plaza va entera: jardineras, bancos y palmeras pisan casas y suelo, y separarlos los duplicaría.
         Se acerca despacio mientras se hace scroll; la profundidad la dan cielo, peces, niños y logo */
      const ys = m * .03 * u, z = 1 + (m + 1.5) * .035, ox = this.m.cx * W, oy = this.m.y + 480 * s;
      p.lona.style.transform = `translate(${(ox - 672 * s * z).toFixed(1)}px,${(oy - 480 * s * z).toFixed(1)}px) scale(${(s * z).toFixed(4)})`;
      p.fondo.style.transform = p.suelo.style.transform = `translateY(${ys.toFixed(1)}px)`;
      PECES.forEach(([n, x, h, f], i) => {
        const k = (q * 1.6 + t * .32 + f) % 1, a = Math.min(1, k / .55), e = p.peces[i], d = x < 672 ? 1 : -1;
        e.style.opacity = a < 1 ? 1 : 0; pon(e, n, x + d * (a - .5) * 90, 505 + ys - Math.sin(a * Math.PI) * h, .55, -d, (a - .5) * 90);
      });
      /* la rana de delante avisa y escupe; su chorro sale por detrás de los corredores */
      const c = (t * .4 + q) % 1;
      p.chorros.forEach((e, i) => {
        const k = (c + i * .5) % 1, on = k < .3, n = (t * 9 | 0) % 2 ? "geiser1" : "geiser2"; cambia(e, n); e.style.opacity = on ? 1 : 0;
        pon(e, n, 672 + (i ? 300 : -300), 690 + ys, Math.min(1, k * 9 + .2) * .75);
        const r = p.ranas[4 + i], g = on ? "ranaDispara" : "ranaFrente"; if (r.n !== g) { cambia(r, g); pon(r, g, RANAS[4 + i][1], RANAS[4 + i][2], .44); }
      });
      const e = alto ? .5 : .62, vuelta = ancho + 330, lleva = t * 165 + (q + .35) * ancho * .95;
      NINOS.forEach(([, dx, dy], i) => {
        const x = x0 - 120 + ((lleva - dx * (alto ? .8 : 1) + vuelta * 2) % vuelta), n = p.ninos[i], f = ((x / 46 + i) | 0) % 4;
        n.style.backgroundPosition = `${-f * 288}px 0`;
        n.style.transform = `translate(${x.toFixed(1)}px,${(pies - m * (m > 0 ? .012 : .07) * u - dy).toFixed(1)}px) scale(${e}) translate(-144px,-318px)`;
      });
      /* primer plano: se mueve más que nadie */
      const g = Math.max(.9, Math.min(2.6, H / 420)) * (alto ? .75 : 1);
      const v = q * 1.25 - .1; pon(p.del[0], "rey", W * (1.08 - v * 1.15), H * (.72 - Math.sin(Math.max(0, Math.min(1, v)) * Math.PI) * .42), g * .8, -1, -50 + v * 100);
      p.del[0].style.opacity = alto ? 0 : 1;
    },
  };
})();
