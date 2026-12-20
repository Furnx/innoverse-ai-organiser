# Plan: Stage 3, AI validation and processing pipeline

- **Status:** In progress
- **Approved:** 2026-12-20, by the owner
- **Branch:** `feature/stage-3-ai-pipeline`
- **Related:** [ADR-0009](../decisions/0009-choose-ai-validation-and-testing.md) (AI validation and testing), [ADR-0005](../decisions/0005-revise-note-privacy.md) (non-sensitive notes), [ADR-0007](../decisions/0007-choose-features-and-inputs.md) (inputs), Stage 3 in [docs/next-steps.md](../next-steps.md)

## Goal

A pasted note can be sent to `POST /api/ai/process`. The route rate-limits the request, calls Gemini with a strict JSON schema, validates the draft with Zod, retries once with a repair prompt on invalid output, and returns a clean draft: extracted text, summary and action items with nullable owner and due date, priority, reason and tag. No note or action item rows are saved yet. Tests need no API keys.

**Not in this stage:** saving notes, review UI, media inputs, Ask your notes, calendar export and live sample evaluation. Those come in Stages 4, 6, 7 and 8.

## Decisions confirmed with the plan

- **D1:** pin `gemini-3.5-flash-lite` as the default `GEMINI_MODEL_ID`, since the owner's AI Studio limits showed 15 RPM, 250K TPM and 500 RPD. It stays configurable by environment variable.
- **D2:** draft limits: summary max 1000 characters; up to 20 action items; description 1 to 500 characters; nullable owner, priority reason and project tag up to 100 characters each; nullable extracted text up to 20,000 characters; due date `YYYY-MM-DD` and must be a real calendar date.
- **D3:** pasted text only in this stage. Media multipart input is added in Stage 6.
- **D4:** API errors: invalid request body 400; rate limit 429 with `Retry-After`; invalid AI output after one repair retry 502; transport or provider failure 503. The route never writes notes or action items.

## Design

- **Input:** JSON `{ "text": "..." }`, trimmed, non-empty and size-limited.
- **Access:** signed-in accounts use the account processing rate limit; no-session requests use the stricter demo IP limit. All calls count against the global daily AI budget.
- **Draft contract:** extracted text, summary and action items. Each item has description, nullable owner, nullable due date, priority (`high`, `medium`, `low`), nullable priority reason and nullable project tag.
- **Prompt rules:** pass today's date as the reference date; never invent an owner or due date; resolve unambiguous relative dates against today's date and return `null` when ambiguous; allow empty action items; suggest priority with a short reason.
- **Failure handling:** parse JSON with Zod; on validation failure send one repair retry with the validation error; if still invalid, reject and save nothing. Transport or quota errors return a clear error.
- **No writes:** this stage does not write to `notes` or `action_items`. Rate limit counters still update in `rate_limits`.
- **Testing:** automated tests mock Gemini, auth and rate limiting; no real API keys needed.

## Files

**Added:**

| Path | Purpose |
|---|---|
| `src/lib/ai/schema.ts` | Zod draft schema and inferred TypeScript types: trimming, null normalisation, limits and real-date check |
| `src/lib/ai/prompt.ts` | System prompt, reference date injection and Gemini response schema |
| `src/lib/ai/gemini.ts` | Google Gen AI SDK wrapper using structured JSON output |
| `src/lib/ai/service.ts` | Validate, repair retry once, or throw typed failures |
| `src/app/api/ai/process/route.ts` | Text processing route with account and demo rate limits, no note writes |
| `scripts/check-gemini.ts` | Manual smoke script the owner runs once with a real key |
| `tests/unit/ai-schema.test.ts` | Owner-written schema tests (plan step 3) |
| `tests/unit/ai-prompt.test.ts` | Prompt rule tests |
| `tests/unit/ai-gemini.test.ts` | Gemini client tests: model default and env override, structured JSON request config, empty response and missing API key |
| `tests/unit/ai-service.test.ts` | Mocked service tests: valid, extra fields, malformed and wrapped JSON, impossible date, blank description, missing summary, retry success, retry failure, transport failure |
| `tests/integration/ai-process-route.test.ts` | Mocked route tests: success, invalid body 400, rate limit 429, invalid AI 502, no note writes |

**Changed:** `docs/plans/build-organiser.md` (tick steps), `docs/next-steps.md`, `docs/ai-use.md`, `LEARNING.md`. No database migration changes expected.

## Steps

🛠️ marks a step the owner does, with the AI guiding and then reviewing. The work waits at a 🛠️ step until the owner has done it. An AI assistant does not do it for them unless the owner asks, and then the step records that. Other steps are done by the AI in order once the plan is approved.

1. [x] Owner approves this plan (2026-12-20); plan saved in `docs/plans/stage-3-ai-pipeline.md`.
2. [x] Draft schema and types in `src/lib/ai/schema.ts`.
3. [x] 🛠️ **Owner writes `tests/unit/ai-schema.test.ts`:** valid draft, missing owner and date as `null`, trimming, empty action items allowed, blank description rejected, wrong types rejected, impossible date rejected, limits enforced. The AI provides the test list, reviews the owner's code like a pull request, and fixes the schema if the tests find gaps. Owner tests pass (8 tests, 33 overall); two review cleanups were fixed and lint is clean; no schema gaps found.
4. [x] Prompt rules and Gemini response schema in `src/lib/ai/prompt.ts`, with tests for the injected date and the no-invented-owner/date instructions.
5. [x] Gemini client and service in `src/lib/ai/gemini.ts` and `src/lib/ai/service.ts`: structured JSON, Zod validation, one repair retry, typed failures and mocked tests. Verified with `npm test` (56 tests across 11 files), `npm run lint` and `npm run typecheck`; no API key or database change needed.
6. [x] `POST /api/ai/process` text route in `src/app/api/ai/process/route.ts` with account and demo rate limits, global daily budget, error mapping and integration tests in `tests/integration/ai-process-route.test.ts`; added the manual smoke script `scripts/check-gemini.ts`. Verified with `npm run typecheck`, `npm run lint`, `npm test` (69 tests across 12 files) and `npm run build`; no API key or database write needed.
7. [x] 🛠️ **Owner runs the live smoke check:** confirmed the model ID `gemini-3.5-flash-lite` in AI Studio, added the real `GEMINI_API_KEY` to `.env.local`, ran `npx tsx scripts/check-gemini.ts` and reported the draft. The draft passed validation: `extractedText: null`, a summary and two action items (Sam, 2026-12-25, medium; the team, 2026-12-21, high), with relative dates resolved from the 2026-12-20 reference date. No fix needed.
8. [x] Updated docs, ticked the plan, updated `LEARNING.md` with code tours, concepts and lessons, and asked 2 to 5 "Check yourself" questions in chat. Answers were reviewed on 2026-12-20: Q3 and Q4 correct, Q1, Q2 and Q5 partly right with non-blocking follow-ups recorded; Stage 4 gate cleared.
9. [ ] 🛠️ **Owner finishes the pull request:** run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` (done; also `npm run test:e2e` passed 4 Playwright tests), commit, push, open the pull request, wait for CI green and merge. Committed and pushed as `764295c`; pull request and merge pending.

## Verification

- `npm test`, lint, typecheck and build pass with no real API key.
- Owner's schema tests and the mocked service and route tests pass.
- Live smoke output returns a valid structured draft, or shows the exact failure to fix.
- Route tests confirm no note or action item rows are written in this stage.

## Risks

- Gemini may invent a plausible owner or date even when schema-valid. Prompt rules, later user review and live sample evaluation remain the safeguards.
- Exact model ID and SDK response schema support must be confirmed in the live smoke step.
- A repair retry uses extra quota and runs only after a validation failure.
