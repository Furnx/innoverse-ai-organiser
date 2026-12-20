# Plans

One file per approved piece of work, written **before** building starts. A plan is how the work gets done; the why behind big choices lives in the [ADRs](../decisions/README.md).

Plans exist so the work can be picked up by anyone, at any point: the owner working alone, a collaborator, or a different AI tool. Chat history can be lost, but a plan in the repository can not.

## How plans are used

1. A plan is proposed, discussed and approved by the owner.
2. It is saved here as `<short-name>.md`, for example `walking-skeleton.md`, before building starts.
3. Its steps are ticked off (`- [x]`) as they are done, in the same change as the work.
4. The work's last change sets the plan's status to **Done**, as it will read once merged, so the main branch is never out of date. Plans are kept as a record of how the work was done.

To pick up work mid-way: open the plan, read it and continue from the first unticked step.

## Template

```markdown
# Plan: <name>

- **Status:** Proposed | Approved | In progress | Done
- **Approved:** <date or not yet approved>
- **Branch:** <branch name or none yet>
- **Related:** <ADRs, open questions, steps in docs/next-steps.md>

## Goal

What will work when this is done, in one or two sentences.

## Files

| Path | Change | Why |
|---|---|---|

## Steps

- [ ] 1. ...
- [ ] 2. ...

## Verification

How we will know it works: the checks, tests and anything to see by hand.

## Risks and notes

Edge cases, trade-offs that were chosen and anything that surprised us along the way.
```
