import type { Finding } from "./engine.ts";
const months = [
  "जनवरी ஜனவரி జనవరి",
  "फरवरी फ़रवरी பிப்ரவரி ఫిబ్రవరి",
  "मार्च மார்ச் మార్చి",
  "अप्रैल ஏப்ரல் ఏప్రిల్",
  "मई மே మే",
  "जून ஜூன் జూన్",
  "जुलाई ஜூலை జూలై",
  "अगस्त ஆகஸ்ட் ఆగస్టు",
  "सितंबर सितम्बर செப்டம்பர் సెప్టెంబర్",
  "अक्टूबर அக்டோபர் అక్టోబర్",
  "नवंबर नवम्बर நவம்பர் నవంబర్",
  "दिसंबर दिसम्बर டிசம்பர் డిసెంబర్",
];
export const digits = (s: string) =>
  s.replace(/[०-९௦-௯౦-౯]/g, (d) =>
    String(d.charCodeAt(0) - (d < "௦" ? 0x966 : d < "౦" ? 0xbe6 : 0xc66)),
  );
const regionalDate = new RegExp(
  "([0-9०-९௦-௯౦-౯]{1,2})\\s+(" +
    months.join(" ").split(" ").join("|") +
    ")\\s+([0-9०-९௦-௯౦-౯]{4})",
  "gu",
);
const amount =
  /(?:₹\s*[\d०-९௦-௯౦-౯,]+|[\d०-९௦-௯౦-౯,]+\s*(?:रुपये|रुपए|ரூபாய்|రూపాయలు|రూ\.?))/gu;
const labels: Record<string, RegExp> = {
  Deliverable: /वेबसाइट|ऐप|இணையதளம்|வலைத்தளம்|செயலி|వెబ్‌సైట్|వెబ్సైట్|యాప్/gu,
  Scope:
    /लॉगिन|भुगतान|खोज|पंजीकरण|उपयोगकर्ता खाता|உள்நுழைவு|கட்டணம்|தேடல்|பதிவு|கூடை|లాగిన్|చెల్లింపు|శోధన|నమోదు|కార్టు/gu,
};
export function regional(s: string, rows: Finding[]) {
  if (!/[\u0900-\u097f\u0b80-\u0cff]/.test(s)) return;
  const index = new Map(rows.map((r) => [r.start + ":" + r.k, r]));
  for (const segment of s.matchAll(/[^।.!?\n]+/gu)) {
    const t = segment[0],
      start = segment.index!;
    if (!/[\u0900-\u097f\u0b80-\u0cff]/.test(t)) continue;
    const neg = /नहीं|मत जोड़|வேண்டாம்|தேவையில்லை|వద్దు|అవసరం లేదు/.test(t);
    const maybe = /शायद|बाद में|वैकल्पिक|பின்னர்|விருப்ப|ஒருவேளை|తర్వాత|ఐచ్ఛిక|బహుశా/.test(
      t,
    );
    for (const [k, re] of Object.entries({
      ...labels,
      Deadline: regionalDate,
      Budget: amount,
    })) {
      for (const m of t.matchAll(re)) {
        const offset = start + m.index!,
          q = m[0],
          existing = index.get(offset + ":" + k);
        const date = k === "Deadline";
        const kind =
          date && /बैठक|சந்திப்பு|సమావేశం/.test(t)
            ? "Meeting"
            : k === "Budget" && /पिछले|पहले भुगतान|கடந்த|మునుపటి|గత సంవత్సరం/.test(t)
              ? "Context"
              : k;
        const soft =
          neg ||
          maybe ||
          kind === "Context" ||
          (date &&
            kind === "Deadline" &&
            !/समय सीमा|अंतिम|लॉन्च|तक|காலக்கெடு|வெளியீடு|முன்|గడువు|విడుదల|నాటికి/.test(
              t,
            )) ||
          (k === "Budget" && !/बजट|பட்ஜெட்|బడ్జెట్|budget/i.test(t));
        if (existing && !soft && kind === k) continue;
        const entry: Finding = existing || {
          key: "LOCAL-" + offset,
          k: kind,
          q,
          start: offset,
          end: offset + q.length,
          status: "Confirmed",
          rule: "LOCAL",
          reason: "Direct wording",
          risk: "",
        };
        entry.k = kind;
        if (soft) {
          entry.status = "Unclear";
          entry.reason = neg
            ? "Possible exclusion"
            : maybe
              ? "Optional or deferred request"
              : "Check the context with the client";
        }
        if (date)
          entry.day =
            digits(m[3]) +
            "-" +
            String(
              months.findIndex((a) => a.split(" ").includes(m[2])) + 1,
            ).padStart(2, "0") +
            "-" +
            digits(m[1]).padStart(2, "0");
        if (!existing) rows.push(entry);
      }
    }
  }
  for (let i = rows.length - 1; i >= 0; i--)
    if (
      rows[i].status === "Unknown" &&
      rows.some(
        (x) =>
          x.rule === "LOCAL" &&
          x.start >= rows[i].start &&
          x.end <= rows[i].end,
      )
    )
      rows.splice(i, 1);
}
export const topics: Record<string, RegExp> = {
  Budget:
    /budget|cost|spend|price|limit|बजट|खर्च|लागत|பட்ஜெட்|செலவு|விலை|బడ్జెట్|ఖర్చు|ధర/i,
  Deadline:
    /deadline|launch|when|go live|समय सीमा|तारीख|लॉन्च|कब|காலக்கெடு|வெளியீடு|எப்போது|గడువు|విడుదల|ఎప్పుడు/i,
  Scope: /scope|features|include|सुविधा|दायरा|அம்ச|பணி வரம்பு|ఫీచర్|పరిధి/i,
  Deliverable: /deliverable|what.*build|बनाना|बनाएं|உருவாக்க|తయారు/i,
  Owner: /owner|who provides|जिम्मेदार|பொறுப்பு|బాధ్యత/i,
};
const language = (s: string) =>
  /[\u0900-\u097f]/.test(s)
    ? 1
    : /[\u0b80-\u0bff]/.test(s)
      ? 2
      : /[\u0c00-\u0c7f]/.test(s)
        ? 3
        : 0;
export function reply(
  prompt: string,
  a: Finding[],
  last: string,
  answers: Record<string, string>,
) {
  const i = language(prompt),
    say = (...options: string[]) => options[i];
  const topic =
    Object.keys(topics).find((k) => topics[k].test(prompt)) ||
    (/it\b|that|why|those|this|वह|क्यों|அது|ஏன்|అది|ఎందుకు/i.test(prompt)
      ? last
      : "");
  const risks =
    /risk|conflict|contradiction|जोखिम|विरोध|ஆபத்து|முரண்|ప్రమాద|విరుద్ధ/i.test(
      prompt,
    );
  const missing = /missing|unresolved|बाकी|लापता|விடுபட்ட|மீதம்|మిగిలి|పెండింగ్/i.test(
    prompt,
  );
  const all = a.filter(
    (x) =>
      (!topic || x.k === topic) &&
      (!risks || !!x.risk || x.status === "Conflict") &&
      (!missing || (x.status !== "Confirmed" && !answers[x.k] && !answers[x.k+" · "+x.key])),
  );
  const terms = prompt.toLowerCase().match(/[\p{L}\p{M}\p{N}]{3,}/gu) || [];
  const refs = all
    .filter(
      (x) =>
        x.q &&
        (topic ||
          risks ||
          missing ||
          terms.some((w) => x.q.toLowerCase().includes(w))),
    )
    .slice(0, 6);
  const confirmed = topic && Object.hasOwn(answers, topic) && answers[topic];
  const label = confirmed
    ? say("Recorded decision", "दर्ज निर्णय", "பதிவான முடிவு", "నమోదైన నిర్ణయం") +
      " — " +
      confirmed
    : refs.some((x) => x.status === "Conflict")
      ? say(
          "These statements conflict. Confirm which one applies.",
          "इन बातों में विरोध है। सही विकल्प पूछें।",
          "முரண்பாடு உள்ளது. சரியானதை உறுதிப்படுத்தவும்.",
          "వివరాలు విరుద్ధంగా ఉన్నాయి. సరైనది నిర్ధారించండి.",
        )
      : refs.length
        ? say(
            "Relevant client wording",
            "ग्राहक के मूल शब्द",
            "வாடிக்கையாளர் சொன்னது",
            "క్లయింట్ చెప్పిన వివరాలు",
          )
        : say(
            "No matching evidence. Ask the client.",
            "जानकारी नहीं मिली। ग्राहक से पूछें।",
            "ஆதாரம் இல்லை. வாடிக்கையாளரிடம் கேளுங்கள்.",
            "ఆధారం లేదు. క్లయింట్‌ను అడగండి.",
          );
  const follow =
    topic === "Budget"
      ? say(
          "Which amount and currency are approved?",
          "कौन सी राशि और मुद्रा स्वीकृत है?",
          "எந்தத் தொகையும் நாணயமும் அங்கீகரிக்கப்பட்டன?",
          "ఏ మొత్తం, కరెన్సీ ఆమోదించారు?",
        )
      : topic === "Deadline"
        ? say(
            "What is the agreed launch date?",
            "लॉन्च की तय तारीख क्या है?",
            "வெளியீட்டுத் தேதி என்ன?",
            "విడుదల తేదీ ఏది?",
          )
        : "";
  const notes=topic?a.filter(x=>x.k===topic && answers[x.k+" · "+x.key]).map(x=>x.key+" — "+answers[x.k+" · "+x.key]):[];
  return { topic, refs, label: [label,...notes].join("\n"), follow };
}
