# My Learning Journey

DevFest Taipei 2026「像彈簧一樣往上」Workshop 記事本範本。

這次練習一圈四步：**記錄 → AI 協作 → 迭代 → 複利**。帶走自己的私人記事本、第一條 AI 規則、今天的覆盤，以及一句 2027 方向。

## 從這裡開始

1. 依 [課前準備](docs/preflight.md) 安裝 Git 與 Antigravity，用「Use this template」建立自己的 **Private** repo。
2. 在 AI 工具開啟自己的 repo，輸入：「照 SETUP.md 帶我一步一步設定記事本，一次只講一步，等我說好了再繼續。」
3. 依 [SETUP.md](SETUP.md) 建立 Apps Script，貼入 [Code.gs](dist/apps-script/Code.gs) 與 [Index.html](dist/apps-script/Index.html)，完成私人部署與 /dev 測試網址。
4. 連接自己的 GitHub 與 Gemini。登入、授權、建立及填寫 Token／API Key 都由本人操作；不貼進 AI 對話或 repo。
5. 跟著 [學員指南](docs/student-guide.md) 完成下面四步。

## 今天的四步

- **記錄**：上傳 [Recap](examples/media/recap.png) 或自己的素材，按「留下這一刻」，到知識庫確認保存與原圖。
- **AI 協作**：用 Gemini 整理，修改並確認提案；原始素材保留。
- **迭代**：讓 Agy 根據記事覆盤，把自己的判斷寫進 [judgments/ai-rules.md](judgments/ai-rules.md)，push 後開新對話驗證。
- **複利**：在「未來規劃」選今天的記事，修改並保存：「2027 年，我想在＿＿上進步：從＿＿變成＿＿」。

`notes/` 起初是空的。保存後，記事與原始圖片會寫進你自己的私人 repo；未來規劃會新增到 plans/。範本不預塞舊筆記，也不含任何人的帳號、憑證或部署網址。

## 教材與排錯

- [今天會用到的連結](docs/workshop-links.md)
- [Workshop 重點](docs/workshop-key-points.md)
- [排錯手冊](docs/troubleshooting.md)
- [課後繼續使用](docs/after-devfest.md)
- [改外觀提示詞](docs/customization-prompts.md)

沒有 Gemini 或遇到錯誤時，已保存的原始素材仍在；不要拿模擬提案當成真實 API 成功。不要公開私人 repo 或放寬 Apps Script 存取權限來排錯。

## 維護者

一般學員只需貼入 dist/apps-script/ 的兩個檔案，不必安裝 Node 或 clasp。原始碼、建置與測試全部集中在 `maintenance/`，不是現場必做步驟，見 [維護者文件](docs/maintenance/README.md)。

## 授權

本專案採用 [MIT License](LICENSE)。Copyright (c) 2026 CloudiaXu。
