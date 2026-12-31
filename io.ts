declare const OCR:string,WASM:string,ORT:string,MODEL_WORKER:string;
async function resource(name:string,inline:string) {
 if(inline)return inline;
 const response=await fetch("/assets/"+name+".txt");
 if(!response.ok)throw Error("Could not load "+name+". Reconnect and retry.");
 return response.text()
}
export function save(data: Blob | string, name: string) {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    typeof data === "string"
      ? new Blob([data], {
          type: name.endsWith(".html")
            ? "text/html"
            : "text/plain;charset=utf-8",
        })
      : data,
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 15000);
}
export async function word(s: string) {
 const {Document,Packer,Paragraph,HeadingLevel}=await import("docx");
  save(
    await Packer.toBlob(
      new Document({
        sections: [
          {
            children: s.split("\n").map(
              (text, i) =>
                new Paragraph({
                  text,
                  heading: !i ? HeadingLevel.TITLE : undefined,
                  spacing: { after: 110 },
                }),
            ),
          },
        ],
      }),
    ),
    "BriefReady.docx",
  );
}
const blob = (s: string) =>
  URL.createObjectURL(new Blob([s], { type: "text/javascript" }));
const models: any = {};
async function model(
  task: string,
  name: string,
  progress: (s: string) => void,
) {
  const [{env,pipeline},wasmText,ort]=await Promise.all([import("@huggingface/transformers"),resource("wasm",WASM),resource("ort",ORT)]);
  env.allowLocalModels = false;
  const wasm = env.backends.onnx.wasm!;
  if (!models[task]) {
    wasm.numThreads = 1;
    wasm.proxy = false;
    wasm.wasmPaths = {
      mjs: blob(ort),
      wasm: URL.createObjectURL(
        new Blob([Uint8Array.from(atob(wasmText), (c) => c.charCodeAt(0))], {
          type: "application/wasm",
        }),
      ),
    };
    models[task] = await (pipeline as any)(task, name, {
      dtype: task === "text-generation" ? "q4" : "q8",
      device: "wasm",
      progress_callback: (p: any) =>
        progress(p.file + " " + Math.round(p.progress || 0) + "%"),
    });
  }
  return models[task];
}
export async function read(
  f: File,
  progress: (s: string) => void,
): Promise<string> {
  if (f.size > 40000000) throw Error("Choose a file under 40 MB.");
  if (/\.pdf$/i.test(f.name)) {
    const [pdf,worker]=await Promise.all([import("pdfjs-dist"),import("pdfjs-dist/build/pdf.worker.mjs")]);
    (globalThis as any).pdfjsWorker=worker;
    let doc = await pdf.getDocument({
      data: new Uint8Array(await f.arrayBuffer()),
      isEvalSupported: false,
      useWorkerFetch: false,
    }).promise;
    try {
      let pages = [];
      for (let i = 1; i <= doc.numPages; i++) {
        let p = await doc.getPage(i);
        let text = (await p.getTextContent()).items
          .map((v: any) => v.str)
          .join(" ");
        if (!text.trim()) {
          const size = p.getViewport({ scale: 1 });
          const viewport = p.getViewport({
            scale: Math.min(2, 2200 / Math.max(size.width, size.height)),
          });
          const canvas = document.createElement("canvas");
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          await p.render({ canvasContext: canvas.getContext("2d")!, viewport })
            .promise;
          const picture = await new Promise<Blob>((ok, no) =>
            canvas.toBlob((b) => (b ? ok(b) : no(Error("Cannot render page")))),
          );
          text = await read(
            new File([picture], "scan.png", { type: "image/png" }),
            (v) => progress("Page " + i + " " + v),
          );
          canvas.width = 0;
        }
        pages.push(text);
        if (pages.join(" ").length > 60000)
          throw Error("Split this PDF into sections below 60,000 characters.");
      }
      return pages.join("\n");
    } finally {
      await doc.destroy();
    }
  }
  if (/\.docx$/i.test(f.name))
    return (
      await (await import("mammoth")).default.extractRawText({ arrayBuffer: await f.arrayBuffer() })
    ).value;
  if (f.type.startsWith("image/")) {
    const {createWorker}=await import("tesseract.js");
    let path = blob(await resource("ocr",OCR));
    try {
      let worker = await createWorker("eng", 1, {
        workerPath: path,
        workerBlobURL: false,
        cacheMethod: "none",
        logger: (m) =>
          progress(m.status + " " + Math.round(m.progress * 100) + "%"),
        errorHandler: () => progress("OCR failed"),
      });
      try {
        return (await worker.recognize(f)).data.text;
      } finally {
        await worker.terminate();
      }
    } finally {
      URL.revokeObjectURL(path);
    }
  }
  if (
    f.type.startsWith("audio/") ||
    /\.(mp3|wav|m4a|ogg|webm)$/i.test(f.name)
  ) {
    if (
      !confirm(
        "Download Whisper model weights from Hugging Face? Audio is processed locally.",
      )
    )
      return "";
    let context = new AudioContext({ sampleRate: 16000 });
    try {
      let buffer = await context.decodeAudioData(await f.arrayBuffer());
      if (!buffer.getChannelData(0).some((v) => Math.abs(v) > 0.001))
        throw Error("No audible speech detected.");
      let transcribe = await model(
        "automatic-speech-recognition",
        "Xenova/whisper-tiny.en",
        progress,
      );
      return (
        await transcribe(buffer.getChannelData(0), {
          chunk_length_s: 25,
          stride_length_s: 4,
        })
      ).text;
    } finally {
      await context.close();
    }
  }
  return f.text();
}
export function questionnaire(
  name: string,
  rows: { k: string; text: string }[],
  id: string,
) {
  const payload = JSON.stringify({ name, rows, id }).replaceAll("<", "\\u003c");
  save(
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Project questions</title><style>body{max-width:700px;margin:40px auto;padding:14px;font:17px/1.6 system-ui;color:#123b33;background:#f5f8f4}textarea{box-sizing:border-box;padding:15px;font:inherit;width:100%;margin:10px 0 25px;border-radius:10px}button{background:#174e40;color:white;padding:14px;border:0;border-radius:12px;font:inherit}</style><main><h1></h1><p>Answer what you can. Download your answers and send the file back to the project owner.</p><form></form><button>Download answers</button></main><script>const {name:project,rows,id}=${payload};document.querySelector('h1').textContent=project;let inputs=rows.map(({k,text})=>{let label=document.createElement('label');label.textContent=text;let t=document.createElement('textarea');label.append(t);document.querySelector('form').append(label);return [k,t]});document.querySelector('button').onclick=()=>{let a=document.createElement('a');a.download='answers.json';a.href=URL.createObjectURL(new Blob([JSON.stringify({id,answers:Object.fromEntries(inputs.map(([k,t])=>[k,t.value]))})]));a.click()}</script></html>`,
    "Client-questions.html",
  );
}


let worker: Worker | null = null,
  running = false;
async function run<T>(
  task: string,
  text: string,
  progress: (s: string) => void,
): Promise<T> {
  const [payload,wasmText,ort]=worker?["","",""]:await Promise.all([resource("model",MODEL_WORKER),resource("wasm",WASM),resource("ort",ORT)]);
  return new Promise<T>((resolve, reject) => {
    if (running) return reject(Error("Local model busy"));
    if (!worker)
      worker = new Worker(
        blob(
          "const WASM=" +
            JSON.stringify(wasmText) +
            ",ORT=" +
            JSON.stringify(ort) +
            ";" +
            payload,
        ),
      );
    running = true;
    const fail = (message: string) => {
      running = false;
      worker?.terminate();
      worker = null;
      clearTimeout(timer);
      reject(Error(message));
    };
    const timer = window.setTimeout(
      () => fail("Download or analysis timed out"),
      780000,
    );
    worker.onerror = (e) => fail(e.message);
    worker.onmessage = ({ data }) => {
      if (data.progress !== undefined) return progress(data.progress);
      if (data.error) return fail(data.error);
      running = false;
      clearTimeout(timer);
      resolve(data.result);
    };
    worker.postMessage({ task, text });
  });
}
export const compare = (text: string, progress: (s: string) => void) =>
  (async () => {
    const results = new Set<string>();
    for (let i = 0; i < text.length; i += 1650) {
      const part = text.slice(i, i + 1800);
      progress("Reading section " + (1 + i / 1650));
      for (const phrase of await run<string[]>("compare", part, progress))
        if (part.includes(phrase)) results.add(phrase);
      if (i + 1800 >= text.length) break;
    }
    return Array.from(results);
  })();
export const localChoice = (text: string, progress: (s: string) => void) =>
  run<string>("choice", text, progress);
export const chat=(text:string,progress:(s:string)=>void)=>run<string>("chat",text,progress)
