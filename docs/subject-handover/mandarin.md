# 普通話交接

基準：2026-12-01，main `24baed6`，公開 `version.json` 同版。由 Codex 按 Keith 指派檢視。下一位為 Cursor Chief 或 WorkBuddy（接棒時）。

## 入口與程式

- 首頁進入 `pth-demo.html`；流程在 `js/pth-demo.js`，題組在 `js/pth-content.js`，拼音標示在 `js/pth-pinyin.js`，播放及互斥在 `js/pth-audio.js`，詞音清單在 `js/pth-word-audio.js`，進度及獎勵在 `js/pth-progress.js`。
- 一般中文詞牆另有 `js/words-mandarin.js` 和 `assets/chinese-mandarin/`；它不代表紅橙輯及所有配砌玩法均有普通話。不可將粵語音檔冒充普通話。

## 已核查與接手重點

- `node scripts/test-pth-content.mjs`、`node scripts/test-pth-model.mjs`、`node scripts/test-chinese-mandarin.mjs` 通過。內容測試檢查 23 段影片、69 個詞、7 組各 10 題及進度／獎勵；不代表逐段人耳聽審或實機驗收。
- `js/pth-demo.js` 的 guest 使用記憶體 `guestStore`，並顯示離開後不保留進度。Keith 曾說小訪客可將進度保存在自己設備；現有普通話行為可能與這個方向不一致。先核對現行 profile 選擇與該要求的適用範圍，再按指示設計本機保存和遷移，避免影響卡卡、禧禧資料；不要聲稱 guest 已持久化。
- 驗證固定音檔、錯誤提示及聲音互斥時，分清資源存在、模擬播放、真人聽審及 iPad 實測。
