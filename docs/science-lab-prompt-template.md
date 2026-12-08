# 🧪 卡卡與禧禧科學實驗室 — 互動 SVG 實驗開發模板 (v2 · kaka-learn 整合版)

將以下 Prompt 連同 `water-cycle.html` 一起交給 Cursor / Anti-Gravity / WorkBuddy，並替換 `[方括號]` 內容，即可快速生成風格統一、接入 `kaka-learn` 共用基建的新科學實驗，放在「卡卡常識樂園」`featured` 區。

---

```markdown
請參考 `water-cycle.html` 的繪本級 SVG 視覺風格、iPad 觸控防誤觸設定、Web Audio 合成音效、以及「卡卡（4歲，紅藍探險帽＋太空藍 T-shirt）與禧禧（3歲男孩，短黑髮不可畫丸子頭，薄荷綠吊帶褲＋黃色雨靴）」兩兄弟的互動陪伴設計，為 `kaka-learn` 製作下一個單頁互動 SVG 科學實驗。

### 新實驗規格
- **檔名**：`[例如：gravity-jump.html / float-or-sink.html]`
- **標題**：`[例如：🚀 星球跳高大賽 / 🦆 邊個浮？邊個沉？]`
- **目標年齡**：4 歲（K1–K2），零文字閱讀門檻，全靠大按鈕與滑桿點擊操作（**不設拖放 drag-and-drop**）
- **核心原理**：`[例如：不同星球的重力大小不同，月球吸力小所以跳得特別高]`
- **卡卡與禧禧互動設計**：
  - 兩兄弟必須隨實驗狀態切換表情與動作（例如驚訝、專心觀察、歡呼）。
  - 禧禧必須保持**3 歲男仔短黑髮**（參考 `water-cycle.html` `#heiheiGroup`）。
  - 點擊卡卡或禧禧都要有彈跳動作與專屬廣東話對白彩蛋。
- **互動流程**：
  1. `[步驟一]`
  2. `[步驟二]`
  3. `[步驟三：完成後給予獎勵動畫、頂部計數器 +1（寫入 localStorage）並呼叫 KakaStorage.earnCoinForMode('common-sense-<slug>')]`
- **底部 4 張中英詞彙卡**：
  1. `[詞彙 1]`
  2. `[詞彙 2]`
  3. `[詞彙 3]`
  4. `[詞彙 4]`

### 嚴格遵守的設計與整合原則
1. 單一 HTML 檔，零外部 CDN／圖片／音訊依賴；SVG 使用 `preserveAspectRatio="xMidYMax meet"` 確保 iPad 直向海／地面貼底無空白。
2. 全螢幕 `100dvh`，`overflow: hidden; touch-action: none;`，完美適配 iPad 橫屏與直屏。
3. 必須接入 `js/storage.js`、`js/speech.js`（`KakaSpeech.speakTerm(..., { lang: 'zh-HK' })` 與 `speakEnglishTerm`）及 `js/nav-back.js`（頂部 `← 常識樂園` 返回 `common-sense.html`）。
4. 同步登記 `data/common-sense-catalog.js`（`featured: true`）、`js/storage.js` 獨立 `modeKey` 及 `scripts/check-invariants.py`。
```
