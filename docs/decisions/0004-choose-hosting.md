# ADR-0004: Choose the hosting

- **Status:** Accepted
- **Date:** 2026-12-18
- **Deciders:** Project owner
- **Related:** Q4 in [open questions](../open-questions.md), [ADR-0001](0001-choose-stack.md), [ADR-0003](0003-choose-storage.md), [ADR-0006](0006-choose-accounts-and-demo.md)

## Context

The mini project must run for reviewers through a live link or clear local steps ([job brief](../job-brief.md)). The owner chose Next.js with TypeScript and React, a browser UI, and a live link first ([ADR-0001](0001-choose-stack.md)). The app needs server-side code for the Gemini API key, auth sessions, Neon access and rate limiting, so a static-only host will not work. The owner already uses Vercel for hosting. The project is a personal job application with no payments, ads or commercial activity. Local run steps still need to be documented and tested in the README as a fallback.

## Options considered

### Option 1: Vercel Hobby

Vercel's free plan for personal, non-commercial projects.

- Pros: made by the creators of Next.js, so native support and zero-config deployment from GitHub; server route handlers, previews and environment variables for secrets; generous free allowances including 100 GB fast data transfer, 1M function invocations, 4 active CPU-hours per month, functions up to 300 seconds and 100 deployments per day; owner already uses Vercel; no bill or overage on Hobby, usage pauses instead.
- Cons: Hobby is restricted to personal, non-commercial use; serverless functions have no persistent filesystem, so storage must be Neon; default function region is a single region; exceeding Hobby allowances pauses features until the cycle resets.

### Option 2: Netlify Free

- Pros: supports Next.js through the OpenNext runtime; free plan includes hosting, functions and database; commercial use allowed; hard credit cap means no surprise bill.
- Cons: 300 credits per month shared across deploys, bandwidth, compute and requests; a production deploy costs 15 credits, bandwidth 20 credits per GB and compute 10 credits per GB-hour, so repeated deploys use the allowance quickly; all projects pause when credits run out; Next.js support sits behind an extra adapter layer.

### Option 3: Cloudflare Workers or Pages

- Pros: generous free serverless allowances; D1 database available; global network.
- Cons: Next.js needs an OpenNext adapter and edge runtime adjustments; extra configuration and unfamiliar constraints for a small app; storage would move away from the chosen Neon Postgres or add a second service.

### Option 4: Render Free

- Pros: simple Node.js web service hosting; can run the Next.js server; free Postgres available.
- Cons: free web services spin down after 15 minutes without traffic and take about a minute to wake; ephemeral filesystem; free Postgres databases expire after 30 days. Poor first-click experience for reviewers.

### Option 5: Local only

- Pros: allowed by the brief if steps are clear; no hosting accounts, no public link risk, local SQLite could work.
- Cons: owner chose live link first; reviewers must install and run the project; still needed as a fallback, not the primary delivery.

## Decision

Choose Option 1: **Vercel Hobby**, deployed from the public GitHub repository, with a live link as the primary way reviewers use the app. The README will also include tested local run steps. Secrets (`GEMINI_API_KEY`, `DATABASE_URL`, auth secrets) live in Vercel environment variables and `.env.local` for local development, never in the repository or browser code. Storage is Neon Postgres per ADR-0003. If the project later becomes commercial, hosting moves to a paid plan or another host through a new ADR.

## Consequences

- Easier: one deployment target that natively understands Next.js; automatic HTTPS and a `vercel.app` live URL; environment variables kept server-side; preview and production deploys from GitHub; owner familiarity.
- New work: connect the GitHub repository to Vercel, configure environment variables, add database/auth secrets in Vercel, document local setup, and verify that the live link and local steps both work. Rate-limit counters must be stored in Neon rather than in function memory because Vercel runs multiple short-lived function instances.
- Risks: Hobby's non-commercial restriction; free allowances can pause the project if abused; serverless functions cannot keep local files, so any feature needing persistent files must use an external store. Revisit with a new ADR if the project becomes commercial or outgrows Hobby.
