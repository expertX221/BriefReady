import { analyze, compose, verify, questions, ranked } from "./engine.ts";
import fs from "node:fs";
import assert from "node:assert/strict";
const request = fs.readFileSync("AeroNest.txt", "utf8").trim();
for (const s of [request, request.replaceAll(/\r?\n/g, "\r\n")]) {
  const a = analyze(s, undefined, "2026-12-28");
  const { brief } = compose(s, a, {});
  assert.equal(new Set(a.map((x) => x.key)).size, a.length);
  for (const x of a) {
    assert(questions[x.k], x.k);
    if (x.q) assert(verify(s, x.start, x.q) && s.slice(x.start, x.end) === x.q);
    if (x.status !== "Confirmed") assert(!brief.includes("[" + x.key + "]"));
  }
  const conflicts = a.filter((x) => x.status === "Conflict");
  for (const k of [
    "Access",
    "Deadline",
    "Budget",
    "Payment terms",
    "Maintenance",
  ])
    assert.equal(conflicts.filter((x) => x.k === k).length, 2, k);
  assert.equal(conflicts.length, 10);
  for (const q of [
    "pickup location",
    "estimated fare",
    "sedan",
    "WhatsApp",
    "credit cards",
    "assign drivers",
    "marketing team",
    "Telugu",
    "two seconds",
    "2,000 concurrent",
    "successfully complete",
    "Failed payments",
    "overlapping trips",
    "management team",
    "investors",
  ])
    assert(brief.includes(q), q);
  for (const q of [
    "₹",
    "Android",
    "automatic driver",
    "24/7",
    "loyalty programme",
    "03/04/2028",
    "seven years",
    "25 March",
    "30 April",
    "20% advance",
    "twelve months",
  ])
    assert(!brief.includes(q), q);
  for (const k of [
    "Data cleanup",
    "Data retention",
    "Report access",
    "Translation",
    "Integration access",
    "Fallback approval",
    "Support hours",
    "Corporate billing",
    "Review date",
    "Mobile scope",
    "Optional scope",
    "Additional funding",
    "Migration",
    "Revisions",
  ])
    assert(
      a.some((x) => x.k === k && x.status === "Unclear"),
      k,
    );
  assert.equal(
    a.filter((x) => x.k === "Acceptance" && x.status === "Confirmed").length,
    3,
  );
  assert.equal(a.filter((x) => x.k === "Budget").length, 2);
  assert(!a.some((x) => x.k === "Scope" && x.q === "Maps"));
  assert(!ranked(a, {}, [4, 3, 2]).some((g) => g.text.includes("undefined")));
}
for (const msg of [
  "Maybe add an estimated fare.",
  "Could you build a booking platform?",
  "We might need debit card payments.",
  "We never requested an Android app.",
  "We may need an investor demo on 01/02/2030.",
]) {
  assert(!analyze(msg).some((x) => x.status === "Confirmed"), msg);
}
assert(
  !analyze(
    "Provide 12 months of maintenance. Include twelve months of support.",
  ).some((x) => x.status === "Conflict"),
);
assert.deepEqual(
  analyze("Do not include live location.")
    .filter((x) => x.status === "Confirmed")
    .map((x) => [x.k, x.q]),
  [["Out of scope", "Do not include live location"]],
);
console.log("AeroNest and contrast checks passed");
