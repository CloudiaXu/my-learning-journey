# My Learning Journey: developer agent guide

This guide is for changing the app itself. Attendees' AI tools read the root `AGENTS.md`.

Use Traditional Chinese for discussion and documentation; English for code identifiers and commits.

## Architecture

- `maintenance/apps-script/*.gs`: source-only backend modules. All external APIs run here.
- `maintenance/web/`: production UI source. Browser calls `google.script.run`; never embed credentials.
- `maintenance/schemas/*.json`: output contract source; build injects contracts into Code.gs.
- `prompts/*.md`: prompt source, loaded from the user's private GitHub repo at runtime.
- `dist/apps-script/`: generated deployable files (Code.gs, Index.html, optional appsscript.json). Run `npm run build`; do not edit generated output.
- `maintenance/tests/fixtures/`: synthetic contract fixtures, never user notes.

## Required boundaries

Every RPC passes `assertOwner_`. Deploy as owner, access MYSELF. OWNER_EMAIL must match active and effective identity; missing identity fails closed. Internal helpers end in `_`. Do not expose a public doPost, token configuration RPC or arbitrary proxy.

Only Script Properties contain GITHUB_TOKEN and GEMINI_API_KEY. Do not log raw requests, responses, notes or credentials. Do not commit `.clasp.json`, `.clasprc.json`, env files or real personal notes as test data.

Reject public GitHub repositories before reading or writing knowledge. Never replace original rawContent during an edit. AI output is a proposal; explicit confirmation is required to save. New suggestions are not the user's confirmed judgments. Each AI task has at most one suggestedQuestion. No AI calls during direct save.

Markdown front matter contains one-line canonical JSON (YAML 1.2 subset). The body is derived, not a second source. Record dates and IDs are program generated. New ID is timestamp + UUID, date determines monthly path. Do not maintain a sidecar JSON database.

Updates require the last read blob SHA. Replay with same requestId and same submissionDigest returns existing data; changed replay is a conflict. Keep the original immutable pending payload after uncertain network results. Never silently retry with latest SHA.

Context is explicitly selected, at most 20 records and 40,000 serialized characters; reject, never truncate. Validate citations against selected IDs. Never fetch URLs found inside notes. Schema validation is runtime validation; Structured Output is not sufficient.

UI customization can change CSS tokens, layout and text, but preserve DOM IDs, RPC names/payloads, draft/pending recovery and text-only rendering. Never insert user or AI content using innerHTML. Review/Plan remain optional.

## Verification

Run `npm run check` (syntax, build, Node built-in tests). No npm dependencies are needed for application/test runtime. Tests fake Google services and verify conversion, ownership, replay, uncertain commits, SHA conflicts, AI failure/limits and citations. When changing contracts or service calls add regression cases. Verify UI in browser at desktop and mobile sizes, including errors and loading. Cloud OAuth, deployment access and real Gemini API behavior require a separate live smoke test; never report mock tests as live API verification.

Use clasp for deployment. Keep credentials outside the repo. Check git diff and commit only task files. This repository is a public template: never commit real notes, plans, reviews, media assets, deployment URLs or other personal data here. Each user's data repository created from it must be private.


## Multimodal v2

Original media lives in private GitHub assets/{noteId}/{assetId}.ext, never inline Base64 in Markdown. 5 MiB/file, 10 MiB/note or AI request, 4 files. These are app budgets, not vendor guarantees. Preserve original bytes, hashes and stable references. Media upload retries are deterministic, never overwrite different bytes. Do not auto-delete unreferenced uploads or originals.

Note v2 permits empty rawContent if media, URL or human conversation exists; v1 remains readable. Preserve existing immutable raw text, attachments and links. Conversation history is append-only; confirmed AI generations retain aiHistory. Blob drafts use IndexedDB; metadata only in localStorage. Never silently compress originals.

External slide/image/unknown audio knowledge is not personal endorsement. Only explicit user text, self-origin audio, conversation or confirmed judgments can support personal judgments; validate photo-only output accordingly. Transcript asset IDs must reference real audio. URLs remain not_fetched; do not fetch arbitrary URLs or invent article content. Keep runtime media total bounded for Capture, Review, Plan and Discussion.

Build produces two deploy files, Code.gs and Index.html (styles and scripts inlined, no template tags), plus an optional appsscript.json. Backend module Media.gs manages staging, integrity, fetch and source-limited multimodal processing. discussion.md and discussion-output.schema.json are a separate task contract. No new Drive/microphone OAuth scopes. Microphone is a browser user action, capability-dependent; show audio-upload fallback without weakening privacy settings.
