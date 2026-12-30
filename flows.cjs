const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  fs = require("fs"),
  url = require("url");
(async () => {
  let b = await chromium.launch({ channel: "chrome" }),
    errors = [];
  try {
    let p = await b.newPage();
await p.addInitScript(()=>sessionStorage.setItem("br.tour.24","done"));
    p.setDefaultTimeout(18000);
    p.on("pageerror", (e) => console.log("ERROR", e.message.slice(0, 150)));
    p.on("console", (m) => {
      if (m.type() === "error") console.log(m.text().slice(0, 140));
    });
    p.on("dialog", (d) => d.accept());
    await p.goto(url.pathToFileURL(process.cwd() + "/index.html").href);
    let nav = (i) => p.locator("nav button").nth(i).click(),
      btn = (t, pg = p) =>
        pg.getByRole("button", { name: t, exact: true }).click();
    let download = async (t, pg = p) => {
      let [d] = await Promise.all([pg.waitForEvent("download"), btn(t, pg)]);
      console.log(d.suggestedFilename());
      return d.path();
    };
    await nav(4);
    let form = await download("Client form"),
      q = await b.newPage();
    await q.goto(url.pathToFileURL(form).href).catch(() => {});
    if (!(await q.locator("textarea").count()))
      await q.setContent(fs.readFileSync(form, "utf8"));
    await q.locator("textarea").first().fill("Approved ₹155,000");
    let answers = await download("Download answers", q);
    await p.setInputFiles("input[type=file]", {
      name: "answers.json",
      mimeType: "application/json",
      buffer: fs.readFileSync(answers),
    });
    await nav(6);
    assert((await p.inputValue("textarea")).includes("155,000"));
    let doc = await download("Word");
    for (let k of ["Markdown", "Text", "JSON"]) await download(k);
    let pdf = await p.pdf();
    await nav(7);
    await btn("Save version");
    let backup = await download("Save project");
    await p.setInputFiles("input[type=file]", {
      name: "project.json",
      mimeType: "application/json",
      buffer: fs.readFileSync(backup),
    });
    assert((await p.innerText("header")).includes("UrbanThread"));
    await p.click("aside .new");
    let inputs = [
      [
        "sample.docx",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        fs.readFileSync(doc),
      ],
      ["sample.pdf", "application/pdf", pdf],
      ["sample.txt", "text/plain", Buffer.from("Build a website <img src=x>")],
    ];
    let canvas = await p.evaluate(() => {
      let c = document.createElement("canvas");
      c.width = 750;
      c.height = 110;
      let ctx = c.getContext("2d");
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, 750, 110);
      ctx.fillStyle = "black";
      ctx.font = "48px Arial";
      ctx.fillText("Build a website", 30, 75);
      return c.toDataURL().split(",")[1];
    });
    inputs.push(["sample.png", "image/png", Buffer.from(canvas, "base64")]);
    for (let [name, mimeType, buffer] of inputs) {
      await btn("Clear");
      await p.setInputFiles("input[type=file]", { name, mimeType, buffer });
      try {
        await p.waitForFunction(
          () => document.querySelector("textarea").value.length > 0,
          null,
          { timeout: 11000 },
        );
        let s = await p.inputValue("textarea");
        console.log(name, s.slice(0, 65));
        assert(
          s.includes(
            name.endsWith("png") || name.endsWith("txt")
              ? "website"
              : "UrbanThread",
          ),
        );
      } catch (e) {
        errors.push(name);
        console.log("FAIL", name, await p.innerText("[role=status]"));
      }
    }
    await p.fill("textarea", "Build a website. <img src=x>");
    await btn("Analyse request");
    await nav(2);
    assert.equal(await p.locator("img").count(), 0);
    await nav(7);
    await btn("Restore version");
    assert((await p.innerText("header")).includes("UrbanThread"));
    await btn("Undo");
    assert.equal(errors.length, 0);
    console.log("Flows passed");
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(String(e).slice(0, 600));
  process.exitCode = 1;
});
