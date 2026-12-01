"use strict";
const $ = (id) => document.getElementById(id),
  KEY = "mlj-live-draft-v1";
const fields = {
  title: "標題",
  tags: "Tags（每行一個）",
  learnings: "學到的事（每行一項）",
  judgments: "原文中的個人判斷（每行一項）",
  connections: "原文中的連結（每行一項）",
  questions: "原有的未解問題（每行一項）",
  suggestedQuestion: "選填的反思問題",
  actions: "已表達或明確接受的下一步（每行一項）",
  aiSuggestions: "AI 建議／推論（每行一項）",
};
let draft = {
    reports: {},
    edit: null,
    raw: "",
    collection: "DevFest Taipei 2026",
    direction: "",
    ai: null,
    content: null,
    pending: null,
    theme: "light",
  },
  records = [],
  reviews = [],
  cursor = null,
  config = null,
  busy = false,
  edit = null,
  editPending = null,
  toastTimer;
function n(tag, text, cls) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (cls) e.className = cls;
  return e;
}
function notify(text) {
  $("toast").textContent = text;
  $("toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("toast").hidden = true), 7000);
}
function error(e) {
  notify(e.message || "服務無法完成，請保留草稿。");
  $("service-status").textContent = e.message || String(e);
  $("service-status").className = "status-error";
}
function clearServiceError() {
  if ($("service-status").classList.contains("status-error")) {
    $("service-status").textContent = "";
    $("service-status").className = "";
  }
}
function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(draft));
    return true;
  } catch {
    notify("無法保存本機草稿，請先複製文字。");
    return false;
  }
}
function rpc(method, ...args) {
  return new Promise((resolve, reject) => {
    if (!window.google?.script?.run) {
      reject(
        new Error(
          "此頁需透過 Apps Script Web App 開啟。靜態預覽不會保存至 GitHub。",
        ),
      );
      return;
    }
    const waiting = setTimeout(
      () => notify("服務仍在處理中，請勿重複送出；草稿會保留。"),
      45000,
    );
    google.script.run
      .withSuccessHandler((result) => {
        clearTimeout(waiting);
        if (result?.ok) {
          if (
            [
              "organizeCapture",
              "generateReview",
              "generatePlan",
              "saveNote",
              "saveReview",
              "savePlan",
            ].includes(method)
          )
            clearServiceError();
          resolve(result.data);
        } else
          reject(
            Object.assign(
              new Error(result?.error?.message || "服務回應異常。"),
              { code: result?.error?.code },
            ),
          );
      })
      .withFailureHandler(() => {
        clearTimeout(waiting);
        reject(new Error("連線結果未確認，請以同一份草稿重試。"));
      })
      [method](...args);
  });
}
function blank() {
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
function contentFields(root, content, prefix) {
  root.replaceChildren();
  const optional = n("details", undefined, "optional-fields");
  optional.append(n("summary", "補充整理欄位（選填）"));
  Object.entries(fields).forEach(([key, label]) => {
    const wrap = n("div", undefined, "field"),
      el = n(key === "title" ? "input" : "textarea");
    el.id = prefix + key;
    el.maxLength =
      key === "title" ? 200 : key === "suggestedQuestion" ? 500 : 20000;
    const l = n("label", label);
    l.htmlFor = el.id;
    el.value = Array.isArray(content[key])
      ? content[key].join("\n")
      : content[key] || "";
    wrap.append(l, el);
    if (key === "title" || content[key]?.length) root.append(wrap);
    else optional.append(wrap);
  });
  if (optional.children.length > 1) root.append(optional);
}
function readContent(prefix, summary) {
  const c = blank();
  c.summary = summary;
  Object.keys(fields).forEach((k) => {
    const v = $(prefix + k).value;
    c[k] = Array.isArray(c[k])
      ? v
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean)
      : v;
  });
  return c;
}
function updateCapture() {
  draft.raw = $("raw").value;
  draft.collection = $("collection").value;
  $("collection-label").textContent = draft.collection || "未分類";
  $("count").textContent = draft.raw.length + " 字";
  $("save").disabled = busy || !config || !draft.raw.trim();
  $("organize").disabled = busy || !config?.aiReady || !draft.raw.trim();
  $("save-as-new").hidden = !draft.pending;
  $("save-as-new").disabled = busy;
  $("save").textContent = draft.pending
    ? "重試保存同一份資料"
    : draft.ai
      ? "保存這個版本 ↗"
      : "直接保存 ↗";
  $("raw").disabled = busy || !!draft.pending;
  $("collection").disabled = busy || !!draft.pending;
  $("discard").disabled = busy || !!draft.pending;
  document
    .querySelectorAll("#proposal input,#proposal textarea")
    .forEach((el) => (el.disabled = busy || !!draft.pending));
}
try {
  draft = { ...draft, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
} catch {
  notify("本機草稿無法讀取，請檢查瀏覽器儲存設定。");
}
$("raw").value = draft.raw;
$("collection").value = draft.collection;
$("direction").value = draft.direction;
document.body.classList.toggle("dark", draft.theme === "dark");
$("today").textContent = new Intl.DateTimeFormat("zh-TW", {
  month: "long",
  day: "numeric",
  weekday: "long",
}).format(new Date());
function restoreProposal() {
  if (draft.ai && draft.content) {
    $("proposal").hidden = false;
    $("summary").value = draft.content.summary;
    contentFields($("content-fields"), draft.content, "capture-");
    document.querySelector(".proposal-label").textContent = draft.ai.demo
      ? "示範提案 · 未呼叫 Gemini"
      : "AI 整理提案 · 修改後才保存";
  } else $("proposal").hidden = true;
}
restoreProposal();
updateCapture();
$("raw").addEventListener("input", () => {
  draft.ai = null;
  draft.content = null;
  restoreProposal();
  updateCapture();
  $("draft-state").textContent = persist()
    ? "草稿已保存於此裝置"
    : "草稿未保存，請複製內容";
});
$("collection").addEventListener("input", () => {
  updateCapture();
  persist();
});
$("proposal").addEventListener("input", () => {
  if (draft.ai) {
    draft.content = readContent("capture-", $("summary").value);
    persist();
  }
});
$("organize").onclick = async () => {
  busy = true;
  updateCapture();
  const original = draft.raw;
  try {
    const result = await rpc("organizeCapture", original);
    if (draft.raw !== original) {
      notify("原文已改變，舊整理結果未套用。");
      return;
    }
    draft.ai = result;
    draft.content = structuredClone(result.proposal);
    persist();
    restoreProposal();
    notify(
      result.demo
        ? "已取得固定示範提案，未分析原文。"
        : "整理完成，請檢視個人判斷與 AI 建議後再保存。",
    );
  } catch (e) {
    error(e);
  } finally {
    busy = false;
    updateCapture();
  }
};
$("discard").onclick = () => {
  draft.ai = null;
  draft.content = null;
  restoreProposal();
  persist();
  updateCapture();
};
$("save").onclick = async () => {
  if (busy) return;
  busy = true;
  updateCapture();
  try {
    if (!draft.pending) {
      const content = draft.ai
        ? readContent("capture-", $("summary").value)
        : blank();
      if (!content.title) content.title = draft.raw.split("\n")[0].slice(0, 80);
      const { id } = await rpc("newRecordId");
      draft.pending = {
        id,
        requestId: crypto.randomUUID(),
        collection: draft.collection || "未分類",
        rawContent: draft.raw,
        content,
        ai: draft.ai,
      };
      if (!persist()) {
        draft.pending = null;
        throw new Error("請先恢復本機儲存或複製備份；尚未送出。");
      }
    }
    const saved = await rpc("saveNote", draft.pending);
    records = [
      saved,
      ...records.filter((x) => x.record.id !== saved.record.id),
    ];
    draft.raw = "";
    draft.ai = null;
    draft.content = null;
    draft.pending = null;
    persist();
    $("raw").value = "";
    restoreProposal();
    $("draft-state").textContent = "已保存至私人 GitHub";
    notify("已保存至私人 GitHub。");
    renderLibrary();
    renderSources();
  } catch (e) {
    if (
      ["VALIDATION", "AI_OUTPUT", "CONFIG", "PRIVATE_REPO", "ACCESS"].includes(
        e.code,
      )
    ) {
      draft.pending = null;
      persist();
    }
    error(e);
  } finally {
    busy = false;
    updateCapture();
  }
};
function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = n("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function markdownPreview(text, root) {
  root.replaceChildren();
  let code = false;
  let pre;
  for (const line of text.split("\n")) {
    if (line.startsWith("```")) {
      code = !code;
      if (code) {
        pre = n("pre", undefined, "record-content");
        root.append(pre);
      }
      continue;
    }
    if (code) {
      pre.textContent += line + "\n";
      continue;
    }
    const match = /^(#{1,3})\s+(.*)$/.exec(line);
    root.append(
      n(
        match ? "h" + Math.min(match[1].length + 1, 4) : "p",
        match ? match[2] : line,
        "record-content",
      ),
    );
  }
}
function renderLibrary() {
  const q = $("search").value.toLocaleLowerCase(),
    tag = $("tag").value.trim().toLocaleLowerCase(),
    root = $("notes");
  root.replaceChildren();
  const dateFmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: config?.timeZone || "Asia/Taipei",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const filtered = records.filter(({ record: r }) => {
    const date = dateFmt.format(new Date(r.createdAt));
    return (
      (!$("from").value || date >= $("from").value) &&
      (!$("to").value || date <= $("to").value) &&
      (!tag ||
        r.content.tags.some((t) => t.toLocaleLowerCase().includes(tag))) &&
      JSON.stringify([r.rawContent, r.content, r.collection])
        .toLocaleLowerCase()
        .includes(q)
    );
  });
  $("library-status").textContent =
    `已載入 ${records.length} 篇；搜尋及篩選適用於已載入範圍。`;
  $("more").hidden = !cursor;
  if (!filtered.length)
    root.append(
      n(
        "p",
        records.length
          ? "沒有符合的筆記，可調整條件或載入更多。"
          : "還沒有筆記。先留下今天的一句話。",
        "empty",
      ),
    );
  filtered.forEach((item) => {
    const r = item.record,
      card = n("article", undefined, "note");
    card.append(
      n(
        "small",
        new Date(r.createdAt).toLocaleString("zh-TW", {
          timeZone: config?.timeZone || "Asia/Taipei",
        }) +
          " / " +
          r.collection,
      ),
      n("h2", r.title),
      n("p", r.content.tags.join(" · "), "tags"),
    );
    const preview = n("div");
    markdownPreview(r.content.summary || r.rawContent, preview);
    card.append(preview);
    if (r.ai)
      card.append(
        n(
          "small",
          r.ai.demo
            ? "含示範整理；未呼叫 Gemini"
            : "含 AI 提案，已由使用者確認保存",
        ),
      );
    const details = n("details");
    details.append(n("summary", "原始紀錄與完整內容"));
    const full = n("div");
    full.append(n("h3", "原始紀錄"), n("p", r.rawContent, "record-content"));
    Object.entries(r.content)
      .filter(
        ([k, v]) => !["title", "summary", "tags"].includes(k) && v?.length,
      )
      .forEach(([k, v]) =>
        full.append(
          n("h3", fields[k] || k),
          n("p", Array.isArray(v) ? v.join("\n") : v, "record-content"),
        ),
      );
    details.append(full);
    card.append(details);
    const editButton = n("button", "編輯確認內容", "text-button");
    editButton.onclick = () => openEditor(item);
    const exportButton = n("button", "下載 Markdown", "text-button");
    exportButton.onclick = () =>
      download(
        r.id + ".md",
        "# " +
          r.title +
          "\n\n## 原始紀錄\n\n" +
          r.rawContent +
          "\n\n## 確認內容\n\n" +
          JSON.stringify(r.content, null, 2),
        "text/markdown",
      );
    card.append(editButton, exportButton);
    root.append(card);
  });
}
async function loadNotes(more = false) {
  $("refresh").disabled = true;
  $("more").disabled = true;
  try {
    const page = await rpc("listNotes", more ? cursor : null);
    records = more
      ? [
          ...records,
          ...page.items.filter(
            (x) => !records.some((y) => y.record.id === x.record.id),
          ),
        ]
      : page.items;
    cursor = page.nextCursor;
    renderLibrary();
    renderSources();
  } catch (e) {
    error(e);
  } finally {
    $("refresh").disabled = false;
    $("more").disabled = false;
  }
}
function openEditor(item, restored = false) {
  if (editPending && !restored) {
    notify("請先重試或確認上一筆編輯結果。");
    return;
  }
  edit = item;
  const content = restored ? draft.edit.content : item.record.content;
  const root = $("edit-fields");
  contentFields(root, content, "edit-");
  const label = n("label", "整理重點"),
    summary = n("textarea");
  label.htmlFor = "edit-summary";
  summary.id = "edit-summary";
  summary.value = content.summary;
  summary.maxLength = 6000;
  root.prepend(label, summary);
  $("note-editor").hidden = false;
  $("edit-status").textContent = "";
  $("note-editor").scrollIntoView({ block: "start" });
  if (!restored) {
    draft.edit = { item, content: structuredClone(content), pending: null };
    persist();
  }
}
$("edit-save").onclick = async () => {
  if (!edit) return;
  $("edit-save").disabled = true;
  try {
    if (!editPending) {
      editPending = {
        id: edit.record.id,
        requestId: crypto.randomUUID(),
        expectedSha: edit.sha,
        collection: edit.record.collection,
        rawContent: edit.record.rawContent,
        content: readContent("edit-", $("edit-summary").value),
        ai: null,
      };
      draft.edit.pending = editPending;
      if (!persist()) {
        editPending = null;
        throw new Error("本機草稿無法保存，請先複製文字。");
      }
    }
    const saved = await rpc("saveNote", editPending);
    records = records.map((x) => (x.record.id === saved.record.id ? saved : x));
    edit = null;
    editPending = null;
    draft.edit = null;
    persist();
    $("note-editor").hidden = true;
    renderLibrary();
    notify("修改已保存至 GitHub。");
  } catch (e) {
    $("edit-status").textContent = e.message;
    error(e);
  } finally {
    $("edit-save").disabled = false;
  }
};
$("edit-cancel").onclick = () => {
  if (
    editPending &&
    !confirm(
      "保存結果可能尚未確認。要關閉編輯嗎？請先複製文字，並重新載入比較遠端。",
    )
  )
    return;
  edit = null;
  editPending = null;
  draft.edit = null;
  persist();
  $("note-editor").hidden = true;
};
function renderSources() {
  for (const [prefix, items] of [
    ["review", records],
    ["plan", [...records, ...reviews]],
  ]) {
    const root = $(prefix + "-sources"),
      selected = new Set(
        [...root.querySelectorAll("input:checked")].map((x) => x.value),
      );
    root.replaceChildren();
    root.className = "sources";
    if (!items.length)
      root.append(
        n("p", "尚無可選來源。先在記事保存，再到知識庫載入。", "muted"),
      );
    items.forEach(({ record: r }) => {
      const label = n("label", undefined, "source-choice"),
        box = n("input");
      box.type = "checkbox";
      box.value = r.kind + "/" + r.id;
      box.checked = selected.has(box.value);
      label.append(
        box,
        n("span", (r.kind === "reviews" ? "回顧：" : "") + r.title),
      );
      root.append(label);
    });
  }
}
function reportText(task, p) {
  if (task === "review") {
    return (
      p.observations
        .map((o) => `## ${o.kind}\n${o.text}\n來源：${o.sourceIds.join(", ")}`)
        .join("\n\n") +
      (p.openQuestions.length
        ? "\n\n## 未解問題\n" + p.openQuestions.join("\n")
        : "") +
      (p.optionalDirections.length
        ? "\n\n## 可選方向\n" +
          p.optionalDirections
            .map((o) => o.text + "\n來源：" + o.sourceIds.join(", "))
            .join("\n\n")
        : "") +
      (p.suggestedQuestion ? "\n\n## 選填問題\n" + p.suggestedQuestion : "")
    );
  }
  return [
    "future",
    "now",
    "gaps",
    "optionalActions",
    "uncertainties",
    "tradeoffs",
    "notNow",
    "suggestedQuestion",
  ]
    .map((k, i) => {
      const labels = [
        "Future：期望狀態",
        "Now：目前狀態",
        "Gap：差距",
        "Action：可選行動",
        "不確定性",
        "取捨",
        "暫不投入",
        "選填問題",
      ];
      const v = p[k];
      if (!v?.length) return "";
      return (
        "## " +
        labels[i] +
        "\n" +
        (Array.isArray(v)
          ? v
              .map((x) =>
                typeof x === "string"
                  ? x
                  : x.text + "\n來源：" + x.sourceIds.join(", "),
              )
              .join("\n\n")
          : v)
      );
    })
    .filter(Boolean)
    .join("\n\n");
}
async function generate(task, restored = false) {
  if (
    !restored &&
    draft.reports[task] &&
    !confirm(
      "這個頁面有未完成或已保存的提案，確定重新產生嗎？請先下載或保存需要的內容。",
    )
  )
    return;
  const button = $(task + "-generate"),
    root = $(task + "-result");
  button.disabled = true;
  try {
    const selected = [
      ...$(task + "-sources").querySelectorAll("input:checked"),
    ].map((el) => {
      const [kind, id] = el.value.split("/");
      return { kind, id };
    });
    const intent =
      task === "review" ? $("review-intent").value : $("direction").value;
    const result = restored
      ? draft.reports[task].result
      : await rpc(task === "review" ? "generateReview" : "generatePlan", {
          intent,
          selected,
        });
    if (!restored) {
      draft.reports[task] = {
        result,
        title: result.proposal.title,
        body:
          reportText(task, result.proposal) || "資料仍不足，先保留這份探索。",
        pending: null,
        saved: false,
      };
      persist();
    }
    root.replaceChildren();
    root.hidden = false;
    root.append(
      n(
        "p",
        result.demo
          ? "固定示範結果，未分析選入內容。"
          : "AI 提案，請自行修改再保存。",
        "muted",
      ),
    );
    const title = n("input");
    title.id = task + "-title";
    title.value = draft.reports[task].title;
    title.maxLength = 200;
    const titleLabel = n("label", "標題");
    titleLabel.htmlFor = title.id;
    const body = n("textarea", undefined, "report-body");
    body.id = task + "-body";
    body.value = draft.reports[task].body;
    body.maxLength = 30000;
    const bodyLabel = n("label", "可修改的內容");
    bodyLabel.htmlFor = body.id;
    const preview = n("div");
    const previewButton = n("button", "預覽 Markdown", "secondary");
    previewButton.onclick = () => markdownPreview(body.value, preview);
    const save = n("button", "確認保存到 GitHub", "primary"),
      status = n("p", "");
    root.append(
      titleLabel,
      title,
      bodyLabel,
      body,
      previewButton,
      save,
      status,
      preview,
    );
    root.append(
      n(
        "p",
        "來源：" +
          (result.sources.map((s) => s.id).join(", ") || "本輪提供的方向"),
        "muted",
      ),
    );
    let pending = draft.reports[task].pending;
    if (pending) {
      title.disabled = true;
      body.disabled = true;
    }
    if (draft.reports[task].saved) {
      save.hidden = true;
      status.textContent = "已保存至私人 GitHub。";
    }
    const remember = () => {
      draft.reports[task].title = title.value;
      draft.reports[task].body = body.value;
      persist();
    };
    title.oninput = remember;
    body.oninput = remember;
    save.onclick = async () => {
      save.disabled = true;
      title.disabled = true;
      body.disabled = true;
      try {
        if (!pending) {
          const { id } = await rpc("newRecordId");
          const { sources, intent, ...generated } = result;
          pending = {
            id,
            requestId: crypto.randomUUID(),
            collection: task === "review" ? "回顧" : "未來規劃",
            title: title.value,
            body: body.value,
            sources,
            generated,
            intent,
          };
          draft.reports[task].pending = pending;
          if (!persist()) {
            pending = null;
            draft.reports[task].pending = null;
            throw new Error("本機草稿無法保存，請先複製文字。");
          }
        }
        const saved = await rpc(
          task === "review" ? "saveReview" : "savePlan",
          pending,
        );
        status.textContent = "已保存至私人 GitHub。";
        draft.reports[task].saved = true;
        persist();
        if (task === "review") {
          reviews = [
            saved,
            ...reviews.filter((x) => x.record.id !== saved.record.id),
          ];
          renderSources();
        }
        save.hidden = true;
      } catch (e) {
        status.textContent = e.message;
        error(e);
        save.disabled = false;
      }
    };
    root.scrollIntoView({ block: "start" });
  } catch (e) {
    error(e);
  } finally {
    button.disabled = false;
  }
}
$("review-generate").onclick = () => generate("review");
$("plan-generate").onclick = () => generate("plan");
$("direction").addEventListener("input", () => {
  draft.direction = $("direction").value;
  persist();
});
$("theme").onclick = () => {
  draft.theme = draft.theme === "dark" ? "light" : "dark";
  document.body.classList.toggle("dark", draft.theme === "dark");
  persist();
};
$("export").onclick = () =>
  download(
    "learning-journey-loaded.json",
    JSON.stringify({ records, reviews, draft }, null, 2),
    "application/json",
  );
$("clear").onclick = () => {
  if (!confirm("清除這個瀏覽器的草稿？GitHub 筆記不會刪除。")) return;
  localStorage.removeItem(KEY);
  location.reload();
};
$("refresh").onclick = () => loadNotes();
$("more").onclick = () => loadNotes(true);
["search", "from", "to", "tag"].forEach((id) =>
  $(id).addEventListener("input", renderLibrary),
);
$("check").onclick = async () => {
  $("check").disabled = true;
  try {
    const result = await rpc("testConnections");
    $("service-status").className = "";
    $("service-status").textContent =
      "GitHub：私人 Repository ✓\nGemini：" + result.gemini;
  } catch (e) {
    error(e);
  } finally {
    $("check").disabled = false;
  }
};
function route() {
  const name = ["capture", "library", "review", "plan"].includes(
    location.hash.slice(1),
  )
    ? location.hash.slice(1)
    : "capture";
  document
    .querySelectorAll(".view")
    .forEach((el) => (el.hidden = el.id !== name));
  document.querySelectorAll("nav a").forEach((a) => {
    const active = a.hash === "#" + name;
    a.classList.toggle("active", active);
    if (active) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  if (name === "library") renderLibrary();
}
window.addEventListener("hashchange", route);
window.addEventListener("storage", (e) => {
  if (e.key === KEY) {
    busy = true;
    updateCapture();
    notify("另一分頁已更新草稿，請複製目前文字後重新載入，避免互相覆蓋。");
  }
});
window.addEventListener("beforeunload", (e) => {
  if (busy || editPending) {
    e.preventDefault();
    e.returnValue = "";
  }
});
route();
(async () => {
  try {
    config = await rpc("getAppConfig");
    $("connection").textContent =
      config.mode === "demo"
        ? "GitHub 私人儲存 · AI 示範模式"
        : "Apps Script · GitHub 私人儲存";
    if (config.missing.length) notify("缺少設定：" + config.missing.join(", "));
    if (!config.aiReady) notify("Gemini 尚未設定，仍可直接保存至 GitHub。");
    if (draft.pending) notify("發現上次尚未確認的保存，請重試同一份資料。");
    updateCapture();
    await loadNotes();
    if (draft.edit) {
      openEditor(draft.edit.item, true);
      editPending = draft.edit.pending;
    }
    for (const task of ["review", "plan"])
      if (draft.reports[task]) await generate(task, true);
    try {
      const r = await rpc("listReviews", null);
      reviews = r.items;
      renderSources();
    } catch (e) {
      error(e);
    }
  } catch (e) {
    $("connection").textContent = "靜態預覽／服務未連線";
    error(e);
  }
})();

$("download-draft").onclick = () =>
  download(
    "learning-journey-draft.json",
    JSON.stringify(draft, null, 2),
    "application/json",
  );
$("save-as-new").onclick = () => {
  if (
    !confirm(
      "上次保存可能已成功。建議先到知識庫重新載入比較；另存可能產生重複筆記。確認仍要另存嗎？",
    )
  )
    return;
  draft.pending = null;
  persist();
  updateCapture();
};

$("edit-fields").addEventListener("input", () => {
  if (draft.edit) {
    draft.edit.content = readContent("edit-", $("edit-summary").value);
    persist();
  }
});
