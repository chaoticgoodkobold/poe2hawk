// Ready-made preset: Vaal Guard Legion Infernalist. Frost Legion with Vaal Guard spectres in place of skeleton mages (Al's pick, 2026-12-26).
// Acts 1-2 match Frost Legion. Spirit costs from Path of Building 1.0 data.
// Three endgame stages added Dec 31 (Vaal Guards to the end). Numbers from Path of Building data, prices from that day.

module.exports = {
  "id": "preset-vaal-guard-legion",
  "presetId": "vaal-guard-legion",
  "presetLabel": "Vaal Guard Legion Infernalist (Flame Wall, Vaal Guard spectres, 1 button)",
  "label": "P",
  "className": "Witch",
  "ascendancy": "Infernalist",
  "title": "Vaal Guard Legion Infernalist",
  "author": "Claude (from Frost Legion, Vaal Guard spectres; Al picked it on 2026-12-26)",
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
    "Prism Guardian",
    "Deathrattle",
    "Prism of Belief",
    "Pale Sovereign's Demand"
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
  "optional": {},
  "vendor": [
    {
      "label": "Any act",
      "text": "\"minion skills|to spirit|movem|minions deal|minions have|maximum energy|[2-4]\\d% to.*res\""
    }
  ],
  "tips": [
    "The one button is Flame Wall, cast while walking. Every cast summons Raging Spirits. Bosses: drop Pain Offering and keep walking. The Demon Magus curses for you.",
    "Vaal Guards: bind the grenade-throwing Vaal Guard in Utzaal, Act 3 (not the spear one). They stand back and lob grenades that hit whole packs. Grenades take about 1.5 seconds to land, so fast enemies can escape; your partner's freezes help.",
    "Gear priority: + levels to all Minion Skills on sceptre, helmet and amulet first, then Spirit, then resistances and life.",
    "No passive refunds needed at any stage: each tree only adds to the one before.",
    "Spirit: each Vaal Guard costs 32 in game. With the level 81 gear expect about 10 Guards, plus Raging Spirits, Ravenous Swarm, one Storm Mage and one Cleric. That number is an estimate.",
    "Supports (build review, Dec 28): no Brutality on the Guards, since it halves the fire Fire Attunement adds. Ravenous Swarm takes Armour Demolisher (and Heavy Swing, Minion Mastery later); Feeding Frenzy and Muster cannot support it. Rapid Attacks barely helps the Guards: their grenade has a 2 second cooldown.",
    "Detonate Dead on the Demon Magus: keep that gem at level 12 or lower, because the Magus spends your mana.",
    "Prices are from Dec 16 to 30 and move daily. Search before you buy."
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
      "note": "Bind the grenade-throwing Vaal Guard in Utzaal (Act 3), not the spear one, and make it your main minion. Drop the Arsonists and mages: Spirit goes to Vaal Guards (32 each in game), Raging Spirits and Ravenous Swarm. Flame Wall stays your one button. Wildfire on Flame Wall spreads ignites through packs.",
      "gems": [
        [
          "Flame Wall",
          [
            "Wildfire",
            "Rapid Casting I"
          ]
        ],
        [
          "Spectre: Vaal Guard",
          [
            "Feeding Frenzy I",
            "Multishot I",
            "Fire Attunement"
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
          "Ravenous Swarm",
          [
            "Armour Demolisher I"
          ]
        ],
        [
          "Skeletal Warrior",
          [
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
          "!+1 to Level of all Minion Skills",
          "+50 to maximum Life"
        ],
        "amulet": [
          "!+1 to Level of all Minion Skills",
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
      "note": "Vaal Guards lob grenades at packs from behind your Raging Spirits; keep casting Flame Wall and drop Pain Offering on bosses. Add a Guard whenever Spirit allows.",
      "gems": [
        [
          "Flame Wall",
          [
            "Wildfire",
            "Rapid Casting I",
            "Efficiency I"
          ]
        ],
        [
          "Spectre: Vaal Guard",
          [
            "Feeding Frenzy II",
            "Multishot II",
            "Fire Attunement"
          ]
        ],
        [
          "Raging Spirits",
          [
            "Feeding Frenzy II",
            "Fire Attunement"
          ]
        ],
        [
          "Ravenous Swarm",
          [
            "Armour Demolisher II"
          ]
        ],
        [
          "Skeletal Warrior",
          [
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
            "Prolonged Duration II"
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
          "!+1 to Level of all Minion Skills",
          "+60 to maximum Life"
        ],
        "amulet": [
          "!+1 to Level of all Minion Skills",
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
      "note": "Vaal Guards lob grenades at packs from behind your Raging Spirits; keep casting Flame Wall and drop Pain Offering on bosses. Add a Guard whenever Spirit allows.",
      "gems": [
        [
          "Flame Wall",
          [
            "Wildfire",
            "Rapid Casting I",
            "Efficiency I"
          ]
        ],
        [
          "Spectre: Vaal Guard",
          [
            "Feeding Frenzy II",
            "Multishot II",
            "Fire Attunement"
          ]
        ],
        [
          "Raging Spirits",
          [
            "Feeding Frenzy II",
            "Fire Attunement"
          ]
        ],
        [
          "Ravenous Swarm",
          [
            "Armour Demolisher II"
          ]
        ],
        [
          "Skeletal Warrior",
          [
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
            "Prolonged Duration II"
          ]
        ],
        [
          "Demon Magus",
          [
            "Elemental Weakness",
            "Living Bomb",
            "Bonestorm"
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
          "!+1 to Level of all Minion Skills",
          "+13% to Chaos Resistance",
          "+50 to maximum Life",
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
      "note": "Vaal Guards lob grenades at packs from behind your Raging Spirits; keep casting Flame Wall and drop Pain Offering on bosses. Add a Guard whenever Spirit allows.",
      "gems": [
        [
          "Flame Wall",
          [
            "Wildfire",
            "Rapid Casting II",
            "Efficiency I"
          ]
        ],
        [
          "Spectre: Vaal Guard",
          [
            "Multishot II",
            "Feeding Frenzy II",
            "Fire Attunement",
            "Minion Mastery",
            "Muster"
          ]
        ],
        [
          "Raging Spirits",
          [
            "Feeding Frenzy II",
            "Fire Attunement",
            "Minion Mastery"
          ]
        ],
        [
          "Ravenous Swarm",
          [
            "Armour Demolisher II",
            "Heavy Swing",
            "Minion Mastery"
          ]
        ],
        [
          "Skeletal Warrior",
          [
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
            "Prolonged Duration II",
            "Magnified Area II"
          ]
        ],
        [
          "Demon Magus",
          [
            "Elemental Weakness",
            "Living Bomb",
            "Bonestorm"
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
          "!+1 to Level of all Minion Skills",
          "+15% to Chaos Resistance",
          "+50 to maximum Life",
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
      "note": "Vaal Guards lob grenades at packs from behind your Raging Spirits; keep casting Flame Wall and drop Pain Offering on bosses. Add a Guard whenever Spirit allows.",
      "gems": [
        [
          "Flame Wall",
          [
            "Wildfire",
            "Rapid Casting II",
            "Efficiency I"
          ]
        ],
        [
          "Spectre: Vaal Guard",
          [
            "Multishot II",
            "Feeding Frenzy II",
            "Fire Attunement",
            "Minion Mastery",
            "Muster"
          ]
        ],
        [
          "Raging Spirits",
          [
            "Feeding Frenzy II",
            "Fire Attunement",
            "Minion Mastery"
          ]
        ],
        [
          "Ravenous Swarm",
          [
            "Armour Demolisher II",
            "Heavy Swing",
            "Minion Mastery"
          ]
        ],
        [
          "Skeletal Warrior",
          [
            "Meat Shield I"
          ]
        ],
        [
          "Summon Infernal Hound",
          [
            "Searing Flame I",
            "Fire Exposure",
            "Elemental Army"
          ]
        ],
        [
          "Pain Offering",
          [
            "Prolonged Duration II",
            "Magnified Area II"
          ]
        ],
        [
          "Demon Magus",
          [
            "Elemental Weakness",
            "Living Bomb",
            "Bonestorm"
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
      "name": "Endgame (lvl 81-87)",
      "min": 81,
      "max": 87,
      "attrs": {
        "str": 50,
        "dex": 0,
        "int": 150
      },
      "note": "Same one button: Flame Wall while you walk, Pain Offering on bosses. Buy in this order: Enfolding Dawn (+100 Spirit, under 1 exalted), a +3 minion sceptre, Bones of Ullr, a +2 minion helmet, Prism Guardian (needs 50 Strength), then the amulet. The whole set was about 12 divine on Dec 16. Add one Storm Mage and one Cleric: every different undead makes Muster stronger. The rest of your Spirit goes to Guards. Fix lightning and cold resistance first.",
      "gems": [
        [
          "Flame Wall",
          [
            "Wildfire",
            "Rapid Casting II",
            "Efficiency I"
          ]
        ],
        [
          "Spectre: Vaal Guard",
          [
            "Multishot II",
            "Feeding Frenzy II",
            "Fire Attunement",
            "Minion Mastery",
            "Muster"
          ]
        ],
        [
          "Raging Spirits",
          [
            "Feeding Frenzy II",
            "Fire Attunement",
            "Minion Mastery"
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
          "Skeletal Cleric",
          [
            "Muster",
            "Last Gasp"
          ]
        ],
        [
          "Ravenous Swarm",
          [
            "Armour Demolisher II",
            "Heavy Swing",
            "Minion Mastery"
          ]
        ],
        [
          "Skeletal Warrior",
          [
            "Meat Shield I"
          ]
        ],
        [
          "Summon Infernal Hound",
          [
            "Searing Flame I",
            "Fire Exposure",
            "Elemental Army"
          ]
        ],
        [
          "Pain Offering",
          [
            "Prolonged Duration II",
            "Magnified Area II"
          ]
        ],
        [
          "Demon Magus",
          [
            "Elemental Weakness",
            "Living Bomb",
            "Detonate Dead"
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
        "Enhanced Barrier",
        "Armed Force"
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
          58789,
          28544,
          45530,
          17394,
          49088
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
          "!+3 to Level of all Minion Skills",
          "+60 to Spirit",
          "Minions deal 50% increased Damage"
        ],
        "offhand": [
          "U:Prism Guardian"
        ],
        "helmet": [
          "!+2 to Level of all Minion Skills",
          "+35% to Lightning Resistance",
          "+70 to maximum Life",
          "+90 to maximum Energy Shield"
        ],
        "body": [
          "U:Enfolding Dawn"
        ],
        "amulet": [
          "!+2 to Level of all Minion Skills",
          "+30 to Spirit",
          "+60 to maximum Life"
        ],
        "gloves": [
          "+40% to Lightning Resistance",
          "+35% to Cold Resistance",
          "+80 to maximum Life"
        ],
        "boots": [
          "U:Bones of Ullr"
        ],
        "ring": [
          "+35% to Fire Resistance",
          "+35% to Cold Resistance",
          "+60 to maximum Life"
        ],
        "belt": [
          "+35% to Cold Resistance",
          "+25% to Chaos Resistance",
          "+90 to maximum Life"
        ]
      }
    },
    {
      "name": "High Endgame (lvl 88-93)",
      "min": 88,
      "max": 93,
      "attrs": {
        "str": 50,
        "dex": 0,
        "int": 150
      },
      "note": "The whole set was about 33 divine on Dec 16. Swap Enfolding Dawn for a rare body with 40+ Spirit, life and energy shield. Fortified Aegis doubles what Prism Guardian gives you. Put minion damage on the rings, a Prism of Belief with +1 to Spectre skills in one jewel socket and a Sapphire with minion damage in the other. A fifth link on the Vaal Guard gem comes last.",
      "gems": [
        [
          "Flame Wall",
          [
            "Wildfire",
            "Rapid Casting II",
            "Efficiency I"
          ]
        ],
        [
          "Spectre: Vaal Guard",
          [
            "Multishot II",
            "Feeding Frenzy II",
            "Fire Attunement",
            "Minion Mastery",
            "Muster"
          ]
        ],
        [
          "Raging Spirits",
          [
            "Feeding Frenzy II",
            "Fire Attunement",
            "Minion Mastery"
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
          "Skeletal Cleric",
          [
            "Muster",
            "Last Gasp"
          ]
        ],
        [
          "Ravenous Swarm",
          [
            "Armour Demolisher II",
            "Heavy Swing",
            "Minion Mastery"
          ]
        ],
        [
          "Skeletal Warrior",
          [
            "Meat Shield I"
          ]
        ],
        [
          "Summon Infernal Hound",
          [
            "Searing Flame I",
            "Fire Exposure",
            "Elemental Army"
          ]
        ],
        [
          "Pain Offering",
          [
            "Prolonged Duration II",
            "Magnified Area II"
          ]
        ],
        [
          "Demon Magus",
          [
            "Elemental Weakness",
            "Living Bomb",
            "Detonate Dead"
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
        "Enhanced Barrier",
        "Armed Force",
        "Fortified Aegis"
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
          58789,
          28544,
          45530,
          17394,
          49088,
          55888,
          49256,
          14342,
          23940,
          7960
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
          "Allies in your Presence deal 60% increased Damage"
        ],
        "offhand": [
          "U:Prism Guardian"
        ],
        "helmet": [
          "!+2 to Level of all Minion Skills",
          "+40% to Lightning Resistance",
          "+90 to maximum Life",
          "+130 to maximum Energy Shield"
        ],
        "body": [
          "!+40 to Spirit",
          "+120 to maximum Life",
          "+300 to maximum Energy Shield",
          "+35% to Cold Resistance"
        ],
        "amulet": [
          "!+3 to Level of all Minion Skills",
          "+40 to Spirit",
          "+80 to maximum Life"
        ],
        "gloves": [
          "+40% to Lightning Resistance",
          "+35% to Cold Resistance",
          "+80 to maximum Life"
        ],
        "boots": [
          "U:Bones of Ullr"
        ],
        "ring": [
          "Minions deal 25% increased Damage",
          "+40% to Fire Resistance",
          "+40% to Lightning Resistance",
          "+80 to maximum Life"
        ],
        "belt": [
          "+35% to Cold Resistance",
          "+25% to Chaos Resistance",
          "+90 to maximum Life"
        ]
      }
    },
    {
      "name": "Top Endgame (lvl 94+)",
      "min": 94,
      "max": 100,
      "attrs": {
        "str": 50,
        "dex": 0,
        "int": 150
      },
      "note": "One upgrade at a time, cheapest first: Primate Idol, Amanamu's Gaze, Idol of Ralakesh, then Pale Sovereign's Demand. Once your energy shield nears 5,000 you can trade Loyal Hellhound for Beidat's Hand. A +4 sceptre is a late buy. Later option, not needed: Plague Harvesters (84 Spirit each) hit harder at close range, but only with at least 3 of them.",
      "gems": [
        [
          "Flame Wall",
          [
            "Wildfire",
            "Rapid Casting II",
            "Efficiency I"
          ]
        ],
        [
          "Spectre: Vaal Guard",
          [
            "Multishot II",
            "Feeding Frenzy II",
            "Fire Attunement",
            "Minion Mastery",
            "Muster"
          ]
        ],
        [
          "Raging Spirits",
          [
            "Feeding Frenzy II",
            "Fire Attunement",
            "Minion Mastery"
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
          "Skeletal Cleric",
          [
            "Muster",
            "Last Gasp"
          ]
        ],
        [
          "Ravenous Swarm",
          [
            "Armour Demolisher II",
            "Heavy Swing",
            "Minion Mastery"
          ]
        ],
        [
          "Skeletal Warrior",
          [
            "Meat Shield I"
          ]
        ],
        [
          "Summon Infernal Hound",
          [
            "Searing Flame I",
            "Fire Exposure",
            "Elemental Army"
          ]
        ],
        [
          "Pain Offering",
          [
            "Prolonged Duration II",
            "Magnified Area II"
          ]
        ],
        [
          "Demon Magus",
          [
            "Elemental Weakness",
            "Living Bomb",
            "Detonate Dead"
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
        "Enhanced Barrier",
        "Armed Force",
        "Fortified Aegis",
        "Entropic Incarnation"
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
          58789,
          28544,
          45530,
          17394,
          49088,
          55888,
          49256,
          14342,
          23940,
          7960,
          22783,
          17501,
          54036,
          30720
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
          "Allies in your Presence deal 60% increased Damage"
        ],
        "offhand": [
          "U:Prism Guardian"
        ],
        "helmet": [
          "!+2 to Level of all Minion Skills",
          "+40% to Lightning Resistance",
          "+90 to maximum Life",
          "+130 to maximum Energy Shield"
        ],
        "body": [
          "!+40 to Spirit",
          "+120 to maximum Life",
          "+300 to maximum Energy Shield",
          "+35% to Cold Resistance"
        ],
        "amulet": [
          "!+3 to Level of all Minion Skills",
          "+40 to Spirit",
          "+80 to maximum Life"
        ],
        "gloves": [
          "+40% to Lightning Resistance",
          "+35% to Cold Resistance",
          "+80 to maximum Life"
        ],
        "boots": [
          "U:Bones of Ullr"
        ],
        "ring": [
          "Minions deal 25% increased Damage",
          "+40% to Fire Resistance",
          "+40% to Lightning Resistance",
          "+80 to maximum Life"
        ],
        "belt": [
          "+40% to Cold Resistance",
          "+35% to Chaos Resistance",
          "+120 to maximum Life"
        ]
      }
    }
  ]
};
