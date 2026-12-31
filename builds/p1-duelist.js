// P1: Cyclone / Charged Slash Master of Arms Duelist (Ronarray), pulled from Mobalytics 2026-12-14
// https://mobalytics.gg/poe-2/builds/cyclone-duelist-build-leveling-starter
// Gem lists: [skill, [supports], weaponSet]. Gear mods prefixed with "!" are must-haves.

module.exports = {
  id: 'p1',
  label: 'P1',
  className: 'Duelist',
  ascendancy: 'Master of Arms',
  title: 'Cyclone / Charged Slash Duelist',
  author: 'Ronarray',
  url: 'https://mobalytics.gg/poe-2/builds/cyclone-duelist-build-leveling-starter',
  classMatch: 'duelist|master',
  accent: '#e3a54a',
  defence: 'armour',
  weaponClasses: {
    'Two Hand Swords': 'weapon',
    'One Hand Swords': 'weapon3',
    'Bucklers': 'offhand',
    'Shields': 'offhand'
  },
  weights: {
    life: 1, mana: 0.2, spirit: 2,
    res_fire: 1.2, res_cold: 1.2, res_lightning: 1.2, res_chaos: 0.8,
    str: 1.0, dex: 0.8, int: 0.3,
    ms: 4, attack_speed: 3,
    flat_phys: 3, flat_lightning: 1.8, flat_cold: 1.5, flat_fire: 0.8, flat_chaos: 0.6,
    lvl_melee: 30, lvl_attack: 22, lvl_projectile: 0, lvl_bow: 0,
    crit_chance: 1.5, crit_dmg: 1, leech: 2, rarity: 0.3, accuracy: 0.05,
    arm_flat: 0.15, arm_pct: 0.6, eva_flat: 0.05, eva_pct: 0.2, es_flat: 0.15, es_pct: 0.2,
    arm_ele: 3, deflect: 0.5, mana_kill: 2, phys_pct_global: 1.2, lightning_pct: 0.6,
    ele_atk_pct: 0.8, proj_speed: 0, bow_dmg: 0,
    base_armour: 0.12, base_evasion: 0.05, base_es: 0.1
  },
  dpsWeights: { phys: 1.0, lightning: 0.8, cold: 0.7, fire: 0.6, chaos: 0.6, ele: 0.7 },
  uniques: [
    "Hiltless", "Wake of Destruction", "Blood Price", "Berek's Grip",
    "Ryslatha's Coil", "Berek's Pass", "Berek's Respite", "The Taming",
    "Uhtred's Chalice", "Beira's Anguish", "Greentusk", "The Fallen Formation", "Constricting Command", "Mageblood"
  ],
  // Paste into a vendor's search box to highlight items worth buying (from the guide).
  vendor: [
    { label: 'All acts', text: '"(10|15)% i.+mov|[ia].*ph.*da|^\\+.*ee skills$|ck spe"' }
  ],
  tips: [
    'Phys damage beats elemental on weapons and rings early. If elemental, pick lightning.',
    'Hiltless early guarantees Blood Stance for burst. Fall back to a rare sword.',
    'Sword affixes: phys damage > +melee skills > attack speed > lightning/cold.',
    'Gloves: phys to attacks > attack speed > life > resists.',
    'Gladiator\'s Prowess needs dual wield on weapon set 3.',
    'Endgame x2 two-handed swords needs Giant\'s Blood. Both swords want +3-4 melee skills.',
    'Blood Price grants Blood Magic and solves mana. The Taming is not worth the cost right now.'
  ],
  phases: [
    {
      name: 'Lvl 1-23', min: 1, max: 22,
      attrs: { str: 20, dex: 15, int: 5 },
      note: 'Bloodied Blade + Charged Slash until Cyclone.',
      gems: [
        ['Bloodied Blade', ['Rage I', 'Rapid Attacks I']],
        ['Charged Slash', ['Rapid Attacks I', 'Elemental Armament I', 'Lightning Attunement']],
        ['Shroud', []],
        ['Intimidate', ['Tireless']],
        ['Sword Slash', ['Concentrated Area', 'Brutality I']],
        ['Parry', []],
        ['Herald of Ash', []]
      ],
      passives: ['Guts and Glory', 'Armed to the Teeth', 'Devastation', 'Effortless Grace', 'Finality', 'Overwhelm', 'Colossal Weapon', 'Blazing Arms', 'Curved Weapon'],
      ascendancy: ['Weapon Mastery: Determination'],
      gear: {
        body: ['+10 to maximum Life'],
        boots: ['10% increased Movement Speed'],
        gloves: ['Adds 1 to 4 Physical Damage to Attacks'],
        ring: ['Adds 1 to 4 Physical Damage to Attacks']
      }
    },
    {
      name: 'Lvl 23-46', min: 23, max: 45,
      attrs: { str: 20, dex: 15, int: 5 },
      note: 'Charged Slash carries. Bloodied Blade moves to support duty.',
      gems: [
        ['Charged Slash', ['Lightning Attunement', 'Elemental Armament II', 'Rapid Attacks I']],
        ['Bloodied Blade', ['Defensive Stance', 'Rapid Attacks I', 'Ancestral Advantage']],
        ['Herald of Ash', ['Magnified Area I']],
        ['Intimidate', ['Tireless']],
        ['Shroud', []],
        ['Parry', []]
      ],
      passives: ['Guts and Glory', 'Overwhelm', 'Colossal Weapon', 'Curved Weapon', 'Battle Dance', 'Perpetual Motion', 'Crushing Judgement', 'Spirit of Daresso', 'Ripping Blade', 'Battle Trance', 'Armed to the Teeth', 'Devastation', 'Finality', 'Heavy Drinker', 'Blazing Arms'],
      ascendancy: ['Weapon Mastery: Determination'],
      gear: {
        body: ['+10 to maximum Life'],
        boots: ['10% increased Movement Speed'],
        gloves: ['Adds 1 to 4 Physical Damage to Attacks'],
        ring: ['Adds 1 to 4 Physical Damage to Attacks']
      }
    },
    {
      name: 'Lvl 46-65', min: 46, max: 69,
      attrs: { str: 40, dex: 30, int: 15 },
      note: 'Swap to Cyclone (via Blade Conduit). Add Echoing Strikes. Dual wield on set 3 for Gladiator\'s Prowess.',
      gems: [
        ['Cyclone', ['Rapid Attacks I', 'Burgeon I', 'Ancestral Call I', 'Close Combat I'], 'set1'],
        ['Blade Conduit', ['Rapid Attacks I']],
        ['Intimidate', ['Tireless']],
        ['Shroud', []],
        ['Herald of Blood', ['Magnified Area I']],
        ['Echoing Strikes', []],
        ['Parry', []],
        ['Gladiator\'s Prowess', ['Defensive Stance', 'Rapid Attacks I', 'Rage I', 'Ancestral Advantage']],
        ['Charged Slash', ['Lightning Attunement', 'Elemental Armament II', 'Ancestral Call I', 'Living Lightning']],
        ['Attrition', []],
        ['Engage', ['Rapid Attacks I', 'Rage I']]
      ],
      passives: ['Guts and Glory', 'Overwhelm', 'Colossal Weapon', 'Curved Weapon', 'Battle Dance', 'Perpetual Motion', 'Crushing Judgement', 'Spirit of Daresso', 'Ripping Blade', 'Battle Trance', 'Effortless Grace', 'Armed to the Teeth', 'Tempered Defences', 'Finality', 'Heavy Drinker', 'For Battle', 'Blazing Arms', 'Mass Hysteria', 'Devastation', 'Heavy Blade'],
      ascendancy: ['Weapon Mastery: Determination', 'Formative Years', 'Traditions of Combat'],
      gear: {
        body: ['+10 to maximum Life'],
        boots: ['U:Wake of Destruction'],
        gloves: ['Adds 1 to 4 Physical Damage to Attacks'],
        ring: ['Adds 1 to 4 Physical Damage to Attacks']
      }
    },
    {
      name: 'Early Endgame', min: 70, max: 84,
      attrs: { str: 50, dex: 20, int: 15 },
      note: 'Early maps setup, usually level 70+.',
      gems: [
        ['Cyclone', ['Rageforged II', 'Burgeon II', 'Momentum', 'Close Combat II'], 'set1'],
        ['Intimidate', ['Tireless']],
        ['Herald of Blood', ['Magnified Area II', 'Execute II']],
        ['Gladiator\'s Prowess', ['Armour Demolisher II', 'Eroding Sands', 'Ancestral Advantage']],
        ['Engage', ['Rapid Attacks I', 'Rage I']],
        ['Charged Slash', ['Lightning Attunement', 'Elemental Armament II', 'Ancestral Call I', 'Living Lightning']],
        ['Attrition', []],
        ['Berserk', ['Vitality II']]
      ],
      passives: ['Guts and Glory', 'Overwhelm', 'Colossal Weapon', 'Curved Weapon', 'Battle Dance', 'Perpetual Motion', 'Crushing Judgement', 'Ripping Blade', 'Battle Trance', 'Armed to the Teeth', 'Tempered Defences', 'Finality', 'For Battle', 'Blazing Arms', 'Mass Hysteria', 'Devastation', 'Heavy Blade', 'Authority', 'Smash', 'Brutal', 'Sturdy Metal', 'Polished Iron', 'Cruel Methods', 'Fortifying Blood', 'Voracious', 'Iron Reflexes'],
      ascendancy: ['Formative Years', 'Weapon Mastery: Determination', 'Defensive Styles', 'Traditions of Combat', 'Manifold Master'],
      gear: {
        amulet: ['+160 to maximum Life', '+2 to Level of all Melee Skills'],
        belt: ['+160 to maximum Life', '+26% to Fire Resistance', '+26% to Cold Resistance', '+26% to Lightning Resistance'],
        body: ['+3% to Chaos Resistance', '+160 to maximum Life', '+47 to Spirit', '10% increased Armour'],
        boots: ['U:Wake of Destruction'],
        gloves: ['11% increased Attack Speed', 'Adds 13 to 23 Physical Damage to Attacks', '+2 to Level of all Melee Skills'],
        helmet: ['+12% to Chaos Resistance', '+160 to maximum Life', '+26% to Fire Resistance'],
        ring: ['+16% to Chaos Resistance', '+160 to maximum Life', '+25 to Strength', '+25 to Dexterity', 'Adds 13 to 23 Physical Damage to Attacks']
      }
    },
    {
      name: 'Endgame', min: 85, max: 89,
      attrs: { str: 60, dex: 65, int: 15 },
      note: 'Full setup. Blood Price + Berek\'s Grip. Two 2H swords with Giant\'s Blood.',
      gems: [
        ['Cyclone', ['Rageforged II', 'Burgeon II', 'Close Combat II', 'Momentum', 'Medved\'s Felling']],
        ['Gladiator\'s Prowess', ['Uruk\'s Smelting', 'Eroding Sands', 'Ancestral Advantage', 'Rapid Attacks II']],
        ['Engage', ['Rapid Attacks II', 'Rage II', 'Ancestral Call II']],
        ['Berserk', ['Vitality II', 'Cannibalism I']],
        ['Herald of Blood', ['Magnified Area II', 'Maim', 'Life Leech III']],
        ['Intimidate', ['Tireless', 'Cooldown Recovery II']],
        ['Charged Slash', ['Lightning Attunement', 'Elemental Armament II', 'Ancestral Call II', 'Living Lightning']],
        ['Sword Slash', ['Rapid Attacks I', 'Close Combat I', 'Impaling Blade I', 'Wind Blades']],
        ['Parry', ['Rapid Attacks I', 'Mobility']]
      ],
      passives: ['Guts and Glory', 'Overwhelm', 'Colossal Weapon', 'Curved Weapon', 'Ripping Blade', 'Heavy Blade', 'Crushing Judgement', 'Battle Trance', 'Tempered Defences', 'Armed to the Teeth', 'Devastation', 'Finality', 'Perpetual Motion', 'Battle Dance', 'Cruel Methods', 'Iron Reflexes', 'Blazing Arms', 'Mass Hysteria', 'Smash', 'Brutal', 'Giant\'s Blood', 'Voracious', 'Polished Iron', 'Sturdy Metal', 'Light on your Feet', 'Heavy Weaponry', 'Blade Flurry', 'Greatsword', 'Gem Enthusiast', 'Quick Sand', 'Sand in the Eyes', 'Giantslayer'],
      ascendancy: ['Defensive Styles', 'Traditions of Combat', 'Formative Years', 'Manifold Master', 'Weapon Mastery: Determination', 'Weapon Mastery: Malice', 'Weapon Mastery: Conviction'],
      gear: {
        amulet: ['+120 to maximum Life', '!+2 to Level of all Melee Skills'],
        belt: ['U:Ryslatha\'s Coil'],
        body: ['+4% to Chaos Resistance', '+200 to maximum Life', '+268 to Armour', '14% of Armour also applies to Elemental Damage', '45% increased Armour'],
        boots: ['+200 to maximum Life', '+36% to Fire Resistance', '+36% to Cold Resistance', '+36% to Lightning Resistance', '35% increased Movement Speed'],
        gloves: ['+200 to maximum Life', '+26% to Cold Resistance', 'Adds 10 to 18 Physical Damage to Attacks', '11% increased Attack Speed', '+2 to Level of all Melee Skills'],
        helmet: ['U:Blood Price'],
        ring: ['!+21 to all Attributes', '+16% to Chaos Resistance', '+120 to maximum Life', 'Adds 10 to 18 Physical Damage to Attacks']
      }
    },
    {
      name: "Late Endgame", min: 90, max: 93,
      attrs: {"str":80,"dex":30,"int":10},
      note: "Full screen Cyclone. The guide gives no levels for its last three stages, so follow the gear, not the number.",
      gems: [
        ["Cyclone",["Burgeon II","Heavy Swing","Medved's Felling","Heft","Vorana's Siege"]],
        ["Engage",["Rapid Attacks II","Rage III","Ancestral Call II","Charge Profusion II","Maim"]],
        ["Berserk",["Vitality II","Cannibalism I"]],
        ["Gladiator's Prowess",["Uruk's Smelting","Eroding Sands","Ancestral Advantage","Rapid Attacks II","Rage III"]],
        ["Herald of Blood",["Magnified Area II","Life Leech III","Sevira's Devotion","Maim","Stun II"]],
        ["Intimidate",["Tireless","Cooldown Recovery II","Echoing Cry","Brutality II"]],
        ["Blood of the Arena",[]]
      ],
      passives: ["Guts and Glory","Armed to the Teeth","Battle Dance","Perpetual Motion","Greatsword","Tempered Defences","Battle Trance","Iron Reflexes","Gem Enthusiast","Momentum","Defiance","Blazing Arms","Cruel Methods","Adrenaline Rush","Saqawal's Talon","Saqawal's Hide","Authority","Unerring Impact","Blurred Motion","Combatant","Reverberating Parry","Sanguine Rite","Vampiric Embrace","Off-Balancing Retort","Reprisal","Voracious","Giantslayer","Heavy Blade","Ripping Blade"],
      ascendancy: ["Formative Years","Defensive Styles","Traditions of Combat","Manifold Master","Weapon Mastery: Conviction","Weapon Mastery: Determination"],
      gear: {
        amulet: ["+103 to maximum Life","+3 to Level of all Melee Skills","18% increased Cast Speed","+14 to all Attributes","50% increased Armour from Equipped Body Armour","23% increased Global Armour, Evasion and Energy Shield"],
        belt: ["U:Ryslatha's Coil"],
        body: ["+44% to Lightning Resistance","+308 to Armour","+238 to maximum Life","+38% to Cold Resistance","75% increased Armour","+33% to Fire Resistance"],
        boots: ["35% increased Movement Speed","96% increased Evasion Rating","+33% to Fire Resistance","+43% to Cold Resistance","+38% to Lightning Resistance","+145 to maximum Life"],
        gloves: ["Adds 1 to 24 Lightning damage to Attacks","+135 to maximum Life","+2 to Level of all Melee Skills","11% increased Attack Speed","+23% to Fire Resistance","Adds 6 to 11 Physical Damage to Attacks"],
        helmet: ["U:Blood Price"],
        ring: ["12% increased Skill Speed while in Storm Skills you use yourself","Adds 11 to 14 Physical Damage to Attacks","+229 to Evasion Rating","+133 to maximum Life","+35% to Fire Resistance","Leech 7.56% of Physical Attack Damage as Life"],
        weapon: ["Causes 80% increased Stun Buildup","162% increased Physical Damage","Adds 38 to 52 Physical Damage","46% increased Physical Damage","+103 to Accuracy Rating","25% increased Attack Speed","+3 to Level of all Attack Skills"]
      }
    },
    {
      name: "Speed", min: 94, max: 96,
      attrs: {"str":85,"dex":25,"int":10},
      note: "Speed version without the costly jewels. Needs The Fallen Formation, Constricting Command and Ryslatha's Coil.",
      gems: [
        ["Cyclone",["Burgeon II","Brutality II","Medved's Felling","Heft","Vorana's Siege"],"set1"],
        ["Gladiator's Prowess",["Uruk's Smelting","Eroding Sands","Ancestral Advantage","Open Wound II","Rage III"],"set3"],
        ["Engage",["Rapid Attacks II","Rage III","Ancestral Call II","Charge Profusion II","Maim"],"set3"],
        ["Herald of Blood",["Magnified Area II","Life Leech III","Brutality II","Amanamu's Tithe","Culling Strike II"]],
        ["Intimidate",["Tireless","Cooldown Recovery II","Echoing Cry","Brutality II"]],
        ["Enduring Legacy",["Defiance Banner","War Banner"]],
        ["Blood of the Arena",[]],
        ["Berserk",["Vitality I","Cannibalism I"]]
      ],
      passives: ["Guts and Glory","Armed to the Teeth","Battle Dance","Perpetual Motion","Greatsword","Inspiring Leader","Tactical Retreat","Vengeful Fury","Blood Magic","Tempered Defences","Battle Trance","Iron Reflexes","Giantslayer","Heavy Blade","Momentum","Ripping Blade","Combatant","Reprisal","Off-Balancing Retort","Reverberating Parry","Sanguine Rite","Vampiric Embrace","Paranoia","Thrill of Battle","Adrenaline Rush","In the Thick of It","Frantic Fighter","Saqawal's Talon","Saqawal's Hide"],
      ascendancy: ["Formative Years","Defensive Styles","Traditions of Combat","Manifold Master","Weapon Mastery: Determination","Weapon Mastery: Conviction"],
      gear: {
        amulet: ["+120 to maximum Life","+38 to Spirit","Recover 2% of maximum Life on Kill","20% increased Global Armour, Evasion and Energy Shield","+3 to Level of all Melee Skills"],
        belt: ["U:Ryslatha's Coil"],
        body: ["U:The Fallen Formation"],
        boots: ["+140 to maximum Life","+31% to Fire Resistance","+41% to Cold Resistance","+36% to Lightning Resistance","35% increased Movement Speed","92% increased Evasion Rating"],
        gloves: ["42% increased Evasion Rating","100% increased Evasion Rating","+49 to maximum Life","+159 to maximum Life","+2 to Level of all Melee Skills","16% increased Attack Speed","+40% to Lightning Resistance"],
        helmet: ["U:Constricting Command"],
        ring: ["Adds 10 to 25 Physical Damage to Attacks","+346 to Accuracy Rating","+139 to maximum Life","+40% to Fire Resistance","Leech 7.9% of Physical Attack Damage as Life","+19% to Chaos Resistance"],
        weapon: ["Causes 80% increased Stun Buildup","54% increased Physical Damage","169% increased Physical Damage","Adds 38 to 52 Physical Damage","+123 to Accuracy Rating","25% increased Attack Speed","+3 to Level of all Attack Skills"]
      }
    },
    {
      name: "Speed High-end", min: 97, max: 100,
      attrs: {"str":85,"dex":25,"int":10},
      note: "Same speed setup with Mageblood. Stay on Speed until you own one.",
      gems: [
        ["Cyclone",["Burgeon II","Brutality II","Medved's Felling","Heft","Vorana's Siege"],"set1"],
        ["Engage",["Rapid Attacks II","Rage III","Ancestral Call II","Charge Profusion II","Maim"],"set3"],
        ["Herald of Blood",["Magnified Area II","Life Leech III","Brutality II","Amanamu's Tithe","Culling Strike II"]],
        ["Gladiator's Prowess",["Uruk's Smelting","Eroding Sands","Ancestral Advantage","Open Wound II","Rage III"],"set3"],
        ["Intimidate",["Tireless","Cooldown Recovery II","Echoing Cry","Brutality II"]],
        ["Berserk",["Vitality I","Cannibalism I"]],
        ["Blood of the Arena",[]],
        ["Enduring Legacy",["Defiance Banner","War Banner"]]
      ],
      passives: ["Guts and Glory","Armed to the Teeth","Battle Dance","Perpetual Motion","Greatsword","Inspiring Leader","Tactical Retreat","Tempered Defences","Iron Reflexes","Gem Enthusiast","Defiance","Blazing Arms","Paranoia","Cruel Methods","Giantslayer","Thrill of Battle","Heavy Blade","In the Thick of It","Blurred Motion","Momentum","Frantic Fighter","Ripping Blade","Combatant","Sanguine Rite","Vampiric Embrace","Off-Balancing Retort","Reprisal","Reverberating Parry","Battle Trance","Adrenaline Rush"],
      ascendancy: ["Formative Years","Defensive Styles","Traditions of Combat","Manifold Master","Weapon Mastery: Pinpoint","Weapon Mastery: Determination"],
      gear: {
        amulet: ["+120 to maximum Life","+38 to Spirit","Recover 2% of maximum Life on Kill","20% increased Global Armour, Evasion and Energy Shield","+3 to Level of all Melee Skills"],
        belt: ["U:Mageblood"],
        body: ["U:The Fallen Formation"],
        boots: ["+140 to maximum Life","+31% to Fire Resistance","+41% to Cold Resistance","+36% to Lightning Resistance","35% increased Movement Speed","92% increased Evasion Rating"],
        gloves: ["42% increased Evasion Rating","100% increased Evasion Rating","+49 to maximum Life","+159 to maximum Life","+2 to Level of all Melee Skills","16% increased Attack Speed","+40% to Lightning Resistance"],
        helmet: ["U:Constricting Command"],
        ring: ["Adds 10 to 25 Physical Damage to Attacks","+346 to Accuracy Rating","+139 to maximum Life","+40% to Fire Resistance","Leech 7.9% of Physical Attack Damage as Life","+19% to Chaos Resistance"],
        weapon: ["Causes 80% increased Stun Buildup","54% increased Physical Damage","169% increased Physical Damage","Adds 38 to 52 Physical Damage","+123 to Accuracy Rating","25% increased Attack Speed","+3 to Level of all Attack Skills"]
      }
    }
  ]
};
