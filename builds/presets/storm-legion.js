// Ready-made preset: Storm Legion Infernalist, the lightning variant of Flame Wall Legion (generated 2026-12-22).
// Same tree, gear and defences; from level 46 Skeletal Storm Mages replace Raging Spirits and Arsonists.

module.exports = {
  "id": "preset-storm-legion",
  "presetId": "storm-legion",
  "presetLabel": "Storm Legion Infernalist (fire, lightning and cold hybrid, 1 button)",
  "label": "P",
  "className": "Witch",
  "ascendancy": "Infernalist",
  "title": "Storm Legion Infernalist (hybrid)",
  "author": "Claude (hybrid of Flame Wall Legion and a Storm Mage army)",
  "url": "",
  "classMatch": "witch|infernalist",
  "accent": "#e0603a",
  "defence": "es",
  "weaponClasses": {
    "Sceptres": "weapon",
    "Foci": "offhand",
    "Shields": "offhand"
  },
  "weights": {
    "life": 2,
    "mana": 0.3,
    "spirit": 3,
    "res_fire": 2.4,
    "res_cold": 2.1,
    "res_lightning": 2.1,
    "res_chaos": 1.2,
    "str": 0.5,
    "dex": 0.2,
    "int": 1,
    "ms": 4,
    "attack_speed": 0,
    "cast_speed": 1.5,
    "flat_phys": 0,
    "flat_lightning": 0,
    "flat_cold": 0,
    "flat_fire": 0,
    "flat_chaos": 0,
    "lvl_melee": 0,
    "lvl_attack": 0,
    "lvl_projectile": 0,
    "lvl_bow": 0,
    "lvl_spell": 0,
    "lvl_minion": 35,
    "minion_dmg": 1.6,
    "minion_life": 0.8,
    "minion_res": 0.6,
    "minion_speed": 2,
    "spell_dmg": 0,
    "fire_pct": 0.2,
    "crit_chance": 0,
    "crit_dmg": 0,
    "leech": 0,
    "rarity": 0.4,
    "accuracy": 0,
    "arm_flat": 0.03,
    "arm_pct": 0.1,
    "eva_flat": 0.03,
    "eva_pct": 0.1,
    "es_flat": 0.3,
    "es_pct": 0.6,
    "arm_ele": 0,
    "deflect": 0.5,
    "mana_kill": 1,
    "phys_pct_global": 0,
    "lightning_pct": 0,
    "ele_atk_pct": 0,
    "proj_speed": 0,
    "bow_dmg": 0,
    "base_armour": 0.02,
    "base_evasion": 0.02,
    "base_es": 0.14
  },
  "dpsWeights": {
    "phys": 0.1,
    "lightning": 0.1,
    "cold": 0.1,
    "fire": 0.1,
    "chaos": 0.1,
    "ele": 0.1
  },
  "uniques": [
    "Enfolding Dawn",
    "Bones of Ullr",
    "Deathrattle", "Prism Guardian"
  ],
  "charms": [
    [
      "Dousing Charm",
      "Altered Flesh lets cold and lightning hits ignite you"
    ],
    [
      "Thawing Charm",
      "freeze can lock you in place until you die"
    ]
  ],
  "vendor": [
    {
      "label": "Any act",
      "text": "\"minion skills|to spirit|movem|minions deal|minions have|maximum energy|[2-4]\\d% to.*res\""
    }
  ],
  "tips": [
    "Hybrid of Flame Wall Legion and a Storm Mage army: fire from Raging Spirits, lightning from Storm Mages, cold from one Frost Mage. Same tree, gear and defences.",
    "Since the 1.0.0c hotfix, fire spells the Demon Magus casts spawn Raging Spirits, so Flame Wall lives in the Magus and you never press it.",
    "Made for a duo with a lightning partner (Lightning Arrow Deadeye): every Storm Mage hit can shock, and Lightning Exposure plus the Magus's Elemental Weakness lower lightning resistance for both of you.",
    "Buttons: Orb of Storms (drop it and keep moving), Pain Offering on bosses. The Demon Magus casts Flame Wall and Elemental Weakness.",
    "Spirit is the limit: level the Storm Mage gem before adding more mages, higher gem levels cost less Spirit.",
    "Trade-offs vs Flame Wall Legion: fewer Undead types for Muster (no Arsonists, Brute or Cleric), and Raging Spirits plus Storm Mages share the Spirit, so level both gems to keep costs down.",
    "Defence order: resistances to 75% first, then life, then Energy Shield. Chaos resistance toward 60% at endgame. Dousing Charm first."
  ],
  "phases": [
    {
      "name": "Act 1 (lvl 1-15)",
      "min": 1,
      "max": 15,
      "attrs": {
        "str": 0,
        "dex": 0,
        "int": 30
      },
      "note": "Warriors come free from the Rattling Sceptre. Level 6: one Skeletal Arsonist (make your first level 3 uncut gem the Arsonist, 50 Spirit). Level 10: Raging Spirits (30 Spirit). Spam Flame Wall between the Arsonist and the pack while you walk. Grab cold resistance before Count Geonor.",
      "gems": [
        [
          "Flame Wall",
          [
            "Ignite I",
            "Rapid Casting I"
          ]
        ],
        [
          "Skeletal Arsonist",
          [
            "Fire Attunement"
          ]
        ],
        [
          "Raging Spirits",
          [
            "Fire Attunement"
          ]
        ],
        [
          "Skeletal Warrior",
          [
            "Meat Shield I"
          ]
        ]
      ],
      "passives": [
        "Emboldening Lead",
        "Necrotised Flesh"
      ],
      "ascendancy": [],
      "tree": {
        "main": [
          4739,
          22419,
          18407,
          47555,
          39886,
          56935,
          34058,
          36286,
          14033,
          34553,
          57710,
          40783,
          15358,
          10320,
          14548,
          59541
        ],
        "asc": [],
        "attr": [
          [
            22419,
            "s"
          ],
          [
            18407,
            "i"
          ],
          [
            47555,
            "i"
          ],
          [
            39886,
            "i"
          ],
          [
            56935,
            "i"
          ],
          [
            34058,
            "s"
          ],
          [
            57710,
            "i"
          ],
          [
            40783,
            "i"
          ]
        ]
      },
      "gear": {
        "weapon": [
          "!+1 to Level of all Minion Skills",
          "+20 to Spirit"
        ],
        "helmet": [
          "+1 to Level of all Minion Skills",
          "+20 to maximum Life"
        ],
        "amulet": [
          "+1 to Level of all Minion Skills"
        ],
        "body": [
          "+30 to maximum Life",
          "+20 to maximum Energy Shield"
        ],
        "boots": [
          "10% increased Movement Speed",
          "+15% to Cold Resistance"
        ],
        "ring": [
          "+15% to Cold Resistance"
        ]
      }
    },
    {
      "name": "Act 2 (lvl 16-32)",
      "min": 16,
      "max": 32,
      "attrs": {
        "str": 10,
        "dex": 0,
        "int": 55
      },
      "note": "Second Arsonist as soon as the gem is level 5+ (47 Spirit each). Feeding Frenzy on Raging Spirits and Magnified Area on Arsonists for clear. First trial (Sekhemas, Act 2): Vassal of K'Tash, then give the Demon Magus Elemental Weakness at 22 so you never press a curse. Pain Offering at 14 is your boss button. Lightning resistance before Jamanra.",
      "gems": [
        [
          "Flame Wall",
          [
            "Ignite I",
            "Rapid Casting I"
          ]
        ],
        [
          "Raging Spirits",
          [
            "Feeding Frenzy I",
            "Fire Attunement"
          ]
        ],
        [
          "Skeletal Arsonist",
          [
            "Fire Attunement",
            "Magnified Area I"
          ]
        ],
        [
          "Skeletal Warrior",
          [
            "Meat Shield I"
          ]
        ],
        [
          "Pain Offering",
          [
            "Magnified Area I"
          ]
        ],
        [
          "Demon Magus",
          [
            "Elemental Weakness"
          ]
        ]
      ],
      "passives": [
        "Emboldening Lead",
        "Necrotised Flesh",
        "Gravedigger",
        "Expendable Army"
      ],
      "ascendancy": [
        "Vassal of K'Tash"
      ],
      "tree": {
        "main": [
          4739,
          22419,
          18407,
          47555,
          39886,
          56935,
          34058,
          36286,
          14033,
          34553,
          57710,
          40783,
          15358,
          10320,
          14548,
          59541,
          41905,
          59376,
          46358,
          30979,
          44733,
          1433,
          31238,
          48552,
          44495,
          23382,
          9065,
          752,
          47420
        ],
        "asc": [
          23880,
          13174
        ],
        "attr": [
          [
            22419,
            "s"
          ],
          [
            18407,
            "i"
          ],
          [
            47555,
            "i"
          ],
          [
            39886,
            "i"
          ],
          [
            56935,
            "i"
          ],
          [
            34058,
            "s"
          ],
          [
            57710,
            "i"
          ],
          [
            40783,
            "i"
          ],
          [
            59376,
            "i"
          ],
          [
            46358,
            "i"
          ],
          [
            30979,
            "s"
          ],
          [
            44733,
            "i"
          ],
          [
            1433,
            "i"
          ],
          [
            31238,
            "i"
          ],
          [
            48552,
            "i"
          ],
          [
            44495,
            "s"
          ],
          [
            23382,
            "i"
          ]
        ]
      },
      "gear": {
        "weapon": [
          "!+2 to Level of all Minion Skills",
          "+30 to Spirit"
        ],
        "helmet": [
          "+1 to Level of all Minion Skills",
          "+40 to maximum Life"
        ],
        "amulet": [
          "+1 to Level of all Minion Skills",
          "+20 to Spirit"
        ],
        "body": [
          "+50 to maximum Life",
          "+40 to maximum Energy Shield"
        ],
        "boots": [
          "15% increased Movement Speed",
          "+20% to Lightning Resistance"
        ],
        "ring": [
          "+20% to Lightning Resistance"
        ],
        "belt": [
          "+30 to maximum Life"
        ]
      }
    },
    {
      "name": "Act 3 (lvl 33-45)",
      "min": 33,
      "max": 45,
      "attrs": {
        "str": 15,
        "dex": 0,
        "int": 80
      },
      "note": "Levels like Flame Wall Legion until the Storm Mage unlocks at 41, then this is where it turns lightning: add Storm Mages first with any spare Spirit. Muster goes on everything now (7% more per Undead type). Keep 2 Arsonists, add Infernal Hound from Loyal Hellhound (second trial). Add a Frost Mage now (it unlocks at 14) and a Storm Mage at 41: 2 Arsonists, 1 Frost Mage, 1 Storm Mage and sceptre Warriors are 4 Muster types (28% more). Frost chills and freezes, Storm shocks. Wildfire on Flame Wall spreads ignites through packs.",
      "gems": [
        [
          "Flame Wall",
          [
            "Wildfire",
            "Rapid Casting I"
          ]
        ],
        [
          "Raging Spirits",
          [
            "Feeding Frenzy I",
            "Muster"
          ]
        ],
        [
          "Skeletal Arsonist",
          [
            "Muster",
            "Magnified Area I"
          ]
        ],
        [
          "Skeletal Storm Mage",
          [
            "Muster",
            "Elemental Army"
          ]
        ],
        [
          "Skeletal Frost Mage",
          [
            "Muster",
            "Elemental Army"
          ]
        ],
        [
          "Skeletal Warrior",
          [
            "Muster",
            "Meat Shield I"
          ]
        ],
        [
          "Summon Infernal Hound",
          [
            "Searing Flame I",
            "Fire Exposure"
          ]
        ],
        [
          "Pain Offering",
          [
            "Prolonged Duration I"
          ]
        ],
        [
          "Demon Magus",
          [
            "Elemental Weakness",
            "Living Bomb"
          ]
        ]
      ],
      "passives": [
        "Emboldening Lead",
        "Necrotised Flesh",
        "Gravedigger",
        "Expendable Army",
        "Bringer of Order",
        "Growing Swarm",
        "Relentless Fallen",
        "Restless Dead"
      ],
      "ascendancy": [
        "Vassal of K'Tash",
        "Loyal Hellhound"
      ],
      "tree": {
        "main": [
          4739,
          22419,
          18407,
          47555,
          39886,
          56935,
          34058,
          36286,
          14033,
          34553,
          57710,
          40783,
          15358,
          10320,
          14548,
          59541,
          41905,
          59376,
          46358,
          30979,
          44733,
          1433,
          31238,
          48552,
          44495,
          23382,
          9065,
          752,
          47420,
          59093,
          4140,
          33722,
          47931,
          32474,
          39131,
          11741,
          30494,
          49938,
          3443,
          55180,
          10742,
          8357,
          38972,
          48565,
          65328,
          34493,
          49593,
          4725,
          14945,
          4456,
          28458,
          22393,
          1447
        ],
        "asc": [
          23880,
          13174,
          39470,
          17754
        ],
        "attr": [
          [
            22419,
            "s"
          ],
          [
            18407,
            "i"
          ],
          [
            47555,
            "i"
          ],
          [
            39886,
            "i"
          ],
          [
            56935,
            "i"
          ],
          [
            34058,
            "s"
          ],
          [
            57710,
            "i"
          ],
          [
            40783,
            "i"
          ],
          [
            59376,
            "i"
          ],
          [
            46358,
            "i"
          ],
          [
            30979,
            "s"
          ],
          [
            44733,
            "i"
          ],
          [
            1433,
            "i"
          ],
          [
            31238,
            "i"
          ],
          [
            48552,
            "i"
          ],
          [
            44495,
            "s"
          ],
          [
            23382,
            "i"
          ],
          [
            59093,
            "i"
          ],
          [
            4140,
            "i"
          ],
          [
            33722,
            "i"
          ],
          [
            47931,
            "s"
          ],
          [
            32474,
            "i"
          ],
          [
            39131,
            "i"
          ],
          [
            11741,
            "i"
          ],
          [
            30494,
            "i"
          ],
          [
            49938,
            "s"
          ],
          [
            4456,
            "i"
          ]
        ]
      },
      "gear": {
        "weapon": [
          "!+2 to Level of all Minion Skills",
          "+40 to Spirit",
          "Minions deal 20% increased Damage"
        ],
        "offhand": [
          "+25% to Fire Resistance",
          "+40 to maximum Life",
          "+40 to maximum Energy Shield"
        ],
        "helmet": [
          "+50 to maximum Life",
          "+1 to Level of all Minion Skills"
        ],
        "amulet": [
          "+1 to Level of all Minion Skills",
          "+25 to Spirit"
        ],
        "body": [
          "+60 to maximum Life",
          "+60 to maximum Energy Shield"
        ],
        "boots": [
          "+25% to Fire Resistance",
          "20% increased Movement Speed"
        ],
        "ring": [
          "+25% to Cold Resistance",
          "+30 to maximum Life"
        ],
        "belt": [
          "+40 to maximum Life"
        ]
      }
    },
    {
      "name": "Act 4 (lvl 46-54)",
      "min": 46,
      "max": 54,
      "attrs": {
        "str": 20,
        "dex": 0,
        "int": 95
      },
      "note": "Hybrid switch: move Flame Wall into the Demon Magus (its fire casts still spawn your Raging Spirits), drop the Arsonists and put that Spirit into Skeletal Storm Mages. Army: Raging Spirits for fire damage, one Frost Mage for chill and freeze, and the rest of your Spirit in Storm Mages for lightning and shock. Undead types: Storm Mage, Frost Mage and Warrior (3 types, Muster 21% more). Your one button is Orb of Storms: drop it where you fight and keep moving; it shocks everything near it, which also helps a lightning partner. The Demon Magus casts Flame Wall (spawning Raging Spirits) and Elemental Weakness for you. Pain Offering on bosses.",
      "gems": [
        [
          "Orb of Storms",
          [
            "Lasting Shock"
          ]
        ],
        [
          "Raging Spirits",
          [
            "Feeding Frenzy I",
            "Muster"
          ]
        ],
        [
          "Skeletal Storm Mage",
          [
            "Muster",
            "Lightning Exposure"
          ]
        ],
        [
          "Skeletal Frost Mage",
          [
            "Muster",
            "Elemental Army"
          ]
        ],
        [
          "Skeletal Warrior",
          [
            "Muster",
            "Meat Shield I"
          ]
        ],
        [
          "Summon Infernal Hound",
          [
            "Elemental Army"
          ]
        ],
        [
          "Pain Offering",
          [
            "Prolonged Duration I"
          ]
        ],
        [
          "Demon Magus",
          [
            "Flame Wall",
            "Elemental Weakness"
          ]
        ]
      ],
      "passives": [
        "Emboldening Lead",
        "Necrotised Flesh",
        "Gravedigger",
        "Expendable Army",
        "Bringer of Order",
        "Growing Swarm",
        "Relentless Fallen",
        "Restless Dead",
        "Lord of Horrors",
        "Vile Mending"
      ],
      "ascendancy": [
        "Vassal of K'Tash",
        "Loyal Hellhound"
      ],
      "tree": {
        "main": [
          4739,
          22419,
          18407,
          47555,
          39886,
          56935,
          34058,
          36286,
          14033,
          34553,
          57710,
          40783,
          15358,
          10320,
          14548,
          59541,
          41905,
          59376,
          46358,
          30979,
          44733,
          1433,
          31238,
          48552,
          44495,
          23382,
          9065,
          752,
          47420,
          59093,
          4140,
          33722,
          47931,
          32474,
          39131,
          11741,
          30494,
          49938,
          3443,
          55180,
          10742,
          8357,
          38972,
          48565,
          65328,
          34493,
          49593,
          4725,
          14945,
          4456,
          28458,
          22393,
          1447,
          33240,
          61842,
          40200,
          22331,
          8983,
          37594,
          50104,
          36507,
          54632,
          56956,
          15885,
          11679,
          29148,
          34840
        ],
        "asc": [
          23880,
          13174,
          39470,
          17754
        ],
        "attr": [
          [
            22419,
            "s"
          ],
          [
            18407,
            "i"
          ],
          [
            47555,
            "i"
          ],
          [
            39886,
            "i"
          ],
          [
            56935,
            "i"
          ],
          [
            34058,
            "s"
          ],
          [
            57710,
            "i"
          ],
          [
            40783,
            "i"
          ],
          [
            59376,
            "i"
          ],
          [
            46358,
            "i"
          ],
          [
            30979,
            "s"
          ],
          [
            44733,
            "i"
          ],
          [
            1433,
            "i"
          ],
          [
            31238,
            "i"
          ],
          [
            48552,
            "i"
          ],
          [
            44495,
            "s"
          ],
          [
            23382,
            "i"
          ],
          [
            59093,
            "i"
          ],
          [
            4140,
            "i"
          ],
          [
            33722,
            "i"
          ],
          [
            47931,
            "s"
          ],
          [
            32474,
            "i"
          ],
          [
            39131,
            "i"
          ],
          [
            11741,
            "i"
          ],
          [
            30494,
            "i"
          ],
          [
            49938,
            "s"
          ],
          [
            4456,
            "i"
          ],
          [
            50104,
            "i"
          ],
          [
            15885,
            "s"
          ],
          [
            11679,
            "i"
          ],
          [
            29148,
            "i"
          ],
          [
            34840,
            "i"
          ]
        ]
      },
      "gear": {
        "weapon": [
          "!+3 to Level of all Minion Skills",
          "+40 to Spirit",
          "Minions deal 30% increased Damage"
        ],
        "offhand": [
          "+30% to Fire Resistance",
          "+50 to maximum Life",
          "+60 to maximum Energy Shield"
        ],
        "helmet": [
          "+60 to maximum Life",
          "+1 to Level of all Minion Skills"
        ],
        "amulet": [
          "+1 to Level of all Minion Skills",
          "+30 to Spirit"
        ],
        "body": [
          "+80 to maximum Energy Shield",
          "+30 to Spirit"
        ],
        "boots": [
          "+30% to Fire Resistance",
          "25% increased Movement Speed"
        ],
        "ring": [
          "+30% to Cold Resistance",
          "+40 to maximum Life"
        ],
        "gloves": [
          "+30% to Lightning Resistance"
        ],
        "belt": [
          "+50 to maximum Life"
        ]
      }
    },
    {
      "name": "Act 5 (lvl 55-61)",
      "min": 55,
      "max": 61,
      "attrs": {
        "str": 30,
        "dex": 0,
        "int": 110
      },
      "note": "Army: Raging Spirits for fire damage, one Frost Mage for chill and freeze, and the rest of your Spirit in Storm Mages for lightning and shock. Undead types: Storm Mage, Frost Mage and Warrior (3 types, Muster 21% more). Your one button is Orb of Storms: drop it where you fight and keep moving; it shocks everything near it, which also helps a lightning partner. The Demon Magus casts Flame Wall (spawning Raging Spirits) and Elemental Weakness for you. Pain Offering on bosses.",
      "gems": [
        [
          "Orb of Storms",
          [
            "Lasting Shock",
            "Shock Conduction I"
          ]
        ],
        [
          "Raging Spirits",
          [
            "Feeding Frenzy II",
            "Muster"
          ]
        ],
        [
          "Skeletal Storm Mage",
          [
            "Muster",
            "Lightning Exposure",
            "Lasting Shock"
          ]
        ],
        [
          "Skeletal Frost Mage",
          [
            "Muster",
            "Elemental Army"
          ]
        ],
        [
          "Skeletal Warrior",
          [
            "Muster",
            "Meat Shield I"
          ]
        ],
        [
          "Summon Infernal Hound",
          [
            "Elemental Army"
          ]
        ],
        [
          "Pain Offering",
          [
            "Prolonged Duration II"
          ]
        ],
        [
          "Demon Magus",
          [
            "Flame Wall",
            "Elemental Weakness"
          ]
        ]
      ],
      "passives": [
        "Emboldening Lead",
        "Necrotised Flesh",
        "Gravedigger",
        "Expendable Army",
        "Bringer of Order",
        "Growing Swarm",
        "Relentless Fallen",
        "Restless Dead",
        "Lord of Horrors",
        "Vile Mending",
        "Crystalline Flesh",
        "Profane Commander",
        "Holy Protector"
      ],
      "ascendancy": [
        "Vassal of K'Tash",
        "Loyal Hellhound",
        "Altered Flesh"
      ],
      "tree": {
        "main": [
          4739,
          22419,
          18407,
          47555,
          39886,
          56935,
          34058,
          36286,
          14033,
          34553,
          57710,
          40783,
          15358,
          10320,
          14548,
          59541,
          41905,
          59376,
          46358,
          30979,
          44733,
          1433,
          31238,
          48552,
          44495,
          23382,
          9065,
          752,
          47420,
          59093,
          4140,
          33722,
          47931,
          32474,
          39131,
          11741,
          30494,
          49938,
          3443,
          55180,
          10742,
          8357,
          38972,
          48565,
          65328,
          34493,
          49593,
          4725,
          14945,
          4456,
          28458,
          22393,
          1447,
          33240,
          61842,
          40200,
          22331,
          8983,
          37594,
          50104,
          36507,
          54632,
          56956,
          15885,
          11679,
          29148,
          34840,
          61026,
          41991,
          54814,
          59498,
          53675,
          15782,
          23078,
          54964
        ],
        "asc": [
          23880,
          13174,
          39470,
          17754,
          7793,
          18348
        ],
        "attr": [
          [
            22419,
            "s"
          ],
          [
            18407,
            "i"
          ],
          [
            47555,
            "i"
          ],
          [
            39886,
            "i"
          ],
          [
            56935,
            "i"
          ],
          [
            34058,
            "s"
          ],
          [
            57710,
            "i"
          ],
          [
            40783,
            "i"
          ],
          [
            59376,
            "i"
          ],
          [
            46358,
            "i"
          ],
          [
            30979,
            "s"
          ],
          [
            44733,
            "i"
          ],
          [
            1433,
            "i"
          ],
          [
            31238,
            "i"
          ],
          [
            48552,
            "i"
          ],
          [
            44495,
            "s"
          ],
          [
            23382,
            "i"
          ],
          [
            59093,
            "i"
          ],
          [
            4140,
            "i"
          ],
          [
            33722,
            "i"
          ],
          [
            47931,
            "s"
          ],
          [
            32474,
            "i"
          ],
          [
            39131,
            "i"
          ],
          [
            11741,
            "i"
          ],
          [
            30494,
            "i"
          ],
          [
            49938,
            "s"
          ],
          [
            4456,
            "i"
          ],
          [
            50104,
            "i"
          ],
          [
            15885,
            "s"
          ],
          [
            11679,
            "i"
          ],
          [
            29148,
            "i"
          ],
          [
            34840,
            "i"
          ],
          [
            15782,
            "i"
          ]
        ]
      },
      "gear": {
        "weapon": [
          "!+3 to Level of all Minion Skills",
          "+50 to Spirit",
          "Minions deal 40% increased Damage"
        ],
        "offhand": [
          "+30% to Fire Resistance",
          "+60 to maximum Life",
          "+60 to maximum Energy Shield"
        ],
        "helmet": [
          "!+1 to Level of all Minion Skills",
          "+60 to maximum Life",
          "+70 to maximum Energy Shield"
        ],
        "body": [
          "+70 to maximum Life",
          "+100 to maximum Energy Shield",
          "+40 to Spirit"
        ],
        "amulet": [
          "+13% to Chaos Resistance",
          "+50 to maximum Life",
          "+1 to Level of all Minion Skills",
          "+30 to Spirit"
        ],
        "gloves": [
          "+30% to Lightning Resistance",
          "+50 to maximum Life"
        ],
        "boots": [
          "+30% to Fire Resistance",
          "25% increased Movement Speed"
        ],
        "ring": [
          "+30% to Fire Resistance",
          "+50 to maximum Life"
        ],
        "belt": [
          "+13% to Chaos Resistance",
          "+30% to Cold Resistance",
          "+70 to maximum Life"
        ]
      }
    },
    {
      "name": "Act 6 (lvl 62-65)",
      "min": 62,
      "max": 65,
      "attrs": {
        "str": 35,
        "dex": 0,
        "int": 125
      },
      "note": "Army: Raging Spirits for fire damage, one Frost Mage for chill and freeze, and the rest of your Spirit in Storm Mages for lightning and shock. Undead types: Storm Mage, Frost Mage and Warrior (3 types, Muster 21% more). Your one button is Orb of Storms: drop it where you fight and keep moving; it shocks everything near it, which also helps a lightning partner. The Demon Magus casts Flame Wall (spawning Raging Spirits) and Elemental Weakness for you. Pain Offering on bosses.",
      "gems": [
        [
          "Orb of Storms",
          [
            "Lasting Shock",
            "Shock Conduction I"
          ]
        ],
        [
          "Raging Spirits",
          [
            "Feeding Frenzy II",
            "Muster"
          ]
        ],
        [
          "Skeletal Storm Mage",
          [
            "Muster",
            "Lightning Exposure",
            "Lasting Shock"
          ]
        ],
        [
          "Skeletal Frost Mage",
          [
            "Muster",
            "Elemental Army"
          ]
        ],
        [
          "Skeletal Warrior",
          [
            "Muster",
            "Meat Shield I"
          ]
        ],
        [
          "Summon Infernal Hound",
          [
            "Elemental Army"
          ]
        ],
        [
          "Pain Offering",
          [
            "Prolonged Duration II"
          ]
        ],
        [
          "Demon Magus",
          [
            "Flame Wall",
            "Elemental Weakness"
          ]
        ]
      ],
      "passives": [
        "Emboldening Lead",
        "Necrotised Flesh",
        "Gravedigger",
        "Expendable Army",
        "Bringer of Order",
        "Growing Swarm",
        "Relentless Fallen",
        "Restless Dead",
        "Lord of Horrors",
        "Vile Mending",
        "Crystalline Flesh",
        "Profane Commander",
        "Holy Protector",
        "Silent Guardian",
        "Heavy Buffer",
        "Dampening Shield",
        "Pure Energy"
      ],
      "ascendancy": [
        "Vassal of K'Tash",
        "Loyal Hellhound",
        "Altered Flesh"
      ],
      "tree": {
        "main": [
          4739,
          22419,
          18407,
          47555,
          39886,
          56935,
          34058,
          36286,
          14033,
          34553,
          57710,
          40783,
          15358,
          10320,
          14548,
          59541,
          41905,
          59376,
          46358,
          30979,
          44733,
          1433,
          31238,
          48552,
          44495,
          23382,
          9065,
          752,
          47420,
          59093,
          4140,
          33722,
          47931,
          32474,
          39131,
          11741,
          30494,
          49938,
          3443,
          55180,
          10742,
          8357,
          38972,
          48565,
          65328,
          34493,
          49593,
          4725,
          14945,
          4456,
          28458,
          22393,
          1447,
          33240,
          61842,
          40200,
          22331,
          8983,
          37594,
          50104,
          36507,
          54632,
          56956,
          15885,
          11679,
          29148,
          34840,
          61026,
          41991,
          54814,
          59498,
          53675,
          15782,
          23078,
          54964,
          17229,
          27491,
          4061,
          29432,
          9642,
          517,
          39037,
          2254,
          14666
        ],
        "asc": [
          23880,
          13174,
          39470,
          17754,
          7793,
          18348
        ],
        "attr": [
          [
            22419,
            "s"
          ],
          [
            18407,
            "i"
          ],
          [
            47555,
            "i"
          ],
          [
            39886,
            "i"
          ],
          [
            56935,
            "i"
          ],
          [
            34058,
            "s"
          ],
          [
            57710,
            "i"
          ],
          [
            40783,
            "i"
          ],
          [
            59376,
            "i"
          ],
          [
            46358,
            "i"
          ],
          [
            30979,
            "s"
          ],
          [
            44733,
            "i"
          ],
          [
            1433,
            "i"
          ],
          [
            31238,
            "i"
          ],
          [
            48552,
            "i"
          ],
          [
            44495,
            "s"
          ],
          [
            23382,
            "i"
          ],
          [
            59093,
            "i"
          ],
          [
            4140,
            "i"
          ],
          [
            33722,
            "i"
          ],
          [
            47931,
            "s"
          ],
          [
            32474,
            "i"
          ],
          [
            39131,
            "i"
          ],
          [
            11741,
            "i"
          ],
          [
            30494,
            "i"
          ],
          [
            49938,
            "s"
          ],
          [
            4456,
            "i"
          ],
          [
            50104,
            "i"
          ],
          [
            15885,
            "s"
          ],
          [
            11679,
            "i"
          ],
          [
            29148,
            "i"
          ],
          [
            34840,
            "i"
          ],
          [
            15782,
            "i"
          ],
          [
            39037,
            "i"
          ]
        ]
      },
      "gear": {
        "weapon": [
          "!+3 to Level of all Minion Skills",
          "+50 to Spirit",
          "Minions deal 40% increased Damage"
        ],
        "offhand": [
          "+30% to Fire Resistance",
          "+60 to maximum Life",
          "+60 to maximum Energy Shield"
        ],
        "helmet": [
          "!+1 to Level of all Minion Skills",
          "+60 to maximum Life",
          "+70 to maximum Energy Shield"
        ],
        "body": [
          "+70 to maximum Life",
          "+100 to maximum Energy Shield",
          "+40 to Spirit"
        ],
        "amulet": [
          "+15% to Chaos Resistance",
          "+50 to maximum Life",
          "+1 to Level of all Minion Skills",
          "+30 to Spirit"
        ],
        "gloves": [
          "+30% to Lightning Resistance",
          "+50 to maximum Life"
        ],
        "boots": [
          "+30% to Fire Resistance",
          "25% increased Movement Speed"
        ],
        "ring": [
          "+30% to Fire Resistance",
          "+50 to maximum Life"
        ],
        "belt": [
          "+15% to Chaos Resistance",
          "+30% to Cold Resistance",
          "+70 to maximum Life"
        ]
      }
    },
    {
      "name": "Early maps (lvl 66-80)",
      "min": 66,
      "max": 80,
      "attrs": {
        "str": 40,
        "dex": 0,
        "int": 140
      },
      "note": "Army: Raging Spirits for fire damage, one Frost Mage for chill and freeze, and the rest of your Spirit in Storm Mages for lightning and shock. Undead types: Storm Mage, Frost Mage and Warrior (3 types, Muster 21% more). Your one button is Orb of Storms: drop it where you fight and keep moving; it shocks everything near it, which also helps a lightning partner. The Demon Magus casts Flame Wall (spawning Raging Spirits) and Elemental Weakness for you. Pain Offering on bosses. Lightning Mastery on the Storm Mages once you have it. Upgrade the sceptre for minion levels and Spirit before anything else.",
      "gems": [
        [
          "Orb of Storms",
          [
            "Lasting Shock",
            "Shock Conduction I"
          ]
        ],
        [
          "Raging Spirits",
          [
            "Feeding Frenzy II",
            "Muster",
            "Minion Mastery"
          ]
        ],
        [
          "Skeletal Storm Mage",
          [
            "Muster",
            "Lightning Exposure",
            "Lasting Shock",
            "Lightning Mastery"
          ]
        ],
        [
          "Skeletal Frost Mage",
          [
            "Muster",
            "Elemental Army"
          ]
        ],
        [
          "Skeletal Warrior",
          [
            "Muster",
            "Meat Shield I"
          ]
        ],
        [
          "Summon Infernal Hound",
          [
            "Elemental Army"
          ]
        ],
        [
          "Pain Offering",
          [
            "Prolonged Duration II"
          ]
        ],
        [
          "Demon Magus",
          [
            "Flame Wall",
            "Elemental Weakness"
          ]
        ]
      ],
      "passives": [
        "Emboldening Lead",
        "Necrotised Flesh",
        "Gravedigger",
        "Expendable Army",
        "Bringer of Order",
        "Growing Swarm",
        "Relentless Fallen",
        "Restless Dead",
        "Lord of Horrors",
        "Vile Mending",
        "Crystalline Flesh",
        "Profane Commander",
        "Dead can Dance",
        "Living Death",
        "Heavy Buffer",
        "Pure Energy",
        "Holy Protector",
        "Silent Guardian",
        "Dampening Shield",
        "Glazed Flesh",
        "Enhanced Barrier"
      ],
      "ascendancy": [
        "Vassal of K'Tash",
        "Loyal Hellhound",
        "Altered Flesh",
        "Beidat's Will"
      ],
      "tree": {
        "main": [
          4739,
          22419,
          18407,
          47555,
          39886,
          56935,
          34058,
          36286,
          14033,
          34553,
          57710,
          40783,
          15358,
          10320,
          14548,
          59541,
          41905,
          59376,
          46358,
          30979,
          44733,
          1433,
          31238,
          48552,
          44495,
          23382,
          9065,
          752,
          47420,
          59093,
          4140,
          33722,
          47931,
          32474,
          39131,
          11741,
          30494,
          49938,
          3443,
          55180,
          10742,
          8357,
          38972,
          48565,
          65328,
          34493,
          49593,
          4725,
          14945,
          4456,
          28458,
          22393,
          1447,
          33240,
          61842,
          40200,
          22331,
          8983,
          37594,
          50104,
          36507,
          54632,
          56956,
          15885,
          11679,
          29148,
          34840,
          61026,
          41991,
          54814,
          59498,
          53675,
          15782,
          23078,
          54964,
          17229,
          27491,
          4061,
          29432,
          9642,
          517,
          39037,
          2254,
          14666,
          30523,
          50720,
          59362,
          45885,
          54521,
          47168,
          62887,
          4271,
          48611,
          46554,
          62677,
          23939,
          51797,
          22141,
          44299,
          49455,
          13537,
          44871
        ],
        "asc": [
          23880,
          13174,
          39470,
          17754,
          7793,
          18348,
          8854,
          46644
        ],
        "attr": [
          [
            22419,
            "s"
          ],
          [
            18407,
            "i"
          ],
          [
            47555,
            "i"
          ],
          [
            39886,
            "i"
          ],
          [
            56935,
            "i"
          ],
          [
            34058,
            "s"
          ],
          [
            57710,
            "i"
          ],
          [
            40783,
            "i"
          ],
          [
            59376,
            "i"
          ],
          [
            46358,
            "i"
          ],
          [
            30979,
            "s"
          ],
          [
            44733,
            "i"
          ],
          [
            1433,
            "i"
          ],
          [
            31238,
            "i"
          ],
          [
            48552,
            "i"
          ],
          [
            44495,
            "s"
          ],
          [
            23382,
            "i"
          ],
          [
            59093,
            "i"
          ],
          [
            4140,
            "i"
          ],
          [
            33722,
            "i"
          ],
          [
            47931,
            "s"
          ],
          [
            32474,
            "i"
          ],
          [
            39131,
            "i"
          ],
          [
            11741,
            "i"
          ],
          [
            30494,
            "i"
          ],
          [
            49938,
            "s"
          ],
          [
            4456,
            "i"
          ],
          [
            50104,
            "i"
          ],
          [
            15885,
            "s"
          ],
          [
            11679,
            "i"
          ],
          [
            29148,
            "i"
          ],
          [
            34840,
            "i"
          ],
          [
            15782,
            "i"
          ],
          [
            39037,
            "s"
          ],
          [
            59362,
            "i"
          ],
          [
            45885,
            "i"
          ],
          [
            54521,
            "s"
          ],
          [
            47168,
            "i"
          ],
          [
            46554,
            "i"
          ],
          [
            62677,
            "i"
          ]
        ]
      },
      "gear": {
        "weapon": [
          "!+4 to Level of all Minion Skills",
          "+60 to Spirit",
          "Minions deal 50% increased Damage"
        ],
        "offhand": [
          "+35% to Fire Resistance",
          "+70 to maximum Life",
          "+80 to maximum Energy Shield"
        ],
        "helmet": [
          "!+2 to Level of all Minion Skills",
          "+70 to maximum Life",
          "+90 to maximum Energy Shield"
        ],
        "body": [
          "!+50 to Spirit",
          "+80 to maximum Life",
          "+140 to maximum Energy Shield"
        ],
        "amulet": [
          "!+1 to Level of all Minion Skills",
          "+20% to Chaos Resistance",
          "+60 to maximum Life",
          "+40 to Spirit"
        ],
        "gloves": [
          "+35% to Lightning Resistance",
          "+60 to maximum Life"
        ],
        "boots": [
          "+35% to Fire Resistance",
          "30% increased Movement Speed"
        ],
        "ring": [
          "+35% to Fire Resistance",
          "+60 to maximum Life",
          "Minions deal 15% increased Damage"
        ],
        "belt": [
          "+20% to Chaos Resistance",
          "+35% to Cold Resistance",
          "+80 to maximum Life"
        ]
      }
    },
    {
      "name": "Endgame (81+)",
      "min": 81,
      "max": 100,
      "attrs": {
        "str": 45,
        "dex": 0,
        "int": 150
      },
      "note": "Army: Raging Spirits for fire damage, one Frost Mage for chill and freeze, and the rest of your Spirit in Storm Mages for lightning and shock. Undead types: Storm Mage, Frost Mage and Warrior (3 types, Muster 21% more). Your one button is Orb of Storms: drop it where you fight and keep moving; it shocks everything near it, which also helps a lightning partner. The Demon Magus casts Flame Wall (spawning Raging Spirits) and Elemental Weakness for you. Pain Offering on bosses. Lightning Mastery on the Storm Mages once you have it. Upgrade the sceptre for minion levels and Spirit before anything else.",
      "gems": [
        [
          "Orb of Storms",
          [
            "Lasting Shock",
            "Shock Conduction I"
          ]
        ],
        [
          "Raging Spirits",
          [
            "Feeding Frenzy II",
            "Muster",
            "Minion Mastery"
          ]
        ],
        [
          "Skeletal Storm Mage",
          [
            "Muster",
            "Lightning Exposure",
            "Lasting Shock",
            "Lightning Mastery"
          ]
        ],
        [
          "Skeletal Frost Mage",
          [
            "Muster",
            "Elemental Army"
          ]
        ],
        [
          "Skeletal Warrior",
          [
            "Muster",
            "Meat Shield I"
          ]
        ],
        [
          "Summon Infernal Hound",
          [
            "Elemental Army"
          ]
        ],
        [
          "Pain Offering",
          [
            "Prolonged Duration II"
          ]
        ],
        [
          "Demon Magus",
          [
            "Flame Wall",
            "Elemental Weakness"
          ]
        ]
      ],
      "passives": [
        "Emboldening Lead",
        "Necrotised Flesh",
        "Gravedigger",
        "Expendable Army",
        "Bringer of Order",
        "Growing Swarm",
        "Relentless Fallen",
        "Restless Dead",
        "Lord of Horrors",
        "Vile Mending",
        "Crystalline Flesh",
        "Profane Commander",
        "Dead can Dance",
        "Living Death",
        "Heavy Buffer",
        "Pure Energy",
        "Melding",
        "Eldritch Will",
        "Holy Protector",
        "Silent Guardian",
        "Dampening Shield",
        "Glazed Flesh",
        "Enhanced Barrier"
      ],
      "ascendancy": [
        "Vassal of K'Tash",
        "Loyal Hellhound",
        "Altered Flesh",
        "Beidat's Will"
      ],
      "tree": {
        "main": [
          4739,
          22419,
          18407,
          47555,
          39886,
          56935,
          34058,
          36286,
          14033,
          34553,
          57710,
          40783,
          15358,
          10320,
          14548,
          59541,
          41905,
          59376,
          46358,
          30979,
          44733,
          1433,
          31238,
          48552,
          44495,
          23382,
          9065,
          752,
          47420,
          59093,
          4140,
          33722,
          47931,
          32474,
          39131,
          11741,
          30494,
          49938,
          3443,
          55180,
          10742,
          8357,
          38972,
          48565,
          65328,
          34493,
          49593,
          4725,
          14945,
          4456,
          28458,
          22393,
          1447,
          33240,
          61842,
          40200,
          22331,
          8983,
          37594,
          50104,
          36507,
          54632,
          56956,
          15885,
          11679,
          29148,
          34840,
          61026,
          41991,
          54814,
          59498,
          53675,
          15782,
          23078,
          54964,
          17229,
          27491,
          4061,
          29432,
          9642,
          517,
          39037,
          2254,
          14666,
          30523,
          50720,
          59362,
          45885,
          54521,
          47168,
          62887,
          4271,
          48611,
          46554,
          62677,
          23939,
          51797,
          22141,
          44299,
          49455,
          13537,
          44871,
          3215,
          62436,
          48030,
          11672,
          3894,
          13307,
          58789
        ],
        "asc": [
          23880,
          13174,
          39470,
          17754,
          7793,
          18348,
          8854,
          46644
        ],
        "attr": [
          [
            22419,
            "s"
          ],
          [
            18407,
            "i"
          ],
          [
            47555,
            "i"
          ],
          [
            39886,
            "i"
          ],
          [
            56935,
            "i"
          ],
          [
            34058,
            "s"
          ],
          [
            57710,
            "i"
          ],
          [
            40783,
            "i"
          ],
          [
            59376,
            "i"
          ],
          [
            46358,
            "i"
          ],
          [
            30979,
            "s"
          ],
          [
            44733,
            "i"
          ],
          [
            1433,
            "i"
          ],
          [
            31238,
            "i"
          ],
          [
            48552,
            "i"
          ],
          [
            44495,
            "s"
          ],
          [
            23382,
            "i"
          ],
          [
            59093,
            "i"
          ],
          [
            4140,
            "i"
          ],
          [
            33722,
            "i"
          ],
          [
            47931,
            "s"
          ],
          [
            32474,
            "i"
          ],
          [
            39131,
            "i"
          ],
          [
            11741,
            "i"
          ],
          [
            30494,
            "i"
          ],
          [
            49938,
            "s"
          ],
          [
            4456,
            "i"
          ],
          [
            50104,
            "i"
          ],
          [
            15885,
            "s"
          ],
          [
            11679,
            "i"
          ],
          [
            29148,
            "i"
          ],
          [
            34840,
            "i"
          ],
          [
            15782,
            "i"
          ],
          [
            39037,
            "s"
          ],
          [
            59362,
            "i"
          ],
          [
            45885,
            "i"
          ],
          [
            54521,
            "s"
          ],
          [
            47168,
            "i"
          ],
          [
            46554,
            "i"
          ],
          [
            62677,
            "i"
          ],
          [
            11672,
            "i"
          ]
        ]
      },
      "gear": {
        "weapon": [
          "!+4 to Level of all Minion Skills",
          "+60 to Spirit",
          "Minions deal 50% increased Damage"
        ],
        "offhand": [
          "+35% to Fire Resistance",
          "+70 to maximum Life",
          "+80 to maximum Energy Shield"
        ],
        "helmet": [
          "!+2 to Level of all Minion Skills",
          "+70 to maximum Life",
          "+90 to maximum Energy Shield"
        ],
        "body": [
          "!+50 to Spirit",
          "+80 to maximum Life",
          "+140 to maximum Energy Shield"
        ],
        "amulet": [
          "!+1 to Level of all Minion Skills",
          "+25% to Chaos Resistance",
          "+60 to maximum Life",
          "+40 to Spirit"
        ],
        "gloves": [
          "+35% to Lightning Resistance",
          "+60 to maximum Life"
        ],
        "boots": [
          "+35% to Fire Resistance",
          "30% increased Movement Speed"
        ],
        "ring": [
          "+35% to Fire Resistance",
          "+60 to maximum Life",
          "Minions deal 15% increased Damage"
        ],
        "belt": [
          "+25% to Chaos Resistance",
          "+35% to Cold Resistance",
          "+80 to maximum Life"
        ]
      }
    }
  ]
};
