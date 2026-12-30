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
let js = (
  await build({
    entryPoints: ["app.tsx"],
    bundle: true,
    minify: true,
    write: false,
    target: "chrome125",
    define: { "process.env.NODE_ENV": '"production"', global: "globalThis" },
    logLevel: "error",
  })
).outputFiles[0].text;
const css = fs
  .readFileSync("style.css", "utf8")
  .concat(
    fs.readFileSync("cinema.css", "utf8"),
    fs.readFileSync("panels.css", "utf8"),
    fs.readFileSync("review.css", "utf8"),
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
  "default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; font-src data:; worker-src blob:; script-src 'unsafe-inline' 'wasm-unsafe-eval' blob:; connect-src https://briefready-relay.onrender.com blob: data: https://huggingface.co https://*.huggingface.co https://*.hf.co; base-uri 'none'";
const worker = (
  await build({
    entryPoints: ["model-worker.ts"],
    target: "chrome125",
    bundle: true,
    minify: true,
    write: false,
    logLevel: "error",
  })
).outputFiles[0].text;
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
fs.writeFileSync(
  "index.html",
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="' +
    policy +
    '"><title>BriefReady 3.0 • Project workspace</title><style>' +
    css +
    '</style><body><div id="root"></div><script>' +
    code.replace(/<\/script/gi, "<\\/script") +
    "</script></body></html>",
);
fs.appendFileSync(
  "index.html",
  "\n<!--\n" +
    (
      fs.readFileSync("LICENSE", "utf8") +
      "\n" +
      fs.readFileSync("NOTICE.txt", "utf8")
    ).replaceAll(/-{2,}/g, "- ") +
    "\n-->",
);
