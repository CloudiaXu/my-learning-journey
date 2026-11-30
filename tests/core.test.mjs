import test from "node:test";
import assert from "node:assert/strict";
import { fixture, payload } from "./helpers.mjs";
test("Unicode, delimiters, HTML and code survive Markdown round trip", () => {
  const f = fixture(),
    p = payload(f, "文字\n---\n# raw\n```\n<script>alert(1)</script>\n😀");
  const record = f.c.noteFromInput_(p, null);
  const md = f.c.serialize_(record);
  assert.deepEqual(
    JSON.parse(JSON.stringify(f.c.parseRecord_(md))),
    JSON.parse(JSON.stringify(record)),
  );
  assert.equal(md.split("\n")[2], "---");
});
test("unknown versions and malformed front matter are rejected", () => {
  const f = fixture();
  assert.throws(() => f.c.parseRecord_("---\n{}\n---\n"));
  assert.throws(() => f.c.parseRecord_("not markdown"));
});
test("AI schema validates required keys, types and unknown keys", () => {
  const f = fixture(),
    good = f.c.emptyContent_();
  assert.equal(f.c.validateOutput_("capture", good, []), good);
  for (const value of [
    { ...good, title: 4 },
    { ...good, secret: "x" },
    { title: "x" },
    { ...good, tags: Array(21).fill("x") },
    { ...good, summary: "x".repeat(6001) },
  ])
    assert.throws(() => f.c.validateOutput_("capture", value, []));
});
test("AI cannot invent related notes or source citations", () => {
  const f = fixture(),
    good = f.c.emptyContent_();
  good.relatedNoteIds = ["not-selected"];
  assert.throws(() => f.c.validateOutput_("capture", good, []));
  const review = {
    title: "test",
    observations: [{ kind: "inference", text: "test", sourceIds: ["x"] }],
    openQuestions: [],
    optionalDirections: [],
    suggestedQuestion: "",
  };
  assert.throws(() => f.c.validateOutput_("review", review, ["y"]));
  review.observations[0].sourceIds = [];
  assert.throws(() => f.c.validateOutput_("review", review, []));
});
test("ID validates dates and prevents path traversal", () => {
  const f = fixture(),
    id = f.c.newId_();
  assert.match(f.c.recordPath_("notes", id), /^notes\/\d{4}\/\d{2}\//);
  for (const bad of [
    "../../secret",
    id.replace(/^\d{4}/, "9999"),
    id.replace(/^(\d{4})\d{2}/, "$113"),
  ])
    assert.throws(() => f.c.recordPath_("notes", bad));
});
test("raw content cannot be overwritten during edits", () => {
  const f = fixture(),
    p = payload(f),
    record = f.c.noteFromInput_(p, null);
  assert.throws(
    () => f.c.noteFromInput_({ ...p, rawContent: "changed" }, record),
    /不可覆寫/,
  );
});
test("blank owner identity and non-owner users fail closed without network", () => {
  const f = fixture();
  f.setActive("");
  assert.equal(f.c.getAppConfig().error.code, "ACCESS");
  f.setActive("someone@example.test");
  assert.equal(f.c.saveNote(payload(f)).error.code, "ACCESS");
  assert.equal(f.calls.length, 0);
});
test("public repositories are rejected before note reads or writes", () => {
  const f = fixture();
  f.setPrivate(false);
  assert.equal(f.c.saveNote(payload(f)).error.code, "PRIVATE_REPO");
  assert.equal(f.writes(), 0);
});
test("new note, idempotent replay, changed replay and SHA conflict", () => {
  const f = fixture(),
    p = payload(f),
    first = f.c.saveNote(p);
  assert.equal(first.ok, true);
  assert.equal(f.c.saveNote(p).ok, true);
  assert.equal(f.writes(), 1);
  const changed = { ...p, content: { ...p.content, summary: "changed" } };
  assert.equal(f.c.saveNote(changed).error.code, "CONFLICT");
  const edit = { ...changed, requestId: "next", expectedSha: "stale" };
  assert.equal(f.c.saveNote(edit).error.code, "CONFLICT");
  edit.expectedSha = first.data.sha;
  assert.equal(f.c.saveNote(edit).ok, true);
  assert.equal(f.writes(), 2);
  assert.equal(f.locked(), false);
});
test("network timeout after successful write recovers using same request", () => {
  const f = fixture(),
    p = payload(f);
  const original = f.c.github_;
  let once = true;
  f.c.github_ = function (...args) {
    const result = original(...args);
    if (args[1] === "put" && once) {
      once = false;
      f.c.fail_("NETWORK", "unknown");
    }
    return result;
  };
  assert.equal(f.c.saveNote(p).error.code, "NETWORK");
  assert.equal(f.writes(), 1);
  assert.equal(f.c.saveNote(p).ok, true);
  assert.equal(f.writes(), 1);
  assert.equal(f.locked(), false);
});
test("GitHub concurrent write conflict releases lock and preserves remote", () => {
  const f = fixture(),
    p = payload(f);
  f.faults.push(
    () => undefined,
    () => undefined,
    (_, opts) => (opts.method === "put" ? f.response(409, {}) : undefined),
  );
  assert.equal(f.c.saveNote(p).error.code, "CONFLICT");
  assert.equal(f.locked(), false);
  assert.equal(f.writes(), 0);
});
test("direct save never calls Gemini, even without an API key", () => {
  const f = fixture();
  delete f.props.GEMINI_API_KEY;
  const p = payload(f);
  assert.equal(f.c.saveNote(p).ok, true);
  assert.equal(
    f.calls.some((x) => x.url.includes("generativelanguage")),
    false,
  );
  assert.equal(f.c.organizeCapture("hello").error.code, "AI_CONFIG");
});
test("list notes is ordered, paged and only reads canonical paths", () => {
  const f = fixture();
  for (let i = 0; i < 32; i++) {
    const p = payload(f, "note " + i);
    assert.equal(f.c.saveNote(p).ok, true);
  }
  f.files.set("notes/README.md", { text: "ignore", sha: "ignore" });
  const first = f.c.listNotes(null);
  assert.equal(first.data.items.length, 30);
  assert.ok(first.data.nextCursor);
  const second = f.c.listNotes(first.data.nextCursor);
  assert.equal(second.data.items.length, 2);
  assert.equal(second.data.nextCursor, null);
  assert.equal(
    new Set([...first.data.items, ...second.data.items].map((x) => x.record.id))
      .size,
    32,
  );
});
test("report submission digest includes editable title and intent", () => {
  const f = fixture(),
    p = {
      id: f.c.newId_(),
      requestId: "request",
      title: "first",
      intent: "one",
    };
  assert.notEqual(
    f.c.submissionDigest_(p),
    f.c.submissionDigest_({ ...p, title: "second" }),
  );
  assert.notEqual(
    f.c.submissionDigest_(p),
    f.c.submissionDigest_({ ...p, intent: "two" }),
  );
});
test("GitHub access and rate errors return safe codes without upstream body", () => {
  for (const [status, code] of [
    [403, "GITHUB_ACCESS"],
    [429, "RATE_LIMIT"],
    [500, "GITHUB_HTTP"],
  ]) {
    const f = fixture();
    f.faults.push(() => f.response(status, { secret: "should not leak" }));
    const result = f.c.saveNote(payload(f));
    assert.equal(result.error.code, code);
    assert.equal(JSON.stringify(result).includes("should not leak"), false);
    assert.equal(f.locked(), false);
  }
});
test("oversized serialized Unicode notes are rejected before write", () => {
  const f = fixture(),
    p = payload(f, "😀".repeat(10000));
  p.content.learnings = Array(20).fill("漢".repeat(2000));
  p.content.judgments = Array(20).fill("漢".repeat(2000));
  const r = f.c.saveNote(p);
  assert.equal(r.error.code, "VALIDATION");
  assert.equal(f.writes(), 0);
});
