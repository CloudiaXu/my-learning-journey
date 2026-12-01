# 個人部署紀錄

日期：2026-12-01。此文件只記錄非機密識別，沒有 API Key、Token 或 OAuth 憑證。

- GitHub：CloudiaXu/my-learning-journey，已透過 GitHub CLI 確認為 PRIVATE。
- Google：已由使用者完成 clasp OAuth 授權。
- [Apps Script 編輯器](https://script.google.com/d/1_rEYXTEfLAhfQi2dieWw2TW-DiOvh0T-kqSWUYIivPWTJ2eYgB8FXaxt/edit)
- [私人 Web App](https://script.google.com/macros/s/AKfycbwYxYBde68mNpRbNK9dUdbFtiTdGHgD8d6cGnMqHpiEhMXgFXp2u7VTB-My0_2el6DW0A/exec)
- 已使用 clasp 建立專案、上傳五個生成檔，並用同一 deployment ID 更新版本。manifest 指定 MYSELF 與 USER_DEPLOYING；程式另檢查 OWNER_EMAIL、active user、effective user 一致。
- `.clasp.json` 與 clasp OAuth 檔只留在本機，不提交 GitHub。

填好 Script Properties 後仍需真實 GitHub／Gemini smoke test。在 Web App 點「檢查服務連線」，再用合成文字試一次整理，修改確認後保存。

也可於編輯器選 `verifySetup_` 執行，只記錄安全狀態，不記錄 Key、Token、AI 文字，也不建立測試筆記；會實際呼叫一次 Gemini，因此有少量 API 用量。

在完成真實驗收前，不把本機 Mock 與部署成功當作真實資料串接驗收。


2026-12-01 後續實測：本人 Web App 已可進入；GitHub 私人狀態檢查、直接保存與遠端重新載入通過。Gemini 模型查詢可用，但兩次整理操作皆回傳 HTTP 503；尚未通過真正的 AI 提案驗收。詳見 backend-verification.md。


最新驗收：更換模型後 Capture 的 AI 整理、修改提案與 GitHub 保存成功；回顧發現 HTTP 400 後已簡化 provider schema，仍保留後端完整驗證。clasp 同一 deployment 更新到 @5；真實 Review 與 Plan 生成、引用檢查及保存均通過。詳見 backend-verification.md 最新段落。
