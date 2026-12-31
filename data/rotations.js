// Skill rotations shown at the top of Skills (and one line on the over-game strip).
// Each build: "basic" is the one or two buttons you press most, "full" is the whole rotation in order.
// Stages switch by character level ("from"). Builds not listed here get a rotation worked out from their gem list.
window.ROTATIONS = [
  {
    match: /flamewall-legion|frost-legion|vaal-guard-legion|flame wall legion|frost legion|vaal guard legion/i,
    stages: [
      { from: 1, basic: 'Flame Wall while walking · Pain Offering on bosses', full: [
        'Walk toward the pack and cast Flame Wall between your minions and the enemies: every cast summons Raging Spirits.',
        'Arsonists, Warriors and later Storm and Frost Mages fight on their own.',
        'Rares and bosses: drop Pain Offering next to your minions, then keep casting Flame Wall.',
        'The Demon Magus curses for you (Elemental Weakness): no curse button.',
        'Optional zero-button: Cast on Minion Death with Flame Wall keeps the loop going once started.'
      ] }
    ]
  },
  {
    match: /storm-legion|storm legion/i,
    stages: [
      { from: 1, basic: 'Flame Wall while walking · Pain Offering on bosses', full: [
        'Until 46 it plays like Flame Wall Legion: cast Flame Wall between minions and enemies for Raging Spirits.',
        'Rares and bosses: Pain Offering next to your minions.'
      ] },
      { from: 46, basic: 'Orb of Storms where you fight · Pain Offering on bosses', full: [
        'Drop Orb of Storms where the fight is and keep moving: it shocks everything near it.',
        'The Demon Magus casts Flame Wall (spawning Raging Spirits) and Elemental Weakness for you.',
        'Storm Mages and the Frost Mage fight on their own.',
        'Rares and bosses: drop Pain Offering next to your minions, then recast Orb of Storms on the boss.'
      ] }
    ]
  },
  {
    match: /ice-shot-deadeye|ice shot deadeye/i,
    stages: [
      { from: 1, basic: 'Lightning Arrow to clear · Lightning Rod on bosses', full: [
        'Ice Shot unlocks at 14: until then clear with Lightning Arrow.',
        'Drop Lightning Rod on rares and bosses, then Lightning Arrow into it.',
        'Frost Bomb on groups and bosses to lower their cold resistance.',
        'Keep Herald of Thunder on.'
      ] },
      { from: 15, basic: 'Ice Shot to clear · Freezing Mark, then Snipe on bosses', full: [
        'Keep Herald of Ice on: frozen enemies shatter and explode.',
        'Mapping: Ice Shot into packs; Freezing Salvo on big groups.',
        'Rares and bosses: Freezing Mark on the target first.',
        'Then Snipe (hold to charge, release for a big hit), Ice Shot or Barrage between Snipes.',
        'Use the guide\'s weapon swap skills on set 2 when the guide lists them.'
      ] }
    ]
  },
  {
    match: /lightning arrow deadeye|p2-ranger|la-deadeye|fubgun-deadeye/i,
    stages: [
      { from: 1, basic: 'Lightning Arrow to clear · Lightning Rod on bosses', full: [
        'Keep Herald of Thunder on.',
        'Mapping: Lightning Arrow into packs.',
        'Rares and bosses: drop Lightning Rod, then Lightning Arrow into it.',
        'Electrocuting Arrow on bosses when the guide has it, then keep shooting.'
      ] },
      { from: 15, basic: 'Lightning Arrow to clear · Voltaic Mark, Lightning Rod on bosses', full: [
        'Keep Herald of Thunder (and later Wind Dancer) on.',
        'Mapping: Lightning Arrow into packs; Barrage for burst.',
        'Rares and bosses: Voltaic Mark on the target, drop Lightning Rod, Electrocuting Arrow, then Lightning Arrow or Barrage.',
        'From 53: Tornado Shot for extra clear. In maps the Mirage skills fire with you.'
      ] }
    ]
  },
  {
    match: /cyclone|charged slash duelist|p1-duelist|cyclone-duelist/i,
    stages: [
      { from: 1, basic: 'Charged Slash · Bloodied Blade on bosses', full: [
        'Keep Herald of Ash on; Shroud to reposition.',
        'Mapping: Charged Slash through packs.',
        'Rares and bosses: Intimidate, then Bloodied Blade for burst, Parry big hits.'
      ] },
      { from: 23, basic: 'Charged Slash · Intimidate on bosses', full: [
        'Keep Herald of Ash on.',
        'Mapping: Charged Slash; Bloodied Blade supports it.',
        'Rares and bosses: Intimidate, then Charged Slash; Parry big hits, Shroud out of danger.'
      ] },
      { from: 46, basic: 'Hold Cyclone through packs · Engage on bosses', full: [
        'Keep Herald of Blood and Attrition on; Blade Conduit to gap-close.',
        'Mapping: hold Cyclone through packs.',
        'Rares and bosses: Intimidate, Engage, then Cyclone; Gladiator\'s Prowess on weapon set 3 when the guide uses it.',
        'Parry big hits; Berserk for burst from early maps.'
      ] }
    ]
  },
  {
    match: /walking-calamity-shaman|walking calamity/i,
    stages: [
      { from: 1, basic: 'Maul to 30 Rage · Furious Slam to spend', full: [
        'Mapping: Pounce to move, Maul to build Rage, Furious Slam to clear the pack.',
        'Rares and bosses: Shockwave Totem down, then Maul until 30 Rage and Furious Slam.',
        'From Act 2, open with Ferocious Roar for instant Rage. Volcano and Frost Bomb are optional on bosses.'
      ] },
      { from: 52, basic: 'Ferocious Roar, Walking Calamity, then walk · Rampage on bosses', full: [
        'Keep Savage Fury and your herald on.',
        'Mapping: Ferocious Roar for Rage, Walking Calamity, then walk or Rampage through packs while meteors fall.',
        'Rares and bosses: Ferocious Roar, Walking Calamity, then Rampage around the boss.',
        'From maps: Lunar Assault before every second Walking Calamity, for Bhatair\'s Vengeance.'
      ] }
    ]
  },
  {
    match: /bear druid|bear-druid/i,
    stages: [
      { from: 1, basic: 'Maul to build · Furious Slam to spend', full: [
        'Keep Herald of Ash on; Pounce to move in.',
        'Mapping: Maul to build up, Furious Slam to clear the pack.',
        'Rares and bosses: Shockwave Totem down, Volcano on them, then Maul and Furious Slam.'
      ] },
      { from: 46, basic: 'Maul to build · Furious Slam, Rampage to spend', full: [
        'Keep your herald on; Pounce to move in.',
        'Mapping: Maul, then Furious Slam or Rampage.',
        'Rares and bosses: Ferocious Roar, Walking Calamity, then Rampage and Maul.'
      ] }
    ]
  }
];
