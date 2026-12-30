export function context(source: string) {
  const lines = Array.from(
    source.matchAll(/(?:[^.!?\n]|\.(?=\d))+(?:[.!?])?/gu),
  )
    .map((m) => ({
      quote: m[0].trim(),
      offset: m.index! + m[0].search(/\S|$/),
    }))
    .filter((x) => x.quote);
  const topics: Record<string, RegExp> = {
    payment: /payment|advance|deposit|prepaid|भुगतान|செலுத்த/i,
    access: /login|sign.in|guest access|guest checkout|लॉगिन|உள்நுழை/i,
    app: /mobile app|android|ios app|ऐप|செயலி/i,
    delivery: /launch|go live|deadline|डेडलाइन|காலக்கெடு|గడువు/i,
    budget: /budget|cap\b|बजट|பட்ஜெட்|బడ్జెట్/i,
  };
  const seen = new Map<string, { quote: string; kind: string }>();
  return lines.flatMap(({ quote, offset }) => {
    const key = Object.keys(topics).find((k) => topics[k].test(quote));
    const prior = /previous|last year|already paid|invoice|पहले|முந்தைய/i.test(
      quote,
    );
    const kind = prior
      ? "Background"
      : /optional|maybe|later|phase 2|could|वैकल्पिक|बाद में|பின்னர்|తర్వాత/i.test(
            quote,
          )
        ? "Optional"
        : /not required|without|no |exclude|do not|don't|नहीं|வேண்டாம்|వద్దు/i.test(
              quote,
            )
          ? "Excluded"
          : /mandatory|required|must|need|ज़रूरी|चाहिए|தேவை|అవసరం/i.test(quote)
            ? "Required"
            : "Review";
    if (!key && kind === "Review") return [];
    const prev = key && seen.get(key);
    const pair =
      prev &&
      ((prev.kind === "Required" && kind === "Excluded") ||
        (prev.kind === "Excluded" && kind === "Required"))
        ? prev.quote
        : "";
    if (key && ["Required", "Excluded"].includes(kind))
      seen.set(key, { quote, kind });
    return [{ quote, offset, kind, topic: key || "Scope", pair }];
  });
}
export function difference(a: string, b: string) {
  const lines = (s: string) =>
    s
      .split(/\n+|(?<=[.!?])\s+/)
      .map((t) => t.trim())
      .filter(Boolean);
  const before = lines(a),
    after = lines(b);
  const old = new Set(before),
    next = new Set(after);
  const remove = before.filter((x) => !next.has(x)),
    add = after.filter((x) => !old.has(x));
  const changed: string[] = [];
  const terms = (s: string) =>
    new Set(
      (s.toLowerCase().match(/[\p{L}]{3,}/gu) || []).filter(
        (w) =>
          ![
            "add",
            "the",
            "and",
            "for",
            "with",
            "need",
            "please",
            "build",
          ].includes(w),
      ),
    );
  for (
    let i = remove.length - 1;
    i >= 0 && remove.length * add.length < 50000;
    i--
  ) {
    const left = terms(remove[i]);
    const candidates = add
      .map((s, j) => {
        const right = terms(s);
        return {
          j,
          score:
            [...left].filter((w) => right.has(w)).length /
            Math.max(1, left.size, right.size),
        };
      })
      .sort((x, y) => y.score - x.score);
    if (candidates[0]?.score >= 0.5)
      changed.unshift(
        remove.splice(i, 1)[0] + " → " + add.splice(candidates[0].j, 1)[0],
      );
  }
  return [
    ...changed.map((x) => "Revised: " + x),
    ...remove.map((x) => "Removed: " + x),
    ...add.map((x) => "Added: " + x),
  ];
}
export function impact(h: number, rate: number, day: number) {
  if (!Number.isFinite(h) || !(day > 0 && rate > 0))
    throw Error("Set an hourly rate and daily capacity in Estimate.");
  return {
    cost: Math.round(h * rate * 100) / 100,
    days: Math.sign(h) * Math.ceil(Math.abs(h) / day),
  };
}
export function workingDate(date: string, days: number) {
  const d = new Date(date + "T00:00:00Z");
  if (
    !Number.isFinite(d.valueOf()) ||
    !Number.isSafeInteger(days) ||
    Math.abs(days) > 26000
  )
    return "Review dates manually";
  for (let i = 0; i < Math.abs(days);) {
    d.setUTCDate(d.getUTCDate() + Math.sign(days));
    if (d.getUTCDay() !== 0 && d.getUTCDay() !== 6) i++;
  }
  return d.toISOString().slice(0, 10);
}
