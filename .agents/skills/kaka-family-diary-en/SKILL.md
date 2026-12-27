---
name: kaka-family-diary-en
description: Translate or update KAKA Learn English diary stories from the approved Chinese diary using Primary 1 native English, Cantonese character romanization (e.g. Heiyu), and listen-and-fill activities.
---

# KAKA family diary · English

Use this skill (shared single source of truth for **Antigravity, Cursor, and WorkBuddy**) to translate or update KAKA Learn's English diary shelf (`data/family-stories/manifest-en.js`) from the approved Chinese diary (`data/family-stories/manifest.js`). The Chinese diary is the factual source of truth — never invent people, actions, dates, or outcomes. Do **not** translate literally word-for-word; rewrite into natural Primary 1 (age 6) native English.

## Fast-track workflow (Anti-Slop / Poteto-Mode)

1. Follow the **3-line Change Contract** in `AGENTS.md`: for adding/updating a story, write a small ~2.5 KB story JSON and let `scripts/add-family-story-en.mjs` update `data/family-stories/manifest-en.js` automatically (do **not** hand-edit the full `manifest-en.js` or touch `docs/handover.md` for single-session finished translations).
2. Inspect untranslated playable stories and scaffold the target story (newest first):
   ```bash
   python3 scripts/scaffold-en-diary.py --list
   python3 scripts/scaffold-en-diary.py --next        # or pass <story_id>
   ```
3. Write the translated story JSON (single object or array) and insert it in exact Chinese **old → new** order via:
   ```bash
   node scripts/add-family-story-en.mjs <story.json> [--dry-run] [--update]
   ```
4. Copy `date: "YYYY-MM-DD"` verbatim from the Chinese story (required so the date badge renders cleanly below the cover thumbnail).
5. `js/story-demo.js` reads `window.FAMILY_STORIES_EN.length` dynamically — never edit hardcoded book counts.
6. Never restore retired fictional English books (`rainbow-umbrella` or `park-kite` English drafts) to the English shelf.

## Character & family names (Cantonese romanization required)

All Chinese personal names and nicknames **must** use **Hong Kong Cantonese romanization** (never Mandarin Pinyin like `Xiyu`, `Lele`, `Wenwen`, `Qianqian`, `Yangyang`, `Qiaoqiao`, `Chengcheng`, `Langlang`):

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
| 馬叔叔 | `Uncle Ma` | Established family friend |
| 綺雯姨姨 | `Auntie Yee-man` | Cantonese 綺雯 = Yee-man |
| 公公 / 婆婆 | `Gunggung` / `Popo` | Cantonese 公公 / 婆婆 |
| 爺爺 | `Grandpa` | Or `Yeye` when contrasting with `Gunggung` |
| 太婆 | `Great-Grandma` | Xiamen great-grandmother |
| 表舅父 | `Great-Uncle` | Keith-approved English title |
| 大姨媽 | `Big Auntie` | Contrasts with `Auntie Lily` |
| 姨媽 / 莉莉姨媽 | `Auntie Yima` / `Auntie Lily` | Use `Auntie Lily` when 莉莉姨媽 is named |
| 琪琪契媽 | `Godmother Kiki` | Established name in Tuen Mun Christmas story |
| Sandy 姨姨 | `Auntie Sandy` | Keep English name |
| 朗朗表哥 | `Cousin Longlong` | Cantonese 朗朗 = Longlong (never `Langlang`) |
| 咪咪表姐 / Mimi表姐 | `Cousin Mimi` | Always include `Cousin` per Keith's preference |
| 迪迪 | `Dikdik` | Cantonese `dik6 dik6` |
| 樂樂 / 樂樂哥哥 | `Loklok` | Never `Lele` |
| 雯雯 / 雯雯表妹 | `Manman` | Never `Wenwen` |
| 謙謙 | `Himhim` | Never `Qianqian` |
| 洋洋 / 揚揚 / 洋洋媽媽 | `Yeungyeung` / `Yeungyeung's Mom` | Never `Yangyang` |
| 喬喬 | `Kiukiu` | Never `Qiaoqiao` |
| 澄澄 / 晴晴 | `Chingching` | Same person; never `Chengcheng` |
| Hermes | `Hermes` | Keep English name |
| Oli / Oli媽媽 | `Oli` / `Oli's Mom` | Established English name |
| 老師 / 圖書館員 / 護士姐姐 / 醫生 / 工作人員 | `Teacher` / `Librarian` / `Nurse` / `Doctor` / `Staff` (or `Zookeeper`) | Match story role |

### Place names

Keep Hong Kong and GBA place names natural and readable:
- `海之戀` → `Ocean Pride` | `葵芳運動場` → `Kwai Fong Sports Ground` | `荃灣廣場` → `Tsuen Wan Plaza` | `荃灣西` → `Tsuen Wan West`
- `西九文化區` → `West Kowloon Cultural District` | `維港` → `Victoria Harbour` | `屯門兆康` → `Siu Hong, Tuen Mun` | `屯門公路` → `Tuen Mun Road`
- `啟德郵輪碼頭` → `Kai Tak Cruise Terminal` | `馬鞍山` → `Ma On Shan` | `中環 IFC` → `Central IFC` | `皇后像廣場` → `Statue Square`
- `元朗八鄉小白兔農莊` → `Pat Heung Bunny Wonderland` | `香港動植物公園` → `Hong Kong Zoological and Botanical Gardens`
- `港珠澳大橋` → `Hong Kong-Zhuhai-Macao Bridge` | `珠海` → `Zhuhai` | `拱北口岸` → `Gongbei Port` | `澳門` → `Macao`
- `中山` → `Zhongshan` | `深圳` → `Shenzhen` | `山姆超市` → `Sam's Club` | `田野部落農莊` → `Tinye Farm`

## Writing standard: Age 6 / Primary 1 native English speaker

Write at the natural level of a **6-year-old (Primary 1) native English-speaking child**:
- **Natural, lively storytelling**: Use idiomatic everyday P1 English — contractions (`Let's`, `It's`, `didn't`, `we're`), vivid action verbs (`raced`, `spotted`, `scooped`, `splashed`, `cheered`), and warm natural dialogue a 6-year-old actually says. Avoid stiff word-for-word Chinglish or baby-talk fragments.
- **Length guardrails (prevent iPad clipping)**:
  - Keep `sentence` crisp: **1–2 natural sentences** (max ~22–28 words; hard limit 32 words) plus **1 short `dialogue.text`** sentence.
  - Keep `readingPlace` short (`1–28 chars`, e.g. `Ocean Pride`, `West Kowloon`, `Central IFC`) so the reading topbar stays on a single clean line.
  - Keep `place` descriptive for the shelf card.
  - Keep `pages.length` equal to the Chinese source (`6–10` pages).
- **Read-aloud & underline sync**: Speech uses `speakEnglishTerm` (`js/speech.js`), and `js/family-storybook-en.js` highlights words via `onBoundary` with automatic paced yellow-underline fallback. Use normal English punctuation with no unusual inline symbols.

## Page task rules (Word Bank & blanks)

- Each page has **exactly 2 unique English `focusWords`**:
  - Must match `^[A-Za-z][A-Za-z'-]*$` and be **≤ 14 chars** (so 2×2 word-bank buttons never wrap or collide on iPad/iPhone).
  - Each focus word appears in `sentence` (the UI blanks its last whole-word occurrence) in sentence order with no overlap.
  - Prefer high-value P1 vocabulary (actions, feelings, places, things) rather than trivial glue words.
- Provide **2 plausible `distractors`** (≤ 14 chars each) that fit the page theme/grammar, are not equal to either `focusWords`, and do not make the sentence ambiguous.
- Reuse `assets/family-stories/scenes/{id}-pNN.webp` directly; do not redraw scene art.

## Targeted verification (fast & token-saving)

1. Run ONLY the exact checks for story data changes (~2–3 seconds):
   ```bash
   python3 scripts/check-family-stories-en.py
   python3 scripts/verify-changed.py
   ```
2. Only run a Playwright layout probe on `family-storybook-en.html` if you also edited HTML/CSS/JS (not needed for data-only story additions).
3. Commit and push to `main`, then share the playable URL (`https://keithcheungmk.github.io/kaka-learn/family-storybook-en.html`). Do **not** loop-poll CI or `version.json`, and do **not** edit `docs/handover.md` for completed single-session translations.
