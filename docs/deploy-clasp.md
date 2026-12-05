# clasp 部署指南

程式已實作 Apps Script RPC、Gemini Structured Output、GitHub 私人儲存及正式介面。部署仍需要你自己的 Google 授權與 Script Properties。不要在聊天、HTML 或 GitHub 填入 Key／Token。

## 1. 建立新專案

維護者使用 Node 20 以上；Workshop 學員請使用 [學員指南](student-guide.md)，手動複製 `dist/apps-script/` 的 Code.gs 與 Index.html，使用測試部署作業（/dev）。本頁僅供維護者正式部署。

```sh
npm run check
npx @google/clasp login
npx @google/clasp create --type standalone --title 'My Learning Journey' --rootDir dist/apps-script
npm run build
npx @google/clasp push --force
npx @google/clasp open-script
```

create 可能產生預設 manifest，因此建立後再次 build 才 push。第一次以 --force 同步自己的新專案 manifest，避免非互動 shell 略過確認；先核對 `.clasp.json` 指向自己的專案。若 Apps Script API 未啟用，先在 [Apps Script 使用者設定](https://script.google.com/home/usersettings)啟用 Google Apps Script API 再重試。`.clasp.json` 保留在本機，rootDir 必須指向 `dist/apps-script`。

clasp 授權是管理 Apps Script 專案的權限，不等於 Gemini API Key，也不會自動把 Token 設到 Properties。若改過 Google 帳號，先檢查 `clasp show-authorized-user`。不要使用 GCP service-account 金鑰作為這個個人 Web App 的預設方案。

## 2. 設定 Script Properties

在 Apps Script → 專案設定 → 指令碼屬性逐一新增：

| 名稱 | 設定 |
| --- | --- |
| OWNER_EMAIL | 擁有及部署這個專案的 Google email |
| REPO | 「GitHub 帳號/repo 名稱」，例如 your-github-name/my-learning-journey |
| GITHUB_BRANCH | 選填，預設 main |
| GITHUB_TOKEN | 限此 repo、Contents read/write 的 fine-grained PAT |
| GEMINI_API_KEY | 自己在 Google AI Studio 建立的 Key |
| GEMINI_MODEL | AI Studio 中目前可用、支援 generateContent 與 Structured Output 的完整模型 ID |
| TIME_ZONE | Asia/Taipei |
| GEMINI_IMAGE_MODEL / GEMINI_AUDIO_MODEL / GEMINI_MULTIMODAL_MODEL | 選填：依媒體覆寫模型，未設定則沿用 GEMINI_MODEL |
| DEMO_MODE | false；API 無法使用時可設 true，所有結果明確標示模擬 |

不寫死模型預設值。用目前帳戶可見模型，並檢查模型生命週期。記事頁右上角說明圖示（?）裡的「檢查服務連線」能檢查 repo 私人狀態及模型支援 generateContent；**真正的 Structured Output 相容性仍要點一次整理實測**。

GitHub repo 必須已有 main branch，且含本專案 `prompts/` 四份檔案；AI 整理會讀取並紀錄其 blob SHA。直接保存不需要 Prompt 或 Gemini Key。資料 repo 可與 Starter Kit 同一個，未來也可複製 prompts 後換成另一個私人 repo。

Script Properties 對 Script 編輯者可見，因此勿分享 Script 編輯權限。執行期讀寫一律檢查目標 repo 是 private，公有 repo 會停止。

## 3. 發布 Web App

manifest 已設定 `webapp.access=MYSELF`、`executeAs=USER_DEPLOYING`。先 push，再建立固定版本：

```sh
npx @google/clasp version 'Initial private learning journal'
npx @google/clasp deploy --description 'Private learning journal'
```

在 Apps Script 的「部署 → 管理部署」確認類型是網頁應用程式、以自己身分執行、只有自己能存取。若 CLI 帳戶／組織政策不允許，請在部署 UI 選擇這些限制，不放寬成 Anyone。新版本更新要指定既有 deployment ID，避免每次產生不同的網址：

```sh
npm run check
npx @google/clasp push --force
npx @google/clasp deploy --deploymentId YOUR_DEPLOYMENT_ID --description 'Update learning journal'
```

第一次打開 `/exec` 可能需要授權腳本的 email 與 external_request scopes。不要為了通過授權而部署成公開。程式未使用 Drive、Gmail、Calendar 等廣泛應用權限。

## 4. 真實環境驗收

使用合成筆記，不傳送公司機密：

1. Web App 打開後點記事頁右上角的說明圖示（?），再按「檢查服務連線」，確認 repo 為私人。
2. 暫不設定 Gemini Key，輸入一句話「直接保存」，到 GitHub `notes/YYYY/MM/` 確認原文。
3. 設定 Key／Model，點「AI 幫我整理」，確認提案尚未寫入 notes；修改後按「保存這個版本」。
4. 刷新頁面到 Library 找回內容；原文與 AI 建議分開。
5. 另開兩個頁面讀取同篇筆記：先在 A 修改，再在 B 修改，B 應回報衝突，不覆寫 A。
6. 選筆記回顧，確認引用 ID 正確；保存回顧，再於 Plan 選回顧探索方向。
7. 未登入或以另一 Google 帳號開 `/exec` 應無法讀取任何筆記。OWNER_EMAIL 留空也應拒絕存取。
8. 手機檢查輸入、操作按鈕、focus、載入及錯誤訊息。真實額度／延遲會依帳戶不同，課前再次測試。

沒有做完這份真實驗收，就只能稱為已完成程式與本機測試，不能稱為已在 Google 帳號部署成功。

## 失敗排查

- ACCESS／無法存取：確認部署者、登入者與 OWNER_EMAIL 完全一致，並以本人執行、僅本人存取。
- GITHUB_ACCESS：Token 是否到期、選對 repo、有 Contents read/write；組織 repo 是否等待審批。不要貼出 Token 排錯。
- PRIVATE_REPO：先到 GitHub 改為 private；不要刪除程式中的檢查。
- AI_CONFIG：檢查 Key、模型 ID、區域與模型是否接受 responseJsonSchema；以原文直接保存繼續記事。
- AI_OUTPUT：截斷、阻擋或不符 schema 不保存；重新整理或直接保存原文。
- CONFLICT：複製本地編輯，載入遠端比對，再建立新的修改。不自動使用最新 SHA。
- NETWORK／結果未確認：按原本的重試按鈕，會保留相同 id／requestId；先去 Library 重新載入查看，避免另存重複。
- 已載入範圍搜尋：Library 每頁 30 筆，按「載入更多」擴大範圍。Plan 最初載入 30 份回顧，不宣稱無上限全庫搜尋。
- 靜態預覽：`web/` 頁面沒有 `google.script.run`，會顯示未連線並停用保存；部署版才會連接服務。


build 只產生 Code.gs、Index.html 與 appsscript.json，請重新 build 並 push。沒有新增 OAuth scopes，不需要新增 Drive 權限。Cloud smoke test 加入：空白文字＋一張自有照片可先保存、晚點整理、不產生個人判斷、原檔可下載且 SHA256 一致。詳見 multimodal-guide.md。
