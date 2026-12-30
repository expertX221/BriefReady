const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [1280, 360]) {
      const p = await b.newPage({
        viewport: { width, height: 800 },
        reducedMotion: "reduce",
      });
      p.setDefaultTimeout(10000);
      await p.addInitScript(() => sessionStorage.setItem("br.tour.24", "done"));
      await p.goto(
        require("url").pathToFileURL(process.cwd() + "/index.html").href,
      );
      await p.waitForSelector(".night .ring");
      assert.equal(await p.locator(".hero .scene").count(), 1);
      assert.equal(await p.locator(".hero .scene").isVisible(), true);
      await p.keyboard.press("Control+k");
      const cmd = p.getByLabel("Search commands");
      await cmd.fill("docu");
      await cmd.press("Enter");
      await p.evaluate(() => {
        Object.defineProperty(window, "speechSynthesis", {
          value: {
            getVoices: () => [{ localService: false, lang: "en-US" }],
            speak: () => {
              throw Error("Unexpected hosted voice");
            },
          },
        });
      });
      await p.click(".previewBtn");
      await p.getByText("Listen offline").click();
      await p.getByText(/No matching offline voice/).waitFor();
      const preview = p.locator(".client .paper");
      assert((await preview.innerText()).includes("Project brief"));
      await p.getByLabel("Include checklist and open questions").check();
      const value = await preview.innerText();
      assert(value.includes("Open questions") && value.includes("Checklist"));
      await p.emulateMedia({ media: "print" });
      assert.equal(await p.locator(".print").innerText(), value);
      assert((await p.pdf()).length > 8000);
      await p.emulateMedia({ media: "screen" });
      await p.keyboard.press("Escape");
      await p.locator(".journey button").first().click();
      await p.locator(".samples button").nth(1).click();
      assert.equal(
        await p.locator("textarea.input").inputValue(),
        "Build a modern website quickly",
      );
      await p.close();
      console.log(
        "Depth, commands, print packet, sample and reduced motion",
        width,
      );
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e.message.slice(0, 550));
  process.exitCode = 1;
});
