---
name: kaka-family-diary-en
description: Translate or update KAKA Learn English diary stories from the approved Chinese diary, with listen-and-fill English activities.
---

# KAKA family diary · English

Use this skill to make or update the English edition of KAKA diary stories. The Chinese diary in `data/family-stories/manifest.js` is the source of truth. Do not invent people, actions, dates, or outcomes. Do not translate the Chinese skill word for word.

## Source and order

1. Read `AGENTS.md`, `docs/handover.md`, `docs/family-story-character-bible.md`, `skills/kaka-family-diary/SKILL.md`, `data/family-stories/manifest.js`, `data/family-stories/manifest-en.js`, and `js/family-storybook-en.js`.
2. Translate only an already approved Chinese diary story. Keep the same `id`, `date`, page count, page order, and scene images.
3. New English diary books are appended to `FAMILY_STORIES_EN`. The shelf numbers visible stories `01, 02…` in source order, then reverses the display so the newest book is on top.
4. The English shelf shows real diary stories only. Do not restore the retired fictional English books `rainbow-umbrella` or `park-kite`.

## Language and names

- Write short, natural English a 4-year-old can hear and fill in. Prefer one or two short sentences plus one short character line on each page. Use everyday words such as toys, jump, photo, run, eat, play and home.
- English character names stay stable:
  - 卡卡 → Karl
  - 禧禧 → HeiHei
  - 爸爸 → Dad
  - 媽媽 → Mom
  - 浠榆妹妹 → baby sister Xiyu
  - 迪迪 → Didi
  - 樂樂哥哥 → Lele
  - 雯雯表妹 → cousin Wenwen
  - Sandy 姨姨 → Auntie Sandy
- Keep place names readable: Ocean Pride, Kwai Fong, Tsuen Wan, Tsuen Wan Plaza.
- Read-aloud uses `speakEnglishTerm` / en-US. Do not use Cantonese or Mandarin TTS on this English shelf.

## Page task

- Each page has exactly two unique English focus words that each appear once in the sentence, in sentence order, with no overlap.
- Each focus word is a simple English word matching `^[A-Za-z][A-Za-z'-]*$`.
- Give at least two plausible distractors that are not the focus words and that still fit the picture.
- Reuse `assets/family-stories/scenes/{id}-pNN.webp`. Do not redraw unless the Chinese page image itself is being replaced.
- Page progress uses `pages.length`. Diary stories stay within 6–10 pages.
- The reading top bar uses a short title such as `Ocean Pride: A Full Happy Day`. Keep the full place name on the shelf card. The Hear button must sit below the fill sentence, never on top of the words.

## Checks

Run `python3 scripts/check-family-stories-en.py`, `python3 scripts/check-invariants.py`, and `node --check js/family-storybook-en.js`. Then open the English diary shelf, play the changed book with muted audio, and check the series card, library, reading, fill-in, next page, and back path. Automated checks do not prove iPad voice quality.

## Timeline

| Story id | English title | Real date |
|---|---|---|
| `ocean-pride-tsuen-wan-day` | Ocean Pride: A Full Happy Day | 2026-12-05 |
