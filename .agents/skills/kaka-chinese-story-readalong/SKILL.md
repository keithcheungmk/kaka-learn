---
name: kaka-chinese-story-readalong
description: Implement or review synchronized Cantonese word-by-word highlighting in KAKA Learn Chinese stories, including story text, fill-in activities and scanned reading pages.
---

# 中文故事朗讀跟讀黃線

Use for adding, fixing or reviewing Chinese story read-along in KAKA Learn. The accepted Central Christmas prototype is the interaction reference: as Cantonese narration reads, a yellow underline follows the current **word**, not the entire sentence. Existing story text, learning progress and game behaviour must remain intact. Follow the user's current scope and the repository's `AGENTS.md` and `docs/handover.md`; do not infer permission to publish.

## Inspect before changing

1. Check the current implementation and live or local behaviour, not just the prototype. Inventory all stories and pages in scope and their read-along support; identify each reader's entry, automatic page narration, replay, navigation and completion paths. Family stories, four-panel stories and red-series pages may have different implementations. A scan's printed image cannot be independently underlined unless it has aligned text or overlays; identify the actual readable text and explain any transcription used. Check each transcription against the source; do not invent text for unreadable pages.
2. Inspect source data and its meaning before treating it as word boundaries. Central Christmas uses individually segmented `tiles`, but all eight pages of `zhuhai-two-day` were recorded with a whole sentence as one tile. `tiles` are not guaranteed to be individual words. Check other stories and pages, including punctuation, dialogue, names, dates, repeated words and mixed-script text; preserve exact displayed text.
3. Trace the speech source and its timing events on the target browser and voice. Mock boundaries establish event handling only; they do not establish that actual Cantonese speech supplies accurate word boundaries. When reliable timing is unavailable, do not invent a moving underline and claim synchronization. Make the limitation or fallback clear and retain usable replay and reading.

## Implement and check behaviour

- Keep a mapping from the spoken text to visible word spans and, when applicable, task text and blank slots. Only the currently spoken word should be underlined; a blank can be indicated without revealing its answer. Never treat a multiword sentence as a single word. A meaningful date or name can span multiple characters; do not use an arbitrary character limit as a definition of a word.
- Ensure narration and offsets correspond to the actual displayed text, including dialogue, punctuation and repeated words. The task sentence may differ from the full narration: use an explicit alignment rather than assuming offsets always match. Do not change the learning answers or unlock logic.
- When the reader opens a page, start narration where browser policy permits and respect existing mute and audio coordination. Support replay and stop or clear stale highlighting on completion, errors, interruption, leaving and page changes. Do not let callbacks from a previous utterance affect the current page or allow overlapping audio. If autoplay is blocked, provide a usable manual playback path.
- Check word segmentation and support status for every page in scope, using a complete data scan or per-page inspection, and exercise representative pages in each affected reader with real story data. Cover Central Christmas and all eight full-sentence-tile Zhuhai pages, dialogue, unfilled, correctly filled and incorrectly filled slots, repeated replay, page transitions, cancellation, mute and missing or inaccurate boundary events. A wrong answer must not appear to match the spoken correct word. Assert the actual highlighted text and range, including that long multiword sentences are not one active span. Check iPad portrait and landscape and the relevant phone layout.
- Run the applicable project checks and focused browser tests. Exercise the actual speech/voice on the target device and browser when available, comparing the moving underline against what is heard. If physical iPad or actual audio timing was not checked, report it as unverified; do not call mocked speech or viewport emulation a real-device test.

## Report

State which readers and pages were checked, whether narration and yellow underlines actually follow the spoken words, what happens when timing is unavailable, and any device or audio limitations. Distinguish local changes, PR, merged code and live deployment. Do not describe all Chinese stories as covered unless all relevant reader paths and content have been checked.
