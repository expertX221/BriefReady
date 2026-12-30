const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  let b = await chromium.launch({ channel: "chrome" });
  try {
    let p = await b.newPage({ viewport: { width: 390, height: 880 } });
await p.addInitScript(()=>sessionStorage.setItem("br.tour.24","done"));
    p.setDefaultTimeout(18000);
    await p.addInitScript({ path: require.resolve("axe-core/axe.min.js") });
    let errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (r.url().startsWith("http")) errors.push("Network");
    });
    p.on("dialog", (d) => d.accept());
    await p.goto(
      require("url").pathToFileURL(process.cwd() + "/index.html").href +
        "#" +
        encodeURIComponent(
          JSON.stringify([
            "Build a modern website quickly. No login. Maybe add search.",
            "Private demo",
            "Website",
          ]),
        ),
    );
    await p.click(".bot");
    const ask = async (t) => {
      await p.fill(".helper input", t);
      await p.press(".helper input", "Enter");
      return p.innerText(".helper .answer p");
    };
    assert((await ask("Why is the deadline Unclear?")).includes("quickly"));
    assert(
      (
        await ask(
          "Write a polite message asking for the missing content owner.",
        )
      ).includes("Owner"),
    );
    assert(
      (await ask("Which three questions block the estimate most?")).includes(
        "Budget",
      ),
    );
    assert(
      (await ask("Rewrite 'modern' as a question I can send.")).includes(
        "examples",
      ),
    );
    assert((await ask("Give me a price")).includes("cannot"));
    assert((await ask("Where is the office?")).includes("does not say"));
    assert.deepEqual(
      [],
      await p.evaluate(async () =>
        (await axe.run()).violations.map((x) => x.id + " " + x.nodes[0].target),
      ),
    );
    await p.keyboard.press("Escape");
    await p.click(".burger");
    await Promise.all([p.waitForEvent("load"), p.click(".wipe")]);
    await p.waitForSelector("textarea");
    assert.equal(await p.inputValue("textarea"), "");
    assert(!p.url().includes("Private"));
    assert(!(await p.innerText("body")).includes("Private demo"));
    assert(await p.locator("[aria-label=Undo]").isDisabled());
    assert.deepEqual(errors, []);
    console.log("Assistant commands, no network, deletion passed");
  } finally {
    await b.close();
  }
})();
