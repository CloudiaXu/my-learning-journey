# 課前準備（約 20–30 分鐘）

帶一台能使用瀏覽器的電腦，準備自己的 Google、GitHub 帳號，並裝好 Git 與 Antigravity（Agy）。不需要先學 Apps Script 或 Gemini SDK。

## 必做

1. 確認 Google 與 GitHub 可登入，完成兩步驟驗證備用方式。請用自己的瀏覽器登入，不交付密碼、驗證碼或瀏覽器登入資料。
2. 在本專案 GitHub 頁面按「Use this template」建立自己的 Repository，可見性選 Private。
3. 建立限定此 repo 的 fine-grained Token，Contents 為 Read and write、Metadata 維持 Read-only，記下有效期限。只填入自己的 Script Properties。
4. 在 Google AI Studio 建立自己的 API Key，確認模型 ID 與帳戶額度。今天每個人都要接上 Gemini：記事本的整理和 AI 協作那一段都靠它。不為了課程臨時開啟不理解的付費服務；建不出 Key 時課前先跟助教說。
5. 安裝 Git，在終端機跑 `git --version` 有版本號；能把自己的 repo clone 到電腦上。
6. 安裝 Antigravity，桌面版或 CLI（`agy`）擇一，登入後能開啟一個資料夾並送出一句話。現場會用它開啟自己的 repo、整理筆記、寫規則。
7. 準備一張自己有權使用的照片或截圖（每檔 5 MiB 以下），可用 examples/media 的自製投影片；用合成內容預先測試，避免帶入公司機密、他人個資或尚未適合交給雲端模型的筆記。

安裝與憑證入口：[Git](https://git-scm.com/downloads)、[Antigravity](https://antigravity.google/download)、[GitHub Token](https://github.com/settings/personal-access-tokens/new)、[Gemini API Key](https://aistudio.google.com/apikey)、[模型文件](https://ai.google.dev/gemini-api/docs/models)。

## 帳戶與授權預檢

Apps Script 第一次執行需要 Google 授權；個人新專案可能顯示未經驗證提示。這個流程應在課前由學員本人檢視、決定是否完成。助教不代按安全警告、不要求分享登入畫面或憑證。

若不願授權，可先跟著教材閱讀，回家完成授權後再部署；這不算完成雲端部署。組織帳號可能受管理員限制，請課前確認 Apps Script、外部請求及 GitHub Token 政策。

## 維護者選配

需要 clasp 時安裝 Node 20 以上。一般學員只要複製預先生成的 Code.gs 與 Index.html 兩個檔案，不必在現場安裝 Node／npm／clasp。部署工具與步驟詳見 [維護者部署指南](maintenance/deploy-clasp.md)。

課前成功標準：能登入帳戶、了解資料目的地、選擇自己接受的授權路徑，手上有 GitHub Token 和 Gemini Key，Git 與 Agy 都能開起來。
