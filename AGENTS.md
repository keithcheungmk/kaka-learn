# AGENTS.md — kaka-learn（精簡憲法版）

> **原則（Keith 2026-12-13 Poteto-Mode 瘦身）：** 本檔只放全站所有工具（**Cursor、Anti-Gravity、WorkBuddy**）每次必守的鐵律，保持 ≤ 5 KB 永不被截斷。各科詳細字表、詞庫與微規格已移至 `docs/subject-specs-reference.md` 及 `.agents/skills/` 按需載入。

## 1. 專案定位與核心紅線

- **產品**：幼兒繁體中文／中英數常互動學習網站（**卡卡學習樂園**，KAKA 約 4 歲；粵語家庭、iPad 優先、兼顧 Mac mini + TV 大掣）。
- **語言**：對話與介面文案用**繁體中文／香港用語**；中文故事與生字任務正文用**香港正式書面中文**。
- **零侵入原則**：無登入、無廣告、無追蹤、無真實付款。所有進度／星星／幣只存本機 `kaka-learn-v1` Profile。
- **核心 24 動物名不變**：`鹿、梅花鹿、馴鹿、駝鹿、馬鹿、狗、貓、魚、鳥、兔子、羊、牛、馬、豬、熊、獅子、老虎、大象、猴子、雞、鴨、青蛙、昆蟲、龍`（不改單字或表面形）。
- **Source Materials**：Keith 只負責掉檔進 `source-materials/`（已 `.gitignore`，絕不可直接 commit 或部署）；整理、抽取、命名與轉檔全由 Agent 負責。字卡相片辨讀由當值 agent 負責（必須走 `scripts/apply-book-cards.py`）。

## 2. 團隊分工（主力三工具：Cursor · Anti-Gravity · WorkBuddy）

| 署名 | 角色 |
|---|---|
| **Cursor Chief Lead** | 常任 Chief Lead：拆單、跨科校準、共享檔整合、部署；可指派 `.cursor/agents/` 三位專科 Lead |
| **Anti-Gravity** | Keith 明確指派時的互補執行同伴（`ANTIGRAVITY.md`）；按當次授權完成驗證與上線 |
| **WorkBuddy** | Cursor token 用盡時的**token 接棒**（臨時代理 Chief＋執行）；開工見 `docs/workbuddy-bootstrap.md` |
| **Codex**（保留不主用） | 只按 Keith 明確指派參與指定範圍（見 `CODEX.md`），不取代 Chief |
| **Grok** | 外部顧問，預設唯讀，不改檔不 push |

- 按當次授權（包括明示授權或由任務合理涵蓋）完成提交、推送或部署，署名反映實際執行者。GitHub CLI 疑難見 `docs/github-access-troubleshooting.md`。
- 開工前先 `git fetch origin main` 並快速掃一眼 `docs/handover.md` 最新認領與狀態；收工時精簡更新 `docs/handover.md`。

## 3. Outcome 完結定義與「3 級分層驗證」（省 Token 鐵律）

- **驗收＝上線玩（最高優先）**：唔好丟 code／diff／JSON 叫 Keith 審批。核實 → 對應級別測試 → commit → push `main` → 交可撳網址。
- **分級驗證（禁止小改跑全套重型檢查！）**：
  - **L1 微調（改字、調語速／參數、小文案）**：只跑 `node --check` 或 1 個相關 checker（例如 `check-family-stories.py`）→ 直接 commit＋push → 交網址。**禁止**全站 `check-invariants.py`、Playwright、截圖或開 worktree 儀式。
  - **L2 單科功能／版面改動**：跑 `python3 scripts/check-invariants.py --scope <科目>`（數秒完事）＋該科定向測試；有 UI 改動先靜音查受影響頁（iPad 直／橫＋iPhone）→ commit＋push。
  - **L3 共用基建／主頁大改**：由乾淨 worktree 跑全套 `python3 scripts/check-invariants.py` ＋受影響跨裝置檢查 → push `main`。
- **禁止多輪輪詢燒 Token**：push 後**禁止**喺對話入面每 15–180 秒開 timer 重複喚醒自己 check `gh run list` 或 `version.json`（每次喚醒都會重付全段 context token）。改為 push 完成即交付 commit SHA ＋網址（需要核對 `version.json` 時只做單次確認）。
- **CI 紅燈只修嗰一段**：`gh run view <id> --log-failed | grep -E "✗|Error"` 睇失敗行 → 本機只重跑出錯嗰個檢查（smoke 用 `--device <出錯機名> --channel chrome`）→ 綠先再 push。**唔好未重現就 push 估估吓修正**，亦唔好因而重跑全套。
- **測試用穩定選擇器**：主頁入口只准用 `id`／`href` 斷言；核准卡名只喺 `check_three_entries` 一處檢查（`check_tests_use_stable_selectors` 會攔截）。

## 4. 幾時先問 Keith（決策表）

| 情況 | 做法 |
|---|---|
| 學習內容對錯、私隱風險、新玩法／大幅改版方向 | 先畀短方案，**只問一次方向**；批咗就做到 live |
| 已批方向內的實作細節（字距、次要文案、單詞挑選） | **唔問**；上線後 Keith 玩完再講 |
| 真可能教錯小朋友或破壞現有進度 | 停低講明風險；唔丟 diff 叫佢睇 |

## 5. 按需載入專科規則索引（平時唔使全讀）

- **UI 設計與 Landing Page 規範**：`.agents/skills/kaka-ui-design/SKILL.md`
- **英文日記翻譯（小一程度＋廣東話人名 `Heiyu`）**：`.agents/skills/kaka-family-diary-en/SKILL.md`
- **中文故事朗讀跟讀黃線**：`.agents/skills/kaka-chinese-story-readalong/SKILL.md`
- **中文故事與認字創作**：`.agents/skills/kaka-story-based-chinese-learning/SKILL.md`
- **科學小實驗模板**：`docs/science-lab-prompt-template.md`
- **完整各科舊規格／字表參考**：`docs/subject-specs-reference.md`
