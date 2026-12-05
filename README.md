# My Learning Journey

記事、記判斷、改流程。一個讓你更容易理解自己的個人學習記事本。DevFest 是第一筆紀錄，而不是最後一筆。

正式版使用 HTML／CSS／Vanilla JS、Google Apps Script、Gemini API 與私人 GitHub Repository。照片、語音、文字與 URL 都可獨立記事；「留下這一刻」先保存原始素材，不需要 Gemini。AI 整理是可修改、確認後才保存的提案。回顧與未來規劃為選用功能。

## Quick Start（Workshop 學員）

1. 先看 [課前準備](docs/preflight.md)，按 GitHub 的「Use this template」建立自己的 Private repository，準備限定此 repo 的 fine-grained Token：Contents Read and write，Metadata 自動 Read-only，不用另設；Expiration 依個人需求，現場用 30 days 就好。
2. 到 [Google Apps Script](https://script.google.com/) 建立新專案，將 `dist/apps-script/Code.gs` 貼到中文預設的「程式碼.gs」，按檔案旁「＋」→ HTML，新增名為 Index 的 HTML 檔並貼入 `dist/apps-script/Index.html`。儲存。不必安裝 Node 或 clasp。
3. 到「專案設定 → 指令碼屬性」設定 `REPO`（帳號/repo），不需分別填 GitHub owner、repo。另填 `OWNER_EMAIL`（自己的 Google email）、`GITHUB_TOKEN`（自己的 Token）；AI 整理需 `GEMINI_API_KEY`、`GEMINI_MODEL`。
4. 先按「部署 → 新增部署作業」，選「網頁應用程式」，執行身分為本人、誰可以存取為「只有我自己」，再部署。本人按「授予存取權」並選自己帳號；若出現「Google 尚未驗證」，確認是自己的專案及預期權限後，由本人決定是否走「進階 → 前往…（不安全）」。英文授權頁一定勾「Connect to an external service.」再按 Continue，因為記事本需連 GitHub 與 Gemini。看到「已成功更新部署作業」後，再到「部署 → 測試部署作業 → 網頁應用程式」取得 /dev 網址。僅專案編輯者可用，不分享編輯權限；之後改 Index.html 並儲存後只需刷新 /dev。
5. 在記事頁檢查服務連線，拍一張照片或寫一句話，按「留下這一刻」，再到 Library 確認保存。
6. 跟著 [完整學員指南](docs/student-guide.md) 用六題整理記事、寫入 AI 規則、開新對話驗證，最後在「未來規劃」留下 2027 的一條。

維護者才需要 [clasp 部署指南](docs/deploy-clasp.md)；第一次僅本人可存取的部署是現場必要前置步驟，課堂實作仍使用 /dev；是否持續使用 /exec 留到課後選擇。不要在前端、聊天、GitHub 或測試 fixture 填真實憑證。

## 功能

- 文字、拍照／圖片／截圖、音訊、URL 與混合記事；文字不是必填。
- 原始素材先保存、IndexedDB Blob 草稿復原、逐檔重試與原檔下載；AI 失敗不丟素材。
- 對單篇記事與 AI 討論，選擇保存對話；人與 AI 的角色分離。
- Gemini Structured Output 與後端契約驗證，原文／確認內容／AI 提案分離。
- 私人 GitHub Markdown 儲存；冪等重試、未知提交結果復原、SHA 衝突檢查。
- Library 時間軸、已載入範圍內的日期／關鍵字／Tag 篩選、內容檢視與編輯。
- 選來源的回顧與未來規劃，引用驗證、可修改後保存；Context 有數量與大小上限。
- CSS Variables、Mobile First、深淺色、鍵盤 focus 與文字安全呈現。
- DEMO_MODE 僅模擬 Gemini 結果，仍需私人 GitHub；畫面明確標示，固定示例不冒充對原文的分析。

## 開發與客製化

```sh
npm run check
python3 -m http.server 4175 --directory web
```

web 是正式 UI 的靜態預覽，沒有 Apps Script 時會顯示未連線並禁止保存。`prototype/` 保留第一版僅存 localStorage 的獨立示範，與正式服務資料不互通。

修改 `web/style.css` 的 CSS Variables 可換色彩、字體、間距與圓角。保留 `web/client.js` 與 DOM ID／RPC 契約。Prompt 在 `prompts/` 獨立管理；修改後隨 GitHub repo 保存，不需把文字散落到前端或重新 build 後端。

`apps-script/` 是原始後端，`schemas/` 是契約來源；`npm run build` 產生 `dist/apps-script/` 的兩個部署檔（Code.gs、Index.html，另有選用的 appsscript.json），勿直接修改 dist。應用程式與 Node 測試不需第三方套件，只有部署工具使用官方 @google/clasp。

詳見 [資料格式](docs/data-format.md)、[設計提案及 90 分鐘流程](docs/dev/design-proposal.md)、[開發代理指引](AGENTS.md)。

## FAQ 與隱私

- **沒有 Gemini Key？** GitHub 設定完成後可直接保存。Key／Model 可稍後補上，或設 DEMO_MODE=true 體驗固定示例。
- **換模型／介面？** 模型由 Script Properties 的 GEMINI_MODEL 指定；資料是 Markdown，UI 與模型不決定資料所有權。
- **保存失敗？** 保留待確認 payload，使用原按鈕重試。衝突時先比對遠端；不自動覆寫。
- **記事內容會去哪？** 直接保存傳到私人 GitHub；只有使用 AI 時才把原文／選入資料與 Prompt 傳至 Gemini。先閱讀適用的 [Gemini 條款](https://ai.google.dev/gemini-api/terms)。
- **私人 repo 是否等於離線？** 資料仍由供應商託管；Script 編輯者可看 Properties。共用裝置請清除草稿並先匯出備份。
- **活動後怎麼繼續？** 改 Collection 記事本名稱，繼續自然記事。有需要才回顧或選來源探索 2027，不要求每日填表或設定目標。

## Workshop 教材

今天的重點整理在 [workshop 重點](docs/workshop-key-points.md)；記事本的知識庫第一筆是精簡版。

建議依序閱讀：[課前準備](docs/preflight.md) → [學員指南](docs/student-guide.md)。卡住時看 [排錯手冊](docs/troubleshooting.md)。

現場主線：私人 repo、首次私人部署與測試網址、保存記事、六題整理、寫入並驗證 AI 規則、留下 2027 的一條。改介面、語音、混合輸入及完整年度計畫為課後選做。

- [UI 客製化 Prompt](docs/customization-prompts.md)
- [無 API 備援模式](docs/demo-mode.md)
- [虛構筆記／整日回顧／2027 規劃](examples/README.md)
- [自由記事與反思提示](templates/note.md)
- [活動後繼續使用](docs/after-devfest.md)

這個 Repository 供公開範本使用。維護者需本人到 GitHub Settings → General 勾選「Template repository」，完成後學員才能按「Use this template」建立自己的 repo，可見性一定選 Private；AI 不代勾這個設定。範本本身不含任何人的記事資料。90 分鐘可行性尚待新手彩排，真實 API 串接驗收狀態見 [驗證紀錄](docs/dev/backend-verification.md)。


## 多模態 Capture

當下只需要記事，有空再回顧，需要時才規劃。[操作指南](docs/multimodal-guide.md)／[架構與 GitHub、Drive 取捨](docs/multimodal-design.md)。原始檔預設存在私人 GitHub，不新增 Drive 授權；每篇最多 4 檔、每檔 5 MiB、合計 10 MiB。原圖不自動壓縮，不把 Base64 放進 Markdown。大型／長期大量媒體需另評估 Drive adapter。

Gemini 模型可用 GEMINI_IMAGE_MODEL、GEMINI_AUDIO_MODEL、GEMINI_MULTIMODAL_MODEL 分別覆寫；未設則沿用 GEMINI_MODEL。只有保存了 URL、未取得網頁內容時，不會摘要文章。

- [開發流程檢查、修正與尚待驗證範圍](docs/dev/development-audit.md)
