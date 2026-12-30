const fs = require("fs"),
  { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  let live = process.argv.includes("live"),
    before = process.argv.includes("before"),
    b = await chromium.launch({
      channel: "chrome",
      headless: !live,
      args: ["--start-maximized"],
    });
  try {
    let p = await b.newPage({
      viewport: live ? null : { width: 1360, height: 900 },
    });
    p.setDefaultTimeout(20000);
    let file = before
      ? "../../outputs/BriefReady-2.3.html"
      : live
        ? "../../outputs/BriefReady-2.4.html"
        : "index.html";
    let out = [],
      log = (t) => {
        out.push(t);
        fs.writeFileSync(
          "../" + (before ? "before" : live ? "live" : "after") + "-field.txt",
          out.join("\n"),
        );
        console.log(t);
      };
    await p.goto(
      require("url").pathToFileURL(require("path").resolve(file)).href,
    );
    if (!before) await p.getByRole("button", { name: "Skip tutorial" }).click();
    if (await p.isVisible(".burger")) await p.click(".burger");
    await p.click("aside .new");
    await p.fill('input[placeholder="Untitled project"]', "FieldShelf");
    await p.fill(
      "textarea",
      fs.readFileSync("FieldShelf.txt", "utf8"),
    );
    let nav = async (i) => {
      if (live) await p.waitForTimeout(2200);
      if (await p.isVisible(".burger")) await p.click(".burger");
      await p.locator("nav button").nth(i).click();
    };
    if (live) await p.waitForTimeout(2200);
    await p.click(".primary");
    log(await p.innerText(".hero"));
    log(await p.innerText(".stats"));
    await nav(3);
    log((await p.locator(".finding .cite").allTextContents()).join(" | "));
    await nav(6);
    log(await p.inputValue("textarea"));
    await p.selectOption("select", "Client questions");
    log(await p.inputValue("textarea"));
    await nav(2);
    if (live) {
      await p.bringToFront();
      await p.getByText("Conflict", { exact: true }).first().click();
      await p.locator(".cite").first().click();await p.waitForTimeout(1800);if(await p.isVisible(".burger"))await p.click(".burger");await p.click(".walk");await p.waitForSelector(".tour");
    }
    log("Ready");
  } finally {
    if (!live) await b.close();
  }
})();

