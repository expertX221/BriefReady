import fs from "node:fs";
import { analyze, compose, ranked, verify } from "./engine.ts";
import assert from "node:assert/strict";
const s = fs.readFileSync("FieldShelf.txt", "utf8"),
  a = analyze(s),
  draft = compose(s, a, {}).brief;
for (const x of a) if (x.q) assert(verify(s, x.start, x.q));
for (const q of [
  "48-hour hold",
  "search by district",
  "free for a range of dates",
  "district lead",
  "only one of them",
  "front desk",
  "downloadable receipt",
  "including tax",
  "Email reminders",
  "cancelled holds",
  "two coordinators",
  "18 February 2028",
  "Drop payments",
])
  assert(draft.includes(q), q);
for (const q of [
  "₹42,000",
  "₹0.22",
  "₹30,000",
  "posters",
  "QR code",
  "must log in",
  "phase two",
  "04/05/2028",
])
  assert(!draft.includes(q), q);
assert.equal(
  a.filter((x) => x.status === "Conflict" && x.k === "Access").length,
  2,
);
assert.equal(a.filter((x) => x.k === "Budget").length, 1);
assert.equal(a.find((x) => x.k === "Deadline").q, "04/05/2028");
assert.equal(a.find((x) => x.k === "Proposal").status, "Unclear");
assert.equal(ranked(a, {}, [4, 3, 2])[0].k, "Access");
for (const q of [
  "Maybe add a downloadable receipt.",
  "Do not allow a 72-hour hold.",
  "Email reminders are not required for launch.",
  "We might want a downloadable receipt.",
])
  assert(!analyze(q).some((x) => x.status === "Confirmed"), q);
console.log(
  "FieldShelf evidence, inclusion, exclusion, priority and uncertainty passed",
);
assert(!a.some(x=>x.k==="Exclusion"&&/payments/i.test(x.q)))
