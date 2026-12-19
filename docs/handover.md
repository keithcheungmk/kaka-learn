# 交接簿 — Cursor Chief · Anti-Gravity · WorkBuddy（活狀態精簡版）

> **2026-12-13 歸檔說明：** 為免每次開工浪費 token，舊紀錄（204 KB）已完整封存至 [`docs/handover-archive/2026-Q4-handover.md`](handover-archive/2026-Q4-handover.md)。本檔只保留現行分工、活認領、待辦及最近改動（維持 ≤ 12 KB）。
> **角色**：**Cursor Chief Lead**（常任 Chief）、**Anti-Gravity**（Keith 指派互補執行）、**WorkBuddy**（token 接棒）；**Codex** 保留但不再主用，只按 Keith 明確指派參與；**Grok** 唯讀顧問。

## 進行中（認領）

| 功能／範圍 | 認領人 | 分支／worktree | 撞車高危檔案 | 狀態 |
|---|---|---|---|---|
| （目前無活認領） | — | — | — | — |

## 待 Keith 話事

- **中文日記《西九文化區：聖誕市集與維港燈飾》（PR #261）**：待 Keith 確認是否正式上架。
- **中文日記《屯門兆康琪琪契媽家：熱鬧溫馨的聖誕派對》**：待 Keith 確認是否正式上架；第 6 頁學詞已按 Keith 決定改為「洗澡」。
- **Phase 2 Landing Page 與各遊戲版面重設計**：已確認沿用「卡卡學習樂園」品牌名與現有繪本畫風、保留「禧禧遊戲樂園」、將「書本掃描」移入家長／進度頁；待實作。

## Agent backlog

- **英文日記後續 21 本**（由第 21 本 `central-christmas-family` 起，按 `.agents/skills/kaka-family-diary-en/SKILL.md` 與 `scripts/scaffold-en-diary.py` 推進）。
- **Cinderella（CL001–CL012）** 132 段逐頁切音與真機 iPad 播放人耳抽查。
- **水循環實驗（`water-cycle.html`）** 真機 iPad 觸控與語音覆核。

## 最近改動（精簡摘要）

- **2026-12-20 WorkBuddy（Keith 指派）— K2 分級讀本 #16–#25（10 本）全部上線：** #16 踩水坑 `9931c008`、#17 種豆芽 `79b2289e`、#18 說晚安 `8fee484`、#19 坐地鐵 `138e392`、#20 逛超市 `79bf42a`、#21 去海灘 `c35b2bd`、#22 去飲茶 `cd9b4dc`、#23 看醫生 `5b6012a`、#24 圖書館 `962fcbc`、#25 坐渡輪 `b809364`。每本 8 頁、864×1152 WebP、12 段普通話 MP3、catalog 條目；逐本 invariants＋Playwright 靜音走查後 push main 並確認 live。註：#20 原定核心詞「購物車」不在鎖定正文內（違反 skill「focusWord 必須出現於正文」），已改用正文 P3 的「蘋果」。
- **2026-12-20 WorkBuddy（Keith 指派）— 分級讀本 #25《坐渡輪》（`ferry`）上線：** 8 頁插圖（ImageGen＋角色參考圖，864×1152 WebP）、`book.json`（K2、8 頁、4 核心詞）、普通話 MP3 12 段（edge-tts XiaoxiaoNeural -15%）、`catalog.json` 條目。驗證：chars==text、focusWords 在文中、資產齊、Playwright 靜音走查乾淨、invariants exit 0。
- **2026-12-20 WorkBuddy（Keith 指派）— 分級讀本 #24《圖書館》（`library`）上線：** 8 頁插圖（ImageGen＋角色參考圖，864×1152 WebP）、`book.json`（K2、8 頁、4 核心詞）、普通話 MP3 12 段（edge-tts XiaoxiaoNeural -15%）、`catalog.json` 條目。驗證：chars==text、focusWords 在文中、資產齊、Playwright 靜音走查乾淨、invariants exit 0。
- **2026-12-20 WorkBuddy（Keith 指派）— 分級讀本 #23《看醫生》（`doctor`）上線：** 8 頁插圖（ImageGen＋角色參考圖，864×1152 WebP）、`book.json`（K2、8 頁、4 核心詞）、普通話 MP3 12 段（edge-tts XiaoxiaoNeural -15%）、`catalog.json` 條目。驗證：chars==text、focusWords 在文中、資產齊、Playwright 靜音走查乾淨、invariants exit 0。
- **2026-12-20 WorkBuddy（Keith 指派）— 分級讀本 #22《去飲茶》（`dim-sum`）上線：** 8 頁插圖（ImageGen＋角色參考圖，864×1152 WebP）、`book.json`（K2、8 頁、4 核心詞）、普通話 MP3 12 段（edge-tts XiaoxiaoNeural -15%）、`catalog.json` 條目。驗證：chars==text、focusWords 在文中、資產齊、Playwright 靜音走查乾淨、invariants exit 0。
- **2026-12-20 WorkBuddy（Keith 指派）— 分級讀本 #21《去海灘》（`beach`）上線：** 8 頁插圖（ImageGen＋角色參考圖，864×1152 WebP）、`book.json`（K2、8 頁、4 核心詞）、普通話 MP3 12 段（edge-tts XiaoxiaoNeural -15%）、`catalog.json` 條目。驗證：chars==text、focusWords 在文中、資產齊、Playwright 靜音走查乾淨、invariants exit 0。
- **2026-12-20 WorkBuddy（Keith 指派）— 分級讀本 #20《逛超市》（`supermarket`）上線：** 8 頁插圖（ImageGen＋角色參考圖，864×1152 WebP）、`book.json`（K2、8 頁、4 核心詞）、普通話 MP3 12 段（edge-tts XiaoxiaoNeural -15%）、`catalog.json` 條目。驗證：chars==text、focusWords 在文中、資產齊、Playwright 靜音走查乾淨、invariants exit 0。
- **2026-12-20 WorkBuddy（Keith 指派）— 分級讀本 #19《坐地鐵》（`mtr`）上線：** 8 頁插圖（ImageGen＋角色參考圖，864×1152 WebP）、`book.json`（K2、8 頁、4 核心詞）、普通話 MP3 12 段（edge-tts XiaoxiaoNeural -15%）、`catalog.json` 條目。驗證：chars==text、focusWords 在文中、資產齊、Playwright 靜音走查乾淨、invariants exit 0。
- **2026-12-20 WorkBuddy（Keith 指派）— 分級讀本 #18《說晚安》（`bedtime`）上線：** 8 頁插圖（ImageGen＋角色參考圖，864×1152 WebP）、`book.json`（K2、8 頁、4 核心詞）、普通話 MP3 12 段（edge-tts XiaoxiaoNeural -15%）、`catalog.json` 條目。驗證：chars==text、focusWords 在文中、資產齊、Playwright 靜音走查乾淨、invariants exit 0。
- **2026-12-20 WorkBuddy（Keith 指派）— 分級讀本 #17《種豆芽》（`seed`）上線：** 8 頁插圖（ImageGen＋角色參考圖，864×1152 WebP）、`book.json`（K2、8 頁、4 核心詞）、普通話 MP3 12 段（edge-tts XiaoxiaoNeural -15%）、`catalog.json` 條目。驗證：chars==text、focusWords 在文中、資產齊、Playwright 靜音走查乾淨、invariants exit 0。
- **2026-12-20 WorkBuddy（Keith 指派）— 分級讀本 #16《踩水坑》（`rain-puddle`）上線：** 8 頁插圖（ImageGen＋角色參考圖，864×1152 WebP）、`book.json`（K2、8 頁、4 核心詞）、普通話 MP3 12 段（edge-tts XiaoxiaoNeural -15%）、`catalog.json` 條目。驗證：chars==text、focusWords 在文中、資產齊、Playwright 靜音走查乾淨、invariants exit 0。
- **2026-12-19 WorkBuddy（Keith 指派）— 《分蛋糕》弟弟改為妹妹（`98eda181`）：** `book.json` p03／p06／p08 文字與 chars、focusWords（弟弟 `dì di` → 妹妹 `mèi mei`）、characterBible（toddler sister，兩條小辮＋黃色髮圈）與 `catalog.json` blurb 全部更新；8 頁圖以 ImageGen edit 模式由原圖重出（1728×2368 → WebP 876×1200，原稿 `source-materials/graded-readers/share-cake/share-cake-sis-p0Xv.png`）；重出普通話 MP3 4 條（p03／p06／p08／w02）。驗證：chars==text、focusWords 在文中、資產齊、invariants exit 0、CI 綠、live `version.json` 對 SHA、資源 HTTP 200。
- **2026-12-19 WorkBuddy（Keith 指派）— 分級讀本 #15《分蛋糕》（share-cake）上線：** 8 張插圖用 ImageGen＋`ref_boy_mom.png` 生成（p04 首次出圖變成戶外場景，已重出並改用 `share-cake-p04b.png`），原稿存 `source-materials/graded-readers/share-cake/`。入庫：WebP 8 張（876×1200，84–117KB）、`data/graded-readers/share-cake/book.json`（K2、8 頁、核心詞 蛋糕／弟弟／媽媽／分享）、普通話 MP3（8 頁＋4 詞，edge-tts XiaoxiaoNeural -15%）、`catalog.json` 條目（情緒社交）。驗證：chars==text、資產齊、focusWords 在文中、Playwright 靜音載入無錯、invariants exit 0。
- **2026-12-19 WorkBuddy（Keith 指派）— 分級讀本 #14《收玩具》（tidy）上線：** 8 張插圖由 Anti-Gravity 交付（已存 `source-materials/graded-readers/tidy/`，864×1152），本 agent 完成入庫：WebP 8 張（94–108KB）、`data/graded-readers/tidy/book.json`（K2、8 頁、核心詞 玩具／媽媽／收拾／小車）、普通話 MP3（8 頁＋4 詞，edge-tts XiaoxiaoNeural -15%）、`catalog.json` 條目（生活習慣）。驗證：chars==text、資產齊、focusWords 在文中、Playwright 靜音載入無錯、invariants exit 0。
- **2026-12-19 WorkBuddy（Keith 指派）— 分級讀本 #13《搭積木》（lego）上線：** 8 張插圖由 Anti-Gravity 交付（已存 `source-materials/graded-readers/lego/`，864×1152），本 agent 完成入庫：WebP 8 張（864×1152，94–105KB）、`data/graded-readers/lego/book.json`（K2、8 頁、核心詞 積木／爸爸／深呼吸／城堡）、普通話 MP3（8 頁＋4 詞，edge-tts XiaoxiaoNeural -15%）、`catalog.json` 條目（情緒社交）。驗證：chars==text、資產齊、focusWords 在文中、Playwright 靜音載入無錯、invariants exit 0。
- **2026-12-13 Anti-Gravity（Keith 批准 Phase 2）— 「卡卡學習樂園」Landing Page 重設計：** 按 `.agents/skills/kaka-ui-design/SKILL.md` 完成主頁簡化與互動升級：①品牌名定為「卡卡學習樂園」，6 張科目世界卡拎走重覆「卡卡」前綴與冗長 kicker（中文樂園／英文樂園／普通話／數學樂園／常識與科學／面試特訓），並為「面試特訓」補齊同畫風透明 3D 繪本插圖 `assets/home-subjects/interview-prep.webp` 構成統一 3×2 滿格；②Hero 新增「🚀 今日一鍵出發」與「👋 聽卡卡打氣」（點海報或掣播粵語打氣＋輕跳動畫）；③底欄保留「禧禧遊戲樂園」並將「書本掃描」移入「我的進度與家長設定（`#screen-progress`）」。已過全套 invariants 及 Playwright iPad 直／橫＋iPhone 畫面實測。
- **2026-12-13 Anti-Gravity（Keith 批准 Phase 1）— Ruleset 瘦身與 Token 優化：** 移除 `CLAUDE.md`（保留 `CODEX.md`）；`AGENTS.md` 由 52 KB 瘦身至 ~3.8 KB（舊細則封存至 `docs/subject-specs-reference.md`）；`docs/handover.md` 由 204 KB 歸檔至 `docs/handover-archive/2026-Q4-handover.md`；確立 L1/L2/L3 分層驗證與禁止多輪輪詢 CI/Pages；`scripts/check-invariants.py` 新增 `--scope` 支援分科快跑；建立 `.agents/skills/kaka-ui-design/SKILL.md`（同步 `skills/`）。
- **2026-12-13 Cursor Chief — 中文日記《屯門兆康琪琪契媽家：熱鬧溫馨的聖誕派對》PR：** 新增 `20261212-tuen-mun-kiki-christmas-party`（2026-12-12，10 頁、熱身詞扭蛋／大餐／聖誕襪）。正文按交接包原文（每頁兩句），第 6 頁「沖涼」已按 Keith 決定改為「洗澡」，唔加對白。10 張場景圖已轉 WebP。**唔 merge、唔部署 Pages**，等 Keith 批准。
- **2026-12-12 Cursor Chief — 中文日記《聖誕市集與維港燈飾》（PR #261）：** 新增 `20261211-west-kowloon-christmas-market`（8 頁＋WebP），待 Keith 批准上架。
- **2026-12-10 Anti-Gravity — Story Reading 右欄朗讀提速 30%（`82d45f0`）：** `js/story-demo.js` `readSentenceWithHighlight` 升至 `rate: 1.28, delayMs: 20`，`speakPraise` 升至 `1.06`，四個系列共用。
- **2026-12-10 Anti-Gravity — Little Fox《Cinderella》CL001–CL012 上線（`eecf781`）：** 12 集 132 頁 WebP（4.46 MB）＋ Whisper 對齊切分 MP3（8.80 MB）＋ `wordTimings` 黃線跟讀＋內容詞填空，接入 Story Reading 第 4 張 Little Fox 卡。
- **2026-12-09 Anti-Gravity — 常識樂園「☁️ 雲朵點解會落雨？」水循環實驗（`afafd5d`）：** 整合 `water-cycle.html` 至常識皇牌 2×2 基地，修直向貼底、改禧禧男仔短黑髮、接入 `speech.js`/`nav-back.js`/`storage.js`（16 幣）並建立 `docs/science-lab-prompt-template.md`。
- **2026-12-08 Anti-Gravity — 英文日記第 22 本《小白兔農莊之旅》＋ Skill 升級＋黃底線保底（`05f0c86`）：** 確立廣東話人名（`Heiyu`）與小一 native 英文規範、新增 `scripts/scaffold-en-diary.py`、動態書本數及無 `onboundary` 自動節奏底線備援。
