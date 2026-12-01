# 課前準備（約 20–30 分鐘）

帶一台能使用瀏覽器的電腦，準備自己的 Google、GitHub 帳號，以及熟悉的 AI Coding 工具。不需要先學 Apps Script、Git 或 Gemini SDK。

## 必做

1. 確認 Google 與 GitHub 可登入，完成兩步驟驗證備用方式。請用自己的瀏覽器登入，不交付密碼、驗證碼或瀏覽器登入資料。
2. 主辦方提供 Template 後建立自己的私人 Repository；若目前只有私人 Starter Kit，需先由主辦方授權存取，不能把無權存取的 Template 當成已可公開使用。
3. 建立限定此 repo 的 fine-grained Token，Contents 為 Read and write、Metadata 維持 Read-only，記下有效期限。只填入自己的 Script Properties。
4. 在 Google AI Studio 建立自己的 API Key，確認模型 ID 與帳戶額度。不為了課程臨時開啟不理解的付費服務；無法使用時可走 Demo Mode。
5. 準備一張自己有權使用的照片或截圖（每檔 5 MiB 以下），可用 examples/media 的自製投影片；用合成內容預先測試，避免帶入公司機密、他人個資或尚未適合交給雲端模型的筆記。

憑證入口：[GitHub Token](https://github.com/settings/personal-access-tokens/new)、[Gemini API Key](https://aistudio.google.com/apikey)、[模型文件](https://ai.google.dev/gemini-api/docs/models)。

## 帳戶與授權預檢

Apps Script 第一次執行需要 Google 授權；個人新專案可能顯示未經驗證提示。這個流程應在課前由學員本人檢視、決定是否完成。助教不代按安全警告、不要求分享登入畫面或憑證。

若不願授權，仍能使用 `prototype/` 的本機示範與匯出；這條路徑不算完成雲端部署。組織帳號可能受管理員限制，請課前確認 Apps Script、外部請求及 GitHub Token 政策。

## 維護者選配

需要 clasp 時安裝 Node 20 以上。一般學員可用預先生成的五個檔案，不必在現場安裝 Node／npm／clasp。部署工具與步驟詳見 deploy-clasp.md。

課前成功標準：能登入帳戶、了解資料目的地、選擇自己接受的授權路徑，並知道不能使用 Gemini 時如何繼續記事。
