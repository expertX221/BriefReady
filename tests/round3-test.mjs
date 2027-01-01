import assert from "node:assert/strict";
import { context, difference, impact } from "../src/impact.ts";
import { seal, unseal, random } from "../src/secure.ts";
import { analyze } from "../src/engine.ts";
const key = random(),
  encrypted = await seal({ name: "Workshop", rate: 500 }, key);
assert.deepEqual(await unseal(encrypted, key), { name: "Workshop", rate: 500 });
await assert.rejects(() => unseal(encrypted, "wrong key"));
assert.deepEqual(impact(9, 500, 8), { cost: 4500, days: 2 });
assert.deepEqual(impact(-4, 250, 8), { cost: -1000, days: -1 });
assert.throws(() => impact(1, 0, 0));
assert.deepEqual(
  difference("Build a website. Add filters.", "Build a website. Add payments."),
  ["Removed: Add filters.", "Added: Add payments."],
);
assert.match(difference("Launch by 1 May.", "Launch by 5 June.")[0], /Revised/);
const brief =
  "Login is mandatory.\n\n" +
  "Provide support. ".repeat(150) +
  "No login. Last year the invoice was INR 2000. Maybe add an Android app.";
const rows = context(brief);
assert(rows.some((r) => r.pair === "Login is mandatory."));
for (const r of rows)
  assert.equal(brief.substring(r.offset, r.offset + r.quote.length), r.quote);
assert(rows.some((r) => r.kind === "Optional"));
assert(rows.some((r) => r.kind === "Background"));
const cases = [
  ["Build a website. Budget INR 87000.", "Budget", "INR 87000", "Confirmed"],
  ["Launch by 16 June 2029.", "Deadline", "16 June 2029", "Confirmed"],
  ["Create a logo.", "Deliverable", "logo", "Confirmed"],
  ["Budget $640.", "Budget", "$640", "Unclear"],
  ["We need a mobile app.", "Deliverable", "mobile app", "Confirmed"],
  ["Modern website with search.", "Scope", "search", "Confirmed"],
  ["We need a dashboard.", "Deliverable", "dashboard", "Confirmed"],
  ["Website. Budget ₹5000. Budget ₹7000.", "Budget", "₹5000", "Conflict"],
];
for (const [s, k, q, status] of cases)
  assert(
    analyze(s).some((x) => x.k === k && x.q === q && x.status === status),
    s,
  );
console.log("Round 3 checks passed including 8 synthetic targeted assertions");
import { workingDate } from "../src/impact.ts";
assert.equal(workingDate("2027-01-01", 1), "2027-01-04");
assert.equal(workingDate("2027-01-04", -1), "2027-01-01");
