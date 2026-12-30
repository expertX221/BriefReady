import { analyze, compose, verify } from "./engine.ts";
import assert from "node:assert/strict";
import fs from "node:fs";
const run = (s) => analyze(s, undefined, "2026-12-28");
const sample = fs.readFileSync("Loop-Ladle.txt", "utf8").trim();
const a = run(sample);
const quotes = (a, k) => a.filter((x) => x.k === k && x.q).map((x) => x.q);
assert.equal(quotes(a, "Budget").length, 2);
assert.deepEqual(quotes(a, "Deadline"), ["15 April 2028", "28 March 2028"]);
assert(quotes(a, "Meeting").includes("03/04/2028"));
assert(quotes(a, "Maintenance").includes("six months"));
assert(quotes(a, "Context").includes("₹12,000"));
assert(!compose(sample, a, {}).brief.includes("₹12,000"));
for (const x of a.filter((x) => x.q)) assert(verify(sample, x.start, x.q));
for (const s of [
  "Budget ₹90,000 plus a ₹8,000 photography invoice.",
  "The photographer’s ₹8,000 invoice is separate. Project budget ₹90,000.",
  "Our project budget is ₹90,000 excluding the hosting fee of ₹8,000.",
  "The invoice for ₹8,000 is outside the project budget of ₹90,000.",
]) {
  const b = run(s);
  assert.deepEqual(quotes(b, "Budget"), ["₹90,000"], s);
  assert.deepEqual(quotes(b, "Context"), ["₹8,000"], s);
}
for (const s of [
  "Support for six months",
  "Provide 12 months of free support",
  "Maintenance for 90 days",
  "One year warranty",
  "6-month maintenance",
  "Support is included for two weeks",
]) {
  const b = run("Launch by 12 April 2028. " + s + ".");
  assert.deepEqual(quotes(b, "Deadline"), ["12 April 2028"], s);
  assert(quotes(b, "Maintenance").length, s);
}
assert.deepEqual(quotes(run("Deliver in six months."), "Deadline"), [
  "six months",
]);
assert.equal(
  run("Our budget is $500.").find((x) => x.k === "Budget").status,
  "Unclear",
);
console.log("Role checks passed");
