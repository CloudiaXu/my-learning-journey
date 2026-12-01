function apiSchema_(schema) {
  var result = {};
  Object.keys(schema).forEach(function (k) {
    // Keep the provider's grammar small for nested review/plan outputs.
    // The full limits remain enforced by validateOutput_ after generation.
    if (["maxLength", "maxItems", "minItems"].indexOf(k) >= 0) return;
    var v = schema[k];
    if (k === "properties") {
      result[k] = {};
      Object.keys(v).forEach(function (name) {
        result[k][name] = apiSchema_(v[name]);
      });
    } else if (k === "items") result[k] = apiSchema_(v);
    else if (k === "required" && schema.properties)
      result[k] = Object.keys(schema.properties);
    else result[k] = v;
  });
  return result;
}
function prompt_(c, name) {
  if (
    ["system", "capture", "review", "planning", "discussion"].indexOf(name) < 0
  )
    fail_("VALIDATION", "未知的 Prompt。");
  var f = readFile_(c, "prompts/" + name + ".md");
  if (!f || f.text.length > 16000)
    fail_("PROMPT", "找不到有效的 Prompt，直接保存仍可使用。");
  return f;
}
function checkModel_(c) {
  var response;
  try {
    response = UrlFetchApp.fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/" +
        encodeURIComponent(c.model),
      { headers: { "x-goog-api-key": c.key }, muteHttpExceptions: true },
    );
  } catch (e) {
    fail_("AI_NETWORK", "Gemini 連線失敗。");
  }
  if (response.getResponseCode() !== 200)
    fail_(
      "AI_CONFIG",
      "模型不可用，請檢查 GEMINI_MODEL、API Key 與帳戶可用性。",
    );
  var model;
  try {
    model = JSON.parse(response.getContentText());
  } catch (e) {
    fail_("AI_OUTPUT", "模型資訊回應格式不正確。");
  }
  if (
    !Array.isArray(model.supportedGenerationMethods) ||
    model.supportedGenerationMethods.indexOf("generateContent") < 0
  )
    fail_("AI_CONFIG", "此模型不支援 generateContent。");
  return "available";
}
function gemini_(c, task, input, ids, media) {
  media = media || [];
  if (c.demo) return demoProposal_(task, input, ids);
  if (!c.key || !c.model)
    fail_("AI_CONFIG", "請設定 GEMINI_API_KEY 與 GEMINI_MODEL；仍可直接保存。");
  var system = prompt_(c, "system"),
    taskPrompt = prompt_(c, task);
  var payload = {
    systemInstruction: {
      parts: [{ text: system.text + "\n\n" + taskPrompt.text }],
    },
    contents: [
      {
        role: "user",
        parts: [{ text: JSON.stringify(input) }].concat(
          media.reduce(function (parts, asset) {
            return parts.concat([
              {
                text: JSON.stringify({
                  assetId: asset.id,
                  noteId: asset.noteId || null,
                  origin: asset.origin,
                  mimeType: asset.mimeType,
                }),
              },
              { inlineData: { mimeType: asset.mimeType, data: asset.data } },
            ]);
          }, []),
        ),
      },
    ],
    generationConfig: {
      responseMimeType: "application/json",
      responseJsonSchema: apiSchema_(SCHEMAS_[task]),
      maxOutputTokens: 8192,
    },
  };
  if (
    Utilities.newBlob(JSON.stringify(payload)).getBytes().length >
    18 * 1024 * 1024
  )
    fail_("CONTEXT_LIMIT", "本次 AI 請求過大，請減少素材。");
  var response;
  for (var attempt = 0; attempt < 2; attempt++) {
    try {
      response = UrlFetchApp.fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/" +
          encodeURIComponent(c.model) +
          ":generateContent",
        {
          method: "post",
          contentType: "application/json",
          headers: { "x-goog-api-key": c.key },
          payload: JSON.stringify(payload),
          muteHttpExceptions: true,
        },
      );
    } catch (e) {
      fail_("AI_NETWORK", "Gemini 連線中斷，原文仍保留。請稍後重試。");
    }
    var status = response.getResponseCode();
    if ((status === 429 || status >= 500) && attempt === 0) {
      Utilities.sleep(1000);
      continue;
    }
    if (status === 429)
      fail_("AI_QUOTA", "Gemini 額度或速率限制，請稍後再試或直接保存。");
    if (status === 400) {
      var providerMessage = "";
      try {
        providerMessage =
          JSON.parse(response.getContentText()).error.message || "";
      } catch (ignored) {}
      // Classify structural errors without returning provider text or secrets.
      if (/schema|too many states|constraint|nesting/i.test(providerMessage))
        fail_(
          "AI_SCHEMA",
          "Gemini 拒絕輸出契約（HTTP 400）。請更新為簡化的部署版本；原文仍保留。",
        );
    }
    if (status === 400 || status === 401 || status === 403 || status === 404)
      fail_(
        "AI_CONFIG",
        "Gemini 設定、模型或 Structured Output 契約不被接受（HTTP " +
          status +
          "），請檢查設定。",
      );
    if (status < 200 || status >= 300)
      fail_(
        "AI_HTTP",
        "Gemini 暫時無法完成（HTTP " + status + "），請直接保存或稍後重試。",
      );
    break;
  }
  var data;
  try {
    data = JSON.parse(response.getContentText());
  } catch (e) {
    fail_("AI_OUTPUT", "Gemini 回應不是有效 JSON。");
  }
  if (data.promptFeedback && data.promptFeedback.blockReason)
    fail_("AI_BLOCKED", "Gemini 無法處理這段內容，仍可直接保存原文。");
  var candidate = data.candidates && data.candidates[0];
  if (
    !candidate ||
    candidate.finishReason !== "STOP" ||
    !candidate.content ||
    !Array.isArray(candidate.content.parts)
  )
    fail_("AI_OUTPUT", "Gemini 回應不完整或受阻擋，原文仍保留。");
  var output = candidate.content.parts
    .filter(function (part) {
      return typeof part.text === "string" && !part.thought;
    })
    .map(function (part) {
      return part.text;
    })
    .join("");
  if (output.length > 100000) fail_("AI_OUTPUT", "Gemini 回應超出允許長度。");
  var parsed;
  try {
    parsed = JSON.parse(output);
  } catch (e) {
    fail_("AI_OUTPUT", "Gemini 回應無法解析，請重試或直接保存。");
  }
  validateOutput_(task, parsed, ids);
  return {
    proposal: parsed,
    model: c.model,
    generatedAt: new Date().toISOString(),
    promptVersion: system.sha + ":" + taskPrompt.sha,
    demo: false,
  };
}
function demoProposal_(task, input, ids) {
  var p;
  if (task === "capture") {
    p = emptyContent_();
    p.title = "示範整理（未呼叫 Gemini）";
    p.summary = "這是固定的示範提案，沒有分析你的原文。請自行修改後再保存。";
  } else if (task === "review")
    p = {
      title: "示範回顧",
      observations: [],
      openQuestions: [],
      optionalDirections: [],
      suggestedQuestion: "這些紀錄中，哪一段是你現在想重新理解的？",
    };
  else if (task === "discussion")
    p = {
      reply: "這是固定示範回覆，尚未分析你的素材或問題。",
      suggestedQuestion: "你現在最想保留哪一段想法？",
      relatedNoteIds: [],
    };
  else
    p = {
      title: "示範規劃",
      future: "",
      now: "",
      gaps: [],
      optionalActions: [],
      uncertainties: ["尚未分析選入資料；這是示範結果。"],
      tradeoffs: [],
      notNow: [],
      sourceIds: [],
      suggestedQuestion: "你目前最想探索的是什麼？",
    };
  return {
    proposal: validateOutput_(task, p, ids),
    model: "demo",
    generatedAt: new Date().toISOString(),
    promptVersion: "demo-v1",
    demo: true,
  };
}
