function github_(c, method, path, body, allow404) {
  requireGitHub_(c);
  var options = {
    method: method,
    headers: {
      Authorization: "Bearer " + c.token,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    muteHttpExceptions: true,
  };
  if (body) {
    options.contentType = "application/json";
    options.payload = JSON.stringify(body);
  }
  var response;
  try {
    response = UrlFetchApp.fetch(
      "https://api.github.com/repos/" +
        encodeURIComponent(c.owner) +
        "/" +
        encodeURIComponent(c.repo) +
        path,
      options,
    );
  } catch (e) {
    fail_("NETWORK", "GitHub 連線結果未確認；請保留草稿並使用同一筆資料重試。");
  }
  var code = response.getResponseCode();
  if (code === 404 && allow404) return null;
  if (code === 409 || code === 422)
    fail_(
      "CONFLICT",
      "遠端版本已變動或請求衝突，請重新載入並比較，不會自動覆蓋。",
    );
  if (code === 401 || code === 403)
    fail_(
      "GITHUB_ACCESS",
      "GitHub 權限不足或額度暫不可用；請檢查 Token 的 repo 與 Contents 權限。",
    );
  if (code === 429) fail_("RATE_LIMIT", "GitHub 暫時限流，請稍後重試。");
  if (code < 200 || code >= 300)
    fail_(
      "GITHUB_HTTP",
      "GitHub 暫時無法完成（HTTP " + code + "），請保留草稿。",
    );
  try {
    return JSON.parse(response.getContentText());
  } catch (e) {
    fail_("GITHUB_RESPONSE", "GitHub 回應格式異常。");
  }
}
function ensurePrivate_(c) {
  var repo = github_(c, "get", "");
  if (!repo || repo.private !== true)
    fail_(
      "PRIVATE_REPO",
      "記事只允許保存於私人 Repository，請先修改 GitHub 可見性。",
    );
}
function contentUrl_(path, c) {
  return (
    "/contents/" +
    path.split("/").map(encodeURIComponent).join("/") +
    "?ref=" +
    encodeURIComponent(c.branch)
  );
}
function readFile_(c, path) {
  var f = github_(c, "get", contentUrl_(path, c), null, true);
  if (!f) return null;
  if (
    f.type !== "file" ||
    f.encoding !== "base64" ||
    typeof f.content !== "string" ||
    f.size > 300000
  )
    fail_("DATA_FORMAT", "檔案大小或格式不受支援。");
  return {
    text: Utilities.newBlob(
      Utilities.base64Decode(f.content.replace(/\s/g, "")),
    ).getDataAsString("UTF-8"),
    sha: f.sha,
    path: path,
  };
}
function loadRecord_(c, kind, id) {
  var path = recordPath_(kind, id),
    file = readFile_(c, path);
  if (!file) fail_("NOT_FOUND", "找不到這筆資料。");
  var record = parseRecord_(file.text);
  if (record.id !== id || record.kind !== kind)
    fail_("DATA_FORMAT", "檔案路徑與內容不一致。");
  return { record: record, sha: file.sha, path: path };
}
function writeRecord_(c, record, p, existing) {
  var path = recordPath_(record.kind, record.id),
    digest = submissionDigest_(p);
  if (existing && existing.record.requestId === p.requestId) {
    if (existing.record.submissionDigest === digest) return existing;
    fail_("CONFLICT", "相同送出識別碼的內容已改變，請重新載入或另存新筆記。");
  }
  if (existing && existing.sha !== p.expectedSha)
    fail_("CONFLICT", "這筆資料已被修改。請保留本地文字並重新載入比較。");
  if (!existing && p.expectedSha)
    fail_("CONFLICT", "遠端資料已不存在，請另存新筆記。");
  record.submissionDigest = digest;
  var markdown = serialize_(record);
  if (Utilities.newBlob(markdown).getBytes().length > 300000)
    fail_("VALIDATION", "整理內容超出單篇檔案大小，請精簡內容後保存。");
  var request = {
    message: (existing ? "Update " : "Create ") + record.kind + " " + record.id,
    content: Utilities.base64Encode(markdown, Utilities.Charset.UTF_8),
    branch: c.branch,
  };
  if (existing) request.sha = existing.sha;
  var result = github_(
    c,
    "put",
    "/contents/" + path.split("/").map(encodeURIComponent).join("/"),
    request,
  );
  if (!result || !result.content || !result.content.sha)
    fail_("GITHUB_RESPONSE", "保存結果未確認，請使用同一筆草稿重試。");
  return { record: record, sha: result.content.sha, path: path };
}
function withWriteLock_(fn) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000))
    fail_("BUSY", "另一筆資料正在保存，請稍後以同一份草稿重試。");
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}
function existingRecord_(c, kind, id) {
  var f = readFile_(c, recordPath_(kind, id));
  if (!f) return null;
  var r = parseRecord_(f.text);
  if (r.id !== id || r.kind !== kind) fail_("DATA_FORMAT", "資料路徑不一致。");
  return { record: r, sha: f.sha, path: f.path };
}
function listRecords_(c, kind, cursor) {
  if (["notes", "reviews", "plans"].indexOf(kind) < 0)
    fail_("VALIDATION", "未知的資料種類。");
  cursor = cursor || "";
  if (typeof cursor !== "string" || cursor.length > 250)
    fail_("VALIDATION", "分頁資料不正確。");
  var tree = github_(
    c,
    "get",
    "/git/trees/" + encodeURIComponent(c.branch) + "?recursive=1",
  );
  if (!tree || tree.truncated || !Array.isArray(tree.tree))
    fail_(
      "LIBRARY_LIMIT",
      "Repository 檔案過多，無法完整列舉；請縮小資料庫或調整列舉策略。",
    );
  var paths = tree.tree
    .filter(function (e) {
      return (
        e.type === "blob" &&
        e.path.indexOf(kind + "/") === 0 &&
        /\.md$/.test(e.path)
      );
    })
    .map(function (e) {
      return e.path;
    })
    .filter(function (path) {
      var id = path.split("/").pop().slice(0, -3);
      try {
        return recordPath_(kind, id) === path;
      } catch (e) {
        return false;
      }
    })
    .sort()
    .reverse();
  if (paths.length > MLJ_LIMITS_.records)
    fail_("LIBRARY_LIMIT", "此版本最多列舉 2,000 筆，請依年度分庫。");
  if (cursor)
    paths = paths.filter(function (p) {
      return p < cursor;
    });
  var page = paths.slice(0, MLJ_LIMITS_.page),
    items = page.map(function (path) {
      var id = path.split("/").pop().slice(0, -3);
      return loadRecord_(c, kind, id);
    });
  return {
    items: items,
    nextCursor: paths.length > page.length ? page[page.length - 1] : null,
  };
}
