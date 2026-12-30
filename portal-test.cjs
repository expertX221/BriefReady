const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage({ reducedMotion: "reduce" });
    p.setDefaultTimeout(25000);
    await p.goto(
      require("url").pathToFileURL(process.cwd() + "/index.html").href,
    );
    await p.waitForSelector(".gate");
    const home = () => p.locator("aside .brand").click();
    const main = () => p.locator(".mast .entry").click();
    await main();
    await p.click(".sceneSwitch");
    assert.equal(await p.innerText(".sceneSwitch"), "Show globe");
    for (const location of ["portal", "view0"])
      for (const [j, h] of [
        "Requirements",
        "Clarifications",
        "Documents",
      ].entries()) {
        await home();
        if (location === "view0") await main();
        await p
          .locator("." + location + " .studioCards button")
          .nth(j)
          .click();
        await p
          .getByRole("heading", { name: h, exact: true, level: 1 })
          .waitFor();
      }
    await p.click("aside .new");
    await p
      .locator("textarea.input")
      .fill(require("fs").readFileSync("Loop-Ladle.txt", "utf8").trim());
    await p.click(".view1 .primary");
    await p.locator("nav button").nth(2).click();
    await p.waitForSelector(".finding");
    const all = p.getByRole("button", { name: /^View all [0-9]+$/ });
    if (await all.count()) await all.click();
    const rows = await p.locator(".finding").allInnerTexts();
    for (const [part, k] of [
      ["₹12,000", "Context"],
      ["six months", "Maintenance"],
      ["03/04/2028", "Meeting"],
    ])
      assert(
        rows.some((t) => t.includes(part) && t.includes(k)),
        part,
      );
    console.log(
      "Landing, six card routes, globe switch and Loop & Ladle UI checks passed",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e.message.slice(0, 450));
  process.exitCode = 1;
});
