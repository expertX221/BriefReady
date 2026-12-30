const { chromium } = require("playwright-core");
(async () => {
  let b = await chromium.launch({ channel: "chrome" });
  try {
    let p = await b.newPage();
await p.addInitScript(()=>sessionStorage.setItem("br.tour.24","done"));
    p.on("dialog", (d) => d.accept());
    p.on("console", (m) => {
      if (["error", "warning"].includes(m.type()))
        console.log(m.text().slice(0, 200));
    });
    p.on("response", (r) => {
      if (r.url().startsWith("http"))
        console.log(r.status(), r.url().split("?")[0].slice(0, 105));
    });
    await p.goto(
      require("url").pathToFileURL(process.cwd() + "/index.html").href,
    );
    await p.locator("nav button").nth(2).click();
    await p.click("summary");
    await p.getByText("Compare candidates").click();
    await p
      .waitForFunction(
        () => !document.querySelector("details button").disabled,
        null,
        { timeout: 410000 },
      )
      .catch(() => {});
    console.log("LLM", await p.innerText("[role=status]"));
    await p.click("aside .new");
    let wav = Buffer.alloc(32044);
    wav.write("RIFF");
    wav.writeUInt32LE(32036, 4);
    wav.write("WAVEfmt ", 8);
    wav.writeUInt32LE(16, 16);
    wav.writeUInt16LE(1, 20);
    wav.writeUInt16LE(1, 22);
    wav.writeUInt32LE(16000, 24);
    wav.writeUInt32LE(32000, 28);
    wav.writeUInt16LE(2, 32);
    wav.writeUInt16LE(16, 34);
    wav.write("data", 36);
    wav.writeUInt32LE(32000, 40);
    await p.setInputFiles("input[type=file]", {
      name: "silence.wav",
      mimeType: "audio/wav",
      buffer: require("fs").existsSync("../speech.wav")
        ? require("fs").readFileSync("../speech.wav")
        : wav,
    });
    await p
      .waitForFunction(
        () => !document.querySelector("input[type=file]").disabled,
        null,
        { timeout: 230000 },
      )
      .catch(() => {});
    console.log(
      "ASR",
      await p.inputValue("textarea"),
      await p.innerText("[role=status]"),
    );
  } finally {
    await b.close();
  }
})();
