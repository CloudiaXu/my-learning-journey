# 資料格式與保存契約

一筆資料只保存一份 Markdown，Front Matter 是單行 JSON（YAML 1.2 子集），是唯一結構來源。Markdown 正文由它產生，方便閱讀。不要只改正文期待它反向修改結構；目前 reader 只讀 front matter。手動編輯需保留 schemaVersion 與欄位型別。原文任何 heading、`---`、程式碼與換行都以 JSON escaping 保留。

`notes/YYYY/MM/{timestamp_uuid}.md` 的 id 與 createdAt 由程式產生，UTC 儲存，時間篩選依 TIME_ZONE 顯示。updatedAt 由後端保存時更新。id 中的時間使列表不需額外索引也能由新到舊分頁。

Note 欄位：schemaVersion、kind、id、createdAt、updatedAt、requestId、submissionDigest、title、collection、source、rawContent、content、ai。content 內含 title、tags、summary、learnings、judgments、connections、questions、suggestedQuestion、actions、aiSuggestions、relatedNoteIds。這與初稿將內容欄位攤平的提議不同；實作以 content 明確代表人確認後的內容，ai.proposal 保留原始 AI 提案。

AI 來源包含 model、generatedAt、promptVersion（system 與 task Prompt blob SHA）、demo、proposal、confirmedAt。直接保存時 ai=null。即使人修改了整理結果，rawContent 與 ai.proposal 仍保留。AI 新建議不應放進已確認的個人判斷。

回顧與規劃存於 reviews／plans 的相同年月結構。body 是人確認後可編輯的 Markdown，ai.proposal 是原始結構化輸出，sources 保存 id、kind、當時 blob SHA；保存前若來源變動會要求重新產生。每項重要 AI 觀察的來源限定本次 Context。

同一 requestId 的完全相同提交是冪等重試，內容不同則衝突。更新需帶 expectedSha，後端會在短時間 ScriptLock 內比對並用 GitHub Contents API 的 SHA 更新。每篇文件一個 Git commit，不維護需要同時更新的 index.json。

限制：一篇原文 20,000 字元；選入 Context 最多 20 筆、序列化後 40,000 字元；Library 一次 30 筆，最多列舉 2,000 筆（Git Tree 被截斷時會報錯）。沒有靜默截斷、向量搜尋或自動全庫分析。

草稿與待確認 payload 存於瀏覽器 localStorage，不存憑證。編輯視窗及尚未保存的回顧／規劃也應先備份再關閉；網路結果不明時請不要直接生成新一份。GitHub 的 Git 歷史會保留舊版內容，刪除目前檔案不代表從所有歷史抹除。
