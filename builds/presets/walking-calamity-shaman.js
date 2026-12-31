// Walking Calamity Shaman, from Cptn Garbage's Maxroll guide (updated 2026-12-11, planner q8jx000i, read 2026-12-31).
// Skills, gear and passive order are the guide's. Levels where the guide gives none: Acts 3 to 6 split at its first refund, and Lineage supports.
module.exports = {
 "id": "preset-walking-calamity-shaman",
 "label": "P",
 "accent": "#c9a0ff",
 "className": "Druid",
 "ascendancy": "Shaman",
 "title": "Walking Calamity Shaman",
 "author": "Cptn Garbage (Maxroll)",
 "url": "https://maxroll.gg/poe2/build-guides/walking-calamity-shaman-build-guide",
 "urls": [
  "https://maxroll.gg/poe2/build-guides/walking-calamity-shaman-build-guide"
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
 "uniques": [
  "Cloak of Flame",
  "Goregirdle",
  "Surefooted Sigil",
  "Defiance of Destiny",
  "Polcirkeln",
  "Heart of the Well",
  "Lavianga's Spirits",
  "Headhunter",
  "Mageblood"
 ],
 "uniqueSlots": {
  "Cloak of Flame": "Body armour",
  "Goregirdle": "Belt",
  "Surefooted Sigil": "Amulet",
  "Defiance of Destiny": "Amulet",
  "Polcirkeln": "Ring",
  "Heart of the Well": "Jewel",
  "Lavianga's Spirits": "Mana flask",
  "Headhunter": "Belt",
  "Mageblood": "Belt"
 },
 "vendor": [],
 "quests": [],
 "tips": [
  "The guide keeps 3 buffs going, renewed about every 30 seconds. Walking Calamity and Savage Fury are the two that matter most.",
  "Upgrade the Talisman about every 10 levels. It is most of your damage.",
  "Cloak of Flame, Goregirdle and Avatar of Evolution work together: 65% of physical hits become elemental, which your armour and Reactive Growth then cut.",
  "Never wear a rare body armour with Goregirdle.",
  "Headhunter and Mageblood are optional and very expensive. Keep Goregirdle for hard bosses.",
  "Attribute nodes are marked Strength. Switch some to Dexterity or Intelligence when a gem or item needs it.",
  "Skip Lord of the Wilds: the guide says it leaves you with less usable Spirit."
 ],
 "phases": [
  {
   "name": "Act 1",
   "min": 1,
   "max": 15,
   "attrs": {
    "str": 20,
    "dex": 10,
    "int": 10
   },
   "note": "Bear form from the start. Maul until 30 Rage, then Furious Slam. Volcano and Frost Bomb are optional helpers for bosses. A new Talisman about every 10 levels matters more than anything else.",
   "gems": [
    [
     "Maul",
     [
      "Rapid Attacks I",
      "Concentrated Area"
     ]
    ],
    [
     "Furious Slam",
     [
      "Fist of War I",
      "Magnified Area I"
     ]
    ],
    [
     "Shockwave Totem",
     [
      "Urgent Totems I",
      "Overabundance I"
     ]
    ],
    [
     "Pounce",
     []
    ],
    [
     "Frost Bomb",
     []
    ],
    [
     "Herald of Ash",
     []
    ],
    [
     "Fury of the Mountain",
     [
      "Upheaval",
      "Elemental Armament I"
     ]
    ],
    [
     "Volcano",
     []
    ]
   ],
   "passives": [
    "Relentless Vindicator",
    "Radial Force",
    "Bolstering Presence",
    "Cruel Fate",
    "Viciousness"
   ],
   "ascendancy": [],
   "gear": {
    "body": [
     "+70 to maximum Life",
     "+20% to Cold Resistance",
     "+10% to Lightning Resistance",
     "60% increased Armour"
    ],
    "helmet": [
     "50% increased Armour",
     "+20 to Strength",
     "+16% to Cold Resistance"
    ],
    "gloves": [
     "9% increased Attack Speed",
     "Adds 8 to 12 Physical Damage to Attacks"
    ],
    "boots": [
     "20% increased Movement Speed",
     "+70 to maximum Life"
    ],
    "belt": [
     "+84 to maximum Life",
     "+15% to Lightning Resistance",
     "+20% to Fire Resistance"
    ],
    "amulet": [
     "+1 to Level of all Melee Skills",
     "+17 to Intelligence",
     "+5% to all Elemental Resistances"
    ],
    "weapon": [
     "Adds 35 to 50 Physical Damage",
     "Adds 2 to 26 Lightning Damage",
     "13% increased Attack Speed"
    ],
    "ring": [
     "Adds 1 to 32 Lightning Damage to Attacks",
     "Adds 7 to 13 Physical Damage to Attacks",
     "+66 to maximum Life"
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
     12462,
     50558,
     39540,
     18465,
     32194,
     36478,
     48714,
     65193
    ],
    "asc": [],
    "attr": [
     [
      32194,
      "s"
     ]
    ]
   }
  },
  {
   "name": "Act 2",
   "min": 16,
   "max": 22,
   "attrs": {
    "str": 40,
    "dex": 10,
    "int": 5
   },
   "note": "Ferocious Roar joins: it makes Rage. First trial: Reactive Growth. Resistances first, then life, and the highest armour body you can find.",
   "gems": [
    [
     "Maul",
     [
      "Rapid Attacks I",
      "Armour Break"
     ]
    ],
    [
     "Furious Slam",
     [
      "Fist of War II",
      "Magnified Area I",
      "Aftershock I"
     ]
    ],
    [
     "Ferocious Roar",
     [
      "Infernal Cry",
      "Raging Cry"
     ]
    ],
    [
     "Shockwave Totem",
     [
      "Urgent Totems I",
      "Overabundance I"
     ]
    ],
    [
     "Pounce",
     []
    ],
    [
     "Frost Bomb",
     []
    ],
    [
     "Herald of Ash",
     [
      "Magnified Area I"
     ]
    ],
    [
     "Fury of the Mountain",
     [
      "Upheaval",
      "Elemental Armament I"
     ]
    ]
   ],
   "passives": [
    "Relentless Vindicator",
    "Radial Force",
    "Bolstering Presence",
    "Cruel Fate",
    "Viciousness",
    "Personal Touch",
    "Bestial Rage"
   ],
   "ascendancy": [
    "Reactive Growth"
   ],
   "gear": {
    "body": [
     "+70 to maximum Life",
     "+20% to Cold Resistance",
     "+10% to Lightning Resistance",
     "60% increased Armour"
    ],
    "helmet": [
     "50% increased Armour",
     "+20 to Strength",
     "+16% to Cold Resistance"
    ],
    "gloves": [
     "9% increased Attack Speed",
     "Adds 8 to 12 Physical Damage to Attacks"
    ],
    "boots": [
     "20% increased Movement Speed",
     "+70 to maximum Life"
    ],
    "belt": [
     "+84 to maximum Life",
     "+15% to Lightning Resistance",
     "+20% to Fire Resistance"
    ],
    "amulet": [
     "+1 to Level of all Melee Skills",
     "+17 to Intelligence",
     "+5% to all Elemental Resistances"
    ],
    "weapon": [
     "Adds 35 to 50 Physical Damage",
     "Adds 2 to 26 Lightning Damage",
     "13% increased Attack Speed"
    ],
    "ring": [
     "Adds 1 to 32 Lightning Damage to Attacks",
     "Adds 7 to 13 Physical Damage to Attacks",
     "+66 to maximum Life"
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
     12462,
     50558,
     39540,
     18465,
     32194,
     36478,
     48714,
     65193,
     43014,
     34308,
     28002,
     49938,
     18822,
     47790,
     17625,
     10873,
     55933
    ],
    "asc": [
     61722,
     58646
    ],
    "attr": [
     [
      32194,
      "s"
     ],
     [
      28002,
      "s"
     ],
     [
      49938,
      "s"
     ],
     [
      55933,
      "s"
     ]
    ]
   }
  },
  {
   "name": "Acts 3 to 4",
   "min": 23,
   "max": 45,
   "attrs": {
    "str": 50,
    "dex": 15,
    "int": 15
   },
   "note": "Rampage from here, and Walking Calamity as soon as the gem unlocks. Second trial: Sacred Flow, which needs some charm slots left empty. The guide says Turning of the Seasons also works and can be changed later.",
   "gems": [
    [
     "Rampage",
     [
      "Momentum",
      "Burgeon I",
      "Stomping Ground"
     ]
    ],
    [
     "Walking Calamity",
     [
      "Prolonged Duration II",
      "Elemental Armament II",
      "Close Combat I"
     ]
    ],
    [
     "Maul",
     [
      "Rapid Attacks I",
      "Armour Break"
     ]
    ],
    [
     "Furious Slam",
     [
      "Fist of War II",
      "Magnified Area I",
      "Aftershock I"
     ]
    ],
    [
     "Fury of the Mountain",
     [
      "Upheaval",
      "Elemental Penetration"
     ]
    ],
    [
     "Ferocious Roar",
     [
      "Echoing Cry",
      "Raging Cry",
      "Enraged Warcry II"
     ]
    ],
    [
     "Savage Fury",
     []
    ],
    [
     "Charge Regulation",
     []
    ],
    [
     "Herald of Ash",
     [
      "Magnified Area I"
     ]
    ]
   ],
   "passives": [
    "Relentless Vindicator",
    "Radial Force",
    "Bolstering Presence",
    "Cruel Fate",
    "Viciousness",
    "Personal Touch",
    "Bestial Rage",
    "Sharpened Claw",
    "Swift Claw",
    "Battle Fever",
    "Primal Rage",
    "Groundbreaking",
    "Behemoth"
   ],
   "ascendancy": [
    "Reactive Growth",
    "Sacred Flow"
   ],
   "gear": {
    "body": [
     "+70 to maximum Life",
     "+20% to Cold Resistance",
     "+10% to Lightning Resistance",
     "60% increased Armour"
    ],
    "helmet": [
     "50% increased Armour",
     "+20 to Strength",
     "+16% to Cold Resistance"
    ],
    "gloves": [
     "9% increased Attack Speed",
     "Adds 8 to 12 Physical Damage to Attacks"
    ],
    "boots": [
     "20% increased Movement Speed",
     "+70 to maximum Life"
    ],
    "belt": [
     "+84 to maximum Life",
     "+15% to Lightning Resistance",
     "+20% to Fire Resistance"
    ],
    "amulet": [
     "+1 to Level of all Melee Skills",
     "+17 to Intelligence",
     "+5% to all Elemental Resistances"
    ],
    "weapon": [
     "Adds 35 to 50 Physical Damage",
     "Adds 2 to 26 Lightning Damage",
     "13% increased Attack Speed"
    ],
    "ring": [
     "Adds 1 to 32 Lightning Damage to Attacks",
     "Adds 7 to 13 Physical Damage to Attacks",
     "+66 to maximum Life"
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
     12462,
     50558,
     39540,
     18465,
     32194,
     36478,
     48714,
     65193,
     43014,
     34308,
     28002,
     49938,
     18822,
     47790,
     17625,
     10873,
     55933,
     22558,
     51052,
     22616,
     14654,
     6222,
     57608,
     61703,
     9037,
     32353,
     58295,
     47263,
     60064,
     3027,
     54228,
     64240,
     60068,
     55925,
     37290,
     28892,
     38345,
     50444,
     40539,
     56959,
     10100,
     23307,
     59945,
     64807,
     46674,
     35921,
     5642,
     4527,
     52298
    ],
    "asc": [
     61722,
     58646,
     1855,
     16204
    ],
    "attr": [
     [
      32194,
      "s"
     ],
     [
      28002,
      "s"
     ],
     [
      49938,
      "s"
     ],
     [
      55933,
      "s"
     ],
     [
      22558,
      "s"
     ],
     [
      51052,
      "s"
     ],
     [
      22616,
      "s"
     ],
     [
      14654,
      "s"
     ],
     [
      58295,
      "s"
     ],
     [
      47263,
      "s"
     ],
     [
      10100,
      "s"
     ],
     [
      23307,
      "s"
     ],
     [
      59945,
      "s"
     ],
     [
      4527,
      "s"
     ],
     [
      52298,
      "s"
     ]
    ]
   }
  },
  {
   "name": "Acts 5 to 6",
   "min": 46,
   "max": 64,
   "attrs": {
    "str": 50,
    "dex": 15,
    "int": 15
   },
   "note": "Refund the Rage nodes near the start, as the guide does, and build toward warcries and duration. The two weapon sets take different passives. Set 1: Roaring Cries and Guttural Roar, for Ferocious Roar. Set 2: Protraction and Tides of Change, for Walking Calamity.",
   "gems": [
    [
     "Rampage",
     [
      "Momentum",
      "Burgeon I",
      "Stomping Ground"
     ]
    ],
    [
     "Walking Calamity",
     [
      "Prolonged Duration II",
      "Elemental Armament II",
      "Close Combat I"
     ]
    ],
    [
     "Maul",
     [
      "Rapid Attacks I",
      "Armour Break"
     ]
    ],
    [
     "Furious Slam",
     [
      "Fist of War II",
      "Magnified Area I",
      "Aftershock I"
     ]
    ],
    [
     "Fury of the Mountain",
     [
      "Upheaval",
      "Elemental Penetration"
     ]
    ],
    [
     "Ferocious Roar",
     [
      "Echoing Cry",
      "Raging Cry",
      "Enraged Warcry II"
     ]
    ],
    [
     "Savage Fury",
     []
    ],
    [
     "Charge Regulation",
     []
    ],
    [
     "Herald of Ash",
     [
      "Magnified Area I"
     ]
    ]
   ],
   "passives": [
    "Relentless Vindicator",
    "Radial Force",
    "Cruel Fate",
    "Viciousness",
    "Sharpened Claw",
    "Swift Claw",
    "Battle Fever",
    "Primal Rage",
    "Groundbreaking",
    "Behemoth",
    "Clawed Hammer",
    "Roaring Cries",
    "Protraction",
    "Craving Slaughter",
    "Blood Rush",
    "Guttural Roar",
    "Tides of Change",
    "Piercing Claw"
   ],
   "ascendancy": [
    "Reactive Growth",
    "Sacred Flow"
   ],
   "gear": {
    "body": [
     "+70 to maximum Life",
     "+20% to Cold Resistance",
     "+10% to Lightning Resistance",
     "60% increased Armour"
    ],
    "helmet": [
     "50% increased Armour",
     "+20 to Strength",
     "+16% to Cold Resistance"
    ],
    "gloves": [
     "9% increased Attack Speed",
     "Adds 8 to 12 Physical Damage to Attacks"
    ],
    "boots": [
     "20% increased Movement Speed",
     "+70 to maximum Life"
    ],
    "belt": [
     "+84 to maximum Life",
     "+15% to Lightning Resistance",
     "+20% to Fire Resistance"
    ],
    "amulet": [
     "+1 to Level of all Melee Skills",
     "+17 to Intelligence",
     "+5% to all Elemental Resistances"
    ],
    "weapon": [
     "Adds 35 to 50 Physical Damage",
     "Adds 2 to 26 Lightning Damage",
     "13% increased Attack Speed"
    ],
    "ring": [
     "Adds 1 to 32 Lightning Damage to Attacks",
     "Adds 7 to 13 Physical Damage to Attacks",
     "+66 to maximum Life"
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
     39540,
     18465,
     32194,
     36478,
     48714,
     65193,
     55933,
     22558,
     51052,
     22616,
     14654,
     6222,
     57608,
     61703,
     9037,
     32353,
     58295,
     47263,
     60064,
     3027,
     54228,
     64240,
     60068,
     55925,
     37290,
     28892,
     38345,
     50444,
     40539,
     56959,
     10100,
     23307,
     59945,
     64807,
     46674,
     35921,
     5642,
     4527,
     52298,
     53308,
     17138,
     51903,
     55058,
     3980,
     1466,
     18448,
     30141,
     20874,
     1200,
     59785,
     27296,
     3949,
     39598,
     28613,
     31805,
     44461,
     54998,
     28982,
     41768,
     46399,
     50820,
     65472,
     9323,
     17468,
     53405,
     26798,
     9638,
     39083,
     48305,
     37629,
     38707,
     28564,
     40328,
     29762,
     31419,
     35787,
     42813,
     17260
    ],
    "asc": [
     61722,
     58646,
     1855,
     16204
    ],
    "attr": [
     [
      32194,
      "s"
     ],
     [
      55933,
      "s"
     ],
     [
      22558,
      "s"
     ],
     [
      51052,
      "s"
     ],
     [
      22616,
      "s"
     ],
     [
      14654,
      "s"
     ],
     [
      58295,
      "s"
     ],
     [
      47263,
      "s"
     ],
     [
      10100,
      "s"
     ],
     [
      23307,
      "s"
     ],
     [
      59945,
      "s"
     ],
     [
      4527,
      "s"
     ],
     [
      52298,
      "s"
     ],
     [
      18448,
      "s"
     ],
     [
      30141,
      "s"
     ],
     [
      20874,
      "s"
     ],
     [
      1200,
      "s"
     ],
     [
      59785,
      "s"
     ],
     [
      27296,
      "s"
     ],
     [
      28982,
      "s"
     ],
     [
      41768,
      "s"
     ],
     [
      17468,
      "s"
     ],
     [
      53405,
      "s"
     ],
     [
      48305,
      "s"
     ],
     [
      37629,
      "s"
     ],
     [
      38707,
      "s"
     ]
    ]
   }
  },
  {
   "name": "Mapping",
   "min": 65,
   "max": 89,
   "attrs": {
    "str": 55,
    "dex": 20,
    "int": 30
   },
   "note": "Ferocious Roar for Rage, then Walking Calamity, and walk: meteors fall around you for 20 seconds or more. Use the highest armour body until you can buy Cloak of Flame, then wear it with Goregirdle. The two weapon sets take different passives. Set 1: Roaring Cries and Guttural Roar, for Ferocious Roar. Set 2: Protraction and Tides of Change, for Walking Calamity.",
   "gems": [
    [
     "Rampage",
     [
      "Momentum",
      "Burgeon II",
      "Close Combat II",
      "Stomping Ground",
      "Aftershock II"
     ]
    ],
    [
     "Walking Calamity",
     [
      "Prolonged Duration II",
      "Elemental Armament II",
      "Close Combat II",
      "Magnified Area II",
      "Elemental Penetration"
     ]
    ],
    [
     "Maul",
     [
      "Rapid Attacks II",
      "Armour Break III",
      "Armour Demolisher II",
      "Close Combat II"
     ]
    ],
    [
     "Ferocious Roar",
     [
      "Echoing Cry",
      "Raging Cry",
      "Enraged Warcry II"
     ]
    ],
    [
     "Herald of Ice",
     [
      "Magnified Area II",
      "Elemental Armament II",
      "Elemental Penetration"
     ]
    ],
    [
     "Savage Fury",
     [
      "Prolonged Duration II"
     ]
    ],
    [
     "Charge Regulation",
     [
      "Vitality II",
      "Precision I"
     ]
    ],
    [
     "Lunar Assault",
     [
      "Bhatair's Vengeance",
      "Ancestral Call II",
      "Freeze",
      "Elemental Armament II"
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
      "Fire Mastery"
     ]
    ]
   ],
   "passives": [
    "Relentless Vindicator",
    "Radial Force",
    "Cruel Fate",
    "Viciousness",
    "Sharpened Claw",
    "Swift Claw",
    "Battle Fever",
    "Primal Rage",
    "Groundbreaking",
    "Behemoth",
    "Clawed Hammer",
    "Roaring Cries",
    "Protraction",
    "Craving Slaughter",
    "Blood Rush",
    "Guttural Roar",
    "Tides of Change",
    "Piercing Claw",
    "Vengeful Fury",
    "Overheating Blow",
    "One With Flame",
    "Fulmination",
    "Molten Being",
    "Self Immolation",
    "Molten Carapace",
    "Nimble Strength",
    "Unyielding"
   ],
   "ascendancy": [
    "Reactive Growth",
    "Sacred Flow",
    "Avatar of Evolution",
    "Wisdom of the Maji"
   ],
   "gear": {
    "body": [
     "U:Cloak of Flame"
    ],
    "helmet": [
     "+202 to Armour",
     "86% increased Armour",
     "+30% of Armour also applies to Elemental Damage",
     "+27% of Armour also applies to Chaos Damage"
    ],
    "gloves": [
     "+34% of Armour also applies to Elemental Damage",
     "+165 to Armour",
     "83% increased Armour",
     "Leeches 8.9% of Physical Damage as Mana",
     "+90 to maximum Life"
    ],
    "boots": [
     "30% increased Movement Speed",
     "+114 to maximum Life",
     "+137 to Armour",
     "+43% of Armour also applies to Elemental Damage"
    ],
    "belt": [
     "U:Goregirdle"
    ],
    "amulet": [
     "U:Surefooted Sigil"
    ],
    "weapon": [
     "Adds 124 to 189 Cold Damage",
     "159% increased Physical Damage",
     "Adds 44 to 56 Physical Damage",
     "+3 to Level of all Melee Skills"
    ],
    "ring": [
     "+13% to all Elemental Resistances",
     "Adds 14 to 20 Physical Damage to Attacks",
     "Adds 2 to 46 Lightning Damage to Attacks",
     "+78 to maximum Life"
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
     39540,
     18465,
     32194,
     36478,
     48714,
     65193,
     55933,
     22558,
     51052,
     22616,
     14654,
     6222,
     57608,
     61703,
     9037,
     32353,
     58295,
     47263,
     60064,
     3027,
     54228,
     64240,
     60068,
     55925,
     37290,
     28892,
     38345,
     50444,
     40539,
     56959,
     10100,
     23307,
     59945,
     64807,
     46674,
     35921,
     5642,
     4527,
     52298,
     53308,
     17138,
     51903,
     55058,
     3980,
     1466,
     18448,
     30141,
     20874,
     1200,
     59785,
     27296,
     3949,
     39598,
     28613,
     31805,
     44461,
     54998,
     28982,
     41768,
     46399,
     50820,
     65472,
     9323,
     17468,
     53405,
     26798,
     9638,
     39083,
     48305,
     37629,
     38707,
     28564,
     40328,
     29762,
     31419,
     35787,
     42813,
     17260,
     27860,
     53822,
     11656,
     9106,
     54937,
     11275,
     13893,
     42390,
     11433,
     44753,
     24630,
     32845,
     31746,
     41012,
     11392,
     17885,
     23630,
     19794,
     51868,
     16878,
     16845,
     22975,
     5800,
     43149,
     40292,
     27439,
     8600,
     26568,
     51732,
     35863,
     10774,
     64870,
     34090
    ],
    "asc": [
     61722,
     58646,
     1855,
     16204,
     46654,
     61983,
     33824,
     42253
    ],
    "attr": [
     [
      32194,
      "s"
     ],
     [
      55933,
      "s"
     ],
     [
      22558,
      "s"
     ],
     [
      51052,
      "s"
     ],
     [
      22616,
      "s"
     ],
     [
      14654,
      "s"
     ],
     [
      58295,
      "s"
     ],
     [
      47263,
      "s"
     ],
     [
      10100,
      "s"
     ],
     [
      23307,
      "s"
     ],
     [
      59945,
      "s"
     ],
     [
      4527,
      "s"
     ],
     [
      52298,
      "s"
     ],
     [
      18448,
      "s"
     ],
     [
      30141,
      "s"
     ],
     [
      20874,
      "s"
     ],
     [
      1200,
      "s"
     ],
     [
      59785,
      "s"
     ],
     [
      27296,
      "s"
     ],
     [
      28982,
      "s"
     ],
     [
      41768,
      "s"
     ],
     [
      17468,
      "s"
     ],
     [
      53405,
      "s"
     ],
     [
      48305,
      "s"
     ],
     [
      37629,
      "s"
     ],
     [
      38707,
      "s"
     ],
     [
      16845,
      "s"
     ],
     [
      22975,
      "s"
     ],
     [
      27439,
      "s"
     ],
     [
      8600,
      "s"
     ]
    ]
   }
  },
  {
   "name": "Endgame",
   "min": 90,
   "max": 95,
   "attrs": {
    "str": 55,
    "dex": 20,
    "int": 25
   },
   "note": "Same buttons, better gear. Helmet, gloves and boots want high armour and \"Armour also applies to Elemental Damage\", plus the chaos version on the helmet. Gems with 5 links and 20% quality. Look for a Cloak of Flame corrupted above 50%.",
   "gems": [
    [
     "Rampage",
     [
      "Momentum",
      "Burgeon II",
      "Close Combat II",
      "Stomping Ground",
      "Aftershock II"
     ]
    ],
    [
     "Walking Calamity",
     [
      "Prolonged Duration II",
      "Elemental Armament II",
      "Magnified Area II",
      "Close Combat II",
      "Elemental Penetration"
     ]
    ],
    [
     "Maul",
     [
      "Rapid Attacks II",
      "Armour Break III",
      "Armour Demolisher II",
      "Close Combat II"
     ]
    ],
    [
     "Ferocious Roar",
     [
      "Echoing Cry",
      "Raging Cry",
      "Enraged Warcry II",
      "Magnified Area II"
     ]
    ],
    [
     "Herald of Ice",
     [
      "Magnified Area II",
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
     "Charge Regulation",
     [
      "Vitality II",
      "Precision I"
     ]
    ],
    [
     "Lunar Assault",
     [
      "Bhatair's Vengeance",
      "Ancestral Call II",
      "Freeze",
      "Elemental Armament II"
     ]
    ],
    [
     "Scavenged Plating",
     [
      "Prolonged Duration II"
     ]
    ]
   ],
   "passives": [
    "Relentless Vindicator",
    "Radial Force",
    "Cruel Fate",
    "Viciousness",
    "Sharpened Claw",
    "Swift Claw",
    "Battle Fever",
    "Primal Rage",
    "Groundbreaking",
    "Behemoth",
    "Clawed Hammer",
    "Roaring Cries",
    "Protraction",
    "Craving Slaughter",
    "Blood Rush",
    "Guttural Roar",
    "Tides of Change",
    "Piercing Claw",
    "Vengeful Fury",
    "Overheating Blow",
    "One With Flame",
    "Fulmination",
    "Molten Being",
    "Self Immolation",
    "Molten Carapace",
    "Nimble Strength",
    "Unyielding",
    "Heatproof",
    "Honourless",
    "Prism Guard"
   ],
   "ascendancy": [
    "Reactive Growth",
    "Sacred Flow",
    "Avatar of Evolution",
    "Wisdom of the Maji"
   ],
   "gear": {
    "body": [
     "U:Cloak of Flame"
    ],
    "helmet": [
     "+40% of Armour also applies to Elemental Damage",
     "88% increased Armour",
     "+42% to Cold Resistance",
     "+40% to Lightning Resistance",
     "+174 to maximum Life",
     "+202 to Armour",
     "+27% of Armour also applies to Chaos Damage"
    ],
    "gloves": [
     "+43% of Armour also applies to Elemental Damage",
     "+42% to Cold Resistance",
     "+45% to Lightning Resistance",
     "+149 to maximum Life",
     "+160 to Armour",
     "100% increased Armour"
    ],
    "boots": [
     "30% increased Movement Speed",
     "+43% of Armour also applies to Elemental Damage",
     "+138 to maximum Life",
     "+45% to Cold Resistance",
     "+45% to Lightning Resistance",
     "100% increased Armour"
    ],
    "belt": [
     "U:Goregirdle"
    ],
    "amulet": [
     "U:Defiance of Destiny"
    ],
    "weapon": [
     "179% increased Physical Damage",
     "Adds 55 to 94 Physical Damage",
     "+5 to Level of all Melee Skills",
     "Adds 124 to 189 Cold Damage",
     "21% increased Attack Speed"
    ],
    "ring": [
     "+119 to maximum Life",
     "+40% to Fire Resistance",
     "+38% to Cold Resistance",
     "Adds 24 to 41 Physical Damage to Attacks",
     "Adds 31 to 48 Cold Damage to Attacks",
     "+16% to all Elemental Resistances"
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
     39540,
     18465,
     32194,
     36478,
     48714,
     65193,
     55933,
     22558,
     51052,
     22616,
     14654,
     6222,
     57608,
     61703,
     9037,
     32353,
     58295,
     47263,
     60064,
     3027,
     54228,
     64240,
     60068,
     55925,
     37290,
     28892,
     38345,
     50444,
     40539,
     56959,
     10100,
     23307,
     59945,
     64807,
     46674,
     35921,
     5642,
     4527,
     52298,
     53308,
     17138,
     51903,
     55058,
     3980,
     1466,
     18448,
     30141,
     20874,
     1200,
     59785,
     27296,
     3949,
     39598,
     28613,
     31805,
     44461,
     54998,
     28982,
     41768,
     46399,
     50820,
     65472,
     9323,
     17468,
     53405,
     26798,
     9638,
     39083,
     48305,
     37629,
     38707,
     28564,
     40328,
     29762,
     31419,
     35787,
     42813,
     17260,
     27860,
     53822,
     11656,
     9106,
     54937,
     11275,
     13893,
     42390,
     11433,
     44753,
     24630,
     32845,
     31746,
     41012,
     11392,
     17885,
     23630,
     19794,
     51868,
     16878,
     16845,
     22975,
     5800,
     43149,
     40292,
     27439,
     8600,
     26568,
     51732,
     35863,
     10774,
     64870,
     34090,
     14655,
     372,
     63790,
     48014,
     40415,
     62313,
     55931,
     62034
    ],
    "asc": [
     61722,
     58646,
     1855,
     16204,
     46654,
     61983,
     33824,
     42253
    ],
    "attr": [
     [
      32194,
      "s"
     ],
     [
      55933,
      "s"
     ],
     [
      22558,
      "s"
     ],
     [
      51052,
      "s"
     ],
     [
      22616,
      "s"
     ],
     [
      14654,
      "s"
     ],
     [
      58295,
      "s"
     ],
     [
      47263,
      "s"
     ],
     [
      10100,
      "s"
     ],
     [
      23307,
      "s"
     ],
     [
      59945,
      "s"
     ],
     [
      4527,
      "s"
     ],
     [
      52298,
      "s"
     ],
     [
      18448,
      "s"
     ],
     [
      30141,
      "s"
     ],
     [
      20874,
      "s"
     ],
     [
      1200,
      "s"
     ],
     [
      59785,
      "s"
     ],
     [
      27296,
      "s"
     ],
     [
      28982,
      "s"
     ],
     [
      41768,
      "s"
     ],
     [
      17468,
      "s"
     ],
     [
      53405,
      "s"
     ],
     [
      48305,
      "s"
     ],
     [
      37629,
      "s"
     ],
     [
      38707,
      "s"
     ],
     [
      16845,
      "s"
     ],
     [
      22975,
      "s"
     ],
     [
      27439,
      "s"
     ],
     [
      8600,
      "s"
     ]
    ]
   }
  },
  {
   "name": "Lineage supports",
   "min": 96,
   "max": 100,
   "attrs": {
    "str": 65,
    "dex": 30,
    "int": 30
   },
   "note": "The guide's last setup: Rigwald's Ferocity on Walking Calamity and Her Declaration on Charge Regulation. Both are expensive and the guide gives no level, so stay on Endgame until you own them.",
   "gems": [
    [
     "Rampage",
     [
      "Momentum",
      "Burgeon II",
      "Close Combat II",
      "Stomping Ground",
      "Aftershock II"
     ]
    ],
    [
     "Walking Calamity",
     [
      "Prolonged Duration II",
      "Elemental Armament II",
      "Rigwald's Ferocity",
      "Magnified Area II",
      "Elemental Penetration"
     ]
    ],
    [
     "Furious Slam",
     [
      "Fist of War II",
      "Aftershock II",
      "Close Combat II",
      "Rapid Attacks II"
     ]
    ],
    [
     "Maul",
     [
      "Rapid Attacks II",
      "Armour Break III",
      "Armour Demolisher II",
      "Close Combat II"
     ]
    ],
    [
     "Ferocious Roar",
     [
      "Echoing Cry",
      "Raging Cry",
      "Enraged Warcry II",
      "Magnified Area II",
      "Cooldown Recovery II"
     ]
    ],
    [
     "Herald of Ice",
     [
      "Magnified Area II",
      "Elemental Armament II",
      "Elemental Penetration",
      "Close Combat II",
      "Cold Mastery"
     ]
    ],
    [
     "Savage Fury",
     [
      "Prolonged Duration II"
     ]
    ],
    [
     "Charge Regulation",
     [
      "Her Declaration",
      "Vitality II",
      "Precision I"
     ]
    ],
    [
     "Lunar Assault",
     [
      "Bhatair's Vengeance",
      "Ancestral Call II",
      "Rapid Attacks II",
      "Rage III"
     ]
    ],
    [
     "Herald of Ash",
     [
      "Magnified Area II",
      "Fire Mastery"
     ]
    ]
   ],
   "passives": [
    "Relentless Vindicator",
    "Radial Force",
    "Cruel Fate",
    "Viciousness",
    "Sharpened Claw",
    "Swift Claw",
    "Battle Fever",
    "Primal Rage",
    "Groundbreaking",
    "Behemoth",
    "Clawed Hammer",
    "Roaring Cries",
    "Protraction",
    "Craving Slaughter",
    "Blood Rush",
    "Guttural Roar",
    "Tides of Change",
    "Piercing Claw",
    "Vengeful Fury",
    "Overheating Blow",
    "One With Flame",
    "Fulmination",
    "Molten Being",
    "Self Immolation",
    "Molten Carapace",
    "Nimble Strength",
    "Unyielding",
    "Heatproof",
    "Honourless",
    "Prism Guard"
   ],
   "ascendancy": [
    "Reactive Growth",
    "Sacred Flow",
    "Avatar of Evolution",
    "Wisdom of the Maji"
   ],
   "gear": {
    "body": [
     "U:Cloak of Flame"
    ],
    "helmet": [
     "+40% of Armour also applies to Elemental Damage",
     "88% increased Armour",
     "+42% to Cold Resistance",
     "+40% to Lightning Resistance",
     "+174 to maximum Life",
     "+202 to Armour",
     "+27% of Armour also applies to Chaos Damage"
    ],
    "gloves": [
     "+43% of Armour also applies to Elemental Damage",
     "+42% to Cold Resistance",
     "+45% to Lightning Resistance",
     "+149 to maximum Life",
     "+160 to Armour",
     "100% increased Armour"
    ],
    "boots": [
     "30% increased Movement Speed",
     "+43% of Armour also applies to Elemental Damage",
     "+138 to maximum Life",
     "+45% to Cold Resistance",
     "+45% to Lightning Resistance",
     "100% increased Armour"
    ],
    "belt": [
     "U:Goregirdle"
    ],
    "amulet": [
     "U:Defiance of Destiny"
    ],
    "weapon": [
     "179% increased Physical Damage",
     "Adds 55 to 94 Physical Damage",
     "+5 to Level of all Melee Skills",
     "Adds 124 to 189 Cold Damage",
     "21% increased Attack Speed"
    ],
    "ring": [
     "+119 to maximum Life",
     "+40% to Fire Resistance",
     "+38% to Cold Resistance",
     "Adds 24 to 41 Physical Damage to Attacks",
     "Adds 31 to 48 Cold Damage to Attacks",
     "+16% to all Elemental Resistances"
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
     39540,
     18465,
     32194,
     36478,
     48714,
     65193,
     55933,
     22558,
     51052,
     22616,
     14654,
     6222,
     57608,
     61703,
     9037,
     32353,
     58295,
     47263,
     60064,
     3027,
     54228,
     64240,
     60068,
     55925,
     37290,
     28892,
     38345,
     50444,
     40539,
     56959,
     10100,
     23307,
     59945,
     64807,
     46674,
     35921,
     5642,
     4527,
     52298,
     53308,
     17138,
     51903,
     55058,
     3980,
     1466,
     18448,
     30141,
     20874,
     1200,
     59785,
     27296,
     3949,
     39598,
     28613,
     31805,
     44461,
     54998,
     28982,
     41768,
     46399,
     50820,
     65472,
     9323,
     17468,
     53405,
     26798,
     9638,
     39083,
     48305,
     37629,
     38707,
     28564,
     40328,
     29762,
     31419,
     35787,
     42813,
     17260,
     27860,
     53822,
     11656,
     9106,
     54937,
     11275,
     13893,
     42390,
     11433,
     44753,
     24630,
     32845,
     31746,
     41012,
     11392,
     17885,
     23630,
     19794,
     51868,
     16878,
     16845,
     22975,
     5800,
     43149,
     40292,
     27439,
     8600,
     26568,
     51732,
     35863,
     10774,
     64870,
     34090,
     14655,
     372,
     63790,
     48014,
     40415,
     62313,
     55931,
     62034
    ],
    "asc": [
     61722,
     58646,
     1855,
     16204,
     46654,
     61983,
     33824,
     42253
    ],
    "attr": [
     [
      32194,
      "s"
     ],
     [
      55933,
      "s"
     ],
     [
      22558,
      "s"
     ],
     [
      51052,
      "s"
     ],
     [
      22616,
      "s"
     ],
     [
      14654,
      "s"
     ],
     [
      58295,
      "s"
     ],
     [
      47263,
      "s"
     ],
     [
      10100,
      "s"
     ],
     [
      23307,
      "s"
     ],
     [
      59945,
      "s"
     ],
     [
      4527,
      "s"
     ],
     [
      52298,
      "s"
     ],
     [
      18448,
      "s"
     ],
     [
      30141,
      "s"
     ],
     [
      20874,
      "s"
     ],
     [
      1200,
      "s"
     ],
     [
      59785,
      "s"
     ],
     [
      27296,
      "s"
     ],
     [
      28982,
      "s"
     ],
     [
      41768,
      "s"
     ],
     [
      17468,
      "s"
     ],
     [
      53405,
      "s"
     ],
     [
      48305,
      "s"
     ],
     [
      37629,
      "s"
     ],
     [
      38707,
      "s"
     ],
     [
      16845,
      "s"
     ],
     [
      22975,
      "s"
     ],
     [
      27439,
      "s"
     ],
     [
      8600,
      "s"
     ]
    ]
   }
  }
 ],
 "presetId": "walking-calamity-shaman",
 "presetLabel": "Walking Calamity Shaman (Pohx)",
 "defence": "armour"
};
