/* Sección de La Plaza de los Pescaítos. Usa el arte del propio juego y dos copias recortadas de su plaza.
   Las medidas de la lona son las del dibujo original: 1344 x 840. */
(window.ESCENAS ??= {}).pescaitos = (() => {
  const J = "pescaitos/juego/img/", A = { ranaLado: [0, 0, 172, 176], ranaFrente: [174, 0, 168, 176], ranaDetras: [344, 0, 168, 176], ranaDispara: [692, 0, 176, 168], geiser1: [340, 178, 156, 188], geiser2: [498, 178, 148, 180], naranja: [356, 368, 130, 162], azul: [488, 368, 130, 162], rosa: [620, 368, 130, 162], dorado: [752, 368, 130, 162] };
  const RANAS = [["ranaDetras", 530, 470, .33], ["ranaDetras", 812, 470, .33], ["ranaLado", 467, 500, .4, -1], ["ranaLado", 876, 500, .4, 1], ["ranaFrente", 572, 526, .44], ["ranaFrente", 770, 526, .44]];
  const PECES = [["naranja", 575, 210, 0], ["azul", 850, 290, .33], ["rosa", 790, 180, .66], ["dorado", 905, 220, .15]];
  const NINOS = ["alma", "manuel", "paco", "basma"];
  /* El juego de los niños: pasan, salen de plano y vuelven a entrar. Cada pase da, por niño,
     [sentido, retraso en el que sale, altura del carril, velocidad]; "para" los detiene en el centro a celebrar. */
  const PASES = [
    { n: [[1, 0, 0, 1], [1, 190, 34, 1], [1, 385, 8, 1], [1, 560, 40, 1]] },
    { n: [[-1, 420, 6, 1.3], [-1, 300, 36, 1.3], [-1, 170, 12, 1.3], [-1, 0, 30, 1.2]] },
    { n: [[1, 0, 4, 1.05], [1, 150, 30, 1.05], [1, 300, 4, 1.05], [1, 450, 30, 1.05]], para: 1.7 },
    { n: [[-1, 0, 0, 1.15], [1, 60, 46, 1.1], [-1, 210, 4, 1.15], [1, 270, 50, 1.1]] },
  ];
  const VEL = 235, FUERA = 130, CHORROS = [372, 972];
  const pieza = (n, c = "") => `<i class="${c}" style="width:${A[n][2]}px;height:${A[n][3]}px;background:url(${J}atlas.webp) -${A[n][0]}px -${A[n][1]}px"></i>`;
  const cambia = (e, n) => { if (e.n === n) return; e.n = n; e.style.width = A[n][2] + "px"; e.style.height = A[n][3] + "px"; e.style.backgroundPosition = `-${A[n][0]}px -${A[n][1]}px`; };
  /* coloca una pieza con los pies en x, y */
  const pon = (e, n, x, y, s, f = 1, giro = 0) => e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s * f},${s}) rotate(${giro}deg) translate(${-A[n][2] / 2}px,${-A[n][3]}px)`;

  const html = `<div class="lona">
    <img class="fondo" src="portada/img/pescaitos-fondo.webp" width="1344" height="840" alt="">
    <div class="suelo"><div class="losas"></div><img src="portada/img/pescaitos-suelo.webp" width="1344" height="840" alt="">${RANAS.map(r => pieza(r[0], "rana")).join("")}</div>
    ${PECES.map(p => pieza(p[0], "pez")).join("")}${pieza("geiser1", "geiser")}${pieza("geiser1", "geiser")}
    ${NINOS.map(n => `<i class="nino" style="width:288px;height:320px;background:url(${J}${n}.webp)"></i>`).join("")}</div>
    <style>#pescaitos .suelo i,#pescaitos .suelo img,#pescaitos .losas{position:absolute;left:0;top:0;transform-origin:0 0}#pescaitos .lona>i{display:block;transform-origin:0 0}
    #pescaitos .losas{top:836px;width:1344px;height:700px;background:linear-gradient(#a8916f,#a8916f) 0 58px/100% 3px no-repeat,linear-gradient(#a8916f,#a8916f) 0 158px/100% 4px no-repeat,linear-gradient(#a8916f,#a8916f) 0 300px/100% 5px no-repeat,#dcc4a1}</style>`;

  return {
    html,
    monta(el) {
      const $ = s => [...el.querySelectorAll(s)];
      this.p = { lona: $(".lona")[0], fondo: $(".fondo")[0], suelo: $(".suelo")[0], ranas: $(".rana"), peces: $(".pez"), chorros: $(".geiser"), ninos: $(".nino") };
    },
    mide(W, H) {
      const alto = W <= H, cx = alto ? .5 : .58;
      const s = alto ? Math.max(W / 1344, Math.min(W / 620, H * .6 / 815)) : Math.max(cx * W / 672, H / 815);
      const ver = H / s, y0 = alto ? -H * .25 / s : (815 - ver) * .55;
      this.p.lona.style.transform = `translate(${cx * W - 672 * s}px,${-y0 * s}px) scale(${s})`;
      const largo = ancho => ancho + FUERA * 2, A = W / s;
      /* cuánto dura cada pase, hasta que el último ha salido */
      this.dura = PASES.map(p => Math.max(...p.n.map(([, r, , v]) => (largo(A) + r) / (VEL * v))) + (p.para ? p.para + 1.4 : 0) + .5);
      this.m = { alto, x0: 672 - cx * W / s, ancho: W / s, pies: alto ? 742 : Math.min(778, y0 + ver - 14) };
      RANAS.forEach((r, i) => pon(this.p.ranas[i], r[0], r[1], r[2], r[3], r[4] || 1));
    },
    /* t: segundos */
    mueve(t, quieta) {
      if (quieta) t = (this.m.ancho * .5 + FUERA + 290) / VEL;
      const { alto, x0, ancho, pies } = this.m, p = this.p;
      PECES.forEach(([n, x, h, f], i) => {
        const k = (t * .32 + f) % 1, a = Math.min(1, k / .55), e = p.peces[i], d = x < 672 ? 1 : -1;
        e.style.opacity = a < 1 ? 1 : 0; pon(e, n, x + d * (a - .5) * 90, 505 - Math.sin(a * Math.PI) * h, .55, -d, (a - .5) * 90);
      });
      /* la rana de delante avisa y escupe; su chorro sale por detrás de los corredores */
      const c = (t * .4) % 1;
      p.chorros.forEach((e, i) => {
        const k = (c + i * .5) % 1, on = k < .3, n = (t * 9 | 0) % 2 ? "geiser1" : "geiser2"; cambia(e, n); e.style.opacity = on ? 1 : 0;
        pon(e, n, 672 + (i ? 300 : -300), 690, Math.min(1, k * 9 + .2) * .75);
        const r = p.ranas[4 + i], g = on ? "ranaDispara" : "ranaFrente"; if (r.n !== g) { cambia(r, g); pon(r, g, RANAS[4 + i][1], RANAS[4 + i][2], .44); }
      });
      const e = alto ? .5 : .62, sep = alto ? .8 : 1;
      let r = t % this.dura.reduce((a, b) => a + b), k = 0; while (r >= this.dura[k]) r -= this.dura[k++];
      const pase = PASES[k];
      NINOS.forEach((_, i) => {
        const [dir, retraso, carril, v] = pase.n[i], n = p.ninos[i]; let d = r * VEL * v - retraso * sep, f = -1, salto = 0;
        if (pase.para) {
          /* cada uno llega a su sitio, celebran juntos y siguen corriendo */
          const sitio = FUERA + ancho / 2 + (1.5 - i) * 125 * sep, llega = (sitio + retraso * sep) / (VEL * v), sigue = (FUERA + ancho / 2 + 190 * sep + 450 * sep) / (VEL * v) + pase.para - .5;
          if (r >= llega && r < sigue) { d = sitio; f = 9; salto = Math.abs(Math.sin((r - llega) * 7 + i)) * 16; } else if (r >= sigue) d = sitio + (r - sigue) * VEL * v;
        }
        const x = dir > 0 ? x0 - FUERA + d : x0 + ancho + FUERA - d;
        if (f < 0) {
          f = (((d / 44 + i) % 4) + 4) % 4 | 0;
          for (const c of CHORROS) { const l = Math.abs(x - c); if (l < 80) { f = 6; salto = Math.cos(l / 80 * Math.PI / 2) * 62; } }
        }
        n.style.backgroundPosition = `${-f * 288}px 0`;
        n.style.zIndex = 60 - carril;
        n.style.transform = `translate(${x.toFixed(1)}px,${(pies - carril - salto).toFixed(1)}px) scale(${e * dir},${e}) translate(-144px,-318px)`;
      });
    },
  };
})();
