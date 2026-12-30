const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [1650, 1400, 390, 320]) {
      const p = await b.newPage({
        viewport: { width, height: 850 },
        reducedMotion: width === 1400 ? "no-preference" : "reduce",
      });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message.slice(0, 150)));
      p.on("request", (r) => {
        if (/^http/.test(r.url())) errors.push(r.url());
      });
      p.setDefaultTimeout(40000);
      await p.addInitScript(() => sessionStorage.setItem("br.tour.24", "done"));
      await p.addInitScript({ path: require.resolve("axe-core/axe.min.js") });
      await p.goto(
        require("url").pathToFileURL(process.cwd() + "/index.html").href,
      );
      const btn = (t) =>
        p.getByRole("button", { name: t, exact: true }).click();
      const first = () => p.locator(".stats>button span").first().innerText();
      const fits = async () =>
        assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
      await p.waitForSelector(".dashboard");
      await fits();
      await p.locator(width < 980 ? ".tinylogo" : ".brand").click();
      await p.locator(".frontBrand").click();
      await p.locator(".mast .entry").click();
      await btn("Show globe");
      await btn("Show knot");
      await btn("Show stack");
      await btn("Show knot");
      await btn("Show stack");
      await p.getByRole('button', {name: /Jump to readiness breakdown/}).click();
      assert.equal(
        await p.evaluate(() => document.activeElement.id),
        "weightTitle",
      );
      await btn("Arrange");
      await fits();
      await btn("Move Review evidence later");
      await btn("Move priorities later");
      if (width === 1400) {
        const from = p.locator(".stats .grip").first(),
          to = p.locator(".stats .grip").nth(1);
        await from.scrollIntoViewIfNeeded();
        let r = await from.boundingBox(),
          t = await to.boundingBox();
        await p.mouse.move(r.x + r.width / 2, r.y + 10);
        await p.mouse.down();
        await p.mouse.move(t.x + t.width / 2, t.y + 10, { steps: 10 });
        await p.mouse.up();
      } else await btn("Move Confirmed later");
      await p.waitForTimeout(400);
      const issues = await p.evaluate(async () =>
        (await axe.run()).violations.map((x) => [x.id, x.nodes[0].target]),
      );
      console.log(width, JSON.stringify(issues));
      await btn("Done");
      assert((await first()).includes("Unclear"));
      await p.reload();
      assert((await first()).includes("Unclear"));
      assert(
        (await p.locator(".studioCards>button").first().innerText()).includes(
          "Resolve questions",
        ),
      );
      assert(
        (await p.locator(".widgets h2").first().innerText()).includes(
          "Readiness",
        ),
      );
      await btn("Arrange");
      await btn("Reset");
      await btn("Done");
      assert((await first()).includes("Confirmed"));
      await p
        .locator(
          width === 1650
            ? ".calendar .dayGrid button"
            : ".dates button.factRow",
        )
        .first()
        .click();
      await p.waitForSelector(".view4");
      assert.deepEqual(errors, []);
      assert.deepEqual(issues, []);
      console.log(
        width,
        "reorder, reload, reset, scenes, logos and dates passed",
      );
      await p.close();
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e.stack.slice(0, 550));
  process.exitCode = 1;
});
