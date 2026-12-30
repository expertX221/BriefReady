# AeroNest regression review

The fictional input in AeroNest.txt was first run against the released 2.4 single-file app in Chrome. It was then used to develop and test the revisions. This is a regression example, not independent evidence of accuracy.

| Dashboard | Original | Updated |
| --- | ---: | ---: |
| Confirmed | 22 | 23 |
| Unclear | 36 | 35 |
| Missing | 3 | 1 |
| Conflict | 10 | 10 |
| Unknown | 48 | 12 |
| Readiness / 100 | 19 | 39 |

Readiness measures settled decisions, not accuracy. The reviewed categories and grouping changed. A finding can contain several related requirements. The two sides of a conflict each count as a finding.

## What changed

- Both versions flag guest access versus mandatory login, two budget figures, and March versus April launch. The updated version flags competing payment arrangements and support terms instead of two false conflict pairs involving headings, failed transactions and financial reporting. Support and maintenance might cover different work, so the conflict is a prompt to check coverage.
- The original brief promoted a design reference, headings and API billing language into features. The revised brief keeps third-party payment responsibility separate. It distinguishes funds contingent on investment from available budget.
- Booking fields, estimated fares, vehicles, payment methods, notifications, dispatch, languages and performance targets now retain their surrounding wording.
- Three acceptance conditions are captured. Management approval for design is separate from the unresolved backup approver. The demonstration, compliance review, proposal, content availability and launch are separate.
- Translation, migration, retention, permissions, cleaning, integration access and fees now have targeted questions. Optional mobile and driver features remain outside confirmed scope.
- Hosting is the one template category with no matched commitment. Other unresolved decisions are expressed as unclear or conflicting because the request mentions them.

## Reproduction

Run npm test, npm run build and node aero-browser.cjs. The browser test enters the request through the editor, checks the protected draft and runs ten assistant commands offline. The tests do not download model weights. Rules cannot establish intent beyond the evidence and can still misinterpret novel phrasing or mixed clauses.
