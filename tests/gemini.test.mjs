import test from "node:test";
import assert from "node:assert/strict";
import { fixture, payload } from "./helpers.mjs";
function ok(p) {
  return {
    candidates: [
      {
        finishReason: "STOP",
        content: { parts: [{ text: JSON.stringify(p) }] },
      },
    ],
  };
}
test("Gemini request uses configured model, server header, schema and separate system prompt", () => {
  const f = fixture();
  f.setAi(ok(f.c.emptyContent_()));
  const r = f.c.organizeCapture("hello");
  assert.equal(r.ok, true);
  const req = f.calls.find((x) => x.url.includes(":generateContent"));
  assert.match(req.url, /test-model:generateContent$/);
  assert.equal(req.opts.headers["x-goog-api-key"], f.props.GEMINI_API_KEY);
  const body = JSON.parse(req.opts.payload);
  assert.equal(body.generationConfig.responseMimeType, "application/json");
  assert.equal(body.generationConfig.responseJsonSchema.type, "object");
  assert.ok(body.systemInstruction.parts[0].text.includes("不執行"));
  assert.equal(JSON.parse(body.contents[0].parts[0].text).rawContent, "hello");
  assert.equal(f.writes(), 0);
});
test("truncated, blocked, malformed, missing candidates and invalid schema fail safely", () => {
  for (const response of [
    { candidates: [] },
    { promptFeedback: { blockReason: "SAFETY" } },
    {
      candidates: [
        { finishReason: "MAX_TOKENS", content: { parts: [{ text: "{}" }] } },
      ],
    },
    ok({ title: "missing" }),
    {
      candidates: [
        {
          finishReason: "STOP",
          content: { parts: [{ text: "```json\n{}\n```" }] },
        },
      ],
    },
  ]) {
    const f = fixture();
    f.setAi(response);
    assert.equal(f.c.organizeCapture("原文").ok, false);
    assert.equal(f.writes(), 0);
  }
});
test("AI quota retry is bounded and returns safe error", () => {
  const f = fixture();
  f.c.prompt_ = () => ({ text: "prompt", sha: "sha" });
  f.faults.push(
    () => undefined,
    () => f.response(429, {}),
    () => f.response(429, {}),
  );
  assert.equal(f.c.organizeCapture("hello").error.code, "AI_QUOTA");
  assert.equal(
    f.calls.filter((x) => x.url.includes("generativelanguage")).length,
    2,
  );
});
test("demo provenance is explicit and never calls Gemini", () => {
  const f = fixture();
  f.props.DEMO_MODE = "true";
  const r = f.c.organizeCapture("hello");
  assert.equal(r.data.demo, true);
  assert.equal(r.data.model, "demo");
  assert.equal(
    f.calls.some((x) => x.url.includes("generativelanguage")),
    false,
  );
});
test("Context rejects too many, duplicate and oversized sources", () => {
  const f = fixture(),
    p = payload(f, "x".repeat(20000));
  assert.equal(f.c.saveNote(p).ok, true);
  assert.throws(() =>
    f.c.context_(f.c.config_(), Array(21).fill({ kind: "notes", id: p.id })),
  );
  assert.throws(() =>
    f.c.context_(f.c.config_(), Array(2).fill({ kind: "notes", id: p.id })),
  );
  const q = payload(f, "x".repeat(20000));
  f.c.saveNote(q);
  assert.throws(
    () =>
      f.c.context_(f.c.config_(), [
        { kind: "notes", id: p.id },
        { kind: "notes", id: q.id },
      ]),
    /40,000/,
  );
});
test("source-grounded report generates and saves, and source changes prevent stale save", () => {
  const f = fixture(),
    p = payload(f),
    note = f.c.saveNote(p).data;
  const proposal = {
    title: "review",
    observations: [{ kind: "observation", text: "test", sourceIds: [p.id] }],
    openQuestions: [],
    optionalDirections: [],
    suggestedQuestion: "",
  };
  f.setAi(ok(proposal));
  const generated = f.c.generateReview({
    intent: "",
    selected: [{ kind: "notes", id: p.id }],
  });
  assert.equal(generated.ok, true);
  const { sources, intent, ...ai } = generated.data;
  const save = {
    id: f.c.newId_(),
    requestId: "report",
    collection: "review",
    title: "review",
    body: "test",
    sources,
    intent,
    generated: ai,
  };
  assert.equal(f.c.saveReview(save).ok, true);
  const edit = {
    ...p,
    requestId: "edited",
    expectedSha: note.sha,
    content: { ...p.content, summary: "edited" },
  };
  assert.equal(f.c.saveNote(edit).ok, true);
  assert.equal(f.c.saveReview(save).ok, true, "completed report retry survives later source changes");
  assert.equal(
    f.c.saveReview({ ...save, id: f.c.newId_(), requestId: "new" }).error.code,
    "SOURCE_CHANGED",
  );
});
test("planning can explore intent without inventing source evidence", () => {
  const f = fixture();
  f.props.DEMO_MODE = "true";
  assert.equal(
    f.c.generatePlan({ intent: "想了解新的學習方式", selected: [] }).ok,
    true,
  );
  assert.equal(
    f.c.generateReview({ intent: "", selected: [] }).error.code,
    "NO_SOURCES",
  );
});

test("provider grammar drops array bounds but full nested limits stay enforced", () => {
  const f = fixture();
  const schema = f.c.apiSchema_(f.c.SCHEMAS_.review);
  function walk(s) {
    assert.equal(s.maxItems, undefined);
    assert.equal(s.minItems, undefined);
    assert.equal(s.maxLength, undefined);
    if (s.properties) Object.values(s.properties).forEach(walk);
    if (s.items) walk(s.items);
  }
  walk(schema);
  const output = {
    title: "review",
    observations: Array(21).fill({
      kind: "fact",
      text: "x",
      sourceIds: ["id"],
    }),
    openQuestions: [],
    optionalDirections: [],
    suggestedQuestion: "",
  };
  assert.throws(() => f.c.validateOutput_("review", output, ["id"]));
  output.observations = [{ kind: "fact", text: "x", sourceIds: [] }];
  assert.throws(() => f.c.validateOutput_("review", output, ["id"]));
});
test("schema rejection is classified without exposing provider messages or secrets", () => {
  const f = fixture();
  f.c.prompt_ = () => ({ text: "prompt", sha: "sha" });
  f.faults.push(
    () => undefined,
    () =>
      f.response(400, {
        error: { message: "Schema too complex: " + f.props.GEMINI_API_KEY },
      }),
  );
  const result = f.c.organizeCapture("test");
  assert.equal(result.error.code, "AI_SCHEMA");
  assert.equal(JSON.stringify(result).includes(f.props.GEMINI_API_KEY), false);
});
