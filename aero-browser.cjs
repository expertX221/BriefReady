const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  fs = require("fs");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    let p = await b.newPage({ reducedMotion: "reduce" });
    p.setDefaultTimeout(40000);
    let errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (r.url().startsWith("http")) errors.push("Unexpected network");
    });
    await p.goto(
      require("url").pathToFileURL(
        process.cwd() + "/" + (process.argv[2] || "index.html"),
      ).href,
    );
    await p.locator(".launch button").first().click();
    await p.fill(
      "textarea.input",
      fs.readFileSync("AeroNest.txt", "utf8").trim(),
    );
    await p.click(".view1 .primary");
    let go = async (i) => p.locator("nav button").nth(i).click();
    await go(0);
    console.log(await p.innerText(".stats"), await p.innerText(".ring"));
    await go(2);
    await p.waitForSelector(".finding");
    const all = p.getByRole("button", { name: /^View all [0-9]+$/ });
    if (await all.count()) await all.click();
    const rows = await p.locator(".finding").allInnerTexts();
    await go(6);
    let brief = await p.inputValue("textarea.input");
    console.log(
      brief
        .split("\n")
        .filter((s) =>
          /Deliverable|Scope |Acceptance|Approver|Deadline|Budget|Access|Maintenance/.test(
            s,
          ),
        )
        .map((x) => x.slice(0, 180)),
    );
    {
      assert(brief.includes("overlapping trips"));
      assert(
        !brief
          .split("\n")
          .some((l) => /^(Deliverable|Scope):/.test(l) && /Maps|“API”/.test(l)),
      );
      assert(brief.includes("flight number"));
      assert(
        rows.some((x) => x.includes("20% advance") && x.includes("Conflict")),
      );
      assert(
        rows.some((x) => x.includes("₹3,50,000") && x.includes("Conflict")),
      );
    }
    await p.click(".bot");
    const checks = [
      [
        "What is the confirmed development budget?",
        ["Conflict", "₹3,50,000", "₹2,80,000"],
      ],
      ["Why is the launch deadline conflicting?", ["25 March", "30 April"]],
      ["Which requirements are optional?", ["Android", "loyalty"]],
      [
        "What information is missing before development can begin?",
        ["Integration access"],
      ],
      ["Which three decisions block the estimate?", ["?"]],
      [
        "Who is responsible for cleaning the historical data?",
        ["Data cleanup", "Unclear"],
      ],
      ["Is the ₹5,00,000 budget guaranteed?", ["₹5,00,000", "Unclear"]],
      ["Is an Android application confirmed?", ["Android", "Unclear"]],
      ["What are the biggest scope creep risks?", ["revisions", "maintenance"]],
      ["Is the project ready to begin?", ["Open decisions"]],
    ];
    for (const [question, expected] of checks) {
      await p.fill(".helper input", question);
      await p.press(".helper input", "Enter");
      let text = await p.innerText(".helper .answer p");
      for (const k of expected)
        assert(
          text.toLowerCase().includes(k.toLowerCase()),
          question + " missing " + k + " in " + text.slice(0, 210),
        );
    }
    console.log("10 assistant checks passed");
    assert.deepEqual(errors, []);
    console.log("Browser passed");
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e.message.slice(0, 500));
  process.exitCode = 1;
});
