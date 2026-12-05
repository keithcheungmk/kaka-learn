# 卡卡常識樂園 v2 Phase 3 計劃

基準：Phase 2 已合併入 `main` 後先開工。分 **3 個小 PR** 逐批上線，唔好一次過塞大 PR。

## PR 3A — 解鎖《情緒小達人》

- 包 id：`emotions`；獨立幣 `common-sense-emotions`；`roundSize` 10。
- 10 題四選一（或混合），全部有短句粵語 `whyYue`（8–28 漢字）。
- 學習牆加 **3 步冷靜連環圖**（`sections`／`comics` 或 `process`：停一停 → 深呼吸 → 同大人講）。
- 場景／連環圖 WebP：跟 `docs/family-story-character-bible.md`，圖內無文字；壓成 4:3；更新 `image-formats.lock.json`（如需要）。
- Catalog：`status: playable`，放入合適書架（建議 `habits-body`）。
- **書架 4 卡防孤兒**：該架改 2×2（或同等），唔好留一張孤卡。
- **必改** `scripts/smoke-shots.py` 約第 1321 行：而家禁止 hub 出現「情緒小達人」；解鎖後要改斷言（只攔「即將推出」／`.pack-soon`，唔好再禁情緒包名）。
- 頂欄今日幣總數跟 catalog 自動升（14→15）。
- 測試：`test-storage.mjs`、`test-common-sense.mjs`、`check-invariants.py`；三裝置靜音 Playwright＋截圖。

## PR 3B — 解鎖《動物同植物》

- 包 id：`animals-plants`；獨立幣 `common-sense-animals`；10 題＋`whyYue`。
- 內容偏香港自然常識（郊野公園、蝴蝶、種子、唔亂摘花等）。
- 學習牆兩條連環圖（各 4 格）：**種子發芽**、**蝴蝶變身**。
- 同樣跟角色聖經、無文字 WebP、鎖格式；書架加入後防孤兒卡（`nature-fest` 變 4 卡則 2×2）。
- 頂欄幣 15→16。
- 測試同 3A（另加相關斷言）。

## PR 3C — 面試四格 B4–B6

- 新三篇：
  - `almost-lost`：商場差啲走失
  - `spill-water`：課室倒瀉水
  - `share-toys`：公園分享玩具
- 沿用 B1–B3 retell 流程（先聽完整示範 → 提示練習兩次 → 自主複述＋家長確認）；獨立 `coinMode` 各一。
- Catalog 皇牌面試四格卡幣顯示改 **X／6**（三舊＋三新）。
- 更新 `scripts/test-interview-comics.mjs`、`js/storage.js` `EXTRA_COIN_MODES`。
- 頂欄幣 16→19。
- 測試含 `test-interview-comics.mjs` 與三裝置 Playwright。

## 必避地雷

1. 未完成包繼續 `status: soon` 隱藏；唔好顯示「即將推出」磚。
2. 唔好拖一拖、唔好家長開口閘（四格既有家長確認除外）。
3. 答案文案 8–16 漢字；`whyYue` 短句；小朋友可見文案無英文垃圾字。
4. iPad 答題／點解零垂直捲動；觸控 ≥ 44px。
5. 插圖無文字；assets 總量 ≤ 300MB；單張 ≤ 400KB；有意換圖先跑 image lock。
6. 每批獨立：fetch 最新 `origin/main` → 乾淨分支 → 測 → PR → CI 綠 → merge → live `version.json`。
7. 唔叫 Keith 睇 code／中途問卷；每批交可撳網址。
