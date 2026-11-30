# My Learning Journey agent guide

Use Traditional Chinese for discussion and documentation; English for code identifiers and commits.

## Architecture

- `apps-script/*.gs`: source-only backend modules. All external APIs run here.
- `web/`: production UI source. Browser calls `google.script.run`; never embed credentials.
- `schemas/*.json`: output contract source; build injects contracts into Code.gs.
- `prompts/*.md`: prompt source, loaded from the user's private GitHub repo at runtime.
- `dist/apps-script/`: generated deployable files. Run `npm run build`; do not edit generated output.
- `prototype/`: original browser-only mock, separate from production UI; no real APIs.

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

Use clasp for deployment. Keep credentials outside the repo. Check git diff and commit only task files. Push to CloudiaXu/my-learning-journey; do not include Worklog history. This repository is private and should remain so unless the user explicitly changes that preference.
