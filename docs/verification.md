# Prototype verification

驗證範圍：HTML 本機原型，2026-12-01。

- JavaScript：`node --check prototype/app.js` 通過。
- 實際瀏覽器：1440 × 1100 與 390 × 844，document scrollWidth 與 viewport width 相同；已目視桌面與手機截圖。
- 本機保存：輸入後直接保存，在 Library 找回相同原文。
- 安全呈現：輸入含 script 標籤，Library 以文字呈現，筆記容器內 script 元素數為 0。
- 原型未接上 Gemini、GitHub、Apps Script，以上不能視為正式後端驗收。

預覽截圖：`preview-desktop.png`、`preview-mobile.png`。
