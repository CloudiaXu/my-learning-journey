import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import crypto from "node:crypto";
import { fixture } from "./helpers.mjs";
const base = new URL("./fixtures/", import.meta.url);
function examples() {
  return ["notes", "reviews", "plans"].flatMap((kind) =>
    fs
      .readdirSync(new URL(kind + "/", base))
      .filter((p) => p.endsWith(".md"))
      .map((p) => {
        const text = fs.readFileSync(new URL(kind + "/" + p, base), "utf8");
        return { kind, text };
      }),
  );
}
test("teaching examples parse through production contracts and cite actual example blobs", () => {
  const f = fixture(),
    items = examples().map((x) => ({
      ...x,
      record: f.c.parseRecord_(x.text),
      sha: crypto
        .createHash("sha1")
        .update("blob " + Buffer.byteLength(x.text) + "\0")
        .update(x.text)
        .digest("hex"),
    }));
  assert.equal(items.length, 5);
  const ids = items.map((x) => x.record.id);
  assert.equal(new Set(ids).size, 5);
  for (const item of items) {
    const r = item.record;
    assert.equal(r.kind, item.kind);
    if (r.kind === "notes") assert.ok(r.rawContent.includes("虛構教學資料"));
    else {
      assert.equal(r.ai.demo, true);
      assert.equal(r.ai.model, "synthetic-example");
      f.c.validateOutput_(
        r.kind === "reviews" ? "review" : "planning",
        r.ai.proposal,
        ids,
      );
      for (const source of r.sources) {
        const target = items.find((x) => x.record.id === source.id);
        assert.ok(target);
        assert.equal(source.kind, target.kind);
        assert.equal(source.sha, target.sha);
      }
    }
  }
});

test("workshop template starts with an empty note collection", () => {
  const dir = new URL("../../notes/", import.meta.url);
  const files = fs.readdirSync(dir, { recursive: true }).filter((p) => String(p).endsWith(".md"));
  assert.deepEqual(files, []);
});
