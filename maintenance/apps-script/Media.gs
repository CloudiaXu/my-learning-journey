/* Original media stays private in GitHub. No public download URLs or Drive scopes. */
var MEDIA_LIMITS_ = {
  file: 5 * 1024 * 1024,
  total: 10 * 1024 * 1024,
  count: 4,
};
var MEDIA_TYPES_ = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/heic": "heic",
  "image/heif": "heif",
  "audio/wav": "wav",
  "audio/mpeg": "mp3",
  "audio/mp3": "mp3",
  "audio/ogg": "ogg",
  "audio/aac": "aac",
  "audio/flac": "flac",
  "audio/m4a": "m4a",
  "audio/mp4": "m4a",
  "audio/webm": "webm",
};
function assetId_(id) {
  if (
    typeof id !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id)
  )
    fail_("VALIDATION", "素材 ID 不正確。");
  return id;
}
function assetPath_(noteId, id, mime) {
  idDate_(noteId);
  assetId_(id);
  if (!Object.prototype.hasOwnProperty.call(MEDIA_TYPES_, mime))
    fail_(
      "MEDIA_TYPE",
      "不支援此素材格式。請選擇 JPEG、PNG、WEBP、HEIC 或支援的音訊。",
    );
  return "assets/" + noteId + "/" + id + "." + MEDIA_TYPES_[mime];
}
function hexDigest_(algorithm, bytes) {
  return Utilities.computeDigest(algorithm, bytes)
    .map(function (b) {
      return ("0" + ((b + 256) % 256).toString(16)).slice(-2);
    })
    .join("");
}
function gitBlobSha_(bytes) {
  var header = Utilities.newBlob("blob " + bytes.length + "\0").getBytes();
  return hexDigest_(
    Utilities.DigestAlgorithm.SHA_1,
    Array.prototype.slice
      .call(header)
      .concat(Array.prototype.slice.call(bytes)),
  );
}
function validSignature_(bytes, mime) {
  var b = Array.prototype.slice.call(bytes, 0, 40).map(function (v) {
    return (v + 256) % 256;
  });
  var ascii = function (start, len) {
    return b
      .slice(start, start + len)
      .map(function (x) {
        return String.fromCharCode(x);
      })
      .join("");
  };
  if (mime === "image/jpeg")
    return b[0] === 255 && b[1] === 216 && b[2] === 255;
  if (mime === "image/png")
    return b.slice(0, 8).join(",") === "137,80,78,71,13,10,26,10";
  if (mime === "image/webp")
    return ascii(0, 4) === "RIFF" && ascii(8, 4) === "WEBP";
  if (
    mime === "image/heic" ||
    mime === "image/heif" ||
    mime === "audio/m4a" ||
    mime === "audio/mp4"
  )
    return ascii(4, 4) === "ftyp";
  if (mime === "audio/wav")
    return ascii(0, 4) === "RIFF" && ascii(8, 4) === "WAVE";
  if (mime === "audio/ogg") return ascii(0, 4) === "OggS";
  if (mime === "audio/flac") return ascii(0, 4) === "fLaC";
  if (mime === "audio/webm") return b.slice(0, 4).join(",") === "26,69,223,163";
  if (mime === "audio/mpeg" || mime === "audio/mp3")
    return ascii(0, 3) === "ID3" || (b[0] === 255 && (b[1] & 224) === 224);
  if (mime === "audio/aac") return b[0] === 255 && (b[1] & 246) === 240;
  return false;
}
function validateAttachments_(items, noteId) {
  if (!Array.isArray(items) || items.length > MEDIA_LIMITS_.count)
    fail_("MEDIA_LIMIT", "每篇最多 4 份素材。");
  var seen = {},
    total = 0;
  items.forEach(function (a) {
    exact_(a, [
      "id",
      "provider",
      "path",
      "sha",
      "sha256",
      "mimeType",
      "size",
      "name",
      "origin",
    ]);
    if (
      a.provider !== "github" ||
      a.path !== assetPath_(noteId, a.id, a.mimeType) ||
      seen[a.id]
    )
      fail_("VALIDATION", "素材引用不正確或重複。");
    seen[a.id] = true;
    text_(a.name, 200, "檔名", true);
    if (
      !/^[a-f0-9]{40}$/.test(a.sha) ||
      !/^[a-f0-9]{64}$/.test(a.sha256) ||
      !Number.isInteger(a.size) ||
      a.size < 1 ||
      a.size > MEDIA_LIMITS_.file ||
      ["self", "external", "unknown"].indexOf(a.origin) < 0
    )
      fail_("VALIDATION", "素材 metadata 不正確。");
    total += a.size;
  });
  if (total > MEDIA_LIMITS_.total)
    fail_("MEDIA_LIMIT", "單篇素材合計最多 10 MiB，不會自動壓縮或刪除原檔。");
  return items;
}
function validateLinks_(items) {
  if (!Array.isArray(items) || items.length > 10)
    fail_("VALIDATION", "每篇最多 10 個連結。");
  return items.map(function (link) {
    exact_(link, ["url", "status"]);
    text_(link.url, 2000, "URL", true);
    if (
      !/^https?:\/\/[^\s/?#]+(?:[/?#][^\s]*)?$/i.test(link.url) ||
      /[\u0000-\u0020\u007f]/.test(link.url) ||
      link.url.split("/")[2].indexOf("@") >= 0 ||
      link.status !== "not_fetched"
    )
      fail_(
        "VALIDATION",
        "連結僅支援不含帳密的 HTTP(S) URL；本版不擷取文章內容。",
      );
    return { url: link.url, status: "not_fetched" };
  });
}
function stageAttachment(p) {
  return rpc_(function () {
    exact_(p, ["noteId", "id", "name", "mimeType", "origin", "data"]);
    text_(p.name, 200, "檔名", true);
    text_(p.data, Math.ceil(MEDIA_LIMITS_.file / 3) * 4 + 4, "素材", true);
    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(p.data) || p.data.length % 4 !== 0)
      fail_("VALIDATION", "素材不是有效 Base64。");
    var path = assetPath_(p.noteId, p.id, p.mimeType),
      bytes = Utilities.base64Decode(p.data);
    if (!bytes.length || bytes.length > MEDIA_LIMITS_.file)
      fail_("MEDIA_LIMIT", "單一原始檔最多 5 MiB。請另選小檔，不會自動壓縮。");
    if (!validSignature_(bytes, p.mimeType))
      fail_("MEDIA_TYPE", "檔案內容與格式不符，原檔仍保留在裝置。");
    var sha = gitBlobSha_(bytes),
      sha256 = hexDigest_(Utilities.DigestAlgorithm.SHA_256, bytes);
    var asset = {
      id: p.id,
      provider: "github",
      path: path,
      sha: sha,
      sha256: sha256,
      mimeType: p.mimeType,
      size: bytes.length,
      name: p.name,
      origin: p.origin,
    };
    validateAttachments_([asset], p.noteId);
    return withWriteLock_(function () {
      var c = config_();
      ensurePrivate_(c);
      var prior = github_(c, "get", contentUrl_(path, c), null, true);
      if (prior) {
        if (prior.sha !== sha || prior.size !== bytes.length)
          fail_("CONFLICT", "素材 ID 已存在不同內容，不會覆寫原檔。");
        return asset;
      }
      var result = github_(
        c,
        "put",
        "/contents/" + path.split("/").map(encodeURIComponent).join("/"),
        {
          message: "Save original media " + p.id,
          content: p.data,
          branch: c.branch,
        },
      );
      if (!result || !result.content || result.content.sha !== sha)
        fail_(
          "GITHUB_RESPONSE",
          "原始素材保存結果未確認，請用同一份草稿重試。",
        );
      return asset;
    });
  });
}
function verifyAssetsExist_(c, items) {
  items.forEach(function (a) {
    var f = github_(c, "get", contentUrl_(a.path, c), null, true);
    if (!f || f.sha !== a.sha || f.size !== a.size)
      fail_("MEDIA_MISSING", "原始素材不存在或已變動；請保留草稿並重新上傳。");
  });
}
function readAsset_(c, asset) {
  var blob = github_(c, "get", "/git/blobs/" + asset.sha);
  if (
    !blob ||
    blob.encoding !== "base64" ||
    blob.size !== asset.size ||
    typeof blob.content !== "string"
  )
    fail_("MEDIA_MISSING", "無法讀取完整原始素材。");
  var data = blob.content.replace(/\s/g, ""),
    bytes = Utilities.base64Decode(data);
  if (
    bytes.length !== asset.size ||
    hexDigest_(Utilities.DigestAlgorithm.SHA_256, bytes) !== asset.sha256
  )
    fail_("MEDIA_MISSING", "原始素材校驗不符，不會送交 AI。");
  return {
    id: asset.id,
    mimeType: asset.mimeType === "audio/mp4" ? "audio/m4a" : asset.mimeType,
    data: data,
    size: asset.size,
    origin: asset.origin,
  };
}
function getAttachment(noteId, assetId) {
  return rpc_(function () {
    var c = config_();
    ensurePrivate_(c);
    var note = loadRecord_(c, "notes", noteId).record;
    var asset = (note.attachments || []).filter(function (a) {
      return a.id === assetId;
    })[0];
    if (!asset) fail_("NOT_FOUND", "此筆記沒有這份素材。");
    var data = readAsset_(c, asset);
    return { data: data.data, mimeType: asset.mimeType, name: asset.name };
  });
}
function captureInput_(record) {
  return {
    rawContent: record.rawContent,
    links: record.links || [],
    materials: (record.attachments || []).map(function (a) {
      return { id: a.id, name: a.name, mimeType: a.mimeType, origin: a.origin };
    }),
    confirmed: record.content,
    conversation: record.conversation || [],
  };
}
function modelForMedia_(c, media) {
  var images = media.some(function (a) {
      return a.mimeType.indexOf("image/") === 0;
    }),
    audio = media.some(function (a) {
      return a.mimeType.indexOf("audio/") === 0;
    });
  var p = PropertiesService.getScriptProperties().getProperties(),
    model =
      images && audio
        ? p.GEMINI_MULTIMODAL_MODEL
        : audio
          ? p.GEMINI_AUDIO_MODEL
          : images
            ? p.GEMINI_IMAGE_MODEL
            : null;
  if (model) {
    if (!/^[a-zA-Z0-9._-]+$/.test(model))
      fail_("CONFIG", "媒體模型 ID 不正確。");
    return Object.assign({}, c, { model: model });
  }
  return c;
}
function mediaForRecords_(c, records) {
  var media = [],
    total = 0,
    seen = {};
  records.forEach(function (r) {
    (r.attachments || []).forEach(function (a) {
      if (seen[a.id]) return;
      seen[a.id] = true;
      total += a.size;
      if (total > MEDIA_LIMITS_.total || media.length >= MEDIA_LIMITS_.count)
        fail_(
          "CONTEXT_LIMIT",
          "本次 AI 素材最多 4 份、合計 10 MiB，請縮小選擇。",
        );
      var data = readAsset_(c, a);
      data.noteId = r.id;
      media.push(data);
    });
  });
  return media;
}
function organizeNote(id) {
  return rpc_(function () {
    var c = config_();
    ensurePrivate_(c);
    var loaded = loadRecord_(c, "notes", id),
      r = loaded.record;
    if (
      !r.rawContent.trim() &&
      !(r.attachments || []).length &&
      !(r.conversation || []).some(function (m) {
        return m.role === "user";
      })
    )
      fail_(
        "LINK_NOT_FETCHED",
        "連結已保存，但尚未取得文章內容，不能摘要文章。",
      );
    var media = mediaForRecords_(c, [r]);
    var result = gemini_(
      modelForMedia_(c, media),
      "capture",
      captureInput_(r),
      [],
      media,
    );
    validateMediaOutput_(result.proposal, r);
    result.expectedSha = loaded.sha;
    result.noteId = r.id;
    return result;
  });
}
function validateMediaOutput_(content, record) {
  var assets = record.attachments || [],
    ids = assets.map(function (a) {
      return a.id;
    });
  (content.transcripts || []).forEach(function (t) {
    if (
      ids.indexOf(t.assetId) < 0 ||
      !assets.some(function (a) {
        return a.id === t.assetId && a.mimeType.indexOf("audio/") === 0;
      })
    )
      fail_("AI_OUTPUT", "轉錄引用了不存在的音訊。");
  });
  var human =
    record.rawContent.trim() || (record.content&&(record.content.judgments||[]).length) ||
    (record.conversation || []).some(function (m) {
      return m.role === "user";
    }) ||
    assets.some(function (a) {
      return a.mimeType.indexOf("audio/") === 0 && a.origin === "self";
    });
  if (
    !human &&
    (content.judgments.length ||
      content.actions.length ||
      (content.expressedThoughts || []).length)
  )
    fail_("AI_OUTPUT", "只有外部素材時，AI 不得捏造使用者想法、判斷或行動。");
}
function validateConversation_(messages) {
  if (!Array.isArray(messages) || messages.length > 20)
    fail_("CONVERSATION_LIMIT", "同篇最多保留 20 則對話，請另存新的對話記事。");
  var total = 0;
  messages.forEach(function (m) {
    exact_(m, ["role", "text", "model", "generatedAt", "promptVersion"]);
    if (["user", "assistant"].indexOf(m.role) < 0)
      fail_("VALIDATION", "對話角色不正確。");
    text_(m.text, m.role === "user" ? 3000 : 6500, "對話", true);
    total += m.text.length;
    if (m.role === "assistant") {
      text_(m.model, 120, "model", true);
      text_(m.generatedAt, 30, "generatedAt", true);
      text_(m.promptVersion, 200, "promptVersion", true);
      if (!isFinite(Date.parse(m.generatedAt)))
        fail_("VALIDATION", "對話時間不正確。");
    }
  });
  if (total > 20000)
    fail_("CONVERSATION_LIMIT", "同篇對話超過 20,000 字元，請另存新記事。");
  return messages;
}
function discussNote(id, question) {
  return rpc_(function () {
    text_(question, 3000, "想聊的話", true);
    var c = config_();
    ensurePrivate_(c);
    var loaded = loadRecord_(c, "notes", id),
      r = loaded.record;
    validateConversation_(r.conversation || []);
    if ((r.conversation || []).length >= 20)
      fail_("CONVERSATION_LIMIT", "這篇對話已達上限，請另存新記事。");
    var media = mediaForRecords_(c, [r]);
    var result = gemini_(
      modelForMedia_(c, media),
      "discussion",
      { noteId: id, note: captureInput_(r), question: question },
      [id],
      media,
    );
    result.expectedSha = loaded.sha;
    result.noteId = id;
    result.userMessage = question;
    return result;
  });
}
