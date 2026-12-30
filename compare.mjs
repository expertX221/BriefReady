import fs from "node:fs";
import { analyze, compose, verify } from "./engine.ts";
const pilot = JSON.parse(fs.readFileSync("pilot.json", "utf8"));
const csv = [
  "Case,Condition,Confirmed facts,Failed source checks,Rejected proposals,Displayed proposals,Assistant citations,Unsupported assistant citations",
];
for (const [i, r] of pilot.entries()) {
  const a = analyze(r.request),
    draft = compose(r.request, a, {});
  const refs = [...r.response.matchAll(/\[([^\]]+) · ([^\]]+)\] ([^\n]*)/g)];
  if (!refs.length) throw Error("No reply citation");
  const failed = refs.filter(
    ([, key, rule, quote]) =>
      !a.some(
        (x) =>
          x.key === key &&
          x.rule === rule &&
          (x.status === "Missing"
            ? quote === "The request does not say."
            : quote === "“" + x.q + "”" && verify(r.request, x.start, x.q)),
      ),
  ).length;
  for (const [j, k] of [
    "Rules only",
    "Rules plus proposals",
    "Rules plus assistant",
  ].entries())
    csv.push(
      [
        i + 1,
        k,
        draft.checked - draft.removed,
        draft.removed,
        j === 1 ? r.proposals.rejected : 0,
        j === 1 ? r.proposals.verified : 0,
        j === 2 ? refs.length : 0,
        j === 2 ? failed : 0,
      ].join(","),
    );
}
console.log(csv.join("\n"));
fs.writeFileSync("comparison.csv", csv.join("\n"));
