// Ready-made preset: Frost Legion, Flame Wall Legion tuned for an Ice Shot partner. Based on Flame Wall Legion (Raging Spirits Infernalist). Built for the overlay on 2026-12-16.
// One button: Flame Wall (castable while moving). Second button on bosses only: Pain Offering.
// How it was picked: minion and skill numbers from Path of Building PoE2's 1.0 data (repo commit of 2026-12-15),
// compared per point of Spirit, then the army mix optimised for sqrt(boss DPS x map DPS) within each stage's Spirit.
// Passive path: shortest connected route from the Witch start to the chosen notables (one stage per act, 110 points by endgame; tuned for clear speed).
// Gem lists: [skill, [supports], weaponSet]. Gear mods prefixed with "!" are must-haves.

module.exports = {
  id: 'preset-frost-legion',
  presetId: 'frost-legion',
  presetLabel: 'Frost Legion Infernalist (Flame Wall Legion tuned for a cold partner, 1 button)',
  label: 'P',
  className: 'Witch',
  ascendancy: 'Infernalist',
  title: 'Frost Legion Infernalist',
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
    life: 2, mana: 0.3, spirit: 3,
    res_fire: 2.4, res_cold: 2.1, res_lightning: 2.1, res_chaos: 1.2,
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
  uniques: ['Enfolding Dawn', 'Bones of Ullr', 'Deathrattle', 'Prism Guardian'],
  charms: [['Dousing Charm', 'Altered Flesh lets cold and lightning hits ignite you'], ['Thawing Charm', 'freeze can lock you in place until you die']],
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
    'The one button is Flame Wall. You can cast it while walking. Every cast summons up to 2 Raging Spirits, more at once with Expendable Army. Keep casting it in fights.',
    'Bosses: drop Pain Offering next to your minions and keep walking. The Demon Magus casts Elemental Weakness for you, so there is no curse button.',
    'Demon Magus casts the spells socketed in it (you pay half their mana) and gets 15% more damage per different spell. Living Bomb is a fire spell, so since 1.0.0c every Magus cast also spawns Raging Spirits. Bonestorm adds boss damage once you have the socket.',
    'Why this build: per point of Spirit, Raging Spirits give about 9 times the damage of the best Skeleton (PoB 1.0 data). Skeletons are the frontline and the boss damage under them.',
    'Muster gives 7% more damage per different reviving Undead type. Arsonists stay the main skeleton the whole way; Storm Mage, Brute, Reaver and Cleric come in one each and Frost Mages in two (chill and Cold Exposure for you and your partner), mainly for Muster types. Endgame: 7 types, 49% more.',
    'Damage mix at endgame: mostly fire (Raging Spirits, 4 Arsonists, Hound, Flame Wall), some lightning from the Storm Mage (which shocks), cold from two Frost Mages (which chill, freeze and apply Cold Exposure) and a little physical from Brute and Reaver. Elemental Weakness covers fire, cold and lightning.',
    'Keep the Rattling Sceptre from The Riverbank until you find a better one: its 2 Skeletal Warriors cost no Spirit. Do not reserve Spirit on the Skeletal Warrior gem early. Sceptre priority: minion skill levels, then Spirit, then minion damage.',
    'Leveling: cast Flame Wall between your Arsonists and the pack. Their fire bombs gain fire damage flying through it and ignite. Stand behind the wall, not in front of it.',
    'Act 1 boss hits with cold and Act 2 boss with lightning: pick up those resistances before each one.',
    'Defence order: resistances to 75% first (fire before the others, since Altered Flesh turns some hits into fire), then life, then Energy Shield.',
    'Chaos resistance: aim for 40%+ by early maps and 60% at endgame (amulet, belt, rings). Altered Flesh turns part of physical hits into chaos, so it pays off.',
    'In maps, the top 1.0 minion guide (Maxroll) spends leftover Spirit on Bind Spectre: Vaal Guard (bomb variant). Treat it as the mapping upgrade once the army below is complete.',
    'Off-hand: a focus with Energy Shield and resistances (Deathrattle is a good early pick), or a Str/Int crest shield if you want block over Intelligence.',
    'Passives from Act 6 on lean defensive: Heavy Buffer, Dampening Shield and Pure Energy come early, Glazed Flesh and Enhanced Barrier in early maps. Deadly Swarm was dropped for this.',
    'Duo with a cold partner (Ice Shot Deadeye): Elemental Weakness from the Demon Magus and Cold Exposure from two Frost Mages lower cold resistance for his arrows, and Frost Mage chill and freeze help him shatter packs. The Storm Mage keeps shock up, which makes enemies take more damage from both of you.',
    'Spirit is the limit at every stage. Higher gem levels cost less Spirit, so level your minion gems before you add more minions.'
  ],
  phases: [
    {
      name: "Act 1 (lvl 1-15)", min: 1, max: 15,
      attrs: {str: 0, dex: 0, int: 30},
      note: "Warriors come free from the Rattling Sceptre. Level 6: one Skeletal Arsonist (make your first level 3 uncut gem the Arsonist, 50 Spirit). Level 10: Raging Spirits (30 Spirit). Spam Flame Wall between the Arsonist and the pack while you walk. Grab cold resistance before Count Geonor.",
      gems: [["Flame Wall", ["Ignite I", "Rapid Casting I"]], ["Skeletal Arsonist", ["Fire Attunement"]], ["Raging Spirits", ["Fire Attunement"]], ["Skeletal Warrior", ["Meat Shield I"]]],
      passives: ["Emboldening Lead", "Necrotised Flesh"],
      ascendancy: [],
      tree: {"main":[4739,22419,18407,47555,39886,56935,34058,36286,14033,34553,57710,40783,15358,10320,14548,59541],"asc":[],"attr":[[22419,"s"],[18407,"i"],[47555,"i"],[39886,"i"],[56935,"i"],[34058,"s"],[57710,"i"],[40783,"i"]]},
      gear: {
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
      name: "Act 2 (lvl 16-32)", min: 16, max: 32,
      attrs: {str: 10, dex: 0, int: 55},
      note: "Second Arsonist as soon as the gem is level 5+ (47 Spirit each). Feeding Frenzy on Raging Spirits and Magnified Area on Arsonists for clear. First trial (Sekhemas, Act 2): Vassal of K'Tash, then give the Demon Magus Elemental Weakness at 22 so you never press a curse. Pain Offering at 14 is your boss button. Lightning resistance before Jamanra.",
      gems: [["Flame Wall", ["Ignite I", "Rapid Casting I"]], ["Raging Spirits", ["Feeding Frenzy I", "Fire Attunement"]], ["Skeletal Arsonist", ["Fire Attunement", "Magnified Area I"]], ["Skeletal Warrior", ["Meat Shield I"]], ["Pain Offering", ["Magnified Area I"]], ["Demon Magus", ["Elemental Weakness"]]],
      passives: ["Emboldening Lead", "Necrotised Flesh", "Gravedigger", "Expendable Army"],
      ascendancy: ["Vassal of K'Tash"],
      tree: {"main":[4739,22419,18407,47555,39886,56935,34058,36286,14033,34553,57710,40783,15358,10320,14548,59541,41905,59376,46358,30979,44733,1433,31238,48552,44495,23382,9065,752,47420],"asc":[23880,13174],"attr":[[22419,"s"],[18407,"i"],[47555,"i"],[39886,"i"],[56935,"i"],[34058,"s"],[57710,"i"],[40783,"i"],[59376,"i"],[46358,"i"],[30979,"s"],[44733,"i"],[1433,"i"],[31238,"i"],[48552,"i"],[44495,"s"],[23382,"i"]]},
      gear: {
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
      name: "Act 3 (lvl 33-45)", min: 33, max: 45,
      attrs: {str: 15, dex: 0, int: 80},
      note: "Muster goes on everything now (7% more per Undead type). Keep 2 Arsonists, add Infernal Hound from Loyal Hellhound (second trial). Add a Frost Mage now (it unlocks at 14) and a Storm Mage at 41: 2 Arsonists, 1 Frost Mage, 1 Storm Mage and sceptre Warriors are 4 Muster types (28% more). Frost chills and freezes, Storm shocks. Wildfire on Flame Wall spreads ignites through packs.",
      gems: [["Flame Wall", ["Wildfire", "Rapid Casting I"]], ["Raging Spirits", ["Feeding Frenzy I", "Muster"]], ["Skeletal Arsonist", ["Muster", "Magnified Area I"]], ["Skeletal Storm Mage", ["Muster", "Elemental Army"]], ["Skeletal Frost Mage", ["Muster", "Elemental Army"]], ["Skeletal Warrior", ["Muster", "Meat Shield I"]], ["Summon Infernal Hound", ["Searing Flame I", "Fire Exposure"]], ["Pain Offering", ["Prolonged Duration I"]], ["Demon Magus", ["Elemental Weakness", "Living Bomb"]]],
      passives: ["Emboldening Lead", "Necrotised Flesh", "Gravedigger", "Expendable Army", "Bringer of Order", "Growing Swarm", "Relentless Fallen", "Restless Dead"],
      ascendancy: ["Vassal of K'Tash", "Loyal Hellhound"],
      tree: {"main":[4739,22419,18407,47555,39886,56935,34058,36286,14033,34553,57710,40783,15358,10320,14548,59541,41905,59376,46358,30979,44733,1433,31238,48552,44495,23382,9065,752,47420,59093,4140,33722,47931,32474,39131,11741,30494,49938,3443,55180,10742,8357,38972,48565,65328,34493,49593,4725,14945,4456,28458,22393,1447],"asc":[23880,13174,39470,17754],"attr":[[22419,"s"],[18407,"i"],[47555,"i"],[39886,"i"],[56935,"i"],[34058,"s"],[57710,"i"],[40783,"i"],[59376,"i"],[46358,"i"],[30979,"s"],[44733,"i"],[1433,"i"],[31238,"i"],[48552,"i"],[44495,"s"],[23382,"i"],[59093,"i"],[4140,"i"],[33722,"i"],[47931,"s"],[32474,"i"],[39131,"i"],[11741,"i"],[30494,"i"],[49938,"s"],[4456,"i"]]},
      gear: {
        weapon: ["!+2 to Level of all Minion Skills", "+40 to Spirit", "Minions deal 20% increased Damage"],
        offhand: ["+25% to Fire Resistance", "+40 to maximum Life", "+40 to maximum Energy Shield"],
        helmet: ["+50 to maximum Life", "+1 to Level of all Minion Skills"],
        amulet: ["+1 to Level of all Minion Skills", "+25 to Spirit"],
        body: ["+60 to maximum Life", "+60 to maximum Energy Shield"],
        boots: ["+25% to Fire Resistance", "20% increased Movement Speed"],
        ring: ["+25% to Cold Resistance", "+30 to maximum Life"],
        belt: ["+40 to maximum Life"]
      }
    },
    {
      name: "Act 4 (lvl 46-54)", min: 46, max: 54,
      attrs: {str: 20, dex: 0, int: 95},
      note: "Second Frost Mage now (2 Arsonists, 1 Storm Mage, 2 Frost Mages, sceptre Warriors). With an Ice Shot Deadeye partner, chill, freeze and Cold Exposure from the Frost Mages raise his damage as well as yours; the Storm Mage keeps shock up, which boosts every hit. Magnified Area II on Arsonists once you have it. Third trial: Altered Flesh; cap fire resistance first since it turns some hits into fire.",
      gems: [["Flame Wall", ["Wildfire", "Rapid Casting I", "Efficiency I"]], ["Raging Spirits", ["Feeding Frenzy I", "Muster"]], ["Skeletal Arsonist", ["Muster", "Magnified Area II"]], ["Skeletal Storm Mage", ["Muster", "Elemental Army"]], ["Skeletal Frost Mage", ["Muster", "Cold Exposure"]], ["Skeletal Warrior", ["Muster", "Meat Shield I"]], ["Summon Infernal Hound", ["Searing Flame I", "Fire Exposure"]], ["Pain Offering", ["Prolonged Duration II"]], ["Demon Magus", ["Elemental Weakness", "Living Bomb"]]],
      passives: ["Emboldening Lead", "Necrotised Flesh", "Gravedigger", "Expendable Army", "Bringer of Order", "Growing Swarm", "Relentless Fallen", "Restless Dead", "Lord of Horrors", "Vile Mending"],
      ascendancy: ["Vassal of K'Tash", "Loyal Hellhound"],
      tree: {"main":[4739,22419,18407,47555,39886,56935,34058,36286,14033,34553,57710,40783,15358,10320,14548,59541,41905,59376,46358,30979,44733,1433,31238,48552,44495,23382,9065,752,47420,59093,4140,33722,47931,32474,39131,11741,30494,49938,3443,55180,10742,8357,38972,48565,65328,34493,49593,4725,14945,4456,28458,22393,1447,33240,61842,40200,22331,8983,37594,50104,36507,54632,56956,15885,11679,29148,34840],"asc":[23880,13174,39470,17754],"attr":[[22419,"s"],[18407,"i"],[47555,"i"],[39886,"i"],[56935,"i"],[34058,"s"],[57710,"i"],[40783,"i"],[59376,"i"],[46358,"i"],[30979,"s"],[44733,"i"],[1433,"i"],[31238,"i"],[48552,"i"],[44495,"s"],[23382,"i"],[59093,"i"],[4140,"i"],[33722,"i"],[47931,"s"],[32474,"i"],[39131,"i"],[11741,"i"],[30494,"i"],[49938,"s"],[4456,"i"],[50104,"i"],[15885,"s"],[11679,"i"],[29148,"i"],[34840,"i"]]},
      gear: {
        weapon: ["!+3 to Level of all Minion Skills", "+40 to Spirit", "Minions deal 30% increased Damage"],
        offhand: ["+30% to Fire Resistance", "+50 to maximum Life", "+60 to maximum Energy Shield"],
        helmet: ["+60 to maximum Life", "+1 to Level of all Minion Skills"],
        amulet: ["+1 to Level of all Minion Skills", "+30 to Spirit"],
        body: ["+80 to maximum Energy Shield", "+30 to Spirit"],
        boots: ["+30% to Fire Resistance", "25% increased Movement Speed"],
        ring: ["+30% to Cold Resistance", "+40 to maximum Life"],
        gloves: ["+30% to Lightning Resistance"],
        belt: ["+50 to maximum Life"]
      }
    },
    {
      name: "Act 5 (lvl 55-61)", min: 55, max: 61,
      attrs: {str: 30, dex: 0, int: 110},
      note: "Brute and Cleric unlock at 52: add one of each for 6 Undead types (Muster 42% more). Army: 2 Arsonists, 1 Storm Mage, 2 Frost Mages, 1 Brute, 1 Cleric, sceptre Warriors. Get the +40 Spirit Gemcrust Skull (Blighted Crypt off The Hallowed Tombs); it pays for the third Arsonist in Act 6.",
      gems: [["Flame Wall", ["Wildfire", "Rapid Casting I", "Efficiency I"]], ["Raging Spirits", ["Feeding Frenzy II", "Muster"]], ["Skeletal Arsonist", ["Muster", "Magnified Area II"]], ["Skeletal Storm Mage", ["Muster", "Elemental Army"]], ["Skeletal Frost Mage", ["Muster", "Cold Exposure"]], ["Skeletal Brute", ["Muster", "Feeding Frenzy I"]], ["Skeletal Cleric", ["Muster", "Last Gasp"]], ["Skeletal Warrior", ["Muster", "Meat Shield I"]], ["Summon Infernal Hound", ["Searing Flame I", "Fire Exposure"]], ["Pain Offering", ["Prolonged Duration II"]], ["Demon Magus", ["Elemental Weakness", "Living Bomb", "Bonestorm"]]],
      passives: ["Emboldening Lead", "Necrotised Flesh", "Gravedigger", "Expendable Army", "Bringer of Order", "Growing Swarm", "Relentless Fallen", "Restless Dead", "Lord of Horrors", "Vile Mending", "Crystalline Flesh", "Profane Commander", "Holy Protector"],
      ascendancy: ["Vassal of K'Tash", "Loyal Hellhound", "Altered Flesh"],
      tree: {"main":[4739,22419,18407,47555,39886,56935,34058,36286,14033,34553,57710,40783,15358,10320,14548,59541,41905,59376,46358,30979,44733,1433,31238,48552,44495,23382,9065,752,47420,59093,4140,33722,47931,32474,39131,11741,30494,49938,3443,55180,10742,8357,38972,48565,65328,34493,49593,4725,14945,4456,28458,22393,1447,33240,61842,40200,22331,8983,37594,50104,36507,54632,56956,15885,11679,29148,34840,61026,41991,54814,59498,53675,15782,23078,54964],"asc":[23880,13174,39470,17754,7793,18348],"attr":[[22419,"s"],[18407,"i"],[47555,"i"],[39886,"i"],[56935,"i"],[34058,"s"],[57710,"i"],[40783,"i"],[59376,"i"],[46358,"i"],[30979,"s"],[44733,"i"],[1433,"i"],[31238,"i"],[48552,"i"],[44495,"s"],[23382,"i"],[59093,"i"],[4140,"i"],[33722,"i"],[47931,"s"],[32474,"i"],[39131,"i"],[11741,"i"],[30494,"i"],[49938,"s"],[4456,"i"],[50104,"i"],[15885,"s"],[11679,"i"],[29148,"i"],[34840,"i"],[15782,"i"]]},
      gear: {
        weapon: ["!+3 to Level of all Minion Skills", "+50 to Spirit", "Minions deal 40% increased Damage"],
        offhand: ["+30% to Fire Resistance", "+60 to maximum Life", "+60 to maximum Energy Shield"],
        helmet: ["!+1 to Level of all Minion Skills", "+60 to maximum Life", "+70 to maximum Energy Shield"],
        body: ["+70 to maximum Life", "+100 to maximum Energy Shield", "+40 to Spirit"],
        amulet: ["+13% to Chaos Resistance", "+50 to maximum Life", "+1 to Level of all Minion Skills", "+30 to Spirit"],
        gloves: ["+30% to Lightning Resistance", "+50 to maximum Life"],
        boots: ["+30% to Fire Resistance", "25% increased Movement Speed"],
        ring: ["+30% to Fire Resistance", "+50 to maximum Life"],
        belt: ["+13% to Chaos Resistance", "+30% to Cold Resistance", "+70 to maximum Life"]
      }
    },
    {
      name: "Act 6 (lvl 62-65)", min: 62, max: 65,
      attrs: {str: 35, dex: 0, int: 125},
      note: "Swap the Brute for a third Arsonist (3 Arsonists, 1 Storm Mage, 2 Frost Mages, 1 Cleric): more area clear for the same Spirit. Minion Mastery on Raging Spirits once you have it.",
      gems: [["Flame Wall", ["Wildfire", "Rapid Casting II", "Efficiency I"]], ["Raging Spirits", ["Feeding Frenzy II", "Muster", "Minion Mastery"]], ["Skeletal Arsonist", ["Muster", "Magnified Area II"]], ["Skeletal Storm Mage", ["Muster", "Elemental Army"]], ["Skeletal Frost Mage", ["Muster", "Cold Exposure"]], ["Skeletal Cleric", ["Muster", "Last Gasp"]], ["Skeletal Warrior", ["Muster", "Meat Shield I"]], ["Summon Infernal Hound", ["Searing Flame I", "Fire Exposure"]], ["Pain Offering", ["Prolonged Duration II", "Magnified Area II"]], ["Demon Magus", ["Elemental Weakness", "Living Bomb", "Bonestorm"]]],
      passives: ["Emboldening Lead", "Necrotised Flesh", "Gravedigger", "Expendable Army", "Bringer of Order", "Growing Swarm", "Relentless Fallen", "Restless Dead", "Lord of Horrors", "Vile Mending", "Crystalline Flesh", "Profane Commander", "Holy Protector", "Silent Guardian", "Heavy Buffer", "Dampening Shield", "Pure Energy"],
      ascendancy: ["Vassal of K'Tash", "Loyal Hellhound", "Altered Flesh"],
      tree: {"main":[4739,22419,18407,47555,39886,56935,34058,36286,14033,34553,57710,40783,15358,10320,14548,59541,41905,59376,46358,30979,44733,1433,31238,48552,44495,23382,9065,752,47420,59093,4140,33722,47931,32474,39131,11741,30494,49938,3443,55180,10742,8357,38972,48565,65328,34493,49593,4725,14945,4456,28458,22393,1447,33240,61842,40200,22331,8983,37594,50104,36507,54632,56956,15885,11679,29148,34840,61026,41991,54814,59498,53675,15782,23078,54964,17229,27491,4061,29432,9642,517,39037,2254,14666],"asc":[23880,13174,39470,17754,7793,18348],"attr":[[22419,"s"],[18407,"i"],[47555,"i"],[39886,"i"],[56935,"i"],[34058,"s"],[57710,"i"],[40783,"i"],[59376,"i"],[46358,"i"],[30979,"s"],[44733,"i"],[1433,"i"],[31238,"i"],[48552,"i"],[44495,"s"],[23382,"i"],[59093,"i"],[4140,"i"],[33722,"i"],[47931,"s"],[32474,"i"],[39131,"i"],[11741,"i"],[30494,"i"],[49938,"s"],[4456,"i"],[50104,"i"],[15885,"s"],[11679,"i"],[29148,"i"],[34840,"i"],[15782,"i"],[39037,"i"]]},
      gear: {
        weapon: ["!+3 to Level of all Minion Skills", "+50 to Spirit", "Minions deal 40% increased Damage"],
        offhand: ["+30% to Fire Resistance", "+60 to maximum Life", "+60 to maximum Energy Shield"],
        helmet: ["!+1 to Level of all Minion Skills", "+60 to maximum Life", "+70 to maximum Energy Shield"],
        body: ["+70 to maximum Life", "+100 to maximum Energy Shield", "+40 to Spirit"],
        amulet: ["+15% to Chaos Resistance", "+50 to maximum Life", "+1 to Level of all Minion Skills", "+30 to Spirit"],
        gloves: ["+30% to Lightning Resistance", "+50 to maximum Life"],
        boots: ["+30% to Fire Resistance", "25% increased Movement Speed"],
        ring: ["+30% to Fire Resistance", "+50 to maximum Life"],
        belt: ["+15% to Chaos Resistance", "+30% to Cold Resistance", "+70 to maximum Life"]
      }
    },
    {
      name: "Early maps (lvl 66-80)", min: 66, max: 80,
      attrs: {str: 40, dex: 0, int: 140},
      note: "Fourth trial: Beidat's Will (Spirit from Life). Bring the Brute back: 3 Arsonists, 1 Storm Mage, 2 Frost Mages, 1 Brute, 1 Cleric. Upgrade the sceptre for minion levels and Spirit before anything else.",
      gems: [["Flame Wall", ["Wildfire", "Rapid Casting II", "Efficiency I"]], ["Raging Spirits", ["Feeding Frenzy II", "Muster", "Minion Mastery"]], ["Skeletal Arsonist", ["Muster", "Magnified Area II"]], ["Skeletal Storm Mage", ["Muster", "Elemental Army"]], ["Skeletal Frost Mage", ["Muster", "Cold Exposure"]], ["Skeletal Brute", ["Muster", "Feeding Frenzy I"]], ["Skeletal Cleric", ["Muster", "Last Gasp"]], ["Skeletal Warrior", ["Muster", "Meat Shield I"]], ["Summon Infernal Hound", ["Searing Flame I", "Fire Exposure", "Elemental Army"]], ["Pain Offering", ["Prolonged Duration II", "Magnified Area II"]], ["Demon Magus", ["Elemental Weakness", "Living Bomb", "Bonestorm"]]],
      passives: ["Emboldening Lead", "Necrotised Flesh", "Gravedigger", "Expendable Army", "Bringer of Order", "Growing Swarm", "Relentless Fallen", "Restless Dead", "Lord of Horrors", "Vile Mending", "Crystalline Flesh", "Profane Commander", "Dead can Dance", "Living Death", "Heavy Buffer", "Pure Energy", "Holy Protector", "Silent Guardian", "Dampening Shield", "Glazed Flesh", "Enhanced Barrier"],
      ascendancy: ["Vassal of K'Tash", "Loyal Hellhound", "Altered Flesh", "Beidat's Will"],
      tree: {"main":[4739,22419,18407,47555,39886,56935,34058,36286,14033,34553,57710,40783,15358,10320,14548,59541,41905,59376,46358,30979,44733,1433,31238,48552,44495,23382,9065,752,47420,59093,4140,33722,47931,32474,39131,11741,30494,49938,3443,55180,10742,8357,38972,48565,65328,34493,49593,4725,14945,4456,28458,22393,1447,33240,61842,40200,22331,8983,37594,50104,36507,54632,56956,15885,11679,29148,34840,61026,41991,54814,59498,53675,15782,23078,54964,17229,27491,4061,29432,9642,517,39037,2254,14666,30523,50720,59362,45885,54521,47168,62887,4271,48611,46554,62677,23939,51797,22141,44299,49455,13537,44871],"asc":[23880,13174,39470,17754,7793,18348,8854,46644],"attr":[[22419,"s"],[18407,"i"],[47555,"i"],[39886,"i"],[56935,"i"],[34058,"s"],[57710,"i"],[40783,"i"],[59376,"i"],[46358,"i"],[30979,"s"],[44733,"i"],[1433,"i"],[31238,"i"],[48552,"i"],[44495,"s"],[23382,"i"],[59093,"i"],[4140,"i"],[33722,"i"],[47931,"s"],[32474,"i"],[39131,"i"],[11741,"i"],[30494,"i"],[49938,"s"],[4456,"i"],[50104,"i"],[15885,"s"],[11679,"i"],[29148,"i"],[34840,"i"],[15782,"i"],[39037,"s"],[59362,"i"],[45885,"i"],[54521,"s"],[47168,"i"],[46554,"i"],[62677,"i"]]},
      gear: {
        weapon: ["!+4 to Level of all Minion Skills", "+60 to Spirit", "Minions deal 50% increased Damage"],
        offhand: ["+35% to Fire Resistance", "+70 to maximum Life", "+80 to maximum Energy Shield"],
        helmet: ["!+2 to Level of all Minion Skills", "+70 to maximum Life", "+90 to maximum Energy Shield"],
        body: ["!+50 to Spirit", "+80 to maximum Life", "+140 to maximum Energy Shield"],
        amulet: ["!+1 to Level of all Minion Skills", "+20% to Chaos Resistance", "+60 to maximum Life", "+40 to Spirit"],
        gloves: ["+35% to Lightning Resistance", "+60 to maximum Life"],
        boots: ["+35% to Fire Resistance", "30% increased Movement Speed"],
        ring: ["+35% to Fire Resistance", "+60 to maximum Life", "Minions deal 15% increased Damage"],
        belt: ["+20% to Chaos Resistance", "+35% to Cold Resistance", "+80 to maximum Life"]
      }
    },
    {
      name: "Endgame (81+)", min: 81, max: 100,
      attrs: {str: 45, dex: 0, int: 150},
      note: "Arsonist army: 4 Arsonists, 1 Storm Mage, 2 Frost Mages, 1 Brute, 1 Reaver, 1 Cleric (plus sceptre Warriors if your sceptre grants them) and up to 14 Raging Spirits. Seven Undead types keep Muster at 49% more.",
      gems: [["Flame Wall", ["Wildfire", "Rapid Casting II", "Efficiency I"]], ["Raging Spirits", ["Feeding Frenzy II", "Muster", "Minion Mastery"]], ["Skeletal Arsonist", ["Muster", "Magnified Area II", "Fire Exposure"]], ["Skeletal Storm Mage", ["Muster", "Elemental Army"]], ["Skeletal Frost Mage", ["Muster", "Cold Exposure"]], ["Skeletal Brute", ["Muster", "Feeding Frenzy I"]], ["Skeletal Reaver", ["Muster", "Feeding Frenzy I"]], ["Skeletal Cleric", ["Muster", "Last Gasp"]], ["Skeletal Warrior", ["Muster", "Meat Shield I"]], ["Summon Infernal Hound", ["Searing Flame I", "Fire Exposure", "Elemental Army"]], ["Pain Offering", ["Prolonged Duration II", "Magnified Area II"]], ["Demon Magus", ["Elemental Weakness", "Living Bomb", "Bonestorm"]]],
      passives: ["Emboldening Lead", "Necrotised Flesh", "Gravedigger", "Expendable Army", "Bringer of Order", "Growing Swarm", "Relentless Fallen", "Restless Dead", "Lord of Horrors", "Vile Mending", "Crystalline Flesh", "Profane Commander", "Dead can Dance", "Living Death", "Heavy Buffer", "Pure Energy", "Melding", "Eldritch Will", "Holy Protector", "Silent Guardian", "Dampening Shield", "Glazed Flesh", "Enhanced Barrier"],
      ascendancy: ["Vassal of K'Tash", "Loyal Hellhound", "Altered Flesh", "Beidat's Will"],
      tree: {"main":[4739,22419,18407,47555,39886,56935,34058,36286,14033,34553,57710,40783,15358,10320,14548,59541,41905,59376,46358,30979,44733,1433,31238,48552,44495,23382,9065,752,47420,59093,4140,33722,47931,32474,39131,11741,30494,49938,3443,55180,10742,8357,38972,48565,65328,34493,49593,4725,14945,4456,28458,22393,1447,33240,61842,40200,22331,8983,37594,50104,36507,54632,56956,15885,11679,29148,34840,61026,41991,54814,59498,53675,15782,23078,54964,17229,27491,4061,29432,9642,517,39037,2254,14666,30523,50720,59362,45885,54521,47168,62887,4271,48611,46554,62677,23939,51797,22141,44299,49455,13537,44871,3215,62436,48030,11672,3894,13307,58789],"asc":[23880,13174,39470,17754,7793,18348,8854,46644],"attr":[[22419,"s"],[18407,"i"],[47555,"i"],[39886,"i"],[56935,"i"],[34058,"s"],[57710,"i"],[40783,"i"],[59376,"i"],[46358,"i"],[30979,"s"],[44733,"i"],[1433,"i"],[31238,"i"],[48552,"i"],[44495,"s"],[23382,"i"],[59093,"i"],[4140,"i"],[33722,"i"],[47931,"s"],[32474,"i"],[39131,"i"],[11741,"i"],[30494,"i"],[49938,"s"],[4456,"i"],[50104,"i"],[15885,"s"],[11679,"i"],[29148,"i"],[34840,"i"],[15782,"i"],[39037,"s"],[59362,"i"],[45885,"i"],[54521,"s"],[47168,"i"],[46554,"i"],[62677,"i"],[11672,"i"]]},
      gear: {
        weapon: ["!+4 to Level of all Minion Skills", "+60 to Spirit", "Minions deal 50% increased Damage"],
        offhand: ["+35% to Fire Resistance", "+70 to maximum Life", "+80 to maximum Energy Shield"],
        helmet: ["!+2 to Level of all Minion Skills", "+70 to maximum Life", "+90 to maximum Energy Shield"],
        body: ["!+50 to Spirit", "+80 to maximum Life", "+140 to maximum Energy Shield"],
        amulet: ["!+1 to Level of all Minion Skills", "+25% to Chaos Resistance", "+60 to maximum Life", "+40 to Spirit"],
        gloves: ["+35% to Lightning Resistance", "+60 to maximum Life"],
        boots: ["+35% to Fire Resistance", "30% increased Movement Speed"],
        ring: ["+35% to Fire Resistance", "+60 to maximum Life", "Minions deal 15% increased Damage"],
        belt: ["+25% to Chaos Resistance", "+35% to Cold Resistance", "+80 to maximum Life"]
      }
    }
  ]
};
