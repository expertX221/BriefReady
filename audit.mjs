import { analyze, review, compose, verify } from "./engine.ts";
import fs from "node:fs";
let rows = JSON.parse(fs.readFileSync("fixtures.json"));
let confirmed = 0,
  bad = 0,
  forbidden = 0,
  unknown = 0,
  ct = 0,
  fp = 0,
  fn = 0;
for (let { request: s, labels } of rows) {
  let all = analyze(s, undefined, "2026-12-28");
  let a = review(
    s,
    all,
    Object.fromEntries(all.map((x) => [x.key, "Confirmed"])),
  );
  let draft = compose(s, a, {}).brief;
  let expected = labels.filter((x) => x[2] === "Conflict");
  for (let x of a) {
    if (x.status === "Unknown") unknown++;
    if (x.status === "Conflict") {
      let idx = expected.findIndex((y) => x.k === y[0] && x.q === y[1]);
      if (idx >= 0) {
        ct++;
        expected.splice(idx, 1);
      } else fp++;
    }
    if (x.status === "Confirmed") {
      confirmed++;
      if (
        !verify(s, x.start, x.q) ||
        x.end !== x.start + x.q.length ||
        !draft.includes("“" + x.q + "” [" + x.key + "]")
      )
        bad++;
    } else if (draft.includes("[" + x.key + "]")) forbidden++;
  }
  fn += expected.length;
}
let report = {
  reviewDate: "2026-12-28",
  syntheticRequests: rows.length,
  confirmed,
  brokenEvidence: bad,
  unresolvedIncludedAsFacts: forbidden,
  unknown,
  conflict: { tp: ct, fp, fn, f1: (2 * ct) / (2 * ct + fp + fn || 1) },
  limits:
    "Template regression only. Exact citation does not establish correct interpretation. No independently annotated Unknown cases.",
};
console.log(report);
fs.writeFileSync("audit.json", JSON.stringify(report, null, 2));
if (bad || forbidden) process.exitCode = 1;
