/* Imagen para compartir de cada proyecto (1200 × 630), hecha con la portada que ya muestra su ficha.
   Uso, después de compilar:  node tools/og.mjs [dist]  → public/img/og-<proyecto>.jpg. Repetir al cambiar una portada. */
import fs from "node:fs";
import { serve, open, sleep } from "./pruebas/navegador.mjs";
const dir = process.argv[2] || "dist", s = await serve(dir), cola = fs.readdirSync(`${dir}/proyectos`).filter((d) => fs.existsSync(`${dir}/proyectos/${d}/index.html`));
await Promise.all([0, 1, 2].map(async () => {
  const p = await open({ W: 1200, H: 630 });
  for (let d; (d = cola.shift()); ) {
    await p.send("Page.navigate", { url: `${s.url}proyectos/${d}/` }); await sleep(900);
    await p.ev(`(async()=>{const f=document.querySelector(".fp"),v=f.querySelector("img,svg"),m=/cub-/.test(v.getAttribute("src")||""),d=v.tagName==="svg";document.body.replaceChildren(v);document.documentElement.style.overflow="hidden";document.body.style.cssText="margin:0;overflow:hidden;background:"+(d?"#fff":"#E8E7E0");if(!d){v.removeAttribute("srcset");await v.decode()}v.setAttribute("style",(v.getAttribute("style")||"")+";display:block;width:1200px;height:630px;max-width:none;object-fit:"+(m||d?"contain":"cover")+(d?";padding:40px;box-sizing:border-box":""))})()`);
    await sleep(150); const r = await p.send("Page.captureScreenshot", { format: "jpeg", quality: 82 });
    fs.writeFileSync(`public/img/og-${d}.jpg`, Buffer.from(r.result.data, "base64"));
  }
  await p.close();
}));
s.close(); console.log("listo"); process.exit();
