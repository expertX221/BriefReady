const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const ctx = await b.newContext({
      viewport: { width: 390, height: 850 },
      reducedMotion: "reduce",
    });
    const url = process.argv.includes("--live")
      ? "https://briefready-wcu5.onrender.com/"
      : require("url").pathToFileURL(process.cwd() + "/qa-results/workspace.html").href;
    const p = await ctx.newPage(),
      err = [];
    p.setDefaultTimeout(60000);
    p.on("pageerror", (e) => err.push(String(e)));
    p.on("dialog", (d) => d.accept());
    await p.goto(url + "#empty", { timeout: 150000 });
    assert.match(await p.title(),/5\.0/);
    const click = (t) =>
      p.getByRole("button", { name: t, exact: true }).first().click();
    await p
      .locator("textarea.input")
      .fill("We need a website. Budget INR 78500. Launch by 12 March 2029.");
    await click("Analyse request");
    await click("Recovery");
    await p.locator("dialog input[type=password]").fill("synthetic-pass-123");
    await click("Save on this device");
    await p.getByText("Encrypted copy saved on this device.").waitFor();
    await p.close();
    const q = await ctx.newPage();
    q.on("pageerror", (e) => err.push(String(e)));
    q.on("dialog", (d) => d.accept());
    q.setDefaultTimeout(60000);
    await q.goto(url + "#empty", { timeout: 150000 });
    const button = (t) =>
      q.getByRole("button", { name: t, exact: true }).first().click();
    await button("Recovery");
    await q.locator(".brarchive summary").first().click();
    await q.locator("dialog input[type=password]").fill("incorrect-key-234");
    await button("Restore copy");
    await q.getByText(/Unable to complete/).waitFor();
    await q.locator("dialog input[type=password]").fill("synthetic-pass-123");
    await button("Restore copy");
    await q.locator(".hero").waitFor();
    console.log("restored");
    await button("Open assistant");
    await q.getByLabel("Project chat question").fill("బడ్జెట్ ఎంత?");
    await button("Send");
    await q
      .locator(".converse details")
      .first()
      .getByText(/78500/)
      .first()
      .waitFor();
    await q.getByLabel("Project chat question").fill("Why is that?");
    await button("Send");
    await q
      .locator(".converse details")
      .first()
      .getByText(/78500/)
      .first()
      .waitFor();
    assert(
      await q
        .locator(".helper")
        .evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
    );
    console.log(
      "Archive restore after tab closure, wrong password rejection and multilingual follow-up passed",
    );
    if (process.argv.includes("--models")) {
      await button("Enable local AI");
      await q
        .getByLabel("Project chat question")
        .fill("Draft a short polite question asking for the budget.");
      const start = Date.now();
      await button("Send");
      const output = q.locator(".converse blockquote p").first();
      await output.waitFor({ timeout: 620000 });
      const answer = await output.innerText();
      console.log("Model ms", Date.now() - start, answer.slice(0, 300));
      assert(!/unavailable|no generated text/i.test(answer));
    }
    assert.deepEqual(err, []);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
