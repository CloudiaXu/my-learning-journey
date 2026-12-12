function config_() {
  var p = PropertiesService.getScriptProperties().getProperties();
  var pair = String(p.REPO || "").trim().split("/");
  if (p.REPO && pair.length !== 2)
    fail_("CONFIG", "REPO 請填「GitHub 帳號/repo 名稱」，例如 my-name/my-learning-journey。");
  var c = {
    owner: p.GITHUB_OWNER || (p.REPO ? pair[0] : ""),
    repo: p.GITHUB_REPO || (p.REPO ? pair[1] : ""),
    branch: p.GITHUB_BRANCH || "main",
    token: p.GITHUB_TOKEN || "",
    key: p.GEMINI_API_KEY || "",
    model: p.GEMINI_MODEL || "",
    ownerEmail: p.OWNER_EMAIL || "",
    timeZone: p.TIME_ZONE || "Asia/Taipei",
  };
  if (c.owner && !/^[a-zA-Z0-9-]+$/.test(c.owner))
    fail_("CONFIG", "REPO 的 GitHub 帳號設定不正確。");
  if (c.repo && !/^[a-zA-Z0-9_.-]+$/.test(c.repo))
    fail_("CONFIG", "REPO 的 repo 名稱設定不正確。");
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
      "請在指令碼屬性設定 REPO（帳號/repo）與 GITHUB_TOKEN。",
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
    var iconUrl = PropertiesService.getScriptProperties().getProperty("APP_ICON_URL") ||
      "https://raw.githubusercontent.com/CloudiaXu/my-learning-journey/main/assets/icons/icon-512.png";
    return HtmlService.createHtmlOutputFromFile("Index")
      .setTitle("My Learning Journey")
      // HtmlService owns the outer page; iframe link tags cannot configure its favicon.
      // A favicon is not a guarantee of an iOS/Android Home Screen icon.
      .setFaviconUrl(iconUrl)
      .addMetaTag("apple-mobile-web-app-capable", "yes")
      .addMetaTag("mobile-web-app-capable", "yes")
      .addMetaTag("viewport", "width=device-width, initial-scale=1, viewport-fit=cover");
  } catch (e) {
    return HtmlService.createHtmlOutput(
      "無法存取。請確認 OWNER_EMAIL、目前 Google 帳號及 Web App 僅限本人存取的部署設定。",
    );
  }
}
function getAppConfig() {
  return rpc_(function () {
    var c = config_();
    return {
      mode: "live",
      model: c.model,
      timeZone: c.timeZone,
      repository: c.owner + "/" + c.repo,
      missing: (c.owner && c.repo ? [] : ["REPO"]).concat(
        ["GITHUB_TOKEN", "OWNER_EMAIL"].filter(function (k) {
          return !PropertiesService.getScriptProperties().getProperty(k);
        }),
      ),
      aiReady: !!(c.key && c.model),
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
    var ai = !c.key || !c.model ? "not-configured" : checkModel_(c);
    return {
      github: "private",
      gemini: ai,
      repository: c.owner + "/" + c.repo,
    };
  });
}
