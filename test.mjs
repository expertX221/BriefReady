import assert from "node:assert/strict";
import { analyze, detect, ranked, score, verify } from "./engine.ts";
const cases = [
  ["Build a modern website quickly", "website", "Confirmed"],
  ["Build a modern website quickly", "modern", "Unclear"],
  ["Build a modern website quickly", "quickly", "Unclear"],
  ["No mobile app needed", "No mobile app needed", "Unclear"],
  ["Maybe include Stripe", "Stripe", "Unclear"],
  ["A website. Budget ₹50,000. Maximum budget ₹80,000.", "₹50,000", "Conflict"],
  ["Budget $900. Budget $900.", "$900", "Unclear"],
  ["Budget $900 to $1,200", "$900 to $1,200", "Unclear"],
  ["Launch 15 March 2027. Test by 1 March 2027.", "15 March 2027", "Confirmed"],
  ["Launch 15 March 2027. Launch 1 March 2027.", "15 March 2027", "Conflict"],
  ["Add login. No login.", "login", "Conflict"],
  ["We require unlimited revisions", "unlimited revisions", "Unclear"],
  ["Free lifetime maintenance", "Free lifetime maintenance", "Unclear"],
  ["वेबसाइट जल्दी", "जल्दी", "Unclear"],
  ["செயலி விரைவில்", "செயலி", "Confirmed"],
  ["🪴 website website", "website", "Confirmed"],
  ["By Friday", "Friday", "Unclear"],
  [
    "Our team will provide the logo",
    "Our team will provide the logo",
    "Confirmed",
  ],
  ["Android and iOS", "Android", "Confirmed"],
  ["1000 concurrent users", "1000 concurrent users", "Confirmed"],
  ["Budget $3.50", "$3.50", "Unclear"],
  ["<img onerror=alert(1)>", "<img onerror=alert(1)>", "Unknown"],
];
for (let [s, q, status] of cases) {
  let a = analyze(s, detect(s), "2026-01-01");
  assert(
    a.some((x) => x.q === q && x.status === status),
    s + JSON.stringify(a.filter((x) => x.q)),
  );
  for (let x of a)
    assert(x.status === "Missing" ? !x.q : verify(s, x.start, x.q));
}
assert(!verify("cat", 0, "bat"));
assert(!verify("cat", -1, "cat"));
assert(!verify("cat", 0, ""));
let a = analyze("Online store. Budget $500. Budget $800.");
assert.equal(detect("online store"), "E-commerce");
assert.equal(ranked(a, {}, [4, 3, 2])[0].k, "Budget");
assert(
  score(a, { Budget: "$900" }, "E-commerce").value >
    score(a, {}, "E-commerce").value,
);
assert(a.some((x) => x.k === "Shipping" && x.status === "Missing"));
assert.equal(analyze("website ".repeat(1500)).filter((x) => x.q).length, 1500);
console.log(
  "Passed",
  cases.length,
  "scenarios plus evidence, scoring, priority, length and template checks",
);
import { compose, review, changes, validFact } from "./engine.ts";
for (const [s, k, status] of [
  ["Login is not needed", "Exclusion", "Unclear"],
  ["No login, but include search", "Scope", "Confirmed"],
  ["We might want login", "Scope", "Unclear"],
  ["Build it as discussed", "Reference", "Unclear"],
  ["03/04/2027", "Deadline", "Unclear"],
  ["Meeting on 5 May 2027", "Meeting", "Confirmed"],
  ["Start on 1 March 2027. Launch 1 February 2027", "Deadline", "Conflict"],
  ["Due 31 February 2027", "Deadline", "Conflict"],
  ["Launch 1 March 2020", "Deadline", "Conflict"],
  ["12 March 2027", "Deadline", "Unclear"],
  ["They will provide images", "Owner", "Unclear"],
  ["A unicorn in a box", "Other", "Unknown"],
  ["Budget 80k. Budget ₹80,000.", "Budget", "Confirmed"],
  ["Use login if possible", "Scope", "Unclear"],
]) {
  let a = analyze(s, detect(s), "2026-12-01");
  assert(
    a.some((x) => x.k === k && x.status === status),
    s + JSON.stringify(a.filter((x) => x.q)),
  );
  let reviewed = review(
    s,
    a,
    Object.fromEntries(a.map((x) => [x.key, "Confirmed"])),
  );
  assert.deepEqual(reviewed, a);
  for (let x of a.filter((x) => x.status !== "Confirmed" && x.q))
    assert(!compose(s, a, {}).brief.includes("[" + x.key + "]"));
}
let fact = analyze("Build a website")[0];
assert(!validFact("Build a website", { ...fact, end: 200 }));
assert(!validFact("Build a website", { ...fact, q: "app" }));
assert(
  changes(analyze("Budget ₹500"), analyze("Budget ₹900")).some(
    (x) => x.kind === "Changed",
  ),
);
console.log("Guardrail tests passed");
