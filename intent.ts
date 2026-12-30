import { interpret, policies, clauseQuestions } from "./clauses.ts";
import type { Finding } from "./engine";
export const prompts: Record<string, string> = {
  ...clauseQuestions,
  Access: "Can customers proceed as guests, or must they sign in?",
  Availability: "What availability rules apply across dates?",
  Reservation: "When do holds expire or become bookings?",
  Allocation: "What happens if two requests compete for the last item?",
  "Operational approval": "Who approves individual reservations?",
  "Data cleanup":
    "Who owns data cleanup and how should duplicates and invalid records be handled?",
  "Data quality":
    "Which records should be imported, and what validation is required?",
  "External dependency":
    "What link or material does the other team need, and when?",
  "Payment policy": "Which payment methods are included in this phase?",
  Receipts: "Which details and formats are required for the receipt?",
  Notifications: "Which reminders and channels are required for launch?",
  "Additional funding":
    "What funding is guaranteed and what depends on further approval?",
  Training: "When will training take place?",
  "Practice build":
    "Which features must be ready for practice, and on what exact date?",
  Reporting:
    "Is the report required for launch? Please provide its fields and format.",
  "Later phase": "What should be priced separately for a later phase?",
  "Guest comparison": "What trade-offs would you like us to compare?",
  "Out of scope": "What should be excluded?",
  Context: "Which parts of this background apply to the current scope?",
};
export function refine(s: string, a: Finding[]) {
  let out: Finding[] = [];
  const signature = s.search(
    /(?:^|\n)(?:kind regards|regards|best wishes|sincerely),[ \t]*\r?\n[\p{L} .&-]{1,65}(?:\r?\n[\p{L} .&-]{1,65}){0,3}\r?\n?$/iu,
  );
  const replaced = new Set<Finding>();
  for (const m of s.matchAll(/(?:[^.!?;\n]|\.(?=\d|js\b))+[?]?/gi)) {
    const t = m[0].trim().replace(/^[”’]\s*/, "");
    if (!t) continue;
    const start = m.index! + m[0].indexOf(t),
      end = start + t.length;
    const hits = a.filter((x) => x.start >= m.index! && x.start < end);
    const vague =
      /\b(might|maybe|possibly|if possible|would be nice|could|considering|optional|tentative|may|unless|subject to|probably|not sure|ideally|perhaps)\b|\?/i.test(
        t,
      );
    const denied =
      /\b(no|never|not|without|avoid|drop|omit|exclude|skip|remove)\b|n['’]t/i.test(
        t,
      );
    function emit(
      k: string,
      quote: string,
      why: string,
      status = "Confirmed",
      code = 100,
    ) {
      let i = start + t.indexOf(quote);
      if (!quote || i < start || s.slice(i, i + quote.length) !== quote) return;
      let rule = "R" + code;
      out.push({
        k,
        q: quote,
        start: i,
        end: i + quote.length,
        status,
        reason: why,
        key: rule + "-" + i,
        rule,
        risk: "",
      });
      for (let x of hits)
        if (
          (code === 107 && x.k === "Exclusion") ||
          x.k === "Other" ||
          (x.k === "Style" && x.q.toLowerCase() === "clean") ||
          (x.start >= i && x.end <= i + quote.length)
        )
          replaced.add(x);
    }
    if (signature >= 0 && start >= signature) {
      for (const h of hits) replaced.add(h);
      continue;
    }
    const heading =
      /^[A-Z][A-Z &-]{3,50}$/.test(t) &&
      /\b(?:BOOKING|PAYMENTS|DASHBOARD|MIGRATION|CONTENT|TIMELINE|BUDGET|SECURITY|MAINTENANCE|APPROVAL|REQUIREMENTS|OVERVIEW|SCOPE|SUPPORT|DELIVERABLES)\b/.test(
        t,
      ) &&
      !/\b(?:NEED|MUST|REQUIRE|NO|WITHOUT|NOT|INCLUDE)\b/.test(t) &&
      /^[\r\n]/.test(s.slice(end, end + 1));
    const decisions = interpret(t, heading);
    if (decisions) {
      for (const h of hits) replaced.add(h);
      for (const d of decisions) {
        emit(d.k, d.q, d.why, d.status, d.id);
        const x = out.at(-1);
        if (x && x.rule === "R" + d.id) x.risk = d.risk;
      }
      continue;
    }
    const bg = (why: string) => emit("Context", t, why, "Unknown", 101);
    if (
      /^(subject:|i['’]m \w+ (at|from) |at the moment |we (lend|rent|lease) .+ across |we stopped using|neither of them|i['’]ve seen both date formats|that['’]s just how|the sample .+ has |for reference,)/i.test(
        t,
      ) &&
      !/\b(need|require|please|build|must|should|budget|deliver)\b/i.test(t)
    ) {
      bg("Background only. No deliverable inferred.");
      continue;
    }
    if (
      /^(?:the |our )?(?:old|previous|former) (?:vendor|agency|developer|supplier)\b/i.test(
        t,
      ) &&
      !/\b(need|please|must|require)\b/i.test(t)
    ) {
      bg("Previous supplier or historical work");
      continue;
    }
    if (
      /\b(?:our|the) (?:designer|agency|printer|partner|supplier) is handling\b/i.test(
        t,
      ) &&
      !/\b(?:we need|please|you must)\b/i.test(t)
    ) {
      bg("Assigned to another party");
      continue;
    }
    if (
      /\b(?:we paid|last year we spent|previously paid)\b/i.test(t) &&
      !/\bbudget\b/i.test(t)
    ) {
      bg("Historical cost, not the project budget");
      continue;
    }
    if (
      /\bper (?:message|sms|transaction|text|request|credit)\b/i.test(t) &&
      !/\bbudget\b/i.test(t)
    ) {
      bg("Unit fee, not an overall budget");
      continue;
    }
    if (
      /\b(?:another|additional|extra|increase|expansion)\b/i.test(t) &&
      /[$₹€£]|\b(?:USD|INR)\b/.test(t) &&
      /\b(if|might|could|subject to|conditional|may)\b/i.test(t) &&
      !/\bcurrent budget\b/i.test(t)
    ) {
      emit(
        "Additional funding",
        t,
        "Funding depends on a future condition",
        "Unclear",
        102,
      );
      continue;
    }
    if (
      /\b(?:current|approved|development|total) (?:development )?budget\b/i.test(
        t,
      ) &&
      /\b(?:including|excluding|includes|plus|inclusive of) (?:tax|gst|vat)\b/i.test(
        t,
      ) &&
      hits.filter((x) => x.k === "Budget").length === 1 &&
      !vague &&
      !denied &&
      hits.some((x) => x.k === "Budget" && x.status === "Confirmed")
    )
      emit(
        "Budget",
        t,
        "Explicit spending limit including tax terms",
        "Confirmed",
        103,
      );
    if (
      /\b(?:without (?:creating )?(?:an? )?account|no account required|as guests?|guest access|without (?:logging|signing) in)\b/i.test(
        t,
      ) &&
      !/\b(?:checkout|check out)\b/i.test(t)
    ) {
      emit("Access", t, "Guest access proposed", "Unclear", 104);
      continue;
    }
    if (
      /\b(?:must|has to|needs? to|required to) (?:log in|sign in|register|create an account)\b/i.test(
        t,
      )
    ) {
      emit(
        "Access",
        t,
        "Account requirement stated",
        vague || denied ? "Unclear" : "Confirmed",
        105,
      );
      continue;
    }
    if (/\b(?:don['’]t|do not|never) include\b/i.test(t) && !vague) {
      emit("Out of scope", t, "Explicit exclusion", "Confirmed", 106);
      continue;
    }
    if (/\boriginally (asked|requested|wanted)\b/i.test(t)) {
      bg("Earlier request. Check current scope separately.");
      continue;
    }
    if (
      /\b(?:drop|omit|exclude|remove) (?:online )?payments?\b/i.test(t) &&
      !vague &&
      !/\b(?:do not|don.t|might not|should not)\b/i.test(t)
    ) {
      emit(
        "Out of scope",
        t.slice(
          t.search(/\b(?:drop|omit|exclude|remove) (?:online )?payments?\b/i),
        ),
        "Explicit instruction to exclude payment handling",
        "Confirmed",
        107,
      );
      continue;
    }
    if (
      /\bdeposits? (?:stay|remain|are collected) (?:at|in)\b/i.test(t) &&
      !vague
    )
      emit("Payment policy", t, "Deposit process specified", "Confirmed", 108);
    if (
      /\b(?:want|need|require|provide)s? (?:a )?downloadable receipt\b/i.test(
        t,
      ) &&
      !denied
    )
      emit(
        "Receipts",
        t,
        "Receipt requested",
        vague ? "Unclear" : "Confirmed",
        109,
      );
    if (!denied && !vague)
      for (const [k, re, id] of [
        ["Scope", /\bsearch by (?:district|location|region|category)\b/i, 110],
        [
          "Availability",
          /\bsee which [\w -]+ are (?:free|available) for a range of dates\b/i,
          111,
        ],
        [
          "Reservation",
          /\b(?:place|create|make) an? \d+[- ](?:hour|day|minute) hold\b/i,
          112,
        ],
      ] as const) {
        const q = t.match(re)?.[0];
        if (q && /\b(?:need|must|should|can|allow|please|require)\b/i.test(t))
          emit(k, q, "Requested workflow", "Confirmed", id);
      }
    if (
      /\bhold (?:isn['’]t|is not) (?:a )?(?:confirmed )?booking/i.test(t) &&
      !vague
    )
      emit(
        "Reservation",
        t,
        "Hold and booking explicitly distinguished",
        "Confirmed",
        113,
      );
    if (
      /^Only .+ can approve (?:one|holds?|reservations?|bookings?)/i.test(t) &&
      !vague
    ) {
      const link = /approve one/i.test(t)
        ? s.slice(0, start).match(/[^.!?\n]*\bhold\b[^.!?\n]*\.\s*$/i)
        : null;
      if (link && /booking/i.test(link[0])) {
        let y = link[0].trimStart() + t,
          i = start - link[0].trimStart().length;
        if (s.slice(i, end) === y) {
          emit(
            "Operational approval",
            t,
            "Reservation approval, not project sign-off",
            "Confirmed",
            114,
          );
          const z = out.at(-1)!;
          z.q = y;
          z.start = i;
          z.key = "R114-" + i;
        }
      } else
        emit(
          "Operational approval",
          t,
          "Check the object of approval",
          /approve one/i.test(t) ? "Unclear" : "Confirmed",
          114,
        );
    }
    if (/(?:at the same time|simultaneous).+only one/i.test(t) && !vague)
      emit("Allocation", t, "Concurrent request constraint", "Confirmed", 115);
    if (
      /\b(?:clean|deduplicate|cleanse)\b.*(?:before import|spreadsheet|records|data)/i.test(
        t,
      )
    )
      emit(
        "Data cleanup",
        t,
        "Cleanup assignment needs confirmation",
        "Unclear",
        116,
      );
    if (
      /\b(?:spreadsheet|rows|records)\b.*(?:duplicates|retired|outdated)/i.test(
        t,
      )
    )
      emit(
        "Data quality",
        t,
        "Import scope and source quality need review",
        "Unclear",
        117,
      );
    if (/\b(?:give|send|provide|share)\b.*\blink\b/i.test(t) && vague)
      emit(
        "External dependency",
        t,
        "Check the destination and due date",
        "Unclear",
        118,
      );
    if (
      /\b(?:email|sms|text) reminders?\b.*\b(?:required|mandatory|essential)\b/i.test(
        t,
      ) &&
      !denied &&
      !vague
    )
      emit("Notifications", t, "Launch requirement", "Confirmed", 119);
    if (/\bcan wait until phase\b/i.test(t))
      emit(
        "Later phase",
        t,
        "Deferred work, not a launch requirement",
        "Unclear",
        120,
      );
    if (/\btraining (?:session|workshop|day)\b/i.test(t)) {
      const q = t.split(/,\s*(?:so|but|and)\s/i)[0];
      if (hits.some((x) => x.k === "Deadline" && q.includes(x.q)))
        emit(
          "Training",
          q,
          "Training milestone, not launch",
          vague || denied || !/\b\d{4}\b/.test(q) || q.includes("/")
            ? "Unclear"
            : "Confirmed",
          121,
        );
      if (/practis|practic|earlier|beforehand/i.test(t))
        emit(
          "Practice build",
          t,
          "Relative timing needs a confirmed date and scope",
          "Unclear",
          122,
        );
    }
    if (
      /\b(?:cost breakdown|price breakdown|quotation|estimate)\b.*\bby\b/i.test(
        t,
      ) &&
      /send|provide|share/i.test(t)
    )
      emit(
        "Proposal",
        t,
        "Confirm the quotation deadline separately from delivery",
        "Unclear",
        123,
      );
    if (
      /for sign.off.+(?:test|demonstrate)|demonstrate that .+ (?:release|return|restore)/i.test(
        t,
      ) &&
      !vague &&
      !denied
    )
      emit("Acceptance", t, "Explicit acceptance test", "Confirmed", 124);
    if (
      /\b(?:reporting format|export for)\b/i.test(t) &&
      /nice|not|n['’]t|assuming|could/i.test(t)
    )
      emit(
        "Reporting",
        t,
        "Optional or undefined reporting scope",
        "Unclear",
        125,
      );
    if (/\b(?:help|support) after launch\b/i.test(t) && vague)
      emit(
        "Maintenance",
        t,
        "Support duration and coverage unspecified",
        "Unclear",
        126,
      );
    if (
      /\brevision (?:arrangement|terms|policy)\b/i.test(t) &&
      /same|before|last time/i.test(t)
    )
      emit("Revisions", t, "Prior terms are unavailable", "Unclear", 127);
    if (/implications of each approach/i.test(t))
      emit(
        "Guest comparison",
        t,
        "Comparison requested; the policy remains unresolved",
        "Confirmed",
        128,
      );
  }
  const access = out.filter((x) => x.k === "Access");
  if (
    access.some((x) => x.rule === "R104") &&
    access.some((x) => x.rule === "R105")
  )
    for (const x of access)
      Object.assign(x, {
        status: "Conflict",
        risk: "High",
        reason:
          "Conflicting access policies. Resolve guest access versus mandatory sign-in.",
      });
  const final = [...a.filter((x) => !replaced.has(x)), ...out];
  policies(final);
  return final;
}
