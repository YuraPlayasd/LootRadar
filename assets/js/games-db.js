/**
 * LootRadar — Локальна база даних 200 ігор Steam із діапазонами цін на розпродажах (UAH)
 * Самостійна робота: інтерактивний планувальник бюджету Steam Sale
 */
(function () {
  'use strict';
  const GAMES_DB = Object.freeze([
  {
    "id": "cyberpunk",
    "title": "Cyberpunk 2077",
    "genre": "RPG / Open World",
    "basePrice": 1199,
    "dlcAddon": 499,
    "sales": {
      "weekly": [
        659,
        779
      ],
      "seasonal": [
        479,
        599
      ],
      "historical": [
        419,
        479
      ]
    },
    "aliases": [
      "cp2077",
      "кіберпанк"
    ]
  },
  {
    "id": "stalker2",
    "title": "S.T.A.L.K.E.R. 2: Heart of Chornobyl",
    "genre": "FPS / Survival",
    "basePrice": 1699,
    "dlcAddon": 550,
    "sales": {
      "weekly": [
        1359,
        1529
      ],
      "seasonal": [
        1189,
        1444
      ],
      "historical": [
        1019,
        1274
      ]
    },
    "aliases": [
      "сталкер 2",
      "stalker 2"
    ]
  },
  {
    "id": "baldursgate3",
    "title": "Baldur's Gate 3",
    "genre": "CRPG",
    "basePrice": 1499,
    "dlcAddon": 250,
    "sales": {
      "weekly": [
        1274,
        1349
      ],
      "seasonal": [
        1124,
        1274
      ],
      "historical": [
        1049,
        1199
      ]
    },
    "aliases": [
      "bg3",
      "балдурс гейт 3"
    ]
  },
  {
    "id": "hades",
    "title": "Hades II",
    "genre": "Roguelike",
    "basePrice": 799,
    "dlcAddon": 150,
    "sales": {
      "weekly": [
        639,
        719
      ],
      "seasonal": [
        559,
        639
      ],
      "historical": [
        449,
        559
      ]
    },
    "aliases": [
      "хейдес 2",
      "аїд 2"
    ]
  },
  {
    "id": "witcher3",
    "title": "The Witcher 3: Wild Hunt",
    "genre": "RPG / Open World",
    "basePrice": 799,
    "dlcAddon": 299,
    "sales": {
      "weekly": [
        239,
        319
      ],
      "seasonal": [
        159,
        239
      ],
      "historical": [
        119,
        159
      ]
    },
    "aliases": [
      "відьмак 3",
      "tw3"
    ]
  },
  {
    "id": "eldenring",
    "title": "ELDEN RING",
    "genre": "Soulslike / Action",
    "basePrice": 1799,
    "dlcAddon": 799,
    "sales": {
      "weekly": [
        1259,
        1439
      ],
      "seasonal": [
        1079,
        1259
      ],
      "historical": [
        899,
        1079
      ]
    },
    "aliases": [
      "елден рінг"
    ]
  },
  {
    "id": "rdr2",
    "title": "Red Dead Redemption 2",
    "genre": "Open World / Action",
    "basePrice": 1499,
    "dlcAddon": 350,
    "sales": {
      "weekly": [
        674,
        824
      ],
      "seasonal": [
        494,
        599
      ],
      "historical": [
        374,
        494
      ]
    },
    "aliases": [
      "рдр 2",
      "red dead 2"
    ]
  },
  {
    "id": "hollowknight",
    "title": "Hollow Knight",
    "genre": "Metroidvania",
    "basePrice": 379,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        189,
        227
      ],
      "seasonal": [
        149,
        189
      ],
      "historical": [
        113,
        149
      ]
    },
    "aliases": [
      "холлоу найт"
    ]
  },
  {
    "id": "doometernal",
    "title": "DOOM Eternal",
    "genre": "FPS / Action",
    "basePrice": 999,
    "dlcAddon": 399,
    "sales": {
      "weekly": [
        349,
        449
      ],
      "seasonal": [
        249,
        349
      ],
      "historical": [
        199,
        249
      ]
    },
    "aliases": [
      "дум етернал"
    ]
  },
  {
    "id": "hogwarts",
    "title": "Hogwarts Legacy",
    "genre": "RPG / Fantasy",
    "basePrice": 1599,
    "dlcAddon": 350,
    "sales": {
      "weekly": [
        639,
        799
      ],
      "seasonal": [
        479,
        639
      ],
      "historical": [
        399,
        479
      ]
    },
    "aliases": [
      "гогвартс",
      "гаррі поттер"
    ]
  },
  {
    "id": "portal2",
    "title": "Portal 2",
    "genre": "Puzzle / Co-op",
    "basePrice": 229,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        45,
        69
      ],
      "seasonal": [
        23,
        45
      ],
      "historical": [
        22,
        29
      ]
    },
    "aliases": [
      "портал 2"
    ]
  },
  {
    "id": "skyrimse",
    "title": "The Elder Scrolls V: Skyrim Special Edition",
    "genre": "RPG / Open World",
    "basePrice": 899,
    "dlcAddon": 299,
    "sales": {
      "weekly": [
        269,
        359
      ],
      "seasonal": [
        179,
        269
      ],
      "historical": [
        149,
        199
      ]
    },
    "aliases": [
      "скайрім"
    ]
  },
  {
    "id": "fallout4",
    "title": "Fallout 4",
    "genre": "RPG / Open World",
    "basePrice": 549,
    "dlcAddon": 299,
    "sales": {
      "weekly": [
        192,
        247
      ],
      "seasonal": [
        137,
        192
      ],
      "historical": [
        109,
        137
      ]
    },
    "aliases": [
      "фолаут 4"
    ]
  },
  {
    "id": "falloutnv",
    "title": "Fallout: New Vegas",
    "genre": "RPG",
    "basePrice": 279,
    "dlcAddon": 149,
    "sales": {
      "weekly": [
        84,
        112
      ],
      "seasonal": [
        56,
        84
      ],
      "historical": [
        41,
        69
      ]
    },
    "aliases": [
      "фолаут нью вегас"
    ]
  },
  {
    "id": "starfield",
    "title": "Starfield",
    "genre": "RPG / Sci-Fi",
    "basePrice": 1699,
    "dlcAddon": 650,
    "sales": {
      "weekly": [
        1189,
        1359
      ],
      "seasonal": [
        934,
        1138
      ],
      "historical": [
        849,
        1019
      ]
    },
    "aliases": [
      "старфілд"
    ]
  },
  {
    "id": "mass-effect-le",
    "title": "Mass Effect Legendary Edition",
    "genre": "RPG / Sci-Fi",
    "basePrice": 1499,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        299,
        449
      ],
      "seasonal": [
        179,
        299
      ],
      "historical": [
        149,
        224
      ]
    },
    "aliases": [
      "мас ефект"
    ]
  },
  {
    "id": "divinity-os2",
    "title": "Divinity: Original Sin 2",
    "genre": "CRPG",
    "basePrice": 749,
    "dlcAddon": 150,
    "sales": {
      "weekly": [
        299,
        374
      ],
      "seasonal": [
        224,
        299
      ],
      "historical": [
        187,
        224
      ]
    },
    "aliases": [
      "дивініті 2",
      "dos2"
    ]
  },
  {
    "id": "disco-elysium",
    "title": "Disco Elysium - The Final Cut",
    "genre": "CRPG / Story",
    "basePrice": 479,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        143,
        191
      ],
      "seasonal": [
        119,
        143
      ],
      "historical": [
        48,
        119
      ]
    },
    "aliases": [
      "діско елізіум"
    ]
  },
  {
    "id": "kingdom-come",
    "title": "Kingdom Come: Deliverance",
    "genre": "RPG / Historical",
    "basePrice": 699,
    "dlcAddon": 249,
    "sales": {
      "weekly": [
        175,
        245
      ],
      "seasonal": [
        105,
        175
      ],
      "historical": [
        69,
        139
      ]
    },
    "aliases": [
      "kcd",
      "кінгдом кам"
    ]
  },
  {
    "id": "kingdom-come-2",
    "title": "Kingdom Come: Deliverance II",
    "genre": "RPG / Historical",
    "basePrice": 1599,
    "dlcAddon": 450,
    "sales": {
      "weekly": [
        1279,
        1439
      ],
      "seasonal": [
        1119,
        1279
      ],
      "historical": [
        959,
        1119
      ]
    },
    "aliases": [
      "kcd2",
      "кінгдом кам 2"
    ]
  },
  {
    "id": "persona5r",
    "title": "Persona 5 Royal",
    "genre": "JRPG",
    "basePrice": 1599,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        799,
        959
      ],
      "seasonal": [
        639,
        799
      ],
      "historical": [
        559,
        639
      ]
    },
    "aliases": [
      "персона 5"
    ]
  },
  {
    "id": "persona3r",
    "title": "Persona 3 Reload",
    "genre": "JRPG",
    "basePrice": 1899,
    "dlcAddon": 550,
    "sales": {
      "weekly": [
        1139,
        1329
      ],
      "seasonal": [
        949,
        1139
      ],
      "historical": [
        759,
        949
      ]
    },
    "aliases": [
      "персона 3"
    ]
  },
  {
    "id": "metaphor",
    "title": "Metaphor: ReFantazio",
    "genre": "JRPG",
    "basePrice": 1999,
    "dlcAddon": 550,
    "sales": {
      "weekly": [
        1499,
        1699
      ],
      "seasonal": [
        1299,
        1499
      ],
      "historical": [
        1099,
        1299
      ]
    },
    "aliases": [
      "метафор"
    ]
  },
  {
    "id": "ff7-remake",
    "title": "FINAL FANTASY VII REMAKE INTERGRADE",
    "genre": "JRPG / Action",
    "basePrice": 1699,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        1019,
        1189
      ],
      "seasonal": [
        849,
        1019
      ],
      "historical": [
        679,
        849
      ]
    },
    "aliases": [
      "ff7",
      "фінал фентезі 7"
    ]
  },
  {
    "id": "yakuza-lad",
    "title": "Yakuza: Like a Dragon",
    "genre": "JRPG",
    "basePrice": 999,
    "dlcAddon": 250,
    "sales": {
      "weekly": [
        299,
        399
      ],
      "seasonal": [
        199,
        299
      ],
      "historical": [
        149,
        199
      ]
    },
    "aliases": [
      "якудза"
    ]
  },
  {
    "id": "dragons-dogma-2",
    "title": "Dragon's Dogma 2",
    "genre": "Action RPG",
    "basePrice": 1799,
    "dlcAddon": 299,
    "sales": {
      "weekly": [
        1079,
        1259
      ],
      "seasonal": [
        899,
        1079
      ],
      "historical": [
        719,
        899
      ]
    },
    "aliases": [
      "dd2"
    ]
  },
  {
    "id": "nier-automata",
    "title": "NieR:Automata",
    "genre": "Action RPG",
    "basePrice": 999,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        449,
        549
      ],
      "seasonal": [
        399,
        449
      ],
      "historical": [
        349,
        399
      ]
    },
    "aliases": [
      "ніер автомата"
    ]
  },
  {
    "id": "monster-hunter-world",
    "title": "Monster Hunter: World",
    "genre": "Action RPG / Co-op",
    "basePrice": 799,
    "dlcAddon": 499,
    "sales": {
      "weekly": [
        299,
        399
      ],
      "seasonal": [
        249,
        299
      ],
      "historical": [
        199,
        263
      ]
    },
    "aliases": [
      "mhw",
      "монстер хантер"
    ]
  },
  {
    "id": "monster-hunter-rise",
    "title": "Monster Hunter Rise",
    "genre": "Action RPG / Co-op",
    "basePrice": 999,
    "dlcAddon": 599,
    "sales": {
      "weekly": [
        349,
        449
      ],
      "seasonal": [
        249,
        349
      ],
      "historical": [
        199,
        249
      ]
    },
    "aliases": [
      "mhr"
    ]
  },
  {
    "id": "diablo4",
    "title": "Diablo IV",
    "genre": "Action RPG",
    "basePrice": 1799,
    "dlcAddon": 999,
    "sales": {
      "weekly": [
        1079,
        1259
      ],
      "seasonal": [
        899,
        1079
      ],
      "historical": [
        799,
        989
      ]
    },
    "aliases": [
      "діабло 4"
    ]
  },
  {
    "id": "last-epoch",
    "title": "Last Epoch",
    "genre": "Action RPG",
    "basePrice": 700,
    "dlcAddon": 250,
    "sales": {
      "weekly": [
        560,
        630
      ],
      "seasonal": [
        490,
        560
      ],
      "historical": [
        420,
        525
      ]
    },
    "aliases": [
      "ласт епох"
    ]
  },
  {
    "id": "grim-dawn",
    "title": "Grim Dawn",
    "genre": "Action RPG",
    "basePrice": 415,
    "dlcAddon": 320,
    "sales": {
      "weekly": [
        145,
        207
      ],
      "seasonal": [
        83,
        145
      ],
      "historical": [
        62,
        103
      ]
    },
    "aliases": [
      "грім дон"
    ]
  },
  {
    "id": "rogue-trader",
    "title": "Warhammer 40,000: Rogue Trader",
    "genre": "CRPG",
    "basePrice": 999,
    "dlcAddon": 399,
    "sales": {
      "weekly": [
        649,
        749
      ],
      "seasonal": [
        549,
        649
      ],
      "historical": [
        449,
        549
      ]
    },
    "aliases": [
      "роуг трейдер"
    ]
  },
  {
    "id": "mount-blade-2",
    "title": "Mount & Blade II: Bannerlord",
    "genre": "RPG / Strategy",
    "basePrice": 1199,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        719,
        839
      ],
      "seasonal": [
        599,
        719
      ],
      "historical": [
        479,
        599
      ]
    },
    "aliases": [
      "баннерлорд"
    ]
  },
  {
    "id": "kenshi",
    "title": "Kenshi",
    "genre": "RPG / Sandbox",
    "basePrice": 600,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        300,
        390
      ],
      "seasonal": [
        240,
        300
      ],
      "historical": [
        180,
        240
      ]
    },
    "aliases": [
      "кенші"
    ]
  },
  {
    "id": "sekiro",
    "title": "Sekiro: Shadows Die Twice",
    "genre": "Soulslike / Action",
    "basePrice": 1599,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        879,
        1039
      ],
      "seasonal": [
        799,
        879
      ],
      "historical": [
        719,
        799
      ]
    },
    "aliases": [
      "секіро"
    ]
  },
  {
    "id": "dark-souls-3",
    "title": "DARK SOULS III",
    "genre": "Soulslike / Action",
    "basePrice": 1499,
    "dlcAddon": 499,
    "sales": {
      "weekly": [
        824,
        974
      ],
      "seasonal": [
        749,
        824
      ],
      "historical": [
        599,
        749
      ]
    },
    "aliases": [
      "ds3",
      "дарк соулс 3"
    ]
  },
  {
    "id": "dark-souls-r",
    "title": "DARK SOULS: REMASTERED",
    "genre": "Soulslike / Action",
    "basePrice": 1099,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        604,
        714
      ],
      "seasonal": [
        549,
        604
      ],
      "historical": [
        439,
        549
      ]
    },
    "aliases": [
      "ds1",
      "дарк соулс"
    ]
  },
  {
    "id": "lies-of-p",
    "title": "Lies of P",
    "genre": "Soulslike / Action",
    "basePrice": 1499,
    "dlcAddon": 250,
    "sales": {
      "weekly": [
        974,
        1124
      ],
      "seasonal": [
        824,
        974
      ],
      "historical": [
        749,
        899
      ]
    },
    "aliases": [
      "лайз оф пі"
    ]
  },
  {
    "id": "armored-core-6",
    "title": "ARMORED CORE VI FIRES OF RUBICON",
    "genre": "Action / Mecha",
    "basePrice": 1799,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        1259,
        1439
      ],
      "seasonal": [
        1079,
        1259
      ],
      "historical": [
        899,
        1079
      ]
    },
    "aliases": [
      "ac6"
    ]
  },
  {
    "id": "black-myth-wukong",
    "title": "Black Myth: Wukong",
    "genre": "Action RPG",
    "basePrice": 1599,
    "dlcAddon": 300,
    "sales": {
      "weekly": [
        1359,
        1499
      ],
      "seasonal": [
        1199,
        1359
      ],
      "historical": [
        1039,
        1279
      ]
    },
    "aliases": [
      "вуконг",
      "wukong"
    ]
  },
  {
    "id": "remnant2",
    "title": "Remnant II",
    "genre": "Action / Co-op",
    "basePrice": 1199,
    "dlcAddon": 450,
    "sales": {
      "weekly": [
        659,
        779
      ],
      "seasonal": [
        539,
        659
      ],
      "historical": [
        479,
        599
      ]
    },
    "aliases": [
      "ремнант 2"
    ]
  },
  {
    "id": "nioh2",
    "title": "Nioh 2 - The Complete Edition",
    "genre": "Soulslike / Action",
    "basePrice": 1199,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        599,
        719
      ],
      "seasonal": [
        479,
        599
      ],
      "historical": [
        399,
        479
      ]
    },
    "aliases": [
      "ніо 2"
    ]
  },
  {
    "id": "star-wars-jedi-fo",
    "title": "STAR WARS Jedi: Fallen Order",
    "genre": "Action / Adventure",
    "basePrice": 1199,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        239,
        359
      ],
      "seasonal": [
        149,
        239
      ],
      "historical": [
        119,
        179
      ]
    },
    "aliases": [
      "джедай"
    ]
  },
  {
    "id": "star-wars-jedi-s",
    "title": "STAR WARS Jedi: Survivor",
    "genre": "Action / Adventure",
    "basePrice": 1699,
    "dlcAddon": 350,
    "sales": {
      "weekly": [
        679,
        849
      ],
      "seasonal": [
        424,
        594
      ],
      "historical": [
        339,
        424
      ]
    },
    "aliases": [
      "джедай сурвайвор"
    ]
  },
  {
    "id": "lords-of-fallen",
    "title": "Lords of the Fallen",
    "genre": "Soulslike / Action",
    "basePrice": 1499,
    "dlcAddon": 250,
    "sales": {
      "weekly": [
        749,
        899
      ],
      "seasonal": [
        524,
        674
      ],
      "historical": [
        449,
        599
      ]
    },
    "aliases": [
      "лордс оф зе фолен"
    ]
  },
  {
    "id": "god-of-war",
    "title": "God of War",
    "genre": "Action / Adventure",
    "basePrice": 1199,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        599,
        719
      ],
      "seasonal": [
        479,
        599
      ],
      "historical": [
        399,
        479
      ]
    },
    "aliases": [
      "gow",
      "год оф вор",
      "бог війни"
    ]
  },
  {
    "id": "gow-ragnarok",
    "title": "God of War Ragnarök",
    "genre": "Action / Adventure",
    "basePrice": 1699,
    "dlcAddon": 300,
    "sales": {
      "weekly": [
        1359,
        1529
      ],
      "seasonal": [
        1189,
        1359
      ],
      "historical": [
        1019,
        1189
      ]
    },
    "aliases": [
      "рагнарок"
    ]
  },
  {
    "id": "spiderman-r",
    "title": "Marvel's Spider-Man Remastered",
    "genre": "Action / Open World",
    "basePrice": 1699,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        1019,
        1189
      ],
      "seasonal": [
        849,
        1019
      ],
      "historical": [
        679,
        849
      ]
    },
    "aliases": [
      "людина павук",
      "spider-man"
    ]
  },
  {
    "id": "spiderman-mm",
    "title": "Marvel's Spider-Man: Miles Morales",
    "genre": "Action / Open World",
    "basePrice": 1499,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        899,
        1049
      ],
      "seasonal": [
        749,
        899
      ],
      "historical": [
        599,
        749
      ]
    },
    "aliases": [
      "майлз моралес"
    ]
  },
  {
    "id": "ghost-of-tsushima",
    "title": "Ghost of Tsushima DIRECTOR'S CUT",
    "genre": "Action / Open World",
    "basePrice": 1699,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        1274,
        1444
      ],
      "seasonal": [
        1104,
        1274
      ],
      "historical": [
        934,
        1138
      ]
    },
    "aliases": [
      "цусіма",
      "привид цусіми"
    ]
  },
  {
    "id": "tlou1",
    "title": "The Last of Us Part I",
    "genre": "Action / Story",
    "basePrice": 1699,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        1019,
        1189
      ],
      "seasonal": [
        849,
        1019
      ],
      "historical": [
        679,
        849
      ]
    },
    "aliases": [
      "tlou",
      "останні з нас"
    ]
  },
  {
    "id": "horizon-zd",
    "title": "Horizon Zero Dawn Remastered",
    "genre": "Action / Open World",
    "basePrice": 1499,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        974,
        1199
      ],
      "seasonal": [
        749,
        974
      ],
      "historical": [
        599,
        749
      ]
    },
    "aliases": [
      "хорайзон"
    ]
  },
  {
    "id": "horizon-fw",
    "title": "Horizon Forbidden West Complete Edition",
    "genre": "Action / Open World",
    "basePrice": 1699,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        1189,
        1359
      ],
      "seasonal": [
        1019,
        1189
      ],
      "historical": [
        849,
        1019
      ]
    },
    "aliases": [
      "хорайзон 2"
    ]
  },
  {
    "id": "days-gone",
    "title": "Days Gone",
    "genre": "Action / Survival",
    "basePrice": 1199,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        359,
        479
      ],
      "seasonal": [
        299,
        359
      ],
      "historical": [
        239,
        299
      ]
    },
    "aliases": [
      "дейз гон"
    ]
  },
  {
    "id": "uncharted-lot",
    "title": "UNCHARTED: Legacy of Thieves Collection",
    "genre": "Action / Adventure",
    "basePrice": 1499,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        749,
        899
      ],
      "seasonal": [
        599,
        749
      ],
      "historical": [
        499,
        599
      ]
    },
    "aliases": [
      "анчартед"
    ]
  },
  {
    "id": "death-stranding",
    "title": "DEATH STRANDING DIRECTOR'S CUT",
    "genre": "Action / Story",
    "basePrice": 1199,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        599,
        719
      ],
      "seasonal": [
        479,
        599
      ],
      "historical": [
        359,
        479
      ]
    },
    "aliases": [
      "дес стрендінг"
    ]
  },
  {
    "id": "detroit-bh",
    "title": "Detroit: Become Human",
    "genre": "Story / Adventure",
    "basePrice": 999,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        399,
        499
      ],
      "seasonal": [
        299,
        399
      ],
      "historical": [
        199,
        299
      ]
    },
    "aliases": [
      "детройт"
    ]
  },
  {
    "id": "plague-tale-req",
    "title": "A Plague Tale: Requiem",
    "genre": "Action / Story",
    "basePrice": 1099,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        494,
        604
      ],
      "seasonal": [
        384,
        494
      ],
      "historical": [
        329,
        384
      ]
    },
    "aliases": [
      "плейг тейл 2"
    ]
  },
  {
    "id": "control-ue",
    "title": "Control Ultimate Edition",
    "genre": "Action / Sci-Fi",
    "basePrice": 679,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        169,
        237
      ],
      "seasonal": [
        135,
        169
      ],
      "historical": [
        101,
        135
      ]
    },
    "aliases": [
      "контрол"
    ]
  },
  {
    "id": "batman-ak",
    "title": "Batman: Arkham Knight",
    "genre": "Action / Open World",
    "basePrice": 415,
    "dlcAddon": 149,
    "sales": {
      "weekly": [
        83,
        124
      ],
      "seasonal": [
        62,
        83
      ],
      "historical": [
        41,
        62
      ]
    },
    "aliases": [
      "бетмен"
    ]
  },
  {
    "id": "shadow-of-war",
    "title": "Middle-earth: Shadow of War",
    "genre": "Action / Open World",
    "basePrice": 699,
    "dlcAddon": 199,
    "sales": {
      "weekly": [
        104,
        174
      ],
      "seasonal": [
        69,
        104
      ],
      "historical": [
        49,
        84
      ]
    },
    "aliases": [
      "тіні війни"
    ]
  },
  {
    "id": "sleeping-dogs",
    "title": "Sleeping Dogs: Definitive Edition",
    "genre": "Action / Open World",
    "basePrice": 349,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        52,
        87
      ],
      "seasonal": [
        42,
        52
      ],
      "historical": [
        35,
        52
      ]
    },
    "aliases": [
      "сліпінг догс"
    ]
  },
  {
    "id": "gta5",
    "title": "Grand Theft Auto V",
    "genre": "Action / Open World",
    "basePrice": 629,
    "dlcAddon": 250,
    "sales": {
      "weekly": [
        314,
        377
      ],
      "seasonal": [
        251,
        314
      ],
      "historical": [
        199,
        251
      ]
    },
    "aliases": [
      "гта 5",
      "gta v"
    ]
  },
  {
    "id": "mafia-de",
    "title": "Mafia: Definitive Edition",
    "genre": "Action / Story",
    "basePrice": 799,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        199,
        279
      ],
      "seasonal": [
        159,
        199
      ],
      "historical": [
        119,
        159
      ]
    },
    "aliases": [
      "мафія"
    ]
  },
  {
    "id": "hitman-woa",
    "title": "HITMAN World of Assassination",
    "genre": "Stealth / Action",
    "basePrice": 1299,
    "dlcAddon": 450,
    "sales": {
      "weekly": [
        519,
        649
      ],
      "seasonal": [
        389,
        519
      ],
      "historical": [
        299,
        454
      ]
    },
    "aliases": [
      "хітмен"
    ]
  },
  {
    "id": "mgsv",
    "title": "METAL GEAR SOLID V: THE PHANTOM PAIN",
    "genre": "Stealth / Action",
    "basePrice": 549,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        164,
        219
      ],
      "seasonal": [
        137,
        164
      ],
      "historical": [
        109,
        164
      ]
    },
    "aliases": [
      "mgs5",
      "метал гір"
    ]
  },
  {
    "id": "dmc5",
    "title": "Devil May Cry 5",
    "genre": "Action / Hack & Slash",
    "basePrice": 799,
    "dlcAddon": 249,
    "sales": {
      "weekly": [
        263,
        349
      ],
      "seasonal": [
        199,
        263
      ],
      "historical": [
        159,
        229
      ]
    },
    "aliases": [
      "dmc5",
      "девіл мей край 5"
    ]
  },
  {
    "id": "ac-odyssey",
    "title": "Assassin's Creed Odyssey",
    "genre": "Action RPG / Open World",
    "basePrice": 915,
    "dlcAddon": 450,
    "sales": {
      "weekly": [
        183,
        274
      ],
      "seasonal": [
        137,
        183
      ],
      "historical": [
        91,
        155
      ]
    },
    "aliases": [
      "асасін одіссея"
    ]
  },
  {
    "id": "ac-valhalla",
    "title": "Assassin's Creed Valhalla",
    "genre": "Action RPG / Open World",
    "basePrice": 915,
    "dlcAddon": 450,
    "sales": {
      "weekly": [
        228,
        320
      ],
      "seasonal": [
        183,
        228
      ],
      "historical": [
        137,
        183
      ]
    },
    "aliases": [
      "асасін вальгалла"
    ]
  },
  {
    "id": "ac-mirage",
    "title": "Assassin's Creed Mirage",
    "genre": "Stealth / Action",
    "basePrice": 915,
    "dlcAddon": 250,
    "sales": {
      "weekly": [
        457,
        549
      ],
      "seasonal": [
        366,
        457
      ],
      "historical": [
        274,
        366
      ]
    },
    "aliases": [
      "асасін міраж"
    ]
  },
  {
    "id": "far-cry-5",
    "title": "Far Cry 5",
    "genre": "FPS / Open World",
    "basePrice": 915,
    "dlcAddon": 350,
    "sales": {
      "weekly": [
        183,
        274
      ],
      "seasonal": [
        137,
        183
      ],
      "historical": [
        91,
        137
      ]
    },
    "aliases": [
      "фар край 5"
    ]
  },
  {
    "id": "far-cry-6",
    "title": "Far Cry 6",
    "genre": "FPS / Open World",
    "basePrice": 915,
    "dlcAddon": 350,
    "sales": {
      "weekly": [
        228,
        320
      ],
      "seasonal": [
        183,
        228
      ],
      "historical": [
        137,
        183
      ]
    },
    "aliases": [
      "фар край 6"
    ]
  },
  {
    "id": "watch-dogs-2",
    "title": "Watch Dogs 2",
    "genre": "Action / Open World",
    "basePrice": 765,
    "dlcAddon": 250,
    "sales": {
      "weekly": [
        153,
        229
      ],
      "seasonal": [
        114,
        153
      ],
      "historical": [
        76,
        114
      ]
    },
    "aliases": [
      "вотч догс 2"
    ]
  },
  {
    "id": "tomb-raider-s",
    "title": "Shadow of the Tomb Raider",
    "genre": "Action / Adventure",
    "basePrice": 799,
    "dlcAddon": 199,
    "sales": {
      "weekly": [
        199,
        279
      ],
      "seasonal": [
        159,
        199
      ],
      "historical": [
        119,
        159
      ]
    },
    "aliases": [
      "лара крофт"
    ]
  },
  {
    "id": "mad-max",
    "title": "Mad Max",
    "genre": "Action / Open World",
    "basePrice": 415,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        83,
        124
      ],
      "seasonal": [
        62,
        83
      ],
      "historical": [
        41,
        62
      ]
    },
    "aliases": [
      "божевільний макс"
    ]
  },
  {
    "id": "just-cause-3",
    "title": "Just Cause 3",
    "genre": "Action / Sandbox",
    "basePrice": 349,
    "dlcAddon": 120,
    "sales": {
      "weekly": [
        52,
        87
      ],
      "seasonal": [
        42,
        52
      ],
      "historical": [
        34,
        49
      ]
    },
    "aliases": [
      "джаст коз 3"
    ]
  },
  {
    "id": "guardians-galaxy",
    "title": "Marvel's Guardians of the Galaxy",
    "genre": "Action / Story",
    "basePrice": 1199,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        299,
        419
      ],
      "seasonal": [
        239,
        299
      ],
      "historical": [
        179,
        239
      ]
    },
    "aliases": [
      "вартові галактики"
    ]
  },
  {
    "id": "yakuza0",
    "title": "Yakuza 0",
    "genre": "Action / Story",
    "basePrice": 499,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        149,
        224
      ],
      "seasonal": [
        124,
        174
      ],
      "historical": [
        99,
        149
      ]
    },
    "aliases": [
      "якудза 0"
    ]
  },
  {
    "id": "space-marine-2",
    "title": "Warhammer 40,000: Space Marine 2",
    "genre": "Action / Co-op",
    "basePrice": 1499,
    "dlcAddon": 450,
    "sales": {
      "weekly": [
        1124,
        1274
      ],
      "seasonal": [
        974,
        1124
      ],
      "historical": [
        824,
        974
      ]
    },
    "aliases": [
      "спейс марін 2"
    ]
  },
  {
    "id": "metro-exodus",
    "title": "Metro Exodus",
    "genre": "FPS / Survival",
    "basePrice": 679,
    "dlcAddon": 249,
    "sales": {
      "weekly": [
        169,
        237
      ],
      "seasonal": [
        101,
        169
      ],
      "historical": [
        67,
        135
      ]
    },
    "aliases": [
      "метро ексодус",
      "метро"
    ]
  },
  {
    "id": "metro-2033-redux",
    "title": "Metro 2033 Redux",
    "genre": "FPS / Survival",
    "basePrice": 379,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        75,
        113
      ],
      "seasonal": [
        38,
        75
      ],
      "historical": [
        29,
        56
      ]
    },
    "aliases": [
      "метро 2033"
    ]
  },
  {
    "id": "metro-ll-redux",
    "title": "Metro: Last Light Redux",
    "genre": "FPS / Survival",
    "basePrice": 379,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        75,
        113
      ],
      "seasonal": [
        38,
        75
      ],
      "historical": [
        29,
        56
      ]
    },
    "aliases": [
      "метро ласт лайт"
    ]
  },
  {
    "id": "stalker-soc",
    "title": "S.T.A.L.K.E.R.: Shadow of Chernobyl",
    "genre": "FPS / Survival",
    "basePrice": 279,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        84,
        112
      ],
      "seasonal": [
        69,
        84
      ],
      "historical": [
        49,
        69
      ]
    },
    "aliases": [
      "сталкер тінь чорнобиля"
    ]
  },
  {
    "id": "stalker-cop",
    "title": "S.T.A.L.K.E.R.: Call of Pripyat",
    "genre": "FPS / Survival",
    "basePrice": 279,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        84,
        112
      ],
      "seasonal": [
        69,
        84
      ],
      "historical": [
        49,
        69
      ]
    },
    "aliases": [
      "сталкер поклик припяті"
    ]
  },
  {
    "id": "doom-2016",
    "title": "DOOM (2016)",
    "genre": "FPS / Action",
    "basePrice": 549,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        137,
        192
      ],
      "seasonal": [
        109,
        137
      ],
      "historical": [
        82,
        109
      ]
    },
    "aliases": [
      "дум 2016"
    ]
  },
  {
    "id": "titanfall2",
    "title": "Titanfall 2",
    "genre": "FPS / Sci-Fi",
    "basePrice": 799,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        119,
        199
      ],
      "seasonal": [
        79,
        119
      ],
      "historical": [
        64,
        99
      ]
    },
    "aliases": [
      "тітанфол 2"
    ]
  },
  {
    "id": "bioshock-col",
    "title": "BioShock: The Collection",
    "genre": "FPS / Story",
    "basePrice": 999,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        199,
        299
      ],
      "seasonal": [
        149,
        199
      ],
      "historical": [
        119,
        169
      ]
    },
    "aliases": [
      "біошок"
    ]
  },
  {
    "id": "borderlands3",
    "title": "Borderlands 3",
    "genre": "FPS / Co-op",
    "basePrice": 1199,
    "dlcAddon": 450,
    "sales": {
      "weekly": [
        179,
        299
      ],
      "seasonal": [
        119,
        179
      ],
      "historical": [
        89,
        149
      ]
    },
    "aliases": [
      "бордерлендс 3"
    ]
  },
  {
    "id": "dishonored2",
    "title": "Dishonored 2",
    "genre": "Stealth / FPS",
    "basePrice": 699,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        139,
        209
      ],
      "seasonal": [
        104,
        139
      ],
      "historical": [
        69,
        104
      ]
    },
    "aliases": [
      "дізонорд 2"
    ]
  },
  {
    "id": "prey-2017",
    "title": "Prey",
    "genre": "Immersive Sim / FPS",
    "basePrice": 699,
    "dlcAddon": 199,
    "sales": {
      "weekly": [
        139,
        209
      ],
      "seasonal": [
        104,
        139
      ],
      "historical": [
        69,
        104
      ]
    },
    "aliases": [
      "прей"
    ]
  },
  {
    "id": "wolfenstein2",
    "title": "Wolfenstein II: The New Colossus",
    "genre": "FPS / Action",
    "basePrice": 799,
    "dlcAddon": 249,
    "sales": {
      "weekly": [
        159,
        239
      ],
      "seasonal": [
        119,
        159
      ],
      "historical": [
        99,
        139
      ]
    },
    "aliases": [
      "вульфенштейн 2"
    ]
  },
  {
    "id": "hl-alyx",
    "title": "Half-Life: Alyx",
    "genre": "VR / FPS",
    "basePrice": 1125,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        450,
        562
      ],
      "seasonal": [
        382,
        450
      ],
      "historical": [
        337,
        382
      ]
    },
    "aliases": [
      "халф лайф алікс"
    ]
  },
  {
    "id": "hl2",
    "title": "Half-Life 2",
    "genre": "FPS / Classic",
    "basePrice": 225,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        45,
        67
      ],
      "seasonal": [
        22,
        45
      ],
      "historical": [
        20,
        29
      ]
    },
    "aliases": [
      "халф лайф 2",
      "hl2"
    ]
  },
  {
    "id": "black-mesa",
    "title": "Black Mesa",
    "genre": "FPS / Sci-Fi",
    "basePrice": 415,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        124,
        186
      ],
      "seasonal": [
        83,
        124
      ],
      "historical": [
        41,
        83
      ]
    },
    "aliases": [
      "блек меса"
    ]
  },
  {
    "id": "bf1",
    "title": "Battlefield 1",
    "genre": "FPS / Multiplayer",
    "basePrice": 1199,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        179,
        299
      ],
      "seasonal": [
        119,
        179
      ],
      "historical": [
        79,
        119
      ]
    },
    "aliases": [
      "батлфілд 1",
      "bf1"
    ]
  },
  {
    "id": "bf5",
    "title": "Battlefield V",
    "genre": "FPS / Multiplayer",
    "basePrice": 1499,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        224,
        374
      ],
      "seasonal": [
        149,
        224
      ],
      "historical": [
        99,
        149
      ]
    },
    "aliases": [
      "батлфілд 5",
      "bf5"
    ]
  },
  {
    "id": "bf2042",
    "title": "Battlefield 2042",
    "genre": "FPS / Multiplayer",
    "basePrice": 1499,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        299,
        449
      ],
      "seasonal": [
        179,
        299
      ],
      "historical": [
        119,
        199
      ]
    },
    "aliases": [
      "bf2042"
    ]
  },
  {
    "id": "helldivers2",
    "title": "HELLDIVERS 2",
    "genre": "Co-op / Shooter",
    "basePrice": 1199,
    "dlcAddon": 400,
    "sales": {
      "weekly": [
        959,
        1079
      ],
      "seasonal": [
        899,
        959
      ],
      "historical": [
        799,
        959
      ]
    },
    "aliases": [
      "хелдайверс 2"
    ]
  },
  {
    "id": "ready-or-not",
    "title": "Ready or Not",
    "genre": "Tactical FPS / Co-op",
    "basePrice": 925,
    "dlcAddon": 299,
    "sales": {
      "weekly": [
        647,
        740
      ],
      "seasonal": [
        555,
        647
      ],
      "historical": [
        462,
        555
      ]
    },
    "aliases": [
      "реді ор нот"
    ]
  },
  {
    "id": "insurgency-s",
    "title": "Insurgency: Sandstorm",
    "genre": "Tactical FPS",
    "basePrice": 699,
    "dlcAddon": 200,
    "sales": {
      "weekly": [
        279,
        349
      ],
      "seasonal": [
        209,
        279
      ],
      "historical": [
        174,
        229
      ]
    },
    "aliases": [
      "інсердженсі"
    ]
  },
  {
    "id": "squad",
    "title": "Squad",
    "genre": "Tactical FPS",
    "basePrice": 999,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        599,
        699
      ],
      "seasonal": [
        449,
        599
      ],
      "historical": [
        349,
        449
      ]
    },
    "aliases": [
      "сквад"
    ]
  },
  {
    "id": "hell-let-loose",
    "title": "Hell Let Loose",
    "genre": "Tactical FPS",
    "basePrice": 1199,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        659,
        779
      ],
      "seasonal": [
        539,
        659
      ],
      "historical": [
        479,
        599
      ]
    },
    "aliases": [
      "хел лет луз"
    ]
  },
  {
    "id": "hunt-showdown",
    "title": "Hunt: Showdown 1896",
    "genre": "FPS / Extraction",
    "basePrice": 699,
    "dlcAddon": 200,
    "sales": {
      "weekly": [
        349,
        454
      ],
      "seasonal": [
        279,
        349
      ],
      "historical": [
        209,
        279
      ]
    },
    "aliases": [
      "хант шоудаун"
    ]
  },
  {
    "id": "ultrakill",
    "title": "ULTRAKILL",
    "genre": "Boomer Shooter / Indie",
    "basePrice": 515,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        386,
        437
      ],
      "seasonal": [
        334,
        386
      ],
      "historical": [
        283,
        360
      ]
    },
    "aliases": [
      "ультракіл"
    ]
  },
  {
    "id": "dusk",
    "title": "DUSK",
    "genre": "Boomer Shooter / Indie",
    "basePrice": 415,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        166,
        228
      ],
      "seasonal": [
        124,
        166
      ],
      "historical": [
        99,
        141
      ]
    },
    "aliases": [
      "даск"
    ]
  },
  {
    "id": "deep-rock",
    "title": "Deep Rock Galactic",
    "genre": "Co-op / FPS",
    "basePrice": 379,
    "dlcAddon": 199,
    "sales": {
      "weekly": [
        151,
        189
      ],
      "seasonal": [
        125,
        151
      ],
      "historical": [
        109,
        125
      ]
    },
    "aliases": [
      "drg",
      "діп рок"
    ]
  },
  {
    "id": "payday2",
    "title": "PAYDAY 2",
    "genre": "Co-op / FPS",
    "basePrice": 225,
    "dlcAddon": 250,
    "sales": {
      "weekly": [
        45,
        79
      ],
      "seasonal": [
        22,
        45
      ],
      "historical": [
        20,
        34
      ]
    },
    "aliases": [
      "пейдей 2"
    ]
  },
  {
    "id": "l4d2",
    "title": "Left 4 Dead 2",
    "genre": "Co-op / FPS",
    "basePrice": 225,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        45,
        67
      ],
      "seasonal": [
        22,
        45
      ],
      "historical": [
        20,
        29
      ]
    },
    "aliases": [
      "l4d2",
      "лефт фо дед 2"
    ]
  },
  {
    "id": "r6-siege",
    "title": "Tom Clancy's Rainbow Six Siege",
    "genre": "Tactical FPS",
    "basePrice": 399,
    "dlcAddon": 299,
    "sales": {
      "weekly": [
        159,
        199
      ],
      "seasonal": [
        119,
        159
      ],
      "historical": [
        79,
        119
      ]
    },
    "aliases": [
      "r6",
      "сієдж",
      "веселка"
    ]
  },
  {
    "id": "arma3",
    "title": "Arma 3",
    "genre": "MilSim / FPS",
    "basePrice": 699,
    "dlcAddon": 399,
    "sales": {
      "weekly": [
        174,
        244
      ],
      "seasonal": [
        104,
        174
      ],
      "historical": [
        69,
        139
      ]
    },
    "aliases": [
      "арма 3"
    ]
  },
  {
    "id": "robocop",
    "title": "RoboCop: Rogue City",
    "genre": "FPS / Action",
    "basePrice": 925,
    "dlcAddon": 199,
    "sales": {
      "weekly": [
        462,
        555
      ],
      "seasonal": [
        323,
        462
      ],
      "historical": [
        277,
        369
      ]
    },
    "aliases": [
      "робокоп"
    ]
  },
  {
    "id": "subnautica",
    "title": "Subnautica",
    "genre": "Survival / Adventure",
    "basePrice": 600,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        240,
        300
      ],
      "seasonal": [
        180,
        240
      ],
      "historical": [
        149,
        198
      ]
    },
    "aliases": [
      "сабнавтіка"
    ]
  },
  {
    "id": "subnautica-bz",
    "title": "Subnautica: Below Zero",
    "genre": "Survival / Adventure",
    "basePrice": 600,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        240,
        300
      ],
      "seasonal": [
        180,
        240
      ],
      "historical": [
        149,
        198
      ]
    },
    "aliases": [
      "сабнавтіка 2"
    ]
  },
  {
    "id": "the-forest",
    "title": "The Forest",
    "genre": "Survival / Horror",
    "basePrice": 279,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        97,
        139
      ],
      "seasonal": [
        69,
        97
      ],
      "historical": [
        55,
        69
      ]
    },
    "aliases": [
      "форест"
    ]
  },
  {
    "id": "sons-of-forest",
    "title": "Sons Of The Forest",
    "genre": "Survival / Horror",
    "basePrice": 600,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        420,
        480
      ],
      "seasonal": [
        330,
        420
      ],
      "historical": [
        270,
        360
      ]
    },
    "aliases": [
      "санс оф зе форест"
    ]
  },
  {
    "id": "rust",
    "title": "Rust",
    "genre": "Survival / Multiplayer",
    "basePrice": 749,
    "dlcAddon": 250,
    "sales": {
      "weekly": [
        499,
        599
      ],
      "seasonal": [
        374,
        499
      ],
      "historical": [
        337,
        374
      ]
    },
    "aliases": [
      "раст"
    ]
  },
  {
    "id": "valheim",
    "title": "Valheim",
    "genre": "Survival / Co-op",
    "basePrice": 415,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        249,
        290
      ],
      "seasonal": [
        207,
        249
      ],
      "historical": [
        186,
        207
      ]
    },
    "aliases": [
      "вальхейм"
    ]
  },
  {
    "id": "palworld",
    "title": "Palworld",
    "genre": "Survival / Open World",
    "basePrice": 600,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        450,
        510
      ],
      "seasonal": [
        420,
        450
      ],
      "historical": [
        390,
        450
      ]
    },
    "aliases": [
      "палворлд"
    ]
  },
  {
    "id": "enshrouded",
    "title": "Enshrouded",
    "genre": "Survival / RPG",
    "basePrice": 600,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        480,
        540
      ],
      "seasonal": [
        420,
        480
      ],
      "historical": [
        390,
        480
      ]
    },
    "aliases": [
      "еншраудед"
    ]
  },
  {
    "id": "v-rising",
    "title": "V Rising",
    "genre": "Survival / Action",
    "basePrice": 660,
    "dlcAddon": 250,
    "sales": {
      "weekly": [
        462,
        528
      ],
      "seasonal": [
        396,
        462
      ],
      "historical": [
        330,
        429
      ]
    },
    "aliases": [
      "ві райзінг"
    ]
  },
  {
    "id": "terraria",
    "title": "Terraria",
    "genre": "Sandbox / Indie",
    "basePrice": 225,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        112,
        135
      ],
      "seasonal": [
        90,
        112
      ],
      "historical": [
        74,
        112
      ]
    },
    "aliases": [
      "террарія"
    ]
  },
  {
    "id": "project-zomboid",
    "title": "Project Zomboid",
    "genre": "Survival / Sandbox",
    "basePrice": 415,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        278,
        311
      ],
      "seasonal": [
        249,
        278
      ],
      "historical": [
        207,
        278
      ]
    },
    "aliases": [
      "зомбоїд"
    ]
  },
  {
    "id": "dont-starve-t",
    "title": "Don't Starve Together",
    "genre": "Survival / Co-op",
    "basePrice": 229,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        77,
        103
      ],
      "seasonal": [
        68,
        77
      ],
      "historical": [
        54,
        77
      ]
    },
    "aliases": [
      "донт старв"
    ]
  },
  {
    "id": "dayz",
    "title": "DayZ",
    "genre": "Survival / Multiplayer",
    "basePrice": 1199,
    "dlcAddon": 450,
    "sales": {
      "weekly": [
        719,
        839
      ],
      "seasonal": [
        599,
        719
      ],
      "historical": [
        539,
        599
      ]
    },
    "aliases": [
      "дейзі"
    ]
  },
  {
    "id": "raft",
    "title": "Raft",
    "genre": "Survival / Co-op",
    "basePrice": 415,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        278,
        311
      ],
      "seasonal": [
        249,
        278
      ],
      "historical": [
        207,
        278
      ]
    },
    "aliases": [
      "рафт"
    ]
  },
  {
    "id": "green-hell",
    "title": "Green Hell",
    "genre": "Survival",
    "basePrice": 515,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        206,
        257
      ],
      "seasonal": [
        154,
        206
      ],
      "historical": [
        128,
        169
      ]
    },
    "aliases": [
      "грін хел"
    ]
  },
  {
    "id": "long-dark",
    "title": "The Long Dark",
    "genre": "Survival",
    "basePrice": 415,
    "dlcAddon": 299,
    "sales": {
      "weekly": [
        186,
        249
      ],
      "seasonal": [
        124,
        186
      ],
      "historical": [
        99,
        145
      ]
    },
    "aliases": [
      "лонг дарк"
    ]
  },
  {
    "id": "no-mans-sky",
    "title": "No Man's Sky",
    "genre": "Sandbox / Sci-Fi",
    "basePrice": 1125,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        562,
        675
      ],
      "seasonal": [
        450,
        562
      ],
      "historical": [
        416,
        450
      ]
    },
    "aliases": [
      "ноу менс скай"
    ]
  },
  {
    "id": "grounded",
    "title": "Grounded",
    "genre": "Survival / Co-op",
    "basePrice": 899,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        539,
        629
      ],
      "seasonal": [
        449,
        539
      ],
      "historical": [
        359,
        449
      ]
    },
    "aliases": [
      "граундед"
    ]
  },
  {
    "id": "ark-sa",
    "title": "ARK: Survival Ascended",
    "genre": "Survival / Open World",
    "basePrice": 925,
    "dlcAddon": 350,
    "sales": {
      "weekly": [
        647,
        740
      ],
      "seasonal": [
        555,
        647
      ],
      "historical": [
        462,
        555
      ]
    },
    "aliases": [
      "арк"
    ]
  },
  {
    "id": "7-days-to-die",
    "title": "7 Days to Die",
    "genre": "Survival / Horror",
    "basePrice": 925,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        647,
        740
      ],
      "seasonal": [
        555,
        647
      ],
      "historical": [
        462,
        601
      ]
    },
    "aliases": [
      "7 дейз"
    ]
  },
  {
    "id": "dying-light",
    "title": "Dying Light Definitive Edition",
    "genre": "Survival / Action",
    "basePrice": 599,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        149,
        199
      ],
      "seasonal": [
        119,
        149
      ],
      "historical": [
        89,
        119
      ]
    },
    "aliases": [
      "даїнг лайт"
    ]
  },
  {
    "id": "dying-light-2",
    "title": "Dying Light 2 Stay Human",
    "genre": "Survival / Action",
    "basePrice": 1199,
    "dlcAddon": 300,
    "sales": {
      "weekly": [
        479,
        599
      ],
      "seasonal": [
        399,
        479
      ],
      "historical": [
        359,
        479
      ]
    },
    "aliases": [
      "даїнг лайт 2"
    ]
  },
  {
    "id": "core-keeper",
    "title": "Core Keeper",
    "genre": "Sandbox / Co-op",
    "basePrice": 415,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        290,
        332
      ],
      "seasonal": [
        249,
        290
      ],
      "historical": [
        207,
        269
      ]
    },
    "aliases": [
      "кор кіпер"
    ]
  },
  {
    "id": "abotic-factor",
    "title": "Abiotic Factor",
    "genre": "Survival / Co-op",
    "basePrice": 515,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        412,
        463
      ],
      "seasonal": [
        360,
        412
      ],
      "historical": [
        334,
        412
      ]
    },
    "aliases": [
      "абіотік фактор"
    ]
  },
  {
    "id": "pacific-drive",
    "title": "Pacific Drive",
    "genre": "Survival / Driving",
    "basePrice": 600,
    "dlcAddon": 150,
    "sales": {
      "weekly": [
        390,
        450
      ],
      "seasonal": [
        330,
        390
      ],
      "historical": [
        270,
        360
      ]
    },
    "aliases": [
      "пасіфік драйв"
    ]
  },
  {
    "id": "re2-remake",
    "title": "Resident Evil 2",
    "genre": "Horror / Action",
    "basePrice": 999,
    "dlcAddon": 200,
    "sales": {
      "weekly": [
        299,
        399
      ],
      "seasonal": [
        249,
        299
      ],
      "historical": [
        199,
        249
      ]
    },
    "aliases": [
      "re2",
      "резідент івіл 2"
    ]
  },
  {
    "id": "re4-remake",
    "title": "Resident Evil 4",
    "genre": "Horror / Action",
    "basePrice": 1199,
    "dlcAddon": 350,
    "sales": {
      "weekly": [
        659,
        779
      ],
      "seasonal": [
        539,
        659
      ],
      "historical": [
        479,
        599
      ]
    },
    "aliases": [
      "re4",
      "резідент івіл 4"
    ]
  },
  {
    "id": "re-village",
    "title": "Resident Evil Village",
    "genre": "Horror / Action",
    "basePrice": 999,
    "dlcAddon": 350,
    "sales": {
      "weekly": [
        399,
        499
      ],
      "seasonal": [
        299,
        399
      ],
      "historical": [
        249,
        349
      ]
    },
    "aliases": [
      "re8",
      "вілледж"
    ]
  },
  {
    "id": "re7",
    "title": "Resident Evil 7 Biohazard",
    "genre": "Horror",
    "basePrice": 599,
    "dlcAddon": 249,
    "sales": {
      "weekly": [
        239,
        299
      ],
      "seasonal": [
        199,
        239
      ],
      "historical": [
        149,
        199
      ]
    },
    "aliases": [
      "re7"
    ]
  },
  {
    "id": "silent-hill-2",
    "title": "SILENT HILL 2",
    "genre": "Horror / Story",
    "basePrice": 1315,
    "dlcAddon": 250,
    "sales": {
      "weekly": [
        986,
        1117
      ],
      "seasonal": [
        854,
        986
      ],
      "historical": [
        723,
        920
      ]
    },
    "aliases": [
      "сайлент хіл 2"
    ]
  },
  {
    "id": "phasmophobia",
    "title": "Phasmophobia",
    "genre": "Horror / Co-op",
    "basePrice": 415,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        311,
        352
      ],
      "seasonal": [
        278,
        311
      ],
      "historical": [
        249,
        311
      ]
    },
    "aliases": [
      "фазмофобія"
    ]
  },
  {
    "id": "lethal-company",
    "title": "Lethal Company",
    "genre": "Horror / Co-op",
    "basePrice": 225,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        168,
        191
      ],
      "seasonal": [
        146,
        168
      ],
      "historical": [
        123,
        157
      ]
    },
    "aliases": [
      "летал компані"
    ]
  },
  {
    "id": "outlast",
    "title": "Outlast",
    "genre": "Horror",
    "basePrice": 379,
    "dlcAddon": 120,
    "sales": {
      "weekly": [
        75,
        113
      ],
      "seasonal": [
        56,
        75
      ],
      "historical": [
        37,
        56
      ]
    },
    "aliases": [
      "аутласт"
    ]
  },
  {
    "id": "outlast-trials",
    "title": "The Outlast Trials",
    "genre": "Horror / Co-op",
    "basePrice": 740,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        444,
        518
      ],
      "seasonal": [
        370,
        444
      ],
      "historical": [
        296,
        370
      ]
    },
    "aliases": [
      "аутласт тріалс"
    ]
  },
  {
    "id": "alien-isolation",
    "title": "Alien: Isolation",
    "genre": "Horror / Stealth",
    "basePrice": 799,
    "dlcAddon": 199,
    "sales": {
      "weekly": [
        199,
        279
      ],
      "seasonal": [
        159,
        199
      ],
      "historical": [
        119,
        159
      ]
    },
    "aliases": [
      "чужий"
    ]
  },
  {
    "id": "dead-space-r",
    "title": "Dead Space (2023)",
    "genre": "Horror / Sci-Fi",
    "basePrice": 1499,
    "dlcAddon": 200,
    "sales": {
      "weekly": [
        449,
        599
      ],
      "seasonal": [
        349,
        449
      ],
      "historical": [
        299,
        374
      ]
    },
    "aliases": [
      "дед спейс"
    ]
  },
  {
    "id": "little-nightmares",
    "title": "Little Nightmares",
    "genre": "Horror / Platformer",
    "basePrice": 499,
    "dlcAddon": 149,
    "sales": {
      "weekly": [
        124,
        174
      ],
      "seasonal": [
        99,
        124
      ],
      "historical": [
        74,
        124
      ]
    },
    "aliases": [
      "маленькі кошмари"
    ]
  },
  {
    "id": "little-nightmares-2",
    "title": "Little Nightmares II",
    "genre": "Horror / Platformer",
    "basePrice": 699,
    "dlcAddon": 149,
    "sales": {
      "weekly": [
        230,
        314
      ],
      "seasonal": [
        174,
        230
      ],
      "historical": [
        139,
        209
      ]
    },
    "aliases": [
      "маленькі кошмари 2"
    ]
  },
  {
    "id": "amnesia-bunker",
    "title": "Amnesia: The Bunker",
    "genre": "Horror",
    "basePrice": 515,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        257,
        309
      ],
      "seasonal": [
        206,
        257
      ],
      "historical": [
        154,
        206
      ]
    },
    "aliases": [
      "амнезія"
    ]
  },
  {
    "id": "soma",
    "title": "SOMA",
    "genre": "Horror / Sci-Fi",
    "basePrice": 600,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        120,
        180
      ],
      "seasonal": [
        90,
        120
      ],
      "historical": [
        60,
        90
      ]
    },
    "aliases": [
      "сома"
    ]
  },
  {
    "id": "signalis",
    "title": "SIGNALIS",
    "genre": "Horror / Indie",
    "basePrice": 415,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        290,
        332
      ],
      "seasonal": [
        249,
        290
      ],
      "historical": [
        207,
        269
      ]
    },
    "aliases": [
      "сігналіс"
    ]
  },
  {
    "id": "dead-by-daylight",
    "title": "Dead by Daylight",
    "genre": "Horror / Multiplayer",
    "basePrice": 429,
    "dlcAddon": 350,
    "sales": {
      "weekly": [
        171,
        214
      ],
      "seasonal": [
        149,
        171
      ],
      "historical": [
        128,
        171
      ]
    },
    "aliases": [
      "dbd",
      "дбд"
    ]
  },
  {
    "id": "darkwood",
    "title": "Darkwood",
    "genre": "Horror / Indie",
    "basePrice": 325,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        97,
        130
      ],
      "seasonal": [
        65,
        97
      ],
      "historical": [
        48,
        81
      ]
    },
    "aliases": [
      "дарквуд"
    ]
  },
  {
    "id": "civ6",
    "title": "Sid Meier's Civilization VI",
    "genre": "Strategy / 4X",
    "basePrice": 1199,
    "dlcAddon": 450,
    "sales": {
      "weekly": [
        119,
        239
      ],
      "seasonal": [
        89,
        149
      ],
      "historical": [
        59,
        119
      ]
    },
    "aliases": [
      "цивілізація 6",
      "civ 6"
    ]
  },
  {
    "id": "factorio",
    "title": "Factorio",
    "genre": "Automation / Strategy",
    "basePrice": 700,
    "dlcAddon": 700,
    "sales": {
      "weekly": [
        700,
        700
      ],
      "seasonal": [
        700,
        700
      ],
      "historical": [
        700,
        700
      ]
    },
    "aliases": [
      "факторіо"
    ]
  },
  {
    "id": "satisfactory",
    "title": "Satisfactory",
    "genre": "Automation / Co-op",
    "basePrice": 740,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        555,
        629
      ],
      "seasonal": [
        481,
        555
      ],
      "historical": [
        370,
        481
      ]
    },
    "aliases": [
      "сатісфакторі"
    ]
  },
  {
    "id": "dyson-sphere",
    "title": "Dyson Sphere Program",
    "genre": "Automation / Strategy",
    "basePrice": 415,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        332,
        373
      ],
      "seasonal": [
        290,
        332
      ],
      "historical": [
        249,
        332
      ]
    },
    "aliases": [
      "дайсон сфер"
    ]
  },
  {
    "id": "rimworld",
    "title": "RimWorld",
    "genre": "Strategy / Sim",
    "basePrice": 700,
    "dlcAddon": 450,
    "sales": {
      "weekly": [
        560,
        630
      ],
      "seasonal": [
        525,
        560
      ],
      "historical": [
        490,
        560
      ]
    },
    "aliases": [
      "рімворлд"
    ]
  },
  {
    "id": "frostpunk",
    "title": "Frostpunk",
    "genre": "Strategy / Survival",
    "basePrice": 600,
    "dlcAddon": 299,
    "sales": {
      "weekly": [
        120,
        180
      ],
      "seasonal": [
        90,
        120
      ],
      "historical": [
        60,
        90
      ]
    },
    "aliases": [
      "фростпанк"
    ]
  },
  {
    "id": "frostpunk2",
    "title": "Frostpunk 2",
    "genre": "Strategy / Survival",
    "basePrice": 835,
    "dlcAddon": 350,
    "sales": {
      "weekly": [
        626,
        709
      ],
      "seasonal": [
        542,
        626
      ],
      "historical": [
        459,
        584
      ]
    },
    "aliases": [
      "фростпанк 2"
    ]
  },
  {
    "id": "cities-skylines",
    "title": "Cities: Skylines",
    "genre": "City Builder",
    "basePrice": 600,
    "dlcAddon": 350,
    "sales": {
      "weekly": [
        180,
        240
      ],
      "seasonal": [
        120,
        180
      ],
      "historical": [
        90,
        150
      ]
    },
    "aliases": [
      "сітіз скайлайнс"
    ]
  },
  {
    "id": "cities-skylines-2",
    "title": "Cities: Skylines II",
    "genre": "City Builder",
    "basePrice": 1199,
    "dlcAddon": 450,
    "sales": {
      "weekly": [
        899,
        1019
      ],
      "seasonal": [
        779,
        899
      ],
      "historical": [
        659,
        839
      ]
    },
    "aliases": [
      "сітіз 2"
    ]
  },
  {
    "id": "manor-lords",
    "title": "Manor Lords",
    "genre": "City Builder / Strategy",
    "basePrice": 699,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        489,
        559
      ],
      "seasonal": [
        419,
        489
      ],
      "historical": [
        384,
        489
      ]
    },
    "aliases": [
      "менор лордс"
    ]
  },
  {
    "id": "hoi4",
    "title": "Hearts of Iron IV",
    "genre": "Grand Strategy",
    "basePrice": 999,
    "dlcAddon": 550,
    "sales": {
      "weekly": [
        299,
        399
      ],
      "seasonal": [
        249,
        299
      ],
      "historical": [
        199,
        299
      ]
    },
    "aliases": [
      "hoi4",
      "хойка"
    ]
  },
  {
    "id": "ck3",
    "title": "Crusader Kings III",
    "genre": "Grand Strategy",
    "basePrice": 999,
    "dlcAddon": 550,
    "sales": {
      "weekly": [
        399,
        499
      ],
      "seasonal": [
        299,
        399
      ],
      "historical": [
        249,
        349
      ]
    },
    "aliases": [
      "ck3"
    ]
  },
  {
    "id": "stellaris",
    "title": "Stellaris",
    "genre": "Grand Strategy / 4X",
    "basePrice": 799,
    "dlcAddon": 550,
    "sales": {
      "weekly": [
        239,
        319
      ],
      "seasonal": [
        199,
        239
      ],
      "historical": [
        159,
        199
      ]
    },
    "aliases": [
      "стелларіс"
    ]
  },
  {
    "id": "eu4",
    "title": "Europa Universalis IV",
    "genre": "Grand Strategy",
    "basePrice": 799,
    "dlcAddon": 550,
    "sales": {
      "weekly": [
        199,
        279
      ],
      "seasonal": [
        119,
        199
      ],
      "historical": [
        79,
        159
      ]
    },
    "aliases": [
      "eu4",
      "європа 4"
    ]
  },
  {
    "id": "total-war-wh3",
    "title": "Total War: WARHAMMER III",
    "genre": "Strategy / RTT",
    "basePrice": 1499,
    "dlcAddon": 450,
    "sales": {
      "weekly": [
        749,
        899
      ],
      "seasonal": [
        599,
        749
      ],
      "historical": [
        499,
        599
      ]
    },
    "aliases": [
      "тотал вор вархаммер 3"
    ]
  },
  {
    "id": "total-war-r2",
    "title": "Total War: ROME II",
    "genre": "Strategy / RTT",
    "basePrice": 1199,
    "dlcAddon": 350,
    "sales": {
      "weekly": [
        299,
        419
      ],
      "seasonal": [
        239,
        299
      ],
      "historical": [
        179,
        239
      ]
    },
    "aliases": [
      "рим 2"
    ]
  },
  {
    "id": "aoe2-de",
    "title": "Age of Empires II: Definitive Edition",
    "genre": "RTS / Strategy",
    "basePrice": 429,
    "dlcAddon": 249,
    "sales": {
      "weekly": [
        171,
        214
      ],
      "seasonal": [
        128,
        171
      ],
      "historical": [
        107,
        149
      ]
    },
    "aliases": [
      "aoe2",
      "епоха імперій 2"
    ]
  },
  {
    "id": "aoe4",
    "title": "Age of Empires IV: Anniversary Edition",
    "genre": "RTS / Strategy",
    "basePrice": 799,
    "dlcAddon": 299,
    "sales": {
      "weekly": [
        399,
        479
      ],
      "seasonal": [
        319,
        399
      ],
      "historical": [
        279,
        359
      ]
    },
    "aliases": [
      "aoe4"
    ]
  },
  {
    "id": "xcom2",
    "title": "XCOM 2",
    "genre": "Tactical Strategy",
    "basePrice": 999,
    "dlcAddon": 350,
    "sales": {
      "weekly": [
        99,
        199
      ],
      "seasonal": [
        59,
        99
      ],
      "historical": [
        49,
        79
      ]
    },
    "aliases": [
      "ікском 2"
    ]
  },
  {
    "id": "into-the-breach",
    "title": "Into the Breach",
    "genre": "Tactical / Indie",
    "basePrice": 325,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        162,
        195
      ],
      "seasonal": [
        130,
        162
      ],
      "historical": [
        97,
        130
      ]
    },
    "aliases": [
      "інту зе бріч"
    ]
  },
  {
    "id": "anno-1800",
    "title": "Anno 1800",
    "genre": "City Builder / Strategy",
    "basePrice": 915,
    "dlcAddon": 450,
    "sales": {
      "weekly": [
        228,
        320
      ],
      "seasonal": [
        183,
        228
      ],
      "historical": [
        137,
        228
      ]
    },
    "aliases": [
      "анно 1800"
    ]
  },
  {
    "id": "oxygen-not-inc",
    "title": "Oxygen Not Included",
    "genre": "Management / Sim",
    "basePrice": 515,
    "dlcAddon": 225,
    "sales": {
      "weekly": [
        175,
        226
      ],
      "seasonal": [
        154,
        175
      ],
      "historical": [
        128,
        175
      ]
    },
    "aliases": [
      "оксіген"
    ]
  },
  {
    "id": "timberborn",
    "title": "Timberborn",
    "genre": "City Builder",
    "basePrice": 700,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        490,
        560
      ],
      "seasonal": [
        455,
        490
      ],
      "historical": [
        420,
        490
      ]
    },
    "aliases": [
      "тімберборн"
    ]
  },
  {
    "id": "against-storm",
    "title": "Against the Storm",
    "genre": "Strategy / Roguelike",
    "basePrice": 599,
    "dlcAddon": 249,
    "sales": {
      "weekly": [
        359,
        419
      ],
      "seasonal": [
        299,
        359
      ],
      "historical": [
        269,
        329
      ]
    },
    "aliases": [
      "егейнст зе сторм"
    ]
  },
  {
    "id": "balatro",
    "title": "Balatro",
    "genre": "Roguelike / Deckbuilder",
    "basePrice": 325,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        276,
        292
      ],
      "seasonal": [
        243,
        276
      ],
      "historical": [
        227,
        260
      ]
    },
    "aliases": [
      "балатро"
    ]
  },
  {
    "id": "slay-the-spire",
    "title": "Slay the Spire",
    "genre": "Roguelike / Deckbuilder",
    "basePrice": 515,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        175,
        226
      ],
      "seasonal": [
        154,
        175
      ],
      "historical": [
        128,
        175
      ]
    },
    "aliases": [
      "слей зе спайр"
    ]
  },
  {
    "id": "darkest-dungeon",
    "title": "Darkest Dungeon",
    "genre": "RPG / Tactical",
    "basePrice": 515,
    "dlcAddon": 225,
    "sales": {
      "weekly": [
        103,
        154
      ],
      "seasonal": [
        77,
        103
      ],
      "historical": [
        51,
        77
      ]
    },
    "aliases": [
      "даркест данжн"
    ]
  },
  {
    "id": "darkest-dungeon-2",
    "title": "Darkest Dungeon II",
    "genre": "RPG / Roguelike",
    "basePrice": 740,
    "dlcAddon": 200,
    "sales": {
      "weekly": [
        444,
        518
      ],
      "seasonal": [
        370,
        444
      ],
      "historical": [
        333,
        407
      ]
    },
    "aliases": [
      "даркест данжн 2"
    ]
  },
  {
    "id": "ft-l",
    "title": "FTL: Faster Than Light",
    "genre": "Roguelike / Strategy",
    "basePrice": 225,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        56,
        78
      ],
      "seasonal": [
        45,
        56
      ],
      "historical": [
        34,
        56
      ]
    },
    "aliases": [
      "ftl"
    ]
  },
  {
    "id": "inscryption",
    "title": "Inscryption",
    "genre": "Deckbuilder / Horror",
    "basePrice": 415,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        207,
        249
      ],
      "seasonal": [
        166,
        207
      ],
      "historical": [
        145,
        186
      ]
    },
    "aliases": [
      "інскріпшн"
    ]
  },
  {
    "id": "cossacks3",
    "title": "Cossacks 3",
    "genre": "RTS / Strategy",
    "basePrice": 279,
    "dlcAddon": 199,
    "sales": {
      "weekly": [
        111,
        139
      ],
      "seasonal": [
        83,
        111
      ],
      "historical": [
        69,
        97
      ]
    },
    "aliases": [
      "козаки 3"
    ]
  },
  {
    "id": "hades1",
    "title": "Hades",
    "genre": "Roguelike / Indie",
    "basePrice": 515,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        206,
        257
      ],
      "seasonal": [
        175,
        206
      ],
      "historical": [
        128,
        175
      ]
    },
    "aliases": [
      "хейдес",
      "аїд"
    ]
  },
  {
    "id": "dead-cells",
    "title": "Dead Cells",
    "genre": "Roguelike / Metroidvania",
    "basePrice": 515,
    "dlcAddon": 349,
    "sales": {
      "weekly": [
        257,
        309
      ],
      "seasonal": [
        206,
        257
      ],
      "historical": [
        180,
        226
      ]
    },
    "aliases": [
      "дед селлс"
    ]
  },
  {
    "id": "binding-of-isaac",
    "title": "The Binding of Isaac: Rebirth",
    "genre": "Roguelike / Indie",
    "basePrice": 325,
    "dlcAddon": 420,
    "sales": {
      "weekly": [
        195,
        227
      ],
      "seasonal": [
        162,
        195
      ],
      "historical": [
        130,
        162
      ]
    },
    "aliases": [
      "айзек"
    ]
  },
  {
    "id": "risk-of-rain-2",
    "title": "Risk of Rain 2",
    "genre": "Roguelike / Co-op",
    "basePrice": 515,
    "dlcAddon": 299,
    "sales": {
      "weekly": [
        206,
        257
      ],
      "seasonal": [
        154,
        206
      ],
      "historical": [
        128,
        175
      ]
    },
    "aliases": [
      "ror2",
      "ріск оф рейн 2"
    ]
  },
  {
    "id": "vampire-survivors",
    "title": "Vampire Survivors",
    "genre": "Roguelike / Indie",
    "basePrice": 119,
    "dlcAddon": 120,
    "sales": {
      "weekly": [
        89,
        101
      ],
      "seasonal": [
        77,
        89
      ],
      "historical": [
        65,
        83
      ]
    },
    "aliases": [
      "вампір сурвайворс"
    ]
  },
  {
    "id": "brotato",
    "title": "Brotato",
    "genre": "Roguelike / Indie",
    "basePrice": 119,
    "dlcAddon": 89,
    "sales": {
      "weekly": [
        89,
        101
      ],
      "seasonal": [
        77,
        89
      ],
      "historical": [
        65,
        83
      ]
    },
    "aliases": [
      "бротато"
    ]
  },
  {
    "id": "enter-gungeon",
    "title": "Enter the Gungeon",
    "genre": "Roguelike / Indie",
    "basePrice": 325,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        97,
        130
      ],
      "seasonal": [
        81,
        97
      ],
      "historical": [
        65,
        97
      ]
    },
    "aliases": [
      "ганджон"
    ]
  },
  {
    "id": "noita",
    "title": "Noita",
    "genre": "Roguelike / Sandbox",
    "basePrice": 415,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        207,
        249
      ],
      "seasonal": [
        166,
        207
      ],
      "historical": [
        145,
        186
      ]
    },
    "aliases": [
      "нойта"
    ]
  },
  {
    "id": "celeste",
    "title": "Celeste",
    "genre": "Platformer / Indie",
    "basePrice": 415,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        103,
        145
      ],
      "seasonal": [
        83,
        103
      ],
      "historical": [
        41,
        103
      ]
    },
    "aliases": [
      "селеста"
    ]
  },
  {
    "id": "ori-wotw",
    "title": "Ori and the Will of the Wisps",
    "genre": "Metroidvania",
    "basePrice": 599,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        179,
        239
      ],
      "seasonal": [
        119,
        179
      ],
      "historical": [
        89,
        119
      ]
    },
    "aliases": [
      "орі 2"
    ]
  },
  {
    "id": "ori-bf",
    "title": "Ori and the Blind Forest: Definitive Edition",
    "genre": "Metroidvania",
    "basePrice": 399,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        119,
        159
      ],
      "seasonal": [
        79,
        119
      ],
      "historical": [
        59,
        99
      ]
    },
    "aliases": [
      "орі"
    ]
  },
  {
    "id": "cuphead",
    "title": "Cuphead",
    "genre": "Platformer / Co-op",
    "basePrice": 415,
    "dlcAddon": 179,
    "sales": {
      "weekly": [
        290,
        332
      ],
      "seasonal": [
        249,
        290
      ],
      "historical": [
        207,
        269
      ]
    },
    "aliases": [
      "капхед"
    ]
  },
  {
    "id": "blasphemous",
    "title": "Blasphemous",
    "genre": "Metroidvania",
    "basePrice": 515,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        128,
        180
      ],
      "seasonal": [
        103,
        128
      ],
      "historical": [
        77,
        128
      ]
    },
    "aliases": [
      "бласфемус"
    ]
  },
  {
    "id": "blasphemous2",
    "title": "Blasphemous 2",
    "genre": "Metroidvania",
    "basePrice": 600,
    "dlcAddon": 199,
    "sales": {
      "weekly": [
        360,
        420
      ],
      "seasonal": [
        300,
        360
      ],
      "historical": [
        240,
        300
      ]
    },
    "aliases": [
      "бласфемус 2"
    ]
  },
  {
    "id": "nine-sols",
    "title": "Nine Sols",
    "genre": "Metroidvania / Action",
    "basePrice": 600,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        450,
        510
      ],
      "seasonal": [
        390,
        450
      ],
      "historical": [
        330,
        420
      ]
    },
    "aliases": [
      "найн солс"
    ]
  },
  {
    "id": "animal-well",
    "title": "ANIMAL WELL",
    "genre": "Metroidvania / Puzzle",
    "basePrice": 515,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        412,
        463
      ],
      "seasonal": [
        360,
        412
      ],
      "historical": [
        334,
        412
      ]
    },
    "aliases": [
      "анімал вел"
    ]
  },
  {
    "id": "tunic",
    "title": "TUNIC",
    "genre": "Action / Adventure",
    "basePrice": 600,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        300,
        360
      ],
      "seasonal": [
        240,
        300
      ],
      "historical": [
        210,
        270
      ]
    },
    "aliases": [
      "тунік"
    ]
  },
  {
    "id": "deaths-door",
    "title": "Death's Door",
    "genre": "Action / Indie",
    "basePrice": 415,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        145,
        207
      ],
      "seasonal": [
        103,
        145
      ],
      "historical": [
        83,
        103
      ]
    },
    "aliases": [
      "дес дор"
    ]
  },
  {
    "id": "katana-zero",
    "title": "Katana ZERO",
    "genre": "Action / Indie",
    "basePrice": 325,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        195,
        227
      ],
      "seasonal": [
        162,
        195
      ],
      "historical": [
        130,
        178
      ]
    },
    "aliases": [
      "катана зіро"
    ]
  },
  {
    "id": "hotline-miami",
    "title": "Hotline Miami",
    "genre": "Action / Indie",
    "basePrice": 225,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        45,
        67
      ],
      "seasonal": [
        34,
        45
      ],
      "historical": [
        22,
        45
      ]
    },
    "aliases": [
      "хотлайн маямі"
    ]
  },
  {
    "id": "dave-the-diver",
    "title": "DAVE THE DIVER",
    "genre": "Adventure / Indie",
    "basePrice": 415,
    "dlcAddon": 120,
    "sales": {
      "weekly": [
        290,
        332
      ],
      "seasonal": [
        249,
        290
      ],
      "historical": [
        228,
        269
      ]
    },
    "aliases": [
      "дейв зе дайвер"
    ]
  },
  {
    "id": "dredge",
    "title": "DREDGE",
    "genre": "Adventure / Horror",
    "basePrice": 515,
    "dlcAddon": 225,
    "sales": {
      "weekly": [
        309,
        360
      ],
      "seasonal": [
        257,
        309
      ],
      "historical": [
        206,
        257
      ]
    },
    "aliases": [
      "дредж"
    ]
  },
  {
    "id": "cult-of-lamb",
    "title": "Cult of the Lamb",
    "genre": "Roguelike / Sim",
    "basePrice": 515,
    "dlcAddon": 199,
    "sales": {
      "weekly": [
        257,
        309
      ],
      "seasonal": [
        206,
        257
      ],
      "historical": [
        180,
        231
      ]
    },
    "aliases": [
      "культ ягняти"
    ]
  },
  {
    "id": "stardew-valley",
    "title": "Stardew Valley",
    "genre": "Sim / Indie",
    "basePrice": 229,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        160,
        183
      ],
      "seasonal": [
        137,
        160
      ],
      "historical": [
        114,
        137
      ]
    },
    "aliases": [
      "стардью веллі"
    ]
  },
  {
    "id": "undertale",
    "title": "Undertale",
    "genre": "RPG / Indie",
    "basePrice": 225,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        67,
        90
      ],
      "seasonal": [
        45,
        67
      ],
      "historical": [
        34,
        56
      ]
    },
    "aliases": [
      "андертейл"
    ]
  },
  {
    "id": "omori",
    "title": "OMORI",
    "genre": "RPG / Story",
    "basePrice": 415,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        290,
        332
      ],
      "seasonal": [
        249,
        290
      ],
      "historical": [
        207,
        269
      ]
    },
    "aliases": [
      "оморі"
    ]
  },
  {
    "id": "outer-wilds",
    "title": "Outer Wilds",
    "genre": "Adventure / Puzzle",
    "basePrice": 515,
    "dlcAddon": 299,
    "sales": {
      "weekly": [
        309,
        360
      ],
      "seasonal": [
        257,
        309
      ],
      "historical": [
        231,
        283
      ]
    },
    "aliases": [
      "аутер вайлдс"
    ]
  },
  {
    "id": "firewatch",
    "title": "Firewatch",
    "genre": "Story / Indie",
    "basePrice": 415,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        103,
        145
      ],
      "seasonal": [
        83,
        103
      ],
      "historical": [
        41,
        83
      ]
    },
    "aliases": [
      "файрвотч"
    ]
  },
  {
    "id": "what-remains-ef",
    "title": "What Remains of Edith Finch",
    "genre": "Story / Indie",
    "basePrice": 415,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        103,
        145
      ],
      "seasonal": [
        83,
        103
      ],
      "historical": [
        62,
        103
      ]
    },
    "aliases": [
      "едіт фінч"
    ]
  },
  {
    "id": "stray",
    "title": "Stray",
    "genre": "Adventure / Indie",
    "basePrice": 599,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        359,
        419
      ],
      "seasonal": [
        299,
        359
      ],
      "historical": [
        269,
        329
      ]
    },
    "aliases": [
      "стрей",
      "кіт"
    ]
  },
  {
    "id": "inside",
    "title": "INSIDE",
    "genre": "Puzzle / Platformer",
    "basePrice": 415,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        83,
        124
      ],
      "seasonal": [
        41,
        83
      ],
      "historical": [
        37,
        62
      ]
    },
    "aliases": [
      "інсайд"
    ]
  },
  {
    "id": "limbo",
    "title": "LIMBO",
    "genre": "Puzzle / Platformer",
    "basePrice": 225,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        45,
        67
      ],
      "seasonal": [
        22,
        45
      ],
      "historical": [
        20,
        34
      ]
    },
    "aliases": [
      "лімбо"
    ]
  },
  {
    "id": "journey",
    "title": "Journey",
    "genre": "Adventure / Indie",
    "basePrice": 325,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        113,
        162
      ],
      "seasonal": [
        81,
        113
      ],
      "historical": [
        65,
        97
      ]
    },
    "aliases": [
      "джорні"
    ]
  },
  {
    "id": "gris",
    "title": "GRIS",
    "genre": "Platformer / Indie",
    "basePrice": 325,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        81,
        113
      ],
      "seasonal": [
        65,
        81
      ],
      "historical": [
        48,
        65
      ]
    },
    "aliases": [
      "гріс"
    ]
  },
  {
    "id": "papers-please",
    "title": "Papers, Please",
    "genre": "Puzzle / Indie",
    "basePrice": 225,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        112,
        135
      ],
      "seasonal": [
        90,
        112
      ],
      "historical": [
        45,
        90
      ]
    },
    "aliases": [
      "пейперс пліз"
    ]
  },
  {
    "id": "return-obra-dinn",
    "title": "Return of the Obra Dinn",
    "genre": "Puzzle / Mystery",
    "basePrice": 415,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        290,
        332
      ],
      "seasonal": [
        249,
        290
      ],
      "historical": [
        207,
        269
      ]
    },
    "aliases": [
      "обра дінн"
    ]
  },
  {
    "id": "talos-principle-2",
    "title": "The Talos Principle 2",
    "genre": "Puzzle / Sci-Fi",
    "basePrice": 600,
    "dlcAddon": 299,
    "sales": {
      "weekly": [
        360,
        420
      ],
      "seasonal": [
        300,
        360
      ],
      "historical": [
        240,
        300
      ]
    },
    "aliases": [
      "талос 2"
    ]
  },
  {
    "id": "superliminal",
    "title": "Superliminal",
    "genre": "Puzzle / Indie",
    "basePrice": 415,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        207,
        249
      ],
      "seasonal": [
        166,
        207
      ],
      "historical": [
        145,
        186
      ]
    },
    "aliases": [
      "суперлімінал"
    ]
  },
  {
    "id": "stanley-parable-ud",
    "title": "The Stanley Parable: Ultra Deluxe",
    "genre": "Comedy / Story",
    "basePrice": 515,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        309,
        360
      ],
      "seasonal": [
        257,
        309
      ],
      "historical": [
        231,
        283
      ]
    },
    "aliases": [
      "стенлі парабл"
    ]
  },
  {
    "id": "portal1",
    "title": "Portal",
    "genre": "Puzzle / Classic",
    "basePrice": 225,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        45,
        67
      ],
      "seasonal": [
        22,
        45
      ],
      "historical": [
        20,
        29
      ]
    },
    "aliases": [
      "портал"
    ]
  },
  {
    "id": "shredders-revenge",
    "title": "TMNT: Shredder's Revenge",
    "genre": "Beat 'em up / Co-op",
    "basePrice": 515,
    "dlcAddon": 179,
    "sales": {
      "weekly": [
        309,
        360
      ],
      "seasonal": [
        257,
        309
      ],
      "historical": [
        231,
        283
      ]
    },
    "aliases": [
      "черепашки ніндзя"
    ]
  },
  {
    "id": "sifu",
    "title": "Sifu",
    "genre": "Action / Fighting",
    "basePrice": 799,
    "dlcAddon": 150,
    "sales": {
      "weekly": [
        399,
        479
      ],
      "seasonal": [
        319,
        399
      ],
      "historical": [
        239,
        319
      ]
    },
    "aliases": [
      "сіфу"
    ]
  },
  {
    "id": "hifi-rush",
    "title": "Hi-Fi RUSH",
    "genre": "Action / Rhythm",
    "basePrice": 799,
    "dlcAddon": 150,
    "sales": {
      "weekly": [
        479,
        559
      ],
      "seasonal": [
        399,
        479
      ],
      "historical": [
        319,
        399
      ]
    },
    "aliases": [
      "хай фай раш"
    ]
  },
  {
    "id": "neon-white",
    "title": "Neon White",
    "genre": "Action / Speedrun",
    "basePrice": 515,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        309,
        360
      ],
      "seasonal": [
        257,
        309
      ],
      "historical": [
        206,
        257
      ]
    },
    "aliases": [
      "неон вайт"
    ]
  },
  {
    "id": "slime-rancher-2",
    "title": "Slime Rancher 2",
    "genre": "Adventure / Sim",
    "basePrice": 600,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        420,
        480
      ],
      "seasonal": [
        360,
        420
      ],
      "historical": [
        330,
        390
      ]
    },
    "aliases": [
      "слайм ранчер 2"
    ]
  },
  {
    "id": "cocoon",
    "title": "COCOON",
    "genre": "Puzzle / Indie",
    "basePrice": 515,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        309,
        360
      ],
      "seasonal": [
        257,
        309
      ],
      "historical": [
        231,
        283
      ]
    },
    "aliases": [
      "кокон"
    ]
  },
  {
    "id": "chants-of-sennaar",
    "title": "Chants of Sennaar",
    "genre": "Puzzle / Indie",
    "basePrice": 415,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        270,
        311
      ],
      "seasonal": [
        228,
        270
      ],
      "historical": [
        207,
        249
      ]
    },
    "aliases": [
      "сеннаар"
    ]
  },
  {
    "id": "it-takes-two",
    "title": "It Takes Two",
    "genre": "Co-op / Adventure",
    "basePrice": 1199,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        359,
        479
      ],
      "seasonal": [
        299,
        359
      ],
      "historical": [
        239,
        299
      ]
    },
    "aliases": [
      "іт тейкс ту"
    ]
  },
  {
    "id": "a-way-out",
    "title": "A Way Out",
    "genre": "Co-op / Story",
    "basePrice": 899,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        179,
        269
      ],
      "seasonal": [
        134,
        179
      ],
      "historical": [
        89,
        134
      ]
    },
    "aliases": [
      "е вей аут"
    ]
  },
  {
    "id": "overcooked-ayce",
    "title": "Overcooked! All You Can Eat",
    "genre": "Co-op / Party",
    "basePrice": 799,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        279,
        359
      ],
      "seasonal": [
        199,
        279
      ],
      "historical": [
        159,
        239
      ]
    },
    "aliases": [
      "оверкукт"
    ]
  },
  {
    "id": "unravel2",
    "title": "Unravel Two",
    "genre": "Co-op / Platformer",
    "basePrice": 599,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        119,
        179
      ],
      "seasonal": [
        89,
        119
      ],
      "historical": [
        59,
        89
      ]
    },
    "aliases": [
      "анревел 2"
    ]
  },
  {
    "id": "sea-of-thieves",
    "title": "Sea of Thieves: 2024 Edition",
    "genre": "Co-op / Adventure",
    "basePrice": 999,
    "dlcAddon": 250,
    "sales": {
      "weekly": [
        499,
        599
      ],
      "seasonal": [
        399,
        499
      ],
      "historical": [
        349,
        449
      ]
    },
    "aliases": [
      "море злодіїв"
    ]
  },
  {
    "id": "chained-together",
    "title": "Chained Together",
    "genre": "Co-op / Platformer",
    "basePrice": 124,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        99,
        111
      ],
      "seasonal": [
        86,
        99
      ],
      "historical": [
        74,
        93
      ]
    },
    "aliases": [
      "чейнд тугезер"
    ]
  },
  {
    "id": "content-warning",
    "title": "Content Warning",
    "genre": "Co-op / Horror",
    "basePrice": 199,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        139,
        159
      ],
      "seasonal": [
        119,
        139
      ],
      "historical": [
        99,
        129
      ]
    },
    "aliases": [
      "контент ворнінг"
    ]
  },
  {
    "id": "among-us",
    "title": "Among Us",
    "genre": "Party / Co-op",
    "basePrice": 119,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        71,
        89
      ],
      "seasonal": [
        59,
        71
      ],
      "historical": [
        47,
        59
      ]
    },
    "aliases": [
      "амонг ас"
    ]
  },
  {
    "id": "party-animals",
    "title": "Party Animals",
    "genre": "Party / Co-op",
    "basePrice": 415,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        290,
        332
      ],
      "seasonal": [
        249,
        290
      ],
      "historical": [
        207,
        249
      ]
    },
    "aliases": [
      "паті анімалс"
    ]
  },
  {
    "id": "pummel-party",
    "title": "Pummel Party",
    "genre": "Party / Co-op",
    "basePrice": 325,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        195,
        227
      ],
      "seasonal": [
        162,
        195
      ],
      "historical": [
        130,
        162
      ]
    },
    "aliases": [
      "паммел паті"
    ]
  },
  {
    "id": "gang-beasts",
    "title": "Gang Beasts",
    "genre": "Party / Co-op",
    "basePrice": 415,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        166,
        207
      ],
      "seasonal": [
        124,
        166
      ],
      "historical": [
        103,
        145
      ]
    },
    "aliases": [
      "генг бістс"
    ]
  },
  {
    "id": "human-fall-flat",
    "title": "Human Fall Flat",
    "genre": "Co-op / Puzzle",
    "basePrice": 415,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        124,
        166
      ],
      "seasonal": [
        103,
        124
      ],
      "historical": [
        83,
        103
      ]
    },
    "aliases": [
      "хюман фол флет"
    ]
  },
  {
    "id": "garrys-mod",
    "title": "Garry's Mod",
    "genre": "Sandbox / Co-op",
    "basePrice": 225,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        135,
        157
      ],
      "seasonal": [
        112,
        135
      ],
      "historical": [
        74,
        112
      ]
    },
    "aliases": [
      "gmod",
      "гарріс мод"
    ]
  },
  {
    "id": "wallpaper-engine",
    "title": "Wallpaper Engine",
    "genre": "Utility / App",
    "basePrice": 129,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        103,
        116
      ],
      "seasonal": [
        96,
        103
      ],
      "historical": [
        89,
        103
      ]
    },
    "aliases": [
      "волпейпер енджін"
    ]
  },
  {
    "id": "ets2",
    "title": "Euro Truck Simulator 2",
    "genre": "Simulator / Driving",
    "basePrice": 429,
    "dlcAddon": 450,
    "sales": {
      "weekly": [
        107,
        171
      ],
      "seasonal": [
        85,
        107
      ],
      "historical": [
        53,
        85
      ]
    },
    "aliases": [
      "ets2",
      "євро трак"
    ]
  },
  {
    "id": "ats",
    "title": "American Truck Simulator",
    "genre": "Simulator / Driving",
    "basePrice": 429,
    "dlcAddon": 450,
    "sales": {
      "weekly": [
        107,
        171
      ],
      "seasonal": [
        85,
        107
      ],
      "historical": [
        53,
        85
      ]
    },
    "aliases": [
      "ats"
    ]
  },
  {
    "id": "beamng",
    "title": "BeamNG.drive",
    "genre": "Simulator / Driving",
    "basePrice": 515,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        412,
        463
      ],
      "seasonal": [
        386,
        412
      ],
      "historical": [
        349,
        412
      ]
    },
    "aliases": [
      "бімка",
      "бімнг"
    ]
  },
  {
    "id": "snowrunner",
    "title": "SnowRunner",
    "genre": "Simulator / Driving",
    "basePrice": 699,
    "dlcAddon": 450,
    "sales": {
      "weekly": [
        349,
        419
      ],
      "seasonal": [
        279,
        349
      ],
      "historical": [
        244,
        314
      ]
    },
    "aliases": [
      "сноураннер"
    ]
  },
  {
    "id": "forza-h5",
    "title": "Forza Horizon 5",
    "genre": "Racing / Open World",
    "basePrice": 1199,
    "dlcAddon": 550,
    "sales": {
      "weekly": [
        599,
        719
      ],
      "seasonal": [
        479,
        599
      ],
      "historical": [
        419,
        539
      ]
    },
    "aliases": [
      "форза 5"
    ]
  },
  {
    "id": "nfs-unbound",
    "title": "Need for Speed Unbound",
    "genre": "Racing",
    "basePrice": 1699,
    "dlcAddon": 250,
    "sales": {
      "weekly": [
        254,
        424
      ],
      "seasonal": [
        169,
        254
      ],
      "historical": [
        118,
        169
      ]
    },
    "aliases": [
      "нфс анбаунд",
      "nfs"
    ]
  },
  {
    "id": "nfs-heat",
    "title": "Need for Speed Heat",
    "genre": "Racing",
    "basePrice": 1699,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        169,
        339
      ],
      "seasonal": [
        118,
        169
      ],
      "historical": [
        84,
        118
      ]
    },
    "aliases": [
      "нфс хіт"
    ]
  },
  {
    "id": "assetto-corsa",
    "title": "Assetto Corsa",
    "genre": "Racing / Sim",
    "basePrice": 415,
    "dlcAddon": 250,
    "sales": {
      "weekly": [
        83,
        124
      ],
      "seasonal": [
        62,
        83
      ],
      "historical": [
        41,
        62
      ]
    },
    "aliases": [
      "асетто корса"
    ]
  },
  {
    "id": "dirt-rally-2",
    "title": "DiRT Rally 2.0",
    "genre": "Racing / Sim",
    "basePrice": 415,
    "dlcAddon": 199,
    "sales": {
      "weekly": [
        103,
        145
      ],
      "seasonal": [
        83,
        103
      ],
      "historical": [
        62,
        83
      ]
    },
    "aliases": [
      "дірт ралі 2"
    ]
  },
  {
    "id": "farming-sim-25",
    "title": "Farming Simulator 25",
    "genre": "Simulator",
    "basePrice": 1099,
    "dlcAddon": 350,
    "sales": {
      "weekly": [
        879,
        989
      ],
      "seasonal": [
        769,
        879
      ],
      "historical": [
        659,
        769
      ]
    },
    "aliases": [
      "ферма 25"
    ]
  },
  {
    "id": "house-flipper-2",
    "title": "House Flipper 2",
    "genre": "Simulator",
    "basePrice": 740,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        518,
        592
      ],
      "seasonal": [
        444,
        518
      ],
      "historical": [
        370,
        444
      ]
    },
    "aliases": [
      "хаус фліппер 2"
    ]
  },
  {
    "id": "powerwash-sim",
    "title": "PowerWash Simulator",
    "genre": "Simulator / Co-op",
    "basePrice": 515,
    "dlcAddon": 199,
    "sales": {
      "weekly": [
        360,
        412
      ],
      "seasonal": [
        309,
        360
      ],
      "historical": [
        257,
        309
      ]
    },
    "aliases": [
      "павервош"
    ]
  },
  {
    "id": "supermarket-sim",
    "title": "Supermarket Simulator",
    "genre": "Simulator / Indie",
    "basePrice": 279,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        209,
        237
      ],
      "seasonal": [
        181,
        209
      ],
      "historical": [
        153,
        195
      ]
    },
    "aliases": [
      "супермаркет"
    ]
  },
  {
    "id": "schedule-1",
    "title": "Schedule I",
    "genre": "Simulator / Co-op",
    "basePrice": 415,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        352,
        394
      ],
      "seasonal": [
        311,
        352
      ],
      "historical": [
        290,
        332
      ]
    },
    "aliases": [
      "скеджул 1"
    ]
  },
  {
    "id": "teardown",
    "title": "Teardown",
    "genre": "Sandbox / Physics",
    "basePrice": 600,
    "dlcAddon": 249,
    "sales": {
      "weekly": [
        300,
        360
      ],
      "seasonal": [
        240,
        300
      ],
      "historical": [
        210,
        270
      ]
    },
    "aliases": [
      "тірдаун"
    ]
  },
  {
    "id": "people-playground",
    "title": "People Playground",
    "genre": "Sandbox / Physics",
    "basePrice": 225,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        45,
        78
      ],
      "seasonal": [
        22,
        45
      ],
      "historical": [
        20,
        34
      ]
    },
    "aliases": [
      "піпл плейграунд"
    ]
  },
  {
    "id": "planet-zoo",
    "title": "Planet Zoo",
    "genre": "Management / Sim",
    "basePrice": 899,
    "dlcAddon": 450,
    "sales": {
      "weekly": [
        269,
        359
      ],
      "seasonal": [
        224,
        269
      ],
      "historical": [
        179,
        224
      ]
    },
    "aliases": [
      "планет зу"
    ]
  },
  {
    "id": "jurassic-world-2",
    "title": "Jurassic World Evolution 2",
    "genre": "Management / Sim",
    "basePrice": 1125,
    "dlcAddon": 399,
    "sales": {
      "weekly": [
        225,
        337
      ],
      "seasonal": [
        168,
        225
      ],
      "historical": [
        112,
        168
      ]
    },
    "aliases": [
      "юрасік 2"
    ]
  },
  {
    "id": "tekken8",
    "title": "TEKKEN 8",
    "genre": "Fighting",
    "basePrice": 1699,
    "dlcAddon": 499,
    "sales": {
      "weekly": [
        934,
        1104
      ],
      "seasonal": [
        764,
        934
      ],
      "historical": [
        679,
        849
      ]
    },
    "aliases": [
      "теккен 8"
    ]
  },
  {
    "id": "sf6",
    "title": "Street Fighter 6",
    "genre": "Fighting",
    "basePrice": 1499,
    "dlcAddon": 499,
    "sales": {
      "weekly": [
        749,
        899
      ],
      "seasonal": [
        674,
        749
      ],
      "historical": [
        599,
        749
      ]
    },
    "aliases": [
      "стріт файтер 6"
    ]
  },
  {
    "id": "mk1",
    "title": "Mortal Kombat 1",
    "genre": "Fighting",
    "basePrice": 1499,
    "dlcAddon": 550,
    "sales": {
      "weekly": [
        599,
        749
      ],
      "seasonal": [
        449,
        599
      ],
      "historical": [
        374,
        499
      ]
    },
    "aliases": [
      "мк1",
      "мортал комбат 1"
    ]
  },
  {
    "id": "mk11",
    "title": "Mortal Kombat 11",
    "genre": "Fighting",
    "basePrice": 1199,
    "dlcAddon": 299,
    "sales": {
      "weekly": [
        179,
        299
      ],
      "seasonal": [
        119,
        179
      ],
      "historical": [
        89,
        149
      ]
    },
    "aliases": [
      "мк11",
      "мортал комбат 11"
    ]
  },
  {
    "id": "guilty-gear-strive",
    "title": "GUILTY GEAR -STRIVE-",
    "genre": "Fighting",
    "basePrice": 899,
    "dlcAddon": 350,
    "sales": {
      "weekly": [
        449,
        539
      ],
      "seasonal": [
        359,
        449
      ],
      "historical": [
        314,
        404
      ]
    },
    "aliases": [
      "гілті гір"
    ]
  },
  {
    "id": "eafc25",
    "title": "EA SPORTS FC 25",
    "genre": "Sports",
    "basePrice": 1699,
    "dlcAddon": 0,
    "sales": {
      "weekly": [
        679,
        849
      ],
      "seasonal": [
        424,
        594
      ],
      "historical": [
        254,
        424
      ]
    },
    "aliases": [
      "фіфа 25",
      "fc 25"
    ]
  }
]);
  window.LOOTRADAR_GAMES_DB = GAMES_DB;
})();
