# How AI was used to build this project

This is the public running log of AI tools used while building the Innoverse AI Organiser, what AI contributed, what the project owner decided or corrected, and how outputs were checked. It supports the README section "How AI was used to build it".

The owner's private learning guide stays out of this repository. No secrets, API keys, real personal notes or raw chat transcripts go here.

## How this log is kept

- Add one entry per work stage or meaningful chunk, newest first.
- Include: date, task, tool and model, AI contribution, owner decisions or edits, checks and evidence, and any AI mistakes caught.
- Keep it factual and honest, including rejected AI suggestions and places where the owner corrected the AI.

## Entries

### 2026-12-20: Stage 3 live smoke check passed

**Task:** Stage 3 plan step 7, owner live smoke check against real Gemini.

**Tool:** OpenCode AI assistant, DeepSeek V4.1 Flash; owner ran `npx tsx scripts/check-gemini.ts` with `gemini-3.5-flash-lite` and a real `GEMINI_API_KEY` from `.env.local`.

**AI contribution:** provided the smoke script and reviewed the returned draft; no code fix was needed.

**Owner contribution:** confirmed the model ID in AI Studio, set the real key locally without sharing it, and ran the script on a fictional Project Bluebird note containing "next Friday" and "tomorrow".

**Result:** structured JSON passed validation. `extractedText` was `null` for pasted text, the summary covered the checklist and budget review, and two action items came back: "Send the launch checklist" (owner Sam, due 2026-12-25, medium, reason required for upcoming launch planning, tag Project Bluebird) and "Review the budget" (owner the team, due 2026-12-21, high, reason scheduled for tomorrow, tag Project Bluebird). Relative dates resolved against the 2026-12-20 reference date. No API key, raw request or raw response was logged into the repository.

**Checks:** `npm run test:e2e` passed all 4 Playwright tests locally on 2026-12-20. Automated checks stayed at 69 tests across 12 files, lint, typecheck and build green. The 5 "Check yourself" questions were answered and reviewed: Q3 and Q4 correct, Q1, Q2 and Q5 partly right with non-blocking follow-ups in the private guide. Stage 3 was committed and pushed (`764295c`, `d69588a`) and the pull request was merged into `main` on 2026-12-20.

### 2026-12-20: Stage 3 process route and smoke script

**Task:** Stage 3 plan step 6: `POST /api/ai/process` text route with rate limits, error mapping, integration tests and manual live smoke script.

**Tool:** OpenCode AI assistant, DeepSeek V4.1 Flash; Next.js 16 route handlers; `@google/genai`.

**AI contribution:** added `src/app/api/ai/process/route.ts`. It validates JSON body `{ text }` (trimmed, non-empty, max 20,000 characters), resolves session user id or falls back to demo IP, applies `noteProcessAccount` or `noteProcessDemo` plus `aiGlobalDaily` through `enforceRateLimit`, creates the Gemini client and calls `processNoteText`. It returns 200 `{ draft }`, 400 for invalid bodies, 429 with `Retry-After` when a limit is hit, 502 for `invalid_ai_output`, 503 for `provider_unavailable` or missing client configuration, and never imports or calls note or action item write helpers. Added `tests/integration/ai-process-route.test.ts` with 13 tests covering account and demo limits, both 429 cases, six invalid body shapes, 502, 503 from provider and 503 from missing config, plus no writes. Added `scripts/check-gemini.ts`, which loads `.env.local` quietly, prints the model ID and validated draft JSON, and never prints the API key.

**Owner decisions:** followed approved plan D1 to D4. Live smoke check is owner step 7.

**Checks:** `npm test` passes 69 tests across 12 files; `npm run lint`, `npm run typecheck` and `npm run build` pass (the build lists `/api/ai/process` as a dynamic route). No real API key, live Gemini call, database change or note write in automated checks.

### 2026-12-20: Stage 3 Gemini client and service

**Task:** Stage 3 plan step 5: Gemini client in `src/lib/ai/gemini.ts` and validation service in `src/lib/ai/service.ts` with mocked tests.

**Tool:** OpenCode AI assistant, DeepSeek V4.1 Flash; `@google/genai` 3.12.0.

**AI contribution:** added the Gemini client wrapper using `GoogleGenAI.generateContent` with `responseMimeType: "application/json"` and the existing `GEMINI_RESPONSE_SCHEMA`; reads `GEMINI_API_KEY` and `GEMINI_MODEL_ID` (default `gemini-3.5-flash-lite`) lazily, accepts an injected SDK for tests, and returns response text. Added the service that parses JSON strictly, validates with `noteDraftSchema`, builds a repair prompt with the validation errors and previous response, retries once, and throws `AiProcessingError` with typed codes `invalid_ai_output` or `provider_unavailable`. Added `tests/unit/ai-gemini.test.ts` and `tests/unit/ai-service.test.ts` covering model defaults and env override, request config, missing API key, valid drafts, extra fields stripped, malformed and wrapped JSON, impossible dates, blank descriptions, missing summary, retry success, retry failure, and transport failure on first and retry calls.

**Owner decisions:** followed approved plan D1 to D4. No new decisions.

**Checks:** `npm test` passes 56 tests across 11 files; `npm run lint` and `npm run typecheck` pass. No API key, live Gemini call, database change or route in this step.

### 2026-12-20: Stage 3 schema tests reviewed and prompt rules added

**Task:** Stage 3 plan steps 3 (owner-written schema tests) and 4 (prompt rules and Gemini response schema).

**Tool:** OpenCode AI assistant, DeepSeek V4.1 Flash; `@google/genai` TypeScript types for the response schema.

**Owner contribution:** owner wrote `tests/unit/ai-schema.test.ts` covering all eight schema cases. AI reviewed it like a pull request and asked for two cleanups: remove a leading blank line and fix an ESLint warning from unused `description` destructuring. Owner fixed both; `npm run lint` is clean and tests stayed green. No schema gaps were found.

**AI contribution:** added `src/lib/ai/prompt.ts` with UTC reference date formatting, `buildSystemPrompt` (injected today's date, no-invented-owner/date rules, relative date resolution against the reference date, null on ambiguity, empty action items allowed, priority with reason, limits, note treated as data), `buildUserPrompt` wrapping the note in `<note>` tags, and `GEMINI_RESPONSE_SCHEMA` matching the Zod draft contract (shape, required fields, nullable fields, priority enum, limits). Added `tests/unit/ai-prompt.test.ts` with 7 tests. Updated plan, next steps and README.

**Checks:** `npm test` passes 40 tests across 9 files; `npm run lint` and `npm run typecheck` pass. No API key, live Gemini call, database change or route in this chunk.

### 2026-12-20: Stage 3 chunk plan approved and draft Zod schema

**Task:** Stage 3 AI validation and processing pipeline, plan step 1 (approval) and step 2 (draft schema).

**Tool:** OpenCode AI assistant, DeepSeek V4.1 Flash.

**AI contribution:** proposed the Qonda-style Stage 3 chunk plan with numbered steps and owner 🛠️ steps 3, 7 and 9, saved it after owner approval in `docs/plans/stage-3-ai-pipeline.md`, and wrote `src/lib/ai/schema.ts`: Zod draft schemas and TypeScript types with the D2 limits, trimming, blank-to-null normalisation for nullable owner, due date, priority reason, project tag and extracted text, a priority enum and `isRealIsoDate` for real calendar dates. Updated `docs/next-steps.md`, `docs/plans/build-organiser.md`, `docs/ai-use.md` and the private learning guide.

**Owner decisions:** approved the plan and decisions D1 to D4 as written: default `GEMINI_MODEL_ID` of `gemini-3.5-flash-lite` configurable by env; D2 draft limits; pasted text only in Stage 3; and D4 error mapping (400 invalid body, 429 rate limit with `Retry-After`, 502 invalid AI after one repair retry, 503 transport or provider failure). Step 3 is deliberately left to the owner: writing `tests/unit/ai-schema.test.ts`.

**Checks:** `npm run typecheck`, `npm run lint` and `npm test` pass (25 existing tests across 7 files). Schema spot checks confirmed trimming, blank description rejection, nullable normalisation and rejection of 2024-02-30 and 2026-04-31. No API key, live Gemini call, database change or note-writing route in this chunk. Owner schema tests, prompt, Gemini client, service and route follow plan steps 3 to 6.

**Mistakes caught:** earlier in the day I asked in chat who should write shipped code instead of letting the plan mark owner steps; the workflow docs and plan convention were corrected to the Qonda/findIT pattern before this plan was approved.

### 2026-12-20: Chunk plan convention corrected from Qonda

**Task:** align workflow rules with how findIT and Qonda actually work after reviewing `qonda/docs/plans/chunk-b-lesson-from-database.md`.

**Tool:** OpenCode AI assistant, DeepSeek V4.1 Flash.

**What happened:** the earlier workflow fix said no AI writes shipped code unless asked, which was wrong for the Qonda pattern. Qonda plans use numbered steps where 🛠️ marks owner steps (AI guides and reviews, build waits there) and other steps are implemented by the AI in order after plan approval. `docs/next-steps.md` names the next step number and who does it.

**Changes:** corrected both global instruction files, `AGENTS.md`, `LEARNING.md`, `docs/plans/README.md` and `docs/plans/build-organiser.md`; Stage 3 will now be proposed as its own chunk plan saved in `docs/plans/` with numbered steps and 🛠️ markers before building.

**Checks:** both global files verified identical; local Markdown links checked. No application code changed.

### 2026-12-20: Workflow correction after comparing findIT and Qonda

**Task:** fix the learning workflow before continuing after Stage 2.

**Tool:** OpenCode AI assistant, DeepSeek V4.1 Flash.

**What happened:** the owner compared this repository with findIT, Qonda and `C:\Users\nkosi\.claude\CLAUDE.md` and found that I had not followed the workflow faithfully: I skipped the per-chunk investigate, teach and plan cycle, wrote all of Stage 2 in one batch without explaining it as I went, asked understanding questions only in the learning guide instead of in chat, and did not enforce the findIT/Qonda gate or the rule that shipped code is the owner's plan step. The owner accepted Stage 2 as done and directed me to fix the workflow docs before continuing.

**Changes:** added the gate (option B) and the three task rules to `LEARNING.md` and `AGENTS.md`; pointed the learning rules pointer at `C:\Users\nkosi\.claude\CLAUDE.md` as well as the OpenCode copy; added workflow rules and a Stage 3 gate check to `docs/plans/build-organiser.md`; blocked Stage 3 building until open items are cleared; noted that Stage 2 was accepted outside the gate and that Stages 3 onward follow small-step plans with owner approval and understanding checks in chat.

**Checks:** local Markdown links checked; no code changed in this correction. The owner then waived all open learning items on 2026-12-20 so Stage 2 could be committed and merged and Stage 3 could start; the waived items remain recorded for after project submission.

### 2026-12-20: Stage 2 accounts and access control

**Task:** Stage 2: Better Auth username accounts, rate-limited auth actions and API routes, session helpers, proxy redirect, login UI, protected app shell and tests.

**Tool:** OpenCode AI assistant, DeepSeek V4.1 Flash; Better Auth 1.7.31 and Playwright Chromium.

**AI contribution:** configured Better Auth with Drizzle adapter, username plugin (username only, displayUsername disabled), placeholder synthetic email (`<username>@users.invalid`), passcode minimum 8 and `nextCookies`; added username/passcode validation, auth service with IP rate-limit checks and friendly errors; wrapped Better Auth API sign-in and sign-up routes with persistent rate limiting returning 429 and Retry-After; added server session helpers, `proxy.ts` optimistic redirect, login page with sign-in/sign-up tabs, warnings, no-recovery notice and demo link; added protected `/app` layout and placeholder dashboard plus `/demo` placeholder; added unit, integration and Playwright UI tests; added CI placeholder env values so clean builds work and changed Vitest default environment to node with jsdom only for component tests.

**Owner decisions:** followed ADR-0006 and the approved plan; no new decisions. Owner created the Neon project, added `.env.local` connection strings and applied the Stage 1 migration.

**Checks:** `npm test` passed 25 tests across 7 files; `npm run lint`, `npm run typecheck` and `npm run build` passed; `npm run test:e2e` passed 4 Playwright Chromium UI tests; simulated clean CI with `.env.local` hidden and placeholder env values passed build and browser smoke tests. Real sign-up, sign-out and sign-in were verified locally against Neon through a temporary Playwright check, then the temporary test user was deleted. Owner should replace the placeholder `BETTER_AUTH_SECRET` and set `BETTER_AUTH_URL` locally and in Vercel before real deployment.

### 2026-12-20: Stage 1 database schema, helpers and rate limiter

**Task:** Stage 1: define Drizzle schema and migrations, database client, ownership-scoped data helpers, and persistent rate limiter.

**Tool:** OpenCode AI assistant, DeepSeek V4.1 Flash; Better Auth CLI via `npx auth@latest generate`.

**AI contribution:** generated Better Auth core tables with the username plugin into `src/db/auth-schema.ts`; defined `notes`, `action_items` and `rate_limits` in `src/db/schema.ts`; added database client in `src/db/index.ts`, Drizzle config, migration script, ownership-scoped note and action item helpers, rate limit config, pure rate-limit logic, Postgres atomic upsert store and unit tests; generated migration `drizzle/0000_chilly_sleepwalker.sql`.

**Owner decisions:** followed approved plan and ADR-0003, ADR-0006 and ADR-0009. No new decisions.

**Checks:** `npm run db:generate` reported 7 tables and created the migration SQL. `npm test` passed 8 tests across 2 files, including allow, block, reset, shared counter, hashing and Postgres upsert checks. `npm run lint`, `npm run typecheck` and `npm run build` passed. The owner added the Neon connection strings to `.env.local` and ran `npm run db:migrate` successfully on 2026-12-20; Stage 1 verification complete.

**Notes:** the old `@better-auth/cli` package is deprecated and frozen at 1.4.21 while installed `better-auth` is 1.7.31; the maintained CLI is `npx auth@latest generate`, which matches the library version. The CLI warned Base URL was not set during schema generation only; it was not persisted.

### 2026-12-20: CI typecheck failure and fix

**Task:** fix the failing GitHub Actions typecheck step on the first CI run.

**Tool:** OpenCode AI assistant, DeepSeek V4.1 Flash.

**What happened:** CI failed at `npm run typecheck` with `src/app/layout.tsx(9,50): error TS2304: Cannot find name 'LayoutProps'`. Locally Next.js had generated `.next/types` during `next dev` and `next build`. The clean CI checkout had no generated types, and typecheck ran before build.

**Fix:** changed the `typecheck` script in `package.json` to `next typegen && tsc --noEmit`, so Next.js route types are generated before TypeScript checks. This also supports future `PageProps` and `LayoutProps` helpers.

**Checks:** deleted `.next` to simulate a clean checkout, then ran `npm run typecheck` (passed), `npm run lint` (passed), `npm test` (1 passed), `npm run build` (passed) and `npm run test:e2e` (1 passed with Playwright Chromium). Owner needs to commit and push for the CI rerun.

### 2026-12-20: CI pipeline added

**Task:** add continuous integration on a separate branch before Stage 1.

**Tool:** OpenCode AI assistant, DeepSeek V4.1 Flash.

**AI contribution:** drafted `.github/workflows/ci.yml` for Ubuntu and Node 22 running `npm ci`, lint, typecheck, unit tests, production build and Playwright Chromium smoke tests on pushes to `main` and pull requests. Added Stage 0b to the plan and updated the repository docs.

**Owner decisions:** chose a separate `chore/github-actions-ci` branch before database work begins.

**Checks:** workflow YAML parsed successfully; the same commands passed locally during Stage 0. The first real GitHub Actions run will be checked by the owner after pushing the branch. No secrets are needed because automated tests do not call external services.

### 2026-12-20: Stage 0 scaffold and tooling

**Task:** Stage 0 of the build plan: scaffold the app, install dependencies, configure tooling and add initial smoke tests.

**Tool:** OpenCode AI assistant, DeepSeek V4.1 Flash.

**AI contribution:** generated the Next.js 16.5.3 App Router scaffold with TypeScript and Tailwind using `create-next-app` in a temporary directory, copied the config and source files into this repository, installed runtime and test dependencies, configured Vitest with React Testing Library and Playwright with Chromium, wrote the initial home page, `.env.example`, configs and two smoke tests, and ran the verification commands.

**Owner decisions:** owner created the `feature/build-organiser` branch and committed the planning files before work started. No new technical decisions in this stage; the approved plan tooling was followed.

**Checks:** `npm test` (1 test passed), `npm run test:e2e` (1 browser smoke test passed with Playwright Chromium), `npm run lint`, `npm run typecheck` and `npm run build` all passed on 2026-12-20. Local environment: Node 22.16.0, npm 10.9.2. npm warned that some transitive dependencies prefer Node 22.18 or later and that some ESLint plugins peer on ESLint 9 while the scaffold installs ESLint 10. `npm audit --omit=dev` reported 4 moderate issues in drizzle-kit's transitive dev esbuild; no non-breaking automatic fix.

**Notes:** Next.js 16 auto-added its managed agent-rules block to `AGENTS.md` when `next dev` ran. Kept as generated by the CLI. Vitest config uses `.mts` and `import.meta.dirname` to avoid the native config loader warning.

### 2026-12-20: Build plan approved and public AI use log added

**Task:** turn the accepted ADRs into a staged build plan and decide how to show AI use publicly.

**Tool:** OpenCode AI assistant, DeepSeek V4.1 Flash.

**AI contribution:** proposed tooling choices and a ten-stage build plan covering scaffold, data layer, auth, validation, core flows, demo mode, media inputs, organising features, samples and deployment. Suggested keeping the private learning guide out of the repository and creating this public, curated log instead.

**Owner decisions:** approved the staged plan and tooling choices. Decided this `docs/ai-use.md` log should be maintained per stage. Kept `LEARNING.md` gitignored because it contains personal learning notes.

**Checks:** all local Markdown links checked; no code written yet.

### 2026-12-16 to 2026-12-19: Planning, decisions and ADRs

**Task:** create the workflow scaffold, decide requirements and technical choices, record ADRs and prepare sample and testing plans.

**Tool:** OpenCode AI assistant, DeepSeek V4.1 Flash.

**AI contribution:** drafted workflow files, explained options and trade-offs for Q1 to Q8, drafted ADR-0001 to ADR-0009, sample note definitions, validation and testing plan, and learning check questions.

**Owner decisions:** chose Next.js with TypeScript and React, Google Gemini API free tier, Neon Postgres, Vercel Hobby, non-sensitive notes only with a warning, username and passcode accounts with per-user data, session-only demo mode, rate limiting, the full organising feature set including photo and audio inputs, three fictional samples and layered tests. Chose to keep `LEARNING.md` private.

**AI mistakes caught and corrected:**

- AI suggested putting a shared demo passcode in the public README, which would defeat access control. The owner rejected it, and the design moved to username accounts plus a no-account demo mode.
- AI over-complicated access around a shared passcode before the owner clarified the preference for accounts and demo exploration.
- AI initially treated all demo notes as synthetic only; the owner clarified they will be non-sensitive anonymised or harmless real notes or realistic fictional notes, and the policy wording was updated through ADR-0005.
- AI assumed the 6 to 8 hour estimate should drive scope; the owner set it aside so the chosen features could be built properly.

**Checks:** options compared against current provider documentation; ADR links verified; Markdown checked for no em dashes; learning answers reviewed and corrected in the private guide.
