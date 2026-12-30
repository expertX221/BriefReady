const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [1360, 390, 320]) {
      const p = await b.newPage({
        viewport: { width, height: 840 },
        reducedMotion: width === 320 ? "reduce" : "no-preference",
      });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message.slice(0, 120)));
      p.on("console", (e) => {
        if (e.type() === "error" && width !== 320)
          errors.push(e.text().slice(0, 150));
      });
      p.on("request", (r) => {
        if (/^http/.test(r.url())) errors.push(r.url());
      });
      await p.addInitScript({ path: require.resolve("axe-core/axe.min.js") });
      if (width === 320)
        await p.addInitScript(() => {
          let get = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function (type, ...args) {
            return type === "webgl2" ? null : get.call(this, type, ...args);
          };
        });
      p.setDefaultTimeout(15000);
      await p.goto(
        require("url").pathToFileURL(process.cwd() + "/index.html").href,
      );
      await p.waitForSelector(
        width === 320 ? ".noGL .fallbackOrb" : ".scene0 canvas",
      );
      await p.waitForTimeout(1400);
      assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
      if (width === 1360) {
        const x = await p.locator(".scene0 canvas").screenshot();
        await p.mouse.move(900, 400);
        await p.mouse.down();
        await p.mouse.move(1130, 385, { steps: 6 });
        await p.mouse.up();
        await p.waitForTimeout(350);
        const y = await p.locator(".scene0 canvas").screenshot();
        assert(!x.equals(y));
        await p.getByLabel("Pause motion").click();
        await p.getByLabel("Resume motion").click();
      }
      await p.getByRole("button", { name: "Timing", exact: true }).click();
      await p.getByText("Unclear", { exact: true }).waitFor();
      await p.getByRole("button", { name: "Budget", exact: true }).click();
      await p.getByText("Conflict", { exact: true }).waitFor();
      let v = await p.evaluate(async () =>
        (await axe.run()).violations.map((v) => [v.id, v.nodes[0].target]),
      );
      console.log(width, JSON.stringify(v), errors);
      assert.equal(errors.length + v.length, 0);
      await p.getByText("Explore demo").click();
      await p.waitForSelector(".hero");
      await p.locator(".stats button").first().click();
      await p.locator(".spectrum button").nth(1).click();
      await p.waitForSelector(".finding[data-state=Unclear]");
      await p.close();
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e.message.slice(0, 500));
  process.exitCode = 1;
});
