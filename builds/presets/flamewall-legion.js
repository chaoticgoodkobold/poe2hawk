// Ready-made preset: Flame Wall Legion (Raging Spirits Infernalist). Built for the overlay on 2026-12-16.
// One button: Flame Wall (castable while moving). Second button on bosses only: Pain Offering.
// How it was picked: minion and skill numbers from Path of Building PoE2's 1.0 data (repo commit of 2026-12-15),
// compared per point of Spirit, then the army mix optimised for sqrt(boss DPS x map DPS) within each stage's Spirit.
// Passive path: shortest connected route from the Witch start to the chosen notables (110 points by the endgame stage).
// Gem lists: [skill, [supports], weaponSet]. Gear mods prefixed with "!" are must-haves.

module.exports = {
  id: 'preset-flamewall-legion',
  presetId: 'flamewall-legion',
  presetLabel: 'Flame Wall Legion Infernalist (minion, 1 button)',
  label: 'P',
  className: 'Witch',
  ascendancy: 'Infernalist',
  title: 'Flame Wall Legion Infernalist',
  author: 'Claude (built from PoB 1.0 data)',
  url: '',
  classMatch: 'witch|infernalist',
  accent: '#e0603a',
  defence: 'es',
  weaponClasses: {
    'Sceptres': 'weapon',
    'Foci': 'offhand',
    'Shields': 'offhand'
  },
  weights: {
    life: 1, mana: 0.3, spirit: 3,
    res_fire: 1.4, res_cold: 1.2, res_lightning: 1.2, res_chaos: 0.8,
    str: 0.5, dex: 0.2, int: 1.0,
    ms: 4, attack_speed: 0, cast_speed: 1.5,
    flat_phys: 0, flat_lightning: 0, flat_cold: 0, flat_fire: 0, flat_chaos: 0,
    lvl_melee: 0, lvl_attack: 0, lvl_projectile: 0, lvl_bow: 0, lvl_spell: 0, lvl_minion: 35,
    minion_dmg: 1.6, minion_life: 0.8, minion_res: 0.6, minion_speed: 2, spell_dmg: 0, fire_pct: 0.2,
    crit_chance: 0, crit_dmg: 0, leech: 0, rarity: 0.4, accuracy: 0,
    arm_flat: 0.03, arm_pct: 0.1, eva_flat: 0.03, eva_pct: 0.1, es_flat: 0.3, es_pct: 0.6,
    arm_ele: 0, deflect: 0.5, mana_kill: 1, phys_pct_global: 0, lightning_pct: 0,
    ele_atk_pct: 0, proj_speed: 0, bow_dmg: 0,
    base_armour: 0.02, base_evasion: 0.02, base_es: 0.14
  },
  dpsWeights: { phys: 0.1, lightning: 0.1, cold: 0.1, fire: 0.1, chaos: 0.1, ele: 0.1 },
  uniques: ['Enfolding Dawn', 'Bones of Ullr', 'Prism Guardian'],
  optional: {
    autoWall: {
      label: 'Zero-button Flame Wall',
      note: 'Cast on Minion Death casts Flame Wall when a minion dies, and Raging Spirits die every 5 seconds, so the loop can keep itself going. Start it with one manual Flame Wall or Pain Offering. Test it in your hideout first: if your Raging Spirits stop coming back, switch it off and press Flame Wall yourself.',
      replaces: 'Flame Wall',
      steps: [
        { from: 26, gem: ['Cast on Minion Death', ['Flame Wall']] }
      ]
    }
  },
  vendor: [
    { label: 'Any act', text: '"minion skills|to spirit|movem|minions deal|minions have|maximum energy|[2-4]\\d% to.*res"' }
  ],
  tips: [
    'The one button is Flame Wall. You can cast it while walking. Every cast summons up to 2 Raging Spirits, up to 14 at once with Expendable Army and Known by All. Keep casting it in fights.',
    'Bosses: drop Pain Offering next to your minions and keep walking. The Demon Magus casts Elemental Weakness for you, so there is no curse button.',
    'Why this build: per point of Spirit, Raging Spirits give about 9 times the damage of the best Skeleton (PoB 1.0 data). Skeletons are the frontline and the boss damage under them.',
    'Muster gives 7% more damage per different reviving Undead type. The endgame army runs 6 types (Warrior, Arsonist, Storm Mage, Brute, Reaver, Cleric), so Muster is worth 42% more.',
    'Damage mix at endgame: about 60% fire (Raging Spirits, Arsonist, Hound, Flame Wall), 16% lightning (Storm Mages, which also shock) and 24% physical (Warriors, Brute, Reaver). Elemental Weakness covers fire and lightning.',
    'Keep the Rattling Sceptre from The Riverbank until you find a better one: its 2 Skeletal Warriors cost no Spirit. Do not reserve Spirit on the Skeletal Warrior gem early. Sceptre priority: minion skill levels, then Spirit, then minion damage.',
    'Leveling: cast Flame Wall between your Arsonists and the pack. Their fire bombs gain fire damage flying through it and ignite. Stand behind the wall, not in front of it.',
    'Act 1 boss hits with cold and Act 2 boss with lightning: pick up those resistances before each one.',
    'Defence is Energy Shield plus Altered Flesh. Cap fire resistance first, since Altered Flesh turns some hits into fire.',
    'Spirit is the limit at every stage. Higher gem levels cost less Spirit, so level your minion gems before you add more minions.'
  ],
  phases: [
    {
      name: 'Lvl 1-11', min: 1, max: 11,
      attrs: { str: 0, dex: 0, int: 30 },
      note: 'Warriors come free from the Rattling Sceptre. From level 6, put your 100 Spirit into Skeletal Arsonists: a level 1 gem costs 90, a level 3 gem 50, so make your first level 3 uncut gem an Arsonist and run 2. Spam Flame Wall in front of them. Raging Spirits (30 Spirit) at level 10.',
      gems: [
        ['Flame Wall', ['Ignite I', 'Rapid Casting I']],
        ['Skeletal Arsonist', ['Fire Attunement']],
        ['Skeletal Warrior', ['Meat Shield I']],
        ['Raging Spirits', ['Fire Attunement']]
      ],
      passives: ["Emboldening Lead"],
      ascendancy: [],
      tree: {"main":[4739,22419,18407,47555,39886,56935,34058,36286,14033,34553],"asc":[],"attr":[[22419,"s"],[18407,"i"],[47555,"i"],[39886,"i"],[56935,"i"],[34058,"s"]]},
      gear: {
        weapon: ['!+1 to Level of all Minion Skills', '+20 to Spirit'],
        helmet: ['+1 to Level of all Minion Skills', '+20 to maximum Life'],
        amulet: ['+1 to Level of all Minion Skills'],
        body: ['+30 to maximum Life', '+20 to maximum Energy Shield'],
        boots: ['10% increased Movement Speed', '+15% to Cold Resistance'],
        ring: ['+15% to Cold Resistance']
      }
    },
    {
      name: 'Lvl 12-25', min: 12, max: 25,
      attrs: { str: 10, dex: 0, int: 60 },
      note: '2-3 Arsonists behind Flame Wall, the sceptre\'s Warriors in front, Raging Spirits on top. First trial: Vassal of K\'Tash (Demon Magus casts Elemental Weakness for you).',
      gems: [
        ['Flame Wall', ['Ignite I', 'Rapid Casting I']],
        ['Raging Spirits', ['Feeding Frenzy I', 'Fire Attunement']],
        ['Skeletal Arsonist', ['Fire Attunement', 'Concentrated Area', 'Multishot I']],
        ['Skeletal Warrior', ['Meat Shield I']],
        ['Pain Offering', ['Magnified Area I']],
        ['Demon Magus', ['Elemental Weakness']]
      ],
      passives: ["Emboldening Lead", "Necrotised Flesh", "Gravedigger", "Expendable Army"],
      ascendancy: ["Vassal of K'Tash"],
      tree: {"main":[4739,22419,18407,47555,39886,56935,34058,36286,14033,34553,57710,40783,15358,10320,14548,59541,41905,59376,46358,30979,44733,1433,31238,48552,44495,23382,9065,752,47420],"asc":[23880,13174],"attr":[[22419,"s"],[18407,"i"],[47555,"i"],[39886,"i"],[56935,"i"],[34058,"s"],[57710,"i"],[40783,"i"],[59376,"i"],[46358,"i"],[30979,"s"],[44733,"i"],[1433,"i"],[31238,"i"],[48552,"i"],[44495,"s"],[23382,"i"]]},
      gear: {
        weapon: ['!+1 to Level of all Minion Skills', '+30 to Spirit', 'Minions deal 20% increased Damage'],
        helmet: ['+40 to maximum Life', '+30 to maximum Energy Shield'],
        body: ['+50 to maximum Life', '+40 to maximum Energy Shield'],
        boots: ['15% increased Movement Speed', '+20% to Fire Resistance'],
        ring: ['+20% to Fire Resistance', '+30 to maximum Life']
      }
    },
    {
      name: 'Lvl 26-45', min: 26, max: 45,
      attrs: { str: 25, dex: 0, int: 90 },
      note: '2 Warriors, 1 Arsonist, 1 Storm Mage (level 41) and your Infernal Hound. Muster on every Skeleton. Second trial: Loyal Hellhound.',
      gems: [
        ['Flame Wall', ['Fortress I', 'Rapid Casting I', 'Efficiency I']],
        ['Raging Spirits', ['Feeding Frenzy I', 'Muster']],
        ['Skeletal Warrior', ['Muster', 'Meat Shield I']],
        ['Skeletal Arsonist', ['Muster', 'Concentrated Area']],
        ['Skeletal Storm Mage', ['Muster', 'Elemental Army']],
        ['Summon Infernal Hound', ['Loyalty', 'Fire Exposure']],
        ['Pain Offering', ['Prolonged Duration II']],
        ['Demon Magus', ['Elemental Weakness', 'Heightened Curse']]
      ],
      passives: ["Emboldening Lead", "Necrotised Flesh", "Gravedigger", "Expendable Army", "Known by All", "Comradery", "Relentless Fallen", "Restless Dead", "Lord of Horrors"],
      ascendancy: ["Vassal of K'Tash", 'Loyal Hellhound'],
      tree: {"main":[4739,22419,18407,47555,39886,56935,34058,36286,14033,34553,57710,40783,15358,10320,14548,59541,41905,59376,46358,30979,44733,1433,31238,48552,44495,23382,9065,752,47420,59093,4140,33722,47931,32474,36025,829,19966,57079,39131,11741,30494,49938,15580,61977,61471,49153,3443,55180,10742,8357,38972,50104,37594,8983,22331,40200,61842,33240],"asc":[23880,13174,39470,17754],"attr":[[22419,"s"],[18407,"i"],[47555,"i"],[39886,"i"],[56935,"i"],[34058,"s"],[57710,"i"],[40783,"i"],[59376,"i"],[46358,"i"],[30979,"s"],[44733,"i"],[1433,"i"],[31238,"i"],[48552,"i"],[44495,"s"],[23382,"i"],[59093,"i"],[4140,"i"],[33722,"i"],[47931,"s"],[32474,"i"],[39131,"i"],[11741,"i"],[30494,"i"],[49938,"s"],[50104,"i"]]},
      gear: {
        weapon: ['!+2 to Level of all Minion Skills', '+40 to Spirit', 'Minions deal 30% increased Damage'],
        offhand: ['+40 to maximum Energy Shield', '+25% to Fire Resistance'],
        helmet: ['+1 to Level of all Minion Skills', '+50 to maximum Energy Shield', '+50 to maximum Life'],
        body: ['+30 to Spirit', '+60 to maximum Energy Shield', '+60 to maximum Life'],
        amulet: ['+20 to Spirit', '+40 to maximum Life'],
        boots: ['20% increased Movement Speed', '+25% to Fire Resistance'],
        ring: ['+25% to Fire Resistance', '+40 to maximum Life'],
        belt: ['+50 to maximum Life', '+20% to Cold Resistance']
      }
    },
    {
      name: 'Lvl 46-65', min: 46, max: 65,
      attrs: { str: 35, dex: 0, int: 120 },
      note: 'Add a Skeletal Brute and a Cleric at 52: 5 Undead types for Muster. Third trial: Altered Flesh.',
      gems: [
        ['Flame Wall', ['Fortress II', 'Rapid Casting I', 'Efficiency I']],
        ['Raging Spirits', ['Feeding Frenzy II', 'Muster', 'Minion Mastery']],
        ['Skeletal Warrior', ['Muster', 'Meat Shield I']],
        ['Skeletal Arsonist', ['Muster', 'Magnified Area II']],
        ['Skeletal Storm Mage', ['Muster', 'Elemental Army']],
        ['Skeletal Brute', ['Muster', 'Feeding Frenzy I']],
        ['Skeletal Cleric', ['Muster', 'Last Gasp']],
        ['Summon Infernal Hound', ['Loyalty', 'Fire Exposure']],
        ['Pain Offering', ['Prolonged Duration II', 'Magnified Area II']],
        ['Demon Magus', ['Elemental Weakness', 'Heightened Curse']]
      ],
      passives: ["Emboldening Lead", "Necrotised Flesh", "Gravedigger", "Expendable Army", "Known by All", "Comradery", "Relentless Fallen", "Restless Dead", "Lord of Horrors", "Vile Mending", "Bringer of Order", "Crystalline Flesh", "Profane Commander", "Growing Swarm"],
      ascendancy: ["Vassal of K'Tash", 'Loyal Hellhound', 'Altered Flesh'],
      tree: {"main":[4739,22419,18407,47555,39886,56935,34058,36286,14033,34553,57710,40783,15358,10320,14548,59541,41905,59376,46358,30979,44733,1433,31238,48552,44495,23382,9065,752,47420,59093,4140,33722,47931,32474,36025,829,19966,57079,39131,11741,30494,49938,15580,61977,61471,49153,3443,55180,10742,8357,38972,50104,37594,8983,22331,40200,61842,33240,34840,29148,11679,15885,56956,54632,36507,4725,49593,34493,65328,48565,41991,61026,15782,53675,59498,54814,28458,22393,1447,14945],"asc":[23880,13174,39470,17754,7793,18348],"attr":[[22419,"s"],[18407,"i"],[47555,"i"],[39886,"i"],[56935,"i"],[34058,"s"],[57710,"i"],[40783,"i"],[59376,"i"],[46358,"i"],[30979,"s"],[44733,"i"],[1433,"i"],[31238,"i"],[48552,"i"],[44495,"s"],[23382,"i"],[59093,"i"],[4140,"i"],[33722,"i"],[47931,"s"],[32474,"i"],[39131,"i"],[11741,"i"],[30494,"i"],[49938,"s"],[50104,"i"],[34840,"i"],[29148,"i"],[11679,"i"],[15885,"s"],[15782,"i"]]},
      gear: {
        weapon: ['!+3 to Level of all Minion Skills', '+50 to Spirit', 'Minions deal 40% increased Damage'],
        offhand: ['+1 to Level of all Minion Skills', '+60 to maximum Energy Shield', '+30% to Fire Resistance'],
        helmet: ['!+1 to Level of all Minion Skills', '+70 to maximum Energy Shield', '+60 to maximum Life'],
        body: ['+40 to Spirit', '+100 to maximum Energy Shield', '+70 to maximum Life'],
        amulet: ['+1 to Level of all Minion Skills', '+30 to Spirit', '+50 to maximum Life'],
        gloves: ['+50 to maximum Life', '+30% to Lightning Resistance'],
        boots: ['25% increased Movement Speed', '+30% to Fire Resistance'],
        ring: ['+30% to Fire Resistance', '+50 to maximum Life'],
        belt: ['+70 to maximum Life', '+30% to Cold Resistance']
      }
    },
    {
      name: 'Endgame', min: 66, max: 100,
      attrs: { str: 45, dex: 0, int: 150 },
      note: 'Full army: 3 Warriors, 3 Storm Mages, 1 Arsonist, 1 Brute, 1 Reaver, 1 Cleric (6 types, Muster 42% more) plus up to 14 Raging Spirits. Fourth trial: Beidat\'s Will (Spirit from Life).',
      gems: [
        ['Flame Wall', ['Fortress II', 'Rapid Casting I', 'Efficiency I']],
        ['Raging Spirits', ['Feeding Frenzy II', 'Muster', 'Minion Mastery']],
        ['Skeletal Warrior', ['Muster', 'Meat Shield I', 'Last Gasp']],
        ['Skeletal Storm Mage', ['Muster', 'Elemental Army', 'Feeding Frenzy I']],
        ['Skeletal Arsonist', ['Muster', 'Magnified Area II']],
        ['Skeletal Brute', ['Muster', 'Feeding Frenzy I']],
        ['Skeletal Reaver', ['Muster', 'Feeding Frenzy I']],
        ['Skeletal Cleric', ['Muster', 'Last Gasp']],
        ['Summon Infernal Hound', ['Loyalty', 'Fire Exposure', 'Elemental Army']],
        ['Pain Offering', ['Prolonged Duration II', 'Magnified Area II']],
        ['Demon Magus', ['Elemental Weakness', 'Heightened Curse']]
      ],
      passives: ["Emboldening Lead", "Necrotised Flesh", "Gravedigger", "Expendable Army", "Known by All", "Comradery", "Relentless Fallen", "Restless Dead", "Lord of Horrors", "Vile Mending", "Bringer of Order", "Crystalline Flesh", "Profane Commander", "Growing Swarm", "Deadly Swarm", "Dead can Dance", "Living Death", "Heavy Buffer", "Pure Energy", "Melding", "Eldritch Will"],
      ascendancy: ["Vassal of K'Tash", 'Loyal Hellhound', 'Altered Flesh', "Beidat's Will"],
      tree: {"main":[4739,22419,18407,47555,39886,56935,34058,36286,14033,34553,57710,40783,15358,10320,14548,59541,41905,59376,46358,30979,44733,1433,31238,48552,44495,23382,9065,752,47420,59093,4140,33722,47931,32474,36025,829,19966,57079,39131,11741,30494,49938,15580,61977,61471,49153,3443,55180,10742,8357,38972,50104,37594,8983,22331,40200,61842,33240,34840,29148,11679,15885,56956,54632,36507,4725,49593,34493,65328,48565,41991,61026,15782,53675,59498,54814,28458,22393,1447,14945,28002,32194,50558,58651,5777,47168,54521,45885,59362,50720,30523,62677,46554,48611,4271,62887,29432,4061,27491,39037,1826,60685,2254,11672,48030,62436,3215,58789,13307,3894],"asc":[23880,13174,39470,17754,7793,18348,8854,46644],"attr":[[22419,"s"],[18407,"i"],[47555,"i"],[39886,"i"],[56935,"i"],[34058,"s"],[57710,"i"],[40783,"i"],[59376,"i"],[46358,"i"],[30979,"s"],[44733,"i"],[1433,"i"],[31238,"i"],[48552,"i"],[44495,"s"],[23382,"i"],[59093,"i"],[4140,"i"],[33722,"i"],[47931,"s"],[32474,"i"],[39131,"i"],[11741,"i"],[30494,"i"],[49938,"s"],[50104,"i"],[34840,"i"],[29148,"i"],[11679,"i"],[15885,"s"],[15782,"i"],[28002,"i"],[32194,"i"],[47168,"i"],[54521,"s"],[45885,"i"],[59362,"i"],[62677,"i"],[46554,"i"],[39037,"s"],[1826,"i"],[60685,"i"],[11672,"i"]]},
      gear: {
        weapon: ['!+4 to Level of all Minion Skills', '+60 to Spirit', 'Minions deal 50% increased Damage'],
        offhand: ['+1 to Level of all Minion Skills', '+80 to maximum Energy Shield', '+35% to Fire Resistance'],
        helmet: ['!+2 to Level of all Minion Skills', '+90 to maximum Energy Shield', '+70 to maximum Life'],
        body: ['!+50 to Spirit', '+140 to maximum Energy Shield', '+80 to maximum Life'],
        amulet: ['!+1 to Level of all Minion Skills', '+40 to Spirit', '+60 to maximum Life'],
        gloves: ['+60 to maximum Life', '+35% to Lightning Resistance'],
        boots: ['30% increased Movement Speed', '+35% to Fire Resistance'],
        ring: ['Minions deal 15% increased Damage', '+35% to Fire Resistance', '+60 to maximum Life'],
        belt: ['+80 to maximum Life', '+35% to Cold Resistance']
      }
    }
  ]
};
