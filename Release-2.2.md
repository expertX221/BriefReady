# BriefReady 2.2 | Demo and verification

## Two-minute demo

Open BriefReady-2.2.html in desktop Chrome. No account, hosted inference provider, backend or microphone is required. The original offline engine works immediately. Try New request with this synthetic message.

> Build a modern website quickly. No login. Maybe a dashboard. Budget ₹50,000. Our cap is ₹80,000. Meeting on 3 March 2027. Launch by 03/04/2027.

1. Compare the budget quotes in Risk radar. Verify that the excluded login and tentative dashboard are absent from confirmed work.
2. Open Assistant. Try “Why is the deadline unclear?”, “Rewrite modern as a question” and “Which three questions block the estimate most?” Select specific findings to remove ambiguity. The command box routes only limited intents. It is not a general chatbot.
3. Open Documents. The source check shows how many proposed fact entries passed or were removed. Generated facts are locked. The client message is editable. Imported answers remain in a clearly separate section.
4. Edit the request and run again. History compares the prior version. Undo restores an earlier state in this session. Save project first if you want a private backup.
5. Use Clear everything in the navigation panel. This reloads the tab with a blank request. It cannot remove exported files, browser history, external clipboard copies, model caches or other tabs. The app does not store a client database.

## Boundaries

- Rules determine status. Before export, the draft builder renders proposed citations, extracts the quoted spans and reanalyses them inside the original message. Only exact matches with the same category, rule, offsets, key and confirmed status survive. Standalone snippets lose context, so the check keeps the surrounding words. A repeated parser can repeat the same interpretation error.
- Explanations and questions are assembled from local templates and verified findings. Missing fields cite a checklist key. The optional model can extract verbatim candidates from the first 1,800 characters or select one of three approved question wordings. Unexpected choices fall back to templates. Model text never sets a status, price or schedule. The assistant panel can export counts, without the client message.
- Downloads of SmolLM2 and Whisper require explicit action and network access. First use can take several minutes. The app does not send client text or audio for hosted inference. This release deliberately omits hosted vendor adapters and accounts. Review any transcription before analysis.
- Default templates and the command parser mainly target English. Unrecognised commands may require selecting a finding manually. Scores measure completed decisions, not correctness.

## Regression checks

Run npm ci --ignore-scripts under Node 24, then npm run typecheck, npm test, node audit.mjs and npm run build. With Chrome installed, run node bot.cjs, npm run qa, node safety.cjs, node more.cjs and node flows.cjs. These commands are included in the GitHub Actions workflow or its test scripts. No public deployment or hosted CI run is claimed.

The 30 numbered rules each have a labelled positive example. Counterexamples cover altered evidence, disguised uncertainty, negation, conflicts, unsupported dates and category substitution. The 240-request synthetic regression set is fixed to a review date for repeatability. CI fails below 97% overall exact-match precision or recall, or below 80% precision in a represented category. Thresholds are regression limits chosen for this dataset, not a production accuracy promise. The set comprises 20 repeated patterns across 12 deliverables, with no labelled Unknown cases.

Precision and recall were both 97.56% (480 true positives, 12 false positives, 12 false negatives). Budget precision was 80% because the previous labels accept a bare dollar sign. The current rules request currency clarification. The source audit checks citations, not semantic accuracy.

## Research pilot

Run node pilot.cjs separately for an optional live-model check using only synthetic requests. It downloads public model files and records a small set of candidate counts and assistant outputs in pilot.json. Use a larger held-out dataset with independent reviewers for research claims. Rejected candidates cannot enter the draft, and the same locked draft is used in each condition. Differences in helpfulness, semantic support and time saved require separate review.
The three-case SmolLM2 pilot rejected all four proposed phrases and used safe template wording in all three replies. The optional model added no verified evidence in this pilot. Run node compare.mjs after node pilot.cjs to generate comparison.csv. These are paired pipeline diagnostics on synthetic requests, not an independent study of semantic correctness.
