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
  externalKnowledge: "外部知識（不代表我認同）",
  expressedThoughts: "我表達的想法",
  uncertainties: "辨識不確定的地方",
};
let draft = {
    reports: {},
    media: [],
    linksText: "",
    draftRecordId: null,
    edit: null,
    chat: null,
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
let media = null;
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
              "discussNote",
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
    externalKnowledge: [],
    expressedThoughts: [],
    uncertainties: [],
    transcripts: [],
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
  (content.transcripts || []).forEach((t, i) => {
    const wrap = n("div", undefined, "field"),
      label = n(
        "label",
        "語音轉錄（可修改，素材 " + t.assetId.slice(0, 8) + "）",
      ),
      el = n("textarea");
    el.id = prefix + "transcript-" + i;
    el.maxLength = 20000;
    el.value = t.text;
    label.htmlFor = el.id;
    wrap.append(label, el);
    root.append(wrap);
  });
}
function readContent(prefix, summary) {
  const previous = prefix === "edit-" ? draft.edit?.content : draft.content;
  const c = { ...blank(), ...structuredClone(previous || {}) };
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
  c.transcripts = (c.transcripts || []).map((t, i) => ({
    ...t,
    text: $(prefix + "transcript-" + i)?.value ?? t.text,
  }));
  return c;
}
function hasCapture() {
  return !!(
    draft.raw.trim() ||
    (draft.media || []).length ||
    draft.linksText.trim()
  );
}
function updateCapture() {
  draft.raw = $("raw").value;
  draft.collection = $("collection").value;
  $("collection-label").textContent = draft.collection || "未分類";
  $("count").textContent = draft.raw.length + " 字";
  $("save").disabled = busy || media?.adding || media?.finalizing || !config;
  $("organize").disabled = busy || media?.adding || media?.finalizing || !config?.aiReady;
  $("save-as-new").hidden = !draft.pending;
  $("save-as-new").disabled = busy;
  $("save").textContent = draft.pending
    ? "重試保存同一份資料"
    : draft.ai
      ? "保存這個版本 ↗"
      : "留下這一刻 ↗";
  document
    .querySelectorAll(".capture-tools button,#capture-links")
    .forEach((el) => (el.disabled = busy || !!draft.pending));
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
$("capture-links").value = draft.linksText;
$("link-panel").hidden = !draft.linksText;
media = new JourneyMedia({
  getDraft: () => draft,
  persist,
  notify,
  onChange: () => {
    draft.ai = null;
    draft.content = null;
    restoreProposal();
    updateCapture();
    persist();
  },
  isBusy: () => busy || !!draft.pending,
});
media.ready.then(() => media.render()).catch(error);
$("take-photo").onclick = () => $("camera-file").click();
$("pick-images").onclick = () => $("image-files").click();
$("pick-audio").onclick = () => $("audio-files").click();
for (const [id, origin] of [
  ["camera-file", "external"],
  ["image-files", "external"],
  ["audio-files", "unknown"],
])
  $(id).onchange = async () => {
    await media.add([...$(id).files], origin);
    $(id).value = "";
  };
$("record-audio").onclick = () => media.toggleRecording();
$("add-link").onclick = () => {
  $("link-panel").hidden = !$("link-panel").hidden;
  if (!$("link-panel").hidden) $("capture-links").focus();
};
$("capture-links").oninput = () => {
  draft.linksText = $("capture-links").value;
  updateCapture();
  persist();
};
$("raw").addEventListener("paste", (e) => {
  const files = [...e.clipboardData.items]
    .filter((x) => x.kind === "file")
    .map((x) => x.getAsFile())
    .filter(Boolean);
  if (files.length) {
    e.preventDefault();
    media.add(files, "external");
  }
});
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
$("organize").onclick = () => saveCapture(true);
document.querySelector(".more-tools").addEventListener("click", (event) => {
  if (event.target.closest("button")) event.currentTarget.open = false;
});
$("discard").onclick = () => {
  draft.ai = null;
  draft.content = null;
  restoreProposal();
  persist();
  updateCapture();
};
async function saveCapture(andOrganize = false) {
  if (!draft.pending && !hasCapture()) {
    notify("先寫一句話、拍一張照片或放一個連結，就能留下這一刻。");
    $("raw").focus();
    return;
  }
  if (busy || media.adding || media.finalizing || media.recorder?.state === "recording") {
    notify("請等素材草稿完成；錄音中請先停止，讓原始音訊完整保存。");
    return;
  }
  busy = true;
  updateCapture();
  try {
    if (!draft.pending) {
      if (!draft.draftRecordId) {
        draft.draftRecordId = (await rpc("newRecordId")).id;
        if (!persist()) throw Error("草稿 ID 無法保存，尚未上傳。");
      }
      const attachments = await media.upload(draft.draftRecordId, rpc);
      const links = draft.linksText
        .split("\n")
        .map((url) => url.trim())
        .filter(Boolean)
        .map((url) => ({ url, status: "not_fetched" }));
      const content = draft.ai
        ? readContent("capture-", $("summary").value)
        : blank();
      draft.pending = {
        id: draft.draftRecordId,
        requestId: crypto.randomUUID(),
        collection: draft.collection || "DevFest Taipei 2026",
        rawContent: draft.raw,
        content,
        ai: draft.ai,
        attachments,
        links,
      };
      if (!persist()) {
        draft.pending = null;
        throw Error("素材已保存，本機草稿未確認；請保留原檔並重試。");
      }
    }
    const saved = await rpc("saveNote", draft.pending);
    records = [
      saved,
      ...records.filter((x) => x.record.id !== saved.record.id),
    ];
    await media.clearConfirmed();
    draft.raw = "";
    draft.linksText = "";
    draft.ai = null;
    draft.content = null;
    draft.pending = null;
    draft.draftRecordId = null;
    persist();
    $("raw").value = "";
    $("capture-links").value = "";
    $("link-panel").hidden = true;
    restoreProposal();
    $("draft-state").textContent = "這一刻已保存至私人 GitHub";
    notify("原始素材已保存，AI 可以晚點再整理。");
    renderLibrary();
    renderSources();
    if (andOrganize) {
      location.hash = "library";
      openEditor(saved);
      await organizeSaved(saved);
    }
    return saved;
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
}
$("save").onclick = () => saveCapture(false);
async function organizeSaved(item) {
  busy = true;
  updateCapture();
  $("service-status").className = "";
  $("service-status").textContent =
    "原始素材已保存，Gemini 正在整理；失敗不會刪除原檔。";
  try {
    const result = await rpc("organizeNote", item.record.id);
    const latest = await rpc("getNote", item.record.id);
    if (latest.sha !== result.expectedSha)
      throw Error("產生提案期間筆記已改變，請重新載入再整理。");
    const { expectedSha, noteId, ...ai } = result;
    location.hash = "library";
    openEditor(latest, false, result.proposal, ai);
    $("service-status").textContent = "整理提案已準備好，確認後才保存。";
    $("edit-status").textContent = ai.demo
      ? "固定示範提案，未分析原始素材。"
      : "AI 提案尚未保存。請檢查外部知識、個人判斷與轉錄，再確認。";
  } catch (e) {
    error(e);
  } finally {
    busy = false;
    updateCapture();
  }
}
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
      JSON.stringify([
        r.rawContent,
        r.content,
        r.collection,
        r.links || [],
        r.attachments || [],
      ])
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
    const confirmed = r.processing?.state === "ai_confirmed";
    const meta = n("div", undefined, "note-meta");
    meta.append(
      n(
        "small",
        new Date(r.createdAt).toLocaleString("zh-TW", {
          timeZone: config?.timeZone || "Asia/Taipei",
          month: "numeric",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }) +
          " · " +
          r.collection,
      ),
      n("span", confirmed ? "已整理" : "待整理", confirmed ? "status-chip done" : "status-chip"),
    );
    card.append(meta, n("h2", r.title));
    if (r.content.tags.length) card.append(n("p", r.content.tags.join(" · "), "tags"));
    const body = r.content.summary || r.rawContent || "原始素材已保存，尚未整理。";
    if (body.trim() !== String(r.title || "").trim()) {
      const preview = n("div", undefined, "note-preview");
      markdownPreview(body, preview);
      card.append(preview);
    }
    const assets = renderSavedMedia(r);
    card.append(assets);
    const links = n("div", undefined, "saved-links");
    for (const link of r.links || []) {
      const row = n("p"),
        a = n("a", link.url);
      a.href = link.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      row.append(a, n("small", " （未擷取文章內容）"));
      links.append(row);
    }
    card.append(links);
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
          n(
            "p",
            Array.isArray(v)
              ? v
                  .map((x) =>
                    typeof x === "string"
                      ? x
                      : x.text + "\n（素材 " + x.assetId + "）",
                  )
                  .join("\n")
              : v,
            "record-content",
          ),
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
    const organizeButton = n("button", "AI 整理／重新整理", "text-button");
    organizeButton.disabled = !config?.aiReady;
    organizeButton.onclick = () => organizeSaved(item);
    const chatButton = n("button", "與 AI 聊這篇", "text-button");
    chatButton.disabled = !config?.aiReady;
    chatButton.onclick = () => openDiscussion(item);
    const actions = n("div", undefined, "note-actions");
    actions.append(editButton, organizeButton, chatButton, exportButton);
    card.append(actions);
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
function renderSavedMedia(record, autoPreview = false) {
  const assets = n("div", undefined, "saved-media");
    for (const asset of record.attachments || []) {
      const button = n(
        "button",
        (asset.mimeType.startsWith("image/") ? "看照片：" : "聽音訊：") +
          asset.name,
        "secondary",
      );
      button.onclick = async () => {
        button.disabled = true;
        try {
          const file = await rpc("getAttachment", record.id, asset.id);
          const bytes = Uint8Array.from(atob(file.data), (x) =>
              x.charCodeAt(0),
            ),
            blob = new Blob([bytes], { type: file.mimeType });
          const figure = n("figure");
          if (/image\/(jpeg|png|webp)/.test(asset.mimeType)) {
            const img = n("img");
            img.alt = asset.name;
            img.src = URL.createObjectURL(blob);
            img.onload = () => URL.revokeObjectURL(img.src);
            figure.append(img);
          } else if (asset.mimeType.startsWith("audio/")) {
            const audio = n("audio");
            audio.controls = true;
            audio.src = URL.createObjectURL(blob);
            figure.append(audio);
          }
          const dl = n("button", "下載原始檔", "text-button");
          dl.onclick = () => media.download(blob, asset.name);
          figure.append(
            n(
              "figcaption",
              asset.name +
                " · 原始檔 " +
                (asset.size / 1024).toFixed(1) +
                " KiB",
            ),
            dl,
          );
          assets.append(figure);
          button.hidden = true;
        } catch (e) {
          error(e);
          button.disabled = false;
        }
      };
      assets.append(button);
      if (autoPreview && /image\/(jpeg|png|webp)/.test(asset.mimeType)) button.onclick();
    }

  return assets;
}
function openEditor(item, restored = false, proposal = null, ai = null) {
  if (editPending && !restored) {
    notify("請先重試或確認上一筆編輯結果。");
    return;
  }
  edit = item;
  const content = restored
    ? draft.edit.content
    : proposal || item.record.content;
  $("edit-original-media").replaceChildren(renderSavedMedia(item.record, true));
  const root = $("edit-fields");
  contentFields(root, content, "edit-");
  const label = n("label", "整理重點"),
    summary = n("textarea");
  label.htmlFor = "edit-summary";
  summary.id = "edit-summary";
  summary.value = content.summary;
  summary.maxLength = 6000;
  root.prepend(label, summary);
  root.querySelectorAll("input,textarea").forEach(el => el.disabled = !!(restored && draft.edit.pending));
  $("note-editor").hidden = false;
  $("edit-status").textContent = "";
  $("note-editor").scrollIntoView({ block: "start" });
  if (!restored) {
    draft.edit = { item, content: structuredClone(content), pending: null, ai };
    persist();
  }
}
$("edit-save").onclick = async () => {
  if (!edit) return;
  $("edit-save").disabled = true;
  $("edit-fields").querySelectorAll("input,textarea").forEach(el => el.disabled = true);
  try {
    if (!editPending) {
      editPending = {
        id: edit.record.id,
        requestId: crypto.randomUUID(),
        expectedSha: edit.sha,
        collection: edit.record.collection,
        rawContent: edit.record.rawContent,
        content: readContent("edit-", $("edit-summary").value),
        ai: draft.edit.ai || null,
        conversation: edit.record.conversation || [],
        attachments: edit.record.attachments || [],
        links: edit.record.links || [],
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
    renderSources();
    $("service-status").className = "";
    $("service-status").textContent = "修改已保存至 GitHub。";
    notify("修改已保存至 GitHub。");
  } catch (e) {
    if (["VALIDATION", "AI_OUTPUT", "HISTORY_LIMIT", "IMMUTABLE_RAW"].includes(e.code)) {
      editPending = null;
      draft.edit.pending = null;
      persist();
    }
    $("edit-status").textContent = e.message;
    error(e);
  } finally {
    $("edit-save").disabled = false;
    $("edit-fields").querySelectorAll("input,textarea").forEach(el => el.disabled = !!editPending);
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
  if (!restored && draft.reports[task]?.pending) {
    notify("請先重試確認這份提案的保存結果，再重新產生。");
    return;
  }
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
      button.disabled = true;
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
        if (["VALIDATION", "AI_OUTPUT", "SOURCE_CHANGED"].includes(e.code)) {
          pending = null;
          draft.reports[task].pending = null;
          title.disabled = false;
          body.disabled = false;
          persist();
        }
      } finally {
        button.disabled = false;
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
$("clear").onclick = async () => {
  if (!confirm("清除這個瀏覽器的草稿？GitHub 筆記不會刪除。")) return;
  await media.clearConfirmed();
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
    $("connection").textContent = "AI 示範模式：整理結果是固定範例";
    $("connection").hidden = config.mode !== "demo";
    if (config.missing.length) notify("缺少設定：" + config.missing.join(", "));
    if (!config.aiReady) notify("Gemini 尚未設定，仍可直接保存至 GitHub。");
    if (draft.pending) notify("發現上次尚未確認的保存，請重試同一份資料。");
    updateCapture();
    await loadNotes();
    if (draft.chat) openDiscussion(draft.chat.item, true);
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
    $("connection").textContent = "服務未連線，目前無法保存";
    $("connection").hidden = false;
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
  draft.draftRecordId = null;
  (draft.media || []).forEach((a) => (a.uploaded = null));
  persist();
  updateCapture();
};

$("edit-fields").addEventListener("input", () => {
  if (draft.edit) {
    draft.edit.content = readContent("edit-", $("edit-summary").value);
    persist();
  }
});

function openDiscussion(item, restored = false) {
  if (
    !restored &&
    draft.chat &&
    !draft.chat.saved &&
    (draft.chat.query || draft.chat.result) &&
    !confirm("有尚未保存的對話。確定改聊這篇嗎？請先複製需要的內容。")
  )
    return;
  if (!restored) {
    draft.chat = { item, query: "", result: null, pending: null, saved: false };
    persist();
  }
  const chat = draft.chat;
  $("discussion-panel").hidden = false;
  $("discussion-question").value = chat.query;
  $("discussion-history").replaceChildren();
  for (const m of item.record.conversation || []) {
    $("discussion-history").append(
      n("strong", m.role === "user" ? "你" : "AI（建議）"),
      n("p", m.text, "record-content"),
    );
  }
  renderDiscussion();
  $("discussion-panel").scrollIntoView({ block: "start" });
}
function renderDiscussion() {
  const chat = draft.chat;
  if (!chat) return;
  $("discussion-proposal").replaceChildren();
  if (chat.result) {
    $("discussion-proposal").append(
      n("h3", "AI 回覆（尚未成為個人判斷）"),
      n("p", chat.result.proposal.reply, "record-content"),
    );
    if (chat.result.proposal.suggestedQuestion)
      $("discussion-proposal").append(
        n("p", chat.result.proposal.suggestedQuestion, "record-content"),
      );
  }
  $("discussion-save").hidden = !chat.result || chat.saved;
  $("discussion-status").textContent = chat.saved
    ? "對話已保存至私人 GitHub。"
    : "";
  $("discussion-question").disabled = !!chat.pending;
  $("discussion-send").disabled = !!chat.pending;
}
$("discussion-question").oninput = () => {
  if (draft.chat) {
    draft.chat.query = $("discussion-question").value;
    draft.chat.result = null;
    draft.chat.saved = false;
    renderDiscussion();
    persist();
  }
};
$("discussion-send").onclick = async () => {
  const chat = draft.chat;
  if (!chat) return;
  $("discussion-send").disabled = true;
  $("discussion-question").disabled = true;
  const question = $("discussion-question").value;
  try {
    chat.result = await rpc("discussNote", chat.item.record.id, question);
    chat.query = $("discussion-question").value;
    chat.saved = false;
    persist();
    renderDiscussion();
  } catch (e) {
    error(e);
  } finally {
    $("discussion-send").disabled = false;
    $("discussion-question").disabled = false;
  }
};
$("discussion-save").onclick = async () => {
  const chat = draft.chat;
  if (!chat?.result) return;
  $("discussion-save").disabled = true;
  try {
    if (!chat.pending) {
      const latest = await rpc("getNote", chat.item.record.id);
      if (latest.sha !== chat.result.expectedSha)
        throw Error("對話期間筆記已改變，請重新開啟並重試討論。");
      const r = latest.record,
        ai = chat.result;
      chat.pending = {
        id: r.id,
        requestId: crypto.randomUUID(),
        expectedSha: latest.sha,
        collection: r.collection,
        rawContent: r.rawContent,
        content: r.content,
        ai: null,
        attachments: r.attachments || [],
        links: r.links || [],
        conversation: [
          ...(r.conversation || []),
          { role: "user", text: chat.query },
          {
            role: "assistant",
            text:
              ai.proposal.reply +
              (ai.proposal.suggestedQuestion
                ? "\n\n" + ai.proposal.suggestedQuestion
                : ""),
            model: ai.model,
            generatedAt: ai.generatedAt,
            promptVersion: ai.promptVersion,
          },
        ],
      };
      if (!persist()) throw Error("對話草稿尚未保存，請先複製內容。");
    }
    const saved = await rpc("saveNote", chat.pending);
    records = records.map((x) => (x.record.id === saved.record.id ? saved : x));
    chat.item = saved;
    chat.pending = null;
    chat.saved = true;
    persist();
    renderDiscussion();
    renderLibrary();
    notify("對話已保存；AI 回覆仍標示為 AI。");
  } catch (e) {
    error(e);
  } finally {
    $("discussion-save").disabled = false;
  }
};
$("discussion-close").onclick = () => {
  $("discussion-panel").hidden = true;
};
