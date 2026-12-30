const { chromium } = require("playwright-core"),
  fs = require("node:fs");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const page = await b.newPage();
await page.addInitScript(()=>sessionStorage.setItem("br.tour.24","done"));
    page.setDefaultTimeout(150000);
    page.on("console", (m) => {
      if (m.type() === "error") console.log(m.text().slice(0, 120));
    });
    page.on("dialog", (d) => d.accept());
    page.on("pageerror", (e) => console.log(e.message.slice(0, 100)));
    const examples = [
      "Build a modern website quickly. No login.",
      "Create a logo. Budget ₹500. Budget ₹800.",
      "Build a mobile app. Maybe add search. Launch by 03/04/2027.",
    ];
    let data = [];
    for (const s of examples) {
      if (!data.length)
        await page.goto(
          require("node:url").pathToFileURL(process.cwd() + "/index.html").href,
        );
      await page.click("aside .new");
      await page.fill("textarea", s);
      await page.click(".primary");
      await page.click(".bot");
      await page.getByText("Scan with SmolLM2").click();
      await page.waitForFunction(
        () =>
          !document.querySelector(
            ".helper .outline, .helper h3 + small + button",
          ).disabled,
        null,
        { timeout: 780000 },
      );
      const summary = await page.innerText(".helper");
      if (!summary.includes("verified ·")) throw Error(summary.slice(-200));
      await page.getByText("Polite question", { exact: true }).click();
      await page.getByText("Let local AI select wording").click();
      await page.waitForFunction(
        () => !document.querySelector(".helper .outline").disabled,
        null,
        { timeout: 60000 },
      );
      const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.getByText("Export session counts").click(),
      ]);
      let stats = JSON.parse(fs.readFileSync(await download.path()));
      let result = {
        request: s,
        ...stats,
        response: await page.innerText(".helper .answer p"),
      };
      console.log(JSON.stringify(result));
      data.push(result);
      fs.writeFileSync("pilot.json", JSON.stringify(data, null, 2));
      await page.keyboard.press("Escape");
    }
  } finally {
    await b.close();
  }
})();
