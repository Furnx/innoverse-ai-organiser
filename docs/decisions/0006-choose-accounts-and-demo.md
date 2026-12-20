# ADR-0006: Choose accounts, demo mode and rate limiting

- **Status:** Accepted
- **Date:** 2026-12-18
- **Deciders:** Project owner
- **Related:** Q2, Q5 and Q8 in [open questions](../open-questions.md), [ADR-0003](0003-choose-storage.md), [ADR-0004](0004-choose-hosting.md), [ADR-0005](0005-revise-note-privacy.md)

## Context

The live app is public on the internet. The owner wants each person's notes and action items visible only to that person and saved across sessions, while reviewers must be able to explore the app without signing up. Reviewers should get a demo button where saved notes disappear when the browser session ends, and that must be stated clearly to the user. The Gemini free tier quota of 500 requests per day on Flash Lite is shared by every account and demo user, so AI routes and auth routes need basic rate limiting. The owner set aside the 6 to 8 hour estimate to prioritise these features. Every mode still shows the non-sensitive warning from ADR-0005.

## Options considered

### Option 1: Single shared workspace with no accounts

- Pros: least code; no auth screens or sessions; everyone sees one demo list.
- Cons: anyone with the public link can read and edit the shared workspace; no per-user data isolation; no saved notes per person; rejected after owner feedback.

### Option 2: Single shared passcode gate

- Pros: one passcode protects the whole app; simple cookie and middleware check; no user table.
- Cons: still one shared workspace with no per-user data separation; reviewers need the passcode; putting it in the public README defeats it while keeping it private adds submission friction; rejected.

### Option 3: Username and passcode accounts, plus session-only demo mode (chosen)

- Pros: each account has private data filtered by account id; notes persist in Neon; a demo button gives reviewers zero-friction access with no account; no public passcode needed; reviewers' demo data stays in their browser tab and never touches the shared database.
- Cons: more code and security surface: auth setup, session handling, ownership checks in every route, demo-mode storage separate from database storage, and rate limiting across serverless instances.

### Option 4: Hosted auth service or email/social sign-in

- Pros: managed auth, password reset, email verification, OAuth sign-in and dashboards; less auth code to maintain.
- Cons: extra external account and configuration; email delivery or OAuth setup adds work; features such as recovery and social login are not needed for a username and passcode demo. Can be added later with a new ADR.

## Decision

Choose Option 3.

**Accounts and auth library.** Users sign up with a unique username and a passcode. Use the open-source Better Auth username and password plugin, storing users and sessions in the same Neon Postgres database. Passcodes are hashed by the auth library, never stored in plain text. Sessions use a signed `HttpOnly`, `Secure`, `SameSite` cookie. Login, sign-up and logout endpoints are handled by the auth library and Next.js server routes. There is no email verification, password reset, social login, roles or team support in this version; a forgotten passcode cannot be recovered and sign-up must say so. Exact Better Auth version and setup are pinned in the first build plan.

**Per-user data isolation.** Notes and action items each have a `user_id` foreign key to the account. Every server route derives the user id from the verified session cookie and never trusts a user id sent by the browser. Every read, update and delete query filters by that user id. Tests must cover account A trying to read or change account B's notes and action items.

**Demo mode.** The login screen has a button to enter a no-account demo. Demo notes and action items live only in browser `sessionStorage`, so they survive reloads in the same tab and disappear when the tab or window is closed. No demo rows are written to Neon. A persistent on-screen banner and an entry notice state clearly: demo mode keeps nothing after the tab closes, data is not saved to an account, and sensitive information must not be entered. The demo still calls the Next.js server route for Gemini extraction, so the Gemini key stays server-side, and the demo obeys the same non-sensitive warning from ADR-0005.

**Rate limiting.** Add basic rate limits to sign-up and login attempts (brute force and spam protection) and to the AI extraction route for both account holders and demo users (protect the shared Gemini free-tier quota). Counters must persist across Vercel function instances, so they will be stored in Neon rather than in process memory. Exact limits, windows and response codes are set in the first build plan; responses should return HTTP 429 with a clear retry message. Server logs must not contain note text, passcodes or session cookies.

**Secrets.** `DATABASE_URL`, `GEMINI_API_KEY`, auth secrets and any other environment values stay in `.env.local` locally and Vercel environment variables in production. `.env.example` lists placeholder names only. No secret is exposed through `NEXT_PUBLIC_` variables.

## Consequences

- Easier: a real multi-user tool with private saved notes; reviewers can explore everything immediately through the demo button; no public passcode to distribute; shared rate limiting across serverless instances.
- New work: auth screens, session helpers, ownership checks on every route, demo storage adapter, rate-limit table and middleware logic, plus cross-user access tests and rate-limit tests. The schema grows to include auth user and session tables plus notes, action items and rate-limit counters.
- Risks and limits: no recovery path for forgotten passcodes; rate limits reduce but do not eliminate abuse of the shared Gemini quota; free Neon limits still apply; better auth handling must stay patched, so pin versions and update carefully. If the app later needs sensitive data, teams, social login, password reset or email verification, write a new ADR and update this one to superseded.
