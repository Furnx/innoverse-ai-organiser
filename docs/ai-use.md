# How AI was used to build this project

This is the public running log of AI tools used while building the Innoverse AI Organiser, what AI contributed, what the project owner decided or corrected, and how outputs were checked. It supports the README section "How AI was used to build it".

The owner's private learning guide stays out of this repository. No secrets, API keys, real personal notes or raw chat transcripts go here.

## How this log is kept

- Add one entry per work stage or meaningful chunk, newest first.
- Include: date, task, tool and model, AI contribution, owner decisions or edits, checks and evidence, and any AI mistakes caught.
- Keep it factual and honest, including rejected AI suggestions and places where the owner corrected the AI.

## Entries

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
