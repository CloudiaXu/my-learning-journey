# 助教排錯手冊

先問「卡在哪一個動作、畫面顯示哪個錯誤碼」，只收錯誤文字或遮蔽後的截圖。不要索取 API Key、Token、密碼、驗證碼、OAuth callback URL 或完整個人筆記。

| 現象 | 依序檢查 | 不中斷學習的替代路徑 |
| --- | --- | --- |
| 請在測試前將專案以網頁應用程式的形式部署一次 | 新專案尚未完成首次網頁部署。先「部署 → 新增部署作業 → 網頁應用程式」，執行身分為本人、存取只有我自己，再部署及本人授權；看到已成功更新部署作業後，回測試部署取得 /dev | 不改公開、不移除驗證；未完成就不宣稱測試網址可用 |
| Google 無法登入或授權 | 本人帳號、管理員政策、是否接受權限；由本人處理 | 先跟著教材閱讀，回家完成授權後再部署 |
| ACCESS／無法存取 | OWNER_EMAIL、登入者、部署者相同，MYSELF／USER_DEPLOYING | 先複製草稿，避免改成公開 |
| GITHUB_ACCESS | Token owner、repo、Contents read/write、有效期限、組織審批 | 下載草稿備份（記事頁右上角說明圖示） |
| PRIVATE_REPO | GitHub 可見性確為 private | 先修改可見性，不刪檢查 |
| CONFIG | 指令碼屬性名稱拼字；REPO 是否為「帳號/repo」 | 直接保存不必等 Gemini |
| AI_CONFIG | Key、模型 ID、帳戶／地區可用性、Structured Output | 先直接保存原始記事，排除 Gemini 設定錯誤後再整理 |
| AI_QUOTA／RATE_LIMIT | 帳戶額度與速率；不要快速連按 | 直接保存或固定示範 |
| AI_OUTPUT／AI_BLOCKED | 不完整、受阻擋或契約不符；不自動補 JSON | 原文保留，稍後重試 |
| NETWORK／仍待確認 | 遠端可能已成功，先 Library 重新載入 | 重試同一 payload，不連續另存 |
| CONFLICT | 比對本地與遠端，保留雙方內容 | 複製修改後重新載入，不自動換 SHA |
| SOURCE_CHANGED | 產生回顧後，來源筆記被修改 | 重新選來源及生成 |
| CONTEXT_LIMIT | 最多 20 筆、40,000 序列化字元 | 減少選擇，不能靜默截斷 |
| 樣式改了沒生效 | 是否重建 dist、push、更新相同 deployment | 貼回原本的 Index.html |
| localhost 顯示未連線 | web 靜態頁沒有 google.script.run | 改開 Apps Script /exec；靜態預覽不能保存記事 |

課堂排錯順序：GitHub repo／Token → Properties → 部署與本人權限 → Gemini → UI。不要用分享登入狀態、公開 Web App、共用密鑰或移除驗證作為捷徑。

clasp 是管理程式碼與部署的工具；`clasp run` 另有 API executable 與授權前提。這個專案不以它作為預設真實驗收方式。請在本人已授權的 Web App 點服務檢查，或在編輯器執行 verifySetup_，不宣稱 deploy 成功等於所有 API 已成功。


多模態排錯：MEDIA_TYPE 檢查實際格式與檔案內容；HEIC 可以原檔保存，但瀏覽器預覽可能不支援，可下載原檔或用 Gemini。MEDIA_LIMIT／CONTEXT_LIMIT 減少檔案大小／數量，不擅自壓縮或刪原圖。MEDIA_MISSING 檢查草稿原檔、遠端 blob 與 SHA256；不要把缺檔當成已完成。麥克風被 iframe／瀏覽器拒絕時，改用音訊檔上傳。IndexedDB 無法保存時，先下載／保留原檔再排錯。上傳已成功但 Note 未確認時，使用原草稿重試，不清除遠端素材。

授權實際順序：本人按「授予存取權」→ 自己的帳號 → 若有未驗證警告，確認自建專案與預期權限後本人決定是否「進階 → 前往…（不安全）」→ 英文頁勾「Connect to an external service.」→ Continue。外部服務權限供 GitHub／Gemini 請求使用，不能漏勾；AI 不代授權、不接收秘密值或 OAuth 參數。中文預設後端檔名為「程式碼.gs」；新增介面檔是檔案旁「＋」→ HTML → Index。
