# BriefReady 4.0

[Open the workspace](https://briefready-wcu5.onrender.com/). Use **New request** to start privately. No account is required. The local profile icon and the optional Cloud account have separate storage.

## Open the release

In the complete ZIP, extract the folder and open **index.html** for local reviews. The source-only archive requires the build below. Google sign-in, email, live collaboration and share links require the hosted service. The standalone app links to the official online workspace without transferring local projects.

On the [account screen](https://briefready-wcu5.onrender.com/?account=1), choose Continue with Google. Under Account checks, Send test email sends only to your verified address. The provider accepting a message is separate from delivery. For instructions on moving between local and online workspaces, see Recovery. Never include credentials, an account session, personal files or project backups in a release.

## Getting started

1. Install Node 24 and Chrome. Run `npm ci --ignore-scripts`, `npm run typecheck`, `npm test` and `npm run build`. Open index.html for the standalone app.
2. For hosting use `node build.mjs --hosted` to generate public/index.html and its assets. Render selects this mode through its RENDER environment flag. Serve public at the domain root. The first online visit registers a service worker on HTTPS. Revisit once online to cache tools as you use them. Optional resources require connectivity until cached. Never put keys or client documents into public.
3. Use **Projects & tools** or Ctrl/Cmd K to open the project centre. Portfolio saves encrypted snapshots with a passphrase. Unlock with the same passphrase to search across clients, wording and decisions. Drag snapshots or change the stage using the select control. Autosave copies are managed in Recovery.
4. Open **Graph** to connect a prerequisite to a dependent category. **Timeline** tracks planned milestones. **Decisions** tracks workflow separately from source evidence. Coverage counts characters inside detected spans, including background information. **Planning** uses your own hours and rate. **Studio** creates document exports and presentation views.
5. **Live notes** shares an encrypted, temporary Yjs document over Supabase Realtime. Anyone holding the full link can edit. Stay in the panel and copy notes before leaving. The room is separate from requirements and does not authorize changes. This feature is for short conversations.
6. Use **Share** for time-limited review. The optional heading and preview are visible to recipients. A review records the exact lines, responses and self-reported name. A link does not prove identity. Revoke links before removing your account.

## Optional cloud deployment

Use a dedicated Supabase project. Apply workspace40.sql once after configuring Auth and Storage. Change the public URL and publishable key in cloud4.tsx and room4.tsx and the CSP domains in build.mjs for a fork. The public key identifies the app and grants no owner privileges. Private rows use RLS. Never ship a service-role key. Set Site URL to the deployed origin, allow the account and recovery redirects, and configure the Google OAuth provider if desired. Google is only shown when Supabase reports it enabled.

Cloud saves are explicit. Store a separate passphrase securely. Encrypted projects exclude live link credentials and include collected replies. Open a copy or save a new project before turning on session auto-backup. Keep the workspace open while it saves. Other devices receive a refresh prompt. Stale writes fail and require manual reconciliation. Five earlier versions are retained. Files (up to 4 MB before encryption) must be removed before account deletion. Account deletion removes the account, cloud projects, snapshots and cloud activity. Local copies, received files and separately created review links have their own deletion controls.

Set RESEND_API_KEY and BR_FROM on the relay only for opt-in emails to the signed-in account. The Inbox polls for replies while open in the foreground. It does not run a 24-hour server notification job. Health shows relay and database status. Browser errors are counted locally without uploading text. No external telemetry SDK is required.

## Verification

Use `node release40.cjs` with a built public directory or add --live after deployment. This exercises the portfolio, graph, scheduling, decisions, presentation, account UI and local privacy. A real provider account is required to test OAuth and mail delivery. Tests are synthetic. They do not establish independent real-world accuracy.

## Working with a client

- Open **Requirement map** on Overview. Search by wording or category, select a quote to inspect its source, and clarify individual items. A category earns points only once all its outstanding items have answers. Previous category-wide answers from older projects remain valid.
- Add a planning dependency by selecting the prerequisite, then choose **Add dependency**. Links live in the project, are reversible with Undo and never change the client brief.
- **Add follow-up** appends the exact new message and opens History. Review both versions. Corrections to numeric fields are prompts for human review. The latest value is never selected automatically. The new review starts with fresh answers and estimates.
- **My projects** opens Recovery. Enable encrypted autosave with a passphrase for the current analysed project. Wait for Saved on device. Each session creates one rolling copy, and you must re-enable autosave on reload or project change. Unlock names with the same passphrase to search saved projects. Keep a portable backup too.
- Run `node check32.mjs` and, after building, `node workspace32.cjs` for regression checks. The browser test uses Chrome and synthetic data.

A local workspace for freelancers to review one client request before quoting. Open [the live app](https://briefready-wcu5.onrender.com/) or build index.html using Node 24 and open it in current Chrome. The large file embeds the UI, PDF and Word readers, OCR language data and the inference runtime. No account or server is needed. See Release-2.3.md for optional local profiles and storage details. Select **Main workspace** to open the UrbanThread demo, or **New request** to start with an empty editor. The BriefReady logo returns to the introduction.

## What's new in 3.1

Open Assistant and use Project chat. Ask about the budget, deadline, scope or owner in English, Hindi, Tamil or Telugu. Follow-up questions can refer to a previous topic. Each turn shows exact source excerpts and character positions when available. Clear chat or refresh to forget the thread. The optional SmolLM2 model can draft a response from those excerpts and recent context. Its output is unverified, and its non-English fluency is limited. No paid model credentials are used.

In Recovery, enter a passphrase and select Save on this device. The browser stores an encrypted project copy, including the active review credentials and replies that have already been retrieved. To reopen it, use the same browser and passphrase. Delete copies individually. Signing out does not delete archived copies. Ordinary portable backups omit active review links. A client can download an encrypted reply after attempting to submit and return it privately. Import it in Share while the matching review key is available.

The language checks cover regional numerals, named months, rupee amounts, selected deliverables and exclusions. Run node benchmark31.mjs for 24 phrase/category probes and node quality31.mjs for targeted decision tests. These are development tests, not independent accuracy claims. Run node release31.cjs to test restoration across tabs and chat. Append --live --models to test the published URL and optional model download. The relay can use a private database when configured. Check its health endpoint for the active storage mode.

## Guided tour

Choose Guided tour on the landing page or Replay tutorial in the workspace menu. The 18 steps cover all eight tabs, the assistant, shortcuts, sharing and local profiles. Choose a topic in the menu, use Next or Previous, or press the left and right arrow keys outside the menu. Skip tutorial or Escape returns to your starting tab. The tour does not submit your draft.

## Explore the interface

Drag the 3D scene to rotate it. The pause button stops scene motion. The overview starts with a layered 3D brief. Switch between the stack, globe and knot or drag to rotate. The evidence stack is rendered locally in Three.js from the dimensions in folio.ts. No Spline account or network connection is required to view it. These are decorative. The five status cards and the charts on Requirements and Risk radar use the actual findings. Select any card to open its evidence.

## Arrange your overview

Select Arrange, then move cards within their groups using the grip or arrow buttons. Done closes editing and Reset restores the original order. Only card positions are stored under br.layout.24 in local browser storage. The local layout is independent of saved client projects. Dates, risks, effort estimates, handoff progress and saved versions reflect the active project. On wide screens the calendar highlights parsed dates. Select a date to review that decision.

## Demo in 90 seconds

1. On UrbanThread, click Conflict. Select each amount to locate its exact characters. Risk radar shows the other open commitments. Open a rule ID for the matched pattern.
2. Open Clarifications. Select Budget and clarify each competing figure separately. The score updates after the last open figure. The original evidence stays visible. Reopen a decision or Undo to reverse it.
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

Recovery keeps the open project, current editor and up to four recent versions in unencrypted session storage on this tab. Clear everything or sign out before leaving a shared computer. Browser storage can be unavailable. Save an encrypted backup before closing the tab. Use a long unique passphrase or generate a key and store it separately. An existing encrypted backup cannot be unlocked if you lose its passphrase. History project exports are plaintext. Optional local profile archives stay in this browser.

Share starts empty. Choose and review each line. Redaction covers common emails, phone numbers and web addresses only. Remove names and other sensitive material yourself. The clipboard, PDF and downloaded copies are outside the app. Old full-text links remain readable and cannot be revoked.

The optional review service receives ciphertext and connection metadata. A fragment contains a session identifier and a decryption key. Anyone holding the link can respond. Sign-off is a self-reported name, not authenticated identity. Choose 1, 6 or 24 hours as an upper bound. The hosted relay uses PostgreSQL. Expired records become inaccessible and are removed on the next authorized relay operation. In-memory deployments lose records on restart. Revoke an active link in Share. Check responses, review answers before applying them and download decisions before switching projects. Once the owner session is lost you may need to wait for expiry. Never use this demo as your only copy of client records.

The core engine runs offline. Optional Whisper and SmolLM2 downloads contact Hugging Face and can be slow or fail. Model comparison runs overlapping sections locally and only displays exact phrases. Context flags are review prompts. Language support beyond English is limited to selected Hindi, Tamil and Telugu cues. Verify OCR and speech manually. File limit 40 MB, request limit 60,000 characters. Large scans may exhaust memory.

## Review a change

1. Enter rate, capacity and task hours under Estimate.
2. Open Changes and approve the initial request as a baseline. Paste the revised request. Confirm the line comparison and enter the net change in hours.
3. Download the change request or add it in Share. Review the client response before approving or rejecting. A decision updates the comparison baseline and log. It leaves the original source and task estimates untouched.
4. Client PDF provides a logo, summary, tasks, open questions and sign-off with an optional evidence appendix. Use the print dialog to save the PDF.

## Development and verification

Run npm ci --ignore-scripts, npm run typecheck, npm test, node round3-test.mjs and npm run build. Run node round3.cjs with Chrome installed and port 8791 available. The browser test uses a temporary local relay. The public frontend must match CLIENT_ORIGIN in relay.mjs and the relay URL in secure.ts and build.mjs. Run node relay.mjs on a free Node service. The relay accepts up to 100 active reviews and ten replies per review. Without configuration it uses temporary memory. For persistent encrypted reviews apply review32.sql once in a dedicated Supabase project, provision the single br_private.settings token_hash as the SHA-256 digest of a randomly generated high-entropy relay secret, and set REVIEW_ACCESS (that secret), REVIEW_DB_URL (project URL) and REVIEW_PUBLISHABLE (publishable key) on the relay only. Never commit credentials. Check /health and test a review end to end.

The synthetic development set contains 240 requests, including 12 dollar-symbol cases where the engine requests a currency code and the fixture expects confirmation. The additional targeted checks are synthetic too. No independent client data was included. See TOOLS.md for development assistance and third-party tools. Original code is under MIT.
