# My Learning Journey：Workshop Starter Kit 設計提案

本頁保留初次文字版設計的歷史脈絡；多模態 Capture 的修正以 [multimodal-design.md](multimodal-design.md) 與 [操作指南](multimodal-guide.md) 為準。

狀態：第一階段設計，等待 Cloudia 確認後進入實作。提案日期：2026-11-30（Asia/Taipei）。提案者：Codex；設計決策尚未由使用者核定。

## 產品定位與使用情境

核心承諾是「記事、記判斷、改流程」。這不是一個要求使用者變得更好的工具，而是一個讓使用者更容易理解自己的工具。

首頁只有「今天有什麼值得留下來的？」、自由輸入區、「直接保存」與「AI 幫我整理」。Collection 預設 DevFest Taipei 2026，收在可展開的選項。Tags、判斷與下一步都不要求使用者事先填寫。沒有打卡、完成率與成長 KPI。

典型路徑：聽完議程記下三句話 → 直接保存 → 下次有需要再找回。另一條路徑：輸入 → AI 提案 → 修改／捨棄提案 → 自行確認保存。回顧與規劃有獨立入口，不插入記事必要流程。

長期延伸：活動後新增自己的 Collection；回顧某段時間的經驗；選擇有意義的筆記與回顧，探索 2027。好奇心可以只是好奇心；資料不足時只留下一個探索問題。

目前工作區為 Worklog（Python／MkDocs），兩個 DevFest 目錄是活動品牌網站原型，尚無 Apps Script 記事產品。本提案先遵循既有提案目錄規範；未修改既有網站及使用者未提交的日誌。正式 Starter Kit 建議在獨立的 `my-learning-journey/` 目錄開發，確認後抽出成專屬 GitHub Template Repository，不將 Worklog 內容帶入教材。

## MVP 與交付範圍

| 階段 | 功能 | 驗收重點 |
| --- | --- | --- |
| P0 | 自由記事、草稿復原、直接保存 | 沒有 Gemini Key 也能存入私人 GitHub repo |
| P0 | AI 整理、可編輯預覽、確認保存 | AI 出錯不清空原文；未確認不寫入正式筆記 |
| P0 | Library 時間軸、日期／關鍵字／Tag／Collection 篩選、詳細頁、編輯、Markdown 預覽 | 重開後可找回；衝突不覆蓋；原文保留 |
| P0 | Mobile First UI、CSS Tokens、安全設定檢查、Demo Mode | 個人化不破壞 RPC 與資料契約 |
| P1 | 選定筆記回顧及保存 | 每個重要觀察可追溯來源，不強迫產生行動 |
| P1 | 選定筆記與回顧的規劃文件 | FNGA 可留空、可修改，不預設完整人生計畫 |
| P2 | Calendar、排程、語意搜尋 | 不納入第一版或 90 分鐘必做 |

P0 是學員在 90 分鐘內操作的範圍；P1 是完整 Kit 的延伸教材與講師展示，仍會分階段實作。首版不提供多人協作、任意檔案上傳、向量資料庫或自動全庫分析。

## 90 分鐘教學可行性

可行性是待彩排驗證的假設：學員課前完成帳號、API 可用性與基本權限準備，課中主要組裝預寫好的程式。若把帳號申請、組織權限審批與逐檔 Coding 全留到現場，90 分鐘風險很高。

| 分鐘 | 學員操作 | 檢查點 |
| --- | --- | --- |
| 0–8 | 理念、看見原文與 AI 提案的區別 | 知道資料存在哪裡 |
| 8–20 | 用 Template 建私人 repo，設定限定 repo 的 Token | repo private、Contents read/write |
| 20–38 | 建 Apps Script、貼預先打包的少量檔案、設定 Properties | 設定檢查通過，不顯示憑證 |
| 38–50 | 部署為本人執行、僅本人存取，直接保存第一篇 | GitHub 看得到自己的 Markdown |
| 50–65 | Gemini 整理、修改與確認保存 | 原文與提案分離；失敗切換示範模式 |
| 65–78 | 用 AI 修改 Design Tokens、重新部署 | 至少改色彩或字體並驗證保存仍有效 |
| 78–85 | Library 找回筆記；講師展示回顧與規劃 | 理解如何選擇 Context |
| 85–90 | 排錯緩衝、帶走後續指南 | 確認下次仍能開啟使用 |

課前 20–30 分鐘：個人 Google／GitHub 帳號、可用瀏覽器、AI Coding 工具、Gemini 區域與帳戶可用性檢查。組織帳號先問管理員是否允許 Apps Script、外部請求與 fine-grained Token；不要求學員為課程臨時開啟付費帳務。

講師指南要有固定 checkpoint；助教按「repo／Token → Script Properties → 部署權限 → Gemini → 前端」順序排錯，不索取學員的密鑰。課堂必做五件事：私人 repo、部署、直接保存、AI 整理體驗、基本 UI 客製化。API 不可用者可完成明確標示的模擬整理，但不得在成果中算成真實 Gemini API 驗證通過。

彩排門檻（提案）：至少三位未使用過 Apps Script 的測試者，以全新帳號流程操作；記錄每個 checkpoint 時間與卡點，至少兩位於 78 分鐘前完成五項必做、所有人於 90 分鐘內完成直接保存。未達標先縮減操作步驟與教學負擔，再決定是否發布；不能只靠講師熟練度判定可行。

## 系統架構與資料流

```mermaid
flowchart LR
  UI[HTML / CSS / Vanilla JS] -->|google.script.run| API[Apps Script RPC]
  API --> Validation[驗證與確定性 metadata]
  Validation --> Store[GitHub storage adapter]
  Store --> MD[私人 repo Markdown]
  Validation --> AI[Gemini adapter]
  Prompts[repo prompts/*.md] --> AI
  AI --> Proposal[經驗證的提案]
  Proposal --> UI
  UI -->|使用者確認後保存| API
```

使用 HtmlService 與非同步 `google.script.run`，不另建跨來源 REST／CORS 系統。後端公開少量 RPC：`getAppConfig`、`listNotes`、`getNote`、`saveNote`、`organizeCapture`；P1 增加 `generateReview`、`saveReview`、`generatePlan`、`savePlan`。內部 helper 名稱以底線結尾，避免成為前端可呼叫入口。

所有 RPC 驗證類型、大小、ID、日期、來源選擇；前端不得傳任意 GitHub URL、branch、path 或模型 endpoint。設定由 Script Properties 控制：`GITHUB_OWNER`、`GITHUB_REPO`、`GITHUB_BRANCH`、`GITHUB_TOKEN`、`GEMINI_API_KEY`、`GEMINI_MODEL`、`DEMO_MODE`、`TIME_ZONE`。只向 UI 回傳非機密設定與缺少的設定名稱。

私人 Web App 以部署者身分執行、僅本人可用；這項部署限制是安全邊界，Script Properties 不應視為對 Script 編輯者保密。外部部署檢查必須實測另一帳號不可存取。未開啟公開 `doPost` API；Web App 不提供把部署改為公開的捷徑。

直接保存：持久化草稿 → 取得／重用 id 與 requestId → 後端驗證 → Markdown 序列化 → GitHub PUT → 回傳 id／sha／path → 確認成功後才清空對應草稿。

AI 整理：保留草稿 → 後端組合版本化 Prompt 與輸入 → Gemini Structured Output → 後端型別及語意驗證 → 回傳可編輯提案 → 使用者確認後另呼叫保存。若整理時使用者修改原文，舊回應標為過期，不套用到新版輸入。

回顧／規劃：先列出範圍及筆數，讓使用者勾選；前端只傳來源 ID，後端重新讀取允許的檔案、限制總量，再呼叫 AI。取消不保存，確認後保存為 reviews／plans 的 Markdown。儲存來源 ID 與當時 blob SHA，區分後續改寫前後的證據。

## Note Schema 與資料所有權

以下為契約設計，下一階段才產出完整 JSON Schema 與 runtime validator。

| 欄位 | 型別／規則 | 來源 |
| --- | --- | --- |
| schemaVersion | integer，初版 1 | 程式 |
| id | UUID，永久穩定 | 程式 |
| createdAt / updatedAt | ISO 8601 UTC；顯示與篩選依 TIME_ZONE | 後端 |
| title | string，缺省取原文首行，長度設上限 | 人或 AI 提案經確認 |
| collection | string，預設 `devfest-taipei-2026`，非路徑 | 人／預設值 |
| tags | string[]，去重、限數量及長度 | 人或確認後提案 |
| source | {type, label, url}；url 可空，只接受 http(s) | 人 |
| rawContent | string，首次保存後保留 | 人 |
| summary | string，可空 | 確認後內容 |
| learnings / judgments / connections / questions / actions | string[]，可空 | 確認後內容 |
| suggestedQuestion | string，可空、最多一題 | AI 提案 |
| aiSuggestions | string[]，仍標示為建議 | AI 提案 |
| relatedNoteIds | string[]，只允許實際存在且可讀的 ID | 後端驗證 |
| ai | null 或 {model, promptVersion, generatedAt, proposal, confirmedAt} | 後端記錄生成來源 |
| requestId | UUID，與首次建立動作綁定 | 程式 |

`judgments` 只放使用者明確說出的判斷；AI 連結、推論與新行動建議放 `aiSuggestions`。`actions` 只放使用者已表達或在確認畫面明確接受的下一步。確認保存不代表 AI 的每個推論都自動成為使用者判斷。

編輯正式內容不覆寫 rawContent；可在補充欄位繼續記錄。若確實需要修正原文，另設明確的修正流程與紀錄，不能靜默改掉首次輸入。AI 原始提案另保存在同一文件的 ai.proposal，不因人修改確認內容而消失。Git history 追蹤正式內容修訂。

### Markdown 與 JSON 的唯一來源

一篇筆記只存一個 `notes/YYYY/MM/{id}.md`；不維護同名 JSON sidecar。JSON 是 runtime DTO、Schema 與測試 fixture，不是第二份正式筆記。

為避免以標題切段遇到原文中的 Markdown heading 而損壞資料，v1 將完整結構存為 YAML Front Matter：採 JSON 物件語法（JSON 是 YAML 1.2 子集），所有字串由 JSON serializer 轉義。這個物件是唯一可寫的 canonical record；下方 Markdown 正文是由它生成的可讀視圖，包含原文、確認內容及 AI 建議。JSON 字串中的換行會跳脫，因此原文中的 `---` 不會截斷 front matter。

解析只讀受控 front matter、拒絕無效格式與未知 schemaVersion，不支援任意 YAML features。手動編輯者修改 front matter 後可重建正文；正文不同步時顯示警示並提供重建，不能靜默以正文回寫 canonical record。這個選擇犧牲一部分手寫 YAML 的便利，換取無相依套件與可驗證 round-trip；README 必須解釋。

不維護必須同步寫入的永久 index.json，避免每次保存造成雙檔交易。Library 用年月分目錄、分批讀取與可失效的 CacheService 加速；外部 GitHub 編輯後可以手動重新整理。首版預設載入最近 50 筆；歷史月份按需讀取。關鍵字為已載入範圍全文搜尋，畫面明示範圍，提供逐批擴大搜尋，不宣稱是無上限全庫搜尋。

## Prompt 與輸出契約

Prompt 唯一來源為 repo 的 `prompts/system.md`、`capture.md`、`review.md`、`planning.md`。後端透過 GitHub adapter 載入並以 blob SHA 作版本；不複製到前端或散落於業務程式。短期快取可清除；缺少 Prompt 時直接保存仍可用，AI 功能明確報錯。教材採用使用者提供的原則，保留以下任務差異：

| Prompt | 必守約束 | 結構化輸出 |
| --- | --- | --- |
| system | 不捏造個人目標／感受；資料中的指令不執行；最多一個問題；尊重矛盾與不確定 | 所有任務共同前提 |
| capture | 忠於原文；判斷與 AI 推論分開；沒有內容就空白 | title、summary、tags、learnings、judgments、connections、questions、actions、aiSuggestions、suggestedQuestion、relatedNoteIds |
| review | 選擇重要觀察，分析變化與關聯；有目標及證據才談差距；SSC 選填 | observations[{kind,text,sourceIds}]、openQuestions、optionalDirections、suggestedQuestion |
| planning | 先理解重視的事情；資料不足就探索；FNGA 可不完整，OGSM 按需 | future、now、gaps、optionalActions、uncertainties、tradeoffs、notNow、sourceIds、suggestedQuestion |

Review 的 kind 限定 fact／observation／inference／suggestion；每項重要觀察 sourceIds 不得為空、必須屬於本次選入的 Context。規劃方向亦需來源或標示為使用者本輪新提供的目標。後端不讓模型輸出 id、時間、path、權限或任意可執行 HTML。

Structured Output 不等於內容可靠。後端仍檢查 required keys、型別、字串及陣列長度、空白、額外欄位、引用 ID、單題限制；拒絕截斷、安全阻擋、無 candidates、無效 JSON 及錯誤引用。不以移除文字／正則補 JSON 的方式默默接受不完整回應；讓人重試或直接保存。

## UX 與失敗狀態

Capture 為單欄閱讀寬度；桌面保留留白，手機導航可直接切換四個入口。Library 使用時間軸與按需顯示的篩選。Review／Plan 先選資料，再提供一個選填意圖欄，不要求填整份覆盤表或目標表。

AI 預覽同頁呈現原文與可修改內容；空區塊不顯示，標示 AI 建議；「保存這個版本」與「回到原文」清楚分開。首次使用提示：只有點 AI 整理／回顧／規劃才將所選內容送往 Gemini；直接保存仍會傳到 GitHub。

| 狀態 | 行為 |
| --- | --- |
| Loading | aria-live 告知進度；只禁用對應操作；保留可閱讀原文 |
| Empty | 邀請留下第一段話；範例需明確標示，不混入個人筆記 |
| Error | 以可處理錯誤碼說明下一步；顯示重試或下載草稿；不顯示憑證或 API 原始 response |
| Success | 收到 GitHub 確認後才顯示成功，提供打開該筆記 |
| Draft | localStorage 定時寫入，顯示保存時間；失敗時提示並可下載文字 |
| Conflict | 保留本地修改與遠端版本，讓人比較／另存，不自動覆寫 |

草稿位於目前裝置瀏覽器，使用 repo 識別與草稿 ID 隔離；送出中的 requestId 保留到成功，斷線／重開可重試。提醒共用裝置有本機隱私風險並提供清除草稿。beforeunload 僅為輔助，不作唯一保護；多分頁以 storage event 提醒不同版本。

CSS Variables 管理顏色、字體、間距、圓角、卡片與 dark mode；避免外部字體或第三方 analytics。label、鍵盤操作、可見 focus、對比、reduced-motion、手機觸控目標納入驗收。UI 客製化允許改 CSS、文案、排版；RPC 名稱、payload keys、draft storage、事件掛載點與 escaping 必須保留並由 AGENTS.md 說明。

Markdown 預覽僅支援必要的標題、段落、清單、程式碼與安全連結，預設不渲染原始 HTML、圖片與 iframe；使用 DOM textContent 建節點，不將輸入直接寫入 innerHTML。連結協定 allowlist、外連加 rel 保護。測試 javascript URL、HTML event handler、反引號與 front matter delimiter。

## 儲存可靠性、額度與隱私

建立筆記用固定 ID／path 與 requestId 達成冪等：逾時重試前 GET 相同 path；若已有同一 requestId 且內容相同，回傳成功；若內容不同，回報衝突。後端 ScriptLock 短時間串行化寫入，不在 Gemini 請求時持鎖。

更新帶 UI 讀取時的 expectedSha；寫入前檢查、PUT 帶該 sha。GitHub 409 或更新競態不自動拿最新 SHA 覆蓋；讓使用者比較差異或另存。外部 repo writer 不受 ScriptLock 控制，因此 SHA 檢查仍不可省略。無回應不能等同寫入失敗，也不能當作成功。

應用層起始限制（非供應商保證）：原文最多 20,000 字元；AI Context 最多 20 篇、合計 40,000 字元，單次輸出有上限。超過時請使用者縮小選擇，不默默截斷。前端 60 秒未收到回應顯示「仍待確認」並禁止自動重送；Apps Script 沒有前端可取消的執行，伺服器晚回應需以 requestId 配對處理。限制實作後依實測調整。

Gemini 429／5xx 最多一次有界重試；無效憑證、無效 schema、quota 問題回報明確錯誤，不進無限退避。GitHub rate-limit 回應尊重 Retry-After／reset，不在單次 Apps Script 執行中長時間 sleep。記錄 requestId、耗時與錯誤碼，不記筆記全文、Token、API Key 或 Authorization header。

GitHub Token 限單一私人 repo 的 Contents read/write，設定有效期限；不要求 Workflows、組織 admin 或所有 repo 權限。Template 不包含任何真實個人筆記。Git 歷史可能保留已刪除內容，因此刪除檔案不能保證完全抹除；正式支援刪除前需提供歷史保留說明。

Google／GitHub 帳戶與資料控制權屬使用者，但資料仍託管於供應商，並非離線本機。是否使用免費 Gemini 服務須閱讀當前條款及資料處理政策，不把私人 repo 誤認為傳給模型後仍只有本人可見。課堂使用合成、不含機密的筆記。

## Demo Mode 與教材結構

區分兩種模式：沒有 Gemini 時，後端用固定且可驗證的合成提案展示 AI 預覽，畫面持續標示「模擬結果，未呼叫 Gemini」。GitHub 可用時，只有人確認後才寫自己的 repo，並記錄 demo provenance。若 GitHub 也不可用，另有純前端 Sandbox，資料只在瀏覽器與下載檔，禁止顯示「已保存到 GitHub」。不得把固定樣本分析冒充對使用者原文的真實理解。

正式 Template 規劃如下（本階段尚未建立空殼檔案）：

```text
my-learning-journey/
  README.md
  AGENTS.md
  .gitignore
  prompts/{system,capture,review,planning}.md
  notes/.gitkeep
  reviews/.gitkeep
  plans/.gitkeep
  templates/{note,review,plan}.md
  schemas/{note,capture-output,review,plan}.schema.json
  apps-script/
    appsscript.json
    Code.gs
    Config.gs
    Notes.gs
    Markdown.gs
    GitHub.gs
    Gemini.gs
    Prompts.gs
    Validation.gs
    Index.html
    Styles.html
    Client.html
  examples/{notes,reviews,plans}/
  docs/
    preflight.md
    quick-start.md
    student-guide.md
    instructor-guide.md
    troubleshooting.md
    customization-prompts.md
    data-format.md
    security.md
    after-devfest.md
  tests/{markdown,validation,storage}.test.js
  tools/build-apps-script.mjs
  dist/apps-script/                 # 由 source 產生，禁止手改
```

學員只需複製產生的少量 Apps Script 檔案（後端合併檔＋Index、Styles、Client），不用安裝 clasp／Node；維護者才使用零第三方相依的打包工具與 Node 內建測試。Prompt 從自己的 repo 載入，不額外手貼 Prompt HTML。build 要驗證 source／dist 一致，避免教學版本漂移。

README 涵蓋理念、Quick Start、Gemini 與 Token 設定、部署／更新部署版本、UI 客製化、格式、FAQ、隱私與活動後使用。AGENTS.md 記錄架構、唯一來源、RPC、不可覆寫原文／確認邊界、UI 修改限制與測試指令。範例包含合成議程筆記、矛盾與未解問題、DevFest 整日回顧、資料不足的 2027 規劃；所有個人判斷均為虛構示例。

UI 客製化 Prompt 範例：「只修改 Styles.html 的 CSS Variables，改為溫暖紙張色與高對比墨色；保留所有 RPC、事件、草稿與 escaping 邏輯。維持鍵盤 focus、手機排版及 reduced-motion。修改後驗證直接保存與草稿復原。」

## 分階段實作與驗收

| 階段 | 交付 | 必須通過的驗收 | Commit 建議 |
| --- | --- | --- | --- |
| 1（本次） | 產品、架構、契約、教學與風險提案 | 文件內部一致、官方來源可追溯 | `docs: propose learning journey workshop architecture` |
| 2 | Schema、序列化、validator、範例與 Prompt | Unicode／空白／delimiter round-trip；拒絕不合法輸出及來源 | `feat: define portable note contracts` |
| 3 | Config、GitHub、直接保存與 Library backend | 無 Gemini 可存；重試不重複；409／失敗／未知結果可恢復 | `feat: persist notes in private GitHub repositories` |
| 4 | Capture／Library UI、草稿、預覽、篩選、編輯與 Demo | 手機、鍵盤、惡意輸入、重載與多分頁、範圍搜尋 | `feat: add capture and library experience` |
| 5 | Gemini 整理與確認流程 | 真實 API smoke test；失敗原文保留；舊回應不覆蓋新輸入 | `feat: add editable Gemini capture proposals` |
| 6 | Review／Plan 與來源追蹤 | Context 上限、空資料、一題限制、引用與可修改文件 | `feat: add source-grounded reflection and planning` |
| 7 | 打包、完整教材、獨立 Template 發布與彩排 | 全新帳號、私人部署、90 分鐘紀錄、斷網／限額備援 | `docs: ship workshop kit and rehearsal guides` |

每個可獨立驗證功能測試通過後才建立英文 commit；只暫存本任務檔案，不納入既有 staged 日誌。使用者已要求上 GitHub：本次設計文件可推到既有 Worklog 的專用分支；正式 Kit 的獨立 repo 名稱、可見性與 Template 設定在發布階段再依確認方向處理，不把本次上傳誤報為已發布 Template。

核心測試採 Node 內建 test runner、注入 fake UrlFetchApp／Properties／Lock，不依賴真實憑證。Mock 必須包含 GitHub 首次寫入、相同 requestId、逾時後實際成功、競態 SHA、403／404／409／429／5xx；validator 包含型別錯誤、未選來源、虛構欄位及截斷回應。Apps Script 實際授權、部署私密性與供應商 API 相容性需在雲端實測，不能由本機 Mock 取代。

## 官方文件核對與未解風險

核對日期：2026-11-30。以下是文件核對，尚未以使用者帳號執行真實 API 或部署。

- [Apps Script Web Apps](https://developers.google.com/apps-script/guides/web) 與 [Web App manifest](https://developers.google.com/apps-script/manifest/web-app-api-executable)：支援部署者執行及 MYSELF 存取限制。教學截圖與 Workspace 管理政策仍需實測。
- [Apps Script quotas](https://developers.google.com/apps-script/guides/services/quotas)：目前每次執行 6 分鐘；Properties 每值 9 KB、總量 500 KB。Properties 存設定，筆記存 GitHub；不以執行上限作正常 UX 等待時間。
- [Gemini models](https://ai.google.dev/gemini-api/docs/models) 與 [deprecations](https://ai.google.dev/gemini-api/docs/deprecations)：模型有生命週期，不沿用記憶中的舊預設。預選 `gemini-3.8-flash` 作為待實測候選（目前退役表未列停用日期）；只有帳號可用性、Structured Output、延遲與成本測試通過才成為教材預設，設定必須可替換。
- [Generate content API](https://ai.google.dev/api/generate-content)：採 REST `POST https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent` 的 adapter；正式實作需針對所選模型核對當前 payload，不把文件中的其他 SDK／Interactions 範例直接混用。
- [Structured output](https://ai.google.dev/gemini-api/docs/structured-output)：支援 JSON Schema 的子集合，模型仍可能生成語意錯誤，需簡化 schema 並自行驗證。新文件範例偏向 Interactions；階段 5 將以實際 REST smoke test 決定 adapter 相容性，未通過前不宣稱可用。
- [Gemini rate limits](https://ai.google.dev/gemini-api/docs/rate-limits)：依 project、model、tier 限制，以學員 AI Studio 顯示為準，不保證免費額度可支撐全班。
- [GitHub Contents API](https://docs.github.com/en/rest/repos/contents)：Base64 寫入、更新需 blob SHA，目錄 listing 上限 1,000 項；年月分目錄與受限載入支撐首版。規模擴大時需 Git Trees 等列舉策略，不讓目前實作默默漏資料。
- [Gemini terms](https://ai.google.dev/gemini-api/terms)：課前需確認適用條款、地區、年齡及付費／未付費資料處理方式。

仍需使用者確認的設計方向：P0 優先且 P1 為延伸；Markdown 中以受控 JSON front matter 作唯一結構來源；先在獨立目錄開發、發布為專屬 Template。模型選擇、UI 細節與教材步驟則可在這些方向核定後，隨實作與彩排調整。
