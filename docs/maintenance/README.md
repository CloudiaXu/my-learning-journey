# 維護者文件

學員使用根目錄 README.md、SETUP.md 與 dist/apps-script/，不需閱讀本目錄。

- [開發規則](AGENTS.md)
- [資料格式](data-format.md)
- [clasp 部署](deploy-clasp.md)

所有開發檔案集中在根目錄 maintenance/：apps-script/ 是後端來源；web/ 是前端來源；schemas/ 是輸出驗證契約；tools/build.mjs 是建置工具；tests/ 是安全、資料保存與 AI 測試，fixtures/ 是合成測試資料。prompts/ 與 judgments/ 保留根目錄，因為記事本在執行時從使用者 repo 讀取。

在 repo 根目錄執行 `npm run check`，會產生 dist/apps-script/Code.gs、Index.html 及選用的 appsscript.json。不得把原始碼模組逐份貼入 Apps Script。

每個 Apps Script 專案使用自己的 .clasp.json。推送前確認 scriptId：記事本的 HTML 名稱是 Index；簡報的 index 屬另一專案，禁止互相覆蓋。更新原網址須沿用 deploymentId；真實憑證只放 Script Properties。

## 從原始碼改樣式

學員版只改 `dist/apps-script/Index.html` 的樣式區塊。維護者要讓修改在下次 build 保留，改 `maintenance/web/style.css`，在 repo 根目錄執行 `npm run check` 產生 dist，再更新同一個部署。
