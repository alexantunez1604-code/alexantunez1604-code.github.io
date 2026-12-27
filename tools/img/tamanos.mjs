/* Genera los tamaños menores de las fotos y láminas de public/img (foto-640.webp, foto-900.webp y foto-1200.webp) para que
   cada pantalla descargue solo lo que muestra. El original se conserva: lo usa la vista ampliada.
   Usa el Chrome instalado, sin dependencias nuevas. Después hay que citarlos en el srcset de index.html.
   Uso: node tools/img/tamanos.mjs [prefijo]         (en otra ruta de Chrome: CHROME=... node tools/img/tamanos.mjs) */
import { spawn } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = join(dirname(fileURLToPath(import.meta.url)), "../../public/img");
const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const WIDTHS = [640, 900, 1200], QUALITY = 0.82, PORT = +process.env.PUERTO || 9333, WORTH = 0.75;   // no se guarda si ahorra menos del 25 %
const names = readdirSync(DIR).filter((f) => /^(cub|por|ob|pr|sk|co|puck|tq|hero)-.*\.webp$/.test(f) && !/-(640|900|1200)\.webp$/.test(f)).filter((f) => !process.argv[2] || f.startsWith(process.argv[2]));

const profile = mkdtempSync(join(tmpdir(), "tamanos-"));
const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "--no-first-run", "about:blank"], { stdio: "ignore" });
let tab;
for (let i = 0; i < 60 && !tab; i++) { await new Promise((r) => setTimeout(r, 200)); try { tab = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === "page"); } catch {} }
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const wait = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); wait.get(d.id)?.(d); wait.delete(d.id); };
const run = (expression) => new Promise((r) => { wait.set(++id, (d) => r(d.result?.result?.value)); ws.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression, awaitPromise: true, returnByValue: true } })); });

for (const name of names) {
  const original = readFileSync(join(DIR, name));
  const made = await run(`(async () => {
    const bmp = await createImageBitmap(await (await fetch("data:image/webp;base64,${original.toString("base64")}")).blob());
    const out = [];
    for (const w of ${JSON.stringify(WIDTHS)}) {
      if (bmp.width < w * 1.2) continue;
      const h = Math.round(bmp.height * w / bmp.width);
      const small = await createImageBitmap(bmp, { resizeWidth: w, resizeHeight: h, resizeQuality: "high" });
      const c = document.createElement("canvas"); c.width = w; c.height = h; c.getContext("2d").drawImage(small, 0, 0);
      out.push([w, c.toDataURL("image/webp", ${QUALITY}).split(",")[1]]);
    }
    return out;
  })()`);
  const kept = [];
  for (const [w, b64] of made || []) {
    const file = Buffer.from(b64, "base64");
    if (file.length > original.length * WORTH) continue;
    writeFileSync(join(DIR, name.replace(".webp", `-${w}.webp`)), file);
    kept.push(`${w}: ${(file.length / 1024).toFixed(0)} KB`);
  }
  console.log(name.padEnd(24), (original.length / 1024).toFixed(0) + " KB →", kept.join(", ") || "(sin variantes)");
}
ws.close(); chrome.kill();
await new Promise((r) => setTimeout(r, 500));
try { rmSync(profile, { recursive: true, force: true }); } catch {}
process.exit(0);
