// Resolve explicit sentence roles before treating individual nouns as features.
export const clauseQuestions: Record<string, string> = {
  "Payment terms":
    "Should customers pay in full online or pay a deposit and settle the balance later?",
  "Corporate billing":
    "Who approves monthly billing and which corporate customers qualify?",
  "Fees and refunds": "Who covers payment fees and handles customer refunds?",
  "Mobile scope":
    "Should an app be quoted separately from the responsive site?",
  "Integration access":
    "Who will supply the API documentation and test credentials, and when?",
  "Content delivery": "When will the final website content be supplied?",
  Translation: "Who supplies and approves each translation?",
  "Data retention": "How long should customer records be retained?",
  "Report access": "Which roles may view financial reports?",
  "Support hours":
    "What coverage, response times and fees apply outside business hours?",
  "Fallback approval":
    "Who can sign off if the usual decision maker is unavailable?",
  "Review date": "Which date is the review? Please spell out the month.",
  Demo: "What must the demonstration include and when is it due?",
  Migration: "What data is included, who validates it and what is the cut-off?",
  "Quote coverage": "Which services should the quotation cover?",
  Expansion: "Which expansion requirements belong in this release?",
  "Optional scope":
    "Which additions are required for launch and which should be quoted separately?",
  "Third-party costs": "Which external services will be billed separately?",
};
export type Decision = {
  k: string;
  q: string;
  status: string;
  why: string;
  id: number;
  risk: string;
};
export function interpret(t: string, heading: boolean): Decision[] | undefined {
  const has = (pattern: RegExp) => pattern.test(t);
  const tentative = has(
    /\b(?:may|proposed|suggested|considering|would like|uncertain|might|could|may be|might|maybe|possibly|consider|probably|optional|if|subject to|not yet|unless|can we|would be nice)\b|\?/i,
  );
  const negative = has(
    /\b(?:no|never|not|without|avoid|exclude|previously|used to|originally)\b|n['’]t\b/i,
  );
  const wanted = has(
    /\b(?:need|require|must|expect|should|please|will|shall|mandatory|include|want|has to|needs|expects|is required|is sufficient)\b/i,
  );
  const row = (
    k: string,
    id: number,
    why: string,
    status = "Unclear",
    risk = "",
    q = t,
  ): Decision => ({ k, id, why, status, risk, q });
  const request = (k: string, id: number) => [
    tentative || negative || !wanted
      ? row(k, id, "Wording does not establish a firm requirement.")
      : row(k, id, "Explicit request in the quoted sentence.", "Confirmed"),
  ];
  const bg = (why: string) => [row("Context", 140, why, "Unknown")];
  if (
    heading ||
    has(
      /^(?:hope you(?:'re| are) doing well|looking forward to working with you|here is what we have discussed internally|one last thing|we.re still discussing which approach is better|these shouldn.t take too much additional effort,? right\??)$/i,
    )
  )
    return [];
  if (
    has(/^(?:we (?:currently|operate|already)|our current)\b/i) &&
    !wanted &&
    has(/bookings?|transportation|fleet|rides?/i)
  )
    return bg("Current operations and traffic are background.");
  if (
    has(/^(?:think of|for inspiration|take inspiration from)\b/i) &&
    has(/website|app\b|booking|design/i)
  )
    return [
      row("Style", 141, "A design reference does not add a deliverable."),
    ];
  if (has(/\b(?:exact copy|direct copy)\b/i) && negative)
    return [
      row(
        "Exclusion",
        142,
        "Copying is excluded. Confirm which design references are useful.",
      ),
    ];
  if (
    has(/(?:build|create|develop).{0,40}booking (?:platform|system|portal)/i) &&
    !has(/budget|deadline|launch by/i)
  ) {
    const phrase = t.match(
      /\b(?:online |airport |ride )?booking (?:platform|system|portal)/i,
    )![0];
    return [
      row(
        "Deliverable",
        143,
        "Requested booking product.",
        tentative ||
          negative ||
          !has(/looking for|please|need|must|want|^build/i)
          ? "Unclear"
          : "Confirmed",
        "",
        phrase,
      ),
      ...(has(/\bprofessional\b/i)
        ? [
            row(
              "Style",
              144,
              "Ask for concrete design examples.",
              "Unclear",
              "",
              t.match(/\bprofessional\b/i)![0],
            ),
          ]
        : []),
    ];
  }
  if (
    has(
      /\b(?:pickup location|flight number|vehicle category|estimated fare|vehicle options|assign drivers|vehicle availability|manage bookings)\b/i,
    ) &&
    wanted &&
    !tentative &&
    !has(/\bbudget\b/i)
  )
    return request("Scope", 145);
  if (
    has(
      /\b(?:booking confirmations?|booking details|ride confirmations?)\b/i,
    ) &&
    has(/email|whatsapp|sms/i)
  )
    return request("Notifications", 146);
  if (
    has(/\b(?:mobile|android|ios|driver) (?:application|app)\b/i) &&
    has(
      /could you|same quot|at this stage|separate driver|optional|if possible/i,
    )
  )
    return [
      row(
        "Mobile scope",
        147,
        tentative
          ? "Possible addition outside the base quote."
          : "An app exclusion is stated. Check the phase and audience.",
        "Unclear",
        tentative ? "High" : "",
      ),
    ];
  if (has(/responsive website is sufficient/i)) return request("Platform", 148);
  if (has(/(?:credit|debit) cards?/i) && has(/\b(?:upi|payments?)\b/i))
    return request("Payments", 149);
  if (
    has(/\b(?:pay|payment|paid|collect)\b/i) &&
    has(/entire amount|full (?:amount|payment)|in full|100%/i) &&
    !has(/advance|deposit/i)
  )
    return [
      row(
        "Payment terms",
        150,
        "Full payment wording. Confirm whether this policy still applies.",
      ),
    ];
  if (has(/\b(?:advance|deposit|down payment)\b/i) && has(/\d+\s*%/))
    return [
      row(
        "Payment terms",
        151,
        "Partial payment proposed. Confirm the balance and collection method.",
      ),
    ];
  if (has(/corporate/i) && has(/monthly|monthly billing/i))
    return [
      row(
        "Corporate billing",
        152,
        "Monthly billing needs eligibility and approval rules.",
      ),
    ];
  if (
    has(/payment gateway (?:fees|charges)|customer refunds/i) &&
    has(/decided|uncertain|unclear|not sure/i)
  )
    return [
      row("Fees and refunds", 153, "Payment responsibilities remain open."),
    ];
  if (
    has(
      /(?:live location|automatic driver assignment|trip status|referral rewards|promotional coupons|automated invoices|loyalty programme|cancellation management)/i,
    ) &&
    tentative
  )
    return [
      row(
        "Optional scope",
        154,
        "Requested as an option. Confirm scope and price before inclusion.",
        "Unclear",
        "High",
      ),
    ];
  if (
    (has(/(?:existing|previous|current).{0,70}\bAPI\b/i) && !wanted) ||
    (has(/(?:documentation|credentials|API access)/i) &&
      has(/not received|haven.t received|still waiting|unavailable/i))
  )
    return [
      row(
        "Integration access",
        155,
        "API availability or access is unverified.",
        "Unclear",
        "High",
      ),
    ];
  if (
    has(
      /historical (?:customer )?records|years? of (?:booking|order|transaction) history/i,
    ) &&
    !wanted
  )
    return bg("Historical record volume, not a delivery period.");
  if (has(/duplicate (?:phone|record)|incorrect fare|incomplete addresses/i))
    return [
      row(
        "Data quality",
        156,
        "Source records need validation before migration.",
        "Unclear",
        "High",
      ),
    ];
  if (has(/\bmigrate\b/i) && has(/all relevant|relevant information/i))
    return [
      row(
        "Migration",
        157,
        "Migration requested, but the exact records are undefined.",
        "Unclear",
        "High",
      ),
    ];
  if (
    has(
      /(?:previous|last|former).{0,40}(?:vendor|developer).{0,24}(?:charged|billed)|already paid.{0,80}(?:photographer|domain registration)/i,
    ) &&
    !has(/\bbudget\b/i)
  )
    return bg("Past or already paid expense. No project budget inferred.");
  if (
    has(
      /(?:these expenses are separate|do not depend on|don.t depend on).{0,45}(?:funding|budget)/i,
    )
  )
    return bg("Financial qualification, not an additional budget.");
  if (
    has(/(?:third.party|subscription|API charges)/i) &&
    has(/paid separately|billed separately/i) &&
    !has(/\b(?:build|integrate|implement)\b/i)
  )
    return request("Third-party costs", 158);
  if (has(/\b(?:marketing|content|design) team will (?:provide|supply)\b/i))
    return request("Owner", 159);
  if (
    has(/(?:website content|remaining content|final copy)/i) &&
    has(/ready|supply|provide|send/i) &&
    tentative
  )
    return [
      row(
        "Content delivery",
        160,
        "Tentative content timing, not a public launch date.",
      ),
    ];
  if (has(/can use placeholders/i))
    return [
      row(
        "Content delivery",
        161,
        "Placeholders are temporary. Confirm replacement timing.",
      ),
    ];
  if (
    has(
      /(?:functional|available|translated) in .{2,80}(?:Hindi|Tamil|Telugu|English|Spanish|French|German)/i,
    )
  )
    return request("Scope", 162);
  if (
    has(/translation/i) &&
    has(
      /not discussed|haven.t been discussed|not been discussed|undecided|only have/i,
    )
  )
    return [
      row(
        "Translation",
        163,
        "Translation ownership is unresolved.",
        "Unclear",
        "High",
      ),
    ];
  if (has(/unlimited design revisions/i))
    return [
      row(
        "Revisions",
        164,
        "Unlimited revisions lack a stopping rule.",
        "Unclear",
        "High",
      ),
    ];
  if (
    has(/original plan|previously planned/i) &&
    has(/\blaunch\b/i) &&
    !has(/\bnow\b/i)
  )
    return bg("Previous launch plan. Review current commitments separately.");
  if (
    has(/(?:demonstration for|investor demo|demo for|working demo)/i) &&
    has(/\d/)
  )
    return [
      row(
        "Demo",
        165,
        "Demonstration milestone, separate from delivery.",
        tentative || negative || !wanted || !/\d{4}/.test(t) || t.includes("/")
          ? "Unclear"
          : "Confirmed",
      ),
    ];
  if (has(/compliance review|regulatory review/i) && has(/\d/))
    return [
      row(
        "Review date",
        166,
        "Review milestone, not launch. Verify the date format.",
      ),
    ];
  if (
    has(/quotation|quote/i) &&
    has(/deployment|training/i) &&
    has(/include|cover/i)
  )
    return request("Quote coverage", 167);
  if (
    has(
      /\bload (?:within|in|under) (?:one|two|three|four|five|\d+) seconds?/i,
    ) ||
    (has(/concurrent users/i) && has(/peak|during/i))
  )
    return request("Performance", 168);
  if (
    has(
      /(?:completely secure|applicable regulations|stored securely|specific security|compliance requirements)/i,
    )
  )
    return [
      row(
        "Security",
        169,
        "Security controls and compliance criteria need definition.",
        "Unclear",
        "High",
      ),
    ];
  if (
    has(/(?:retained|retention)/i) &&
    has(/access to (?:financial )?reports/i)
  )
    return [
      row("Data retention", 170, "Retention period needs confirmation."),
      row("Report access", 171, "No reporting permissions inferred."),
    ];
  if (
    has(
      /^(?:we|our|the).{0,70}months? of (?:free )?(?:support|maintenance)\b/i,
    ) &&
    !has(/\b(?:launch by|deadline|budget|deliver by)\b/i)
  )
    return [
      row(
        "Maintenance",
        132,
        "Confirm the duration, coverage and whether support is included.",
        "Unclear",
        "High",
      ),
    ];
  if (has(/24\/7 (?:technical )?(?:support|assistance)/i))
    return [
      row(
        "Support hours",
        172,
        "Coverage and cost are unconfirmed.",
        "Unclear",
        "High",
      ),
    ];
  if (
    (has(/(?:consider|deem).{0,55}(?:ready|accepted) when/i) &&
      has(/booking|payment/i)) ||
    has(
      /^(?:failed payments? must not create|a driver (?:must|should) never be assigned to .*overlapping)/i,
    )
  )
    return [
      row(
        "Acceptance",
        173,
        "Explicit pass or fail condition.",
        (tentative && !/^we (?:will|shall) consider\b[^?]*$/i.test(t)) ||
          /we (?:will|shall) not|unless|maybe|might|could|subject to/i.test(t)
          ? "Unclear"
          : "Confirmed",
      ),
    ];
  if (has(/(?:design|work|project) must be approved by/i))
    return request("Approver", 174);
  if (
    has(/final approval|sign.off/i) &&
    has(/unavailable|absent|away|travelling/i)
  )
    return [
      row("Fallback approval", 175, "Backup approval authority is unresolved."),
    ];
  if (has(/might (?:also )?expand|future expansion/i))
    return [
      row(
        "Expansion",
        176,
        "Future expansion needs its own scalability decision.",
        "Unclear",
        "Medium",
      ),
    ];
  if (
    has(
      /^we would prefer to keep everything within|^please let us know what you can deliver/i,
    )
  )
    return bg("Planning request, not a fixed price or date.");
}
function normalTerm(q: string) {
  const m = q
    .toLowerCase()
    .match(
      /(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)[ -](day|week|month|year)s?\b/,
    );
  if (!m) return null;
  const n =
    Number(m[1]) ||
    "zero one two three four five six seven eight nine ten eleven twelve"
      .split(" ")
      .indexOf(m[1]);
  return m[2] === "year"
    ? n * 12 + "m"
    : m[2] === "month"
      ? n + "m"
      : m[2] === "week"
        ? n * 7 + "d"
        : n + "d";
}
export function policies(a: import("./engine").Finding[]) {
  for (const [k, reason] of [
    [
      "Payment terms",
      "Full payment and partial advance terms compete. Confirm the current policy.",
    ],
    [
      "Maintenance",
      "Different support periods are mentioned. Confirm whether the coverage is the same.",
    ],
  ]) {
    const items = a.filter(
      (x) => x.k === k && (k === "Payment terms" || x.rule === "R132"),
    );
    if (
      k === "Payment terms"
        ? items.some((x) => x.rule === "R150") &&
          items.some((x) => x.rule === "R151")
        : new Set(items.map((x) => normalTerm(x.q)).filter(Boolean)).size > 1
    )
      for (const x of items)
        Object.assign(x, { status: "Conflict", reason, risk: "High" });
  }
}
