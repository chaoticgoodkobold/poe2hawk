// Ready-made preset: Ice Shot Deadeye, imported from Fubgun's 1.0 Mobalytics leveling guide plus its endgame guide on 2026-12-24.
// https://mobalytics.gg/poe-2/builds/ice-shot-deadeye-leveling-guide + https://mobalytics.gg/poe-2/builds/ice-shot-deadeye

module.exports = {
  "id": "preset-ice-shot-deadeye",
  "label": "P",
  "accent": "#5fb8e8",
  "className": "Ranger",
  "ascendancy": "Deadeye",
  "title": "Ice Shot Deadeye Leveling Guide by Fubgun",
  "author": "",
  "url": "https://mobalytics.gg/poe-2/builds/ice-shot-deadeye-leveling-guide",
  "urls": [
    "https://mobalytics.gg/poe-2/builds/ice-shot-deadeye-leveling-guide",
    "https://mobalytics.gg/poe-2/builds/ice-shot-deadeye"
  ],
  "classMatch": "Ranger|Deadeye",
  "style": "ranged",
  "weaponClasses": {
    "Bows": "weapon",
    "Quivers": "quiver"
  },
  "weights": {
    "life": 1,
    "mana": 0.3,
    "spirit": 2,
    "res_fire": 1.2,
    "res_cold": 1.2,
    "res_lightning": 1.2,
    "res_chaos": 0.8,
    "str": 0.6195121951219512,
    "dex": 0.8878048780487805,
    "int": 0.6926829268292682,
    "ms": 4,
    "attack_speed": 3,
    "cast_speed": 0,
    "flat_phys": 1.1999999999999997,
    "flat_lightning": 1.48,
    "flat_cold": 2.4,
    "flat_fire": 0.6,
    "flat_chaos": 0.6,
    "lvl_melee": 0,
    "lvl_projectile": 25,
    "lvl_bow": 25,
    "lvl_attack": 20,
    "lvl_spell": 0,
    "lvl_minion": 0,
    "spell_dmg": 0,
    "minion_dmg": 0,
    "crit_chance": 2,
    "crit_dmg": 1,
    "leech": 1.5,
    "rarity": 0.4,
    "accuracy": 0.05,
    "eva_ele": 0,
    "deflect": 1,
    "mana_kill": 3,
    "phys_pct_global": 0.8,
    "ele_atk_pct": 1,
    "lightning_pct": 0.74,
    "cold_pct": 1.2,
    "fire_pct": 0.3,
    "chaos_pct": 0.3,
    "proj_speed": 1,
    "bow_dmg": 1.5,
    "arm_ele": 1,
    "arm_flat": 0.09878048780487805,
    "arm_pct": 0.3951219512195122,
    "eva_flat": 0.2195121951219512,
    "eva_pct": 0.8780487804878048,
    "es_flat": 0.2195121951219512,
    "es_pct": 0.4390243902439024,
    "base_armour": 0.06585365853658537,
    "base_evasion": 0.14634146341463417,
    "base_es": 0.10536585365853657
  },
  "dpsWeights": {
    "phys": 0.4999999999999999,
    "lightning": 0.6166666666666667,
    "cold": 1,
    "fire": 0.25,
    "chaos": 0.25,
    "ele": 0.6
  },
  "uniques": [
    "Lavianga's Spirits",
    "The Flame of Hope",
    "Nascent Hope",
    "The Fall of the Axe",
    "Headhunter",
    "Pragmatism",
    "Rite of Passage"
  ],
  "vendor": [
    {
      "label": "Act 1",
      "text": "\"!Mace|Staff|Spear|Cross|Plate|Cuira|Robe|Raime|Vest|Mantl|Raise|Parry\" \"s: (am|ri|be|bow)|movem|[edgl] to.att|[3-9]\\d% to.*Bow Skill|[2-4]\\d% to.*res|[5-9]\\d to.*life|to.*(int|str)\""
    },
    {
      "label": "Act 2+",
      "text": "\"!Mace|Staff|Spear|Cross|Plate|Cuira|Greathe|Mitts|Greav|Robe|Raime|Circle|Tiara|Vest|Mantl|Crown|Cuffs|Raise|Parry\" \"s: (am|ri|be|bow)|movem|to.*(int|str)|[edgl] to.att|[3-9]\\d% to.*Bow Skill|[2-4]\\d% to.*res|[5-9]\\d to.*life\""
    }
  ],
  "quests": [
    [
      "Act 1",
      "Clearfell",
      "Beira of the Rotten Pack",
      "+10% to Cold Resistance"
    ],
    [
      "Act 1",
      "Hunting Grounds",
      "The Crowbell",
      "Grants Two Weapon Set Passive Skill Points"
    ],
    [
      "Act 1",
      "Freythorn",
      "The King in the Mists",
      "+30 to Spirit"
    ],
    [
      "Act 1",
      "Ogham Farmlands",
      "Una's Hut",
      "Grants Two Weapon Set Passive Skill Points"
    ],
    [
      "Act 1",
      "Ogham Manor",
      "Candlemass, the Living Rite",
      "+20 to maximum Life"
    ],
    [
      "Act 2",
      "Keth",
      "Kabala, Constrictor Queen",
      "Grants Two Weapon Set Passive Skill Points"
    ],
    [
      "Act 2",
      "Valley of the Titans",
      "Medallion",
      "30% increased Charm Charges gained, +1 Charm Slot"
    ],
    [
      "Act 2",
      "Deshar",
      "Final Letter",
      "Grants Two Weapon Set Passive Skill Points"
    ],
    [
      "Act 2",
      "The Spires of Deshar",
      "Sisters of Garukhan",
      "+10% to Lightning Resistance"
    ],
    [
      "Act 3",
      "Jungle Ruins",
      "Mighty Silverfist",
      "Grants Two Weapon Set Passive Skill Points"
    ],
    [
      "Act 3",
      "The Venom Crypts",
      "Venom Draught",
      "25% increased Stun Threshold"
    ],
    [
      "Act 3",
      "Jiquani's Machinarium",
      "Blackjaw, the Remnant",
      "+10% to Fire Resistance"
    ],
    [
      "Act 3",
      "The Azak Bog",
      "Ignagduk, the Bog Witch",
      "+30 to Spirit"
    ],
    [
      "Act 3",
      "The Molten Vault",
      "The Molten Vault",
      "Reforging Bench"
    ],
    [
      "Act 3",
      "Aggorat",
      "Blood Sacrifice",
      "Grants Two Weapon Set Passive Skill Points"
    ],
    [
      "Act 4",
      "Journey's End",
      "Captain Hartlin",
      "Two Weapon Set Passive Skill Points, Skill Gem(Lv 13), Delirium Drop"
    ],
    [
      "Act 4",
      "Whakapanu Island",
      "Great White One",
      "+30% increased Global Armour, Evasion and Energy Shield"
    ],
    [
      "Act 4",
      "Eye of Hinekora",
      "Navali's Rest",
      "5% increased Maximum Mana"
    ],
    [
      "Act 4",
      "Halls of the Dead",
      "Yama The White",
      "Grants Two Weapon Set Passive Skill Points"
    ],
    [
      "Act 4",
      "Halls of the Dead",
      "Tawhoa's Test",
      "+5 to Dexterity"
    ],
    [
      "Act 4",
      "Abandoned Prison",
      "Goddess of Justice",
      "30% increased Life Recovery from Flasks"
    ],
    [
      "Interlude",
      "Wolvenhold",
      "Oswin, the Dread Warden",
      "Grants Two Weapon Set Passive Skill Points"
    ],
    [
      "Interlude",
      "The Khari Crossing",
      "Akthi and Anundr",
      "Two Weapon Set Passive Skill Points"
    ],
    [
      "Interlude",
      "The Khari Crossing",
      "Molten Shrine",
      "5% increased Maximum Life"
    ],
    [
      "Interlude",
      "Qimah",
      "Tabana's Pillar",
      "3% increased Movement Speed"
    ],
    [
      "Interlude",
      "Kriar Village",
      "Lythara, the Wayward Spear",
      "+40 to Spirit"
    ],
    [
      "Interlude",
      "Howling Caves",
      "The Abominable Yeti",
      "Grants Two Weapon Set Passive Skill Points"
    ],
    [
      "Act 4",
      "Halls of the Dead",
      "Tasalio's Test",
      "+5% to Cold Resistance"
    ],
    [
      "Act 4",
      "Halls of the Dead",
      "Ngamahu's Test",
      "+5% to Fire Resistance"
    ],
    [
      "Act 4",
      "Halls of the Dead",
      "Tribal Medicine",
      "+30% increased Global Armour, Evasion and Energy Shield"
    ]
  ],
  "tips": [],
  "phases": [
    {
      "key": "https://mobalytics.gg/poe-2/builds/ice-shot-deadeye-leveling-guide#1-14/act 1",
      "name": "1-14/act 1",
      "min": 1,
      "max": 15,
      "guessed": true,
      "attrs": {
        "str": 10,
        "dex": 5,
        "int": 10
      },
      "note": "",
      "gems": [
        [
          "Lightning Arrow",
          [
            "Innervate",
            "Elemental Armament I"
          ]
        ],
        [
          "Lightning Rod",
          [
            "Concentrated Area",
            "Elemental Armament I"
          ]
        ],
        [
          "Frost Bomb",
          []
        ],
        [
          "Herald of Thunder",
          [
            "Concentrated Area"
          ]
        ],
        [
          "Electrocuting Arrow",
          []
        ]
      ],
      "passives": [
        "Honed Instincts",
        "Clean Shot",
        "Primal Sundering"
      ],
      "ascendancy": [
        "Projectile Proximity Specialisation",
        "Endless Munitions"
      ],
      "gear": {
        "amulet": [
          "+10 to maximum Life",
          "+5 to Strength"
        ],
        "belt": [
          "+10 to maximum Life",
          "+5 to Strength"
        ],
        "body": [
          "+10 to maximum Life",
          "+6% to Fire Resistance",
          "+6% to Cold Resistance"
        ],
        "boots": [
          "!10% increased Movement Speed"
        ],
        "gloves": [
          "Adds 1 to 3 Physical Damage to Attacks",
          "5% increased Attack Speed",
          "Adds 1 to 2 Cold damage to Attacks"
        ],
        "helmet": [
          "+10 to maximum Life",
          "+5 to Dexterity"
        ],
        "ring": [
          "Adds 1 to 3 Physical Damage to Attacks",
          "Adds 1 to 4 Lightning damage to Attacks"
        ],
        "weapon": [
          "Adds 1 to 4 Lightning Damage",
          "5% increased Attack Speed",
          "40% increased Physical Damage"
        ]
      },
      "tree": {
        "main": [
          56651,
          35234,
          6789,
          4313,
          28992,
          22795,
          42781,
          55429,
          22049,
          60505,
          28050,
          63888,
          26068,
          37389,
          28061,
          35878,
          50884
        ],
        "asc": [
          46990,
          61461,
          42416,
          41875,
          46854,
          12033
        ],
        "attr": []
      }
    },
    {
      "key": "https://mobalytics.gg/poe-2/builds/ice-shot-deadeye-leveling-guide#15-21/act 2",
      "name": "15-21/act 2",
      "min": 16,
      "max": 21,
      "guessed": true,
      "attrs": {
        "str": 15,
        "dex": 5,
        "int": 25
      },
      "note": "",
      "gems": [
        [
          "Ice Shot",
          [
            "Ice Bite I",
            "Elemental Armament I"
          ]
        ],
        [
          "Snipe",
          [
            "Concentrated Area",
            "Elemental Armament I",
            "Window of Opportunity I"
          ]
        ],
        [
          "Frost Bomb",
          []
        ],
        [
          "Herald of Ice",
          [
            "Magnified Area I",
            "Elemental Armament I"
          ]
        ],
        [
          "Barrage",
          []
        ],
        [
          "Freezing Salvo",
          [
            "Concentrated Area",
            "Freeze"
          ]
        ]
      ],
      "passives": [
        "Honed Instincts",
        "Clean Shot",
        "Primal Sundering",
        "Harness the Elements",
        "Catalysis"
      ],
      "ascendancy": [
        "Projectile Proximity Specialisation",
        "Endless Munitions"
      ],
      "gear": {
        "amulet": [
          "+10 to maximum Life",
          "+5 to Strength"
        ],
        "belt": [
          "+10 to maximum Life",
          "+5 to Strength"
        ],
        "body": [
          "+100 to maximum Life",
          "43% increased Evasion Rating"
        ],
        "boots": [
          "!10% increased Movement Speed"
        ],
        "gloves": [
          "Adds 1 to 3 Physical Damage to Attacks",
          "5% increased Attack Speed",
          "Adds 1 to 2 Cold damage to Attacks"
        ],
        "helmet": [
          "+10 to maximum Life",
          "+5 to Dexterity"
        ],
        "ring": [
          "Adds 1 to 3 Physical Damage to Attacks",
          "Adds 1 to 4 Lightning damage to Attacks"
        ],
        "weapon": [
          "Adds 1 to 4 Lightning Damage",
          "5% increased Attack Speed",
          "40% increased Physical Damage"
        ]
      },
      "tree": {
        "main": [
          56651,
          35234,
          6789,
          4313,
          28992,
          22795,
          42781,
          55429,
          22049,
          60505,
          28050,
          63888,
          26068,
          37389,
          28061,
          35878,
          50884,
          35901,
          41096,
          25700,
          32155,
          12611,
          64213,
          61246,
          144,
          27500,
          11825,
          42794,
          31433
        ],
        "asc": [
          61461,
          42416,
          41875,
          46854,
          12033
        ],
        "attr": [
          [
            26598,
            "a"
          ]
        ]
      }
    },
    {
      "key": "https://mobalytics.gg/poe-2/builds/ice-shot-deadeye-leveling-guide#lvl 22-30",
      "name": "Lvl 22-30",
      "min": 22,
      "max": 30,
      "guessed": true,
      "attrs": {
        "str": 20,
        "dex": 10,
        "int": 25
      },
      "note": "",
      "gems": [
        [
          "Ice Shot",
          [
            "Ice Bite I",
            "Elemental Armament I"
          ]
        ],
        [
          "Snipe",
          [
            "Concentrated Area",
            "Window of Opportunity I",
            "Elemental Armament II"
          ]
        ],
        [
          "Freezing Mark",
          [
            "Prolonged Duration I"
          ]
        ],
        [
          "Herald of Ice",
          [
            "Concentrated Area",
            "Elemental Armament I"
          ]
        ],
        [
          "Barrage",
          [
            "Cooldown Recovery I"
          ]
        ],
        [
          "Freezing Salvo",
          [
            "Freeze",
            "Concentrated Area"
          ]
        ],
        [
          "Frost Bomb",
          []
        ]
      ],
      "passives": [
        "Honed Instincts",
        "Clean Shot",
        "Primal Sundering",
        "Harness the Elements",
        "Catalysis",
        "Maiming Strike",
        "Acceleration"
      ],
      "ascendancy": [
        "Projectile Proximity Specialisation",
        "Endless Munitions"
      ],
      "gear": {
        "amulet": [
          "+10 to maximum Life",
          "+5 to Strength"
        ],
        "belt": [
          "+10 to maximum Life",
          "+5 to Strength"
        ],
        "body": [
          "+100 to maximum Life",
          "56% increased Evasion Rating"
        ],
        "boots": [
          "!10% increased Movement Speed"
        ],
        "gloves": [
          "Adds 1 to 3 Physical Damage to Attacks",
          "5% increased Attack Speed",
          "Adds 1 to 2 Cold damage to Attacks"
        ],
        "helmet": [
          "+10 to maximum Life",
          "+5 to Dexterity"
        ],
        "ring": [
          "+6% to Cold Resistance",
          "Adds 2 to 5 Physical Damage to Attacks",
          "Adds 1 to 16 Lightning damage to Attacks"
        ],
        "weapon": [
          "Adds 1 to 4 Lightning Damage",
          "5% increased Attack Speed",
          "40% increased Physical Damage"
        ]
      },
      "tree": {
        "main": [
          56651,
          35234,
          6789,
          4313,
          28992,
          22795,
          42781,
          55429,
          22049,
          60505,
          28050,
          63888,
          26068,
          37389,
          28061,
          35878,
          50884,
          35901,
          41096,
          25700,
          32155,
          12611,
          64213,
          61246,
          144,
          11825,
          42794,
          31433,
          54984,
          36576,
          25055,
          41580,
          27500,
          34015,
          24287,
          5305,
          3431,
          43082
        ],
        "asc": [
          61461,
          42416,
          41875,
          46854,
          12033
        ],
        "attr": [
          [
            27500,
            "a"
          ]
        ]
      }
    },
    {
      "key": "https://mobalytics.gg/poe-2/builds/ice-shot-deadeye-leveling-guide#lvl 31-41",
      "name": "Lvl 31-41",
      "min": 31,
      "max": 41,
      "guessed": true,
      "attrs": {
        "str": 25,
        "dex": 15,
        "int": 45
      },
      "note": "Level 31 is when you can finally swap to Ice Shot, look at the skill selection below to see what gems to use. This is when the build starts feeling extremely good.",
      "gems": [
        [
          "Ice Shot",
          [
            "Rapid Attacks II",
            "Elemental Armament II",
            "Ice Bite I"
          ],
          "set1"
        ],
        [
          "Snipe",
          [
            "Concentrated Area",
            "Window of Opportunity I",
            "Elemental Armament II"
          ],
          "set1"
        ],
        [
          "Freezing Mark",
          [
            "Prolonged Duration I",
            "Eternal Mark"
          ],
          "set2"
        ],
        [
          "Herald of Ice",
          [
            "Magnified Area I",
            "Elemental Armament II",
            "Elemental Focus"
          ]
        ],
        [
          "Barrage",
          [
            "Cooldown Recovery I"
          ],
          "set1"
        ],
        [
          "Ice-Tipped Arrows",
          [
            "Magnified Area I",
            "Elemental Armament II"
          ],
          "set1"
        ],
        [
          "Freezing Salvo",
          [
            "Freeze",
            "Concentrated Area"
          ],
          "set1"
        ],
        [
          "Combat Frenzy",
          [
            "Lunar Bombardment"
          ]
        ]
      ],
      "passives": [
        "Honed Instincts",
        "Clean Shot",
        "Harness the Elements",
        "Maiming Strike",
        "Acceleration",
        "Marked for Sickness",
        "Marked Agility",
        "Primal Sundering",
        "Coming Calamity",
        "Deep Freeze",
        "Vile Wounds",
        "Catalysis",
        "Exploit"
      ],
      "ascendancy": [
        "Projectile Proximity Specialisation",
        "Endless Munitions"
      ],
      "gear": {
        "amulet": [
          "+10 to maximum Life",
          "+5 to Strength"
        ],
        "belt": [
          "+10 to maximum Life",
          "+5 to Strength"
        ],
        "body": [
          "+26% to Lightning Resistance",
          "+117 to Evasion Rating",
          "56% increased Evasion Rating"
        ],
        "boots": [
          "!10% increased Movement Speed"
        ],
        "gloves": [
          "Adds 1 to 3 Physical Damage to Attacks",
          "5% increased Attack Speed",
          "Adds 1 to 2 Cold damage to Attacks"
        ],
        "helmet": [
          "+80 to maximum Life",
          "+21% to Fire Resistance",
          "+21% to Cold Resistance"
        ],
        "ring": [
          "Adds 2 to 5 Physical Damage to Attacks",
          "Adds 1 to 16 Lightning damage to Attacks"
        ],
        "weapon": [
          "5% increased Attack Speed",
          "Adds 11 to 17 Cold Damage",
          "50% increased Physical Damage"
        ]
      },
      "tree": {
        "main": [
          56651,
          35234,
          6789,
          4313,
          28992,
          22795,
          42781,
          55429,
          22049,
          60505,
          28050,
          63888,
          35901,
          41096,
          25700,
          32155,
          12611,
          64213,
          61246,
          144,
          11825,
          54984,
          36576,
          25055,
          41580,
          34015,
          24287,
          5305,
          3431,
          43082,
          48116,
          2582,
          56847,
          28835,
          28044,
          27705,
          16142,
          13783,
          30695,
          31825,
          3543,
          27500,
          42794,
          31433,
          21495
        ],
        "asc": [
          61461,
          42416,
          41875,
          46854,
          12033
        ],
        "attr": [
          [
            27500,
            "a"
          ]
        ]
      }
    },
    {
      "key": "https://mobalytics.gg/poe-2/builds/ice-shot-deadeye-leveling-guide#lvl 42-59",
      "name": "Lvl 42-59",
      "min": 42,
      "max": 59,
      "guessed": true,
      "attrs": {
        "str": 40,
        "dex": 40,
        "int": 45
      },
      "note": "",
      "gems": [
        [
          "Ice Shot",
          [
            "Rapid Attacks II",
            "Elemental Armament II",
            "Ice Bite II",
            "Fork"
          ],
          "set1"
        ],
        [
          "Snipe",
          [
            "Concentrated Area",
            "Window of Opportunity II",
            "Elemental Armament II",
            "Elemental Focus"
          ],
          "set1"
        ],
        [
          "Freezing Mark",
          [
            "Charged Mark",
            "Prolonged Duration II",
            "Eternal Mark"
          ],
          "set2"
        ],
        [
          "Herald of Ice",
          [
            "Magnified Area I",
            "Elemental Armament II",
            "Elemental Focus"
          ]
        ],
        [
          "Barrage",
          [
            "Cooldown Recovery I",
            "Rapid Casting II"
          ],
          "set1"
        ],
        [
          "Ice-Tipped Arrows",
          [
            "Short Fuse I",
            "Elemental Armament II",
            "Magnified Area I"
          ],
          "set1"
        ],
        [
          "Combat Frenzy",
          [
            "Charge Profusion I",
            "Lunar Bombardment"
          ]
        ],
        [
          "Wind Dancer",
          [
            "Knockback"
          ]
        ],
        [
          "Tornado Shot",
          [
            "Prolonged Duration II",
            "Overabundance II",
            "Rapid Attacks II"
          ],
          "set1"
        ]
      ],
      "passives": [
        "Honed Instincts",
        "Clean Shot",
        "Harness the Elements",
        "Acceleration",
        "Marked for Sickness",
        "Marked Agility",
        "Catalysis",
        "Primal Sundering",
        "Deep Freeze",
        "Agile Succession",
        "Essence of the Mountain",
        "Step Like Mist",
        "Vile Wounds",
        "Frazzled",
        "Blinding Strike",
        "Maiming Strike",
        "The Wild Cat",
        "Coming Calamity",
        "Frenetic",
        "Imbibed Power",
        "Concussive Attack"
      ],
      "ascendancy": [
        "Projectile Proximity Specialisation",
        "Endless Munitions",
        "Gathering Winds"
      ],
      "gear": {
        "amulet": [
          "+80 to maximum Life",
          "+13 to Strength"
        ],
        "belt": [
          "+100 to maximum Life",
          "+13 to Strength"
        ],
        "body": [
          "+21% to Lightning Resistance",
          "+117 to Evasion Rating",
          "56% increased Evasion Rating"
        ],
        "boots": [
          "!10% increased Movement Speed"
        ],
        "gloves": [
          "Adds 1 to 3 Physical Damage to Attacks",
          "5% increased Attack Speed",
          "Adds 1 to 2 Cold damage to Attacks"
        ],
        "helmet": [
          "+80 to maximum Life",
          "+6% to Fire Resistance",
          "+6% to Cold Resistance"
        ],
        "ring": [
          "Adds 5 to 9 Physical Damage to Attacks",
          "Adds 1 to 28 Lightning damage to Attacks"
        ],
        "weapon": [
          "5% increased Attack Speed",
          "85% increased Physical Damage"
        ]
      },
      "tree": {
        "main": [
          56651,
          35234,
          6789,
          4313,
          28992,
          22795,
          42781,
          55429,
          22049,
          60505,
          28050,
          63888,
          35901,
          12611,
          64213,
          61246,
          144,
          26598,
          11825,
          54984,
          36576,
          25055,
          34015,
          24287,
          5305,
          3431,
          43082,
          48116,
          2582,
          27705,
          16142,
          32701,
          43877,
          51522,
          56493,
          21746,
          43691,
          24647,
          56045,
          38676,
          53149,
          32683,
          40068,
          48198,
          13783,
          30695,
          31825,
          3543,
          15625,
          65161,
          3170,
          22811,
          56847,
          28835,
          28044,
          27500,
          65009,
          29517,
          19880,
          11472,
          40270,
          18818,
          21314,
          50912
        ],
        "asc": [
          61461,
          42416,
          41875,
          46854,
          12033,
          3987,
          30
        ],
        "attr": [
          [
            27500,
            "a"
          ],
          [
            65009,
            "a"
          ],
          [
            29517,
            "a"
          ]
        ]
      }
    },
    {
      "key": "https://mobalytics.gg/poe-2/builds/ice-shot-deadeye-leveling-guide#lvl 60+",
      "name": "Lvl 60+",
      "min": 60,
      "max": 64,
      "guessed": true,
      "attrs": {
        "str": 40,
        "dex": 40,
        "int": 45
      },
      "note": "",
      "gems": [
        [
          "Ice Shot",
          [
            "Rapid Attacks II",
            "Elemental Armament II",
            "Ice Bite II",
            "Fork"
          ],
          "set1"
        ],
        [
          "Snipe",
          [
            "Concentrated Area",
            "Window of Opportunity II",
            "Elemental Armament II",
            "Elemental Focus"
          ],
          "set1"
        ],
        [
          "Freezing Mark",
          [
            "Charged Mark",
            "Prolonged Duration II",
            "Eternal Mark"
          ],
          "set2"
        ],
        [
          "Herald of Ice",
          [
            "Magnified Area I",
            "Elemental Armament II",
            "Elemental Focus"
          ]
        ],
        [
          "Barrage",
          [
            "Cooldown Recovery I",
            "Rapid Casting II"
          ],
          "set1"
        ],
        [
          "Ice-Tipped Arrows",
          [
            "Short Fuse I",
            "Elemental Armament II",
            "Magnified Area I"
          ],
          "set1"
        ],
        [
          "Combat Frenzy",
          [
            "Charge Profusion I",
            "Lunar Bombardment"
          ]
        ],
        [
          "Wind Dancer",
          [
            "Knockback"
          ]
        ],
        [
          "Tornado Shot",
          [
            "Prolonged Duration II",
            "Overabundance II",
            "Rapid Attacks II"
          ],
          "set1"
        ]
      ],
      "passives": [
        "Honed Instincts",
        "Clean Shot",
        "Acceleration",
        "Marked for Sickness",
        "Marked Agility",
        "Catalysis",
        "Primal Sundering",
        "Deep Freeze",
        "Essence of the Mountain",
        "Flow State",
        "Flow Like Water",
        "Step Like Mist",
        "Mindful Awareness",
        "Vile Wounds",
        "Frazzled",
        "Quick Fingers",
        "Blinding Strike",
        "Coming Calamity",
        "Maiming Strike",
        "Concussive Attack",
        "The Noble Wolf",
        "The Wild Cat",
        "Frenetic",
        "Imbibed Power",
        "Agile Succession",
        "Harness the Elements"
      ],
      "ascendancy": [
        "Projectile Proximity Specialisation",
        "Endless Munitions",
        "Gathering Winds"
      ],
      "gear": {
        "amulet": [
          "+120 to maximum Life",
          "+5 to Strength"
        ],
        "belt": [
          "+100 to maximum Life",
          "+17 to Strength"
        ],
        "body": [
          "+6% to Cold Resistance",
          "+147 to Evasion Rating",
          "68% increased Evasion Rating"
        ],
        "boots": [
          "!10% increased Movement Speed"
        ],
        "gloves": [
          "Adds 1 to 3 Physical Damage to Attacks",
          "5% increased Attack Speed",
          "Adds 1 to 2 Cold damage to Attacks"
        ],
        "helmet": [
          "+80 to maximum Life",
          "+21% to Fire Resistance",
          "+21% to Cold Resistance"
        ],
        "ring": [
          "Adds 5 to 9 Physical Damage to Attacks",
          "Adds 1 to 28 Lightning damage to Attacks"
        ],
        "weapon": [
          "5% increased Attack Speed",
          "85% increased Physical Damage"
        ]
      },
      "tree": {
        "main": [
          56651,
          35234,
          6789,
          4313,
          28992,
          22795,
          42781,
          55429,
          22049,
          60505,
          28050,
          63888,
          35901,
          26598,
          11825,
          54984,
          36576,
          25055,
          34015,
          24287,
          5305,
          3431,
          43082,
          48116,
          2582,
          27705,
          16142,
          32701,
          21746,
          48773,
          43691,
          24647,
          56045,
          53149,
          32683,
          34233,
          14725,
          49220,
          40068,
          48198,
          15975,
          62984,
          21336,
          13783,
          30695,
          31825,
          3543,
          38676,
          15625,
          22811,
          27500,
          19880,
          11472,
          40270,
          65009,
          29517,
          18818,
          21314,
          50912,
          144,
          61246,
          64213,
          12611,
          31683,
          23253
        ],
        "asc": [
          61461,
          42416,
          46854,
          12033,
          3987,
          30
        ],
        "attr": [
          [
            27500,
            "a"
          ],
          [
            65009,
            "a"
          ],
          [
            29517,
            "a"
          ]
        ]
      }
    },
    {
      "key": "https://mobalytics.gg/poe-2/builds/ice-shot-deadeye#Early",
      "name": "Early",
      "min": 65,
      "max": 74,
      "guessed": true,
      "attrs": {
        "str": 45,
        "dex": 80,
        "int": 50
      },
      "note": "Entering maps/early progression. This gear should be easily acquirable with pure SSF gameplay or very little trading.",
      "gems": [
        [
          "Ice Shot",
          [
            "Elemental Armament II",
            "Ice Bite II",
            "Heavy Projectiles II",
            "Fork"
          ],
          "set1"
        ],
        [
          "Snipe",
          [
            "Elemental Armament II",
            "Concentrated Area",
            "Elemental Focus",
            "Window of Opportunity II",
            "Heavy Projectiles II"
          ],
          "set1"
        ],
        [
          "Tornado Shot",
          [
            "Prolonged Duration II",
            "Overabundance II",
            "Durability"
          ],
          "set1"
        ],
        [
          "Ice-Tipped Arrows",
          [
            "Magnified Area II",
            "Elemental Armament II",
            "Short Fuse I",
            "Longshot II"
          ],
          "set1"
        ],
        [
          "Freezing Mark",
          [
            "Innervate",
            "Charged Mark",
            "Eternal Mark",
            "Prolonged Duration II"
          ],
          "set2"
        ],
        [
          "Barrage",
          [
            "Cooldown Recovery II",
            "Perpetual Charge",
            "Rapid Casting II"
          ],
          "set1"
        ],
        [
          "Herald of Ice",
          [
            "Magnified Area II",
            "Elemental Armament II",
            "Longshot II",
            "Cold Attunement"
          ]
        ],
        [
          "Combat Frenzy",
          [
            "Charge Profusion II",
            "Lunar Bombardment"
          ]
        ],
        [
          "Mirage Archer",
          [
            "Ice Shot",
            "Elemental Armament II",
            "Deliberation",
            "Rapid Attacks II"
          ]
        ],
        [
          "Mirage Deadeye",
          [
            "Ice Shot",
            "Elemental Armament II",
            "Deliberation",
            "Rapid Attacks II"
          ]
        ]
      ],
      "passives": [
        "Honed Instincts",
        "Clean Shot",
        "Harness the Elements",
        "Agile Succession",
        "Essence of the Mountain",
        "Step Like Mist",
        "Mindful Awareness",
        "Flow Like Water",
        "Flow State",
        "Escape Velocity",
        "Catalysis",
        "Acceleration",
        "Beastial Skin",
        "Deep Freeze",
        "Concussive Attack",
        "Blinding Strike",
        "Piercing Ice",
        "Maiming Strike",
        "Coming Calamity",
        "Quick Fingers",
        "Marked for Sickness",
        "Marked Agility",
        "Frazzled",
        "The Noble Wolf",
        "Primal Sundering",
        "The Wild Cat",
        "Imbibed Power",
        "Enhanced Reflexes"
      ],
      "ascendancy": [
        "Projectile Proximity Specialisation",
        "Endless Munitions",
        "Gathering Winds",
        "Mirage Deadeye"
      ],
      "gear": {
        "amulet": [
          "+30 to Spirit",
          "+3 to Level of all Projectile Skills"
        ],
        "belt": [
          "+160 to maximum Life",
          "+31 to Strength"
        ],
        "body": [
          "Gain Deflection Rating equal to 21% of Evasion Rating",
          "+333 to Evasion Rating",
          "140% increased Evasion Rating"
        ],
        "boots": [
          "+140 to maximum Life",
          "Gain Deflection Rating equal to 21% of Evasion Rating",
          "35% increased Movement Speed"
        ],
        "gloves": [
          "+140 to maximum Life",
          "Adds 7 to 14 Physical Damage to Attacks",
          "14% increased Attack Speed",
          "Adds 14 to 22 Cold damage to Attacks"
        ],
        "helmet": [
          "20% increased Rarity of Items found",
          "+140 to maximum Life"
        ],
        "ring": [
          "+140 to maximum Life",
          "Adds 10 to 18 Physical Damage to Attacks",
          "Adds 16 to 25 Cold damage to Attacks"
        ],
        "weapon": [
          "Adds 40 to 62 Cold Damage",
          "135% increased Physical Damage",
          "Adds 16 to 28 Physical Damage",
          "+2 to Level of all Projectile Skills"
        ]
      },
      "tree": {
        "main": [
          56651,
          35234,
          6789,
          4313,
          28992,
          22795,
          42781,
          55429,
          22049,
          60505,
          28050,
          63888,
          35901,
          12611,
          64213,
          61246,
          144,
          26598,
          32701,
          43877,
          56493,
          21746,
          43691,
          24647,
          56045,
          53149,
          32683,
          40068,
          48198,
          15975,
          62984,
          21336,
          49220,
          14725,
          34233,
          62464,
          17854,
          11825,
          42794,
          31433,
          54984,
          36576,
          25055,
          34015,
          24287,
          5305,
          3431,
          43082,
          48116,
          2582,
          27705,
          48773,
          44776,
          9405,
          59720,
          1841,
          3543,
          31825,
          16142,
          15625,
          22811,
          47895,
          65009,
          29517,
          27500,
          18818,
          21314,
          50912,
          31683,
          3209,
          65091,
          51707,
          23253
        ],
        "asc": [
          61461,
          42416,
          46854,
          12033,
          3987,
          30,
          39723,
          5817
        ],
        "attr": [
          [
            65009,
            "a"
          ],
          [
            29517,
            "a"
          ],
          [
            27500,
            "a"
          ]
        ]
      }
    },
    {
      "key": "https://mobalytics.gg/poe-2/builds/ice-shot-deadeye#Midgame",
      "name": "Midgame",
      "min": 75,
      "max": 84,
      "guessed": true,
      "attrs": {
        "str": 40,
        "dex": 95,
        "int": 60
      },
      "note": "Midgame setup that should be able to do the quest version of all pinnacle bosses.This gear should be easily acquirable with pure SSF gameplay or very little trading. This is a non-crit and pure life/evasion setup.",
      "gems": [
        [
          "Ice Shot",
          [
            "Elemental Armament II",
            "Ice Bite II",
            "Rapid Attacks II",
            "Fork",
            "Heavy Projectiles II"
          ],
          "set1"
        ],
        [
          "Snipe",
          [
            "Elemental Armament II",
            "Concentrated Area",
            "Elemental Focus",
            "Window of Opportunity II",
            "Heavy Projectiles II"
          ],
          "set1"
        ],
        [
          "Blazing Vortex",
          [
            "Multishot II",
            "Cooldown Recovery II",
            "Durability II",
            "Concentrated Area"
          ],
          "set2"
        ],
        [
          "Ice-Tipped Arrows",
          [
            "Magnified Area II",
            "Elemental Armament II",
            "Short Fuse I",
            "Longshot II"
          ],
          "set1"
        ],
        [
          "Freezing Mark",
          [
            "Innervate",
            "Charged Mark",
            "Eternal Mark",
            "Prolonged Duration II"
          ],
          "set2"
        ],
        [
          "Barrage",
          [
            "Cooldown Recovery II",
            "Perpetual Charge",
            "Rapid Casting II"
          ],
          "set1"
        ],
        [
          "Herald of Ice",
          [
            "Magnified Area II",
            "Elemental Armament II",
            "Longshot II",
            "Cold Attunement",
            "Elemental Focus"
          ]
        ],
        [
          "Combat Frenzy",
          [
            "Charge Profusion II",
            "Lunar Bombardment"
          ]
        ],
        [
          "Mirage Archer",
          [
            "Ice Shot",
            "Elemental Armament II",
            "Deliberation",
            "Cooldown Recovery II"
          ]
        ],
        [
          "Mirage Deadeye",
          [
            "Ice Shot",
            "Elemental Armament II",
            "Rapid Attacks II",
            "Deliberation",
            "Cooldown Recovery II"
          ]
        ]
      ],
      "passives": [
        "Honed Instincts",
        "Clean Shot",
        "Agile Succession",
        "Essence of the Mountain",
        "Step Like Mist",
        "Mindful Awareness",
        "Flow Like Water",
        "Flow State",
        "Escape Velocity",
        "Catalysis",
        "Acceleration",
        "Beastial Skin",
        "Enhanced Reflexes",
        "Deep Freeze",
        "Concussive Attack",
        "Blinding Strike",
        "Piercing Ice",
        "Maiming Strike",
        "Coming Calamity",
        "Quick Fingers",
        "Marked for Sickness",
        "Marked Agility",
        "Frazzled",
        "Vile Wounds",
        "Imbibed Power",
        "Master Fletching",
        "Primal Sundering",
        "The Noble Wolf",
        "The Wild Cat",
        "Harness the Elements",
        "Conservative Casting",
        "Feathered Fletching"
      ],
      "ascendancy": [
        "Projectile Proximity Specialisation",
        "Endless Munitions",
        "Gathering Winds",
        "Mirage Deadeye"
      ],
      "gear": {
        "amulet": [
          "+30 to Spirit",
          "+3 to Level of all Projectile Skills"
        ],
        "belt": [
          "+160 to maximum Life",
          "+31 to Strength"
        ],
        "body": [
          "Gain Deflection Rating equal to 21% of Evasion Rating",
          "+333 to Evasion Rating",
          "140% increased Evasion Rating"
        ],
        "boots": [
          "+140 to maximum Life",
          "Gain Deflection Rating equal to 21% of Evasion Rating",
          "35% increased Movement Speed"
        ],
        "gloves": [
          "+140 to maximum Life",
          "Adds 7 to 14 Physical Damage to Attacks",
          "14% increased Attack Speed",
          "Adds 14 to 22 Cold damage to Attacks"
        ],
        "helmet": [
          "20% increased Rarity of Items found",
          "+140 to maximum Life"
        ],
        "ring": [
          "+140 to maximum Life",
          "Adds 10 to 18 Physical Damage to Attacks",
          "Adds 16 to 25 Cold damage to Attacks"
        ],
        "weapon": [
          "Adds 40 to 62 Cold Damage",
          "135% increased Physical Damage",
          "Adds 16 to 28 Physical Damage",
          "+2 to Level of all Projectile Skills"
        ]
      },
      "tree": {
        "main": [
          56651,
          35234,
          6789,
          4313,
          28992,
          22795,
          42781,
          55429,
          22049,
          60505,
          28050,
          63888,
          35901,
          64213,
          61246,
          144,
          26598,
          32701,
          43877,
          56493,
          21746,
          43691,
          24647,
          56045,
          53149,
          32683,
          40068,
          48198,
          15975,
          62984,
          21336,
          49220,
          14725,
          34233,
          62464,
          17854,
          11825,
          42794,
          31433,
          54984,
          36576,
          25055,
          34015,
          24287,
          5305,
          3431,
          43082,
          48116,
          2582,
          27705,
          48773,
          44776,
          9405,
          59720,
          14539,
          38728,
          51707,
          1841,
          3543,
          31825,
          16142,
          13783,
          30695,
          29517,
          18818,
          21314,
          50912,
          65009,
          61356,
          12498,
          30341,
          47895,
          15625,
          22811,
          27500,
          12611,
          31683,
          11604,
          29408,
          31888,
          34300,
          32671,
          23253,
          21112,
          328,
          60764,
          36634
        ],
        "asc": [
          61461,
          42416,
          46854,
          12033,
          3987,
          30,
          39723,
          5817
        ],
        "attr": [
          [
            27500,
            "a"
          ]
        ]
      }
    },
    {
      "key": "https://mobalytics.gg/poe-2/builds/ice-shot-deadeye#Hybrid swap",
      "name": "Hybrid swap",
      "min": 85,
      "max": 85,
      "guessed": true,
      "attrs": {
        "str": 40,
        "dex": 100,
        "int": 55
      },
      "note": "",
      "gems": [
        [
          "Ice Shot",
          [
            "Elemental Armament II",
            "Ice Bite II",
            "Rapid Attacks II",
            "Fork",
            "Heavy Projectiles II"
          ],
          "set1"
        ],
        [
          "Snipe",
          [
            "Elemental Armament II",
            "Concentrated Area",
            "Elemental Focus",
            "Window of Opportunity II",
            "Heavy Projectiles II"
          ],
          "set1"
        ],
        [
          "Blazing Vortex",
          [
            "Multishot II",
            "Cooldown Recovery II",
            "Durability II",
            "Concentrated Area"
          ],
          "set2"
        ],
        [
          "Ice-Tipped Arrows",
          [
            "Magnified Area II",
            "Elemental Armament II",
            "Short Fuse I",
            "Longshot II"
          ],
          "set1"
        ],
        [
          "Freezing Mark",
          [
            "Innervate",
            "Charged Mark",
            "Eternal Mark",
            "Prolonged Duration II"
          ],
          "set2"
        ],
        [
          "Barrage",
          [
            "Cooldown Recovery II",
            "Perpetual Charge",
            "Rapid Casting II"
          ],
          "set1"
        ],
        [
          "Herald of Ice",
          [
            "Magnified Area II",
            "Elemental Armament II",
            "Longshot II",
            "Cold Attunement",
            "Elemental Focus"
          ]
        ],
        [
          "Ghost Dance",
          [
            "Cooldown Recovery II"
          ]
        ],
        [
          "Mirage Archer",
          [
            "Ice Shot",
            "Elemental Armament II",
            "Deliberation",
            "Heavy Projectiles II",
            "Cooldown Recovery II"
          ]
        ],
        [
          "Mirage Deadeye",
          [
            "Ice Shot",
            "Elemental Armament II",
            "Heavy Projectiles II",
            "Deliberation",
            "Cooldown Recovery II"
          ]
        ]
      ],
      "passives": [
        "Honed Instincts",
        "Clean Shot",
        "Agile Succession",
        "Essence of the Mountain",
        "Step Like Mist",
        "Mindful Awareness",
        "Flow Like Water",
        "Flow State",
        "Escape Velocity",
        "Catalysis",
        "Acceleration",
        "Beastial Skin",
        "Deep Freeze",
        "Concussive Attack",
        "Blinding Strike",
        "Piercing Ice",
        "Maiming Strike",
        "Coming Calamity",
        "Quick Fingers",
        "Marked for Sickness",
        "Marked Agility",
        "Frazzled",
        "Imbibed Power",
        "Master Fletching",
        "Shimmering",
        "Immaterial",
        "Subterfuge Mask",
        "Primal Sundering",
        "The Noble Wolf",
        "The Wild Cat",
        "Harness the Elements",
        "Conservative Casting",
        "Feathered Fletching"
      ],
      "ascendancy": [
        "Projectile Proximity Specialisation",
        "Endless Munitions",
        "Gathering Winds",
        "Mirage Deadeye"
      ],
      "gear": {
        "amulet": [
          "+30 to Spirit",
          "+3 to Level of all Projectile Skills"
        ],
        "belt": [
          "+160 to maximum Life",
          "+31 to Strength"
        ],
        "body": [
          "Gain Deflection Rating equal to 21% of Evasion Rating",
          "+333 to Evasion Rating",
          "140% increased Evasion Rating"
        ],
        "boots": [
          "Gain Deflection Rating equal to 21% of Evasion Rating",
          "35% increased Movement Speed",
          "92% increased Evasion and Energy Shield"
        ],
        "gloves": [
          "+140 to maximum Life",
          "Adds 7 to 14 Physical Damage to Attacks",
          "14% increased Attack Speed",
          "Adds 14 to 22 Cold damage to Attacks"
        ],
        "helmet": [
          "+48 to maximum Energy Shield",
          "92% increased Energy Shield"
        ],
        "ring": [
          "+140 to maximum Life",
          "Adds 10 to 18 Physical Damage to Attacks",
          "Adds 16 to 25 Cold damage to Attacks"
        ],
        "weapon": [
          "Adds 40 to 62 Cold Damage",
          "135% increased Physical Damage",
          "Adds 16 to 28 Physical Damage",
          "+2 to Level of all Projectile Skills"
        ]
      },
      "tree": {
        "main": [
          56651,
          35234,
          6789,
          4313,
          28992,
          22795,
          42781,
          55429,
          22049,
          60505,
          28050,
          63888,
          35901,
          64213,
          61246,
          144,
          26598,
          32701,
          43877,
          56493,
          21746,
          43691,
          24647,
          56045,
          53149,
          32683,
          40068,
          48198,
          15975,
          62984,
          21336,
          49220,
          14725,
          34233,
          62464,
          17854,
          11825,
          42794,
          31433,
          54984,
          36576,
          25055,
          34015,
          24287,
          5305,
          3431,
          43082,
          48116,
          2582,
          27705,
          48773,
          44776,
          9405,
          59720,
          1841,
          3543,
          31825,
          16142,
          29517,
          18818,
          21314,
          50912,
          65009,
          61356,
          12498,
          30341,
          53941,
          17367,
          12761,
          12249,
          19156,
          11604,
          33366,
          10944,
          55193,
          47895,
          15625,
          65161,
          3170,
          22811,
          27500,
          12611,
          31683,
          29408,
          31888,
          34300,
          32671,
          21112,
          328,
          60764,
          36634
        ],
        "asc": [
          61461,
          42416,
          46854,
          12033,
          3987,
          30,
          39723,
          5817
        ],
        "attr": [
          [
            26432,
            "a"
          ],
          [
            12890,
            "a"
          ],
          [
            42118,
            "a"
          ],
          [
            27500,
            "a"
          ]
        ]
      }
    },
    {
      "key": "https://mobalytics.gg/poe-2/builds/ice-shot-deadeye#Uber Endgame",
      "name": "Uber Endgame",
      "min": 86,
      "max": 100,
      "guessed": true,
      "attrs": {
        "str": 45,
        "dex": 100,
        "int": 60
      },
      "note": "This is the high end version of Ice Shot deadeye, will be very expensive.",
      "gems": [
        [
          "Ice Shot",
          [
            "Elemental Armament II",
            "Ice Bite II",
            "Rapid Attacks II",
            "Fork",
            "Heavy Projectiles II"
          ],
          "set1"
        ],
        [
          "Snipe",
          [
            "Elemental Armament II",
            "Concentrated Area",
            "Elemental Focus",
            "Window of Opportunity II",
            "Heavy Projectiles II"
          ],
          "set1"
        ],
        [
          "Blazing Vortex",
          [
            "Multishot II",
            "Cooldown Recovery II",
            "Durability II",
            "Concentrated Area",
            "Rapid Attacks II"
          ],
          "set2"
        ],
        [
          "Barrage",
          [
            "Cooldown Recovery II",
            "Perpetual Charge",
            "Rapid Casting II"
          ],
          "set1"
        ],
        [
          "Freezing Mark",
          [
            "Innervate",
            "Charged Mark",
            "Eternal Mark",
            "Prolonged Duration II"
          ],
          "set2"
        ],
        [
          "Frost Bomb",
          [
            "Potent Exposure",
            "Prolonged Duration II",
            "Magnified Area II",
            "Efficiency II"
          ],
          "set2"
        ],
        [
          "Herald of Ice",
          [
            "Magnified Area II",
            "Elemental Armament II",
            "Longshot II",
            "Cold Attunement",
            "Elemental Focus"
          ]
        ],
        [
          "Wind Dancer",
          [
            "Knockback"
          ]
        ],
        [
          "Ghost Dance",
          [
            "Cooldown Recovery II"
          ]
        ],
        [
          "Mirage Archer",
          [
            "Ice Shot",
            "Elemental Armament II",
            "Deliberation",
            "Rapid Attacks II",
            "Cooldown Recovery II"
          ]
        ],
        [
          "Mirage Deadeye",
          [
            "Ice Shot",
            "Elemental Armament II",
            "Rapid Attacks II",
            "Deliberation",
            "Cooldown Recovery II"
          ]
        ]
      ],
      "passives": [
        "Honed Instincts",
        "Agile Succession",
        "Step Like Mist",
        "Mindful Awareness",
        "Flow Like Water",
        "Flow State",
        "Escape Velocity",
        "Catalysis",
        "Acceleration",
        "Shimmering",
        "Immaterial",
        "Subterfuge Mask",
        "Harness the Elements",
        "Vile Wounds",
        "Sniper",
        "Feathered Fletching",
        "Crashing Wave",
        "Tenfold Attacks",
        "Conservative Casting",
        "Spectral Ward",
        "Kite Runner",
        "Altered Brain Chemistry",
        "Concussive Attack",
        "Blinding Strike",
        "Coming Calamity",
        "Distracted Target",
        "Killer Instinct",
        "Disorientation",
        "Frazzled",
        "Stripped Defences",
        "Overexposure",
        "Deep Freeze",
        "Maiming Strike"
      ],
      "ascendancy": [
        "Projectile Proximity Specialisation",
        "Endless Munitions",
        "Gathering Winds",
        "Mirage Deadeye"
      ],
      "gear": {
        "amulet": [
          "+21 to all Attributes",
          "+43 to Spirit",
          "!45% increased maximum Energy Shield",
          "!+3 to Level of all Projectile Skills"
        ],
        "belt": [
          "U:Headhunter"
        ],
        "body": [
          "U:Pragmatism"
        ],
        "boots": [
          "15% increased Rarity of Items found",
          "+31% to Cold Resistance",
          "+31% to Lightning Resistance",
          "!35% increased Movement Speed",
          "!+48 to maximum Energy Shield",
          "!92% increased Energy Shield"
        ],
        "gloves": [
          "15% increased Rarity of Items found",
          "+140 to maximum Life",
          "+36% to Fire Resistance",
          "14% increased Attack Speed",
          "Adds 1 to 60 Lightning damage to Attacks",
          "Adds 21 to 32 Cold damage to Attacks"
        ],
        "helmet": [
          "6% increased Rarity of Items found",
          "+42 to maximum Life",
          "!+48 to maximum Energy Shield",
          "!131% increased Energy Shield"
        ],
        "ring": [
          "15% increased Rarity of Items found",
          "Adds 10 to 18 Physical Damage to Attacks",
          "Adds 1 to 48 Lightning damage to Attacks",
          "Adds 16 to 25 Cold damage to Attacks"
        ],
        "weapon": [
          "Bow Attacks have +75% Surpassing chance to fire an additional Projectile",
          "Adds 40 to 62 Cold Damage",
          "!155% increased Physical Damage",
          "!Adds 21 to 36 Physical Damage",
          "+2 to Level of all Projectile Skills"
        ]
      },
      "tree": {
        "main": [
          56651,
          35234,
          6789,
          4313,
          28992,
          60505,
          35901,
          64213,
          61246,
          144,
          26598,
          32701,
          43877,
          56493,
          21746,
          43691,
          24647,
          56045,
          48198,
          15975,
          62984,
          21336,
          49220,
          14725,
          34233,
          62464,
          17854,
          11825,
          42794,
          31433,
          54984,
          34015,
          24287,
          5305,
          3431,
          43082,
          48116,
          2582,
          29517,
          65009,
          53941,
          17367,
          12761,
          12249,
          19156,
          11604,
          17088,
          42750,
          33366,
          10944,
          55193,
          47895,
          27500,
          12611,
          31683,
          13783,
          30695,
          21112,
          38993,
          11526,
          36634,
          60764,
          32545,
          61196,
          4157,
          34168,
          50635,
          25971,
          61373,
          29408,
          31888,
          34300,
          32671,
          16387,
          51741,
          57821,
          26034,
          42805,
          56838,
          34324,
          24958,
          41877,
          12078,
          26107,
          53771,
          52361,
          15438,
          53958,
          63517,
          48974,
          38296,
          19808,
          32155,
          25700,
          41096,
          36576
        ],
        "asc": [
          61461,
          42416,
          46854,
          12033,
          3987,
          30,
          39723,
          5817
        ],
        "attr": [
          [
            26432,
            "a"
          ],
          [
            12890,
            "a"
          ],
          [
            42118,
            "a"
          ],
          [
            27500,
            "a"
          ],
          [
            61196,
            "a"
          ],
          [
            58329,
            "i"
          ],
          [
            31950,
            "i"
          ],
          [
            8569,
            "i"
          ],
          [
            47177,
            "i"
          ],
          [
            11672,
            "i"
          ],
          [
            39037,
            "i"
          ],
          [
            57710,
            "i"
          ],
          [
            8616,
            "i"
          ],
          [
            46819,
            "i"
          ],
          [
            14543,
            "i"
          ],
          [
            40783,
            "i"
          ],
          [
            49512,
            "i"
          ]
        ]
      }
    }
  ],
  "presetId": "ice-shot-deadeye",
  "presetLabel": "Ice Shot Deadeye (Fubgun 1.0 leveling + endgame)",
  "defence": "evasion"
};
