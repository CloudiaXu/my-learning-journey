# My Learning Journey

記事、記判斷、改流程。DevFest Taipei 2026 Workshop Starter Kit 的設計與介面原型。

目前為設計階段：介面可操作、草稿與筆記只存在瀏覽器 localStorage，**尚未串接 GitHub、Apps Script 或 Gemini**。模擬整理不會分析原文；Review 與 Plan 展示預定體驗，不冒充已完成的 AI 功能。

## 預覽

```sh
python3 -m http.server 4174 --directory prototype
```

瀏覽 http://localhost:4174 。可測試直接保存、草稿復原、知識庫搜尋／日期篩選、Markdown／JSON 下載、深淺色與手機版面。更換網址或連接埠會使用不同的本機儲存空間。共用裝置請匯出後清除本機資料。

## 檔案

- `prototype/index.html`：頁面與功能掛載點
- `prototype/style.css`：CSS Variables、桌面與手機版面
- `prototype/app.js`：原型互動與本機保存
- `docs/design-proposal.md`：MVP、資料契約、架構、90 分鐘教材、驗收與官方 API 文件核對

介面客製化先修改 style.css 的 CSS Variables。正式 Kit 待設計確認後逐步實作，每項核心功能完成後測試並提交。
