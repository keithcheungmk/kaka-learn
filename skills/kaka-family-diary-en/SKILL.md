---
name: kaka-family-diary-en
description: Translate or update KAKA Learn English diary stories from the approved Chinese diary using Primary 1 native English, Cantonese character romanization (e.g. Heiyu), and listen-and-fill activities.
---

# KAKA family diary · English

Use this skill to rapidly translate or update KAKA Learn's English diary shelf (`data/family-stories/manifest-en.js`) from the approved Chinese diary (`data/family-stories/manifest.js`). The Chinese diary is the factual source of truth — never invent people, actions, dates, or outcomes. Do **not** translate literally word-for-word; rewrite into natural Primary 1 (age 6) native English.

## Fast-track workflow (use the scaffold tool)

1. Read `AGENTS.md`, `docs/handover.md`, and `data/family-stories/manifest-en.js` (only read `manifest.js` via `scaffold-en-diary.py` unless inspecting edge cases).
2. Check translation status and pick the next untranslated playable story (newest first):
   ```bash
   python3 scripts/scaffold-en-diary.py --list
   python3 scripts/scaffold-en-diary.py --next        # or pass <story_id>
   ```
3. The scaffold script prints:
   - The Chinese source sentence, dialogue, and scene focus words per page;
   - Verified Cantonese-romanized `characters` & `speakers`;
   - Shared art checks (`assets/family-stories/scenes/{id}-pNN.webp`);
   - The exact insertion point in `window.FAMILY_STORIES_EN` to preserve Chinese **old → new** source order (the shelf reverses display so newest stories appear first).
4. Write the English story object into `data/family-stories/manifest-en.js` at the indicated position and update the `Timeline` table below.
5. `js/story-demo.js` reads `window.FAMILY_STORIES_EN.length` dynamically, so you do **not** need to edit hardcoded book counts when adding books.
6. Never restore retired fictional English books (`rainbow-umbrella` or `park-kite` English drafts) to the English shelf.

## Character & family names (Cantonese romanization required)

All Chinese personal names and nicknames **must** use **Hong Kong Cantonese romanization** (never Mandarin Pinyin like `Xiyu`, `Lele`, `Wenwen`, `Qianqian`, `Yangyang`, `Qiaoqiao`, `Chengcheng`):

| Chinese | English / Cantonese Name | Notes |
|---|---|---|
| 卡卡 | `Karl` | Established English name |
| 禧禧 | `HeiHei` | Exact camel-case required (never `Heihei`) |
| 浠榆 / 浠榆妹妹 | `Heiyu` | Required spelling (`baby Heiyu` / `baby sister Heiyu`; never `Xiyu`) |
| 爸爸 / 傑叔叔 | `Dad` / `Uncle Kit` | Use `Dad` for Karl's father; `Uncle Kit` in HeiHei-led stories |
| 媽媽 / 虹姑姑 | `Mom` / `Auntie Hung` | Use `Mom` for Karl's mother; `Auntie Hung` in HeiHei-led stories |
| 蛙蛙 | `Auntie WaWa` | Or `Mom` when narrated from HeiHei's perspective |
| 耀叔叔 | `Uncle Yiu` | Cantonese 耀 = Yiu |
| 輝叔叔 | `Uncle Fai` | Cantonese 輝 = Fai |
| 公公 / 婆婆 | `Gunggung` / `Popo` | Cantonese 公公 / 婆婆 |
| 爺爺 | `Grandpa` | Or `Yeye` when contrasting with `Gunggung` |
| 姨媽 | `Auntie Yima` | Cantonese 姨媽 |
| Sandy 姨姨 | `Auntie Sandy` | Keep English name |
| 迪迪 | `Dikdik` | Cantonese `dik6 dik6` |
| 樂樂 / 樂樂哥哥 | `Loklok` | Never `Lele` |
| 雯雯 / 雯雯表妹 | `Manman` | Never `Wenwen` |
| 謙謙 | `Himhim` | Never `Qianqian` |
| 洋洋 / 洋洋媽媽 | `Yeungyeung` / `Yeungyeung's Mom` | Never `Yangyang` |
| 喬喬 | `Kiukiu` | Never `Qiaoqiao` |
| 澄澄 | `Chingching` | Never `Chengcheng` |
| Oli / Oli媽媽 | `Oli` / `Oli's Mom` | Established English name |
| 老師 / 圖書館員 / 護士姐姐 / 醫生 / 工作人員 | `Teacher` / `Librarian` / `Nurse` / `Doctor` / `Staff` (or `Zookeeper`) | Match story role |

### Place names across the 23 diary stories

Keep Hong Kong and GBA place names natural and readable:
- `海之戀` → `Ocean Pride` | `葵芳運動場` → `Kwai Fong Sports Ground` | `荃灣廣場` → `Tsuen Wan Plaza` | `荃灣西` → `Tsuen Wan West`
- `啟德郵輪碼頭` → `Kai Tak Cruise Terminal` | `馬鞍山` → `Ma On Shan` | `中環 IFC` → `Central IFC` | `皇后像廣場` → `Statue Square`
- `元朗八鄉小白兔農莊` → `Pat Heung Bunny Wonderland` | `香港動植物公園` → `Hong Kong Zoological and Botanical Gardens`
- `港珠澳大橋` → `Hong Kong-Zhuhai-Macao Bridge` | `珠海` → `Zhuhai` | `拱北口岸` → `Gongbei Port` | `澳門` → `Macao`
- `中山` → `Zhongshan` | `深圳` → `Shenzhen` | `山姆超市` → `Sam's Club` | `田野部落農莊` → `Tinye Farm`

## Writing standard: Age 6 / Primary 1 native English speaker

Write at the natural level of a **6-year-old (Primary 1) native English-speaking child**:
- **Natural, lively storytelling**: Use idiomatic everyday P1 English — contractions (`Let's`, `It's`, `didn't`, `we're`), vivid action verbs (`raced`, `spotted`, `scooped`, `splashed`, `cheered`), and warm natural dialogue a 6-year-old actually says. Avoid stiff word-for-word Chinglish or baby-talk fragments.
- **Length guardrails (prevent iPad clipping)**:
  - Keep `sentence` crisp: **1–2 natural sentences** (max ~22–28 words; hard limit 32 words) plus **1 short `dialogue.text`** sentence.
  - Keep `readingPlace` short (`1–28 chars`, e.g. `Ocean Pride`, `Bunny Wonderland`, `Central IFC`) so the reading topbar stays on a single clean line.
  - Keep `place` descriptive for the shelf card (e.g. `Ocean Pride, Kwai Fong Sports Ground and Tsuen Wan Plaza`).
  - Keep `pages.length` equal to the Chinese source (`6–10` pages).
- **Read-aloud & underline sync**: Speech uses `speakEnglishTerm` (`js/speech.js`, preferring local English voices for native `onboundary`), and `js/family-storybook-en.js` highlights words via `onBoundary` on `#page-reading` and `#task-sentence`, with automatic paced word-by-word yellow underline fallback when a browser/voice omits `onboundary`. Keep normal English punctuation with no unusual inline symbols.

## Page task rules (Word Bank & blanks)

- Each page has **exactly 2 unique English `focusWords`**:
  - Must match `^[A-Za-z][A-Za-z'-]*$` and be **≤ 14 chars** (so 2×2 word-bank buttons never wrap or collide on iPad/iPhone).
  - Each focus word appears in `sentence` (the UI blanks its last whole-word occurrence) in sentence order with no overlap.
  - Prefer high-value P1 vocabulary (actions, feelings, places, things) rather than trivial glue words.
- Provide **2 plausible `distractors`** (≤ 14 chars each) that fit the page theme/grammar, are not equal to either `focusWords`, and do not make the sentence ambiguous.
- Reuse `assets/family-stories/scenes/{id}-pNN.webp` directly; do not redraw scene art.

## Checks & release verification

1. Run content & invariant checks:
   ```bash
   python3 scripts/check-family-stories-en.py
   python3 scripts/check-invariants.py
   node --check data/family-stories/manifest-en.js
   node --check js/family-storybook-en.js
   ```
2. Run headless Chromium checks on `family-storybook-en.html` (and Series shelf `#screen-story-series`) for **iPad portrait (`768×1024`), iPad landscape (`1024×768`), and iPhone (`390×844`)**, verifying zero text clipping, zero button overlap, and working word underline (both `onBoundary` and no-boundary fallback).
3. Update `docs/handover.md`, commit, merge/push to `main`, verify CI green & live `version.json`, and reply with the playable URL. Automated checks do not verify real iPad voice audio/boundary timing.

## Timeline

| Story id | English title | Real date |
|---|---|---|
| `bunny-wonderland-trip` | Pat Heung Bunny Wonderland: Bunny Wonderland Trip | 2026-12-01 |
| `ocean-pride-tsuen-wan-day` | Ocean Pride: A Full Happy Day | 2026-12-05 |
