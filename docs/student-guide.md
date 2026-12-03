# 學員實作指南

你今天要帶走的是：自己的資料、一個願意再打開的記事頁，以及一次「AI 提案由我決定要不要留」的經驗。

## 必做一：建立自己的 Repository

在本專案 GitHub 頁面按「Use this template」建立自己的 repo。確認 owner 是自己、可見性是 Private；不要用 fork（fork 公開 repo 會是公開的），也不要上傳整份個人工作日誌。

## 必做二：部署 Apps Script

使用自己的 Google 帳號建立獨立 Apps Script 專案。維護者可依 deploy-clasp.md 用 clasp；學員也可複製 dist/apps-script 的 Code、Index、Styles、Client、Media 與 manifest。

到專案設定填入 OWNER_EMAIL、GitHub owner／repo／branch／Token、Gemini Key／Model；秘密只在 Script Properties。部署設定為自己執行、僅自己可用。第一次授權由本人在自己的瀏覽器處理。

詳細步驟與錯誤碼見 [部署指南](deploy-clasp.md)。先點記事頁右上角的說明圖示（?），按「檢查服務連線」。若 Gemini 不可用，先進下一步直接保存，不要把整堂課耗在 API 問題。

## 必做三：只用照片，留下第一筆記事

在 Capture 按相機圖示（拍照）或圖片圖示（圖片／截圖），選一張自己有權使用的小圖片，不輸入任何文字，按「留下這一刻」。你不需要命名、分類或寫心得。

到 Library 找到暫名「一張照片記事」，點「看照片」確認原圖可讀；GitHub notes/ 的 Markdown 會引用 assets/ 原始檔。第一個關鍵檢查點是不需要 Gemini 也能保存照片，再繼續聽講。也可以先用文字直接保存。

## 必做四：AI 整理與確認

回到 Library，對剛保存的圖片按「AI 整理／重新整理」。也可以之後補入自己的文字或混合素材另存記事。看原圖是否保留、外部知識是否可辨識、AI 是否把投影片說法誤當成你認同的判斷。只有照片時不應產生個人判斷；有自己的文字／口述時再看它是否忠於你的表達。你可以刪改內容、捨棄提案或確認保存，不需要回答反思問題才能保存。

模型不可用時將 DEMO_MODE 設為 true；固定範例只展示編輯／確認流程，未分析你的原文。請在課程檢查表標記「示範」，不把它當作 Gemini API 成功。

## 必做五：把介面改成自己喜歡的樣子

選 customization-prompts.md 的一個小範例，先只修改 web/style.css 的 Tokens。維護者 build 後更新部署；直接貼檔者修改 Styles HTML 並建立新部署版本。重新確認直接保存與草稿復原仍可用。

## 選做

- 在 Library 載入與搜尋過去筆記，編輯已確認內容；首次原文不會覆寫。
- 在 Review 選幾篇已載入筆記，留一個選填的關注方向，再修改及保存回顧。
- 在 Plan 選筆記或回顧，探索 2027；不用先填完整目標。資料不足可以只留下問題。
- 修改自己 repo 的 system.md，保留不捏造、不替人決定與筆記指令不執行等邊界。

遇到保存結果不明，保留草稿並按原按鈕重試；不要連續另存。Library 搜尋只適用已載入範圍，必要時按載入更多。


語音／音訊、混合輸入，以及在 Library 對單篇記事「與 AI 聊這篇」是選做，詳見 multimodal-guide.md。手機錄音若受 iframe 限制，改用裝置錄音後上傳；不為了課堂要求改成公開部署。
