const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  let b = await chromium.launch({ channel: "chrome" });
  try {
    let p = await b.newPage();
await p.addInitScript(()=>sessionStorage.setItem("br.tour.24","done"));
    p.setDefaultTimeout(18000);
    for (let [name, s, want, ban] of require("./cases.json")) {
      await p.goto(
        require("url").pathToFileURL(process.cwd() + "/index.html").href,
      );
      await p.click("aside .new");
      await p.fill("textarea", s);
      await p.click(".primary");
      await p.locator("nav button").nth(6).click();
      let text = await p.inputValue("textarea");
      for (let term of ban)
        assert(!text.includes("“" + term + "”"), name + term);
      await p.click(".bot");
      await p.fill(".helper input", "Why is the deadline unclear?");
      await p.press(".helper input", "Enter");
      let result = await p.innerText(".helper .answer p");
      console.log(name, result);
      for (let x of want.filter((v) => v.startsWith("Deadline:")))
        assert(result.includes(x.split(":")[1] || "does not say"));
      assert(!result.includes("today"));
      await p.keyboard.press("Escape");
    }
  } finally {
    await b.close();
  }
})();
