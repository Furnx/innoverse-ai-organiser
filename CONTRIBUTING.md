# Contributing to the Innoverse AI Organiser

How work gets from an idea to `main`. The [README](README.md) will cover setting up and running the app once the stack is chosen. [docs/next-steps.md](docs/next-steps.md) shows what is being worked on.

## Before Git is initialised

This folder is not yet a Git repository. The owner will decide when to initialise it, create the public GitHub repository and make the first commit. Do not run `git init`, commit or push without the owner asking.

The [.gitignore](.gitignore) is already in place so `LEARNING.md` and local secrets are protected when Git is initialised.

## The workflow once the repository is on GitHub

Every change reaches `main` through a pull request. Nothing is committed to `main` directly.

1. **Start from the latest `main`:** `git switch main`, then `git pull`.
2. **Create a branch:** `git switch -c <type>/<short-name>`. Use `feature/` for new behaviour, `fix/` for bug fixes, `chore/` for tooling and setup, and `docs/` for documentation only.
3. **Make the change, with tests where relevant.** Keep each branch to one piece of work. If it has a plan in [docs/plans/](docs/plans/README.md), follow it and tick off each step as you finish it.
4. **Update the status:** the "Resume here" box in [docs/next-steps.md](docs/next-steps.md), the plan checklist, and [LEARNING.md](LEARNING.md) go in the same pull request, never a later one.
5. **Run the stack-specific checks locally** once they are defined after the stack decision.
6. **Push and open a pull request:** describe what changed, why, and how it was tested.
7. **Wait for CI and review.** Fix anything raised by pushing more commits to the same branch. Never merge while checks are failing.
8. **Merge and delete the branch.** Delete local merged branches so any branch still listed is unfinished work.

## Picking the work back up, with or without an AI

The repository holds everything needed to continue. Nothing depends on chat history.

1. **Check for unfinished work:** `git branch`. Any branch other than `main` is unfinished work, so switch to it. Its "Resume here" box is the newest. With no other branch, switch to `main` and pull.
2. **Read the "Resume here" box** at the top of [docs/next-steps.md](docs/next-steps.md). It says what was done last and what is next.
3. **Open the plan.** If a plan in [docs/plans/](docs/plans/README.md) is in progress, continue from its first unticked step. If the next piece of work has no plan yet, write one from the template there and get it approved before building.
4. **For the why:** the [ADRs](docs/decisions/README.md) explain every significant decision, and [docs/job-brief.md](docs/job-brief.md) holds the requirements.
5. **Check your learning guide:** read [LEARNING.md](LEARNING.md), its maintenance note, "📍 Your open items", "To revisit" and the latest lessons log.
6. **Then follow the workflow above:** branch, change, update status, check, pull request.

**Stopping partway?** Update the "Resume here" box, then commit and push the branch even if the work is unfinished. The work and its status are then on GitHub, not only on this computer.

**With an AI tool:** most AI coding tools read [AGENTS.md](AGENTS.md) automatically. If yours does not, start with: "Read AGENTS.md, docs/next-steps.md and LEARNING.md, including the maintenance note, then tell me where things stand."

## Checks to run before pushing

Checks will be added after the stack ADR and first build plan. The final repository should document how to run the app, how to run its tests, and how the chosen checks map to the Innoverse submission requirements.

## Conventions

- **Decisions:** significant decisions, including every technology choice, are recorded as ADRs in [docs/decisions/](docs/decisions/README.md) before code depends on them.
- **Plans:** approved plans live in [docs/plans/](docs/plans/README.md) with checklists.
- **Open questions:** unanswered questions live in [docs/open-questions.md](docs/open-questions.md) with permanent IDs.
- **Secrets:** API keys, tokens, passwords and private keys never go in the repository. `.env` files are ignored, and `.env.example` must contain no real values.
- **Learning guide:** `LEARNING.md` is gitignored and never committed.
- **Writing:** no em dashes. Use commas, colons, semicolons or separate sentences instead.
