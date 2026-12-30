import * as fc from "fast-check";
import assert from "node:assert/strict";
import { analyze, compose, verify } from "./engine.ts";
const fragment = fc.oneof(
  fc.string({ maxLength: 90 }),
  fc.constantFrom(
    "Budget $5,000.",
    "No login.",
    "Maybe a dashboard.",
    "Start 03/04/2027.",
    "Launch on 10 May 2027.",
    "Use PDF.",
    "Budget $900.",
    "🚀",
    "बजट ₹9000.",
    "<script>",
    "\n",
    "\u202e",
    "Add login.",
  ),
);
fc.assert(
  fc.property(fc.array(fragment, { minLength: 1, maxLength: 15 }), (parts) => {
    const s = parts.join(" ");
    const items = analyze(s, undefined, "2026-12-28");
    const { brief } = compose(s, items, {});
    for (const f of items) {
      if (f.q) {
        assert(verify(s, f.start, f.q));
        assert.equal(f.q, s.slice(f.start, f.end));
      }
      if (f.status === "Confirmed")
        assert(f.q && brief.includes("“" + f.q + "” [" + f.key + "]"));
      else assert(!brief.includes("[" + f.key + "]"));
    }
  }),
  { numRuns: 500, seed: 2407 },
);
console.log("500 generated evidence checks passed");
