# ADR-0009: Choose AI validation and testing

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Project owner
- **Related:** Q8 in [open questions](../open-questions.md), [ADR-0006](0006-choose-accounts-and-demo.md), [ADR-0007](0007-choose-features-and-inputs.md), [ADR-0008](0008-choose-sample-note-sets.md)

## Context

The app uses Gemini to turn messy text, photos and audio into summaries, action items, suggested priorities and project tags. The assessment looks at how difficult cases are handled, such as notes with no clear owner or date, and whether AI output was checked ([job brief](../job-brief.md)). The README must include a real example of where AI got it wrong and what was done. Gemini output can be malformed, miss fields, invent dates or misread media, and live API calls are non-deterministic and limited by the free tier. The owner agreed to layered testing, one repair retry then rejection with nothing partial saved, relative dates resolved against today's date with ambiguity returning `null`, and a manual fallback when text cannot be extracted from media.

## Options considered

### Output validation

1. **Parse free text with regex:** brittle and hard to test; rejected.
2. **Ask Gemini for structured JSON and validate it with Zod in the server route (chosen):** JSON Schema guides the model's shape, then runtime validation rejects invalid values before anything is saved.
3. **Trust the model schema without app validation:** rejected because a schema guarantees shape, not truth; an impossible date or invented value can still arrive.

### Failure handling

1. **Reject the first invalid response and ask the user to retry:** strict, but poorer experience and wastes the user's input.
2. **Retry once with a repair prompt, then reject and save nothing, with a manual fallback for unreadable media (chosen):** balances reliability and UX while never saving partial or invalid data.
3. **Silently default or guess missing or invalid fields:** rejected because it can store wrong owners, dates or action items.

### Testing approach

1. **Manual testing only:** required live checks still happen, but there is no regression protection; rejected.
2. **Layered automated and manual testing (chosen):** Vitest unit tests, mocked route tests, mocked AI fixtures, a small Playwright smoke suite, plus manual live sample evaluation.
3. **Call real Gemini in every automated test:** rejected because it is flaky, consumes free quota and would need secrets in CI.

## Decision

### AI output contract and validation

Gemini returns structured JSON shaped by a schema and is validated in the server route with Zod before saving:

- `summary`: short text with a length limit.
- `extracted_text`: nullable string used for media confirmation, not required for pasted text.
- `action_items`: array (empty allowed) of items with:
  - `description`: non-empty after trimming, length limit;
  - `owner`: nullable string, `null` unless the text clearly names a person or role;
  - `due_date`: nullable ISO date `YYYY-MM-DD`, `null` unless the text gives a date or an unambiguous relative date;
  - `priority`: `high`, `medium`, or `low`, with a short `priority_reason` shown as a suggestion the user can override;
  - `project_tag`: nullable string.

Rules:

- Never invent an owner or due date. Missing values stay `null`, which is valid, not a failure.
- Resolve relative dates against today's date supplied to the model; if ambiguous, return `null`.
- Reject empty descriptions, wrong types, empty action items that contain blank text and impossible calendar dates such as 2026-02-30.
- Normalise whitespace and length limits.

### Failure handling

- **Invalid or malformed AI output:** send one repair retry to Gemini with the validation error; if it still fails, return a clear error, save nothing, and allow the user to try again. Never save partial or invalid output.
- **Extraction failure from media:** if a photo or audio clip yields no usable text after processing and retry, save nothing automatically and open the editable confirmation screen with an empty or editable text field so the user can type or paste the text manually, then continue through the same validation, or cancel and upload a clearer file.
- **Transport, quota or network errors:** show a clear error with a retry action; do not save partial output.
- **Manual entry never bypasses validation:** manually entered text goes through the same summary, action item and date checks before saving.

### Testing layers

- **Vitest unit tests:** Zod schema cases (nullable owner and due date accepted, blank description rejected, wrong types rejected, impossible dates rejected, extra whitespace trimmed), priority and sorting rules, `.ics` export generation, rate-limit window logic.
- **Mocked route tests:** auth required, account A cannot read or edit account B notes or action items, invalid AI output returns an error and writes nothing, rate limit returns 429 with retry information, demo mode writes nothing to Neon, media type and size limits enforced.
- **Mocked AI fixtures:** malformed JSON, prose around JSON, missing fields, extra fields, empty action items, impossible date, missing owner and missing date.
- **Playwright smoke tests:** small reliable browser suite for sign-up/login, creating a note and editing an action item, demo data clearing when the tab closes, and a mobile viewport check. AI calls are deterministic in tests through mocks or seeded fixtures.
- **Live sample evaluation:** run the three sample sets from ADR-0008 against real Gemini manually or through a small script using `.env.local`, compare results with expected owners, dates and items, and record expected versus actual results plus at least one real AI mistake and the fix in `samples/evaluation.md`. Automated tests do not call real Gemini or require real API keys, and no keys are printed or committed.

## Consequences

- Easier: predictable output shape; invalid data cannot reach Neon; missing fields handled honestly; reproducible automated tests; a documented live evaluation and honest README story.
- New work: shared Zod schemas, repair retry prompt, manual fallback UI, test fixtures, Vitest and Playwright configuration, mocked dependencies, sample evaluation record and README updates.
- Risks: retries occasionally use extra quota; a schema cannot catch every hallucination, so user confirmation, live evaluation and the real mistake record remain important; tests must be updated when schema or prompts change; live evaluation remains a manual pre-submission step because real model output varies.
