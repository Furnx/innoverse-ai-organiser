# Innoverse AI Organiser

This repository is the mini project for the Tech Hub Innoverse Junior Developer application.

Current status: early build. All decisions are recorded in [docs/decisions/](docs/decisions/README.md), all open questions are resolved, and the staged build plan is approved in [docs/plans/build-organiser.md](docs/plans/build-organiser.md). [docs/ai-use.md](docs/ai-use.md) records how AI is being used. Stages 0 to 2 are merged: scaffold, CI, Neon schema and applied migration, data helpers, rate limiter, username accounts, login UI and protected app shell. Stage 3 AI validation and processing pipeline is complete locally and pushed in [its chunk plan](docs/plans/stage-3-ai-pipeline.md): schema, prompt rules, Gemini client, service, `POST /api/ai/process` route, mocked tests, live smoke and 4 Playwright tests pass; the pull request and merge are next.

## What it will do

The [job brief](docs/job-brief.md) is the source of truth. At minimum the app will:

- take messy notes, such as meeting notes or a voice-note transcript, and return a short summary and a list of action items with an owner and due date where the text provides them;
- keep action items in one place across all notes so the owner can see what is due, what is done and what matters most;
- let each person sign up with a username and passcode so their notes and action items persist privately in their own account;
- offer a demo button that needs no account, keeps demo notes only for the browser tab session and clearly says they disappear when the tab closes;
- accept pasted text, photos of notes, uploaded audio files and in-browser voice recordings, showing media-derived extraction for review and editing before saving;
- suggest priorities and project tags, and provide a Today plan, search and filters, source-note links, simple Ask your notes answers with citations, calendar export and a progress view;
- work on a phone first and remain usable on a desktop browser.

## Privacy note

The app uses the Google Gemini API free tier, so notes, photos and audio must be non-sensitive. Do not paste or upload personal, confidential or sensitive information. Names, company names and contact details should be removed before notes are submitted. A warning screen is shown in the app, and this README will document AI data handling. Only extracted text, summaries and action items are stored in this version; raw photos and audio are not stored. See [ADR-0005](docs/decisions/0005-revise-note-privacy.md), [ADR-0006](docs/decisions/0006-choose-accounts-and-demo.md) and [ADR-0007](docs/decisions/0007-choose-features-and-inputs.md).

## How to run it

The app uses Node.js 22 and npm.

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in local values. Real values never go in the repository. Database migrations need the Neon pooled `DATABASE_URL` and direct `DATABASE_URL_UNPOOLED` strings. Generate a real `BETTER_AUTH_SECRET` with `npx auth@latest secret` and set `BETTER_AUTH_URL` to the app URL, for example `http://localhost:3000` locally.
3. Run `npm run db:migrate` to apply migrations to Neon. Run `npm run db:generate` after changing the Drizzle schema.
4. `npm run dev` and open http://localhost:3000.

Checks:

- `npm run lint`
- `npm run typecheck`
- `npm test`
- `npm run test:e2e` (run `npx playwright install chromium` once first)
- `npm run build`

GitHub Actions runs these checks on pushes to `main` and on pull requests via `.github/workflows/ci.yml`. App features are added in later stages. Setup commands will be updated as database, auth, AI and deployment steps land.

## Decisions made and why

Significant decisions are recorded as ADRs in [docs/decisions/](docs/decisions/README.md). Recorded so far:

- [ADR-0001: stack and interface](docs/decisions/0001-choose-stack.md)
- [ADR-0002: AI provider and model](docs/decisions/0002-choose-ai-provider.md), privacy wording superseded by [ADR-0005](docs/decisions/0005-revise-note-privacy.md)
- [ADR-0003: storage](docs/decisions/0003-choose-storage.md)
- [ADR-0004: hosting](docs/decisions/0004-choose-hosting.md)
- [ADR-0005: note privacy](docs/decisions/0005-revise-note-privacy.md)
- [ADR-0006: accounts, demo mode and rate limiting](docs/decisions/0006-choose-accounts-and-demo.md)
- [ADR-0007: organising features and input modes](docs/decisions/0007-choose-features-and-inputs.md)
- [ADR-0008: sample note sets](docs/decisions/0008-choose-sample-note-sets.md)
- [ADR-0009: AI validation and testing](docs/decisions/0009-choose-ai-validation-and-testing.md)

## How AI was used to build it

To be completed during the build. The running public log is [docs/ai-use.md](docs/ai-use.md). Be specific and honest about where AI tools helped and where their output needed checking.

## One place the AI got it wrong and what was done

To be completed during the build from the real mistake recorded in `samples/evaluation.md`. Record the real example, how it was noticed and what changed.

## What would be improved with more time

To be completed before submission.

## Sample notes

At least three different sets of notes must be added to the repository and linked here before submission. The planned sets under [ADR-0008](docs/decisions/0008-choose-sample-note-sets.md) are:

- fictional Project Bluebird meeting notes as pasted text;
- a photo of a fictional handwritten weekly plan;
- a short fictional side-project voice memo plus a reference transcript.

The files will be added during the build. All names, companies and scenarios are invented, with no personal, client or confidential information. `samples/evaluation.md` will record expected versus actual AI results for these samples and the real AI mistake used in this README.

## Project workflow

- [AGENTS.md](AGENTS.md): instructions for AI assistants working here
- [docs/next-steps.md](docs/next-steps.md): current status and next actions
- [docs/plans/](docs/plans/README.md): approved plans with checklists
- [docs/plans/build-organiser.md](docs/plans/build-organiser.md): approved build plan
- [docs/ai-use.md](docs/ai-use.md): public log of AI tools, contributions, corrections and checks
- [docs/decisions/](docs/decisions/README.md): architecture decision records
- [docs/open-questions.md](docs/open-questions.md): open questions with permanent IDs
- [CONTRIBUTING.md](CONTRIBUTING.md): branch, change and handover workflow

## Application deadline

The Innoverse application closes on Friday 8 January 2027. Submission requires a CV PDF, a GitHub profile link and a link to this completed public GitHub repository with its README.
