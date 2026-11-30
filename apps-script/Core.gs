/* Pure contracts and conversion. No network or credentials. */
var MLJ_LIMITS_ = {
  raw: 20000,
  context: 40000,
  sources: 20,
  page: 30,
  records: 2000,
};
function fail_(code, message) {
  var e = new Error(message);
  e.code = code;
  throw e;
}
function object_(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}
function text_(v, max, name, required) {
  if (typeof v !== "string" || v.length > max || (required && !v.trim()))
    fail_("VALIDATION", "請檢查 " + name + " 的內容與長度。");
  return v;
}
function exact_(o, keys) {
  if (
    !object_(o) ||
    Object.keys(o).some(function (k) {
      return keys.indexOf(k) < 0;
    })
  )
    fail_("VALIDATION", "資料含未知欄位。");
}
function strings_(v, maxItems, maxLength, name) {
  if (!Array.isArray(v) || v.length > maxItems)
    fail_("VALIDATION", "請檢查 " + name + " 的項目數。");
  return v.map(function (x) {
    return text_(x, maxLength, name, true);
  });
}
function validateSchema_(value, schema, path) {
  path = path || "output";
  if (schema.type === "object") {
    if (!object_(value)) fail_("AI_OUTPUT", "AI 回應格式不正確，原文仍保留。");
    if (
      Object.keys(value).some(function (k) {
        return !Object.prototype.hasOwnProperty.call(schema.properties, k);
      })
    )
      fail_("AI_OUTPUT", "AI 回應含未定義的欄位。");
    (schema.required || []).forEach(function (k) {
      if (!Object.prototype.hasOwnProperty.call(value, k))
        fail_("AI_OUTPUT", "AI 回應缺少必要欄位。");
    });
    Object.keys(value).forEach(function (k) {
      validateSchema_(value[k], schema.properties[k], path + "." + k);
    });
  } else if (schema.type === "array") {
    if (
      !Array.isArray(value) ||
      value.length > (schema.maxItems || 20) ||
      value.length < (schema.minItems || 0)
    )
      fail_("AI_OUTPUT", "AI 回應項目數不正確。");
    value.forEach(function (x) {
      validateSchema_(x, schema.items, path + "[]");
    });
  } else if (schema.type === "string") {
    if (typeof value !== "string" || value.length > (schema.maxLength || 6000))
      fail_("AI_OUTPUT", "AI 回應文字過長或型別不符。");
    if (schema.enum && schema.enum.indexOf(value) < 0)
      fail_("AI_OUTPUT", "AI 回應分類不正確。");
  }
  return value;
}
function validateOutput_(task, value, allowedIds) {
  if (!SCHEMAS_[task]) fail_("VALIDATION", "未知的整理方式。");
  validateSchema_(value, SCHEMAS_[task]);
  var allowed = allowedIds || [];
  function walk(v, key) {
    if (Array.isArray(v)) {
      if (key === "sourceIds" || key === "relatedNoteIds")
        v.forEach(function (id) {
          if (allowed.indexOf(id) < 0)
            fail_("AI_OUTPUT", "AI 引用了未選擇的來源，請重試。");
        });
      else
        v.forEach(function (x) {
          walk(x, "");
        });
    } else if (object_(v))
      Object.keys(v).forEach(function (k) {
        walk(v[k], k);
      });
  }
  walk(value, "");
  if (task === "capture" && value.suggestedQuestion.length > 500)
    fail_("AI_OUTPUT", "反思問題過長。");
  return value;
}
function newId_() {
  return (
    new Date().toISOString().replace(/[-:.]/g, "") +
    "_" +
    Utilities.getUuid().toLowerCase()
  );
}
function idDate_(id) {
  if (
    typeof id !== "string" ||
    !/^\d{8}T\d{9}Z_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(
      id,
    )
  )
    fail_("VALIDATION", "筆記 ID 不正確。");
  var s =
    id.slice(0, 4) +
    "-" +
    id.slice(4, 6) +
    "-" +
    id.slice(6, 8) +
    "T" +
    id.slice(9, 11) +
    ":" +
    id.slice(11, 13) +
    ":" +
    id.slice(13, 15) +
    "." +
    id.slice(15, 18) +
    "Z";
  if (
    !isFinite(Date.parse(s)) ||
    new Date(s).toISOString() !== s ||
    Date.parse(s) > Date.now() + 60000
  )
    fail_("VALIDATION", "筆記日期不正確。");
  return s;
}
function recordPath_(kind, id) {
  if (["notes", "reviews", "plans"].indexOf(kind) < 0)
    fail_("VALIDATION", "不支援的資料種類。");
  var date = idDate_(id);
  return (
    kind + "/" + date.slice(0, 4) + "/" + date.slice(5, 7) + "/" + id + ".md"
  );
}
function emptyContent_() {
  return {
    title: "",
    tags: [],
    summary: "",
    learnings: [],
    judgments: [],
    connections: [],
    questions: [],
    suggestedQuestion: "",
    actions: [],
    aiSuggestions: [],
    relatedNoteIds: [],
  };
}
function noteFromInput_(p, existing) {
  exact_(p, [
    "id",
    "expectedSha",
    "requestId",
    "collection",
    "rawContent",
    "content",
    "ai",
  ]);
  var created = idDate_(p.id);
  text_(p.requestId, 100, "requestId", true);
  text_(p.collection, 100, "記事本", true);
  text_(p.rawContent, MLJ_LIMITS_.raw, "原文", true);
  var content = validateOutput_("capture", p.content, []);
  var ai = null;
  if (p.ai !== null && p.ai !== undefined) {
    exact_(p.ai, ["model", "generatedAt", "promptVersion", "proposal", "demo"]);
    text_(p.ai.model, 120, "model", true);
    text_(p.ai.generatedAt, 30, "generatedAt", true);
    text_(p.ai.promptVersion, 200, "promptVersion", true);
    if (
      !isFinite(Date.parse(p.ai.generatedAt)) ||
      typeof p.ai.demo !== "boolean"
    )
      fail_("VALIDATION", "AI 來源資料不正確。");
    validateOutput_("capture", p.ai.proposal, []);
    ai = JSON.parse(JSON.stringify(p.ai));
    ai.confirmedAt = new Date().toISOString();
  }
  if (existing) {
    if (existing.rawContent !== p.rawContent)
      fail_("IMMUTABLE_RAW", "首次原文不可覆寫；請將補充內容另存新筆記。");
    ai = existing.ai;
    created = existing.createdAt;
  }
  return {
    schemaVersion: 1,
    kind: "notes",
    id: p.id,
    createdAt: created,
    updatedAt: new Date().toISOString(),
    requestId: p.requestId,
    title: content.title || p.rawContent.split("\n")[0].slice(0, 80),
    collection: p.collection,
    source: { type: "manual", label: "", url: "" },
    rawContent: p.rawContent,
    content: content,
    ai: ai,
  };
}
function escapeHeading_(s) {
  return String(s).replace(/[\r\n]/g, " ");
}
function serialize_(record) {
  var body = "# " + escapeHeading_(record.title) + "\n\n";
  if (record.kind === "notes") {
    body += "## 原始紀錄\n\n" + record.rawContent + "\n\n";
    var c = record.content;
    [
      ["summary", "整理重點"],
      ["learnings", "學到的事"],
      ["judgments", "個人判斷"],
      ["connections", "連結"],
      ["questions", "尚未解決的問題"],
      ["actions", "已確認的下一步"],
      ["aiSuggestions", "AI 建議（非已確認判斷）"],
      ["suggestedQuestion", "選填的反思問題"],
    ].forEach(function (pair) {
      var v = c[pair[0]];
      if (v && v.length)
        body +=
          "## " +
          pair[1] +
          "\n\n" +
          (Array.isArray(v)
            ? v
                .map(function (x) {
                  return "- " + x;
                })
                .join("\n")
            : v) +
          "\n\n";
    });
  } else
    body +=
      record.body +
      "\n\n## 來源\n\n" +
      record.sources
        .map(function (s) {
          return "- " + s.id + " (blob " + s.sha + ")";
        })
        .join("\n") +
      "\n";
  // JSON is a YAML 1.2 subset; single-line canonical record cannot contain a delimiter line.
  return "---\n" + JSON.stringify(record) + "\n---\n\n" + body;
}
function parseRecord_(markdown) {
  var m = /^---\r?\n([^\r\n]+)\r?\n---\r?\n/.exec(markdown);
  if (!m) fail_("DATA_FORMAT", "筆記格式無法讀取，請保留原檔。");
  var r;
  try {
    r = JSON.parse(m[1]);
  } catch (e) {
    fail_("DATA_FORMAT", "筆記 front matter 不是有效 JSON。");
  }
  if (
    !object_(r) ||
    r.schemaVersion !== 1 ||
    ["notes", "reviews", "plans"].indexOf(r.kind) < 0
  )
    fail_("DATA_FORMAT", "此筆記版本尚未支援。");
  idDate_(r.id);
  text_(r.title, 200, "title", true);
  text_(r.createdAt, 30, "createdAt", true);
  text_(r.updatedAt, 30, "updatedAt", true);
  text_(r.collection, 100, "collection", true);
  if (r.createdAt !== idDate_(r.id) || !isFinite(Date.parse(r.updatedAt)))
    fail_("DATA_FORMAT", "筆記日期與 ID 不一致。");
  if (r.kind === "notes") {
    text_(r.rawContent, MLJ_LIMITS_.raw, "rawContent", true);
    validateOutput_("capture", r.content, []);
  } else {
    text_(r.body, 30000, "body", true);
    if (!Array.isArray(r.sources)) fail_("DATA_FORMAT", "來源格式不正確。");
  }
  return r;
}
function submissionDigest_(p) {
  var clean = {
    id: p.id,
    requestId: p.requestId,
    collection: p.collection,
    title: p.title || "",
    intent: p.intent || "",
    rawContent: p.rawContent || "",
    content: p.content || null,
    body: p.body || "",
    sources: p.sources || [],
    generated: p.generated || null,
    ai: p.ai || null,
  };
  var bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    JSON.stringify(clean),
    Utilities.Charset.UTF_8,
  );
  return Utilities.base64EncodeWebSafe(bytes);
}
