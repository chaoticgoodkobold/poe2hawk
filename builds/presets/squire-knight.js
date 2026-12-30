// Ready-made preset: Whirling Assault Squire Knight (Duelist) by Ruetoo, imported from Mobalytics on 2026-12-28 (Al asked for it).
// https://mobalytics.gg/poe-2/builds/ruetoo-whirling-assault-squire-knight  Stages ordered: levelling, swap at 56, Stage 0 from maps (65), then Stage 0, 1, 2 by budget.
// Endgame gear (Dec 30): the Knight carries Greentusk (a unique, so no rare swords) with a sceptre and a tower shield; the Squire fights with a quarterstaff (Duality, then a rare one). Two Hand Swords (Agnar) were levelling only.

module.exports = {
  "id": "preset-squire-knight",
  "label": "P",
  "accent": "#c9a0ff",
  "className": "Duelist",
  "ascendancy": "Knight",
  "title": "Whirling Assault Squire Knight",
  "author": "Ruetoo",
  "url": "https://mobalytics.gg/poe-2/builds/ruetoo-whirling-assault-squire-knight",
  "urls": [
    "https://mobalytics.gg/poe-2/builds/ruetoo-whirling-assault-squire-knight"
  ],
  "classMatch": "Duelist|Knight",
  "style": "melee",
  "weaponClasses": {
    "Sceptres": "weapon",
    "Shields": "offhand",
    "Quarterstaves": "weapon"
  },
  "weights": {
    "life": 1,
    "mana": 0.3,
    "spirit": 2,
    "res_fire": 1.2,
    "res_cold": 1.2,
    "res_lightning": 1.2,
    "res_chaos": 0.8,
    "str": 0.8,
    "dex": 0.65,
    "int": 0.75,
    "ms": 4,
    "attack_speed": 3,
    "cast_speed": 0,
    "flat_phys": 1.6975609756097558,
    "flat_lightning": 1.5658536585365852,
    "flat_cold": 2.4,
    "flat_fire": 1.6536585365853655,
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
    "lightning_pct": 0.7829268292682926,
    "cold_pct": 1.2,
    "fire_pct": 0.8268292682926828,
    "chaos_pct": 0.3,
    "proj_speed": 0,
    "bow_dmg": 0,
    "arm_ele": 1,
    "arm_flat": 0.18,
    "arm_pct": 0.72,
    "eva_flat": 0.11249999999999999,
    "eva_pct": 0.44999999999999996,
    "es_flat": 0.26249999999999996,
    "es_pct": 0.5249999999999999,
    "base_armour": 0.12,
    "base_evasion": 0.07500000000000001,
    "base_es": 0.126
  },
  "dpsWeights": {
    "phys": 0.7073170731707317,
    "lightning": 0.6524390243902438,
    "cold": 1,
    "fire": 0.6890243902439024,
    "chaos": 0.25,
    "ele": 0.6
  },
  "uniques": [
    "Astramentis",
    "The Fallen Formation",
    "For Utopia",
    "The Hallowed Monarch",
    "Greentusk",
    "Kalandra's Touch",
    "Mageblood",
    "Lavianga's Spirits",
    "Rite of Passage",
    "The Black Cat",
    "Edyrn's Tusks",
    "Seven-League Step",
    "Agnar",
    "Thrillsteel",
    "Forsaken Bangle"
  ],
  "uniqueSlots": {
    "Astramentis": "Amulet",
    "The Fallen Formation": "Body armour",
    "For Utopia": "Charm",
    "The Hallowed Monarch": "Helmet",
    "Greentusk": "One hand sword",
    "Kalandra's Touch": "Ring",
    "Mageblood": "Belt",
    "Lavianga's Spirits": "Mana flask",
    "Rite of Passage": "Charm",
    "The Black Cat": "Charm",
    "Edyrn's Tusks": "Body armour",
    "Seven-League Step": "Boots",
    "Agnar": "Two hand sword",
    "Thrillsteel": "Helmet",
    "Forsaken Bangle": "Charm"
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
    "Knight is a Duelist ascendancy, so this needs a Duelist that has not taken Master at Arms.",
    "Ruetoo says the build may not survive into next league because of its power."
  ],
  "phases": [
    {
      "key": "https://mobalytics.gg/poe-2/builds/ruetoo-whirling-assault-squire-knight#Leveling 1-40",
      "name": "Levelling 1-40",
      "min": 1,
      "max": 40,
      "guessed": true,
      "attrs": {
        "str": 35,
        "dex": 15,
        "int": 45
      },
      "note": "Since its a week into the league already and this build probably wont exist next league due to power I am going to do a leveling guide with gear.  If you can afford Agnar which is about 2 divs and Seven league steps it will make it easier.  You can also gamble some level 1 iron rings and use Omen of",
      "gems": [
        [
          "Charged Slash",
          [
            "Elemental Armament II",
            "Ancestral Call II",
            "Magnified Area II",
            "Elemental Penetration"
          ]
        ],
        [
          "Bloodied Blade",
          [
            "Rage III",
            "Rapid Attacks II",
            "Cold Exposure",
            "Ancestral Advantage"
          ]
        ],
        [
          "Engage",
          [
            "Rapid Attacks II",
            "Ancestral Call II",
            "Lunar Bombardment"
          ]
        ],
        [
          "Freezing Mark",
          [
            "Eternal Mark",
            "Charged Mark"
          ]
        ],
        [
          "Fangs of Agnar",
          [
            "Elemental Penetration",
            "Elemental Armament II",
            "Elemental Focus"
          ]
        ],
        [
          "Summon Squire",
          []
        ],
        [
          "Herald of Ice",
          [
            "Magnified Area II",
            "Elemental Armament II",
            "Elemental Focus"
          ]
        ]
      ],
      "passives": [
        "Guts and Glory",
        "Armed to the Teeth",
        "Colossal Weapon",
        "Overwhelm",
        "Curved Weapon",
        "Crystal Elixir",
        "Forces of Nature",
        "Unerring Impact",
        "Heavy Weaponry",
        "Fearful Paralysis",
        "Lunaris' Despair",
        "Aspect of the Sisters",
        "Viridi's Will",
        "Solaris' Wrath"
      ],
      "ascendancy": [
        "Esteemed Mentor"
      ],
      "gear": {
        "body": [
          "U:Edyrn's Tusks"
        ],
        "boots": [
          "U:Seven-League Step"
        ],
        "gloves": [
          "Adds 2 to 3 Physical Damage to Attacks",
          "Adds 1 to 3 Cold damage to Attacks",
          "Adds 1 to 4 Lightning damage to Attacks",
          "+10% to Fire Resistance",
          "+7% to Cold Resistance",
          "+10% to Lightning Resistance"
        ],
        "ring": [
          "Adds 2 to 3 Physical Damage to Attacks",
          "Adds 1 to 2 Cold damage to Attacks",
          "Adds 1 to 6 Lightning damage to Attacks",
          "+9% to Cold Resistance",
          "+9% to Lightning Resistance",
          "Gain 3 Mana per enemy killed"
        ]
      },
      "tree": {
        "main": [
          59915,
          2455,
          48588,
          13081,
          44605,
          8092,
          59028,
          41210,
          43578,
          49657,
          63526,
          28370,
          14997,
          47856,
          32561,
          51825,
          47363,
          9164,
          25513,
          13708,
          58109,
          14340,
          26786,
          42250,
          16484,
          18923,
          24922,
          34201,
          30905,
          8697,
          38895,
          64140,
          3985,
          17686,
          53996,
          9941,
          38888,
          43575,
          41512,
          27853,
          3365,
          59289,
          22532,
          20952,
          23209,
          53835,
          48549,
          24344,
          47939,
          29530
        ],
        "asc": [
          15395,
          52006
        ],
        "attr": [
          [
            14340,
            "s"
          ],
          [
            18923,
            "s"
          ],
          [
            26786,
            "s"
          ],
          [
            28370,
            "s"
          ],
          [
            49657,
            "s"
          ],
          [
            58109,
            "s"
          ],
          [
            63526,
            "s"
          ],
          [
            16484,
            "d"
          ],
          [
            24922,
            "i"
          ],
          [
            34201,
            "i"
          ],
          [
            42250,
            "i"
          ]
        ]
      },
      "companion": {
        "helmet": {
          "name": "Leer Cast",
          "unique": true,
          "mods": []
        }
      }
    },
    {
      "key": "https://mobalytics.gg/poe-2/builds/ruetoo-whirling-assault-squire-knight#41-55",
      "name": "Levelling 41-55 (Eviscerate)",
      "min": 41,
      "max": 55,
      "guessed": true,
      "attrs": {
        "str": 10,
        "dex": 20,
        "int": 20
      },
      "note": "You can use the new Eviscerate skill at 41.  You just go up and hit someone with Engage(make sure you upgrade this skill)  get 2 frenzy and hit Eviscerate and obliterate everything.  You will swap to the squire build at 56.",
      "gems": [
        [
          "Eviscerate",
          [
            "Elemental Penetration",
            "Momentum",
            "Elemental Armament II",
            "Close Combat II"
          ]
        ],
        [
          "Freezing Mark",
          [
            "Eternal Mark",
            "Charged Mark"
          ]
        ],
        [
          "Fangs of Agnar",
          []
        ],
        [
          "Engage",
          [
            "Rapid Attacks II",
            "Ancestral Call II",
            "Cold Exposure",
            "Potent Exposure"
          ]
        ],
        [
          "Summon Squire",
          []
        ]
      ],
      "passives": [
        "Guts and Glory",
        "Armed to the Teeth",
        "Colossal Weapon",
        "Overwhelm",
        "Curved Weapon",
        "The Frenzied Bear",
        "Short Temper",
        "Lunaris' Despair",
        "Aspect of the Sisters",
        "Solaris' Wrath",
        "Viridi's Will",
        "Crystal Elixir",
        "Forces of Nature",
        "Locked On",
        "Prolonged Assault",
        "Unerring Impact",
        "Heavy Weaponry",
        "Reverberating Parry",
        "Fearful Paralysis",
        "Giantslayer"
      ],
      "ascendancy": [
        "Esteemed Mentor"
      ],
      "gear": {
        "amulet": [
          "U:Astramentis"
        ],
        "belt": [
          "+23% to Fire Resistance",
          "+24% to Cold Resistance",
          "+24% to Lightning Resistance"
        ],
        "body": [
          "U:Edyrn's Tusks"
        ],
        "boots": [
          "U:Seven-League Step"
        ],
        "gloves": [
          "Adds 4 to 7 Cold damage to Attacks",
          "Adds 1 to 13 Lightning damage to Attacks",
          "+53 to maximum Life",
          "6% increased Attack Speed",
          "+13 to Strength",
          "+19% to Fire Resistance"
        ],
        "helmet": [
          "U:Thrillsteel"
        ],
        "ring": [
          "Adds 2 to 3 Physical Damage to Attacks",
          "Adds 1 to 2 Cold damage to Attacks",
          "Adds 1 to 6 Lightning damage to Attacks",
          "+9% to Cold Resistance",
          "+9% to Lightning Resistance",
          "Gain 3 Mana per enemy killed"
        ]
      },
      "tree": {
        "main": [
          59915,
          2455,
          48588,
          13081,
          44605,
          8092,
          59028,
          41210,
          43578,
          49657,
          63526,
          28370,
          14997,
          47856,
          32561,
          51825,
          47363,
          9164,
          25513,
          13708,
          58109,
          14340,
          26786,
          42250,
          16484,
          18923,
          61976,
          2200,
          35689,
          34543,
          17118,
          27078,
          35604,
          9005,
          10201,
          24922,
          34201,
          20952,
          23209,
          53835,
          48549,
          29530,
          23162,
          24344,
          47939,
          30905,
          8697,
          38895,
          64140,
          3985,
          44014,
          11855,
          30829,
          56999,
          30820,
          25170,
          19442,
          17686,
          53996,
          9941,
          38888,
          43575,
          41512,
          17702,
          51048,
          58814,
          244,
          63731,
          37767,
          9020
        ],
        "asc": [
          15395,
          52006
        ],
        "attr": [
          [
            14340,
            "s"
          ],
          [
            17118,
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
            26786,
            "s"
          ],
          [
            28370,
            "s"
          ],
          [
            38463,
            "s"
          ],
          [
            49657,
            "s"
          ],
          [
            58109,
            "s"
          ],
          [
            61976,
            "s"
          ],
          [
            63526,
            "s"
          ],
          [
            16484,
            "d"
          ],
          [
            24922,
            "i"
          ],
          [
            34201,
            "i"
          ],
          [
            42250,
            "i"
          ],
          [
            17702,
            "s"
          ],
          [
            51048,
            "s"
          ],
          [
            58814,
            "s"
          ]
        ]
      }
    },
    {
      "key": "https://mobalytics.gg/poe-2/builds/ruetoo-whirling-assault-squire-knight#56 Swap to Squire",
      "name": "Swap to Squire (56)",
      "min": 56,
      "max": 64,
      "guessed": true,
      "attrs": {
        "str": 20,
        "dex": 10,
        "int": 25
      },
      "note": "So you swap here and go all the way to red maps and start upgrading your gear towards Stage 1.   If you are on a budget you can use a runemastered Duality at level 65 just remember to upgrade it with your bench.",
      "gems": [
        [
          "Holyflame Link",
          [
            "Rapid Casting II",
            "Efficiency II"
          ]
        ],
        [
          "Enduring Legacy",
          [
            "War Banner",
            "Dread Banner",
            "Defiance Banner"
          ]
        ],
        [
          "Freezing Mark",
          [
            "Eternal Mark",
            "Charged Mark"
          ]
        ],
        [
          "Engage",
          [
            "Rapid Attacks II",
            "Ancestral Call II",
            "Cold Exposure",
            "Potent Exposure"
          ]
        ],
        [
          "Purity of Fire",
          []
        ],
        [
          "Blasphemy",
          [
            "Elemental Weakness"
          ]
        ],
        [
          "Purity of Fire",
          []
        ],
        [
          "Summon Squire",
          [
            "Whirling Assault",
            "Tempest Bell",
            "Ancestral Call III"
          ]
        ],
        [
          "War Banner",
          [
            "Prolonged Duration II",
            "Expanse"
          ]
        ]
      ],
      "passives": [
        "Sic 'Em",
        "Bond of the Wolf",
        "Polymathy",
        "Gem Enthusiast",
        "Crystallised Immunities",
        "Sturdy Ally",
        "Captivating Companionship",
        "Brother in Arms",
        "Long Distance Relationship",
        "Unspoken Bond",
        "Nurturing Guardian",
        "Bond of the Owl",
        "Bond of the Ape",
        "Guts and Glory",
        "Reprisal",
        "Reverberating Parry",
        "Fearful Paralysis",
        "Shield Expertise"
      ],
      "ascendancy": [
        "Esteemed Mentor",
        "Bannerlord",
        "Lead the Crusade"
      ],
      "gear": {
        "amulet": [
          "U:Astramentis"
        ],
        "belt": [
          "+116 to maximum Life",
          "+30 to Strength",
          "+29% to Cold Resistance"
        ],
        "body": [
          "U:The Fallen Formation"
        ],
        "boots": [
          "U:Seven-League Step"
        ],
        "gloves": [
          "+87 to maximum Life",
          "+24% to Fire Resistance",
          "+33% to Cold Resistance"
        ],
        "helmet": [
          "U:The Hallowed Monarch"
        ],
        "ring": [
          "+95 to maximum Life",
          "+13% to all Elemental Resistances",
          "+27% to Lightning Resistance"
        ],
        "weapon": [
          "Allies in your Presence deal 1 to 30 added Attack Lightning Damage",
          "Allies in your Presence deal 89% increased Damage"
        ]
      },
      "tree": {
        "main": [
          59915,
          7741,
          42500,
          59881,
          28556,
          16489,
          48568,
          26786,
          42250,
          16484,
          18923,
          8789,
          16938,
          29930,
          47088,
          24922,
          34201,
          20952,
          28142,
          44684,
          5191,
          17702,
          51048,
          58814,
          55802,
          2847,
          45272,
          42280,
          21205,
          44176,
          57047,
          45278,
          63132,
          364,
          49285,
          34202,
          32976,
          34813,
          7218,
          60203,
          5332,
          30910,
          59647,
          8791,
          23961,
          32799,
          18519,
          17600,
          38463,
          30657,
          24786,
          24287,
          34015,
          54984,
          34702,
          55664,
          31826,
          63246,
          33585,
          16568,
          60992,
          11825,
          27500,
          26432,
          20766,
          32185,
          3665,
          52568,
          12893,
          65167,
          712,
          44605
        ],
        "asc": [
          15395,
          52006,
          3731,
          36189,
          30474,
          52121
        ],
        "attr": [
          [
            2847,
            "s"
          ],
          [
            7741,
            "s"
          ],
          [
            11825,
            "s"
          ],
          [
            16489,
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
            24287,
            "s"
          ],
          [
            24786,
            "s"
          ],
          [
            26432,
            "s"
          ],
          [
            26786,
            "s"
          ],
          [
            27500,
            "s"
          ],
          [
            28556,
            "s"
          ],
          [
            30657,
            "s"
          ],
          [
            34015,
            "s"
          ],
          [
            38463,
            "s"
          ],
          [
            42500,
            "s"
          ],
          [
            48568,
            "s"
          ],
          [
            51048,
            "s"
          ],
          [
            54984,
            "s"
          ],
          [
            55802,
            "s"
          ],
          [
            58814,
            "s"
          ],
          [
            59881,
            "s"
          ],
          [
            16484,
            "d"
          ],
          [
            24922,
            "i"
          ],
          [
            34201,
            "i"
          ],
          [
            42250,
            "i"
          ]
        ]
      },
      "companion": {
        "weapon": {
          "name": "Hefty Quarterstaff",
          "unique": false,
          "mods": [
            "Adds 1 to 63 Lightning Damage",
            "Adds 7 to 13 Fire Damage",
            "Adds 17 to 26 Cold Damage"
          ]
        },
        "helmet": {
          "name": "Crown of Eyes",
          "unique": true,
          "mods": []
        },
        "body": {
          "name": "Irongrasp",
          "unique": true,
          "mods": []
        },
        "gloves": {
          "name": "Embroidered Gloves",
          "unique": false,
          "mods": [
            "+140 to maximum Life",
            "+17 to Strength",
            "+2 to Level of all Melee Skills"
          ]
        },
        "boots": {
          "name": "Trampletoe",
          "unique": true,
          "mods": []
        }
      }
    },
    {
      "key": "https://mobalytics.gg/poe-2/builds/ruetoo-whirling-assault-squire-knight#Stage 0",
      "name": "Stage 0: budget",
      "min": 65,
      "max": 79,
      "guessed": true,
      "attrs": {
        "str": 30,
        "dex": 40,
        "int": 50
      },
      "note": "Endgame from your first maps (level 65+). \"Hi Rue I play 2 hours a day, 3 kids, dont know how to craft need budget\" If thats you then im making this for you. Everyone else go to the next section.Sceptre.  You want flat cold , fire or lightning.  Crit chance. You are going to buy one of these and use Greater Exalted Orb until your suffixes a",
      "gems": [
        [
          "Enduring Legacy",
          [
            "Dread Banner",
            "Defiance Banner",
            "War Banner",
            "Expanse"
          ]
        ],
        [
          "Blasphemy",
          [
            "Elemental Weakness",
            "Ritualistic Curse",
            "Magnified Area II",
            "Heightened Curse"
          ]
        ],
        [
          "Summon Squire",
          [
            "Whirling Assault",
            "Tempest Bell",
            "Feeding Frenzy II",
            "Ancestral Call II",
            "Magnified Area II"
          ]
        ],
        [
          "Engage",
          [
            "Ancestral Call II",
            "Rapid Attacks II",
            "Potent Exposure",
            "Punch Through"
          ]
        ],
        [
          "Freezing Mark",
          [
            "Eternal Mark",
            "Charged Mark",
            "Prolonged Duration II",
            "Efficiency II"
          ]
        ],
        [
          "Holyflame Link",
          [
            "Efficiency II",
            "Fire Mastery",
            "Rapid Casting II"
          ]
        ],
        [
          "Overwhelming Presence",
          []
        ],
        [
          "Tornado",
          [
            "Overabundance II",
            "Charge Inhibitor",
            "Mobility",
            "Swift Affliction II"
          ]
        ],
        [
          "Frost Bomb",
          [
            "Prolonged Duration II",
            "Cooldown Recovery II"
          ]
        ],
        [
          "Transience",
          []
        ]
      ],
      "passives": [
        "Sic 'Em",
        "Bond of the Wolf",
        "Polymathy",
        "Inspiring Leader",
        "Tempered Defences",
        "Leather Bound Gauntlets",
        "Iron Reflexes",
        "Gem Enthusiast",
        "Crystallised Immunities",
        "Sturdy Ally",
        "Captivating Companionship",
        "Emergency Aid",
        "Bond of the Owl",
        "The Howling Primate",
        "Lifelong Friend",
        "Bond of the Ape",
        "Guts and Glory",
        "Combatant",
        "Reprisal",
        "Reverberating Parry",
        "Alchemical Oil",
        "Long Distance Relationship",
        "Unspoken Bond",
        "Shield Expertise",
        "Momentum",
        "Swift Blocking"
      ],
      "ascendancy": [
        "Glorious Entrance",
        "Lead the Crusade",
        "Esteemed Mentor",
        "Righteous Bastion"
      ],
      "gear": {
        "amulet": [
          "U:Astramentis"
        ],
        "belt": [
          "+287 to Armour",
          "+149 to maximum Life",
          "33% increased Flask Mana Recovery rate",
          "+31% to Cold Resistance",
          "Minions have 19% increased Area of Effect",
          "Minions have 43% increased Immobilisation buildup"
        ],
        "body": [
          "U:The Fallen Formation"
        ],
        "boots": [
          "Immune to Chill",
          "35% increased Movement Speed",
          "94% increased Armour",
          "+125 to maximum Life",
          "+35% to Cold Resistance",
          "13% increased Rarity of Items found"
        ],
        "gloves": [
          "Adds 13 to 20 Cold damage to Attacks",
          "86% increased Armour",
          "+106 to maximum Life",
          "+34% to Fire Resistance",
          "+30% of Armour also applies to Elemental Damage",
          "+17% to Lightning and Chaos Resistances"
        ],
        "helmet": [
          "U:The Hallowed Monarch"
        ],
        "ring": [
          "+132 to maximum Life",
          "16% increased Rarity of Items found",
          "+31 to Strength",
          "Minions deal 25% increased Damage if you've Hit Recently"
        ]
      },
      "tree": {
        "main": [
          59915,
          7741,
          42500,
          59881,
          28556,
          16489,
          48568,
          26786,
          42250,
          16484,
          18923,
          8789,
          63182,
          29930,
          47088,
          24922,
          34201,
          20952,
          28142,
          44684,
          5191,
          17702,
          51048,
          58814,
          55802,
          2847,
          45272,
          42280,
          21205,
          44176,
          57047,
          45278,
          63132,
          54099,
          8493,
          64471,
          28175,
          48026,
          65439,
          6623,
          20842,
          4661,
          20785,
          21762,
          51561,
          62498,
          7716,
          11786,
          29447,
          18157,
          23888,
          29399,
          51446,
          28492,
          364,
          49285,
          34202,
          32976,
          52125,
          54282,
          34813,
          7218,
          60203,
          5332,
          30910,
          59647,
          8791,
          23961,
          32799,
          33255,
          38463,
          30657,
          24786,
          24287,
          34015,
          54984,
          11825,
          27500,
          26432,
          20766,
          32185,
          3665,
          52568,
          48116,
          2582,
          27705,
          48773,
          42226,
          34892,
          12066,
          48734,
          39495,
          27048,
          47375,
          63618,
          31129,
          28475,
          12893,
          65167,
          712,
          44605
        ],
        "asc": [
          60949,
          7040,
          62406,
          52121,
          15395,
          52006,
          19198,
          60095
        ],
        "attr": [
          [
            2582,
            "s"
          ],
          [
            2847,
            "s"
          ],
          [
            7741,
            "s"
          ],
          [
            8493,
            "s"
          ],
          [
            11825,
            "s"
          ],
          [
            16484,
            "s"
          ],
          [
            16489,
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
            26432,
            "s"
          ],
          [
            26786,
            "s"
          ],
          [
            27500,
            "s"
          ],
          [
            27705,
            "s"
          ],
          [
            28175,
            "s"
          ],
          [
            28556,
            "s"
          ],
          [
            30657,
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
            38463,
            "s"
          ],
          [
            42250,
            "s"
          ],
          [
            42500,
            "s"
          ],
          [
            48116,
            "s"
          ],
          [
            48568,
            "s"
          ],
          [
            48773,
            "s"
          ],
          [
            51048,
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
            54099,
            "s"
          ],
          [
            54282,
            "s"
          ],
          [
            54984,
            "s"
          ],
          [
            55802,
            "s"
          ],
          [
            58814,
            "s"
          ],
          [
            59881,
            "s"
          ],
          [
            62498,
            "s"
          ],
          [
            64471,
            "s"
          ]
        ]
      },
      "companion": {
        "weapon": {
          "name": "Duality",
          "unique": true,
          "mods": []
        },
        "helmet": {
          "name": "Crown of Eyes",
          "unique": true,
          "mods": []
        },
        "body": {
          "name": "Irongrasp",
          "unique": true,
          "mods": []
        },
        "gloves": {
          "name": "Massive Mitts",
          "unique": false,
          "mods": [
            "Adds 1 to 41 Lightning damage to Attacks",
            "Adds 14 to 22 Cold damage to Attacks",
            "+2 to Level of all Melee Skills"
          ]
        },
        "boots": {
          "name": "Tasalian Greaves",
          "unique": false,
          "mods": [
            "+200 to maximum Life",
            "+34 to Strength",
            "30% increased Movement Speed"
          ]
        }
      }
    },
    {
      "key": "https://mobalytics.gg/poe-2/builds/ruetoo-whirling-assault-squire-knight#Stage 1",
      "name": "Stage 1",
      "min": 80,
      "max": 87,
      "guessed": true,
      "attrs": {
        "str": 45,
        "dex": 45,
        "int": 50
      },
      "note": "In Stage 1 we are going to shore up some defenses on the build and give us some big needed damage at the same time.   The first thing we are going to talk about is Squire and himself by upgrading his gloves. The main reason to upgrade gloves is sockets on gloves are super important.  Ulaman's Gaze g",
      "gems": [
        [
          "Freezing Mark",
          [
            "Eternal Mark",
            "Charged Mark",
            "Prolonged Duration II",
            "Efficiency II"
          ]
        ],
        [
          "Engage",
          [
            "Rapid Attacks II",
            "Ancestral Call II",
            "Punch Through",
            "Magnified Area II"
          ]
        ],
        [
          "Raise Shield",
          [
            "Mobility"
          ]
        ],
        [
          "Summon Squire",
          [
            "Whirling Assault",
            "Tempest Bell",
            "Ancestral Call II",
            "Vorana's Siege",
            "Feeding Frenzy II"
          ]
        ],
        [
          "Blasphemy",
          [
            "Elemental Weakness",
            "Ritualistic Curse",
            "Magnified Area II",
            "Heightened Curse"
          ]
        ],
        [
          "Enduring Legacy",
          [
            "Dread Banner",
            "Defiance Banner",
            "War Banner",
            "Expanse"
          ]
        ],
        [
          "Holyflame Link",
          [
            "Efficiency II",
            "Fire Mastery",
            "Rapid Casting II"
          ]
        ],
        [
          "War Banner",
          [
            "Daresso's Passion",
            "Expanse",
            "Prolonged Duration II",
            "Subjugation"
          ]
        ],
        [
          "Overwhelming Presence",
          []
        ],
        [
          "Tornado",
          [
            "Overabundance II",
            "Charge Inhibitor",
            "Mobility",
            "Swift Affliction II"
          ]
        ],
        [
          "Frost Bomb",
          [
            "Prolonged Duration II",
            "Cooldown Recovery II"
          ]
        ],
        [
          "Transience",
          []
        ],
        [
          "Kalguuran Standard",
          []
        ]
      ],
      "passives": [
        "Sic 'Em",
        "Bond of the Wolf",
        "Polymathy",
        "Inspiring Leader",
        "Tempered Defences",
        "Leather Bound Gauntlets",
        "Iron Reflexes",
        "Gem Enthusiast",
        "Crystallised Immunities",
        "Sturdy Ally",
        "Captivating Companionship",
        "Emergency Aid",
        "Bond of the Owl",
        "The Howling Primate",
        "Lifelong Friend",
        "Bond of the Ape",
        "Guts and Glory",
        "Combatant",
        "Reprisal",
        "Reverberating Parry",
        "Alchemical Oil",
        "Long Distance Relationship",
        "Unspoken Bond",
        "Shield Expertise",
        "Momentum",
        "Swift Blocking"
      ],
      "ascendancy": [
        "Bannerlord",
        "Lead the Crusade",
        "Esteemed Mentor",
        "Righteous Bastion"
      ],
      "gear": {
        "amulet": [
          "U:Astramentis"
        ],
        "belt": [
          "+287 to Armour",
          "+149 to maximum Life",
          "33% increased Flask Mana Recovery rate",
          "+31% to Cold Resistance",
          "Minions have 19% increased Area of Effect",
          "Minions have 43% increased Immobilisation buildup"
        ],
        "body": [
          "U:The Fallen Formation"
        ],
        "boots": [
          "Immune to Chill",
          "35% increased Movement Speed",
          "94% increased Armour",
          "+125 to maximum Life",
          "+35% to Cold Resistance",
          "13% increased Rarity of Items found"
        ],
        "gloves": [
          "15% increased Rarity of Items found",
          "+140 to maximum Life",
          "+141 to Armour",
          "+44% of Armour also applies to Elemental Damage",
          "92% increased Armour",
          "+13% to Lightning and Chaos Resistances"
        ],
        "helmet": [
          "U:The Hallowed Monarch"
        ],
        "ring": [
          "+120 to maximum Life",
          "+20% to Maximum Quality",
          "Minions have 21% increased Critical Hit Chance",
          "Minions have 16% increased Critical Damage Bonus",
          "Minions deal 30% increased Damage if you've Hit Recently"
        ]
      },
      "tree": {
        "main": [
          59915,
          7741,
          42500,
          59881,
          28556,
          16489,
          48568,
          26786,
          42250,
          16484,
          18923,
          8789,
          63182,
          29930,
          47088,
          24922,
          34201,
          20952,
          28142,
          44684,
          5191,
          17702,
          51048,
          58814,
          55802,
          2847,
          45272,
          42280,
          21205,
          44176,
          57047,
          45278,
          63132,
          54099,
          8493,
          64471,
          28175,
          48026,
          65439,
          6623,
          20842,
          4661,
          20785,
          21762,
          51561,
          62498,
          7716,
          11786,
          29447,
          18157,
          23888,
          29399,
          51446,
          28492,
          364,
          49285,
          34202,
          32976,
          52125,
          54282,
          34813,
          7218,
          60203,
          5332,
          30910,
          59647,
          8791,
          23961,
          32799,
          33255,
          38463,
          30657,
          24786,
          24287,
          34015,
          54984,
          11825,
          27500,
          26432,
          20766,
          32185,
          3665,
          52568,
          48116,
          2582,
          27705,
          48773,
          42226,
          34892,
          12066,
          48734,
          39495,
          27048,
          47375,
          63618,
          31129,
          28475,
          12893,
          65167,
          712,
          44605
        ],
        "asc": [
          3731,
          36189,
          30474,
          52121,
          15395,
          52006,
          19198,
          60095
        ],
        "attr": [
          [
            2582,
            "s"
          ],
          [
            2847,
            "s"
          ],
          [
            7741,
            "s"
          ],
          [
            8493,
            "s"
          ],
          [
            11825,
            "s"
          ],
          [
            16484,
            "s"
          ],
          [
            16489,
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
            26432,
            "s"
          ],
          [
            26786,
            "s"
          ],
          [
            27500,
            "s"
          ],
          [
            27705,
            "s"
          ],
          [
            28175,
            "s"
          ],
          [
            28556,
            "s"
          ],
          [
            30657,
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
            38463,
            "s"
          ],
          [
            42250,
            "s"
          ],
          [
            42500,
            "s"
          ],
          [
            48116,
            "s"
          ],
          [
            48568,
            "s"
          ],
          [
            48773,
            "s"
          ],
          [
            51048,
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
            54099,
            "s"
          ],
          [
            54282,
            "s"
          ],
          [
            54984,
            "s"
          ],
          [
            55802,
            "s"
          ],
          [
            58814,
            "s"
          ],
          [
            59881,
            "s"
          ],
          [
            62498,
            "s"
          ],
          [
            64471,
            "s"
          ]
        ]
      },
      "companion": {
        "weapon": {
          "name": "Duality",
          "unique": true,
          "mods": []
        },
        "helmet": {
          "name": "Crown of Eyes",
          "unique": true,
          "mods": []
        },
        "body": {
          "name": "Irongrasp",
          "unique": true,
          "mods": []
        },
        "gloves": {
          "name": "Massive Mitts",
          "unique": false,
          "mods": [
            "Adds 21 to 32 Cold damage to Attacks",
            "+2 to Level of all Melee Skills"
          ]
        },
        "boots": {
          "name": "Tasalian Greaves",
          "unique": false,
          "mods": [
            "+225 to maximum Life",
            "+34 to Strength",
            "35% increased Movement Speed",
            "Cannot be Frozen"
          ]
        }
      }
    },
    {
      "key": "https://mobalytics.gg/poe-2/builds/ruetoo-whirling-assault-squire-knight#Stage 2",
      "name": "Stage 2",
      "min": 88,
      "max": 94,
      "guessed": true,
      "attrs": {
        "str": 55,
        "dex": 40,
        "int": 60
      },
      "note": "THIS IS MY CURRENT CHARACTER AS OF 12/22This is a work in progress so check back every other day or so. Crafting:Ring. You have to get a minion crit and crit damage base because they are from a the breach tree, if you can get one with a useful suffix it makes things a lot easier.  Strength , int, re",
      "gems": [
        [
          "Engage",
          [
            "Rapid Attacks II",
            "Ancestral Call II",
            "Potent Exposure",
            "Punch Through",
            "Magnified Area II"
          ]
        ],
        [
          "Freezing Mark",
          [
            "Eternal Mark",
            "Charged Mark",
            "Efficiency II",
            "Prolonged Duration II"
          ]
        ],
        [
          "Summon Squire",
          [
            "Whirling Assault",
            "Elemental Armament II",
            "Ancestral Call II",
            "Feeding Frenzy II",
            "Vorana's Siege"
          ]
        ],
        [
          "Enduring Legacy",
          [
            "Dread Banner",
            "Defiance Banner",
            "War Banner",
            "Expanse"
          ]
        ],
        [
          "War Banner",
          [
            "Daresso's Passion",
            "Expanse",
            "Prolonged Duration II",
            "Subjugation"
          ]
        ],
        [
          "Blasphemy",
          [
            "Elemental Weakness",
            "Ritualistic Curse",
            "Magnified Area II",
            "Heightened Curse"
          ]
        ],
        [
          "Holyflame Link",
          [
            "Efficiency II",
            "Fire Mastery",
            "Rapid Casting II"
          ]
        ],
        [
          "Overwhelming Presence",
          [
            "Herbalism II"
          ]
        ],
        [
          "Maraketh Standard",
          [
            "Magnified Area II"
          ]
        ],
        [
          "Tornado",
          [
            "Overabundance II",
            "Charge Inhibitor",
            "Mobility",
            "Swift Affliction II"
          ]
        ],
        [
          "Frost Bomb",
          [
            "Prolonged Duration II",
            "Cooldown Recovery II"
          ]
        ],
        [
          "Kalguuran Standard",
          []
        ],
        [
          "Heart of Ice",
          []
        ]
      ],
      "passives": [
        "Bond of the Wolf",
        "Polymathy",
        "Inspiring Leader",
        "Tempered Defences",
        "Leather Bound Gauntlets",
        "Iron Reflexes",
        "Gem Enthusiast",
        "Crystallised Immunities",
        "Sturdy Ally",
        "Bond of the Owl",
        "Bond of the Mamba",
        "The Howling Primate",
        "Lifelong Friend",
        "Bond of the Ape",
        "Guts and Glory",
        "Combatant",
        "Reprisal",
        "Reverberating Parry",
        "Alchemical Oil",
        "Long Distance Relationship",
        "Unspoken Bond",
        "Shield Expertise",
        "Momentum",
        "Swift Blocking"
      ],
      "ascendancy": [
        "Bannerlord",
        "Lead the Crusade",
        "Esteemed Mentor",
        "Righteous Bastion"
      ],
      "gear": {
        "amulet": [
          "+28 to all Attributes",
          "+152 to maximum Life",
          "+45 to Spirit",
          "19% increased Rarity of Items found",
          "Aura Skills have 15% increased Magnitudes",
          "10% increased Strength"
        ],
        "belt": [
          "U:Mageblood"
        ],
        "body": [
          "U:The Fallen Formation"
        ],
        "boots": [
          "Immune to Chill",
          "35% increased Movement Speed",
          "94% increased Armour",
          "+125 to maximum Life",
          "+35% to Cold Resistance",
          "13% increased Rarity of Items found"
        ],
        "gloves": [
          "+173 to Armour",
          "96% increased Armour",
          "+157 to maximum Life",
          "+41% of Armour also applies to Elemental Damage",
          "+16% to Lightning and Chaos Resistances",
          "+18% to Chaos Resistance"
        ],
        "helmet": [
          "U:The Hallowed Monarch"
        ],
        "ring": [
          "+20% to Maximum Quality",
          "+136 to maximum Life",
          "+16% to all Elemental Resistances",
          "Minions have 71% increased Critical Hit Chance",
          "Minions have 44% increased Critical Damage Bonus",
          "Minions deal 32% increased Damage if you've Hit Recently"
        ]
      },
      "tree": {
        "main": [
          59915,
          7741,
          42500,
          59881,
          28556,
          16489,
          48568,
          26786,
          42250,
          16484,
          18923,
          24922,
          34201,
          20952,
          28142,
          44684,
          5191,
          17702,
          51048,
          58814,
          55802,
          2847,
          45272,
          42280,
          21205,
          44176,
          57047,
          45278,
          63132,
          54099,
          8493,
          64471,
          28175,
          48026,
          65439,
          6623,
          20842,
          4661,
          20785,
          21762,
          51561,
          62498,
          7716,
          11786,
          29447,
          18157,
          23888,
          29399,
          51446,
          28492,
          364,
          49285,
          34202,
          32976,
          52125,
          54282,
          34813,
          7218,
          60203,
          5332,
          30910,
          59647,
          8791,
          49231,
          5049,
          11153,
          23788,
          38463,
          30657,
          24786,
          24287,
          34015,
          54984,
          11825,
          27500,
          26432,
          20766,
          32185,
          3665,
          52568,
          48116,
          63192,
          62096,
          28414,
          47853,
          2582,
          27705,
          48773,
          42226,
          34892,
          12066,
          48734,
          39495,
          27048,
          47375,
          63618,
          31129,
          28475,
          12893,
          65167,
          712,
          44605
        ],
        "asc": [
          3731,
          36189,
          30474,
          52121,
          15395,
          52006,
          19198,
          60095
        ],
        "attr": [
          [
            2582,
            "s"
          ],
          [
            2847,
            "s"
          ],
          [
            7741,
            "s"
          ],
          [
            8493,
            "s"
          ],
          [
            11825,
            "s"
          ],
          [
            16489,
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
            26432,
            "s"
          ],
          [
            26786,
            "s"
          ],
          [
            27500,
            "s"
          ],
          [
            27705,
            "s"
          ],
          [
            28175,
            "s"
          ],
          [
            28556,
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
            42500,
            "s"
          ],
          [
            48116,
            "s"
          ],
          [
            48568,
            "s"
          ],
          [
            48773,
            "s"
          ],
          [
            51048,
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
            54099,
            "s"
          ],
          [
            54984,
            "s"
          ],
          [
            55802,
            "s"
          ],
          [
            58814,
            "s"
          ],
          [
            59881,
            "s"
          ],
          [
            62498,
            "s"
          ],
          [
            64471,
            "s"
          ],
          [
            16484,
            "i"
          ],
          [
            30657,
            "i"
          ],
          [
            38463,
            "i"
          ],
          [
            42250,
            "i"
          ],
          [
            54282,
            "i"
          ]
        ]
      },
      "companion": {
        "weapon": {
          "name": "Sinister Quarterstaff",
          "unique": false,
          "mods": [
            "Adds 1 to 283 Lightning Damage",
            "Adds 72 to 110 Cold Damage",
            "87% increased Elemental Damage with Attacks",
            "26% increased Attack Speed",
            "+5 to Level of all Melee Skills",
            "57% increased Critical Hit Chance"
          ]
        },
        "helmet": {
          "name": "Crown of Eyes",
          "unique": true,
          "mods": []
        },
        "body": {
          "name": "Irongrasp",
          "unique": true,
          "mods": []
        },
        "gloves": {
          "name": "Massive Mitts",
          "unique": false,
          "mods": [
            "+225 to maximum Life",
            "10% increased Area of Effect for Attacks",
            "14% increased Attack Speed",
            "Adds 1 to 48 Lightning damage to Attacks",
            "Adds 16 to 25 Cold damage to Attacks",
            "+2 to Level of all Melee Skills"
          ]
        },
        "boots": {
          "name": "Vaal Greaves",
          "unique": false,
          "mods": [
            "+225 to maximum Life",
            "+34 to Strength",
            "35% increased Movement Speed",
            "Cannot be Frozen",
            "10% increased Armour"
          ]
        }
      }
    },
    {
      "key": "https://mobalytics.gg/poe-2/builds/ruetoo-whirling-assault-squire-knight#Stage 3",
      "name": "Stage 3",
      "min": 95,
      "max": 100,
      "guessed": true,
      "attrs": {
        "str": 80,
        "dex": 50,
        "int": 70
      },
      "note": "f you've reached this point, you will come to the end of your squire journey.   This will probably be the last update to the guide and has mirror tier gear and top notch everything. We are going to break down every piece here.Sceptre:  GET A 2 SOCKET BASE. item level 82 So on your sceptre your craft",
      "gems": [
        [
          "Summon Squire",
          [
            "Whirling Assault",
            "Feeding Frenzy II",
            "Elemental Armament II",
            "Ancestral Call II",
            "Vorana's Siege"
          ]
        ],
        [
          "Enduring Legacy",
          [
            "Defiance Banner",
            "Dread Banner",
            "War Banner",
            "Expanse",
            "Dialla's Desire"
          ]
        ],
        [
          "War Banner",
          [
            "Daresso's Passion",
            "Expanse",
            "Prolonged Duration II",
            "Subjugation"
          ]
        ],
        [
          "Blasphemy",
          [
            "Temporal Chains",
            "Ritualistic Curse",
            "Magnified Area II",
            "Heightened Curse",
            "Slow Potency"
          ]
        ],
        [
          "Engage",
          [
            "Rapid Attacks II",
            "Efficiency II",
            "Rage III",
            "Ancestral Call II",
            "Magnified Area II"
          ]
        ],
        [
          "Holyflame Link",
          [
            "Rapid Casting II",
            "Fire Mastery",
            "Efficiency II"
          ]
        ],
        [
          "Transience",
          [
            "Her Declaration"
          ]
        ],
        [
          "Dread Banner",
          [
            "Expanse",
            "Prolonged Duration II",
            "Refraction II"
          ]
        ],
        [
          "Defiance Banner",
          [
            "Expanse",
            "Prolonged Duration II"
          ]
        ],
        [
          "Karui Standard",
          [
            "Maim",
            "Culling Strike I",
            "Elemental Armament II",
            "Magnified Area II",
            "Cooldown Recovery II"
          ]
        ],
        [
          "Tornado",
          [
            "Overabundance II",
            "Charge Inhibitor",
            "Mobility",
            "Swift Affliction II"
          ]
        ],
        [
          "Freezing Mark",
          [
            "Eternal Mark",
            "Charged Mark",
            "Efficiency II",
            "Prolonged Duration II"
          ]
        ],
        [
          "Overwhelming Presence",
          [
            "Uhtred's Exodus"
          ]
        ]
      ],
      "passives": [
        "Bond of the Wolf",
        "Polymathy",
        "Inspiring Leader",
        "Tempered Defences",
        "Leather Bound Gauntlets",
        "Iron Reflexes",
        "Gem Enthusiast",
        "Momentum",
        "Crystallised Immunities",
        "Sturdy Ally",
        "Emergency Aid",
        "Hunter's Talisman",
        "Lucky Rabbit Foot",
        "Time Manipulation",
        "Feathered Fletching",
        "The Howling Primate",
        "Lifelong Friend",
        "Bond of the Ape",
        "Combatant",
        "Reprisal",
        "Reverberating Parry",
        "Guts and Glory",
        "Long Distance Relationship",
        "Unspoken Bond",
        "Shield Expertise",
        "Swift Blocking"
      ],
      "ascendancy": [
        "Bannerlord",
        "Lead the Crusade",
        "Esteemed Mentor"
      ],
      "gear": {
        "amulet": [
          "+24 to all Attributes",
          "+159 to maximum Life",
          "+46 to Spirit",
          "19% increased Rarity of Items found",
          "10% increased Strength",
          "Aura Skills have 16% increased Magnitudes"
        ],
        "belt": [
          "U:Mageblood"
        ],
        "body": [
          "U:The Fallen Formation"
        ],
        "boots": [
          "+159 to maximum Life",
          "35% increased Movement Speed",
          "18% increased Rarity of Items found",
          "23% increased Movement Speed while Sprinting",
          "Immune to Chill",
          "+17% to Fire and Chaos Resistances"
        ],
        "gloves": [
          "+43% of Armour also applies to Elemental Damage",
          "+190 to Armour",
          "100% increased Armour",
          "+159 to maximum Life",
          "+27% to Chaos Resistance",
          "60% increased effect of Socketed Augment Items"
        ],
        "helmet": [
          "U:The Hallowed Monarch"
        ],
        "ring": [
          "+139 to maximum Life",
          "+16% to all Elemental Resistances",
          "Minions have 52% increased Critical Hit Chance",
          "Minions have 35% increased Critical Damage Bonus",
          "20% to Maximum Quality",
          "Minions deal 25% increased Damage if you've Hit Recently"
        ]
      },
      "tree": {
        "main": [
          59915,
          7741,
          42500,
          59881,
          28556,
          16489,
          48568,
          26786,
          42250,
          16484,
          18923,
          24922,
          34201,
          20952,
          28142,
          44684,
          5191,
          17702,
          51048,
          58814,
          55802,
          2847,
          45272,
          42280,
          21205,
          44176,
          57047,
          45278,
          63132,
          54099,
          8493,
          64471,
          28175,
          48026,
          65439,
          6623,
          20842,
          4661,
          20785,
          21762,
          51561,
          62498,
          7716,
          11786,
          29447,
          18157,
          23888,
          29399,
          51446,
          28492,
          364,
          49285,
          34202,
          32976,
          52125,
          54282,
          11066,
          26663,
          44765,
          34813,
          7218,
          60203,
          5332,
          30910,
          59647,
          8791,
          49231,
          5049,
          11153,
          23788,
          33255,
          38463,
          21111,
          33099,
          28823,
          59303,
          11094,
          34483,
          34898,
          38878,
          11764,
          24240,
          41263,
          29285,
          30657,
          24786,
          24287,
          34015,
          54984,
          48116,
          21112,
          328,
          60764,
          36634,
          2582,
          27705,
          48773,
          42226,
          34892,
          12066,
          48734,
          39495,
          27048,
          47375,
          63618,
          31129,
          28475,
          12893,
          65167,
          712
        ],
        "asc": [
          3731,
          36189,
          30474,
          52121,
          60949,
          15395,
          52006,
          19198
        ],
        "attr": [
          [
            2582,
            "s"
          ],
          [
            2847,
            "s"
          ],
          [
            7741,
            "s"
          ],
          [
            8493,
            "s"
          ],
          [
            16489,
            "s"
          ],
          [
            18923,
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
            26786,
            "s"
          ],
          [
            27705,
            "s"
          ],
          [
            28175,
            "s"
          ],
          [
            28556,
            "s"
          ],
          [
            42500,
            "s"
          ],
          [
            48116,
            "s"
          ],
          [
            48568,
            "s"
          ],
          [
            48773,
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
            54099,
            "s"
          ],
          [
            54984,
            "s"
          ],
          [
            55802,
            "s"
          ],
          [
            59881,
            "s"
          ],
          [
            62498,
            "s"
          ],
          [
            64471,
            "s"
          ],
          [
            16484,
            "i"
          ],
          [
            17702,
            "i"
          ],
          [
            20952,
            "i"
          ],
          [
            30657,
            "i"
          ],
          [
            34015,
            "i"
          ],
          [
            34201,
            "i"
          ],
          [
            38463,
            "i"
          ],
          [
            42250,
            "i"
          ],
          [
            51048,
            "i"
          ],
          [
            54282,
            "i"
          ],
          [
            58814,
            "i"
          ]
        ]
      },
      "companion": {
        "weapon": {
          "name": "Sinister Quarterstaff",
          "unique": false,
          "mods": [
            "Adds 1 to 202 Lightning Damage",
            "+23% to Critical Damage Bonus",
            "Adds 88 to 133 Fire Damage",
            "Adds 72 to 110 Cold Damage",
            "26% increased Attack Speed",
            "+5 to Level of all Melee Skills",
            "57% increased Critical Hit Chance"
          ]
        },
        "helmet": {
          "name": "Crown of Eyes",
          "unique": true,
          "mods": []
        },
        "body": {
          "name": "Irongrasp",
          "unique": true,
          "mods": []
        },
        "gloves": {
          "name": "Massive Mitts",
          "unique": false,
          "mods": [
            "10% increased Area of Effect for Attacks",
            "Adds 25 to 37 Fire damage to Attacks",
            "Adds 1 to 60 Lightning damage to Attacks",
            "Adds 21 to 32 Cold damage to Attacks",
            "28% increased Critical Hit Chance",
            "+2 to Level of all Melee Skills"
          ]
        },
        "boots": {
          "name": "Vaal Greaves",
          "unique": false,
          "mods": [
            "+24% to Chaos Resistance",
            "+225 to maximum Life",
            "+34 to Strength",
            "35% increased Movement Speed",
            "45% increased Armour",
            "Immune to Chill"
          ]
        }
      }
    }
  ],
  "presetId": "squire-knight",
  "presetLabel": "Squire Knight (Ruetoo)"
};
