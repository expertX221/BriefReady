# Local verification

Tested in Chrome on Windows with Node 24.18.0.

- Strict TypeScript check and esbuild bundle succeeded.
- 22 engine scenarios and additional integrity, score, impact, long-input and project type checks passed.
- 240 templated synthetic requests were scored with exact category, text and status matching. See metrics.csv, STUDY.md and the development history. This is a tuned regression set, not a held-out benchmark.
- At 1440, 390 and 320 CSS pixels the eight main screens were scanned with axe-core via a Playwright init script, without disabling the shipped CSP. Dark mode was checked across desktop screens and mobile overview. No violations reported in these states. Manual accessibility testing is still appropriate.
- Browser tests exercised source selection, map navigation, answer entry and rescoring, form download and answer import, project backup and restore, risk resolution, simple share-fragment loading, document edits, estimate, checklist and history. Checked the email URI, not delivery. No network requests observed on the default QA workflow.
- Generated Word and PDF content was read back into the app. A generated PNG sentence passed English OCR. Text, JSON, Markdown and form downloads were exercised. The separate synthetic speech test returned “We need a modern website with a shopping cart and search.” The SmolLM2 comparison completed. This checks integration, not accuracy. Model downloads may take minutes.
- Fixed failures uncovered during development including mobile navigation naming, keyboard focus for long source text, contrast during transitions, an unavailable model identifier, narrow-screen branding and split priority numbers.
- No real participants, hosted CI run, public deployment, public repository or external submission is claimed.

## Depth interface

Run node properties.mjs for 500 reproducible generated evidence checks, then npm run build and node depth-test.cjs in Chrome for reduced motion, keyboard commands, mobile layout and the print packet. The 240-request synthetic benchmark retains its original labels even when a dollar sign is judged ambiguous. Never infer a currency code from the sign alone.
Open index.html#home for the 3D introduction. Explore demo opens the workspace. The BriefReady logo returns to the introduction. Run node cinema-test.cjs after building to check scene motion, interactive examples, accessibility, navigation, and the fallback without WebGL.

Run node portal-test.cjs for all six card routes, workspace scene switching and the Loop & Ladle request in the browser. Run node release-test.mjs for mixed budgets, external costs, maintenance and delivery cases.

The AeroNest checks are now part of npm test and CI. See AeroNest-report.md.
