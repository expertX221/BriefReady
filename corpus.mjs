import fs from "node:fs";
let rows = [];
for (let noun of [
  "website",
  "mobile app",
  "online store",
  "logo",
  "video",
  "article",
  "poster",
  "AI model",
  "flyer",
  "pitch deck",
  "brochure",
  "landing page",
])
  for (let row of [
    {
      request: "Create a website. Budget is ₹35,000.",
      labels: [
        ["Deliverable", "website", "Confirmed"],
        ["Budget", "₹35,000", "Confirmed"],
      ],
    },
    {
      request: "We need a website. We can spend $500.",
      labels: [
        ["Deliverable", "website", "Confirmed"],
        ["Budget", "$500", "Confirmed"],
      ],
    },
    {
      request: "Please quote for a website. Due by 12 April 2027.",
      labels: [
        ["Deliverable", "website", "Confirmed"],
        ["Deadline", "12 April 2027", "Confirmed"],
      ],
    },
    {
      request: "Can you build a website? Finish ASAP.",
      labels: [
        ["Deliverable", "website", "Unclear"],
        ["Deadline", "ASAP", "Unclear"],
      ],
    },
    {
      request: "Create a website. Make it modern.",
      labels: [
        ["Deliverable", "website", "Confirmed"],
        ["Style", "modern", "Unclear"],
      ],
    },
    {
      request: "We need a website. Need unlimited revisions.",
      labels: [
        ["Deliverable", "website", "Confirmed"],
        ["Revisions", "unlimited revisions", "Unclear"],
      ],
    },
    {
      request: "Please quote for a website. We supply all images.",
      labels: [
        ["Deliverable", "website", "Confirmed"],
        ["Owner", "We supply all images", "Confirmed"],
      ],
    },
    {
      request: "Can you build a website? We will approve when tests pass.",
      labels: [
        ["Deliverable", "website", "Unclear"],
        ["Acceptance", "approve when tests pass", "Confirmed"],
      ],
    },
    {
      request: "Create a website. Maybe include a blog.",
      labels: [
        ["Deliverable", "website", "Confirmed"],
        ["Scope", "blog", "Unclear"],
      ],
    },
    {
      request: "We need a website. Use Figma.",
      labels: [
        ["Deliverable", "website", "Confirmed"],
        ["Platform", "Figma", "Confirmed"],
      ],
    },
    {
      request: "Please quote for a website. Deliver as PDF.",
      labels: [
        ["Deliverable", "website", "Confirmed"],
        ["Format", "PDF", "Confirmed"],
      ],
    },
    {
      request: "Can you build a website? Add search.",
      labels: [
        ["Deliverable", "website", "Unclear"],
        ["Scope", "search", "Confirmed"],
      ],
    },
    {
      request: "Create a website. Please include free maintenance.",
      labels: [
        ["Deliverable", "website", "Confirmed"],
        ["Maintenance", "free maintenance", "Unclear"],
      ],
    },
    {
      request: "We need a website. जल्दी.",
      labels: [
        ["Deliverable", "website", "Confirmed"],
        ["Deadline", "जल्दी", "Unclear"],
      ],
    },
    {
      request: "Please quote for a website. விரைவில்.",
      labels: [
        ["Deliverable", "website", "Confirmed"],
        ["Deadline", "விரைவில்", "Unclear"],
      ],
    },
    {
      request: "Can you build a website? Budget $50. Budget $70.",
      labels: [
        ["Deliverable", "website", "Unclear"],
        ["Budget", "$50", "Conflict"],
        ["Budget", "$70", "Conflict"],
      ],
    },
    {
      request: "Create a website. We need it by the end of Q2.",
      labels: [
        ["Deliverable", "website", "Confirmed"],
        ["Deadline", "end of Q2", "Unclear"],
      ],
    },
    {
      request: "We need a website. Keep it polished.",
      labels: [
        ["Deliverable", "website", "Confirmed"],
        ["Style", "polished", "Unclear"],
      ],
    },
    {
      request: "Please quote for a website. Our ceiling is £150.",
      labels: [
        ["Deliverable", "website", "Confirmed"],
        ["Budget", "£150", "Confirmed"],
      ],
    },
    {
      request: "Can you build a website? Have it ready tomorrow.",
      labels: [
        ["Deliverable", "website", "Unclear"],
        ["Deadline", "tomorrow", "Unclear"],
      ],
    },
  ]) {
    let s = JSON.stringify(row)
      .replaceAll("website", noun)
      .replaceAll("a " + noun, (/^[aeiou]/i.test(noun) ? "an " : "a ") + noun);
    rows.push(JSON.parse(s));
  }
fs.writeFileSync("fixtures.json", JSON.stringify(rows, null, 2));
