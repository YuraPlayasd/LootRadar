/**
 * LootRadar — Локальна база даних ігор, видань, DLC та бандлів Steam (UAH)
 * Містить діапазони цін для 5 реальних розпродажів (Тижневий, Весняний, Літній, Осінній, Зимовий)
 * та явний прапорець падіння ціни за циклами (priceDecay) для кожного тайтлу.
 */
(function () {
  'use strict';
  const GAMES_DB = Object.freeze([
  {
    "id": "cyberpunk",
    "title": "Cyberpunk 2077",
    "kind": "game",
    "parentId": null,
    "editionLabel": "Standard",
    "genre": "RPG / Open World",
    "basePrice": 1199,
    "sales": {
      "weekly": [
        659,
        779
      ],
      "spring": [
        533,
        653
      ],
      "summer": [
        464,
        599
      ],
      "autumn": [
        511,
        635
      ],
      "winter": [
        452,
        569
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "cp2077",
      "кіберпанк"
    ]
  },
  {
    "id": "stalker2",
    "title": "S.T.A.L.K.E.R. 2: Heart of Chornobyl",
    "kind": "game",
    "parentId": null,
    "editionLabel": "Standard",
    "genre": "FPS / Survival",
    "basePrice": 1699,
    "sales": {
      "weekly": [
        1359,
        1529
      ],
      "spring": [
        1240,
        1470
      ],
      "summer": [
        1146,
        1444
      ],
      "autumn": [
        1220,
        1461
      ],
      "winter": [
        1112,
        1380
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 595
    },
    "aliases": [
      "сталкер 2",
      "stalker 2"
    ]
  },
  {
    "id": "baldursgate3",
    "title": "Baldur's Gate 3",
    "kind": "game",
    "parentId": null,
    "editionLabel": "Standard",
    "genre": "CRPG",
    "basePrice": 1499,
    "sales": {
      "weekly": [
        1274,
        1349
      ],
      "spring": [
        1169,
        1296
      ],
      "summer": [
        1105,
        1274
      ],
      "autumn": [
        1151,
        1289
      ],
      "winter": [
        1090,
        1236
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 675
    },
    "aliases": [
      "bg3",
      "балдурс гейт 3"
    ]
  },
  {
    "id": "hades",
    "title": "Hades II",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Roguelike",
    "basePrice": 799,
    "sales": {
      "weekly": [
        639,
        719
      ],
      "spring": [
        583,
        663
      ],
      "summer": [
        532,
        639
      ],
      "autumn": [
        573,
        655
      ],
      "winter": [
        510,
        619
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 320
    },
    "aliases": [
      "хейдес 2",
      "аїд 2"
    ]
  },
  {
    "id": "witcher3",
    "title": "The Witcher 3: Wild Hunt",
    "kind": "game",
    "parentId": null,
    "editionLabel": "Standard",
    "genre": "RPG / Open World",
    "basePrice": 799,
    "sales": {
      "weekly": [
        239,
        319
      ],
      "spring": [
        183,
        263
      ],
      "summer": [
        149,
        239
      ],
      "autumn": [
        173,
        255
      ],
      "winter": [
        141,
        219
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "відьмак 3",
      "tw3"
    ]
  },
  {
    "id": "eldenring",
    "title": "ELDEN RING",
    "kind": "game",
    "parentId": null,
    "editionLabel": "Standard",
    "genre": "Soulslike / Action",
    "basePrice": 1799,
    "sales": {
      "weekly": [
        1259,
        1439
      ],
      "spring": [
        1133,
        1313
      ],
      "summer": [
        1034,
        1259
      ],
      "autumn": [
        1111,
        1295
      ],
      "winter": [
        998,
        1214
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 720
    },
    "aliases": [
      "елден рінг"
    ]
  },
  {
    "id": "rdr2",
    "title": "Red Dead Redemption 2",
    "kind": "game",
    "parentId": null,
    "editionLabel": "Standard",
    "genre": "Open World / Action",
    "basePrice": 1499,
    "sales": {
      "weekly": [
        674,
        824
      ],
      "spring": [
        548,
        666
      ],
      "summer": [
        464,
        599
      ],
      "autumn": [
        526,
        644
      ],
      "winter": [
        440,
        573
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "рдр 2",
      "red dead 2"
    ]
  },
  {
    "id": "hollowknight",
    "title": "Hollow Knight",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Metroidvania",
    "basePrice": 379,
    "sales": {
      "weekly": [
        189,
        227
      ],
      "spring": [
        161,
        200
      ],
      "summer": [
        140,
        189
      ],
      "autumn": [
        156,
        197
      ],
      "winter": [
        133,
        179
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "холлоу найт"
    ]
  },
  {
    "id": "doometernal",
    "title": "DOOM Eternal",
    "kind": "game",
    "parentId": null,
    "editionLabel": "Standard",
    "genre": "FPS / Action",
    "basePrice": 999,
    "sales": {
      "weekly": [
        349,
        449
      ],
      "spring": [
        279,
        379
      ],
      "summer": [
        236,
        349
      ],
      "autumn": [
        267,
        369
      ],
      "winter": [
        226,
        324
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "дум етернал"
    ]
  },
  {
    "id": "hogwarts",
    "title": "Hogwarts Legacy",
    "kind": "game",
    "parentId": null,
    "editionLabel": "Standard",
    "genre": "RPG / Fantasy",
    "basePrice": 1599,
    "sales": {
      "weekly": [
        639,
        799
      ],
      "spring": [
        527,
        687
      ],
      "summer": [
        459,
        639
      ],
      "autumn": [
        508,
        671
      ],
      "winter": [
        443,
        599
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 288
    },
    "aliases": [
      "гогвартс",
      "гаррі поттер"
    ]
  },
  {
    "id": "portal2",
    "title": "Portal 2",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Puzzle / Co-op",
    "basePrice": 229,
    "sales": {
      "weekly": [
        45,
        69
      ],
      "spring": [
        30,
        52
      ],
      "summer": [
        23,
        45
      ],
      "autumn": [
        27,
        50
      ],
      "winter": [
        23,
        40
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "портал 2"
    ]
  },
  {
    "id": "skyrimse",
    "title": "The Elder Scrolls V: Skyrim Special Edition",
    "kind": "game",
    "parentId": null,
    "editionLabel": "Standard",
    "genre": "RPG / Open World",
    "basePrice": 899,
    "sales": {
      "weekly": [
        269,
        359
      ],
      "spring": [
        206,
        296
      ],
      "summer": [
        172,
        269
      ],
      "autumn": [
        195,
        287
      ],
      "winter": [
        166,
        246
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "скайрім"
    ]
  },
  {
    "id": "fallout4",
    "title": "Fallout 4",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "RPG / Open World",
    "basePrice": 549,
    "sales": {
      "weekly": [
        192,
        247
      ],
      "spring": [
        154,
        208
      ],
      "summer": [
        130,
        192
      ],
      "autumn": [
        147,
        203
      ],
      "winter": [
        124,
        178
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "фолаут 4"
    ]
  },
  {
    "id": "falloutnv",
    "title": "Fallout: New Vegas",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "RPG",
    "basePrice": 279,
    "sales": {
      "weekly": [
        84,
        112
      ],
      "spring": [
        64,
        92
      ],
      "summer": [
        52,
        84
      ],
      "autumn": [
        61,
        90
      ],
      "winter": [
        49,
        77
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "фолаут нью вегас"
    ]
  },
  {
    "id": "starfield",
    "title": "Starfield",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "RPG / Sci-Fi",
    "basePrice": 1699,
    "sales": {
      "weekly": [
        1189,
        1359
      ],
      "spring": [
        1010,
        1204
      ],
      "summer": [
        913,
        1138
      ],
      "autumn": [
        980,
        1182
      ],
      "winter": [
        896,
        1087
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 425
    },
    "aliases": [
      "старфілд"
    ]
  },
  {
    "id": "mass-effect-le",
    "title": "Mass Effect Legendary Edition",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "RPG / Sci-Fi",
    "basePrice": 1499,
    "sales": {
      "weekly": [
        299,
        449
      ],
      "spring": [
        215,
        344
      ],
      "summer": [
        172,
        299
      ],
      "autumn": [
        201,
        329
      ],
      "winter": [
        166,
        269
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "мас ефект"
    ]
  },
  {
    "id": "divinity-os2",
    "title": "Divinity: Original Sin 2",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "CRPG",
    "basePrice": 749,
    "sales": {
      "weekly": [
        299,
        374
      ],
      "spring": [
        246,
        322
      ],
      "summer": [
        215,
        299
      ],
      "autumn": [
        238,
        314
      ],
      "winter": [
        207,
        280
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "дивініті 2",
      "dos2"
    ]
  },
  {
    "id": "disco-elysium",
    "title": "Disco Elysium - The Final Cut",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "CRPG / Story",
    "basePrice": 479,
    "sales": {
      "weekly": [
        143,
        191
      ],
      "spring": [
        126,
        157
      ],
      "summer": [
        101,
        143
      ],
      "autumn": [
        123,
        153
      ],
      "winter": [
        87,
        137
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "діско елізіум"
    ]
  },
  {
    "id": "kingdom-come",
    "title": "Kingdom Come: Deliverance",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "RPG / Historical",
    "basePrice": 699,
    "sales": {
      "weekly": [
        175,
        245
      ],
      "spring": [
        126,
        196
      ],
      "summer": [
        96,
        175
      ],
      "autumn": [
        118,
        189
      ],
      "winter": [
        89,
        158
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "kcd",
      "кінгдом кам"
    ]
  },
  {
    "id": "kingdom-come-2",
    "title": "Kingdom Come: Deliverance II",
    "kind": "game",
    "parentId": null,
    "editionLabel": "Standard",
    "genre": "RPG / Historical",
    "basePrice": 1599,
    "sales": {
      "weekly": [
        1279,
        1439
      ],
      "spring": [
        1167,
        1327
      ],
      "summer": [
        1079,
        1279
      ],
      "autumn": [
        1148,
        1311
      ],
      "winter": [
        1047,
        1239
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 480
    },
    "aliases": [
      "kcd2",
      "кінгдом кам 2"
    ]
  },
  {
    "id": "persona5r",
    "title": "Persona 5 Royal",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "JRPG",
    "basePrice": 1599,
    "sales": {
      "weekly": [
        799,
        959
      ],
      "spring": [
        687,
        847
      ],
      "summer": [
        619,
        799
      ],
      "autumn": [
        668,
        831
      ],
      "winter": [
        603,
        759
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "персона 5"
    ]
  },
  {
    "id": "persona3r",
    "title": "Persona 3 Reload",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "JRPG",
    "basePrice": 1899,
    "sales": {
      "weekly": [
        1139,
        1329
      ],
      "spring": [
        1006,
        1196
      ],
      "summer": [
        902,
        1139
      ],
      "autumn": [
        983,
        1177
      ],
      "winter": [
        864,
        1092
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 570
    },
    "aliases": [
      "персона 3"
    ]
  },
  {
    "id": "metaphor",
    "title": "Metaphor: ReFantazio",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "JRPG",
    "basePrice": 1999,
    "sales": {
      "weekly": [
        1499,
        1699
      ],
      "spring": [
        1359,
        1559
      ],
      "summer": [
        1249,
        1499
      ],
      "autumn": [
        1335,
        1539
      ],
      "winter": [
        1209,
        1449
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 700
    },
    "aliases": [
      "метафор"
    ]
  },
  {
    "id": "ff7-remake",
    "title": "FINAL FANTASY VII REMAKE INTERGRADE",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "JRPG / Action",
    "basePrice": 1699,
    "sales": {
      "weekly": [
        1019,
        1189
      ],
      "spring": [
        900,
        1070
      ],
      "summer": [
        806,
        1019
      ],
      "autumn": [
        880,
        1053
      ],
      "winter": [
        772,
        976
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "ff7",
      "фінал фентезі 7"
    ]
  },
  {
    "id": "yakuza-lad",
    "title": "Yakuza: Like a Dragon",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "JRPG",
    "basePrice": 999,
    "sales": {
      "weekly": [
        299,
        399
      ],
      "spring": [
        229,
        329
      ],
      "summer": [
        186,
        299
      ],
      "autumn": [
        217,
        319
      ],
      "winter": [
        176,
        274
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "якудза"
    ]
  },
  {
    "id": "dragons-dogma-2",
    "title": "Dragon's Dogma 2",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action RPG",
    "basePrice": 1799,
    "sales": {
      "weekly": [
        1079,
        1259
      ],
      "spring": [
        953,
        1133
      ],
      "summer": [
        854,
        1079
      ],
      "autumn": [
        931,
        1115
      ],
      "winter": [
        818,
        1034
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 450
    },
    "aliases": [
      "dd2"
    ]
  },
  {
    "id": "nier-automata",
    "title": "NieR:Automata",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action RPG",
    "basePrice": 999,
    "sales": {
      "weekly": [
        449,
        549
      ],
      "spring": [
        414,
        479
      ],
      "summer": [
        386,
        449
      ],
      "autumn": [
        408,
        469
      ],
      "winter": [
        376,
        436
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "ніер автомата"
    ]
  },
  {
    "id": "monster-hunter-world",
    "title": "Monster Hunter: World",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action RPG / Co-op",
    "basePrice": 799,
    "sales": {
      "weekly": [
        299,
        399
      ],
      "spring": [
        264,
        329
      ],
      "summer": [
        236,
        299
      ],
      "autumn": [
        258,
        319
      ],
      "winter": [
        226,
        286
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "mhw",
      "монстер хантер"
    ]
  },
  {
    "id": "monster-hunter-rise",
    "title": "Monster Hunter Rise",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action RPG / Co-op",
    "basePrice": 999,
    "sales": {
      "weekly": [
        349,
        449
      ],
      "spring": [
        279,
        379
      ],
      "summer": [
        236,
        349
      ],
      "autumn": [
        267,
        369
      ],
      "winter": [
        226,
        324
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "mhr"
    ]
  },
  {
    "id": "diablo4",
    "title": "Diablo IV",
    "kind": "game",
    "parentId": null,
    "editionLabel": "Standard",
    "genre": "Action RPG",
    "basePrice": 1799,
    "sales": {
      "weekly": [
        1079,
        1259
      ],
      "spring": [
        953,
        1133
      ],
      "summer": [
        874,
        1079
      ],
      "autumn": [
        931,
        1115
      ],
      "winter": [
        854,
        1034
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 540
    },
    "aliases": [
      "діабло 4"
    ]
  },
  {
    "id": "last-epoch",
    "title": "Last Epoch",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action RPG",
    "basePrice": 700,
    "sales": {
      "weekly": [
        560,
        630
      ],
      "spring": [
        511,
        581
      ],
      "summer": [
        472,
        560
      ],
      "autumn": [
        503,
        574
      ],
      "winter": [
        458,
        542
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 280
    },
    "aliases": [
      "ласт епох"
    ]
  },
  {
    "id": "grim-dawn",
    "title": "Grim Dawn",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action RPG",
    "basePrice": 415,
    "sales": {
      "weekly": [
        145,
        207
      ],
      "spring": [
        102,
        164
      ],
      "summer": [
        78,
        145
      ],
      "autumn": [
        94,
        157
      ],
      "winter": [
        74,
        130
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "грім дон"
    ]
  },
  {
    "id": "rogue-trader",
    "title": "Warhammer 40,000: Rogue Trader",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "CRPG",
    "basePrice": 999,
    "sales": {
      "weekly": [
        649,
        749
      ],
      "spring": [
        579,
        679
      ],
      "summer": [
        524,
        649
      ],
      "autumn": [
        567,
        669
      ],
      "winter": [
        504,
        624
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 250
    },
    "aliases": [
      "роуг трейдер"
    ]
  },
  {
    "id": "mount-blade-2",
    "title": "Mount & Blade II: Bannerlord",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "RPG / Strategy",
    "basePrice": 1199,
    "sales": {
      "weekly": [
        719,
        839
      ],
      "spring": [
        635,
        755
      ],
      "summer": [
        569,
        719
      ],
      "autumn": [
        621,
        743
      ],
      "winter": [
        545,
        689
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "баннерлорд"
    ]
  },
  {
    "id": "kenshi",
    "title": "Kenshi",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "RPG / Sandbox",
    "basePrice": 600,
    "sales": {
      "weekly": [
        300,
        390
      ],
      "spring": [
        258,
        327
      ],
      "summer": [
        225,
        300
      ],
      "autumn": [
        251,
        318
      ],
      "winter": [
        213,
        285
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "кенші"
    ]
  },
  {
    "id": "sekiro",
    "title": "Sekiro: Shadows Die Twice",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Soulslike / Action",
    "basePrice": 1599,
    "sales": {
      "weekly": [
        879,
        1039
      ],
      "spring": [
        823,
        927
      ],
      "summer": [
        779,
        879
      ],
      "autumn": [
        813,
        911
      ],
      "winter": [
        763,
        859
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "секіро"
    ]
  },
  {
    "id": "dark-souls-3",
    "title": "DARK SOULS III",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Soulslike / Action",
    "basePrice": 1499,
    "sales": {
      "weekly": [
        824,
        974
      ],
      "spring": [
        772,
        869
      ],
      "summer": [
        712,
        824
      ],
      "autumn": [
        762,
        854
      ],
      "winter": [
        682,
        805
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "ds3",
      "дарк соулс 3"
    ]
  },
  {
    "id": "dark-souls-r",
    "title": "DARK SOULS: REMASTERED",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Soulslike / Action",
    "basePrice": 1099,
    "sales": {
      "weekly": [
        604,
        714
      ],
      "spring": [
        566,
        637
      ],
      "summer": [
        522,
        604
      ],
      "autumn": [
        559,
        626
      ],
      "winter": [
        500,
        590
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "ds1",
      "дарк соулс"
    ]
  },
  {
    "id": "lies-of-p",
    "title": "Lies of P",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Soulslike / Action",
    "basePrice": 1499,
    "sales": {
      "weekly": [
        974,
        1124
      ],
      "spring": [
        869,
        1019
      ],
      "summer": [
        805,
        974
      ],
      "autumn": [
        851,
        1004
      ],
      "winter": [
        790,
        936
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 525
    },
    "aliases": [
      "лайз оф пі"
    ]
  },
  {
    "id": "armored-core-6",
    "title": "ARMORED CORE VI FIRES OF RUBICON",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Mecha",
    "basePrice": 1799,
    "sales": {
      "weekly": [
        1259,
        1439
      ],
      "spring": [
        1133,
        1313
      ],
      "summer": [
        1034,
        1259
      ],
      "autumn": [
        1111,
        1295
      ],
      "winter": [
        998,
        1214
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 630
    },
    "aliases": [
      "ac6"
    ]
  },
  {
    "id": "black-myth-wukong",
    "title": "Black Myth: Wukong",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action RPG",
    "basePrice": 1599,
    "sales": {
      "weekly": [
        1359,
        1499
      ],
      "spring": [
        1247,
        1401
      ],
      "summer": [
        1159,
        1359
      ],
      "autumn": [
        1228,
        1387
      ],
      "winter": [
        1127,
        1319
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 720
    },
    "aliases": [
      "вуконг",
      "wukong"
    ]
  },
  {
    "id": "remnant2",
    "title": "Remnant II",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Co-op",
    "basePrice": 1199,
    "sales": {
      "weekly": [
        659,
        779
      ],
      "spring": [
        575,
        695
      ],
      "summer": [
        524,
        659
      ],
      "autumn": [
        561,
        683
      ],
      "winter": [
        512,
        629
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 300
    },
    "aliases": [
      "ремнант 2"
    ]
  },
  {
    "id": "nioh2",
    "title": "Nioh 2 - The Complete Edition",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Soulslike / Action",
    "basePrice": 1199,
    "sales": {
      "weekly": [
        599,
        719
      ],
      "spring": [
        515,
        635
      ],
      "summer": [
        459,
        599
      ],
      "autumn": [
        501,
        623
      ],
      "winter": [
        443,
        569
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "ніо 2"
    ]
  },
  {
    "id": "star-wars-jedi-fo",
    "title": "STAR WARS Jedi: Fallen Order",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Adventure",
    "basePrice": 1199,
    "sales": {
      "weekly": [
        239,
        359
      ],
      "spring": [
        176,
        275
      ],
      "summer": [
        142,
        239
      ],
      "autumn": [
        165,
        263
      ],
      "winter": [
        136,
        216
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "джедай"
    ]
  },
  {
    "id": "star-wars-jedi-s",
    "title": "STAR WARS Jedi: Survivor",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Adventure",
    "basePrice": 1699,
    "sales": {
      "weekly": [
        679,
        849
      ],
      "spring": [
        500,
        670
      ],
      "summer": [
        403,
        594
      ],
      "autumn": [
        470,
        645
      ],
      "winter": [
        386,
        552
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 255
    },
    "aliases": [
      "джедай сурвайвор"
    ]
  },
  {
    "id": "lords-of-fallen",
    "title": "Lords of the Fallen",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Soulslike / Action",
    "basePrice": 1499,
    "sales": {
      "weekly": [
        749,
        899
      ],
      "spring": [
        592,
        742
      ],
      "summer": [
        505,
        674
      ],
      "autumn": [
        564,
        719
      ],
      "winter": [
        490,
        636
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 300
    },
    "aliases": [
      "лордс оф зе фолен"
    ]
  },
  {
    "id": "god-of-war",
    "title": "God of War",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Adventure",
    "basePrice": 1199,
    "sales": {
      "weekly": [
        599,
        719
      ],
      "spring": [
        515,
        635
      ],
      "summer": [
        459,
        599
      ],
      "autumn": [
        501,
        623
      ],
      "winter": [
        443,
        569
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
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
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Adventure",
    "basePrice": 1699,
    "sales": {
      "weekly": [
        1359,
        1529
      ],
      "spring": [
        1240,
        1410
      ],
      "summer": [
        1146,
        1359
      ],
      "autumn": [
        1220,
        1393
      ],
      "winter": [
        1112,
        1316
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 595
    },
    "aliases": [
      "рагнарок"
    ]
  },
  {
    "id": "spiderman-r",
    "title": "Marvel's Spider-Man Remastered",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Open World",
    "basePrice": 1699,
    "sales": {
      "weekly": [
        1019,
        1189
      ],
      "spring": [
        900,
        1070
      ],
      "summer": [
        806,
        1019
      ],
      "autumn": [
        880,
        1053
      ],
      "winter": [
        772,
        976
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "людина павук",
      "spider-man"
    ]
  },
  {
    "id": "spiderman-mm",
    "title": "Marvel's Spider-Man: Miles Morales",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Open World",
    "basePrice": 1499,
    "sales": {
      "weekly": [
        899,
        1049
      ],
      "spring": [
        794,
        944
      ],
      "summer": [
        712,
        899
      ],
      "autumn": [
        776,
        929
      ],
      "winter": [
        682,
        862
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "майлз моралес"
    ]
  },
  {
    "id": "ghost-of-tsushima",
    "title": "Ghost of Tsushima DIRECTOR'S CUT",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Open World",
    "basePrice": 1699,
    "sales": {
      "weekly": [
        1274,
        1444
      ],
      "spring": [
        1155,
        1325
      ],
      "summer": [
        1062,
        1274
      ],
      "autumn": [
        1135,
        1308
      ],
      "winter": [
        1028,
        1232
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 595
    },
    "aliases": [
      "цусіма",
      "привид цусіми"
    ]
  },
  {
    "id": "tlou1",
    "title": "The Last of Us Part I",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Story",
    "basePrice": 1699,
    "sales": {
      "weekly": [
        1019,
        1189
      ],
      "spring": [
        900,
        1070
      ],
      "summer": [
        806,
        1019
      ],
      "autumn": [
        880,
        1053
      ],
      "winter": [
        772,
        976
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 510
    },
    "aliases": [
      "tlou",
      "останні з нас"
    ]
  },
  {
    "id": "horizon-zd",
    "title": "Horizon Zero Dawn Remastered",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Open World",
    "basePrice": 1499,
    "sales": {
      "weekly": [
        974,
        1199
      ],
      "spring": [
        816,
        1042
      ],
      "summer": [
        712,
        974
      ],
      "autumn": [
        790,
        1019
      ],
      "winter": [
        682,
        918
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 450
    },
    "aliases": [
      "хорайзон"
    ]
  },
  {
    "id": "horizon-fw",
    "title": "Horizon Forbidden West Complete Edition",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Open World",
    "basePrice": 1699,
    "sales": {
      "weekly": [
        1189,
        1359
      ],
      "spring": [
        1070,
        1240
      ],
      "summer": [
        976,
        1189
      ],
      "autumn": [
        1050,
        1223
      ],
      "winter": [
        942,
        1146
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 595
    },
    "aliases": [
      "хорайзон 2"
    ]
  },
  {
    "id": "days-gone",
    "title": "Days Gone",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Survival",
    "basePrice": 1199,
    "sales": {
      "weekly": [
        359,
        479
      ],
      "spring": [
        317,
        395
      ],
      "summer": [
        284,
        359
      ],
      "autumn": [
        310,
        383
      ],
      "winter": [
        272,
        344
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "дейз гон"
    ]
  },
  {
    "id": "uncharted-lot",
    "title": "UNCHARTED: Legacy of Thieves Collection",
    "kind": "bundle",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Adventure",
    "basePrice": 1499,
    "sales": {
      "weekly": [
        749,
        899
      ],
      "spring": [
        644,
        794
      ],
      "summer": [
        574,
        749
      ],
      "autumn": [
        626,
        779
      ],
      "winter": [
        554,
        712
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "анчартед"
    ]
  },
  {
    "id": "death-stranding",
    "title": "DEATH STRANDING DIRECTOR'S CUT",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Story",
    "basePrice": 1199,
    "sales": {
      "weekly": [
        599,
        719
      ],
      "spring": [
        515,
        635
      ],
      "summer": [
        449,
        599
      ],
      "autumn": [
        501,
        623
      ],
      "winter": [
        425,
        569
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "дес стрендінг"
    ]
  },
  {
    "id": "detroit-bh",
    "title": "Detroit: Become Human",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Story / Adventure",
    "basePrice": 999,
    "sales": {
      "weekly": [
        399,
        499
      ],
      "spring": [
        329,
        429
      ],
      "summer": [
        274,
        399
      ],
      "autumn": [
        317,
        419
      ],
      "winter": [
        254,
        374
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "детройт"
    ]
  },
  {
    "id": "plague-tale-req",
    "title": "A Plague Tale: Requiem",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Story",
    "basePrice": 1099,
    "sales": {
      "weekly": [
        494,
        604
      ],
      "spring": [
        417,
        527
      ],
      "summer": [
        370,
        494
      ],
      "autumn": [
        404,
        516
      ],
      "winter": [
        359,
        466
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "плейг тейл 2"
    ]
  },
  {
    "id": "control-ue",
    "title": "Control Ultimate Edition",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Sci-Fi",
    "basePrice": 679,
    "sales": {
      "weekly": [
        169,
        237
      ],
      "spring": [
        145,
        189
      ],
      "summer": [
        126,
        169
      ],
      "autumn": [
        141,
        183
      ],
      "winter": [
        120,
        160
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "контрол"
    ]
  },
  {
    "id": "batman-ak",
    "title": "Batman: Arkham Knight",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Open World",
    "basePrice": 415,
    "sales": {
      "weekly": [
        83,
        124
      ],
      "spring": [
        68,
        95
      ],
      "summer": [
        57,
        83
      ],
      "autumn": [
        66,
        91
      ],
      "winter": [
        53,
        78
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "бетмен"
    ]
  },
  {
    "id": "shadow-of-war",
    "title": "Middle-earth: Shadow of War",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Open World",
    "basePrice": 699,
    "sales": {
      "weekly": [
        104,
        174
      ],
      "spring": [
        80,
        125
      ],
      "summer": [
        64,
        104
      ],
      "autumn": [
        75,
        118
      ],
      "winter": [
        60,
        95
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "тіні війни"
    ]
  },
  {
    "id": "sleeping-dogs",
    "title": "Sleeping Dogs: Definitive Edition",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Open World",
    "basePrice": 349,
    "sales": {
      "weekly": [
        52,
        87
      ],
      "spring": [
        45,
        62
      ],
      "summer": [
        40,
        52
      ],
      "autumn": [
        44,
        59
      ],
      "winter": [
        39,
        50
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "сліпінг догс"
    ]
  },
  {
    "id": "gta5",
    "title": "Grand Theft Auto V",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Open World",
    "basePrice": 629,
    "sales": {
      "weekly": [
        314,
        377
      ],
      "spring": [
        270,
        333
      ],
      "summer": [
        238,
        314
      ],
      "autumn": [
        262,
        327
      ],
      "winter": [
        228,
        298
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "гта 5",
      "gta v"
    ]
  },
  {
    "id": "mafia-de",
    "title": "Mafia: Definitive Edition",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Story",
    "basePrice": 799,
    "sales": {
      "weekly": [
        199,
        279
      ],
      "spring": [
        171,
        223
      ],
      "summer": [
        149,
        199
      ],
      "autumn": [
        166,
        215
      ],
      "winter": [
        141,
        189
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "мафія"
    ]
  },
  {
    "id": "hitman-woa",
    "title": "HITMAN World of Assassination",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Stealth / Action",
    "basePrice": 1299,
    "sales": {
      "weekly": [
        519,
        649
      ],
      "spring": [
        428,
        558
      ],
      "summer": [
        366,
        519
      ],
      "autumn": [
        412,
        545
      ],
      "winter": [
        348,
        486
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "хітмен"
    ]
  },
  {
    "id": "mgsv",
    "title": "METAL GEAR SOLID V: THE PHANTOM PAIN",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Stealth / Action",
    "basePrice": 549,
    "sales": {
      "weekly": [
        164,
        219
      ],
      "spring": [
        145,
        180
      ],
      "summer": [
        130,
        164
      ],
      "autumn": [
        142,
        175
      ],
      "winter": [
        124,
        157
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "mgs5",
      "метал гір"
    ]
  },
  {
    "id": "dmc5",
    "title": "Devil May Cry 5",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Hack & Slash",
    "basePrice": 799,
    "sales": {
      "weekly": [
        263,
        349
      ],
      "spring": [
        218,
        289
      ],
      "summer": [
        189,
        263
      ],
      "autumn": [
        211,
        280
      ],
      "winter": [
        181,
        247
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "dmc5",
      "девіл мей край 5"
    ]
  },
  {
    "id": "ac-odyssey",
    "title": "Assassin's Creed Odyssey",
    "kind": "game",
    "parentId": null,
    "editionLabel": "Standard",
    "genre": "Action RPG / Open World",
    "basePrice": 915,
    "sales": {
      "weekly": [
        183,
        274
      ],
      "spring": [
        151,
        210
      ],
      "summer": [
        126,
        183
      ],
      "autumn": [
        145,
        201
      ],
      "winter": [
        116,
        172
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "асасін одіссея"
    ]
  },
  {
    "id": "ac-valhalla",
    "title": "Assassin's Creed Valhalla",
    "kind": "game",
    "parentId": null,
    "editionLabel": "Standard",
    "genre": "Action RPG / Open World",
    "basePrice": 915,
    "sales": {
      "weekly": [
        228,
        320
      ],
      "spring": [
        196,
        256
      ],
      "summer": [
        172,
        228
      ],
      "autumn": [
        191,
        246
      ],
      "winter": [
        162,
        217
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "асасін вальгалла"
    ]
  },
  {
    "id": "ac-mirage",
    "title": "Assassin's Creed Mirage",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Stealth / Action",
    "basePrice": 915,
    "sales": {
      "weekly": [
        457,
        549
      ],
      "spring": [
        393,
        485
      ],
      "summer": [
        343,
        457
      ],
      "autumn": [
        382,
        475
      ],
      "winter": [
        325,
        434
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 183
    },
    "aliases": [
      "асасін міраж"
    ]
  },
  {
    "id": "far-cry-5",
    "title": "Far Cry 5",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "FPS / Open World",
    "basePrice": 915,
    "sales": {
      "weekly": [
        183,
        274
      ],
      "spring": [
        151,
        210
      ],
      "summer": [
        126,
        183
      ],
      "autumn": [
        145,
        201
      ],
      "winter": [
        116,
        172
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "фар край 5"
    ]
  },
  {
    "id": "far-cry-6",
    "title": "Far Cry 6",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "FPS / Open World",
    "basePrice": 915,
    "sales": {
      "weekly": [
        228,
        320
      ],
      "spring": [
        196,
        256
      ],
      "summer": [
        172,
        228
      ],
      "autumn": [
        191,
        246
      ],
      "winter": [
        162,
        217
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "фар край 6"
    ]
  },
  {
    "id": "watch-dogs-2",
    "title": "Watch Dogs 2",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Open World",
    "basePrice": 765,
    "sales": {
      "weekly": [
        153,
        229
      ],
      "spring": [
        126,
        176
      ],
      "summer": [
        104,
        153
      ],
      "autumn": [
        121,
        168
      ],
      "winter": [
        97,
        143
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "вотч догс 2"
    ]
  },
  {
    "id": "tomb-raider-s",
    "title": "Shadow of the Tomb Raider",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Adventure",
    "basePrice": 799,
    "sales": {
      "weekly": [
        199,
        279
      ],
      "spring": [
        171,
        223
      ],
      "summer": [
        149,
        199
      ],
      "autumn": [
        166,
        215
      ],
      "winter": [
        141,
        189
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "лара крофт"
    ]
  },
  {
    "id": "mad-max",
    "title": "Mad Max",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Open World",
    "basePrice": 415,
    "sales": {
      "weekly": [
        83,
        124
      ],
      "spring": [
        68,
        95
      ],
      "summer": [
        57,
        83
      ],
      "autumn": [
        66,
        91
      ],
      "winter": [
        53,
        78
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "божевільний макс"
    ]
  },
  {
    "id": "just-cause-3",
    "title": "Just Cause 3",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Sandbox",
    "basePrice": 349,
    "sales": {
      "weekly": [
        52,
        87
      ],
      "spring": [
        45,
        62
      ],
      "summer": [
        40,
        52
      ],
      "autumn": [
        44,
        59
      ],
      "winter": [
        38,
        50
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "джаст коз 3"
    ]
  },
  {
    "id": "guardians-galaxy",
    "title": "Marvel's Guardians of the Galaxy",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Story",
    "basePrice": 1199,
    "sales": {
      "weekly": [
        299,
        419
      ],
      "spring": [
        257,
        335
      ],
      "summer": [
        224,
        299
      ],
      "autumn": [
        250,
        323
      ],
      "winter": [
        212,
        284
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "вартові галактики"
    ]
  },
  {
    "id": "yakuza0",
    "title": "Yakuza 0",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Story",
    "basePrice": 499,
    "sales": {
      "weekly": [
        149,
        224
      ],
      "spring": [
        132,
        189
      ],
      "summer": [
        118,
        174
      ],
      "autumn": [
        128,
        184
      ],
      "winter": [
        113,
        162
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "якудза 0"
    ]
  },
  {
    "id": "space-marine-2",
    "title": "Warhammer 40,000: Space Marine 2",
    "kind": "game",
    "parentId": null,
    "editionLabel": "Standard",
    "genre": "Action / Co-op",
    "basePrice": 1499,
    "sales": {
      "weekly": [
        1124,
        1274
      ],
      "spring": [
        1019,
        1169
      ],
      "summer": [
        936,
        1124
      ],
      "autumn": [
        1001,
        1154
      ],
      "winter": [
        906,
        1086
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 450
    },
    "aliases": [
      "спейс марін 2"
    ]
  },
  {
    "id": "metro-exodus",
    "title": "Metro Exodus",
    "kind": "game",
    "parentId": null,
    "editionLabel": "Standard",
    "genre": "FPS / Survival",
    "basePrice": 679,
    "sales": {
      "weekly": [
        169,
        237
      ],
      "spring": [
        121,
        189
      ],
      "summer": [
        92,
        169
      ],
      "autumn": [
        113,
        183
      ],
      "winter": [
        86,
        152
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "метро ексодус",
      "метро"
    ]
  },
  {
    "id": "metro-2033-redux",
    "title": "Metro 2033 Redux",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "FPS / Survival",
    "basePrice": 379,
    "sales": {
      "weekly": [
        75,
        113
      ],
      "spring": [
        49,
        86
      ],
      "summer": [
        36,
        75
      ],
      "autumn": [
        45,
        83
      ],
      "winter": [
        34,
        66
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "метро 2033"
    ]
  },
  {
    "id": "metro-ll-redux",
    "title": "Metro: Last Light Redux",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "FPS / Survival",
    "basePrice": 379,
    "sales": {
      "weekly": [
        75,
        113
      ],
      "spring": [
        49,
        86
      ],
      "summer": [
        36,
        75
      ],
      "autumn": [
        45,
        83
      ],
      "winter": [
        34,
        66
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "метро ласт лайт"
    ]
  },
  {
    "id": "stalker-soc",
    "title": "S.T.A.L.K.E.R.: Shadow of Chernobyl",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "FPS / Survival",
    "basePrice": 279,
    "sales": {
      "weekly": [
        84,
        112
      ],
      "spring": [
        74,
        92
      ],
      "summer": [
        64,
        84
      ],
      "autumn": [
        72,
        90
      ],
      "winter": [
        60,
        80
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "сталкер тінь чорнобиля"
    ]
  },
  {
    "id": "stalker-cop",
    "title": "S.T.A.L.K.E.R.: Call of Pripyat",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "FPS / Survival",
    "basePrice": 279,
    "sales": {
      "weekly": [
        84,
        112
      ],
      "spring": [
        74,
        92
      ],
      "summer": [
        64,
        84
      ],
      "autumn": [
        72,
        90
      ],
      "winter": [
        60,
        80
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "сталкер поклик припяті"
    ]
  },
  {
    "id": "doom-2016",
    "title": "DOOM (2016)",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "FPS / Action",
    "basePrice": 549,
    "sales": {
      "weekly": [
        137,
        192
      ],
      "spring": [
        117,
        154
      ],
      "summer": [
        102,
        137
      ],
      "autumn": [
        114,
        148
      ],
      "winter": [
        97,
        130
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "дум 2016"
    ]
  },
  {
    "id": "titanfall2",
    "title": "Titanfall 2",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "FPS / Sci-Fi",
    "basePrice": 799,
    "sales": {
      "weekly": [
        119,
        199
      ],
      "spring": [
        91,
        143
      ],
      "summer": [
        75,
        119
      ],
      "autumn": [
        86,
        135
      ],
      "winter": [
        72,
        109
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "тітанфол 2"
    ]
  },
  {
    "id": "bioshock-col",
    "title": "BioShock: The Collection",
    "kind": "bundle",
    "parentId": null,
    "editionLabel": null,
    "genre": "FPS / Story",
    "basePrice": 999,
    "sales": {
      "weekly": [
        199,
        299
      ],
      "spring": [
        164,
        229
      ],
      "summer": [
        142,
        199
      ],
      "autumn": [
        158,
        219
      ],
      "winter": [
        136,
        186
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "біошок"
    ]
  },
  {
    "id": "borderlands3",
    "title": "Borderlands 3",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "FPS / Co-op",
    "basePrice": 1199,
    "sales": {
      "weekly": [
        179,
        299
      ],
      "spring": [
        137,
        215
      ],
      "summer": [
        112,
        179
      ],
      "autumn": [
        130,
        203
      ],
      "winter": [
        106,
        164
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "бордерлендс 3"
    ]
  },
  {
    "id": "dishonored2",
    "title": "Dishonored 2",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Stealth / FPS",
    "basePrice": 699,
    "sales": {
      "weekly": [
        139,
        209
      ],
      "spring": [
        114,
        160
      ],
      "summer": [
        95,
        139
      ],
      "autumn": [
        110,
        153
      ],
      "winter": [
        88,
        130
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "дізонорд 2"
    ]
  },
  {
    "id": "prey-2017",
    "title": "Prey",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Immersive Sim / FPS",
    "basePrice": 699,
    "sales": {
      "weekly": [
        139,
        209
      ],
      "spring": [
        114,
        160
      ],
      "summer": [
        95,
        139
      ],
      "autumn": [
        110,
        153
      ],
      "winter": [
        88,
        130
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "прей"
    ]
  },
  {
    "id": "wolfenstein2",
    "title": "Wolfenstein II: The New Colossus",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "FPS / Action",
    "basePrice": 799,
    "sales": {
      "weekly": [
        159,
        239
      ],
      "spring": [
        131,
        183
      ],
      "summer": [
        114,
        159
      ],
      "autumn": [
        126,
        175
      ],
      "winter": [
        110,
        149
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "вульфенштейн 2"
    ]
  },
  {
    "id": "hl-alyx",
    "title": "Half-Life: Alyx",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "VR / FPS",
    "basePrice": 1125,
    "sales": {
      "weekly": [
        450,
        562
      ],
      "spring": [
        402,
        484
      ],
      "summer": [
        371,
        450
      ],
      "autumn": [
        394,
        472
      ],
      "winter": [
        362,
        433
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "халф лайф алікс"
    ]
  },
  {
    "id": "hl2",
    "title": "Half-Life 2",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "FPS / Classic",
    "basePrice": 225,
    "sales": {
      "weekly": [
        45,
        67
      ],
      "spring": [
        29,
        52
      ],
      "summer": [
        22,
        45
      ],
      "autumn": [
        26,
        49
      ],
      "winter": [
        21,
        39
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "халф лайф 2",
      "hl2"
    ]
  },
  {
    "id": "black-mesa",
    "title": "Black Mesa",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "FPS / Sci-Fi",
    "basePrice": 415,
    "sales": {
      "weekly": [
        124,
        186
      ],
      "spring": [
        95,
        143
      ],
      "summer": [
        72,
        124
      ],
      "autumn": [
        90,
        136
      ],
      "winter": [
        64,
        114
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "блек меса"
    ]
  },
  {
    "id": "bf1",
    "title": "Battlefield 1",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "FPS / Multiplayer",
    "basePrice": 1199,
    "sales": {
      "weekly": [
        179,
        299
      ],
      "spring": [
        137,
        215
      ],
      "summer": [
        109,
        179
      ],
      "autumn": [
        130,
        203
      ],
      "winter": [
        101,
        164
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "батлфілд 1",
      "bf1"
    ]
  },
  {
    "id": "bf5",
    "title": "Battlefield V",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "FPS / Multiplayer",
    "basePrice": 1499,
    "sales": {
      "weekly": [
        224,
        374
      ],
      "spring": [
        172,
        269
      ],
      "summer": [
        136,
        224
      ],
      "autumn": [
        162,
        254
      ],
      "winter": [
        126,
        205
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "батлфілд 5",
      "bf5"
    ]
  },
  {
    "id": "bf2042",
    "title": "Battlefield 2042",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "FPS / Multiplayer",
    "basePrice": 1499,
    "sales": {
      "weekly": [
        299,
        449
      ],
      "spring": [
        215,
        344
      ],
      "summer": [
        164,
        299
      ],
      "autumn": [
        201,
        329
      ],
      "winter": [
        152,
        269
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "bf2042"
    ]
  },
  {
    "id": "helldivers2",
    "title": "HELLDIVERS 2",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Co-op / Shooter",
    "basePrice": 1199,
    "sales": {
      "weekly": [
        959,
        1079
      ],
      "spring": [
        917,
        995
      ],
      "summer": [
        874,
        959
      ],
      "autumn": [
        910,
        983
      ],
      "winter": [
        854,
        944
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 540
    },
    "aliases": [
      "хелдайверс 2"
    ]
  },
  {
    "id": "ready-or-not",
    "title": "Ready or Not",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Tactical FPS / Co-op",
    "basePrice": 925,
    "sales": {
      "weekly": [
        647,
        740
      ],
      "spring": [
        583,
        675
      ],
      "summer": [
        532,
        647
      ],
      "autumn": [
        572,
        666
      ],
      "winter": [
        513,
        624
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 370
    },
    "aliases": [
      "реді ор нот"
    ]
  },
  {
    "id": "insurgency-s",
    "title": "Insurgency: Sandstorm",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Tactical FPS",
    "basePrice": 699,
    "sales": {
      "weekly": [
        279,
        349
      ],
      "spring": [
        230,
        300
      ],
      "summer": [
        200,
        279
      ],
      "autumn": [
        222,
        293
      ],
      "winter": [
        193,
        262
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "інсердженсі"
    ]
  },
  {
    "id": "squad",
    "title": "Squad",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Tactical FPS",
    "basePrice": 999,
    "sales": {
      "weekly": [
        599,
        699
      ],
      "spring": [
        494,
        629
      ],
      "summer": [
        424,
        599
      ],
      "autumn": [
        476,
        619
      ],
      "winter": [
        404,
        562
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "сквад"
    ]
  },
  {
    "id": "hell-let-loose",
    "title": "Hell Let Loose",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Tactical FPS",
    "basePrice": 1199,
    "sales": {
      "weekly": [
        659,
        779
      ],
      "spring": [
        575,
        695
      ],
      "summer": [
        524,
        659
      ],
      "autumn": [
        561,
        683
      ],
      "winter": [
        512,
        629
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "хел лет луз"
    ]
  },
  {
    "id": "hunt-showdown",
    "title": "Hunt: Showdown 1896",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "FPS / Extraction",
    "basePrice": 699,
    "sales": {
      "weekly": [
        349,
        454
      ],
      "spring": [
        300,
        380
      ],
      "summer": [
        262,
        349
      ],
      "autumn": [
        292,
        370
      ],
      "winter": [
        248,
        332
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "хант шоудаун"
    ]
  },
  {
    "id": "ultrakill",
    "title": "ULTRAKILL",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Boomer Shooter / Indie",
    "basePrice": 515,
    "sales": {
      "weekly": [
        386,
        437
      ],
      "spring": [
        350,
        401
      ],
      "summer": [
        321,
        386
      ],
      "autumn": [
        343,
        396
      ],
      "winter": [
        311,
        373
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "ультракіл"
    ]
  },
  {
    "id": "dusk",
    "title": "DUSK",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Boomer Shooter / Indie",
    "basePrice": 415,
    "sales": {
      "weekly": [
        166,
        228
      ],
      "spring": [
        137,
        185
      ],
      "summer": [
        118,
        166
      ],
      "autumn": [
        132,
        178
      ],
      "winter": [
        113,
        156
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "даск"
    ]
  },
  {
    "id": "deep-rock",
    "title": "Deep Rock Galactic",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Co-op / FPS",
    "basePrice": 379,
    "sales": {
      "weekly": [
        151,
        189
      ],
      "spring": [
        133,
        162
      ],
      "summer": [
        121,
        151
      ],
      "autumn": [
        130,
        159
      ],
      "winter": [
        118,
        144
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "drg",
      "діп рок"
    ]
  },
  {
    "id": "payday2",
    "title": "PAYDAY 2",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Co-op / FPS",
    "basePrice": 225,
    "sales": {
      "weekly": [
        45,
        79
      ],
      "spring": [
        29,
        55
      ],
      "summer": [
        22,
        45
      ],
      "autumn": [
        26,
        52
      ],
      "winter": [
        21,
        39
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "пейдей 2"
    ]
  },
  {
    "id": "l4d2",
    "title": "Left 4 Dead 2",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Co-op / FPS",
    "basePrice": 225,
    "sales": {
      "weekly": [
        45,
        67
      ],
      "spring": [
        29,
        52
      ],
      "summer": [
        22,
        45
      ],
      "autumn": [
        26,
        49
      ],
      "winter": [
        21,
        39
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "l4d2",
      "лефт фо дед 2"
    ]
  },
  {
    "id": "r6-siege",
    "title": "Tom Clancy's Rainbow Six Siege",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Tactical FPS",
    "basePrice": 399,
    "sales": {
      "weekly": [
        159,
        199
      ],
      "spring": [
        131,
        171
      ],
      "summer": [
        109,
        159
      ],
      "autumn": [
        126,
        167
      ],
      "winter": [
        101,
        149
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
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
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "MilSim / FPS",
    "basePrice": 699,
    "sales": {
      "weekly": [
        174,
        244
      ],
      "spring": [
        125,
        195
      ],
      "summer": [
        95,
        174
      ],
      "autumn": [
        117,
        188
      ],
      "winter": [
        88,
        156
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "арма 3"
    ]
  },
  {
    "id": "robocop",
    "title": "RoboCop: Rogue City",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "FPS / Action",
    "basePrice": 925,
    "sales": {
      "weekly": [
        462,
        555
      ],
      "spring": [
        365,
        490
      ],
      "summer": [
        312,
        462
      ],
      "autumn": [
        348,
        481
      ],
      "winter": [
        302,
        427
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 185
    },
    "aliases": [
      "робокоп"
    ]
  },
  {
    "id": "subnautica",
    "title": "Subnautica",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Survival / Adventure",
    "basePrice": 600,
    "sales": {
      "weekly": [
        240,
        300
      ],
      "spring": [
        198,
        258
      ],
      "summer": [
        172,
        240
      ],
      "autumn": [
        191,
        252
      ],
      "winter": [
        166,
        225
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "сабнавтіка"
    ]
  },
  {
    "id": "subnautica-bz",
    "title": "Subnautica: Below Zero",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Survival / Adventure",
    "basePrice": 600,
    "sales": {
      "weekly": [
        240,
        300
      ],
      "spring": [
        198,
        258
      ],
      "summer": [
        172,
        240
      ],
      "autumn": [
        191,
        252
      ],
      "winter": [
        166,
        225
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "сабнавтіка 2"
    ]
  },
  {
    "id": "the-forest",
    "title": "The Forest",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Survival / Horror",
    "basePrice": 279,
    "sales": {
      "weekly": [
        97,
        139
      ],
      "spring": [
        77,
        110
      ],
      "summer": [
        66,
        97
      ],
      "autumn": [
        64,
        93
      ],
      "winter": [
        63,
        90
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "форест"
    ]
  },
  {
    "id": "sons-of-forest",
    "title": "Sons Of The Forest",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Survival / Horror",
    "basePrice": 600,
    "sales": {
      "weekly": [
        420,
        480
      ],
      "spring": [
        357,
        438
      ],
      "summer": [
        315,
        420
      ],
      "autumn": [
        309,
        406
      ],
      "winter": [
        303,
        398
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 180
    },
    "aliases": [
      "санс оф зе форест"
    ]
  },
  {
    "id": "rust",
    "title": "Rust",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Survival / Multiplayer",
    "basePrice": 749,
    "sales": {
      "weekly": [
        499,
        599
      ],
      "spring": [
        412,
        529
      ],
      "summer": [
        365,
        499
      ],
      "autumn": [
        396,
        519
      ],
      "winter": [
        357,
        468
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "раст"
    ]
  },
  {
    "id": "valheim",
    "title": "Valheim",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Survival / Co-op",
    "basePrice": 415,
    "sales": {
      "weekly": [
        249,
        290
      ],
      "spring": [
        220,
        261
      ],
      "summer": [
        202,
        249
      ],
      "autumn": [
        215,
        257
      ],
      "winter": [
        198,
        238
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "вальхейм"
    ]
  },
  {
    "id": "palworld",
    "title": "Palworld",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Survival / Open World",
    "basePrice": 600,
    "sales": {
      "weekly": [
        450,
        510
      ],
      "spring": [
        429,
        468
      ],
      "summer": [
        412,
        450
      ],
      "autumn": [
        425,
        462
      ],
      "winter": [
        406,
        442
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 270
    },
    "aliases": [
      "палворлд"
    ]
  },
  {
    "id": "enshrouded",
    "title": "Enshrouded",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Survival / RPG",
    "basePrice": 600,
    "sales": {
      "weekly": [
        480,
        540
      ],
      "spring": [
        438,
        498
      ],
      "summer": [
        412,
        480
      ],
      "autumn": [
        431,
        492
      ],
      "winter": [
        406,
        465
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 270
    },
    "aliases": [
      "еншраудед"
    ]
  },
  {
    "id": "v-rising",
    "title": "V Rising",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Survival / Action",
    "basePrice": 660,
    "sales": {
      "weekly": [
        462,
        528
      ],
      "spring": [
        416,
        482
      ],
      "summer": [
        380,
        462
      ],
      "autumn": [
        408,
        475
      ],
      "winter": [
        366,
        446
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 231
    },
    "aliases": [
      "ві райзінг"
    ]
  },
  {
    "id": "terraria",
    "title": "Terraria",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Sandbox / Indie",
    "basePrice": 225,
    "sales": {
      "weekly": [
        112,
        135
      ],
      "spring": [
        97,
        119
      ],
      "summer": [
        86,
        112
      ],
      "autumn": [
        94,
        117
      ],
      "winter": [
        83,
        106
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "террарія"
    ]
  },
  {
    "id": "project-zomboid",
    "title": "Project Zomboid",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Survival / Sandbox",
    "basePrice": 415,
    "sales": {
      "weekly": [
        278,
        311
      ],
      "spring": [
        258,
        288
      ],
      "summer": [
        238,
        278
      ],
      "autumn": [
        254,
        285
      ],
      "winter": [
        230,
        271
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "зомбоїд"
    ]
  },
  {
    "id": "dont-starve-t",
    "title": "Don't Starve Together",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Survival / Co-op",
    "basePrice": 229,
    "sales": {
      "weekly": [
        77,
        103
      ],
      "spring": [
        71,
        85
      ],
      "summer": [
        64,
        77
      ],
      "autumn": [
        70,
        82
      ],
      "winter": [
        62,
        75
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "донт старв"
    ]
  },
  {
    "id": "dayz",
    "title": "DayZ",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Survival / Multiplayer",
    "basePrice": 1199,
    "sales": {
      "weekly": [
        719,
        839
      ],
      "spring": [
        635,
        755
      ],
      "summer": [
        584,
        719
      ],
      "autumn": [
        621,
        743
      ],
      "winter": [
        572,
        689
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "дейзі"
    ]
  },
  {
    "id": "raft",
    "title": "Raft",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Survival / Co-op",
    "basePrice": 415,
    "sales": {
      "weekly": [
        278,
        311
      ],
      "spring": [
        258,
        288
      ],
      "summer": [
        238,
        278
      ],
      "autumn": [
        254,
        285
      ],
      "winter": [
        230,
        271
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "рафт"
    ]
  },
  {
    "id": "green-hell",
    "title": "Green Hell",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Survival",
    "basePrice": 515,
    "sales": {
      "weekly": [
        206,
        257
      ],
      "spring": [
        170,
        221
      ],
      "summer": [
        148,
        206
      ],
      "autumn": [
        163,
        216
      ],
      "winter": [
        142,
        193
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "грін хел"
    ]
  },
  {
    "id": "long-dark",
    "title": "The Long Dark",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Survival",
    "basePrice": 415,
    "sales": {
      "weekly": [
        186,
        249
      ],
      "spring": [
        143,
        205
      ],
      "summer": [
        118,
        186
      ],
      "autumn": [
        135,
        199
      ],
      "winter": [
        113,
        170
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "лонг дарк"
    ]
  },
  {
    "id": "no-mans-sky",
    "title": "No Man's Sky",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Sandbox / Sci-Fi",
    "basePrice": 1125,
    "sales": {
      "weekly": [
        562,
        675
      ],
      "spring": [
        484,
        596
      ],
      "summer": [
        442,
        562
      ],
      "autumn": [
        470,
        585
      ],
      "winter": [
        435,
        534
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "ноу менс скай"
    ]
  },
  {
    "id": "grounded",
    "title": "Grounded",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Survival / Co-op",
    "basePrice": 899,
    "sales": {
      "weekly": [
        539,
        629
      ],
      "spring": [
        476,
        566
      ],
      "summer": [
        426,
        539
      ],
      "autumn": [
        465,
        557
      ],
      "winter": [
        408,
        516
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "граундед"
    ]
  },
  {
    "id": "ark-sa",
    "title": "ARK: Survival Ascended",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Survival / Open World",
    "basePrice": 925,
    "sales": {
      "weekly": [
        647,
        740
      ],
      "spring": [
        583,
        675
      ],
      "summer": [
        532,
        647
      ],
      "autumn": [
        572,
        666
      ],
      "winter": [
        513,
        624
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 278
    },
    "aliases": [
      "арк"
    ]
  },
  {
    "id": "7-days-to-die",
    "title": "7 Days to Die",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Survival / Horror",
    "basePrice": 925,
    "sales": {
      "weekly": [
        647,
        740
      ],
      "spring": [
        583,
        675
      ],
      "summer": [
        532,
        647
      ],
      "autumn": [
        522,
        633
      ],
      "winter": [
        513,
        624
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "7 дейз"
    ]
  },
  {
    "id": "dying-light",
    "title": "Dying Light Definitive Edition",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Survival / Action",
    "basePrice": 599,
    "sales": {
      "weekly": [
        149,
        199
      ],
      "spring": [
        128,
        164
      ],
      "summer": [
        112,
        149
      ],
      "autumn": [
        124,
        159
      ],
      "winter": [
        106,
        142
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "даїнг лайт"
    ]
  },
  {
    "id": "dying-light-2",
    "title": "Dying Light 2 Stay Human",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Survival / Action",
    "basePrice": 1199,
    "sales": {
      "weekly": [
        479,
        599
      ],
      "spring": [
        423,
        515
      ],
      "summer": [
        389,
        479
      ],
      "autumn": [
        413,
        503
      ],
      "winter": [
        381,
        459
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "даїнг лайт 2"
    ]
  },
  {
    "id": "core-keeper",
    "title": "Core Keeper",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Sandbox / Co-op",
    "basePrice": 415,
    "sales": {
      "weekly": [
        290,
        332
      ],
      "spring": [
        261,
        303
      ],
      "summer": [
        238,
        290
      ],
      "autumn": [
        256,
        298
      ],
      "winter": [
        230,
        280
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "кор кіпер"
    ]
  },
  {
    "id": "abotic-factor",
    "title": "Abiotic Factor",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Survival / Co-op",
    "basePrice": 515,
    "sales": {
      "weekly": [
        412,
        463
      ],
      "spring": [
        376,
        427
      ],
      "summer": [
        354,
        412
      ],
      "autumn": [
        369,
        422
      ],
      "winter": [
        348,
        399
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 232
    },
    "aliases": [
      "абіотік фактор"
    ]
  },
  {
    "id": "pacific-drive",
    "title": "Pacific Drive",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Survival / Driving",
    "basePrice": 600,
    "sales": {
      "weekly": [
        390,
        450
      ],
      "spring": [
        348,
        408
      ],
      "summer": [
        315,
        390
      ],
      "autumn": [
        341,
        402
      ],
      "winter": [
        303,
        375
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 180
    },
    "aliases": [
      "пасіфік драйв"
    ]
  },
  {
    "id": "re2-remake",
    "title": "Resident Evil 2",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Horror / Action",
    "basePrice": 999,
    "sales": {
      "weekly": [
        299,
        399
      ],
      "spring": [
        264,
        329
      ],
      "summer": [
        236,
        299
      ],
      "autumn": [
        232,
        292
      ],
      "winter": [
        226,
        286
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "re2",
      "резідент івіл 2"
    ]
  },
  {
    "id": "re4-remake",
    "title": "Resident Evil 4",
    "kind": "game",
    "parentId": null,
    "editionLabel": "Standard",
    "genre": "Horror / Action",
    "basePrice": 1199,
    "sales": {
      "weekly": [
        659,
        779
      ],
      "spring": [
        575,
        695
      ],
      "summer": [
        524,
        659
      ],
      "autumn": [
        518,
        641
      ],
      "winter": [
        512,
        629
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 300
    },
    "aliases": [
      "re4",
      "резідент івіл 4"
    ]
  },
  {
    "id": "re-village",
    "title": "Resident Evil Village",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Horror / Action",
    "basePrice": 999,
    "sales": {
      "weekly": [
        399,
        499
      ],
      "spring": [
        329,
        429
      ],
      "summer": [
        286,
        399
      ],
      "autumn": [
        282,
        384
      ],
      "winter": [
        276,
        374
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "re8",
      "вілледж"
    ]
  },
  {
    "id": "re7",
    "title": "Resident Evil 7 Biohazard",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Horror",
    "basePrice": 599,
    "sales": {
      "weekly": [
        239,
        299
      ],
      "spring": [
        211,
        257
      ],
      "summer": [
        186,
        239
      ],
      "autumn": [
        182,
        233
      ],
      "winter": [
        176,
        229
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "re7"
    ]
  },
  {
    "id": "silent-hill-2",
    "title": "SILENT HILL 2",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Horror / Story",
    "basePrice": 1315,
    "sales": {
      "weekly": [
        986,
        1117
      ],
      "spring": [
        894,
        1025
      ],
      "summer": [
        821,
        986
      ],
      "autumn": [
        808,
        966
      ],
      "winter": [
        795,
        953
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 394
    },
    "aliases": [
      "сайлент хіл 2"
    ]
  },
  {
    "id": "phasmophobia",
    "title": "Phasmophobia",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Horror / Co-op",
    "basePrice": 415,
    "sales": {
      "weekly": [
        311,
        352
      ],
      "spring": [
        288,
        323
      ],
      "summer": [
        271,
        311
      ],
      "autumn": [
        268,
        306
      ],
      "winter": [
        265,
        303
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "фазмофобія"
    ]
  },
  {
    "id": "lethal-company",
    "title": "Lethal Company",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Horror / Co-op",
    "basePrice": 225,
    "sales": {
      "weekly": [
        168,
        191
      ],
      "spring": [
        153,
        175
      ],
      "summer": [
        140,
        168
      ],
      "autumn": [
        138,
        165
      ],
      "winter": [
        136,
        162
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "летал компані"
    ]
  },
  {
    "id": "outlast",
    "title": "Outlast",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Horror",
    "basePrice": 379,
    "sales": {
      "weekly": [
        75,
        113
      ],
      "spring": [
        62,
        86
      ],
      "summer": [
        51,
        75
      ],
      "autumn": [
        49,
        72
      ],
      "winter": [
        47,
        70
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "аутласт"
    ]
  },
  {
    "id": "outlast-trials",
    "title": "The Outlast Trials",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Horror / Co-op",
    "basePrice": 740,
    "sales": {
      "weekly": [
        444,
        518
      ],
      "spring": [
        392,
        466
      ],
      "summer": [
        352,
        444
      ],
      "autumn": [
        344,
        433
      ],
      "winter": [
        337,
        426
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 222
    },
    "aliases": [
      "аутласт тріалс"
    ]
  },
  {
    "id": "alien-isolation",
    "title": "Alien: Isolation",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Horror / Stealth",
    "basePrice": 799,
    "sales": {
      "weekly": [
        199,
        279
      ],
      "spring": [
        171,
        223
      ],
      "summer": [
        149,
        199
      ],
      "autumn": [
        145,
        193
      ],
      "winter": [
        141,
        189
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "чужий"
    ]
  },
  {
    "id": "dead-space-r",
    "title": "Dead Space (2023)",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Horror / Sci-Fi",
    "basePrice": 1499,
    "sales": {
      "weekly": [
        449,
        599
      ],
      "spring": [
        379,
        494
      ],
      "summer": [
        336,
        449
      ],
      "autumn": [
        332,
        434
      ],
      "winter": [
        326,
        424
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 225
    },
    "aliases": [
      "дед спейс"
    ]
  },
  {
    "id": "little-nightmares",
    "title": "Little Nightmares",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Horror / Platformer",
    "basePrice": 499,
    "sales": {
      "weekly": [
        124,
        174
      ],
      "spring": [
        106,
        139
      ],
      "summer": [
        93,
        124
      ],
      "autumn": [
        90,
        120
      ],
      "winter": [
        88,
        118
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "маленькі кошмари"
    ]
  },
  {
    "id": "little-nightmares-2",
    "title": "Little Nightmares II",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Horror / Platformer",
    "basePrice": 699,
    "sales": {
      "weekly": [
        230,
        314
      ],
      "spring": [
        191,
        255
      ],
      "summer": [
        165,
        230
      ],
      "autumn": [
        162,
        222
      ],
      "winter": [
        158,
        216
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "маленькі кошмари 2"
    ]
  },
  {
    "id": "amnesia-bunker",
    "title": "Amnesia: The Bunker",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Horror",
    "basePrice": 515,
    "sales": {
      "weekly": [
        257,
        309
      ],
      "spring": [
        221,
        273
      ],
      "summer": [
        193,
        257
      ],
      "autumn": [
        188,
        249
      ],
      "winter": [
        183,
        244
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "амнезія"
    ]
  },
  {
    "id": "soma",
    "title": "SOMA",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Horror / Sci-Fi",
    "basePrice": 600,
    "sales": {
      "weekly": [
        120,
        180
      ],
      "spring": [
        99,
        138
      ],
      "summer": [
        82,
        120
      ],
      "autumn": [
        80,
        116
      ],
      "winter": [
        76,
        112
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "сома"
    ]
  },
  {
    "id": "signalis",
    "title": "SIGNALIS",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Horror / Indie",
    "basePrice": 415,
    "sales": {
      "weekly": [
        290,
        332
      ],
      "spring": [
        261,
        303
      ],
      "summer": [
        238,
        290
      ],
      "autumn": [
        234,
        284
      ],
      "winter": [
        230,
        280
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "сігналіс"
    ]
  },
  {
    "id": "dead-by-daylight",
    "title": "Dead by Daylight",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Horror / Multiplayer",
    "basePrice": 429,
    "sales": {
      "weekly": [
        171,
        214
      ],
      "spring": [
        156,
        184
      ],
      "summer": [
        144,
        171
      ],
      "autumn": [
        142,
        168
      ],
      "winter": [
        140,
        166
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "dbd",
      "дбд"
    ]
  },
  {
    "id": "darkwood",
    "title": "Darkwood",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Horror / Indie",
    "basePrice": 325,
    "sales": {
      "weekly": [
        97,
        130
      ],
      "spring": [
        75,
        107
      ],
      "summer": [
        61,
        97
      ],
      "autumn": [
        59,
        92
      ],
      "winter": [
        57,
        89
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "дарквуд"
    ]
  },
  {
    "id": "civ6",
    "title": "Sid Meier's Civilization VI",
    "kind": "game",
    "parentId": null,
    "editionLabel": "Standard",
    "genre": "Strategy / 4X",
    "basePrice": 1199,
    "sales": {
      "weekly": [
        119,
        239
      ],
      "spring": [
        98,
        176
      ],
      "summer": [
        82,
        149
      ],
      "autumn": [
        94,
        167
      ],
      "winter": [
        76,
        134
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "цивілізація 6",
      "civ 6"
    ]
  },
  {
    "id": "factorio",
    "title": "Factorio",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Automation / Strategy",
    "basePrice": 700,
    "sales": {
      "weekly": [
        700,
        700
      ],
      "spring": [
        700,
        700
      ],
      "summer": [
        700,
        700
      ],
      "autumn": [
        700,
        700
      ],
      "winter": [
        700,
        700
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "факторіо"
    ]
  },
  {
    "id": "satisfactory",
    "title": "Satisfactory",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Automation / Co-op",
    "basePrice": 740,
    "sales": {
      "weekly": [
        555,
        629
      ],
      "spring": [
        503,
        577
      ],
      "summer": [
        453,
        555
      ],
      "autumn": [
        494,
        570
      ],
      "winter": [
        431,
        536
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "сатісфакторі"
    ]
  },
  {
    "id": "dyson-sphere",
    "title": "Dyson Sphere Program",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Automation / Strategy",
    "basePrice": 415,
    "sales": {
      "weekly": [
        332,
        373
      ],
      "spring": [
        303,
        344
      ],
      "summer": [
        280,
        332
      ],
      "autumn": [
        298,
        340
      ],
      "winter": [
        272,
        322
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "дайсон сфер"
    ]
  },
  {
    "id": "rimworld",
    "title": "RimWorld",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Strategy / Sim",
    "basePrice": 700,
    "sales": {
      "weekly": [
        560,
        630
      ],
      "spring": [
        536,
        581
      ],
      "summer": [
        516,
        560
      ],
      "autumn": [
        531,
        574
      ],
      "winter": [
        509,
        551
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "рімворлд"
    ]
  },
  {
    "id": "frostpunk",
    "title": "Frostpunk",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Strategy / Survival",
    "basePrice": 600,
    "sales": {
      "weekly": [
        120,
        180
      ],
      "spring": [
        99,
        138
      ],
      "summer": [
        82,
        120
      ],
      "autumn": [
        95,
        132
      ],
      "winter": [
        76,
        112
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "фростпанк"
    ]
  },
  {
    "id": "frostpunk2",
    "title": "Frostpunk 2",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Strategy / Survival",
    "basePrice": 835,
    "sales": {
      "weekly": [
        626,
        709
      ],
      "spring": [
        567,
        651
      ],
      "summer": [
        521,
        626
      ],
      "autumn": [
        557,
        643
      ],
      "winter": [
        505,
        605
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 250
    },
    "aliases": [
      "фростпанк 2"
    ]
  },
  {
    "id": "cities-skylines",
    "title": "Cities: Skylines",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "City Builder",
    "basePrice": 600,
    "sales": {
      "weekly": [
        180,
        240
      ],
      "spring": [
        138,
        198
      ],
      "summer": [
        112,
        180
      ],
      "autumn": [
        131,
        192
      ],
      "winter": [
        106,
        165
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "сітіз скайлайнс"
    ]
  },
  {
    "id": "cities-skylines-2",
    "title": "Cities: Skylines II",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "City Builder",
    "basePrice": 1199,
    "sales": {
      "weekly": [
        899,
        1019
      ],
      "spring": [
        815,
        935
      ],
      "summer": [
        749,
        899
      ],
      "autumn": [
        801,
        923
      ],
      "winter": [
        725,
        869
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 360
    },
    "aliases": [
      "сітіз 2"
    ]
  },
  {
    "id": "manor-lords",
    "title": "Manor Lords",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "City Builder / Strategy",
    "basePrice": 699,
    "sales": {
      "weekly": [
        489,
        559
      ],
      "spring": [
        440,
        510
      ],
      "summer": [
        410,
        489
      ],
      "autumn": [
        432,
        503
      ],
      "winter": [
        403,
        472
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 245
    },
    "aliases": [
      "менор лордс"
    ]
  },
  {
    "id": "hoi4",
    "title": "Hearts of Iron IV",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Grand Strategy",
    "basePrice": 999,
    "sales": {
      "weekly": [
        299,
        399
      ],
      "spring": [
        264,
        329
      ],
      "summer": [
        236,
        299
      ],
      "autumn": [
        258,
        319
      ],
      "winter": [
        226,
        286
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "hoi4",
      "хойка"
    ]
  },
  {
    "id": "ck3",
    "title": "Crusader Kings III",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Grand Strategy",
    "basePrice": 999,
    "sales": {
      "weekly": [
        399,
        499
      ],
      "spring": [
        329,
        429
      ],
      "summer": [
        286,
        399
      ],
      "autumn": [
        317,
        419
      ],
      "winter": [
        276,
        374
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "ck3"
    ]
  },
  {
    "id": "stellaris",
    "title": "Stellaris",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Grand Strategy / 4X",
    "basePrice": 799,
    "sales": {
      "weekly": [
        239,
        319
      ],
      "spring": [
        211,
        263
      ],
      "summer": [
        189,
        239
      ],
      "autumn": [
        206,
        255
      ],
      "winter": [
        181,
        229
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "стелларіс"
    ]
  },
  {
    "id": "eu4",
    "title": "Europa Universalis IV",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Grand Strategy",
    "basePrice": 799,
    "sales": {
      "weekly": [
        199,
        279
      ],
      "spring": [
        143,
        223
      ],
      "summer": [
        109,
        199
      ],
      "autumn": [
        133,
        215
      ],
      "winter": [
        101,
        179
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "eu4",
      "європа 4"
    ]
  },
  {
    "id": "total-war-wh3",
    "title": "Total War: WARHAMMER III",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Strategy / RTT",
    "basePrice": 1499,
    "sales": {
      "weekly": [
        749,
        899
      ],
      "spring": [
        644,
        794
      ],
      "summer": [
        574,
        749
      ],
      "autumn": [
        626,
        779
      ],
      "winter": [
        554,
        712
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 375
    },
    "aliases": [
      "тотал вор вархаммер 3"
    ]
  },
  {
    "id": "total-war-r2",
    "title": "Total War: ROME II",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Strategy / RTT",
    "basePrice": 1199,
    "sales": {
      "weekly": [
        299,
        419
      ],
      "spring": [
        257,
        335
      ],
      "summer": [
        224,
        299
      ],
      "autumn": [
        250,
        323
      ],
      "winter": [
        212,
        284
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "рим 2"
    ]
  },
  {
    "id": "aoe2-de",
    "title": "Age of Empires II: Definitive Edition",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "RTS / Strategy",
    "basePrice": 429,
    "sales": {
      "weekly": [
        171,
        214
      ],
      "spring": [
        141,
        184
      ],
      "summer": [
        123,
        171
      ],
      "autumn": [
        136,
        180
      ],
      "winter": [
        119,
        160
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "aoe2",
      "епоха імперій 2"
    ]
  },
  {
    "id": "aoe4",
    "title": "Age of Empires IV: Anniversary Edition",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "RTS / Strategy",
    "basePrice": 799,
    "sales": {
      "weekly": [
        399,
        479
      ],
      "spring": [
        343,
        423
      ],
      "summer": [
        309,
        399
      ],
      "autumn": [
        333,
        415
      ],
      "winter": [
        301,
        379
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "aoe4"
    ]
  },
  {
    "id": "xcom2",
    "title": "XCOM 2",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Tactical Strategy",
    "basePrice": 999,
    "sales": {
      "weekly": [
        99,
        199
      ],
      "spring": [
        71,
        129
      ],
      "summer": [
        56,
        99
      ],
      "autumn": [
        66,
        119
      ],
      "winter": [
        54,
        89
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "ікском 2"
    ]
  },
  {
    "id": "into-the-breach",
    "title": "Into the Breach",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Tactical / Indie",
    "basePrice": 325,
    "sales": {
      "weekly": [
        162,
        195
      ],
      "spring": [
        140,
        172
      ],
      "summer": [
        122,
        162
      ],
      "autumn": [
        136,
        169
      ],
      "winter": [
        115,
        154
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "інту зе бріч"
    ]
  },
  {
    "id": "anno-1800",
    "title": "Anno 1800",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "City Builder / Strategy",
    "basePrice": 915,
    "sales": {
      "weekly": [
        228,
        320
      ],
      "spring": [
        196,
        256
      ],
      "summer": [
        172,
        228
      ],
      "autumn": [
        191,
        246
      ],
      "winter": [
        162,
        217
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "анно 1800"
    ]
  },
  {
    "id": "oxygen-not-inc",
    "title": "Oxygen Not Included",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Management / Sim",
    "basePrice": 515,
    "sales": {
      "weekly": [
        175,
        226
      ],
      "spring": [
        160,
        190
      ],
      "summer": [
        148,
        175
      ],
      "autumn": [
        158,
        185
      ],
      "winter": [
        142,
        170
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "оксіген"
    ]
  },
  {
    "id": "timberborn",
    "title": "Timberborn",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "City Builder",
    "basePrice": 700,
    "sales": {
      "weekly": [
        490,
        560
      ],
      "spring": [
        466,
        511
      ],
      "summer": [
        446,
        490
      ],
      "autumn": [
        461,
        504
      ],
      "winter": [
        439,
        481
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "тімберборн"
    ]
  },
  {
    "id": "against-storm",
    "title": "Against the Storm",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Strategy / Roguelike",
    "basePrice": 599,
    "sales": {
      "weekly": [
        359,
        419
      ],
      "spring": [
        317,
        377
      ],
      "summer": [
        292,
        359
      ],
      "autumn": [
        310,
        371
      ],
      "winter": [
        286,
        344
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 180
    },
    "aliases": [
      "егейнст зе сторм"
    ]
  },
  {
    "id": "balatro",
    "title": "Balatro",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Roguelike / Deckbuilder",
    "basePrice": 325,
    "sales": {
      "weekly": [
        276,
        292
      ],
      "spring": [
        253,
        281
      ],
      "summer": [
        239,
        276
      ],
      "autumn": [
        249,
        279
      ],
      "winter": [
        236,
        268
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 162
    },
    "aliases": [
      "балатро"
    ]
  },
  {
    "id": "slay-the-spire",
    "title": "Slay the Spire",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Roguelike / Deckbuilder",
    "basePrice": 515,
    "sales": {
      "weekly": [
        175,
        226
      ],
      "spring": [
        160,
        190
      ],
      "summer": [
        148,
        175
      ],
      "autumn": [
        158,
        185
      ],
      "winter": [
        142,
        170
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "слей зе спайр"
    ]
  },
  {
    "id": "darkest-dungeon",
    "title": "Darkest Dungeon",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "RPG / Tactical",
    "basePrice": 515,
    "sales": {
      "weekly": [
        103,
        154
      ],
      "spring": [
        85,
        118
      ],
      "summer": [
        70,
        103
      ],
      "autumn": [
        82,
        113
      ],
      "winter": [
        65,
        96
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "даркест данжн"
    ]
  },
  {
    "id": "darkest-dungeon-2",
    "title": "Darkest Dungeon II",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "RPG / Roguelike",
    "basePrice": 740,
    "sales": {
      "weekly": [
        444,
        518
      ],
      "spring": [
        392,
        466
      ],
      "summer": [
        361,
        444
      ],
      "autumn": [
        383,
        459
      ],
      "winter": [
        353,
        426
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 222
    },
    "aliases": [
      "даркест данжн 2"
    ]
  },
  {
    "id": "ft-l",
    "title": "FTL: Faster Than Light",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Roguelike / Strategy",
    "basePrice": 225,
    "sales": {
      "weekly": [
        56,
        78
      ],
      "spring": [
        48,
        63
      ],
      "summer": [
        42,
        56
      ],
      "autumn": [
        47,
        60
      ],
      "winter": [
        40,
        53
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "ftl"
    ]
  },
  {
    "id": "inscryption",
    "title": "Inscryption",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Deckbuilder / Horror",
    "basePrice": 415,
    "sales": {
      "weekly": [
        207,
        249
      ],
      "spring": [
        178,
        220
      ],
      "summer": [
        161,
        207
      ],
      "autumn": [
        159,
        201
      ],
      "winter": [
        157,
        197
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "інскріпшн"
    ]
  },
  {
    "id": "cossacks3",
    "title": "Cossacks 3",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "RTS / Strategy",
    "basePrice": 279,
    "sales": {
      "weekly": [
        111,
        139
      ],
      "spring": [
        91,
        119
      ],
      "summer": [
        80,
        111
      ],
      "autumn": [
        88,
        117
      ],
      "winter": [
        77,
        104
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "козаки 3"
    ]
  },
  {
    "id": "hades1",
    "title": "Hades",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Roguelike / Indie",
    "basePrice": 515,
    "sales": {
      "weekly": [
        206,
        257
      ],
      "spring": [
        184,
        221
      ],
      "summer": [
        163,
        206
      ],
      "autumn": [
        181,
        216
      ],
      "winter": [
        154,
        198
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "хейдес",
      "аїд"
    ]
  },
  {
    "id": "dead-cells",
    "title": "Dead Cells",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Roguelike / Metroidvania",
    "basePrice": 515,
    "sales": {
      "weekly": [
        257,
        309
      ],
      "spring": [
        221,
        273
      ],
      "summer": [
        200,
        257
      ],
      "autumn": [
        215,
        267
      ],
      "winter": [
        194,
        244
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "дед селлс"
    ]
  },
  {
    "id": "binding-of-isaac",
    "title": "The Binding of Isaac: Rebirth",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Roguelike / Indie",
    "basePrice": 325,
    "sales": {
      "weekly": [
        195,
        227
      ],
      "spring": [
        172,
        205
      ],
      "summer": [
        154,
        195
      ],
      "autumn": [
        168,
        201
      ],
      "winter": [
        148,
        187
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "айзек"
    ]
  },
  {
    "id": "risk-of-rain-2",
    "title": "Risk of Rain 2",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Roguelike / Co-op",
    "basePrice": 515,
    "sales": {
      "weekly": [
        206,
        257
      ],
      "spring": [
        170,
        221
      ],
      "summer": [
        148,
        206
      ],
      "autumn": [
        163,
        216
      ],
      "winter": [
        142,
        193
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "ror2",
      "ріск оф рейн 2"
    ]
  },
  {
    "id": "vampire-survivors",
    "title": "Vampire Survivors",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Roguelike / Indie",
    "basePrice": 119,
    "sales": {
      "weekly": [
        89,
        101
      ],
      "spring": [
        81,
        93
      ],
      "summer": [
        74,
        89
      ],
      "autumn": [
        79,
        91
      ],
      "winter": [
        72,
        86
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "вампір сурвайворс"
    ]
  },
  {
    "id": "brotato",
    "title": "Brotato",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Roguelike / Indie",
    "basePrice": 119,
    "sales": {
      "weekly": [
        89,
        101
      ],
      "spring": [
        81,
        93
      ],
      "summer": [
        74,
        89
      ],
      "autumn": [
        79,
        91
      ],
      "winter": [
        72,
        86
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "бротато"
    ]
  },
  {
    "id": "enter-gungeon",
    "title": "Enter the Gungeon",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Roguelike / Indie",
    "basePrice": 325,
    "sales": {
      "weekly": [
        97,
        130
      ],
      "spring": [
        86,
        107
      ],
      "summer": [
        77,
        97
      ],
      "autumn": [
        84,
        104
      ],
      "winter": [
        74,
        93
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "ганджон"
    ]
  },
  {
    "id": "noita",
    "title": "Noita",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Roguelike / Sandbox",
    "basePrice": 415,
    "sales": {
      "weekly": [
        207,
        249
      ],
      "spring": [
        178,
        220
      ],
      "summer": [
        161,
        207
      ],
      "autumn": [
        173,
        215
      ],
      "winter": [
        157,
        197
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "нойта"
    ]
  },
  {
    "id": "celeste",
    "title": "Celeste",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Platformer / Indie",
    "basePrice": 415,
    "sales": {
      "weekly": [
        103,
        145
      ],
      "spring": [
        89,
        116
      ],
      "summer": [
        72,
        103
      ],
      "autumn": [
        87,
        111
      ],
      "winter": [
        64,
        98
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "селеста"
    ]
  },
  {
    "id": "ori-wotw",
    "title": "Ori and the Will of the Wisps",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Metroidvania",
    "basePrice": 599,
    "sales": {
      "weekly": [
        179,
        239
      ],
      "spring": [
        137,
        197
      ],
      "summer": [
        112,
        179
      ],
      "autumn": [
        130,
        191
      ],
      "winter": [
        106,
        164
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "орі 2"
    ]
  },
  {
    "id": "ori-bf",
    "title": "Ori and the Blind Forest: Definitive Edition",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Metroidvania",
    "basePrice": 399,
    "sales": {
      "weekly": [
        119,
        159
      ],
      "spring": [
        91,
        131
      ],
      "summer": [
        74,
        119
      ],
      "autumn": [
        86,
        127
      ],
      "winter": [
        70,
        109
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "орі"
    ]
  },
  {
    "id": "cuphead",
    "title": "Cuphead",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Platformer / Co-op",
    "basePrice": 415,
    "sales": {
      "weekly": [
        290,
        332
      ],
      "spring": [
        261,
        303
      ],
      "summer": [
        238,
        290
      ],
      "autumn": [
        256,
        298
      ],
      "winter": [
        230,
        280
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "капхед"
    ]
  },
  {
    "id": "blasphemous",
    "title": "Blasphemous",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Metroidvania",
    "basePrice": 515,
    "sales": {
      "weekly": [
        128,
        180
      ],
      "spring": [
        110,
        144
      ],
      "summer": [
        96,
        128
      ],
      "autumn": [
        108,
        138
      ],
      "winter": [
        91,
        122
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "бласфемус"
    ]
  },
  {
    "id": "blasphemous2",
    "title": "Blasphemous 2",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Metroidvania",
    "basePrice": 600,
    "sales": {
      "weekly": [
        360,
        420
      ],
      "spring": [
        318,
        378
      ],
      "summer": [
        285,
        360
      ],
      "autumn": [
        311,
        372
      ],
      "winter": [
        273,
        345
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 150
    },
    "aliases": [
      "бласфемус 2"
    ]
  },
  {
    "id": "nine-sols",
    "title": "Nine Sols",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Metroidvania / Action",
    "basePrice": 600,
    "sales": {
      "weekly": [
        450,
        510
      ],
      "spring": [
        408,
        468
      ],
      "summer": [
        375,
        450
      ],
      "autumn": [
        401,
        462
      ],
      "winter": [
        363,
        435
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 210
    },
    "aliases": [
      "найн солс"
    ]
  },
  {
    "id": "animal-well",
    "title": "ANIMAL WELL",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Metroidvania / Puzzle",
    "basePrice": 515,
    "sales": {
      "weekly": [
        412,
        463
      ],
      "spring": [
        376,
        427
      ],
      "summer": [
        354,
        412
      ],
      "autumn": [
        369,
        422
      ],
      "winter": [
        348,
        399
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 232
    },
    "aliases": [
      "анімал вел"
    ]
  },
  {
    "id": "tunic",
    "title": "TUNIC",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Adventure",
    "basePrice": 600,
    "sales": {
      "weekly": [
        300,
        360
      ],
      "spring": [
        258,
        318
      ],
      "summer": [
        232,
        300
      ],
      "autumn": [
        251,
        312
      ],
      "winter": [
        226,
        285
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "тунік"
    ]
  },
  {
    "id": "deaths-door",
    "title": "Death's Door",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Indie",
    "basePrice": 415,
    "sales": {
      "weekly": [
        145,
        207
      ],
      "spring": [
        116,
        164
      ],
      "summer": [
        98,
        145
      ],
      "autumn": [
        111,
        157
      ],
      "winter": [
        94,
        134
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "дес дор"
    ]
  },
  {
    "id": "katana-zero",
    "title": "Katana ZERO",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Indie",
    "basePrice": 325,
    "sales": {
      "weekly": [
        195,
        227
      ],
      "spring": [
        172,
        205
      ],
      "summer": [
        154,
        195
      ],
      "autumn": [
        168,
        201
      ],
      "winter": [
        148,
        187
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "катана зіро"
    ]
  },
  {
    "id": "hotline-miami",
    "title": "Hotline Miami",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Indie",
    "basePrice": 225,
    "sales": {
      "weekly": [
        45,
        67
      ],
      "spring": [
        37,
        52
      ],
      "summer": [
        31,
        45
      ],
      "autumn": [
        36,
        49
      ],
      "winter": [
        29,
        42
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "хотлайн маямі"
    ]
  },
  {
    "id": "dave-the-diver",
    "title": "DAVE THE DIVER",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Adventure / Indie",
    "basePrice": 415,
    "sales": {
      "weekly": [
        290,
        332
      ],
      "spring": [
        261,
        303
      ],
      "summer": [
        244,
        290
      ],
      "autumn": [
        256,
        298
      ],
      "winter": [
        240,
        280
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 166
    },
    "aliases": [
      "дейв зе дайвер"
    ]
  },
  {
    "id": "dredge",
    "title": "DREDGE",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Adventure / Horror",
    "basePrice": 515,
    "sales": {
      "weekly": [
        309,
        360
      ],
      "spring": [
        273,
        324
      ],
      "summer": [
        244,
        309
      ],
      "autumn": [
        239,
        301
      ],
      "winter": [
        234,
        296
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 154
    },
    "aliases": [
      "дредж"
    ]
  },
  {
    "id": "cult-of-lamb",
    "title": "Cult of the Lamb",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Roguelike / Sim",
    "basePrice": 515,
    "sales": {
      "weekly": [
        257,
        309
      ],
      "spring": [
        221,
        273
      ],
      "summer": [
        200,
        257
      ],
      "autumn": [
        215,
        267
      ],
      "winter": [
        194,
        244
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "культ ягняти"
    ]
  },
  {
    "id": "stardew-valley",
    "title": "Stardew Valley",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Sim / Indie",
    "basePrice": 229,
    "sales": {
      "weekly": [
        160,
        183
      ],
      "spring": [
        144,
        167
      ],
      "summer": [
        131,
        160
      ],
      "autumn": [
        141,
        165
      ],
      "winter": [
        127,
        154
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "стардью веллі"
    ]
  },
  {
    "id": "undertale",
    "title": "Undertale",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "RPG / Indie",
    "basePrice": 225,
    "sales": {
      "weekly": [
        67,
        90
      ],
      "spring": [
        52,
        74
      ],
      "summer": [
        42,
        67
      ],
      "autumn": [
        49,
        72
      ],
      "winter": [
        40,
        62
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "андертейл"
    ]
  },
  {
    "id": "omori",
    "title": "OMORI",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "RPG / Story",
    "basePrice": 415,
    "sales": {
      "weekly": [
        290,
        332
      ],
      "spring": [
        261,
        303
      ],
      "summer": [
        238,
        290
      ],
      "autumn": [
        256,
        298
      ],
      "winter": [
        230,
        280
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "оморі"
    ]
  },
  {
    "id": "outer-wilds",
    "title": "Outer Wilds",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Adventure / Puzzle",
    "basePrice": 515,
    "sales": {
      "weekly": [
        309,
        360
      ],
      "spring": [
        273,
        324
      ],
      "summer": [
        250,
        309
      ],
      "autumn": [
        266,
        319
      ],
      "winter": [
        245,
        296
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "аутер вайлдс"
    ]
  },
  {
    "id": "firewatch",
    "title": "Firewatch",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Story / Indie",
    "basePrice": 415,
    "sales": {
      "weekly": [
        103,
        145
      ],
      "spring": [
        89,
        116
      ],
      "summer": [
        72,
        103
      ],
      "autumn": [
        87,
        111
      ],
      "winter": [
        64,
        98
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "файрвотч"
    ]
  },
  {
    "id": "what-remains-ef",
    "title": "What Remains of Edith Finch",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Story / Indie",
    "basePrice": 415,
    "sales": {
      "weekly": [
        103,
        145
      ],
      "spring": [
        89,
        116
      ],
      "summer": [
        78,
        103
      ],
      "autumn": [
        87,
        111
      ],
      "winter": [
        74,
        98
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "едіт фінч"
    ]
  },
  {
    "id": "stray",
    "title": "Stray",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Adventure / Indie",
    "basePrice": 599,
    "sales": {
      "weekly": [
        359,
        419
      ],
      "spring": [
        317,
        377
      ],
      "summer": [
        292,
        359
      ],
      "autumn": [
        310,
        371
      ],
      "winter": [
        286,
        344
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "стрей",
      "кіт"
    ]
  },
  {
    "id": "inside",
    "title": "INSIDE",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Puzzle / Platformer",
    "basePrice": 415,
    "sales": {
      "weekly": [
        83,
        124
      ],
      "spring": [
        54,
        95
      ],
      "summer": [
        40,
        83
      ],
      "autumn": [
        49,
        91
      ],
      "winter": [
        39,
        72
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "інсайд"
    ]
  },
  {
    "id": "limbo",
    "title": "LIMBO",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Puzzle / Platformer",
    "basePrice": 225,
    "sales": {
      "weekly": [
        45,
        67
      ],
      "spring": [
        29,
        52
      ],
      "summer": [
        22,
        45
      ],
      "autumn": [
        26,
        49
      ],
      "winter": [
        21,
        39
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "лімбо"
    ]
  },
  {
    "id": "journey",
    "title": "Journey",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Adventure / Indie",
    "basePrice": 325,
    "sales": {
      "weekly": [
        113,
        162
      ],
      "spring": [
        91,
        128
      ],
      "summer": [
        77,
        113
      ],
      "autumn": [
        87,
        123
      ],
      "winter": [
        74,
        105
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "джорні"
    ]
  },
  {
    "id": "gris",
    "title": "GRIS",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Platformer / Indie",
    "basePrice": 325,
    "sales": {
      "weekly": [
        81,
        113
      ],
      "spring": [
        70,
        91
      ],
      "summer": [
        61,
        81
      ],
      "autumn": [
        68,
        87
      ],
      "winter": [
        57,
        77
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "гріс"
    ]
  },
  {
    "id": "papers-please",
    "title": "Papers, Please",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Puzzle / Indie",
    "basePrice": 225,
    "sales": {
      "weekly": [
        112,
        135
      ],
      "spring": [
        97,
        119
      ],
      "summer": [
        79,
        112
      ],
      "autumn": [
        94,
        117
      ],
      "winter": [
        70,
        106
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "пейперс пліз"
    ]
  },
  {
    "id": "return-obra-dinn",
    "title": "Return of the Obra Dinn",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Puzzle / Mystery",
    "basePrice": 415,
    "sales": {
      "weekly": [
        290,
        332
      ],
      "spring": [
        261,
        303
      ],
      "summer": [
        238,
        290
      ],
      "autumn": [
        256,
        298
      ],
      "winter": [
        230,
        280
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "обра дінн"
    ]
  },
  {
    "id": "talos-principle-2",
    "title": "The Talos Principle 2",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Puzzle / Sci-Fi",
    "basePrice": 600,
    "sales": {
      "weekly": [
        360,
        420
      ],
      "spring": [
        318,
        378
      ],
      "summer": [
        285,
        360
      ],
      "autumn": [
        311,
        372
      ],
      "winter": [
        273,
        345
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 150
    },
    "aliases": [
      "талос 2"
    ]
  },
  {
    "id": "superliminal",
    "title": "Superliminal",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Puzzle / Indie",
    "basePrice": 415,
    "sales": {
      "weekly": [
        207,
        249
      ],
      "spring": [
        178,
        220
      ],
      "summer": [
        161,
        207
      ],
      "autumn": [
        173,
        215
      ],
      "winter": [
        157,
        197
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "суперлімінал"
    ]
  },
  {
    "id": "stanley-parable-ud",
    "title": "The Stanley Parable: Ultra Deluxe",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Comedy / Story",
    "basePrice": 515,
    "sales": {
      "weekly": [
        309,
        360
      ],
      "spring": [
        273,
        324
      ],
      "summer": [
        250,
        309
      ],
      "autumn": [
        266,
        319
      ],
      "winter": [
        245,
        296
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "стенлі парабл"
    ]
  },
  {
    "id": "portal1",
    "title": "Portal",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Puzzle / Classic",
    "basePrice": 225,
    "sales": {
      "weekly": [
        45,
        67
      ],
      "spring": [
        29,
        52
      ],
      "summer": [
        22,
        45
      ],
      "autumn": [
        26,
        49
      ],
      "winter": [
        21,
        39
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "портал"
    ]
  },
  {
    "id": "shredders-revenge",
    "title": "TMNT: Shredder's Revenge",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Beat 'em up / Co-op",
    "basePrice": 515,
    "sales": {
      "weekly": [
        309,
        360
      ],
      "spring": [
        273,
        324
      ],
      "summer": [
        250,
        309
      ],
      "autumn": [
        266,
        319
      ],
      "winter": [
        245,
        296
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "черепашки ніндзя"
    ]
  },
  {
    "id": "sifu",
    "title": "Sifu",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Fighting",
    "basePrice": 799,
    "sales": {
      "weekly": [
        399,
        479
      ],
      "spring": [
        343,
        423
      ],
      "summer": [
        299,
        399
      ],
      "autumn": [
        333,
        415
      ],
      "winter": [
        283,
        379
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "сіфу"
    ]
  },
  {
    "id": "hifi-rush",
    "title": "Hi-Fi RUSH",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Rhythm",
    "basePrice": 799,
    "sales": {
      "weekly": [
        479,
        559
      ],
      "spring": [
        423,
        503
      ],
      "summer": [
        379,
        479
      ],
      "autumn": [
        413,
        495
      ],
      "winter": [
        363,
        459
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "хай фай раш"
    ]
  },
  {
    "id": "neon-white",
    "title": "Neon White",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Action / Speedrun",
    "basePrice": 515,
    "sales": {
      "weekly": [
        309,
        360
      ],
      "spring": [
        273,
        324
      ],
      "summer": [
        244,
        309
      ],
      "autumn": [
        266,
        319
      ],
      "winter": [
        234,
        296
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "неон вайт"
    ]
  },
  {
    "id": "slime-rancher-2",
    "title": "Slime Rancher 2",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Adventure / Sim",
    "basePrice": 600,
    "sales": {
      "weekly": [
        420,
        480
      ],
      "spring": [
        378,
        438
      ],
      "summer": [
        352,
        420
      ],
      "autumn": [
        371,
        432
      ],
      "winter": [
        346,
        405
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "слайм ранчер 2"
    ]
  },
  {
    "id": "cocoon",
    "title": "COCOON",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Puzzle / Indie",
    "basePrice": 515,
    "sales": {
      "weekly": [
        309,
        360
      ],
      "spring": [
        273,
        324
      ],
      "summer": [
        250,
        309
      ],
      "autumn": [
        266,
        319
      ],
      "winter": [
        245,
        296
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 154
    },
    "aliases": [
      "кокон"
    ]
  },
  {
    "id": "chants-of-sennaar",
    "title": "Chants of Sennaar",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Puzzle / Indie",
    "basePrice": 415,
    "sales": {
      "weekly": [
        270,
        311
      ],
      "spring": [
        241,
        282
      ],
      "summer": [
        223,
        270
      ],
      "autumn": [
        236,
        278
      ],
      "winter": [
        219,
        260
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 124
    },
    "aliases": [
      "сеннаар"
    ]
  },
  {
    "id": "it-takes-two",
    "title": "It Takes Two",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Co-op / Adventure",
    "basePrice": 1199,
    "sales": {
      "weekly": [
        359,
        479
      ],
      "spring": [
        317,
        395
      ],
      "summer": [
        284,
        359
      ],
      "autumn": [
        310,
        383
      ],
      "winter": [
        272,
        344
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "іт тейкс ту"
    ]
  },
  {
    "id": "a-way-out",
    "title": "A Way Out",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Co-op / Story",
    "basePrice": 899,
    "sales": {
      "weekly": [
        179,
        269
      ],
      "spring": [
        148,
        206
      ],
      "summer": [
        123,
        179
      ],
      "autumn": [
        142,
        197
      ],
      "winter": [
        114,
        168
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "е вей аут"
    ]
  },
  {
    "id": "overcooked-ayce",
    "title": "Overcooked! All You Can Eat",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Co-op / Party",
    "basePrice": 799,
    "sales": {
      "weekly": [
        279,
        359
      ],
      "spring": [
        223,
        303
      ],
      "summer": [
        189,
        279
      ],
      "autumn": [
        213,
        295
      ],
      "winter": [
        181,
        259
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "оверкукт"
    ]
  },
  {
    "id": "unravel2",
    "title": "Unravel Two",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Co-op / Platformer",
    "basePrice": 599,
    "sales": {
      "weekly": [
        119,
        179
      ],
      "spring": [
        98,
        137
      ],
      "summer": [
        82,
        119
      ],
      "autumn": [
        94,
        131
      ],
      "winter": [
        76,
        112
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "анревел 2"
    ]
  },
  {
    "id": "sea-of-thieves",
    "title": "Sea of Thieves: 2024 Edition",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Co-op / Adventure",
    "basePrice": 999,
    "sales": {
      "weekly": [
        499,
        599
      ],
      "spring": [
        429,
        529
      ],
      "summer": [
        386,
        499
      ],
      "autumn": [
        417,
        519
      ],
      "winter": [
        376,
        474
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "море злодіїв"
    ]
  },
  {
    "id": "chained-together",
    "title": "Chained Together",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Co-op / Platformer",
    "basePrice": 124,
    "sales": {
      "weekly": [
        99,
        111
      ],
      "spring": [
        90,
        103
      ],
      "summer": [
        83,
        99
      ],
      "autumn": [
        88,
        101
      ],
      "winter": [
        81,
        96
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 62
    },
    "aliases": [
      "чейнд тугезер"
    ]
  },
  {
    "id": "content-warning",
    "title": "Content Warning",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Co-op / Horror",
    "basePrice": 199,
    "sales": {
      "weekly": [
        139,
        159
      ],
      "spring": [
        125,
        145
      ],
      "summer": [
        114,
        139
      ],
      "autumn": [
        112,
        136
      ],
      "winter": [
        110,
        134
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 90
    },
    "aliases": [
      "контент ворнінг"
    ]
  },
  {
    "id": "among-us",
    "title": "Among Us",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Party / Co-op",
    "basePrice": 119,
    "sales": {
      "weekly": [
        71,
        89
      ],
      "spring": [
        63,
        76
      ],
      "summer": [
        56,
        71
      ],
      "autumn": [
        61,
        75
      ],
      "winter": [
        54,
        68
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "амонг ас"
    ]
  },
  {
    "id": "party-animals",
    "title": "Party Animals",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Party / Co-op",
    "basePrice": 415,
    "sales": {
      "weekly": [
        290,
        332
      ],
      "spring": [
        261,
        303
      ],
      "summer": [
        238,
        290
      ],
      "autumn": [
        256,
        298
      ],
      "winter": [
        230,
        280
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 145
    },
    "aliases": [
      "паті анімалс"
    ]
  },
  {
    "id": "pummel-party",
    "title": "Pummel Party",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Party / Co-op",
    "basePrice": 325,
    "sales": {
      "weekly": [
        195,
        227
      ],
      "spring": [
        172,
        205
      ],
      "summer": [
        154,
        195
      ],
      "autumn": [
        168,
        201
      ],
      "winter": [
        148,
        187
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "паммел паті"
    ]
  },
  {
    "id": "gang-beasts",
    "title": "Gang Beasts",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Party / Co-op",
    "basePrice": 415,
    "sales": {
      "weekly": [
        166,
        207
      ],
      "spring": [
        137,
        178
      ],
      "summer": [
        119,
        166
      ],
      "autumn": [
        132,
        174
      ],
      "winter": [
        115,
        156
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "генг бістс"
    ]
  },
  {
    "id": "human-fall-flat",
    "title": "Human Fall Flat",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Co-op / Puzzle",
    "basePrice": 415,
    "sales": {
      "weekly": [
        124,
        166
      ],
      "spring": [
        109,
        137
      ],
      "summer": [
        98,
        124
      ],
      "autumn": [
        107,
        132
      ],
      "winter": [
        94,
        119
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "хюман фол флет"
    ]
  },
  {
    "id": "garrys-mod",
    "title": "Garry's Mod",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Sandbox / Co-op",
    "basePrice": 225,
    "sales": {
      "weekly": [
        135,
        157
      ],
      "spring": [
        119,
        142
      ],
      "summer": [
        102,
        135
      ],
      "autumn": [
        116,
        139
      ],
      "winter": [
        95,
        129
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "gmod",
      "гарріс мод"
    ]
  },
  {
    "id": "wallpaper-engine",
    "title": "Wallpaper Engine",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Utility / App",
    "basePrice": 129,
    "sales": {
      "weekly": [
        103,
        116
      ],
      "spring": [
        98,
        107
      ],
      "summer": [
        94,
        103
      ],
      "autumn": [
        97,
        106
      ],
      "winter": [
        93,
        101
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "волпейпер енджін"
    ]
  },
  {
    "id": "ets2",
    "title": "Euro Truck Simulator 2",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Simulator / Driving",
    "basePrice": 429,
    "sales": {
      "weekly": [
        107,
        171
      ],
      "spring": [
        92,
        126
      ],
      "summer": [
        77,
        107
      ],
      "autumn": [
        89,
        120
      ],
      "winter": [
        71,
        102
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "ets2",
      "євро трак"
    ]
  },
  {
    "id": "ats",
    "title": "American Truck Simulator",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Simulator / Driving",
    "basePrice": 429,
    "sales": {
      "weekly": [
        107,
        171
      ],
      "spring": [
        92,
        126
      ],
      "summer": [
        77,
        107
      ],
      "autumn": [
        89,
        120
      ],
      "winter": [
        71,
        102
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "ats"
    ]
  },
  {
    "id": "beamng",
    "title": "BeamNG.drive",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Simulator / Driving",
    "basePrice": 515,
    "sales": {
      "weekly": [
        412,
        463
      ],
      "spring": [
        394,
        427
      ],
      "summer": [
        377,
        412
      ],
      "autumn": [
        391,
        422
      ],
      "winter": [
        369,
        406
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "бімка",
      "бімнг"
    ]
  },
  {
    "id": "snowrunner",
    "title": "SnowRunner",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Simulator / Driving",
    "basePrice": 699,
    "sales": {
      "weekly": [
        349,
        419
      ],
      "spring": [
        300,
        370
      ],
      "summer": [
        270,
        349
      ],
      "autumn": [
        292,
        363
      ],
      "winter": [
        263,
        332
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "сноураннер"
    ]
  },
  {
    "id": "forza-h5",
    "title": "Forza Horizon 5",
    "kind": "game",
    "parentId": null,
    "editionLabel": "Standard",
    "genre": "Racing / Open World",
    "basePrice": 1199,
    "sales": {
      "weekly": [
        599,
        719
      ],
      "spring": [
        515,
        635
      ],
      "summer": [
        464,
        599
      ],
      "autumn": [
        501,
        623
      ],
      "winter": [
        452,
        569
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "форза 5"
    ]
  },
  {
    "id": "nfs-unbound",
    "title": "Need for Speed Unbound",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Racing",
    "basePrice": 1699,
    "sales": {
      "weekly": [
        254,
        424
      ],
      "spring": [
        194,
        305
      ],
      "summer": [
        156,
        254
      ],
      "autumn": [
        184,
        288
      ],
      "winter": [
        146,
        233
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "нфс анбаунд",
      "nfs"
    ]
  },
  {
    "id": "nfs-heat",
    "title": "Need for Speed Heat",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Racing",
    "basePrice": 1699,
    "sales": {
      "weekly": [
        169,
        339
      ],
      "spring": [
        133,
        220
      ],
      "summer": [
        110,
        169
      ],
      "autumn": [
        127,
        203
      ],
      "winter": [
        103,
        156
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "нфс хіт"
    ]
  },
  {
    "id": "assetto-corsa",
    "title": "Assetto Corsa",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Racing / Sim",
    "basePrice": 415,
    "sales": {
      "weekly": [
        83,
        124
      ],
      "spring": [
        68,
        95
      ],
      "summer": [
        57,
        83
      ],
      "autumn": [
        66,
        91
      ],
      "winter": [
        53,
        78
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "асетто корса"
    ]
  },
  {
    "id": "dirt-rally-2",
    "title": "DiRT Rally 2.0",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Racing / Sim",
    "basePrice": 415,
    "sales": {
      "weekly": [
        103,
        145
      ],
      "spring": [
        89,
        116
      ],
      "summer": [
        78,
        103
      ],
      "autumn": [
        87,
        111
      ],
      "winter": [
        74,
        98
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "дірт ралі 2"
    ]
  },
  {
    "id": "farming-sim-25",
    "title": "Farming Simulator 25",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Simulator",
    "basePrice": 1099,
    "sales": {
      "weekly": [
        879,
        989
      ],
      "spring": [
        802,
        912
      ],
      "summer": [
        742,
        879
      ],
      "autumn": [
        789,
        901
      ],
      "winter": [
        720,
        852
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 330
    },
    "aliases": [
      "ферма 25"
    ]
  },
  {
    "id": "house-flipper-2",
    "title": "House Flipper 2",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Simulator",
    "basePrice": 740,
    "sales": {
      "weekly": [
        518,
        592
      ],
      "spring": [
        466,
        540
      ],
      "summer": [
        426,
        518
      ],
      "autumn": [
        457,
        533
      ],
      "winter": [
        411,
        500
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 222
    },
    "aliases": [
      "хаус фліппер 2"
    ]
  },
  {
    "id": "powerwash-sim",
    "title": "PowerWash Simulator",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Simulator / Co-op",
    "basePrice": 515,
    "sales": {
      "weekly": [
        360,
        412
      ],
      "spring": [
        324,
        376
      ],
      "summer": [
        296,
        360
      ],
      "autumn": [
        318,
        370
      ],
      "winter": [
        286,
        347
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "павервош"
    ]
  },
  {
    "id": "supermarket-sim",
    "title": "Supermarket Simulator",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Simulator / Indie",
    "basePrice": 279,
    "sales": {
      "weekly": [
        209,
        237
      ],
      "spring": [
        189,
        217
      ],
      "summer": [
        174,
        209
      ],
      "autumn": [
        186,
        215
      ],
      "winter": [
        168,
        202
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 126
    },
    "aliases": [
      "супермаркет"
    ]
  },
  {
    "id": "schedule-1",
    "title": "Schedule I",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Simulator / Co-op",
    "basePrice": 415,
    "sales": {
      "weekly": [
        352,
        394
      ],
      "spring": [
        323,
        365
      ],
      "summer": [
        306,
        352
      ],
      "autumn": [
        318,
        360
      ],
      "winter": [
        302,
        342
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 208
    },
    "aliases": [
      "скеджул 1"
    ]
  },
  {
    "id": "teardown",
    "title": "Teardown",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Sandbox / Physics",
    "basePrice": 600,
    "sales": {
      "weekly": [
        300,
        360
      ],
      "spring": [
        258,
        318
      ],
      "summer": [
        232,
        300
      ],
      "autumn": [
        251,
        312
      ],
      "winter": [
        226,
        285
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "тірдаун"
    ]
  },
  {
    "id": "people-playground",
    "title": "People Playground",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Sandbox / Physics",
    "basePrice": 225,
    "sales": {
      "weekly": [
        45,
        78
      ],
      "spring": [
        29,
        55
      ],
      "summer": [
        22,
        45
      ],
      "autumn": [
        26,
        52
      ],
      "winter": [
        21,
        39
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "піпл плейграунд"
    ]
  },
  {
    "id": "planet-zoo",
    "title": "Planet Zoo",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Management / Sim",
    "basePrice": 899,
    "sales": {
      "weekly": [
        269,
        359
      ],
      "spring": [
        238,
        296
      ],
      "summer": [
        213,
        269
      ],
      "autumn": [
        232,
        287
      ],
      "winter": [
        204,
        258
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "планет зу"
    ]
  },
  {
    "id": "jurassic-world-2",
    "title": "Jurassic World Evolution 2",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Management / Sim",
    "basePrice": 1125,
    "sales": {
      "weekly": [
        225,
        337
      ],
      "spring": [
        185,
        259
      ],
      "summer": [
        154,
        225
      ],
      "autumn": [
        178,
        247
      ],
      "winter": [
        143,
        211
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "юрасік 2"
    ]
  },
  {
    "id": "tekken8",
    "title": "TEKKEN 8",
    "kind": "game",
    "parentId": null,
    "editionLabel": "Standard",
    "genre": "Fighting",
    "basePrice": 1699,
    "sales": {
      "weekly": [
        934,
        1104
      ],
      "spring": [
        815,
        985
      ],
      "summer": [
        743,
        934
      ],
      "autumn": [
        795,
        968
      ],
      "winter": [
        726,
        892
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 425
    },
    "aliases": [
      "теккен 8"
    ]
  },
  {
    "id": "sf6",
    "title": "Street Fighter 6",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Fighting",
    "basePrice": 1499,
    "sales": {
      "weekly": [
        749,
        899
      ],
      "spring": [
        696,
        794
      ],
      "summer": [
        655,
        749
      ],
      "autumn": [
        688,
        779
      ],
      "winter": [
        640,
        730
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 375
    },
    "aliases": [
      "стріт файтер 6"
    ]
  },
  {
    "id": "mk1",
    "title": "Mortal Kombat 1",
    "kind": "game",
    "parentId": null,
    "editionLabel": "Standard",
    "genre": "Fighting",
    "basePrice": 1499,
    "sales": {
      "weekly": [
        599,
        749
      ],
      "spring": [
        494,
        644
      ],
      "summer": [
        430,
        599
      ],
      "autumn": [
        476,
        629
      ],
      "winter": [
        415,
        562
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 270
    },
    "aliases": [
      "мк1",
      "мортал комбат 1"
    ]
  },
  {
    "id": "mk11",
    "title": "Mortal Kombat 11",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Fighting",
    "basePrice": 1199,
    "sales": {
      "weekly": [
        179,
        299
      ],
      "spring": [
        137,
        215
      ],
      "summer": [
        112,
        179
      ],
      "autumn": [
        130,
        203
      ],
      "winter": [
        106,
        164
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "мк11",
      "мортал комбат 11"
    ]
  },
  {
    "id": "guilty-gear-strive",
    "title": "GUILTY GEAR -STRIVE-",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Fighting",
    "basePrice": 899,
    "sales": {
      "weekly": [
        449,
        539
      ],
      "spring": [
        386,
        476
      ],
      "summer": [
        348,
        449
      ],
      "autumn": [
        375,
        467
      ],
      "winter": [
        339,
        426
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "гілті гір"
    ]
  },
  {
    "id": "eafc25",
    "title": "EA SPORTS FC 25",
    "kind": "game",
    "parentId": null,
    "editionLabel": null,
    "genre": "Sports",
    "basePrice": 1699,
    "sales": {
      "weekly": [
        679,
        849
      ],
      "spring": [
        500,
        670
      ],
      "summer": [
        382,
        594
      ],
      "autumn": [
        470,
        645
      ],
      "winter": [
        348,
        552
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 15,
      "floorPrice": 170
    },
    "aliases": [
      "фіфа 25",
      "fc 25"
    ]
  },
  {
    "id": "cyberpunk-ultimate",
    "title": "Cyberpunk 2077: Ultimate Edition",
    "kind": "edition",
    "parentId": "cyberpunk",
    "editionLabel": "Ultimate Edition",
    "genre": "RPG / Open World",
    "basePrice": 1699,
    "sales": {
      "weekly": [
        1053,
        1223
      ],
      "spring": [
        934,
        1104
      ],
      "summer": [
        850,
        1019
      ],
      "autumn": [
        900,
        1053
      ],
      "winter": [
        816,
        951
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 595
    },
    "aliases": [
      "cp2077 ultimate",
      "кіберпанк ультімейт"
    ]
  },
  {
    "id": "stalker2-deluxe",
    "title": "S.T.A.L.K.E.R. 2: Deluxe Edition",
    "kind": "edition",
    "parentId": "stalker2",
    "editionLabel": "Deluxe Edition",
    "genre": "FPS / Survival",
    "basePrice": 1899,
    "sales": {
      "weekly": [
        1519,
        1709
      ],
      "spring": [
        1424,
        1614
      ],
      "summer": [
        1329,
        1557
      ],
      "autumn": [
        1367,
        1595
      ],
      "winter": [
        1234,
        1481
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 665
    },
    "aliases": [
      "сталкер 2 делюкс"
    ]
  },
  {
    "id": "stalker2-ultimate",
    "title": "S.T.A.L.K.E.R. 2: Ultimate Edition",
    "kind": "edition",
    "parentId": "stalker2",
    "editionLabel": "Ultimate Edition",
    "genre": "FPS / Survival",
    "basePrice": 2549,
    "sales": {
      "weekly": [
        2039,
        2294
      ],
      "spring": [
        1912,
        2167
      ],
      "summer": [
        1784,
        2090
      ],
      "autumn": [
        1835,
        2141
      ],
      "winter": [
        1657,
        1988
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 892
    },
    "aliases": [
      "сталкер 2 ультімейт"
    ]
  },
  {
    "id": "baldursgate3-deluxe",
    "title": "Baldur's Gate 3 - Digital Deluxe Edition",
    "kind": "edition",
    "parentId": "baldursgate3",
    "editionLabel": "Digital Deluxe",
    "genre": "CRPG",
    "basePrice": 1749,
    "sales": {
      "weekly": [
        1487,
        1574
      ],
      "spring": [
        1399,
        1539
      ],
      "summer": [
        1312,
        1487
      ],
      "autumn": [
        1364,
        1504
      ],
      "winter": [
        1259,
        1434
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 787
    },
    "aliases": [
      "bg3 deluxe"
    ]
  },
  {
    "id": "witcher3-complete",
    "title": "The Witcher 3: Wild Hunt - Complete Edition",
    "kind": "edition",
    "parentId": "witcher3",
    "editionLabel": "Complete Edition",
    "genre": "RPG / Open World",
    "basePrice": 999,
    "sales": {
      "weekly": [
        300,
        400
      ],
      "spring": [
        250,
        320
      ],
      "summer": [
        200,
        250
      ],
      "autumn": [
        220,
        300
      ],
      "winter": [
        200,
        250
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "відьмак 3 повне видання",
      "witcher 3 goty"
    ]
  },
  {
    "id": "eldenring-sote-ed",
    "title": "ELDEN RING Shadow of the Erdtree Edition",
    "kind": "edition",
    "parentId": "eldenring",
    "editionLabel": "Shadow of the Erdtree Ed.",
    "genre": "Soulslike / Action",
    "basePrice": 2399,
    "sales": {
      "weekly": [
        1799,
        2039
      ],
      "spring": [
        1679,
        1919
      ],
      "summer": [
        1559,
        1799
      ],
      "autumn": [
        1631,
        1871
      ],
      "winter": [
        1439,
        1727
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 1008
    },
    "aliases": [
      "елден рінг повне видання"
    ]
  },
  {
    "id": "rdr2-ultimate",
    "title": "Red Dead Redemption 2: Ultimate Edition",
    "kind": "edition",
    "parentId": "rdr2",
    "editionLabel": "Ultimate Edition",
    "genre": "Open World / Action",
    "basePrice": 1999,
    "sales": {
      "weekly": [
        800,
        1000
      ],
      "spring": [
        700,
        840
      ],
      "summer": [
        600,
        700
      ],
      "autumn": [
        660,
        800
      ],
      "winter": [
        560,
        700
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "рдр 2 ультімейт"
    ]
  },
  {
    "id": "doometernal-deluxe",
    "title": "DOOM Eternal Deluxe Edition",
    "kind": "edition",
    "parentId": "doometernal",
    "editionLabel": "Deluxe Edition",
    "genre": "FPS / Action",
    "basePrice": 1499,
    "sales": {
      "weekly": [
        525,
        675
      ],
      "spring": [
        450,
        570
      ],
      "summer": [
        375,
        495
      ],
      "autumn": [
        375,
        525
      ],
      "winter": [
        330,
        450
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "дум етернал делюкс"
    ]
  },
  {
    "id": "hogwarts-deluxe",
    "title": "Hogwarts Legacy: Digital Deluxe Edition",
    "kind": "edition",
    "parentId": "hogwarts",
    "editionLabel": "Digital Deluxe",
    "genre": "RPG / Fantasy",
    "basePrice": 1849,
    "sales": {
      "weekly": [
        740,
        924
      ],
      "spring": [
        647,
        832
      ],
      "summer": [
        555,
        740
      ],
      "autumn": [
        592,
        777
      ],
      "winter": [
        462,
        647
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 333
    },
    "aliases": [
      "гогвартс делюкс"
    ]
  },
  {
    "id": "skyrim-anniversary",
    "title": "The Elder Scrolls V: Skyrim Anniversary Edition",
    "kind": "edition",
    "parentId": "skyrimse",
    "editionLabel": "Anniversary Edition",
    "genre": "RPG / Open World",
    "basePrice": 1199,
    "sales": {
      "weekly": [
        480,
        600
      ],
      "spring": [
        420,
        504
      ],
      "summer": [
        396,
        480
      ],
      "autumn": [
        420,
        504
      ],
      "winter": [
        360,
        456
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "скайрім аніверсарі"
    ]
  },
  {
    "id": "metro-exodus-gold",
    "title": "Metro Exodus - Gold Edition",
    "kind": "edition",
    "parentId": "metro-exodus",
    "editionLabel": "Gold Edition",
    "genre": "FPS / Survival",
    "basePrice": 899,
    "sales": {
      "weekly": [
        225,
        315
      ],
      "spring": [
        180,
        252
      ],
      "summer": [
        135,
        198
      ],
      "autumn": [
        162,
        225
      ],
      "winter": [
        135,
        180
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "метро ексодус голд"
    ]
  },
  {
    "id": "kingdom-come-2-gold",
    "title": "Kingdom Come: Deliverance II Gold Edition",
    "kind": "edition",
    "parentId": "kingdom-come-2",
    "editionLabel": "Gold Edition",
    "genre": "RPG / Historical",
    "basePrice": 2099,
    "sales": {
      "weekly": [
        1679,
        1889
      ],
      "spring": [
        1574,
        1784
      ],
      "summer": [
        1469,
        1679
      ],
      "autumn": [
        1511,
        1721
      ],
      "winter": [
        1364,
        1595
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 672
    },
    "aliases": [
      "kcd2 gold"
    ]
  },
  {
    "id": "space-marine-2-ultra",
    "title": "Warhammer 40,000: Space Marine 2 - Ultra Edition",
    "kind": "edition",
    "parentId": "space-marine-2",
    "editionLabel": "Ultra Edition",
    "genre": "Action / Co-op",
    "basePrice": 2199,
    "sales": {
      "weekly": [
        1649,
        1869
      ],
      "spring": [
        1539,
        1759
      ],
      "summer": [
        1429,
        1649
      ],
      "autumn": [
        1495,
        1715
      ],
      "winter": [
        1319,
        1583
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 660
    },
    "aliases": [
      "спейс марін 2 ультра"
    ]
  },
  {
    "id": "re4-gold",
    "title": "Resident Evil 4 Gold Edition",
    "kind": "edition",
    "parentId": "re4-remake",
    "editionLabel": "Gold Edition",
    "genre": "Horror / Action",
    "basePrice": 1499,
    "sales": {
      "weekly": [
        899,
        1049
      ],
      "spring": [
        824,
        974
      ],
      "summer": [
        750,
        899
      ],
      "autumn": [
        720,
        869
      ],
      "winter": [
        675,
        824
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 420
    },
    "aliases": [
      "re4 gold"
    ]
  },
  {
    "id": "forza-h5-premium",
    "title": "Forza Horizon 5 Premium Edition",
    "kind": "edition",
    "parentId": "forza-h5",
    "editionLabel": "Premium Edition",
    "genre": "Racing / Open World",
    "basePrice": 1899,
    "sales": {
      "weekly": [
        1044,
        1234
      ],
      "spring": [
        950,
        1101
      ],
      "summer": [
        855,
        987
      ],
      "autumn": [
        912,
        1044
      ],
      "winter": [
        855,
        950
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "форза 5 преміум"
    ]
  },
  {
    "id": "civ6-anthology",
    "title": "Sid Meier's Civilization VI Anthology",
    "kind": "edition",
    "parentId": "civ6",
    "editionLabel": "Anthology",
    "genre": "Strategy / 4X",
    "basePrice": 1999,
    "sales": {
      "weekly": [
        500,
        700
      ],
      "spring": [
        400,
        560
      ],
      "summer": [
        300,
        440
      ],
      "autumn": [
        360,
        500
      ],
      "winter": [
        280,
        400
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "цивілізація 6 антологія"
    ]
  },
  {
    "id": "diablo4-voh-bundle",
    "title": "Diablo IV: Expansion Bundle",
    "kind": "edition",
    "parentId": "diablo4",
    "editionLabel": "Vessel of Hatred Bundle",
    "genre": "Action RPG",
    "basePrice": 2499,
    "sales": {
      "weekly": [
        1699,
        1949
      ],
      "spring": [
        1549,
        1799
      ],
      "summer": [
        1374,
        1624
      ],
      "autumn": [
        1449,
        1699
      ],
      "winter": [
        1250,
        1549
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 800
    },
    "aliases": [
      "діабло 4 бандл"
    ]
  },
  {
    "id": "ac-odyssey-ultimate",
    "title": "Assassin's Creed Odyssey - Ultimate Edition",
    "kind": "edition",
    "parentId": "ac-odyssey",
    "editionLabel": "Ultimate Edition",
    "genre": "Action RPG / Open World",
    "basePrice": 1749,
    "sales": {
      "weekly": [
        437,
        612
      ],
      "spring": [
        350,
        490
      ],
      "summer": [
        315,
        437
      ],
      "autumn": [
        350,
        490
      ],
      "winter": [
        262,
        385
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "асасін одіссея ультімейт"
    ]
  },
  {
    "id": "ac-valhalla-complete",
    "title": "Assassin's Creed Valhalla - Complete Edition",
    "kind": "edition",
    "parentId": "ac-valhalla",
    "editionLabel": "Complete Edition",
    "genre": "Action RPG / Open World",
    "basePrice": 2149,
    "sales": {
      "weekly": [
        645,
        860
      ],
      "spring": [
        537,
        709
      ],
      "summer": [
        473,
        602
      ],
      "autumn": [
        537,
        688
      ],
      "winter": [
        430,
        559
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "асасін вальгалла повне"
    ]
  },
  {
    "id": "tekken8-ultimate",
    "title": "TEKKEN 8 - Ultimate Edition",
    "kind": "edition",
    "parentId": "tekken8",
    "editionLabel": "Ultimate Edition",
    "genre": "Fighting",
    "basePrice": 2499,
    "sales": {
      "weekly": [
        1499,
        1799
      ],
      "spring": [
        1374,
        1624
      ],
      "summer": [
        1250,
        1499
      ],
      "autumn": [
        1299,
        1549
      ],
      "winter": [
        1125,
        1399
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 700
    },
    "aliases": [
      "теккен 8 ультімейт"
    ]
  },
  {
    "id": "mk1-khaos-reigns",
    "title": "Mortal Kombat 1: Khaos Reigns Kollection",
    "kind": "edition",
    "parentId": "mk1",
    "editionLabel": "Khaos Reigns Kollection",
    "genre": "Fighting",
    "basePrice": 2199,
    "sales": {
      "weekly": [
        990,
        1275
      ],
      "spring": [
        880,
        1143
      ],
      "summer": [
        770,
        990
      ],
      "autumn": [
        836,
        1056
      ],
      "winter": [
        660,
        924
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 440
    },
    "aliases": [
      "мк1 повне видання"
    ]
  },
  {
    "id": "dlc-cp-phantom",
    "title": "Cyberpunk 2077: Phantom Liberty",
    "kind": "dlc",
    "parentId": "cyberpunk",
    "editionLabel": null,
    "genre": "DLC / RPG",
    "basePrice": 799,
    "sales": {
      "weekly": [
        599,
        679
      ],
      "spring": [
        575,
        655
      ],
      "summer": [
        543,
        623
      ],
      "autumn": [
        559,
        639
      ],
      "winter": [
        519,
        599
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 320
    },
    "aliases": [
      "фантом ліберті",
      "phantom liberty"
    ]
  },
  {
    "id": "dlc-er-sote",
    "title": "ELDEN RING Shadow of the Erdtree",
    "kind": "dlc",
    "parentId": "eldenring",
    "editionLabel": null,
    "genre": "DLC / Soulslike",
    "basePrice": 1199,
    "sales": {
      "weekly": [
        959,
        1079
      ],
      "spring": [
        899,
        1019
      ],
      "summer": [
        839,
        959
      ],
      "autumn": [
        863,
        983
      ],
      "winter": [
        779,
        899
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 540
    },
    "aliases": [
      "shadow of the erdtree",
      "тінь дерева"
    ]
  },
  {
    "id": "dlc-w3-hos",
    "title": "The Witcher 3: Hearts of Stone",
    "kind": "dlc",
    "parentId": "witcher3",
    "editionLabel": null,
    "genre": "DLC / RPG",
    "basePrice": 249,
    "sales": {
      "weekly": [
        87,
        112
      ],
      "spring": [
        75,
        95
      ],
      "summer": [
        70,
        87
      ],
      "autumn": [
        75,
        95
      ],
      "winter": [
        62,
        80
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "кам'яні серця",
      "hearts of stone"
    ]
  },
  {
    "id": "dlc-w3-baw",
    "title": "The Witcher 3: Blood and Wine",
    "kind": "dlc",
    "parentId": "witcher3",
    "editionLabel": null,
    "genre": "DLC / RPG",
    "basePrice": 449,
    "sales": {
      "weekly": [
        157,
        202
      ],
      "spring": [
        135,
        171
      ],
      "summer": [
        126,
        157
      ],
      "autumn": [
        135,
        171
      ],
      "winter": [
        112,
        144
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "кров і вино",
      "blood and wine"
    ]
  },
  {
    "id": "dlc-doom-tag1",
    "title": "DOOM Eternal: The Ancient Gods - Part One",
    "kind": "dlc",
    "parentId": "doometernal",
    "editionLabel": null,
    "genre": "DLC / FPS",
    "basePrice": 499,
    "sales": {
      "weekly": [
        200,
        250
      ],
      "spring": [
        175,
        225
      ],
      "summer": [
        165,
        200
      ],
      "autumn": [
        175,
        210
      ],
      "winter": [
        150,
        190
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "ancient gods 1"
    ]
  },
  {
    "id": "dlc-doom-tag2",
    "title": "DOOM Eternal: The Ancient Gods - Part Two",
    "kind": "dlc",
    "parentId": "doometernal",
    "editionLabel": null,
    "genre": "DLC / FPS",
    "basePrice": 499,
    "sales": {
      "weekly": [
        200,
        250
      ],
      "spring": [
        175,
        225
      ],
      "summer": [
        165,
        200
      ],
      "autumn": [
        175,
        210
      ],
      "winter": [
        150,
        190
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "ancient gods 2"
    ]
  },
  {
    "id": "dlc-factorio-sa",
    "title": "Factorio: Space Age",
    "kind": "dlc",
    "parentId": "factorio",
    "editionLabel": null,
    "genre": "DLC / Automation",
    "basePrice": 700,
    "sales": {
      "weekly": [
        700,
        700
      ],
      "spring": [
        700,
        700
      ],
      "summer": [
        700,
        700
      ],
      "autumn": [
        700,
        700
      ],
      "winter": [
        700,
        700
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "факторіо спейс ейдж",
      "space age"
    ]
  },
  {
    "id": "dlc-metro-colonels",
    "title": "Metro Exodus - The Two Colonels",
    "kind": "dlc",
    "parentId": "metro-exodus",
    "editionLabel": null,
    "genre": "DLC / FPS",
    "basePrice": 189,
    "sales": {
      "weekly": [
        66,
        85
      ],
      "spring": [
        57,
        76
      ],
      "summer": [
        47,
        66
      ],
      "autumn": [
        53,
        72
      ],
      "winter": [
        42,
        60
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "два полковники"
    ]
  },
  {
    "id": "dlc-metro-sam",
    "title": "Metro Exodus - Sam's Story",
    "kind": "dlc",
    "parentId": "metro-exodus",
    "editionLabel": null,
    "genre": "DLC / FPS",
    "basePrice": 349,
    "sales": {
      "weekly": [
        122,
        157
      ],
      "spring": [
        105,
        140
      ],
      "summer": [
        87,
        122
      ],
      "autumn": [
        98,
        133
      ],
      "winter": [
        77,
        112
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "історія сема"
    ]
  },
  {
    "id": "dlc-re4-sw",
    "title": "Resident Evil 4 - Separate Ways",
    "kind": "dlc",
    "parentId": "re4-remake",
    "editionLabel": null,
    "genre": "DLC / Horror",
    "basePrice": 299,
    "sales": {
      "weekly": [
        209,
        245
      ],
      "spring": [
        194,
        233
      ],
      "summer": [
        179,
        215
      ],
      "autumn": [
        164,
        203
      ],
      "winter": [
        164,
        203
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 120
    },
    "aliases": [
      "separate ways"
    ]
  },
  {
    "id": "dlc-ds3-aoa",
    "title": "DARK SOULS III - Ashes of Ariandel",
    "kind": "dlc",
    "parentId": "dark-souls-3",
    "editionLabel": null,
    "genre": "DLC / Soulslike",
    "basePrice": 399,
    "sales": {
      "weekly": [
        219,
        259
      ],
      "spring": [
        200,
        231
      ],
      "summer": [
        200,
        219
      ],
      "autumn": [
        200,
        231
      ],
      "winter": [
        192,
        219
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "аріандєль"
    ]
  },
  {
    "id": "dlc-ds3-rc",
    "title": "DARK SOULS III - The Ringed City",
    "kind": "dlc",
    "parentId": "dark-souls-3",
    "editionLabel": null,
    "genre": "DLC / Soulslike",
    "basePrice": 399,
    "sales": {
      "weekly": [
        219,
        259
      ],
      "spring": [
        200,
        231
      ],
      "summer": [
        200,
        219
      ],
      "autumn": [
        200,
        231
      ],
      "winter": [
        192,
        219
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "рінгд сіті"
    ]
  },
  {
    "id": "dlc-mhw-iceborne",
    "title": "Monster Hunter World: Iceborne",
    "kind": "dlc",
    "parentId": "monster-hunter-world",
    "editionLabel": null,
    "genre": "DLC / Action RPG",
    "basePrice": 999,
    "sales": {
      "weekly": [
        400,
        500
      ],
      "spring": [
        350,
        420
      ],
      "summer": [
        300,
        380
      ],
      "autumn": [
        330,
        420
      ],
      "winter": [
        250,
        350
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "айсборн",
      "iceborne"
    ]
  },
  {
    "id": "dlc-mhr-sunbreak",
    "title": "Monster Hunter Rise: Sunbreak",
    "kind": "dlc",
    "parentId": "monster-hunter-rise",
    "editionLabel": null,
    "genre": "DLC / Action RPG",
    "basePrice": 999,
    "sales": {
      "weekly": [
        400,
        500
      ],
      "spring": [
        350,
        420
      ],
      "summer": [
        300,
        380
      ],
      "autumn": [
        330,
        420
      ],
      "winter": [
        250,
        350
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "санбрейк",
      "sunbreak"
    ]
  },
  {
    "id": "dlc-d4-voh",
    "title": "Diablo IV: Vessel of Hatred",
    "kind": "dlc",
    "parentId": "diablo4",
    "editionLabel": null,
    "genre": "DLC / Action RPG",
    "basePrice": 1299,
    "sales": {
      "weekly": [
        935,
        1065
      ],
      "spring": [
        883,
        1013
      ],
      "summer": [
        779,
        935
      ],
      "autumn": [
        805,
        961
      ],
      "winter": [
        714,
        883
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 10,
      "floorPrice": 455
    },
    "aliases": [
      "vessel of hatred"
    ]
  },
  {
    "id": "dlc-outer-wilds-eote",
    "title": "Outer Wilds - Echoes of the Eye",
    "kind": "dlc",
    "parentId": "outer-wilds",
    "editionLabel": null,
    "genre": "DLC / Adventure",
    "basePrice": 325,
    "sales": {
      "weekly": [
        211,
        244
      ],
      "spring": [
        195,
        227
      ],
      "summer": [
        179,
        211
      ],
      "autumn": [
        188,
        221
      ],
      "winter": [
        179,
        211
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "echoes of the eye"
    ]
  },
  {
    "id": "dlc-cuphead-dlc",
    "title": "Cuphead - The Delicious Last Course",
    "kind": "dlc",
    "parentId": "cuphead",
    "editionLabel": null,
    "genre": "DLC / Platformer",
    "basePrice": 179,
    "sales": {
      "weekly": [
        129,
        147
      ],
      "spring": [
        125,
        140
      ],
      "summer": [
        116,
        134
      ],
      "autumn": [
        122,
        140
      ],
      "winter": [
        116,
        134
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "cuphead dlc"
    ]
  },
  {
    "id": "dlc-xcom2-wotc",
    "title": "XCOM 2: War of the Chosen",
    "kind": "dlc",
    "parentId": "xcom2",
    "editionLabel": null,
    "genre": "DLC / Strategy",
    "basePrice": 799,
    "sales": {
      "weekly": [
        144,
        200
      ],
      "spring": [
        120,
        176
      ],
      "summer": [
        80,
        128
      ],
      "autumn": [
        96,
        144
      ],
      "winter": [
        80,
        120
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "war of the chosen"
    ]
  },
  {
    "id": "dlc-isaac-repentance",
    "title": "The Binding of Isaac: Repentance",
    "kind": "dlc",
    "parentId": "binding-of-isaac",
    "editionLabel": null,
    "genre": "DLC / Roguelike",
    "basePrice": 325,
    "sales": {
      "weekly": [
        211,
        244
      ],
      "spring": [
        195,
        227
      ],
      "summer": [
        179,
        211
      ],
      "autumn": [
        188,
        221
      ],
      "winter": [
        162,
        202
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "репентанс",
      "repentance"
    ]
  },
  {
    "id": "dlc-ror2-sotv",
    "title": "Risk of Rain 2: Survivors of the Void",
    "kind": "dlc",
    "parentId": "risk-of-rain-2",
    "editionLabel": null,
    "genre": "DLC / Roguelike",
    "basePrice": 325,
    "sales": {
      "weekly": [
        195,
        227
      ],
      "spring": [
        179,
        211
      ],
      "summer": [
        162,
        195
      ],
      "autumn": [
        169,
        202
      ],
      "winter": [
        156,
        188
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "survivors of the void"
    ]
  },
  {
    "id": "dlc-ror2-sots",
    "title": "Risk of Rain 2: Seekers of the Storm",
    "kind": "dlc",
    "parentId": "risk-of-rain-2",
    "editionLabel": null,
    "genre": "DLC / Roguelike",
    "basePrice": 325,
    "sales": {
      "weekly": [
        244,
        276
      ],
      "spring": [
        227,
        260
      ],
      "summer": [
        211,
        244
      ],
      "autumn": [
        221,
        254
      ],
      "winter": [
        195,
        234
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 146
    },
    "aliases": [
      "seekers of the storm"
    ]
  },
  {
    "id": "dlc-dc-castlevania",
    "title": "Dead Cells: Return to Castlevania",
    "kind": "dlc",
    "parentId": "dead-cells",
    "editionLabel": null,
    "genre": "DLC / Roguelike",
    "basePrice": 225,
    "sales": {
      "weekly": [
        146,
        169
      ],
      "spring": [
        135,
        158
      ],
      "summer": [
        124,
        146
      ],
      "autumn": [
        130,
        153
      ],
      "winter": [
        112,
        140
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "кастлванія"
    ]
  },
  {
    "id": "dlc-dc-queen",
    "title": "Dead Cells: The Queen and the Sea",
    "kind": "dlc",
    "parentId": "dead-cells",
    "editionLabel": null,
    "genre": "DLC / Roguelike",
    "basePrice": 119,
    "sales": {
      "weekly": [
        65,
        77
      ],
      "spring": [
        60,
        71
      ],
      "summer": [
        54,
        65
      ],
      "autumn": [
        57,
        69
      ],
      "winter": [
        54,
        65
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "queen and the sea"
    ]
  },
  {
    "id": "dlc-dc-fatal",
    "title": "Dead Cells: Fatal Falls",
    "kind": "dlc",
    "parentId": "dead-cells",
    "editionLabel": null,
    "genre": "DLC / Roguelike",
    "basePrice": 119,
    "sales": {
      "weekly": [
        65,
        77
      ],
      "spring": [
        60,
        71
      ],
      "summer": [
        54,
        65
      ],
      "autumn": [
        57,
        69
      ],
      "winter": [
        54,
        65
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "fatal falls"
    ]
  },
  {
    "id": "dlc-fh5-rally",
    "title": "Forza Horizon 5 Rally Adventure",
    "kind": "dlc",
    "parentId": "forza-h5",
    "editionLabel": null,
    "genre": "DLC / Racing",
    "basePrice": 449,
    "sales": {
      "weekly": [
        247,
        292
      ],
      "spring": [
        224,
        269
      ],
      "summer": [
        202,
        247
      ],
      "autumn": [
        216,
        260
      ],
      "winter": [
        202,
        233
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "forza rally"
    ]
  },
  {
    "id": "dlc-fh5-hotwheels",
    "title": "Forza Horizon 5: Hot Wheels",
    "kind": "dlc",
    "parentId": "forza-h5",
    "editionLabel": null,
    "genre": "DLC / Racing",
    "basePrice": 449,
    "sales": {
      "weekly": [
        247,
        292
      ],
      "spring": [
        224,
        269
      ],
      "summer": [
        202,
        247
      ],
      "autumn": [
        216,
        260
      ],
      "winter": [
        202,
        233
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "forza hot wheels"
    ]
  },
  {
    "id": "dlc-rw-royalty",
    "title": "RimWorld - Royalty",
    "kind": "dlc",
    "parentId": "rimworld",
    "editionLabel": null,
    "genre": "DLC / Strategy",
    "basePrice": 415,
    "sales": {
      "weekly": [
        340,
        374
      ],
      "spring": [
        332,
        365
      ],
      "summer": [
        324,
        353
      ],
      "autumn": [
        332,
        357
      ],
      "winter": [
        311,
        353
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "рімворлд роялті"
    ]
  },
  {
    "id": "dlc-rw-ideology",
    "title": "RimWorld - Ideology",
    "kind": "dlc",
    "parentId": "rimworld",
    "editionLabel": null,
    "genre": "DLC / Strategy",
    "basePrice": 415,
    "sales": {
      "weekly": [
        340,
        374
      ],
      "spring": [
        332,
        365
      ],
      "summer": [
        324,
        353
      ],
      "autumn": [
        332,
        357
      ],
      "winter": [
        311,
        353
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "рімворлд ідеологія"
    ]
  },
  {
    "id": "dlc-rw-biotech",
    "title": "RimWorld - Biotech",
    "kind": "dlc",
    "parentId": "rimworld",
    "editionLabel": null,
    "genre": "DLC / Strategy",
    "basePrice": 515,
    "sales": {
      "weekly": [
        438,
        474
      ],
      "spring": [
        422,
        464
      ],
      "summer": [
        412,
        453
      ],
      "autumn": [
        422,
        453
      ],
      "winter": [
        402,
        438
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "рімворлд біотех"
    ]
  },
  {
    "id": "dlc-rw-anomaly",
    "title": "RimWorld - Anomaly",
    "kind": "dlc",
    "parentId": "rimworld",
    "editionLabel": null,
    "genre": "DLC / Strategy",
    "basePrice": 515,
    "sales": {
      "weekly": [
        453,
        489
      ],
      "spring": [
        438,
        474
      ],
      "summer": [
        422,
        464
      ],
      "autumn": [
        422,
        464
      ],
      "winter": [
        412,
        453
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 371
    },
    "aliases": [
      "рімворлд аномалія"
    ]
  },
  {
    "id": "dlc-stel-utopia",
    "title": "Stellaris: Utopia",
    "kind": "dlc",
    "parentId": "stellaris",
    "editionLabel": null,
    "genre": "DLC / Grand Strategy",
    "basePrice": 415,
    "sales": {
      "weekly": [
        208,
        241
      ],
      "spring": [
        187,
        216
      ],
      "summer": [
        166,
        208
      ],
      "autumn": [
        187,
        216
      ],
      "winter": [
        166,
        208
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "утопія"
    ]
  },
  {
    "id": "dlc-stel-apocalypse",
    "title": "Stellaris: Apocalypse",
    "kind": "dlc",
    "parentId": "stellaris",
    "editionLabel": null,
    "genre": "DLC / Grand Strategy",
    "basePrice": 415,
    "sales": {
      "weekly": [
        208,
        241
      ],
      "spring": [
        187,
        216
      ],
      "summer": [
        166,
        208
      ],
      "autumn": [
        187,
        216
      ],
      "winter": [
        166,
        208
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "апокаліпсис"
    ]
  },
  {
    "id": "dlc-stel-megacorp",
    "title": "Stellaris: MegaCorp",
    "kind": "dlc",
    "parentId": "stellaris",
    "editionLabel": null,
    "genre": "DLC / Grand Strategy",
    "basePrice": 415,
    "sales": {
      "weekly": [
        208,
        241
      ],
      "spring": [
        187,
        216
      ],
      "summer": [
        166,
        208
      ],
      "autumn": [
        187,
        216
      ],
      "winter": [
        166,
        208
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "мегакорп"
    ]
  },
  {
    "id": "dlc-stel-federations",
    "title": "Stellaris: Federations",
    "kind": "dlc",
    "parentId": "stellaris",
    "editionLabel": null,
    "genre": "DLC / Grand Strategy",
    "basePrice": 415,
    "sales": {
      "weekly": [
        208,
        241
      ],
      "spring": [
        187,
        216
      ],
      "summer": [
        166,
        208
      ],
      "autumn": [
        187,
        216
      ],
      "winter": [
        166,
        208
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "федерації"
    ]
  },
  {
    "id": "dlc-stel-nemesis",
    "title": "Stellaris: Nemesis",
    "kind": "dlc",
    "parentId": "stellaris",
    "editionLabel": null,
    "genre": "DLC / Grand Strategy",
    "basePrice": 415,
    "sales": {
      "weekly": [
        228,
        270
      ],
      "spring": [
        208,
        241
      ],
      "summer": [
        187,
        216
      ],
      "autumn": [
        199,
        232
      ],
      "winter": [
        187,
        216
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "немезіс"
    ]
  },
  {
    "id": "dlc-stel-overlord",
    "title": "Stellaris: Overlord",
    "kind": "dlc",
    "parentId": "stellaris",
    "editionLabel": null,
    "genre": "DLC / Grand Strategy",
    "basePrice": 415,
    "sales": {
      "weekly": [
        228,
        270
      ],
      "spring": [
        208,
        241
      ],
      "summer": [
        187,
        228
      ],
      "autumn": [
        199,
        232
      ],
      "winter": [
        187,
        216
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "оверлорд"
    ]
  },
  {
    "id": "dlc-stel-paragons",
    "title": "Stellaris: Galactic Paragons",
    "kind": "dlc",
    "parentId": "stellaris",
    "editionLabel": null,
    "genre": "DLC / Grand Strategy",
    "basePrice": 325,
    "sales": {
      "weekly": [
        211,
        244
      ],
      "spring": [
        195,
        227
      ],
      "summer": [
        179,
        211
      ],
      "autumn": [
        188,
        221
      ],
      "winter": [
        162,
        202
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 146
    },
    "aliases": [
      "парагони"
    ]
  },
  {
    "id": "dlc-stel-machine",
    "title": "Stellaris: The Machine Age",
    "kind": "dlc",
    "parentId": "stellaris",
    "editionLabel": null,
    "genre": "DLC / Grand Strategy",
    "basePrice": 515,
    "sales": {
      "weekly": [
        402,
        453
      ],
      "spring": [
        371,
        422
      ],
      "summer": [
        350,
        402
      ],
      "autumn": [
        360,
        412
      ],
      "winter": [
        319,
        381
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 232
    },
    "aliases": [
      "machine age"
    ]
  },
  {
    "id": "dlc-ets2-east",
    "title": "ETS2 - Going East!",
    "kind": "dlc",
    "parentId": "ets2",
    "editionLabel": null,
    "genre": "DLC / Simulator",
    "basePrice": 229,
    "sales": {
      "weekly": [
        80,
        103
      ],
      "spring": [
        69,
        87
      ],
      "summer": [
        64,
        80
      ],
      "autumn": [
        69,
        87
      ],
      "winter": [
        57,
        73
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "ets2 going east"
    ]
  },
  {
    "id": "dlc-ets2-scand",
    "title": "ETS2 - Scandinavia",
    "kind": "dlc",
    "parentId": "ets2",
    "editionLabel": null,
    "genre": "DLC / Simulator",
    "basePrice": 379,
    "sales": {
      "weekly": [
        133,
        171
      ],
      "spring": [
        114,
        144
      ],
      "summer": [
        106,
        133
      ],
      "autumn": [
        114,
        144
      ],
      "winter": [
        95,
        121
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "ets2 скандинавія"
    ]
  },
  {
    "id": "dlc-ets2-france",
    "title": "ETS2 - Vive la France!",
    "kind": "dlc",
    "parentId": "ets2",
    "editionLabel": null,
    "genre": "DLC / Simulator",
    "basePrice": 379,
    "sales": {
      "weekly": [
        133,
        171
      ],
      "spring": [
        114,
        144
      ],
      "summer": [
        106,
        133
      ],
      "autumn": [
        114,
        144
      ],
      "winter": [
        95,
        121
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "ets2 франція"
    ]
  },
  {
    "id": "dlc-ets2-italia",
    "title": "ETS2 - Italia",
    "kind": "dlc",
    "parentId": "ets2",
    "editionLabel": null,
    "genre": "DLC / Simulator",
    "basePrice": 379,
    "sales": {
      "weekly": [
        133,
        171
      ],
      "spring": [
        114,
        144
      ],
      "summer": [
        106,
        133
      ],
      "autumn": [
        114,
        144
      ],
      "winter": [
        95,
        121
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "ets2 італія"
    ]
  },
  {
    "id": "dlc-ets2-baltic",
    "title": "ETS2 - Beyond the Baltic Sea",
    "kind": "dlc",
    "parentId": "ets2",
    "editionLabel": null,
    "genre": "DLC / Simulator",
    "basePrice": 379,
    "sales": {
      "weekly": [
        133,
        171
      ],
      "spring": [
        114,
        144
      ],
      "summer": [
        106,
        133
      ],
      "autumn": [
        114,
        144
      ],
      "winter": [
        95,
        121
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "ets2 балтія"
    ]
  },
  {
    "id": "dlc-ets2-blacksea",
    "title": "ETS2 - Road to the Black Sea",
    "kind": "dlc",
    "parentId": "ets2",
    "editionLabel": null,
    "genre": "DLC / Simulator",
    "basePrice": 379,
    "sales": {
      "weekly": [
        133,
        171
      ],
      "spring": [
        114,
        144
      ],
      "summer": [
        106,
        133
      ],
      "autumn": [
        114,
        144
      ],
      "winter": [
        95,
        121
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "ets2 чорне море"
    ]
  },
  {
    "id": "dlc-ets2-iberia",
    "title": "ETS2 - Iberia",
    "kind": "dlc",
    "parentId": "ets2",
    "editionLabel": null,
    "genre": "DLC / Simulator",
    "basePrice": 379,
    "sales": {
      "weekly": [
        152,
        190
      ],
      "spring": [
        133,
        159
      ],
      "summer": [
        114,
        144
      ],
      "autumn": [
        121,
        152
      ],
      "winter": [
        106,
        133
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "ets2 іберія"
    ]
  },
  {
    "id": "dlc-ets2-balkans",
    "title": "ETS2 - West Balkans",
    "kind": "dlc",
    "parentId": "ets2",
    "editionLabel": null,
    "genre": "DLC / Simulator",
    "basePrice": 379,
    "sales": {
      "weekly": [
        246,
        296
      ],
      "spring": [
        227,
        273
      ],
      "summer": [
        208,
        258
      ],
      "autumn": [
        220,
        265
      ],
      "winter": [
        190,
        235
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 114
    },
    "aliases": [
      "ets2 балкани"
    ]
  },
  {
    "id": "dlc-ck3-court",
    "title": "CK3: Royal Court",
    "kind": "dlc",
    "parentId": "ck3",
    "editionLabel": null,
    "genre": "DLC / Grand Strategy",
    "basePrice": 600,
    "sales": {
      "weekly": [
        360,
        420
      ],
      "spring": [
        330,
        390
      ],
      "summer": [
        300,
        360
      ],
      "autumn": [
        312,
        372
      ],
      "winter": [
        288,
        348
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "royal court"
    ]
  },
  {
    "id": "dlc-ck3-nord",
    "title": "CK3: Northern Lords",
    "kind": "dlc",
    "parentId": "ck3",
    "editionLabel": null,
    "genre": "DLC / Grand Strategy",
    "basePrice": 279,
    "sales": {
      "weekly": [
        167,
        195
      ],
      "spring": [
        153,
        181
      ],
      "summer": [
        140,
        167
      ],
      "autumn": [
        145,
        173
      ],
      "winter": [
        134,
        162
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "northern lords"
    ]
  },
  {
    "id": "dlc-ck3-iberia",
    "title": "CK3: Fate of Iberia",
    "kind": "dlc",
    "parentId": "ck3",
    "editionLabel": null,
    "genre": "DLC / Grand Strategy",
    "basePrice": 279,
    "sales": {
      "weekly": [
        167,
        195
      ],
      "spring": [
        153,
        181
      ],
      "summer": [
        140,
        167
      ],
      "autumn": [
        145,
        173
      ],
      "winter": [
        134,
        162
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "fate of iberia"
    ]
  },
  {
    "id": "dlc-ck3-tours",
    "title": "CK3: Tours & Tournaments",
    "kind": "dlc",
    "parentId": "ck3",
    "editionLabel": null,
    "genre": "DLC / Grand Strategy",
    "basePrice": 600,
    "sales": {
      "weekly": [
        408,
        468
      ],
      "spring": [
        372,
        432
      ],
      "summer": [
        348,
        408
      ],
      "autumn": [
        360,
        420
      ],
      "winter": [
        312,
        384
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 270
    },
    "aliases": [
      "tours and tournaments"
    ]
  },
  {
    "id": "dlc-ck3-legends",
    "title": "CK3: Legends of the Dead",
    "kind": "dlc",
    "parentId": "ck3",
    "editionLabel": null,
    "genre": "DLC / Grand Strategy",
    "basePrice": 415,
    "sales": {
      "weekly": [
        311,
        353
      ],
      "spring": [
        290,
        332
      ],
      "summer": [
        270,
        311
      ],
      "autumn": [
        282,
        324
      ],
      "winter": [
        249,
        299
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 187
    },
    "aliases": [
      "legends of the dead"
    ]
  },
  {
    "id": "dlc-ck3-roads",
    "title": "CK3: Roads to Power",
    "kind": "dlc",
    "parentId": "ck3",
    "editionLabel": null,
    "genre": "DLC / Grand Strategy",
    "basePrice": 600,
    "sales": {
      "weekly": [
        480,
        540
      ],
      "spring": [
        450,
        510
      ],
      "summer": [
        420,
        480
      ],
      "autumn": [
        432,
        492
      ],
      "winter": [
        390,
        450
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 270
    },
    "aliases": [
      "roads to power"
    ]
  },
  {
    "id": "dlc-hoi4-nsb",
    "title": "HOI4: No Step Back",
    "kind": "dlc",
    "parentId": "hoi4",
    "editionLabel": null,
    "genre": "DLC / Grand Strategy",
    "basePrice": 415,
    "sales": {
      "weekly": [
        228,
        270
      ],
      "spring": [
        208,
        249
      ],
      "summer": [
        187,
        228
      ],
      "autumn": [
        199,
        241
      ],
      "winter": [
        187,
        216
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "no step back"
    ]
  },
  {
    "id": "dlc-hoi4-bba",
    "title": "HOI4: By Blood Alone",
    "kind": "dlc",
    "parentId": "hoi4",
    "editionLabel": null,
    "genre": "DLC / Grand Strategy",
    "basePrice": 415,
    "sales": {
      "weekly": [
        228,
        270
      ],
      "spring": [
        208,
        249
      ],
      "summer": [
        187,
        228
      ],
      "autumn": [
        199,
        241
      ],
      "winter": [
        187,
        216
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "by blood alone"
    ]
  },
  {
    "id": "dlc-hoi4-aat",
    "title": "HOI4: Arms Against Tyranny",
    "kind": "dlc",
    "parentId": "hoi4",
    "editionLabel": null,
    "genre": "DLC / Grand Strategy",
    "basePrice": 415,
    "sales": {
      "weekly": [
        282,
        324
      ],
      "spring": [
        257,
        299
      ],
      "summer": [
        241,
        282
      ],
      "autumn": [
        249,
        290
      ],
      "winter": [
        216,
        266
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 187
    },
    "aliases": [
      "arms against tyranny"
    ]
  },
  {
    "id": "dlc-hoi4-res",
    "title": "HOI4: La Résistance",
    "kind": "dlc",
    "parentId": "hoi4",
    "editionLabel": null,
    "genre": "DLC / Grand Strategy",
    "basePrice": 415,
    "sales": {
      "weekly": [
        208,
        249
      ],
      "spring": [
        187,
        228
      ],
      "summer": [
        166,
        208
      ],
      "autumn": [
        187,
        216
      ],
      "winter": [
        166,
        208
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "la resistance"
    ]
  },
  {
    "id": "dlc-hoi4-gott",
    "title": "HOI4: Götterdämmerung",
    "kind": "dlc",
    "parentId": "hoi4",
    "editionLabel": null,
    "genre": "DLC / Grand Strategy",
    "basePrice": 515,
    "sales": {
      "weekly": [
        422,
        474
      ],
      "spring": [
        402,
        453
      ],
      "summer": [
        371,
        422
      ],
      "autumn": [
        386,
        438
      ],
      "winter": [
        350,
        402
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 232
    },
    "aliases": [
      "gotterdammerung"
    ]
  },
  {
    "id": "dlc-cs-afterdark",
    "title": "Cities: Skylines - After Dark",
    "kind": "dlc",
    "parentId": "cities-skylines",
    "editionLabel": null,
    "genre": "DLC / City Builder",
    "basePrice": 325,
    "sales": {
      "weekly": [
        130,
        162
      ],
      "spring": [
        114,
        146
      ],
      "summer": [
        98,
        130
      ],
      "autumn": [
        104,
        136
      ],
      "winter": [
        91,
        124
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "after dark"
    ]
  },
  {
    "id": "dlc-cs-masstransit",
    "title": "Cities: Skylines - Mass Transit",
    "kind": "dlc",
    "parentId": "cities-skylines",
    "editionLabel": null,
    "genre": "DLC / City Builder",
    "basePrice": 279,
    "sales": {
      "weekly": [
        112,
        140
      ],
      "spring": [
        98,
        126
      ],
      "summer": [
        84,
        112
      ],
      "autumn": [
        89,
        117
      ],
      "winter": [
        78,
        106
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "mass transit"
    ]
  },
  {
    "id": "dlc-cs-industries",
    "title": "Cities: Skylines - Industries",
    "kind": "dlc",
    "parentId": "cities-skylines",
    "editionLabel": null,
    "genre": "DLC / City Builder",
    "basePrice": 325,
    "sales": {
      "weekly": [
        130,
        162
      ],
      "spring": [
        114,
        146
      ],
      "summer": [
        98,
        130
      ],
      "autumn": [
        104,
        136
      ],
      "winter": [
        91,
        124
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "industries"
    ]
  },
  {
    "id": "dlc-cs-parklife",
    "title": "Cities: Skylines - Parklife",
    "kind": "dlc",
    "parentId": "cities-skylines",
    "editionLabel": null,
    "genre": "DLC / City Builder",
    "basePrice": 325,
    "sales": {
      "weekly": [
        130,
        162
      ],
      "spring": [
        114,
        146
      ],
      "summer": [
        98,
        130
      ],
      "autumn": [
        104,
        136
      ],
      "winter": [
        91,
        124
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "parklife"
    ]
  },
  {
    "id": "dlc-cs-sunset",
    "title": "Cities: Skylines - Sunset Harbor",
    "kind": "dlc",
    "parentId": "cities-skylines",
    "editionLabel": null,
    "genre": "DLC / City Builder",
    "basePrice": 325,
    "sales": {
      "weekly": [
        146,
        179
      ],
      "spring": [
        130,
        156
      ],
      "summer": [
        114,
        136
      ],
      "autumn": [
        124,
        146
      ],
      "winter": [
        104,
        130
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "sunset harbor"
    ]
  },
  {
    "id": "dlc-cs-airports",
    "title": "Cities: Skylines - Airports",
    "kind": "dlc",
    "parentId": "cities-skylines",
    "editionLabel": null,
    "genre": "DLC / City Builder",
    "basePrice": 279,
    "sales": {
      "weekly": [
        126,
        153
      ],
      "spring": [
        112,
        134
      ],
      "summer": [
        98,
        117
      ],
      "autumn": [
        106,
        126
      ],
      "winter": [
        89,
        112
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "airports"
    ]
  },
  {
    "id": "dlc-dbd-halloween",
    "title": "DbD - The Halloween Chapter",
    "kind": "dlc",
    "parentId": "dead-by-daylight",
    "editionLabel": null,
    "genre": "DLC / Horror",
    "basePrice": 169,
    "sales": {
      "weekly": [
        93,
        110
      ],
      "spring": [
        84,
        101
      ],
      "summer": [
        76,
        93
      ],
      "autumn": [
        68,
        84
      ],
      "winter": [
        71,
        88
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "dbd halloween"
    ]
  },
  {
    "id": "dlc-dbd-re",
    "title": "DbD - Resident Evil Chapter",
    "kind": "dlc",
    "parentId": "dead-by-daylight",
    "editionLabel": null,
    "genre": "DLC / Horror",
    "basePrice": 259,
    "sales": {
      "weekly": [
        142,
        168
      ],
      "spring": [
        130,
        155
      ],
      "summer": [
        117,
        142
      ],
      "autumn": [
        104,
        130
      ],
      "winter": [
        109,
        135
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "dbd resident evil"
    ]
  },
  {
    "id": "dlc-dbd-sh",
    "title": "DbD - Silent Hill Chapter",
    "kind": "dlc",
    "parentId": "dead-by-daylight",
    "editionLabel": null,
    "genre": "DLC / Horror",
    "basePrice": 169,
    "sales": {
      "weekly": [
        93,
        110
      ],
      "spring": [
        84,
        101
      ],
      "summer": [
        76,
        93
      ],
      "autumn": [
        68,
        84
      ],
      "winter": [
        71,
        88
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "dbd silent hill"
    ]
  },
  {
    "id": "dlc-dbd-alien",
    "title": "DbD - Alien Chapter Pack",
    "kind": "dlc",
    "parentId": "dead-by-daylight",
    "editionLabel": null,
    "genre": "DLC / Horror",
    "basePrice": 259,
    "sales": {
      "weekly": [
        168,
        194
      ],
      "spring": [
        155,
        181
      ],
      "summer": [
        142,
        168
      ],
      "autumn": [
        130,
        155
      ],
      "winter": [
        130,
        161
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 109
    },
    "aliases": [
      "dbd alien"
    ]
  },
  {
    "id": "dlc-dbd-alan",
    "title": "DbD - Alan Wake Chapter",
    "kind": "dlc",
    "parentId": "dead-by-daylight",
    "editionLabel": null,
    "genre": "DLC / Horror",
    "basePrice": 139,
    "sales": {
      "weekly": [
        97,
        111
      ],
      "spring": [
        90,
        104
      ],
      "summer": [
        83,
        97
      ],
      "autumn": [
        76,
        90
      ],
      "winter": [
        76,
        90
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 63
    },
    "aliases": [
      "dbd alan wake"
    ]
  },
  {
    "id": "dlc-dbd-castle",
    "title": "DbD - Castlevania Chapter",
    "kind": "dlc",
    "parentId": "dead-by-daylight",
    "editionLabel": null,
    "genre": "DLC / Horror",
    "basePrice": 199,
    "sales": {
      "weekly": [
        149,
        169
      ],
      "spring": [
        139,
        159
      ],
      "summer": [
        129,
        149
      ],
      "autumn": [
        119,
        139
      ],
      "winter": [
        119,
        139
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 90
    },
    "aliases": [
      "dbd castlevania"
    ]
  },
  {
    "id": "dlc-tww3-chaos",
    "title": "TW: WARHAMMER III - Champions of Chaos",
    "kind": "dlc",
    "parentId": "total-war-wh3",
    "editionLabel": null,
    "genre": "DLC / Strategy",
    "basePrice": 399,
    "sales": {
      "weekly": [
        219,
        259
      ],
      "spring": [
        200,
        239
      ],
      "summer": [
        180,
        219
      ],
      "autumn": [
        192,
        231
      ],
      "winter": [
        168,
        207
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "champions of chaos"
    ]
  },
  {
    "id": "dlc-tww3-dwarfs",
    "title": "TW: WARHAMMER III - Forge of the Chaos Dwarfs",
    "kind": "dlc",
    "parentId": "total-war-wh3",
    "editionLabel": null,
    "genre": "DLC / Strategy",
    "basePrice": 599,
    "sales": {
      "weekly": [
        359,
        419
      ],
      "spring": [
        329,
        389
      ],
      "summer": [
        300,
        359
      ],
      "autumn": [
        311,
        371
      ],
      "winter": [
        288,
        347
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 240
    },
    "aliases": [
      "chaos dwarfs"
    ]
  },
  {
    "id": "dlc-tww3-shadows",
    "title": "TW: WARHAMMER III - Shadows of Change",
    "kind": "dlc",
    "parentId": "total-war-wh3",
    "editionLabel": null,
    "genre": "DLC / Strategy",
    "basePrice": 599,
    "sales": {
      "weekly": [
        389,
        449
      ],
      "spring": [
        359,
        419
      ],
      "summer": [
        329,
        389
      ],
      "autumn": [
        347,
        407
      ],
      "winter": [
        300,
        371
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 5,
      "floorPrice": 240
    },
    "aliases": [
      "shadows of change"
    ]
  },
  {
    "id": "dlc-tww3-thrones",
    "title": "TW: WARHAMMER III - Thrones of Decay",
    "kind": "dlc",
    "parentId": "total-war-wh3",
    "editionLabel": null,
    "genre": "DLC / Strategy",
    "basePrice": 599,
    "sales": {
      "weekly": [
        431,
        491
      ],
      "spring": [
        407,
        467
      ],
      "summer": [
        371,
        431
      ],
      "autumn": [
        389,
        449
      ],
      "winter": [
        347,
        407
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 240
    },
    "aliases": [
      "thrones of decay"
    ]
  },
  {
    "id": "bundle-valve-complete",
    "title": "Valve Complete Pack",
    "kind": "bundle",
    "parentId": null,
    "editionLabel": null,
    "genre": "Бандл / FPS & Puzzle",
    "basePrice": 2199,
    "sales": {
      "weekly": [
        330,
        550
      ],
      "spring": [
        220,
        352
      ],
      "summer": [
        176,
        264
      ],
      "autumn": [
        220,
        330
      ],
      "winter": [
        176,
        264
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "валв пак",
      "valve pack"
    ]
  },
  {
    "id": "bundle-metro-saga",
    "title": "Metro Saga Bundle",
    "kind": "bundle",
    "parentId": null,
    "editionLabel": null,
    "genre": "Бандл / FPS Survival",
    "basePrice": 1499,
    "sales": {
      "weekly": [
        300,
        420
      ],
      "spring": [
        240,
        330
      ],
      "summer": [
        180,
        270
      ],
      "autumn": [
        210,
        300
      ],
      "winter": [
        165,
        240
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "метро сага",
      "metro bundle"
    ]
  },
  {
    "id": "bundle-stalker-trilogy",
    "title": "S.T.A.L.K.E.R.: Bundle (Classic Trilogy)",
    "kind": "bundle",
    "parentId": null,
    "editionLabel": null,
    "genre": "Бандл / FPS Survival",
    "basePrice": 699,
    "sales": {
      "weekly": [
        210,
        280
      ],
      "spring": [
        175,
        245
      ],
      "summer": [
        154,
        210
      ],
      "autumn": [
        175,
        224
      ],
      "winter": [
        140,
        196
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "сталкер трилогія",
      "stalker trilogy"
    ]
  },
  {
    "id": "bundle-batman-arkham",
    "title": "Batman: Arkham Collection",
    "kind": "bundle",
    "parentId": null,
    "editionLabel": null,
    "genre": "Бандл / Action",
    "basePrice": 899,
    "sales": {
      "weekly": [
        162,
        225
      ],
      "spring": [
        135,
        198
      ],
      "summer": [
        108,
        162
      ],
      "autumn": [
        135,
        180
      ],
      "winter": [
        108,
        144
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "бетмен колекція",
      "arkham collection"
    ]
  },
  {
    "id": "bundle-borderlands-pandora",
    "title": "Borderlands Collection: Pandora's Box",
    "kind": "bundle",
    "parentId": null,
    "editionLabel": null,
    "genre": "Бандл / FPS Co-op",
    "basePrice": 2499,
    "sales": {
      "weekly": [
        700,
        950
      ],
      "spring": [
        550,
        750
      ],
      "summer": [
        450,
        625
      ],
      "autumn": [
        500,
        700
      ],
      "winter": [
        400,
        600
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "бордерлендс колекція"
    ]
  },
  {
    "id": "bundle-doom-anthology",
    "title": "DOOM Anthology",
    "kind": "bundle",
    "parentId": null,
    "editionLabel": null,
    "genre": "Бандл / FPS Action",
    "basePrice": 1899,
    "sales": {
      "weekly": [
        665,
        855
      ],
      "spring": [
        570,
        722
      ],
      "summer": [
        475,
        627
      ],
      "autumn": [
        532,
        665
      ],
      "winter": [
        418,
        570
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "дум антологія"
    ]
  },
  {
    "id": "bundle-re-trilogy",
    "title": "Resident Evil Remake Trilogy",
    "kind": "bundle",
    "parentId": null,
    "editionLabel": null,
    "genre": "Бандл / Horror",
    "basePrice": 2299,
    "sales": {
      "weekly": [
        1150,
        1379
      ],
      "spring": [
        1035,
        1264
      ],
      "summer": [
        966,
        1150
      ],
      "autumn": [
        874,
        1104
      ],
      "winter": [
        874,
        1058
      ]
    },
    "priceDecay": {
      "dropsEachSale": true,
      "stepPct": 8,
      "floorPrice": 575
    },
    "aliases": [
      "резідент івіл трилогія"
    ]
  },
  {
    "id": "bundle-portal",
    "title": "Portal Bundle (Portal + Portal 2)",
    "kind": "bundle",
    "parentId": null,
    "editionLabel": null,
    "genre": "Бандл / Puzzle",
    "basePrice": 349,
    "sales": {
      "weekly": [
        63,
        87
      ],
      "spring": [
        42,
        63
      ],
      "summer": [
        35,
        52
      ],
      "autumn": [
        42,
        63
      ],
      "winter": [
        35,
        49
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "портал бандл"
    ]
  },
  {
    "id": "bundle-hl-complete",
    "title": "Half-Life Complete",
    "kind": "bundle",
    "parentId": null,
    "editionLabel": null,
    "genre": "Бандл / FPS Classic",
    "basePrice": 899,
    "sales": {
      "weekly": [
        180,
        252
      ],
      "spring": [
        126,
        198
      ],
      "summer": [
        90,
        144
      ],
      "autumn": [
        108,
        180
      ],
      "winter": [
        90,
        135
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "халф лайф колекція"
    ]
  },
  {
    "id": "bundle-fallout-franchise",
    "title": "Fallout Franchise Bundle",
    "kind": "bundle",
    "parentId": null,
    "editionLabel": null,
    "genre": "Бандл / RPG",
    "basePrice": 2499,
    "sales": {
      "weekly": [
        750,
        1000
      ],
      "spring": [
        625,
        875
      ],
      "summer": [
        550,
        750
      ],
      "autumn": [
        600,
        800
      ],
      "winter": [
        500,
        700
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "фолаут колекція"
    ]
  },
  {
    "id": "bundle-halo-mcc",
    "title": "Halo: The Master Chief Collection",
    "kind": "bundle",
    "parentId": null,
    "editionLabel": null,
    "genre": "Бандл / FPS Sci-Fi",
    "basePrice": 799,
    "sales": {
      "weekly": [
        280,
        360
      ],
      "spring": [
        224,
        288
      ],
      "summer": [
        200,
        256
      ],
      "autumn": [
        224,
        280
      ],
      "winter": [
        176,
        240
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "хало колекція",
      "halo mcc"
    ]
  },
  {
    "id": "bundle-ori-collection",
    "title": "Ori: The Collection",
    "kind": "bundle",
    "parentId": null,
    "editionLabel": null,
    "genre": "Бандл / Metroidvania",
    "basePrice": 849,
    "sales": {
      "weekly": [
        255,
        340
      ],
      "spring": [
        212,
        280
      ],
      "summer": [
        170,
        238
      ],
      "autumn": [
        187,
        255
      ],
      "winter": [
        153,
        212
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "орі колекція"
    ]
  },
  {
    "id": "bundle-dishonored-col",
    "title": "Dishonored Complete Collection",
    "kind": "bundle",
    "parentId": null,
    "editionLabel": null,
    "genre": "Бандл / Stealth",
    "basePrice": 1399,
    "sales": {
      "weekly": [
        350,
        490
      ],
      "spring": [
        280,
        392
      ],
      "summer": [
        252,
        350
      ],
      "autumn": [
        280,
        392
      ],
      "winter": [
        224,
        308
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "дізонорд колекція"
    ]
  },
  {
    "id": "bundle-mafia-trilogy",
    "title": "Mafia Trilogy",
    "kind": "bundle",
    "parentId": null,
    "editionLabel": null,
    "genre": "Бандл / Action Story",
    "basePrice": 1399,
    "sales": {
      "weekly": [
        490,
        630
      ],
      "spring": [
        420,
        532
      ],
      "summer": [
        350,
        462
      ],
      "autumn": [
        392,
        504
      ],
      "winter": [
        308,
        420
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "мафія трилогія"
    ]
  },
  {
    "id": "bundle-yakuza-series",
    "title": "Yakuza Complete Series",
    "kind": "bundle",
    "parentId": null,
    "editionLabel": null,
    "genre": "Бандл / Action RPG",
    "basePrice": 2699,
    "sales": {
      "weekly": [
        1080,
        1350
      ],
      "spring": [
        945,
        1134
      ],
      "summer": [
        810,
        1026
      ],
      "autumn": [
        864,
        1080
      ],
      "winter": [
        756,
        945
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "якудза серія"
    ]
  },
  {
    "id": "bundle-witcher-trilogy",
    "title": "The Witcher Trilogy Bundle",
    "kind": "bundle",
    "parentId": null,
    "editionLabel": null,
    "genre": "Бандл / RPG",
    "basePrice": 999,
    "sales": {
      "weekly": [
        250,
        350
      ],
      "spring": [
        200,
        280
      ],
      "summer": [
        150,
        220
      ],
      "autumn": [
        180,
        250
      ],
      "winter": [
        150,
        200
      ]
    },
    "priceDecay": {
      "dropsEachSale": false,
      "stepPct": 0,
      "floorPrice": null
    },
    "aliases": [
      "відьмак трилогія"
    ]
  }
]);
  window.LOOTRADAR_GAMES_DB = GAMES_DB;
})();
