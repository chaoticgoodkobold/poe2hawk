// Ready-made preset: Walking Calamity Shaman (Druid) by Pohx, imported from Mobalytics on 2026-12-30 (Al asked for the calamity Druid).
// https://mobalytics.gg/poe-2/builds/pohx-walking-calamity-shaman

module.exports = {
  "id": "preset-walking-calamity-shaman",
  "label": "P",
  "accent": "#c9a0ff",
  "className": "Druid",
  "ascendancy": "Shaman",
  "title": "Walking Calamity Shaman",
  "author": "Pohx",
  "url": "https://mobalytics.gg/poe-2/builds/pohx-walking-calamity-shaman",
  "urls": [
    "https://mobalytics.gg/poe-2/builds/pohx-walking-calamity-shaman"
  ],
  "classMatch": "Druid|Shaman",
  "style": "melee",
  "weaponClasses": {
    "Talismans": "weapon"
  },
  "weights": {
    "life": 1,
    "mana": 0.3,
    "spirit": 2,
    "res_fire": 1.2,
    "res_cold": 1.2,
    "res_lightning": 1.2,
    "res_chaos": 0.8,
    "str": 0.9,
    "dex": 0.6692307692307693,
    "int": 0.6307692307692307,
    "ms": 4,
    "attack_speed": 3,
    "cast_speed": 0,
    "flat_phys": 1.5818181818181818,
    "flat_lightning": 0.6,
    "flat_cold": 0.6,
    "flat_fire": 2.4,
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
    "lightning_pct": 0.3,
    "cold_pct": 0.3,
    "fire_pct": 1.2,
    "chaos_pct": 0.3,
    "proj_speed": 0,
    "bow_dmg": 0,
    "arm_ele": 1,
    "arm_flat": 0.22499999999999998,
    "arm_pct": 0.8999999999999999,
    "eva_flat": 0.12115384615384617,
    "eva_pct": 0.48461538461538467,
    "es_flat": 0.17307692307692307,
    "es_pct": 0.34615384615384615,
    "base_armour": 0.15000000000000002,
    "base_evasion": 0.08076923076923077,
    "base_es": 0.08307692307692308
  },
  "dpsWeights": {
    "phys": 0.6590909090909091,
    "lightning": 0.25,
    "cold": 0.25,
    "fire": 1,
    "chaos": 0.25,
    "ele": 0.6
  },
  "uniques": [],
  "uniqueSlots": {},
  "vendor": [],
  "quests": [],
  "tips": [],
  "phases": [
    {
      "key": "https://mobalytics.gg/poe-2/builds/pohx-walking-calamity-shaman#Level 35",
      "name": "Level 35",
      "min": 1,
      "max": 49,
      "guessed": true,
      "attrs": {
        "str": 30,
        "dex": 20,
        "int": 5
      },
      "note": "Make sure to pick SHAMAN. Moba is currently bugged and showing Oracle. I recommend going  Reactive Growth Into Avatar of Evolution",
      "gems": [
        [
          "Maul",
          [
            "Rage I",
            "Rapid Attacks I"
          ]
        ],
        [
          "Pounce",
          [
            "Mark for Death",
            "Crater"
          ]
        ],
        [
          "Herald of Ash",
          [
            "Magnified Area I"
          ]
        ],
        [
          "Ferocious Roar",
          [
            "Infernal Cry"
          ]
        ],
        [
          "Shockwave Totem",
          [
            "Prolonged Duration I"
          ]
        ],
        [
          "Savage Fury",
          []
        ],
        [
          "Furious Slam",
          [
            "Aftershock I",
            "Rapid Attacks I",
            "Close Combat I"
          ]
        ],
        [
          "Fury of the Mountain",
          [
            "Upheaval I",
            "Rapid Attacks I"
          ]
        ]
      ],
      "passives": [
        "Guardian of the Wilds",
        "Radial Force",
        "Harbinger of Disaster",
        "In Your Face",
        "Primal Spirit",
        "Bastion of the Forest",
        "Bashing Beast",
        "Sharpened Claw",
        "Swift Claw",
        "Piercing Claw",
        "Primal Rage"
      ],
      "ascendancy": [],
      "gear": {
        "amulet": [
          "+8% to all Elemental Resistances",
          "+19 to maximum Life",
          "+12 to Dexterity",
          "20% increased Evasion Rating"
        ],
        "belt": [
          "+59 to maximum Life",
          "10% increased Flask Charges gained",
          "+81 to Armour",
          "16 to 23 Physical Thorns damage"
        ],
        "body": [
          "+19 to maximum Life",
          "+31% of Armour also applies to Elemental Damage",
          "75% increased Armour",
          "16 to 23 Physical Thorns damage"
        ],
        "boots": [
          "+10% to Cold Resistance",
          "10% increased Movement Speed",
          "+11 to Stun Threshold"
        ],
        "gloves": [
          "+29 to maximum Life",
          "+15% to Cold Resistance",
          "+10% to Lightning Resistance",
          "+12 to Strength"
        ],
        "helmet": [
          "+19 to maximum Life",
          "+15% to Lightning Resistance",
          "+20 to Intelligence",
          "+16 to maximum Mana",
          "+60 to Accuracy Rating",
          "+19% of Armour also applies to Elemental Damage",
          "20% increased Armour and Energy Shield"
        ],
        "ring": [
          "Gain 3 Mana per enemy killed",
          "Adds 2 to 3 Physical Damage to Attacks",
          "Adds 1 to 3 Cold damage to Attacks"
        ],
        "weapon": [
          "10% increased Attack Speed",
          "15% reduced Attributes Requirements",
          "Adds 20 to 35 Physical Damage",
          "34% increased Physical Damage",
          "+72 to Accuracy Rating",
          "+1.5% to Critical Hit Chance",
          "52% increased Elemental Damage with Attacks"
        ]
      },
      "tree": {
        "main": [
          50084,
          28446,
          12430,
          17584,
          6898,
          17517,
          13233,
          19873,
          17655,
          64299,
          29611,
          41768,
          28982,
          55190,
          30141,
          8800,
          39190,
          57379,
          39540,
          18465,
          28950,
          18448,
          47263,
          58295,
          14654,
          22616,
          55933,
          22558,
          51052,
          36602,
          63209,
          20547,
          34412,
          25915,
          8916,
          6222,
          57608,
          61703,
          9037,
          32353,
          17260,
          60068,
          55925,
          37290,
          28892
        ],
        "asc": [],
        "attr": [
          [
            28002,
            "i"
          ],
          [
            28982,
            "i"
          ],
          [
            41768,
            "i"
          ],
          [
            11741,
            "s"
          ],
          [
            18448,
            "a"
          ],
          [
            29611,
            "s"
          ],
          [
            30141,
            "s"
          ],
          [
            32194,
            "s"
          ],
          [
            32474,
            "s"
          ],
          [
            39131,
            "s"
          ],
          [
            47931,
            "s"
          ],
          [
            49938,
            "s"
          ],
          [
            48305,
            "a"
          ],
          [
            8406,
            "a"
          ],
          [
            35426,
            "a"
          ],
          [
            47263,
            "a"
          ],
          [
            58295,
            "a"
          ],
          [
            14654,
            "a"
          ],
          [
            22616,
            "a"
          ],
          [
            55933,
            "a"
          ],
          [
            22558,
            "a"
          ],
          [
            51052,
            "a"
          ]
        ]
      }
    },
    {
      "key": "https://mobalytics.gg/poe-2/builds/pohx-walking-calamity-shaman#Level 50",
      "name": "Level 50",
      "min": 50,
      "max": 64,
      "guessed": true,
      "attrs": {
        "str": 35,
        "dex": 10,
        "int": 25
      },
      "note": "This variant uses Rampage for primary clear and to kill rares while using Walking Calamity to burst bossesMake sure to pick SHAMAN. Moba is currently bugged and showing Oracle. I recommend going  Reactive Growth Into Avatar of Evolution",
      "gems": [
        [
          "Fury of the Mountain",
          [
            "Rapid Attacks I",
            "Upheaval I"
          ]
        ],
        [
          "Pounce",
          [
            "Mark for Death",
            "Crater"
          ]
        ],
        [
          "Rampage",
          [
            "Momentum",
            "Burgeon II",
            "Magnified Area II"
          ]
        ],
        [
          "Herald of Ash",
          [
            "Magnified Area I"
          ]
        ],
        [
          "Ferocious Roar",
          [
            "Magnified Area II",
            "Raging Cry"
          ]
        ],
        [
          "Walking Calamity",
          [
            "Prolonged Duration II",
            "Elemental Armament II",
            "Hourglass"
          ]
        ],
        [
          "Time of Need",
          [
            "Compressed Duration I"
          ]
        ]
      ],
      "passives": [
        "Guardian of the Wilds",
        "Radial Force",
        "Harbinger of Disaster",
        "Primal Spirit",
        "Hide of the Bear",
        "Molten Claw",
        "In Your Face",
        "Primal Growth",
        "Primal Rage",
        "Impact Area",
        "Impact Force",
        "Behemoth",
        "Piercing Claw",
        "Swift Claw",
        "Sharpened Claw",
        "Bastion of the Forest"
      ],
      "ascendancy": [],
      "gear": {
        "amulet": [
          "15% increased Rarity of Items found",
          "+99 to maximum Life",
          "+24 to Strength",
          "+12 to Intelligence",
          "+20 to maximum Mana",
          "19% increased Spell Damage"
        ],
        "belt": [
          "+99 to maximum Life",
          "18 Life Regeneration per second",
          "9% increased Charm Effect Duration",
          "+54 to Armour",
          "+72 to Stun Threshold"
        ],
        "body": [
          "+133 to maximum Life",
          "+25% to Cold Resistance",
          "+30% to Lightning Resistance",
          "+20 to Strength",
          "84% increased Armour"
        ],
        "boots": [
          "+15% to Fire Resistance",
          "20% increased Movement Speed",
          "13 Life Regeneration per second"
        ],
        "gloves": [
          "+20% to Cold Resistance",
          "+236 to Accuracy Rating",
          "+113 to Armour",
          "42% increased Armour"
        ],
        "helmet": [
          "+19 to maximum Life",
          "+15% to Lightning Resistance",
          "+20 to Intelligence",
          "+16 to maximum Mana",
          "+60 to Accuracy Rating",
          "+19% of Armour also applies to Elemental Damage",
          "20% increased Armour and Energy Shield"
        ],
        "ring": [
          "+19 to maximum Life",
          "+15% to Fire Resistance",
          "+25% to Cold Resistance",
          "+10% to Lightning Resistance",
          "Adds 6 to 11 Physical Damage to Attacks"
        ],
        "weapon": [
          "Causes 60% increased Stun Buildup",
          "Grants 5 Life per Enemy Hit",
          "20% reduced Attributes Requirements",
          "Adds 12 to 21 Physical Damage",
          "Adds 20 to 32 Cold Damage",
          "64% increased Physical Damage"
        ]
      },
      "tree": {
        "main": [
          50084,
          28446,
          12430,
          17584,
          6898,
          17517,
          13233,
          19873,
          17655,
          64299,
          63209,
          36602,
          18465,
          39540,
          55933,
          22558,
          51052,
          22616,
          14654,
          58295,
          47263,
          18448,
          30141,
          55190,
          28982,
          41768,
          29611,
          32474,
          47931,
          19563,
          6735,
          41935,
          43460,
          63678,
          63085,
          36100,
          8800,
          39190,
          57379,
          15427,
          32071,
          60068,
          55925,
          37290,
          28892,
          1170,
          41126,
          9918,
          16626,
          64443,
          53785,
          23307,
          59945,
          4527,
          52298,
          26725,
          63114,
          18073,
          64807,
          57405,
          5642,
          6222,
          65189,
          17260,
          9037,
          32353,
          61703,
          28950
        ],
        "asc": [],
        "attr": [
          [
            14654,
            "s"
          ],
          [
            22558,
            "s"
          ],
          [
            22616,
            "s"
          ],
          [
            23307,
            "s"
          ],
          [
            29611,
            "s"
          ],
          [
            30141,
            "s"
          ],
          [
            32474,
            "s"
          ],
          [
            4527,
            "s"
          ],
          [
            47263,
            "s"
          ],
          [
            47931,
            "s"
          ],
          [
            51052,
            "s"
          ],
          [
            52298,
            "s"
          ],
          [
            58295,
            "s"
          ],
          [
            59945,
            "s"
          ],
          [
            63114,
            "s"
          ],
          [
            18448,
            "d"
          ],
          [
            28982,
            "i"
          ],
          [
            41768,
            "i"
          ],
          [
            55933,
            "i"
          ]
        ]
      }
    },
    {
      "key": "https://mobalytics.gg/poe-2/builds/pohx-walking-calamity-shaman#Early Mapping",
      "name": "Early Mapping",
      "min": 65,
      "max": 74,
      "guessed": true,
      "attrs": {
        "str": 60,
        "dex": 15,
        "int": 30
      },
      "note": "This variant uses Rampage for primary clear and to kill rares while using Walking Calamity to burst bossesMake sure to pick SHAMAN. Moba is currently bugged and showing Oracle. I recommend going  Reactive Growth Into Avatar of Evolution",
      "gems": [
        [
          "Maul",
          [
            "Rage I",
            "Rapid Attacks I",
            "Life Leech I"
          ]
        ],
        [
          "Pounce",
          [
            "Mark for Death",
            "Crater",
            "Holy Descent"
          ]
        ],
        [
          "Rampage",
          [
            "Momentum",
            "Burgeon II",
            "Magnified Area II",
            "Close Combat II"
          ]
        ],
        [
          "Herald of Ash",
          [
            "Magnified Area I"
          ]
        ],
        [
          "Ferocious Roar",
          [
            "Magnified Area II",
            "Raging Cry"
          ]
        ],
        [
          "Walking Calamity",
          [
            "Prolonged Duration II",
            "Concentrated Area",
            "Hourglass"
          ]
        ],
        [
          "Savage Fury",
          [
            "Prolonged Duration II"
          ]
        ],
        [
          "Time of Need",
          [
            "Compressed Duration I"
          ]
        ],
        [
          "Furious Slam",
          [
            "Aftershock II",
            "Fist of War II",
            "Rageforged I"
          ]
        ]
      ],
      "passives": [
        "Guardian of the Wilds",
        "Radial Force",
        "Harbinger of Disaster",
        "Primal Spirit",
        "Molten Being",
        "Hide of the Bear",
        "Molten Claw",
        "In Your Face",
        "Primal Growth",
        "Prism Guard",
        "Primal Rage",
        "Impact Area",
        "Impact Force",
        "Unbreaking",
        "Behemoth",
        "Piercing Claw",
        "Swift Claw",
        "Sharpened Claw",
        "Bastion of the Forest",
        "Shockwaves",
        "Crushing Verdict",
        "Singular Purpose",
        "Guttural Roar",
        "Admonisher"
      ],
      "ascendancy": [],
      "gear": {
        "amulet": [
          "+24 to Strength",
          "+12 to Intelligence",
          "+99 to maximum Life",
          "+20 to maximum Mana",
          "19% increased Spell Damage",
          "15% increased Rarity of Items found"
        ],
        "belt": [
          "18 Life Regeneration per second",
          "9% increased Charm Effect Duration",
          "+54 to Armour",
          "+99 to maximum Life",
          "+72 to Stun Threshold"
        ],
        "body": [
          "+20 to Strength",
          "+25% to Cold Resistance",
          "+30% to Lightning Resistance",
          "+133 to maximum Life",
          "84% increased Armour"
        ],
        "boots": [
          "+35% to Fire Resistance",
          "+59 to maximum Life",
          "20% reduced Attributes Requirements",
          "30% increased Movement Speed"
        ],
        "gloves": [
          "+236 to Accuracy Rating",
          "+20% to Cold Resistance",
          "+113 to Armour",
          "42% increased Armour"
        ],
        "helmet": [
          "+35% to Fire Resistance",
          "+10% to Cold Resistance",
          "+100 to maximum Life",
          "38% increased Armour",
          "25% reduced Attributes Requirements"
        ],
        "ring": [
          "+15% to Fire Resistance",
          "+25% to Cold Resistance",
          "+10% to Lightning Resistance",
          "+19 to maximum Life",
          "Adds 6 to 11 Physical Damage to Attacks"
        ],
        "weapon": [
          "+20 to Intelligence",
          "Adds 39 to 66 Physical Damage",
          "84% increased Physical Damage",
          "+4 to Level of all Melee Skills",
          "Gain 28 Life per enemy killed",
          "100% increased Elemental Damage with Attacks"
        ]
      },
      "tree": {
        "main": [
          50084,
          28446,
          12430,
          17584,
          6898,
          17517,
          13233,
          19873,
          17655,
          64299,
          63209,
          36602,
          18465,
          39540,
          55933,
          22558,
          51052,
          22616,
          14654,
          58295,
          47263,
          18448,
          30141,
          55190,
          28982,
          32845,
          31746,
          41012,
          11392,
          41768,
          29611,
          32474,
          47931,
          19563,
          6735,
          41935,
          43460,
          63678,
          63085,
          36100,
          8800,
          39190,
          57379,
          15427,
          32071,
          6872,
          33939,
          62034,
          60068,
          55925,
          37290,
          28892,
          1170,
          41126,
          9918,
          16626,
          64443,
          53785,
          23307,
          59945,
          4527,
          52298,
          26725,
          57703,
          54811,
          63114,
          58838,
          53921,
          64807,
          57405,
          5642,
          6222,
          65189,
          17260,
          9037,
          32353,
          61703,
          28950
        ],
        "asc": [],
        "attr": [
          [
            28982,
            "i"
          ],
          [
            41768,
            "i"
          ],
          [
            55933,
            "i"
          ],
          [
            18448,
            "d"
          ],
          [
            14654,
            "s"
          ],
          [
            22558,
            "s"
          ],
          [
            22616,
            "s"
          ],
          [
            23307,
            "s"
          ],
          [
            29611,
            "s"
          ],
          [
            30141,
            "s"
          ],
          [
            32474,
            "s"
          ],
          [
            38707,
            "s"
          ],
          [
            4527,
            "s"
          ],
          [
            47263,
            "s"
          ],
          [
            47931,
            "s"
          ],
          [
            51052,
            "s"
          ],
          [
            52298,
            "s"
          ],
          [
            54811,
            "s"
          ],
          [
            57703,
            "s"
          ],
          [
            58295,
            "s"
          ],
          [
            59945,
            "s"
          ],
          [
            63114,
            "s"
          ]
        ]
      }
    },
    {
      "key": "https://mobalytics.gg/poe-2/builds/pohx-walking-calamity-shaman#Mid Mapping Swapping to Calamity",
      "name": "Mid Mapping Swapping to Calamity",
      "min": 75,
      "max": 100,
      "guessed": true,
      "attrs": {
        "str": 65,
        "dex": 35,
        "int": 25
      },
      "note": "Make sure to pick SHAMAN. Moba is currently bugged and showing Oracle. I recommend going  Reactive Growth Into Avatar of Evolution\nThis version mains Walking Calamity and uses Furious Slam to assit with mapping Damage. To start your Calamity use Ferocious Roar You can also expend endurance charges t",
      "gems": [
        [
          "Maul",
          [
            "Rage III",
            "Rapid Attacks II",
            "Life Leech I",
            "Close Combat II"
          ]
        ],
        [
          "Pounce",
          [
            "Mark for Death",
            "Crater",
            "Holy Descent"
          ]
        ],
        [
          "Rampage",
          [
            "Momentum",
            "Burgeon II",
            "Magnified Area II",
            "Close Combat II"
          ]
        ],
        [
          "Herald of Ash",
          [
            "Magnified Area I",
            "Precision I"
          ]
        ],
        [
          "Ferocious Roar",
          [
            "Magnified Area II",
            "Raging Cry",
            "Efficiency I"
          ]
        ],
        [
          "Scavenged Plating",
          [
            "Prolonged Duration I"
          ]
        ],
        [
          "Walking Calamity",
          [
            "Prolonged Duration II",
            "Rapid Attacks II",
            "Hourglass",
            "Elemental Armament II"
          ]
        ],
        [
          "Savage Fury",
          [
            "Prolonged Duration II"
          ]
        ],
        [
          "Furious Slam",
          [
            "Fist of War II",
            "Close Combat II",
            "Rageforged I"
          ]
        ]
      ],
      "passives": [
        "Guardian of the Wilds",
        "Radial Force",
        "Harbinger of Disaster",
        "Primal Spirit",
        "Blood Rush",
        "Tides of Change",
        "Burning Strikes",
        "Protraction",
        "Primal Growth",
        "Molten Being",
        "Frozen Claw",
        "Spirit of the Wolf",
        "Hide of the Bear",
        "Molten Claw",
        "Prism Guard",
        "Primal Rage",
        "Impact Area",
        "Impact Force",
        "Piercing Claw",
        "Swift Claw",
        "Sharpened Claw",
        "Grounded in the Earth",
        "Bastion of the Forest",
        "Crushing Verdict",
        "Singular Purpose",
        "Shockwaves"
      ],
      "ascendancy": [
        "Reactive Growth",
        "Avatar of Evolution"
      ],
      "gear": {
        "amulet": [
          "+24 to Strength",
          "+12 to Intelligence",
          "+99 to maximum Life",
          "+20 to maximum Mana",
          "19% increased Spell Damage",
          "15% increased Rarity of Items found"
        ],
        "belt": [
          "+168 to Armour",
          "+24 to Strength",
          "+19% to Chaos Resistance",
          "+149 to maximum Life",
          "+24 to maximum Mana",
          "+11 to Stun Threshold"
        ],
        "body": [
          "+10% to Lightning Resistance",
          "+19% to Chaos Resistance",
          "+49 to maximum Life",
          "126% increased Armour and Energy Shield",
          "+260 to Stun Threshold"
        ],
        "boots": [
          "+24 to Intelligence",
          "+35% to Fire Resistance",
          "+59 to maximum Life",
          "+79 to maximum Mana",
          "20% reduced Attributes Requirements",
          "30% increased Movement Speed"
        ],
        "gloves": [
          "+167 to Accuracy Rating",
          "+40% to Cold Resistance",
          "+94 to maximum Life",
          "26% increased Armour and Energy Shield",
          "Leech 7.9% of Physical Attack Damage as Life",
          "Gain 5 Mana per enemy killed"
        ],
        "helmet": [
          "+20% to Fire Resistance",
          "+35% to Cold Resistance",
          "+41 to maximum Life",
          "+113 to Armour",
          "80% increased Armour",
          "25% reduced Attributes Requirements"
        ],
        "ring": [
          "+15% to Fire Resistance",
          "+25% to Cold Resistance",
          "+10% to Lightning Resistance",
          "+19 to maximum Life",
          "Adds 6 to 11 Physical Damage to Attacks"
        ],
        "weapon": [
          "+20 to Intelligence",
          "Adds 39 to 66 Physical Damage",
          "84% increased Physical Damage",
          "+4 to Level of all Melee Skills",
          "Gain 28 Life per enemy killed",
          "100% increased Elemental Damage with Attacks"
        ]
      },
      "tree": {
        "main": [
          50084,
          28446,
          12430,
          17584,
          6898,
          17517,
          13233,
          17655,
          64299,
          63209,
          36602,
          18465,
          39540,
          55933,
          22558,
          51052,
          22616,
          17468,
          53405,
          26798,
          9638,
          39083,
          31419,
          35787,
          42813,
          27373,
          51369,
          56061,
          6544,
          16725,
          54811,
          57703,
          26725,
          63114,
          52298,
          31805,
          44461,
          54998,
          14654,
          58295,
          47263,
          18448,
          30141,
          55190,
          28982,
          31295,
          9352,
          32071,
          32845,
          31746,
          41012,
          11392,
          41768,
          29611,
          61393,
          43941,
          48314,
          61896,
          20289,
          3348,
          32474,
          47931,
          19563,
          6735,
          41935,
          43460,
          63678,
          63085,
          36100,
          6872,
          33939,
          62034,
          60068,
          55925,
          37290,
          28892,
          1170,
          41126,
          9918,
          16626,
          64443,
          6222,
          65189,
          17260,
          9037,
          32353,
          61703,
          38103,
          25429,
          41838,
          28950,
          18073,
          36027,
          45090,
          18505,
          34210,
          64939,
          30123,
          26092,
          52392,
          6923,
          1087
        ],
        "asc": [
          61722,
          58646,
          46654,
          61983,
          35535
        ],
        "attr": [
          [
            14654,
            "d"
          ],
          [
            18448,
            "d"
          ],
          [
            30141,
            "d"
          ],
          [
            16725,
            "s"
          ],
          [
            17468,
            "s"
          ],
          [
            22558,
            "s"
          ],
          [
            22616,
            "s"
          ],
          [
            27373,
            "s"
          ],
          [
            38707,
            "s"
          ],
          [
            51052,
            "s"
          ],
          [
            52298,
            "s"
          ],
          [
            53405,
            "s"
          ],
          [
            54811,
            "s"
          ],
          [
            57703,
            "s"
          ],
          [
            58295,
            "s"
          ],
          [
            63114,
            "s"
          ],
          [
            28982,
            "i"
          ],
          [
            29611,
            "i"
          ],
          [
            32474,
            "i"
          ],
          [
            41768,
            "i"
          ],
          [
            47263,
            "i"
          ],
          [
            47931,
            "i"
          ],
          [
            55933,
            "i"
          ]
        ]
      }
    }
  ],
  "presetId": "walking-calamity-shaman",
  "presetLabel": "Walking Calamity Shaman (Pohx)"
};
