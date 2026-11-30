# 常識交接

基準：2026-12-01，main `24baed6`，公開 `version.json` 同版。由 Codex 按 Keith 指派檢視。下一位為 Cursor Chief 或 WorkBuddy（接棒時）。

## 入口與程式

- 主頁頂層進 `common-sense.html`。`js/common-sense.js` 讀 `data/common-sense-catalog.js` 和各主題資料；面試四格另用 `interview-comics.html`、`js/interview-comics.js`。工程車有獨立 `construction-trucks.html`。
- 常識包使用各自 modeKey；面試四格先聽示範、完成兩次引導練習，再進自主複述。錄音留在本機。不要將常識入口搬入中文 hub 或把歷史「未部署」記錄當作當前狀態。

## 已核查與接手重點

- `node scripts/test-common-sense.mjs`、`node scripts/test-interview-comics.mjs`、`node scripts/test-construction-trucks.mjs` 通過，涵蓋常識包題目及獎勵、三篇四格流程、工程車資源與任務。
- 程式及題庫檢查不等於逐題音效、插圖語意或實體 iPad 驗收；改相關內容時按實際範圍檢查。港鐵讓座、節日及環保內容規則以當前 `AGENTS.md` 和相關資料為準。
