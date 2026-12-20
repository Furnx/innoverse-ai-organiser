# Plan: Build the AI organiser

- **Status:** In progress
- **Approved:** 2026-12-20
- **Branch:** each stage on its own branch; current branch `feature/stage-3-ai-pipeline`
- **Related:** [ADR-0001 to ADR-0009](../decisions/README.md), Q1 to Q8 resolved in [open questions](../open-questions.md), [job brief](../job-brief.md), [AI use log](../ai-use.md)

## Workflow rules

The owner's learning workflow applies to every stage below, with the same gate and task rules as findIT and Qonda:

- **The gate (option B):** a new stage's or step's building (its first code step) does not start until the previous work's "Check yourself" questions and practice tasks are done, or the owner explicitly waives them. Planning can go ahead. "To revisit" never blocks.
- **This file is the roadmap, not permission to code:** for each stage, investigate and teach the owner first, then propose a small step-sized plan and wait for explicit approval before writing code.
- **Plans mark who does each step:** each stage gets its own plan in `docs/plans/`, with numbered steps. A 🛠️ marks a step the owner does, with the AI guiding and reviewing. The build waits at that step until the owner does it, and the AI does not do it for them unless the owner explicitly asks and the step records that. Other steps are implemented by the AI in order once the owner approves the stage plan. `docs/next-steps.md` names the next step number and who does it.
- **Small chunks:** build one small readable piece at a time, explain important code as you go, run checks, then ask 2 to 5 understanding questions in chat and let the owner answer first. Update `LEARNING.md` and `docs/ai-use.md` in the same turn.
- **Stage boundaries:** never start the next stage automatically. Report what changed and wait for the owner.

**Note:** Stage 2 was built in one AI batch before this gate was written into the repository. The owner accepted it as done on 2026-12-20 and chose to move on. Stages 3 onward follow these rules strictly, each with its own chunk plan in `docs/plans/`.

## Goal

Build and deploy the mobile-first AI organiser described in the accepted ADRs: accounts with username and passcode, session-only demo mode, text, photo and audio note inputs, validated Gemini output, central action items and views, the full organising feature set, tests, three fictional sample sets, live sample evaluation and a complete submission README by Friday 8 January 2027.

## Files

| Path | Change | Why |
|---|---|---|
| `package.json`, Next.js and TypeScript config, `src/app/layout.tsx`, `src/app/page.tsx` | Scaffold Next.js 16 App Router app with Tailwind CSS and npm scripts | Foundation for the UI and server routes |
| `src/db/schema.ts`, `src/db/index.ts`, `drizzle.config.ts`, `drizzle/` | Drizzle schema, database client and migrations | Accounts, notes, action items and rate limits in Neon |
| `src/lib/auth.ts`, `src/lib/auth-client.ts`, `src/lib/session.ts`, `src/app/api/auth/[...all]/route.ts`, `src/proxy.ts` | Better Auth username setup and session helpers | Username and passcode accounts, protected pages and routes |
| `src/lib/ai/schema.ts`, `src/lib/ai/prompt.ts`, `src/lib/ai/gemini.ts`, `src/lib/ai/service.ts` | Zod draft schema, Gemini structured output client, prompt rules, validation and retry | Validated AI drafts for notes, action items, priorities and tags |
| `src/lib/rate-limit.ts`, `src/lib/rate-limit-config.ts` | Persistent rate limiting in Neon | Protect auth routes and shared Gemini quota |
| `src/lib/data/notes.ts`, `src/lib/data/action-items.ts`, `src/lib/repositories/` | Ownership-scoped account data helpers and demo repository | Shared UI for accounts and sessionStorage demo |
| `src/app/api/ai/process/route.ts`, `src/app/api/notes/...`, `src/app/api/action-items/...`, `src/app/api/ask/route.ts` | API routes | Processing drafts, CRUD, Ask your notes and media upload |
| `src/app/login/`, `src/app/app/...`, `src/app/demo/...`, `src/components/` | Login, app shell, dashboard, add note, review draft, note detail, Ask, progress and media components | Mobile-first UI for phone and desktop |
| `src/lib/media.ts`, `src/lib/calendar.ts`, `src/lib/search.ts` | Image resize, audio recording helpers, `.ics` export and keyword search helpers | Media limits, calendar export and Ask your notes |
| `tests/unit/`, `tests/integration/`, `e2e/`, `scripts/eval-samples.ts` | Vitest, mocked route tests, Playwright smoke tests and live evaluation script | Verify validation, ownership, rate limits and browser flows |
| `.github/workflows/ci.yml` | GitHub Actions CI workflow | Run lint, typecheck, unit tests, build and browser smoke tests on pushes and pull requests |
| `samples/` | Three fictional samples, transcript, sample README and evaluation record | Required submission samples and honest AI mistake example |
| `docs/ai-use.md` | Running public AI use log | Show how AI was used and checked while building |
| `README.md`, `AGENTS.md`, `CONTRIBUTING.md`, `.env.example`, `.gitignore` | Setup, commands, disclosures and secret placeholders | Run instructions, AI use summary, checks and safe defaults |

## Implementation choices

- Next.js 16 App Router, TypeScript, Tailwind CSS, npm. Next.js 16 uses `proxy.ts`; it only redirects when the session cookie is missing. Pages, server actions and API routes re-check the session against Neon.
- Drizzle ORM with Postgres using `pg` with the pooled `DATABASE_URL`; migrations use `DATABASE_URL_UNPOOLED`.
- Better Auth 1.x with username plugin and Drizzle adapter. Better Auth requires an email field, so sign-up collects only username and passcode and the server maps it to a private placeholder `<normalised-username>@users.invalid`. It is never shown or emailed.
- Google GenAI SDK `@google/genai`; `GEMINI_MODEL_ID` defaults to a verified free-tier Flash Lite model with 15 RPM and 500 RPD.
- Zod for AI draft validation; Vitest, React Testing Library, jsdom and Playwright for tests. Automated tests mock Gemini, auth and Neon and never need real keys.
- Environment variables in `.env.example` only as placeholders: `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `GEMINI_API_KEY`, `GEMINI_MODEL_ID`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`.
- Initial rate limits, tuned after testing: all AI calls share a global daily cap below 500 RPD (default 400); note processing 20 per 10 minutes per account and 5 per 10 minutes per demo IP; Ask your notes 15 per 10 minutes per account and 5 per 10 minutes per demo IP; sign-up 5 per hour per IP; login 10 per 10 minutes per IP. IPs are hashed in rate-limit keys.

## Stages

### Stage 0: Scaffold and tooling

- [x] Owner: decide Git setup and create the branch when ready; no AI `git init`, commit or push
- [x] Scaffold Next.js 16 App Router app with TypeScript, Tailwind CSS and npm in this folder
- [x] Install dependencies: `zod`, `drizzle-orm`, `pg`, `drizzle-kit`, `better-auth`, `@google/genai`, Vitest, React Testing Library, jsdom, Playwright, `tsx`, `dotenv`
- [x] Add scripts: `dev`, `build`, `start`, `lint`, `typecheck`, `test`, `test:e2e`, `db:generate`, `db:migrate`, `eval:samples`
- [x] Add `.env.example` placeholders and Playwright output folders to `.gitignore`
- [x] Add a basic page and a first smoke test
- [x] Verify: dev server starts, sample tests pass, `npm run build`, `npm run lint`, `npm run typecheck` pass
- [x] Update `docs/ai-use.md` with this stage entry

### Stage 0b: Continuous integration

- [x] Add `.github/workflows/ci.yml` running on pushes to `main` and pull requests
- [x] Run `npm ci`, lint, typecheck, unit tests, production build, Playwright Chromium install and browser smoke tests on Ubuntu with Node 22
- [x] Verify YAML parses and local commands pass; first GitHub Actions run failed at typecheck on a clean checkout, fixed with `next typegen` before `tsc` in the `typecheck` script; rerun passed and PR #2 was merged
- [x] Update `docs/ai-use.md` with this stage entry

### Stage 1: Database schema and helpers

- [x] Define Better Auth tables, `notes`, `action_items` and `rate_limits` in Drizzle with indexes and cascade deletes
- [x] Generate migrations and add a migration script using the direct connection
- [x] Add database client and ownership-scoped helpers requiring `userId` on every domain query
- [x] Add atomic Postgres fixed-window rate limiter with hashed IP keys and central limit configuration
- [x] Verify: rate-limit tests for allow, block, reset and shared counters pass
- [x] Verify: migration applied to the Neon database on 2026-12-20
- [x] Update `docs/ai-use.md`

### Stage 2: Accounts and access control

- [x] Configure Better Auth username plugin, Drizzle adapter, placeholder internal email, minimum passcode length 8 and session cookies
- [x] Add server session helpers and `proxy.ts` optimistic redirect
- [x] Add rate-limited sign-up, sign-in and sign-out server actions or routes with tests
- [x] Build `/login` with sign-in and sign-up tabs, no-recovery notice, non-sensitive warning and Try the demo button
- [x] Build protected app shell and navigation
- [x] Verify: unit and mocked route tests cover validation, invalid credentials, rate limit blocking, signed-out redirect and auth route 429; Playwright UI smoke covers login tabs, warning, demo link and signed-out redirect; real sign-up, logout and login verified locally against Neon with the test user deleted afterwards
- [x] Update `docs/ai-use.md`

### Stage 3: AI pipeline and validation

Chunk plan: [stage-3-ai-pipeline.md](stage-3-ai-pipeline.md), approved 2026-12-20, steps 1 to 8 done and answers reviewed; step 9 checks, 4 Playwright tests, commit and push done, pull request and merge next.

- [x] Gate check: owner explicitly waived all open "Check yourself" questions and "Your turn" tasks from Stages 0, 0b, 1 and 2 on 2026-12-20 to unblock Stage 3; revisit the waived learning items after project submission
- [x] Plan Stage 3 with the owner in small, teachable steps and get explicit approval before any code; saved as [stage-3-ai-pipeline.md](stage-3-ai-pipeline.md) on 2026-12-20
- [x] Add shared Zod draft schema in `src/lib/ai/schema.ts`: extracted text, summary, action items with nullable owner and due date, priority, priority reason and nullable project tag; owner schema tests are plan step 3
- [x] Add Gemini schema, prompt rules and reference date injection for relative dates in `src/lib/ai/prompt.ts`, with tests in `tests/unit/ai-prompt.test.ts`
- [x] Implement Gemini client, JSON parsing, Zod validation, one repair retry, failure types and transport errors in `src/lib/ai/gemini.ts` and `src/lib/ai/service.ts`, with mocked tests in `tests/unit/ai-gemini.test.ts` and `tests/unit/ai-service.test.ts`
- [x] Implement `POST /api/ai/process` for pasted text with session or demo access, rate limits and no database writes in `src/app/api/ai/process/route.ts`, with mocked integration tests in `tests/integration/ai-process-route.test.ts` and manual smoke script `scripts/check-gemini.ts`
- [x] Verify: fixtures for malformed JSON, wrapped JSON, impossible dates, blank descriptions, missing fields, retry once and rejection without saving covered in unit and integration tests; live smoke with real `gemini-3.5-flash-lite` returned a valid draft on 2026-12-20
- [x] Update `docs/ai-use.md`

### Stage 4: Core account notes flow

- [ ] Implement note and action item API routes with transactions, ownership scoping and re-validation on save
- [ ] Build dashboard with due, done, important and all views; note input for pasted text; editable draft review; save to Neon
- [ ] Build note detail with source links, action item edit and done toggle, action item delete and note delete
- [ ] Verify: ownership tests prove account A cannot read or change account B data; Playwright smoke with mocked AI for create, edit and status change
- [ ] Update `docs/ai-use.md`

### Stage 5: Demo mode

- [ ] Implement `sessionStorage` demo repository with the same interfaces as the account repository
- [ ] Build `/demo` shell, entry notice and persistent banner that data disappears when the tab closes and must be non-sensitive
- [ ] Seed one fictional sample note optionally; ensure demo never calls Neon save endpoints and uses strict per-IP AI limits
- [ ] Verify: route tests confirm no Neon writes from demo; Playwright confirms demo data clears when the tab closes
- [ ] Update `docs/ai-use.md`

### Stage 6: Photo and voice input

- [ ] Add photo upload or camera capture with browser resize and compression under request limits
- [ ] Add audio upload and in-browser microphone recording with file upload fallback and size or duration limits
- [ ] Extend AI process route to multipart media with server-side type and size validation
- [ ] Build editable confirmation screen for media-derived drafts with manual text entry fallback when extraction is unreadable
- [ ] Verify: tests for accepted and rejected media, unreadable extraction manual fallback, same validation for manual text and mobile viewport workflow
- [ ] Update `docs/ai-use.md`

### Stage 7: Organising features

- [ ] Add editable AI priority suggestion with overdue and soon-due rules
- [ ] Add project tags and project filtering
- [ ] Add Today plan grouping
- [ ] Add search and filters by keyword, owner, status, priority and project
- [ ] Add Ask your notes for accounts using keyword search plus Gemini citations; client-side keyword search for demo notes
- [ ] Add `.ics` calendar export for action items with due dates
- [ ] Add progress view counts
- [ ] Verify: unit tests for `.ics`, sorting and filters; mocked tests for citations and rate limits; smoke tests in both account and demo modes
- [ ] Update `docs/ai-use.md`

### Stage 8: Samples, live evaluation and README evidence

- [ ] Create `samples/01-project-meeting.md` with fictional Project Bluebird meeting notes
- [ ] Create `samples/02-weekly-plan.jpg` or `.png` with fictional handwritten weekly plan and stripped EXIF or GPS metadata
- [ ] Create `samples/03-side-project-voice.m4a` or `.mp3` with fictional side-project voice memo and reference transcript file
- [ ] Add `samples/README.md` and `samples/evaluation.md`
- [ ] Run live sample evaluation against real Gemini using `.env.local`; record expected versus actual owners, dates and items
- [ ] Record at least one real AI mistake and the fix in `samples/evaluation.md` and README
- [ ] Complete README section with how AI was used, decisions and why, how to run, improvements with more time, privacy and sample links
- [ ] Verify: sample files are small, fictional, non-sensitive and metadata-stripped; evaluation record complete
- [ ] Update `docs/ai-use.md`

### Stage 9: Hardening, deployment and submission readiness

- [ ] Run full unit, component, mocked route and Playwright suites; build, lint and typecheck
- [ ] Scan for secrets, confirm `.env.example` has placeholders only and `.gitignore` protects local files
- [ ] Apply migrations to the production Neon branch and configure Vercel environment variables
- [ ] Deploy to Vercel and verify live link on phone and desktop: sign-up, login, demo, media upload, rate limits, Neon wake from idle and error states
- [ ] Update README, `AGENTS.md`, `CONTRIBUTING.md`, `docs/next-steps.md` and `LEARNING.md` with final commands and status
- [ ] Update `docs/ai-use.md` and link it from README
- [ ] Owner: public GitHub repository checks and Google Form submission

## Verification

- All unit and mocked integration tests pass with no real API keys.
- Playwright smoke tests pass for account and demo flows and mobile viewport.
- `npm run build`, `npm run lint` and `npm run typecheck` pass.
- Live link works from documented Vercel setup and local steps work from README.
- Three sample files are present, non-sensitive, metadata-stripped and tested live with results recorded.
- No secrets, keys, real personal data or raw media stored in the repo or database.

## Risks and notes

- Scope is large; finish each stage green before starting the next, and record new ideas in the plan before adding them.
- Better Auth requires an email; the synthetic placeholder email must be documented so it is not mistaken for collected personal data.
- Use pooled Neon connection for app code and unpooled direct connection for migrations.
- Vercel function requests are limited to about 4.5 MB by default; client compression and short audio clips are required.
- The shared Gemini free-tier quota of 500 RPD needs the global daily budget and per-user/per-IP limits.
- Sample media must be fictional, non-sensitive, small and stripped of metadata; the owner can replace with own fictional files.
- The owner runs Git; no AI `git init`, commit or push unless explicitly asked.
