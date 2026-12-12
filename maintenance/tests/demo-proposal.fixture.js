// Local test fixture only; excluded from production build.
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
