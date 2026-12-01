# Apps Script 與 Gemini 實作驗證

日期：2026-12-01。

`npm run check`：前端語法、部署檔生成、25 項 Node 內建測試通過。所有測試使用模擬服務，沒有真實憑證。

- 生成部署 HTML 必須嵌入 CSS／JS；後端 bundle 可編譯、manifest 預設僅本人。
- Unicode／Markdown delimiter／HTML 原文無損轉換；格式與版本拒絕。
- AI 必要欄位、型別、長度、數量、額外欄位與來源引用驗證。
- 本人與私人 repo 限制、首次原文不可覆寫。
- 冪等重試、改動重送拒絕、SHA 衝突、鎖釋放。
- 遠端已寫入但回應逾時，原請求可恢復成功，不重複新增。
- 無 Gemini Key 仍可直接保存；GitHub 403／429／5xx 安全錯誤訊息。
- 模型設定、後端 header、schema 與獨立 Prompt；截斷、阻擋、無效 JSON、限流重試。
- 明確 Demo provenance；Context 大小／筆數上限；來源更新後拒絕過期回顧保存。
- 超大 Unicode 文件在送出前拒絕。

瀏覽器透過 `tests/serve-fixture.mjs` 的記憶體服務，測試正式 `web/`：直接保存後 Library 找回；修改 AI 示範提案後確認保存；重載恢復草稿及提案；選筆記回顧並保存；Plan 選入該回顧並保存規劃。390px viewport 的 scrollWidth=390，沒有水平溢出。靜態正式預覽沒有 Apps Script 時顯示未連線，禁止保存。

瀏覽器驗證沒有呼叫真正 Gemini 或在 GitHub 寫入測試筆記。preview-desktop.png 與 preview-mobile.png 是第一版原型的視覺證據，不是雲端串接驗收。

clasp 已完成登入、建立、push 與 deployment。Script Properties 由使用者填寫後，仍需依 deploy-clasp.md 驗證真實模型／額度／Structured Output、GitHub 寫入及另一帳號拒絕存取。尚未宣告真實 API 已驗證通過。

官方相容性來源：

- [Gemini REST](https://ai.google.dev/api/generate-content)：v1beta models/{model}:generateContent。
- [Google API discovery](https://generativelanguage.googleapis.com/$discovery/rest?version=v1beta)：GenerationConfig 的 responseJsonSchema／responseMimeType；送到 API 的 schema 移除 maxLength，由後端自行驗證。
- [Structured output](https://ai.google.dev/gemini-api/docs/structured-output)：支援子集合不取代語意與來源驗證。
- [Apps Script Web Apps](https://developers.google.com/apps-script/guides/web)：執行者與存取限制。
- [GitHub Contents API](https://docs.github.com/en/rest/repos/contents)：更新帶 sha、Base64 內容。


## 2026-12-01 真實 Web App 實測

在已完成本人登入及授權的 `/exec` 頁面直接操作，未讀取或顯示 Script Properties 的秘密。

- 檢查服務連線：GitHub 顯示「私人 Repository ✓」，Gemini 顯示「available」。這只證明模型查詢可用，不能作為整理成功的證據。
- 使用明確標示的合成筆記，點 AI 整理：兩次獨立操作均收到 HTTP 503；每次後端有界重試仍未取得有效提案。未把失敗誤報為成功。
- AI 失敗後，原文仍存在且可直接保存。
- 直接保存：UI 收到 GitHub 寫入確認；Library 顯示一篇測試筆記。
- 按 Library「重新載入」：遠端重新讀回同篇合成筆記，原文完整。
- 留下一篇「串接驗證用合成筆記」作為實測紀錄。第二次 AI 重試內容僅為瀏覽器草稿，未保存。

結論：GitHub 真實讀寫與 AI 失敗降級路徑已驗證；Gemini 真正的 Structured Output、提案確認保存與回顧／規劃仍未通過真實測試，需待整理請求可成功回應後繼續驗證。不再將整個串接狀態一概標為未知。

實測畫面：live-gemini-503.jpg。
