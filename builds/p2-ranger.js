// P2: Lightning Arrow Deadeye (Fubgun), pulled from Mobalytics 2026-12-14
// Leveling: https://mobalytics.gg/poe-2/builds/fubgun-deadeye-leveling
// Endgame:  https://mobalytics.gg/poe-2/builds/lightning-arrow-farmer-fubgun
// Gem lists: [skill, [supports], weaponSet]. Gear mods prefixed with "!" are must-haves.

module.exports = {
  id: 'p2',
  label: 'P2',
  className: 'Ranger',
  ascendancy: 'Deadeye',
  title: 'Lightning Arrow Deadeye',
  author: 'Fubgun',
  url: 'https://mobalytics.gg/poe-2/builds/lightning-arrow-farmer-fubgun',
  classMatch: 'ranger|deadeye',
  accent: '#55c3e8',
  defence: 'evasion',
  weaponClasses: {
    'Bows': 'weapon',
    'Quivers': 'quiver'
  },
  weights: {
    life: 1, mana: 0.3, spirit: 2,
    res_fire: 1.2, res_cold: 1.2, res_lightning: 1.2, res_chaos: 0.8,
    str: 0.6, dex: 1.0, int: 0.4,
    ms: 4, attack_speed: 3,
    flat_phys: 2.5, flat_lightning: 2.2, flat_cold: 2.2, flat_fire: 1.0, flat_chaos: 0.8,
    lvl_melee: 0, lvl_attack: 20, lvl_projectile: 25, lvl_bow: 25,
    crit_chance: 3, crit_dmg: 1, leech: 1, rarity: 0.5, accuracy: 0.05,
    arm_flat: 0.05, arm_pct: 0.2, eva_flat: 0.15, eva_pct: 0.6, es_flat: 0.25, es_pct: 0.4,
    arm_ele: 0.5, deflect: 1.5, mana_kill: 6, phys_pct_global: 0.8, lightning_pct: 1.2,
    ele_atk_pct: 1.2, proj_speed: 1, bow_dmg: 1.5,
    base_armour: 0.03, base_evasion: 0.1, base_es: 0.12
  },
  dpsWeights: { phys: 1.0, lightning: 0.9, cold: 0.9, fire: 0.4, chaos: 0.5, ele: 0.8 },
  uniques: [
    'Headhunter', 'Heart of the Well', "Lavianga's Spirits", "Thief's Torment",
    'Surefooted Sigil', "Meginord's Girdle", 'Foxshade', 'Wanderlust',
    "Painter's Servant", 'Thrillsteel', 'Blackheart',
    "Pragmatism", "The Fall of the Axe", "Nascent Hope", "Rite of Passage", "The Flame of Hope"
  ],
  // Optional additions the player can switch on in the overlay.
  optional: {
    tameBeast: {
      label: 'Tame Beast',
      note: 'Companion reserves roughly 30-45% Spirit depending on its mods. On 100 Spirit, turn off Wind Dancer while the beast is out; 30+ Spirit on the amulet lets you run everything. Tame a rare beast with low reservation and a useful aura (haste, shock) rather than raw damage.',
      replaces: 'Wind Dancer',
      steps: [
        { from: 15, gem: ['Tame Beast', ['Loyalty', 'Meat Shield I']] },
        { from: 41, gem: ['Tame Beast', ['Loyalty', 'Meat Shield II', 'Feeding Frenzy II']] },
        { from: 65, gem: ['Tame Beast', ['Loyalty', 'Meat Shield II', 'Feeding Frenzy II', 'Minion Mastery']] }
      ]
    }
  },
  // Paste into a vendor's search box to highlight items worth buying (from the guide).
  vendor: [
    { label: 'Act 1', text: '"!Mace|Staff|Spear|Cross|Plate|Cuira|Robe|Raime|Vest|Mantl|Raise|Parry" "s: (am|ri|be|bow)|movem|[edgl] to.att|[3-9]\\d% to.*Bow Skill|[2-4]\\d% to.*res|[5-9]\\d to.*life|to.*(int|str)"' },
    { label: 'Act 2+', text: '"!Mace|Staff|Spear|Cross|Plate|Cuira|Greathe|Mitts|Greav|Robe|Raime|Circle|Tiara|Vest|Mantl|Crown|Cuffs|Raise|Parry" "s: (am|ri|be|bow)|movem|to.*(int|str)|[edgl] to.att|[3-9]\\d% to.*Bow Skill|[2-4]\\d% to.*res|[5-9]\\d to.*life"' }
  ],
  tips: [
    'Mapping: spam Lightning Arrow. Bosses: drop 6+ Lightning Rods, Electrocuting Arrow, Voltaic Mark, then spam LA.',
    'Link priority: Lightning Rod > Lightning Arrow > Herald of Thunder. Quality: Rod > Herald > LA.',
    'Do not use Elemental Armament III, only level 2.',
    'Bow: highest ele/phys DPS you can afford. Greater Iron Rune. Best bases: Obliterator or Warmonger Bow.',
    'Amulet needs at least 30 spirit. +projectile levels is the goal.',
    'Run one jewel with 2% mana on kill. Mana flask helps sustain.',
    'Cap fire/cold/lightning at 75%. Chaos 30-50% is fine. Aim for 100% rarity once damage is solid.',
    'Twink leveling uniques: Surefooted Sigil, Meginord\'s Girdle, Foxshade, Wanderlust, Painter\'s Servant, Thrillsteel, Blackheart.'
  ],
  phases: [
    {
      name: 'Lvl 1-14', min: 1, max: 14,
      attrs: { str: 10, dex: 10, int: 10 },
      note: 'Frost Bomb for exposure until mid Act 2 / early Act 3.',
      gems: [
        ['Lightning Arrow', ['Innervate', 'Elemental Armament I']],
        ['Lightning Rod', ['Concentrated Area', 'Elemental Armament I']],
        ['Frost Bomb', []],
        ['Herald of Thunder', ['Concentrated Area']],
        ['Barrage', []],
        ['Electrocuting Arrow', []],
        ['Bow Shot', ['Chain I']]
      ],
      passives: ['Honed Instincts', 'Clean Shot', 'Primal Sundering'],
      ascendancy: ['Projectile Proximity Specialisation'],
      gear: {
        belt: ['+20 to maximum Life', '+5 to Strength'],
        boots: ['10% increased Movement Speed'],
        gloves: ['Adds 1 to 2 Cold damage to Attacks'],
        helmet: ['+10 to maximum Life', '+6% to Cold Resistance'],
        ring: ['Adds 1 to 3 Physical Damage to Attacks', 'Adds 1 to 4 Lightning damage to Attacks']
      }
    },
    {
      name: 'Lvl 15-27', min: 15, max: 27,
      attrs: { str: 20, dex: 20, int: 10 },
      note: 'Add Voltaic Mark. Drop Frost Bomb when it stops applying exposure.',
      gems: [
        ['Lightning Arrow', ['Innervate', 'Elemental Armament I']],
        ['Lightning Rod', ['Concentrated Area', 'Elemental Armament I']],
        ['Herald of Thunder', ['Elemental Armament I', 'Concentrated Area']],
        ['Barrage', ['Cooldown Recovery I']],
        ['Electrocuting Arrow', ['Rapid Attacks I']],
        ['Voltaic Mark', ['Prolonged Duration I']],
        ['Bow Shot', ['Chain I']]
      ],
      passives: ['Honed Instincts', 'Clean Shot', 'Primal Sundering', 'Harness the Elements', 'Catalysis', 'Maiming Strike', 'Vile Wounds'],
      ascendancy: ['Projectile Proximity Specialisation'],
      gear: {
        amulet: ['+60 to maximum Life', '+13 to Intelligence'],
        belt: ['+60 to maximum Life', '+13 to Strength'],
        body: ['+100 to maximum Life', '+6% to Cold Resistance'],
        boots: ['10% increased Movement Speed'],
        gloves: ['5% increased Attack Speed', 'Adds 1 to 16 Lightning damage to Attacks', 'Adds 3 to 5 Cold damage to Attacks'],
        helmet: ['+60 to maximum Life', '+6% to Lightning Resistance'],
        ring: ['Adds 1 to 3 Physical Damage to Attacks', 'Adds 1 to 10 Lightning damage to Attacks']
      }
    },
    {
      name: 'Lvl 28-40', min: 28, max: 40,
      attrs: { str: 25, dex: 25, int: 20 },
      note: 'Weapon sets: DPS skills on set 1, Voltaic Mark on set 2. Add Wind Dancer.',
      gems: [
        ['Lightning Arrow', ['Elemental Armament II', 'Rapid Attacks II', 'Innervate'], 'set1'],
        ['Lightning Rod', ['Elemental Armament II', 'Concentrated Area', 'Deliberation'], 'set1'],
        ['Herald of Thunder', ['Concentrated Area', 'Elemental Armament II', 'Elemental Focus']],
        ['Barrage', ['Cooldown Recovery I']],
        ['Wind Dancer', ['Knockback']],
        ['Electrocuting Arrow', ['Rapid Attacks II'], 'set1'],
        ['Voltaic Mark', ['Eternal Mark', 'Prolonged Duration I'], 'set2']
      ],
      passives: ['Honed Instincts', 'Vile Wounds', 'Catalysis', 'Maiming Strike', 'Acceleration', 'Harness the Elements', 'Escape Velocity', 'Marked Agility', 'Marked for Sickness', 'Primal Sundering', 'Electrocution', 'Exploit', 'Coming Calamity'],
      ascendancy: ['Projectile Proximity Specialisation', 'Endless Munitions'],
      gear: {
        amulet: ['+60 to maximum Life', '+5 to Strength'],
        belt: ['+10 to maximum Life', '+21% to Cold Resistance', '+21 to Strength'],
        body: ['+147 to Evasion Rating', '56% increased Evasion Rating'],
        boots: ['10% increased Movement Speed'],
        gloves: ['5% increased Attack Speed', 'Adds 1 to 16 Lightning damage to Attacks', 'Adds 5 to 9 Cold damage to Attacks'],
        helmet: ['+80 to maximum Life', '+26% to Fire Resistance', '+26% to Lightning Resistance'],
        ring: ['Adds 1 to 3 Physical Damage to Attacks', 'Adds 1 to 10 Lightning damage to Attacks']
      }
    },
    {
      name: 'Lvl 41-52', min: 41, max: 52,
      attrs: { str: 25, dex: 35, int: 20 },
      note: 'Fork on Lightning Arrow. Charged Mark on Voltaic Mark.',
      gems: [
        ['Lightning Arrow', ['Rapid Attacks II', 'Innervate', 'Elemental Armament II', 'Fork'], 'set1'],
        ['Lightning Rod', ['Concentrated Area', 'Elemental Armament II', 'Deliberation'], 'set1'],
        ['Herald of Thunder', ['Concentrated Area', 'Elemental Focus', 'Elemental Armament II']],
        ['Wind Dancer', ['Knockback']],
        ['Electrocuting Arrow', ['Rapid Attacks II'], 'set1'],
        ['Voltaic Mark', ['Charged Mark', 'Prolonged Duration II', 'Eternal Mark'], 'set2'],
        ['Barrage', ['Cooldown Recovery I']]
      ],
      passives: ['Honed Instincts', 'Vile Wounds', 'Catalysis', 'Acceleration', 'Escape Velocity', 'Harness the Elements', 'The Wild Cat', 'Electrocution', 'Agile Succession', 'Surging Currents', 'Primal Sundering', 'Coming Calamity', 'Maiming Strike', 'Marked Agility', 'Marked for Sickness', 'Frazzled', 'Blinding Strike', 'Imbibed Power'],
      ascendancy: ['Projectile Proximity Specialisation', 'Endless Munitions'],
      gear: {
        belt: ['+30 to maximum Life', '+16% to Lightning Resistance', '+21 to Strength'],
        body: ['+21% to Cold Resistance', '+39 to Evasion Rating', '45% increased Evasion Rating'],
        boots: ['+30 to maximum Life', '10% increased Movement Speed'],
        gloves: ['+26% to Fire Resistance', '+11% to Lightning Resistance', '5% increased Attack Speed', 'Adds 1 to 23 Lightning damage to Attacks', 'Adds 7 to 12 Cold damage to Attacks'],
        helmet: ['+30 to maximum Life', '+16% to Fire Resistance', '+80 to Evasion Rating'],
        ring: ['Adds 1 to 3 Physical Damage to Attacks', 'Adds 1 to 10 Lightning damage to Attacks']
      }
    },
    {
      name: 'Lvl 53-64', min: 53, max: 64,
      attrs: { str: 30, dex: 45, int: 20 },
      note: 'Add Tornado Shot. Third ascendancy: Gathering Winds.',
      gems: [
        ['Lightning Arrow', ['Rapid Attacks II', 'Innervate', 'Elemental Armament II', 'Fork'], 'set1'],
        ['Lightning Rod', ['Concentrated Area', 'Elemental Armament II', 'Deliberation'], 'set1'],
        ['Herald of Thunder', ['Concentrated Area', 'Elemental Focus', 'Elemental Armament II']],
        ['Tornado Shot', ['Prolonged Duration II', 'Overabundance II', 'Rapid Attacks II'], 'set1'],
        ['Wind Dancer', ['Knockback']],
        ['Electrocuting Arrow', ['Rapid Attacks II'], 'set1'],
        ['Voltaic Mark', ['Charged Mark', 'Prolonged Duration II', 'Eternal Mark'], 'set2'],
        ['Barrage', ['Cooldown Recovery I']]
      ],
      passives: ['Honed Instincts', 'Vile Wounds', 'Acceleration', 'Escape Velocity', 'Harness the Elements', 'The Wild Cat', 'Electrocution', 'Primal Sundering', 'Maiming Strike', 'Marked Agility', 'Marked for Sickness', 'Frazzled', 'Blinding Strike', 'Flow State', 'Flow Like Water', 'Mindful Awareness', 'Step Like Mist', 'Quick Fingers', 'The Noble Wolf', 'Concussive Attack', 'Agile Succession', 'Surging Currents', 'Catalysis', 'Coming Calamity', 'Shimmering', 'Imbibed Power'],
      ascendancy: ['Projectile Proximity Specialisation', 'Endless Munitions', 'Gathering Winds'],
      gear: {
        belt: ['+30 to maximum Life', '+16% to Lightning Resistance', '+21 to Strength'],
        body: ['+21% to Cold Resistance', '+39 to Evasion Rating', '45% increased Evasion Rating'],
        boots: ['+30 to maximum Life', '+11% to Fire Resistance', '+6% to Cold Resistance', '10% increased Movement Speed'],
        gloves: ['+26% to Fire Resistance', '+11% to Lightning Resistance', '5% increased Attack Speed', 'Adds 1 to 23 Lightning damage to Attacks', 'Adds 7 to 12 Cold damage to Attacks'],
        helmet: ['+30 to maximum Life', '+16% to Fire Resistance', '+80 to Evasion Rating'],
        ring: ['Adds 1 to 3 Physical Damage to Attacks', 'Adds 1 to 10 Lightning damage to Attacks']
      }
    },
    {
      name: 'Early maps', min: 65, max: 74,
      attrs: { str: 35, dex: 85, int: 25 },
      note: 'Endgame guide starts here. Mirage Archer and Mirage Deadeye come online.',
      gems: [
        ['Lightning Arrow', ['Elemental Armament II', 'Rapid Attacks II', 'Innervate', 'Charged Shots II']],
        ['Lightning Rod', ['Concentrated Area', 'Elemental Armament II', 'Lightning Attunement', 'Elemental Focus', 'Lightning Penetration']],
        ['Tornado Shot', ['Rapid Attacks II', 'Overabundance II', 'Durability']],
        ['Herald of Thunder', ['Elemental Focus', 'Longshot II', 'Lightning Attunement', 'Elemental Armament II']],
        ['Wind Dancer', ['Knockback']],
        ['Mirage Archer', ['Lightning Arrow', 'Elemental Armament II', 'Deliberation', 'Rapid Attacks II']],
        ['Mirage Deadeye', ['Lightning Arrow', 'Elemental Armament II', 'Deliberation', 'Rapid Attacks II']],
        ['Electrocuting Arrow', ['Rapid Attacks II']],
        ['Voltaic Mark', ['Prolonged Duration II', 'Eternal Mark', 'Charged Mark'], 'set2'],
        ['Barrage', ['Rapid Casting II', 'Cooldown Recovery II']]
      ],
      passives: ['Honed Instincts', 'Vile Wounds', 'Escape Velocity', 'Catalysis', 'Acceleration', 'Beastial Skin', 'The Wild Cat', 'Agile Succession', 'Enhanced Reflexes', 'Electrocution', 'Flow State', 'Flow Like Water', 'Mindful Awareness', 'Step Like Mist', 'The Noble Wolf', 'Marked for Sickness', 'Marked Agility', 'Frazzled', 'Primal Sundering', 'Quick Fingers', 'Concussive Attack', 'Coming Calamity', 'Harness the Elements', 'Surging Currents', 'Imbibed Power', 'Proficiency', 'Blinding Strike', 'Maiming Strike'],
      ascendancy: ['Projectile Proximity Specialisation', 'Endless Munitions', 'Gathering Winds', 'Mirage Deadeye'],
      gear: {
        amulet: ['+120 to maximum Life', '!+30 to Spirit', '+3 to Level of all Projectile Skills'],
        belt: ['+120 to maximum Life', '+31% to Fire Resistance', '+31% to Cold Resistance', '+31 to Strength'],
        body: ['+24% to Chaos Resistance', '+31% to Cold Resistance', '+25 to Dexterity', '+142 to Evasion Rating', '92% increased Evasion Rating'],
        boots: ['+100 to maximum Life', '+21% to Cold Resistance', '+31% to Lightning Resistance', '+28 to Dexterity', '35% increased Movement Speed', '+80 to Evasion Rating'],
        gloves: ['Adds 10 to 18 Physical Damage to Attacks', '14% increased Attack Speed', 'Adds 1 to 48 Lightning damage to Attacks', 'Adds 16 to 25 Cold damage to Attacks'],
        helmet: ['+20% to Chaos Resistance', '+140 to maximum Life', '+26% to Fire Resistance', '+108 to Evasion Rating'],
        ring: ['+12% to Chaos Resistance', 'Adds 7 to 14 Physical Damage to Attacks', 'Adds 1 to 41 Lightning damage to Attacks', 'Adds 21 to 32 Cold damage to Attacks']
      }
    },
    {
      name: 'Midgame', min: 75, max: 84,
      attrs: { str: 35, dex: 110, int: 25 },
      note: 'Fork on LA. Feathered Fletching if your quiver has projectile speed.',
      gems: [
        ['Lightning Arrow', ['Rapid Attacks II', 'Innervate', 'Charged Shots II', 'Elemental Armament II', 'Fork']],
        ['Lightning Rod', ['Concentrated Area', 'Elemental Armament II', 'Lightning Attunement', 'Deliberation', 'Lightning Penetration']],
        ['Herald of Thunder', ['Elemental Armament II', 'Lightning Attunement', 'Longshot II', 'Elemental Focus', 'Concentrated Area']],
        ['Wind Dancer', ['Knockback']],
        ['Tornado Shot', ['Rapid Attacks II', 'Overabundance I', 'Durability', 'Blind II']],
        ['Mirage Archer', ['Lightning Arrow', 'Elemental Armament II', 'Deliberation', 'Rapid Attacks II', 'Cooldown Recovery II']],
        ['Mirage Deadeye', ['Lightning Arrow', 'Elemental Armament II', 'Rapid Attacks II', 'Deliberation', 'Cooldown Recovery II']],
        ['Barrage', ['Rapid Casting II', 'Cooldown Recovery II']],
        ['Electrocuting Arrow', ['Rapid Attacks II']],
        ['Voltaic Mark', ['Prolonged Duration II', 'Eternal Mark', 'Charged Mark'], 'set2']
      ],
      passives: ['Honed Instincts', 'Vile Wounds', 'Escape Velocity', 'Catalysis', 'Acceleration', 'Enhanced Reflexes', 'Beastial Skin', 'The Wild Cat', 'Imbibed Power', 'Blinding Strike', 'Agile Succession', 'Flow State', 'Flow Like Water', 'Mindful Awareness', 'Step Like Mist', 'Electrocution', 'Quick Fingers', 'Coming Calamity', 'Primal Sundering', 'Concussive Attack', 'The Noble Wolf', 'Marked for Sickness', 'Marked Agility', 'Marked for Death', 'Unsight', 'Frazzled', 'Enduring Deflection', 'Harness the Elements', 'Surging Currents', 'Feathered Fletching', 'Maiming Strike', 'Master Fletching'],
      ascendancy: ['Projectile Proximity Specialisation', 'Endless Munitions', 'Gathering Winds', 'Mirage Deadeye'],
      gear: {
        amulet: ['+120 to maximum Life', '!+30 to Spirit', '+3 to Level of all Projectile Skills'],
        belt: ['+120 to maximum Life', '+31% to Fire Resistance', '+31% to Cold Resistance', '+31 to Strength'],
        body: ['+24% to Chaos Resistance', '+31% to Cold Resistance', '+142 to Evasion Rating', '92% increased Evasion Rating'],
        boots: ['+100 to maximum Life', '+21% to Cold Resistance', '+31% to Lightning Resistance', '+28 to Dexterity', '35% increased Movement Speed', '+80 to Evasion Rating'],
        gloves: ['Adds 10 to 18 Physical Damage to Attacks', '14% increased Attack Speed', 'Adds 1 to 48 Lightning damage to Attacks', 'Adds 16 to 25 Cold damage to Attacks'],
        helmet: ['+20% to Chaos Resistance', '+140 to maximum Life', '+26% to Fire Resistance', '+108 to Evasion Rating'],
        ring: ['+12% to Chaos Resistance', 'Adds 7 to 14 Physical Damage to Attacks', 'Adds 1 to 41 Lightning damage to Attacks', 'Adds 21 to 32 Cold damage to Attacks']
      }
    },
    {
      name: 'Hybrid Endgame', min: 85, max: 91,
      attrs: { str: 35, dex: 110, int: 20 },
      note: 'Needs a good ES helmet and a high evasion chest. Ghost Dance joins.',
      gems: [
        ['Lightning Arrow', ['Rapid Attacks II', 'Innervate', 'Charged Shots II', 'Elemental Armament II', 'Fork']],
        ['Lightning Rod', ['Concentrated Area', 'Elemental Armament II', 'Close Combat II', 'Deliberation', 'Lightning Penetration']],
        ['Herald of Thunder', ['Elemental Armament II', 'Lightning Attunement', 'Concentrated Area', 'Elemental Focus', 'Longshot II']],
        ['Ghost Dance', ['Cooldown Recovery II']],
        ['Wind Dancer', ['Knockback']],
        ['Tornado Shot', ['Rapid Attacks II', 'Overabundance I', 'Durability', 'Blind II']],
        ['Mirage Archer', ['Lightning Arrow', 'Elemental Armament II', 'Deliberation', 'Rapid Attacks II', 'Cooldown Recovery II']],
        ['Mirage Deadeye', ['Lightning Arrow', 'Elemental Armament II', 'Deliberation', 'Rapid Attacks II', 'Cooldown Recovery II']],
        ['Electrocuting Arrow', ['Rapid Attacks II']],
        ['Voltaic Mark', ['Prolonged Duration II', 'Eternal Mark', 'Charged Mark'], 'set2']
      ],
      passives: ['Honed Instincts', 'Vile Wounds', 'Escape Velocity', 'Catalysis', 'Acceleration', 'Coming Calamity', 'Feathered Fletching', 'Shimmering', 'Flow State', 'Flow Like Water', 'Mindful Awareness', 'Step Like Mist', 'Harness the Elements', 'Beastial Skin', 'Immaterial', 'Subterfuge Mask', 'Enduring Deflection', 'Time Manipulation', 'Marked for Sickness', 'Marked Agility', 'The Noble Wolf', 'General Electric', 'Harmonic Generator', 'Imbibed Power', 'Blinding Strike', 'Agile Succession', 'Concussive Attack', 'Primal Sundering', 'Enhanced Reflexes', 'Master Fletching', 'The Wild Cat', 'Frazzled', 'Maiming Strike', 'Surging Currents'],
      ascendancy: ['Projectile Proximity Specialisation', 'Endless Munitions', 'Gathering Winds', 'Mirage Deadeye'],
      gear: {
        amulet: ['!+30 to Spirit', '45% increased maximum Energy Shield', '+3 to Level of all Projectile Skills'],
        belt: ['+120 to maximum Life', '+31% to Fire Resistance', '+31% to Cold Resistance', '+31 to Strength'],
        body: ['+24% to Chaos Resistance', 'Gain Deflection Rating equal to 24% of Evasion Rating', '+31% to Cold Resistance', '+142 to Evasion Rating', '92% increased Evasion Rating'],
        boots: ['+100 to maximum Life', 'Gain Deflection Rating equal to 21% of Evasion Rating', '+21% to Cold Resistance', '+31% to Lightning Resistance', '35% increased Movement Speed', '+80 to Evasion Rating'],
        gloves: ['Adds 10 to 18 Physical Damage to Attacks', '14% increased Attack Speed', 'Adds 1 to 48 Lightning damage to Attacks', 'Adds 16 to 25 Cold damage to Attacks'],
        helmet: ['+20% to Chaos Resistance', '+26% to Fire Resistance', '+31 to Intelligence', '+71 to maximum Energy Shield', '101% increased Energy Shield'],
        ring: ['+12% to Chaos Resistance', 'Adds 7 to 14 Physical Damage to Attacks', 'Adds 1 to 41 Lightning damage to Attacks', 'Adds 21 to 32 Cold damage to Attacks']
      }
    },
    {
      name: "Uber Endgame", min: 92, max: 100,
      attrs: {"str":45,"dex":115,"int":35},
      note: "The guide's last stage. Expensive: Headhunter and Pragmatism. The guide gives no level for it, so stay on Hybrid until you have the gear.",
      gems: [
        ["Lightning Arrow",["Rapid Attacks II","Innervate","Dominus' Grasp","Elemental Armament II","Heavy Projectiles II"],"set1"],
        ["Lightning Rod",["Concentrated Area","Elemental Armament II","Hyrri's Draw","Deliberation","Heavy Projectiles II"],"set1"],
        ["Blazing Vortex",["Multishot II","Cooldown Recovery II","Durability II","Concentrated Area","Rapid Attacks II"],"set2"],
        ["Frost Bomb",["Potent Exposure","Prolonged Duration II","Magnified Area II","Efficiency II"],"set2"],
        ["Voltaic Mark",["Prolonged Duration II","Eternal Mark","Charged Mark","Innervate"],"set2"],
        ["Electrocuting Arrow",["Rapid Attacks II"],"set2"],
        ["Ghost Dance",["Cooldown Recovery II"]],
        ["Herald of Thunder",["Elemental Armament II","Lightning Attunement","Concentrated Area","Elemental Focus","Longshot II"]],
        ["Projected Mirage",["Lightning Arrow","Elemental Armament II","Deliberation","Heavy Projectiles II","Cooldown Recovery II"]],
        ["Mirage Deadeye",["Lightning Arrow","Elemental Armament II","Deliberation","Heavy Projectiles II","Cooldown Recovery II"]],
        ["Wind Dancer",["Knockback"]]
      ],
      passives: ["Honed Instincts","Vile Wounds","Escape Velocity","Acceleration","Feathered Fletching","Shimmering","Flow State","Flow Like Water","Mindful Awareness","Step Like Mist","Harness the Elements","Immaterial","Subterfuge Mask","Conservative Casting","Blinding Strike","Agile Succession","Concussive Attack","Maiming Strike","Frazzled","Disorientation","Spectral Ward","Kite Runner","Altered Brain Chemistry","Tenfold Attacks","Stripped Defences","Overexposure","Electrocution","Coming Calamity","Catalysis","Sniper","Crashing Wave","Distracted Target","Killer Instinct"],
      ascendancy: ['Projectile Proximity Specialisation', 'Endless Munitions', 'Gathering Winds', 'Mirage Deadeye'],
      gear: {
        amulet: ["+21 to all Attributes","!+30 to Spirit","45% increased maximum Energy Shield","!+3 to Level of all Projectile Skills"],
        belt: ["U:Headhunter"],
        body: ["U:Pragmatism"],
        boots: ["15% increased Rarity of Items found","+36% to Cold Resistance","+36% to Lightning Resistance","35% increased Movement Speed","+48 to maximum Energy Shield","92% increased Energy Shield"],
        gloves: ["15% increased Rarity of Items found","+36% to Fire Resistance","Adds 10 to 18 Physical Damage to Attacks","14% increased Attack Speed","Adds 1 to 48 Lightning damage to Attacks","Adds 16 to 25 Cold damage to Attacks"],
        helmet: ["+20% to Chaos Resistance","+42 to maximum Life","+36% to Fire Resistance","+31 to Intelligence","+48 to maximum Energy Shield","140% increased Energy Shield"],
        ring: ["15% increased Rarity of Items found","+6% to Fire Resistance","+6% to Lightning Resistance","Adds 10 to 18 Physical Damage to Attacks","Adds 1 to 41 Lightning damage to Attacks","Adds 16 to 25 Cold damage to Attacks"],
        weapon: ["Adds 1 to 48 Lightning damage to Attacks","170% increased Physical Damage","14% increased Attack Speed","Adds 26 to 44 Physical Damage","+2 to Level of all Attack Skills"]
      }
    }
  ]
};
