# AGENTS.md — kaka-learn

> **2026-10-29 Keith 更新測試範圍（優先於下方舊有全站 smoke 要求）：** 日常改動只檢查受影響功能及直接相關的進度、入口和返回流程；介面改動檢查相關 iPad 直／橫及 iPhone 畫面。只有改共用基建或有明確跨模組風險時才擴大回歸。全站回歸每三日定期執行或在有具體理由時執行；測試必須靜音，避免干擾家庭。CI 的全站 UI 回歸留給手動觸發或共用基建改動；勿將以下舊文的全站 smoke 視為每次修改的必需步驟。

給 Cursor、騰訊 WorkBuddy、Keith 指定時參與的 Codex、Grok bot（顧問）及自動化 agent 的專案指引。

> **開工前必須睇 `docs/handover.md`** — Cursor 係常任 Chief，WorkBuddy 係 Cursor token 用盡時的臨時接棒者。Keith 明確指派時，Codex 亦可參與指定範圍；呢項指派唔會改變 Cursor／WorkBuddy 的 Chief 分工。Grok 只作唯讀顧問。
> **Cursor 主 Agent 係常任 Chief Lead**（Keith 2026-11-19 更正）：拆單、跨科校準、共享檔整合、routing、部署協調；並指派 `.cursor/agents/` 三位本機 Lead。
> **WorkBuddy＝token 接棒位，唔係永久 Chief。** Keith 喺 Cursor token 用盡／轉用 WorkBuddy 時，WorkBuddy **臨時代理 Chief＋執行**，接續未完事項；Cursor 恢復後 Chief 交返 Cursor。詳見 `docs/workbuddy-chief-lead-workflow.md`。
> Cursor、WorkBuddy 或獲 Keith 指派的 Codex，均按當次授權負責驗證及交付；按當次授權（包括明示授權或由任務合理涵蓋）推送、合併或部署，署名必須反映實際執行者。Grok 預設只建議、唔改檔。GitHub CLI 權限疑難見 `docs/github-access-troubleshooting.md`。WorkBuddy 開工指令見 `docs/workbuddy-bootstrap.md`。
> 交接簿記錄現行分工、進行中認領、撞車高危檔案同未完事項。
> 收工／merge 完記得返去更新。

## 改文字類任務（Keith 2026-12-09；所有 agent 共用）

Keith 要求改／加／換現有文字，並講「淨係改文字／唔好搞第啲嘢／慳 token／快啲」時：

- **3 分鐘內完成，約 6 次工具呼叫**；回覆最多 5 行（改咗咩字 + 網址）。
- 只准：一次 grep 定位 → 只改嗰行（連動欄位如 `tiles`／`learn` 同 edit 更新）→ 最多一個針對性 checker（故事檔＝`python3 scripts/check-family-stories.py`）→ 一個 commit + 一次 push（handover 註記摺入同一 commit）→ 一次 live 核對。
- **禁止**：截圖、viewport 量度、Playwright、CSS 考古、全站 `check-invariants.py`、跨模組測試、第二輪 CI／部署、handover 認領行、長篇最近改動、匯報措辭判斷叫 Keith 審。
- Repo 規則逼使換寫法（例如書面語掃描器唔准口語字）就靜靜跟規則改，用少於 10 個字講一句。
- 詳細版見 `.cursor/rules/quick-text-edit.mdc`（Cursor 自動載入）；Anti-Gravity 讀本檔即生效。

## 專案係乜

幼兒繁體中文認字網頁（KAKA，約 4 歲）。粵語家庭、iPad 優先、亦要適合 Mac mini + TV 大掣操作。

### 卡卡常識樂園（主頁頂層科目）

- 主頁與中文／英文／普通話／數學**同級**加「卡卡常識樂園」入口；**唔好**放喺中文主題頁下面。
- 教學精神：**由身邊生活帶入 → 再落學習重點**。家庭錨點：荃灣西（屋企）、馬鞍山（禧禧）、沙田（爸爸返工）、深水埗（崇真幼稚園）；另有迪士尼、尖沙咀、旺角。
- 線 A 可玩包（P0–P7＋身體同五感）：社區小英雄、安全出街、禮貌衛生、香港交通、天氣四季、香港節日、環保回收、飲食健康、身體同五感。其餘 A 包（情緒／動植物／家庭／上學／時間／色形）暫時隱藏，唔喺 hub 顯示。
- 共用 pack schema：`data/common-sense-catalog.js` + `data/common-sense-*.js`；新包＝題庫＋資源，唔複製整頁。每包學習牆 →「開始答題」→ 隨機 `roundSize` 題四選一（多數 10；環保回收 9；身體同五感 8）→ 全對大星＋`earnCoinForMode`（獨立 `modeKey`）。身體同五感答啱播一句粵語「點解」＋字幕，可撳「下一題」跳過；答錯溫柔提示再試，唔播長點解。學習牆標題只准中文，唔好混入英文垃圾字。無拖一拖、無家長開口閘、無「邊個係」認人揀圖。環保回收已下架飲筒題。
- P3 學習牆必須有自製港鐵**示意**地圖＋家庭站釘（唔複製官方 MTR 版權地圖，標「非官方」）。P7 必須有牛奶／麵包連環圖（4–6 格，每格圖＋短句＋聽一聽）。香港節日學習牆按節日入生字 poster（廣東話＋普通話），刪元宵，測驗按節日出題。
- 線 B 面試四格（`interview-comics.html`）只從常識 hub 進入；重用中文四格錄音／檢查迴圈，**唔**改中文舊四格。通宵 B1–B3：落大雨冇遮、車廂讓座、公園波。錄音前撳格要有預覽亮／提示。完成一套獨立 `modeKey` 幣。文案唔寫「返中文」。
- 面試四格 retell 流程：入每篇先自動粵語讀完整示範故事；四格下方固定顯示「第一／然後／後來／最後」。小朋友可不限次跟提示練習，完成兩次後先顯示自主複述入口；提示練習不需家長勾選或獎勵。自主複述先沿用四格自我檢查＋家長確認，再派一次原有星／幣。無咪時可現場講並用「我講完喇」記一次提示練習；錄音仍只留本機。所有現有 B1–B3 共用此流程。港鐵讓座故事需清楚表達卡卡讓近門口空位、再坐到另一個空位，文案和四格圖一致。
- 獨立頁 `common-sense.html`／`interview-comics.html`；頂欄「←」只返上一層（hub 無 history 時 `index.html#screen-home`；四格牆返常識 hub）。進度／幣只記本機 Profile。

### English learning structure

- 主頁只放一個「英文學習・English Learning」入口；入面以 **2×2 四大學習世界** 呈現：「Phonics 拼音樂園」（Phonics 救援隊、換頭魔術箱、49 音訓練基地、傳統 CVC 小測驗）、「故事閱讀／Story Reading」（上 2×2 系列＋家庭故事，下 Book Dash 8 本繪本）、「主題詞語拼字／Topic Words & Spelling」（20 主題分 4 條粉彩生活書架）及「聽聲搵圖／Listen & Find」；主頁最底保留精簡一行「Karl Diary Stories」日記故事捷徑條。
- 「圖像拼字／Emoji Spelling」以完整詞語配圖、聽音及逐字母拼字；主題詞語唔統稱做 Sight Words。獨立字母音學習仍保留，詞語拼字進度同 Phonics 解碼能力分開記錄。
- 故事系列（Carter Family、Magic Marker、Wacky Ricky 及日後 Little Fox）共用 Story Reading 入口；唔為同類故事再開主頁捷徑。Space Patrol／Little Fox Pilot 放喺共用入口穩定後第二階段接入。
- 英文日記故事（Karl Diary Stories）喺 Story Reading 系列揀選頁排喺 Wacky Ricky **下面**，同一風格第四張卡，連去 `family-storybook-en.html`。唔好只收喺英文 hub。Little Fox 三張卡同 catalogue 唔改、唔當第四個 Little Fox 系列。系列揀選頁頂欄只留「← 英文學習」＋「英文故事書」＋幣 pill；唔好再寫「選擇故事系列」「Little Fox 系列」或 LITTLE FOX eyebrow。
- Carter Family、Magic Marker、Wacky Ricky 書架若該集已完成，未撳入去都要顯示 ★ 進度星（封面角標＋標題）；完成以 `kaka-learn-v1` 該小朋友嘅 `passedKeys` 判斷（`story|{bookId}` 或每一頁 `story|{bookId}|page-{n}`）。星只係進度，唔另獎 AEON 幣。
- Wacky Ricky／Little Fox 填空只可用內容詞（名詞／動詞／形容詞）；硬性拒絕英文 STOP 同系列人名／稱謂（Ricky、Rachel、Brenda、Mom、Dad、Mrs 等，對齊 Carter `STOP_WORDS`／`FAMILY_NAMES`）。約 20–30% 頁用自然兩詞空格（adj+noun／color+noun／verb+object）；其餘每頁一詞，優先最短常見名詞／動詞／形容詞。**每頁都要有填空**，唔設 skip／listen-only／只聽頁。冇高質唯一詞就揀最簡單合格內容詞（可放寬重複、len≥3，必要時 destutter 或 `go`／`okay`／`sorry` 等最後手段）；人名只喺整頁再無其他字母詞先用。畫面只空最後一次出現，避免重複詞變兩個格。
- Carter Family 填空用同一套內容詞規則（STOP + Harry／Emmy／Oliver／Rover／Judy／Mom／Dad／Aunt／Grandpa 等稱謂）；約 20–30% 兩詞、其餘一詞、每頁都有格。重產空白唔好郁音檔／頁圖。
- Magic Marker 填空用同一套內容詞規則（STOP + Maxie／Taco／Alex／Sue 等系列人名）；約 20–30% 兩詞、其餘一詞、每頁都有格。重產空白唔好郁音檔／頁圖。

## Agent 團隊與 routing（Keith 2026-09-21；2026-11-19 納入 WorkBuddy；同日更正：Cursor 常任 Chief）

### Chief Lead＝Cursor 主 Agent（常任）

- Cursor 主 Agent 係**常任**總負責人：收需求、拆 scope、按科目委派、管理 `docs/handover.md` 認領、整合共享檔、跑驗證、commit、push 同部署。
- Chief Lead 唔係另一個 child agent；唔需要 `.cursor/agents/chief-lead.md`。三位專科 Lead 完成工作後交返結果畀 Cursor Chief。
- 跨兩科或以上、主頁／共享 state／Profile／獎勵／CI／部署，一律先經 Cursor Chief 拆件同整合。
- 三位 Lead 如需新增或委派任何下屬 agent，須先同 Keith 討論，取得明確批准；未批准前不得新增。
- 獨立驗證以 **CI 綠 + live `version.json` 對 SHA** 為主；人手抽查為輔。唔好為「等人批」卡住完結＝live。
- 設計精神參考 Lauren Tan（@poteto）：審證據唔審 diff、同一錯誤被糾正 3 次就寫入 `scripts/check-invariants.py`。

### WorkBuddy＝token 接棒（臨時代理 Chief）

| 署名 | 角色 |
|---|---|
| **Cursor Chief Lead** | 常任 Chief；科目 Lead routing；共享檔整合；部署 |
| **WorkBuddy** | Cursor token 用盡／Keith 轉用 WorkBuddy 時：**臨時代理 Chief＋執行**，接續 handover 未完事項；Cursor 恢復後交返。開工見 `docs/workbuddy-bootstrap.md` |
| **Codex** | Keith 明確指派時參與指定範圍；遵守當次授權、認領和交付要求，不取代 Cursor Chief 或 WorkBuddy 接棒 |
| **Grok bot** | 外部顧問；預設唯讀，唔改 repo、唔 push、唔認領 |

- **點解唔永久 WorkBuddy＝Chief：** Keith 主要喺 Cursor 做；WorkBuddy 係 quota／token 備援，唔係第二個常駐總控。永久雙 Chief 或「WorkBuddy 永遠拆單」會令 Cursor 有 token 時流程錯位。
- **接棒規矩：** Keith 開 WorkBuddy 並交代「Cursor token 盡／接續」→ WorkBuddy 先 `git fetch`、讀 handover 認領／未完項 → 臨時代理 Chief 做完或做到可交接點 → 更新 handover 註明「下一位：Cursor」。
- **Codex 參與方式（Keith 2026-11-22）：** Keith 明確指派時可做指定工作；未獲指派時唔代表 Cursor Chief、唔自行擴大任務或署名成其他執行者。
- Keith 明確交俾邊個，就由嗰個做；未指定且喺 Cursor 對話 → Cursor Chief；喺 WorkBuddy 接棒對話 → WorkBuddy 臨時代理。
- 同一功能／同一批檔任何時候只可以一位 agent 寫；平行只限互不重疊範圍。
- 開工前：`git fetch origin main` → 讀本檔 → 讀／寫 `docs/handover.md` 認領表。

### 三位本機專科 Lead

| Routing | Agent | 主要範圍 |
|---|---|---|
| 數理、數數、比較、形狀、分類、規律、位置、序數、加減法、數感 | `.cursor/agents/math-lead.md` | `js/math-*`, `css/math.css`, 加減法模組、數理資料／測試 |
| 英文、Carter Family、Story English、Game Night、Sight Words、Phonics | `.cursor/agents/english-lead.md` | `js/phonics-*`, 英文故事／錄音衍生資產、英文資料／測試 |
| 中文認字、紅／橙輯、書頁砌句、字卡 OCR、粵語、PTH | `.cursor/agents/chinese-lead.md` | 中文／PTH／red-series 資料、介面及測試 |

- 三位 Lead 全部係 **local subagent**、`model: inherit`；內容向任務可讀本機 `source-materials/`，唔開 Cloud Agent。
- 科目 Lead 唔自行擴 scope 或新增下屬；按 Chief 指派負責實作、整合或發布，未獲當次任務授權（明示或合理涵蓋）唔自行 push／部署。
- `index.html`、`js/app.js`、`js/storage.js`、共用獎勵／Profile、`scripts/check-invariants.py`、`.github/workflows/*`、`docs/handover.md` 係共享範圍。需要改呢批檔時，Chief Lead 先安排認領並指派一位 Lead 實作。
- 同一功能／同一批檔任何時候只可以一位 agent 寫；平行工作只限互不重疊範圍。
- Keith 明確指定某位 Lead 時直接 routing；未指定就由 Chief Lead 判斷。專科 Lead 回報 blocker 畀 Chief，唔將 code／JSON 丟畀 Keith 驗收。

## 硬性約束

### 驗收＝上線玩（Keith 2026-09-21；最高優先）

- **唔好叫 Keith 睇 code 驗收。** 唔好叫佢「目視／確認／驗收」diff、JSON、`pendingQuestions`、handoff 清單或任何程式片段先先繼續。
- Agent 自己對 `source-materials/` 核實內容 → 跑測試／`check-invariants` → **commit → merge／push 部署**（Pages 自動上線）。
- 收工只交 **可撳網址**；Keith 唔滿意會喺網站玩完再講，跟住再改再部署。
- 「第二人驗收」＝Keith 喺 live／Pages 玩；**唔係** chat 入面 code review。呢條優先過舊「先等 Keith 確認先開正式題」。
- 詳見 `.cursor/rules/keith-play-not-code.mdc` 同 `docs/qa-check.md`。

### Outcome 完結定義（Keith 2026-11-18）

任務**只有**達到下面先算完成。`本機完成`、`待整合`、`尚未部署` **唔係**終態，唔好當收工寫入交接。

> 模型檔次揀選、開工預檢、讀取紀律、任務卡格式見 `docs/model-and-token-guide.md`；開工前跑 `bash scripts/dev-preflight.sh`。

1. `python3 scripts/check-invariants.py` exit 0，以及今次範圍嘅相關測試綠。
2. 有版面改動先查受影響頁；無版面改動唔做視覺巡查。
3. commit 入可部署分支 → CI 綠 → fast-forward／merge 入 `main`。
4. 公開站 `version.json` 對上該 commit SHA，相關資源 HTTP 200。
5. 回覆只交可撳網址（必要時加一句去邊度玩）。

### 幾時先問 Keith（決策表）

| 情況 | 做法 |
|---|---|
| 學習內容對錯、私隱風險、品牌例外、新玩法／資訊架構 | 先畀短方案，**只問一次方向**；批咗就做到 live |
| 已批方向內嘅實作細節（邊張圖、邊個詞先換、次要文案） | **唔問**；上線後 Keith 玩完再講 |
| 髒 WIP／紅燈／撞檔 | 由 `origin/main` 開乾淨 worktree；唔停低叫 Keith 目視 code |
| 真可能令正式題教錯或小朋友誤解 | 停低講明風險；唔丟 diff 叫佢驗 |

大型功能／產品方向先討論一次（見 `CLAUDE.md`）。討論範圍只係方向同擺位，**唔包括**執行細節、樣板閘、AskQuestion 揀批次。方向已批之後禁止中途再問「你想點／睇下先」。

### 最新網站基準及隔離交付（Keith 2026-10-27）

- 開始修改前先 fetch `origin/main`，核對主線 commit、Pages 部署及相關最新改動；如果未能更新主線，先講清楚限制，唔好把舊 checkout 當現網。
- **預設開工根目錄**＝由最新 `origin/main` 開嘅乾淨 worktree／分支。`codex/local-wip-preserved-*` 或任何長期髒 checkout **只讀／揀選**；需要舊改動就搬檔或 cherry-pick，唔喺髒樹上繼續堆，亦唔整批 merge 舊草稿。保留其他人未提交工作。
- 跑版面 smoke 前，伺服器必須由正在檢查嘅工作目錄提供內容；`scripts/smoke-shots.py` 會比較預覽首頁及其本地 JS／CSS 與該 checkout 的檔案，對唔上就即時停止。用 `--url` 指向正確預覽，唔好將舊伺服器的結果當成新版本驗收。
- 交付前再次核對主線有否前進、只 stage 本次檔案並檢查 staged diff；CI 成功後才合併。分別確認 commit、push、Pages 部署同公開網站版本，唔好將其中一步當成全部完成。
- `scripts/build-site.sh` 只可在 checkout 根目錄執行，輸出必須在 checkout 內且不可覆蓋受版本控制的檔案；用同一套 Python 版本戳處理 macOS／Linux，確認打包後引用和 `version.json` 對齊。

### Source Materials：Keith 只負責掉檔，Agent 負責其餘工作

- **唯一投放路徑**：`source-materials/`。Keith 可以將 MP3、PDF、相片、Flash Cards、試算表、壓縮檔或其他教材直接混合放入去。
- **唔可以要求 Keith 預先分類**：唔好叫 Keith 分科目／年級／檔案類型、改檔名、轉格式、拆 PDF、填 metadata 或整理重複檔案。辨認、抽取、轉錄、OCR、分類、命名、去重、建立索引及轉成網站資料，全部係 Agent 工作。
- `source-materials/` 係本機原始素材區，已由 `.gitignore` 排除；原始檔**唔可以直接 commit 或部署**。未經 Keith 明確要求，唔好將整個素材庫搬入 `assets/`、`data/`、`book-scans/` 或 `_site/`。
- 處理素材時先保留原檔；唔好覆寫或刪除原件。衍生嘅逐字稿、OCR、縮圖、JSON、字卡或網站副本要另外產生，並記錄來源檔。若要搬走已處理嘅原檔，先確保有可追溯位置，唔可以當垃圾刪除。
- Keith 要素材支援網站時，Agent 自行判斷最佳落點：網站要直接載入嘅成品先放 `assets/`；結構化內容先放 `data/`；只供分析／參考嘅內容留喺 `source-materials/`。大型 MP3／PDF 唔好未評估體積就塞入網站。
- 除非素材本身有相反標示，視為 Keith 已授權用於呢個私人 learning app；但公開部署前仍要避免洩露學生資料、教師答案、姓名或其他私隱內容，有疑問先停低講明。

### Carter Family 教材來源（原始素材參考）

- Carter Family 嘅教材來源係 `source-materials/Carter Family/`（Keith 於 2026-09-16 指示集中遷入）；呢個 project 要重用嘅係入面嘅故事書 PDF、完整故事 MP3、逐頁 audio clips 同各本書內容，唔係 Carter Family 點讀筆 project 嘅工作規則。
- 需要做英文網站／learning app 內容時，優先參考 `Book pdf/`、`Carter Family MP3/` 同 `Page-level clips/`；可以抽取故事、生字、句子、頁面次序、完整錄音同逐頁錄音之間嘅對應。
- `README.md`、`BOOKMARK_APPENDIX.md`、`HANDOVER.md` 等只可以用來理解檔案內容／對應背景；唔好將點讀筆 sticker 編號規則當成 KAKA Learn 產品規則。
- 唔好將 Carter Family 原始教材整個複製入本 repo，亦唔好改動 Carter Family 原檔；需要落地時只產生 KAKA Learn 自己嘅衍生資料及獲選網站資產。

- 所有 app 程式碼只可以寫喺本 repo（kaka-learn）。`keith-ops` 只係建議／營運筆記，唔好把遊戲實作放過去。
- 動物核心 24 個繁體表面形必須保留（唔好改「老虎／獅子／大象」做單字、唔好加「麋鹿」取代鹿種）：

  鹿、梅花鹿、馴鹿、駝鹿、馬鹿、狗、貓、魚、鳥、兔子、羊、牛、馬、豬、熊、獅子、老虎、大象、猴子、雞、鴨、青蛙、昆蟲、龍

- 動物園／小動物可再加有清楚 emoji 嘅動物（例如熊貓、駱駝、樹熊、蝙蝠、刺蝟…）。鹿種如有專屬透明插圖，卡片優先顯示插圖；插圖資料不存在時才回退到該詞語的裝置原生 emoji。駝鹿可用 🫎 作回退；馬鹿不再強制使用「馬」badge。
- 另有可擴充主題（繁體表面形 + 系統 Emoji），例如：
  - 紅輯：對齊《我自己會讀》紅輯溫習（212 詞，自成完整主題；書面語詞形如小狗、餅乾、鼻子、鞋子；按 12 本書名分組，揀書先溫）
  - 橙輯：對齊《我自己會讀》橙輯溫習（181 詞，自成完整主題；入面再按 12 本書名分組，揀書先溫；`books[]` 框架紅輯都可用，待紅輯書名字卡）
  - 數字：一至十
  - 顏色：紅色、黃色、藍色、綠色、白色、黑色、紫色、粉紅、橙色、咖啡色
  - 相反位置：大、小、多、少、長、短、高、矮、上、下、前、後、左、右、裏面、外面（學習頁成對並排；聽／配考試係「揀相反」二揀一；左邊固定大／多／長／高／上／前／左／裏面）
  - 天氣：太陽、月亮、雲朵、下雨、雪花、大風、閃電、彩虹
  - 自然：星星、天空、花、草、樹、海、沙、火、葉
  - 交通：汽車、巴士、火車、飛機、輪船、單車、的士、電車、地鐵、摩托車、消防車、救護車、警察車
  - 身體：眼睛、耳朵、鼻子、嘴巴、手、腳、頭、心
  - 情緒：開心、不開心、生氣、害怕、驚喜、害羞
  - 身體感覺：累、餓、飽、渴、痛、熱、冷、香、臭
  - 家庭：爸爸、媽媽、爺爺、婆婆、哥哥、姐姐、弟弟、妹妹、寶寶
  - 食物：白飯、湯麵、麵包、蛋、牛奶、蛋糕、水、果汁、雪糕、餅乾、糖果、三文治、漢堡包、薄餅、薯條、雞肉、牛肉、豬肉、羊肉、肥牛、蝦、蟹、海鮮（牛肉／豬肉／羊肉／肥牛用真實相，見 `assets/food/`）
  - 學校用品：書本、鉛筆、間尺、書包、足球、積木
  - 地方：屋企、學校、課室、公園、遊樂場、商場、超市、街市、圖書館、停車場、沙田、醫院、消防局、警察局、機場、海灘、餐廳、廁所、泳池
  - 屋企：廚房、睡房、浴室、陽台、床、枕頭、被子、椅子、桌子、沙發、衣櫃、抽屜、電視、冰箱、洗衣機、電風扇、冷氣機、電話、時鐘、燈、門、門鎖、窗戶、垃圾桶、相框、地毯、洗手台、水龍頭、拖鞋（廁所喺地方；屋企用浴室；唔收客廳）
  - 日常用品：毛巾、牙刷、牙膏、鏡子、梳子、理髮、洗頭水、沐浴露、口罩、眼鏡、水壺、紙巾、杯子、碗、湯匙、筷子、叉子、盤子
  - 水果：蘋果、香蕉、橙子、葡萄、西瓜、草莓、芒果、菠蘿、桃、檸檬、櫻桃、奇異果
  - 蔬菜：番茄、紅蘿蔔、玉米、白菜、茄子、青椒、薯仔、洋蔥、蘑菇、黃瓜、豌豆、南瓜
  - 港式餐廳美食（用真實相，見 `assets/food-hk/`；兩冊：經典小菜 15 + 茶餐廳招牌 11）：肥牛烏冬、咕嚕肉、打邊爐、椰子、麥樂雞、肉醬意粉、雲吞麵、腸粉、燒賣、魚蛋、奶茶、菠蘿油、蕃茄炒蛋、蒸魚、蒸水蛋、干炒牛河、叉燒飯、蛋撻、西多士、蝦餃、牛腩麵、凍檸茶、海南雞飯、糯米雞、公仔麵、煎釀三寶
  - 職業：醫生、護士、老師、校長、消防員、警察、廚師、司機、農夫、機師、空中服務員、太空人、牙醫、獸醫、科學家、畫家、音樂家、運動員、巴士司機、的士司機、建築工人、工程師、髮型師、環境保護主任、醫療銷售代表、郵差、救護員、售貨員、收銀員、保安、清潔工人、家務助理、救生員、動物園飼養員、船長、漁夫、送貨員、攝影師、侍應、藥劑師、園丁、軍人、演員、記者、圖書館管理員（難明概念用雙 emoji，如 🚌🧑；環保主任用 ♻️🕵️；保安用 🚪🧑；漁夫用 🎣🧑；救生員用 🏊🛟；動物園飼養員用 🦁🧑）。主題用 `books[]` 分「身邊人／大世界」兩冊先溫。
  - 恐龍：暴龍、三角龍、梁龍、劍龍、翼龍、副櫛龍、甲龍、速龍、恐龍蛋（用彩色復原圖，見 `assets/dino/`）
  - 衣物：衫、褲、裙、鞋、襪、帽、頸巾、手套
  - 昆蟲小生物：蝴蝶、蜜蜂、螞蟻、甲蟲、蜘蛛、蝸牛、毛毛蟲、蜻蜓
  - 海洋動物：鯊魚、鯨魚、八爪魚、水母、海龜、海星、小丑魚、魷魚

- 無登入、廣告、追蹤、故事模式、真實付款／AEON API。
- **中文揀主題入口與認字牆（Keith 2026-10-26）**：`#screen-topics` 保持 3 個大入口：「卡卡日記故事」、卡卡學寫字、認字遊戲；四格講故事不再重複佔中文入口，優先集中完善常識樂園下的「面試四格」。三張入口圖要清楚、夠大，iPad 直／橫版面要平衡。寫字封面須一眼看出卡卡和禧禧都在寫字；認字封面須以漢字＋相配 emoji 提示玩法。原有 emoji＋短名分類牆完整保留在獨立「認字遊戲」分類頁，由該入口進入；中文三入口頁本身不得保留分類牆。分類內容、次序和玩法保持不變。由分類進入學習、選書或遊戲後按返回，要回到認字分類頁；由主題頁進入則回主題頁。認字遊戲沿用現有認字／詞語流程，**唔好**標成常識樂園。唔好把每個認字分類做成大插畫＋開始學長列表；入去之後題目／故事／寫字／四格／插圖維持現有。
- **已批准寫字例外（Keith 2026-10-24／10-25／11-17）**：中文主題頁「卡卡學寫字」可用本機 `hanzi-writer` 做繁體筆順；而家開齊十章（八十五個字），每字六次成功（提示由完整虛線淡到自己寫）。第 1 章入門筆畫保留；第 2–7 章跟自然／土地（含「禾」）／方向／光／動植物／動作；第 8–10 章屋企、身體、衣物。選章後直接選字寫字，**唔好**再閘「聽粵語，再指圖」熱身測驗；寫字畫面用字＋emoji／公仔顯示意思，保留相關詞 chips。重用卡卡／禧禧 Profile；星／幣跟成功次數，章節完成有大獎勵；筆跡唔上傳。唔好再加無入口 orphan 寫字頁，亦唔好抄受版權角色。
- UI 用繁體中文；主題係原創「**太空戰士學院**」（中文太空冒險；唔用迪士尼／彼思名稱、角色或素材）。動物主題仍保留鹿等字詞內容。
- **故事／生字任務用香港正式書面中文（Keith 2026-10-26）**：中文家庭故事 `data/family-stories/manifest.js` 的 title、summary、extensionWords、sentence、tiles、learn、focusWords、distractors、dialogue.text 一律用香港正式書面中文（正體），禁止粵語口語入正文／詞語任務／對白。例：❌「我好掛住你哋！」→ ✅「我很想念你們！」；你哋／唔好／係咪／嚟／咗／喺／冇／睇／攞／俾／啲／咁／喇／喎／㗎／咩／嘢／嘅（口語）改書面（你們／不要／是不是／來／了／在／沒有／看／拿／給／些／這麼／了／的…）。人物名鎖定「浠榆妹妹」（禁止希恩）。朗讀仍用粵語 TTS 讀書面正文。英文 `manifest-en.js` 同四格講故事口語模式**唔**套用此規則。`scripts/check-family-stories.py` 會自動掃上述欄位。
- `family-storybook.html` 係獨立中文故事小隊入口；故事原創，只參考紅輯認字卡。每篇 6–10 格，`scripts/draft-family-story.mjs` 草稿工具亦以 6–10 頁為準，`bookWords` 必須可追溯到列出的認字卡，場景延伸詞獨立放入 `extensionWords`，完成整篇今日獎 1 個 AEON 幣（每本每日一次，換日可再攞）；書架顯示「讀過」同「今日可攞幣／今日幣✓」，唔好用永遠 ★ 令小朋友以為唔使再玩；`FAMILY_STORIES` 依舊按真實日期由舊到新追加，可見故事先按原順序編 `01、02…`，render 時先編號再倒轉，令最新故事喺最上面、01 號最舊故事喺最下面，唔好重排底層資料或改舊故事編號。《中山開心農莊》試點先玩「圖字配對熱身」（`warmupPairs` 必須係該篇 `focusWords`＋本篇場景圖）：撳圖再撳字或調轉，答對粵語讀詞再叮、答錯靜靜重試唔洗牌、配齊先入填空；熱身唔另獎星／幣、無生命、無檢查掣。其他故事如設有 `warmupPairs`，亦使用同一規則。故事頁只用粵語朗讀：裝置 `speechSynthesis` 讀當頁繁體文字，走 `js/speech.js` 嘅 zh-HK／yue 揀聲同 iOS 解鎖；唔放普通話掣，唔用認字牆 m4a，亦唔好把普通話寫入故事內容。閱讀頁頂欄顯示「地點：故事名」（例如「回家路上：雨停了，收起雨傘」）；「← 中文」書目返中文主題；熱身頂欄寫「← 書目」返書架；填空若本篇有熱身就寫「← 熱身」返熱身，否則「← 中文」返書目。書目頁有 in-app history 就 `history.back()`，否則返中文主題。唔放星星進度 pill 同「← 故事書目」第二層返回。播放失敗時可由家長朗讀解鎖。故事頁將敘述及「角色說：『對白』」排成同一段、同一字級，不設獨立對白框；頁面不顯示每頁重點詞／參考讀本註記，來源詞語仍保留於 manifest 供遊戲與 provenance 使用。
- `family-storybook-en.html` 係獨立英文日記故事殼，平行中文「卡卡日記故事」，**唔好**伸延 Little Fox `story-demo.js`／`assets/story-demo`。只放已批准嘅真實中文日記英譯；虛構英文書 `rainbow-umbrella`／`park-kite` 唔好再上英文書架（中文同四格仍保留）。角色用穩定英文名 Karl／Dad／Mom／Auntie Sandy／Xiyu／Didi／Lele／Wenwen；每頁聽完再填 2 個英文重點詞；TTS 用 `js/speech.js` 嘅 `speakEnglishTerm`／en-US。Story Reading 系列揀選頁用同一風格第四張卡進入（Wacky Ricky 下面）；英文 hub 可保留平行入口。卡片只係入口，唔好把家庭故事寫入 Little Fox `SERIES` catalogue。重用中文場景圖 `assets/family-stories/scenes/`。閱讀頁頂欄用短標題（例如 `Ocean Pride: A Full Happy Day`），完整地名留喺書架；「← English」閱讀時返 EN 書目，書目頁有 in-app history 就 `history.back()`（系列揀選或英文 hub），否則返 `#screen-story-series`，唔跳主頁或主題詞根。播放失敗時可由家長朗讀解鎖。完成整篇一粒星。書架編號同中文一樣：先按來源次序編 `01、02…`，再倒轉令最新日記喺最上面。英文寫法見 `skills/kaka-family-diary-en/SKILL.md`。
- `four-panel-story.html` 保留為可直達的舊版「四格講故事」口語模式，但不再放中文主題頁入口，避免和常識樂園內的「面試四格」重複；目前優先完善常識樂園的「面試四格」。勿混入 `family-storybook` 填空頁。關卡牆用四格縮圖＋「點此開始」。MVP 第一本 `rainbow-umbrella`（回家路上）用現有 p01 落雨、p02 開傘、p04 水窪、p06 收傘返屋企。《回家路上》開首先玩「四格先排後講」熱身（`sortWarmup: true`）：四幅亂序、撳圖入 1–4 格（唔做拖曳），排好先解鎖「聽範讀／去講」；聽範讀可跳過，粵語講「第一／然後／後來／最後」並指對應格。其他書暫不加。熱身唔獎大星／幣；大星／幣只喺講完＋家長確認後。錯格輕抖＋弱提示，唔紅叉、唔扣星、唔一次送晒答案。玩時固定四格＋粵語提示「第一、然後、後來、最後，同我講個故事啦」。關卡牆縮圖同等錄音／錄音中都可以撳漫畫格亮燈（未錄音仲讀格名）；評分檢查仍喺停錄／回放後先計。`MediaRecorder`／`getUserMedia` 只留喺呢部機，唔上傳、唔 ASR、唔做假 2/5 星、唔半星。停錄後先出回放；小朋友撳亮四格（第一／然後／後來／最後），再撳三個自己檢查（我講齊喇／我講大聲／我講完喇）；家長三勾（講齊四格？｜有然後／最後？｜敢講完？）改為確認小朋友自己檢查。兩邊都同意先領現有一粒星；唔同意就溫柔「再講一次呀」＋「再錄一次」，唔扣星、唔羞辱。有熱身時頂欄：玩／範讀「← 選路」、選路「← 熱身」、熱身「← 關卡」；無熱身先玩時「← 關卡」。牆頂欄「← 中文」有 in-app history 就 `history.back()`，否則返中文主題，唔好跳主頁。
- **SPACE RANGER PHONICS 已停用鹿主題**：所有 Phonics 畫面用 KAKA Ranger、翼形胸章、能量字母及共用深藍太空背景；唔好再引用 `phonics-hero.jpg`／`phonics-space-bg.jpg` 或新增鹿太空人。鹿只保留喺動物認字內容及未另行改版嘅數理模組。
- **Phonics 字母唔擬人化**：字母只可以用統一 Ranger Sound Energy 節點顯示；唔好加眼、嘴、面孔、四肢或固定角色配色，亦唔好用 Numberblocks 式方塊角色。插圖只在直接解釋單字意思時使用。
- **Phonics 能力數據要誠實分類**：認音（聽音揀單字母）、blending（由圖／意思解碼有 `letters` 嘅 CVC 字）、segmenting（砌出有 `letters` 嘅字）分開記錄；完整單字 TTS 揀圖、Sight words、撳錯字格位置唔可以當成其中一項能力。卡卡／禧禧資料必須分倉。
  **2026-09-02 決定**：KAKA RANGER 呢套角色美術（`assets/kaka-ranger-solo.png`、`docs/design/kaka-ranger-reference-sheet.png`）
  喺配色（綠／白／紫）、胸口翼形徽章、頭盔側燈呢幾樣設計上同 Buzz Lightyear 相當接近——呢個已經同 Keith
  傾過，佢知道呢一點，決定接受用（個人非商業學習網站）。**呢個係經過討論嘅例外，唔代表上面條規則廢咗**：
  新畫嘅素材（例如將來嘅怪獸、其他角色）仍然唔好特登照住迪士尼／彼思設計臨摹；改呢件事要再問過 Keith。
- 漢字顯示用 **self-hosted Noto Sans HK**（`assets/fonts/`）；`js/words.js` 加新字／新 `say` 後要跑 `python3 scripts/build-font-subset.py` 再 commit 產物。

## 點樣跑

```bash
python3 -m http.server 5173
# 開 http://localhost:5173

python3 scripts/check-invariants.py   # 硬性約束檢查，merge 前一定要 exit 0
python3 scripts/qa-report.py         # 顯示檢查範圍和待驗項；--run 執行缺少的檢查
bash scripts/build-site.sh _site test # 模擬部署產物（可選）
```

詳見 `README.md`。Cloud Agent 預覽：repo 內 `.cursor/environment.json` 會自動開 `Preview` terminal（同上埠）。

## 架構速覽

| 檔案 | 職責 |
|------|------|
| `index.html` | 共用 landing（認字／字母隊／數理入口）+ 各 app 自己嘅 screens |
| `js/words.js` | 字詞資料 + 系統 Emoji 插圖（iPhone Apple Color Emoji） |
| `js/phonics-words.js` / `js/phonics-app.js` | 卡卡字母隊 |
| `js/storage.js` | `localStorage` 鍵 `kaka-learn-v1`：按小朋友 Profile（卡卡／禧禧）分倉；舊單一資料遷移入卡卡 |
| `js/speech.js` | `speechSynthesis`（優先 `zh-HK`）+ Web Audio 短音 |
| `js/app.js` | 認字模式循環、Profile／進度頁、星星動畫 |
| `css/styles.css` | 太空／小鹿視覺、大 tap target |
| `css/phonics.css` | 字母隊氛圍層 |
| `js/math-storage.js` / `math-skills.js` / `math-app.js` + `css/math.css` | 小鹿數理探險（Phase A hub；`kaka-math-v1`） |
| `docs/math-brief.md` / `docs/math-build-plan.md` | 數理規格同開工計劃 |
| `scripts/check-invariants.py` | **機器版硬性約束**（24 動物、build-ghost、storage 分家、故障隔離、asset 404、圖片大細）；CI 同部署都會跑 |
| `scripts/build-site.sh` | 砌 `_site`：預設複製全部檔案（排除 docs/scripts/.github），並自動用 commit SHA 蓋過 `?v=` |
| `scripts/cutout-bg.py` | 去背：flood fill 把連住邊界嘅單色背景變透明（恐龍相用咗） |
| `assets/image-formats.lock.json` | 鎖住每張圖真實格式／透明度，防止去背圖被壓成實色底 |
| `js/emoji-art.js` + `assets/openmoji/` | emoji → OpenMoji SVG（插圖層；資料唔使改） |
| `scripts/smoke-shots.py` | 預設家庭裝置（iPad Pro 11 直／橫 + iPhone 16 Pro Max）：溢出／白屏／404／console error；`--all` 先跑舊全尺寸 |
| `scripts/apply-book-cards.py` + `data/book-cards/*.json` | 字卡相片 → 書本 wordIds（見 `docs/word-card-ocr.md`） |
| `docs/qa-check.md` | 檢查 agent 規則（merge 前中文檢查報告；通過就直接 merge／部署，唔好叫用戶檢查） |
| `docs/agent-workflow-quickstart.md` | 各範疇（中文／英文／普通話／數學／共用／素材／測試／發布）工作流程速覽；按需查閱，遇架構或部署決策交 Chief |

## 數學（小鹿數理探險）— 故障隔離（可共用 landing）

- 規格以 `docs/math-brief.md` 為準；未寫明前唔好實作完整小學課程或操卷平台。
- **可**喺同一個 `index.html` landing 加數理入口同 `screen-math-*`；但 `math-app.js` 必須獨立初始化（`try/catch`），掛掉時認字／字母隊仍可用。
- **禁止**數理依賴 `words.js`／`app.js`／`phonics-*` 題目或畫面 API；三套遊戲 state 互唔寫。數理用 `kaka-math-v1`。
- Phase 1 只打底：數數、比較、形狀、分類、規律、位置、序數；**面試小試**屬 Phase 2+，要家長開關。
- 教學借 CPA（具體物／圖 → 好遲先符號）；每日短 session；答錯溫柔、無羞恥。
- 視覺：同一小鹿太空宇宙，但數理更彩、更卡通——八色技能星球＋**數理專用更 Q 導遊小鹿**＋短飛行動畫。每屏以當前星球主色為主 + 金星塵；唔另起品牌、唔抄迪士尼／彼思／外部平台角色；唔硬鎖關、唔用星星買關卡。
- **已批准局部例外（2026-10-05）：數學遊樂園的「生活商店／香港硬幣」topic 使用中文家庭繪本的暖色 3D 插畫風格及卡卡原創角色；只限此 topic，不改其他數學路線。不得使用 VIPThink 廣告圖、角色或題目素材。生成背景不得含價錢、文字、面值或答案；香港錢幣由獨立、可核實的向量插畫表示，答案由面值運算。詳見 `docs/math-brief.md`。
- **數學遊樂場新版設計（Keith 其後批准）：**新做或重設數學遊戲時遵循 `docs/math-playground-ui.md`：淺色遊樂場、生活情境、清楚操作區、簡短粵語提示及按題目目標設計互動。此為逐步改造目標，不能視作現有玩法已全部完成；水果店的錢幣及資料正確性要求繼續適用。
- Agent：修某個 app 嘅 bug 唔好順便改另外兩個；回歸時確認其他入口仍可進入。

## 改動時注意

### 頂欄返回只准一層（2026-10-11）

- 所有左上返回掣（「← 中文」「← English」「← 英文學習」等）只准返**上一層**，唔好跳去 `index.html` 主頁／揀小朋友。
- 獨立頁（`family-storybook`、`family-storybook-en`、`four-panel-story`、`book-scene-demo`、`pth-demo`、`common-sense`、`interview-comics`）有同站 history 就 `history.back()`；否則去即時父畫面 hash：`#screen-topics`、`#screen-story-series`、`#screen-english-hub`、`#screen-home`。面試四格無 history 時返 `common-sense.html`。
- 閱讀頁保持 #136：中文／英文「←」返書目，唔跳主題根。四格有熱身時玩／範讀返選路、選路返熱身、熱身返關卡牆；無熱身先玩時返關卡牆。故事 play 返系列書架，系列卡返系列揀選。
- `index.html` 必須認上述 hash，並用 `kaka-return-screen` 還原離開前畫面。唔好用裸 `href="index.html"`。

### 普通話專用契約（2026-10-04）

- `js/pth-content.js` 是 PTH 學習卡、題目、固定例詞錄音的唯一資料來源；不要在 renderer 另寫詞表。初始聲母須精確解析，`sh` 不可匹配 `s`，`zh/ch` 同理。y/w 依教材保留但稱「拼音字母」。
- 教材口形影片與例詞音訊分開：例詞使用完整 `zh_CN` 固定合成錄音並標示來源，不能把聲母影片任意短切假稱詞語音檔，不能 fallback 到裝置／粵語語音。所有媒體只准一個播放，換頁／隱藏頁即停；聽音及重播須播放完才可提交。
- 每組固定 10 個獨立題號；不足 10 詞用不同題型鞏固，不能讓題號循環。每玩家每課只領一次正式星星；重溫保留領星記錄。舊進度必須備份及保留已答題數，Guest 不持久化。PTH 仍為本機記錄，Supabase 支線未恢復。
- `node scripts/test-pth-content.mjs` 已接 invariants；`scripts/test-pth-browser.cjs` 在 CI 驗證七組、三 viewport、69 詞音播放、媒體互斥、快速重按、Profile、錯誤重試。機器播放測試不等於人耳聽審或真機 iPad 驗收，報告需分開。

### 跨裝置版面與語音驗收契約（所有新功能／修 bug 必須遵守）

- 所有 UI／CSS／遊戲流程改動，必須以 touch-enabled Chromium 驗收三個固定 viewport：最新 iPad Pro 11 吋（M4，實體 2420×1668）Chrome 橫向 `1210×834`、直向 `834×1210`、iPhone 16 Pro Max Chrome 直向 `430×932`；另須作一次真機 iPad Chrome spot-check，desktop resize 不算實機驗收。
- 每個遊戲頁都要確認 `scrollWidth <= clientWidth + 2`、iPad 遊戲畫面不可上下捲、iPhone 雖可捲但不可重疊／裁切；白板、字池、物件區、目標卡、答案掣必須互相分開，互動掣完整位於 viewport 內且 touch target 至少 44px。
- 長中文、普通話、英文文案必須能換行或完整包住；console 無 error、資源無 404、頁面不可白屏。CSS 優先用 `min()`／`max()`／`clamp()`／`100dvh`，不可依賴裸 `100vw`／`100vh` 撐版，亦不可用負 margin 或 absolute positioning 疊住主要互動區。
- flex／grid 子項要設定 `min-width: 0`；遊戲主要垂直區域不可任意使用 `min-height: 0`。需考慮 Chrome address bar、safe-area inset 及 portrait／landscape 轉向。
- 答啱後算式解說及鼓勵句必須完整讀完，`SpeechSynthesisUtterance.onend`（另加合理 fallback）先可以進入下一題；禁止用短固定 timeout 搶先切頁。答錯提示要同畫面文字一致。
- 驗收須涵蓋繁體中文認字、英文／Phonics、普通話內容（如有）及數學所有玩法；每個模組至少測進入、主要操作、答對、答錯、下一題、返回。版面／流程改動最多保存兩張家庭 viewport 證據圖。

- **唔使再手動改 `?v=` 版本號**。部署時 `scripts/build-site.sh` 會用 commit SHA 蓋過全部；`index.html` 保留 `?v=` 佔位就得。
- **加新 root 檔（manifest、sw.js、favicon…）唔使改 workflow**，`build-site.sh` 預設複製全部。
- **改完一定要 `python3 scripts/check-invariants.py` 跑到綠**。加新硬性規則時，順手喺呢個檔加一個 `check_xxx()`，等下次唔使靠記憶。
- 單張圖／音檔 ≤ 400KB；所有遊戲共用 `assets/` 總上限為 ≤ 300,000,000 bytes（十進位 300 MB；檢查器會攔；含所有遊戲資產及故事頁音檔）。此上限為 Keith 明確批准。原始素材仍留喺 `source-materials/`，唔好整批複製入網站。
- **`assets/dino/*.png` 係去背圖（帶透明背景）**，由 `scripts/cutout-bg.py` 處理，喺深色卡上直接浮住。
  唔好當普通 JPEG 重壓（透明會變實色底，diff 睇唔出）；要壓用 `pngquant`（保留柔邊 alpha），
  唔好用 Pillow `quantize()`（1-bit alpha，會出黑邊）。
  `assets/image-formats.lock.json` 鎖住每張圖嘅真實格式同 alpha；有意換圖先跑
  `python3 scripts/check-invariants.py --update-image-lock`。

- **獎勵規則（2026-08 改版）：完成一輪 = 1 個 AEON 幣；聽一聽／配一配／砌一砌各自一日一個，最多 3 個。**
  舊規則（每日 10 星上限、幣 = `floor(totalStars/10)`）已廢除——一輪係 8–10 題，
  舊規則玩到一半就滿咗、第二輪一粒都冇，對 4 歲係動力斷崖。
  星星仍然計（`totalStars`／`starsToday`）但只做紀錄，唔再係兌換單位。
  未完成嘅輪次會記入 `roundProgress`（key = 玩法|主題|書），中途走咗返嚟接得返，換日清空。
  舊資料遷移：`coinsTotal = floor(totalStars / 10)`，KAKA 已賺嘅幣唔可以蒸發。
- **字詞掌握度**：`storage.js` 嘅 `wordStats` 記每字 `{right, wrong, streak}`；答啱／答錯都寫入，`pickTarget()` 會偏向未識字。改 schema 要更新 `scripts/test-storage.mjs`。
- **多音字讀音**：`words.js` 可選填 `say`；TTS 用 `say || term`。畫面同聲音要一致，所以單字「長」只可以讀「長」，唔好用「好長」消歧義；若裝置 TTS 讀音唔準，應改用固定粵語音檔。`check-invariants.py` 有已知多音字清單，單字必須有 `say`。
- 模式 B 必須維持「先撳字 → 再撳圖」。
- **砌一砌淡色格（`.build-ghost`）係配對支架，唔係洩題。** 目標係活動學習：睇圖 → 喺字池搵同一個字 → 拖／撳入格；靠重複移動嚟認字形。唔好刪淡字、唔好改成空白考試格。字池要留干擾字，等卡卡真係要揀。
- **所有答案／選項／字詞磚文字都要清楚可讀**：一般文字對比至少 WCAG AA 4.5:1；共用答案色用 `--answer-ink`／`--answer-surface`，已選、已填及回饋狀態亦要保持對比，唔好只靠 opacity／顏色微差表達狀態。鍵盤焦點必須有清晰外框。
- **遊戲畫面一屏到底，唔准捲。** 只有「主頁／揀主題／揀書／字母隊揀主題／常識包牆／常識學習牆」准上下捲（純瀏覽、唔涉拖曳）。常識測試關（四選一）喺 iPad 仍然一屏。
  故事 Read & Fill 例外（Keith 2026-10-10 Pet Care）：平板／桌面嘅 `.story-fill-panel` 可以內部直向捲，等長句＋兩詞空格答啱後 Next 唔被剪走；全頁遊戲畫面仍然一屏。手機維持 panel `overflow: visible`。
  尺寸用 `min(px, vw, vh)` 跟住視窗高度縮；橫向嘅砌一砌係兩欄（左圖右字池）。
  **家庭目標裝置**（Keith 實機）：最新 iPad Pro 11" M4（834×1210 直／1210×834 橫）、iPhone 16 Pro Max（430×932 直）。
  真改版面／CSS／遊戲流程：本地跑 `python3 scripts/smoke-shots.py --no-shots`（預設就係呢三個 viewport；CI 一樣）。
  要舊全尺寸先加 `--all`。iPad 遊戲畫面要捲就係 blocker。
  小改動（換圖／label／文案）唔使本地重跑 smoke，見下面「小改動快徑」。
  手機（≤700px 闊）准捲——鎖死唔捲會剪走內容；但任何尺寸都唔准元素重疊。
  ⚠️ 唔好喺遊戲畫面嘅 flex 子元素落 `min-height: 0`：空間唔夠時容器會塌陷，仔元素爆出嚟疊住下一格。
- **插圖用 OpenMoji**（`assets/openmoji/*.svg`，CC BY-SA 4.0）**＋淺色圓碟**。
  OpenMoji 係為淺色底設計，519 個圖形有 120 個係黑色線條（筷子、雪花、螞蟻、蝙蝠…），
  直接放喺深藍板上會消失。`.emoji-img` 嘅圓碟就係托住佢哋，**唔可以刪**（`check-invariants` 會攔）。`words.js` 嘅 `emoji` 欄位仍然係唯一資料來源；
  `js/emoji-art.js` 負責 emoji → SVG（檔名＝去走 U+FE0F 嘅 codepoint，大寫 hex，`-` 連），揾唔到就跌返系統 emoji。
  **加新字／新主題記得補圖**，`check-invariants.py` 嘅 `openmoji` 會攔。
- **獎勵條（`renderStarBars`）一條 bar 兩個樣**：遊戲畫面 = 今輪進度（8 或 10 格）→ 幣；
  其他畫面 = 今日三個幣位（聽／配／砌）+ 下一個嘅進度。唔好溝埋一齊（之前「今日 1/10 + 可換 3 枚」
  兩段訊息打交就係咁嚟）。
- **答啱要飛星**（`flyStarToBar`）：由圖卡飛去進度條下一格，落地先亮。
  呢個係「我做啱 → 我近咗」嘅因果連繫，唔好改返做原地閃一閃。
- **粵語聲音要係女聲**：`speech.js` 有女聲優先名單（自動揀，唔使家長區）。
  唔好改返「攞第一個 zh-HK」——iPadOS 更新會令佢變咗男聲。
- 全頁**鎖死放大縮細**（iPad 螢幕 pinch 同妙控鍵盤觸控板 pinch 都唔好放大遊戲）。砌練習以撳為主，拖係額外。
- 砌一砌每放入一格就**讀嗰個字**；砌完成個詞再讀一次成個詞。
- **雙小朋友 Profile**（卡卡／禧禧）：開 app 先揀頭像；幣／wordStats／主題已過／數理星球按人隔離。舊 `kaka-learn-v1`／`kaka-math-v1` 單一資料歸入卡卡，禧禧由空白開始。暫唔要 PIN。主流程可「換小朋友」。儲存 id 仍然係 `heihei`（唔好改，會斷進度）。
- 鹿類重點**預設開**（抽題加權）；家長區已撤所以冇掣改。
- 學習頁**「去玩玩」常駐**（唔使揭完所有卡先出）。睇完最後一張之後掣文改「學完喇・去玩玩」並加強樣式；誤撳「再睇一次」都唔可以隱藏。換主題／書先重置。`#learn-finish-row` 唔好預設 `hidden`；CSS 要守住 `[hidden]{display:none!important}`，唔好俾 `.btn-row { display:flex }` 蓋走。
- 認字玩法完一輪（答錯唔計、唔清零；同一題再試，答啱先算；unique 字先計，優先出未答啱過嘅字）：
  - **聽一聽／配一配**：答啱 **8 個字**，或而家主題／書**全部字**（少過 8 個就全清）。
  - **砌一砌**：砌啱 **10 個字**，或而家主題／書**全部字**（少過 10 個就全清）。淡色格 `.build-ghost` 係支架，唔好刪。
  - 完結要粵語「今輪玩完喇」+ 短慶祝，再揀再玩或返主題。唔好無限出題。
- 揀玩法頁用三張圖卡（聽一聽／配一配／砌一砌），標題統一叫「配一配」（副標先寫「睇圖，揀漢字」），字母隊入口一樣。令卡卡唔使靠讀長句子先知點玩。
- 保持單頁、無 build step（純靜態 + ES modules），除非產品明確要求框架。
- **小改動快徑**（換圖、改 2 個 label、文案微調；唔改 layout／CSS／遊戲流程）：本地 `check-invariants.py` 綠 + GitHub CI 綠 → 即刻 merge（唔好叫 Keith QA）。證據一張改動畫面截圖。**唔使** demo 片、computerUse、本地重跑 `smoke-shots.py`（CI 已跑）。新漢字仍要 font subset；唔好跳過 CI。
- **版面／CSS／流程改動**：本地 `smoke-shots.py --no-shots`（家庭裝置）綠 + CI 綠；證據最多 **2 張**截圖（優先 iPad Pro 11 橫或直 + 需要時 iPhone 16 Pro Max）。**預設禁止** computerUse 同 demo 片；只有改動畫／交互動畫、或者 smoke 捉唔到嘅互動 bug，先准短片 computerUse。詳見 `docs/qa-check.md`。
- **唔好叫產品擁有人親自檢查或確認先部署。** 跟 `docs/qa-check.md`：push 後跑 `qa-report.py`（或 CI 綠）→ 檢查 agent 補視覺（≤5 分鐘、禁預設 computerUse）→ 「可以 merge」就 merge 入 `main`（Pages 自動上線）→ 之後只交網址，唔好再丟 code 叫 Keith 睇。見上方「驗收＝上線玩」。

## 《我自己會讀》書卡用字規則（紅輯／橙輯…）

呢度係「讀完書溫習」嘅模式，同其他主題（教詞）唔同：

- **學習卡以該書實體認字卡上實際出現嘅詞／字／短語為準**（唔好預設一定係單字；紅⑪《小明和氣球》等卡上係詞／短語，JSON 要 `"allow_words": true`）。認字卡係最準依據，好過書名／主題推測。
- **重複唔使理**：同一個字跨書出現、或者同一張卡重複，都正常，照收（App 入面同一字一個 entry 就得）。
- **收到字卡相片就以字卡為準**，覆寫嗰本書嘅 `wordIds`；未收到嘅書暫時用推測，標明待校對。
- **字卡相片辨讀由當值 agent 負責**（Cursor 常規／Chinese Lead；WorkBuddy 接棒時可由 WorkBuddy 做）：逐張讀原相、兩輪反查，整理成 JSON；**唔好靠書名推測**。落地一定要用 `scripts/apply-book-cards.py`（會攔簡體、形近字、非單字、錯 id），先 dry-run 再寫入；睇唔清先問 Keith。Grok 唔做 OCR。詳見 `docs/word-card-ocr.md`。
- 已對過字卡嘅書會有 `verified: true` 同 `cardSource`；冇呢兩個 field 就即係仲係推測。
- **字卡顯示**：大漢字＋讀音；可配個簡單 emoji 做裝飾，但唔使為單字／短語強求詞形或貼圖。
- 其他主題（動物、食物…）維持教「詞＋emoji」，唔受呢條影響。
