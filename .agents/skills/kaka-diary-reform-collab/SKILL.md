---
name: kaka-diary-reform-collab
description: "多工具（如 Anti-Gravity 與 WorkBuddy）同時處理 kaka-learn 家庭故事書時的簡明防撞守則。"
---
# 卡卡家庭故事多工具防撞簡規

> 全書架 31 篇舊故事已於 `5afd8f2` 全部完成改革，舊版「逐批認領＋handover 登記表」已退役。日常加新日記請直接跟 `.agents/skills/kaka-diary-story-reform/SKILL.md`。

## 並發防撞 4 條鐵律

1. **先同步 `origin/main`**：動手前先拉最新 `main` 並檢查有冇進行中嘅日記 PR，唔好喺舊提交上重做。
2. **一篇故事只歸一邊**：同一時間只有一個工具改動 `js/family-storybook.js`、`js/family-story-write.js`、`css/family-storybook.css` 等共用程式。
3. **經腳本附加資料，唔手改大檔**：新增日記一律用 `node scripts/add-family-story.mjs <story.json>` 附加至 `manifest.js` 及補齊 `xiamen-write-chars.js`，並由 `python3 scripts/verify-changed.py` 驗收（唔使改測試腳本，大幅減低合併衝突）。
4. **帶圖日記主力用原生 `git push` 工具**：含二進位 `.webp` 場景圖嘅新日記由 Anti-Gravity 等具直接 `git push` 權限嘅環境提交；若另一工具只負責文稿／驗收，只交 3 KB 故事 JSON 或體驗意見，唔經 base64 繞路推送圖片。
