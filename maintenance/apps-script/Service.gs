function saveNote(p) {
  return rpc_(function () {
    return withWriteLock_(function () {
      var c = config_();
      ensurePrivate_(c);
      if (!object_(p)) fail_("VALIDATION", "筆記資料不正確。");
      var old = existingRecord_(c, "notes", p.id);
      var replay = replayRecord_(old, p);
      if (replay) return replay;
      var record = noteFromInput_(p, old && old.record);
      if (record.attachments.length) verifyAssetsExist_(c, record.attachments);
      return writeRecord_(c, record, p, old);
    });
  });
}
function getNote(id) {
  return rpc_(function () {
    var c = config_();
    ensurePrivate_(c);
    return loadRecord_(c, "notes", id);
  });
}
function listNotes(cursor) {
  return listKind_("notes", cursor);
}
function listReviews(cursor) {
  return listKind_("reviews", cursor);
}
function listKind_(kind, cursor) {
  return rpc_(function () {
    var c = config_();
    ensurePrivate_(c);
    return listRecords_(c, kind, cursor);
  });
}
function organizeCapture(raw) {
  return rpc_(function () {
    text_(raw, MLJ_LIMITS_.raw, "原文", true);
    var c = config_();
    ensurePrivate_(c);
    return gemini_(c, "capture", { rawContent: raw }, []);
  });
}
function context_(c, selected) {
  if (!Array.isArray(selected) || selected.length > MLJ_LIMITS_.sources)
    fail_("CONTEXT_LIMIT", "最多選擇 20 筆來源。");
  var seen = {},
    total = 0;
  return selected.map(function (s) {
    exact_(s, ["kind", "id"]);
    if (["notes", "reviews"].indexOf(s.kind) < 0)
      fail_("VALIDATION", "只能選筆記與回顧為來源。");
    var key = s.kind + "/" + s.id;
    if (seen[key]) fail_("VALIDATION", "來源重複。");
    seen[key] = true;
    var loaded = loadRecord_(c, s.kind, s.id),
      record = loaded.record;
    var content =
      record.kind === "notes"
        ? {
            rawContent: record.rawContent,
            confirmed: record.content,
            attachments: record.attachments || [],
            links: record.links || [],
            conversation: record.conversation || [],
          }
        : record.body;
    var entry = {
      id: record.id,
      kind: record.kind,
      sha: loaded.sha,
      title: record.title,
      createdAt: record.createdAt,
      content: content,
    };
    total += JSON.stringify(entry).length;
    if (total > MLJ_LIMITS_.context)
      fail_(
        "CONTEXT_LIMIT",
        "選入內容超過 40,000 字元，請減少來源，不會截斷原文。",
      );
    return entry;
  });
}
function generateReport_(task, p) {
  exact_(p, ["intent", "selected"]);
  text_(p.intent, 3000, "想探索的方向", false);
  var c = config_();
  ensurePrivate_(c);
  var sources = context_(c, p.selected);
  if (task === "review" && !sources.length)
    fail_("NO_SOURCES", "請先選擇至少一篇筆記。");
  if (task === "planning" && !sources.length && !p.intent.trim())
    fail_("NO_SOURCES", "先選擇一篇來源，或留下一個想探索的方向。");
  var media = mediaForRecords_(
    c,
    sources
      .filter(function (s) {
        return s.kind === "notes";
      })
      .map(function (s) {
        return { id: s.id, attachments: s.content.attachments };
      }),
  );
  var result = gemini_(
    modelForMedia_(c, media),
    task,
    { intent: p.intent, sources: sources },
    sources.map(function (s) {
      return s.id;
    }),
    media,
  );
  result.sources = sources.map(function (s) {
    return { id: s.id, kind: s.kind, sha: s.sha };
  });
  result.intent = p.intent;
  return result;
}
function generateReview(p) {
  return rpc_(function () {
    return generateReport_("review", p);
  });
}
function generatePlan(p) {
  return rpc_(function () {
    return generateReport_("planning", p);
  });
}
function saveReport_(kind, p) {
  exact_(p, [
    "id",
    "requestId",
    "expectedSha",
    "collection",
    "title",
    "body",
    "sources",
    "generated",
    "intent",
  ]);
  idDate_(p.id);
  text_(p.requestId, 100, "requestId", true);
  text_(p.collection, 100, "記事本", true);
  text_(p.title, 200, "標題", true);
  text_(p.body, 30000, "內容", true);
  text_(p.intent, 3000, "方向", false);
  var c = config_();
  ensurePrivate_(c);
  var old = existingRecord_(c, kind, p.id);
  var replay = replayRecord_(old, p);
  if (replay) return replay;
  if (!Array.isArray(p.sources) || p.sources.length > 20)
    fail_("VALIDATION", "來源數量不正確。");
  p.sources.forEach(function (s) {
    exact_(s, ["id", "kind", "sha"]);
    text_(s.sha, 64, "sha", true);
    if (["notes", "reviews"].indexOf(s.kind) < 0)
      fail_("VALIDATION", "不支援的來源種類。");
    var current = loadRecord_(c, s.kind, s.id);
    if (current.sha !== s.sha)
      fail_("SOURCE_CHANGED", "選入來源已更新，請重新產生回顧或規劃。");
  });
  exact_(p.generated, [
    "proposal",
    "model",
    "generatedAt",
    "promptVersion",
    "demo",
  ]);
  validateOutput_(
    kind === "reviews" ? "review" : "planning",
    p.generated.proposal,
    p.sources.map(function (s) {
      return s.id;
    }),
  );
  text_(p.generated.model, 120, "model", true);
  text_(p.generated.generatedAt, 30, "generatedAt", true);
  text_(p.generated.promptVersion, 200, "promptVersion", true);
  if (
    typeof p.generated.demo !== "boolean" ||
    !isFinite(Date.parse(p.generated.generatedAt))
  )
    fail_("VALIDATION", "生成資訊不正確。");
  var record = {
    schemaVersion: 1,
    kind: kind,
    id: p.id,
    createdAt: old ? old.record.createdAt : idDate_(p.id),
    updatedAt: new Date().toISOString(),
    requestId: p.requestId,
    collection: p.collection,
    title: p.title,
    body: p.body,
    sources: p.sources,
    intent: p.intent,
    ai: p.generated,
  };
  return writeRecord_(c, record, p, old);
}
function saveReview(p) {
  return rpc_(function () {
    return withWriteLock_(function () {
      return saveReport_("reviews", p);
    });
  });
}
function savePlan(p) {
  return rpc_(function () {
    return withWriteLock_(function () {
      return saveReport_("plans", p);
    });
  });
}
// Run from the Apps Script editor only. Logs sanitized status, never credentials or model text.
function verifySetup_() {
  assertOwner_();
  var c = config_();
  ensurePrivate_(c);
  var result = gemini_(
    c,
    "capture",
    { rawContent: "測試紀錄：我想保留自己的判斷，不急著得到結論。" },
    [],
  );
  var status = {
    github: "private",
    structuredOutput: "valid",
    model: result.model,
    demo: result.demo,
    storageWrite: "not-performed",
  };
  console.log(JSON.stringify(status));
  return status;
}
