# 學員實作指南

你今天要帶走的是自己的資料、一個願意再打開的記事本、一條 AI 可以重複使用的判斷，以及從紀錄長出來的 2027 方向。

## 1. 建立自己的 Repository

按本專案 GitHub 頁面的「Use this template」，建立自己的 Private repo。確認 owner 是自己，不要使用公開 fork。接著用 Git 把 repo clone 到電腦，再用 Agy（桌面版或 CLI 都可以）打開這個資料夾。GitHub Token 和 Gemini Key 不用先建，下面照順序做。

## 2. 部署記事本，接上 GitHub 和 Gemini

先把記事本部署起來、打得開，再接 GitHub，最後接 Gemini。

**部署記事本**

1. 到 [Google Apps Script](https://script.google.com/) 建立新專案。
2. 複製自己 repo 的 `dist/apps-script/Code.gs` 全文，取代中文介面預設的「程式碼.gs」，按「將專案儲存至雲端硬碟」。不必改檔名。
3. 按左側「檔案」旁的「＋」（新增檔案）→ HTML，名稱填 Index；將 `dist/apps-script/Index.html` 全文貼入並儲存。
4. 點「部署 → 新增部署作業」，類型選「網頁應用程式」，執行身分選本人，誰可以存取選「只有我自己」，再按「部署」。
5. 本人按「授予存取權」→ 選自己的 Google 帳號。如果出現「Google 尚未驗證」，先確認是自己建立且信任的專案與預期權限，再由本人決定是否按「進階 → 前往…（不安全）」。授權頁若為英文，**一定要勾選「Connect to an external service.」**，讓記事本可連 GitHub 和 Gemini，再由本人按 Continue。AI 不代登入或代按授權。
6. 看到「已成功更新部署作業」後按「完成」。到「專案設定 → 指令碼屬性」新增 `OWNER_EMAIL`，填自己的 Google email 並儲存。
7. 點「部署 → 測試部署作業 → 網頁應用程式」，複製結尾 /dev 的網址，用本人 Google 帳號開啟。看到記事本、跳出「缺少設定：REPO, GITHUB_TOKEN」是正常的。/dev 分頁先留著。

**接上 GitHub**

8. 依 [課前準備](preflight.md) 建立只限此 repo 的 fine-grained Token：Contents 選 Read and write，Metadata 自動為 Read-only；Expiration 依個人需求，現場用 30 days 就好。
9. 回「指令碼屬性」新增 `REPO`（自己的 GitHub 帳號/repo 名稱）和 `GITHUB_TOKEN`（剛建的 Token），儲存。GitHub 位置只填 REPO，不需另設 GITHUB_OWNER 或 GITHUB_REPO。
10. 回 /dev 分頁重新整理，點右上角「?」→「檢查服務連線」，看到「GitHub：私人 Repository ✓」。

**接上 Gemini（今天每個人都要做）**

11. 用同一個個人 Google 帳號打開 [Google AI Studio](https://aistudio.google.com/api-keys)，按「Create key」，選自己的專案，複製 key。
12. 回「指令碼屬性」新增 `GEMINI_API_KEY`（剛複製的 key）和 `GEMINI_MODEL`（例如 `gemini-3.5-flash-lite`，不加 `models/`），儲存。
13. 回 /dev 分頁重新整理，「檢查服務連線」看到「Gemini：available」。不能把 not-configured 或固定示範當作真實 AI 成功。

秘密只留在指令碼屬性，不貼到聊天、程式碼或投影。記事本整理時會讀你 repo 的 `prompts/` 與 `judgments/ai-rules.md`，所以你教 AI 的規則，記事本也會照做。

第一次私人部署是取得測試網址的前提；若直接開測試部署而看到「請在測試前將專案以網頁應用程式的形式部署一次」，請先完成第 4–6 項。課堂使用 /dev，不使用初始部署產生的 /exec；現場不需要 clasp。之後儲存新的 Index.html，重新整理 /dev 即可，不需每次重新部署。授權或金鑰問題看 [排錯指南](troubleshooting.md)；AI 逐步引導可先讀 [SETUP.md](../SETUP.md)。

## 3. 留下第一筆記事

在 Capture 用相機或圖片圖示選一張有權使用的小圖片，也可以只寫一句話。現場沒東西可拍時，先下載講者自製的 [Recap 重點整理投影片](../examples/media/recap.png)，再按「圖片」（圖片／截圖圖示）選這張上傳。按「留下這一刻」，不必先分類或寫心得。到 Library 找回記事，確認原圖可讀；GitHub 的 notes/ 會引用 assets/ 的原始檔。先保存，不必等待 Gemini。

## 4. AI 協作：整理與覆盤

在知識庫選今天的記事，按「AI 整理／重新整理」。讀提案、核對原圖與來源，修改後確認保存；原始素材不能被覆寫。Gemini 失敗就保留已保存的記事，依排錯指南檢查，不用固定示例冒充成功。

接著在 Agy 輸入：「先 git pull。讀 notes/ 裡今天的記事，覆盤我今天學到的事、哪個判斷改變了、還需要查證的；每一點附上出處筆記，筆記沒寫的不要補，留空問我。」

檢查每一點是否有出處。講者觀點不能冒充自己的判斷；未知的內容留空問你。

## 5. 把糾正寫成 AI 規則

挑一個剛才不滿意的 AI 輸出，先說出你為什麼要糾正它，再請 AI 將背後的判斷改成可重複執行的規則。開啟自己 repo 的 `judgments/ai-rules.md`，依四格新增一條規則並儲存：

- 什麼情況：何時適用？
- 要做什麼：AI 必須怎麼做？
- 為什麼：保護什麼？
- 怎麼檢查：如何驗收？

例如整理投影片時，講者的推測要標明是講者觀點，不要寫成自己的結論；驗收時每個結論都能分辨是誰說的。

## 6. 把整理好的筆記與判斷留下來

1. 把整理好的覆盤貼回記事本的 Capture。
2. 補一句「今天哪個觀點改變了我的判斷」，寫下自己的答案。
3. 按「留下這一刻」，到 Library 確認已保存。
4. 將 `judgments/ai-rules.md` 的異動 commit＋push 到自己的私人 GitHub repo。若使用本機 Git，可先確認目前分支與異動，再執行：

   ```sh
   git add judgments/ai-rules.md
   git commit -m "docs: add my AI judgment rule"
   git push
   ```

   若直接在 GitHub 網頁編輯並提交到私人 repo，則已完成遠端保存，不需要另外 push。

## 7. 開新對話，驗證規則

在熟悉的 AI Coding 工具開啟同一個專案的新對話。請它讀取根目錄的 AGENTS.md 及 judgments/ai-rules.md，再用類似素材重做同一類任務。不要直接提示規則內容。對照上一段的驗收條件；若未遵守，修正規則並再開新對話測一次。工具未自動讀檔時，明確要求讀檔即可。舊對話記得你的糾正，不能證明規則跨對話有效。

## 8. 在「未來規劃」寫下 2027 的一條

開啟記事本的「未來規劃」（Plan），選今天的記事或回顧作來源，請 AI 從紀錄找出方向：依照「找一直出現的事 → 問自己一句：這件事我想繼續做下去嗎？ → 寫成一句方向」三步，留下自己真的認同的一條。

> 2027 年，我想在＿＿上進步：從＿＿變成＿＿。

例如：「2027 年，我想在跨團隊溝通上進步：從被問進度要翻紀錄，變成當場答得出來」。這只是示例，不必照抄。修改 AI 提案後保存；若 API 不可用，先手寫一條，課後再補存。完整路線回家再拆。

## 課後選做：把介面改成自己喜歡的樣子

請 AI 參考 [客製化 Prompt](customization-prompts.md)，只修改 Index.html 的「樣式開始」至「樣式結束」區段，例如色彩、字體與間距；不要改 DOM ID、事件、保存與草稿邏輯。將完整 Index.html 貼回 Apps Script，儲存後重新整理測試網址，不需重新部署。確認仍能保存及找回草稿。維護者從原始碼修改的方式見 [維護者指南](maintenance/README.md#從原始碼改樣式)。


## 課後複習

[Workshop 重點](workshop-key-points.md)｜[活動後繼續使用](after-devfest.md)｜[排錯指南](troubleshooting.md)

可延伸使用 Library 搜尋、語音／混合記事及多篇回顧。遇到保存結果不明，保留草稿並按原按鈕重試，不要連續另存。Library 搜尋只適用已載入範圍。手機錄音受 iframe 限制時改用裝置錄音後上傳，不放寬部署權限。
