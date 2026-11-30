# 英文交接

基準：2026-12-01，main `24baed6`，公開 `version.json` 同版。由 Codex 按 Keith 指派檢視。下一位為 Cursor Chief 或 WorkBuddy（接棒時）。

## 入口與程式

- 主頁英文 hub 現有 Story Reading、圖像拼讀（主題拼字及 Phonics 合併）、Listen & Find 三張卡；`js/phonics-app.js` 管理拼讀入口，`js/listen-find.js` 管理聽聲搵圖，`js/story-demo.js` 管理故事系列。以實際 `index.html` 為準。
- `AGENTS.md` 的舊描述把 Phonics 寫成獨立路線，與現行入口不同。不要只按文字回滾介面；先核對 Keith 最近批准的方向，釐清後同步修正文件或測試。

## 已核查與接手重點

- `node scripts/test-emoji-spelling.mjs`（32 類、333 詞）、`node scripts/test-phonics-flow.mjs`、`node scripts/test-listen-find.mjs`、`node scripts/test-book-dash.mjs`、`node scripts/test-three-book-dash.mjs` 和 `python3 scripts/test-wacky-ricky-blanks.py` 通過。這些是程式及內容測試，並非每段音檔或實機人耳驗收。
- `node scripts/test-story-mission.mjs` 在第 282 行失敗，期望現時不存在的 `btn-english-phonics`；目前頁面使用 `btn-english-words` 進合併入口。相同失敗在舊基準亦可重現，先確認產品規格再修測試，不能據此斷言入口壞了。
- 舊交接記錄 phonics 42 音塊尚未逐一人耳審核；本次沒有重做聽審，切勿將可解碼或 URL 200 當成讀音合格。Book Dash 頁面／座標／時間檢查亦非真機聽審。兩個既有開放 PR #220、#221 涉及 Listen & Find，#221 標明請勿 merge／部署；動手前先確認現況和授權。
- `data/wacky-ricky-manifest.js` 記錄 `first_pass_review_required`、960 頁音檔、9 頁不可用及人工聽審數 0；這是資料中的狀態，本輪沒有逐頁人耳複核。系列頁有成人試看提示及不可用頁標記。
