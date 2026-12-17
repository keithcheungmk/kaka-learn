---
name: kindergarten-graded-reader
description: 專為 3–6 歲幼稚園兒童設計「極簡高頻、圖文無縫融合、網頁普通話點讀」中文分級閱讀讀物（含 K1–K3 文本規則、角色／畫風一致性、底部漸變留白水彩 Prompt、互動書頁規格、普通話發聲與 book.json 資料結構）。
version: 3
---

# 幼稚園有聲分級閱讀讀物製作規範（Kindergarten Graded Reader Skill）

> **v3 更新重點**：級別改對齊 K1／K2／K3 並放寬字數；全書頁數改為約 8–10（AI 自決）；加厚插畫風格與角色一致性；補齊實作踩坑（標點計字、`chars`、MP3／高亮、iPad unlock、目錄 WebP、CSS `[hidden]`、文案分層等）。

## 1. 核心教學目標與參考樣本
- **適用對象**：3–6 歲幼稚園（K1–K3）初學認字兒童。
- **核心原則**：透過**適級字數、高頻重複核心詞、看圖猜意、普通話即時點讀**，讓小朋友獨立讀完一整本書，建立閱讀成功感。
- **參考圖片**：完整 package zip 內 `reference_images/p01_cover.png` 至 `p08.png`（本 repo skill 目錄唔存放試閱本圖檔）。
  - **只用嚟對**：版面留白比例、紙本感覺、繁體楷體叠字位置、紅色聲波按鈕位置、外框與紙頁層次。
  - **唔好用嚟抄**：原圖角色、構圖、故事原文；**嚴禁直接複製或轉載原圖與原文**。
  - 後期出圖必須跟本 skill 嘅**風格鎖＋角色圣经**，而唔係臨摹參考圖。

---

## 2. 故事文本與分級標準（Text Rules）

創作新讀本時先鎖定級別（預設 **K1**）。級別名稱直接用幼稚園階段：

| 級別 | 適用階段 | 全書頁數（連封面） | 每頁漢字數（唔計標點） | 句式特徵 |
| :--- | :--- | :--- | :--- | :--- |
| **K1（啟蒙）** | K1 初階 | **約 8–10 頁**（AI 按情節自決） | **約 3–6 字** | 單詞組／極短句；核心名詞與動詞重複要足（建議全書關鍵動作／物件 ≥ 3 次） |
| **K2（進階）** | K2 | **約 8–10 頁**（AI 自決） | **約 4–8 字** | 簡單主謂賓；可開始用「又／然後」等輕連接 |
| **K3（流暢）** | K3／小一銜接 | **約 8–10 頁**（AI 自決） | **約 6–10 字** | 可雙短句或簡單對話；形容詞可適度 |

### 2.1 頁數與結構（節拍式，唔綁死頁碼）
- **預設區間**：每本大約 **8–10 頁（連封面）**；實際頁數由 AI 按情節決定，唔強制剛好 8。多數情況唔好偏離呢個區間太遠（例如少於 7 或多於 11 要有明確理由）。
- **節拍（用功能唔用死頁碼）**：
  1. **封面**：書名（2–4 字）＋ 作者／繪者（可用 `credit` 欄）
  2. **登場＋日常**（約 1–2 頁）：主角登場、建立基本動作或情境
  3. **小狀況 → 嘗試 → 小反轉**（約 2–4 頁）：一次小挫折 → 嘗試解決 → 再一次小反轉（如「又……了」）
  4. **解決＋溫馨收尾**（約 1–2 頁）：找到解決方法＋情感收尾感嘆句
- **跨頁懸念**：頁尾適度用逗號（`，`）把動作拆到下一頁；高潮與結局用感嘆號（`！`）。

### 2.2 文本硬性規則
1. **繁體書面語（正文）**：一律使用香港標準繁體中文書面語，方便普通話朗讀與認字，避免生僻字與粵語口語入正文。
2. **文案分層**：
   - **故事正文／書名／focusWords**：書面語。
   - **網頁按鈕、回饋、提示**（如「讀完啦」「揀啱嘅詞」）：可用香港口語，服務粵語家庭介面。
3. **字數點計**：表內「每頁字數」＝**淨計漢字**；逗號、句號、感嘆號等**唔計入字數**。
4. **`chars` 必須包含標點**：每個標點亦寫入 `chars`，`p` 留空字串；標點**唔播音、唔高亮、唔彈跳**。
5. **核心認字表（Focus Words）**：
   - 每本鎖定 **3–5** 個核心詞。
   - **每個 focusWord 必須在正文至少出現一次**。
   - 結尾「聽音找字」抽 **2–3 題**；每題 **4 選 1**；干擾項優先取自本書其他 `focusWords`，不足先再合理補詞。

---

## 3. 插圖風格與「圖文無縫融合」規範（Illustration & Seamless Blend）

為咗令文字視覺上融入書頁，同時保持 100% 正確繁體楷體同互動點讀，**嚴禁由 AI 繪圖模型把中文字畫死在圖片內**。必須採用 **「底部漸變留白出圖 ＋ 前端無縫疊層」**。

### 3.1 全局風格鎖（Style Lock — 全書共用）
每頁出圖 prompt **必須先貼呢段**，再加角色圣经同本頁動作：

```text
Soft pastel watercolor and colored pencil children's book illustration on warm off-white textured paper (#FAF9F6), gentle hand-drawn pencil outlines, airy and minimalist composition, soft diffused daylight, low contrast, cozy and calm mood, consistent storybook proportions.
NO photorealism, NO 3D CGI, NO plastic glossy eyes, NO hard frames, NO borders, NO drop shadows under the page, NO text, NO letters, NO numbers, NO watermark, NO logos, NO UI chrome.
```

補充鎖定（寫入 skill，出圖時遵守）：
- **紙色**：暖白 `#FAF9F6`；可有極淡紙紋，唔好灰髒底。
- **線條**：幼手繪鉛筆感；唔好粗黑勾線漫畫風。
- **色彩**：粉彩、低飽和；主題色可鮮明（如黃雨傘）但整體仍然柔和。
- **光**：柔和散射；避免霓虹、強逆光、暗黑氣氛。
- **比例畫布**：直式 **3:4**（或 4:5）；主體同動作清爽放在**上方約 70%**。

### 3.2 底部強制融合留白（每頁必加）
```text
The main subject and action are positioned cleanly in the upper 70% of the vertical 3:4 canvas. The bottom 25%-30% of the image softly fades out into clean, pure warm off-white paper (#FAF9F6) with no hard edges, no frames, and no background clutter, leaving a seamless breathing space for overlaid story text.
```

### 3.3 角色圣经（Character Bible — 每本必做）
開書、出圖前先寫死，並寫入 `book.json` 嘅 `characterBible`（英文）：
- 每個角色：年齡感、髮型／毛色、服飾顏色與款式、體型比例、固定道具（如黃色雨傘）。
- 加一句：`Keep the same character design, outfit, and colors on every page; only change pose, expression, and action.`
- **每頁 prompt 組裝順序**：`[風格鎖] + [底部留白句] + [characterBible 原文] + [本頁場景／動作／表情]`。
- 全書唔准中途改衫、改髮型、改主色，除非情節明確需要（極少數）。

### 3.4 出圖後自檢（未過關唔好入庫）
- [ ] 底部 25–30% 夠空白叠字，無硬邊
- [ ] 圖內無文字、無頁碼、無浮水印
- [ ] 角色服飾／髮型／道具色同 bible 一致
- [ ] 構圖無被裁走主臉／主動作
- [ ] 匯出網頁用 **WebP**（建議長邊約 900–1200px，單頁盡量 < 150KB）

---

## 4. 網頁互動書頁與普通話有聲規格（Seamless Page & Putonghua Audio）

### 4.1 視覺一體化（文字融入圖片）
1. **單一書頁畫布**：紙本比例（`3:4` 或 `4:5`），底色 `#FAF9F6`，極淡紙紋與書脊微陰影；外層可用淡粉／暖色頁框氣氛；**嚴禁**圖文之間分割線或另一色文字方框。
2. **無縫融合疊層**：插圖 `mask-image: linear-gradient(to bottom, black 72%, transparent 98%)`；文字區 `position: absolute` 叠於底部約 25%（可配極淡低飽和水彩圓點底紋）。
3. **繁體楷體與按鈕**：
   - 字體：`'BiauKai', 'DFKai-SB', 'KaiTi', 'STKaiti', 'Noto Serif TC', serif`
   - 大字號置中（手機 ≥ 28px，平板／桌面 ≥ 38px），字距 `0.15em`
   - 文字左側緊貼**紅色聲波點讀按鈕**（播放中可有水波紋）；頁角細字頁碼
4. **CSS 隱藏地雷**：任何設咗 `display: flex`／`grid` 嘅頂欄、翻頁列，隱藏時必須寫  
   `[hidden] { display: none !important; }`  
   否則 `hidden` 屬性唔會真係隱藏。

### 4.2 普通話語音播放（Putonghua First）
1. **預設普通話主聲道（`zh-CN`）**：
   - 優先離線預製 MP3：`edge-tts` + `zh-CN-XiaoxiaoNeural` 或 `zh-CN-XiaoyiNeural`，語速 `-15%`
   - 找不到音檔 → `speechSynthesis`（`lang = 'zh-CN'`、`rate ≈ 0.85`）
   - **粵語（`zh-HK`）頂部切換＝可選／非 Phase 1 必做**；未做唔算欠交
2. **iPad／Safari 解鎖**：第一次使用者點擊時同步播一個接近靜音嘅空 `SpeechSynthesisUtterance` 做 **speech unlock**；否則後備 TTS 可能冇聲。
3. **雙層互動發聲**：
   - **整句點讀**：紅掣或「自動朗讀」播整句；同步**逐字變色高亮**
   - **單字點讀**：每字獨立 `<span>`／`<ruby>`；點字播該字普通話並輕微彈跳；**單字優先用 synthesis**，避免同整句 MP3 搶播
4. **MP3 內容 vs 畫面文字**：
   - 畫面 `text`／`chars`：**保留標點**
   - MP3 口語內容：用**可朗讀字串**（可去掉句末標點），避免 TTS 讀出「逗號」異響
5. **高亮對齊預期**：
   - 有 MP3 時可用**時長估算**做逐字高亮（Demo 可接受）
   - 有 `speechSynthesis` `boundary` 事件先可更精準
   - **唔要求**未做字級時間軸都先出貨；唔好暗示必須完美卡拉 OK 對齊
6. **頂部極簡開關**：
   - `拼音`：預設**關**；開則 `<ruby>` 顯示普通話拼音
   - `自動朗讀`：翻頁自動播
   - 左右滑動、箭頭掣、鍵盤方向鍵翻頁

### 4.3 結尾正向回饋
- 讀完最後一頁：短慶祝回饋 → 由 `focusWords` 抽 2–3 題「聽普通話搵詞卡」（4 選 1）→ 可「再讀一次」。

---

## 5. 目錄慣例與資料結構

### 5.1 建議目錄（掛入網站時）
```text
data/graded-readers/<bookId>/book.json
assets/graded-readers/<bookId>/images/p01_cover.webp
assets/graded-readers/<bookId>/images/p02.webp
...
assets/graded-readers/<bookId>/audio/cmn/p01.mp3
...
graded-reader.html          # 閱讀器（?book=... 可換書）
css/graded-reader.css
js/graded-reader.js
```
- 網頁交付圖優先 **WebP**；創作原稿可以係 PNG／JPG 再轉檔。
- `book.json` 內 `image`／`audio_cmn` 用站內可 fetch 嘅路徑。

### 5.2 `book.json` 欄位
```json
{
  "bookId": "umbrella",
  "level": "K1",
  "title": "雨傘",
  "author": "作者",
  "defaultLang": "cmn",
  "characterBible": "English character lock used verbatim in every image prompt...",
  "focusWords": [
    { "word": "雨傘", "pinyin": "yǔ sǎn" }
  ],
  "pages": [
    {
      "page": 1,
      "type": "cover",
      "text": "雨傘",
      "chars": [
        { "c": "雨", "p": "yǔ" },
        { "c": "傘", "p": "sǎn" }
      ],
      "image": "assets/graded-readers/umbrella/images/p01_cover.webp",
      "audio_cmn": "assets/graded-readers/umbrella/audio/cmn/p01.mp3",
      "credit": "作者：卡卡學習樂園",
      "imagePrompt": "optional — authoring note; may omit from shipped JSON"
    },
    {
      "page": 2,
      "type": "story",
      "text": "下雨了，",
      "chars": [
        { "c": "下", "p": "xià" },
        { "c": "雨", "p": "yǔ" },
        { "c": "了", "p": "le" },
        { "c": "，", "p": "" }
      ],
      "image": "assets/graded-readers/umbrella/images/p02.webp",
      "audio_cmn": "assets/graded-readers/umbrella/audio/cmn/p02.mp3"
    }
  ]
}
```

欄位說明：
- `level`：建議用 `"K1"`／`"K2"`／`"K3"`（字串）。舊數字 `1` 可兼容，但新書用 K 標記。
- `characterBible`：**建議必填**（新書）。
- `credit`：可選；封面署名。
- `imagePrompt`：創作時可選筆記；**可唔入最終庫**。
- `chars[].p`：漢字填拼音；標點必須存在且 `p` 為 `""`。

---

## 6. 出貨清單（做完先算收工）
1. 鎖定級別（K1／K2／K3）與主題  
2. 寫 `characterBible`＋風格鎖確認  
3. 寫全文（節拍齊、字數約符合級別、focusWords 全部入文）  
4. 填 `book.json`（含標點 `chars`）  
5. 按「風格鎖＋留白＋bible＋動作」出每頁圖 → 自檢 → 轉 WebP  
6. `edge-tts` 出每頁 `audio/cmn/*.mp3`（口語字串可去句末標點）  
7. 本機走查：封面 → 翻頁 → 紅掣播音 → 拼音 → 單字點讀 → 結尾 4 選 1 測驗；確認測驗時翻頁列有正確隱藏  
8. 若掛入現有學習站：普通話入口可達、一層返回、部署後交可撳網址  

### 主題確認規則
- 用家話「你幫我諗／做 demo／試吓」→ **可自揀 1 個生活主題直接做**。  
- 正式系列新書 → 建議 3 個主題畀用家選，或等用家指定。
