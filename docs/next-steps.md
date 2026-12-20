# Next steps

Where the project stands and what comes next. Start here when picking the work back up, whether you are the owner, a collaborator or an AI assistant. Keep this file current as work happens; [AGENTS.md](../AGENTS.md) explains when to update it.

Last updated: 2026-12-20.

## Resume here

- **Last done (2026-12-20):** Stage 3 plan steps 1 to 8 are done. Owner step 7 live smoke passed with real `gemini-3.5-flash-lite` and `npx tsx scripts/check-gemini.ts`: valid draft with `extractedText: null`, summary, and two action items (Sam, 2026-12-25, medium; the team, 2026-12-21, high), relative dates resolved from the 2026-12-20 reference date. Step 8 updated docs and `LEARNING.md`, ticked the plan, and asked 5 Stage 3 "Check yourself" questions in chat; owner answers are pending.
- **Earlier (2026-12-20):** steps 1 to 6 completed approved chunk plan and draft Zod schema, owner-written and reviewed schema tests, prompt rules and Gemini response schema, Gemini client and validation service, `POST /api/ai/process` route with mocked integration tests and `scripts/check-gemini.ts`. `npm test` passes 69 tests across 12 files; lint, typecheck and build pass. Stage 2 accounts and access control were merged in PR #4 (commit `1b370d9`).
- **Now (2026-12-20):** on `feature/stage-3-ai-pipeline`. Stage 3 is complete locally and verified by live smoke. Uncommitted: workflow docs, the Stage 3 plan and pending changes (including `src/app/api/ai/process/route.ts`, `scripts/check-gemini.ts` and `tests/integration/ai-process-route.test.ts`). No note-saving routes, UI features, media handling or samples yet.
- **Next action:** 🛠️ **Owner does plan step 9:** run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` (and `npm run test:e2e` if Chromium is installed), commit `feature/stage-3-ai-pipeline`, push, open the pull request, wait for CI green and merge. Also answer the 5 "Check yourself" questions in chat before any Stage 4 building starts, or explicitly waive them.
- **Why:** the mini project must run and be submitted with a public GitHub repository, README and at least three sample note sets by Friday 8 January 2027. The owner is applying for the Innoverse Junior Developer role.
- **Blocked:** Stage 4 building waits for the owner's answers to the Stage 3 "Check yourself" questions (or explicit waiver) under the learning gate. Stage 3 step 9 is the owner's PR finish. No technical blocker.

## Where things stand

- Workflow files exist: [AGENTS.md](../AGENTS.md), [CLAUDE.md](../CLAUDE.md), [CONTRIBUTING.md](../CONTRIBUTING.md), [README.md](../README.md), `.gitignore`, this file, [docs/job-brief.md](job-brief.md), [docs/job-spec.md](job-spec.md) (local only, gitignored), [docs/plans/README.md](plans/README.md), [docs/plans/build-organiser.md](plans/build-organiser.md), [docs/ai-use.md](ai-use.md), [docs/decisions/README.md](decisions/README.md), [docs/decisions/template.md](decisions/template.md), [docs/open-questions.md](open-questions.md), the nine ADRs and the gitignored [LEARNING.md](../LEARNING.md).
- Stage 0 scaffold exists: `package.json`, `package-lock.json`, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `vitest.config.mts`, `playwright.config.ts`, `.env.example`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`, `tests/unit/home.test.tsx` and `e2e/smoke.spec.ts`.
- CI workflow exists in `main`: `.github/workflows/ci.yml`, added as Stage 0b.
- Stage 1 files exist: `drizzle.config.ts`, `drizzle/0000_chilly_sleepwalker.sql`, `drizzle/meta/`, `scripts/migrate.ts`, `src/db/auth-schema.ts`, `src/db/schema.ts`, `src/db/index.ts`, `src/lib/rate-limit-config.ts`, `src/lib/rate-limit.ts`, `src/lib/rate-limit-postgres.ts`, `src/lib/data/notes.ts`, `src/lib/data/action-items.ts` and `tests/unit/rate-limit.test.ts`. The migration has been applied to Neon.
- Stage 2 files exist: `src/lib/auth.ts`, `src/lib/auth-validation.ts`, `src/lib/auth-service.ts`, `src/lib/auth-route-rate-limit.ts`, `src/lib/rate-limit-service.ts`, `src/lib/request-ip.ts`, `src/lib/session.ts`, `src/proxy.ts`, `src/app/api/auth/[...all]/route.ts`, `src/app/login/actions.ts`, `src/app/login/LoginForm.tsx`, `src/app/login/page.tsx`, `src/app/app/layout.tsx`, `src/app/app/page.tsx`, `src/app/demo/page.tsx`, `e2e/auth-ui.spec.ts` and auth unit/integration tests.
- Stage 3 progress: chunk plan in [docs/plans/stage-3-ai-pipeline.md](plans/stage-3-ai-pipeline.md) approved 2026-12-20, status In progress, steps 1 to 8 done and owner step 9 pull request next. `src/lib/ai/` holds the Zod draft schema, prompt rules, Gemini client and validation service; `src/app/api/ai/process/route.ts` is the text processing route with rate limits and error mapping; `scripts/check-gemini.ts` passed live smoke with real `gemini-3.5-flash-lite` on 2026-12-20. Unit and integration tests cover all of it without real keys.
- Workflow gate active: a new stage's building waits until previous "Check yourself" questions and practice tasks in `LEARNING.md` are done or explicitly waived. Each chunk or stage gets its own Qonda-style plan with numbered steps and 🛠️ owner steps; the build waits at 🛠️ steps, and AI implements other steps in order after plan approval. The gate items from Stages 0, 0b, 1 and 2 were explicitly waived by the owner on 2026-12-20 to move to Stage 3 and remain recorded for after submission.
- Approved build plan: [docs/plans/build-organiser.md](plans/build-organiser.md), approved 2026-12-20, in progress. Stages 0, 0b, 1 and 2 are complete and accepted; Stage 3 is complete locally with live smoke passed and waits at owner plan step 9 (pull request) plus "Check yourself" answers before Stage 4.
- Public AI use log: [docs/ai-use.md](ai-use.md). It records tools, AI contribution, owner decisions and corrections, and checks at each stage. The owner's private learning guide stays gitignored.
- Decisions recorded:
  - [ADR-0001](decisions/0001-choose-stack.md): Next.js with TypeScript and React, full-stack web app, browser UI, live link first.
  - [ADR-0002](decisions/0002-choose-ai-provider.md): Google Gemini API via Google AI Studio, Flash-class model on the free tier. Superseded by ADR-0005 for the privacy wording.
  - [ADR-0003](decisions/0003-choose-storage.md): Neon Postgres on the free plan, accessed only from server-side code, automatic wake after idle.
  - [ADR-0004](decisions/0004-choose-hosting.md): Vercel Hobby live link first, tested local steps in the README.
  - [ADR-0005](decisions/0005-revise-note-privacy.md): non-sensitive notes only on the Gemini free tier, warning screen retained, no personal or confidential information.
  - [ADR-0006](decisions/0006-choose-accounts-and-demo.md): username and passcode accounts with per-user data isolation, session-only demo mode in browser `sessionStorage`, and rate limiting for auth and AI routes.
  - [ADR-0007](decisions/0007-choose-features-and-inputs.md): photo and audio input including microphone recording, editable confirmation before saving media-derived notes, extracted text only, full organising feature set and mobile-first responsive UI.
  - [ADR-0008](decisions/0008-choose-sample-note-sets.md): three fictional non-sensitive sample sets covering text, photo and audio, with a sample README.
  - [ADR-0009](decisions/0009-choose-ai-validation-and-testing.md): validation, failure handling and testing approach, including `samples/evaluation.md` for live sample results and the real AI mistake example.
- Open questions: none. All Q1 to Q8 are resolved.
- The Stage 0 scaffold, Stage 1 schema/migration/rate limiter, Stage 2 accounts/login shell and Stage 3 draft AI pipeline (schema, prompt, Gemini client, service, process route and smoke script) exist. Live smoke passed on 2026-12-20. No note-saving routes, UI features, sample files or deployment configuration yet.
- The owner set aside the 6 to 8 hour estimate as a planning limit so accounts, demo mode, rate limiting and the extra inputs and features can be built properly.
- GitHub public repository: https://github.com/Furnx/innoverse-ai-organiser. `main` includes PR #1 to PR #4 (Stage 1 and Stage 2). Current branch is `feature/stage-3-ai-pipeline` with uncommitted workflow docs, the Stage 3 plan and the draft schema. The owner runs all Git operations.
- The owner confirmed availability to work on site in Johannesburg full time from 1 February 2027 for the Innoverse 12-month fixed-term contract.

## Application target

- Role: Junior Developer at Tech Hub Innoverse (Pty) Ltd (The Innoverse).
- Contract: full-time, fixed-term, 12 months, starting 1 February 2027.
- Location: on site, Johannesburg.
- Applications close: Friday 8 January 2027.
- The application form requires a CV as PDF, a GitHub profile link, and a link to this completed mini project.
- The mini project is mandatory: applications without it are not considered.
- Requirement source: [docs/job-brief.md](job-brief.md).

## Deliverables checklist

- [x] Answer open questions and record decisions as ADRs
- [x] Approve the first build plan in docs/plans
- [ ] Build a working app: messy note input returns a short summary and action items with an owner and due date where the text provides them
- [ ] Store action items in one place across notes and show what is due, done and important
- [ ] Add username and passcode accounts with per-user data isolation, session-only demo mode and rate limiting
- [ ] Add photo and voice input modes with extraction confirmation before saving
- [ ] Add organising features: priority suggestion, project tags, Today plan, search and source links, Ask your notes, calendar export and progress view
- [ ] Add at least three sample note sets to the repository (one fictional text meeting note, one handwritten weekly plan photo, one side-project voice memo with transcript)
- [ ] Add tests or other checks for core behaviour, AI output handling, ownership isolation and rate limits
- [x] Add CI workflow and pass checks on GitHub Actions
- [ ] Maintain the public AI use log in docs/ai-use.md at each stage
- [ ] Write README sections: how to run it, decisions and why, how AI was used, one place AI got it wrong and what was done, improvements with more time
- [ ] Confirm `.gitignore` and secret handling protect API keys and auth secrets; include `.env.example` with placeholders only
- [ ] Publish the public GitHub repository and verify the app runs from the documented steps or a live link
- [ ] Submit the Google Form with CV PDF, GitHub profile link and project link before 8 January 2027

## Decisions so far

- [ADR-0001: Choose the app stack and interface](decisions/0001-choose-stack.md): Next.js with TypeScript and React, full-stack web app, browser web UI, live link first.
- [ADR-0002: Choose the AI provider and model](decisions/0002-choose-ai-provider.md): Google Gemini API via Google AI Studio, Flash-class model on the free tier; superseded by ADR-0005 for privacy wording.
- [ADR-0003: Choose the storage](decisions/0003-choose-storage.md): Neon Postgres, server-side access, automatic wake after idle.
- [ADR-0004: Choose the hosting](decisions/0004-choose-hosting.md): Vercel Hobby live link first, local run steps documented in the README.
- [ADR-0005: Revise note privacy to non-sensitive notes only](decisions/0005-revise-note-privacy.md): non-sensitive notes only on the free tier, clear warning screen, no personal or confidential information.
- [ADR-0006: Choose accounts, demo mode and rate limiting](decisions/0006-choose-accounts-and-demo.md): username and passcode accounts with per-user data isolation, session-only demo mode, persistent rate limits.
- [ADR-0007: Choose organising features and input modes](decisions/0007-choose-features-and-inputs.md): text, photo and audio inputs, confirmation before saving extracted media, extracted text only, full organising feature set, simple Ask your notes, mobile-first UI.
- [ADR-0008: Choose sample note sets](decisions/0008-choose-sample-note-sets.md): one fictional text meeting note, one handwritten weekly plan photo, one side-project voice memo with reference transcript, all non-sensitive.
- [ADR-0009: Choose AI validation and testing](decisions/0009-choose-ai-validation-and-testing.md): JSON Schema and Zod validation, nullable missing fields, retry once then reject without partial saves, manual fallback for unreadable extraction, Vitest, mocked route tests, Playwright smoke suite and live sample evaluation.

## Decisions ahead

None. All open questions are resolved. Stage 3 waits at owner step 9 (pull request) and the 5 Stage 3 "Check yourself" questions in chat; [Stage 3 plan](plans/stage-3-ai-pipeline.md).
