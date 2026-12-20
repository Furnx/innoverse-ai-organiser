# Open questions

Ambiguities and missing requirements for the Innoverse AI Organiser mini project. Each one needs an answer before or while the parts of the system it affects are designed.

Question IDs are permanent, so ADRs and discussions can refer to them, for example "resolves Q1". When a question is answered, record the answer where it belongs: in the [job brief](job-brief.md) for product requirements, or in an [ADR](decisions/README.md) for technical decisions. Then mark the question as resolved with a link to that record.

## Open

All questions are resolved.

## Resolved

### Q1. What stack and interface should the app use?

**Resolved (2026-12-18):** Next.js with TypeScript and React as a full-stack web app with a browser web UI, aiming for a live link first. See [ADR-0001](decisions/0001-choose-stack.md).

### Q2. Which AI model and provider should the app use, and how will privacy and secrets be handled?

**Resolved (2026-12-18):** Google Gemini API through Google AI Studio, Flash-class model on the free tier. The provider choice is in [ADR-0002](decisions/0002-choose-ai-provider.md); its privacy stance is superseded by [ADR-0005](decisions/0005-revise-note-privacy.md), which allows non-sensitive notes only, keeps the in-app warning and keeps the API key server-side in environment variables.

### Q3. Where should notes and action items be stored?

**Resolved (2026-12-18):** Neon Postgres on the free plan, accessed only from server-side code, with automatic wake after idle. See [ADR-0003](decisions/0003-choose-storage.md).

### Q4. Should the app be deployed with a live link, or run locally with clear instructions?

**Resolved (2026-12-18):** Vercel Hobby live link first, with tested local run instructions in the README. See [ADR-0004](decisions/0004-choose-hosting.md).

### Q5. Does the app need accounts or multiple users?

**Resolved (2026-12-18):** Username and passcode accounts with per-user data isolation, plus a no-account demo mode whose notes live only in the browser tab session. Rate limiting protects auth and AI routes. The app is for individual accounts, not teams. See [ADR-0006](decisions/0006-choose-accounts-and-demo.md).

### Q6. Which organisational features should go beyond the minimum brief?

**Resolved (2026-12-18):** Photo and audio inputs alongside pasted text, with editable extraction confirmation and extracted text stored only. All discussed organising features: priority suggestion, project tags, Today plan, note detail with source links, search and filters, simple keyword-based Ask your notes with citations, calendar export and progress view. Mobile-first responsive interface for phone and desktop. See [ADR-0007](decisions/0007-choose-features-and-inputs.md).

### Q7. Which three sample note sets should be included, and do they contain any sensitive data?

**Resolved (2026-12-19):** One fictional text sample (project meeting notes), one photo of a fictional handwritten weekly plan, and one fictional side-project voice memo with a reference transcript, all original and non-sensitive with invented names and no real company or contact details. Media files are created during the build. See [ADR-0008](decisions/0008-choose-sample-note-sets.md).

### Q8. How will the app test and check AI output, especially missing owners, missing dates and incorrect action items?

**Resolved (2026-12-19):** Structured JSON plus Zod validation, with missing owner or due date stored as `null` and relative dates resolved against today's date or `null` when ambiguous. Invalid or malformed AI output gets one repair retry, then is rejected without saving partial data. Unreadable media extraction opens manual text entry in the confirmation screen. Testing uses Vitest unit and mocked route tests, mocked AI fixtures, a small Playwright smoke suite, and manual live sample evaluation recorded with a real AI mistake in `samples/evaluation.md`. See [ADR-0009](decisions/0009-choose-ai-validation-and-testing.md).
