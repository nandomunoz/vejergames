// Publica la landing y los juegos en GitHub Pages:  node publicar.mjs
// De cada juego sube solo la carpeta donde está su "entrada" (lo jugable), nunca su git ni sus originales.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";

const raiz = import.meta.dirname;
const git = (cwd, ...a) => execFileSync("git", a, { cwd, encoding: "utf8" }).trim();
const remoto = git(raiz, "remote", "get-url", "origin"), nombre = git(raiz, "config", "user.name"), correo = git(raiz, "config", "user.email");
const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(raiz, "juegos.js"), "utf8"), ctx);

const sitio = fs.mkdtempSync(path.join(os.tmpdir(), "vejergames-"));
try {
  const limpio = o => !/^(\..*|node_modules)$/.test(path.basename(o));
  const copia = r => fs.cpSync(path.join(raiz, r), path.join(sitio, r), { recursive: true, filter: limpio });
  ["index.html", "juegos.js", "portada"].forEach(copia);
  for (const j of ctx.window.JUEGOS) {
    const entrada = j.entrada || "index.html";
    if (!fs.existsSync(path.join(raiz, j.carpeta, entrada))) throw Error(`No existe ${j.carpeta}/${entrada}`);
    copia(path.join(j.carpeta, path.dirname(entrada)));
  }
  fs.writeFileSync(path.join(sitio, ".nojekyll"), "");
  git(sitio, "init", "-q", "-b", "gh-pages");
  git(sitio, "config", "core.autocrlf", "false");
  git(sitio, "add", "-A");
  git(sitio, "-c", `user.name=${nombre}`, "-c", `user.email=${correo}`, "commit", "-qm", "Publicar Vejer Games");
  git(sitio, "push", "-q", "--force", remoto, "gh-pages");
  console.log("Subido. En un minuto o dos estará en la web.");
} finally { fs.rmSync(sitio, { recursive: true, force: true }); }
