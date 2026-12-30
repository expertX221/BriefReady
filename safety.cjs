const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  let b = await chromium.launch({ channel: "chrome" });
  try {
    let p = await b.newPage();
await p.addInitScript(()=>sessionStorage.setItem("br.tour.24","done"));
    p.setDefaultTimeout(18000);
    let err = [];
    p.on("pageerror", (e) => err.push(e.message));
    await p.goto(
      require("url").pathToFileURL(process.cwd() + "/index.html").href,
    );
    let nav = (i) => p.locator("nav button").nth(i).click();
    await p.click("aside .new");
    await p.fill(
      "textarea",
      "Build a modern website quickly. No login. Budget $500. Maybe add search. As discussed.",
    );
    await p.click(".primary");
    let score = await p.innerText(".ring b");
    await nav(6);
    let original = await p.inputValue("textarea");
    assert(!/login|search|modern|quickly|500|as discussed/i.test(original));
    assert(
      original.includes("website") && original.includes("To be confirmed"),
    );
    await nav(4);
    let style = p
      .locator("section.suggest")
      .filter({ hasText: "modern" })
      .first();
    await style
      .locator("textarea")
      .fill("Which two designs should we use for inspiration?");
    await style.locator("input").check();
    await p.getByText("Website template · optional ideas").click();
    await p.locator("details .suggest input").first().check();
    await nav(0);
    assert.equal(score, await p.innerText(".ring b"));
    await nav(6);
    assert.equal(original, await p.inputValue("textarea"));
    await p.selectOption("select", "Proposed items");
    assert((await p.inputValue("textarea")).includes("Contact page"));
    await p.selectOption("select", "Client questions");
    assert((await p.inputValue("textarea")).includes("Which two designs"));
    await nav(4);
    await style.getByText("Dismiss").click();
    await nav(6);
    assert(!(await p.inputValue("textarea")).includes("Which two designs"));
    await nav(1);
    await p.fill("textarea", "Build a website. Budget ₹900. Add search.");
    await p.click(".primary");
    await nav(7);
    assert((await p.innerText("article")).includes("Changed · Budget"));
    await p.keyboard.press("Control+k");
    assert(await p.locator("dialog").isVisible());
    await p.keyboard.press("Escape");
    await nav(6);
    await p.selectOption("select", "Checklist");
    let [d] = await Promise.all([
      p.waitForEvent("download"),
      p.getByText("CSV", { exact: true }).click(),
    ]);
    assert.equal(d.suggestedFilename(), "Checklist.csv");
    assert.deepEqual(err, []);
    console.log(
      "Source-only draft, editable suggestions, persistence, readiness independence, diff, commands and CSV passed",
    );
  } finally {
    await b.close();
  }
})();
