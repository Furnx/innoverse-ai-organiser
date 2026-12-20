# ADR-0001: Choose the app stack and interface

- **Status:** Accepted
- **Date:** 2026-12-18
- **Deciders:** Project owner
- **Related:** Q1 in [open questions](../open-questions.md), [ADR-0002](0002-choose-ai-provider.md)

## Context

The mini project must turn messy notes into a short summary and action items, keep those action items in one place across notes, and run for reviewers through a live link or clear local steps within an estimated 6 to 8 hours ([job brief](../job-brief.md)). The owner knows JavaScript, TypeScript, Java, Python, some SQL and React, and wants to be able to explain every choice in an interview. The job specification names Python or JavaScript as ideal foundations and lists React, Next.js, Node.js, databases and REST APIs as nice to have. The owner wants a web UI and wants to aim for a live link first. Storage and hosting are separate open questions (Q3 and Q4), but this stack choice constrains both.

## Options considered

### Option 1: Next.js with TypeScript and React (full-stack web app)

One codebase using React for the browser interface and Next.js server route handlers for the AI call and data access.

- Pros: matches the owner's TypeScript and React experience; strong job relevance for React, Next.js, Node.js and REST APIs; server route handlers keep the Gemini API key out of the browser; a single codebase and deployment target suit a quick live link; flexible UI for due, done and priority views; good TypeScript support for schema validation with Zod.
- Cons: Next.js server and client component conventions take learning time; serverless hosting does not keep local SQLite files reliably, so storage must fit a hosted deployment; more tooling than a single Python script.

### Option 2: Python with Streamlit or Gradio web UI

A Python script rendered as a web interface by Streamlit or Gradio.

- Pros: fastest route to a working web UI; strong Python AI SDKs and Pydantic validation; Python is named as an ideal foundation; simple local run and easy local SQLite; fits the time limit well.
- Cons: less control over layout and interaction; Streamlit reruns the script on each interaction, so state needs care; hosted storage persistence needs checking; weaker practice of React, Next.js and Node.js nice-to-haves; feels more like a prototype dashboard than a daily tool.

### Option 3: Python API (FastAPI or Flask) with separate HTML/JavaScript or React front end

A JSON API in Python with a separate browser client.

- Pros: clear REST API practice, Python AI SDKs, good SQL practice and full UI control.
- Cons: two moving parts, CORS and build tooling; more code and setup than the time budget comfortably allows; deployment is more involved than one full-stack app.

### Option 4: Command-line interface in Python or Node

A terminal app that reads pasted or file-based notes and prints summary and action items.

- Pros: fastest to build and test; minimal setup; no hosting needed; easy to test core logic.
- Cons: weaker experience for pasting notes and seeing due, done and priority views; no live link without adding a UI later; less convincing as a tool the owner would use every day.

### Option 5: Java with Spring Boot or another framework (SvelteKit, Vue, Django)

- Pros: Java and Spring AI exist and the owner knows Java; other frameworks are viable in general.
- Cons: more boilerplate, a new framework to learn, or lower relevance for this role compared with Python or JavaScript; fewer examples for this task; poor fit for a 6 to 8 hour build.

## Decision

Choose Option 1: Next.js with TypeScript and React as a full-stack web app with a browser web UI. The owner chose it for fit with existing TypeScript and React skills, job relevance, a single codebase, server-side key handling and a realistic path to a live link. The first deployment goal is a live link; the hosting provider itself is decided under Q4, and storage under Q3.

## Consequences

- Easier: shared TypeScript types between UI and server, a flexible React interface for action item views, one place for UI and API routes, and a stack that matches job nice-to-haves.
- Harder or new work: Node.js tooling, server versus client component boundaries, and choosing storage that works on the chosen hosting platform. A local SQLite file alone may not persist on serverless hosting.
- Follow-up: exact Next.js and Node.js versions, package manager and scripts will be pinned when the scaffold is created in the first build plan. Verification commands and CI checks will be recorded then.
- Revisit if: framework setup and hosted storage overhead crowd out the core AI work or the live link cannot stay free and reliable. Any change is recorded in a new ADR that supersedes this one.
