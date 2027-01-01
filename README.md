# BriefReady 5.0

[Live demo](https://briefready-wcu5.onrender.com/) · [Sign in](https://briefready-wcu5.onrender.com/?account=1) · [Service health](https://briefready-relay.onrender.com/health) · [Source](https://github.com/expertX221/BriefReady) · [CI runs](https://github.com/expertX221/BriefReady/actions)

BriefReady helps freelancers turn an informal client message into a reviewable scope of work. Compare a proposed requirement with the client's exact words, ask about gaps, and keep decisions separate from suggestions.

## Try it in two minutes

1. Sign in with Google or create an email account and confirm it in the same browser. The landing page and searchable FAQ are public. Opening the workspace, sample dashboard, tour, or live notes requires an online session check.
2. Choose **New request** and paste [AeroNest](examples/AeroNest.txt), [FieldShelf](examples/FieldShelf.txt) or [Loop & Ladle](examples/Loop-Ladle.txt). Choose **Analyse request**.
3. Open the readiness cards and inspect the quotes. Compare a tentative idea with a firm commitment. Inspect conflicts before using the numbers.
4. Review **Clarifications**. Edit a question, record a reply, then compare the document and open decisions. Use **Add follow-up** to compare a revision in History.
5. Try **Projects & tools** for snapshots, dependencies, decisions, milestones, planning, document exports and presentation. Use **Client PDF** to print. Sign out from the header.

## What has shipped

| Release | Capabilities |
| --- | --- |
| 1.x | Local rule-based analysis, exact source spans, confirmed requirements, unclear wording, missing decisions, questions and a draft |
| 2.x | Unknown and conflicting items, hedges and exclusions, deadline roles, risk and readiness, estimates from supplied inputs, guided review, local assistant, voice controls, animated Three.js overview, movable cards and keyboard actions |
| 3.x | File import, OCR, language rules, changes against a baseline, encrypted recovery, contextual follow-ups, review links, replies, evidence appendix and client handoff |
| 4.x | Portfolio, dependency graph, timeline, planning, live notes, Supabase accounts and encrypted cloud versions, file storage, email checks, Inbox and health diagnostics |
| 5.0 | Verified account required before loading the workspace, Google and email entry, password recovery, searchable help, clearer device-vault controls, responsive toolbar and sign-in tests |

Readiness is a checklist score. A source match shows where the text came from, not whether the interpretation is correct. Confirm material terms with the client. Suggested questions and local model output require review. Optional model downloads, dictation and read-aloud depend on browser and device support.

## Run locally

Use Node 24, npm and Chrome. Run commands from the repository root.

```sh
npm ci --ignore-scripts
npm run typecheck
npm test
node build.mjs --hosted
npx --yes serve public
```

Open the printed localhost address. Configure redirect URLs for your own Supabase project before using OAuth on a fork. The default build points at the live project. Use synthetic data for demonstrations. The complete ZIP also includes an index.html launcher that opens online sign-in. Opening a file or a cached page does not grant offline access.

## Check the release

```sh
npm run test:access
npm run test:prepare
npm run qa
node tests/release40.cjs
node tests/round3.cjs
node tests/mail-test.mjs
node tests/properties.mjs
npm run evaluate
```

The [workflow](.github/workflows/ci.yml) lists the browser and regression suites. The access suite runs the production build with simulated identity responses, including rejection, successful verification, reload, Back navigation, cross-tab logout and interrupted sign-out. Run `node tests/access.cjs --live` for signed-out smoke tests. Component tests use an isolated build under ignored `qa-results/`. Never publish that folder. The local review test uses port 8791. Mail tests use stub providers.

The development benchmark uses 240 synthetic requests. [Results](reports/metrics.csv) show 480 matches across 492 target decisions. Twelve currency cases differ because the rules ask which currency a bare dollar sign represents. This is a development benchmark, not independent user testing.

## Data and access

- Supabase Auth handles passwords and sessions. The app checks the current user before mounting the workspace. Legacy demo registrations are discarded. Use a real account. Static frontend files are public. Private cloud records depend on server-side access policies.
- Local analysis runs in the browser. **Clear this tab** clears the working draft. Signing out clears tab recovery. Downloads, browser history, clipboard, model cache, device vaults and cloud backups have separate lifetimes. Use a separate passphrase for encrypted saves and keep it safe.
- Cloud save and session backups are opt-in. Save a project before enabling backup. Earlier versions can be restored. Resolve stale writes manually. Remove encrypted files before deleting the cloud account.
- A private review link can open the selected review without workspace access. Anyone with the full link can respond. A typed name is self-reported. Revoke old links. Live notes are temporary and require both sign-in and the room link. Copy important notes before leaving.
- The relay receives encrypted review payloads and connection metadata. Inbox notifications require an open workspace. Test email goes to the verified account. Delivery depends on the provider.

## Deploy a fork

1. Apply [workspace schema](database/workspace40.sql) and [review schema](database/review32.sql) in a dedicated Supabase project. Configure Auth, Storage, the site URL, Google OAuth, and redirects to `/?account=1` and `/?recover=1`. Update the public configuration in `src/auth.ts`, `src/room4.tsx`, the relay URL in `src/secure.ts`, app links and the permitted origins in `build.mjs`.
2. Host [relay.mjs](relay.mjs) as a Node web service with `node relay.mjs`. Set `CLIENT_ORIGIN` to the frontend origin. For persistence set `REVIEW_DB_URL`, `REVIEW_PUBLISHABLE` and a high-entropy `REVIEW_ACCESS` secret. Store its SHA-256 digest in `br_private.settings.token_hash`. Without persistence reviews are temporary. Set `RESEND_API_KEY` and `BR_FROM` on the service for email. Never commit secrets or service-role credentials.
3. Serve [the Render static site](render.yaml) at the domain root. Render runs the hosted build and copies the page into `public/`. Publish only that directory. Verify the sign-in screen, relay health and a synthetic review after deployment.

## Repository guide

| Folder | Contents |
| --- | --- |
| [src](src) | React screens, access gate, extraction engine, analysis, documents and integrations |
| [styles](styles) and [static](static) | Themes, layouts, icon, manifest and service worker |
| [database](database) | SQL for cloud workspaces and review storage |
| [tests](tests) | Regression tests, browser checks and synthetic data |
| [examples](examples) and [reports](reports) | Demo inputs, metrics and evaluation outputs |
| [docs](docs) | Historical release notes, [study design](docs/STUDY.md) and [tools](docs/TOOLS.md). Older notes describe earlier access rules. |

[MIT license](LICENSE) · [Third-party notices](NOTICE.txt) · [Citation](CITATION.cff)

