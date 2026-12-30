const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  url = require("node:url");
(async () => {
  let b = await chromium.launch({ channel: "chrome" });
  try {
    for (let width of [1440, 390, 320]) {
      let p = await b.newPage({
        viewport: { width, height: width === 320 ? 650 : 900 },
        reducedMotion: width === 320 ? "reduce" : "no-preference",
      });
      p.setDefaultTimeout(22000);
      let issues = [];
      p.on("pageerror", (e) => issues.push(e.message));
      await p.addInitScript({ path: require.resolve("axe-core/axe.min.js") });
      await p.goto(url.pathToFileURL(process.cwd() + "/index.html").href);
      let btn = (name) => p.getByRole("button", { name, exact: true }).click();
      await btn(width === 390 ? "Guided tour" : "Start guided tour");
      const count = await p.locator(".tourJump option").count();
      assert.equal(count, 18);
      for (let n = 0; n < count; n++) {
        await p.waitForTimeout(480);
        let result = await p.evaluate(async () => {
          let el = document.querySelector(".tour"),
            b = el.getBoundingClientRect();
          return [
            el.dataset.target &&
              !!document.querySelector(el.dataset.target)?.getClientRects()
                .length &&
              el.scrollWidth <= el.clientWidth &&
              document.querySelector(".tour-focus").getBoundingClientRect()
                .width > 8,
            b.top >= 0 && b.bottom <= innerHeight + 1,
            document.querySelector("#tourtitle").textContent,
            (await axe.run(el)).violations.map((x) => [
              x.id,
              x.nodes[0].target,
            ]),
          ];
        });
        if (!result[0] || !result[1] || result[3].length) issues.push(result);
        if (n === 1) {
          await btn("Previous step");
          await btn("Next");
        }
        await btn(n === count - 1 ? "Finish" : "Next");
      }
      await p.waitForSelector(".tour", { state: "detached" });
      await p.reload();
      await p.waitForSelector(".hero");
      assert.equal(await p.locator(".tour").count(), 0);
      const replay = async () => {
        if (width < 980) await p.click(".burger");
        await btn("Replay tutorial");
      };
      await replay();
      await p.selectOption(".tourJump", "14");
      await p.waitForSelector(".view7");
      await p.locator(".tour .primary").focus();
      await p.keyboard.press("ArrowLeft");
      await p.waitForSelector(".view6");
      await btn("Next");
      await btn("Skip tutorial");
      await p.waitForSelector(".tour", { state: "detached" });
      await p.waitForSelector(".hero");
      await replay();
      await p.keyboard.press("Escape");
      await p.waitForSelector(".tour", { state: "detached" });
      if (width < 980) await p.click(".burger");
      await p.click("aside .new");
      await p.fill("textarea.input", "Keep this draft while touring");
      await replay();
      await p.selectOption(".tourJump", "12");
      await p.waitForSelector(".view6");
      await btn("Skip tutorial");
      await p.waitForSelector(".view1");
      assert.equal(
        await p.inputValue("textarea.input"),
        "Keep this draft while touring",
      );
      console.log(width, JSON.stringify(issues));
      if (issues.length) process.exitCode = 1;
      await p.close();
    }
  } finally {
    await b.close();
  }
})();
