# 卡卡常識樂園 v2 Phase 2 計劃

基準：Phase 1 已上線（PR #255／`6cc69de`）。本檔係 Phase 2 執行與必避地雷。

## 三大目標

1. **單題級 `quizType` 混合玩法引擎**
   - 預設 `choice`：沿用四選一＋選項圖示＋粵語點解。
   - `recycle-bins`：四色回收桶撳箱（廢紙／塑膠／金屬／玻璃）；答錯可再試。
   - `yes-no`：超大雙掣「✅ 做得／❌ 唔做得」；正反題比例要大致平衡（約一半做得、一半唔做得）。
2. **皇牌互動基地升級 3 欄**
   - 既有：工程車小隊、面試四格。
   - 新增：`⚡ 每日 5 題常識小博士`（`daily-mix`）。
   - `daily-mix`：跨主題抽 5 題；**保證含互動題**（至少 1 題 `recycle-bins`＋1 題 `yes-no`，題庫夠時）。
3. **獨立每日幣**
   - `js/storage.js` 新增 `common-sense-daily-mix`（`EXTRA_COIN_MODES`）。
   - 頂欄進度改為 `🪙 今日 X／14 幣`（原 13＋小博士 1）。

## 實作落點

| 範圍 | 檔案 |
|---|---|
| 幣位 | `js/storage.js`、`scripts/test-storage.mjs` |
| 目錄／皇牌 | `data/common-sense-catalog.js` |
| 題型標記 | 各 `data/common-sense-*.js`（`quizType`／`binAnswer`／`yesNoAnswer`） |
| 引擎／UI | `js/common-sense.js`、`css/common-sense.css`、`common-sense.html`（如需） |
| 斷言 | `scripts/test-common-sense.mjs`、必要時 `check-invariants.py` |

## 必避地雷

1. **唔好破壞 Phase 1 四選一／`whyYue`／選項圖示**；無 `quizType` 當 `choice`。
2. **iPad 答題＋點解零垂直捲動**；互動題用超大掣但壓縮高度，唔好加長捲頁。
3. **觸控目標 ≥ 44px**（做得／唔做得、回收桶、下一題）。
4. **唔好拖一拖、唔好家長開口閘、唔好「邊個係」認人揀圖**。
5. **唔好改錯既有 coin mode keys**；只新增 `common-sense-daily-mix`。
6. **yes-no 正反比例要平衡**；唔好幾乎全部「唔做得」。
7. **daily-mix 必須含互動題**；唔好抽到 5 題純四選一。
8. **smoke／`__KAKA_TEST__`**：`answerCurrentCorrect`／`skipWhy` 要支援新題型；點解板要可跳過。
9. **小朋友可見文案唔好混英文垃圾字**（`quizType` 等屬性名可留喺資料欄）。
10. **完結＝live**：invariants＋單元測試綠 → PR／CI（含全站回歸）→ merge `main` → Pages `version.json` 對 SHA → 交可撳網址。
11. **唔好叫 Keith 睇 code／中途問卷**；方向已批就做到上線。

## 驗收清單

- [ ] `node scripts/test-storage.mjs`
- [ ] `node scripts/test-common-sense.mjs`
- [ ] `python3 scripts/check-invariants.py`
- [ ] 三裝置靜音 Playwright（iPad 橫 1210×834、直 834×1210、iPhone 430×932）＋截圖人眼覆檢
- [ ] live `version.json`＝部署 SHA；`common-sense.html` HTTP 200
