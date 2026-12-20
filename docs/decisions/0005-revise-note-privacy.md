# ADR-0005: Revise note privacy to non-sensitive notes only

- **Status:** Accepted
- **Date:** 2026-12-18
- **Deciders:** Project owner
- **Related:** Q2, Q7 and Q8 in [open questions](../open-questions.md), [ADR-0002](0002-choose-ai-provider.md), [ADR-0006](0006-choose-accounts-and-demo.md)

## Context

ADR-0002 chose Google Gemini API through Google AI Studio on the free tier and restricted the app to synthetic and demo notes only, because on Google's Unpaid Services Google uses submitted content and responses to improve and develop its products and services, and human reviewers may read, annotate and process input and output. Google's terms say not to submit sensitive, confidential or personal information to the unpaid services. The owner has since clarified that the demo will use anonymised real notes or harmless real notes with no personal or confidential details, as well as realistic fictional notes, and wants a warning screen shown to users. Accounts and demo mode from ADR-0006 do not change how Google processes note text on the free tier. Accepted ADRs are not rewritten, so this ADR replaces the previous privacy stance while keeping the provider choice.

## Options considered

### Option 1: Keep the synthetic-only stance from ADR-0002

- Pros: simplest, safest wording; removes any ambiguity about real notes.
- Cons: more restrictive than the owner wants; would prevent realistic sample note sets and testing with harmless real notes.

### Option 2: Allow non-sensitive notes only on the free tier, with a clear warning (chosen)

- Pros: lets the owner and demo users paste realistic fictional, anonymised real or harmless real notes; no extra cost; keeps users aware of free-tier data handling through a warning screen and README disclosure.
- Cons: relies on users to judge what is non-sensitive and to strip details; someone could still paste sensitive text despite the warning; not suitable for personal, confidential or sensitive information.

### Option 3: Move to a paid Gemini tier or a privacy-focused provider

- Pros: paid Gemini terms state content is not used to improve products, with limited logging for abuse and security; a privacy-focused or local model could increase trust further.
- Cons: adds billing or a new provider integration, cost and operational work; not needed for a demo that contains no sensitive information; would require a new provider ADR.

## Decision

Keep Google Gemini API through Google AI Studio, Flash-class model on the free tier, as chosen in ADR-0002. Replace the "synthetic and demo notes only" stance with **non-sensitive notes only**:

- Allowed: realistic fictional notes, anonymised real notes, and harmless real notes that contain no personal, confidential or sensitive information.
- Required from users and sample authors: strip names, company names, contact details and any identifying details before pasting or saving notes.
- Required from the app: a clear warning screen near the note input and on demo entry telling users not to submit sensitive, confidential or personal information, explaining that notes go to the Gemini free tier, and the README will disclose the free-tier data handling.
- Q7 sample note sets must be non-sensitive and free of personal or confidential information.
- Sensitive, personal or confidential information is not allowed on the current free-tier setup. Supporting it later requires a new ADR choosing a paid tier or privacy-focused provider along with appropriate access controls.

All other decisions from ADR-0002 stay: server-side `GEMINI_API_KEY` in environment variables only, never in client code or `NEXT_PUBLIC_` variables, no logging of notes or keys, structured JSON output from Gemini, and Zod validation plus missing-field rules under Q8.

## Consequences

- Easier: realistic sample notes and demos are allowed, matching the owner's intent without changing cost or provider.
- New work: every input area and demo entry needs the non-sensitive warning; README needs an honest privacy section; sample notes under Q7 need a manual check for names, companies and contact details.
- Risks: the policy depends on user compliance and clear warnings; accounts isolate users from each other but do not make Gemini free-tier content private from Google; if the project later handles real sensitive data, the provider and privacy model must change through a new ADR.
