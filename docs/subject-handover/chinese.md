# 中文交接

基準：2026-12-03，main `26d4bfa9`，公開 `version.json` 同版。由 Codex 按 Keith 指派檢視（12-01 `24baed6`），下一位為 Cursor Chief 或 WorkBuddy（接棒時）。WorkBuddy 於 12-03 補回 #242–#248 寫字救火條目及獎勵粒度調整。這是範圍抽查，不代表逐頁人耳或實體 iPad 驗收。

## 入口與程式

- 家庭故事：`family-storybook.html`、`js/family-storybook.js`、`data/family-stories/manifest.js`；四格：`js/four-panel-story.js`、`data/four-panel-stories.js`；紅輯：`js/book-scene-demo.js`、`data/red-series/sentence-game-data.mjs`。
- 朗讀黃線的工作流程在 `.agents/skills/kaka-chinese-story-readalong/SKILL.md`。PR #236 加跟讀，#238 修正珠海八頁整句 `tiles` 被當一個詞。這不是所有中文功能均經真機逐頁驗收的證明。
- 紅輯掃描頁的部分文字顯示在圖下方：一束花三頁、小明兩頁有轉錄；不要說成掃描圖內文字已加底線，也不要將這說成所有實體書頁已轉錄。

## 已核查與接手重點

- `node scripts/test-family-storybook.mjs`、`node scripts/test-four-panel-story.mjs`、`python3 scripts/check-family-stories.py` 通過。資料共 29 篇、21 可玩、8 隱藏、204 頁；數量不代表逐頁聽審。
- `scripts/test-zhuhai-readalong.py` 對八頁及錯誤答案做模擬語音事件測試。現有朗讀依賴語音引擎的 boundary 事件；模擬成功不證明裝置實際事件準確。下次變動要覆蓋完整句 tile、重播、轉頁、錯誤填詞與無 timing 的情況；真實 iPad 粵語同步仍未驗。
- 寫字救火已由 PR #233／#234 合併；最新入口與狀態先查主線，不將其他 worktree 的未提交內容當 backlog。角色插畫和年齡改動先查 `docs/family-story-character-bible.md`。

## 寫字救火（fire-rescue）12-02／12-03 後續

已合併主線（`26d4bfa9`）的七個提交：

- **#242 家庭名字＋多樣救火任務**：加入「張、峻、浩」三個字入可揀字庫（沿用既有家庭名字筆畫資料）；屋邨新一輪加入救小貓、開門任務，一輪仍寫十字，舊一輪不變。
- **#243 易用性**：屋邨章節卡顯示救貓／開門；未完成一輪時提供「繼續／開始新一輪／取消」。選字新增「揀字即刻練」：按選擇次序練字，不覆寫救援存檔、字庫或派幣。
- **#244 隨機寵物救援**：屋邨新一輪滅火後揭示兩隻隨機寵物 + 一道互動破門障礙，粵語旁白；事件選擇與待救援狀態隨輪次儲存，中斷可續玩；舊一輪保留原路線與獎勵。
- **#245 五場景擴展**：隨機兩寵一門事件擴至五個場景；抱寵物動畫及停留時間加倍；已開始舊一輪保留原玩法。
- **#246 加入禧禧**：救援事件以一半機會選卡卡／禧禧，連待處理事件一起保存，中斷後以同一角色續玩；禧禧有消防員圖及四寵物救援圖；完成場景展示兄弟合照。
- **#248 農場章節**：新增三個農場場景、兩次轉彎、四種隨機小農場動物及救援圖；十字路線含轉彎，完成 index 12（其他章 10、屋邨 11）；原子完成檢查識別農場 12 步路線。

未合併／待核：

- **#241「200 字擴充」**：舊 branch 已被 #242–#248 超越，12-03 改為手動整合其獨有部分——115 字擴充字庫（`data/fire-rescue-extra-chars.js`，9 個新字組，合共 200 字）＋按筆畫難度篩選。核對紀錄 `docs/fire-rescue-character-audit.json`、`docs/fire-rescue-character-review.md`。新增 115 字筆畫數已與教育局一致，但**筆順未逐字驗收**；第一學習階段≠小一；「花、草、床」三字筆畫數與教育局差 1 筆（7/8、9/10、7/8），屬既有字、維持不變，留待逐筆核對。
- **#247 屬英文部分**（Wacky Ricky WR001 音頻逐字劃線），不在本中文索引；見 `subject-handover/english.md`。

獎勵粒度（2026-12-03 調整）：`completeFireRescueRound` 由六章共用一粒每日金幣，改為**每章獨立一粒**（`fire-rescue-estate`／`factory`／`office`／`school`／`restaurant`／`farm`），與 listen-find 每章獨立一致。`COIN_MODE_LABELS`、`EXTRA_COIN_MODES` 已補六章標籤；`scripts/test-storage.mjs` 對應測試已更新（school 章改斷言 `gained: true`、`coinsTotal = 2`）。

真機 iPad 觸控、粵語旁白與動畫仍未逐頁驗收；以 GitHub 及 live `version.json` 為準。
