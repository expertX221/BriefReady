# BriefReady 2.1 | Verification notes

## What changed

The generated brief is protected. Each confirmed phrase is copied from the source and cited by rule and start position. Unresolved categories stay visible as “To be confirmed”. Later answers have their own section. Use Requirements to downgrade a finding and Clarifications to record new information. Unclear, conflicting, unknown and missing findings cannot be promoted by a saved override. Quoted facts may still be interpreted incorrectly. Review the context before sharing.

Clarifications pairs the original wording with a suggested question, its source, priority and possible risk. Edit, accept or dismiss. Accepted questions are prioritised in outgoing messages. Template suggestions go only into Proposed items. No suggestion acceptance adds readiness points. The displayed acceptance and dismissal fractions use the current suggestion set, not a user study. History retains decisions and manual change notes in the current project. Save the project locally to keep them.

Use Ctrl+K for commands. Choose Documents → Client reply to change the tone. Choose Checklist for CSV. The print dialog handles PDF. Enter your own rate and hours before seeing an estimate. Add optional extra hours per open decision to see an upper bound.

## Local results

- Strict TypeScript and the single-file build passed.
- Engine tests cover negation, vague wording, uncertain ownership, unknown material, timing roles, conflicting dates, invalid and past dates, currencies, tampered evidence and attempted status overrides.
- The 240 synthetic requests produced 276 confirmed matches with zero broken source citations and zero unresolved IDs in the verified facts. All 24 conflict matches in this small set were found. These are repeated templates. The data was used in development and contains no labelled Unknown examples. Treat the metrics as regression checks.
- Budget precision and recall were both 0.80. Twelve templates labelled a bare dollar symbol as sufficient. The stricter engine asks which currency applies. The original labels remain unchanged.
- Chrome tests passed for suggestions and draft isolation, request changes, rate and hours, CSV, shortcuts, sample requests, backup and restore, evidence selection, document generation, imported client answers, OCR and document imports. Axe checks reported no violations in the scanned states at 1440, 390 and 320 CSS pixels. This does not replace manual accessibility testing.
- Local dictation requires a compatible browser and an installed offline language pack. Read-aloud requires local voices. Microphone and playback were not manually tested. The optional AI comparison and uploaded speech path were exercised in 2.0, not rebenchmarked in 2.1. No live accounts, cloud storage or external knowledge lookup were added.

## Reproduce

Use Node 24 and Chrome. Run npm ci --ignore-scripts, npm run typecheck, npm test, npm run evaluate, node audit.mjs, npm run build, npm run qa, node safety.cjs, node more.cjs and node flows.cjs. The local Git bundle contains the recorded development history. No public deployment or external study is claimed.
