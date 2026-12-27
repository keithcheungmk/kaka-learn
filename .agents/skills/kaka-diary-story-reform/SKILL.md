---
name: kaka-diary-story-reform
description: "新增或維護 kaka-learn 家庭故事書（卡卡日記）時使用：包括香港正式書面中文、圖字熱身、預設普通話朗讀、第 2/4/6 頁輕量寫字、以及 Poteto-Mode 自動寫入流程。"
---
# 卡卡日記故事 SOP（Poteto-Mode）

> 全書架 31 篇可玩故事已完成改革；今後每篇新日記預設即套用普通話朗讀＋第 2／4／6 頁兩字寫字。
> 正式書架：`https://keithcheungmk.github.io/kaka-learn/family-storybook.html`（只交書架連結，唔帶故事 hash，唔用 jsdelivr / raw.githack）。

## 4 步極簡上線流程（禁手改大檔）

1. **放場景圖**：將 6–10 張 1200×900 故事圖（唔縮放、唔裁切）轉存至 `assets/family-stories/scenes/{id}-p{NN}.webp`。帶圖日記主力由具直接 `git push` 權限嘅環境（如 Anti-Gravity）提交，唔經 base64 繞路。
2. **寫單篇小 JSON（~3 KB）**：只撰寫呢一篇故事嘅暫存 JSON（**禁止整份讀寫 `data/family-stories/manifest.js` 或 `data/family-stories/xiamen-write-chars.js`**）。
3. **自動校驗並寫入**：執行 `node scripts/add-family-story.mjs <story.json>`（可先加 `--dry-run` 預演）。腳本會自動校驗全部紅線、附加至 `manifest.js`，並從本機字庫或 `hanzi-writer-data` 自動補齊缺字筆畫至 `xiamen-write-chars.js`。
4. **（可選）無縫同步英文版**：按 `.agents/skills/kaka-family-diary-en/SKILL.md` 寫出對應 P1 英文 JSON（唔含寫字），執行 `node scripts/add-family-story-en.mjs <en-story.json>` 自動插進 `manifest-en.js` 並共用同一組 `.webp` 場景圖。
5. **精準驗收並上線**：執行 `python3 scripts/verify-changed.py`（有改英文加跑 `python3 scripts/check-family-stories-en.py`；**無須人手修改任何測試腳本**）。全綠即按當次授權 commit／PR 預覽／推 `main`，上線後交書架連結，唔重跑全套核對。

## 不可放寬嘅內容與格式紅線

- **正文語言**：香港正式書面中文，零口語豁免（唔用「好多／好開心／今日／你哋／喺／冇」等粵語口語字詞）。
- **故事結構**：6–10 頁、每頁 1–2 句完整句（以 `。！？` 結尾）、`tiles` 切詞重組原句（供跟讀黃線）、每頁剛好 2 個不重疊學詞（依句次序，`learn === focusWords`）＋至少 2 個不重複干擾詞。
- **日期排序**：`date` 用真實事件日期 `YYYY-MM-DD`，新日記必須 `>=` 書架最新一篇日期。
- **圖字熱身**：`warmupPairs` 剛好 3 對，詞必屬本篇學詞，圖必為本篇場景 `.webp`。
- **普通話＋寫字**：
  - `readAloudDefault: "mandarin"`；完成全篇先解鎖該篇廣東話朗讀。
  - `writeWords` 必須剛好覆蓋第 `2`、`4`、`6` 頁，每頁剛好 **1 個兩字詞**（必屬該頁學詞、出現於該頁句子、兩字各有 `strokes`＋`medians` 筆畫資料；避免過深字）。
  - 8 篇隱藏／退役舊故事（`HIDDEN_IDS`）不可加改革欄位。

## 已批准介面與語音規格（改 UI／JS 時必守）

- **寫字卡**：浮於故事頁上（外面半透明遮罩、卡身米白不透明），iPad 橫向（1180×820）、iPad mini 直向（744×1133）同手機直向（390×844）都要睇到後面故事圖；九宮格虛線筆順提示、逐字示範、冇跳過冇關閉掣、寫完兩個字先解鎖「繼續看故事」。
- **朗讀與鼓勵**：聆聽掣保持簡潔「聽本頁」；無普通話聲線時顯示「由家長朗讀」，唔可用廣東話頂替；保留朗讀跟讀黃底線；寫字卡引導與完成鼓勵用普通話（含解鎖廣東話之後）；熱身反饋句維持原樣。
- **看畫面驗收**：有改 UI／版面先做 PR 預覽（`https://keithcheungmk.github.io/kaka-learn/pr-preview/pr-<編號>/family-storybook.html`）並確認體驗通過先合併；純用 `add-family-story.mjs` 加標準新日記則按當次授權驗證後上線。
