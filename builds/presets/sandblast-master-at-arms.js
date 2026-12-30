// Ready-made preset: Sandblast Master at Arms (Duelist) by Phylaris, imported from Mobalytics on 2026-12-28 (Al asked for it).
// https://mobalytics.gg/poe-2/builds/phylaris-duelist-swords  Stages reordered by budget: Cheap, 50 divine, Full.

module.exports = {
  "id": "preset-sandblast-master-at-arms",
  "label": "P",
  "accent": "#c9a0ff",
  "className": "Duelist",
  "ascendancy": "Master at Arms",
  "title": "Sandblast Master at Arms",
  "author": "Phylaris",
  "url": "https://mobalytics.gg/poe-2/builds/phylaris-duelist-swords",
  "urls": [
    "https://mobalytics.gg/poe-2/builds/phylaris-duelist-swords"
  ],
  "classMatch": "Duelist|Master at Arms",
  "style": "melee",
  "weaponClasses": {
    "Daggers": "weapon"
  },
  "weights": {
    "life": 1,
    "mana": 0.3,
    "spirit": 2,
    "res_fire": 1.2,
    "res_cold": 1.2,
    "res_lightning": 1.2,
    "res_chaos": 0.8,
    "str": 0.8909090909090909,
    "dex": 0.7272727272727273,
    "int": 0.5818181818181818,
    "ms": 4,
    "attack_speed": 3,
    "cast_speed": 0,
    "flat_phys": 2.4,
    "flat_lightning": 1.2,
    "flat_cold": 0.6857142857142857,
    "flat_fire": 1.5428571428571427,
    "flat_chaos": 0.6,
    "lvl_melee": 30,
    "lvl_projectile": 0,
    "lvl_bow": 0,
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
    "lightning_pct": 0.6,
    "cold_pct": 0.34285714285714286,
    "fire_pct": 0.7714285714285714,
    "chaos_pct": 0.3,
    "proj_speed": 0,
    "bow_dmg": 0,
    "arm_ele": 1,
    "arm_flat": 0.22090909090909092,
    "arm_pct": 0.8836363636363637,
    "eva_flat": 0.14727272727272728,
    "eva_pct": 0.5890909090909091,
    "es_flat": 0.13636363636363635,
    "es_pct": 0.2727272727272727,
    "base_armour": 0.14727272727272728,
    "base_evasion": 0.09818181818181819,
    "base_es": 0.06545454545454546
  },
  "dpsWeights": {
    "phys": 1,
    "lightning": 0.5,
    "cold": 0.28571428571428575,
    "fire": 0.6428571428571428,
    "chaos": 0.25,
    "ele": 0.6
  },
  "uniques": [
    "Headhunter",
    "Morior Invictus",
    "Uhtred's Chalice",
    "Arakaali's Gift",
    "For Utopia",
    "Constricting Command",
    "Greentusk",
    "Svalinn"
  ],
  "uniqueSlots": {
    "Headhunter": "Belt",
    "Morior Invictus": "Body armour",
    "Uhtred's Chalice": "Mana flask",
    "Arakaali's Gift": "Charm",
    "For Utopia": "Charm",
    "Constricting Command": "Helmet",
    "Greentusk": "One hand sword",
    "Svalinn": "Tower shield"
  },
  "vendor": [],
  "quests": [
    [
      "Act 1",
      "Clearfell",
      "Beira of the Rotten Pack",
      "+10% to Cold Resistance"
    ],
    [
      "Act 1",
      "Freythorn",
      "The King in the Mists",
      "+30 to Spirit"
    ],
    [
      "Act 1",
      "Ogham Manor",
      "Candlemass, the Living Rite",
      "+20 to maximum Life"
    ],
    [
      "Act 2",
      "The Spires of Deshar",
      "Sisters of Garukhan",
      "+10% to Lightning Resistance"
    ],
    [
      "Act 3",
      "The Azak Bog",
      "Ignagduk, the Bog Witch",
      "+30 to Spirit"
    ],
    [
      "Act 3",
      "Jiquani's Machinarium",
      "Blackjaw, the Remnant",
      "+10% to Fire Resistance"
    ],
    [
      "Act 4",
      "Eye of Hinekora",
      "Navali's Rest",
      "5% increased Maximum Mana"
    ]
  ],
  "tips": [
    "The guide is built for about 50 divines to feel decent; the Cheap Endgame stage is the entry version.",
    "The guide warns the build is very buggy on controller."
  ],
  "phases": [
    {
      "key": "https://mobalytics.gg/poe-2/builds/phylaris-duelist-swords#50d budget",
      "name": "50 divine budget (switch in here)",
      "min": 1,
      "max": 87,
      "guessed": true,
      "attrs": {
        "str": 135,
        "dex": 85,
        "int": 50
      },
      "note": "Phylaris switches into this build around level 80, so keep levelling on your other guide until then. https://www.youtube.com/watch?v=bGmCzyQp4WwWepset 1 = ShroudWepset 2 = Sand of the Dunes, Sandblast, Shock and Awe, EviscerateWepset 3 = Engage, WarcryHerald of Ash, Berserk, Scavenged Plating = Set 2Overwhelming Presence in Set 1+3 (with unset ring)",
      "gems": [
        [
          "Shroud",
          [
            "Beguiling Shades",
            "Deatheater",
            "Second Wind III",
            "Rapid Attacks II",
            "Uhtred's Rite"
          ]
        ],
        [
          "Overwhelming Presence",
          [
            "Strong Hearted",
            "Cool Headed",
            "Vitality II"
          ]
        ],
        [
          "Cast on Block",
          [
            "Entangle",
            "Relentless Stun",
            "Seismic Upheaval",
            "Pure Brutality"
          ]
        ],
        [
          "Blood Pool",
          [
            "Encroaching Ground",
            "Acrimony",
            "Slow Potency",
            "Swift Affliction II"
          ]
        ],
        [
          "Sand of the Dunes",
          [
            "Execute II",
            "Eroding Sands",
            "Brutality II",
            "Magnified Area II",
            "Heft"
          ]
        ],
        [
          "Impaling Blade",
          [
            "Cooldown Recovery II",
            "Heavy Swing",
            "Pursuit III",
            "Close Combat II"
          ]
        ],
        [
          "Scavenged Plating",
          [
            "Prolonged Duration II"
          ]
        ],
        [
          "Herald of Ash",
          [
            "Magnified Area II",
            "Ignite III",
            "Wildfire",
            "Searing Flame III",
            "Combustion"
          ]
        ],
        [
          "Berserk",
          []
        ],
        [
          "Eviscerate",
          [
            "Close Combat II",
            "Momentum",
            "Rapid Attacks II",
            "Vampirism",
            "Heavy Swing"
          ]
        ],
        [
          "Shock and Awe",
          [
            "Glorious Carnage",
            "Elemental Armament II",
            "Retreat III",
            "Dominus' Grasp",
            "Elemental Penetration"
          ]
        ],
        [
          "Sandblast",
          [
            "Rageforged II",
            "Stun II",
            "Expanse",
            "Pursuit III",
            "Zerphi's Infamy"
          ]
        ],
        [
          "Infernal Cry",
          [
            "Echoing Cry",
            "Raging Cry",
            "Infernal Empowerment",
            "Lifetap",
            "Cooldown Recovery II"
          ]
        ],
        [
          "Engage",
          [
            "Rapid Attacks II",
            "Rage III",
            "Relentless Stun",
            "Ancestral Call II",
            "Reprieve"
          ]
        ]
      ],
      "passives": [
        "Heavy Blade",
        "Ripping Blade",
        "Gem Enthusiast",
        "Engineered Blaze",
        "Sanguine Rite",
        "Vampiric Embrace",
        "Iron Reflexes",
        "Goring",
        "Tactical Retreat",
        "Protraction",
        "Giant's Blood",
        "Tempered Defences",
        "Battle Trance",
        "Paranoia",
        "Thrill of Battle",
        "Cruel Methods",
        "Untouchable",
        "Bond of the Wolf",
        "Adrenaline Rush",
        "Favourable Odds",
        "Mass Hysteria",
        "Momentum",
        "Light on your Feet",
        "Last Stand",
        "Readied Recovery",
        "Giantslayer",
        "Crushing Verdict",
        "Overwhelm",
        "Colossal Weapon",
        "Lunaris' Despair",
        "Frantic Fighter",
        "Perfect Opportunity",
        "Combatant",
        "Reprisal",
        "Roaring Cries",
        "Vocal Empowerment",
        "Reverberating Parry",
        "Aspect of the Sisters",
        "Solaris' Wrath",
        "Viridi's Will"
      ],
      "ascendancy": [
        "Formative Years",
        "Defensive Styles",
        "Traditions of Combat",
        "Manifold Master",
        "Weapon Mastery: Consideration",
        "Weapon Mastery: Ruin",
        "Weapon Mastery: Pinpoint"
      ],
      "gear": {
        "amulet": [
          "50% increased Armour",
          "+99 to maximum Life",
          "6% increased maximum Life",
          "+2 to Level of all Melee Skills",
          "+20 to Strength",
          "+17% to Fire and Chaos Resistances"
        ],
        "belt": [
          "+225 to Armour",
          "+139 to maximum Life",
          "33% increased Charm Effect Duration",
          "+30 to Strength",
          "+30% to Cold Resistance",
          "+40% to Lightning Resistance"
        ],
        "body": [
          "U:Morior Invictus"
        ],
        "boots": [
          "35% increased Movement Speed",
          "+85 to Armour",
          "+78 to Evasion Rating",
          "+159 to maximum Life",
          "+35% to Cold Resistance",
          "Cannot be Frozen",
          "19% increased Skill Effect Duration"
        ],
        "gloves": [
          "32% increased Evasion Rating",
          "Adds 3 to 67 Lightning damage to Attacks",
          "+32 to maximum Life",
          "+119 to maximum Life",
          "+2 to Level of all Melee Skills",
          "+24 to Dexterity",
          "+35% to Lightning Resistance"
        ],
        "helmet": [
          "U:Constricting Command"
        ],
        "ring": [
          "Adds 10 to 14 Fire damage to Attacks",
          "Adds 1 to 45 Lightning damage to Attacks",
          "+99 to maximum Life",
          "+11% to all Elemental Resistances",
          "+35% to Fire Resistance",
          "+40% to Cold Resistance"
        ],
        "weapon": [
          "28% increased Attack Speed",
          "24% increased Physical Damage",
          "49% increased Physical Damage",
          "Adds 3 to 9 Cold Damage",
          "+46 to Accuracy Rating",
          "+12 to Dexterity",
          "Gain 5 Mana per enemy killed"
        ]
      },
      "tree": {
        "main": [
          59779,
          42350,
          61438,
          28510,
          10247,
          28370,
          7628,
          41646,
          48670,
          51299,
          35265,
          31903,
          37258,
          28304,
          21762,
          28175,
          64471,
          8493,
          45824,
          61441,
          54138,
          37963,
          2491,
          38564,
          27290,
          59263,
          54099,
          2847,
          364,
          49285,
          34202,
          32976,
          55802,
          58814,
          31626,
          50516,
          2814,
          51048,
          17702,
          20952,
          35359,
          49379,
          12085,
          61197,
          55613,
          13311,
          38489,
          49467,
          28492,
          21716,
          9583,
          47316,
          46931,
          17825,
          51561,
          62498,
          3446,
          27082,
          53719,
          21387,
          63114,
          16845,
          52298,
          31805,
          44461,
          54998,
          22975,
          32349,
          7716,
          11786,
          29447,
          18157,
          52556,
          16347,
          52373,
          37276,
          11257,
          10271,
          58038,
          31566,
          7049,
          24766,
          25711,
          14091,
          23993,
          42981,
          11753,
          56910
        ],
        "asc": [
          45394,
          30726,
          1276,
          57008,
          27144,
          34566,
          34463,
          50042,
          18262,
          32805,
          49122
        ],
        "attr": [
          [
            2847,
            "s"
          ],
          [
            2864,
            "s"
          ],
          [
            3446,
            "s"
          ],
          [
            8493,
            "s"
          ],
          [
            13279,
            "s"
          ],
          [
            16484,
            "s"
          ],
          [
            16845,
            "s"
          ],
          [
            17702,
            "s"
          ],
          [
            18923,
            "s"
          ],
          [
            20952,
            "s"
          ],
          [
            21387,
            "s"
          ],
          [
            21762,
            "s"
          ],
          [
            24287,
            "s"
          ],
          [
            24786,
            "s"
          ],
          [
            24922,
            "s"
          ],
          [
            27082,
            "s"
          ],
          [
            27296,
            "s"
          ],
          [
            28175,
            "s"
          ],
          [
            28304,
            "s"
          ],
          [
            28510,
            "s"
          ],
          [
            30657,
            "s"
          ],
          [
            31903,
            "s"
          ],
          [
            34015,
            "s"
          ],
          [
            34201,
            "s"
          ],
          [
            35265,
            "s"
          ],
          [
            37258,
            "s"
          ],
          [
            38463,
            "s"
          ],
          [
            42350,
            "s"
          ],
          [
            48670,
            "s"
          ],
          [
            49657,
            "s"
          ],
          [
            51048,
            "s"
          ],
          [
            51299,
            "s"
          ],
          [
            51561,
            "s"
          ],
          [
            52125,
            "s"
          ],
          [
            52298,
            "s"
          ],
          [
            53719,
            "s"
          ],
          [
            54099,
            "s"
          ],
          [
            54282,
            "s"
          ],
          [
            55802,
            "s"
          ],
          [
            56978,
            "s"
          ],
          [
            58814,
            "s"
          ],
          [
            59777,
            "s"
          ],
          [
            61438,
            "s"
          ],
          [
            62498,
            "s"
          ],
          [
            63114,
            "s"
          ],
          [
            63526,
            "s"
          ],
          [
            64471,
            "s"
          ],
          [
            7628,
            "d"
          ],
          [
            10247,
            "d"
          ],
          [
            28370,
            "d"
          ],
          [
            41646,
            "d"
          ],
          [
            22975,
            "i"
          ]
        ]
      }
    },
    {
      "key": "https://mobalytics.gg/poe-2/builds/phylaris-duelist-swords#Full Endgame",
      "name": "Full Endgame",
      "min": 88,
      "max": 100,
      "guessed": true,
      "attrs": {
        "str": 115,
        "dex": 90,
        "int": 50
      },
      "note": "Expensive endgame version. Wepset 1 = ShroudWepset 2 = Sand of the Dunes, Sandblast, Shock and Awe, EviscerateWepset 3 = Engage, WarcryHerald of Ash/Thunder, Berserk, Scavenged Plating = Set 2\nOverwhelming Presence (to help stun) or Time of Need (so you can run temp chains) in Set 1+3 Use Thunder if",
      "gems": [
        [
          "Shroud",
          [
            "Beguiling Shades",
            "Deatheater",
            "Second Wind III",
            "Rapid Attacks II",
            "Uhtred's Rite"
          ]
        ],
        [
          "Cast on Block",
          [
            "Entangle",
            "Slow Potency",
            "Seismic Upheaval",
            "Relentless Stun"
          ]
        ],
        [
          "Overwhelming Presence",
          [
            "Cool Headed",
            "Strong Hearted",
            "Her Declaration",
            "Clarity II"
          ]
        ],
        [
          "Sand of the Dunes",
          [
            "Execute II",
            "Eroding Sands",
            "Sandstorm",
            "Rigwald's Ferocity",
            "Vorana's Siege"
          ]
        ],
        [
          "Eviscerate",
          [
            "Atalui's Bloodletting",
            "Rakiata's Flow",
            "Rapid Attacks II",
            "Momentum",
            "Close Combat II"
          ]
        ],
        [
          "Sandblast",
          [
            "Zerphi's Infamy",
            "Stun II",
            "Expanse",
            "Pursuit III",
            "Rageforged II"
          ]
        ],
        [
          "Shock and Awe",
          [
            "Dominus' Grasp",
            "Hyrri's Draw",
            "Glorious Carnage",
            "Elemental Armament II",
            "Retreat III"
          ]
        ],
        [
          "Berserk",
          [
            "Vitality I",
            "Uhtred's Omen"
          ]
        ],
        [
          "Herald of Thunder",
          [
            "Longshot II",
            "Magnified Area II",
            "Elemental Armament II",
            "Elemental Focus",
            "Elemental Penetration"
          ]
        ],
        [
          "Scavenged Plating",
          [
            "Prolonged Duration II"
          ]
        ],
        [
          "Blood Pool",
          [
            "Swift Affliction II",
            "Pure Brutality",
            "Encroaching Ground",
            "Acrimony"
          ]
        ],
        [
          "Engage",
          [
            "Rapid Attacks II",
            "Rage III",
            "Ancestral Advantage",
            "Ancestral Call II",
            "Reprieve"
          ]
        ],
        [
          "Infernal Cry",
          [
            "Echoing Cry",
            "Raging Cry",
            "Infernal Empowerment",
            "Lifetap",
            "Cooldown Recovery II"
          ]
        ]
      ],
      "passives": [
        "Heavy Blade",
        "Ripping Blade",
        "Gem Enthusiast",
        "Engineered Blaze",
        "Blurred Motion",
        "Iron Reflexes",
        "Goring",
        "Tactical Retreat",
        "Protraction",
        "Giant's Blood",
        "Tempered Defences",
        "Battle Trance",
        "Paranoia",
        "Thrill of Battle",
        "Cruel Methods",
        "Untouchable",
        "Adrenaline Rush",
        "Favourable Odds",
        "Mass Hysteria",
        "Momentum",
        "Light on your Feet",
        "Last Stand",
        "Readied Recovery",
        "Giantslayer",
        "Crushing Verdict",
        "Overwhelm",
        "Colossal Weapon",
        "Frantic Fighter",
        "Perfect Opportunity",
        "Combatant",
        "Roaring Cries",
        "Vocal Empowerment",
        "Sanguine Rite",
        "Vampiric Embrace",
        "Bond of the Wolf",
        "Lunaris' Despair",
        "Aspect of the Sisters",
        "Solaris' Wrath",
        "Viridi's Will",
        "Reverberating Parry",
        "Reprisal"
      ],
      "ascendancy": [
        "Formative Years",
        "Defensive Styles",
        "Traditions of Combat",
        "Manifold Master",
        "Weapon Mastery: Consideration",
        "Weapon Mastery: Ruin",
        "Weapon Mastery: Pinpoint"
      ],
      "gear": {
        "amulet": [
          "+159 to maximum Life",
          "6% increased maximum Life",
          "+2 to Level of all Melee Skills",
          "+30 to Dexterity",
          "+11% to all Elemental Resistances",
          "25% increased Global Armour, Evasion and Energy Shield"
        ],
        "belt": [
          "U:Headhunter"
        ],
        "body": [
          "U:Morior Invictus"
        ],
        "boots": [
          "32% increased Movement Speed",
          "100% increased Armour and Evasion",
          "+159 to maximum Life",
          "+40% to Cold Resistance",
          "40% increased Skill Effect Duration",
          "25% reduced Slowing Potency of Debuffs on You",
          "Immune to Chill"
        ],
        "gloves": [
          "42% increased Armour",
          "Adds 2 to 71 Lightning damage to Attacks",
          "+49 to maximum Life",
          "+139 to maximum Life",
          "+2 to Level of all Melee Skills",
          "+40% to Fire Resistance",
          "+30% to Cold Resistance"
        ],
        "helmet": [
          "U:Constricting Command"
        ],
        "ring": [
          "Adds 16 to 29 Physical Damage to Attacks",
          "Adds 1 to 53 Lightning damage to Attacks",
          "+119 to maximum Life",
          "+27 to Dexterity",
          "+35% to Lightning Resistance",
          "+17% to Lightning and Chaos Resistances"
        ],
        "weapon": [
          "28% increased Attack Speed",
          "Adds 5 to 7 Fire Damage",
          "Adds 1 to 4 Cold Damage",
          "Gain 9 Life per enemy killed",
          "Gain 5 Mana per enemy killed"
        ]
      },
      "tree": {
        "main": [
          59779,
          42350,
          61438,
          28510,
          10247,
          28370,
          7628,
          41646,
          48670,
          51299,
          35265,
          31903,
          37258,
          28304,
          21762,
          28175,
          64471,
          8493,
          45824,
          61441,
          54138,
          37963,
          2491,
          38564,
          27290,
          59263,
          54099,
          2847,
          364,
          49285,
          34202,
          32976,
          55802,
          58814,
          31626,
          50516,
          2814,
          51048,
          17702,
          49231,
          43183,
          11153,
          42177,
          23788,
          28492,
          21716,
          9583,
          47316,
          46931,
          17825,
          51561,
          62498,
          3446,
          27082,
          53719,
          21387,
          63114,
          16845,
          52298,
          31805,
          44461,
          54998,
          22975,
          32349,
          7716,
          11786,
          29447,
          18157,
          52556,
          16347,
          52373,
          37276,
          11257,
          10271,
          58038,
          31566,
          7049,
          24766,
          25711,
          14091,
          23993,
          42981,
          11753,
          56910,
          20952,
          35359,
          49379,
          12085,
          61197,
          55613,
          13311,
          38489,
          49467
        ],
        "asc": [
          45394,
          30726,
          1276,
          57008,
          27144,
          34566,
          34463,
          50042,
          18262,
          32805,
          49122
        ],
        "attr": [
          [
            2847,
            "s"
          ],
          [
            2864,
            "s"
          ],
          [
            3446,
            "s"
          ],
          [
            7628,
            "s"
          ],
          [
            8493,
            "s"
          ],
          [
            10247,
            "s"
          ],
          [
            13279,
            "s"
          ],
          [
            16484,
            "s"
          ],
          [
            16845,
            "s"
          ],
          [
            17702,
            "s"
          ],
          [
            18923,
            "s"
          ],
          [
            20952,
            "s"
          ],
          [
            21387,
            "s"
          ],
          [
            21762,
            "s"
          ],
          [
            24287,
            "s"
          ],
          [
            24786,
            "s"
          ],
          [
            24922,
            "s"
          ],
          [
            27082,
            "s"
          ],
          [
            27296,
            "s"
          ],
          [
            28175,
            "s"
          ],
          [
            28304,
            "s"
          ],
          [
            28370,
            "s"
          ],
          [
            28510,
            "s"
          ],
          [
            30657,
            "s"
          ],
          [
            31903,
            "s"
          ],
          [
            34015,
            "s"
          ],
          [
            34201,
            "s"
          ],
          [
            35265,
            "s"
          ],
          [
            37258,
            "s"
          ],
          [
            38463,
            "s"
          ],
          [
            41646,
            "s"
          ],
          [
            42350,
            "s"
          ],
          [
            48670,
            "s"
          ],
          [
            49657,
            "s"
          ],
          [
            51048,
            "s"
          ],
          [
            51299,
            "s"
          ],
          [
            51561,
            "s"
          ],
          [
            52125,
            "s"
          ],
          [
            52298,
            "s"
          ],
          [
            53719,
            "s"
          ],
          [
            54099,
            "s"
          ],
          [
            54282,
            "s"
          ],
          [
            55802,
            "s"
          ],
          [
            56978,
            "s"
          ],
          [
            58814,
            "s"
          ],
          [
            59777,
            "s"
          ],
          [
            61438,
            "s"
          ],
          [
            62498,
            "s"
          ],
          [
            63114,
            "s"
          ],
          [
            63526,
            "s"
          ],
          [
            64471,
            "s"
          ],
          [
            22975,
            "i"
          ]
        ]
      }
    }
  ],
  "presetId": "sandblast-master-at-arms",
  "presetLabel": "Sandblast Master at Arms (Phylaris)"
};
