import fs from "node:fs";
import { analyze, preferredDeadline, compose } from "./engine.ts";
const cases = JSON.parse(fs.readFileSync("cases.json"));
for (const [name, s, want, ban] of cases) {
  const a = analyze(s, undefined, "2026-12-28"),
    d = compose(s, a, {}).brief;
  const bad = want
    .filter((t) => !a.some((x) => [x.k, x.q, x.status].join(":") === t))
    .concat(ban.filter((t) => d.includes("“" + t + "”")));
  const date = preferredDeadline(a);
  if (date?.q !== want.find((t) => t.startsWith("Deadline:")).split(":")[1])
    bad.push("deadline selection");
  if (a.some((x) => x.k === "Deadline" && x.q === "today"))
    bad.push("email date");
  if (
    name === "Northline design" &&
    a.filter((x) => x.q === "flyers").length !== 1
  )
    bad.push("duplicate print reference");
  console.log(name, date?.q || "No deadline", bad);
  if (bad.length) {
    console.log(
      a.filter((x) => x.q).map((x) => x.k + " " + x.q + " " + x.status),
    );
    process.exitCode = 1;
  }
}
