# 交接簿 — Cursor Chief · Anti-Gravity · WorkBuddy（活狀態精簡版）

> **2026-12-13 歸檔說明：** 為免每次開工浪費 token，舊紀錄（204 KB）已完整封存至 [`docs/handover-archive/2026-Q4-handover.md`](handover-archive/2026-Q4-handover.md)。本檔只保留現行分工、活認領、待辦及最近改動（維持 ≤ 12 KB）。
> **角色**：**Cursor Chief Lead**（常任 Chief）、**Anti-Gravity**（Keith 指派互補執行）、**WorkBuddy**（token 接棒）；**Codex** 保留但不再主用，只按 Keith 明確指派參與；**Grok** 唯讀顧問。

## 進行中（認領）

| 功能／範圍 | 認領人 | 分支／worktree | 撞車高危檔案 | 狀態 |
|---|---|---|---|---|
| 日記故事改革（寫字／普通話預設／鼓勵句／直向間距）推廣 | — | — | 共用檔案已釋放（`data/family-stories/manifest.js`、`data/family-stories/xiamen-write-chars.js`、`js/family-storybook.js`、`js/family-story-write.js`、`css/family-storybook.css`） | **書架全部 31 篇可讀故事已全數完成改革**（含最後第三批／總第七批 2026-09-29 五篇：`shenzhen-waterpark`、`zhuhai-hotel`、`garden-flowers`、`rainbow-umbrella`、`fruit-sharing`；8 篇已隱藏下架舊故事維持不動）。後續新增日記直接套用同一規格，開工前請先讀 `.agents/skills/kaka-diary-reform-collab/SKILL.md` |

## 待 Keith 話事

- **Phase 2 Landing Page 與各遊戲版面重設計**：已確認沿用「卡卡學習樂園」品牌名與現有繪本畫風、保留「禧禧遊戲樂園」、將「書本掃描」移入家長／進度頁；待實作。

## Agent backlog

- **英文日記後續 21 本**（由第 21 本 `central-christmas-family` 起，按 `.agents/skills/kaka-family-diary-en/SKILL.md` 與 `scripts/scaffold-en-diary.py` 推進）。
- **Cinderella（CL001–CL012）** 132 段逐頁切音與真機 iPad 播放人耳抽查。
- **水循環實驗（`water-cycle.html`）** 真機 iPad 觸控與語音覆核。

## 最近改動（精簡摘要）

- **2026-12-27 Anti-Gravity（Keith 批准三批計劃第三批收官上線）— 日記改革第七批五篇上線（全書架 31 篇完成）：** 為 `shenzhen-waterpark`（泳圈／玩水／毛巾）、`zhuhai-hotel`（孩子／下樓／睡覺）、`garden-flowers`（小花／一束／笑了；P4 `一束花`→`一束`）、`rainbow-umbrella`（雨傘／一個／回家）與 `fruit-sharing`（一個／水果／一份）加 `readAloudDefault: 'mandarin'` 與第 2／4／6 頁兩字 `writeWords`；正文句子一字未改，筆畫字庫 `data/family-stories/xiamen-write-chars.js` 補至 139 字（與 31 篇改革故事完全對應，無缺無多餘）；8 篇已隱藏下架舊故事維持不動。`check-family-stories.py`、`test-family-storybook.mjs`、`verify-changed.py` 及三尺寸 Playwright 體驗驗收全部通過。
- **2026-12-27 Anti-Gravity（Keith 批准三批計劃第二批上線）— 日記改革第六批五篇上線（#285）：** 為 `zhongshan-zoo-day`（準備／小心／水塘）、`xiyu-national-day`（起床／手模／洗車）、`xiyu-newborn`（休息／放心／喝奶）、`future-careers`（積木／街道／小狗）與 `library-search`（故事／請教／借書）加 `readAloudDefault: 'mandarin'` 與第 2／4／6 頁兩字 `writeWords`；正文句子一字未改，僅微調 `zhongshan-zoo-day` P4（`小心地`→`小心`）與 `library-search` P2（`動物故事書`→`故事`）；筆畫字庫 `data/family-stories/xiamen-write-chars.js` 補至 122 字（與 26 篇改革故事完全對應）。`check-family-stories.py`、`test-family-storybook.mjs`、`verify-changed.py` 及三尺寸 Playwright 體驗驗收全部通過，餘下 5 篇舊故事維持不變。
- **2026-12-27 Anti-Gravity（Keith 批准三批計劃第一批上線）— 日記改革第五批五篇上線（#284）：** 為 `ma-on-shan-pizza`（牛肉／自己／積木）、`kai-tak-cruise-terminal`（花園／水果／回家）、`sam-supermarket-zoo`（水果／羊駝／小鳥）、`tianye-happy-day`（穿衣／小雞／船長）與 `zhuhai-yima-bathtub`（浴缸／玩耍／點心）加 `readAloudDefault: 'mandarin'` 與第 2／4／6 頁兩字 `writeWords`；正文句子一字未改，僅微調個別頁面學詞為句中現有兩字詞；筆畫字庫 `data/family-stories/xiamen-write-chars.js` 補至 106 字（與 21 篇改革故事完全對應）。`check-family-stories.py`、`test-family-storybook.mjs`、`verify-changed.py` 及三尺寸 Playwright 體驗驗收全部通過，未點名舊故事維持不變。
- **2026-12-27 WorkBuddy（Keith 指示部署）— 新增日記《卡卡深圳聖誕之旅》上下兩集（#282）：** 新增 `20261225-shenzhen-christmas-trip-part1`（寫字詞 禮物／飛奔／握緊）與 `20261226-shenzhen-christmas-trip-part2`（皇冠／散步／試玩），各 8 頁、每頁 2 個學詞、無對白，兩篇均為 `readAloudDefault: 'mandarin'`。故事圖 16 張 1200×900 WebP；`data/family-stories/manifest.js` 37 → 39 篇、`data/family-stories/xiamen-write-chars.js` 73 → 84 字；`scripts/check-family-stories.py` 與 `scripts/test-family-storybook.mjs` 更新為 39 篇／31 可玩／16 改革。體驗驗收 112 項核對全部通過、零失敗資源；合併提交 `e3ad116e`。**舊故事正文、朗讀、寫字、直向版面一律未改。**
- **2026-12-27 Anti-Gravity（Keith 指示上線）— 日記改革第四批四篇上線（#281）：** 為 `zhuhai-two-day`（洗澡／賽車／頭盔）、`zhongshan-happy-farm`（蝦餃／草地／洗手）、`xiyu-fullmoon-party`（巴士／火鍋／滿月）與 `zhuhai-grandparents-ep1`（夜景／抱抱／餐廳）加 `readAloudDefault: 'mandarin'` 與第 2／4／6 頁兩字 `writeWords`，筆畫字庫 `data/family-stories/xiamen-write-chars.js` 補至 73 字，正文一句未改、舊故事未套用；累計完成 14 篇。
- **2026-12-27 Anti-Gravity（Keith 指示上線）— 日記改革第三批四篇上線（#279）及 PR 預覽站上線（#280）：** #279 為 `ocean-pride-tsuen-wan-day`（彈床／跑道／巧遇）、`bunny-wonderland-trip`（兒歌／分享／城堡）、`central-christmas-family`（汽車／餐廳／燈飾）與 `oli-reunion-day`（輕輕／疊起／蛋糕）加 `readAloudDefault: 'mandarin'` 與第 2／4／6 頁兩字 `writeWords`，筆畫字庫 `data/family-stories/xiamen-write-chars.js` 補至 57 字，正文一句未改、舊故事未套用；#280 新增 `.github/workflows/pr-preview.yml` 自動部署 GitHub Pages PR 預覽站取代 `raw.githack.com`。
- **2026-12-27 WorkBuddy（Keith 確認）— 日記改革第二批四篇上線，寫字詞一律改為兩字詞：** #276 為 12-11／12-12／12-13／12-14 四篇加 `readAloudDefault: 'mandarin'` 與 `writeWords`；#277 將三頁寫字詞由單字改為兩字詞（足→滿足、追→追趕、祝→慶祝）、移除寫字卡單字支援、並收緊 `scripts/check-family-stories.py` 為「寫字詞必須剛好兩字、必須是該頁學詞、必須出現在該頁句子」。筆畫字庫 `data/family-stories/xiamen-write-chars.js` 補至 35 字，與寫字所需完全對應（無缺、無多餘）。六篇 18 個寫字頁全部為兩字詞。**故事正文一句未改，舊故事一律未套用。** 體驗驗收 292 項核對全部通過、零失敗資源；合併提交 `b599a4e`，live `version.json` 已對 SHA。
- **2026-12-26 WorkBuddy（Keith 同意）— 關閉重複 PR #271：** #271「新增中文日記《廈門探親之旅（上）》」與已合併的 #272 內容重複且有衝突（mergeable_state: dirty），已留說明後關閉存檔，不合併。
- **2026-12-24 至 12-26 Cursor — 廈門兩篇日記上線並完成改革試點：** #272 新增上集、#273 輕改用詞並新增下集、#274 加普通話朗讀與必寫輕量寫字、#275 收緊直向詞語池間距並改寫字卡語音與鼓勵句為普通話。兩篇各 8 頁，`readAloudDefault: 'mandarin'`、`writeWords` 分別為 2／4／6 頁「方便／街道／美食」與「自拍／院子／草地」。寫字筆順資料在 `data/family-stories/xiamen-write-chars.js`，實作在 `js/family-story-write.js`。**舊故事一律未套用**。
- **2026-12-14 Cursor — 《悅來坊生日聚餐與陀螺大激戰》上線：** #268 新增 9 頁日記，#269 將第 5 頁「好多好玩」改為「很多好玩」。
- **2026-12-13 Cursor — 《屯門兆康琪琪契媽家聖誕派對》上線（#262）：** 10 頁，第 6 頁學詞按 Keith 決定用「洗澡」。
- **2026-12-12 Cursor — 《聖誕市集與維港燈飾》上線（#261）：** 8 頁。
- **2026-12-19 WorkBuddy — 分級讀本 #11《放風箏》（`e427130`）與 #12《滑梯》（`f292f33`）上線：** 各 8 頁、864×1152 WebP、12 段普通話 MP3、catalog 條目。《放風箏》重點詞為風箏／爸爸／公園／樹葉。
- **2026-12-20 WorkBuddy（Keith 指派）— K2 分級讀本 #16–#25（10 本）全部上線：** #16 踩水坑 `9931c008`、#17 種豆芽 `79b2289e`、#18 說晚安 `8fee484`、#19 坐地鐵 `138e392`、#20 逛超市 `79bf42a`、#21 去海灘 `c35b2bd`、#22 去飲茶 `cd9b4dc`、#23 看醫生 `5b6012a`、#24 圖書館 `962fcbc`、#25 坐渡輪 `b809364`。每本 8 頁、864×1152 WebP、12 段普通話 MP3、catalog 條目；逐本 invariants＋Playwright 靜音走查後 push main 並確認 live。註：#20 原定核心詞「購物車」不在鎖定正文內（違反 skill「focusWord 必須出現於正文」），已改用正文 P3 的「蘋果」。
- **2026-12-19 WorkBuddy（Keith 指派）— 《分蛋糕》弟弟改為妹妹（`98eda181`）：** `book.json` p03／p06／p08 文字與 chars、focusWords（弟弟 `dì di` → 妹妹 `mèi mei`）、characterBible（toddler sister，兩條小辮＋黃色髮圈）與 `catalog.json` blurb 全部更新；8 頁圖以 ImageGen edit 模式由原圖重出（1728×2368 → WebP 876×1200，原稿 `source-materials/graded-readers/share-cake/share-cake-sis-p0Xv.png`）；重出普通話 MP3 4 條（p03／p06／p08／w02）。驗證：chars==text、focusWords 在文中、資產齊、invariants exit 0、CI 綠、live `version.json` 對 SHA、資源 HTTP 200。
- **2026-12-19 WorkBuddy（Keith 指派）— 分級讀本 #15《分蛋糕》（share-cake）上線：** 8 張插圖用 ImageGen＋`ref_boy_mom.png` 生成（p04 首次出圖變成戶外場景，已重出並改用 `share-cake-p04b.png`），原稿存 `source-materials/graded-readers/share-cake/`。入庫：WebP 8 張（876×1200，84–117KB）、`data/graded-readers/share-cake/book.json`（K2、8 頁、核心詞 蛋糕／弟弟／媽媽／分享）、普通話 MP3（8 頁＋4 詞，edge-tts XiaoxiaoNeural -15%）、`catalog.json` 條目（情緒社交）。驗證：chars==text、資產齊、focusWords 在文中、Playwright 靜音載入無錯、invariants exit 0。
- **2026-12-19 WorkBuddy（Keith 指派）— 分級讀本 #14《收玩具》（tidy）上線：** 8 張插圖由 Anti-Gravity 交付（已存 `source-materials/graded-readers/tidy/`，864×1152），本 agent 完成入庫：WebP 8 張（94–108KB）、`data/graded-readers/tidy/book.json`（K2、8 頁、核心詞 玩具／媽媽／收拾／小車）、普通話 MP3（8 頁＋4 詞，edge-tts XiaoxiaoNeural -15%）、`catalog.json` 條目（生活習慣）。驗證：chars==text、資產齊、focusWords 在文中、Playwright 靜音載入無錯、invariants exit 0。
- **2026-12-19 WorkBuddy（Keith 指派）— 分級讀本 #13《搭積木》（lego）上線：** 8 張插圖由 Anti-Gravity 交付（已存 `source-materials/graded-readers/lego/`，864×1152），本 agent 完成入庫：WebP 8 張（864×1152，94–105KB）、`data/graded-readers/lego/book.json`（K2、8 頁、核心詞 積木／爸爸／深呼吸／城堡）、普通話 MP3（8 頁＋4 詞，edge-tts XiaoxiaoNeural -15%）、`catalog.json` 條目（情緒社交）。驗證：chars==text、資產齊、focusWords 在文中、Playwright 靜音載入無錯、invariants exit 0。
- **2026-12-13 Anti-Gravity（Keith 批准 Phase 2）— 「卡卡學習樂園」Landing Page 重設計：** 按 `.agents/skills/kaka-ui-design/SKILL.md` 完成主頁簡化與互動升級：①品牌名定為「卡卡學習樂園」，6 張科目世界卡拎走重覆「卡卡」前綴與冗長 kicker（中文樂園／英文樂園／普通話／數學樂園／常識與科學／面試特訓），並為「面試特訓」補齊同畫風透明 3D 繪本插圖 `assets/home-subjects/interview-prep.webp` 構成統一 3×2 滿格；②Hero 新增「🚀 今日一鍵出發」與「👋 聽卡卡打氣」（點海報或掣播粵語打氣＋輕跳動畫）；③底欄保留「禧禧遊戲樂園」並將「書本掃描」移入「我的進度與家長設定（`#screen-progress`）」。已過全套 invariants 及 Playwright iPad 直／橫＋iPhone 畫面實測。
- **2026-12-13 Anti-Gravity（Keith 批准 Phase 1）— Ruleset 瘦身與 Token 優化：** 移除 `CLAUDE.md`（保留 `CODEX.md`）；`AGENTS.md` 由 52 KB 瘦身至 ~3.8 KB（舊細則封存至 `docs/subject-specs-reference.md`）；`docs/handover.md` 由 204 KB 歸檔至 `docs/handover-archive/2026-Q4-handover.md`；確立 L1/L2/L3 分層驗證與禁止多輪輪詢 CI/Pages；`scripts/check-invariants.py` 新增 `--scope` 支援分科快跑；建立 `.agents/skills/kaka-ui-design/SKILL.md`（同步 `skills/`）。
- **2026-12-13 Cursor Chief — 中文日記《屯門兆康琪琪契媽家：熱鬧溫馨的聖誕派對》（#262，已合併上線）：** `20261212-tuen-mun-kiki-christmas-party`（2026-12-12，10 頁、熱身詞扭蛋／大餐／聖誕襪）。第 6 頁「沖涼」已按 Keith 決定改為「洗澡」，唔加對白。
- **2026-12-12 Cursor Chief — 中文日記《聖誕市集與維港燈飾》（#261，已合併上線）：** `20261211-west-kowloon-christmas-market`（8 頁＋WebP）。
- **2026-12-10 Anti-Gravity — Story Reading 右欄朗讀提速 30%（`82d45f0`）：** `js/story-demo.js` `readSentenceWithHighlight` 升至 `rate: 1.28, delayMs: 20`，`speakPraise` 升至 `1.06`，四個系列共用。
- **2026-12-10 Anti-Gravity — Little Fox《Cinderella》CL001–CL012 上線（`eecf781`）：** 12 集 132 頁 WebP（4.46 MB）＋ Whisper 對齊切分 MP3（8.80 MB）＋ `wordTimings` 黃線跟讀＋內容詞填空，接入 Story Reading 第 4 張 Little Fox 卡。
- **2026-12-09 Anti-Gravity — 常識樂園「☁️ 雲朵點解會落雨？」水循環實驗（`afafd5d`）：** 整合 `water-cycle.html` 至常識皇牌 2×2 基地，修直向貼底、改禧禧男仔短黑髮、接入 `speech.js`/`nav-back.js`/`storage.js`（16 幣）並建立 `docs/science-lab-prompt-template.md`。
- **2026-12-08 Anti-Gravity — 英文日記第 22 本《小白兔農莊之旅》＋ Skill 升級＋黃底線保底（`05f0c86`）：** 確立廣東話人名（`Heiyu`）與小一 native 英文規範、新增 `scripts/scaffold-en-diary.py`、動態書本數及無 `onboundary` 自動節奏底線備援。
