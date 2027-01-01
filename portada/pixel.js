/* Arte de píxel hecho por código para el marco común: cielo, nubes, sol, logo y azulejo */
window.PIXEL = (() => {
  const lienzo = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  /* degradado con trama, como en una consola con pocos colores */
  const trama = (c, w, h, colores) => {
    c.width = w; c.height = h;
    const g = c.getContext("2d"), o = g.createImageData(w, h), C = colores.map(hex), n = C.length - 1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const t = Math.min(.9999, y / h) * n, k = Math.floor(t), m = C[Math.min(n, k + (t - k > (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16 ? 1 : 0))], i = (y * w + x) * 4;
      o.data[i] = m[0]; o.data[i + 1] = m[1]; o.data[i + 2] = m[2]; o.data[i + 3] = 255;
    }
    g.putImageData(o, 0, 0);
    return c;
  };

  const NUBES = [[[14, 22, 9], [27, 15, 13], [42, 12, 12], [55, 19, 11], [66, 24, 7]], [[10, 18, 7], [21, 13, 10], [34, 17, 9], [43, 20, 6]], [[16, 26, 11], [32, 16, 15], [50, 20, 13], [66, 13, 12], [82, 22, 11], [94, 27, 7]]];
  const nube = (i, noche) => {
    const B = NUBES[i % 3], w = Math.max(...B.map(b => b[0] + b[2])) + 3, h = 33, c = lienzo(w, h), g = c.getContext("2d");
    const T = noche ? ["#3b4a9c", "#5566b8", "#7f8ed6"] : ["#9fd4f5", "#dff1fc", "#ffffff"];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const den = (dx, dy) => B.some(b => (x + dx - b[0]) ** 2 + (y + dy - b[1]) ** 2 < b[2] ** 2);
      if (!den(0, 0) || y > 27) continue;
      const t = y > 23 || !den(3, 4) ? 0 : den(-4, -6) && y < 18 ? 2 : 1;
      g.fillStyle = T[t === 1 && (x + y) % 2 && y < 20 ? 2 : t]; g.fillRect(x, y, 1, 1);
    }
    return c;
  };

  const astro = noche => {
    const c = lienzo(28, 28), g = c.getContext("2d");
    for (let y = 0; y < 28; y++) for (let x = 0; x < 28; x++) {
      const d = Math.hypot(x - 13.5, y - 13.5); if (d > 13.6) continue;
      let k = noche ? (d > 12 ? "#c3cbe8" : "#f2f0dc") : d > 12 ? "#ffb31a" : Math.hypot(x - 10, y - 9) < 7 ? "#fff6c2" : "#ffe169";
      if (noche && [[9, 9, 3.2], [18, 17, 4], [19, 8, 1.8], [10, 19, 1.6]].some(m => Math.hypot(x - m[0], y - m[1]) < m[2])) k = "#cfd2cf";
      g.fillStyle = k; g.fillRect(x, y, 1, 1);
    }
    return c;
  };

  /* letra de logo: relleno naranja, canto y contorno marino, sin suavizado */
  const letra = (ch, px = 50) => {
    const m = lienzo(1, 1).getContext("2d"), F = `${px}px "Lilita One"`; m.font = F;
    const o = 5, w = Math.ceil(m.measureText(ch).width) + o * 2, h = Math.round(px * .74) + o * 2 + 5, base = Math.round(px * .74) + o;
    const capa = pinta => { const c = lienzo(w, h), g = c.getContext("2d"); g.font = F; g.lineJoin = "round"; pinta(g);
      const d = g.getImageData(0, 0, w, h); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 120 ? 255 : 0; g.putImageData(d, 0, 0); return c; };
    const c = lienzo(w, h), g = c.getContext("2d");
    const borde = capa(g => { g.strokeStyle = g.fillStyle = "#0b1a4a"; g.lineWidth = o * 2 - 1; g.strokeText(ch, o, base); g.fillText(ch, o, base); });
    for (let k = 4; k >= 0; k--) g.drawImage(borde, 0, k);
    const cara = (c1, dy) => capa(g => { g.fillStyle = c1; g.fillText(ch, o, base + dy); });
    g.drawImage(cara("#c2461a", 0), 0, 0);
    const luz = capa(g => { const d = g.createLinearGradient(0, o, 0, base); d.addColorStop(0, "#ffe169"); d.addColorStop(.42, "#ffc23a"); d.addColorStop(.43, "#ff9d2a"); d.addColorStop(1, "#f97a1f"); g.fillStyle = d; g.fillText(ch, o, base - 2);
      g.globalCompositeOperation = "destination-in"; g.fillText(ch, o, base); });
    g.drawImage(luz, 0, 0);
    c.style.height = h / px + "em"; c.style.width = w / px + "em"; c.style.margin = `0 ${-o * .62 / px}em`;
    return c;
  };

  const AZULEJO = ["ybbyybby", "bywwwwyb", "bwbyybwb", "ywyggywy", "ywyggywy", "bwbyybwb", "bywwwwyb", "ybbyybby"], COL = { y: "#f0bf34", b: "#1d4fb8", w: "#f4ecd2", g: "#2f8f5b" };
  const azulejo = (g, X, Y) => AZULEJO.forEach((f, y) => [...f].forEach((c, x) => { g.fillStyle = COL[c]; g.fillRect(X + x, Y + y, 1, 1); }));
  const cenefa = () => { const c = lienzo(8, 10), g = c.getContext("2d"); g.fillStyle = "#0b1a4a"; g.fillRect(0, 0, 8, 10); azulejo(g, 0, 1); return c.toDataURL(); };

  /* placa de azulejos con texto */
  const placa = (texto, px = 30) => {
    const m = lienzo(1, 1).getContext("2d"), F = `${px}px "Lilita One"`; m.font = F;
    const tw = Math.ceil([...texto].reduce((a, c) => a + m.measureText(c).width + 2, 0)), w = Math.ceil((tw + 30) / 8) * 8 + 4, h = 52, c = lienzo(w, h), g = c.getContext("2d");
    g.fillStyle = "#0b1a4a"; g.fillRect(1, 0, w - 2, h); g.fillRect(0, 1, w, h - 2);
    for (let x = 2; x < w - 2; x += 8) for (let y = 2; y < h - 3; y += 8) if (x < 8 || x > w - 12 || y < 8 || y > h - 12) azulejo(g, x, y);
    g.fillStyle = "#1d4fb8"; g.fillRect(10, 10, w - 20, h - 20); g.fillStyle = "#3d74e0"; g.fillRect(10, 10, w - 20, 2);
    const t = lienzo(w, h), q = t.getContext("2d"); q.font = F; q.fillStyle = "#fff"; let x = (w - tw) / 2 + 1; for (const l of texto) { q.fillText(l, Math.round(x), h / 2 + px * .36); x += q.measureText(l).width + 2; }
    const d = q.getImageData(0, 0, w, h); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 120 ? 255 : 0; q.putImageData(d, 0, 0);
    const s = lienzo(w, h), k = s.getContext("2d"); k.drawImage(t, 0, 0); k.globalCompositeOperation = "source-in"; k.fillStyle = "#0b1a4a"; k.fillRect(0, 0, w, h);
    for (const [a, b] of [[0, 2], [2, 2], [-1, 0], [1, 0], [0, -1]]) g.drawImage(s, a, b);
    g.drawImage(t, 0, 0);
    c.style.height = h / 50 * .9 + "em"; c.style.width = w / 50 * .9 + "em";
    return c;
  };

  const bloque = gastado => {
    const c = lienzo(32, 32), g = c.getContext("2d");
    g.fillStyle = "#0b1a4a"; g.fillRect(1, 0, 30, 32); g.fillRect(0, 1, 32, 30);
    g.fillStyle = gastado ? "#8a5a3a" : "#ffb31a"; g.fillRect(2, 2, 28, 28);
    g.fillStyle = gastado ? "#a8744e" : "#ffe169"; g.fillRect(2, 2, 28, 2); g.fillRect(2, 2, 2, 28);
    g.fillStyle = gastado ? "#5f3a24" : "#d9711a"; g.fillRect(4, 28, 26, 2); g.fillRect(28, 4, 2, 26);
    g.fillStyle = "#0b1a4a"; for (const [x, y] of [[5, 5], [25, 5], [5, 25], [25, 25]]) g.fillRect(x, y, 2, 2);
    if (!gastado) for (const [dx, k] of [[1, "#0b1a4a"], [0, "#fff"]]) { g.fillStyle = k; ["01111110", "11100111", "11000011", "00000111", "00011110", "00011000", "00000000", "00011000", "00011000"].forEach((f, y) => [...f].forEach((b, x) => b === "1" && g.fillRect(12 + x + dx, 7 + y * 2 + dx, 1, 2))); }
    return c;
  };
  return { lienzo, trama, nube, astro, letra, placa, cenefa, bloque };
})();
