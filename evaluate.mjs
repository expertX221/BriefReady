import fs from "node:fs";
import { analyze } from "./engine.ts";
const source = JSON.parse(fs.readFileSync("fixtures.json", "utf8"));
const rows = {};
for (const { request, labels } of source) {
  const guess = analyze(request, undefined, "2026-12-28")
    .filter((x) => x.q)
    .map((x) => [x.k, x.q, x.status]);
  const gold = labels.slice();
  for (const item of guess) {
    let i = gold.findIndex((x) => JSON.stringify(x) === JSON.stringify(item));
    let r = (rows[item[0]] ??= [0, 0, 0]);
    if (i >= 0) {
      gold.splice(i, 1);
      r[0]++;
    } else r[1]++;
  }
  for (const item of gold) (rows[item[0]] ??= [0, 0, 0])[2]++;
}
let t = "Category,TP,FP,FN,Precision,Recall,F1\n";
for (let [k, [a, b, c]] of Object.entries(rows)) {
  t +=
    [
      k,
      a,
      b,
      c,
      ...[
        a / (a + b || 1),
        a / (a + c || 1),
        (2 * a) / (2 * a + b + c || 1),
      ].map((n) => n.toFixed(3)),
    ].join(",") + "\n";
}
console.log(source.length, t);
fs.writeFileSync("metrics.csv", t);

const [hits, errors, missed] = Object.values(rows).reduce(
  ([t, f, m], [a, b, c]) => [t + a, f + b, m + c],
  [0, 0, 0],
);
const precision = hits / (hits + errors || 1);
console.log({ hits, errors, missed, precision });
if (
  precision < 0.97 ||
  hits / (hits + missed || 1) < 0.97 ||
  Object.values(rows).some(([t, f]) => t / (t + f || 1) < 0.8)
)
  throw Error("Regression threshold failed");
