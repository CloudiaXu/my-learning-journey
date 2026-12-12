# 資料格式與保存契約

一筆資料只保存一份 Markdown，Front Matter 是單行 JSON（YAML 1.2 子集），是唯一結構來源。Markdown 正文由它產生，方便閱讀。不要只改正文期待它反向修改結構；目前 reader 只讀 front matter。手動編輯需保留 schemaVersion 與欄位型別。原文任何 heading、`---`、程式碼與換行都以 JSON escaping 保留。

`notes/YYYY/MM/{timestamp_uuid}.md` 的 id 與 createdAt 由程式產生，UTC 儲存，時間篩選依 TIME_ZONE 顯示。updatedAt 由後端保存時更新。id 中的時間使列表不需額外索引也能由新到舊分頁。

Note 欄位：schemaVersion、kind、id、createdAt、updatedAt、requestId、submissionDigest、title、collection、source、rawContent、content、ai。content 內含 title、tags、summary、learnings、judgments、connections、questions、suggestedQuestion、actions、aiSuggestions、relatedNoteIds。這與初稿將內容欄位攤平的提議不同；實作以 content 明確代表人確認後的內容，ai.proposal 保留原始 AI 提案。

AI 來源包含 model、generatedAt、promptVersion（system 與 task Prompt blob SHA）、demo、proposal、confirmedAt。直接保存時 ai=null。即使人修改了整理結果，rawContent 與 ai.proposal 仍保留。AI 新建議不應放進已確認的個人判斷。

回顧與規劃存於 reviews／plans 的相同年月結構。body 是人確認後可編輯的 Markdown，ai.proposal 是原始結構化輸出，sources 保存 id、kind、當時 blob SHA；保存前若來源變動會要求重新產生。每項重要 AI 觀察的來源限定本次 Context。

同一 requestId 的完全相同提交是冪等重試，內容不同則衝突。更新需帶 expectedSha，後端會在短時間 ScriptLock 內比對並用 GitHub Contents API 的 SHA 更新。每篇文件一個 Git commit，不維護需要同時更新的 index.json。

限制：一篇原文 20,000 字元；選入 Context 最多 20 筆、序列化後 40,000 字元；Library 一次 30 筆，最多列舉 2,000 筆（Git Tree 被截斷時會報錯）。沒有靜默截斷、向量搜尋或自動全庫分析。

草稿與待確認 payload 存於瀏覽器 localStorage，不存憑證。編輯視窗及尚未保存的回顧／規劃也應先備份再關閉；網路結果不明時請不要直接生成新一份。GitHub 的 Git 歷史會保留舊版內容，刪除目前檔案不代表從所有歷史抹除。


## Note v2（多模態）

v1 仍可讀；更新後寫入 v2。rawContent 可空，attachments／links／人類 conversation 任一可構成有效記事。attachments 是原始檔的 provider、id、path、sha、sha256、mimeType、size、name、origin；二進位檔在私人 assets/，不含於 Markdown。source origin self／external／unknown 不應被 AI 擅自推定。

新增 content.externalKnowledge、expressedThoughts、transcripts（assetId、text、uncertainties）、uncertainties。processing 持久化狀態為 raw_saved／ai_confirmed；上傳／AI 處理中與失敗狀態由頁面及草稿呈現。aiHistory 保留先前已確認提案，最多 10 次。conversation 保留 user／assistant 與 AI model／Prompt version，可追加、不可改寫已保存對話。

原始附件與連結不可在編輯確認內容時被覆寫；後端驗證附件存在、hash與來源，更新仍須 expectedSha。未引用的上傳不自動清除。大型原檔讀取走 Git Blobs API，不依賴 Contents API 內嵌回傳。URLs 固定 not_fetched，沒有文章內容就沒有摘要。
