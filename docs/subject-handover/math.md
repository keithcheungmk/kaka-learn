# 數學交接

基準：2026-12-01，main `24baed6`，公開 `version.json` 同版。由 Codex 按 Keith 指派檢視。下一位為 Cursor Chief 或 WorkBuddy（接棒時）。

## 入口與程式

- `index.html` 和 `js/math-app.js` 現按數數、運算、時間、生活分類；`js/math-life-skills-data.js` 管理配對、數字好朋友、形狀規律、水果店付款和厘米尺等資料。
- `js/math-storage.js` 使用 `kaka-math-v1`，按 profile 隔離；舊資料遷移和水星進度需保留。不要將歷史 planet 名稱誤作現行入口，也不要改舊 key 導致進度遺失。

## 已核查與接手重點

- `node scripts/test-math-mastery.mjs`、`node scripts/test-math-storage.mjs`、`node scripts/test-math-life-skills.mjs`、`node scripts/test-math-mercury-count.mjs`、`node scripts/test-math-strategies.mjs` 通過；storage 測試涵蓋遷移和卡卡／禧禧隔離。
- `node scripts/test-math-backlog.mjs` 失敗，因第 21 行仍要求 `MATH_PLANETS.find(...)`，而現行 `js/math-app.js` 使用分類入口。這顯示測試與現行結構不符，未證明遊戲壞了；先查舊 ID 的實際行為和現行需求，再修正或刪除過時測試，勿為測試恢復退役入口。
- 版面與操作改動依 `AGENTS.md` 做靜音家庭 viewport 測試；本輪沒有逐玩法實體 iPad 操作或逐段聽審。
