const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  url = require("url");
(async () => {
  let b = await chromium.launch({ channel: "chrome" });
  try {
    let p = await b.newPage();
await p.addInitScript(()=>sessionStorage.setItem("br.tour.24","done"));
    p.setDefaultTimeout(18000);
    p.on("dialog", (d) => d.accept());
    let file = url.pathToFileURL(process.cwd() + "/index.html").href;
    await p.goto(
      file +
        "#" +
        encodeURIComponent(
          JSON.stringify([
            "A logo. We need unlimited revisions.",
            "Shared project",
            "Design",
          ]),
        ),
    );
    assert((await p.innerText("header")).includes("Shared project"));
    let nav = (i) => p.locator("nav button").nth(i).click();
    await nav(2);
    await p.locator(".finding small button").first().click();
    assert(await p.locator("dialog").isVisible());
    await p.keyboard.press("Escape");
    await p.locator(".finding select").first().selectOption("Unclear");
    await nav(6);
    assert(
      (await p.inputValue("textarea")).includes("Deliverable: To be confirmed"),
    );
    assert(await p.locator("textarea").evaluate((t) => t.readOnly));
    await p.selectOption("select", "Client questions");
    await p.fill("textarea", "My changes");
    await nav(0);
    await nav(6);
    assert.equal(await p.inputValue("textarea"), "My changes");
    await p.selectOption("select", "Project brief");
    assert(!(await p.inputValue("textarea")).includes("My changes"));
    assert((await p.locator("a").getAttribute("href")).startsWith("mailto:"));
    await nav(4);
    await p.click("summary");
    await p.locator("input[type=range]").first().fill("8");
    assert((await p.innerText("details")).includes("8"));
    await nav(3);
    await p.locator(".finding .line button").first().click();
    await p.fill(".answer textarea", "Two rounds only");
    await p.click(".answer .primary");
    await nav(3);
    assert.equal(await p.locator(".finding").count(), 0);
    await nav(1);
    await p.selectOption('select[aria-label="Load example"]', "Quick website");
    await p.click(".primary");
    await nav(2);
    assert((await p.innerText(".source")).includes("modern website"));
    console.log(
      "Shared review, correction, rule catalogue, custom edits, email URI, ranking, risk resolution and examples passed",
    );
  } finally {
    await b.close();
  }
})();
