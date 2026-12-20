# Architecture Decision Records

This folder records the significant decisions made about the Innoverse AI Organiser: what was decided, which options were considered, and why.

An Architecture Decision Record (ADR) is a short document that captures one decision at the time it is made. A single architecture document tends to be edited until it only describes the current design; ADRs keep the history of why the design looks the way it does, including the options that were rejected.

## When to write one

Write an ADR when a decision:

- is hard or expensive to reverse, for example the backend language, storage choice or AI provider;
- affects several parts of the system;
- involved choosing between real alternatives; or
- answers one of the [open questions](../open-questions.md).

Small, easily reversed choices do not need one.

## How to write one

1. Copy [template.md](template.md) to a new file named with the next number and a short title, for example `0001-choose-stack.md`.
2. Fill in every section. Keep the rejected options and the reasons they lost; they are the most useful part later.
3. Set the status to **Proposed** while the decision is being discussed, and to **Accepted** once it is made.
4. Add the ADR to the index below.

By convention, an accepted ADR is not rewritten. If a decision changes, write a new ADR and set the old one's status to **Superseded by ADR-NNNN**, so the history stays intact.

## Index

| ADR | Title | Status |
|---|---|---|
| [ADR-0001](0001-choose-stack.md) | Choose the app stack and interface | Accepted |
| [ADR-0002](0002-choose-ai-provider.md) | Choose the AI provider and model | Superseded by ADR-0005 |
| [ADR-0003](0003-choose-storage.md) | Choose the storage | Accepted |
| [ADR-0004](0004-choose-hosting.md) | Choose the hosting | Accepted |
| [ADR-0005](0005-revise-note-privacy.md) | Revise note privacy to non-sensitive notes only | Accepted |
| [ADR-0006](0006-choose-accounts-and-demo.md) | Choose accounts, demo mode and rate limiting | Accepted |
| [ADR-0007](0007-choose-features-and-inputs.md) | Choose organising features and input modes | Accepted |
| [ADR-0008](0008-choose-sample-note-sets.md) | Choose sample note sets | Accepted |
| [ADR-0009](0009-choose-ai-validation-and-testing.md) | Choose AI validation and testing | Accepted |
