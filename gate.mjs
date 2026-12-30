import assert from "node:assert/strict";
import { rules, analyze, compose, verify } from "./engine.ts";
const cases = [
  "website",
  "login",
  "modern",
  "Budget ₹500",
  "Launch by 1 March 2027",
  "We provide copy",
  "done when tests pass",
  "Sam has final sign-off",
  "Android",
  "Razorpay",
  "PDF",
  "fast",
  "1000 concurrent users",
  "secure",
  "GDPR compliant",
  "unlimited revisions",
  "free maintenance",
  "and more",
  "500 words",
  "5 minutes",
  "2 revisions",
  "150 products",
  "Arduino",
  "Bluetooth",
  "YouTube",
  "host on AWS",
  "ship via DHL",
  "30 day returns",
  "aimed at students",
  "dataset from client",
];
assert.equal(cases.length, rules.length);
for (let [i, s] of cases.entries()) {
  let id = "R" + String(i + 1).padStart(2, "0");
  let a = analyze(s, undefined, "2026-12-28");
  let x = a.find((x) => x.rule === id);
  assert(x, id + " " + s);
  assert.equal(
    x.status,
    [3, 12, 14, 16, 17, 18].includes(i + 1) ? "Unclear" : "Confirmed",
    id,
  );
  assert(verify(s, x.start, x.q));
}
for (let s of [
  "No login",
  "Maybe a dashboard",
  "Login is not needed",
  "03/04/2027",
  "Budget ₹500. Budget ₹600.",
  "Add login. No login.",
  "Launch 15 March 2027. Launch 18 March 2027.",
  "Without checkout",
  "Search is optional",
  "Unmapped material",
]) {
  let f = analyze(s)
    .filter((x) => x.q)
    .map((x) => ({ ...x, status: "Confirmed", risk: "" }));
  assert(f.length);
  assert(!compose(s, f, {}).brief.includes("["), s);
}
let s = "Build a website. Maybe add search.";
let a = analyze(s);
let x = a.find((x) => x.q === "website");
assert(!compose(s, [{ ...x, k: "Budget" }], {}).brief.includes("website"));
assert(!compose(s, [{ ...x, q: "login" }], {}).brief.includes("login"));
console.log("30 rule fixtures and draft attacks passed");
