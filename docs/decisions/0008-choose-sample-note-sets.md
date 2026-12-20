# ADR-0008: Choose sample note sets

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Project owner
- **Related:** Q7 and Q8 in [open questions](../open-questions.md), [ADR-0005](0005-revise-note-privacy.md), [ADR-0007](0007-choose-features-and-inputs.md)

## Context

The mini project must be tested on at least three different sets of notes, and those samples must be in the public repository ([job brief](../job-brief.md)). The app supports pasted text, photos of notes and audio input ([ADR-0007](0007-choose-features-and-inputs.md)), and all samples must be non-sensitive under [ADR-0005](0005-revise-note-privacy.md). The samples are also useful for checking tricky cases such as missing owners, missing dates and media extraction. The owner confirmed one text, one photo and one audio sample set, approved the fictional themes, and agreed that the media files can be created during the build phase and swapped later if the owner makes fictional versions.

## Options considered

### Option 1: Three pasted-text sample sets only

- Pros: simplest to write and review; no binary files.
- Cons: never exercises the photo or audio input paths in tests; weaker coverage of the features built under ADR-0007.

### Option 2: One text, one photo and one audio sample set (chosen)

- Pros: covers every input mode; tests messy cases across text, handwriting and natural speech; still small in repository size; no personal data risk because everything is newly written fiction.
- Cons: needs a photo and audio file plus a reference transcript; extraction from the media may be imperfect, which is useful for testing but needs an honest README example.

### Option 3: Use anonymised real notes instead of fictional ones

- Pros: closest to real messy notes.
- Cons: anonymisation can miss identifying details, real personal or client information could leak into a public repo, and ownership or consent is unclear. Rejected.

## Decision

Add three original, fictional, non-sensitive sample sets to the repository during the build phase, plus `samples/README.md`:

1. **Project meeting notes (pasted text):** `samples/01-project-meeting.md`. Fictional Project Bluebird planning notes with invented first names. Includes a mix of action items: one with owner and due date, one missing a due date, one unowned task, plus a decision and irrelevant chatter.
2. **Handwritten weekly plan (photo):** `samples/02-weekly-plan.jpg` (or `.png` if needed). A fictional study or household week plan with 4 to 6 short handwritten lines, including at least one clear deadline and at least one missing date or owner. The image is compressed to stay small and within app request limits. Photo metadata such as EXIF and GPS location must be stripped; any replacement photo must also be stripped.
3. **Side-project voice memo (audio):** `samples/03-side-project-voice.m4a` or `.mp3`. A 20 to 40 second fictional spoken update with natural filler words, one action item with owner and date, and one vague or incomplete task. `samples/03-side-project-voice-transcript.md` holds a reference transcript for accessibility and expected-output checks, but the audio file is the input tested.

`samples/README.md` explains each set, states that all names, scenarios and conversations are invented, confirms there is no personal, client or confidential information, and describes how the samples map to tests and the README's "AI got it wrong" example. Later extra sample sets must follow the same non-sensitive rules. A replacement photo or recording from the owner must be fictional or properly anonymised and free of metadata.

## Consequences

- Easier: tests and manual checks cover text, photo and audio paths; expected tricky cases are available; media extraction errors can be documented honestly in the README.
- New work: create the three sample files and README during the build, strip image metadata, keep audio short and small, and use them in tests and README examples.
- Risks: handwriting or speech may be ambiguous, which is expected for testing but means ground truth must be reviewed; any future sample additions could accidentally include real details, so each addition needs a non-sensitive review.
