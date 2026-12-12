# Workshop 講義：今天會用到的連結

DevFest Taipei 2026「像彈簧一樣往上」現場用到的連結都在這頁。照順序點就好。

## 開始前

- 範本 repo：<https://github.com/CloudiaXu/my-learning-journey>（按「Use this template」建立自己的 Private repo）
- 安裝 Git：<https://git-scm.com/downloads>
- 安裝 Antigravity（Agy）：<https://antigravity.google/download>
- 課前準備清單：[preflight.md](preflight.md)

## 部署記事本

- Google Apps Script：<https://script.google.com/>
- 要貼的兩個檔：`dist/apps-script/Code.gs`、`dist/apps-script/Index.html`

## 接上 GitHub

- 建 fine-grained token：<https://github.com/settings/personal-access-tokens/new>（只選自己的 my-learning-journey，Contents 選 Read and write）

## 接上 Gemini

1. 領現場免費額度：掃現場投影片上的 QR Code，用跟記事本同一個個人 Google 帳號，在 Google Builders Hub 按「Claim Your Benefit」。約 5 美元、12 小時；兌換連結不要外流。
2. 到 Google AI Studio 建 key：<https://aistudio.google.com/api-keys> →「Create API key」
3. 先「Import projects」匯入剛剛領額度的那個專案，建 key 時「Choose an imported project」選它；選別的專案就用不到今天的額度。

參考資料：

- 模型說明：<https://ai.google.dev/gemini-api/docs/models>
- 價格：<https://ai.google.dev/gemini-api/docs/pricing>

## 卡住或回家之後

- 完整學員指南：[student-guide.md](student-guide.md)
- 常見問題：[troubleshooting.md](troubleshooting.md)
- 活動後怎麼繼續：[after-devfest.md](after-devfest.md)
- 改外觀的提示詞：[customization-prompts.md](customization-prompts.md)

token 和 API Key 都是密碼：只貼進 Apps Script 的指令碼屬性，不要貼進 Agy、聊天室或任何檔案。
