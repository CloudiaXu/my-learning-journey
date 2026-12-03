function config_() {
  var p = PropertiesService.getScriptProperties().getProperties();
  var c = {
    owner: p.GITHUB_OWNER || "",
    repo: p.GITHUB_REPO || "",
    branch: p.GITHUB_BRANCH || "main",
    token: p.GITHUB_TOKEN || "",
    key: p.GEMINI_API_KEY || "",
    model: p.GEMINI_MODEL || "",
    demo: p.DEMO_MODE === "true",
    ownerEmail: p.OWNER_EMAIL || "",
    timeZone: p.TIME_ZONE || "Asia/Taipei",
  };
  if (c.owner && !/^[a-zA-Z0-9-]+$/.test(c.owner))
    fail_("CONFIG", "GITHUB_OWNER 設定不正確。");
  if (c.repo && !/^[a-zA-Z0-9_.-]+$/.test(c.repo))
    fail_("CONFIG", "GITHUB_REPO 設定不正確。");
  if (c.model && !/^[a-zA-Z0-9._-]+$/.test(c.model))
    fail_("CONFIG", "GEMINI_MODEL 請只填模型 ID。");
  return c;
}
function assertOwner_() {
  var active = Session.getActiveUser().getEmail(),
    effective = Session.getEffectiveUser().getEmail();
  var owner =
    PropertiesService.getScriptProperties().getProperty("OWNER_EMAIL");
  if (
    !active ||
    !effective ||
    active.toLowerCase() !== effective.toLowerCase() ||
    !owner ||
    owner.toLowerCase() !== effective.toLowerCase()
  )
    fail_(
      "ACCESS",
      "僅限 OWNER_EMAIL 指定的專案擁有者使用。請以本人執行、僅本人可存取方式部署。",
    );
}
function requireGitHub_(c) {
  if (!c.owner || !c.repo || !c.token)
    fail_(
      "CONFIG",
      "請在 Script Properties 設定 GitHub owner、repo 與 token。",
    );
}
function rpc_(fn) {
  try {
    assertOwner_();
    return { ok: true, data: fn() };
  } catch (e) {
    return {
      ok: false,
      error: {
        code: e.code || "INTERNAL",
        message: e.code
          ? e.message
          : "服務暫時無法完成，草稿仍保留。請稍後重試。",
      },
    };
  }
}
function doGet() {
  try {
    assertOwner_();
    return HtmlService.createTemplateFromFile("Index")
      .evaluate()
      .setTitle("My Learning Journey")
      .addMetaTag("viewport", "width=device-width, initial-scale=1, viewport-fit=cover");
  } catch (e) {
    return HtmlService.createHtmlOutput(
      "無法存取。請確認 OWNER_EMAIL、目前 Google 帳號及 Web App 僅限本人存取的部署設定。",
    );
  }
}
function include_(name) {
  if (["Styles", "Client", "Media"].indexOf(name) < 0)
    fail_("ACCESS", "不支援的頁面。");
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}
function getAppConfig() {
  return rpc_(function () {
    var c = config_();
    return {
      mode: c.demo ? "demo" : "live",
      model: c.model,
      timeZone: c.timeZone,
      repository: c.owner + "/" + c.repo,
      missing: [
        "GITHUB_OWNER",
        "GITHUB_REPO",
        "GITHUB_TOKEN",
        "OWNER_EMAIL",
      ].filter(function (k) {
        return !PropertiesService.getScriptProperties().getProperty(k);
      }),
      aiReady: c.demo || !!(c.key && c.model),
    };
  });
}
function newRecordId() {
  return rpc_(function () {
    return { id: newId_() };
  });
}
function testConnections() {
  return rpc_(function () {
    var c = config_();
    ensurePrivate_(c);
    var ai = c.demo
      ? "demo"
      : !c.key || !c.model
        ? "not-configured"
        : checkModel_(c);
    return {
      github: "private",
      gemini: ai,
      repository: c.owner + "/" + c.repo,
    };
  });
}
