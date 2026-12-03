# 中文交接

基準：2026-12-03，以 main 最新 commit 及公開 `version.json` 同版為準（12-03 當日多次部署，勿再引用單一舊 SHA `26d4bfa9`）。由 Codex 按 Keith 指派檢視（12-01 `24baed6`），下一位為 Cursor Chief 或 WorkBuddy（接棒時）。WorkBuddy 於 12-03 補回 #242–#248 寫字救火條目、獎勵粒度調整、#241 整合及字組分類重整。這是範圍抽查，不代表逐頁人耳或實體 iPad 驗收。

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

12-03 已整合上線／待核：

- **#241「200 字擴充」（已整合，PR 本身不 merge）**：舊 branch 已被 #242–#248 超越，改為手動整合其獨有部分——115 字擴充字庫（`data/fire-rescue-extra-chars.js`）＋按筆畫難度篩選（全部／1–8 畫／9 畫以上），合共 200 字。核對紀錄 `docs/fire-rescue-character-audit.json`、`docs/fire-rescue-character-review.md`。新增 115 字筆畫數已與教育局一致，但**筆順未逐字驗收**（Keith 已接受此風險）；第一學習階段≠小一；「花、草、床」三字筆畫數與教育局差 1 筆（7/8、9/10、7/8），屬既有字、維持不變，留待逐筆核對。
- **字組分類重整（12-03 WorkBuddy）**：Keith 玩完覺得分類奇怪，批准「改名＋搬字＋分區」、一個字都唔減。原 9 組混雜代詞、地方、顏色同大自然景物，且與原有 10 章語義撞名；重整為 **15 組單一概念**（我的名字／家人稱呼／稱呼代詞／五官同身體／飲食食物／時間詞／相反詞／顏色／動作同常用字／交通同地方／室內物件／動物／大自然／學校生活／數字同量詞）。揀字頁喺原有 10 章後插入「進階字庫」分區標題（`groups` 加 `tier`、`css/fire-rescue.css` 加 `.pool-divider`），並清走失效嘅「我的名字」排序殘留。字集、筆畫資料、`defaultChars`、`allChars`、已存檔選字同救援進度**全部不變**；偏深字（生、故、分、期、舊、藍）全部保留，由家長用難度篩選／重點字控制出題。`scripts/test-fire-rescue.mjs` 已加分區位置、15 組標題、舊怪名移除、篩選時分區仍可見等斷言。
- **工廠大廈多區域＋轉彎升級（12-03 Anti-Gravity；下一位：Cursor 補其餘 3 章 6 圖）**：`factory` 升格為 3 區＋2 次轉彎（左→右，index 12），新增 `factory-warehouse.webp`、`factory-workshop.webp`；`js/storage.js` 與 `js/fire-rescue.js` 已預留 `office`／`school`／`restaurant` 的 `routeVersion: 2` 支援與路線表（舊 10 步輪次向後相容）。Cursor 接力補齊 6 張 `1400×700` WebP（`office-meeting/pantry`、`school-library/playground`、`restaurant-kitchen/exit`）並將三章加入 `upgradedChapters` 即可啟用。
- **#247 屬英文部分**（Wacky Ricky WR001 音頻逐字劃線），不在本中文索引；見 `subject-handover/english.md`。

獎勵粒度（2026-12-03 調整）：`completeFireRescueRound` 由六章共用一粒每日金幣，改為**每章獨立一粒**（`fire-rescue-estate`／`factory`／`office`／`school`／`restaurant`／`farm`），與 listen-find 每章獨立一致。`COIN_MODE_LABELS`、`EXTRA_COIN_MODES` 已補六章標籤；`scripts/test-storage.mjs` 對應測試已更新（school 章改斷言 `gained: true`、`coinsTotal = 2`）。

真機 iPad 觸控、粵語旁白與動畫仍未逐頁驗收；以 GitHub 及 live `version.json` 為準。
