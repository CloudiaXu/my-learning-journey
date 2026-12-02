# Apps Script 與 Gemini 實作驗證

日期：2026-12-01。

`npm run check`：前端語法、部署檔生成、42 項 Node 內建測試通過。所有測試使用模擬服務，沒有真實憑證。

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

上述記憶體 fixture 驗證沒有呼叫真正 Gemini 或在 GitHub 寫入測試筆記。preview-desktop.png 與 preview-mobile.png 是第一版原型的視覺證據，不是雲端串接驗收。

clasp 已完成登入、建立、push 與 deployment。初次部署時尚未完成真實 API 驗收；後續真實測試結果見下方。另一 Google 帳號的存取拒絕仍待另行實測，不能以本人成功登入取代。

官方相容性來源：

- [Gemini REST](https://ai.google.dev/api/generate-content)：v1beta models/{model}:generateContent。
- [Google API discovery](https://generativelanguage.googleapis.com/$discovery/rest?version=v1beta)：GenerationConfig 的 responseJsonSchema／responseMimeType；送到 API 的 schema 移除 maxLength、minItems、maxItems，以降低 grammar 狀態數；後端仍使用完整契約驗證。
- [Structured output](https://ai.google.dev/gemini-api/docs/structured-output)：支援子集合不取代語意與來源驗證。
- [Apps Script Web Apps](https://developers.google.com/apps-script/guides/web)：執行者與存取限制。
- [GitHub Contents API](https://docs.github.com/en/rest/repos/contents)：更新帶 sha、Base64 內容。


## 2026-12-01 首次真實 Web App 實測（歷史紀錄）

在已完成本人登入及授權的 `/exec` 頁面直接操作，未讀取或顯示 Script Properties 的秘密。

- 檢查服務連線：GitHub 顯示「私人 Repository ✓」，Gemini 顯示「available」。這只證明模型查詢可用，不能作為整理成功的證據。
- 使用明確標示的合成筆記，點 AI 整理：兩次獨立操作均收到 HTTP 503；每次後端有界重試仍未取得有效提案。未把失敗誤報為成功。
- AI 失敗後，原文仍存在且可直接保存。
- 直接保存：UI 收到 GitHub 寫入確認；Library 顯示一篇測試筆記。
- 按 Library「重新載入」：遠端重新讀回同篇合成筆記，原文完整。
- 留下一篇「串接驗證用合成筆記」作為實測紀錄。第二次 AI 重試內容僅為瀏覽器草稿，未保存。

結論：GitHub 真實讀寫與 AI 失敗降級路徑已驗證；Gemini 真正的 Structured Output、提案確認保存與回顧／規劃仍未通過真實測試，需待整理請求可成功回應後繼續驗證。不再將整個串接狀態一概標為未知。

實測畫面：live-gemini-503.jpg。


## 更換模型後的真實驗收（最新）

使用者更新 GEMINI_MODEL 後，直接在同一個私人 `/exec` Web App 測試，不讀取或更動秘密。以下均使用明確標示的合成資料，沒有把內容當作使用者的真實個人判斷。

- Capture：原本失敗的合成筆記成功產生 AI 提案；修改 summary 後確認保存。Library 顯示修改後文字，再按重新載入取得遠端版本。
- 原文保留；原始 ai.proposal 與使用者修改後的 content 分開保存。
- Review 初次收到 HTTP 400。依官方 schema 複雜度說明，移除送往 API 的陣列界限以縮小 grammar；後端仍驗證筆數、長度與來源，不降低資料契約。
- 以 clasp 更新相同 deployment 至第 5 版後，選兩篇合成筆記，回顧成功、引用通過驗證，修改標題並保存至 reviews。
- Plan：選入剛保存的回顧，提供明確標示的虛構 2027 方向；成功產生保留不確定性的提案，修改標題並保存至 plans。
- 修正前次 503 錯誤文字在成功後仍殘留於頁面的問題，成功的 AI／保存操作會清除過期錯誤。
- 42 項本機測試通過，含 provider grammar 簡化後後端仍拒絕超量／無來源資料、錯誤分類不洩漏 provider 訊息或秘密。

截圖：live-planning-success.jpg（真實規劃結果及 GitHub 保存確認）。Private repo 內保留兩篇合成筆記、一份合成回顧與一份虛構方向規劃作驗收紀錄；沒有將測試內容冒充真實經驗。

結論：本人 Web App 的 Capture／Review／Plan 與 GitHub 保存路徑已通過本次真實 smoke test。其他帳號拒絕、全班授權政策、90 分鐘新手彩排與大資料庫規模測試仍屬獨立驗收項目。


## 多模態版本（2026-12-01）

已部署至既有私人 Web App 第 7 版，實際登入頁面確認新版素材入口及「留下這一刻」。42 項本機測試通過，涵蓋照片單獨保存、原始位元組與 SHA、重試復原、來源判斷、混合音訊圖片、逐字稿來源、對話明確保存、舊格式相容。這些使用模擬 GitHub／Gemini，不等同雲端端到端通過。

本機瀏覽器已驗證圖片草稿重新載入、照片單獨保存與原圖預覽。雲端檔案選擇器未回傳自動化事件，照片／音訊的真實上傳、Gemini 圖片辨識及語音轉寫仍待端到端驗證；未測試真人麥克風授權。既有文字 Capture、Review、Plan 的真實 Gemini 成功紀錄仍有效。

![已部署多模態介面](multimodal-live-ui.jpg)


## 圖文實際保存驗證（2026-12-02）

既有私人 Web App 第 10 版已確認：合成圖片與文字保存、真實 Gemini 圖文整理、確認後保存至 GitHub，並可重新開啟原始圖片。整理頁現已直接顯示原圖。修正 RPC 物件欄位順序造成的原始素材不可覆寫誤判；仍拒絕真正改動附件內容。43 項本機測試通過。音訊及真人麥克風仍未完成雲端端到端驗證。

![整理頁保留原圖](photo-editor-fixed.jpg)

![圖文整理保存成功](photo-save-success.jpg)
