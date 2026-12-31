import {regional,digits} from './language.ts'
import { expense, supportTerm } from "./roles.ts";
import { refine, prompts } from "./intent.ts";
export const questions: Record<string, string> = {
  ...prompts,
  Deliverable: "What exactly should we deliver, and in which format?",
  Scope:
    "Which pages, features or sections are essential for the first release?",
  Budget:
    "What is the approved spending limit, including currency and exclusions?",
  Deadline:
    "What is the firm delivery date? Please spell out the month and include the year.",
  Owner: "Who will supply the content and assets, and when?",
  Acceptance: "Which tests or conditions must pass before approval?",
  Approver: "Who has final sign-off authority?",
  Style: "Which references or visual guidelines should we follow?",
  Platform: "Which platforms, devices or technologies must be supported?",
  Hosting: "Who provides hosting, the domain and deployment access?",
  Payments: "Which payment methods and providers must work at launch?",
  Shipping: "How should delivery areas, shipping costs and carriers work?",
  Returns: "What is the return and refund policy?",
  Inventory: "How should product stock and inventory be synchronised?",
  Format: "Which file formats and dimensions are required?",
  Revisions:
    "How many revision rounds are included, and what counts as a change?",
  Duration: "What is the target runtime?",
  Audience: "Who is the intended audience?",
  Length: "What is the target word count?",
  Distribution: "Where will the finished work be published?",
  Data: "Which datasets can be used, and who supplies them?",
  Hardware: "Which devices, sensors and power limits apply?",
  Connectivity: "How will devices connect and exchange data?",
  Performance: "What measurable performance targets and test conditions apply?",
  Maintenance: "How long is support included, and what work does it cover?",
  Security: "Which security checks and privacy obligations apply?",
  Testing: "When must the test version be ready?",
  Proposal: "When is the proposal due?",
  Start: "What is the agreed start date?",
  Meeting: "When is the meeting?",
  Reference: "Can you restate the referenced requirements in this message?",
  Milestone: "Which milestone does this date refer to?",
  Other: "What does this wording mean for the agreed deliverables?",
  Exclusion: "Which items are explicitly out of scope?",
};
export const extra: Record<string, string[]> = {
  Website: ["Hosting", "Platform"],
  "E-commerce": ["Hosting", "Payments", "Shipping", "Returns", "Inventory"],
  App: ["Platform", "Distribution"],
  Design: ["Format", "Revisions", "Style"],
  Video: ["Duration", "Format", "Distribution"],
  Writing: ["Length", "Audience", "Distribution"],
  AI: ["Data", "Performance", "Security"],
  IoT: ["Hardware", "Connectivity", "Security"],
  Data: ["Data", "Format", "Security"],
  Logo: ["Format", "Revisions", "Style"],
  General: [],
};
export const required = (type: string) => [
  "Deliverable",
  "Scope",
  "Budget",
  "Deadline",
  "Owner",
  "Acceptance",
  "Approver",
  ...extra[type],
];
export type Finding = {
  key: string;
  k: string;
  q: string;
  start: number;
  end: number;
  status: string;
  rule: string;
  reason: string;
  risk: string;
  amount?: number;
  currency?: string;
  day?: string;
};
export function verify(s: string, start: number, q: string) {
  return (
    !!q.trim() &&
    Number.isInteger(start) &&
    start >= 0 &&
    start + q.length <= s.length &&
    s.slice(start, start + q.length) === q
  );
}
export const rules: [string, RegExp, string?, string?][] = [
  [
    "Deliverable",
    /\b(?:e[- ]?commerce (?:website|platform|site|store)|online store|websites?|landing pages?|web sites?|(?:mobile |web |android |ios )?apps?|applications?|(?:admin |customer )?dashboards?|logos?|brand identity|brochures?|flyers?|posters?|presentations?|pitch decks?|videos?|animations?|sites?|portals?|plugins?|chatbots?|newsletters?|articles?|blog posts?|reports?|wireframes?|prototypes?|apis?|banners?|social media posts?|design systems?|mockups?|illustrations?|machine learning model|AI model|IoT system|sensor network)\b|वेबसाइट|ऐप|வலைத்தளம்|செயலி|இணையதளம்|వెబ్‌సైట్|వెబ్సైట్|యాప్/gi,
  ],
  [
    "Scope",
    /\b(?:\d+(?:\s*[-–]\s*\d+)? (?:pages|screens)|(?:home|about us|about|contact|pricing|product|services|blog|portfolio|faq) pages?|(?:contact|booking|signup|sign-up|registration|feedback) forms?|(?:online )?(?:bookings?|payments?|reservations?)|checkout|(?:shopping )?cart|pickup slots?|(?:handwritten )?gift notes?|loyalty program(?:me)?|guest checkout|check out as a guest|search|filters?|log ?in(?: using Google)?|sign[- ]?up|authentication|user accounts?|gallery|blog(?! post)|live chat|dark mode|(?:google |sales )?analytics|(?:automated email )?notifications?|maps?|reviews?|product catalog|newsletter signup|CMS|file upload|wishlist|track orders|order tracking|discount coupons|SEO|(?:AI.powered )?(?:product )?recommendations|multilingual support|subtitles|captions|voiceover|illustrations?|interviews?|sources|chapters?|sections?|export to \w+)\b|लॉगिन|உள்நுழைவு|లాగిన్|கட்டணம்|भुगतान|చెల్లింపు/gi,
  ],
  [
    "Style",
    /\b(?:simple|modern|clean|professional|beautiful|sleek|cool|amazing|minimal(?:ist)?|premium|elegant|intuitive|user.friendly|eye.catching|polished|stylish|bold|fresh|attractive|visually stunning|easy to use|like (?:amazon|zara|nike))\b|आधुनिक|நவீன|ఆధునిక/gi,
    "vague",
  ],
  [
    "Budget",
    /(?:up to |under |maximum |at most |between |at least |over )?(?:[$€£₹]|(?:USD|INR|EUR|GBP|Rs\.?)\s*)\s*\d[\d,]*(?:\.\d+)?(?:\s*(?:k\b|lakh[s]?|million))?(?:\s*(?:-|–|to|and)\s*[$€£₹]?\s*\d[\d,]*k?)?|\b\d[\d,]*(?:\.\d+)?\s*(?:USD|INR|EUR|GBP|rupees|dollars|रुपये|ரூபாய்)/gi,
  ],
  [
    "Deadline",
    /\b(?:\d{4}-\d\d-\d\d|\d{1,2}(?:st|nd|rd|th)? (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*(?:,? \d{4})?|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{1,2}(?:st|nd|rd|th)?(?:,? \d{4})?|\d{1,2}\/\d{1,2}\/\d{2,4}|end of Q[1-4]|next (?:week|month)|(?:next )?(?:mon|tues|wednes|thurs|fri|satur|sun)day|tomorrow|today|(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)[ -](?:days?|weeks?|months?|years?)|asap|soon|quickly|urgent(?:ly)?|as soon as possible|shortly)\b|जल्दी|விரைவில்|త్వరగా|जल्द ही|உடனே/gi,
  ],
  [
    "Owner",
    /\b(?:we|i|(?:the )?client|our team|you|[a-z]+)(?:['’]ll| will| shall| can| to)? (?:provides?|supplies|supply|sends?|writes?|shares?|handles?) [^;.!?\n]+/gi,
  ],
  [
    "Acceptance",
    /\b(?:acceptance criteria|approved? (?:the project )?(?:if|when|once)|done when|sign.off when|must pass|accepted when)[^;.!?\n]*/gi,
  ],
  [
    "Approver",
    /\b(?:[a-z]+(?: manager)? (?:will |has |is )?(?:approve the project|give final approval|final sign.off|the final approver)|final approval (?:will |might )?(?:come from|by|from) [^;.!?\n]+)/gi,
  ],
  [
    "Platform",
    /\b(?:mobile.only|mobile.friendly|responsive|WordPress|Shopify|Figma|React|Node\.js|Android|iOS|Webflow|Flutter|Windows|macOS)\b/gi,
  ],
  ["Payments", /\b(?:Razorpay|Stripe|PayPal|UPI|cash on delivery)\b/gi],
  [
    "Format",
    /\b(?:PDF|SVG|PNG|JPEG|JPG|MP4|DOCX|4K|1080p|\d+\s*[x×]\s*\d+)\b/gi,
  ],
  ["Performance", /\b(?:fast|scalable|lightweight|high.quality)\b/gi, "vague"],
  [
    "Performance",
    /\b(?:(?:load|respond) in (?:under |less than )?\d+(?:\.\d+)? (?:ms|seconds?)|(?:at least )?\d[\d,]* concurrent users|score (?:above |over )?\d+ on (?:Google )?Lighthouse)\b/gi,
  ],
  [
    "Security",
    /\b(?:secure|industry.standard security|applicable privacy regulations|accessible)\b/gi,
    "vague",
  ],
  [
    "Security",
    /\b(?:WCAG [\d. ]+AA|GDPR compliant|two.factor authentication)\b/gi,
  ],
  [
    "Revisions",
    /\b(?:unlimited (?:minor )?(?:revisions|changes|edits)|minor (?:changes|revisions)|as many (?:changes|revisions) as (?:needed|necessary)|until (?:we are |we.re )?satisfied)\b/gi,
    "risk",
    "High",
  ],
  [
    "Maintenance",
    /\b(?:(?:free |lifetime |ongoing |unlimited )+(?:maintenance|support)|maintenance after launch|support forever)\b/gi,
    "risk",
    "High",
  ],
  [
    "Scope",
    /\b(?:add (?:more )?features whenever needed|additional pages later|whatever (?:else )?is needed|etc|and more|similar to (?:amazon|zara|nike))\b/gi,
    "risk",
    "Medium",
  ],
  ["Length", /\b\d[\d,]*[- ]words?\b/gi],
  ["Duration", /\b\d+[- ](?:minute|second)s?\b/gi],
  ["Revisions", /\b\d+ (?:rounds of )?revisions?\b/gi],
  [
    "Inventory",
    /\b(?:sync (?:stock|inventory) with \w+|inventory management|manage (?:stock|inventory)|\d[\d,]* products)\b/gi,
  ],
  ["Hardware", /\b(?:ESP32|Arduino|Raspberry Pi|temperature sensor)\b/gi],
  ["Connectivity", /\b(?:Wi-Fi|Bluetooth|MQTT|LoRaWAN)\b/gi],
  [
    "Distribution",
    /\b(?:Google Play|App Store|YouTube|Instagram|LinkedIn)\b/gi,
  ],
  [
    "Hosting",
    /\b(?:host(?:ed)? on (?:AWS|Azure|Vercel|Netlify)|client provides hosting)\b/gi,
  ],
  ["Shipping", /\b(?:ship via \w+|free shipping|flat.rate shipping)\b/gi],
  ["Returns", /\b\d+[- ]day (?:returns?|refunds?)\b/gi],
  ["Audience", /\b(?:target audience|aimed at|written for) [^,;.?!\n]+/gi],
  ["Data", /\b(?:dataset|training data) (?:from|provided by) [^,;.?!\n]+/gi],
];
export function detect(s: string) {
  return /online store|e.?commerce|shopping cart|checkout/i.test(s)
    ? "E-commerce"
    : /website|landing page|वेबसाइट|வலைத்தளம்|இணையதளம்|వెబ్‌సైట్|వెబ్సైట్/i.test(s)
      ? "Website"
      : /mobile app|\bapp\b|ऐप|செயலி/i.test(s)
        ? "App"
        : /video|animation/i.test(s)
          ? "Video"
          : /logo|brand identity|poster|design system/i.test(s)
            ? "Design"
            : /article|blog post|newsletter|words\b/i.test(s)
              ? "Writing"
              : /iot|arduino|esp32/i.test(s)
                ? "IoT"
                : /machine learning|AI model/i.test(s)
                  ? "AI"
                  : "General";
}
export function analyze(s: string, type = detect(s), today = localDay()) {
  const a: Finding[] = [];
  function add(
    k: string,
    q: string,
    start: number,
    status: string,
    rule: string,
    reason: string,
    risk = "",
  ) {
    if (!verify(s, start, q)) return;
    a.push({
      k,
      q,
      start,
      end: start + q.length,
      status,
      rule,
      reason,
      risk,
      key: rule + "-" + start,
    });
  }
  const segmented = s.replace(
    /\b(?:but|however|whereas|although)\b|,\s*(?=(?:we|i|no|maybe|please|add|include|build|require|exclude|not|launch|budget|start|must)\b)|\band\s+(?=(?:we|no|maybe|not|include|add|require|launch|start|must)\b)/gi,
    (m) => ";".repeat(m.length),
  );
  for (const m of segmented.matchAll(/(?:[^.!?;\n]|\.(?=\d|js\b))+[?]?/gi)) {
    let t = m[0],
      base = m.index!,
      n = a.length;
    if (
      !t.trim() ||
      (/^\s*[\p{L} .-]{1,45}\s*$/u.test(t) &&
        /(?:thanks|regards|best wishes),\s*$/i.test(s.slice(0, base)))
    )
      continue;
    for (let r of t.matchAll(
      /\b(?:as discussed|same as before|like last time|like the old one|as agreed|as before|same as last time)\b/gi,
    ))
      add(
        "Reference",
        r[0],
        base + r.index!,
        "Unclear",
        "REF",
        "Referenced material is absent",
      );
    rules.forEach(([cat, re, kind, risk], j) => {
      for (const r of t.matchAll(re)) {
        let q = r[0].replace(/[, ]+$/, ""),
          idx = r.index!,
          k = cat,
          pre = t.slice(0, idx),
          context = pre.split(/\b(?:but|however|although|whereas)\b/i).pop()!,
          tail = t.slice(idx + q.length);
        if (
          k === "Deliverable" &&
          /logo|video|website|app/i.test(q) &&
          /\b(?:provide|supply|existing|already have|already own|our current)\b/i.test(
            context,
          )
        )
          continue;
        if (k === "Owner" && /\b(?:proposal|quotation|estimate)\b/i.test(q))
          continue;
        if (k === "Duration" && /load|respond/i.test(pre)) continue;
        if (
          (k === "Scope" || k === "Payments") &&
          /\b(?:not decided|haven.t decided|undecided|uncertain|not yet sure)\b/i.test(
            context,
          )
        ) {
          add(
            k,
            t.trim(),
            base + t.indexOf(t.trim()),
            "Unclear",
            "R133",
            "Decision explicitly left open.",
          );
          continue;
        }
        if (k === "Deliverable" && backgroundAsset(context, tail)) continue;
        if (k === "Budget" && expense(context, tail)) {
          add(
            "Context",
            q,
            base + idx,
            "Unknown",
            "R131",
            "This amount refers to a separate expense or payment. Its relationship to the project budget requires confirmation.",
          );
          continue;
        }
        if (
          k === "Scope" &&
          /^reviews?$/i.test(q) &&
          (/\b(?:stock|inventory|project|design)\s*$/i.test(pre) ||
            /^\s+(?:meeting|is booked|is scheduled)/i.test(tail))
        )
          continue;
        if (
          k === "Deadline" &&
          /^\s+of\s+(?:past |historical |legacy )?(?:orders?|history|data|transactions?|records?|sales|invoices?)\b/i.test(
            tail,
          )
        ) {
          add(
            "Scope",
            t.trim(),
            base + t.indexOf(t.trim()),
            "Unclear",
            "R134",
            "Historical data range. Confirm migration scope and data quality before estimating.",
          );
          continue;
        }
        if (k === "Deadline" && supportTerm(context, q, tail)) {
          add(
            "Maintenance",
            q,
            base + idx,
            "Unclear",
            "R132",
            "Support period mentioned. Confirm coverage, start date and cost separately from delivery.",
          );
          continue;
        }
        if (k === "Deadline") {
          if (
            /\byears?$/i.test(q) &&
            !/\b(?:within|in|by|deadline|deliver|launch|complete)\b/i.test(
              context,
            )
          ) {
            add(
              "Other",
              q,
              base + idx,
              "Unknown",
              "R135",
              "The purpose of this duration is unclear.",
            );
            continue;
          }
          const role = dateRole(context, tail);
          if (role === "Background") continue;
          k = role;
        }
        let neg =
          /\b(?:no(?! later than)|not(?! only)|never|without|exclude|except|don.t|won.t|cannot|can.t|doesn.t)\b|n['’]t\b|नहीं|வேண்டாம்/i.test(
            context,
          ) ||
          /^\s+(?:is |are )?(?:not (?:needed|required|wanted|included|allowed|in scope|necessary)|out of scope|excluded|unnecessary|வேண்டாம்|नहीं)/i.test(
            tail,
          );
        let soft =
          /\b(?:maybe|may(?! \d)|might|could|optional|perhaps|ideally|if|probably|or|around|roughly|about(?! page)|approximately|tbd|unsure|instead|later|prefer\w*|consider\w*|future|thinking|expect|stretch|existing|already|can we|can you|would like to explore|depending|some|possible|potentially)\b|\?|शायद|ஒருவேளை/i.test(
            context + " " + q,
          ) ||
          /\b(?:optional|depending on|if possible|might|later|in the future|if affordable|would be nice|nice to have|if time permits)\b|\?/i.test(
            tail,
          );
        let why =
          kind === "risk"
            ? "Open-ended commitment"
            : kind === "vague"
              ? "Subjective wording"
              : soft
                ? "Conditional or approximate"
                : "Direct wording";
        if (
          k === "Budget" &&
          !(/\bmanagement has now approved\s*$/i.test(pre)&&/\boriginally planned\b/i.test(s.slice(Math.max(0,base-95),base))&&!tail.trim()) &&
          !/budget|ceiling|spend|cap|cost|price|pay|बजट|பட்ஜெட்|బడ్జెట్/i.test(t)
        ) {
          soft = true;
          why = "Amount without a clear budget label";
        }
        if (cat === "Deadline" && (!/\d{4}/.test(q) || q.includes("/"))) {
          soft = true;
          why = "Relative or ambiguous timing";
        }
        if (
          k === "Owner" &&
          (/^(?:please|to|must|and|can|will|should|shall|also|that|who) /i.test(
            q,
          ) ||
            / can /i.test(q))
        )
          soft = true;
        if (
          k === "Acceptance" &&
          /correctly|major features|satisfied|good|properly/i.test(q)
        ) {
          soft = true;
          why = "Approval test is subjective";
        }
        if (
          k === "Budget" &&
          ((/\$/.test(q) && !/\b(?:USD|CAD|AUD|NZD)\b/i.test(t)) ||
            !/[$₹€£]|USD|INR|EUR|GBP|rupees/i.test(q))
        ) {
          soft = true;
          why = "Currency needs confirmation";
        }
        if (
          cat === "Deadline" &&
          k === "Deadline" &&
          !/\b(?:by|before|due|launch|go live|live|deliver\w*|deadline|finish|complete\w*|release|ship|ready)\b/i.test(
            context + tail,
          )
        ) {
          soft = true;
          why = "No explicit delivery role";
        }
        if (k === "Owner" && !/^(we\b|i\b|our team\b)/i.test(q)) {
          soft = true;
          why = "Confirm the responsible party";
        }
        if (
          /\b(?:possibly|perhaps|potential|want to explore|wish list|nice.to.have|as discussed|already|used to|previous|formerly|old|currently|example|consider|similar to|such as|either|might|only if|would prefer|deciding|unsure|tentative|tentatively)\b/i.test(
            t,
          ) ||
          /^\s*(?:is |are )?(?:preferred|tentative|maybe|if\b|or\b)/i.test(tail)
        ) {
          soft = true;
          why = "Context does not establish a commitment";
        }
        if (/\b(?:not sure|do not know|don't know)\b/i.test(context)) {
          neg = false;
          soft = true;
          why = "Decision explicitly uncertain";
        }
        if (
          /\b(?:isn't|aren't|is not|are not|won't be|is no longer|was removed|is excluded|is unnecessary|is off the table|is cancelled|is canceled|is out of scope)\b/i.test(
            tail,
          )
        )
          neg = true;
        if (
          /\b(?:may|maybe|perhaps|possibly|probably|optional|if the budget|if budget|only if|subject to|if we|if you|unless|either|or|depending on|would be nice|might|ideally|roughly|around|approximately|if needed|nice.to.have)\b/i.test(
            tail,
          )
        ) {
          soft = true;
          why = "Conditional wording in the same clause";
        }
        if (
          /\b(?:currently|existing|example|inspiration|already|previously|last year|used to|according to|reference only|not sure|for reference|old|from last time|previous)\b/i.test(
            t,
          )
        ) {
          soft = true;
          why = "Background or example, not a firm commitment";
        }
        if (
          k === "Budget" &&
          /\b(?:per hour|per month|monthly|deposit|hourly|per year|per day|retainer)\b/i.test(
            t,
          )
        ) {
          soft = true;
          why = "May be a rate or instalment, not the full budget";
        }
        if (
          k === "Owner" &&
          !/\b(?:content|copy|assets?|images?|photos?|text|illustrations?|videos?|graphics?|logo|product descriptions?|brand guidelines?|files?|materials?)\b/i.test(
            q,
          )
        ) {
          soft = true;
          why = "Check which assets this party supplies";
        }
        if (
          k === "Deliverable" &&
          /\b(?:like|similar to|inspired by|reference|provided by)\b/i.test(pre)
        ) {
          soft = true;
          why = "May describe an example rather than an output";
        }
        if (cat === "Deadline" && q.includes("/")) {
          soft = true;
          const [m, d] = q.split("/").map(Number);
          why =
            m <= 12 && d <= 12 && m !== d
              ? "The day and month can be read in either order. Ask for the date with the month spelled out"
              : "Numeric date format needs confirmation";
        }
        if (
          k === "Deliverable" &&
          /\b(?:reference|inspiration|our current|based on|previous|as in|from our|printed on|linked from)\b/i.test(
            context,
          )
        ) {
          soft = true;
          why = "May refer to an existing asset";
        }

        // Separate a mention from a commitment, especially in change requests.
        if (
          /\b(?:nice to have|nice-to-have|phase (?:two|2)|someday|down the (?:line|road)|on the fence|on hold|up in the air|wish list|wishlist item|contingent on|subject to|pending approval|provided that|tentative|not yet decided|if funds|if resources|time permitting|budget permitting|for discussion|exploring|debating|only if|would be great|interested in|undecided|tossing up|might|possibly|might consider)\b/i.test(
            t,
          )
        ) {
          soft = true;
          why =
            "Conditional or deferred work. Ask whether it belongs in this release.";
        }
        if (
          /\b(?:previously|last time|last year|legacy|old system|previous vendor|competitor|reference only|earlier quote|original plan|originally|last proposal|we used|we have|we had|we run|our current(?! (?:development |project )?budget)|we use|we own|replacing|migrating from|we already|currently using|spent|paid last)\b/i.test(
            t,
          )
        ) {
          soft = true;
          why =
            "Historical or existing work. Confirm whether it applies to this project.";
        }
        if (
          /\b(?:skip|omit|leave out|drop|remove|ditch|disallow|avoid|scrap|rule out|do away with|out of scope|no longer want|not asking for)\b/i.test(
            context,
          ) ||
          /^\s+(?:is |are |has been |have been )?(?:off the table|ruled out|dropped|scrapped|excluded|out of scope|not part of|on hold)\b/i.test(
            tail,
          )
        )
          neg = true;
        if (
          k === "Budget" &&
          /\b(?:per (?:user|seat|licence|license|item|unit|month|hour)|annually|subscription|deposit|retainer|monthly|hourly|renewal|paid|spent|last year|earlier quote|previous vendor)\b/i.test(
            t,
          )
        ) {
          k = "Other";
          soft = true;
          why =
            "A fee, prior cost or instalment may differ from the total project budget.";
        }
        if (
          k === "Deadline" &&
          /\b(?:expired|last year|previous|originally|formerly|used to|was scheduled|old deadline)\b/i.test(
            t,
          )
        ) {
          k = "Other";
          soft = true;
          why = "Past plan. Ask for the current delivery date.";
        }
        if (
          k === "Deliverable" &&
          /\b(?:our supplier|the client|the printer|our agency|the agency|our designer|another vendor|another team|in.house team|our partner)\b[^,;]*\b(?:supplies|provides|prints|owns|will handle|will supply|is handling|will create|will print|will deliver|will design|will build)\b/i.test(
            context,
          )
        ) {
          soft = true;
          why = "Another party may own this work.";
        }
        if (soft && why === "Direct wording")
          why = "The responsible party or commitment needs clarification.";
        if (neg) {
          if (
            a.at(-1)?.start === base + t.indexOf(t.trim()) &&
            a.at(-1)?.k === "Exclusion"
          )
            continue;
          add(
            "Exclusion",
            t.trim(),
            base + t.indexOf(t.trim()),
            "Unclear",
            "NEG-" + j + "-" + idx,
            "Possible exclusion. Verify the whole sentence.",
          );
          continue;
        }
        add(
          k,
          q,
          base + idx,
          soft || kind ? "Unclear" : "Confirmed",
          "R" + String(j + 1).padStart(2, "0"),
          why,
          risk || "",
        );
      }
    });
    if (
      a.length === n &&
      /[\p{L}\p{N}]/u.test(t) &&
      !/^for launch$/i.test(t.trim()) &&
      !/^(?:hi|hello|dear|thanks|regards)\b/i.test(t.trim())
    )
      add(
        "Other",
        t.trim(),
        base + t.indexOf(t.trim()),
        "Unknown",
        "OTHER",
        "No specific rule matched",
      );
  }
  for (let r of s.matchAll(
    /\b(?:budget|spending limit|cap|ceiling)(?:\s+(?:is|of|up to))?[\s:=]+(\d[\d,]*(?:\.\d+)?k?)\b/gi,
  )) {
    let q = r[1].replace(/,$/, ""),
      i = r.index! + r[0].lastIndexOf(r[1]);
    if (!a.some((x) => x.start === i || (x.start <= i && x.end > i)))
      add("Budget", q, i, "Unclear", "AMT", "Currency needs confirmation");
  }
  // Keep background amounts out of the project cap and preserve the original span.
  for(const x of a){
    if(!["Budget","Context"].includes(x.k)||!/(?:₹|[$£€]|INR|USD|EUR|GBP)/i.test(x.q))continue
    const prefix=s.slice(Math.max(0,x.start-110),x.start).split(/[.!?;\n]|\bbut\b/i).pop()||""
    const tail=s.slice(x.end,x.end+55).split(/[.!?;\n,]/)[0]
    const role=/\b(?:previous|former|last) (?:developer|agency|vendor|contractor)\b.*(?:quot|charg|bill)/i.test(prefix)?"Previous supplier quotation":
      /\b(?:originally planned|initially planned|initial budget was|previous budget was)\b/i.test(prefix)?"Earlier plan. Check whether it still applies":
      /\b(?:hosting|maintenance|subscription|photography)\b/i.test(prefix)&&/\b(?:separately|annually|monthly|per year|per month)\b/i.test(prefix+" "+tail)?"Separate or recurring cost. Verify billing terms":"";
    if(role){x.k="Context";x.status="Unknown";x.reason=role;x.risk=""}
  }
  regional(s,a);
  const contextual = refine(s, a);
  a.length = 0;
  for (const x of contextual) a.push(x);
  for (let x of a) {
    if (x.k === "Budget") {
      x.amount = amount(digits(x.q));
      x.currency = currency(x.q);
    }
    if (
      [
        "Start",
        "Deadline",
        "Meeting",
        "Testing",
        "Proposal",
        "Milestone",
      ].includes(x.k) &&
      /\d{4}/.test(digits(x.q)) &&
      !x.q.includes("/")
    ) {
      let d = dayOf(x.day||x.q);
      if (!d || d < today)
        conflict(
          x,
          !d
            ? "Invalid calendar date"
            : "Date predates the review. Check whether it still applies.",
        );
      else x.day = d;
    }
  }
  // An explicit correction warrants review. Never silently discard an earlier commitment.
  for (const k of ["Budget","Deadline","Start","Revisions","Duration","Length"]) {
    const group = a.filter(x=>x.k===k && x.q);
    for (const next of group) {
      const prefix = s.slice(Math.max(0,next.start-110),next.start).split(/[.!?;\n]/).pop()!;
      if (!/\b(?:correction|revised|instead of|supersedes?|replace(?:s)?|disregard|ignore the previous|changed to|moved to|new limit)\b/i.test(prefix)) continue;
      for(const prev of group) {
        if(prev.start>=next.start || prev.q===next.q) continue;
        const reason = "Possible correction across messages. Confirm which value applies.";
        conflict(prev,reason);conflict(next,reason);
      }
    }
  }
  for (let start of a.filter((x) => x.k === "Start" && x.day))
    for (let end of a.filter((x) => x.k === "Deadline" && x.day))
      if (start.day! > end.day!) {
        conflict(start, "Start follows delivery");
        conflict(end, "Delivery precedes start");
      }
  let exclusions = new Set<number>();
  let list = a.filter(
    (x) =>
      x.k !== "Exclusion" ||
      (!exclusions.has(x.start) && exclusions.add(x.start)),
  );
  for (let k of [
    "Budget",
    "Deadline",
    "Testing",
    "Proposal",
    "Length",
    "Duration",
    "Revisions",
  ]) {
    let group = list.filter(
      (x) =>
        x.k === k && !x.risk && (k === "Budget" || x.status === "Confirmed"),
    );
    let id = (x: Finding) =>
      k === "Budget" ? String(x.amount) : x.day || x.q.toLowerCase();
    let currencyConflict =
      new Set(
        group.map((x) => x.currency).filter((c) => c && c !== "Unspecified"),
      ).size > 1;
    if (currencyConflict || new Set(group.map(id)).size > 1)
      for (let x of group) {
        x.status = "Conflict";
        x.reason =
          "Competing " +
          k.toLowerCase() +
          " values. Check alternatives and milestones.";
        x.risk = "High";
      }
  }
  for (let x of list.filter(
    (x) =>
      x.status === "Confirmed" &&
      ["Scope", "Deliverable", "Payments", "Platform"].includes(x.k),
  )) {
    let y = list.find(
      (y) =>
        y.k === "Exclusion" && y.q.toLowerCase().includes(x.q.toLowerCase()),
    );
    if (y) {
      for (let z of [x, y]) {
        z.status = "Conflict";
        z.risk = "High";
        z.reason = "Possible inclusion and exclusion of the same item";
        z.k = x.k;
      }
    }
  }
  for (let k of required(type))
    if (!list.some((x) => x.k === k))
      list.push({
        k,
        q: "",
        start: -1,
        end: -1,
        status: "Missing",
        rule: "CHECK",
        key: k,
        reason: "No matching evidence detected",
        risk: "",
      });
  return list.sort((a, b) =>
    a.start < 0 ? 1 : b.start < 0 ? -1 : a.start - b.start,
  );
}
export type Answers = Record<string, string>;
export function groups(a: Finding[]) {
  return [...new Set(a.map((x) => x.k))];
}
export function itemKey(x: Finding) {
  return x.k + " · " + x.key;
}
export function answerFor(answers: Answers, x: Finding) {
  return answers[itemKey(x)]?.trim() || answers[x.k]?.trim() || "";
}
export function score(a: Finding[], answers: Answers, type: string) {
  let keys = groups(a).filter((k) => k !== "Context"),
    weights = keys.map((k) => (required(type).includes(k) ? 2 : 1));
  let settled = keys.map(
    (k) =>
      !!answers[k]?.trim() ||
      a.every((x) => x.k !== k || x.status === "Confirmed" || !!answerFor(answers,x)),
  );
  return {
    keys,
    weights,
    settled,
    value: Math.round(
      (100 * weights.reduce((r, w, i) => r + (settled[i] ? w : 0), 0)) /
        weights.reduce((r, w) => r + w, 0),
    ),
  };
}
export function ranked(a: Finding[], answers: Answers, w: number[]) {
  return groups(a)
    .flatMap((k) => {
      if (k === "Context") return [];
      let open = a.filter((x) => x.k === k && x.status !== "Confirmed" && !answerFor(answers,x));
      if (!open.length || answers[k]?.trim()) return [];
      let impact = [
        /Payment terms|Mobile scope|Optional scope|Support hours|Migration|Translation|Deliverable|Scope|Budget|Length|Duration|Payments|Revisions|Maintenance|Exclusion|Access|Data cleanup|Practice build/.test(
          k,
        ),
        /Integration access|Content delivery|Deliverable|Platform|Deadline|Owner|Hosting|Data|Hardware|Testing|Practice build|Access/.test(
          k,
        ),
        /Approver|Acceptance|Security|Performance/.test(k),
      ];
      let pts =
        impact.reduce((s, v, i) => s + (v ? w[i] : 0), 0) +
        (open.some((x) => x.status === "Conflict")
          ? 8
          : open.some((x) => x.risk)
            ? 5
            : 0) +
        Math.min(open.length, 3) +
        (k === "Deadline" && open.some((x) => x.q.includes("/"))
          ? 4
          : k === "Proposal"
            ? 5
            : k === "Data cleanup"
              ? 3
              : 0) +
        (k === "Deadline" && open.some((x) => x.q) ? 2 : 0);
      let quotes = [...new Set(open.map((x) => x.q).filter(Boolean))].slice(
        0,
        4,
      );
      return [
        {
          k,
          pts,
          text:
            (quotes.length
              ? "Regarding “" + quotes.join("”, “") + "” — "
              : "") + questions[k],
          impact,
        },
      ];
    })
    .sort((a, b) => b.pts - a.pts);
}
function localDay() {
  const d = new Date();
  return new Date(d.valueOf() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
function dayOf(q: string) {
  const s = q.replace(/(\d)(?:st|nd|rd|th)\b/gi, "$1").replace(",", "");
  const d = new Date(/^\d{4}-/.test(s) ? s + "T00:00:00Z" : s + " UTC");
  if (!Number.isFinite(d.valueOf())) return "";
  let iso = d.toISOString().slice(0, 10);
  if (/^\d{4}-/.test(s)) return iso === s ? iso : "";
  let m = s.match(/\b\d{1,2}\b/);
  return m && Number(m[0]) === d.getUTCDate() ? iso : "";
}
function conflict(x: Finding, reason: string) {
  Object.assign(x, { status: "Conflict", reason, risk: "High" });
}
function amount(q: string) {
  let raw = q.replaceAll(",", "").match(/\d+(?:\.\d+)?/);
  return (
    Number(raw?.[0]) *
    (/\d\s*k\b/i.test(q)
      ? 1000
      : /lakh/i.test(q)
        ? 100000
        : /million/i.test(q)
          ? 1000000
          : 1)
  );
}
function currency(q: string) {
  return /₹|INR|rupees|रुपये|रुपए|ரூபாய்|రూపాయలు|రూ/i.test(q)
    ? "INR"
    : /£|GBP/i.test(q)
      ? "GBP"
      : /€|EUR/i.test(q)
        ? "EUR"
        : /USD/i.test(q)
          ? "USD"
          : "Unspecified";
}
export function validFact(s: string, x: Finding) {
  return (
    x.status === "Confirmed" &&
    x.end === x.start + x.q.length &&
    verify(s, x.start, x.q) &&
    /^R\d+$/.test(x.rule) &&
    !x.risk
  );
}
export function review(s: string, raw: Finding[], over: Answers) {
  return raw.map((x) =>
    validFact(s, x) && over[x.key] === "Unclear"
      ? { ...x, status: "Unclear", reason: "Reviewer requested clarification" }
      : x.status === "Confirmed" && !validFact(s, x)
        ? { ...x, status: "Unknown", reason: "Evidence validation failed" }
        : x,
  );
}
export function compose(s: string, a: Finding[], answers: Answers) {
  const draft = a
    .filter((x) => x.status === "Confirmed")
    .map((x) => ({ x, rendered: "“" + x.q + "” [" + x.key + "]" }));
  // Render before checking. Re-analyze each extracted draft quote in its original context.
  // Replaying the whole message preserves negations and conflicts across sentences.
  const replay = s.split("");
  for (const { x, rendered } of draft) {
    const excerpt = rendered.slice(1, -(x.key.length + 4));
    if (
      validFact(s, x) &&
      verify(s, x.start, excerpt) &&
      excerpt.length === x.end - x.start
    )
      for (let j = 0; j < excerpt.length; j++) replay[x.start + j] = excerpt[j];
  }
  const independent = new Map(analyze(replay.join("")).map((x) => [x.key, x]));
  const approved = new Map<string, string>();
  for (const { x, rendered } of draft) {
    const y = independent.get(x.key);
    if (
      y &&
      validFact(s, y) &&
      validFact(s, x) &&
      x.start === y.start &&
      x.end === y.end &&
      x.rule === y.rule &&
      x.k === y.k &&
      rendered === "“" + y.q + "” [" + y.key + "]"
    )
      approved.set(x.key, rendered);
  }
  const removed = draft.length - approved.size;
  const lines = groups(a)
    .filter((k) => k !== "Context" && Object.hasOwn(questions, k))
    .map((k) => {
      const keys = a.filter((x) => x.k === k).map((x) => x.key);
      const facts = [
        ...new Set(
          keys.flatMap((key) =>
            approved.has(key) && independent.get(key)?.k === k
              ? [approved.get(key)!]
              : [],
          ),
        ),
      ];
      if (facts.length !== keys.length) facts.push("To be confirmed");
      return k + ": " + facts.join("; ");
    });
  const notes = groups(a)
    .filter((k) => answers[k]?.trim())
    .map((k) => k + " — " + answers[k]);
  for (const x of a) {
    const id = itemKey(x);
    if (answers[id]?.trim()) notes.push(id + (x.q ? " (“"+x.q+"”)" : "") + " — " + answers[id]);
  }
  return {
    lines,
    removed,
    checked: draft.length,
    brief:
      "ORIGINAL REQUEST · VERIFIED QUOTES & GAPS\n\n" +
      lines.join("\n") +
      (notes.length
        ? "\n\nFOLLOW-UP ANSWERS · NOT IN THE ORIGINAL REQUEST\n" +
          notes.join("\n")
        : ""),
  };
}
export function changes(old: Finding[], next: Finding[]) {
  return [...new Set([...groups(old), ...groups(next)])].flatMap((k) => {
    const values = (a: Finding[]) =>
      a.filter((x) => x.k === k && x.q).map((x) => x.q + " (" + x.status + ")");
    let l = values(old),
      r = values(next),
      minus = l.filter((x) => !r.includes(x)),
      plus = r.filter((x) => !l.includes(x));
    return minus.length || plus.length
      ? [
          {
            k,
            minus,
            plus,
            kind:
              minus.length && plus.length
                ? "Changed"
                : minus.length
                  ? "Removed"
                  : "Added",
          },
        ]
      : [];
  });
}

function backgroundAsset(pre: string, tail: string) {
  const left = pre.toLowerCase().slice(-130);
  if (
    /\b(?:we|i|our (?:team|printer|agency|designer|staff)|the client)\s+(?:(?:already|will|can|have|are|plan to|need to)\s+)*(?:print(?:ing|ed)?|distribute|distributing|send out|mailed|mail|publish|published|hand out|ordered|provide|supply|share|send|upload|own|have)\s+(?:(?:the|our|my|a|an|your|their|existing|new|old|printed|event|launch|marketing|promotional|brand|product|company|current|final|original|completed|\d+)\s+)*$/.test(
      left,
    )
  )
    return true;
  if (
    /\b(?:before|after|once|when|until)\s+(?:the |our )?$/.test(left) &&
    /^\s+(?:go|goes|are|is|have been|get|gets)\s+(?:to print|printed|distributed|mailed|sent|published)/i.test(
      tail,
    )
  )
    return true;
  if (
    /\b(?:on|in|from|see|refer to|using|copy from)\s+(?:our|the existing|my|the current|their|last year's)\s+$/.test(
      left,
    )
  )
    return true;
  if (
    /^\s+(?:are|is|were|was|have been|has been)\s+(?:already |being )?(?:printed|supplied|provided|created|designed|distributed|ready|complete)/i.test(
      tail,
    )
  )
    return true;
  return (
    /\b(?:our|the|this)\s+$/.test(left) &&
    /^\s+to (?:load|respond|support|work|run)\b/i.test(tail)
  );
}
function dateRole(pre: string, tail: string) {
  let before = pre.slice(-140);
  if (/^\s+for (?:internal )?(?:testing|staging|qa|review)\b/i.test(tail))
    return "Testing";
  if (
    /^\s+(?:is |for )?(?:the )?(?:launch|go.live|delivery|deadline)\b/i.test(
      tail,
    )
  )
    return "Deadline";
  const roles: [string, RegExp][] = [
    [
      "Background",
      /\b(?:email(?:ed)?|sent|wrote|replied|messaged|told us|confirmed|spoke|received|announced|informed us|contacted|reported|printed|paid|approved|signed|discussed)\b/gi,
    ],
    ["Start", /\b(?:kick[- ]?off|start(?:s|ing| date)?|begin|begins)\b/gi],
    [
      "Meeting",
      /\b(?:meet|meeting|call|appointment|(?:stock|design|project|inventory) review)\b/gi,
    ],
    ["Testing", /\b(?:test(?:ing)?|staging|preview|QA|UAT)\b/gi],
    ["Proposal", /\b(?:proposal|quotation|quote|estimate)\b/gi],
    [
      "Milestone",
      /\b(?:deposit|invoice|payment due|photos|assets|copy due|photographer|content due)\b/gi,
    ],
    [
      "Deadline",
      /\b(?:launch(?:es|ing)?|go[- ]?live|deliver(?:y|ed)?|deadline|finish|release|publish|ship|completion|ready)\b/gi,
    ],
  ];
  let pos = -1,
    role = "Deadline";
  for (const [name, re] of roles)
    for (const m of before.matchAll(re))
      if (m.index! > pos) {
        pos = m.index!;
        role = name;
      }
  if (role === "Background" && /\bby\s*$/i.test(before)) return "Milestone";
  return role;
}
export function preferredDeadline(a: Finding[]) {
  return a
    .filter((x) => x.k === "Deadline")
    .sort((l, r) => priority(r) - priority(l))[0];
  function priority(x: Finding) {
    return (
      (x.status === "Conflict" ? 100 : 0) +
      (x.q.includes("/") ? 30 : x.day ? 20 : 0) +
      (x.reason === "No explicit delivery role" ? -10 : 0)
    );
  }
}
