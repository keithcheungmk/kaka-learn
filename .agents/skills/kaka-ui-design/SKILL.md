---
name: kaka-ui-design
description: Visual and UX design standards for KAKA Learn ("卡卡學習樂園") landing page and subject game screens — warm picture-book style, simplified hierarchy, interactive polish, and iPad-first layouts.
---

# 卡卡學習樂園 · UI 與版面設計規範

Use this skill whenever redesigning the landing page (`index.html`), subject hubs, or individual game screens across Cursor, Anti-Gravity, and WorkBuddy.

## 1. Brand & Visual Identity

- **Official Name**: **「卡卡學習樂園」** (`KAKA Learn`).
- **Graphic Style**: Keep the **existing warm picture-book illustration style** (soft sunlit sky/paper backgrounds, warm friendly rounded illustrations, clear dark-ink contrast on light surfaces or crisp white/gold on deep-navy reading shells). Never replace illustrations with generic corporate gradients or dark neon AI templates.
- **Subject Accent Palette**: Each subject keeps its recognizable family color so a 4-year-old identifies it at a glance, while sharing unified chrome (radius, shadow, topbar height, typography scale, and tactile tap feedback).

## 2. Landing Page (`#screen-home`) Standards

- **Zero Redundant Brand Prefix**: The hero already states **「卡卡學習樂園」**; subject world cards must NOT repeat 「卡卡」 on every card. Use crisp 2–4 character titles with matching picture-book artwork:
  - `中文樂園` · `英文樂園` · `普通話` · `數學樂園` · `常識與科學` · `面試特訓`
- **Clean 3×2 World Grid**: All 6 subject cards share identical visual anatomy (matching illustration slot + bold short title + at most 1 short subtitle + top-right daily coin/progress pill). Every card must have a real illustration (no bare emoji-only orphan card).
- **Interactive Welcome / Quick-Play**: Pair the warm hero illustration with a compact interactive greeting / "今日任務 · 繼續玩" action so Kaka can tap once to jump straight into an uncompleted daily activity or tap Kaka for an encouraging Cantonese greeting.
- **Keep & Tuck Rules**:
  - **Keep** `禧禧遊戲樂園` as a friendly compact shortcut on the landing page.
  - **Move** `書本掃描` (and adult/utility links) into the **Parent / Progress Settings** view (`我的進度` / profile modal) so 4-year-olds don't mis-tap utility pages.
  - Consolidate `換小朋友` / `我的進度` cleanly with the top-bar profile chip instead of duplicating extra buttons at the bottom.

## 3. Unified Game Screen Standards

- **1-Level Topbar**: Left `← <Parent>` button (`nav-back.js`), centered short title, right compact progress/star/coin pill.
- **Touch & TV Friendly**: Generous tap targets (≥ 48px), springy tactile press feedback (`transform` / subtle highlight), **no drag-and-drop** in preschool / Common Sense modes (use tap-to-match or large sliders).
- **Viewport Discipline**: iPad portrait (`768×1024`), iPad landscape (`1024×768`), and iPhone (`390×844`) must have zero clipped text and zero overlapping buttons. Never hide overflow with `overflow: hidden` when content can exceed the box.
