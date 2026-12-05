# 學員實作指南

你今天要帶走的是自己的資料、一個願意再打開的記事本、一條 AI 可以重複使用的判斷，以及從紀錄長出來的 2027 方向。

## 1. 建立自己的 Repository

按本專案 GitHub 頁面的「Use this template」，建立自己的 Private repo。確認 owner 是自己，不要使用公開 fork。依 [課前準備](preflight.md) 建立限定此 repo 的 Contents read/write Token，準備 Gemini API Key 與可用模型。

## 2. 複製兩個檔案，使用測試部署作業

1. 到 [Google Apps Script](https://script.google.com/) 建立新專案。
2. 複製自己 repo 的 `dist/apps-script/Code.gs` 全文，取代編輯器原本的 Code.gs。
3. 按檔案旁的 +，新增 HTML 檔，名稱填 Index；將 `dist/apps-script/Index.html` 全文貼入並儲存。
4. 到「專案設定 → 指令碼屬性」新增以下設定：

| 名稱 | 值 |
| --- | --- |
| REPO | 自己的 GitHub 帳號/repo 名稱 |
| OWNER_EMAIL | 自己的 Google email |
| GITHUB_TOKEN | 限此私人 repo 的 Token |
| GEMINI_API_KEY | 自己的 Gemini Key（AI 整理用） |
| GEMINI_MODEL | 自己帳戶可用的模型 ID（AI 整理用） |

GitHub 位置只填 REPO，不需另設 GITHUB_OWNER 或 GITHUB_REPO。秘密只留在指令碼屬性，不貼到聊天、程式碼或投影。

5. 點右上角「部署 → 測試部署作業」，選擇「網頁應用程式」，複製測試網址（/dev），用本人 Google 帳號開啟並完成授權。測試網址僅專案編輯者可存取，不分享編輯權限。
6. 點記事頁右上角的說明圖示（?）→「檢查服務連線」。若 GitHub 可用但 Gemini 不可用，仍可直接記事。不要改成公開部署。

現場不需要 clasp，也不需要正式部署 /exec。每次儲存新的 Index.html 後，重新整理 /dev 即可。正式私人部署可於課後參考 [維護者指南](deploy-clasp.md)。

## 3. 留下第一筆記事

在 Capture 用相機或圖片圖示選一張有權使用的小圖片，也可以只寫一句話。按「留下這一刻」，不必先分類或寫心得。到 Library 找回記事，確認原圖可讀；GitHub 的 notes/ 會引用 assets/ 的原始檔。先保存，不必等待 Gemini。

## 4. 把介面改成自己喜歡的樣子

請 AI 參考 [客製化 Prompt](customization-prompts.md)，只修改 Index.html 的「樣式開始」至「樣式結束」區段，例如色彩、字體與間距；不要改 DOM ID、事件、保存與草稿邏輯。將完整 Index.html 貼回 Apps Script，儲存後重新整理測試網址，不需重新部署。確認仍能保存及找回草稿。若有 Node，可改 web/style.css 再 build。

## 5. 用六題整理筆記（65 分後的練習）

在 Library 選今天的記事，按「AI 整理／重新整理」，或讓 AI Coding 工具讀取原始記事與 `templates/note.md`，提出六題整理草稿：

1. 我學到了什麼？
2. 為什麼這件事值得記錄？
3. 這改變了我原本的什麼想法？
4. 我可以應用在哪些場景？
5. 有哪些事情還需要驗證？
6. 我的下一步行動是什麼？

不知道的留空，講者的話不能冒充自己的判斷。看原圖是否保留、AI 是否誤解；修改後按「保存修改」。AI Coding 工具只提案，不直接改 notes/。若 Gemini 不可用，可手動整理，或用 DEMO_MODE=true 體驗固定範例（不是對原文的分析）。

## 6. 把糾正寫成 AI 規則

挑一個剛才不滿意的 AI 輸出，先說出你為什麼要糾正它，再請 AI 將背後的判斷改成可重複執行的規則。開啟自己 repo 的 `judgments/ai-rules.md`，依四格新增一條規則並儲存：

- 什麼情況：何時適用？
- 要做什麼：AI 必須怎麼做？
- 為什麼：保護什麼？
- 怎麼檢查：如何驗收？

例如整理投影片時，講者的推測要標明是講者觀點，不要寫成自己的結論；驗收時每個結論都能分辨是誰說的。

## 7. 把整理好的筆記與判斷留下來

1. 把整理好的六題筆記貼回記事本的 Capture。
2. 補一句「今天哪個觀點改變了我的判斷」，寫下自己的答案。
3. 按「留下這一刻」，到 Library 確認已保存。
4. 將 `judgments/ai-rules.md` 的異動 commit＋push 到自己的私人 GitHub repo。若使用本機 Git，可先確認目前分支與異動，再執行：

   ```sh
   git add judgments/ai-rules.md
   git commit -m "docs: add my AI judgment rule"
   git push
   ```

   若直接在 GitHub 網頁編輯並提交到私人 repo，則已完成遠端保存，不需要另外 push。

## 8. 開新對話，驗證規則

在熟悉的 AI Coding 工具開啟同一個專案的新對話。請它讀取根目錄的 AGENTS.md 及 judgments/ai-rules.md，再用類似素材重做同一類任務。不要直接提示規則內容。對照上一段的驗收條件；若未遵守，修正規則並再開新對話測一次。工具未自動讀檔時，明確要求讀檔即可。舊對話記得你的糾正，不能證明規則跨對話有效。

## 9. 在「未來規劃」寫下 2027 的一條

開啟記事本的「未來規劃」（Plan），選今天的記事或回顧作來源，請 AI 從紀錄找出方向：依照「紀錄裡反覆出現 → 每月重評問一句 → 升格成一條方向」的三步驟，留下自己真的認同的一條。

> 站在 2027 年底，我想說出＿＿。

例如從反覆修正 AI 筆記的紀錄，長出「我建立一套可驗證的 AI 整理規則，並在三個實際任務中使用」。這只是示例，不必照抄。修改 AI 提案後保存；若 API 不可用，先手寫一條，課後再補存。完整路線回家再拆。

## 課後複習

[Workshop 重點](workshop-key-points.md)｜[活動後繼續使用](after-devfest.md)｜[排錯指南](troubleshooting.md)

可延伸使用 Library 搜尋、語音／混合記事及多篇回顧。遇到保存結果不明，保留草稿並按原按鈕重試，不要連續另存。Library 搜尋只適用已載入範圍。手機錄音受 iframe 限制時改用裝置錄音後上傳，不放寬部署權限。
