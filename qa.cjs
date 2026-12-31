const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  fs = require("fs"),
  url = require("url");
const file = url.pathToFileURL(process.cwd() + "/index.html").href;
(async () => {
  let b = await chromium.launch({ channel: "chrome" }),
    errors = [],
    violations = new Set();
  try {
    for (let width of [1440, 390, 320]) {
      let p = await b.newPage({ viewport: { width, height: 920 } });
await p.addInitScript(()=>sessionStorage.setItem("br.tour.24","done"));
      p.setDefaultTimeout(18000);
      p.setDefaultNavigationTimeout(25000);
      p.on("pageerror", (e) => errors.push(e.message.slice(0, 120)));
      p.on("request", (r) => {
        if (/^https?:/.test(r.url())) errors.push(r.url());
      });
      p.on("console", (m) => {
        if (m.type() === "error" && m.text().includes("Content Security"))
          console.log(m.text().slice(0, 160));
      });
      await p.addInitScript({ path: require.resolve("axe-core/axe.min.js") });
      await p.goto(file);
      const nav = async (i) => {
        if (width < 980) await p.click(".burger");
        await p.locator("nav button").nth(i).click();
      };
      for (let i = 0; i < 8; i++) {
        if (i) await nav(i);
        await p.waitForTimeout(100);
        let result = await p.evaluate(async () => [
          document.body.scrollWidth,
          (await axe.run()).violations.map(
            (v) => v.id + " " + v.nodes[0].target.join(" "),
          ),
        ]);
        if (result[0] > width) errors.push([width, i, result[0]]);
        result[1].forEach((v) => violations.add(v));
      }
      console.log(width, [...violations], errors);
      await nav(0);
      let initial = Number(await p.innerText(".ring b"));
      await p.locator(".priority").first().click();
      await p.fill(".answer textarea", "First amount superseded");
      await p.click(".answer .primary");
      await nav(0);
      assert.equal(Number(await p.innerText(".ring b")), initial);
      await p.locator(".priority").filter({hasText:"Budget"}).first().click();
      assert.equal(await p.inputValue(".answer textarea"), "");
      await p.fill(".answer textarea", "₹175,000 approved");
      await p.click(".answer .primary");
      await nav(0);
      assert(Number(await p.innerText(".ring b")) > initial);
      await nav(2);
      await p.locator(".cite").first().click();
      assert.equal(await p.innerText("mark"), "online store");
      await p.getByText("Evidence map", { exact: true }).click();
      await p.locator(".tree button").first().click();
      await nav(5);
      await p.getByLabel("Hourly rate").fill("500");
      await p.locator(".task input:visible").first().fill("8");
      assert((await p.innerText(".answer")).includes("4,000"));
      await p.locator("details summary").first().click();
      await p.locator("details .task input").first().fill("2");
      assert((await p.innerText(".answer")).includes("5,000"));
      await nav(6);
      assert((await p.inputValue("textarea")).includes("175,000"));
      await p.selectOption("select", "Checklist");
      await p.locator(".check input").first().check();
      assert((await p.inputValue("textarea")).includes("[x]"));
      await p.click('[aria-label="Toggle theme"]');
      for (let i = 0; i < (width === 1440 ? 8 : 1); i++) {
        await nav(i);
        let results = await p.evaluate(async () =>
          (await axe.run()).violations.map(
            (v) => v.id + " " + v.nodes[0].target.join(" "),
          ),
        );
        results.forEach((v) => violations.add("dark " + v));
      }
      await p.close();
    }
    console.log("Issues", errors, [...violations]);
    assert.equal(violations.size + errors.length, 0);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e.message.slice(0, 650));
  process.exitCode = 1;
});
