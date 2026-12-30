# Evaluation and planned user study

Run npm run evaluate for metrics.csv. Exact category, quote and status triples are scored as a multiset with one-to-one matching. Precision = TP/(TP+FP), recall = TP/(TP+FN), F1 = 2TP/(2TP+FP+FN). Empty denominators return zero. Missing categories, exact offsets and question quality are outside this metric. Offset integrity is tested separately.

The 240 synthetic examples in fixtures.json use 20 templates across 12 deliverable phrases. They are regression cases. They are neither independent nor held out. Earlier errors on spending ceilings, end of Q2 and polished style were used to tune rules. Do not present the resulting scores as product accuracy. A real evaluation needs an independent corpus, two annotators, disagreement resolution, held-out templates, realistic compound requests and consent for real examples.

## Pilot protocol, not completed

Recruit 5–8 consenting freelancers, after any necessary institutional review. Avoid real client material. Assign anonymous IDs. Randomly alternate which participants use BriefReady first. Give two matched tasks, switching the app and manual conditions across participants.

A. “Create a sleek online store with search and checkout by June 1, 2027. Budget $2,000. Our director says the cap is $1,500. We also expect free support.”
B. “Build a modern mobile app with login and search by July 1, 2027. Budget $3,000. Management approved only $2,500. Include unlimited revisions.”

Ask for a draft and five questions. Time from first view to final draft. Have a second reviewer score correct facts, missed risks, unsupported statements and question usefulness without seeing the condition. Collect trust and ease ratings from 1 to 5, plus free comments. Allow withdrawal and delete identifying notes. Report paired differences descriptively, including negative results. Do not claim statistically generalisable benefits from a small pilot.
