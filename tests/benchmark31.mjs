import { analyze } from "../src/engine.ts";
import assert from "node:assert/strict";
const cases = [
  ["The project ceiling is INR 35000.", "Budget", "INR 35000"],
  [
    "Please build an online store for the summer sale.",
    "Deliverable",
    "online store",
  ],
  ["We need a booking form with a gallery.", "Scope", "booking form"],
  ["Delivery deadline 12 September 2029.", "Deadline", "12 September 2029"],
  ["We want a brochure with illustrations.", "Deliverable", "brochure"],
  ["Build a dashboard. Our budget is €1250.", "Budget", "€1250"],
  ["स्कूल के लिए वेबसाइट बनाएं।", "Deliverable", "वेबसाइट"],
  ["कुल बजट ७५००० रुपये है।", "Budget", "७५००० रुपये"],
  ["ऑनलाइन भुगतान चाहिए।", "Scope", "भुगतान"],
  ["लॉन्च २१ मार्च २०२८ को होगा।", "Deadline", "२१ मार्च २०२८"],
  ["हमारा बजट ₹90,000 है।", "Budget", "₹90,000"],
  ["हमें एक मोबाइल ऐप चाहिए।", "Deliverable", "ऐप"],
  ["திட்டத்துக்கு இணையதளம் வேண்டும்.", "Deliverable", "இணையதளம்"],
  ["திட்ட பட்ஜெட் 42000 ரூபாய்.", "Budget", "42000 ரூபாய்"],
  ["வெளியீடு 12 ஜூலை 2028.", "Deadline", "12 ஜூலை 2028"],
  ["வாடிக்கையாளர் உள்நுழைவு தேவை.", "Scope", "உள்நுழைவு"],
  ["நிறுவனத்திற்கு ஒரு செயலி தேவை.", "Deliverable", "செயலி"],
  ["ஆன்லைன் கட்டணம் தேவை.", "Scope", "கட்டணம்"],
  ["మాకు వెబ్సైట్ కావాలి.", "Deliverable", "వెబ్సైట్"],
  ["బడ్జెట్ 60000 రూపాయలు.", "Budget", "60000 రూపాయలు"],
  ["తుది గడువు 8 ఆగస్టు 2028.", "Deadline", "8 ఆగస్టు 2028"],
  ["వినియోగదారుల లాగిన్ అవసరం.", "Scope", "లాగిన్"],
  ["ఒక యాప్ తయారు చేయాలి.", "Deliverable", "యాప్"],
  ["ఆన్‌లైన్ చెల్లింపు అవసరం.", "Scope", "చెల్లింపు"],
];
let hit = 0;
for (const [s, k, q] of cases) {
  const a = analyze(s);
  for (const x of a) if (x.q) assert.equal(s.slice(x.start, x.end), x.q);
  if (a.some((x) => x.k === k && x.q === q)) hit++;
  else console.log("unmatched", s);
}
console.log("Targeted category + quote checks", hit, "/", cases.length);
