import assert from "node:assert/strict";
import { analyze } from "../src/engine.ts";
import { reply } from "../src/language.ts";
const data = [
  [
    "Budget ₹35000. Launch by 12 March 2029.",
    "How much is the budget?",
    35000,
    "2029-03-12",
  ],
  ["बजट ४६००० रुपये। समय सीमा ५ जनवरी २०३०।", "बजट क्या है?", 46000, "2030-01-05"],
  [
    "பட்ஜெட் ௮௦௦௦ ரூபாய். வெளியீடு ௨௮ பிப்ரவரி ௨௦௨௮.",
    "பட்ஜெட் என்ன?",
    8000,
    "2028-02-28",
  ],
  ["బడ్జెట్ ౬౨౦౦౦ రూపాయలు. గడువు ౧౦ నవంబర్ ౨౦౨౯.", "బడ్జెట్ ఎంత?", 62000, "2029-11-10"],
];
for (const [request, prompt, amount, day] of data) {
  const findings = analyze(request, undefined, "2026-01-01");
  const first = reply(prompt, findings, "", {});
  assert.equal(first.refs[0]?.amount, amount, request);
  assert.equal(first.refs[0].currency, "INR");
  assert.equal(
    reply("Explain that", findings, first.topic, {}).refs[0].amount,
    amount,
  );
  assert.equal(findings.find((x) => x.k === "Deadline")?.day, day);
}
for (const phrase of ["लॉगिन नहीं चाहिए।", "உள்நுழைவு வேண்டாம்.", "లాగిన్ వద్దు."]) {
  const a = analyze(phrase);
  assert(!a.some((r) => r.k === "Scope" && r.status === "Confirmed"));
}
assert.equal(
  analyze("बजट ₹1000। बजट ₹2000।").filter((x) => x.status === "Conflict")
    .length,
  2,
);
console.log(
  "Amount, currency, dates, follow-up, negation and conflict tests passed",
);
