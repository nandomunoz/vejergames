/* Música y efectos de la landing. Todo se genera aquí: no hay archivos de audio. */
window.SONIDO = (() => {
  let ac, mezcla, mus, buf, paso = 0, sig = 0, reloj = 0, puesto = false;
  const crea = () => {
    if (ac) return true;
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
    ac = new A(); mezcla = ac.createGain(); mezcla.gain.value = .5; mezcla.connect(ac.destination);
    mus = ac.createGain(); mus.gain.value = .55; mus.connect(mezcla);
    buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return true;
  };
  const nota = (f, t, d, tipo, v, sal, hasta) => {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(sal); o.start(t); o.stop(t + d + .02);
  };
  const ruido = (t, d, v, f, q, sal, hasta) => {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; s.loop = true; b.type = "bandpass"; b.frequency.setValueAtTime(f, t); if (hasta) b.frequency.linearRampToValueAtTime(hasta, t + d * .4); b.Q.value = q;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + (d > .5 ? d * .3 : .002)); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(b); b.connect(g); g.connect(sal); s.start(t, Math.random() * .5); s.stop(t + d + .02);
  };
  const hz = m => 440 * 2 ** ((m - 69) / 12);

  /* Ocho compases sobre la cadencia andaluza: la menor, sol, fa, mi. Un número es una nota; 0, sigue la anterior. */
  const MELODIA = [
    76, 0, 0, 74, 72, 0, 71, 0, 72, 0, 0, 0, 69, 0, 0, 0, 74, 0, 0, 72, 71, 0, 69, 0, 71, 0, 0, 0, 67, 0, 0, 0,
    72, 0, 0, 71, 69, 0, 67, 0, 69, 0, 70, 0, 72, 0, 69, 0, 68, 0, 71, 0, 74, 0, 71, 0, 68, 0, 0, 0, 64, 0, 0, 0,
    81, 0, 79, 0, 76, 0, 77, 0, 76, 0, 74, 0, 72, 0, 74, 0, 79, 0, 77, 0, 74, 0, 76, 0, 74, 0, 72, 0, 71, 0, 72, 0,
    77, 76, 74, 72, 74, 72, 71, 69, 72, 0, 69, 0, 65, 0, 69, 0, 68, 69, 71, 72, 74, 72, 71, 69, 68, 0, 0, 0, 76, 0, 0, 0];
  const ACORDES = [[45, 57, 60, 64], [43, 55, 59, 62], [41, 53, 57, 60], [40, 52, 56, 59]], P = .132;
  const toca = (i, t) => {
    const c = ACORDES[(i >> 4) % 4], k = i % 16, n = MELODIA[i % 128];
    if (n) { let l = 1; while (l < 4 && !MELODIA[(i + l) % 128]) l++; nota(hz(n), t, P * l * 1.1, "square", .1, mus); nota(hz(n) * 1.004, t + .03, P * l, "square", .03, mus); }
    if ([0, 6, 8, 14].includes(k)) nota(hz(c[0]), t, .26, "triangle", .32, mus);
    nota(hz(c[1 + [0, 1, 2, 1][k % 4]] + 12), t, .09, "triangle", .07, mus);
    if ([4, 7, 10, 12].includes(k)) ruido(t, .07, k === 4 || k === 12 ? .5 : .22, 1900, 1.4, mus);   /* palmas */
    if (k % 2 === 0) ruido(t, .025, .07, 8000, 1, mus);
  };
  const bucle = () => { if (!puesto || ac.state !== "running") return; if (sig < ac.currentTime) sig = ac.currentTime + .06; while (sig < ac.currentTime + .25) { toca(paso++, sig); sig += P; } };
  const pon = v => {
    puesto = v; clearInterval(reloj);
    if (v && crea()) { ac.resume(); reloj = setInterval(bucle, 60); } else if (ac) ac.suspend();
  };
  document.addEventListener("visibilitychange", () => { if (ac && puesto) document.hidden ? ac.suspend() : document.documentElement.classList.contains("jugando") || ac.resume(); });
  addEventListener("pagehide", () => ac && ac.suspend());
  addEventListener("pageshow", () => ac && puesto && !document.documentElement.classList.contains("jugando") && ac.resume());
  const ef = f => () => { if (puesto && ac) f(ac.currentTime + .01); };
  return {
    pausa: v => { if (ac && puesto) v ? ac.suspend() : ac.resume(); },
    pon, get puesto() { return puesto; },
    start: ef(t => [64, 69, 72, 76, 81].forEach((n, i) => nota(hz(n), t + i * .07, .16, "square", .16, mezcla))),
    boton: ef(t => { nota(520, t, .06, "square", .1, mezcla); nota(780, t + .05, .1, "square", .1, mezcla); }),
    viento: ef(t => { ruido(t, 2.6, .9, 350, 1.2, mezcla, 1300); ruido(t, 2.2, .3, 900, 4, mezcla, 2400); }),
    golpe: ef(t => { nota(160, t, .1, "square", .16, mezcla, 90); nota(988, t + .08, .08, "square", .12, mezcla); nota(1319, t + .16, .3, "square", .12, mezcla); }),
  };
})();
