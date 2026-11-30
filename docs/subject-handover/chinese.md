# 中文交接

基準：2026-12-01，main `24baed6`，公開 `version.json` 同版。由 Codex 按 Keith 指派檢視，下一位為 Cursor Chief 或 WorkBuddy（接棒時）。這是範圍抽查，不代表逐頁人耳或實體 iPad 驗收。

## 入口與程式

- 家庭故事：`family-storybook.html`、`js/family-storybook.js`、`data/family-stories/manifest.js`；四格：`js/four-panel-story.js`、`data/four-panel-stories.js`；紅輯：`js/book-scene-demo.js`、`data/red-series/sentence-game-data.mjs`。
- 朗讀黃線的工作流程在 `.agents/skills/kaka-chinese-story-readalong/SKILL.md`。PR #236 加跟讀，#238 修正珠海八頁整句 `tiles` 被當一個詞。這不是所有中文功能均經真機逐頁驗收的證明。
- 紅輯掃描頁的部分文字顯示在圖下方：一束花三頁、小明兩頁有轉錄；不要說成掃描圖內文字已加底線，也不要將這說成所有實體書頁已轉錄。

## 已核查與接手重點

- `node scripts/test-family-storybook.mjs`、`node scripts/test-four-panel-story.mjs`、`python3 scripts/check-family-stories.py` 通過。資料共 29 篇、21 可玩、8 隱藏、204 頁；數量不代表逐頁聽審。
- `scripts/test-zhuhai-readalong.py` 對八頁及錯誤答案做模擬語音事件測試。現有朗讀依賴語音引擎的 boundary 事件；模擬成功不證明裝置實際事件準確。下次變動要覆蓋完整句 tile、重播、轉頁、錯誤填詞與無 timing 的情況；真實 iPad 粵語同步仍未驗。
- 寫字救火已由 PR #233／#234 合併；最新入口與狀態先查主線，不將其他 worktree 的未提交內容當 backlog。角色插畫和年齡改動先查 `docs/family-story-character-bible.md`。
