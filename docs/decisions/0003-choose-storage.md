# ADR-0003: Choose the storage

- **Status:** Accepted
- **Date:** 2026-12-18
- **Deciders:** Project owner
- **Related:** Q3 in [open questions](../open-questions.md), [ADR-0001](0001-choose-stack.md), [ADR-0004](0004-choose-hosting.md), [ADR-0006](0006-choose-accounts-and-demo.md)

## Context

The app must keep notes, summaries and action items across sessions, show due, done and priority views, and isolate each account holder's data from other users ([job brief](../job-brief.md), [ADR-0006](0006-choose-accounts-and-demo.md)). The chosen stack is Next.js deployed as a live link on Vercel, which runs server code in short-lived functions with no reliable local filesystem. Storage therefore has to be an external service that works from serverless functions. The data is relational: one note has many action items, owner and due date may be missing, and status and priority change over time. The owner also wants the database to wake automatically after an idle period, even if the first request waits a few seconds. The owner has set aside the 6 to 8 hour estimate as a planning limit, so setup effort is less decisive than fit, reliability and learning value.

## Options considered

### Option 1: Neon Postgres

Serverless Postgres on a free plan.

- Pros: relational SQL fits notes, action items, users, sessions and rate-limit counters; free plan includes 1 GB storage per project and 100 compute-hours per project per month; compute suspends after about 5 minutes idle and resumes automatically on the next connection, usually in a few hundred milliseconds, possibly slower after 7 or more days idle; works well from Vercel server functions; good SQL and Postgres practice; supports per-user ownership with foreign keys and indexed queries.
- Cons: needs a free Neon account and a connection string kept server-side; cold wake adds slight latency to the first query after idle; free compute-hours and storage are finite; exact limits can change and must be rechecked.

### Option 2: Supabase

Hosted Postgres with extra platform features such as Auth and APIs.

- Pros: relational Postgres; built-in authentication; free plan with 2 active projects and 500 MB database.
- Cons: free projects pause after 7 days of low activity and must be resumed manually in the dashboard, which would break the live link if it sat idle; more platform features than this project needs; auth model overlaps with the chosen account design.

### Option 3: Turso (libSQL)

Hosted SQLite-compatible database.

- Pros: very generous free plan with 100 databases, 5 GB storage, 500M row reads and 10M row writes per month; SQLite-style SQL; simple client.
- Cons: free-plan databases are archived after 10 days of inactivity and need manual CLI or API unarchive, so it does not meet the automatic wake requirement once archived; less common than Postgres in job examples.

### Option 4: Upstash Redis

Serverless key-value store.

- Pros: simple, fast, free plan of 250 MB, 10 GB bandwidth and 500K commands per month; useful for caching or rate limiting.
- Cons: key-value, not relational; poor fit for owners, due dates, filters and joins; free databases are deleted after about 30 days with no requests; rejected as the primary store.

### Option 5: Browser storage (localStorage or IndexedDB)

- Pros: no database account; no backend setup for storing data; private to one browser profile.
- Cons: per browser and per device, not shared across sessions or devices; clearing browser data deletes everything; cannot hold multi-user accounts; unsuitable for the main persistent store. Acceptable only for the clearly labelled temporary demo mode in ADR-0006.

### Option 6: Local SQLite or JSON file

- Pros: simplest local development; file based and easy to inspect.
- Cons: Vercel functions have an ephemeral filesystem, so local files are not reliable persistence for the live link; would require a long-lived server with a persistent disk, which contradicts the chosen hosting direction.

## Decision

Choose Option 1: **Neon Postgres** on the free plan, accessed only from Next.js server code through `DATABASE_URL` stored in environment variables. Neon will hold account records and sessions for the auth library, notes, action items and rate-limit counters. The demo mode from ADR-0006 will not write to Neon; its temporary data stays in the browser tab session.

## Consequences

- Easier: relational queries for due, done and priority views; account ownership scoping with `user_id`; shared SQL practice; automatic wake after idle with no manual resume step; one external database for both application data and persistent rate-limit counters.
- New work: create a Neon account and database, set `DATABASE_URL` in `.env.local` and Vercel environment settings, define schema and migrations, and keep credentials server-side only.
- Risks: Neon free-tier limits or wake behaviour may change; the first query after long idle can be slower; storing user data means ownership checks and access rules must be tested. If free limits are outgrown or the project needs real sensitive data, revisit with a new ADR.
