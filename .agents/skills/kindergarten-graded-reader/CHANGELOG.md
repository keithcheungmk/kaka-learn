# Changelog — kindergarten-graded-reader skill package

## v3.1 — 2026-12-17
- 將 `reference_images/p01_cover.png`–`p08.png` 一併放入 repo skill 目錄，方便其他 agent 直接讀圖對版面。

## v3 — 2026-12-17
- 級別改對齊 **K1／K2／K3**；每頁字數約 **3–6／4–8／6–10**（淨計漢字）。
- 全書頁數改為 **約 8–10（連封面）**，由 AI 按情節自決；結構改為節拍式，唔再綁死 P2–P8 頁碼。
- 加厚插畫：**風格鎖**、**characterBible**、出圖自檢、WebP 交付。
- 補齊實作規範：`chars` 含標點、focusWords 必須入文、聽音找字 4 選 1、MP3 vs 畫面標點分工、高亮可用時長估算、iPad speech unlock、目錄慣例、CSS `[hidden]` 地雷、正文書面語 vs 介面口語、粵語開關標為可選。
- `book.json`：`level` 建議字串 K1–K3；新增建議欄 `characterBible`、`credit`。
- Handover：主題「你幫我諗／demo」可自揀；出貨清單對齊 skill §6。

## v2 —（上版）
- 初版 skill：Level 1–3 表、8 頁黃金結構、底部留白 prompt、book.json 草案、普通話點讀規格。
