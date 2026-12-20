# ADR-0007: Choose organising features and input modes

- **Status:** Accepted
- **Date:** 2026-12-18
- **Deciders:** Project owner
- **Related:** Q6, Q7 and Q8 in [open questions](../open-questions.md), [ADR-0001](0001-choose-stack.md), [ADR-0005](0005-revise-note-privacy.md), [ADR-0006](0006-choose-accounts-and-demo.md)

## Context

The minimum brief asks for pasted messy notes that return a summary and action items, plus a central list showing what is due, done and matters most ([job brief](../job-brief.md)). The owner wants a personal organiser used mostly on a phone, with reviewers also able to use a desktop browser. The owner asked for photo and voice input alongside pasted text, all of the organising features discussed for Q6, a simple first version of Ask your notes, and a confirmation step because extraction from media can be wrong. The 6 to 8 hour estimate has been set aside as a planning limit, but the deadline is fixed, so delivery will be staged in the first build plan. All AI features still use the Gemini free tier with the non-sensitive warning and rate limits from ADR-0005 and ADR-0006.

## Options considered

### Input modes

1. **Pasted text only** (minimum brief): smallest build, but does not support photos of notes or spoken notes.
2. **Text, photo and audio input with native extraction** (chosen): pasted text or transcript, one photo per submission through upload or phone camera, and one audio clip per submission through file upload or in-browser microphone recording. Gemini 3.5 Flash Lite accepts text, image and audio input and returns structured text. Chosen because it matches the owner's real use case and shows multimodal AI use.
3. **Transcript paste for voice only**: zero extra build for voice, but does not let the owner speak a note directly or photograph handwritten notes.

### Media persistence

1. **Extracted text only** (chosen): keep the extracted text, summary and action items with a `source_type` marker (text, image or audio). Because extraction can be imperfect, show an editable confirmation preview before saving media-derived notes. No raw photo or audio files are stored.
2. **Store raw media from the start**: saves the original files, but needs a blob store or large binary columns, adds setup and privacy surface, and is not required for the demo. Raw media storage stays a future improvement unless a later ADR changes it.

### Organising features

1. **Minimum only**: due, done and priority views. Simple, but less creative and less useful day to day.
2. **Focused subset**: a few extras such as priorities and Today view. Smaller, but the owner asked for the full set.
3. **Full organising set** (chosen): priority suggestion, project or smart tags, Today or plan view, note detail with source links, search and filters, Ask your notes, calendar export and a progress view.

### Ask your notes

1. **Keyword retrieval plus Gemini answer with citations** (chosen): use Postgres keyword search to find relevant notes for the logged-in account, send those notes to Gemini, and return an answer that cites the notes it used.
2. **Embeddings and pgvector**: semantic retrieval finds related wording, but adds embedding calls, a vector column and more moving parts. Deferred as a future improvement.

## Decision

Choose photo and audio input alongside pasted text, extracted text only, and the full organising feature set in a staged build:

**Inputs and media flow**
- Pasted text or transcript.
- One photo per note submission through file upload or camera capture. Resize or compress the image in the browser before upload so the request stays under the default Vercel function request limit of about 4.5 MB.
- One audio clip per note submission through file upload or in-browser microphone recording, with file upload as the fallback where browser recording is unsupported. Keep clips short and compressed for the same request limit.
- Media is sent to Gemini 3.5 Flash Lite with the existing server-side key, rate limits apply to every input mode, and the non-sensitive warning covers photos and audio too.
- After extraction, show an editable confirmation screen with the extracted text, summary and action items before saving, warning that extraction may be imperfect.
- Store extracted text, summary and action items in Neon or `sessionStorage`, with a `source_type` field. Do not store the raw photo or audio in this version. Raw media storage and multiple attachments per submission are future improvements.

**Organising features**
- AI priority suggestion (high, medium, low) with a short reason, editable by the user, plus rules for overdue and soon-due items.
- Project or smart tags suggested by AI per note and action item, with filtering by project or tag.
- Today or plan my day view grouping overdue, due today, high priority and upcoming items.
- Note detail view with a source link from each action item back to its note.
- Search and filters by keyword, owner, status, priority and project or tag.
- Ask your notes using keyword search plus Gemini answers with note citations, for the logged-in account or the demo session's notes.
- Calendar export as an `.ics` event for action items with a due date.
- Progress view with counts of done, overdue and due this week.

All features should work in both account mode and demo mode where applicable, with a mobile-first responsive interface that also works on a desktop browser. Delivery order, data model changes and verification steps are defined in the first build plan, which stages core capture and storing first, then media inputs and organising features, then the stretching features. New feature ideas are added by updating the plan and, if significant, a new ADR or a revision to this one.

## Consequences

- Easier: a genuinely useful personal organiser with multimodal capture, richer organisation and strong job relevance for AI product work; the user reviews extracted text before saving so errors are caught early.
- New work: file inputs, client-side image resizing, microphone recording with fallbacks, extraction confirmation UI, extra structured output fields for priority and tags, keyword search, Ask your notes route, `.ics` export, responsive layout and tests for these flows. Every AI feature shares the Gemini free-tier quota and needs the shared rate limiter and warning.
- Risks: media extraction can misread handwriting or audio; browser recording support varies; request size limits reject large files if resizing or limits fail; the feature set is large, so staged delivery and scope control matter; keyword search may miss notes with different wording until embeddings are added.
