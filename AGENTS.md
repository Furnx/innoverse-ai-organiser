# Innoverse AI Organiser: notes for AI assistants

These instructions are for any AI coding assistant working in this repository, whatever the tool or model. `CLAUDE.md` only points here.

This repository is for the Tech Hub Innoverse Junior Developer application mini project: a small AI-powered organiser that turns messy notes into summaries and action items, and keeps action items in one place across notes. The application closes on Friday 8 January 2027. The [job brief](docs/job-brief.md) is the source of truth for requirements. The full extracted job specification text is in [docs/job-spec.md](docs/job-spec.md), which is local only and ignored by Git.

Current state: Stages 0, 0b, 1 and 2 are complete and merged on `main` (PR #1 to #4): Next.js scaffold, CI, Neon schema and applied migration, ownership-scoped data helpers, persistent rate limiter, Better Auth username accounts, login UI, protected app shell and auth tests. The owner accepted Stage 2 on 2026-12-20 and waived all open learning items to unblock Stage 3. Workflow docs enforce the learning gate, chunk plans with numbered steps and 🛠️ owner steps, and small-step code rules. Stage 3 AI validation and processing pipeline is complete locally and pushed on `feature/stage-3-ai-pipeline` (commit `764295c`) with a clean working tree: schema, owner schema tests, prompt rules, Gemini client, service, `POST /api/ai/process` route, mocked tests, 4 Playwright e2e tests and live smoke with real `gemini-3.5-flash-lite` all pass. The 5 Stage 3 "Check yourself" questions were answered and reviewed on 2026-12-20, with three non-blocking follow-ups in the private learning guide. Only owner step 9 (pull request, CI green, merge) remains for Stage 3. Stage 4 starts only after that merge, with its own approved chunk plan.

## At the start of every session

1. If this folder is a Git repository, check for unfinished work: run `git branch`. Any branch other than `main` is unfinished work, and its copy of `docs/next-steps.md` is the newest. If one exists and is not checked out, tell the owner and suggest switching to it.
2. Read the **"Resume here"** box at the top of [docs/next-steps.md](docs/next-steps.md), then the rest of that file.
3. Read any plan in progress in [docs/plans/](docs/plans/README.md) and find the first unticked step.
4. Read [docs/open-questions.md](docs/open-questions.md), the [ADR index](docs/decisions/README.md) and [LEARNING.md](LEARNING.md) including its maintenance note and "📍 Your open items".
5. Briefly tell the owner where things stand and what the next action is.

The repository is the source of truth. Chat history may be lost, so anything needed to continue the work must be written in the repository.

## Keep docs/next-steps.md current

A session can end without warning, so update the file as you go rather than at the end. Update it in the same turn whenever:

- a decision is made (record the decision itself in [docs/job-brief.md](docs/job-brief.md) or an [ADR](docs/decisions/README.md); next-steps.md only summarises it and links there);
- a step of a plan starts or finishes;
- a question is put to the owner for a decision, or the owner answers one;
- new work or a new blocker appears.

Keep the **"Resume here"** box short and accurate: the last thing done with its date, the next concrete action, why, and anything blocked. Update it in the same change as the work it describes. Keep the rest of the file a snapshot of the current state, not a log. Say in your reply when you have changed the file.

If the owner says they are wrapping up, check that the file reflects everything from the session, and remind them to commit and push any branch even if the work is unfinished.

## Plans

Every approved plan is saved in [docs/plans/](docs/plans/README.md) before building starts, with a checklist of steps. Tick steps off as they are done, in the same change as the work. Someone picking up mid-way, a person or another tool, continues from the first unticked step.

## Learning guide and workflow gate

[LEARNING.md](LEARNING.md) is the owner's personal learning guide. It is gitignored: never commit it, and do not mention it in shared docs. Follow its maintenance note and update it in the same turn as any work that adds or changes code, files, tools or concepts. Say in your reply that you updated it.

This project follows the owner's learning workflow, including the gate, task rules and chunk plan convention from findIT and Qonda:

- **The gate (option B):** a new stage's or chunk's building (its first code step) does not start until the previous work's "Check yourself" questions and practice tasks are done, or the owner explicitly waives them. Planning can continue. "To revisit" never blocks. Check "📍 Your open items" in `LEARNING.md` at the start of a session, before any building.
- **Each chunk or stage gets its own plan in `docs/plans/` before building:** numbered steps; a 🛠️ marks a step the owner does, with the AI guiding and reviewing. The build waits at that step until the owner has done it, and the AI does not do it for them unless the owner explicitly asks and the step records that. Other steps are implemented by the AI in order once the owner approves the plan. `docs/next-steps.md` names the next step number and who does it.
- **Task rules:** code that ships is a plan step, not only a learning task, and this guide links to it. Practice tasks end with how to undo them, or say there is nothing to undo. When a change touches a file an open practice task depends on, update or retire that task in the same turn.
- **Small chunks:** for non-trivial work, understand and investigate first, teach the important parts, propose a step-sized plan with files, approach, trade-offs, risks and verification, then wait for explicit approval. Build one small readable piece at a time, explain important code as you go, run the checks, and ask 2 to 5 "Check yourself" questions in chat and let the owner answer first.
- **Stage boundaries:** never start the next stage automatically. Finish the current step, report what changed, and wait for the owner.
- **Plan roadmap is not permission:** `docs/plans/build-organiser.md` is the overall roadmap. Each stage still needs its own chunk plan approved before building.

## Project conventions

- Do not commit or push unless the owner explicitly asks. The owner runs Git operations.
- When this folder becomes a Git repository, work on branches and pull requests as described in [CONTRIBUTING.md](CONTRIBUTING.md). Do not create a commit on `main` unless the owner asks.
- The [job brief](docs/job-brief.md) is the source of truth for requirements. Do not silently expand the scope beyond the mini project.
- Significant decisions, including every technology choice, are recorded as ADRs in [docs/decisions/](docs/decisions/README.md) before any code depends on them. List the realistic options, including less obvious ones, and compare them on fit, learning value, job relevance and trade-offs. The owner makes the decision. Do not write a recommendation into project files as the owner's preference.
- Open questions live in [docs/open-questions.md](docs/open-questions.md), and their IDs are permanent.
- Never commit API keys, tokens, passwords or other secrets. Use environment variables and keep `.env` files out of the repository. Keep `.env.example` free of real values.
- Never use em dashes in responses, documents or code comments. Use commas, colons, semicolons or separate sentences instead.
- The mini project must run with clear local instructions or a live link. It must include at least three sample note sets in the repository, keep secrets out of the repository, and have a README covering how to run it, decisions, AI use, one place the AI got it wrong and what was done, and improvements with more time.

## Building and testing

The stack is chosen in [ADR-0001](docs/decisions/0001-choose-stack.md): Next.js with TypeScript and React. The AI provider is chosen in [ADR-0002](docs/decisions/0002-choose-ai-provider.md): Google Gemini API via AI Studio, with privacy wording revised by [ADR-0005](docs/decisions/0005-revise-note-privacy.md). Storage is [ADR-0003](docs/decisions/0003-choose-storage.md): Neon Postgres. Hosting is [ADR-0004](docs/decisions/0004-choose-hosting.md): Vercel Hobby. Accounts, demo mode and rate limiting are in [ADR-0006](docs/decisions/0006-choose-accounts-and-demo.md). Inputs and organising features are in [ADR-0007](docs/decisions/0007-choose-features-and-inputs.md). Sample note sets are in [ADR-0008](docs/decisions/0008-choose-sample-note-sets.md). AI validation and testing are in [ADR-0009](docs/decisions/0009-choose-ai-validation-and-testing.md), with Vitest unit and mocked route tests, Playwright smoke tests and manual live sample evaluation chosen. Local setup uses Node.js 22 and npm. Run `npm install`, copy `.env.example` to `.env.local` and fill local values (never commit real values), then `npm run dev` and open http://localhost:3000. Checks: `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:e2e` (after `npx playwright install chromium` once), and `npm run build`. Database and evaluation scripts: `npm run db:generate`, `npm run db:migrate`, `npm run eval:samples`. GitHub Actions runs the same lint, typecheck, unit test, build and Playwright smoke checks on pushes to `main` and pull requests through `.github/workflows/ci.yml`. Update this section and the README when commands change.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
