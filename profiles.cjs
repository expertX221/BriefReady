const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    let p = await b.newPage({ viewport: { width: 390, height: 850 } });
await p.addInitScript(()=>sessionStorage.setItem("br.tour.24","done"));
    p.setDefaultTimeout(18000);
    await p.addInitScript({ path: require.resolve("axe-core/axe.min.js") });
    let errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (r.url().startsWith("http")) errors.push(r.url());
    });
    p.on("dialog", (d) => d.accept());
    await p.goto(
      require("url").pathToFileURL(process.cwd() + "/index.html").href,
    );
    const click = (t) =>
      p.locator(".vault").getByRole("button", { name: t, exact: true }).click();
    const password = "testing-only-example-123";
    async function fill(pass) {
      await p.fill("[name=profile]", "pilot");
      await p.fill("[name=password]", pass);
    }
    await p.click(".profileBtn");
    await click("Sign up");
    await fill(password);
    await p.fill("[name=repeat]", password);
    await p.waitForTimeout(450);
    assert.deepEqual(
      await p.evaluate(async () =>
        (await axe.run()).violations.map((x) => x.id),
      ),
      [],
    );
    await click("Create profile");
    await click("Preview current brief");
    await click("Save snapshot");
    await p.waitForSelector(".vault details");
    assert(
      !(await p.evaluate(() => JSON.stringify(localStorage))).includes(
        "UrbanThread",
      ),
    );
    await Promise.all([p.waitForEvent("load"), click("Sign out")]);
    await p.fill("textarea", "Build a website. Budget ₹100. Budget ₹500.");
    await p.getByText("Conflict · 2", { exact: true }).waitFor();
    await p.click(".profileBtn");
    await fill("wrong-test-password");
    await click("Sign in");
    await p
      .locator(".vault [role=alert]")
      .filter({ hasText: "password" })
      .waitFor();
    await fill(password);
    await click("Sign in");
    await p.click(".vault summary");
    assert((await p.innerText(".vault pre")).includes("UrbanThread"));
    await click("Delete snapshot");
    await p.getByText("0 saved", { exact: true }).waitFor();
    await Promise.all([p.waitForEvent("load"), click("Delete local profile")]);
    assert.equal(await p.evaluate(() => localStorage.length), 0);
    assert.deepEqual(errors, []);
    console.log(
      "Local profile, live preview, login failure and success, save, retrieval, removal and no network passed",
    );
  } finally {
    await b.close();
  }
})();
