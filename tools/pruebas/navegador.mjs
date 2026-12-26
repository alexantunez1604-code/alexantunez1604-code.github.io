/* Chrome sin ventana, manejado por su protocolo de depuración, y un servidor local que responde como GitHub Pages. Sin dependencias. */
import { spawn } from "node:child_process"; import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import http from "node:http"; import zlib from "node:zlib";
const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
let PUERTO=9400+(process.pid%400)*40;   // cada proceso usa su tramo y cada ventana un puerto propio
export const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const MIME={html:"text/html",js:"text/javascript",css:"text/css",webp:"image/webp",svg:"image/svg+xml",png:"image/png",woff2:"font/woff2",glb:"model/gltf-binary",bim:"application/octet-stream",ico:"image/x-icon"};
// sirve como GitHub Pages: con gzip
export function serve(dir){const cache=new Map();return new Promise(r=>{const s=http.createServer((q,a)=>{let p=decodeURIComponent(q.url.split("?")[0]);if(p.endsWith("/"))p+="index.html";const f=path.join(dir,p);if(!fs.existsSync(f)){const n=path.join(dir,"404.html");a.writeHead(404,{"content-type":"text/html"});return a.end(fs.existsSync(n)?fs.readFileSync(n):"")}const x=f.split(".").pop();let b=cache.get(f);if(!b){b=fs.readFileSync(f);if(!/webp|png|woff2/.test(x))b=zlib.gzipSync(b);cache.set(f,b)}a.writeHead(200,{"content-type":MIME[x]||"application/octet-stream",...(!/webp|png|woff2/.test(x)?{"content-encoding":"gzip"}:{})});a.end(b)}).listen(0,"127.0.0.1",()=>r({url:`http://127.0.0.1:${s.address().port}/`,close:()=>s.close()}))})}
export async function open({W=1440,H=900,soft=false,reduced=false,nogl=false}={}){
 const port=PUERTO++,dir=fs.mkdtempSync(path.join(os.tmpdir(),"perf-"));
 const ch=spawn(CHROME,["--headless=new",`--remote-debugging-port=${port}`,`--user-data-dir=${dir}`,"--no-first-run",`--window-size=${W},${H}`,...(soft?["--use-angle=swiftshader","--enable-unsafe-swiftshader"]:[...(nogl?["--disable-gpu","--disable-3d-apis"]:["--use-angle=d3d11","--ignore-gpu-blocklist"])]),"about:blank"],{stdio:"ignore"});
 let t;for(let i=0;i<60&&!t;i++){await sleep(200);try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==="page")}catch{}}
 const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const pend=new Map(),on=[];
 ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id){pend.get(d.id)?.(d);pend.delete(d.id)}else on.forEach(f=>f(d))};
 const send=(method,params={})=>new Promise(r=>{const n=++id;pend.set(n,r);ws.send(JSON.stringify({id:n,method,params}))});
 const ev=async e=>{const r=await send("Runtime.evaluate",{expression:e,awaitPromise:true,returnByValue:true});return r.result?.exceptionDetails?"ERR "+(r.result.exceptionDetails.exception?.description||r.result.exceptionDetails.text):r.result?.result?.value};
 const size=(w,h)=>send("Emulation.setDeviceMetricsOverride",{width:w,height:h,deviceScaleFactor:1,mobile:w<600});
 await send("Page.enable");await send("Runtime.enable");await size(W,H);
 await send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:reduced?"reduce":"no-preference"}]});
 const errs=[];on.push(d=>{if(d.method==="Runtime.exceptionThrown")errs.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text);if(d.method==="Runtime.consoleAPICalled"&&/error|warning/.test(d.params.type))errs.push(d.params.type+": "+d.params.args.map(a=>a.value||a.description).join(" ").slice(0,200))});
 const shot=async(f,clip)=>{const r=await send("Page.captureScreenshot",{format:"png",...(clip?{clip:{...clip,scale:1}}:{})});fs.writeFileSync(f,Buffer.from(r.result.data,"base64"))};
 const go=(sel,off=100)=>ev(`(()=>{const y=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect().top+scrollY-${off};scrollTo(0,y);return 1})()`);
 const close=async()=>{ws.close();ch.kill();await sleep(300);try{fs.rmSync(dir,{recursive:true,force:true})}catch{}};
 return {send,ev,size,on,errs,shot,go,close};
}
