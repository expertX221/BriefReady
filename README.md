# BriefReady 2.4

A local workspace for freelancers to review one client request before quoting. Open the supplied BriefReady-2.4.html in current desktop Chrome. The large file embeds the UI, PDF and Word readers, OCR language data and the inference runtime. No account or server is needed. See Release-2.3.md for optional local profiles and storage details. Select **Main workspace** to open the UrbanThread demo, or **New request** to start with an empty editor. The BriefReady logo returns to the introduction.

## Guided tour

Choose Guided tour on the landing page or Replay tutorial in the workspace menu. The 18 steps cover all eight tabs, the assistant, shortcuts, sharing and local profiles. Choose a topic in the menu, use Next or Previous, or press the left and right arrow keys outside the menu. Skip tutorial or Escape returns to your starting tab. The tour does not submit your draft.

## Explore the interface

Drag the 3D scene to rotate it. The pause button stops scene motion. The overview starts with a layered 3D brief. Switch between the stack, globe and knot or drag to rotate. The evidence stack is rendered locally in Three.js from the dimensions in folio.ts. No Spline account or network connection is required to view it. These are decorative. The five status cards and the charts on Requirements and Risk radar use the actual findings. Select any card to open its evidence.

## Arrange your overview

Select Arrange, then move cards within their groups using the grip or arrow buttons. Done closes editing and Reset restores the original order. Only card positions are stored under br.layout.24 in local browser storage. The local layout is independent of saved client projects. Dates, risks, effort estimates, handoff progress and saved versions reflect the active project. On wide screens the calendar highlights parsed dates. Select a date to review that decision.

## Demo in 90 seconds

1. On UrbanThread, click Conflict. Select each amount to locate its exact characters. Risk radar shows the other open commitments. Open a rule ID for the matched pattern.
2. Open Clarifications. Select Budget, enter a hypothetical agreed limit and save. The score updates. The original evidence stays visible. Reopen a decision or Undo to reverse it.
3. Download Client form. Save the project in History before closing the tab. Open the client form separately, enter an answer and download its JSON. In the same review use Import answers. After refresh use History → Open project first.
4. Add your own hourly rate and effort under Estimate. Documents offers protected source drafts and editable client messages, questions only, checklist, Word, Markdown, JSON and text. To save PDF use Print / PDF → Save as PDF. Email opens your configured mail application.
5. Choose New request. Paste messages or append files, check the imported text and select Analyse request. History compares findings, decisions and edited drafts. Restoring a snapshot restores the whole project, including estimates. Undo restores previous project states. The project file stores the current state only.

## AeroNest booking case

[AeroNest review](AeroNest-report.md) compares the original and updated results for [this fictional request](AeroNest.txt). Run node aero-browser.cjs after building to test the brief and ten assistant commands.

## Context regression example

Open New request and append Loop-Ladle.txt. Two conflicting launch dates and two project caps remain open. The photographer invoice is background, the stock review is a meeting, the five-year order history is a migration question and the six-month term belongs to maintenance. Run node release-test.mjs to reproduce these checks.

## Local development

Node 24 and npm. From a clean checkout run npm ci --ignore-scripts, npm run typecheck, npm test, npm run evaluate, npm run build. Open index.html. Chrome is required for npm run qa and node flows.cjs. The optional node models.cjs test contacts Hugging Face and expects a speech.wav sample one directory above this folder for speech testing. The fallback silent file exercises rejection. The CI file is supplied for a future hosted repository. No deployment or hosted CI is implied.

## How decisions work

engine.ts uses regex matches and modifiers over the unchanged input. Matches must be exact UTF-16 slices. Common negations are held for review. Multiple competing budgets or firm dates and certain inclusion/exclusion pairs flag possible conflicts. An exact match establishes wording, not the truth of a claim. Missing means no rule detected evidence. Confirmed quotes populate the draft. The reviewer can correct statuses or record the full decision for a category. Clarifications are listed separately and the original evidence remains visible. Question and reply edits are separate from the evidence. See Release-2.2.md for current behavior and tests. The original finding counts remain available after answers.

Readiness is the percentage of weighted decision categories settled. Each required category counts twice. Others count once. A category is settled if all its findings are confirmed or a reviewer supplies a nonempty answer. No NLP check validates the answer. This is a completeness heuristic, not a probability, assurance or authority to proceed. Impact weights apply to estimation, starting and sign-off. Additional points reflect unresolved count (up to three), conflict (+8) or other risk (+5). Up to five questions are shown in the client document. The standalone form includes all open questions.

## Privacy and limits

Guest analysis is in memory. Optional encrypted profiles persist in browser storage when you create a profile or save a snapshot. Refresh clears the workspace unless you save a project. Saved files are plain text or ordinary documents. Share copies the original request, title and template into a URL fragment. Anyone with that URL can read it, and it can appear in history. A local file link works only where the same path is available. For cross-device review transfer the app and saved project privately. Email, clipboard and exported files are outside this app. Do not share sensitive material without authorisation.

By default no HTTP traffic is required. Only the optional model actions request Hugging Face model files. The host sees download metadata. Inference runs locally. First downloads can be large or fail on restricted networks. Model cache availability depends on the browser. Compare uses at most the first 1,800 characters. Unsupported model lines are counted and excluded. Suggestions never change the review. Verify OCR and transcripts manually. The language packs cover a few Hindi and Tamil keywords; English is the main language. Text PDFs only. Large or complex documents may exceed browser memory. Limit each file to 25 MB and the review to 24,000 characters.

Rules may miss implicit requirements, split qualifiers, dates and units, confuse options with conflicts, or overlook multiple owners. Estimates use your inputs and do not validate feasibility. Templates are editable starting points. No real client data or participant feedback is bundled. See STUDY.md and TOOLS.md. The MIT license covers original project code. Dependencies and optional weights have their own terms.
Additional interaction checks run with node more.cjs.





