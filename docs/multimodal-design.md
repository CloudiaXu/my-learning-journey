# 多模態記事修正方案

日期：2026-12-01。依使用者補充取代原先「文字必填」前提。核心：當下只需要記事，有空再回顧，需要時才規劃。

## 既有實作與調整

現有 Note v1 以 rawContent 必填，前端只用 localStorage；Gemini 接純文字，AI 整理主要在保存之前。這四個假設都要調整，不能只在文字框旁加裝飾按鈕。

Note v2 允許文字空白；原始附件、URL 或對話任一存在即可保存。照片不要求標題、分類、Tags 或心得。標題由程式給暫名，AI 整理時才產生提案。原始素材先保存；AI 可晚點、可重跑。v1 既有筆記仍可讀取及編輯，不強制整庫搬遷。

Capture 以「留下這一刻」為主要操作；拍照、圖片、語音／音訊、連結可選。AI 入口用於已保存素材，使用者確認後才改寫整理內容。空白整理欄位收進選填區，首頁不展示結構表單。

## 媒體儲存取捨

| 方式 | 優點 | 負擔／限制 | 本版決策 |
| --- | --- | --- | --- |
| 私人 GitHub 原始二進位附件 | 沿用現有 Contents 權限、與 Markdown 同一所有權、穩定 path／blob SHA | 大量照片會增加 repo 與 Git history；不適合長期大量錄影／大音檔 | Workshop 預設，小型素材有明確應用限制 |
| 私人 Google Drive 檔案 ID | 更適合大量媒體、可選 resumable upload | 新增授權、ACL 與生命週期管理；刪移媒體可能斷引用 | 保留 adapter 擴充點，本版不偷偷新增 Drive scopes |

本版每檔最多 5 MiB、每篇／每次 AI 媒體合計最多 10 MiB、最多 4 檔。這是保守的應用層預算，不宣稱是供應商硬限制；超過就請人另選素材，不靜默壓縮或刪原檔。GitHub 與 Apps Script 有更高但不同的限制，不能把它當作適合大量媒體的保證。原圖不壓縮；預覽由 Blob URL 顯示，不覆寫原始檔。Markdown 只存附件 metadata 與穩定引用，沒有 Base64。

附件先用固定 noteId／assetId 寫入 assets/，成功後才寫 Note。重試相同 id 與相同 bytes 回傳既有 blob，不重複上傳；不同 bytes 拒絕。若筆記最後保存失敗，已上傳原檔仍保留，可重試接回；不自動清除尚未引用附件。更新筆記仍檢查 expectedSha。

前端使用 IndexedDB 保留原始 Blob；localStorage 只放 metadata 與待確認 payload。上傳中有每檔階段進度；未確認完成不清除草稿。瀏覽器儲存失敗須提示並允許下載原始檔，不能宣稱已有備份。

## 資料與 AI 邊界

v2 新增 attachments（provider、id、path、blob SHA、SHA256、mimeType、size、name、origin）、links（URL 與未取得內容狀態）、processing、aiHistory。原文與附件 bytes 保留，修改確認內容不替換素材。

Capture output 新增 externalKnowledge、expressedThoughts、transcripts 與 uncertainties。投影片內容只能進外部知識；沒有人的文字／本人語音就不能推定個人判斷。音訊上傳預設 unknown，自己的口述才標為 self；轉錄標示 assetId，保留不清楚之處，不推測情緒或意圖。重跑的 AI 提案確認後仍保留前次 AI provenance。

Gemini 由後端讀取已保存原檔，使用 inlineData；模型可按 image／audio／mixed 設定，未指定則沿用 GEMINI_MODEL。夜間回顧可選未整理的照片；媒體與來源 ID 一起傳送，總量超限就要求縮小，不偷偷捨棄來源。

URL 永遠保存原始值；本版不任意 fetch 網頁，狀態明示 not_fetched。沒有取得文章內容就不能摘要文章，亦避免把任意 URL 抓取變成 SSRF 入口。進階擷取列 P2。

## 90 分鐘修正

P0 必做：建立私人 repo、本人部署、只拍一張照片完成保存、之後以 Gemini 圖文整理、Library 找回原檔與整理內容、改一次 CSS。第一篇照片保存不等待 AI。

P1：語音、混合輸入、與 AI 討論、跨素材回顧與規劃。錄音能力依瀏覽器／Apps Script iframe 權限實測，失敗提供音訊檔上傳，不聲稱麥克風一定可用。P2：網頁擷取、語意關聯與排程。

驗收先用自製合成投影片：空文字＋圖片能存、重載可找回、AI 只萃取可見內容且不產生個人判斷；AI 失敗原圖仍在。再驗證混合資料、音訊轉錄、附件重試、來源上限與 v1 相容。

提醒使用者遵守講者投影片權利、活動拍攝規範、他人肖像與錄音隱私，不因為私人儲存就忽略取得素材的權利。

官方來源：[Gemini 圖片](https://ai.google.dev/gemini-api/docs/image-understanding)、[音訊](https://ai.google.dev/gemini-api/docs/audio)、[Git blobs](https://docs.github.com/en/rest/git/blobs)、[GitHub 大檔限制](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github)、[Apps Script 配額](https://developers.google.com/apps-script/guides/services/quotas)、[HtmlService iframe](https://developers.google.com/apps-script/guides/html/restrictions)、[Drive 上傳](https://developers.google.com/drive/api/guides/manage-uploads)。文件核對不取代實際相容性測試。
