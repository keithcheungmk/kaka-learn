---
name: kaka-diary-reform-collab
description: 當 WorkBuddy 與 AntiGravity 可能同時改革 kaka-learn 家庭故事書的日記故事時使用。用來分工、認領故事和共用檔案，避免兩邊改同一批故事或互相覆蓋。
---

# 卡卡日記改革協同

兩個工具同時做日記改革時，先按這份技能分工。產品效果仍跟「卡卡日記故事改革」：只改 Keith 點名的故事，寫字用兩字詞，預設普通話朗讀，體驗驗收結論是「通過」才可以合併或上線。

這份技能不能鎖住檔案。兩邊都要在改檔前讀同一份認領，並把自己的認領寫上去。

正式書架：https://keithcheungmk.github.io/kaka-learn/family-storybook.html
打開書架後，再點故事。不要給帶故事 hash 的連結。

## 先核對現況

1. 以最新 `origin/main` 為準，不要只信 `docs/handover.md` 的舊句子。
2. 看 `data/family-stories/manifest.js` 裏哪些故事已有 `readAloudDefault` 和 `writeWords`。已有這兩個欄位的故事，不要重做。
3. 看有沒有未合併、而且改到日記改革的 pull request。有的話，先看它改了哪些故事和哪些檔案。
4. 讀 `docs/handover.md` 的「進行中（認領）」。若認領表比 `main` 舊，以 `main` 為準，並在回覆裏指出認領表過時。

截至 2026-12-27 中午，`main` 是 `b599a4e`。已完成改革的是這六篇：

- `20261211-west-kowloon-christmas-market`：滿足、海風、小船
- `20261212-tuen-mun-kiki-christmas-party`：玩具、打氣、泡泡
- `20261213-tseung-kwan-o-cycling`：追趕、森林、夕陽
- `20261214-panda-place-birthday-beyblade`：慶祝、聊天、回合
- `20261218-xiamen-family-trip-part1`：方便、街道、美食
- `20261219-xiamen-family-trip-part2`：自拍、院子、草地

寫字詞必須剛好兩個字。不要把單字支援加回去。

## 沒有指定範圍就停

Keith 沒有指定下一批故事之前，不要改任何尚未改革的故事。

如果 Keith 叫兩邊做同一批故事，不要兩邊都開工。先回覆 Keith，請他把故事拆成兩組，並指定共用程式由哪一邊改。未拆開之前，只核對現況，不改檔。

## 分工

- 每篇故事只歸一邊。
- 同一時間，共用程式只歸一邊。共用檔案是：
  - `data/family-stories/manifest.js`
  - `data/family-stories/xiamen-write-chars.js`
  - `js/family-storybook.js`
  - `js/family-story-write.js`
  - `css/family-storybook.css`
  - `scripts/check-family-stories.py`
  - `scripts/test-family-storybook.mjs`
- 不同故事也會改同一個 `manifest.js` 和筆畫字庫。所以另一邊在共用檔案被佔用時，只可以準備自己那組的兩字詞和所需筆畫清單，不要提交這些共用檔案。
- 共用改動合併後，另一邊從最新的 `main` 重新開始，再把自己那組寫進去。
- 一邊做故事時，另一邊可以驗收對方的預覽，但不要同時改同一批檔案。

## 認領

改檔前，在 `docs/handover.md` 的「進行中（認領）」寫一行，包括：

- 自己的署名：`WorkBuddy` 或 `Anti-Gravity`
- 自己負責的故事 id
- 分支名稱
- 會改的共用檔案
- 狀態：準備中、製作中、待驗收、已合併

如果表上已有另一邊認領了同一篇故事，或認領了你要改的共用檔案，就停下來，不要覆蓋對方的認領。

分支名稱要看得出是哪一邊、哪幾篇，例如 `workbuddy/diary-...` 或 `antigravity/diary-...`。

不要在對方未提交的工作上繼續改。從乾淨的最新 `main` 開自己的分支。

## 合併和上線

- 開 pull request 前，先把最新的 `main` 併入自己的分支。若有衝突，保留對方已合併的故事和兩字詞，不要改回單字。
- 同一時間只合併一邊。另一邊等這次合併進入 `main` 之後，再更新自己的分支。
- 不要直接推 `main`。舊的開工指令若寫「檢查全綠就推 `main`」，日記改革不要跟那一句。
- 有可操作預覽或 pull request 時，要體驗驗收結論「通過」，才可以合併或上線。結論是「要改」就先改，再驗。不要只因檢查全綠就合併。
- 沒有 Keith 要求合併或上線時，不要自行合併。
- 預覽給 GitHub Pages PR 預覽書架（`https://keithcheungmk.github.io/kaka-learn/pr-preview/pr-<PR編號>/family-storybook.html`，由 `.github/workflows/pr-preview.yml` 自動部署並留言），打開後再點故事。不要給帶故事 hash 的連結，不要用 jsdelivr 或 raw.githack。
- 上線後把正式書架連結交給 Keith。不要重跑大型核對，也不要逐張打開故事圖。

## 收工

更新認領表：寫明已完成哪幾篇、共用檔案是否已釋放、下一組是否仍等 Keith 指定。不要把已完成的故事繼續標成待做。

回覆用香港正式書面中文。只講自己負責的故事、有沒有碰到另一邊的認領、預覽書架，以及還在等甚麼。
