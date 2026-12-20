# ADR-0002: Choose the AI provider and model

- **Status:** Superseded by ADR-0005
- **Date:** 2026-12-18
- **Deciders:** Project owner
- **Related:** Q2 and Q8 in [open questions](../open-questions.md), [ADR-0001](0001-choose-stack.md)

## Context

The app must send messy note text to an AI model and return a short summary plus action items with an owner and due date where the text provides them. That output must be structured and validated in code, since missing owners, missing dates and wrong dates are explicitly assessed ([job brief](../job-brief.md)). The owner already uses the Google Gemini API through Google AI Studio for another project (findIT), and the brief allows free tiers and says spending money is not required. Notes can contain sensitive information, so provider data handling matters. The stack decision in ADR-0001 uses Next.js server code, so secrets can stay on the server. Q8 covers detailed validation and testing, and Q4 covers deployment.

## Options considered

### Option 1: Google Gemini API via Google AI Studio (Flash-class model, free tier)

- Pros: owner already uses it for findIT; free tier with no payment required; strong extraction quality for messy notes; structured outputs with JSON Schema and Pydantic or Zod support; official SDKs for TypeScript and Python.
- Cons: on the free tier, Google uses submitted content to improve its products and human reviewers may read it; exact free-tier limits are shown in AI Studio and can change; model names and availability change, and preview models have tighter limits.

### Option 2: Groq free tier (open-weight models such as gpt-oss-20b/120b and Qwen)

- Pros: standing free tier, reportedly no card required; very fast inference; strict JSON Schema structured outputs on several models; states it does not train on API data; OpenAI-compatible API.
- Cons: modest token-per-minute limits can return 429 errors on long notes; smaller open-weight models may be weaker on tricky dates and owners; owner has less familiarity than with Gemini.

### Option 3: OpenRouter (one API for many models, including free models)

- Pros: single OpenAI-compatible endpoint; easy to compare many models; free models available.
- Cons: free models limited to 20 requests per minute and 50 requests per day until credits are bought; many free endpoints may train on prompts; data policy routing is limited on the free plan; low daily cap is fragile for a reviewer demo.

### Option 4: Local model with Ollama

- Pros: free, offline, strongest privacy, structured outputs through a JSON schema, no API key.
- Cons: reviewers must install Ollama and pull a multi-gigabyte model; CPU inference is slower; hosting a live link is impractical without GPU infrastructure; setup burden works against the 6 to 8 hour target.

### Option 5: Paid providers or other free trials (OpenAI, Anthropic, Mistral, Cerebras)

- Pros: high model quality and, on paid tiers, options such as no training on inputs.
- Cons: OpenAI and Anthropic have no ongoing free API tier; Cerebras requires a card for trial credits; other free tiers are conservative or opaque; this adds billing or payment details for little gain when the owner already has Gemini. GitHub Models has been retired.

## Decision

Choose Option 1: Google Gemini API through Google AI Studio using a Flash-class model on the free tier. Reasons: owner familiarity through findIT, no required spending, strong messy-note extraction, first-class structured output support with JSON Schema and good TypeScript SDK support. The exact Flash model ID will be set in one configuration point and pinned when the build starts after checking the owner's AI Studio limits.

**Privacy stance:** because the free tier can use content to improve Google products and be reviewed by humans, the app is for synthetic and demo notes only. It will show a clear warning near the note input not to paste sensitive or personal information, and the README will disclose the free-tier data handling. Using real sensitive notes would require a new decision, such as enabling paid billing or choosing another provider, recorded in a new ADR.

**Secret handling:** the Gemini API key is read only on the server from an environment variable (`GEMINI_API_KEY`). Locally it lives in `.env.local`, which `.gitignore` excludes; when deployed it lives in the host's secret settings. `.env.example` will contain a placeholder only once the scaffold exists. The key must never be put in client code or a variable with the `NEXT_PUBLIC_` prefix, and note content and keys must not be logged.

**Output handling:** request JSON matching a schema through Gemini structured outputs, then validate the parsed result in application code with Zod and fallback rules for missing owners and dates. Details and tests are recorded under Q8 and the first build plan. One small server module isolates the Gemini SDK call so it can be tested and swapped later without a multi-provider framework.

## Consequences

- Easier: reuse an API the owner already knows; no cost for development and demo; strong extraction and structured output support; key stays server-side.
- New constraints: the app must clearly say it is for synthetic or demo notes on the free tier; free-tier rate limits can cause 429 errors, so the app needs a clear error state and sensible request size; a public live link using the owner's key can consume the free quota, so rate limiting and key protection belong in the deployment plan.
- Follow-up: pin the exact Flash model ID and note its free-tier limits at build time; design the Zod schema and fallback rules with Q8; keep provider access behind one server module.
- Revisit if: the owner needs to process real sensitive notes, free-tier limits block the reviewer demo, or extraction quality is too low. Any change goes in a new ADR that supersedes this one.
