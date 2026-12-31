/** 卡卡常識樂園 · 情緒小達人 */
window.COMMON_SENSE_PACKS = window.COMMON_SENSE_PACKS || {};
window.COMMON_SENSE_PACKS["emotions"] = {
  "packId": "emotions",
  "topicId": "common-sense",
  "coinMode": "common-sense-emotions",
  "title": "情緒小達人",
  "roundSize": 10,
  "goal": "識分心情，嬲嘅時候識冷靜",
  "intro": "開心、唔開心、驚同嬲都正常。學停一停、深呼吸、同大人講。撳卡可以聽一聽。",
  "cover": "assets/common-sense/scenes/emotions-cover.webp",
  "wrongHint": "唔係呢個喎，再諗吓○○嘅時候應該點？",
  "items": [
    {
      "id": "happy",
      "name": "開心可以分享",
      "image": "assets/common-sense/scenes/happy.webp",
      "wallLine": "開心——可以笑同朋友一齊玩",
      "ask": "卡卡好開心嘅時候，做得啲咩？",
      "correct": "笑住同朋友一齊分享玩具",
      "wrong": [
        "開心就推倒全部積木",
        "開心就對朋友大聲吼",
        "開心就自己匿喺櫃桶"
      ],
      "audio": "開心可以笑、可以同朋友分享玩具，大家一齊開心最正。",
      "whyYue": "開心可以笑同分享，朋友一齊玩會令大家好開心。"
    },
    {
      "id": "sad",
      "name": "唔開心講出嚟",
      "image": "assets/common-sense/scenes/sad.webp",
      "wallLine": "唔開心——可以同大人講",
      "ask": "卡卡心裏面唔開心，最好點做？",
      "correct": "同身邊大人慢慢講出嚟",
      "wrong": [
        "一個人匿喺房唔出聲",
        "打爛玩具發洩先至講",
        "對住朋友大喊趕人走"
      ],
      "audio": "唔開心唔使忍住，可以同爸爸媽媽慢慢講，佢哋會聽。",
      "whyYue": "同大人講出唔開心，先有人幫手安慰同解決。"
    },
    {
      "id": "angry",
      "name": "嬲唔好打人",
      "image": "assets/common-sense/scenes/angry.webp",
      "wallLine": "嬲——停一停，唔好打人",
      "ask": "積木倒咗卡卡好嬲，應該點？",
      "correct": "先停一停，唔打人摔嘢",
      "wrong": [
        "即刻打身邊其他小朋友",
        "掟晒積木去別人面",
        "大聲鬧大人趕佢哋走"
      ],
      "audio": "嬲係正常，但唔可以打人或者掟嘢，先停一停再諗。",
      "whyYue": "嬲都可以停一停，打人摔嘢會令大家受傷同傷心。"
    },
    {
      "id": "scared",
      "name": "驚可以拖大人",
      "image": "assets/common-sense/scenes/scared.webp",
      "wallLine": "驚——拖住大人手最穩陣",
      "ask": "打雷卡卡有啲驚，應該點？",
      "correct": "拖住大人手講自己驚",
      "wrong": [
        "自己衝出去露台睇雷",
        "匿喺被窩永遠唔出聲",
        "笑住話驚係好醜事"
      ],
      "audio": "驚嘅時候拖住大人手，講「我有啲驚」，大人會陪住你。",
      "whyYue": "驚嘅時候拖大人同講出嚟，心會定啲又更安全。"
    },
    {
      "id": "breathe-calm",
      "name": "深呼吸冷靜",
      "image": "assets/common-sense/scenes/breathe-calm.webp",
      "wallLine": "冷靜——慢慢吸氣再呼氣",
      "ask": "心裏面好嬲想冷靜，可以點？",
      "correct": "慢慢吸氣再慢慢呼氣",
      "wrong": [
        "大力屏氣直到面都紅",
        "即刻跑出馬路去透氣",
        "用力打枕頭當深呼吸"
      ],
      "audio": "手放肚皮，慢慢吸氣再呼氣，心會慢慢定返落嚟。",
      "whyYue": "慢慢深呼吸可以幫個心定返，嬲同驚都會細啲。"
    },
    {
      "id": "ask-help",
      "name": "求助大人",
      "image": "assets/common-sense/scenes/ask-help.webp",
      "wallLine": "心亂——搵大人幫手最好",
      "ask": "心情亂到唔知點算，應該搵邊個？",
      "correct": "搵身邊信任嘅大人幫手",
      "wrong": [
        "跟陌生街外人一齊走",
        "自己匿商場永遠唔出",
        "打電話鬧爆所有同學"
      ],
      "audio": "心情亂就搵身邊信任嘅大人，講清楚發生咩事。",
      "whyYue": "信任嘅大人會聽你講同幫手，唔使一個人硬撐。"
    },
    {
      "id": "say-feel",
      "name": "用說話講心情",
      "image": "assets/common-sense/scenes/say-feel.webp",
      "wallLine": "心情——用說話講清楚",
      "ask": "想人知自己開心定嬲，最好點？",
      "correct": "用說話講出自己心情",
      "wrong": [
        "只用推人表達心情",
        "摔門當所有人知晒",
        "永遠唔講等別人估"
      ],
      "audio": "可以講「我開心」「我有啲嬲」，用說話講心情最清楚。",
      "whyYue": "用說話講心情，大人同朋友先明白點樣幫你。"
    },
    {
      "id": "comfort-friend",
      "name": "安慰朋友",
      "image": "assets/common-sense/scenes/comfort-friend.webp",
      "wallLine": "朋友唔開心——溫柔安慰",
      "ask": "見到禧禧唔開心，卡卡可以點？",
      "correct": "溫柔問佢同埋陪伴吓",
      "wrong": [
        "笑住話佢唔好咁軟弱",
        "搶走佢手上面嘅玩具",
        "當睇唔到行開玩自己"
      ],
      "audio": "朋友唔開心，可以溫柔問「你點呀？」同埋陪住佢。",
      "whyYue": "溫柔問同陪伴，可以令唔開心嘅朋友感覺被關心。"
    },
    {
      "id": "wait-turn",
      "name": "等輪到自己",
      "image": "assets/common-sense/scenes/wait-turn.webp",
      "wallLine": "玩滑梯——等輪到先上",
      "ask": "滑梯前面有人排緊隊，應該點？",
      "correct": "耐心等輪到自己先玩",
      "wrong": [
        "推開前面朋友搶先上",
        "大聲喊到人人俾路你",
        "爬欄杆跳過隊伍去玩"
      ],
      "audio": "玩滑梯要排隊，等輪到自己先上，唔好推人。",
      "whyYue": "耐心排隊等輪到，大家先玩得開心又安全。"
    },
    {
      "id": "emotion-sorry",
      "name": "發脾氣後對唔住",
      "image": "assets/common-sense/scenes/emotion-sorry.webp",
      "wallLine": "發脾氣傷到人——講對唔住",
      "ask": "嬲完之後整喊咗朋友，應該點？",
      "correct": "真誠講對唔住再關心",
      "wrong": [
        "當無事繼續自己玩",
        "話全部都係朋友錯",
        "叫朋友唔好咁玻璃心"
      ],
      "audio": "發脾氣整喊咗人，要講對唔住，問吓人得唔得。",
      "whyYue": "講對唔住同關心對方，可以修補友情令大家都舒服。"
    }
  ],
  "sections": [
    {
      "type": "comics",
      "id": "cs-emotions-calm",
      "strips": [
        {
          "id": "calm-steps",
          "title": "三步冷靜法",
          "steps": [
            {
              "image": "assets/common-sense/process/calm-1.webp",
              "caption": "第一：停一停，手放低。",
              "audio": "覺得嬲嘅時候，先停一停，手放低，唔好即刻打人。"
            },
            {
              "image": "assets/common-sense/process/calm-2.webp",
              "caption": "然後：慢慢吸氣呼氣。",
              "audio": "然後把手放喺肚皮，慢慢吸氣，再慢慢呼氣。"
            },
            {
              "image": "assets/common-sense/process/calm-3.webp",
              "caption": "最後：同大人講心情。",
              "audio": "最後同身邊大人講「我有啲嬲」，一齊諗點算好。"
            }
          ]
        }
      ]
    }
  ]
};
