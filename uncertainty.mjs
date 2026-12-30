import assert from "node:assert/strict";
import { analyze, compose } from "./engine.ts";
for (const [s, re] of [
  ["Drop the dashboard. Build a website.", /dashboard/i],
  ["Our previous vendor built an app. We need a logo.", /\bapp\b/i],
  ["Search would be great, time permitting.", /search/i],
  ["The agency will design the brochure.", /brochure/i],
  ["We own a website. Build a mobile app.", /website/i],
  ["Notifications are on hold.", /notifications/i],
  ["Support for Stripe is contingent on board approval.", /Stripe/],
  [
    "The previous vendor charged ₹55,000. Our development budget is ₹90,000.",
    /55,000/,
  ],
  ["We are on the fence about login.", /login/i],
  ["The chatbot is phase two.", /chatbot/i],
]) {
  const a = analyze(s);
  assert(!re.test(compose(s, a, {}).brief), s);
}
console.log("10 context challenges passed");

