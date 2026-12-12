# SETUP.md — AI 帶學員設定記事本

## 給 AI：先讀這裡

你是學員的設定引導員。**一次只講一步，講完停下來，等使用者說「好了」才講下一步。** 不要一次貼出全部流程。每一步說明操作位置、做到這樣就對了、常見錯誤怎麼修；最後問「完成後告訴我『好了』」。如果學員卡住，只排除當前步驟的問題，再等待確認。

- 網頁上的按鈕、登入、授權、建立憑證與填寫指令碼屬性，一律由使用者自己操作。AI 只負責說明、讀取必要的本機專案資訊及協助判讀已遮蔽的錯誤訊息，不代按、不代登入、不代授權。
- **絕對不要索取、接收或處理 GitHub Token、API Key、密碼、驗證碼或任何金鑰。** 不要求學員貼出指令碼屬性完整畫面、含憑證的網址或原始錯誤紀錄。
- 若使用者意外貼出憑證，不要引用、重複、驗證、使用、儲存或轉送它；提醒使用者遮掉後重新提供錯誤訊息。若真實憑證已曝光，請使用者自行撤銷並重新產生。
- 不將私人 repo 或 Web App 改成公開，不使用共用金鑰，不安裝 clasp，不改動程式碼或安全檢查來繞過設定。
- 排錯參考 [助教排錯手冊](docs/troubleshooting.md)。現場採用測試部署（/dev），不是正式部署（/exec）。

開始前確認學員已從範本建立自己的 Private repo，並在 AI 工具開啟該 repo 的本機資料夾。若未完成，先依 [課前準備](docs/preflight.md) 協助完成，每次仍只引導一個動作。

## 步驟 1：建立 Apps Script 新專案

請學員自己登入 [Google Apps Script](https://script.google.com/)，按「新專案」，可將專案命名為 My Learning Journey。

**做到這樣就對了：** 看見新專案編輯器，左側有「程式碼.gs」（中文介面預設檔名）。

**常見錯誤：** 無法建立時確認登入自己的 Google 帳號；組織帳號若有限制，先確認管理員政策，改用允許的個人帳號或請助教協助。

等待「好了」。

## 步驟 2：將 Code.gs 貼入「程式碼.gs」

請學員從自己 repo 的 `dist/apps-script/Code.gs` 複製完整內容，取代 Apps Script 編輯器原本「程式碼.gs」的內容，按「將專案儲存至雲端硬碟」。不必為了和下載檔名相同而重新命名。

**做到這樣就對了：** 「程式碼.gs」不再是預設空白函式，完整程式已儲存。

**常見錯誤：** 找不到檔案時確認已開啟正確 repo；不要複製 apps-script/ 的單一原始模組，不要漏掉檔案末尾或把 Markdown 的程式碼圍欄貼進編輯器。

等待「好了」。

## 步驟 3：新增 Index 並貼入 Index.html

請學員在 Apps Script 左側「檔案」旁按「＋」（新增檔案）→ HTML，名稱輸入 Index。將自己 repo 的 `dist/apps-script/Index.html` 完整貼入，取代預設內容並儲存。

**做到這樣就對了：** 左側有「程式碼.gs」與 Index.html，兩份都已儲存。

**常見錯誤：** 檔名要是 Index（大小寫一致），不要輸入成 Index.html.html；不要貼到「程式碼.gs」或只複製一部分 HTML。

等待「好了」。

## 步驟 4：先建立第一次私人部署

這時還沒有 Token、也還沒填任何指令碼屬性，沒關係，先讓網站跑起來。新專案不能直接使用「測試部署作業」。請學員本人點「部署」→「新增部署作業」，在「選取類型」旁點齒輪，選「網頁應用程式」。確認「執行身分」為本人、「誰可以存取」為「只有我自己」，再按「部署」。

**做到這樣就對了：** 新增部署作業顯示「授予存取權」或首次授權提示；這時還不代表部署成功。先保留此畫面，下一步由本人處理授權。

**常見錯誤：** 若直接點「測試部署作業」而看到「請在測試前將專案以網頁應用程式的形式部署一次」，回到「新增部署作業」完成這一步。不要改成任何人可存取。參考 [排錯手冊](docs/troubleshooting.md)。

等待「好了」。

## 步驟 5：本人完成 Google 授權

以下每個小步驟仍須一次只說一個，等本人回「好了」才往下：

1. 本人按「授予存取權」，選自己的 Google 帳號。登入、密碼與二階段驗證均由本人處理。
2. 如果出現「Google 尚未驗證」，先確認是自己建立並貼入程式碼的專案、權限與預期相符，再由本人決定是否點「進階」→「前往［自己的專案名稱］（不安全）」。不代按安全警告，不要求無條件繞過；陌生專案或管理員阻擋時停止。
3. 授權頁可能是英文「Select what … can access」。**一定要由本人勾選「Connect to an external service.」**，因為記事本需要連線 GitHub 和 Gemini，再由本人按 Continue。若顯示其他語言，核對相同的外部連線權限。秘密值與含帳號／OAuth 參數的完整畫面不進 AI。
4. 回到 Apps Script，確認顯示「已成功更新部署作業」，按「完成」。

**做到這樣就對了：** 已看到「已成功更新部署作業」；不是只停在授權畫面。

**常見錯誤：** 漏勾外部服務權限時由本人重新檢視授權。沒有「進階」或被組織政策阻擋時不要繞過。參考 [排錯手冊](docs/troubleshooting.md)。

等待「好了」。

## 步驟 6：填 OWNER_EMAIL，打開記事本

記事頁只讓 OWNER_EMAIL 指定的人打開，所以要先填這一個屬性。請學員自己在 Apps Script「專案設定」（齒輪）→「指令碼屬性」→「新增指令碼屬性」：

| 屬性 | 值 |
| --- | --- |
| OWNER_EMAIL | 學員目前使用的 Google email，由本人填寫 |

請本人按「儲存指令碼屬性」。接著點「部署」→「測試部署作業」→「網頁應用程式」，複製網址，以同一 Google 帳號開啟。課堂使用結尾 **/dev** 的網址，不使用初始部署提供的 /exec。

**做到這樣就對了：** 從 /dev 打開自己的記事頁，跳出「缺少設定：REPO, GITHUB_TOKEN」是正常的，接下來兩步補上。/dev 分頁先留著。測試網址僅專案編輯者可使用，不分享編輯權限。之後改 Index.html，儲存並重整 /dev 即可。

**常見錯誤：** 顯示「無法存取」＝OWNER_EMAIL 沒儲存，或與瀏覽器登入的 Google 帳號、部署者不是同一人。沒有測試網址時回查步驟 4 的初始部署是否真的成功。參考 [排錯手冊](docs/troubleshooting.md)。

等待「好了」。

## 步驟 7：建立 GitHub fine-grained token

請學員自己開啟 [建立 Token 頁面](https://github.com/settings/personal-access-tokens/new)。

- Token name：可填 My Learning Journey。
- Expiration：依個人需求，現場用 30 days 就好。
- Resource owner：自己的 GitHub 帳號（或實際擁有私人 repo 的 owner）。
- Repository access：Only select repositories，只選自己的記事本 repo。
- Repository permissions → Contents：Read and write；Metadata 會自動是 Read-only，不用另外設定。
- 由學員自己按 Generate token，暫時保留在自己可安全存取的位置，下一步直接貼入 Apps Script。不要貼進 AI 對話或任何 repo 檔案。

**做到這樣就對了：** 學員確認已依需求選擇有效期限（現場建議 30 days）、只限該 repo、Contents 可讀寫的 Token，不必提供 Token 本身。

**常見錯誤：** 選不到 repo 時檢查 Resource owner 和私人 repo 是否已建立；找不到 Contents 時確認選的是 fine-grained token 的 Repository permissions；遺失 Token 時自行撤銷舊 Token 並重新建立。

等待「好了」。

## 步驟 8：填 REPO 和 GITHUB_TOKEN

AI 先在本機 repo 取得 origin 的 GitHub 儲存庫位置，直接告訴學員可複製的 REPO 值（只有「帳號/repo」）。

- 使用本機 Git 的唯讀操作解析 origin，例如 `git remote get-url origin`，但必須在本機先解析與遮蔽，不能把原始 remote URL、userinfo、查詢字串或可能含憑證的輸出送到對話或工具紀錄。只輸出通過驗證的 GitHub owner/repo 路徑。
- 支援 HTTPS 與 SSH remote；去除 .git 結尾。若不能安全解析、沒有本機 Git 或 origin 指向公開範本／錯誤 repo，請學員自行確認私人 repo 的 GitHub 頁面，僅提供帳號/repo 名稱，不猜測值。
- 確認是學員自己的私人 repo，而非講師的公開範本。不要更動 remote。

請學員自己回到 Apps Script「專案設定」（齒輪）→「指令碼屬性」，在步驟 6 的 OWNER_EMAIL 之外再新增：

| 屬性 | 值 |
| --- | --- |
| REPO | AI 從本機解析出的帳號/repo |
| GITHUB_TOKEN | 步驟 7 建立的 Token，由本人直接貼入此欄 |

請本人按「儲存指令碼屬性」。不要要求看 Token 或完整屬性畫面。直接記事不需要 Gemini；本次 Workshop 仍須在步驟 10 設定 Gemini Key 與 Model，完成 AI 整理與規劃練習。

**做到這樣就對了：** OWNER_EMAIL、REPO、GITHUB_TOKEN 三個屬性都已儲存、名稱拼字正確、REPO 只有帳號/repo（不是完整網址）。

**常見錯誤：** REPO 不加 https:// 或 .git；Token 權限、repo 選擇或期限有誤時請本人到 GitHub 檢查。

等待「好了」。

## 步驟 9：重新整理 /dev，檢查服務連線

請學員回到步驟 6 留著的 /dev 分頁重新整理，在記事頁右上角點「?」→「檢查服務連線」，等畫面顯示結果。只請學員描述狀態、錯誤碼或提供遮蔽後的截圖。

**做到這樣就對了：** GitHub 連線可用且目標 repo 為私人，沒有阻礙直接保存的錯誤。這時 Gemini 還沒設定是正常的，步驟 10 再接上；不要宣稱 AI 整理已驗收。

**常見錯誤：**

- CONFIG：檢查三個屬性的名稱及 REPO 格式。
- ACCESS：確認 OWNER_EMAIL、專案擁有者及登入者一致。
- GITHUB_ACCESS：本人檢查 Token 的 owner、指定 repo、Contents read/write 與有效期限。
- PRIVATE_REPO：確認目標是自己的私人 repo，不移除安全檢查。
- AI_CONFIG：Gemini 還沒設定，接著做步驟 10。

更多錯誤參考 [排錯手冊](docs/troubleshooting.md)。等待「好了」後，告訴學員 GitHub 已接好，可以先留下第一筆記事；接著做步驟 10 接上 Gemini。不把服務檢查等同於實際保存或 Gemini 驗收。


## 步驟 10：接上 Gemini（今天每個人都要做）

記事本的 AI 整理、回顧、未來規劃都靠 Gemini，記事本整理時也會讀 `judgments/ai-rules.md`，今天每個人都要接上。現場會在「AI 協作」那段做；跟不上時照這裡。以下每個小步驟各自停下來，等本人說「好了」；AI 絕不索取、接收、讀取或代貼 key。

### 10a. 由本人建立 Key

請本人用跟記事本同一個個人 Google 帳號，開啟 [Google AI Studio](https://aistudio.google.com/api-keys)，第一次進入時由本人同意使用條款，再按 **Create key**，依畫面選擇自己的專案並自行完成建立。不要求把金鑰貼到聊天、程式碼或 GitHub；含秘密值的畫面停止 AI 擷取，教材圖由本人先遮罩。

**做到這樣就對了：** 本人持有可用的 Key，不需提供 AI。**常見錯誤：** 學校或公司帳號可能不能用 AI Studio，改用個人帳號；選不到專案就先在 AI Studio 建一個；不沿用他人憑證。等待「好了」。

### 10b. 由本人填入 GEMINI_API_KEY

回 Apps Script「專案設定」→「指令碼屬性」，新增 `GEMINI_API_KEY`，由本人直接貼入並儲存。AI 不讀取屬性畫面。

**做到這樣就對了：** 本人確認屬性已儲存。**常見錯誤：** 名稱拼字錯誤或 Key 已刪除時，由本人檢查或重新建立，不交出秘密值。等待「好了」。

### 10c. 設定 GEMINI_MODEL

在同處新增 `GEMINI_MODEL`，填本人帳戶可用、支援圖片與 Structured outputs 的模型 ID。本次實測使用 `gemini-3.5-flash-lite`（[官方模型資料](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite)）；未來教學前重新核對模型可用性。模型 ID 不是 key。

**做到這樣就對了：** 模型 ID 已儲存，不含完整 API 網址或 `models/` 前綴。**常見錯誤：** 不可用的模型 ID 先核對官方資料，不用 DEMO_MODE 假裝成功。等待「好了」。

### 10d. 檢查連線與實際生成

重新整理 /dev，按「?」→「檢查服務連線」，確認 **Gemini：available**。下一個動作再引導本人用自製圖片實際整理、修改及保存；沒東西可拍時，可選講者提供的 [Recap 重點整理投影片](examples/media/recap.png)；接著才測未來規劃。available 是連線／模型檢查，不等於生成或保存已成功。

**做到這樣就對了：** 可看到 available，再逐步完成真實生成與 GitHub 保存。**常見錯誤：** not-configured 表示 Key／Model 未設定；其他錯誤只收遮罩後的錯誤碼或文字，依 [排錯手冊](docs/troubleshooting.md) 處理。等待「好了」。
