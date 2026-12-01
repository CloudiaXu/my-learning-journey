# 學員實作指南

你今天要帶走的是：自己的資料、一個願意再打開的記事頁，以及一次「AI 提案由我決定要不要留」的經驗。

## 必做一：建立自己的 Repository

從主辦方提供的 Template 建立 private repo。確認 owner 是自己、可見性是 Private；此個人開發庫目前維持 private，尚未公開成全班可使用的 Template。不要 fork 或上傳整份個人工作日誌。

## 必做二：部署 Apps Script

使用自己的 Google 帳號建立獨立 Apps Script 專案。維護者可依 deploy-clasp.md 用 clasp；學員也可複製 dist/apps-script 的 Code、Index、Styles、Client 與 manifest。

到專案設定填入 OWNER_EMAIL、GitHub owner／repo／branch／Token、Gemini Key／Model；秘密只在 Script Properties。部署設定為自己執行、僅自己可用。第一次授權由本人在自己的瀏覽器處理。

詳細步驟與錯誤碼見 [部署指南](deploy-clasp.md)。先按「檢查服務連線」。若 Gemini 不可用，先進下一步直接保存，不要把整堂課耗在 API 問題。

## 必做三：第一篇筆記

在 Capture 寫一句真實但不敏感的紀錄，例如：「我原本以為筆記要整理完整才有用，今天想先試著留下一句判斷。」按直接保存。

到 Library 找到它，再到 GitHub notes/YYYY/MM 確認原文。這是第一個關鍵檢查點：不用 Gemini，也能擁有自己的紀錄。

## 必做四：AI 整理與確認

寫第二段紀錄，點「AI 幫我整理」。看原文是否保留、個人判斷是否真的是你說過的、AI 建議是否有清楚區分。你可以刪改內容、捨棄提案或確認保存，不需要回答反思問題才能保存。

模型不可用時將 DEMO_MODE 設為 true；固定範例只展示編輯／確認流程，未分析你的原文。請在課程檢查表標記「示範」，不把它當作 Gemini API 成功。

## 必做五：把介面改成自己喜歡的樣子

選 customization-prompts.md 的一個小範例，先只修改 web/style.css 的 Tokens。維護者 build 後更新部署；直接貼檔者修改 Styles HTML 並建立新部署版本。重新確認直接保存與草稿復原仍可用。

## 選做

- 在 Library 載入與搜尋過去筆記，編輯已確認內容；首次原文不會覆寫。
- 在 Review 選幾篇已載入筆記，留一個選填的關注方向，再修改及保存回顧。
- 在 Plan 選筆記或回顧，探索 2027；不用先填完整目標。資料不足可以只留下問題。
- 修改自己 repo 的 system.md，保留不捏造、不替人決定與筆記指令不執行等邊界。

遇到保存結果不明，保留草稿並按原按鈕重試；不要連續另存。Library 搜尋只適用已載入範圍，必要時按載入更多。
