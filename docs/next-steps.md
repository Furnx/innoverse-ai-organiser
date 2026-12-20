# Next steps

Where the project stands and what comes next. Start here when picking the work back up, whether you are the owner, a collaborator or an AI assistant. Keep this file current as work happens; [AGENTS.md](../AGENTS.md) explains when to update it.

Last updated: 2026-12-20.

## Resume here

- **Last done (2026-12-20):** Saved and approved the first staged build plan in [docs/plans/build-organiser.md](plans/build-organiser.md) (Stages 0 to 9) and added the public AI use log at [docs/ai-use.md](ai-use.md). No app code has been written.
- **Earlier (2026-12-19):** Recorded [ADR-0009](decisions/0009-choose-ai-validation-and-testing.md) and [ADR-0008](decisions/0008-choose-sample-note-sets.md), resolving the final open questions Q7 and Q8.
- **Now (2026-12-20):** Pre-build with an approved plan and a Git repository initialised. All Q1 to Q8 decisions are recorded. Stage 0 is not started.
- **Next action:** Owner renames the branch to `main`, makes the initial commit and creates a feature branch. Then start Stage 0 scaffold and tooling in the approved plan and work through the plan checkboxes stage by stage. Update `docs/ai-use.md` at each stage.
- **Why:** The mini project must run and be submitted with a public GitHub repository, README and at least three sample note sets by Friday 8 January 2027. The owner is applying for the Innoverse Junior Developer role.
- **Blocked:** Nothing technical. Waiting for the owner's initial commit and feature branch, then Stage 0 can start.

## Where things stand

- Workflow files exist: [AGENTS.md](../AGENTS.md), [CLAUDE.md](../CLAUDE.md), [CONTRIBUTING.md](../CONTRIBUTING.md), [README.md](../README.md), `.gitignore`, this file, [docs/job-brief.md](job-brief.md), [docs/job-spec.md](job-spec.md) (local only, gitignored), [docs/plans/README.md](plans/README.md), [docs/plans/build-organiser.md](plans/build-organiser.md), [docs/ai-use.md](ai-use.md), [docs/decisions/README.md](decisions/README.md), [docs/decisions/template.md](decisions/template.md), [docs/open-questions.md](open-questions.md), the nine ADRs and the gitignored [LEARNING.md](../LEARNING.md).
- Approved build plan: [docs/plans/build-organiser.md](plans/build-organiser.md), approved 2026-12-20. It stages scaffold, data layer, accounts, AI validation, core notes flow, demo mode, media inputs, organising features, samples and evaluation, then hardening and deployment.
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
- No app code, tests, dependency files, schema, sample files or deployment configuration exist yet.
- The owner set aside the 6 to 8 hour estimate as a planning limit so accounts, demo mode, rate limiting and the extra inputs and features can be built properly.
- The owner initialised a Git repository on 2026-12-20 (current branch `master`). No commits exist yet. The owner will rename it to `main`, make the initial commit and create a feature branch; the public GitHub repository is not created yet. `.gitignore` excludes `LEARNING.md`, `docs/job-spec.md` and local secrets.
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

None. All open questions are resolved and the build plan is approved. Start at Stage 0 in [docs/plans/build-organiser.md](plans/build-organiser.md).
