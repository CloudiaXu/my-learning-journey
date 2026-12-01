# 無法使用 API 時的三條路徑

| 路徑 | 需要授權／憑證 | 資料去向 | 能證明什麼 |
| --- | --- | --- | --- |
| 正式 Web App 直接保存 | Google 授權、GitHub Token | 私人 GitHub | 真正的非 AI 記事流程 |
| DEMO_MODE=true | Google 授權、GitHub Token；不用 Gemini Key | 確認後保存私人 GitHub | 固定提案的修改與確認流程 |
| prototype 本機示範 | 不需 Google／GitHub／Gemini | localStorage 與下載檔 | 本機 UI、記事與匯出 |

DEMO_MODE 不會把固定文字冒充原文分析，也不會略過私人 repo 檢查。正式版沒有 GitHub Token 時，不能宣稱已保存到 GitHub。不同路徑的資料不自動互通。

本機示範：

```sh
python3 -m http.server 4174 --directory prototype
```

開啟 http://localhost:4174 。改連接埠／網址會改變 localStorage 空間，換裝置不會自動帶走筆記，請先匯出。共用裝置離開前清除本機資料。

維護者的 `node tests/serve-fixture.mjs` 是記憶體測試服務，不是第四種正式儲存；重啟資料消失，沒有呼叫真正 GitHub／Gemini，畫面有測試標示。
