// Servidor local:  node servidor.mjs          solo este ordenador
//                  node servidor.mjs --red    también móvil y tableta en tu misma wifi
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const raiz = import.meta.dirname, puerto = Number(process.env.PORT) || 8123, red = process.argv.includes("--red");
const tipos = { html: "text/html", css: "text/css", js: "text/javascript", mjs: "text/javascript", json: "application/json", svg: "image/svg+xml",
  png: "image/png", jpg: "image/jpeg", webp: "image/webp", gif: "image/gif", mp3: "audio/mpeg", ogg: "audio/ogg", wav: "audio/wav", woff2: "font/woff2", wasm: "application/wasm" };

http.createServer((q, r) => {
  let ruta;
  try { ruta = decodeURIComponent(q.url.split("?")[0]); } catch { r.writeHead(400).end(); return; }
  if (ruta.endsWith("/")) ruta += "index.html";
  const f = path.join(raiz, ruta), dentro = path.relative(raiz, f);
  if (dentro.startsWith("..") || path.isAbsolute(dentro) || dentro.split(path.sep).some(p => p.startsWith("."))) { r.writeHead(403).end(); return; }
  fs.readFile(f, (e, b) => {
    if (e) { r.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("No encontrado"); return; }
    const t = tipos[path.extname(f).slice(1).toLowerCase()] || "application/octet-stream";
    r.writeHead(200, { "Content-Type": /^text|json/.test(t) ? t + "; charset=utf-8" : t, "Cache-Control": "no-store" }).end(b);
  });
}).listen(puerto, red ? "0.0.0.0" : "127.0.0.1", () => {
  console.log(`http://localhost:${puerto}`);
  if (red) for (const i of Object.values(os.networkInterfaces()).flat()) if (i.family === "IPv4" && !i.internal) console.log(`http://${i.address}:${puerto}`);
});
