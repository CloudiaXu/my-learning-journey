# My Learning Journey

記事、記判斷、改流程。一個讓你更容易理解自己的個人學習記事本。DevFest 是第一筆紀錄，而不是最後一筆。

正式版使用 HTML／CSS／Vanilla JS、Google Apps Script、Gemini API 與私人 GitHub Repository。直接保存不需要 Gemini；AI 整理是可修改、確認後才保存的提案。回顧與未來規劃為選用功能。

## Quick Start

1. 準備自己的私人 GitHub Repository（含本專案 prompts），建立只限此 repo 的 Contents read/write Token。
2. 依 [clasp 部署指南](docs/deploy-clasp.md)登入 Google、建立新 Apps Script 專案。
3. 在 Script Properties 填入 OWNER_EMAIL、GitHub 設定與 Token；Gemini Key／Model 可稍後再填。
4. `npm run check`、`clasp push`，部署成以本人執行、僅本人可存取的 Web App。
5. 先直接保存第一篇，再設定 Gemini，體驗整理、修改與確認保存。

**程式與本機模擬測試不等於雲端已部署。** 真實 Google 授權、Script Properties、Gemini 相容性與私人部署需依指南驗收。不要在前端、聊天、GitHub 或測試 fixture 填真實憑證。

## 功能

- 自由記事、本機草稿復原、下載草稿；AI 失敗仍可直接保存。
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

`apps-script/` 是原始後端，`schemas/` 是契約來源；`npm run build` 產生 `dist/apps-script/` 的五個部署檔，勿直接修改 dist。應用程式與 Node 測試不需第三方套件，只有部署工具使用官方 @google/clasp。

詳見 [資料格式](docs/data-format.md)、[設計提案及 90 分鐘流程](docs/design-proposal.md)、[開發代理指引](AGENTS.md)。

## FAQ 與隱私

- **沒有 Gemini Key？** GitHub 設定完成後可直接保存。Key／Model 可稍後補上，或設 DEMO_MODE=true 體驗固定示例。
- **換模型／介面？** 模型由 Script Properties 的 GEMINI_MODEL 指定；資料是 Markdown，UI 與模型不決定資料所有權。
- **保存失敗？** 保留待確認 payload，使用原按鈕重試。衝突時先比對遠端；不自動覆寫。
- **記事內容會去哪？** 直接保存傳到私人 GitHub；只有使用 AI 時才把原文／選入資料與 Prompt 傳至 Gemini。先閱讀適用的 [Gemini 條款](https://ai.google.dev/gemini-api/terms)。
- **私人 repo 是否等於離線？** 資料仍由供應商託管；Script 編輯者可看 Properties。共用裝置請清除草稿並先匯出備份。
- **活動後怎麼繼續？** 改 Collection 記事本名稱，繼續自然記事。有需要才回顧或選來源探索 2027，不要求每日填表或設定目標。

## Workshop 教材

建議依序閱讀：[課前準備](docs/preflight.md) → [學員指南](docs/student-guide.md)。講師使用 [90 分鐘流程](docs/instructor-guide.md) 與 [助教排錯手冊](docs/troubleshooting.md)。

必做：私人 repo、本人部署、第一篇直接保存、AI 整理或明確標示的示範、基本 UI 客製化。回顧與規劃為選做，學員不需在 90 分鐘內完成個人成長系統。

- [UI 客製化 Prompt](docs/customization-prompts.md)
- [無 API 備援模式](docs/demo-mode.md)
- [虛構筆記／整日回顧／2027 規劃](examples/README.md)
- [自由記事與反思提示](templates/note.md)
- [活動後繼續使用](docs/after-devfest.md)

這個 Repository 依擁有者要求維持 private，尚未開放成全班可取用的公開 Template；班級存取與正式發布需另行安排。90 分鐘可行性尚待新手彩排，真實 API 串接驗收狀態見 [驗證紀錄](docs/backend-verification.md)。
