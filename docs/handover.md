# 交接簿 — Cursor Chief ⇄ WorkBuddy 接棒（＋專科 Leads／Grok 顧問）

**2026-12-12 Cursor Chief — 中文日記《西九文化區：聖誕市集與維港燈飾》PR（Keith 未批准上架）：** 新增 `20261211-west-kowloon-christmas-market`（2026-12-11，8 頁、熱身詞野餐／聖誕樹／聖誕鐘）。正文按交接包，只把每頁兩個句號改成一頁一句、第 6 頁「小船長」改「船長」以免「小船」重複空格，第 2 頁用正體「來」。8 張場景圖已轉 WebP。**唔 merge、唔部署 Pages**，等 Keith 批准。

**2026-12-10 Anti-Gravity（Keith 指派）— Story Reading 右欄「Read this sentence」朗讀提速約 30%：** Keith 實測反映右手邊填空句逐字朗讀太慢。已將 `js/story-demo.js` `readSentenceWithHighlight` 由 `rate: 0.98`（每字預設 80ms 延遲）提升約 30% 至 `rate: 1.28, delayMs: 20`（`speakPraise` 亦由 `0.82` 升至 `1.06`），全套 Carter Family / Magic Marker / Wacky Ricky / Cinderella 共用受惠。已過 `test-story-mission.mjs` 及 `check-invariants.py`（61 項）。

**2026-12-10 Anti-Gravity（Keith 批准）— Little Fox Level 3《Cinderella》（`CL001–CL012`）上線 Story Reading：** 從 T7《Cinderella》12 份 PDF 同 12 個整集 MP3 抽出 132 頁 WebP（4.46 MB）及用 Whisper.cpp 靜音對齊切分成 132 段逐頁 MP3（12.16 MB）與 `wordTimings`；以 `scripts/build-cinderella-site-data.py` 套用內容詞填空規則（排除 `Ella / Cinderella / Prince / King / Queen / Father` 等人名稱謂）產出 `data/cinderella-manifest.js`。已接入 `js/story-demo.js`（第 4 張 Little Fox 卡，啟用黃底線逐字跟讀＋★ 完成星）、`index.html`、`scripts/check-invariants.py` 及 `scripts/test-story-mission.mjs`。已過全套靜態檢查與 Playwright iPad 直／橫＋iPhone 實測；132 段逐頁切音與真機 iPad 播放仍待人耳覆聽抽查。

**2026-12-09 Anti-Gravity（Keith 指派）— 常識樂園「☁️ 雲朵點解會落雨？」水循環互動科學實驗（`water-cycle.html`）：** 整合 Keith 提供的 `kaka-science-water-cycle-v2` 原型至常識樂園 `featured` 2×2 互動基地（`data/common-sense-catalog.js`、`css/common-sense.css` 改 701–1100px 2 欄防孤兒；`js/common-sense.js`、`scripts/test-common-sense.mjs` 總幣升至 16）：①修正 SVG `preserveAspectRatio="xMidYMax meet"` 解決 iPad 直向露藍底；②將禧禧改為男仔短黑髮（移除丸子頭）；③接入 `js/speech.js`、`js/nav-back.js` 返回 `common-sense.html` 及 `js/storage.js` 獨立幣 `common-sense-water-cycle`（兼存彩虹次數）；④同步整理 `docs/science-lab-prompt-template.md` 供後續科學實驗沿用。已過 `test-common-sense.mjs`、`test-storage.mjs`、`check-invariants.py`（61 項）及 Playwright iPad 直／橫＋iPhone 實測；真機 iPad 觸控及語音未驗。

**2026-12-08 Anti-Gravity（Keith 指派）— 英文日記朗讀黃底線保底同步＋本地英語優先：** Keith 實測反映無顯示跟讀底線（因部分瀏覽器／遠端語音唔發 `onboundary`）。已修：①`js/speech.js` `pickEnglishVoice()` 優先揀 `localService` 英文女聲、`speakEnglishTerm` 補上 `onStart`；②`js/family-storybook-en.js` 採 `onBoundary` 優先＋「420ms 無 boundary 自動切入按字長／標點節奏逐字黃底線（`.reading-current`）」雙保險（同 `css/family-storybook-en.css` 亮黃字配底線）；③更新 `skills/kaka-family-diary-en/SKILL.md` 及 `.agents/` 鏡像把關規則。已過 `check-family-stories-en.py`、`check-invariants.py`（61 項）及 Playwright 實測（有 `onboundary` 與無 `onboundary` 備援兩種路徑均通過）。

**2026-12-08 Anti-Gravity（Keith 指派）— 英文日記第 22 本《小白兔農莊之旅》（`bunny-wonderland-trip`）：** 使用新升級 `kaka-family-diary-en` Skill 與 `scripts/scaffold-en-diary.py` 完成第 22 本（8 頁、小一 native 英文水平、沿用既有 8 張場景圖），按舊→新插喺 `ocean-pride-tsuen-wan-day` 之前，書架自動反轉排第 2 張卡並動態顯示 `2 books`。已過 `check-family-stories-en.py`（2 本 18 頁）、`check-invariants.py`（61 項）、`test-story-mission.mjs` 及 Playwright iPad 直／橫＋iPhone 版面檢查；真機 iPad 語音及後續 21 本待續。

**2026-12-08 Anti-Gravity（Keith 指派）— 升級英文日記翻譯 Skill ＋ 廣東話人名拼音（`Heiyu`）＋ 腳手架：** 按 Keith 指示更新 `skills/kaka-family-diary-en/SKILL.md`（同步 `.agents/skills/kaka-family-diary-en/SKILL.md`）：①規定所有中文人物名必須用香港廣東話拼音，浠榆一律用 `Heiyu`（已同步修正第 23 本 `data/family-stories/manifest-en.js` 為 `Heiyu`／`Dikdik`／`Loklok`／`Manman`）；②寫作水平訂為 6 歲小一 native 英文小朋友程度；③新增 `scripts/scaffold-en-diary.py`（`--list` 進度表、`--next`／`<story_id>` 自動抽中文原文、預填廣東話人名並提示 `舊→新` 插入位）；④升級 `scripts/check-family-stories-en.py`（禁普通話拼音、查來源順序、短標題 `readingPlace` 與句長／詞長上限）；⑤`index.html` 載入 `manifest-en.js` 並改 `js/story-demo.js` 動態計本數（同步更新 `check-invariants.py`、`test-story-mission.mjs`），日後加書唔使再改 `'1 book'`。已過 `check-family-stories-en.py`、`check-invariants.py`（61 項）、`test-story-mission.mjs` 及 Playwright 實測；真機 iPad 語音及後續 22 本英譯待續。

**2026-12-07 Anti-Gravity（Keith 指派）— 英文日記排版修正＋朗讀逐字黃底線：** ①修正 `css/family-storybook-en.css` 喺 iPad 直向／較矮視窗因 `100dvh + overflow: hidden` 裁走故事最後一行並令 `Word bank` 與 `Reset words / Submit` 重疊問題（移除硬裁切、`.word-bank-wrap { flex: 0 0 auto; }`、`.task-sentence { display: block; }` 修正句號前空格）；②`js/speech.js` `speakEnglishTerm` 加入受 `speakGen` 保護的 `onBoundary`，`js/family-storybook-en.js` 拆字渲染 `#page-reading` 與 `#task-sentence` 並於朗讀時同步亮起 `.reading-current` 黃底線（錯填格不亮、停播／轉頁自動清除）；③`scripts/smoke-shots.py` 補上無裁切及零按鈕重疊幾何斷言。已過 `check-invariants.py`（61 項）、`check-family-stories-en.py`、Playwright 四種畫面（iPad 直／較矮／橫、iPhone）及模擬 `onboundary` 測試；真機 iPad Safari `onboundary` 實測未驗（若裝置語音不送 boundary 事件則不顯示假底線）。

**2026-12-07 Cursor Chief — 交 Anti-Gravity 繼續英文日記：** Keith 指派 Anti-Gravity 接手。而家 live `version.json` 對 `5e659be`。英文書架得 1 本：`ocean-pride-tsuen-wan-day`。下一手按 `skills/kaka-family-diary-en/SKILL.md`，將其餘可玩中文書架故事英譯入 `data/family-stories/manifest-en.js`，由新到舊：`bunny-wonderland-trip`（2026-12-01）→ `central-christmas-family` → `oli-reunion-day` → `ma-on-shan-pizza` → `kai-tak-cruise-terminal` → `zhuhai-two-day` → `tianye-happy-day` → `sam-supermarket-zoo` → 珠海探妹妹三集 → 其餘可玩舊書。每本跟同一 `id`／日期／頁數／場景圖，短句英文，每頁兩詞填空。`FAMILY_STORIES_EN` 要跟中文書架來源次序（舊→新），唔好把舊書 append 去最新故事後面。加書後同步改 `js/story-demo.js` 系列卡 `meta`（而家鎖死 `1 book`）、`scripts/check-invariants.py` 同 skill Timeline。唔改中文日記／四格，唔好把虛構英文書 `rainbow-umbrella`／`park-kite` 舊稿搬返書架。可貼開工指令：`docs/antigravity-bootstrap.md`。下一位：Anti-Gravity。

**2026-12-07 Cursor Chief — 英文日記畫面同淺白英文：** 第 23 本閱讀頁改短標題 `Ocean Pride: A Full Happy Day`，填空句完整顯示，「聽句子」放喺格下面，詞庫 2×2 唔再剪走 `trampoline`。10 頁英文改做短句＋短對白，人名、地點、圖、日期同事件冇變；中文日記冇郁。真機 iPad 英文語音未驗。live `version.json` 對 `00bef98`。

**2026-12-07 Cursor Chief — 英文日記故事第 23 本：** 英文書架改做真實日記英譯，第一本係 `ocean-pride-tsuen-wan-day`（海之戀、葵芳運動場、荃灣廣場）。虛構英文書 `rainbow-umbrella`／`park-kite` 已從英文書架下架；中文日記同四格冇郁。寫法見 `skills/kaka-family-diary-en/SKILL.md`。真機 iPad 英文語音未驗。live `version.json` 對 `3dd9b2f`。

**2026-12-07 Cursor Chief — Wacky Ricky 全輯黃底跟讀＋電郵干擾項：** 英文故事書 Read & Fill 以前只有 WR001 跟錄音逐字黃底線。而家 100 本／960 頁都有 `wordTimings`，播放時黃線跟字走。WR002《Getting Ready for Christmas》PDF 第 4 頁 Option C 唔再出現 `santa@northpole.org`；電郵／網址唔可以再做填空選項。音檔同頁圖冇郁。Whisper 對唔上嘅字標 `estimated`；960 頁錄音仍未人耳聽審，真機 iPad 跟讀同步未驗。live `version.json` 對 `fb09d0e`。

**2026-12-05 Cursor Chief（Keith 指派常識樂園 v2 Phase 3A）— 解鎖情緒小達人：** 按 `docs/common-sense-phase3-plan.md` 解鎖 `emotions`：10 題＋`whyYue`、三步冷靜連環圖、獨立幣 `common-sense-emotions`；`habits-body` 書架 4 卡用 `cols-2` 防孤兒；`smoke-shots.py` 改為要求顯示情緒包。頂欄今日幣跟 catalog 升至 15。真機 iPad 觸控及語音未驗。

**2026-12-05 Cursor Chief（Keith 指派常識樂園 v2 Phase 2）— 混合玩法＋每日小博士＋14 幣：** 按 `docs/common-sense-phase2-plan.md` 實作：①單題級 `quizType`（`choice`／`recycle-bins` 四色回收桶／`yes-no` 超大「做得／唔做得」，正反題平衡）；②皇牌互動基地升 3 欄，新增「⚡ 每日 5 題常識小博士」跨主題抽 5 題並保證含互動題；③`js/storage.js` 新增獨立每日幣 `common-sense-daily-mix`，頂欄進度 `今日 X／14 幣`。定向測試與 invariants 後經 PR／CI 合併上線。真機 iPad 觸控及語音未驗。

**2026-12-05 Anti-Gravity（Keith 批准常識樂園 v2 Phase 1）— 卡卡常識樂園門面重構＋59 題粵語「點解」＋選項圖示：** 按 Keith 批准嘅 gstack v2 Phase 1 全面升級 `common-sense.html`、`css/common-sense.css`、`js/common-sense.js`、`data/common-sense-catalog.js` 及 6 個核心常識題庫（零改動 `js/storage.js`）。①**門面大改造**：徹底告別單欄長條白磚並移除 `A ·`/`B ·` 工程前綴；上方拉出「皇牌互動基地」2 欄大卡（工程車小隊＋面試四格），下方將 9 個主題包排成 **3+3+3 滿格粉彩書架**（香港生活與安全、節日與大自然、身體與好習慣），頂欄與每張卡即時顯示今日 13 粒常識幣進度（`✓ 今日幣`／`🪙 可攞幣`）；②**知識吸收度升級**：為 6 個核心單層包共 **59 條題目**補齊 10–24 漢字地道香港粵語 `whyYue` 因果解說（加上原有身體五感 8 題，7 個核心包 67/67 題全覆蓋）；③**幼兒易讀**：全部四選一選項前置直覺生活圖示（`.choice-icon`，唔影響讀音或文字）。`test-common-sense.mjs` 已同步鎖實 3+3+3 書架、去 `A/B` 前綴、全核心包 `whyYue` 及選項圖示。真機 iPad 觸控及語音未驗。

**2026-12-05 Anti-Gravity（Keith 批准第一步）— 換頭魔術箱互動與動畫升級：** 升級 `phonics-rescue.html`、`css/phonics-rescue.css`、`js/phonics-rescue.js` 的換頭魔術箱：①新增 SVG 魔術寶箱（期待抖動→揭蓋彈出實物→撒彩紙）、開頭方塊飛入軌道撞擊壓扁回彈＋星光特效，以及 Web Audio 合成三短音效（飛「咻」、撞「咚」、開箱「叮」＋變齊慶祝旋律，全程遵守靜音設定）；②鎖定韻尾改為同色紫色連體塊＋🔒徽章、「+」改流動箭咀 `➔`、8 個詞族標籤加上代表圖示；③自由模式新增「魔術收藏架」（顯示已變 `X/N`、已變開頭方塊亮 `✓`、變齊整組詞族全卡跳起慶祝並順次朗讀）；④開箱自動播粵語語音指引，動畫期間鎖住下方開頭方塊防連點打斷。已過 `check-invariants.py`（60 項）及 iPad 直／橫、iPhone 靜音 Playwright 實測與截圖覆檢。真機 iPad 觸控及語音未驗。

**2026-12-05 Anti-Gravity（Keith 指派）— 修正寫字救火手寫筆跡過幼：** `js/fire-rescue.js` 原本將 `HanziWriter` `drawingWidth` 寫死為 `6`（於 1024 SVG 座標系下僅約 1.7px），比「學寫字」幼 15 倍。已統一套用與 `js/hanzi-write-demo.js` 相同的 `drawingWidthFor(size)` 換算公式（目標螢幕粗度 26px、最低 56 SVG 單位），令寫字救火及內置「揀字即刻練」（含寫名）的筆跡粗幼與學寫字完全一致；`scripts/test-fire-rescue.mjs` 已補斷言鎖實。真機 iPad 觸控手感未驗。

**2026-12-04 Anti-Gravity（Keith 批准 Plan A）— 英文學習區全面結構重組與視覺美化：** 按 Keith 批准嘅 gstack v2 Plan A 重整整個英文學習區：`index.html`、`css/phonics.css`、`css/playground-theme.css`、`css/story-demo.css`、`js/phonics-app.js`、`js/phonics-words.js`、`js/story-demo.js`。①**英文主頁**改為 2×2 四大學習世界（Phonics 拼音樂園升做 World 01 並重用 `assets/english-worlds/phonics.webp`、故事閱讀、主題詞語拼字、聽聲搵圖），統一 4 張卡 `16:10` 滿版圖片比例，修正頂欄 `KAKA'S ENGLISH PLAYGROUND` 裁切，底部保留精簡一行家庭故事捷徑條；②**Phonics 拼音樂園**獨立分流，根治 `WORD MISSION` 錯字與淺黃字低對比度，壓縮 KAKA Ranger 頁頭讓救援隊／魔術箱直出首屏，獨立拉出「49 音訓練基地」寬卡，舊 7 組 CVC 放底作副區；③**主題詞語拼字**將 20 格白牆分組為 4 條粉彩生活書架（動物與自然、食物與生活、身邊的人與世界、顏色・數字・形狀・動作），統一圓盤圖示、天氣換 `☀️` 唔撞彩虹、家庭簡稱「家庭成員」唔折 3 行、每卡顯示詞數／完成星標；④**故事閱讀**分兩層（上 2×2 Little Fox 3 系列＋家庭故事，下 8 本 Book Dash 精選繪本）。同步更新 `AGENTS.md`、`scripts/check-invariants.py`、`scripts/test-emoji-spelling.mjs`（亦連帶令 `test-story-mission.mjs` 恢復通過）。真機 iPad 觸控及語音未驗。

**2026-12-04 Anti-Gravity（Keith 指派）— Phonics 救援隊 & 換頭魔術箱上線：** 針對卡卡近期對 Alphablocks 產生興趣，結合寫字救火成功架構推出 `phonics-rescue.html`（配套 `css/phonics-rescue.css`、`js/phonics-rescue.js`、`data/phonics-rescue-words.js`），並喺 `index.html` 英文「字母音挑戰 Phonics」區加入入口卡（`css/phonics.css`）。內含兩大玩法：①**Phonics 救援隊**（Level 1 `s,a,t,p,i,n` 屋邨、Level 2 `m,d,g,o,c,k` 農場、Level 3 `e,u,r,h,b,f,l` 校園，每關 8 個 CVC 字，沿用媽媽錄製 49 個純淨音素 MP3，支援音素方塊磁吸上軌→拖手合體連讀→Word Magic 變實物→射水救火＋撳掣救動物／破門＋轉角推進）；②**換頭魔術箱**（8 組詞族 `-at/-an/-ap/-in/-ig/-ot/-og/-ug`，支援自由變魔術同 5 題挑戰）。`js/storage.js` 新增獨立每日幣 `phonics-rescue-l1/l2/l3` 及 `phonics-magic-swap`，並寫入 `phonicsSkillStats`。已過 `check-invariants.py`（60 項）、`test-phonics-flow.mjs`、`test-storage.mjs`（24 項）及 iPad 直／橫、iPhone 靜音 Playwright 實測與截圖檢查（含修正 iPhone 頂欄折行及 WebKit `background: center / cover`）。真機 iPad 觸控及語音未驗。

**2026-12-03 Anti-Gravity（Keith 指派）— 主頁野餐主圖加入禧禧與四位大人背景：** 按卡卡與 Keith 要求更新主頁插畫 `assets/home-learning-picnic.jpg`（`1400×788`）：前景保留卡卡與原本紫綠白小機械人，加入禧禧一同在野餐墊上開心看圖書玩積木；背景加入虹姑姑、蛙蛙、傑叔叔、耀叔叔四位大人微笑看他們玩（全部依 `docs/family-story-character-bible.md` 與官方參考圖生成並逐項人眼覆檢，圖內無文字）。同步更新 `index.html` 圖片 `alt` 與 `assets/image-formats.lock.json`。

**2026-12-03 Anti-Gravity（Keith 指派）— 寫字救火全 6 章「撳掣救小動物＋5 秒動畫」：** 改良全部 6 個場景（屋邨／工廠大廈／寫字樓／學校／餐廳／農場）的卡卡／禧禧救小動物流程：火熄後先以粵語提示發現小動物並邀請小朋友撳掣（顯示小動物＋金黃「救小貓／小牛…」大掣，未撳前不自動跳過，中斷重載仍保留待救狀態）；撳掣後播放足 5 秒完整救援動畫（1.5s 走近＋3.5s 抱起帶去安全地方），播完再繼續前進。同步更新 `js/fire-rescue.js`、`css/fire-rescue.css`、`scripts/test-fire-rescue.mjs` 與 `scripts/test-fire-rescue-pets.py`（覆蓋全 6 章撳掣流程與 5000ms 動畫時長斷言）。真機 iPad 觸控及語音未驗。

**2026-12-03 Cursor Chief — 修寫字救火多區域背景唔 cover：** `setScene` 以前只設 `backgroundImage`，喺部分 WebKit／iPad 會令 `background-size` 跌返 `auto`，1400×700 場景圖唔鋪滿，周圍露出藍色 `.world`。已改為寫齊 `background: center / cover no-repeat url(...)`（完成慶祝圖同樣處理）。

**2026-12-03 Cursor Chief — 寫字救火寫字樓／學校／餐廳多區域＋轉彎上線：** 接力 Anti-Gravity 工廠章（`998af20`），補齊其餘 3 章共 6 張 `1400×700` WebP（`office-meeting`／`office-pantry`、`school-library`／`school-playground`、`restaurant-kitchen`／`restaurant-exit`；人眼覆檢中央通道、無人物／動物／可讀文字；`office-pantry` 遠景出口標誌已清走）。`upgradedChapters` 改為 `factory/office/school/restaurant`；三章副標改為「辦公走廊・會議室・茶水間」「課室走廊・圖書角・操場」「茶餐廳・廚房通道・後廊」。`test-fire-rescue.mjs` 補 6 圖存在斷言及 office（右→左）／school（左→右）／restaurant（右→左）12 步＋轉彎續玩＋獨立派幣。未改 `js/storage.js`（已預留 routeVersion 2）。真機 iPad 觸控／語音未驗。

**2026-12-03 Anti-Gravity（Keith 指派）— 寫字救火「工廠大廈」多區域＋轉彎升級（其餘 3 章已由 Cursor 接力完成）：** Keith 批准幫工廠大廈、寫字樓、學校、餐廳 4 個舊章補齊「3 區＋2 次轉彎」深度。已先完成並上線 **工廠大廈（`factory`）**：新增 2 張 `1400×700` 繪本 WebP（`assets/fire-rescue/factory-warehouse.webp` 貨倉通道、`factory-workshop.webp` 包裝工場，沿用 `chapter-factory.webp` 作第 1 區工廈貨廊，左→右兩次轉彎共 12 步）。`js/fire-rescue.js` 已改為資料驅動 `multiZoneRoutes` 並預寫好 `office`／`school`／`restaurant` 路線表；`js/storage.js` 的 `completeFireRescueRound` 已支援 4 章 `routeVersion: 2`（新輪次驗 index 12，舊 10 步輪次保持向後相容）。驗證：`test-storage.mjs`（24 項）、`test-fire-rescue.mjs`、`check-invariants.py`（60 項）及 iPad 直／橫、iPhone 靜音 Playwright 實測與截圖覆檢全過；真機 iPad 觸控及語音未驗。其餘 3 章 6 圖已由 Cursor 接力上線（見上條）。

**2026-12-03 WorkBuddy（Keith 指派）— 寫字救火字組分類重整：** Keith 玩完覺得 200 字入面新增字組分類奇怪，批准「改名＋搬字＋分區」、一個字都唔減。原 9 組（我的家人／身體與飲食／時間與方向／形容與顏色／常用動作／日常物件／自然與動物等）混雜代詞、地方、顏色、大自然景物，且與原有 10 章語義撞名；重整為 15 組單一概念（我的名字、家人稱呼、稱呼代詞、五官同身體、飲食食物、時間詞、相反詞、顏色、動作同常用字、交通同地方、室內物件、動物、大自然等）。`js/fire-rescue.js` 的 `groups` 加 `tier: basic/advanced`，揀字頁喺原有 10 章之後插入「進階字庫」分區標題（`.pool-divider`），並移除失效的「我的名字」排序殘留（改由該組排在進階字庫第一位）。**字集完全不變（115 新字＋85 原有＝200）、不改任何筆畫資料、不改 defaultChars／allChars／已存檔選字同救援進度**；「花、草、床」及偏深字（生、故、分、期、舊、藍）全部保留。測試加咗分區位置、15 組標題、舊怪名已移除、篩選時分區仍可見等斷言。固有風險不變：新增字筆順未逐字驗收、真機 iPad 未驗。

**2026-12-03 WorkBuddy（Keith 指派）— 200 字擴充上線＋獎勵粒度：** PR #241 舊 branch 已被 #242–#248 超越，故唔直接 merge，改為手動整合其兩樣獨有價值：①115 字擴充字庫（`data/fire-rescue-extra-chars.js`，9 個新字組，與原有 85 字合共 200 字）②按筆畫難度篩選（全部／1–8 畫／9 畫以上）。「花、草、床」三字維持不變（筆畫數與教育局差 1 筆，屬既有字、留待逐筆核對）。另將寫字救火改為每章獨立一粒每日金幣（`fire-rescue-{章}`，六章），與 listen-find 一致。核對紀錄存 `docs/fire-rescue-character-audit.json`、`docs/fire-rescue-character-review.md`；新增 115 字筆畫數已同教育局一致，但**筆順未逐字驗收**，第一學習階段≠小一，真機 iPad 未驗。

**2026-12-02 Codex（Keith 指派）— 農場救火：** 新增農場章節，十字路線含左、右轉彎，隨機救小牛、小羊、小豬、小雞；延用卡卡／禧禧救援、存檔與每日救火幣。農場完成 index 12 對應 `js/storage.js`，轉彎與待救援狀態需可續玩。部署以 GitHub 與 live `version.json` 為準；實體 iPad 觸控及聲音未驗證。

**2026-12-02 Codex（Keith 指派）— 救火加入禧禧：** 新增禧禧消防員、四種寵物救援圖及兄弟合作慶祝圖。每次寵物事件以一半機會選卡卡或禧禧，連待處理事件保存，舊資料繼續可玩。部署以 GitHub 及 live `version.json` 為準；實體 iPad 與語音未驗證。

**2026-12-02 Codex（Keith 指派）— 救火五場景：** 新一輪隨機兩次救寵物及一次破門擴展至五個場景；抱寵物動畫及停留時間加倍。已開始的舊一輪保留原玩法，事件與進度按小朋友及裝置保存。部署狀態以 GitHub 及 live `version.json` 為準；實體 iPad 聲音和觸控仍未驗證。

**2026-12-02 Codex（Keith 指派）— 救火易用性：** 章節卡顯示屋邨救貓／開門；未完成一輪時提供繼續、開始新一輪或返回。選字新增「揀字即刻練」：按選擇次序練字，不覆寫救援存檔、已選字庫或派救火幣。200 字仍在草稿 PR #241 核對，不可以將教育局第一學習階段等同小一，也不可只用筆畫數證明筆順。部署以 GitHub 與 live `version.json` 為準，實體 iPad 觸控與語音未驗證。

**2026-12-01 Codex（Keith 指派）— 寫字救火分階段：** Keith 確認名字是「張峻浩」，先行加入三個字與屋邨救貓、開門任務；一輪仍寫十字，已開始的舊一輪維持原路線，儲存及每日救火幣規則保留。200 字擴充留在草稿 PR #241，尚欠逐字筆順及小一程度核對，不要將筆畫數一致或第一學習階段誤當小一／筆順驗收。原有「花、草、床」筆畫數與教育局參考不同，須比較字形及筆順再決定處理。先行版合併和部署狀態以 GitHub 及 live `version.json` 為準；真機 iPad 觸控、聲音及動畫未驗。

**2026-12-01 Codex（Keith 指派）— 五科接手索引：** 基於 main `24baed6` 及當時 live 版本，已按實際程式和定向測試整理 [中文](subject-handover/chinese.md)、[英文](subject-handover/english.md)、[普通話](subject-handover/mandarin.md)、[數學](subject-handover/math.md) 和 [常識](subject-handover/common-sense.md)。當值 Cursor Chief 或 WorkBuddy 接手時先查最新 main、認領及部署狀態。特別留意普通話 guest 目前只存記憶體，可能與 Keith 希望訪客進度留在設備的方向不一致；英文和數學各有一項舊測試與目前入口／架構不符。紀錄包含未驗證範圍，不代表已逐題或實體 iPad 驗收。

> **Keith 2026-11-22 更新：** Cursor 仍是常任 Chief；WorkBuddy 仍是 Cursor token 用盡時的臨時接棒者。Keith 明確指派時，Codex 可參與指定工作並向當值 Chief 交付；不取代 Chief 分工，也不自行擴大授權。按當次任務授權（包括明示授權或由任務合理涵蓋）完成部署等交付。舊 `ChatGPT／Codex` 署名只代表當時實際執行者。

**2026-11-30 Codex（Keith 指派）— 寫字救火交接 Cursor Chief：** PR #233 加入五個場景、每輪隨機十字、家長字庫選擇及獨立 Profile 進度與每日獎勵；PR #234 修正在完成筆畫後立即保存進度及獎勵。已核實公開 `version.json` 為 `ac25278`，遊戲頁及學寫字入口可讀取。CI 全站回歸、三種家庭裝置尺寸及完整十字真實筆畫流程已通過；實體 iPad 觸控及音效未驗收。設定儲存於各裝置瀏覽器，不會自動從其他來源的 demo 搬過來。[寫字救火](https://keithcheungmk.github.io/kaka-learn/fire-rescue.html)。

**2026-11-22 WorkBuddy（臨時代理 Chief）— 聽聲搵圖工程車章接管：** 第四章「工程車工地」由 PR #218 於 21:08 merge，live `version.json`＝`6427b01`，場景圖 200。本輪補回交接：清走三行已完成認領（#214 動物園、#215 開始卡、#217 QA/CI 整理）、記錄 #218、補 `skills/kaka-listen-find/SKILL.md` 章節清單、關閉已被 #217 取代的 PR #210。同時修好一直未接入 CI 的 `scripts/test-listen-find-layout.py`，並把四章揀選排版由 3+1 改成橫向四欄／直向 2×2。詳見下面 2026-11-22 條目。

**2026-11-19 Cursor Chief — 更正：Cursor 常任 Chief；WorkBuddy＝token 接棒：** Keith 澄清唔係永久 WorkBuddy＝Chief。平時 Cursor 做總控；Cursor token 用盡先轉 WorkBuddy 臨時代理 Chief＋執行，再交返。已改 `AGENTS.md`／bootstrap／workflow／OCR／Lead 上報對象。

**2026-11-19（歷史）WorkBuddy 曾短暫寫成永久 Chief：** 已作廢；以本段同 `AGENTS.md` 為準。

**2026-11-19 Cursor Chief — WorkBuddy 分叉誤報澄清：** WorkBuddy 本機 `main` 未 `fetch`，以為 live `0760329` 唔喺 `main`。實際 `origin/main`＝`0760329`，live `version.json` 已對齊；`docs/workbuddy-bootstrap.md` 已在 `main`。本機 Documents checkout 已 fast-forward；髒 `AGENTS.md` 本機改動 stash 為 `workbuddy-local-AGENTS-notes-20261119`（skills 提示＋mdc 併入草稿），未入 main。

**2026-11-19 Cursor Chief — 納入騰訊 WorkBuddy：** 協作升級為 Cursor＋Codex＋WorkBuddy 三方實作；Cursor 仍係 Chief Lead。WorkBuddy 與 Codex 同級可認領／改互不重疊檔／完結＝live。可貼開工指令：`docs/workbuddy-bootstrap.md`。Grok 維持顧問唯讀。

**2026-11-29 Codex（Chief 指派）— Book Dash 繪本交接：** 英文繪本《It's My Birthday!》及另外三本 Book Dash 互動故事已整合；PR #226 加入生日故事兩段填字，PR #227 修正填字與旁白重疊，完成時以一段音檔朗讀全文及鼓勵。兩個 PR 均已合併。2026-11-29 核對時 `main` 和公開 `version.json` 為 `385723f`，生日故事頁面亦提供同版填字腳本；其後版本須重新核對。[試玩生日故事](https://keithcheungmk.github.io/kaka-learn/book-dash-demo.html)。

靜音模擬已檢查 iPad 直／橫及手機填字流程；**實體 iPad 觸控和播放、生成旁白及完成音檔的人耳讀音／時間覆核仍未完成**。自動檢查不能代替以上驗收；保留待人手覆核的標記。原書及授權資料見 `docs/book-dash.md`、`docs/book-dash-three-books.md`。`kaka-interactive-book` skill 只安裝在 Keith 本機 Codex skills 目錄，並非 repo 檔案；其他機器使用前須先確認是否存在，且此 skill 不涵蓋故事填字遊戲。

## 現行速覽

本節作交接索引；開工前仍按 AGENTS.md 閱讀本交接簿。認領表包含未核實舊記錄，不可單憑日期判斷完成；先核對分支、PR 和現有未提交工作。跨裝置同步仍暫緩。

QA 報告預設只列範圍及待驗項；`--run` 在此工作目錄啟動隔離預覽並執行缺少的檢查，`--ci-run RUN_ID` 只接受 GitHub 上 CI workflow 在 main 的同一乾淨 commit 已完成成功 push run，並查證指定 job 和步驟；CI workflow 與比較基準不一致時不重用。報告不代替受影響功能的視覺和內容檢查。

**2026-11-18 Cursor Chief — 故事圖清晰度＋右欄齊高：** 場景圖多數只得 640px，iPad Retina 放大變朦；閱讀頁 `align-items:start` 令右欄矮一截留空白。已將軟圖升到 1280／1536 並輕微銳化，左右欄改 `stretch` 齊高。試玩：https://keithcheungmk.github.io/kaka-learn/family-storybook.html

**2026-11-18 Cursor Chief — 家庭故事右欄對比：** Hum paper `body` 深墨滲入 navy panel，再加 disabled `opacity:.42/.45` 令詞語掣／次要掣字變灰藍睇唔到。已喺 `hallmark-chinese-pages.css` 還原深色殼淺字、`family-storybook.css`／`book-scene-demo.css` 改 disabled 用實色唔洗淡，並加 `check_family_story_dark_shell_contrast`。試玩：https://keithcheungmk.github.io/kaka-learn/family-storybook.html（舊 tab 閂再開）。


**2026-11-08 English Lead — 圖像拼讀入口整合：** 英文 hub 合併 Emoji Spelling 與 Phonics 入口；主題和字母音挑戰同頁，圖片詞與 CVC 組合共用逐字拼字流程，聲音訓練基地保留。完成後沿用既有單字→音塊→單字→鼓勵及 build 每日幣上限；不更改舊資料或 progress key。舊玩法只保留累計星和不同輪次紀錄，不能可靠還原每詞已派星，未做跨舊玩法逐詞去重；重玩按既有規則加星。音塊的 0/42 人耳驗收狀態不變，不可稱為音檔已核實。定向測試及 invariants 通過；本地預覽被 sandbox 拒絕，iPad 真機與音訊尚未驗收。發布待 Chief review。

**2026-11-03 Codex — 常識「工程車小隊」：** 功能提交 `84031f0`、美術更新 `af46b6a` 已安全重建到最新主線 `0d3cb82`，並保留 PR #191 的面試四格及交接簿內容。新增八種玩具工程車、粵語／普通話／英文車名及用途朗讀、八題用途選擇、答對後積木實作任務、安全提示及獨立每日幣／首次通關星。中文 Lead 核對名詞，已採納香港叫法與普通話正式名分欄，並分清挖土機／鏟土機、吊車／叉車。插圖係依玩具風格製作的概念圖，並非實物逐車掃描。定向測試、JS syntax、invariants 及 `git diff --check` 通過；無本機 iPad 實機視覺檢查。發佈狀態待 PR／CI／Pages 完成後更新。

**2026-10-29 Codex 寫字重玩與驗收範圍：** 完成過的字每次重新進入時由零開始六次練習，已保存的通關進度不清除；完成畫面只顯示下一個字，章節最後一字顯示返回字表。日常以受影響功能及相關流程作靜音定向驗證；全站回歸每三日定期執行，共用基建改動或有跨模組風險時再擴大。GitHub UI CI 依改動檔案選擇寫字定向測試或共用基建全站回歸。

> 2026-10-28 數學遊樂場：在獨立分支 `codex/math-playground-refresh-20261027` 由最新 `origin/main`（`db26f80`）整理「數數／加減／時間／生活數學」入口；保留現有水果店、四種計算法與進度。數數改成故事圖、物件板與答案區，修正 20 件物品重疊、不足五個的組別標籤及答錯後語音完成才可重試；形狀規律重複圖形使用一致顏色。生活數學卡片加入具體玩法描述；錯誤提示按題型分步講解、第二次錯誤示範答案，並同步朗讀。度量第一階段已改成讀厘米：擦膠／蠟筆先練 0–10cm，再用鉛筆／玩具車／小熊練 10–20cm；物件起點對齊 0cm，先找整十刻度再數小格，二次答錯會照實際讀數拆步講解。呢個係圖片式直尺練習，未包含手動捲尺、門邊等長距離量度。數學單元／策略測試、57 項 invariants，以及家庭裝置完整 smoke 已過：iPad 直／橫各 55 個畫面一屏可用，iPhone 55 個畫面無重疊／裁切，並覆蓋答錯／答啱語音後狀態；附帶 PTH regression 亦通過。已向 Chief Lead 查詢數學整合範圍，未收到回覆；數學變更經獨立檢查結論「可以 merge」。工作提交 `e1006d5` 已 fast-forward 推送至 `main`；GitHub CI 與 Pages workflow 均成功，線上 `version.json` 確認為 `e1006d5`。GitHub PR API 回 403，因 main 未設保護而直接 fast-forward。其他題型的情境／互動仍待逐項改造。

2026-11-19 Keith 指示（最新）：**Cursor＝常任 Chief**；**WorkBuddy＝Cursor token 用盡時嘅接棒**（臨時代理 Chief＋執行）。**Codex 已退出**。兩方都跟完結＝live。OCR 由當值 agent 做（必須 `apply-book-cards.py`）。新增下屬 agent 前必須先同 Keith 討論。Grok 只係唯讀顧問。
呢度記錄「其他人需要知」嘅分工、認領、撞車風險同未完事項，避免撞改。


**2026-10-28 Codex Emoji Spelling 全主題整合（未部署）：** 以最新 `origin/main` `db26f80` 為基礎，分支 `/private/tmp/kaka-emoji-spelling-20261027`。32 個分類、333 個圖詞均已整合入同一遊戲流程；181 個詞有候選音塊，152 個詞使用完整詞語 TTS。新增 16 個音塊候選並修正 `rice` 假音塊；`taxi`、`slide`、`game` 等保留 TTS。形狀中的圓形／正方形／長方形／橢圓改為自製幾何 SVG，nurse emoji 與插圖人物一致。增加題庫及 phonics audit 同步檢查、CI 中 Emoji Spelling 測試、提示圖替代文字、進度 live announcement 及完成彈窗焦點管理。程式改動 commit `9968faf`。

**2026-10-28 Codex continuation — reward persistence fix:** Final review found Emoji Spelling's star strip was only local UI state: completed answers did not call `tryEarnStar()`, and completing 10 questions did not call `earnCoinForMode()`. Fixed this so each accepted answer records one shared player star; finishing a round attempts the shared daily `build` coin (same cap as other spelling/build activities), refreshes global reward UI, and describes whether the coin was newly earned or already claimed. Added a stale/double animation callback guard and focused regression assertions. Emoji Spelling, Phonics flow, storage (20 cases), 57 invariants, syntax, `git diff --check`, and a clean static-site build pass. A post-fix Chromium family smoke passed: iPad portrait/landscape each fit all 37 screens; iPhone had no overlap/clipping; PTH browser regression passed; no 404 or console errors. A separate isolated 10-question Emoji Spelling browser run verified 10 stars and one `build` coin persist only to selected HeiHei profile while Kaka stays unchanged; speech/audio/star animation were stubbed in this persistence test, so it does not verify audio. Structural phonics audit batches 1–11, 12–22, 23–32 found no definite grapheme/phoneme mapping errors; this is not audio audition. Added `docs/emoji-spelling-audio-review.html`, a local-only player for all 42 referenced MP3 phonemes (603 grapheme-word contexts); two `oo` sound labels are identified as TTS, not separate MP3 files. Chromium verified all 42 MP3 URLs load, the worksheet reports 44 sound labels, and review choices persist locally; it does not mark the canonical audit as passed. Still 0/42 clips human-listened; iPad real-device spot-check pending. Release status remains local-only until push/CI/Pages/live verification.

本輪 `node scripts/test-emoji-spelling.mjs` 通過（32 類、333 詞全拼字模擬）、`node scripts/test-phonics-flow.mjs` 通過、`scripts/check-invariants.py` 57 項通過、乾淨建置通過。測試新增「每個被引用的音塊 MP3 必須存在」檢查。本輪另以 ffprobe／ffmpeg 對實際引用的 42 個不同 phonics 片段逐一解碼，42 個全部正常。2026-10-28 家庭 viewport smoke 全通過：iPad 直／橫 37 個畫面均一屏，iPhone 37 個畫面無重疊／裁切，並完成 PTH browser regression；無 404 或 console error。三個 Luna 唯讀批次逐項結構檢視 181 個候選，未發現可確證要改的拼字／音素切分錯誤；`mango` 的 n→/ŋ/ 再 g→/g/ 有一位覆核者提出教學表述疑慮，保留原本上下文註記「n 在 g 前表示 /ŋ/」，仍須成人覆聽決定。**另行視覺語意覆核發現並已修正** shop（購物袋→店舖）、library（書本→圖書館）、pool（游泳者→泳池）、lion dance、couplet、聖誕薑餅、fish（魚→煮熟魚）、shy／sleep 線索、gold、wig、hair；Dragon Boat zongzi 用合適的端午插圖；環保主任、醫藥代表及校長改用能直接辨認成人職業情境的插圖。另將 classroom、eraser、glue、pomelo、costume、thirsty 等使用專用物件圖。更換及新增的 SVG／WebP 圖均已經視覺檢視，原始職業圖仍保留。衣物／家居用品中已有準確原始照片的詞（例如 table、towel、coat）保留照片覆蓋，未因備用 emoji 重複替換。英式非捲舌、部分音檔音量與混音均未做人耳核實：目前 0 個片段可標為已驗收，檔案檢查只證明存在及可解碼。iPad 真機 spot-check 仍未完成。

本次 `git fetch origin main` 成功，`origin/main` 仍為 `db26f80`，分支基底沒有落後。完整 smoke 中曾有兩次單 viewport 的偶發進度 timeout；直接重跑原 walk 及 iPad 直向連跑三次均通過，再跑完整家庭 smoke 亦全通過。需留意此間歇性測試不穩定性。分支尚未推送／開 PR／部署；本輪 push 被拒絕，GitHub 回報 OAuth App 缺少 `workflow` scope，因分支新增 `.github/workflows/ci.yml` 測試步驟。commit `e300483` 和先前 6 個功能 commit 仍安全保存在本機；不要移除 CI 改動來繞過權限，也不要以其他整合 API 重試寫入。須由 GitHub App 管理員補足 workflow 權限後再推送、跑 CI、開 PR；未推送前不可宣稱完成部署。


## 邊個係邊個

| 署名 | 係邊個 |
|---|---|
| **Cursor Chief Lead** | 常任 Chief：拆單、routing、共享檔整合、部署；指派三位本機 Lead |
| **WorkBuddy** | Cursor token 用盡時嘅**接棒**：臨時代理 Chief＋執行；交返時喺本檔寫「下一位：Cursor」；開工見 `docs/workbuddy-bootstrap.md` |
| **Math Lead** | `.cursor/agents/math-lead.md`；數理、加減法、數感、數學面試玩法及數理回歸 |
| **English Lead** | `.cursor/agents/english-lead.md`；Carter Family、Story English、Game Night、Sight Words、Phonics |
| **Chinese Lead** | `.cursor/agents/chinese-lead.md`；中文認字、紅／橙輯、書頁砌句、粵語及 PTH；字卡 OCR 常規可做（見 `docs/word-card-ocr.md`） |
| **Anti-Gravity** | Keith 明確指派時參與指定範圍；今輪接手繼續英文日記英譯。唔取代 Cursor 常任 Chief |
| **Grok bot** | 外部唯讀顧問；唔係現行 project 執行方；無 repo、push、merge、認領或部署權 |

**Codex 已退出（Keith 2026-11-19）**：唔再係協作者；本檔較早同歷史段落嘅 `ChatGPT／Codex` 署名只作紀錄，唔好當現行 owner，新記錄唔好再用 Codex 署名。

Keith 明確交俾邊個，就由嗰個做；未指定且喺 Cursor → Cursor Chief；喺 WorkBuddy 接棒對話 → WorkBuddy 臨時代理。專科 Lead 交返當值 Chief。共享檔先認領。**唔設永久雙 Chief**。Grok 只係建議。

## 點用呢個檔

Cursor Chief、WorkBuddy（接棒時）、三位專科 Lead **同一套**開工／收工協議：

- **開工前**：`git fetch origin main` → 睇 `AGENTS.md` → 睇呢個檔。
- **改共享／高危檔之前**：認領；同一批檔唔可以兩個人同時改。
- **merge 完之後**：加最近改動，署名 **Cursor Chief**、**WorkBuddy** 或專科 Lead；清認領。接棒未完要寫「下一位：Cursor」。
- 只寫擁有權、地雷、未完事項。
- 「以後都要咁做」寫入 `AGENTS.md` + `check-invariants.py`。
- Grok 受邀時由 Keith／當值 agent 交可分享摘錄；Grok 唔認領。

## 進行中（認領）

改共享檔（尤其係下面「撞車高危檔案」）之前，先喺呢度認領。做完而且 **live `version.json` 對上該 commit** 之後先刪嗰行。**永遠唔好兩個人同時認領同一批檔／同一個功能。**

認領生命週期：開行 → 做緊 → live 先刪。禁止用 `本機完成`／`待整合`／`尚未部署` 當備註終態（`check-invariants` 會擋）。理想係 0–2 行；過期噪音要清，唔好當活任務。

| 功能／範圍 | 認領人 | 主要檔案 | 開始日期 | 備註 |
|---|---|---|---|---|
| 常識樂園 v2 Phase 3A 情緒小達人 | Cursor Chief | `data/common-sense-emotions.js`, `data/common-sense-catalog.js`, `js/storage.js`, `js/common-sense.js`, `css/common-sense.css`, `scripts/smoke-shots.py` | 2026-12-05 | 做緊；完結條件＝live |
<!-- 範本（複製一行，填完刪走空表）：
| 短描述 | Cursor／WorkBuddy | `path/a`, `path/b` | YYYY-MM-DD | 做緊；完結條件＝live |
-->

## 暫緩支線（Keith 2026-09-19 指示）

- **Supabase PIN＋跨裝置進度同步**：Keith 暫時因 token 預算改做其他網站優化，呢條支線暫停；當佢之後再問「網站有咩可以優化」時，主動提醒佢曾擱置此項。只係提醒，未獲重新指示前唔好執行 migration、設定 Auth 使用者／PIN、改登入安全設定或部署。
- 已準備但未套用：`supabase/migrations/20260919_profile_progress.sql`、`docs/supabase-progress-sync.md`。migration 未執行；Supabase 前端未接駁；PIN 未設定；Auth 安全選項未改。
- 方案草稿：卡卡／禧禧各自雲端 Profile，PIN 登入；Guest 不登入／不同步；RLS 隔離資料；快照 revision 防舊裝置覆蓋；星星用唯一事件鍵去重。8 位數字 PIN 只係草稿建議，Keith 未確認長度。
- 恢復時要先確認 migration 寫入正式 Supabase 專案，再由 Keith 親自輸入 PIN；初次舊資料匯入應選最完整裝置作來源，避免兩部 iPad 星星重複相加。

## 而家嘅狀態（2026-09-05）

- 紅輯 12 本書的 `wordIds` 已按掃描書內認字卡核實（`verified: true`）；紅⑥《快跑呀》已再用 2026-09-05 完整書本 PDF 第 3、7 頁共 12 張認字卡複核，與原中文老師已審字表完全吻合。除紅③《雨傘》暫以故事頁印刷詞為準外，不可再用書名或插圖推測字表。**唔好 merge Gemini #58**。
- 紅⑪ `rb_xiaoming`《小明和氣球》已用 2026-09-03 掃描字卡覆寫（`verified: true`；詞／短語；「快起牀」保留「牀」）。
- 紅③ `rb_yusan`《雨傘》已用 2026-08-11 書本 PDF 故事頁印刷詞覆寫（`verified: true`；詞／短語：橙／藍／綠／黃／花雨傘、收起小雨傘、太陽出來了、出來了）。**唔係獨立認字卡相**——若之後影到書後字卡，以字卡覆寫。
- 橙④ `ob_xiezi`《鞋子》已用 2026-09-03 掃描字卡覆寫（`verified: true`；詞／短語；「脫了」用肉月旁「脫」）。其他橙輯書仍係推測，唔好順手改。
- 卡卡／禧禧頭像已對調（PR #91 已入 `main`）：卡卡＝露齒笑、禧禧＝圓框較淡微笑（`assets/profile-kaka.jpg`、`assets/profile-heihei.jpg`）。顯示名「禧禧」，儲存 id 仍係 `heihei`。
- **小改動快徑**（Keith 2026-09-03 同意）：換圖／label／文案 → CI 綠即 merge；一張截圖；唔使片／computerUse／本地 smoke。詳見 `AGENTS.md`／`docs/qa-check.md`。
- **家庭裝置版面回歸**（Keith 2026-09-07）：CI／agent 預設只跑 iPad Pro 11 直／橫 + iPhone 16 Pro Max；舊 12.9／10.9／細機用 `smoke-shots.py --all`。檢查 agent ≤5 分鐘、禁預設 computerUse。
- `origin/main` 已含：P0 三項（PR #82）、KAKA RANGER 飛星（PR #83）、完成一輪慶祝 pose、favicon／og、sparkle、隨機 pose、UI 審查落地（PR #86）、ranger 朝右（PR #87）。

## 分工（點解要分：唔想兩個人同時改同一段 code）

| 範圍 | 擁有人 | 主要檔案 |
|---|---|---|
| Chief Lead：routing、跨科校準、共享檔整合、部署協調 | **Cursor Chief**（WorkBuddy 接棒時臨時代理） | `index.html`、`js/app.js`、`js/storage.js`、共用獎勵／Profile、`.github/workflows/*`、`scripts/check-invariants.py`、`docs/handover.md` |
| 科目主導（指派三位 Lead） | **Cursor** | `.cursor/agents/*.md`；科目內實作同整合，交返 Chief |
| 字卡相片辨讀（OCR） | **當值 agent**（Cursor／Chinese Lead 常規；WorkBuddy 接棒時可做） | `docs/word-card-ocr.md`、`data/book-cards/`、`js/words.js`；必須 `scripts/apply-book-cards.py` |
| 認領後實作（科目內／互不重疊檔） | **Cursor** | 按認領表；開工見 `AGENTS.md` |
| 數理內容、玩法、題目、版面及測試 | **Math Lead** | `js/math-*`、`css/math.css`、`js/additionGame.js`、`js/subtractionGame.js`、數理測試 |
| 英文故事、Carter Family、Sight Words、Phonics、錄音及測試 | **English Lead** | `js/phonics-*`、Story English／Game Night、英文衍生資產及測試 |
| Keith 明確指派的專項工作 | **Codex**（只限當次範圍） | 依當次任務授權；交付予當值 Chief 驗收 |
| 中文認字、紅／橙輯、書頁砌句、字卡 OCR、粵語、PTH | **Chinese Lead** | `data/red-series/`、`book-scene-*`、中文／PTH 資料、衍生資產及測試 |
| 太空戰士造型、槍口射星動畫 | **Chief 指派一位 Lead** | `js/star-fx.js`、`scripts/crop-ranger-shooter.py`、`assets/` ranger 圖 |
| 新主題內容與網站資產整合 | **相應專科 Lead，Chief 協調** | 科目資料由 Lead；`js/words.js`、共享 CSS／入口及資產鎖由 Chief 安排認領 |
| 第二意見、概念發想、公開資料研究 | **Grok bot**（Keith 手動邀請；唯讀顧問，非執行方） | 不直接讀寫 repo；輸出由 WorkBuddy／Cursor 核實後採納 |

呢個分工唔係死嘅——需要跨界時先由**當值 Chief**（平時 Cursor；接棒時 WorkBuddy）拆件並認領；Codex 只可按 Keith 當次指派做指定範圍。**唔好兩個 agent 同時改同一個功能／同一批檔。** 獨立驗證以 CI + live SHA 為主。同一錯誤被糾正 3 次就寫入 `check-invariants.py`。

## 撞車高危檔案

Cursor、WorkBuddy（接棒時）、Keith 指派的 Codex 同專科 Leads 都可能掂到下面呢批檔——改之前先認領，唔好兩個 agent 一齊改。Grok 預設唔改檔。Codex 只可改當次獲指派範圍。

- `css/styles.css` — Cursor／WorkBuddy 都可能掂。改之前認領 + `git fetch` + rebase，唔好用大段 rewrite，
  改細粒啲、貼住現有 selector 改。
- `js/app.js` — 同上。獎勵條由 Cursor 主責；`flyStarToBar` 會
  delegate 去 `window.KakaStarFx.flyStarFromRanger`（Cursor 嘅）。**唔好刪咗個 fallback**
  （ historically 呢個 delegation 係 Cursor ⇄ 另一位 agent 嘅介面；而家得 WorkBuddy ⇄ Cursor，
  但程式現實唔郁，任何人改都要保留兩邊 fallback）。
- `js/star-fx.js` — Cursor 主責。WorkBuddy 通常只經 `window.KakaStarFx` 呼叫；
  **2026-09-02 有兩次歷史例外**（當時係 Keith 直接叫 Claude 做）：
  （1）下午：加咗 3 個 sparkle span + 飛星圖由文字改 `<img>`，`MUZZLE_ANCHOR`／握拳
  發射邏輯冇郁；（2）夜晚：答啱一題 ranger 會隨機換 4 款 pose，**呢次 `MUZZLE_ANCHOR`
  改咗**（由精準對住握拳，簡化做身中心固定點 `{x:0.5, y:0.52}`——因為 pose 會變，
  握拳唔一定喺度），`scripts/crop-ranger-shooter.py`／`kaka-ranger-solo.png` 嘅
  預設 shooter 圖冇郁。詳情見上面「最近改動」。Cursor 改呢個檔之前對一對 git log，
  留意 `MUZZLE_ANCHOR` 已經唔再係「握拳精準座標」呢個假設。
- `assets/image-formats.lock.json` — Cursor Chief Lead 主責圖片格式鎖。換圖之後要 `python3 scripts/check-invariants.py --update-image-lock`，
  唔係 CI 會紅。任何專科 Lead 換圖都要交 Chief 更新 lock，唔好自行改 lock 規則。

## 最近改動

### 2026-12-09 · WorkBuddy（Keith 指派）— 小白兔農莊之旅 p03 文字（662bc33）

卡卡要求加「其他小朋友都追唔到卡卡，卡卡跑得好快」。只改文字，圖片及其他頁不變：

- 句子改為「…卡卡扮演大灰狼，其他小朋友都追不到卡卡，卡卡跑得好快！」（「唔」屬口語，`check-family-stories.py` 禁止，寫作「追不到」）。
- 學詞由「草地、飛快」改為「草地、追大灰狼」（兩詞都已在 `extensionWords`，無新增字庫）。
- 媽媽對白改為「其他小朋友都追不到卡卡！」，避免與新句子重複。
- 驗證：`check-family-stories.py` PASS、`test-family-storybook.mjs` ok、`check-invariants.py` exit 0；家長視圖 iPad 直／橫截圖確認文字 3 行無裁切；`.task-sentence`／`.word-bank` 皆 `flex-wrap` 無高度上限，tile 由 24 增至 34 不會裁切。CI 綠，live `version.json`＝`662bc33`。
- 未驗：砌句區實際高度（需完成暖身＋朗讀先顯示）要 Keith 玩時看一眼。

### 2026-12-05 · WorkBuddy（Keith 指派）— 小一面試班練習室上線（9ba4bc4）

Keith 2026-12-05 指派方案 A：集中練習＋家長陪考，**不改主科詞庫**（`js/words.js`／`js/phonics-words.js`／常識 packs 全部原封不動，留待 Phase 2 反哺）。

- **新獨立頁** `interview-prep.html`（＋`css/interview-prep.css`、`js/interview-prep.js`、`data/interview-prep-data.js`），主頁新增同級大捷徑卡「🎯 小一面試班練習室」。
- **三模組**（全部對照三份面試班工作紙核實內容）：① 常識 — 6 面國旗／區旗配對（☆ 英／韓／日／美）＋ 14 地名「國家 vs 城市／地區」點擊分類；② 中文 — 12 對相反詞連線配對（☆ 深／開／新）＋ 9 色（金／銀質感色卡）＋ 24 動物／昆蟲連部首小貼士；③ 英文 — 睇字認圖（16 主題，大字英文＋四圖揀一，答啱播發音＋顯示中文）。
- **雙模式**：👦 卡卡自玩（TTS 引導＋慶祝音效）／👩‍👦 媽媽陪考（預設唔自動讀字、底部家長引導小貼士、手動「🔊 讀一次」）。另有「⭐ 只溫弱項」篩選集中練 ☆ 同劃線題。
- **互動**：全點擊／配對，**無 drag-and-drop**；iPad 直／橫＋iPhone 靜音 Playwright 檢查一屏可用、無重疊裁切、無 console error／404。
- **進度**：獨立 `modeKey` `interview-prep-{flags,zh,en}` 註冊入 `js/storage.js`（純新增）；`kaka-learn-v1` Profile 隔離；同日重玩唔重複派幣（實測過）。
- **素材**：全部自製乾淨 SVG 旗幟／插圖＋系統 Emoji，**無複製工作紙掃描圖**。
- **驗證**：`scripts/test-interview-prep.mjs`（資料完整性、無重複答案、雙模式、弱項篩選、進度／幣隔離、無拖曳）已加入 CI；`check-invariants.py` 新增 `check_interview_prep`；invariants exit 0；CI 綠；live `version.json`＝`9ba4bc4`，新頁及四個新資源 HTTP 200。
- 未驗：粵語／英文 TTS 實際發音、iPad 真機手感要 Keith 自己玩。

### 2026-12-01 · WorkBuddy — 聽聲搵圖四項改善上線（a4531af）

Keith 2026-11-30 批准評審建議 1–4（第 5/6 項未批，唔好自行做）：

- **撳空白有反應**：`nudgeEmpty()` 出「Keep listening! Circle or tap it.」＋重讀提示詞；之前完全靜音。
- **扶一把**：同一詞答錯兩次，正確目標加 `is-hint` 輕輕發光直至答對；reduced-motion 停用。
- **完成詞回顧**：`#listen-find-recap` 顯示 `You found: apple ✓ …`（聽過嘅詞首次以文字出現）。
- **每章節每日一幣**：`listen-find-{sceneId}` 入 `EXTRA_COIN_MODES`＋標籤；唔再四場共享一個 `listen` 幣。完成文案改「Your coin for this scene…」。

驗證：Playwright 實測四行為全過＋版面測試 6 viewports 過；invariants 綠；CI 綠；live version.json = a4531af。`test-listen-find.mjs` 已加斷言鎖住四項行為。加第五章時記得同步加 `listen-find-{id}` coin mode＋標籤＋data-chapters CSS。

### 2026-11-23 · WorkBuddy — 卡卡日記《好久不見，Oli！》上線

- Keith 提供 2026-11-22 真實事件＋Oli 相片；新增 8 頁故事 `oli-reunion-day`（series 卡卡日記）：重逢、字母咭比賽（大家鬥快串字都好叻）、積木塔、工程車運積木、蛋糕糕點，傍晚商場餐廳食薄餅／意粉／薯條（冇海景，Keith 更正），商場門口直路開心奔跑＋說再見。
- 正文英文名「Oli」係第一個獲准入正文嘅英文字（Keith 2026-11-23 指定）；其餘正文維持全書面中文、薄餅唔寫披薩。
- 新角色寫入角色聖經：Oli（黑賽車T恤＋灰米拼色外套＋淺藍牛仔褲，造型參考 Keith 相片左邊男仔，唔嵌入相片）、輝叔叔／Oli媽媽（暫定造型，Keith 未提供）。浠榆妹妹用包被設定，安全嬰兒床內。
- 8 張圖 `oli-reunion-day-p01..p08.webp`（1536×920；視覺核對逐張過：人數、服裝、車無臉、字母咭 A/C/T 正確、無文字招牌）。p07 試咗 4 版先過（招牌字／捲髮／多人）。
- 計數更新：`check-family-stories.py` 28 篇／20 可玩；`test-family-storybook.mjs` 加 Oli 篇回歸（含「除 Oli 外正文禁拉丁字母」斷言）。
- 上線：commit `1970bde4`，CI 綠，live `version.json`＝`1970bde`，p01/p08 HTTP 200。
- 未驗：粵語 TTS 朗讀、iPad 真機手感要 Keith 自己玩。

### 2026-11-23 · WorkBuddy — 模型及 token 指引＋開工預檢上線

- 新增 `docs/model-and-token-guide.md`：三檔模型分工（文檔＝最平 flash；改 code＋測試＋截圖＝中階；難 bug／跨模組＝高階限時；旗艦用唔着）、預檢、讀取紀律（**唔好整份讀 handover**）、任務卡格式、交付四步。
- 新增 `scripts/dev-preflight.sh`：git fetch 同步、python3／node／gh auth／playwright、port 5173、未提交改動，一鍵 PASS/WARN。
- `AGENTS.md`「Outcome 完結定義」加指針。
- handover 拆分（1580 行／185 條歷史 → 現況＋archive）**未做**：要動 `check-invariants.py` handover 段檢查，待 Keith 話事先做。

### 2026-11-21 · WorkBuddy（卡卡日記《馬鞍山搓薄餅的一天》）

- 中文家庭日記新增八頁〈馬鞍山搓薄餅的一天〉（`ma-on-shan-pizza`，卡卡日記 2026-11-21）：卡卡、禧禧和洋洋在馬鞍山禧禧的家搓粉糰做薄餅，一人一個，放菠蘿、番茄醬和牛肉；蛙蛙和虹姑姑幫忙放進焗爐。吃過薄餅後玩玩具火車、砌路軌，再玩工程車和數字積木；爭玩具時洋洋媽媽走過來叫他們輪流玩，最後學會守規矩，大人坐在後面吃飯看着他們玩。
- 新增角色洋洋（禧禧的朋友，約 4 歲）同洋洋媽媽，寫入 `docs/family-story-character-bible.md`；暫時未有獨立三視圖，以本篇場景圖作造型參考。
- 原文「娃娃」一律寫「蛙蛙」，「pizza」寫「薄餅」，「Numberblocks」寫「數字積木」；全文香港書面中文，每頁兩個重點詞。
- 8 張新場景圖 `assets/family-stories/scenes/ma-on-shan-pizza-p0*.webp`；同步目錄、`check-family-stories.py` 硬計數（27 篇／19 可玩）及 `test-family-storybook.mjs`。
- **真機未驗**：粵語朗讀聲、iPad 直／橫版面手感要 Keith 自己玩。截圖巡查在 1180×900 完成。

### 2026-11-22 · WorkBuddy（臨時代理 Chief）— 聽聲搵圖：補交接、修驗證、四章排版

- 第四章「工程車工地／Construction site」由 PR #218 於 21:08 merge，live `version.json`＝`6427b01`，場景圖 `construction-site-scene.webp` 200（301 KB，1672×941）。八詞：excavator、crane、forklift、dump truck、mixer truck、road roller、tanker truck、front loader。
- 補交接：`docs/handover.md` 之前完全冇 #218；認領表三行（動物園 #214、開始卡 #215、QA/CI 整理 #217）其實都已 merge＋live，已清走。`skills/kaka-listen-find/SKILL.md` 補第四章，並寫明 `data-chapters` 排版規則同 CI 測試範圍。
- 驗證洞：`scripts/test-listen-find-layout.py` 由 #215 起第一步 `assert_start_card_tappable` 必然 fail——picker 狀態下 `showPicker()` 會 `overlay.hidden = true`，但斷言要求 overlay 可見；而且呢個測試從來冇接入 CI。已改為先撳章節再驗開始卡，並喺 `scripts/layout-scope.sh` 加 `listen` 範圍、`.github/workflows/ci.yml` 加「聽聲搵圖章節版面與命中區域」步驟（`index.html`、`css/listen-find.css`、`js/listen-find*.js`、`assets/english-listen-find/*` 改動時自動跑）。
- 排版：四章揀選由 3+1（最後一張孤立一行）改成橫向一行四張、直向 2×2；≤560px 維持單欄。`js/listen-find.js` 按卡片數寫 `data-chapters`，日後加第五章要補 CSS 規則。
- 本機實測（Playwright，Chromium，speech mock）：5 個揀選尺寸（iPhone 直／橫、短橫、iPad 直／橫）＋6 個遊玩 viewport 全過，含工程車章 iPad 直／橫完整一輪同 8 個命中區域逐個點中。
- 上線：`4ab917f`；CI 綠（新步驟「聽聲搵圖章節版面與命中區域」首跑 success），live `version.json`＝`4ab917f`，線上 CSS／JS 已見 `data-chapters` 規則。PR #210（已被 #217 取代）已關閉。
- 未驗：真人 TTS 發音、真機觸感。另留意「crane」同背景兩座塔吊概念相近，若卡卡指錯可以換圖或改詞。

### 2026-11-21 · Cursor Chief（聽聲搵圖動物園章，開 PR 唔 merge）

- 英文 hub「聽聲搵圖」章節揀選加第三張卡：動物園／Zoo。八詞：lion、elephant、giraffe、monkey、panda、zebra、penguin、hippo。無老虎，無農場重疊詞。
- 原創統一 16:9 圖 `assets/english-listen-find/zoo-scene.webp`（唔裁中山日記格、唔拼貼 wild sprites）。卡卡同禧禧只喺邊位旁觀，唔係目標。
- 水果店／農場 hit region、文案同圖都唔改。鼓勵句仍然 `{word}`（`{fruit}` 仍可用）。每日 listen 幣規則不變。
- 本地：`test-listen-find.mjs`、`test-listen-find-layout.py`（含動物園完整一輪，speech mock）、`check-invariants.py`。Keith 指定開 PR，唔 merge、唔 deploy。

### 2026-11-21 · Cursor Chief（Listen & Find 農場章，開 PR 唔 merge）

- 英文 hub「聽聲搵圖」先入章節揀選（水果店／農場），再行原本 start card 同 play layout。農場八詞：cow、pig、horse、chicken、duck、sheep、goat、rabbit。Zoo 唔入呢單。
- 場景資料喺 `js/listen-find-scenes.js`；鼓勵句 `{word}`（`{fruit}` 仍可用）。水果店 hit region 同畫面保持原樣。
- 原創農場圖 `assets/english-listen-find/farm-scene.webp`（唔裁中山日記格、唔拼貼 cutout）。WebP 唔入 jpg/png image-format lock。
- 本地：`test-listen-find.mjs`、`test-listen-find-layout.py`（含農場完整一輪，speech mock）、`check-invariants.py` 全綠。未做真機 iPad／真人 TTS。

### 2026-11-19 · WorkBuddy Chief（Codex 退出，項目收窄為兩方）

- Keith 指示：唔再訂 Codex，項目净係 WorkBuddy（Chief）＋ Cursor 兩方做。
- Codex 由所有現行角色／認領／署名移除；handover 入面舊 `ChatGPT／Codex` 署名只作歷史紀錄，已加頂部聲明。
- 字卡相片辨讀（OCR）owner 由 Codex 轉 **WorkBuddy** 主責（內容核實，唔係寫 code），Cursor 繼續 script／UI 落地；`docs/word-card-ocr.md` 已更新。
- `check-invariants.py` 角色檢查改為 WorkBuddy／Cursor／Grok（顧問），並加「Codex 已退出」sentinel 防止效力文件寫返 Codex 做現行角色。
- 同步改 `AGENTS.md`、本檔、`docs/workbuddy-bootstrap.md`、`docs/workbuddy-chief-lead-workflow.md`、`CLAUDE.md`、`CODEX.md`（退役聲明）、`GROK.md`。
- 定向：`check-invariants.py` 全過；無版面改動，唔做視覺巡查。玩：https://keithcheungmk.github.io/kaka-learn/

### 2026-11-19 · WorkBuddy Chief（接任 Chief Lead 治理交接）

- Keith 指示 WorkBuddy 接任 Chief Lead；WorkBuddy 只問一次方向，按 Lauren Tan 三層編組定為「WorkBuddy 全局 Chief、Cursor 科目主導、Codex 認領」，唔設雙 Chief。
- 新增設計稿 `docs/workbuddy-chief-lead-workflow.md`（三層模型、七步生命週期、playbook、獨立驗證關卡、3 strikes 轉 invariant、同 Lauren Tan 差異）。
- 同步更新 `AGENTS.md`、本交接簿、`docs/workbuddy-bootstrap.md`、`CLAUDE.md`、`CODEX.md`、`GROK.md`、`.cursor/agents/*.md` 嘅 Chief 角色。
- 定向測試：`check-invariants.py` 58 項；治理改動無版面，唔做視覺巡查。玩：https://keithcheungmk.github.io/kaka-learn/

### 2026-11-18 · Cursor Chief Lead（repo cleanup skill）

- 新增 `.agents/skills/kaka-repo-cleanup/SKILL.md`：開住 PR／remote branch／worktree 盤點 → Keith 推／掉 → 先部署保留項 → 其餘 drop。配合今次清理（關 12 PR、删 ~201 remote branch、清 12 worktree）。

### 2026-11-18 · ChatGPT／Codex — Listen & Find（Fruit Shop）

- 英文入口新增「聽聲搵圖」世界：水果店場景內聽詞後用手指圈選或點選 8 種水果；答錯可重聽，答對會有變化鼓勵、圈選動畫及卡卡跳躍。對白獨立放在 `js/listen-find-dialogue.js`，方便日後調整。
- 使用現有英文語音／靜音設定；朗讀結束以事件及時長後備推進。每個答對水果記一粒星，完成全輪按現有 `listen` 模式領取每日 AEON 幣。
- 插畫放在 `assets/english-listen-find/`；水果店背景轉為 237 KB WebP，卡卡透明圖 29 KB PNG。新增 `skills/kaka-listen-find/SKILL.md` 記錄互動、資產、語音、獎勵與驗收流程。
- 本機 JS 語法、圖片 lock、全站 invariants（57 項）、靜態建置及 `git diff --check` 通過。macOS 限制本機 Chromium 啟動及 localhost 預覽；PR CI/Pages workflow 用作後續驗證。未做真機 iPad／語音驗收。
- 變更：`index.html`、`css/listen-find.css`、`js/listen-find.js`、`js/listen-find-dialogue.js`、`assets/english-listen-find/`、`assets/image-formats.lock.json`、`skills/kaka-listen-find/SKILL.md`、`docs/handover.md`。
- 發布：合併 `main` 後由 GitHub Pages 自動部署；以部署 workflow 及 live `version.json` 驗證版本。

### 2026-11-18 · Cursor Chief Lead（英文錯圖 prove ship：glue／eraser／snow／tin）

- Outcome 流程驗證：已批方向、無產品分岔，中途唔問 Keith。`glue`／`eraser`／`tin` 改用 `assets/object-art/english_*.webp`；`snow` 由 🧊 改 🌨️（白底雪堆去背唔穩，揀清楚 Emoji）。
- `test-phonics-flow.mjs` 加檢查。Agent backlog 该项已清。

### 2026-11-18 · Cursor Chief Lead（Outcome 流程：完結＝live）

- 對 `origin/main` 稽核後清空「進行中」過期認領（寫字叮閃、WR019 Next、故事 focus、主頁插畫、書頁砌句、書本掃描、故事小隊、國慶故事、加減法統一、四星水星、生活數感、Topic Words 一頁卡、職業插圖等）。檔案已在 main／live，舊「待整合／尚未部署」備註當噪音關閉，唔合併 dirty WIP。
- `AGENTS.md`／`.cursor/rules/keith-play-not-code.mdc`／`CLAUDE.md`／三位 Lead 寫死完結＝live、方向已批禁中途問卷、乾淨 worktree 開工。
- 「待 Keith 話事」只留真拍板題；可執行項移去「Agent backlog」。`check-invariants` 加 handover 認領衛生檢查（禁止活認領寫本機完成／待整合／尚未部署）。

### 2026-11-17 · Cursor Chief Lead（學寫字章節主題小景物圖）

- 選章磚改用十張原創主題靜物圖（`assets/hanzi-write/chapters/ch1.webp`–`ch10.webp`），對應入門／自然／土地／方向／光／動植物／動作／屋企／身體／衣物；圖上唔放漢字。
- 唔再借家庭故事劇照做寫字章封面。試玩：https://keithcheungmk.github.io/kaka-learn/hanzi-write-demo.html

### 2026-11-17 · Cursor Chief Lead（學寫字十章重排：自然／土地禾／方向）

- 第 1 章入門筆畫保留；第 2–7 章改自然天氣、土地（含「禾」、唔用竹／虫）、方向、早晚光、花草動物、動作；第 8–10 章屋企／身體／衣物家居。十章全開，合共 85 字。
- 新字筆順由 `hanzi-writer-data` 2.0.1 繁體 path 補入；章節完成幣位擴到 `hanzi-write-ch1`…`ch10`。
- 更新 `AGENTS.md`、EDB audit、invariants／demo／storage 測試。試玩：https://keithcheungmk.github.io/kaka-learn/hanzi-write-demo.html

### 2026-11-17 · Cursor Chief Lead（星星／幣統一＋日記每日可再玩＋家長日報）

- 家庭日記完成改為每本每日 1 個 AEON 幣（`earnStoryCoin`）；書架改顯示「讀過」＋「今日可攞幣／今日幣✓」，唔再用永遠 ★ 令小朋友以為唔使再玩。
- `storage.js` 新增 `activityLog`／`storyCoinsToday`／`storyReadIds`；進度頁同故事書家長檢視顯示「今日玩咗咩」。
- 舊 `kaka-family-storybook-finished-v1` 遷移為讀過標記，唔補歷史幣。

### 2026-11-16 · Cursor Chief Lead（珠海兩日遊改寫＋下架 4 篇虛構故事）

- 〈珠海兩日遊〉浴場頁改為卡卡、禧禧、爸爸、耀叔叔一齊；卡丁車準備頁改為卡卡同禧禧都戴頭盔同保護裝備；重畫 p02／p06。
- 書架下架 4 篇：`paper-bridge`、`bus-visit`、`power-outage`、`hongkong-disney`（`hidden:true`），可玩由 22 改 18；資產保留。


### 2026-11-15 · Cursor（《啟德郵輪碼頭的一天》卡卡日記）

- 中文家庭日記新增六頁〈啟德郵輪碼頭的一天〉（`kai-tak-cruise-terminal`，卡卡日記 2026-11-15）：卡卡、禧禧、謙謙到香港啟德郵輪碼頭，空中花園玩滑板車、分享泡泡、野餐，再到親子餐廳和室內遊樂場，回家路上卡卡睡着了。
- 謙謙為新朋友角色；三視圖 `assets/family-stories/characters/qianqian-turnaround.webp`。第 1 頁重點詞用「郵輪碼頭／大海」，因為「郵輪」同「郵輪碼頭」會重疊、引擎唔准兩個空白。
- 目錄 25 篇／172 頁，可玩 21 本。試玩：https://keithcheungmk.github.io/kaka-learn/family-storybook.html?story=kai-tak-cruise-terminal



### 2026-10-30 · ChatGPT／Codex（面試四格聽故事＋分段複述）

- B1–B3 三篇現有故事都改成入關先粵語聽完整示範、畫面固定「第一／然後／後來／最後」四詞；可重複跟提示練習，完成兩次後才開放自主複述。提示練習不需家長逐項驗收或派星；自主複述沿用原有本機錄音、四格自評、家長確認及原星／幣邏輯。無咪裝置可現場講並按「我講完喇」。
- 港鐵故事加入卡卡對婆婆說「婆婆，呢度有位呀，你坐呢個位啦，近啲」，並補第四格讓畫面清楚顯示婆婆坐卡卡讓出的位置、卡卡坐到另一個空位。原三篇以外的常識／中文故事不在此改動範圍。
- 待驗收：`node scripts/test-interview-comics.mjs`、`python3 scripts/check-invariants.py`、`git diff --check`；介面定向檢視 iPad 直／橫及 iPhone 寬度的初始聽故事、練習回放、自主複述及完成狀態。是否部署以 CI/Pages 成功及公開頁版本核對為準。

### 2026-10-28 · ChatGPT／Codex（GitHub 主線及舊工作目錄核對）

- 以 GitHub `origin/main` `e5ae9e24cf8b2f64b4ad701bf0794a47982f3433`（短 SHA `e5ae9e2`）作最新基準。自共同祖先 `2ed3434` 起，主線前進 237 個提交；最新一批包括中文入口／寫字介面、家庭日記故事及詞語拼字遊戲等更新。唔好再將 `codex/local-wip-preserved-20260929` 當成現行主線。
- 舊本機 checkout 當時停喺 `0c9b24b`，比共同祖先多 5 個本機故事提交、落後主線 237 個提交，並有 2,411 個已修改／新增檔案。逐檔比對工作目錄與 `origin/main`：1,938 個與主線內容完全相同、43 個同路徑內容不同、430 個檔案只存在舊本機目錄。此為 2026-10-28 快照；唔好整批 merge／覆蓋／刪除，亦唔好將舊工作樹直接 rebase。
- 後續新任務一律以最新 `origin/main` 同公開 Pages 為準，喺乾淨 checkout／worktree 開始；唔好喺 `codex/local-wip-preserved-20260929` 繼續開工，避免舊檔蓋過 live page。已封存嘅舊故事／數學／PTH／素材改動唔係待辦，亦唔需要主動逐項復活；只有 Keith 明確重新指定時，先由封存目錄挑選指定內容，逐檔比較及移植。
- 驗證：latest CI run `40513036813` 通過（57 項 invariants、20 項 storage 測試、模擬部署、iPad Pro 11 直／橫及 iPhone 16 Pro Max smoke）；Pages run `40513036737` 部署成功。公開 `https://keithcheungmk.github.io/kaka-learn/version.json` 回報 `{"version":"e5ae9e2"}`。本機完全相同主線 checkout 的 invariants、storage、中文詞語牆、家庭故事、Emoji Spelling、Story English 測試及 build 亦通過；本機 Playwright server 受 sandbox 禁止開 port，版面 smoke 以 GitHub CI 結果為準。
- 主線於 2026-10-28 只新增咗交接記錄提交 `9c03ce4`；CI／Pages 均成功，公開版本已核對為 `9c03ce4`。舊工作目錄未有合併或清理，封存內容不計入現行任務。

### 2026-10-27 · ChatGPT／Codex（Emoji Spelling 參考介面）

- 跟 Keith 提供的參考畫面調整預習與遊戲版面：藍底、白卡、黃色字母、綠色閃動開始掣；emoji 使用裝置原生字型，職業與物件的專用插圖沿用現有資源。
- 點選或拖拉時逐格判斷：正確字母放入下一格並播成功聲；錯字母留在字池並播重試聲。保留十題星星、進度、續玩及長詞版面。

### 2026-10-27 · ChatGPT／Codex（Emoji Spelling 同版本核對）

- 以 GitHub `main` 的 `a5db567` 為基準，在獨立 worktree 整合 Emoji Spelling；入口放在 Topic Words，沿用 Phonics 圖詞。32 個分類、333 個圖詞，支援拖放或點選字母、重試、每題一星及中途續玩；長主題完成一輪後輪換題目。英文十星回合沿用原有設計，唔挪用中文砌字每日幣。
- `scripts/smoke-shots.py` 先比對預覽首頁及引用的 JS／CSS 與目前 checkout，錯版本會停止；只對已取消的指定太空戰士動作圖重新驗證 PNG，再判斷是否可忽略。CI／Pages 同時跑預覽來源與英文拼字專項檢查；長詞的家庭裝置版面、拖放、點選、星星及續玩納入 smoke。
- 打包腳本改用 macOS／Linux 一致的版本戳處理，並檢查執行位置及輸出路徑，避免覆蓋 checkout 以外或受版本控制的檔案。
- 正在檢查的變更以 CI、Pages workflow 同公開網站所顯示的版本確認部署狀態；不可把舊工作目錄的其他改動一併提交。

### 2026-10-27 · ChatGPT／Codex（中文入口整理）

- 中文揀主題移除重疊的「四格講故事」捷徑，保留《卡卡日記故事》、卡卡學寫字、認字遊戲三個較大的入口；面試四格仍由常識樂園進入。
- 認字遊戲入口改為清楚的漢字＋配圖線索，分類牆移到獨立認字分類畫面；返回會回到中文入口。寫字入口封面換成卡卡與禧禧寫字的插圖。
- 更新 `AGENTS.md`、入口版面／導覽、QA 與 smoke selectors；自動檢查通過。受本機 sandbox 禁止開 HTTP server 影響，未完成瀏覽器／iPad 實機視覺驗收。
- `c2b8840` 已快進合併並推送至 `main`；CI #762 與 Pages #455 通過，iPad Pro 11 直／橫及 iPhone 16 Pro Max smoke 全綠，公開首頁已確認更新。未做實機 iPad 人眼驗收。
- 嘗試關閉 12 個 2026-10-07 或更早的舊 PR，GitHub connector 全部回覆 403 `Resource not accessible by integration`；PR 及分支仍保留，需有可寫 PR 權限時再收起。

### 2026-10-26 · Cursor Chief Lead（四格圖卡 contain，唔再裁頭／遮 #185）

- Keith 截圖：回家路上排圖熱身用 `object-fit:cover` 裁走媽媽頭頂同橙色雨傘（插圖 640×640，橫向格 1.42／1.55）。
- 關卡牆、排圖熱身、講／範讀四格改 `contain`；letterbox 用原有淺底。面試四格 `.cs-media` 同步。
- 唔做「只收下一格」；唔重畫插圖。
- #185 CI 綠後 fast-forward 入 `main`（`be83503`）。試玩：https://keithcheungmk.github.io/kaka-learn/four-panel-story.html（舊 tab 要閂再開）。

### 2026-10-26 · Cursor Chief Lead（中文揀主題兩層同頁，修正 #181/#182）

- Keith 更正：#181/#182 唔應該把每個認字分類做成大插畫＋開始學長列表。
- `#screen-topics` 上半恰好 4 個大入口：原創故事、四格講故事、卡卡學寫字、**認字遊戲**（重用看書插圖，連去現有認字／詞語流程）。
- 下半同頁恢復 emoji＋短名分類牆；入去之後詞語牆／故事／寫字／四格維持現有。
- 認字遊戲**唔好**標成常識樂園；常識仍只喺主頁頂層。
- #184 CI 綠後 fast-forward 入 `main`（`6d923fd`）。Pages 已上線。試玩：https://keithcheungmk.github.io/kaka-learn/index.html#screen-topics（舊 tab 要閂再開）。

### 2026-10-26 · Cursor Chief Lead（#181 QA：揀主題全大卡＋寫字章卡／入口／休息 #182）

- 卡卡體驗官跟進 #181：揀主題下層清走 emoji 小卡牆，課本溫習／今日好學／日常生活／動物改大圖模組；第二層 `#screen-topic-group` 都係大卡。
- 寫字第 1–10 章重用現有場景圖，刪黏土物件包；選章大磚／星／鎖／喇叭／「？」不變。
- 寫字流程拆走全部「休息一下」（掣、畫面、state、copy、測試）。
- 寫字入口改闊景：`assets/family-stories/scenes/paper-bridge-p01.webp`（卡卡＋禧禧坐書桌），唔再用 `xiezi-write.webp` 單人特寫。
- #182 CI 綠後 fast-forward 入 `main`（`f25fc0c`）。試玩：https://keithcheungmk.github.io/kaka-learn/index.html#screen-topics 同 https://keithcheungmk.github.io/kaka-learn/hanzi-write-demo.html（舊 tab 要閂再開）。

### 2026-10-26 · Cursor Chief Lead（中文主題卡＋寫字選章大圖 UI #181）

- Keith 批准：中文揀主題下層模組跟家庭故事大圖＋一粒 CTA；寫字選章改圖磚／星星／掛鎖。課程同第 1–3 章六次筆順不變。
- 角色只重用現有圖：`family-height-lineup.webp`、`rainbow-umbrella-p02.webp`、`xiezi-write.webp`。選章第 1–10 章用物件主題圖，無新臉。
- #181 CI 綠後 fast-forward 入 `main`（`dfbbb2c`）。試玩：https://keithcheungmk.github.io/kaka-learn/index.html#screen-topics 同 https://keithcheungmk.github.io/kaka-learn/hanzi-write-demo.html（舊 tab 要閂再開）。

### 2026-10-26 · Cursor Chief Lead（家庭故事書面中文硬規則）

- Keith 新規：中文家庭故事／生字任務一律用香港正式書面中文（正體），禁止粵語口語入正文、詞語任務、對白；人物名鎖定「浠榆妹妹」。
- 規範寫入 `AGENTS.md`、角色聖經、第一版說明、中文故事 skill、Chinese Lead；`check-family-stories.py` 自動掃對白／sentence／tiles／learn／dialogue／extensionWords 常見口語字（哋、唔、係咪、嚟、咗、喺、冇、睇、攞、俾、啲、咁、喇、喎、㗎、咩、嘢等），唔誤殺「的／了」。`check-invariants.py` 新增 `family-written-chinese` 並真正跑中文故事檢查。
- 一次過改現網 24 篇中文 manifest（優先對白／句子／詞磚）。典型：❌「我好掛住你哋！」→ ✅「我很想念你們！」；《山姆超市和室內動物園》《田野部落開心日》《中山動物園的一天》《珠海探妹妹（二）》等亦改「學識／揸車／沖涼／食雪糕／好好味／同」等。英文 manifest 同四格口語模式不改。
- #180 CI 綠後 fast-forward 入 `main`。試玩：https://keithcheungmk.github.io/kaka-learn/family-storybook.html（舊 tab 要閂再開）。

### 2026-10-26 · Cursor Chief Lead（《山姆超市同室內動物園》#179）

- 中文家庭日記新增八頁〈山姆超市同室內動物園〉（`sam-supermarket-zoo`，卡卡日記 2026-10-24）。
- 探月子中心浠榆妹妹、山姆超市選購、認真儲幣幣、室內動物園餵小鸚鵡／小馬／小雞；結尾學識：超市慢慢揀、溫柔餵動物、認真儲幣幣。
- 插圖按角色設定重畫，參考相不入站。目錄 24 篇／166 頁，可玩 20 本。#179 CI 綠後 fast-forward 入 `main`。
- 試玩：`family-storybook.html` →《山姆超市同室內動物園》（舊 tab 要閂再開）。

### 2026-10-25 · Cursor Chief Lead（《田野部落開心日》妹妹名改返浠榆）

- Keith 語音誤聽修正：妹妹永遠叫「浠榆妹妹」，唔係「希恩」。已刪角色聖經「日記用希恩」例外。
- 改 `tianye-happy-day` 角色／詞／句子／測試斷言；`family-names` 攔「希恩」。#178 CI 綠後 fast-forward 入 `main`，Pages 已上線。
- 試玩：`family-storybook.html` →《田野部落開心日》第 1 頁（舊 tab 要閂再開）。

### 2026-10-25 · Cursor Chief Lead（《田野部落開心日》體驗官三點 #177）

- 第8頁改短句「學識」三點：細心照顧妹妹、溫柔餵動物、同爸爸安全揸車開船；填詞改考細心／溫柔／安全。
- 第3頁重畫一家坐車去農莊，句子仍寫開車。#177 CI 綠後 fast-forward 入 `main`。
- 試玩：`family-storybook.html` →《田野部落開心日》（舊 tab 要閂再開）。

### 2026-10-25 · Cursor Chief Lead（《田野部落開心日》#176）

- 中文家庭日記新增八頁〈田野部落開心日〉（`tianye-happy-day`，卡卡日記 2026-10-25）。
- 偵察版正文：月子中心學照顧浠榆妹妹、田野部落餵動物／開拖拉機／小黃鴨船／撈金魚，結尾「學識」三點。
- 插圖按角色設定重畫，參考相不入站。目錄 23 篇／158 頁，可玩 19 本。#176 CI 綠後 fast-forward 入 `main`。
- 試玩：`family-storybook.html`（舊 tab 要閂再開）。

### 2026-10-25 · Cursor Chief Lead（卡卡學寫字拆走聽圖熱身閘 #175）

- Keith live：章節入口「聽粵語，再指圖」要拆走。選章後直接選字（0／6）→ 寫字。
- 寫字側邊加字＋emoji 公仔，撳得聽粵語；相關詞 chips、九宮格、六次淡化、gloss、星／幣保留。
- 舊 `hanziWriteProgress.warmups` 忽略保留，唔斷本機進度。#175 CI 綠後 fast-forward 入 `main`。
- 試玩：`hanzi-write-demo.html`（舊 tab 要閂再開）。

### 2026-10-25 · Cursor Chief Lead（卡卡學寫字九宮格＋EDB 相關詞 #174）

- 寫字底改香港習字簿／edbchinese.hk 九宮格 3×3，去掉米字對角線。
- 第 1–3 章 30 字筆畫數對齊《常用字字形表》正體；path 仍用 hanzi-writer-data，差距見 `docs/hanzi-write-edb-audit.md`。
- 寫字／過關畫面加 2–4 個含該字嘅相關詞，撳掣粵語 TTS。
- #174 CI 綠後 fast-forward 入 `main`。試玩：`hanzi-write-demo.html`（舊 tab 要閂再開）。

### 2026-10-25 · Cursor Chief Lead（卡卡學寫字筆跡在上＋加粗 #173）

- #171 之後 QA：虛線層蓋住手指墨，`drawingWidth: 14` 縮完只得約 5px。
- 自寫當筆插入 writer SVG，筆跡後畫；墨水約 26 CSS px 深藍。錯筆閃紅框。空心線留第二輪。
- #173 CI 綠後 rebase 入 `main`。試玩：`hanzi-write-demo.html`（舊 tab 要閂再開）。

### 2026-10-25 · Cursor Chief Lead（身體同五感＋答啱點解 #172）

- Hub「身體同五感」由 soon 改可玩：8 題四選一，學習牆 8 卡，獨立 `common-sense-body` 幣。
- 答啱播 `whyYue` 粵語一句＋字幕，期間可撳「下一題」跳過；答錯短提示再試，唔播長點解。
- 八張 4:3 卡卡風格場景。動物植物／寫字頁冇郁。#172 CI 綠後 fast-forward 入 `main`。
- 試玩：`common-sense.html` → 身體同五感（舊 tab 要閂再開）。

### 2026-10-25 · Cursor Chief Lead（卡卡學寫字自寫關虛線提示 #171）

- 自寫關當筆改橙色虛線／空心外框，唔再實心填滿；寫緊睇到手指墨。寫啱先填實，下一筆再開虛線。
- 「看筆順」動畫維持實心橙色。cache-bust `hanzi-write-qa25`。
- #171 CI 綠後 fast-forward 入 `main`。試玩：`hanzi-write-demo.html`（舊 tab 要閂再開）。

### 2026-10-24 · Cursor Chief Lead（卡卡學寫字 QA 三項 #170）

- 過關 overlay 顯示 glossYue 字幕，再用一句粵語讀「釋義。過關啦」，避免 iPad 第二次 speak 被食。
- 寫字中加大「休息一下」返冒險，唔只頂欄「← 冒險」。
- 當筆用可見橙色 stroke 層（`#ff8a1a`，opacity 0.92），唔再靠透明 median／quiz highlight。
- #170 CI 綠後 rebase 入 `main`。試玩：`hanzi-write-demo.html`（舊 tab 要閂再開）。

### 2026-10-24 · Cursor Chief Lead（卡卡學寫字改名＋十二關 #169）

- 用戶可見名稱由「卡卡認字 Demo」改「卡卡學寫字」；kicker 仍係「寫字・筆順」。入口／冒險文案改講十二個字。
- 米字格底線改冷色 `#8aa0c8`，格底 `#e8eef8`；橙色導線 `#ff8a1a` 唔改。過關先讀 glossYue 再「過關啦」。
- 字庫 12 關：星、月、一、大、小、火、山、天、花、雨、風、太；舊 `xing`／`yue` 同 `hanzi-write` 幣位唔斷。
- #169 CI 綠後 fast-forward 入 `main`。試玩：`hanzi-write-demo.html`（舊 tab 要閂再開）。

### 2026-10-24 · Cursor Chief Lead（環保回收對外改寫九題 #168）

- #167 跟進：只改文案，`roundSize` 維持 9。主題頁「再答十題」→「答完一輪」；環保包卡／學習牆寫「答九題」；包掣 aria-label 跟 `roundSize`。
- #168 CI 綠後 fast-forward 入 `main`。試玩：`common-sense.html` → 環保回收。

### 2026-10-24 · Cursor Chief Lead（環保回收牆 vis／飲筒 #167）

- 熄燈卡標題由「唔 vis 燈要熄」改「走人要熄燈」；副標維持「離開房間——記得熄燈」。`vis` 來自 emit 腳本寫錯 `name`。
- 飲筒題整題下架，唔補新題；`roundSize` 改 9。答題完結跟實際題數，9／9 有星／幣。
- 掃過其他常識包中文標題，冇同類英文垃圾字；測試會再攔。#167 CI 綠後 fast-forward 入 `main`。
- 試玩：`common-sense.html` → 環保回收（舊 tab 要閂再開）。

### 2026-10-24 · Cursor Chief Lead（認字 Demo 橙色導線＋漏筆再試 #166）

- 體驗官 #163：引導／描邊／書寫改清晰橙色，對齊「跟著橙色線」；漏筆或亂劃更新「再試一次」。
- 過關「返主頁」`goBackOr` 返中文主題，唔再困喺 Demo 冒險卡。
- #166 CI 綠後 squash 入 `main`。試玩：`hanzi-write-demo.html`（舊 tab 要閂再開）。

### 2026-10-24 · Cursor Chief Lead（四格熱身 QA：關卡卡唔洩答案＋下一步細掣 #165）

- 《回家路上》關卡卡打亂四幅圖，唔再印 1–4／第一，避免未入熱身就見到正確順序。
- 排齊四格只解鎖細「下一步」，唔再 2.2 秒自動跳入選路。熱身 → 選路 → 講仍順。
- #165 CI 綠後 fast-forward 入 `main`。試玩：`four-panel-story.html`（舊 tab 要閂再開）。

### 2026-10-24 · Cursor Chief Lead（卡卡認字 Demo 寫「星」#163）

- 中文主題頁加「卡卡認字 Demo」入口；獨立頁選卡卡／禧禧 → 開始冒險 → 米字格寫繁體「星」→「過關啦！」三星＋一日一枚 `hanzi-write` 幣。
- 本機嵌入 hanzi-writer 同 hanzi-writer-data／Make Me a Hanzi；筆跡唔上傳。下一關可寫「月」。
- 頂欄一層：寫字 ← 冒險 ← 選角色 ← 中文。#163 CI 綠後入 `main`。試玩：`hanzi-write-demo.html` 或中文主題頁入口。

### 2026-10-24 · Cursor Chief Lead（社區小英雄答題先播短句再判 #164）

- 撳答案先粵語播掣面職業短句，播完先計啱／錯；🔊 只聽唔選。聽一聽只播短問句，播完或最多約 2 秒解鎖。
- 錯答維持溫柔提示，無紅叉加罰、無兩步確認、唔播長全文。共用答題引擎一次改妥。
- #164 CI 綠後 fast-forward 入 `main`。試玩：`common-sense.html` → 社區小英雄 → 開始答題（舊 tab 要閂再開）。

### 2026-10-24 · Cursor Chief Lead（四格先排後講 #162）

- 《回家路上》開首加排圖熱身：四幅亂序、撳圖入 1–4 格（唔拖曳），排好先出「聽範讀／去講」。
- 聽範讀可跳過，粵語講「第一／然後／後來／最後」並指格；去講接返現有錄音／講得好／家長確認領星。熱身唔獎星。
- 頂欄一層：玩／範讀 ← 選路 ← 熱身 ← 關卡 ← 中文。面試四格同其他書唔郁。
- #162 CI 綠後 fast-forward 入 `main`。試玩：`four-panel-story.html`（舊 tab 要閂再開）。

### 2026-10-24 · Cursor Chief Lead（農莊熱身 #160 體驗官三項）

- 錯配保留原先選中（金框），錯嗰邊加粗珊瑚提示＋「唔係呢個，再試吓。」；下一掣啱字即計分，唔洗牌。
- 撳圖粵語讀該詞；答對仍走 #158 `speakThen`＋`playCorrectCue`；圖／字角有 🔊 只聽唔選。
- 「配齊喇！而家入故事。」放大，停約 2.2 秒先入填空。頂欄熱身「← 書目」、農莊填空「← 熱身」。
- #161 CI 綠後 fast-forward 入 `main`。試玩：`family-storybook.html?story=zhongshan-happy-farm`（舊 tab 要閂再開）。

### 2026-10-24 · Cursor Chief Lead（中山開心農莊圖字配對熱身）

- 《中山開心農莊》入填空前加「圖字配對熱身」：拖拉機／白鴿／葡萄，重用本篇 p04／p06／p07 場景圖；撳圖再撳字或調轉。
- 答對重用 #158 `speakThen`＋`playCorrectCue`；答錯靜靜還原、唔洗牌；三對配齊先入原本填空。熱身唔另獎星／幣。
- 頂欄「← 中文」熱身返書目、填空返熱身。#160 CI 綠後 fast-forward 入 `main`。試玩：`family-storybook.html?story=zhongshan-happy-farm`。

### 2026-10-20 · Cursor Chief Lead（中山開心農莊家庭日記）

- 中文家庭日記新增八頁〈中山開心農莊〉（`zhongshan-happy-farm`）：飲茶、馬拉糕／蝦餃／雨傘果凍、耀叔叔換輪胎、電動拖拉機、滑草、餵白鴿洗手、摘葡萄、鴕鳥楊桃後回珠海再回港。
- 新畫卡通場景 `assets/family-stories/scenes/zhongshan-happy-farm-p01.webp`–`p08.webp`；參考相只作構圖，唔嵌入網站。禧禧男孩、蛙蛙正名、四本下架書維持 `hidden`。
- Catalog 22 篇／150 頁，可玩 18 本。checks／書架總數已對齊。#159 已 merge `main`（#158 play UX：shuffle 一次／答對叮聲／下一頁貼填詞）入故事分支，唔改嗰套操作。

### 2026-10-20 · Cursor Chief Lead（#158 詞語池固定＋答對叮聲＋下一頁貼填詞）

- 入頁先 shuffle 一次，撳字磚／答錯／提交／重置唔再洗牌。
- 填入正確重點詞：粵語讀該詞，讀完再 Web Audio「叮」；錯撳只讀詞。
- 「下一頁」放填詞欄下面，閱讀頁間距收緊；iPad 直／橫一屏見到。
- #158 CI 綠後 fast-forward 入 `main`。

### 2026-10-20 · Cursor Chief Lead（#157 家庭日記：下架 4 本＋婆婆／禧禧造型＋詞語池静止）

- 中文書架 `hidden:true` 下架 `park-kite`／`red-balloon`／`zhuhai-aquarium`／`chimelong-safari`；catalog 仍 21 篇，可玩 17 本；資產同 localStorage 星留低。
- 婆婆造型以《浠榆滿月派對》為準，重畫非滿月篇有婆婆嘅格（`bus-visit-p06`、`zhuhai-grandparents-ep1` 除 p02、`zhuhai-yima-bathtub` 有婆婆嘅格）。
- 禧禧一律男孩：重畫早期女造型四本（`bus-visit`、`library-search`、`paper-bridge`、`power-outage` 各 6 格）。
- 詞語池 `.word-choice` 刪 hover `translateY`／bounce／flash／shake；答錯只改色，掣唔郁。
- 角色設定同 checks 已跟 17 本可玩書架對齊。#157 CI 綠後 fast-forward 入 `main`。

### 2026-10-18 · Cursor Chief Lead（#156 滿月派對體驗官驗收）

- 家庭故事完成獎勵改畫面正中固定，先播巴斯光年＋金幣粵語，播完先出「再玩一次／返回故事書目」；獨立頁補齊 `.play-finish` 正中層，1280×800 唔再貼頁底。
- 「聽本頁」第一遍完即解鎖詞語掣，唔再鎖第二遍。
- 《浠榆滿月派對》第3頁對白改「爸爸說」；第5頁填詞改「上上落落」。#156 CI 綠後 fast-forward 入 `main`。

### 2026-10-18 · Cursor Chief Lead（#155 浠榆滿月派對）

- 中文家庭日記新增八頁〈浠榆滿月派對〉（`xiyu-fullmoon-party`，《珠海探妹妹》第三集，2026-10-17／18）。
- 重點詞：飛機／福州、巴士／香港、商場／停車場、火鍋／肥牛、樓梯／走上走下、滿月／利是、口岸／澳門、專車／回港；避開已飽和嘅月子中心／妹妹 focus。
- 新畫卡通場景，真人家庭相只作爺爺（光頭米色 polo）、婆婆、姨媽、浠榆造型參考，唔嵌入網站。
- 書架卡加「故事／點這裏開始」。#155 CI 綠後 fast-forward 入 `main`。

### 2026-10-14 · Cursor Chief Lead（#154 隱藏配一配＋連一連放大＋完成獎勵）

- 中文去玩玩隱藏「配一配」，保留 `#screen-match`／`startMatchMode`。
- 連一連 iPad／寬螢幕圖片大約增大 50%（`min(120px, 15vw, 18vh)`；手機 ≤640px 唔改）。
- 新共用 `KakaCelebrate`：重用 `kaka-ranger-celebrate.png`、`kaka-ranger-star.png`，粵語「你好叻啊，完成咗啦，獎勵你一個金幣！」，動畫期間藏再玩掣，可跳過。
- PR #154 CI 綠後 fast-forward 入 `main`。

### 2026-10-14 · Cursor Chief Lead（#152 出白氣再分色換景）

- `winter-cold.webp` 改近鏡：紅冷帽、紅手套、深藍褸，清早屋邨巴士站，口噴大團白氣。同「着厚外套」黃褸落葉街分開。#153 CI 綠後入 `main`。

### 2026-10-14 · Cursor Chief Lead（#151 體驗官：季節答題只問該季）

- 由春／夏／秋／冬入去答題只抽該季；每季 `quizExtra` 補夠 10 題，10／10 照頒星＋幣。
- 答題返回「← 夏天」等季節名；季節學習牆「← 四季」。
- 重畫 `winter-cold.webp`，口噴白氣好明顯。載入佔位係 `.cs-media` 淺藍底＋`.cs-shimmer` 掃光。#152 CI 綠後入 `main`。

### 2026-10-14 · Cursor Chief Lead（天氣同四季改四季入口＋圖載入佔位）

- 天氣包學習牆改春／夏／秋／冬四大入口；入季先一句香港天氣，再活動卡（圖＋短句＋🔊）。回：季節頁 → 四季牆 → 常識 hub。
- 測驗仍四選一、每答案🔊、10／10 大星＋幣；題目改季節情景，不足 10 題由全包補。
- 常識頁加 shimmer 佔位、首屏 eager＋preload、其餘 lazy；已解碼圖即現。橫向四季卡鎖 4:3，唔再被 112px 壓扁。
- 新圖 12 張。#151 CI 綠後 fast-forward 入 `main`。

### 2026-10-14 · Cursor Chief Lead（職業包答題圖填滿 4:3）

- 社區小英雄十張答題圖按現有 careers 肖像**重畫**成 4:3 橫向場景（唔係 crop），放入 `assets/common-sense/scenes/`，檔名仍係職業 id。題庫 pedagogy 唔改；方形 `assets/careers/` 字卡保留。禮貌包「見老師」一併用老師 4:3 圖。#149 CI 綠後 fast-forward 入 `main`。

### 2026-10-13 · Cursor Chief Lead（常識答題 4:3 畫框＋每項語音＋場景圖）

- 線 A 答題圖改 4:3 橫向畫框、`object-fit: contain`；每項答案有獨立 🔊，只讀嗰句、唔選答案。
- 七個非職業包抽象 SVG 換成 `assets/common-sense/scenes/*.webp`；職業包 careers 圖、見老師卡、食物過程卡保留。#148 CI 綠後入 `main`。

### 2026-10-13 · Cursor Chief Lead（常識樂園 #146 live QA 修復）

- 面試四格列表蓋淺色常識底（解開四格引擎 `100dvh` 夜空）；~1280 播放頁「🔊 提示」完整可撳。
- 線 A 過關頂欄返該包學習牆；「返包牆」仍去 hub；「再開一次」仍開新 quiz。
- 社區小英雄同一日重玩完成後顯示「今日已攞」。#147 squash-merge 入 `main`。

### 2026-10-13 · Cursor Chief Lead（卡卡常識樂園 P0–P8）

- Keith 批准計劃 v1.1 通宵全做：pack schema 化；P0–P7 線 A 可玩（含 P3 自製港鐵示意地圖＋家庭站釘、P7 牛奶／麵包過程卡）；P8 面試四格 B1–B3 獨立頁，重用中文四格錄音／檢查迴圈，入口只喺常識 hub；P9 其餘 A 包同 B4–B6 灰「即將推出」。唔改中文四格、唔搶 #144。已接 #145：煮餾→煮餸；再開一次重抽 10 題。#146 入 `main`。

### 2026-10-13 · Cursor Chief Lead（常識樂園 live QA：煮餸＋再開一次）

- #143 上線後小朋友／家長 QA：廚師／護士文案「煮餾」改「煮餸」；慶祝畫面「再開一次」直接重抽 10 題，唔再返學習牆。「返包牆」仍可返 hub。包牆 ← 主頁 href 已係 `#screen-home`，一次跌去揀小朋友未能重現，只加註解。#145 已 merge 入 `main`。

### 2026-10-13 · Cursor Chief Lead（四格講故事 live QA）

- 關卡牆「點此兒開始」改「點此開始」。等錄音／錄音中同關卡牆縮圖都可以撳四格亮燈（未錄音仲讀格名）；評分檢查仍喺停錄／回放後。#144 已 merge 入 `main`。

### 2026-10-13 · Cursor Chief Lead（卡卡常識樂園 · 社區小英雄 MVP）

- Keith 批准 v4.1：主頁頂層第五科「卡卡常識樂園」（唔入中文）。Hub 線 A 社區小英雄可玩；線 B 面試四格灰態「即將推出」。
- 學習牆一次列出 10 個職業（圖＋短職能＋點圖聽），大掣「開始答題」。測試由題庫隨機抽 10 題、四選一、答錯重試唔加分、答啱先計「已答啱 N／10」。10／10 大星星慶祝後 `earnCoinForMode('common-sense-heroes')`（唔佔聽／配／砌日額）。無家長閘、無拖一拖。
- 職業圖重用 `assets/careers/` 十張 webp。#143 已 fast-forward 入 `main`。

### 2026-10-11 · Cursor Chief Lead（四格講故事閉環評分，無 ASR）

- Keith 批准一頁紙：回放後先小朋友撳亮四格（第一／然後／後來／最後），再三個自己檢查（我講齊喇／我講大聲／我講完喇）；家長三勾改為確認小朋友自己檢查。兩邊同意先領現有一粒星；唔同意溫柔「再講一次呀」＋再錄一次，唔扣星、唔半星、唔 ASR、唔上傳。只改 `four-panel-story` 評分；頂欄保留 #141 一層返回。

### 2026-10-11 · Cursor Chief Lead（頂欄返回只准一層）

- Keith：所有左上 ← 掣只返上一層，唔好跳主頁／揀小朋友。保留 #136 閱讀「← 中文／English」返書目。
- 獨立頁用 `js/nav-back.js`：有同站 history 就 `history.back()`，否則父畫面 hash。`index.html` 認 `#screen-topics`／`#screen-story-series`／`#screen-english-hub`／`#screen-home`，`history.back` 用 `kaka-return-screen` 還原離開前畫面。
- 四格：玩→關卡牆，牆→中文主題。EN 家庭書目 fallback 改系列揀選頁。書頁砌句／普通話／掃描書架同樣一層。砌句子遊戲頂欄改返中文主題。#141 已 squash-merge 入 main。

### 2026-10-11 · Cursor Chief Lead（四格講故事 MVP）

- Keith 批准試用獨立「四格講故事」：中文主題頁入口、關卡牆（四格縮圖＋點此兒開始）、本機錄音（最多約 90 秒、可回放）、示範故事、家長三勾先領星。第一本回家路上用 rainbow-umbrella p01／p02／p04／p06。唔混入 family-storybook 填空；錄音唔上傳／唔 ASR。#140 已入 main。

### 2026-10-11 · Cursor Chief Lead（英文系列揀選頁清走品牌標籤）

- #138 已 squash-merge 入 main，但標籤移除 commit 唔喺 main。補回：拆走揀選頁「選擇故事系列」「Little Fox 系列」pill 同 LITTLE FOX eyebrow；保留「← 英文學習」「英文故事書」、幣 pill、四張系列卡。Draft PR，唔自 merge。

### 2026-10-11 · Cursor Chief Lead（英文家庭故事系列卡）

- Keith #137 後：Story Reading 系列揀選頁（Carter／Magic Marker／Wacky Ricky）下面加第四張同一風格卡「Karl & HeiHei Family Stories」，連去 `family-storybook-en.html`。2 books；縮圖重用 rainbow-umbrella；唔改 Little Fox 三張卡／catalogue。#138 已 squash-merge 入 main。

### 2026-10-11 · Cursor Chief Lead（英文家庭故事新殼）

- 新增獨立 `family-storybook-en.html`：兩本 Keith 批准草稿（`rainbow-umbrella`、`park-kite`），角色 Karl／HeiHei／Froggie，聽完填 2 詞，TTS 走 `speakEnglishTerm`。重用中文場景圖，唔伸延 Little Fox。英文 hub 有平行入口；閱讀頂欄 `place: story`，「← English」返 EN 書目。#137 已 merge。

### 2026-10-11 · Cursor Chief Lead（故事閱讀頁「← 中文」返回書目）

- 閱讀時頂欄「← 中文」改走 `leaveReader()` 返故事書目；書目頁仍去 `index.html#screen-topics`。唔改完成頁「返回故事書目」，唔加返普通話掣／星星 pill／「← 故事書目」。開 PR，唔自 merge。

### 2026-10-11 · Cursor Chief Lead（故事閱讀頁清走擠畫面）

- Keith iPad 驗收後要最小 UI 清理（開 PR，唔自 merge）：拆走「粵語｜普通話」普通話半邊（只留粵語 `speech.js`／`speechSynthesis`）；閱讀頁收起星星 pill 同「← 故事書目」；頂欄改「地點：故事名」（例如「回家路上：雨停了，收起雨傘」），保留「← 中文」。頁內上一頁／下一頁、語音解鎖、完成星儲存唔改。

### 2026-10-11 · Cursor Chief Lead（故事頁粵語｜普通話 TTS toggle）

- Keith 批准試用 PR（唔自 merge）：拆走壞咗嘅「普通話聲線」下拉＋試聽；讀者頁頂部加認字牆式「粵語｜普通話」掣，預設粵語。兩邊都用裝置 `speechSynthesis` 讀當頁繁體文字（粵語走 `js/speech.js` 揀聲／iOS 解鎖；普通話走 zh-CN TTS，唔用認字牆 m4a）。保留家長朗讀後備；刪頁腳免責。iPad 普通話視乎部機有冇 zh-CN 聲線。之後 Keith 喺 live 玩完，指示拆走普通話半邊。

### 2026-10-10 · Cursor Chief Lead（WR019 Pet Care Next 被剪走）

- iPad 上 Wacky Ricky wr019 長句＋兩詞空格答啱後，Next 喺 DOM 但被 `.story-fill-panel`／stage `overflow:hidden` 剪走。最小修復：平板／桌面 panel `overflow-y:auto`，答啱後 `scrollIntoView(Next)`，揀字先提示 Submit then Next。唔改填空資料。開 PR，唔自 merge。

### 2026-10-10 · Cursor Chief Lead（Carter／Magic Marker 書架完成星）

- Keith 要 Carter Family 同 Magic Marker 書架喺未撳入 episode 前顯示 ★，對齊 Wacky Ricky #129。#132 已由 Chief merge 入 `main`。

### 2026-10-10 · Cursor Chief Lead（Magic Marker 填空改內容詞）

- Carter #130 已 merge。Keith 指示只改 Magic Marker：同一套 Wacky／Carter 內容詞規則（STOP + Maxie／Taco／Alex／Sue）、20–30% 兩詞、每頁都有格、最簡單合格詞作後備。#131 已由 Chief merge 入 `main`。

### 2026-10-10 · Cursor Chief Lead（Carter Family 填空改內容詞）

- Keith 批准將 Wacky Ricky #128 填空規則套去 Carter Family。內容詞、硬性拒絕 STOP／家人名、20–30% 兩詞、每頁都有格、最簡單合格詞作後備。重產空白，音檔／頁圖唔郁。#130 已由 Chief merge 入 `main`。

### 2026-10-10 · Cursor Chief Lead（Wacky Ricky 書架完成星）

- Wacky Ricky 書架喺未撳入 episode 前顯示 ★：重用 `passedKeys`（`story|{bookId}` 或全部 `story|{bookId}|page-{n}`）。星只係進度；`tryEarnStar`／AEON 幣規則唔改。開 PR，唔自 merge。

### 2026-10-10 · Cursor Chief Lead（Wacky Ricky 填空改內容詞）

- Little Fox／Wacky Ricky 自動填空不再用人名或虛詞。硬性拒絕 Carter STOP + 系列人名／稱謂（Ricky、Rachel、Brenda、Mom、Dad、Mrs、Brian、Kitty 等）；優先句末內容詞。
- 約 20–30% 頁升級自然兩詞空格（adj+noun／color+noun／verb+object／noun+noun）；其餘每頁一詞最簡單合格內容詞。**唔設 listen-only／只聽頁**——舊 49 頁空格用最短常見名詞／動詞／形容詞（可重複、len≥3、destutter、`go`／`okay`／`sorry`）補上；人名只喺整頁再無其他字母詞先用。畫面只空最後一次出現。重產 manifest 空白（音檔／頁圖唔郁）；`check_wacky_ricky_blanks()` 守住。開 PR，唔自 merge。

### 2026-10-10 · Cursor Chief Lead（故事 focus 優化：浠榆初生＋迪士尼／國慶合照拆開）

- Keith 批准兩項（開 PR、唔自 merge）：（1）`xiyu-newborn` 保留洗澡，淡化珠海／月子中心／睡覺 focus，改偏高興／迎接／照顧；（2）`hongkong-disney` 對齊地圖／城堡／排隊／紀念品／合照／照片，清走唔對題紅書詞；`xiyu-national-day` 唔再 focus 合照／照片。
- 重畫迪士尼 p06（紀念品＋照片）；`check-family-stories`／`check-invariants` 綠。

### 2026-10-10 · Cursor Chief Lead（故事 focus 優化：浴缸詞＋長隆／中山配對）

- Keith 批准兩項優化（開 PR、唔自 merge）：（A）`zhuhai-yima-bathtub` focus 由洗澡／游來游去改為浮水／踢水／姑娘照顧／透明浴缸等，避開同初生篇重疊；淡化帶／走進；（B）`chimelong-safari` 偏望遠鏡／安全區觀看，`zhongshan-zoo-day` 偏餵食／騎小馬／守信用，動物名唔同時做兩邊 focus。
- 重畫浴缸 p02–p03 同中山 p02；`check-family-stories`／`check-invariants` 綠。

### 2026-10-10 · Cursor Chief Lead（故事〈珠海探妹妹（二）：嬰兒水療〉）

- 用 `.agents/skills/kaka-story-based-chinese-learning/` 流程新增第 20 篇故事（八頁）：月子中心拜望、浠榆嬰兒水療戴游泳圈浮水踢水、懷抱玩耍、酒店酒樓飲茶（蝦餃／燒賣／豆漿／油炸鬼／粟米蝦餅）、姨媽和公公婆婆去澳門郵政局同景點。`series:'珠海探妹妹'`、`episode:2`、`date:'2026-10-09'`。
- 新角色姨媽＝虹姑姑的家姐（正寫「姨媽」，唔好寫「妹媽」）；設定圖 `docs/design/yima-character-reference-sheet.jpg`，三視圖 `assets/family-stories/characters/yima-turnaround.webp`。
- #122／#123 之後再修正：故事 id 改 `zhuhai-yima-bathtub`；標題同正文清走 Spa／英文；浴缸改大型透明浴缸（唔係幼長圓柱），姑娘照顧妹妹戴游泳圈浮水踢水（唔用洗澡／游來游去做 focus）。

### 2026-10-09 · Cursor Chief Lead（英文 Clothes 撞圖改原創插圖）

- Keith 揀先處理英文衣物撞圖。8 個字改用原創透明插圖 `assets/object-art/clothes_<word>.webp`（合共約 210KB）：shirt（黃 T 恤）、jacket（紅色短身拉鏈有帽）、coat（啡色長身有腰帶）、scarf（綠白間條頸巾）、dress（粉紅連身裙）、skirt（紫色百褶裙，冇上身）、pants（長牛仔褲）、shorts（橙色短褲）。每對刻意整到外形一眼分得出；shoes、socks、hat、gloves 照用 Emoji。
- `sightWordTopic()` 接受第三格 `objectArt`；`scripts/build-object-art.py` 加入 8 個來源；`test-phonics-flow.mjs` 檢查 Clothes 12 個字圖像唯一。
- 仍未處理：glue 🧴、eraser 🧽、snow 🧊、tin 🫙；`scripts/test-career-illustrations.mjs` 舊 fail。
- 驗證：invariants、phonics flow／storage／story-mission、`git diff --check`、家庭裝置 smoke（模擬 viewport，非真機）通過；iPad 橫向衣物詞語牆 8 張圖載入、冇溢出、冇 console error。

### 2026-10-08 · English Lead → Cursor Chief Lead（英文 Phonics 重用物件插圖）

- Keith 要求英文對應中文嘅物件插圖改動。`js/phonics-words.js` 新增 `objectArt` 欄（同職業 `photo` 分開），喺原有 emoji plate 入面顯示透明插圖；`emoji` 欄保留。
- 改咗 6 個字：家居用品 table→`zhuozi`、cup→`beizi_cup`、towel→`maojin`；CVC mat→`ditan`、fan→`fengshan`、tap→`shuilongtou`。plate 由 🥣 改做 🍽️。`scripts/test-phonics-flow.mjs` 加檢查。
- 未處理（留待 Keith 決定）：衣物主題有幾對詞共用同一個 Emoji（jacket／shirt 👕、coat／scarf 🧣、skirt／dress 👗、shorts／pants 👖），連一連會撞；glue 🧴、eraser 🧽、snow 🧊、tin 🫙 唔夠準。`scripts/test-career-illustrations.mjs` 喺 HEAD 已經 fail（仲預期「狗」用 Emoji，但而家用動物相），唔喺 CI。
- 驗證：invariants、phonics flow、`git diff --check`、家庭裝置 smoke（模擬 viewport，非真機）通過。

### 2026-10-08 · Cursor Chief Lead（故事〈珠海探妹妹（一）：和公公婆婆去珠海〉）

- 用 `.agents/skills/kaka-story-based-chinese-learning/` 流程新增第 19 篇故事（八頁）：爸爸駕駛電動車、經港珠澳大橋夜景、月子中心、婆婆扶住卡卡抱妹妹、講故事、坐的士去餐廳食鮮蝦紅米腸同榴槤飛餅、返酒店瞓覺。manifest 新增 `date:'2026-10-08'`、`series:'珠海探妹妹'`、`episode:1`；Keith 之後會寫續集（二、三…），每集用自己嘅日期同行程。
- 新角色公公、婆婆設定圖 `docs/design/gonggong-character-reference-sheet.jpg`、`popo-character-reference-sheet.jpg`（Agent 原創，唔部署；Keith 提供相片可替換）。場景圖 `assets/family-stories/scenes/zhuhai-grandparents-ep1-p01.webp` 至 `p08.webp`（900×600），圖內冇字／車牌／標誌；特斯拉只寫「電動車」，唔畫品牌。
- `scripts/check-family-stories.py` 篇數改為 19。

### 2026-10-08 · Cursor Chief Lead（屋企／日常用品原創物件插圖）

- Keith 指出中文「屋企」「日常用品」有唔少 Emoji 唔係嗰樣嘢（桌子用凳、衣櫃用衫、冰箱用冰粒、洗衣機用洗衣籃、電風扇用吹風公仔面等），亦有四個詞共用 🛏️、洗頭水／沐浴露共用 🧴 靠角落字分。Keith 睇過三張樣板後批准成批改。
- 25 個詞改用原創透明插圖 `assets/object-art/<wordId>.webp`（512px，合共約 600KB）：桌子、衣櫃、冰箱、洗衣機、電風扇、冷氣機、抽屜、地毯、陽台、洗手台、睡房、枕頭、被子、廚房、門鎖、水龍頭、毛巾、牙膏、水壺、洗頭水、沐浴露、梳子、紙巾、杯子、叉子。`js/words.js` `OBJECT_ILLUSTRATIONS` 優先於 Emoji，所有中文玩法（詞語牆、配一配、砌一砌、連一連）共用；`emoji` 欄保留作資料／fallback。
- 同時刪走呢批詞嘅角落細字（房、桌、枕、被、冷、台、巾、膏、洗、浴），避免「配一配」露答案。
- 生成圖原檔唔入 repo；重做用 `python3 scripts/build-object-art.py <生成圖資料夾>`（白底去背、淺灰影處理、裁邊）。英文 Phonics 對應改動見上一條。
- 驗證：invariants、`git diff --check`、普通話／storage 測試、家庭裝置 smoke（模擬 viewport，非真機）通過；PTH 瀏覽器回歸第一次有一步超時，重跑通過。

### 2026-10-08 · Cursor Chief Lead（中文詞語牆粵／普切換・第一期）

- Keith 決定：詞語牆頂一個「粵語／普通話」切換掣（唔加每張卡掣、唔顯示拼音）；普通話講法唔同嘅詞讀普通話詞並喺卡上細字顯示（例如單車→「普通話：自行車」）；「巴士」「白飯」跟《快樂拼音》課本唔改。範圍只限一般主題詞語牆；配一配、砌一砌、紅輯／橙輯留第二期。
- 讀音選擇按小朋友分倉（`storage.js` `chineseVoice: 'yue'|'cmn'`，預設粵語）。普通話只播 `assets/chinese-mandarin/<wordId>.m4a` 預錄音（macOS Tingting 合成，403 個，約 2MB），播唔到就提示再撳，**唔會** fallback 粵語 TTS。
- 普通話講法／只改讀法嘅詞表喺 `js/words-mandarin.js`；加新詞或改講法後要跑 `python3 scripts/build-chinese-mandarin-audio.py` 同 `python3 scripts/build-font-subset.py`，`scripts/test-chinese-mandarin.mjs`（經 `check-invariants.py` 入 CI）會攔漏錄音或過期 manifest。單字多音字「長」「累」用同音字鎖讀音。
- 順手修主題卡「未過／已過」標籤對比（淺色主題下約 6.9:1）。
- 驗證：storage／普通話測試、invariants、`git diff --check`、家庭裝置 smoke（模擬 viewport，非真機）通過；Tingting 錄音未經人耳逐個聽審。

### 2026-10-08 · Cursor Chief Lead（家族角色正式名及統一造型設定圖）

- Keith 定名：虹姑姑、蛙蛙、耀叔叔。故事 manifest（18 篇）、角色卡、角色設定及第一版文件全部改用正式名；`check-invariants.py` 新增 `family-names`，攔「堯叔叔／娃娃／紅姑姑」及單稱「姑姑」。故事讀音用裝置語音讀文字，冇預錄音要重做。
- 六位角色統一造型設定圖放 `docs/design/*-character-reference-sheet.jpg`，六人比例圖 `docs/design/family-height-lineup-reference.jpg`（設定稿，唔部署）；`docs/family-story-character-bible.md` 已寫明生成新圖時優先用呢批參考。網站現有故事場景圖未重畫。

### 2026-10-07 · Cursor Chief Lead（中文詞牆 iPad 版面修正，解除部署阻塞）

- `915730a` 中文主題詞牆令學習頁成頁捲動、sticky「開始挑戰」疊住詞卡；`9694737`／`fd9aeee` 嘅 CI 同 Pages 部署因家庭裝置 smoke 失敗，詞牆同水果店錢包一直未上線（live 停喺 `e9b79f2`）。
- 修正：闊度 ≥701px 時學習頁唔捲，只係詞牆格仔區內捲，「開始挑戰」固定喺下面；手機版面不變。詞牆標題、「聽詞語」同「開始挑戰」改用深色字（量度 11.35:1、5.12:1、5.87:1）；全站共用 `.btn` 字色 `--space-deep` 喺淺色主題下對比不足，未郁，留待另行處理。
- 驗證：iPad Pro 11 直／橫 + iPhone 16 Pro Max smoke 31 個畫面通過（模擬 viewport，非真機）；詞牆及 Connect 測試、invariants、`git diff --check` 通過。改動：`css/styles.css`、`docs/handover.md`。

### 2026-10-06 · ChatGPT／Codex（水果店付款遊戲簡化）

- 水果店十題由第一題開始直接練習付款，移除認一／二／五／十蚊硬幣題；保留點選硬幣放入／取回付款盤、即時計總額及「付錢啦」確認，答案欄標示「完成付款」。
- 水果店故事海報持續顯示：闊屏幕置左、答題畫面在中、付款與回饋在右；窄橫屏海報橫跨頂部；直屏改用可捲動單欄和 16:9 小海報。題目短語音合併場景與本題，不另加冗長介紹頁。
- 驗證：生活技能測試（200 組種子、每組 10 題均為付款題）、計算法測試、41 項 invariants、JS 語法及靜態建置通過。GitHub CI #37483963943 的 iPad Pro 11 直／橫及 iPhone 16 Pro Max 模擬 viewport smoke 通過；本機 Chromium 因 MachPort 權限未能啟動，實體 iPad／iPhone 未驗收。
- 改動檔案：`index.html`、`css/math.css`、`js/math-life-skills-data.js`、`js/math-life-skills-game.js`、`scripts/test-math-life-skills.mjs`、`docs/handover.md`。
- 發佈：`dba0c00` 已推送至 `main`；其初次 Pages run #37483963457 因後續英文 PR #119 同時合併而取消。後續 main merge `88d843f` 包含本提交，CI #37484148234 及 Pages #37484148063 成功。公開站 `version.json` 為 `88d843f`；首頁載入新版水果店海報及淺色佈局，付款題資料不再包含認幣題，海報圖 HTTP 200。

### 2026-10-06 · ChatGPT／Codex（普通中文動物連線插畫）

- 將十四批共五十四張透明 WebP 動物插畫整合到普通中文「動物園」連線配圖；未映射的廣義類別詞保留裝置原生 emoji。只 cherry-pick 動物插畫工作，保留最新主線的其他功能及回饋改動。
- 核對 `assets/image-formats.lock.json`（涵蓋的 109 張 JPEG／PNG 無變更）；五十四張 WebP 由動物測試逐張檢查格式、透明度和大小。Chief Lead 已驗收十四批插畫。
- 驗證：動物插畫測試、Chinese Connect 回歸、41 項 invariants、靜態建置及 `git diff --check` 通過。合併後 Pages／CI 結果及公開站狀態待確認。
- 涉及 `js/words.js`、`assets/animals/wild/`、相關 emoji／字體子集、圖片格式鎖、動物測試及本紀錄。

### 2026-10-06 · ChatGPT／Codex（數學全頁淺色主題及水果店互動完善）

- 數學遊樂園入口、加減法關卡／操作畫面、數字探險、時鐘先學／遊戲、生活挑戰及計算方法統一使用明亮淺色背景與深色文字；改寫舊銀河背景和舊深色操作板的配色，保留每款遊戲版面、鐘面和互動。
- 水果店入場先用原創繪本情境圖和短語音交代任務；認幣題直接展示目標硬幣；付款題以香港硬幣放入／取回付款盤，實時計總額，答錯提示不足／多付金額及修正方法。回饋空白時不再保留空白色條。
- 驗證：數學生活技能測試、四種計算法測試、41 項 invariants、`git diff --check`、iPad Pro 11 直／橫 + iPhone 16 Pro Max 三種 Chromium viewport smoke，以及普通話瀏覽器回歸均通過。兩輪截圖人工檢查確認數學遊樂園、時鐘、數字探險和加減法頁面已用淺色底；Chromium 為模擬 viewport，未做實體 iPad／iPhone 人手驗收。
- 改動檔案：`css/math.css`、`css/additionGame.css`、`docs/handover.md`；本次併入水果店現有 worktree 改動。
- 發佈狀態：等待最終回歸及 GitHub main／Pages 部署確認。

### 2026-10-06 · ChatGPT／Codex（英文學習入口設計）

- 英文學習入口改成淺色遊樂場風格，以三張原創插畫說清故事閱讀、主題詞語及 Phonics 三條路線；新增中英文標題、簡短玩法說明及清楚入口提示，保留原有路由和獨立學習進度。
- iPad 橫向三欄、iPad 直向圖文卡、手機單欄；修正 HTML 原始圖片尺寸撐大卡片造成橫向內容跑出畫面。圖片載入已加到家庭裝置 smoke。
- 本機驗證：41 項 invariants、故事任務、Phonics flow、16 項 storage tests、`smoke-shots.py --no-shots`、三尺寸入口圖片／文字 focused check、靜態建置及 `git diff --check` 通過。CI／Pages 待本次 branch merge 後補記。
- 改動檔案：`index.html`、`css/phonics.css`、`assets/english-worlds/*.webp`、`scripts/smoke-shots.py`、`docs/handover.md`。

### 2026-10-06 · ChatGPT／Codex（首頁圖畫書式改版）

- 主頁換成 Keith 選定的野餐讀書主視覺，擴大成寬幅封面；中文、英文、普通話、數學各自改為大觸控入口，保留「禧禧遊戲樂園」原名稱／網址、Profile／星星／進度與家長書架功能。
- 加入首頁專用故事書風格與 iPad／手機響應式版面；入口既有 JS ID 不變。圖片為原創玩具太空人形象，並非 Buzz Lightyear 官方素材。
- 驗證：`check-invariants.py`（41 項）及靜態建置通過；本機 Chromium 因 macOS Mach port sandbox 無法啟動。三個家庭裝置 viewport smoke 由本次 CI／Pages workflow 執行；實機 iPad 人手視覺檢查未做。
- 涉及 `index.html`、`css/styles.css`、`assets/home-learning-picnic.jpg`、`assets/image-formats.lock.json`、`scripts/check-invariants.py`、`docs/handover.md`。本次 release push 會觸發 CI 及 Pages，結果以發佈回報為準。

### 2026-10-05 · ChatGPT／Codex（數學遊樂園重整與發布）

- 數學入口改為數字探險、加法果園、減法籃球場及時鐘遊樂屋，另保留生活挑戰；移除數學星球入口／飛行流程。四種加減方法以水果格實物操作呈現，數字遊戲以五個一組數至 20。
- 修正合併時首頁英文入口與主線英文 Hub 不一致；主頁維持單一「英文學習・English Learning」入口。
- 裝置版面回歸流程改測新數學四主線。遊戲操作畫面保持一屏；加法／減法選關頁容許內部捲動，避免下方方法卡被裁走。橫向 iPad 外層上下留白改按 viewport 高度計算。
- GitHub CI #389（含 iPad Pro 11 直／橫及 iPhone 16 Pro Max viewport 回歸）及 Pages #334 成功；公開首頁已載入本次版本。此為 Chromium 模擬 viewport，不代表已做實機 iPad／iPhone 人手驗收。
- 數學功能提交：`d4b00d8`；交接紀錄跟進提交：`bab0e58`（CI #391、Pages #335 亦成功）。涉及 `index.html`、`css/math.css`、數學遊戲模組及 `scripts/smoke-shots.py`。

### 2026-10-06 · ChatGPT／Codex（數學全站淺色主題）

- 按 Keith 澄清，淺色遊樂園主題套用到整個數學區及各遊戲畫面，不只時鐘；統一數學畫布、卡片、提示、數線、語音按鈕和加減法介面的色彩對比，維持各玩法本身的互動與版面。
- 驗證：數學生活挑戰／策略測試、中文動物插圖及 Connect 回歸、41 項 invariants、靜態建置及家庭裝置 smoke 均通過。GitHub CI #37467499928、Pages #37467499816 成功；公開首頁回應 HTTP 200，已部署 `css/math.css` 含完整數學畫布淺色背景規則。viewport 測試係 Chromium 模擬，未有人手實機驗收 iPad／iPhone。
- 功能提交及 merge：`ff0860e`／`a46ac31`；涉及 `css/math.css`、`css/additionGame.css`、`docs/handover.md`。GitHub Pages 已發布至 `main`。

### 2026-10-04 · ChatGPT／Codex（英文學習入口整理）

- 主頁統一為單一「英文學習」入口，入面分為故事閱讀、主題詞語及 Phonics；Carter Family、Magic Marker、Wacky Ricky 等故事系列共用故事入口，Little Fox Pilot 留待第二階段。
- 主題詞語認讀與 Phonics 拼讀分開；各路線返回英文學習 Hub，避免主頁過多捷徑。
- 驗證：41 項 invariants、故事任務、Phonics flow、16 項 storage 測試及靜態建置通過。GitHub CI 會補跑家庭裝置版面 smoke；本機 macOS Chromium 因系統 MachPort 權限無法啟動。
- 改動檔案：`index.html`、`js/phonics-app.js`、`js/story-demo.js`、`css/phonics.css`、`css/styles.css`、檢查腳本及規則文件。

### 2026-10-04 · ChatGPT／Codex＋Chinese Lead（普通話 audit 修復）

- 新 `js/pth-content.js` 統一 23 教材影片、69 延伸詞與七組各 10 題；修正蛇/sh 被當 s、圖詞錯配、拼音標示；不再宣稱全部「已核實」。y/w 明確稱拼音字母。
- `mandarin-v2/` 為完整 Tingting `zh_CN` 合成詞音及生成 manifest；教材影片保留原聲。舊 initial-video 分段資料只留歷史，不再載入。單一播放器排除重疊、換頁即停、失敗提示全頁可見、重播完才可提交。
- 新 PTH v2 進度按卡卡／禧禧分倉，Guest 為記憶體；原 PTH v1 備份並保留歷史星星／中途答題數。每玩家每課首次完成記10星，重溫不重複入帳；獎勵保持 PTH 專屬，沒有新增幣或恢復 Supabase。
- 調整 iPad 橫向測驗為單屏、直向用手機式單欄學習卡；拼音改高對比並將聲母加色及底線；影片加入原片縮圖，不再黑框。
- `b9ca5ed` 已部署；正式站 WebKit 檢查另觀察到遠端 byte-range 載入停頓。補強影片 `preload=none` 避免未播放影片搶頻寬，詞音保留25秒有限等待及明確重試，並更新模組版本避免舊快取。本機 WebKit 亦納入驗證；仍未宣稱實機 iPad 或人耳逐詞聽審。
- 本機：41 invariants、16 storage tests、內容／音檔／遷移／去重模型通過；既有家庭 smoke 三尺寸各24畫面通過；PTH 七組70題、69音檔可解碼播完、Profile、快速連按、媒體互斥、音訊失敗及三尺寸測試通過。CI加入PTH專用回歸。證據為 desktop Chromium touch viewport，非實機 iPad；人耳逐詞聽審未宣稱完成。部署狀態以本次 PR／GitHub Actions 為準。

### 2026-10-03 · ChatGPT／Codex（Chinese Connect 職業主題）

- 將 `jobs` 加入「連一連」可玩主題；保留 `jobs_nearby`／`jobs_world` 分冊篩選，分別為 25 詞／5 輪及 20 詞／4 輪（每輪最多 5 組）。
- 驗證：連一連輪次測試、40 項 invariants、GitHub CI run #364 及 Pages 裝置 smoke 均通過。macOS 本機 Chromium 因 MachPort 權限無法啟動；GitHub Linux smoke 已成功。公開首頁 HTTP 200，部署版 `js/app.js` 確認包含 `jobs` allowlist。
- `45be385` 已推送至 `main`；GitHub Pages run #321 成功。
- 改動檔案：`js/app.js`、`scripts/test-chinese-connect-rounds.mjs`、`docs/handover.md`。

### 2026-10-04 · ChatGPT／Codex（Chinese Connect 擴展）

- 將「連一連」擴展至全部 27 個普通中文主題（包括原有水果、動物園、職業）；相反位置和身體感覺用 Connect 專用清晰圖示，唔更改其他遊戲原有 Emoji。動作、情緒和運動沿用已存在嘅角色插圖。
- 紅／橙輯逐本核對後，開放橙輯 12 冊及紅輯 4 冊（《雨傘》《信》《快跑呀》《小明和氣球》）；其餘紅輯 8 冊有缺乏清楚配圖嘅詞語，暫不開放，避免把不同詞配成相同／含糊圖片。待補圖詞：紅①「我的」；紅②「痛了、哎喲」；紅⑤「留給」；紅⑦「誰在叫」；紅⑧「到了、很多」；紅⑨「做、送給、做好」；紅⑩「小頑皮、吹泡泡、跟我玩、跟、風車、我的、吹亂」；紅⑫「請客、不是、東西、不肯、很好、吃東西、吃得很好」。
- 題目只納入有插圖嘅字詞；每輪最多五對、完成一整個主題／書先獲一粒星。測試會檢查全部普通主題圖像覆蓋和已開放書冊逐詞可配圖。
- 改動檔案：`js/app.js`、`js/words.js`、`scripts/test-chinese-connect-rounds.mjs`、`docs/handover.md`。

### 2026-10-02 · ChatGPT／Codex（迎接浠榆妹妹故事）

- 新增〈浠榆妹妹來了〉八頁，描寫出生、到珠海月子中心、護士／阿姨／醫生照顧、洗澡、喝奶和睡覺，以及耀叔叔、娃娃和禧禧探望姑姑和浠榆。新增浠榆包被造型三視圖和八張場景圖；新詞全列為 `extensionWords`，未標作紅書詞。
- 全專案家族故事內容及角色設定把錯寫的「堯叔叔」更正為「耀叔叔」。
- 驗證：家族故事內容檢查 12 篇／76 頁、JavaScript 語法、40 項 invariants、故事任務測試及靜態建置通過；本機預覽載入八頁插圖。提交 `fdab12d` 推送到 `main`，Pages run #315 成功，HTTP 直接檢查新 manifest、角色程式及首頁圖片均為新版。首次公開瀏覽器仍快取舊 JS，本次對故事資料和角色程式 URL 加版本戳，重新觸發部署。
- 改動檔案：`data/family-stories/manifest.js`、`assets/family-stories/characters/xiyu-turnaround.webp`、`assets/family-stories/scenes/xiyu-newborn-p01.webp` 至 `xiyu-newborn-p08.webp`、`js/family-storybook.js`、`docs/family-story-character-bible.md`、`docs/family-storybook-first-edition.md`、`scripts/check-family-stories.py`、`docs/handover.md`。

### 2026-10-01 · ChatGPT／Codex（故事閱讀頁改為 60:40）

- 故事閱讀頁桌面雙欄改為左側 60%、右側 40%，放大場景插圖；右側「重新選詞／提交本頁」按鈕移近詞語池，減少內容區之間的空位。窄屏仍按原設定改為上下排列。
- 驗證：家族故事內容檢查 11 篇／68 頁、40 項 invariants、`git diff --check` 均通過；Chrome 本機及公開頁面都確認職業故事頁圖片和詞語任務以約 60:40 並排顯示。未做實體 iPad／iPhone 驗收。
- `db1b42d` 已推送至 `main`；公開故事頁及新版版面已核實。
- 改動檔案：`css/family-storybook.css`、`docs/handover.md`。

### 2026-10-01 · ChatGPT／Codex（新增職業志願故事）

- 在故事書目加入〈長大以後，我想做甚麼？〉八頁故事，包含消防員、工程師、極地探險家、洗街車司機、醫生、獸醫及太空人；卡卡和禧禧輪流分享志願，並以共同整理職業圖卡收結。
- 每頁維持兩個可從句子抽出的重點詞及兩個干擾詞，並新增八張 900×600 WebP 場景圖。此篇沒有紅書來源詞，明確列為 `extensionWords`，書架標籤顯示「學習詞語」。星星上限由故事清單動態計數。
- 驗證：內容檢查 11 篇／68 頁、40 項 invariants、Chromium 家庭裝置 smoke、靜態網站建置及 CI 通過；Pages workflow 成功，公開頁面、故事 manifest 和首尾插圖均已核實。
- 改動檔案：`data/family-stories/manifest.js`、`assets/family-stories/scenes/future-careers-p01.webp` 至 `future-careers-p08.webp`、`family-storybook.html`、`js/family-storybook.js`、`scripts/check-family-stories.py`、`docs/family-storybook-first-edition.md`、`docs/handover.md`。

### 2026-10-01 · ChatGPT／Codex（Magic Marker MM021–MM073）

- Little Fox → Magic Marker 擴至完整 MM001–MM073，共 73 本／655 個可玩書頁。MM021–MM073 新增 504 頁，沿用 Carter Read & Fill、逐頁 PDF 畫面與來源音檔、每頁答對派星及獨立逐頁進度 key。
- 題目句子按對應 PDF 可見文字擷取；音檔以來源 clip map 對位。低音訊對位信心已在 manifest 註明，未經人工聆聽的頁面不標成音質核實。
- 經 Keith 明確批准，`assets/` 總上限由 120MB 提高至 160MB，保留書頁畫質；單檔上限仍為 400KB，原始 PDF／錄音仍留在 `source-materials/`。
- 驗收：全系列 73 本／655 頁資料及資產測試、`check-invariants.py`、MM073 iPad Pro 11 直／橫與 iPhone 16 Pro Max viewport 流程測試；網站建置成功。
- **踩咗** `AGENTS.md`、`index.html`、`js/story-demo.js`、`data/magic-marker-rest.js`、`assets/story-demo/mm021/`–`mm073/`、`assets/story-demo/SOURCE.md`、`scripts/build-magic-marker-*`、`scripts/check-invariants.py`、`scripts/test-story-mission.mjs`、`scripts/smoke-magic-marker.py`、`scripts/smoke-shots.py`、`docs/handover.md`。

### 2026-10-01 · ChatGPT／Codex（Magic Marker MM003–MM020）

- Little Fox → Magic Marker 擴至 MM001–MM020，共 20 本／151 個可玩書頁。新 135 頁沿用 MM001／MM002 的逐頁原圖、聆聽、Read & Fill、答對派星與獨立進度 key；四個只有短感嘆語而缺可靠逐頁音檔的原書頁及純插圖／空白頁不當成題目。
- `data/magic-marker-expansion.js` 的句子按原 PDF 可見文字擷取，記錄書頁、來源音檔及第一輪音檔對位信心；低信心只代表仍需日後人工聆聽，唔好誤寫成音訊已逐句核實。原素材仍留在 `source-materials/`，網站只含精簡衍生檔。
- 驗收：20 本／151 頁資料及資產測試、`check-invariants.py`、iPad Pro 11 直／橫與 iPhone 16 Pro Max 的完整入口及 MM020 smoke。書架屬瀏覽畫面可捲；遊戲畫面維持不可捲。
- **踩咗** `index.html`、`js/story-demo.js`、`data/magic-marker-expansion.js`、`assets/story-demo/mm003/`–`mm020/`、`assets/story-demo/SOURCE.md`、`scripts/build-magic-marker-*`、`scripts/test-story-mission.mjs`、`scripts/smoke-shots.py`、`docs/handover.md`。

### 2026-09-30 · ChatGPT／Codex（Magic Marker MM001–MM002 試作）

- Little Fox 英文故事書入口新增 Magic Marker 系列，MM001、MM002 共 16 頁；沿用 Carter 的逐頁聆聽、Read & Fill、答對派星及逐頁進度 key。Carter 原書架及 progress key 維持獨立。
- 16 頁書頁圖及逐頁 MP3 由本機 PDF／MP3 壓縮衍生；逐頁句子按 PDF 和 clip map 核對，原素材留在 `source-materials/`。
- 驗收：Magic Marker manifest／頁面資產測試、Carter 85 本／1,033 頁回歸、`check-invariants.py`；iPad Pro 11 直／橫及 iPhone 16 Pro Max smoke 包含系列入口、Magic Marker 書架、MM001 Read & Fill、答對後下一頁。
- **踩咗** `index.html`、`css/story-demo.css`、`js/story-demo.js`、`data/magic-marker-manifest.js`、`assets/story-demo/mm001/`、`assets/story-demo/mm002/`、`assets/story-demo/SOURCE.md`、`.github/workflows/ci.yml`、`scripts/test-story-mission.mjs`、`scripts/smoke-shots.py`、`scripts/build-magic-marker-pilot.py`、`docs/handover.md`

### 2026-09-30 · ChatGPT／Codex（家庭故事頁文字版面統一）

- 十篇故事的每頁敘述和角色對白合併成同一段、同一字級；用「角色說：『對白』」標示說話人，不再用獨立對白框。
- 移除閱讀頁上的重點詞／參考讀本註記，來源資料仍保留於故事 manifest，供遊戲和 provenance 使用。
- **踩咗** `family-storybook.html`、`js/family-storybook.js`、`css/family-storybook.css`、`AGENTS.md`、`scripts/check-invariants.py`、`docs/handover.md`

### 2026-09-30 · ChatGPT／Codex（情緒、常見動作及運動角色插圖）

- 沿用六個既有情緒詞，新增「常見動作」23 詞及「運動」10 詞，並將三組詞卡插圖換成 Kaka／Xixi 角色畫面；其他主題及舊詞保留，生活主題分類照原架構顯示。
- 新動作詞採書面語完整詞形（如「喝水」「睡覺」）；兩主題插圖 WebP 約 2 MB，原始 PNG 留在本機 `source-materials/generated-character-words/`，不部署。
- 驗收：39 張角色詞卡逐張載入測試、iPad Pro 11 橫／直及 iPhone 16 Pro Max 定向 smoke 通過；OpenMoji、字體子集、圖片大小／格式及 `check-invariants` 全綠。全站三 viewport 亦通過版面檢查；另修正 smoke 對原始碼 preview 缺少部署產生的 `version.json` 誤報 404，其餘資產 404 仍會攔截。
- **踩咗** `js/words.js`、`js/app.js`、`css/styles.css`、`assets/character-words/`、`scripts/test-character-word-illustrations.mjs`、`scripts/smoke-character-word-topics.py`、`scripts/smoke-shots.py`、`docs/handover.md`

### 2026-09-30 · ChatGPT／Codex（香港迪士尼故事六頁插圖修復）

- 原書架說明已標示迪士尼故事插圖仍是概念稿，但實際六張頁面圖片仍指向舊簡筆稿；重生六張繪本風格場景圖，逐張壓至 640 × 640 WebP，角色衣著按人物設定維持一致。
- 移除旗幟上疑似品牌化圖案，改為星星和幾何色塊；場景採用原創樂園元素，沒有現成角色或標誌。
- **踩咗** `data/family-stories/manifest.js`、`assets/family-stories/scenes/hongkong-disney-p01.webp` 至 `p06.webp`、`docs/family-storybook-first-edition.md`、`docs/handover.md`

### 2026-09-29 · ChatGPT／Codex（PTH 例詞普通話固定錄音）

- 普通話學習卡及測驗改用教材聲母示範 MP4 對應時間段，產生 69 段獨立 AAC/M4A 普通話例詞錄音；iPad 不再依賴可能被系統錯誤選成粵語的 speech synthesis。無錄音時明確提示，不會退回系統 TTS。
- 為配合 iPad Safari 點按播放限制，從使用者點擊事件內即時呼叫 `audio.play()`；統一播放器仍會先停止上一段，避免快速連點聲音重疊。新增可重現建置腳本，原始 `source-materials/PTH/initials-video/` 不移動、不提交。
- 驗證：69 段 AAC 均可解碼；Chromium iPad 直向點按及快速連點、橫向播放通過；全站 iPad Pro 11 直／橫和 iPhone 16 Pro Max smoke、PTH content test、invariants 通過。Playwright WebKit 執行檔未安裝，故未聲稱完成實體 iPad Safari 驗證。
- **踩咗** `pth-demo.html`、`js/pth-demo.js`、`js/pth-word-audio.js`、`js/pth-word-audio-source.js`、`assets/pth/words/individual/`、`scripts/build-pth-word-audio.mjs`、`scripts/test-pth-content.mjs`、`docs/handover.md`

### 2026-09-28 · ChatGPT／Codex（Story English 完成 Carter Family CF001–CF085）

- Story English 納入其餘 CF041–CF085 共 45 本、515 頁；與原有 CF001–CF040 合計 85 本、1,033 個可玩頁面。每頁有 PDF 場景、來源逐頁錄音和同頁原文挖空題。
- 保留 `source-materials/Carter Family/` 原始 PDF／錄音；網站只放 900px WebP 和 22.05kHz、32kbps mono MP3 衍生檔。`assets/` 現約 99MB；因全集規模把資產總量上限由 60MB 調至 120MB，單一檔案仍限制 400KB。
- 改善生成器對跨行引號台詞的辨識；新增 `scripts/build-carter-41-85.py`，來源／逐頁對應清單在 `assets/story-demo/SOURCE.md`，內容規格在 `docs/carter-family-sentence-reading-plan.md`。
- **踩咗** `AGENTS.md`、`index.html`、`js/story-demo.js`、`data/carter-family-manifest.js`、`assets/story-demo/`、`scripts/build-carter-21-40.py`、`scripts/build-carter-41-85.py`、`scripts/check-invariants.py`、`docs/carter-family-sentence-reading-plan.md`、`assets/story-demo/SOURCE.md`、`docs/handover.md`


### 2026-09-28 · ChatGPT／Codex（Story English 故事書架修復及 CF011–CF020）

- 修復 CF004 起故事書卡片縮圖無圖：書架改用每本第一頁圖作封面 fallback；CF001–CF040 現有 518 頁都用 900px WebP 衍生圖，`assets/` 總量約 56MB，保留 60MB 上限及原始 MP3 音質。
- 故事書架加入全站純瀏覽頁可捲動名單，滑鼠／觸控可向下瀏覽完整清單；標題範圍、書本數和 manifest 都動態／按 CF 編號排序。
- 從本機 Carter Family 原始 PDF 與逐頁 clips 還原 CF011–CF020（139 頁），沒有改動原始素材；40 本故事書依序 CF001–CF040，共 518 頁。
- **踩咗** `index.html`、`css/styles.css`、`js/story-demo.js`、`data/carter-family-manifest.js`、`assets/story-demo/`、`assets/image-formats.lock.json`、`scripts/build-carter-11-20.py`、`scripts/build-carter-first-ten.py`、`scripts/build-carter-21-40.py`、`docs/carter-family-sentence-reading-plan.md`、`assets/story-demo/SOURCE.md`

### 2026-09-26 · ChatGPT／Codex（火星形狀 → 形狀規律）

- 火星移除動物排隊；先學頁、玩法入口、題庫、語音及完成提示全部統一為「認識 10 種形狀，再用形狀找規律」。
- 圓形、橢圓形、三角形、正方形、長方形及五個延伸形狀由字體符號改為統一的鮮艷 SVG 貼紙；規律題初階只出已學基礎形狀，並限 AB／AAB。
- `check-invariants` 新增火星不可混入動物規律的守則；數理 targeted tests、invariants、iPad Pro 11 橫／直及 iPhone 16 Pro Max local browser visual checks 均通過，Playwright smoke 受 macOS Mach port sandbox 限制未能啟動。
- **踩咗** `index.html`、`js/math-app.js`、`js/math-skills.js`、`css/math.css`、`scripts/check-invariants.py`、`docs/handover.md`

### 2026-09-28 · ChatGPT／Codex（PTH 原片與語音修復）

- 23 段聲母示範由錯誤的 0.2–1.3 秒裁片，改回完整原片衍生的 360p 影片；保留全段聲音和原本重複讀音。23 段合計約 6.4MB、單段均低於 400KB；每組只顯示當前 3 段，先載入 metadata 供預覽，按播放後完整載入。
- 移除舊的短切例詞音檔及聲母短音檔，例詞改由瀏覽器明確選取 zh-CN 普通話聲線、正常語速朗讀；無普通話聲線時顯示提示。因本機 `say` 服務實際產生零秒檔，該批檔未保留。
- 保留 23 段本機原始 MP4 不變；示範片媒體清單標記待家庭播放核聽，不再自動靜音偵測或切時間點。全站 assets 檢查現行上限為 60MB，本次不改容量設定。
- **踩咗** `js/pth-demo.js`、`js/pth-word-audio.js`、`data/pth/audio-manifest.json`、`data/pth/initial-video-manifest.json`、`assets/pth/initials/audio/`、`assets/pth/initials/video/`、`assets/pth/words/individual/`、`scripts/build-pth-initial-videos.sh`、`scripts/test-pth-content.mjs`、`scripts/check-invariants.py`、`docs/handover.md`

### 2026-09-26 · ChatGPT／Codex（中文限定裝置原生 Emoji）

- 中文認字嘅生字卡、emoji badge、主題封面及遊戲進度怪獸改用裝置原生 Emoji；iPhone／iPad 會顯示 Apple Color Emoji。
- 保留 `js/emoji-art.js`、OpenMoji 資產及英文 Phonics 原有插圖流程，數理及普通話不受影響。
- 本機 Chrome 驗證中文卡不再輸出 `.emoji-img`，英文食物卡仍輸出 OpenMoji；console 無 error。完整 `check-invariants` 受既有數理「數字關係」blocker 阻擋，與此改動無關。
- **踩咗** `js/words.js`、`js/app.js`、`css/styles.css`、`docs/handover.md`

### 2026-09-23 · ChatGPT／Codex（Sight Words 圖詞連線遊戲）

- 英文 Sight Words 新增獨立 `Connect & Match・連一連・圖詞配對`：一版顯示 5 張圖片及 5 個打亂英文詞，撳圖片再撳英文配對；每張圖片有獨立 speaker 按鈕。
- 配對成功會鎖定兩張卡、iPad 橫向以 SVG 線連接，答錯顯示溫柔英文重試提示；沿用英文 TTS、profile round progress、10 題星星及完成獎勵。
- 新模式以獨立 `screen-phonics-connect` 實作，原有「配一配」及「砌一砌」保持不變；手機直向改為上下排列並隱藏跨欄連線，避免觸控重疊。
- **踩咗** `index.html`、`css/phonics.css`、`js/phonics-app.js`、`js/phonics-words.js`、`scripts/test-phonics-flow.mjs`；`check-invariants`、phonics flow tests、三個 touch viewport focused smoke 均通過。

以下按日期保留原始署名同當時分工，只作歷史紀錄；**現行擁有人以本文上方「分工」表為準**。

### 2026-09-21 · Cursor Chief Lead＋Math Lead（水星換成數字關係）

- 水星由舊點數／補給任務完整換成 0–10 橫向數軸「數字關係」：五步先學＋固定十題（位置、次序、距離、左右移、兩段路、補十、互逆）。
- 新模組：`js/math-number-line-data.js`、`js/math-number-line-game.js`、`css/math-number-line.css`；planet id `number-relations`。
- `kaka-math-v1` schema v5：舊 `count` 點亮只封存，唔承繼新水星完成；金星 `time` 睇鐘完全保留。
- 舊 live 退出：`math-question-engine`／`math-mercury-missions`／`math-manipulatives`／`math-rocket-fuel` 及對應測試。
- **踩咗** 上列數軸檔、`js/math-app.js`、`js/math-storage.js`、`js/math-skills.js`、`js/math-mastery.js`、`index.html`、`scripts/check-invariants.py`、`scripts/smoke-shots.py`、`docs/handover.md`

### 2026-09-21 · Cursor Chief Lead＋English Lead（Carter CF002–003＋iPad 橫向）

- Story English 由單本 Game Night 擴成三本選書：CF001 *Game Night*、CF002 *The Tree House*（12 頁）、CF003 *The School Play*（14 頁）；同一 Read & Fill 流程。
- Hub／主頁掣改為 `STORY ENGLISH・Carter Family`；資產按書分目錄；MP3 壓至單聲道 32kbps 以守住 assets 體積。
- `story-demo.css` 加 `orientation: landscape` 專用一屏兩欄；Listen／Fill 互動掣唔裁切。
- `assets/` 總上限調至 18MB（含故事音檔）；測試、image lock、計劃書／校準文件已更新。
- **踩咗** `js/story-demo.js`、`css/story-demo.css`、`assets/story-demo/`、`index.html`、`scripts/test-story-mission.mjs`、`scripts/check-invariants.py`、`AGENTS.md`、`docs/handover.md`、`docs/carter-family-sentence-reading-plan.md`、`docs/english-content-calibration.md`

### 2026-09-21 · Cursor Chief Lead（《分果果》等正式本全面 gentle）

- Keith 截圖指出《分果果》仍有雨傘干擾字；已將四本正式砌句書一律 `flow: 'gentle'`、清空干擾。
- **踩咗** `data/red-series/sentence-game-data.mjs`、`book-scene-demo.html`、`scripts/test-book-scene-demo.mjs`、`scripts/smoke-book-scene-demo.py`、`docs/handover.md`

### 2026-09-21 · Cursor Chief Lead＋Chinese Lead（《信》gentle 簡化試點）

- Keith 選定方案 A：無干擾字、學測合一、逐詞入格、砌齊自動讀句翻頁；讀音掣常駐。
- 《信》`flow: 'gentle'`；其餘正式本（《分果果》《誰在叫》《快跑呀》）暫維持先學再測＋干擾。
- **踩咗** `data/red-series/sentence-game-data.mjs`、`js/book-scene-demo.js`、`book-scene-demo.html`、`scripts/test-book-scene-demo.mjs`、`scripts/smoke-book-scene-demo.py`、`docs/handover.md`

### 2026-09-21 · Cursor Chief Lead（建立三科本機 Agent 團隊）

- Cursor 主 Agent 升為 Chief Lead，負責 routing、共享檔整合、驗證、commit、push 同部署。
- 新增 `.cursor/agents/math-lead.md`、`english-lead.md`、`chinese-lead.md`；三位都係 `model: inherit` 本機專科 agent，唔用 Cloud Agent。
- 數理／英文／中文按科分流；跨科、主頁、共用 state／Profile／獎勵、CI／invariants 一律由 Chief 認領及整合。
- 專科 Lead 唔自行 push／部署；Keith 繼續只喺 live 網站玩驗收。
- **踩咗** `.cursor/agents/`、`AGENTS.md`、`docs/handover.md`

### 2026-09-21 · Cursor（驗收工作流＋《信》《快跑呀》上線）

- Keith 硬性：驗收只喺網站玩，唔睇 code；已寫入 `AGENTS.md`、`.cursor/rules/keith-play-not-code.mdc`、`docs/qa-check.md`、用戶 rule。
- 《信》《快跑呀》改 `mode: sentence`、`sourceVerified: true`（各 4 關／8 星）；正式砌句現共 4 本。
- **踩咗** 同上規則檔、`data/red-series/sentence-game-data.mjs`、`scripts/test-book-scene-demo.mjs`、`docs/handover.md`

### 2026-09-20 · Cursor（本機接盤紅輯書頁砌句）

- 接過 Codex handoff（`docs/cursor-handoff-2026-09-20.md`）：認領改為 Cursor；全程本機，唔開 Cloud Agent。
- 清走已停用舊版 `sentence-comic-*.jpg`（只喺 image lock 殘留），`check-invariants` **asset-weight 全綠**。
- 正式砌句維持《分果果》《誰在叫》；其餘 10 本仍 `mode: preview`，並新增 `pendingQuestions`（`sourceVerified: false`）供第二人驗收——**未翻 sentence mode**。
- 新建 HQ：`信-p7.webp`、`快跑呀-p3.webp`；更新 `story-page-hq-manifest.json`、`test-book-scene-demo.mjs`（pending 結構檢查）。
- 驗收通過：`node scripts/test-book-scene-demo.mjs`、`python3 scripts/check-invariants.py`、touch smoke 三 viewport。
- 呢段舊「等 Keith 睇 `pendingQuestions`」工作流已被 2026-09-21 規則取代；之後由 agent 核實、測試、部署，Keith 只喺 live 網站玩。
- **踩咗** `docs/handover.md`、`data/red-series/sentence-game-data.mjs`、`data/red-series/story-page-hq-manifest.json`、`assets/book-scenes/red-series-pages-hq/信-p7.webp`、`assets/book-scenes/red-series-pages-hq/快跑呀-p3.webp`、`assets/image-formats.lock.json`、`scripts/test-book-scene-demo.mjs`；刪 `assets/sentence-comic-anan.jpg`、`assets/sentence-comic-balloon.jpg`

### 2026-09-19 · ChatGPT／Codex（PTH 詞語普通話 voice 修正）

- 普通話聲母頁嘅「米飯／貓咪」等詞語播放，改為明確揀普通話 voice，排除 `yue`、`zh-HK`、粵語／廣東話 voice；裝置未提供普通話 voice 時顯示設定提示，唔再靜默播錯語音。
- TTS、教材 MP4 同切頁會互相取消，避免快速連按造成疊音；補上 cache-bust、狀態提示及內容測試，家庭三個 viewport smoke test 通過。
- **踩咗** `js/pth-demo.js`、`pth-demo.html`、`css/pth-demo.css`、`scripts/test-pth-content.mjs`、`docs/handover.md`

### 2026-09-16 · Codex（Keith：Sight Words 五個生活主題）

- Sight Words 新增 My Body、Feelings、Clothes、Family & People、Weather 五個主題，每個主題 12 個完整英文詞及圖像。
- 五個主題沿用現有「睇圖 · 聽音 · 逐格砌字」玩法，並保留中英文卡片標題；新增圖示均通過 OpenMoji 資產檢查。
- **踩咗** `js/phonics-words.js`、`docs/handover.md`

### 2026-09-16 · Codex（Keith：Sight Words 主題雙語標題）

- Sight Words 主題卡補上英文副標題：Animal Spelling Zoo、Food、Vegetables、Places、Vehicles、Fruit、Household Items、School Items、Hong Kong Festivals。
- 香港節日五個子主題同步補回中文名稱，英文名稱保留於第二行；Phonics 下半部維持原本顯示。
- **踩咗** `js/phonics-words.js`、`js/phonics-app.js`、`css/phonics.css`、`docs/handover.md`

### 2026-09-16 · Codex（Keith：Carter Family Read & Fill）

- 移除獨立 Story Mission 的揀圖、揀答案、完整砌句和理解題；`Game Night` 現在只保留一條 `Read & Fill` 流程。
- 每一頁先播放對應 Carter Family 原始逐頁錄音；錄音結束才在同頁開啟短句填空。卡卡把一個完整英文詞拖入或點入空格，答啱後可看完整句子再自己按下一頁。
- 橫向 iPad 改為左邊大故事頁、右邊短句、填空和兩張字卡；手機自動上下排列。12 頁題目各自保留 PDF 頁碼、原始 clip 編號和來源句。
- **踩咗** `index.html`、`js/story-demo.js`、`css/story-demo.css`、`assets/story-demo/SOURCE.md`、`docs/carter-family-sentence-reading-plan.md`、`scripts/test-story-mission.mjs`、`docs/handover.md`

### 2026-09-16 · Codex（Keith：課本溫習移到中文主題頁最頂）

- 主題頁將「課本溫習」移到第一組，紅輯及橙輯會在其他日常主題之前顯示；未改動紅橙輯字表、書本資料或書架。
- 抽查紅輯 PDF 的場景頁，供之後設計「看書頁、聽詞、放字回場景」玩法時使用；暫未把原始 PDF 或掃描頁部署。
- **踩咗** `js/app.js`、`docs/handover.md`

### 2026-09-16 · Codex（Keith：Carter Family Story Mission）

- Story English 的 `Game Night` 現在有兩條清楚路徑：`Read the Story` 保留 12 頁電子書和對應逐頁原始錄音；`Story Mission` 將原本拆散的 Word Cards／Say It／Picture Talk 重組成一輪 10 題。
- 試點題型依次包含聽句揀故事場景、在原句找字、按順序砌句、句子辨認、故事理解和跟讀；所有示範都重播對應故事頁音檔，唔會用英文 TTS 代替 Carter Family 原錄音。
- 六句 `Game Night` 內容均保留 PDF 頁碼和原始逐頁 clip 編號；資產來源記錄已改為新的 `source-materials/Carter Family/` 位置。
- `scripts/test-story-mission.mjs` 會守住 10 題組成、原錄音入口、來源追溯和「不使用英文 TTS」要求；家庭裝置 smoke 及 invariants 已通過。
- **踩咗** `index.html`、`js/story-demo.js`、`css/story-demo.css`、`assets/story-demo/SOURCE.md`、`scripts/test-story-mission.mjs`、`docs/handover.md`

### 2026-09-16 · Codex（Keith：Carter Family 素材集中與閱讀任務規劃）

- Carter Family 原始教材已由 Downloads 集中遷到 `source-materials/Carter Family/`，保留原有 PDF、完整 MP3、逐頁 clips 與來源說明檔的結構；素材庫仍被 Git ignore，不會直接部署。
- 新增 `docs/carter-family-sentence-reading-plan.md`：由 PDF 場景與對應原始逐頁錄音建立可追溯句子資料，先以 `Game Night` 做三句、十題的 Sentence Mission 試點，再逐本擴展閱讀練習。
- **踩咗** `AGENTS.md`、`docs/carter-family-sentence-reading-plan.md`、`docs/handover.md`

### 2026-09-16 · Codex（Keith：移除舊常見字）

- `常見字・1` 至 `常見字・4` 已從英文選單及資料層移除；它們把高頻功能詞、主題詞及不同玩法混在一起，不能再作為重建新常見字的基礎。
- **踩咗** `js/phonics-words.js`、`docs/handover.md`

### 2026-09-16 · Codex（Keith：英文 Sight Words 主題擴充）

- Sight Words 新增車輛、水果、家居用品、學校用品；每個主題各有 10 個完整英文詞，全部沿用動物拼字園的學習卡、phonics、拖拉／點按拼字及完成連讀流程。
- 「香港節日」為獨立入口，內有 Christmas、Lunar New Year、Mid-Autumn Festival、Dragon Boat Festival、Halloween 五個任務，各 10 個不重複詞語。
- 加入短語拼字顯示：`Santa Claus`、`red packet`、`lion dance`、`dragon boat` 等詞間保留分隔線，只有英文字母是可拖動的拼字格。
- 補齊新詞所需的 7 個 OpenMoji SVG；phonics flow、storage、invariants、家庭裝置 smoke 均通過。
- **踩咗** `index.html`、`js/phonics-words.js`、`js/phonics-app.js`、`css/phonics.css`、`assets/openmoji/`、`scripts/test-phonics-flow.mjs`、`docs/handover.md`

### 2026-09-16 · Codex（Keith：英文 phonics＋拼字連讀）

- Keith 初步錄製的 10 段 AAC/M4A 保留在 `source-materials/`，因背景雜音不部署、也不在正式遊戲播放。
- 當時的試點設計曾以 `rice` 示範 `/r/ + ice → rice`。2026-10-28 全題庫 audit 發現 repo 沒有獨立 `ice` 音檔，故 Emoji Spelling 已移除此映射，改用完整詞語 TTS；此處只保留歷史決策紀錄。
- 當時的拼字流程按真實字母格 `r i c e`；目前 Emoji Spelling 仍照此拼字，rice 不再播放未驗證的 rime 音塊。
- `test-phonics-flow.mjs` 覆蓋上述 rime 流程；invariants、storage、家庭裝置 smoke 均通過。
- **踩咗** `js/phonics-words.js`、`js/phonics-app.js`、`scripts/test-phonics-flow.mjs`、`docs/handover.md`

### 2026-09-13 · Codex（Keith：英文 phonics＋拼字融合流程）

- `SPACE RANGER ENGLISH` 以完整單字主題為入口；新增「動物拼字園」10 字，字卡可聽全字及逐個 verified phoneme。
- 拼字任務支援 tap／drag；每格播放音素，完成後按音素順序連讀、讀完整英文及正面回饋，再由 KAKA Ranger 射星。
- 每輪固定 10 題／10 星，中途進度按卡卡／禧禧分倉；完整可見瀏覽器測試由 `1/10` 續玩至 `10/10`。
- iPad Pro 11 直／橫全部一屏；iPhone 16 Pro Max 無重疊、剪裁、404 或 console error。
- **踩咗** `js/phonics-words.js`、`js/phonics-app.js`、`css/phonics.css`、`scripts/test-phonics-flow.mjs`、`docs/handover.md`

### 2026-09-12 · Codex（Keith：PTH 第一單元資料層）

- 新增《快樂拼音》低班第一單元資料：聲調、單韻母、b/p/m/f，固定跟教材次序。
- 新增10題混合鞏固題、普通話音檔 manifest（教材QR pending；明確禁止粵語TTS fallback）及獨立內容驗證測試。
- **踩咗** `data/pth/`、`js/pth-data.js`、`scripts/test-pth-content.mjs`、`docs/handover.md`

### 2026-09-12 · Codex（Keith：中文掌握度記錄及詞語鏈第一輪）

- 聽一聽／配一配答錯改記被考目標字；砌一砌改用獨立 `build` 統計，不混入認字掌握度；保留舊 `right`／`wrong`／`streak` 欄位兼容。
- `pickTarget()` 只用 recognition 掌握度加權；新增 `scripts/test-chain.mjs` 及 storage 分玩法／幣位測試。
- 詞語鏈收窄為 Keith 指定五詞示範鏈，移除未核實鏈；共享字文案改清楚，完成只加一粒紀錄星，並共用「砌一砌」每日幣位，唔新增第四種幣。
- **踩咗** `js/app.js`、`js/storage.js`、`index.html`、`scripts/test-storage.mjs`、`scripts/test-chain.mjs`、`docs/handover.md`

### 2026-09-12 · Codex（Keith：Carter Family Story English・Game Night）

- 新增 `Game Night` 英文故事示範：12 頁學校 PDF 衍生頁圖配 12 段對應逐頁錄音；錄音結束後自動翻下一頁
- Vocab、Say It、Picture Talk 改用故事插圖；修正延遲排隊的粵語 TTS 插入英文朗讀問題
- 首頁英文入口命名為 `SPACE RANGER ENGLISH`，並將 Story English 固定排在其下方
- 數理 storage／題目引擎／掌握度測試全綠，未改任何數理程式或數據
- **踩咗** `index.html`、`js/story-demo.js`、`js/speech.js`、`css/story-demo.css`、`assets/story-demo/`、`assets/image-formats.lock.json`、`scripts/check-invariants.py`、`docs/handover.md`

### 2026-09-08 · Cursor（Keith：書本掃描書架）

- 新增公開靜態書架 `book-scans/`：列出 7 本《我自己會讀》紅輯家庭掃描 PDF（檔名原樣；PDF 二進制另外 commit）
- 主頁底部低調「書本掃描」連出去（新分頁），唔擋四大玩法入口
- **冇改** `js/words.js`／字卡／OCR
- **踩咗** `book-scans/index.html`、`index.html`、`css/styles.css`、`scripts/check-invariants.py`、`docs/handover.md`

### 2026-09-08 · Codex（加減法統一回答流程＋操作版面修正）

- 加法加入「回答」掣；放滿物件只代表完成操作，必須確認後先判題、播答啱聲及進入下一題
- 加法及減法工作區統一使用主操作欄＋副物件欄，桌面自適應兩欄、窄屏上下排列
- 加法拖曳後加入短暫 click 抑制，避免一次拖曳同時觸發撳一下而重複放入物件
- 未完成數量時撳回答會保留原題並顯示針對性提示
- **踩咗** `index.html`、`js/additionGame.js`、`js/subtractionGame.js`、`css/additionGame.css`、`docs/handover.md`

### 2026-09-08 · Codex（數理物件量詞修正）

- 加法及減法所有物件加入獨立量詞資料：士多啤梨「粒」、雞仔／小白兔「隻」、金幣「枚」、星星「顆」
- 題目、錯誤提示、完成語音及無障礙描述全部由同一份量詞資料生成，避免畫面同聲音不一致
- **踩咗** `js/additionData.js`、`js/additionGame.js`、`js/subtractionData.js`、`js/subtractionGame.js`、`docs/handover.md`

### 2026-09-08 · Codex（減法回答確認掣＋桌面版面修正）

- 月球減法改為「先操作、再回答」：撳／拖物件只會移動到拿走區，必須撳「回答」先判斷，數量不足會提示而不會跳題
- 減法桌面版改用自適應兩欄：白板佔主欄、拿走區固定副欄；總寬由容器計算，避免白板同拿走區重疊；手機版自動上下排列
- **踩咗** `index.html`、`js/subtractionGame.js`、`css/additionGame.css`、`docs/handover.md`

### 2026-09-08 · Codex（加法白板整理＋月球減法拿走第一版）

- 加法 Level 1／2 合併成單一較大、淺色實體白板，移除重複嘅獨立十格板，Level 2 教學提示保留喺白板文案內
- 數理星球詳情頁移除「下一粒／飛去下一粒」跨星球入口，統一由銀河 landing page 揀星球
- 月球正式加入減法拿走：Level 1（2–10）及 Level 2（11–20），每級十題；白板物件可以撳或拖去拿走區，完成一輪沿用 KAKA RANGER 獎勵畫面
- `kaka-math-v1` 新增獨立 `subtractionProgress`，保留卡卡／禧禧 Profile 隔離及舊資料兼容
- **踩咗** `index.html`、`js/additionGame.js`、`js/subtractionData.js`、`js/subtractionGame.js`、`js/math-app.js`、`js/math-skills.js`、`js/math-storage.js`、`css/additionGame.css`、`docs/handover.md`

### 2026-09-08 · Codex（地球加法 Level 1/2 + 十題獎勵流程）

- 地球加法由 5–10 六個數字基地改為兩個清晰階段：Level 1（2–10）及 Level 2（11–20）；每個 Level 十題，Level 1 完成後解鎖 Level 2
- 每題輪換士多啤梨、雞仔、金幣、小白兔、星星及閃閃星；左側／下方 Pool 可以撳或拖物件入白板，保留具體物 → 圖像 → 算式嘅 Montessori 路徑
- 每題答對累積數理星星；完成十題顯示與中文認字相同風格嘅 KAKA RANGER 獎勵畫面，可再玩或返銀河；水星補給、數數、睇鐘、形狀及規律輪次統一為十題目標
- `kaka-math-v1` 保留舊 `unlockedBase`／5–10 mission 讀取兼容，新增 Level 進度欄位，唔會清走舊進度
- **踩咗** `js/additionData.js`、`js/additionGame.js`、`css/additionGame.css`、`js/math-storage.js`、`js/math-mercury-missions.js`、`js/math-app.js`、`index.html`、`scripts/check-invariants.py`、`docs/handover.md`

### 2026-09-08 · Codex（數理銀河 landing + 技能徽章 + KAKA RANGER 品牌）

- 「太空戰士數理」入口改為直接進入銀河總覽；九個天體以 3×3 顯示，逐粒加原生 emoji 技能徽章及「可以出發／即將開放」狀態
- 學習次序改為水星數感 → 金星睇鐘 → 地球加法 → 月球「減法・拿走」預告；月球今次只定方向，未實作減法遊戲
- 整套行星圖用連邊 flood-fill 去除烘焙黑底並更新 image lock；土星方框／紫邊及其他行星黑圈已消失
- 星球詳情頁移除 CSS 兔仔，改用透明 `kaka-ranger-logo.png`；返回流程改為詳情 → 銀河 → 主頁
- 實際瀏覽器驗收 iPad Pro 11 橫／直及 iPhone 16 Pro Max：桌面／iPad 九格同屏，手機兩欄可捲且無橫向溢出；invariants、math storage、mastery、manipulatives 全綠
- **踩咗** `index.html`、`js/math-app.js`、`js/math-skills.js`、`css/math.css`、`assets/math/planets/*.png`、`assets/image-formats.lock.json`、`scripts/smoke-shots.py`、`docs/handover.md`

### 2026-09-08 · Cursor（金星睇鐘 + 火星形狀／推理；接撤走舊金星）

- 舊金星邊多邊少／公平分享已撤；金星改「睇鐘」：先學模擬鐘＋電子鐘；玩法「揀鐘面」「揀電子鐘」；`planet id` 仍 `time`（進度保留）
- 月球改 `id: moon`、「即將開放」空位
- 火星：先學形狀＋規律；玩法「揀形狀」「補規律」
- 清走舊 `compare-qty` 點亮；`currentPlanetId === compare-qty` → `time`
- **踩咗** `js/math-app.js`、`js/math-skills.js`、`js/math-storage.js`、`index.html`、`css/math.css`、`css/styles.css`、`js/star-fx.js`、`scripts/check-invariants.py`、`scripts/test-math-storage.mjs`、`docs/*`

### 2026-09-07 · Cursor（Montessori M2 Sprint 3 + M3/M7/M8）

- `js/math-mercury-missions.js`：水星每輪 5 題混合（火箭入油／外星人餵食／星座修復／多一少一／個人化重練）；玩法入口改「太空補給任務」；向後兼容 `KakaMathRocketFuel`
- `js/math-venus-balance.js` + `#screen-math-venus-balance`：金星「公平分享・分一分」；`mountBalanceBoard` 雙餐盤
- `js/math-mastery.js`：`pickSkillForReview`（40/30/20/10）+ `summarizeMathProgress`；進度頁數感摘要
- **踩咗** `js/math-manipulatives.js`、`js/math-mercury-missions.js`、`js/math-venus-balance.js`、`css/math-manipulatives.css`、`js/math-app.js`、`js/math-mastery.js`、`js/app.js`、`index.html`、`js/star-fx.js`、`scripts/check-invariants.py`、`scripts/test-math-*.mjs`、`docs/math-build-plan.md`、`docs/handover.md`

### 2026-09-07 · Cursor（Keith：Montessori M1 + 水星火箭入油）

- 新增 `js/math-manipulatives.js` + `css/math-manipulatives.css`：原生 emoji 拖放／撳放操作層（唔用 OpenMoji）；`scripts/test-math-manipulatives.mjs`
- 新增 `js/math-rocket-fuel.js` + `#screen-math-fuel`：5 題火箭入油、語音計數、三級提示、掌握度接入；玩法頁主入口「火箭入油」；「數一數・揀數（經典）」保留作後備
- `check-invariants.py` 加 `check_math_manipulatives()`；`smoke-shots.py` 數理流程探測火箭入油畫面
- **踩咗** `js/math-manipulatives.js`、`js/math-rocket-fuel.js`、`css/math-manipulatives.css`、`js/math-app.js`、`js/math-skills.js`、`index.html`、`js/star-fx.js`、`css/styles.css`、`scripts/check-invariants.py`、`scripts/smoke-shots.py`、`docs/math-build-plan.md`、`docs/handover.md`

### 2026-09-07 · Cursor（Keith：精簡檢查——家庭裝置 + 禁預設 computerUse）

- `smoke-shots.py` 預設只跑 iPad Pro 11 直／橫 + iPhone 16 Pro Max（3 viewport）；舊全尺寸改 `--all`
- CI／deploy layout job 跟預設；檢查 agent Fast review 改 ≤5 分鐘；版面改動最多 2 張截圖、預設唔錄片／唔 computerUse
- `check_family_smoke_devices()` 鎖住家庭裝置 viewport
- **踩咗** `scripts/smoke-shots.py`、`.github/workflows/ci.yml`、`deploy-pages.yml`、`AGENTS.md`、`docs/qa-check.md`、`docs/handover.md`、`scripts/check-invariants.py`

### 2026-09-07 · Codex（Keith：數學 Phase 1B 水星數感任務）

- 水星由單一「睇物件揀數字」升級為每輪 6 題數感任務：兩題逐粒點數、快速認量、數量守恆、數字配數量及多一／少一
- 逐粒點數時每件只可計一次，數完才開放答案；答錯有兩級針對性提示，第二次會重設逐粒點數讓孩子真正再數，而不是亂試答案
- 每題接入 Phase 1A：分開保存首次答對、協助完成、提示次數、表示方式及錯因；完整一輪保存任務摘要，已點亮水星重玩亦會正常結束
- 新增純資料題目引擎及 1,000 輪隨機邊界測試；移除缺少 OpenMoji 資源的衛星隨機物件，避免偶發 404
- 已驗證：桌面實際完成完整 6 題；iPad 橫／直及 iPhone 無捲動、重疊、橫向溢出或 console error；全站測試及 invariants 通過
- **踩咗** `js/math-question-engine.js`、`js/math-app.js`、`css/math.css`、`index.html`、`scripts/test-math-question-engine.mjs`、`docs/math-build-plan.md`、`docs/handover.md`

### 2026-09-07 · Codex（Keith：數學 Phase 1A 學習紀錄與掌握度基礎）

- `kaka-math-v1` 由 schema v3 無損升級至 v4；保留原有星星、已點亮星球及 Cursor 地球加法進度，並為卡卡／禧禧分別新增技能、錯題及任務紀錄
- 新增獨立 `math-mastery.js`：首次答對、提示後完成、提示次數、最近 12 次表現及跨日掌握判斷分開保存；已掌握技能近期退步會標記為需要重練
- 錯題最多保留 50 項、任務最多 30 項，避免 `localStorage` 無限增長；今階段只建立資料基礎，沒有更改數學遊戲介面
- 已驗證：math-storage 7 項、math-mastery 5 項、全站 invariants 35 項全部通過
- **踩咗** `js/math-storage.js`、`js/math-mastery.js`、`scripts/test-math-storage.mjs`、`scripts/test-math-mastery.mjs`、`index.html`、`docs/handover.md`

### 2026-09-05 — Cursor：地球加法星球（能量方塊）

- 重構地球 `compare-size`：舊大細長短 → 原創太空能量方塊加法（槽 A 預放 + 槽 B 拖放／點擊 + 倉庫方塊）
- **模組**：`js/additionData.js`（5–10 關）、`js/additionGame.js`（狀態／拖放／算式）、`css/additionGame.css`（太空霓虹方塊）；`math-app.js` 只接 `KakaAdditionGame`
- `kaka-math-v1` `additionProgress` 預設解鎖 5、逐關解鎖；完成能量十點亮地球；合併慶祝 + 粵語 TTS + 數理星
- 已驗證：`check-invariants.py` 35 項、math-storage 5 項；關卡／遊戲 Playwright + demo 片
- **踩咗** `js/additionData.js`、`js/additionGame.js`、`css/additionGame.css`、`js/math-app.js`、`index.html`、`js/math-storage.js`、`js/math-skills.js`、`scripts/check-invariants.py`、`scripts/test-math-storage.mjs`

### 2026-09-05 · Codex（Keith：紅⑥《快跑呀》完整 PDF 複核）

- 逐張核對完整 PDF 第 3 頁 8 張及第 7 頁 4 張認字卡；網站原有 12 項表面形、詞／短語邊界及順序全部吻合，沒有新增或刪除
- 將 JSON 及網站 `cardSource` 由舊掃描字卡紀錄更新為完整 PDF 正式證據；以 `apply-book-cards.py --write --sync-topic` 重建及驗證 12 項書本字表
- 本機介面確認「紅輯・快跑呀」顯示 1/12，書本入口及學習卡可正常開啟
- **踩咗** `data/book-cards/rb_kuaipao.json`、`js/words.js`、`docs/handover.md`

### 2026-09-05 · Codex（Keith：Phonics 砌字完整英文聲音流程）

- 「砌一砌」每題載入後先以英式女聲 TTS 示範完整單字；拖放或點按正確入格均逐個播放媽媽的 phoneme 錄音
- 最後一格按「phoneme → 完整單字 → 英文鼓勵」順序播放；鼓勵會按 Profile 稱呼 Kaka／Hei Hei，錯誤提示亦改為短英文並不再重播答案
- 每個短音播完才接受下一格，避免快速連按截斷錄音；加入換題／離頁 generation guard，舊題延遲語音不會漏到新畫面
- 已驗證：實際瀏覽器聲序 `rat → r/a/t → rat → Great job, Kaka!`；invariants、storage／math-storage／version tests 全綠；5 種 iPad 及 2 種 iPhone 無裁切、重疊、404 或 console error
- **踩咗** `js/phonics-app.js`、`docs/handover.md`

### 2026-09-05 · Codex（Keith：Phonics 49 音分段清單＋透明 hero 圖）

- 「字母音訓練基地」由無語意的 01–10 橫列改為完整清單：基礎單字母音 25、輔音組合 10、母音組合 14；合共 3 大類、13 個具名 Sound Missions、49 音
- 每個音可在清單直接播放；每組保留「溫習本組」集中大卡及「小測驗」聽音辨形，最後一組只有 `ear／air` 亦可正常二選一
- `oo` 長音／短音以同字形加明確中文標示，避免只看檔名；清單屬純瀏覽頁，iPad／手機可安全捲動
- KAKA RANGER logo 原檔已有 alpha；方形底實為共用 `.phonics-hero img` 背景以較高 specificity 覆蓋。以精準 CSS 同時恢復 logo 及右側 Ranger 真透明背景，沒有重畫品牌圖
- 已驗證：invariants、storage／math-storage／version tests 全綠；5 種 iPad 及 2 種 iPhone 共 12 畫面無裁切、重疊、404 或 console error；本機人眼確認清單層級及 hero 透明效果
- **踩咗** `index.html`、`js/phonics-words.js`、`js/phonics-app.js`、`css/phonics.css`、`css/styles.css`、`scripts/smoke-shots.py`、`docs/handover.md`

### 2026-09-05 · Codex（Keith：媽媽 49 音錄音＋Phonics 聲音訓練基地）

- 保留 `source-materials/Phonics/mama phonic recording/` 49 個原始 MP3 完全不變並排除 Git／部署；網站只使用另外產生的副本
- 匯入器由每個三次讀音原檔選取中間一次，保留起落緩衝、統一音量並壓成 44.1kHz 單聲道 96kbps；49 個網站副本合共約 464KB
- 「字母音訓練基地」分成 10 個循序 Sound Missions，涵蓋單字母、雙字母及三字母音；每組可先逐音溫習，再做聽音辨形
- 移除音檔失敗時讀字母名稱的 TTS fallback，避免把 letter name 當 phoneme；音素能力紀錄繼續按 Profile 分倉
- 已驗證：原始檔處理前後 SHA-256 完全相同、49 個音檔 URL 全部 200、invariants／storage／math-storage／version tests 全綠；5 種 iPad 一屏到底，2 種 iPhone 無重疊／裁切，零 404／console error
- **踩咗** `.gitignore`、`assets/phonemes/`、`css/phonics.css`、`docs/phonics-audio-standard.md`、`index.html`、`js/phonics-app.js`、`js/phonics-words.js`、`scripts/build-site.sh`、`scripts/import-phonemes.py`、`docs/handover.md`

### 2026-09-05 · Codex（Keith：紅輯書本字表全面核實）

- 逐頁核對 11 本掃描紅書，將紅①②④⑤⑦⑧⑨⑩⑫由舊推測改為書內認字卡表面形；保留已核實的紅③、紅⑪
- 合併 Cursor 已完成的紅⑥《快跑呀》，統一共用「啊」的 `a_exclaim`，避免重複詞 entry
- 為 9 本新增 `data/book-cards/*.json` 證據檔，補齊詞條與中文字型 subset；所有 12 本紅書現已標記 `verified: true`
- 修正字卡檢查器把繁簡相同的「羊」誤判為簡體字

### 2026-09-04 · Cursor（Keith：紅⑥《快跑呀》字卡覆寫）

- `data/book-cards/rb_kuaipao.json`（`allow_words: true`）→ `apply-book-cards.py --write --sync-topic`
- 舊推測（走／跳／站／坐／慢／贏／追／來／去／回）作廢；12 張卡表面形入 `rb_kuaipao.wordIds`，`verified: true`
- 新詞補入 `js/words.js`（啊／呀／大火／小鹿／斑馬快跑／猴子快跑呀／森林大火啊）；呀用 `ya_exclaim`（`ya` 已係鴨）；短語整卡保留，冇拆斑馬／猴子
- `--sync-topic` 只把新 id 追加到紅輯總表；**其他未對卡嘅紅輯書 `wordIds` 冇改**；**冇掂橙輯**；**唔好 merge Gemini #58**
- 字體 subset 補「啊／呀／森／林」
- **踩咗** `js/words.js`、`data/book-cards/rb_kuaipao.json`、font subset、handover

### 2026-09-04 · Codex（Keith：Phonics Phase 3A 能力紀錄基礎）

- 每個 Profile 新增獨立 `phonicsSkillStats`，分開保存 `recognition`（認音）、`blending`（CVC 解碼／拼合）及 `segmenting`（砌字／拆音）
- 資料來源刻意收窄：單字母聆聽先計認音、看圖揀有 `letters` 的 CVC 字先計 blending、砌有 `letters` 的字先計 segmenting；Sight words、完整單字 TTS 揀圖及撳錯字格位置不計能力分
- 每項保存答對／答錯／streak、最後嘗試／答對日期及最近 10 次結果；舊 Profile 自動補空資料，卡卡／禧禧完全分倉，reset 亦會清理
- 暫時無改出題排序、自動重練或家長進度 UI；等 Phase 3B／3C 使用真實數據
- 新增 3 組 migration／分類／隔離測試及 invariant；同步更新 storage／Phonics app cache bust
- **踩咗** `js/storage.js`、`js/phonics-app.js`、`scripts/test-storage.mjs`、`scripts/check-invariants.py`、`index.html`、`AGENTS.md`、`docs/handover.md`

### 2026-09-04 · Codex（Keith：Profile 頁移除禧禧遊戲樂園入口）

- Profile 選擇頁只保留卡卡／禧禧兩張登入卡，移除底部重複的「禧禧遊戲樂園」外鏈
- 登入後主頁的「禧禧遊戲樂園」主要入口保留；禧禧 Profile、資料及遊戲內容完全不受影響
- 更新 Profile invariant，鎖定外鏈只可出現在主頁，不可再次加入 Profile 選擇頁
- **踩咗** `index.html`、`scripts/check-invariants.py`、`docs/handover.md`

### 2026-09-04 · Codex（Keith：SPACE RANGER PHONICS Phase 2 Sound Energy）

- 全面退役 Numberblocks 式擬人字母：共用元件已刪除眼、嘴、面孔及每個字母固定角色配色
- 「先學一學」「聽一聽」「砌一砌」統一改用深藍 Ranger Sound Energy 節點；點字母時以金色光環表示正在播放，砌啱後以綠色狀態表示完成
- 保留逐字母讀音、插圖、三種玩法、進度及派幣邏輯；插圖仍只顯示直接對應單字嘅現有素材
- 新增 invariant，禁止擬人字母元素／固定角色配色回歸；同步更新 CSS／JS cache bust
- 已驗證：invariants 33 項、storage 11 項、math storage 4 項、version checker 3 項全部通過；390px 手機學習卡及 1024×768 iPad 砌字畫面無溢出，點選字母再放入字格功能正常
- **踩咗** `js/phonics-words.js`、`js/phonics-app.js`、`css/phonics.css`、`index.html`、`scripts/check-invariants.py`、`AGENTS.md`、`docs/handover.md`

### 2026-09-04 · Codex（Keith：SPACE RANGER PHONICS Phase 1 品牌統一）

- Phonics 主題頁全面退役鹿仔視覺：背景改用既有深藍太空主題，hero 改為 KAKA Ranger、星球隊徽及 `c-a-t` 聲音能量設計
- 12 個主題卡統一加入 `MISSION 01–12` 任務編號；今階段只改品牌與導覽視覺，課程內容及玩法保持不變
- 新增 invariant，禁止 Phonics 再引用舊 `phonics-hero.jpg`／`phonics-space-bg.jpg`，並鎖定 KAKA Ranger hero 必要元素
- 已驗證：invariants 32 項、storage 11 項、math storage 4 項、version checker 3 項全部通過；iPad 橫向及 390px 手機實機瀏覽器驗證無重疊／橫向溢出，第一個字母任務可正常開啟
- **踩咗** `index.html`、`css/phonics.css`、`js/phonics-app.js`、`scripts/check-invariants.py`、`AGENTS.md`、`docs/handover.md`

### 2026-09-04 · Codex（Keith：主頁入口層級、Phonics 命名、底部工具列、「長」讀音）

- 「禧禧遊戲樂園」升級成第四個主要入口，視覺同其他學習入口同級；Profile 畫面連結亦同步改名
- 「卡卡字母隊」所有畫面標題及無障礙名稱統一做 `SPACE RANGER PHONICS`
- 「我的進度」「換小朋友」移到主頁內容底部；iPad 直向／橫向及 390px 手機實機瀏覽器驗證無重疊
- 單字「長」由「好長」改成只讀「長」，並加 invariant 防止回歸
- 已驗證：invariants 31 項、storage 11 項、math storage 4 項、version checker 3 項全部通過；瀏覽器 console 零錯誤
- **踩咗** `index.html`、`css/styles.css`、`js/words.js`、`scripts/check-invariants.py`、`AGENTS.md`、`docs/handover.md`

### 2026-09-03 · Codex（Keith：Profile 穩定性驗收 + 安全自動更新）

- 補齊雙 Profile 遷移、資料隔離同數理進度測試；修正舊 Profile 缺少 `economyVersion` 時可能重算並清零金幣嘅風險
- 新增 `version.json` 版本檢查：只會喺 Profile、主頁、進度、主題及書本等安全畫面自動更新；學習或遊戲途中會延後，避免打斷小朋友
- 已新增 storage、math storage、version checker 測試及部署版本檔驗證；GitHub OAuth 暫缺 `workflow` scope，所以今次先保留現有 CI workflow，待權限補齊後再接入三個新測試步驟
- 已驗證：storage 11 項、math storage 4 項、version checker 3 項、invariants 31 項全部通過；本機 build 同主要 Profile／進度畫面 smoke test 通過
- **踩咗** `.github/workflows/ci.yml`、`.gitignore`、`index.html`、`js/storage.js`、`js/version-check.js`、`scripts/build-site.sh`、`scripts/check-invariants.py`、`scripts/test-*.mjs`、`docs/handover.md`

### 2026-09-03 · Cursor（Keith 同意：小改動快徑寫入規則）

- 小改動（換圖、改 2 個 label、文案微調）：CI 綠 → 即刻 merge；證據一張截圖；唔使 demo 片／computerUse／本地 `smoke-shots.py`
- 真改版面／CSS／遊戲流程仍然要完整驗收；invariants 本地綠、font subset、唔跳 CI 仍然硬性
- **冇改** Claude 嘅 OCR／CI／獎勵條／image lock 擁有權，淨係澄清檢查節奏
- **踩咗** `AGENTS.md`、`docs/qa-check.md`、`docs/handover.md`

### 2026-09-03 · Cursor（Keith：對調頭像 + 顯示名禧禧）

- **已 squash-merge PR #91**（`d1bd4a5`）入 `main`；live 要閂 tab 再開

- 卡卡／禧禧頭像對調：卡卡＝露齒笑、禧禧＝圓框較淡微笑
- 畫面顯示名「希希」→「禧禧」；storage id 仍然係 `heihei`（唔改，進度唔會斷）
- 字體 subset 補「禧」
- **踩咗** `assets/profile-*.jpg`、`index.html`、`js/storage.js`、invariants／font subset、AGENTS／README／handover

### 2026-09-03 · Cursor（三方交接：加 Codex／ChatGPT）

- 交接簿改做 Cursor ⇄ Claude (Cowork) ⇄ Codex (ChatGPT)；加「邊個係邊個」同「進行中（認領）」表
- `AGENTS.md`／`CLAUDE.md`／新 `CODEX.md`／`README.md`／`docs/word-card-ocr.md` 對齊
- 字卡 OCR **仍然係 Claude only**；Codex 預設做 Keith 交辦同認領咗嘅 backlog，唔搶現有 lane
- `check_agent_collab_docs()`：CODEX.md／CLAUDE.md 要提 AGENTS.md；handover／AGENTS.md 要提 Codex
- **踩咗** `docs/handover.md`、`AGENTS.md`、`CLAUDE.md`、`CODEX.md`、`README.md`、`docs/word-card-ocr.md`、`scripts/check-invariants.py`

### 2026-09-03 · Cursor（Keith：紅③《雨傘》字表 + 新頭像）

- 紅③ `rb_yusan`：用 issue #57 書本 PDF 故事頁印刷詞覆寫（9 個表面形；舊推測看見／聽見／水／雲朵等作廢）
- JSON：`data/book-cards/rb_yusan.json`（`allow_words: true`）→ `apply-book-cards.py --write --sync-topic`
- **來源係書頁，唔係獨立認字卡相**；其他未對卡紅輯書 `wordIds` 冇改；**冇掂橙輯**；**唔好 merge Gemini #58**
- 卡卡／希希頭像換成太空戰士插畫 JPEG（384×384）；補 `assets/openmoji/1F302.svg`（🌂 收起小雨傘）
- **踩咗** `js/words.js`、`assets/profile-*.jpg`、handover

### 2026-09-03 · Cursor（Keith 授權：雙小朋友 Profile MVP）

- 主頁先揀「卡卡／希希」大頭像；選完先入認字／字母隊／數理
- `storage.js`／`math-storage.js` schemaVersion 3：按 profile 分倉；舊單一資料遷移入卡卡，希希空白
- 掹走家長 PIN／字詞開關／鹿類重點掣；改「換小朋友」+「我的進度」（近 14 日幣、要練嘅字、主題已過／未過，已過可重玩）
- 外鏈文案改「小遊戲樂園」
- 頭像：`assets/profile-kaka.jpg`、`assets/profile-heihei.jpg`
- **踩咗** `js/storage.js`、`js/app.js`、`js/math-storage.js`、`index.html`、`css/styles.css`、invariants／smoke

### 2026-09-03 · Cursor（Keith 實機：ranger 朝右 + 唔擋字池）

- `.space-ranger-img` 加 `transform: scaleX(-1)`（只翻 img，container／sparkle／laser 錨點唔翻）
- 直屏／手機：ranger 改右、抬高、縮小，避開字池／選項格；橫屏維持左下（砌一砌兩欄字池喺右）
- **唔做** ranger 跳入字池空格
- `check_ranger_mirror_dodge` + `smoke-shots.py` 加 ranger 蓋磚／朝右檢查（踩咗 Claude 嘅 smoke 檔，只加 ranger 規則）
- `MUZZLE_ANCHOR` 仍然係 container 中心 `{x:0.5,y:0.52}`；激光改 `-28deg` 向右上

### 2026-09-03 · Cursor（Keith 授權 UI 審查落地）

- 認字／字母隊玩法名統一「配一配」（副標先寫「睇圖，揀漢字」）
- 學習頁「去玩玩」常駐；學完先改「學完喇・去玩玩」
- 上一張／下一張加 ←／→；童面指示縮短；家長說明入家長區
- `.build-ghost` alpha 0.48；未賺幣格改虛線金圈＋聽／配／砌字
- 禧禧入口改細字連出去，唔再同三大 CTA 同級
- 橫屏：主頁 CTA 2 欄、學習卡左圖右字；主題卡藏長描述、分組＋掌握度點
- 今次**冇做**：P0-1 字體、P0-2 掌握度存儲（已喺 main）、P0-3 say、P1-5 version.json；Ranger 去背縮圖視余力

### 2026-09-03 · Cursor（Keith 授權）· 橙④《鞋子》實體字卡覆寫

- `data/book-cards/ob_xiezi.json`（`allow_words: true`）→ `apply-book-cards.py --write --sync-topic`
- 舊推測（鞋櫃／放學／回／家拆分等）作廢；16 張卡表面形入 `ob_xiezi.wordIds`，`verified: true`
- 新詞補入 `js/words.js`（含「脫了」「回家」「舒服地」「舒舒服服地」「地」）；「脫了」用肉月旁「脫」
- `--sync-topic` 只把新 id 追加到橙輯總表；**其他未對卡嘅橙輯書 `wordIds` 冇改**；**冇掂紅輯**

### 2026-09-03 · Cursor（Keith 授權）· 紅⑪《小明和氣球》實體字卡覆寫

- `data/book-cards/rb_xiaoming.json`（`allow_words: true`）→ `apply-book-cards.py --write --sync-topic`
- 舊單字腦補（朋／友／氣／球拆分等）作廢；29 張卡表面形入 `rb_xiaoming.wordIds`，`verified: true`
- 新詞補入 `js/words.js`（含「起牀」「快起牀」，字形係「牀」唔係「床」）；字體 subset 已加「牀」
- `AGENTS.md`：紅輯認字卡改「以卡上實際詞／字／短語為準」
- **唔好 merge Gemini #58**；其他未對卡嘅紅輯書 `wordIds` 冇郁

### 2026-09-02（夜晚）· Claude · 答啱一題 ranger 隨機換 pose

**背景**：Keith 睇完下晝嗰次 sparkle 效果，貼咗張圖出嚟指住 reference sheet 嗰 4 個
「握拳噴火／指嘢／揸手指公眨眼／招手」動作 pose（呢 4 張同 7 個裸頭表情唔同，**全部有
戴頭盔**），問可唔可以答啱一題就換一張出嚟，仲要保留飛星效果。**明確要求「討論先，未
落手」**，傾清楚幾個技術決定先做（見下面），唔係即刻改。

**同 Keith 對齊咗嘅決定**：
1. 發射點簡化——唔再逐張 pose 校準拳頭位，改做身中心固定點（見上面「撞車高危檔案」）。
2. 揸手指公嗰張（同 `kaka-ranger-celebrate.png` 完成一輪嗰張係同一個 pose）都照樣攞嚟
   一齊輪換，即係一輪入面有機會見到兩次（答啱一題見一次、完成一輪又見一次）。Keith 揀
   咗接受呢個重複。
3. 隨機揀，唔係固定順序輪。
4. Claude 今次直接做（同下畫嗰次一樣係例外，唔係常規分工）。

**做法**：
- 由 `docs/design/kaka-ranger-reference-sheet.png` 裁咗 3 張新 pose（握拳噴火／指嘢／
  招手），加埋已有嘅 `kaka-ranger-celebrate.png`（揸手指公），四張都 resize/置中做成
  同 `space-ranger-shooter.png` 一致嘅 192×192 畫布、差唔多嘅角色填滿比例，先唔會轉
  pose 嗰陣睇落忽大忽細：
  - `assets/space-ranger-pose-fistpump.png`（16KB）
  - `assets/space-ranger-pose-point.png`（16KB）
  - `assets/space-ranger-pose-wave.png`（17KB）
  - `assets/space-ranger-pose-thumbsup.png`（14KB，同 `kaka-ranger-celebrate.png` 同源
    但獨立一份、獨立畫布比例，`kaka-ranger-celebrate.png` 本身冇郁，`play-finish` 彈窗
    唔受影響）
  - 幾張都有少少鄰接 sprite bleed 殘留（一小撮火花／殘影），裁到依家嘅程度已經花咗
    幾輪嘗試，睇落唔顯眼，冇再摳落去。
- `js/star-fx.js`：`getGlobalRanger()` 個 `<img>` 加 `class="space-ranger-img"`
  俾 JS 揸到嚟換 `src`；新增 `SHOOT_POSES` 陣列 + `flashRandomPose()`——答啱一刻隨機揀
  一張换上去，`POSE_SWAP_MS`（550ms，同 `rangerShoot` 反彈動畫嗰 0.55s 對齊）之後自動
  換返 `DEFAULT_POSE`（即係而家嘅 `space-ranger-shooter.png`）。`hideRanger()` 加咗
  清 timer + 強制歸位，避免轉緊畫面嗰陣 pose 卡住唔變返。
- `MUZZLE_ANCHOR` 由 `{x:0.279,y:0.678}`（握拳精準座標）改做 `{x:0.5,y:0.52}`
  （身中心固定點）；`css/styles.css` 嘅 `.space-ranger-laser-flash::after` 位置同步
  由 `27.9%/67.8%` 改做 `50%/52%`。飛星軌跡、sparkle 位置冇郁（sparkle 本來就係
  「頭頂附近」，唔靠拳頭座標，換 pose 都合用）。
- `prefers-reduced-motion`：pose 換圖同飛星、閃光一齊喺 `flyStar()` 開頭 return，
  已經有保護，冇加多一重判斷。

**驗過**：`check-invariants.py`（含 `--update-image-lock`）綠、`smoke-shots.py --no-shots`
7 種尺寸 pass、Playwright 連續觸發 6 次答啱，`.space-ranger-img` 嘅 `src` 有隨機換到
4 款、冇 console error、人手 screenshot 逐張 pose 睇過冇明顯走位。

**呢次冇做**：7 個裸頭表情（同 2026-09-02 下畫嗰段講嘅一樣）仍然冇用——冇戴頭盔，同
成套「有頭盔」嘅視覺唔啱。

### 2026-09-02（下午）· Claude · Logo/favicon/分享圖 + 飛星改真圖 + 答啱 sparkle

**背景**：Keith 上傳埋 KAKA RANGER logo lockup（獨立高清圖，446×506，白底冇透明，
已存底喺 `docs/design/kaka-ranger-logo-source.png`），問（1）logo 擺邊、（2）答啱一題
可唔可以連 ranger pose／表情都變、加真星星特效、（3）指出 sheet 好多素材未用。
三點都先討論、AskUserQuestion 俾 Keith 揀先做嘢，唔係自己突擊改。

**1. Logo／favicon（Claude 範圍，冇撞 Cursor）**
- 成套 lockup 去白底（flood-fill 揀走同外框相連嘅白色／灰色，包括原圖左上角一嚿
  鄰接 sprite 嘅殘影），trim 完 421×439 → `assets/kaka-ranger-logo.png`。
- 淨徽章（星球+雙翼章，冇文字）裁成正方形 → `assets/icons/icon-{16,32,48,180,192,512}.png`
  + `assets/icons/favicon.ico`（16/32/48 合併）+ `assets/icons/site.webmanifest`。
  之前成個 app **完全冇 favicon/manifest**，依家 `<head>` 已加返晒 `<link rel="icon">`
  `apple-touch-icon` `manifest`。
- 完整 lockup 用喺分享連結預覽：合成一張 1200×630 嘅 `assets/og-image.png`
  （深紫底配 logo + 標題，字用 `scripts/font-src/NotoSansHK-Bold.otf` 現成起），
  加咗 `og:image`／`twitter:image` meta（絕對 URL）。
- ⚠️ **`scripts/check-invariants.py` 嘅 `check_no_build_step()` 加咗一個 allowlist
  例外**：`https://keithcheungmk.github.io`（自己個 GitHub Pages 域名）。呢個唔係
  runtime 依賴，淨係俾分享連結嗰陣 og:image 用絕對 URL 先啱規格，靜態頁本身唔會
  fetch 呢個 host。如果見到呢個 host 唔好誤刪佢，除非改咗部署域名。

**2. 飛星特效改用真星圖（踩咗 `js/star-fx.js`，見下面「⚠️ 一次性例外」）**
- `flyStar()` 由 `textContent = '★'` 改用 `<img src="./assets/kaka-ranger-star.png">`
  （由 reference sheet 裁 sheet 本身自帶嘅金色星星，65×43，真透明底，744B）。
  CSS `.fly-star`／`.fly-star-trail` 由 `font-size`+`text-shadow` 改做 `width`+多層
  `drop-shadow` filter，效果保持（睇落有光暈），發射／飛行嗰套 keyframe 邏輯全部冇郁。
- 加咗 `.space-ranger-sparkle`（3 粒細星，用返同一張 `kaka-ranger-star.png`），
  同 `.space-ranger-shoot` class 一齊觸發，答啱嗰下喺 ranger 頭頂爆開 3 粒細星
  （0.55s，錯開 delay），畫面上讀到「佢反應咗」。`prefers-reduced-motion` 有保護。

**3. 表情／pose 交換（做咗一半，另一半技術上做唔到，唔係唔想做）**
- Reference sheet 嗰 7 個「純面部表情」全部**冇戴頭盔**（裸頭），但 shooter／celebrate
  兩張已用嘅圖全部**有戴頭盔**——兩者換唔到，直接疊上去個樣會好突兀（斷晒角色連貫性），
  唔係「錢／時間」問題，係現有素材本身冇一張「戴住頭盔嘅第二個表情」。
  所以呢次冇做「換成另一張圖」，改做上面嘅 sparkle 頭頂爆星（唔換底圖，加疊加效果），
  已經喺人手 screenshot 驗過，睇落有「佢興奮咗」嘅感覺，冇搶漢字風頭（sparkle 好細粒）。
- 如果將來真係想要「戴頭盔嘅第二表情」（例如眨眼／張大口），要嘅係一張新畫，
  唔係裁現有 sheet 就有——呢個係俾 Keith／畫圖果邊嘅具體 spec，唔係 Cursor 要諗嘅嘢。

**⚠️ 一次性例外：`js/star-fx.js` 唔係 Claude 擁有，今次係 Keith 直接叫 Claude 踩過去做**
（見上面「而家嘅狀態」），唔代表分工表變咗——`js/star-fx.js` 嘅正常擁有人仍然係 Cursor。
今次改嘅範圍好窄：`getGlobalRanger()`（加 3 個 sparkle span）、`flyStar()`
（`star.innerHTML` 改用 `<img>`），`MUZZLE_ANCHOR`／`ensureSpaceRanger`／
`crop-ranger-shooter.py`／握拳發射邏輯**全部冇郁**。Cursor 下次改呢個檔之前
睇多一眼呢段同 git log，唔好同今次嘅改動打交。

**驗過**：`check-invariants.py`（含 `--update-image-lock`）綠、`smoke-shots.py --no-shots`
7 種尺寸全部 pass、`favicon.ico`／manifest／og-image 用 curl 200 過、Playwright 人手
screenshot 過飛星＋sparkle 兩個時間點都睇到效果（見上面第 2 點）。

### 2026-09-02 · Claude · 完成一輪慶祝畫面換 KAKA RANGER pose

- `play-finish`（認字／字母隊／數理答完一輪嗰個彈窗）個「★」大字換成
  `assets/kaka-ranger-celebrate.png`（由 reference sheet 裁「握拳比讚＋眨眼＋小星星」
  嗰個 pose，235×305、真透明底、29KB）。CSS 只加咗 `.play-finish-star img` 嘅
  sizing，原本嘅 `playFinishPop` 彈出動畫、reduced-motion 保護全部冇改。
- **同怪獸打贏動畫嘅時序**：兩樣嘢一齊由 `showPlayFinish()` 觸發（`refreshStarUI()`
  畫怪獸 `.is-defeated` 喺前，彈窗喺後），本身已經同步，冇加任何額外 glue code。
  右上角幣格會被彈窗嘅深色遮罩蒙住（設計上刻意——怪獸唔應該搶主角），
  中間彈窗嘅 KAKA RANGER 先係主慶祝畫面。
- `js/app.js` 完全冇郁，只改咗 `index.html`（play-finish 個 `<img>`）同
  `css/styles.css`（`.play-finish-star`）。呢個喺 Claude 擁有嘅「獎勵條／幣／怪獸」
  範圍入面，冇撞 Cursor 嘅 `star-fx.js`。
- iPad 5 種尺寸、iPhone 2 種尺寸都人手開彈窗核對過冇 overflow（`smoke-shots.py`
  嘅自動 walk 冇經過呢個彈窗，因為要答完成輪先觸發，暫時淨係人手驗）。

**（已跟進，見上面最新一段「Logo/favicon/分享圖 + 飛星改真圖 + 答啱 sparkle」）**：
Keith 之後直接叫 Claude 跟呢個 idea，落地做法係「頭頂爆幾粒 sparkle」而唔係「換一張
表情圖」——因為查完發現 sheet 嗰 7 個面部表情**冇戴頭盔**，同而家用緊嘅 shooter／
celebrate 圖（有頭盔）換唔到，直接疊會斷晒角色連貫性。想要真係換表情，要新畫一張
「戴頭盔嘅表情」，唔係裁而家 sheet 就有得用。

### 2026-09-02 · Cursor · KAKA RANGER 飛星接入

- **方案 (b)**：玩法頁縮圖改用 `kaka-ranger-solo.png` 衍生嘅 `space-ranger-shooter.png`，唔再手畫槍；
  飛星由**握拳**位射出（`MUZZLE_ANCHOR ≈ {x:0.279, y:0.678}`）。
- `scripts/crop-ranger-shooter.py` 改由 solo 縮放產圖，產物 meta 寫入
  `assets/space-ranger-shooter.meta.json`；`js/star-fx.js` + `css/styles.css` 激光閃光位同步。
- 主頁 hero（`chinese-hero.png`）今次**冇換**——只處理玩法頁 ranger／飛星軌跡。

### 2026-09-01 · Claude · `c5b1c23` → merge `2998374`

1. **主頁 logo 黑邊**：黑邊係烘焙咗喺 `chinese-hero.jpg` 入面（左 41／上 96／右 81／下 30px
   近黑框），唔係 CSS 問題。裁到圖畫真邊界（978×514，保住「士」字）→ 圓角殘留位用
   `cutout-bg.py` 去背 → `pngquant` 壓到 198KB → 出 `assets/chinese-hero.png`，
   `index.html` 嘅 `<img>` 更新 `width/height`。順手裁走 `phonics-hero.jpg` 頂部 23px 黑帶。
2. **怪獸守幣（試水溫版）**：一隻通用怪獸 👾（`assets/openmoji/1F47E.svg`）企喺右上角幣格
   上面，答啱一題就 `.is-hit` 抖一抖，儲夠一輪 `.is-defeated` 爆散，提示由「仲差 N 下」
   變「打贏喇！攞到一個幣」。有 `prefers-reduced-motion` 保護。
   **呢個係試水溫**：暫時全部主題共用同一隻，未分主題。等 KAKA 試玩過先決定要唔要鋪開。
3. **部署閘門漏洞**：`deploy-pages.yml` 之前淨係跑 `check-invariants`，唔跑版面回歸，
   所以 iPad 橫向主頁超出 18–26px 呢個 bug 漏咗上線。而家部署前會跑
   `smoke-shots.py --no-shots`。同時修咗嗰個 overflow（橫向矮螢幕 hero 收窄至 520px／26vh）。

### 2026-08-31 · Cursor（Keith）

- `js/star-fx.js`：太空戰士答啱由槍口射星去星星條（`MUZZLE_ANCHOR` 同
  `scripts/crop-ranger-shooter.py` 同步，改圖記得兩邊一齊改）
- 港式餐廳美食兩冊（經典小菜 15 + 茶餐廳招牌 11），真實相片喺 `assets/food-hk/`
- 主頁加禧禧小遊戲樂園外部連結
- 學習卡唔遮字修正

## 新素材：KAKA RANGER（2026-09-02）

Keith 提供咗一套新角色美術，已入 repo，`check-invariants.py` 綠：
- `assets/kaka-ranger-solo.png` —— 全身企定，真透明底，700px 寬，110KB
- `docs/design/kaka-ranger-reference-sheet.png` —— 多角度／表情／動作參考 sheet（未全部裁，
  唔係網頁用圖；已經裁咗幾個出嚟用：下面「已用」）
- `docs/design/kaka-ranger-logo-source.png` —— Keith 另外上傳嘅 logo lockup 獨立高清圖
  （446×506，比 reference sheet 入面嗰粒細圖清楚好多，白底冇透明；已經去底、裁好放
  `assets/`——下面「已用」）。**唔係網頁用圖**，淨係留返將來要重裁 logo 先用。
- `assets/kaka-ranger-celebrate.png` —— 由 sheet 裁嘅「握拳比讚＋眨眼」慶祝 pose，
  235×305、真透明底、29KB，用喺 `play-finish` 彈窗
- `assets/kaka-ranger-star.png` —— 由 reference sheet 裁嘅金色星星（sheet 本身自帶
  透明底），65×43、744B，用喺飛星特效同 ranger 頭頂 sparkle

同 Buzz Lightyear 撞衫呢一點已經同 Keith 傾過，佢決定接受、照用（`AGENTS.md` 已註明呢個
2026-09-02 決定，唔代表迪士尼／彼思禁令廢咗——將來新畫嘢仍然唔好特登臨摹）。

**已用**：Cursor 用 `kaka-ranger-solo.png` 接咗玩法頁飛星（`space-ranger-shooter.png`，
握拳發射，PR #83）；Claude 用裁出嚟嘅慶祝 pose 換咗完成一輪彈窗嘅「★」；Claude 依家呢次
再用埋星星圖（飛星＋sparkle）同 logo（favicon／icon／og:image，`assets/kaka-ranger-logo.png`
＋ `assets/icons/*` ＋ `assets/og-image.png`）（見上面「最近改動」）。**未用**：sheet 入面
仲有側面／背面／企定／揮手／指嘢／握拳噴火／背噴射／7 個裸頭表情頭像／獨立頭盔背包手套
靴部件圖未裁，留返將來要用先裁（唔好一次過全部裁晒——冇實際用途嘅圖唔好塞入 `assets/`，
靠 `check_asset_weight` 嘅 400KB／12MB 上限）。7 個表情頭像**冇戴頭盔**，同而家用緊嘅
有頭盔造型唔啱直接疊用，詳情見上面「最近改動」第 3 點。

## 全站審查（2026-09-01）

Claude 做咗一次完整審查，結果喺 **`docs/site-review-2026-09.md`** —— 按 P0/P1/P2/P3 排好，
每項有問題、量到嘅證據、建議做法同驗收條件。**Cursor 開工前睇嗰個檔，唔使喺呢度重複。**

重點三項（P0）：字形改用香港標準 + 自己 host 字體、加每隻字嘅掌握度記錄、單字讀音要有得校正。
入面有一節「我睇過但冇問題、唔好去郁」，避免順手優化整壞嘢。

## 待 Keith 話事（真要拍板）

呢表**只**放要 Keith 產品決定嘅題。Agent 見呢表唔等於要停低問；未獲指示前唔主動開工。

| 項目 | 狀態 | 建議擁有人 |
|---|---|---|
| 怪獸 phase 2：每個主題一隻、原創畫、家長開關 | 等 KAKA 試玩結果 | WorkBuddy（方案）＋Cursor（落地） |
| 每日 3 個幣（真錢）會唔會太鬆手 | 等 Keith 決定 | Keith |
| 純面部表情（開心／眨眼等 7 款）要新畫戴頭盔版 | idea | 新畫要 Keith／畫圖 |
| KAKA RANGER logo 擺主頁 `.brand-mark`（同 `.brand-orbit` 二揀一） | 未開工 | Cursor（要 Keith 揀視覺） |
| ~~太空戰士造型同 Buzz Lightyear 似唔似~~ | ✅ 已接受（2026-09-02） | — |
| ~~答啱換 ranger 反應~~ | ✅ 已做（2026-09-02） | — |

## Agent backlog（可直接做，唔使再問）

未認領前唔搶已有擁有人嘅活。開工要由 `origin/main` 開乾淨 worktree，完結＝live。

| 項目 | 建議擁有人 |
|---|---|
| 英文日記：其餘可玩中文書架故事英譯上架（由 `bunny-wonderland-trip` 起） | Anti-Gravity |
| `version.json` 自動 reload（iPad 長開 tab 唔 hard-reload） | Cursor |
| 行星圖黑底去背（技術已驗證） | Cursor |
| 字詞 union：紅輯／橙輯系列總數未計齊 | WorkBuddy（核）＋Cursor（落地） |
| 駝鹿圖（🫎 OpenMoji 淨對角）換清楚插圖 | Cursor |
| 已兌換記錄（累積幣誠實） | Cursor |
無人擁有嘅 repo 項目，由 WorkBuddy／Cursor 經「進行中」認領；已有擁有人嘅唔好搶。Grok bot 可畀第二意見，但預設唔係 repo owner。

## 開工前／收工 checklist

WorkBuddy／Cursor 都跟呢套：

```bash
git fetch origin main
# 由 origin/main 開乾淨 worktree／分支；唔喺長期 dirty WIP 上開工
# 認領「進行中」→ 改嘢
python3 scripts/check-invariants.py               # 一定要 exit 0
# 版面改動先查受影響頁；小改動跟 docs/qa-check.md
# CI 綠 → merge／fast-forward main → 等 version.json 對 SHA → 交可撳網址
# 返嚟更新「最近改動」並刪認領行（署名 WorkBuddy 或 Cursor）
```

⚠️ 部署完，iPhone／iPad 要**閂咗個 tab 再開**先睇到新版（單純 refresh 唔夠，
`index.html` 本身會被瀏覽器 cache）。呢個就係 Agent backlog 入面 `version.json` reload 想解決嘅問題。

### 2026-09-12 · Codex — 本地普通話聲母示範素材

- Keith 已放入 `source-materials/` 根目錄的 23 個聲母 MP4（b/p/m/f、dtnl、gkh、jqx、zhchshr、zcs、yw）；原檔保留，未移動、刪除或直接部署。
- 新增 `data/pth/initial-video-manifest.json`，記錄 23 個來源檔、課本組別、原始 H.264/AAC 規格及時長。
- b/p/m/f 已各自產生輕量衍生影片及 AAC 音檔於 `assets/pth/initials/`（合計約 876KB），供口形示範及聽辨題；其餘 19 個只保留 metadata，避免超出網站資產預算。
- `data/pth/audio-manifest.json` 的 b/p/m/f 已標記 `verified`，並指向本地衍生音檔；聲調／韻母仍待核實來源。
- 驗證：`node scripts/test-pth-content.mjs`、`python3 scripts/check-invariants.py`。

### 2026-09-12 · Codex — PTH demo preview cache bust

- PTH demo blank 卡片問題確認為 preview tab 使用 stale/mixed cached HTML/CSS/JS；fresh `?v=68e8abc` 載入後四張卡正常，非資料或 render failure。
- `pth-demo.html` 的 `css/pth-demo.css` 及 `js/pth-demo.js` 已加共用版本 query `?v=20260914-pth-word-audio`。
- 正確預覽網址：`http://127.0.0.1:5174/pth-demo.html?v=20260914-pth-word-audio`；如仍見舊版，關閉舊 tab 後重新開啟此網址。

### 2026-09-13 · Codex — PTH homepage entry

- 主頁 `screen-home` 新增「普通話拼音」一級入口，與認字、英文、數理並列，連至 `./pth-demo.html?v=20260914-pth-word-audio`。
- 入口為 same-site standalone demo，不接入中文／英文／數學邏輯或共用進度；`source-materials/` 未改動。
- 公開網址：`https://keithcheungmk.github.io/kaka-learn/pth-demo.html?v=20260914-pth-word-audio`。
### 2026-10-01 · ChatGPT/Codex — Wacky Ricky Story English integration

- Added Wacky Ricky as a separate Story English collection (WR001–WR100), retaining its independent source paths, page order, image/audio references and review state; source originals remain local under `source-materials/Wacky Ricky/`.
- This release includes 960 playable page exercises from 100 books. Nine pages without reliable audio alignment remain unavailable and are identified on their book cards and finish flow. The Wacky Ricky hub marks all recordings as awaiting review (477 priority pages; 0 manually listened).
- Keith authorized the shared `assets/` cap at 300,000,000 bytes (decimal 300 MB); the cap counts assets for every game together. The current candidate totals 208,593,873 bytes; the largest asset is 365,106 bytes.
- Automated checks: story mission tests and all 40 invariants pass. Full set of web audio candidates decoded in the earlier local QA pass; no source PDFs/MP3s were modified. Local browser/iPad QA still unavailable in this session (`python -m http.server` socket permission denied; Playwright Chromium MachPortRendezvous permission denied). User authorized deployment before manual listening/device QA; those review states remain visibly pending in the activity.
- Change set: `AGENTS.md`, `index.html`, `js/story-demo.js`, `css/story-demo.css`, `data/wacky-ricky-manifest.js`, `assets/wacky-ricky/`, `scripts/build-wacky-ricky-site-data.py`, `scripts/check-invariants.py`, `scripts/test-story-mission.mjs`.
- Release state: committed as `7bc6ad4`, pushed to `main`, and deployed successfully by GitHub Pages workflow `36856877836` (CI workflow `36856877859` also passed). Live checks returned HTTP 200 for the app, Wacky Ricky manifest, and a sample page image. Manual listening review (477 priority pages) and iPad visual QA remain pending by explicit user authorization.

### 2026-10-01 · ChatGPT/Codex — English Sight Words Jobs

- Added a bilingual `職業 / Jobs` topic with two groups: People Around Us (25) and Jobs Around the World (20), reusing the same occupation emoji illustrations as Chinese recognition cards; added no new binary assets.
- Both groups use the existing Sight Words spelling and picture-word matching flow. Multiword job titles preserve spaces between words. The shared group picker now uses generic labels instead of festival-only copy.
- Validation: `node scripts/test-phonics-flow.mjs`, `python3 -B scripts/check-invariants.py` (40 checks; assets total 208.59 MB), JS syntax checks, and `git diff --check` passed. Device smoke is delegated to the existing Pages workflow because no layout or interaction behavior changed.
- The release push triggers Pages; final CI, deployment, and live status are reported with the release result rather than in a second documentation-only push.

### 2026-10-02 · ChatGPT/Codex — English Jobs phonics tiers and original career art

- Replaced Emoji artwork in all 45 English Jobs word cards and spelling/matching activities with the existing original Kaka/Heihei career illustrations in `assets/careers/`; each job maps to a distinct WebP image.
- Added explicit learning tiers: 13 shorter single-word jobs use phonics tiles; 10 two-word titles (such as `flight attendant`) use two whole spoken-word tiles; 22 longer, irregular, or three-word titles use whole-word recognition and are excluded from letter-by-letter build rounds.
- Added word-part listening to two-word job cards and phrase assembly, mixed phonics and phrase items through each build round, and stopped counting phrase assembly as phonics segmenting progress.
- Validation: JS syntax checks, `scripts/test-phonics-flow.mjs`, `scripts/check-invariants.py` (40 checks; assets 208.59 MB), and `git diff --check` pass. Local `smoke-shots.py --no-shots` could not launch Chromium because macOS denied MachPort rendezvous; deployment CI remains the responsive smoke gate.
- Changes: `js/phonics-words.js`, `js/phonics-app.js`, `css/playground-theme.css`, `scripts/test-phonics-flow.mjs`, `docs/handover.md`.

### 2026-10-02 · ChatGPT/Codex — Hide connector behind phrase word tiles

- Fixed the Jobs learning-card decoration: complete-word phrase tiles (for example, `shop assistant`) no longer show the phonics connector that crossed through the words. Letter-by-letter phonics rows retain their connector.
- Added a regression assertion in `scripts/test-phonics-flow.mjs`.
- Validation: phonics flow tests, JavaScript syntax checks, all 40 invariants, and `git diff --check` passed.
- Changes: `css/playground-theme.css`, `scripts/test-phonics-flow.mjs`, `docs/handover.md`.

### 2026-10-07 · ChatGPT/Codex — Chinese topic word wall

- 普通中文認字／詞語主題改為整頁詞卡，逐張可按來聽粵語；紅輯、橙輯仍使用各自的課本流程，普通話及家庭故事入口保持獨立。
- 「相反位置」仍按八組相反詞並排展示；完成詞語預覽後可進入原有主題挑戰，未改星星規則。
- 驗證：`node scripts/test-chinese-word-wall.mjs`、`node scripts/test-chinese-connect-rounds.mjs`、`node scripts/test-phonics-flow.mjs`、`python3 -B scripts/check-invariants.py`（41 項）、本地建置及 `git diff --check` 通過。
- 本機 `scripts/smoke-shots.py --no-shots` 因 macOS Chromium MachPort 權限未能啟動；推送後由 CI／Pages 家庭裝置 smoke 補驗。
- 變更：`index.html`、`js/app.js`、`css/styles.css`、`scripts/test-chinese-word-wall.mjs`、`docs/handover.md`。整合至主線前尚未部署。

### 2026-10-07 · ChatGPT/Codex — Fruit shop wallet and payment tray

- Simplified the fruit-shop screen to one main play area over a softly visible original shop poster; made the fruit, wallet, and payment tray the visual focus. Added a clearly illustrated wallet, a rounded ceramic-style payment dish, and a brief coin-arrival cue while preserving tap-to-select and tap-again-to-return behavior.
- Added `skills/kaka-scenario-learning-game/SKILL.md` to capture reusable child-centered design guidance: familiar scenarios, concise Cantonese prompts, visual reasoning, unambiguous answer logic, touch-friendly interactions, and appropriately paced feedback.
- Validation: fruit-shop tests, four-method math tests, JavaScript syntax, 41 invariants, static site build, and `git diff --check` passed. Skill validation was manually reviewed because PyYAML is unavailable. Physical iPad/iPhone visual testing remains unverified.
- Changes: `index.html`, `css/math.css`, `js/math-life-skills-game.js`, `scripts/test-math-life-skills.mjs`, `skills/kaka-scenario-learning-game/SKILL.md`, `docs/handover.md`.
- Release status: integrated into the isolated release worktree; GitHub push, Pages deployment, and live verification pending.

### 2026-10-06 · ChatGPT/Codex — Keep Jobs portraits inside Topic Words cards

- Fixed the Jobs / People Around Us word-wall portraits overflowing their cards and covering neighboring rows. The overview now uses contained, landscape photo frames (up to 144×104px; 120×82px on phones), with taller word cards and a face-focused crop; other career-photo screens keep their existing sizing.
- Added regression assertions for desktop and phone portrait bounds and bumped the shared stylesheet cache key.
- Validation: phonics flow tests, JS syntax, all 41 invariants, and `git diff --check` pass. Local responsive smoke could not start because the sandbox denied binding port 5173; deployment CI remains the viewport smoke gate. Static review approved the scoped selectors; no visual/browser QA was captured.
- Changes: `css/playground-theme.css`, `index.html`, `scripts/test-phonics-flow.mjs`, `docs/handover.md`.
