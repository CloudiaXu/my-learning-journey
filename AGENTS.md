# AGENTS.md

這份是給 AI 工具看的。每次開新對話，先讀完這一頁再開始。

## 開工前

使用者要求設定記事本時，先讀 `SETUP.md`。

1. 先讀 `judgments/ai-rules.md`，裡面是我糾正過你、整理成規則的判斷。照著做。
2. 規則跟我當下說的話衝突時，以我當下說的為準，並提醒我要不要更新規則。

## 這個 repo 是什麼

- 我的學習記事本：手機上的 Apps Script 網頁把記事存進這個私人 repo。
- `notes/`、`reviews/`、`plans/`、`assets/` 是我的資料，由網頁產生。不要手動新增、改寫或刪除。
- `judgments/ai-rules.md` 是我教給你的規則。

## 改外觀

- 只改 `maintenance/web/style.css`；改完跑 `npm run build`，把 `dist/apps-script/Index.html` 整份貼回 Apps Script。
- 沒有 Node 時，可以只改 `dist/apps-script/Index.html` 裡「樣式開始」到「樣式結束」那一段。
- 不要動 HTML 的 id、`maintenance/web/client.js`、`maintenance/web/media.js`、`maintenance/apps-script/`；改壞了就貼回原本的 Index.html。

## 整理筆記

- 整理前先跑 `git pull`：記事本剛存的記事在 GitHub 上，不拉下來你看不到。
- 整理時照 `judgments/ai-rules.md` 的規則；我沒說過的不要猜，留空問我。
- 講者或投影片的說法，不要寫成我的判斷。

## 不能做的事

- 不要把 token、API key、密碼寫進任何檔案或對話紀錄。
- 不要把這個 repo 改成公開。

開發這個 App 本身的規則在 `docs/maintenance/AGENTS.md`。
