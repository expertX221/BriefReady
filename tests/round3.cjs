const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  { spawn } = require("node:child_process");
(async () => {
  const relay = spawn(process.execPath, ["relay.mjs"], {
    env: {
      ...process.env,
      CLIENT_ORIGIN: "https://briefready-wcu5.onrender.com",
      PORT: "8791",
    },
  });
  const b = await chromium.launch({ channel: "chrome" });
  try {
    require("fs").mkdirSync("qa-results", { recursive: true });
    const c = await b.newContext({ reducedMotion: "reduce" });
    await c.route("https://briefready-wcu5.onrender.com/**", (r) =>
      r.fulfill({ path: "qa-results/workspace.html", contentType: "text/html" }),
    );
    await c.route("https://briefready-relay.onrender.com/**", async (r) => {
      const req = r.request();
      const response = await fetch(
        "http://localhost:8791" + new URL(req.url()).pathname,
        {
          method: req.method(),
          headers: {
            origin: "https://briefready-wcu5.onrender.com",
            authorization: req.headers().authorization || "",
          },
          body: req.postData() || undefined,
        },
      );
      await r.fulfill({
        status: response.status,
        body: await response.text(),
        headers: {
          "access-control-allow-origin": "*",
          "access-control-allow-headers": "authorization,content-type",
          "access-control-allow-methods": "POST,DELETE,GET,OPTIONS",
        },
      });
    });
    const p = await c.newPage(),
      err = [];
    c.setDefaultTimeout(12000);
    c.on("page", (x) => x.on("pageerror", (e) => err.push(String(e))));
    p.on("pageerror", (e) => err.push(String(e)));
    await p.goto("https://briefready-wcu5.onrender.com/#empty");
    const click = (s) =>
      p.getByRole("button", { name: s, exact: true }).first().click();
    await p
      .locator(".input")
      .fill("We need a website. Budget INR 12000. Launch by 1 May 2027.");
    await p.reload();
    assert.match(await p.locator(".input").inputValue(), /12000/);
    await click("Analyse request");
    await click("Recovery");
    await p.locator("dialog input[type=password]").fill("long test example");
    const d = p.waitForEvent("download");
    await click("Download encrypted backup");
    const file = await (await d).path();
    assert(!require("fs").readFileSync(file, "utf8").includes("12000"));
    await p.locator("dialog input[type=file]").setInputFiles(file);
    await p.locator("dialog").waitFor({ state: "hidden" });
    await p.locator("nav button").nth(5).click();
    await p.getByLabel("Hourly rate").fill("500");
    await p.getByLabel("Hours per day").fill("8");
    await p.locator(".task input:visible").first().fill("8");
    await click("Changes");
    await click("Approve baseline");
    await p
      .locator("dialog textarea")
      .fill("We need a website. Budget INR 14000. Add login.");
    await p
      .getByText(/Revised:/)
      .first()
      .waitFor();
    await p.getByLabel("Net hours added or removed").fill("9");
    assert.match(
      await p.locator("dialog pre").first().innerText(),
      /4500.*Working day change: 2/,
    );
    await click("Approve change");
    await p
      .getByText(/Approved.*Revised:/s)
      .first()
      .waitFor();
    await p.keyboard.press("Escape");
    await click("Client PDF");
    await p.getByLabel("Executive summary").fill("Acme release summary");
    await p.getByLabel("Include evidence appendix").check();
    await p.pdf({ path: "qa-results/handoff.pdf" });
    await p.keyboard.press("Escape");
    await click("Share request");
    await p
      .locator("dialog textarea")
      .fill("Confirm website\nContact test@example.org");
    await click("Redact emails, phones and URLs");
    assert(!/example/.test(await p.locator("dialog textarea").inputValue()));
    await click("Create private link");
    const link = await p.locator("dialog input[readonly]").inputValue();
    assert(!link.includes("website"));
    const q = await c.newPage();
    await q.setViewportSize({ width: 360, height: 780 });
    await q.goto(link);
    await q.locator("select").first().selectOption("Approve");
    await q.locator("select").last().selectOption("Answer");
    await q.locator("textarea").last().fill("Confirmed by client");
    await q.locator("input[name=name]").fill("Test Reviewer");
    await q.getByText("Send response").click();
    await q.getByText(/Response sent/).waitFor();
    await click("Check responses");
    await p.getByText(/Confirmed by client/).waitFor();
    await click("Revoke");
    await p.getByText("Create private link").waitFor();
    await q.reload();
    await q.getByText(/expired/).waitFor();
    assert.deepEqual(err, []);
    console.log(
      "Recovery, backup, changes, PDF, redaction, review, response and revocation passed.",
    );
  } finally {
    await b.close();
    relay.kill();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
