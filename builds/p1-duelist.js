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
    "Ryslatha's Coil", "Berek's Pass", "Berek's Respite", "The Taming"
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
      name: 'Endgame', min: 85, max: 100,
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
    }
  ]
};
