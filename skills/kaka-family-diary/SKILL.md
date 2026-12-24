---
name: kaka-family-diary
description: Create or update KAKA Learn family diary stories and their child-friendly Chinese reading activities.
---

# KAKA family diary

Use the current `data/family-stories/manifest.js`, `js/family-storybook.js`, and project handover as the implementation model. Preserve existing stories, progress keys, and unrelated changes. Use only events supplied or confirmed by the family; do not invent people, actions, dates, or outcomes.

Write short, natural Traditional Chinese sentences suitable for young children. Each story must contain **6–10 pages**; use `pages.length` for page progress and completion rather than hard-coding a page count. The on-screen text is written Chinese; read that text aloud using Cantonese rather than rewriting it into colloquial text. Provide a small set of relevant clickable listening words on each page and use the existing simple word-recognition activity: listen to the page first, then work towards reading it independently. Each target must appear unambiguously in its page sentence, and every answer and distractor must match the image and text.

新日記一律追加至 `FAMILY_STORIES` 末尾；書架渲染時先按可見故事順序保留 `01、02…` 編號，再倒轉顯示，令最新故事喺最上面、01 號最舊故事喺最下面。唔好改動底層資料順序或舊故事編號。

Follow existing character designs. Protect children's privacy: depict bath or changing contexts with everyone fully clothed in bathrobes, and avoid identifiable personal details. Verify each image depicts the described action, and distinguish real source material from generated illustrations.

Check the affected story's data, images, playback/fallback, word selection and progression silently, plus relevant device layouts. Report separately whether Cantonese pronunciation was heard on a real iPad. Prepare a reviewable commit and release only when authorized.


## 故事時間線（真實發生日期）

每本日記嘅 `date` 欄位必須如實填寫**事件真實發生嘅日期**，唔好寫創作／上傳日期，亦唔好自行推測。呢個就係日記嘅編號，方便多年之後按時間翻查。新增日記時要同時更新下表同 `data/family-stories/manifest.js` 嘅 `date`。

| 故事 id | 標題 | **真實發生日期** | 事件 |
|---|---|---|---|
| `central-christmas-family` | 中環的聖誕小聚 | **2026-11-29（星期日）** | 睇聖誕燈飾：海之戀、中環 IFC、皇后像廣場 |
| `bunny-wonderland-trip` | 小白兔農莊之旅 | **2026-12-01（星期二）** | 崇真學校親子旅行：元朗八鄉小白兔農莊 |
| `ocean-pride-tsuen-wan-day` | 海之戀、葵芳運動場、荃灣廣場：充實快樂的一天 | **2026-12-05（星期六）** | 海之戀探親、葵芳運動場跑步、荃灣火鍋及荃灣廣場遊樂場 |
| `20261211-west-kowloon-christmas-market` | 聖誕市集與維港燈飾 | **2026-12-11（星期五）** | 西九文化區聖誕市集野餐、維港燈飾、聖誕樹、小船與聖誕鐘 |
| `20261212-tuen-mun-kiki-christmas-party` | 屯門兆康琪琪契媽家：熱鬧溫馨的聖誕派對 | **2026-12-12（星期六）** | 屯門兆康琪琪契媽家聖誕派對：丟彩虹、扭蛋、夾公仔、爆旋陀螺、聖誕大餐與聖誕襪 |
| `20261213-tseung-kwan-o-cycling` | 將軍澳單車公園與避風塘：小小男子漢的單車之旅 | **2026-12-13（星期日）** | 海之戀出發、將軍澳香港單車館公園、避風塘看漁船合照寫生 |
| `20261214-panda-place-birthday-beyblade` | 悅來坊生日聚餐與陀螺大激戰 | **2026-12-14（星期一）** | 悅來坊川菜館慶祝綺雯姨姨生日、商場底層陀螺對戰、Tesla 送馬叔叔回海濱花園 |
| `20261218-xiamen-family-trip-part1` | 廈門探親之旅（上）：坐高鐵、吃冰糖葫蘆與理想大汽車 | **2026-12-18（星期五）** | 坐高鐵去廈門鄉下探親、綠葉牆合照、吃冰糖葫蘆、表舅父理想電動車晚飯後抱卡卡回家 |
| `20261219-xiamen-family-trip-part2` | 廈門探親之旅（下）：鄉下大屋探太婆、田園看大鵝與晚上放煙花 | **2026-12-19（星期六）** | 鄉下五層大屋探太婆、明德拱門自拍、客廳喝茶、院子擁抱、田間小路看大鵝、晚上放煙花、高鐵回家 |

首兩個日期由 Keith 於 2026-12-01 確認（「聖誕睇燈飾就係啱啱過去嘅星期日、小白兔農莊就係今日發生嘅事情」）。`ocean-pride-tsuen-wan-day` 嘅真實日期由 Keith 於 2026-12-05 提供當日日記素材包時確認；`20261211-west-kowloon-christmas-market` 嘅真實日期由 2026-12-11 交接包確認；`20261212-tuen-mun-kiki-christmas-party` 嘅真實日期由 2026-12-12 交接包確認；`20261214-panda-place-birthday-beyblade` 嘅真實日期由 2026-12-14 交接包確認；`20261218-xiamen-family-trip-part1` 嘅真實日期由 2026-12-18 交接包確認；`20261219-xiamen-family-trip-part2` 嘅真實日期由 2026-12-19 交接包確認；唔好改寫成創作、上傳或部署日期。
