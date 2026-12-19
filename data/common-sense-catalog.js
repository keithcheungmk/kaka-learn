/** 卡卡常識樂園目錄 */
window.COMMON_SENSE_CATALOG = {
  "lineATitle": "生活主題探索",
  "lineBTitle": "皇牌互動基地",
  "shelves": [
    { "id": "hk-life", "title": "香港生活與安全", "tone": "blue", "icon": "🏙️" },
    { "id": "nature-fest", "title": "節日與大自然", "tone": "green", "icon": "🌿" },
    { "id": "habits-body", "title": "身體與好習慣", "tone": "amber", "icon": "💛" }
  ],
  "packs": [
    {
      "packId": "daily-mix",
      "line": "B",
      "featured": true,
      "badge": "每日五題",
      "coinMode": "common-sense-daily-mix",
      "status": "playable",
      "kicker": "⚡ 每日 5 題常識小博士",
      "blurb": "跨主題快答，必有互動題",
      "cover": "assets/common-sense/scenes/paper.webp",
      "buttonId": "btn-daily-mix",
      "action": "daily-mix"
    },
    {
      "packId": "community-heroes",
      "line": "A",
      "shelf": "hk-life",
      "coinMode": "common-sense-heroes",
      "status": "playable",
      "kicker": "社區小英雄",
      "blurb": "認識十位幫手英雄",
      "cover": "assets/careers/yisheng.webp",
      "buttonId": "btn-pack-heroes"
    },
    {
      "packId": "safe-outing",
      "line": "A",
      "shelf": "hk-life",
      "coinMode": "common-sense-safe",
      "status": "playable",
      "kicker": "安全出街",
      "blurb": "過馬路・識保護自己",
      "cover": "assets/common-sense/scenes/red-light.webp",
      "buttonId": "btn-pack-safe"
    },
    {
      "packId": "manners-hygiene",
      "line": "A",
      "shelf": "habits-body",
      "coinMode": "common-sense-manners",
      "status": "playable",
      "kicker": "禮貌同衛生",
      "blurb": "講唔該謝謝・飯前洗手",
      "cover": "assets/careers/laoshi_job.webp",
      "buttonId": "btn-pack-manners"
    },
    {
      "packId": "transport-hk",
      "line": "A",
      "shelf": "hk-life",
      "coinMode": "common-sense-transport",
      "status": "playable",
      "kicker": "香港交通",
      "blurb": "屋企學校站＋港鐵地圖",
      "cover": "assets/common-sense/scenes/priority.webp",
      "buttonId": "btn-pack-transport"
    },
    {
      "packId": "weather-seasons",
      "line": "A",
      "shelf": "nature-fest",
      "coinMode": "common-sense-weather",
      "status": "playable",
      "kicker": "天氣同四季",
      "blurb": "春夏秋冬・睇天氣玩活動",
      "cover": "assets/common-sense/scenes/four-seasons.webp",
      "buttonId": "btn-pack-weather"
    },
    {
      "packId": "festivals-hk",
      "line": "A",
      "shelf": "nature-fest",
      "coinMode": "common-sense-festivals",
      "status": "playable",
      "kicker": "香港節日",
      "blurb": "過年・中秋・端午粵普詞",
      "cover": "assets/common-sense/scenes/new-year.webp",
      "buttonId": "btn-pack-festivals"
    },
    {
      "packId": "recycle-green",
      "line": "A",
      "shelf": "nature-fest",
      "coinMode": "common-sense-recycle",
      "status": "playable",
      "kicker": "環保回收",
      "blurb": "紙膠金屬玻璃分類・答九題",
      "cover": "assets/common-sense/scenes/paper.webp",
      "buttonId": "btn-pack-recycle"
    },
    {
      "packId": "food-health",
      "line": "A",
      "shelf": "habits-body",
      "coinMode": "common-sense-food",
      "status": "playable",
      "kicker": "飲食同健康",
      "blurb": "牛奶麵包連環圖＋飲水洗手",
      "cover": "assets/common-sense/scenes/milk-from-cow.webp",
      "buttonId": "btn-pack-food"
    },
    {
      "packId": "construction-trucks",
      "line": "A",
      "featured": true,
      "badge": "三語互動任務",
      "coinModes": ["common-sense-construction-trucks"],
      "status": "playable",
      "kicker": "工程車小隊",
      "blurb": "認識八種工程車，聽三語、做積木任務",
      "cover": "assets/common-sense/construction-trucks-v2.webp",
      "buttonId": "btn-pack-construction-trucks",
      "href": "construction-trucks.html"
    },
    {
      "packId": "water-cycle",
      "line": "A",
      "featured": true,
      "badge": "互動科學實驗",
      "coinModes": ["common-sense-water-cycle"],
      "status": "playable",
      "kicker": "☁️ 雲朵點解會落雨？",
      "blurb": "卡卡與禧禧水循環實驗・拉太陽、篤烏雲、出彩虹",
      "cover": "assets/common-sense/scenes/rain-umbrella.webp",
      "buttonId": "btn-pack-water-cycle",
      "href": "water-cycle.html"
    },
    {
      "packId": "interview-comics",
      "line": "B",
      "featured": true,
      "badge": "聽示範講故仔",
      "coinModes": [
        "common-sense-comic-rain",
        "common-sense-comic-mtr",
        "common-sense-comic-park",
        "common-sense-comic-lost",
        "common-sense-comic-spill",
        "common-sense-comic-share"
      ],
      "status": "playable",
      "kicker": "面試四格",
      "blurb": "六套看圖講故事：落雨・港鐵・公園・商場・課室・分享",
      "cover": "assets/common-sense/comics/rain-p01.webp",
      "buttonId": "btn-pack-comics",
      "href": "interview-comics.html"
    },
    {
      "packId": "emotions",
      "line": "A",
      "shelf": "habits-body",
      "coinMode": "common-sense-emotions",
      "status": "playable",
      "kicker": "情緒小達人",
      "blurb": "開心唔開心・三步冷靜",
      "cover": "assets/common-sense/scenes/emotions-cover.webp",
      "buttonId": "btn-pack-emotions"
    },
    {
      "packId": "animals-plants",
      "line": "A",
      "status": "soon",
      "kicker": "動物同植物",
      "blurb": "即將推出",
      "cover": "",
      "emoji": "🌱"
    },
    {
      "packId": "body-senses",
      "line": "A",
      "shelf": "habits-body",
      "coinMode": "common-sense-body",
      "status": "playable",
      "kicker": "身體同五感",
      "blurb": "眼耳鼻舌手腳・答八題",
      "cover": "assets/common-sense/scenes/eyes-see.webp",
      "buttonId": "btn-pack-body"
    },
    {
      "packId": "family-roles",
      "line": "A",
      "status": "soon",
      "kicker": "家庭角色",
      "blurb": "即將推出",
      "cover": "",
      "emoji": "🏠"
    },
    {
      "packId": "school-day",
      "line": "A",
      "status": "soon",
      "kicker": "上學日常",
      "blurb": "即將推出",
      "cover": "",
      "emoji": "🎒"
    },
    {
      "packId": "time-sense",
      "line": "A",
      "status": "soon",
      "kicker": "時間感覺",
      "blurb": "即將推出",
      "cover": "",
      "emoji": "🕒"
    },
    {
      "packId": "color-shape-life",
      "line": "A",
      "status": "soon",
      "kicker": "生活色形",
      "blurb": "即將推出",
      "cover": "",
      "emoji": "🔴"
    }
  ]
};
