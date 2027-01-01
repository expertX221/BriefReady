import "./notices.mjs";
import { build } from "esbuild";
import fs from "node:fs";
const file = (s, enc = "utf8") => fs.readFileSync("node_modules/" + s, enc);
const core = file("tesseract.js-core/tesseract-core-lstm.wasm.js");
const data = file(
  "@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
  "base64",
);
const ocr =
  core +
  '\n;self.fetch=async()=>new Response(Uint8Array.from(atob("' +
  data +
  '"),c=>c.charCodeAt(0)));\n' +
  file("tesseract.js/dist/worker.min.js");
const base = "@huggingface/transformers/dist/ort-wasm-simd-threaded.jsep.";
const hosted=!!process.env.RENDER || process.argv.includes("--hosted");
fs.mkdirSync("public/assets",{recursive:true});
let js = hosted?"":(
  await build({
    entryPoints: {app:"src/bootstrap.tsx"},
    bundle: true,
    minify: true,
    write: false,
    target: "chrome125",
    define: { "process.env.NODE_ENV": '"production"', global: "globalThis" },
    logLevel: "error",
  })
).outputFiles[0].text;
const css = fs
  .readFileSync("styles/style.css", "utf8")
  .concat(
    fs.readFileSync("styles/cinema.css", "utf8"),
    fs.readFileSync("styles/panels.css", "utf8"),
    fs.readFileSync("styles/review.css", "utf8"),fs.readFileSync("styles/four.css","utf8"),fs.readFileSync("node_modules/@xyflow/react/dist/style.css","utf8"),
  )
  .replace(
    "DISPLAY64",
    file(
      "@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
      "base64",
    ),
  )
  .replace(
    "MONO64",
    file(
      "@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2",
      "base64",
    ),
  )
  .replace(
    "FONTDATA",
    file(
      "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
      "base64",
    ),
  );
const policy =
  "default-src 'none'; manifest-src 'self'; img-src 'self' data: blob:; style-src 'unsafe-inline'; font-src data:; worker-src 'self' blob:; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:; connect-src 'self' https://yielqevmdlscovsnpdup.supabase.co wss://yielqevmdlscovsnpdup.supabase.co https://briefready-relay.onrender.com blob: data: https://huggingface.co https://*.huggingface.co https://*.hf.co; base-uri 'none';";
const worker = (
  await build({
    entryPoints: ["src/model-worker.ts"],
    target: "chrome125",
    bundle: true,
    minify: true,
    write: false,
    logLevel: "error",
  })
).outputFiles[0].text;
if(hosted){
 for(const [name,s] of Object.entries({model:worker,wasm:file(base+"wasm","base64"),ort:file(base+"mjs"),ocr}))fs.writeFileSync("public/assets/"+name+".txt",s);
 await build({entryPoints:{app:"src/bootstrap.tsx"},bundle:true,minify:true,splitting:true,format:"esm",outdir:"public/assets",target:"chrome125",chunkNames:"chunk-[hash]",define:{"process.env.NODE_ENV":'"production"',global:"globalThis",WASM:'""',ORT:'""',OCR:'""',MODEL_WORKER:'""'}});
 for(const f of ["manifest.webmanifest","sw.js","icon.svg"])fs.copyFileSync("static/"+f,"public/"+f)
}
const code =
  "const MODEL_WORKER=" +
  JSON.stringify(worker) +
  ",OCR=" +
  JSON.stringify(ocr) +
  ',WASM="' +
  file(base + "wasm", "base64") +
  '",ORT=' +
  JSON.stringify(file(base + "mjs")) +
  ";" +
  js;
const pagePath=hosted&&!process.env.RENDER?"public/index.html":"index.html";
fs.writeFileSync(
  pagePath,
  '<!doctype html><html lang="en"><meta charset="utf-8"><link rel="icon" href="data:,"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="' +
    policy +
    '"><title>BriefReady 5.0 • Project workspace</title><style>' +
    css +
    '</style><body><div id="root"></div>' + (hosted?'<link rel="icon" href="/icon.svg"><link rel="manifest" href="/manifest.webmanifest"><script type="module" src="/assets/app.js"></script></body></html>':'<script>' +
    code.replace(/<\/script/gi, "<\\/script") +
    "</script></body></html>"),
);
fs.appendFileSync(
  pagePath,
  "\n<!--\n" +
    (
      fs.readFileSync("LICENSE", "utf8") +
      "\n" +
      fs.readFileSync("NOTICE.txt", "utf8")
    ).replaceAll(/-{2,}/g, "- ") +
    "\n-->",
);
