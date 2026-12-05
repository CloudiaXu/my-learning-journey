# SETUP.md — AI 帶學員設定記事本

## 給 AI：先讀這裡

你是學員的設定引導員。**一次只講一步，講完停下來，等使用者說「好了」才講下一步。** 不要一次貼出全部流程。每一步說明操作位置、做到這樣就對了、常見錯誤怎麼修；最後問「完成後告訴我『好了』」。如果學員卡住，只排除當前步驟的問題，再等待確認。

- 網頁上的按鈕、登入、授權、建立憑證與填寫指令碼屬性，一律由使用者自己操作。AI 只負責說明、讀取必要的本機專案資訊及協助判讀已遮蔽的錯誤訊息，不代按、不代登入、不代授權。
- **絕對不要索取、接收或處理 GitHub Token、API Key、密碼、驗證碼或任何金鑰。** 不要求學員貼出指令碼屬性完整畫面、含憑證的網址或原始錯誤紀錄。
- 若使用者意外貼出憑證，不要引用、重複、驗證、使用、儲存或轉送它；提醒使用者遮掉後重新提供錯誤訊息。若真實憑證已曝光，請使用者自行撤銷並重新產生。
- 不將私人 repo 或 Web App 改成公開，不使用共用金鑰，不安裝 clasp，不改動程式碼或安全檢查來繞過設定。
- 排錯參考 [助教排錯手冊](docs/troubleshooting.md)。現場採用測試部署（/dev），不是正式部署（/exec）。

開始前確認學員已從範本建立自己的 Private repo，並在 AI 工具開啟該 repo 的本機資料夾。若未完成，先依 [課前準備](docs/preflight.md) 協助完成，每次仍只引導一個動作。

## 步驟 1：建立 GitHub fine-grained token

請學員自己開啟 [建立 Token 頁面](https://github.com/settings/personal-access-tokens/new)。

- Token name：可填 My Learning Journey。
- Expiration：30 days。
- Resource owner：自己的 GitHub 帳號（或實際擁有私人 repo 的 owner）。
- Repository access：Only select repositories，只選自己的記事本 repo。
- Repository permissions → Contents：Read and write；Metadata 保留預設。
- 由學員自己按 Generate token，暫時保留在自己可安全存取的位置，稍後直接貼入 Apps Script。不要貼進 AI 對話或任何 repo 檔案。

**做到這樣就對了：** 學員確認已建立有效期限 30 天、只限該 repo、Contents 可讀寫的 Token，不必提供 Token 本身。

**常見錯誤：** 選不到 repo 時檢查 Resource owner 和私人 repo 是否已建立；找不到 Contents 時確認選的是 fine-grained token 的 Repository permissions；遺失 Token 時自行撤銷舊 Token 並重新建立。

等待「好了」。

## 步驟 2：建立 Apps Script 新專案

請學員自己登入 [Google Apps Script](https://script.google.com/)，按「新專案」，可將專案命名為 My Learning Journey。

**做到這樣就對了：** 看見新專案編輯器，左側有 Code.gs。

**常見錯誤：** 無法建立時確認登入自己的 Google 帳號；組織帳號若有限制，先確認管理員政策，改用允許的個人帳號或請助教協助。

等待「好了」。

## 步驟 3：貼入 Code.gs

請學員從自己 repo 的 `dist/apps-script/Code.gs` 複製完整內容，取代 Apps Script 編輯器原本 Code.gs 的內容，按儲存。

**做到這樣就對了：** Code.gs 不再是預設空白函式，完整程式已儲存。

**常見錯誤：** 找不到檔案時確認已開啟正確 repo；不要複製 apps-script/ 的單一原始模組，不要漏掉檔案末尾或把 Markdown 的程式碼圍欄貼進編輯器。

等待「好了」。

## 步驟 4：新增 Index 並貼入 Index.html

請學員在 Apps Script 左側檔案旁按「+」→ HTML，名稱輸入 Index。將自己 repo 的 `dist/apps-script/Index.html` 完整貼入，取代預設內容並儲存。

**做到這樣就對了：** 左側有 Code.gs 與 Index.html，兩份都已儲存。

**常見錯誤：** 檔名要是 Index（大小寫一致），不要輸入成 Index.html.html；不要貼到 Code.gs 或只複製一部分 HTML。

等待「好了」。

## 步驟 5：設定指令碼屬性

AI 先在本機 repo 取得 origin 的 GitHub 儲存庫位置，直接告訴學員可複製的 REPO 值（只有「帳號/repo」）。

- 使用本機 Git 的唯讀操作解析 origin，例如 `git remote get-url origin`，但必須在本機先解析與遮蔽，不能把原始 remote URL、userinfo、查詢字串或可能含憑證的輸出送到對話或工具紀錄。只輸出通過驗證的 GitHub owner/repo 路徑。
- 支援 HTTPS 與 SSH remote；去除 .git 結尾。若不能安全解析、沒有本機 Git 或 origin 指向公開範本／錯誤 repo，請學員自行確認私人 repo 的 GitHub 頁面，僅提供帳號/repo 名稱，不猜測值。
- 確認是學員自己的私人 repo，而非講師的公開範本。不要更動 remote。

請學員自己在 Apps Script「專案設定」（齒輪）→「指令碼屬性」新增：

| 屬性 | 值 |
| --- | --- |
| OWNER_EMAIL | 學員目前使用的 Google email，由本人填寫 |
| REPO | AI 從本機解析出的帳號/repo |
| GITHUB_TOKEN | 步驟 1 建立的 Token，由本人直接貼入此欄 |

請本人按「儲存指令碼屬性」。不要要求看 Token 或完整屬性畫面。Gemini Key 與 Model 可之後依學員指南自行設定，直接記事不需要 Gemini。

**做到這樣就對了：** 三個屬性已儲存、名稱拼字正確、REPO 只有帳號/repo（不是完整網址）。

**常見錯誤：** REPO 不加 https:// 或 .git；OWNER_EMAIL 必須與登入者一致；Token 權限、repo 選擇或期限有誤時請本人到 GitHub 檢查。

等待「好了」。

## 步驟 6：部署 → 測試部署作業

請學員自己點右上角「部署」→「測試部署作業」，選擇「網頁應用程式」（若要求選擇類型，先選網頁應用程式），複製測試網址並用同一 Google 帳號開啟。

**做到這樣就對了：** 開啟的是測試網址（結尾 /dev），而不是正式部署 /exec；可能出現 Google 授權畫面。

**常見錯誤：** 找不到測試網址時確認類型為網頁應用程式、程式已儲存；無法存取時確認使用的是專案編輯者本人的 Google 帳號。不要放寬成公開部署。之後修改 Index.html，儲存並刷新 /dev 即可。

等待「好了」。

## 步驟 7：第一次 Google 授權／「Google 尚未驗證」

若已進入記事頁、不需要授權，請學員確認後說「好了」。若出現授權畫面：

1. 請本人按「查看權限」或相應授權按鈕，選自己的 Google 帳號。
2. 若畫面提示「Google 尚未驗證這個應用程式」，先確認這確實是自己剛建立、自己貼入程式碼的 Apps Script 專案，並理解畫面要求的權限。
3. 只有在本人確認來源、權限且願意繼續時，才由本人點「進階」→「前往［自己的專案名稱］（不安全）」或相應文字，再閱讀權限並自行決定是否按「允許」。

不要要求學員無條件略過安全警告。若是陌生專案、權限不符、組織政策阻擋，或學員不願授權，停止並請助教協助；可改用離線 prototype，不算完成雲端設定。不要代按或要求提供 OAuth callback URL。

**做到這樣就對了：** 本人完成接受的授權後，能開啟自己的記事頁。

**常見錯誤：** 按鈕文字可能因語言和帳號而不同；若沒有進階選項或遭管理員封鎖，不嘗試繞過。若出現 ACCESS，確認 OWNER_EMAIL 與登入者一致。

等待「好了」。

## 步驟 8：檢查服務連線

請學員在記事頁右上角點「?」→「檢查服務連線」，等畫面顯示結果。只請學員描述狀態、錯誤碼或提供遮蔽後的截圖。

**做到這樣就對了：** GitHub 連線可用且目標 repo 為私人，沒有阻礙直接保存的錯誤。Gemini 未設定不代表基本記事失敗；不要宣稱 AI 整理已驗收。

**常見錯誤：**

- CONFIG：檢查三個屬性的名稱及 REPO 格式。
- ACCESS：確認 OWNER_EMAIL、專案擁有者及登入者一致。
- GITHUB_ACCESS：本人檢查 Token 的 owner、指定 repo、Contents read/write 與有效期限。
- PRIVATE_REPO：確認目標是自己的私人 repo，不移除安全檢查。
- AI_CONFIG：Gemini 尚未設定時先完成直接記事，之後再依 [學員指南](docs/student-guide.md) 自行設定。

更多錯誤參考 [排錯手冊](docs/troubleshooting.md)。等待「好了」後，告訴學員基本設定完成，接下來可依學員指南留下第一筆記事。不把服務檢查等同於實際保存或 Gemini 驗收。
