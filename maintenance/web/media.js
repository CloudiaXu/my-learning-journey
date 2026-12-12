"use strict";
function setRecordButton_(recording) {
  const button = document.getElementById("record-audio");
  button.dataset.recording = recording ? "true" : "false";
  button.setAttribute("aria-label", recording ? "停止錄音" : "語音");
  button.title = recording ? "停止錄音" : "語音";
}
// IndexedDB holds original Blobs; localStorage contains metadata only.
window.JourneyMedia = class JourneyMedia {
  constructor({ getDraft, persist, notify, onChange, isBusy }) {
    Object.assign(this, { getDraft, persist, notify, onChange, isBusy });
    this.urls = [];
    this.recorder = null;
    this.stream = null;
    this.timer = null;
    this.started = 0;
    this.ready = this.open();
  }
  async open() {
    this.db = await new Promise((resolve, reject) => {
      const req = indexedDB.open("mlj-original-media-v1", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("blobs");
      req.onsuccess = () => resolve(req.result);
      req.onerror = () =>
        reject(new Error("無法保存原始素材草稿，請保留裝置原檔。"));
    });
  }
  async store(action, id, value) {
    await this.ready;
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(
          "blobs",
          action === "get" ? "readonly" : "readwrite",
        ),
        store = tx.objectStore("blobs");
      const req =
        action === "get"
          ? store.get(id)
          : action === "put"
            ? store.put(value, id)
            : store.delete(id);
      let result;
      req.onsuccess = () => (result = req.result);
      tx.oncomplete = () => resolve(result);
      tx.onerror = () =>
        reject(new Error("原始素材草稿保存失敗，請下載或保留裝置原檔。"));
    });
  }
  mime(file) {
    const type = file.type.toLowerCase().split(";")[0];
    const aliases = {
      "audio/x-wav": "audio/wav",
      "audio/wave": "audio/wav",
      "audio/x-m4a": "audio/m4a",
      "image/jpg": "image/jpeg",
    };
    if (type) return aliases[type] || type;
    const ext = file.name.split(".").pop().toLowerCase();
    return (
      {
        jpg: "image/jpeg",
        jpeg: "image/jpeg",
        png: "image/png",
        webp: "image/webp",
        heic: "image/heic",
        heif: "image/heif",
        mp3: "audio/mpeg",
        wav: "audio/wav",
        m4a: "audio/m4a",
        ogg: "audio/ogg",
        aac: "audio/aac",
        flac: "audio/flac",
        webm: "audio/webm",
      }[ext] || ""
    );
  }
  async add(files, origin = "external") {
    if (this.isBusy()) {
      this.notify("請等目前保存完成，再加入素材。");
      return;
    }
    if (this.adding) return;
    this.adding = true;
    this.onChange();
    try {
      const d = this.getDraft();
      d.media = d.media || [];
      let total = d.media.reduce((n, a) => n + a.size, 0);
      for (const file of files) {
        if (d.media.length >= 4) throw Error("每篇最多 4 份素材。");
        const mimeType = this.mime(file);
        if (
          !/^(image\/(jpeg|png|webp|heic|heif)|audio\/(wav|mpeg|mp3|ogg|aac|flac|m4a|mp4|webm))$/.test(
            mimeType,
          )
        )
          throw Error("此格式暫不支援，請選 JPEG、PNG、WEBP、HEIC 或音訊檔。");
        if (
          !file.size ||
          file.size > 5 * 1024 * 1024 ||
          total + file.size > 10 * 1024 * 1024
        )
          throw Error("每檔最多 5 MiB、合計 10 MiB；不會自動壓縮或刪原檔。");
        const id = crypto.randomUUID();
        await this.store("put", id, file);
        const item = {
          id,
          name: file.name || "recording.webm",
          mimeType,
          size: file.size,
          origin: mimeType.startsWith("image/") ? "external" : origin,
          uploaded: null,
        };
        d.media.push(item);
        if (!this.persist()) {
          d.media.pop();
          throw Error("草稿索引保存失敗，請保留原始檔；尚未上傳。");
        }
        total += file.size;
      }
      await this.render();
      this.onChange();
    } catch (e) {
      this.notify(e.message);
      await this.render();
      this.onChange();
    } finally {
      this.adding = false;
      this.onChange();
    }
  }
  async render() {
    const root = document.getElementById("media-preview");
    root.replaceChildren();
    this.urls.forEach((url) => URL.revokeObjectURL(url));
    this.urls = [];
    for (const item of this.getDraft().media || []) {
      const card = document.createElement("article");
      card.className = "media-card";
      const file = await this.store("get", item.id).catch(() => null);
      if (file && /image\/(jpeg|png|webp)/.test(item.mimeType)) {
        const img = document.createElement("img");
        const url = URL.createObjectURL(file);
        this.urls.push(url);
        img.src = url;
        img.alt = item.name;
        card.append(img);
      }
      const name = document.createElement("p");
      name.textContent =
        item.name + " · " + (item.size / 1024 / 1024).toFixed(2) + " MiB";
      card.append(name);
      const status = document.createElement("small");
      status.textContent = item.uploaded
        ? "原檔已上傳，待記事確認"
        : file
          ? "原檔草稿已保存在此裝置"
          : "找不到本機原檔，請重新選擇；不會假裝上傳成功";
      card.append(status);
      if (item.mimeType.startsWith("audio/")) {
        const label = document.createElement("label"),
          check = document.createElement("input");
        check.type = "checkbox";
        check.checked = item.origin === "self";
        check.disabled = !!item.uploaded;
        check.onchange = () => {
          item.origin = check.checked ? "self" : "unknown";
          this.persist();
        };
        label.append(check, document.createTextNode("這是我自己的口述想法"));
        card.append(label);
      }
      const backup = document.createElement("button");
      backup.type = "button";
      backup.className = "text-button";
      backup.textContent = "下載原檔";
      backup.onclick = async () => {
        const blob = await this.store("get", item.id);
        if (blob) this.download(blob, item.name);
        else this.notify("本機原檔不存在，請保留裝置原檔。");
      };
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "text-button";
      remove.textContent = "移除此草稿素材";
      remove.onclick = async () => {
        if (this.isBusy()) return;
        const d = this.getDraft();
        d.media = d.media.filter((a) => a.id !== item.id);
        this.persist();
        await this.store("delete", item.id);
        await this.render();
        this.onChange();
      };
      card.append(backup, remove);
      root.append(card);
    }
  }
  download(blob, name) {
    const url = URL.createObjectURL(blob),
      a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async upload(noteId, rpc) {
    const out = [],
      items = this.getDraft().media || [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      document.getElementById("upload-state").textContent =
        `上傳 ${i + 1}/${items.length}：${item.name}（原始檔）`;
      if (!item.uploaded) {
        const file = await this.store("get", item.id);
        if (!file) throw Error("原始素材草稿遺失，請重新選擇相同檔案。");
        const data = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result).split(",")[1]);
          reader.onerror = () => reject(Error("讀取原檔失敗"));
          reader.readAsDataURL(file);
        });
        item.uploaded = await rpc("stageAttachment", {
          noteId,
          id: item.id,
          name: item.name,
          mimeType: item.mimeType,
          origin: item.origin,
          data,
        });
        if (!this.persist())
          throw Error("素材已上傳，但本機草稿索引未確認；請保留原始檔並重試。");
      }
      out.push(item.uploaded);
    }
    document.getElementById("upload-state").textContent = items.length
      ? "素材已保存，正在確認記事…"
      : "";
    return out;
  }
  async clearConfirmed() {
    const ids = (this.getDraft().media || []).map((a) => a.id);
    this.getDraft().media = [];
    this.persist();
    for (const id of ids) await this.store("delete", id).catch(() => {});
    await this.render();
    document.getElementById("upload-state").textContent = "";
  }
  async toggleRecording() {
    if (this.recorder?.state === "recording") {
      this.finalizing = true;
      this.recorder.stop();
      return;
    }
    if (this.isBusy()) return;
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder)
        throw Error("此瀏覽器不支援直接錄音，請改用音訊檔上傳。");
      const mime = [
        "audio/webm;codecs=opus",
        "audio/mp4",
        "audio/ogg;codecs=opus",
      ].find((t) => MediaRecorder.isTypeSupported(t));
      if (!mime) throw Error("沒有可用錄音格式，請改用音訊檔上傳。");
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = [];
      let size = 0;
      this.recorder = new MediaRecorder(this.stream, {
        mimeType: mime,
        audioBitsPerSecond: 96000,
      });
      this.recorder.ondataavailable = (e) => {
        if (e.data.size) {
          chunks.push(e.data);
          size += e.data.size;
          if (size > 5 * 1024 * 1024 && this.recorder.state === "recording")
            this.recorder.stop();
        }
      };
      this.recorder.onstop = async () => {
        this.finalizing = true;
        clearInterval(this.timer);
        this.stream.getTracks().forEach((t) => t.stop());
        setRecordButton_(false);
        document.getElementById("recording-state").textContent = "";
        const blob = new Blob(chunks, { type: mime });
        await this.add(
          [
            new File(
              [blob],
              "我的口述." +
                (mime.includes("mp4")
                  ? "m4a"
                  : mime.includes("ogg")
                    ? "ogg"
                    : "webm"),
              { type: mime },
            ),
          ],
          "self",
        );
        this.recorder = null;
        this.finalizing = false;
        this.onChange();
      };
      this.recorder.start(1000);
      this.started = Date.now();
      setRecordButton_(true);
      this.timer = setInterval(() => {
        const seconds = Math.floor((Date.now() - this.started) / 1000);
        document.getElementById("recording-state").textContent =
          `錄下自己的想法 ${seconds}s／120s`;
        if (seconds >= 120 && this.recorder?.state === "recording")
          this.recorder.stop();
      }, 1000);
    } catch (e) {
      this.stream?.getTracks().forEach((t) => t.stop());
      this.notify(
        "無法啟動麥克風（可能是瀏覽器或嵌入頁面限制）。請使用「音訊檔」；不會產生空白錄音。",
      );
    }
  }
};
