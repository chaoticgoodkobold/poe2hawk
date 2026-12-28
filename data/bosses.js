// Boss cards: act bosses with the resistances to have, the attacks that kill, and how to dodge them.
// Checked against 1.0 guides on 2026-12-27: pathofexile2guide.com/bosses, metabot.gg bosses, outputlag.com and iggm.com
// (Lumerius), MMOGAH (Sanctify). "one guide" marks a line only one source gave. Lines no guide covered are left out.
// zone: matched against the area name in the game log, so the card opens when you walk into the fight.
window.BOSSES = [
  { strip: [['Cold hits', 'Cold res up'], ['Fog wolves', 'Keep moving']], name: 'Count Geonor', act: 'Act 1', lvl: 15, zone: /ogham manor/i,
    res: 'Cold first, then life and armour (physical and cold hits).',
    moves: [
      ['Cold hits', 'man form, then wolf form', 'keep cold resistance up before the fight'],
      ['Fog phase', 'fog rolls in, wolves pounce', 'keep moving; the pouncing wolves hit hard'],
    ] },
  { strip: [['Phase 2 at 60%', 'Hits get faster']], name: 'Jamanra, the Abomination', act: 'Act 2', lvl: 31, zone: /dreadnought/i,
    res: 'Lightning, then life and armour (lightning and physical).',
    moves: [
      ['Phase 2 at about 60% life', 'sandstorm starts', 'expect faster, heavier hits from there'],
    ] },
  { strip: [['Lasers, grids', 'Step out of lines']], name: 'Doryani and Doryani\'s Triumph', act: 'Act 3', lvl: 45, zone: /black chambers/i,
    res: 'Lightning and fire, then physical. The Triumph construct also deals cold.',
    moves: [
      ['Lasers and lightning grids', 'flying construct phase', 'step out of the beam lines and grid squares before they fire'],
    ] },
  { strip: [['Spikes', 'Keep your distance']], name: 'Tavakai, the Chieftain', act: 'Act 4', lvl: 53, zone: /heart of the tribe/i,
    res: 'Physical first (armour, life). Guides disagree on elemental damage: one says physical only.',
    moves: [
      ['Exploding spikes', 'last phase, spikes on the ground', 'keep your distance: they explode when you are close'],
    ] },
  { strip: [['Sanctify', 'Close, then out'], ['Jump slam', 'Roll out'], ['Beam', 'Roll after pause']], name: 'Lumerius, the Saviour', act: 'Act 5', lvl: 60, zone: /square of the saviour|saviour/i,
    res: 'Fire and lightning as close to 75% as you can. His slams are physical, so life and armour too. A charm against shock or ignite helps.',
    moves: [
      ['Sanctify (three-ring slam)', 'he shouts "Sanctify!", raises his hammer, golden rings', 'rings explode outside in. Stay close for the first two, then step onto ground that already exploded before the big third blast around him'],
      ['Jump slam', 'landing spot marked on the ground', 'roll out of the mark. Can\'t be blocked'],
      ['Swing, then heavy slam', 'wide swing first', 'roll the second hit; he pauses after it'],
      ['Charged lightning beam (phase 2)', 'charges, aim follows you, short pause', 'roll right after the pause, not before. Can\'t be blocked'],
      ['Flamethrower (phase 2)', 'fire cone that turns to follow you', 'run behind him or out of its range'],
      ['Fire and lightning rings (phase 2)', 'big slam, then a ring forms', 'get outside the ring before it explodes'],
      ['Laser and fire-cone phases', 'he goes to the centre and is immune', 'don\'t attack; roll through each beam or cone edge as it reaches you'],
    ],
    note: 'He fully heals when the first bar empties; phase 2 flies and is faster. The Dec 12 hotfix lowered phase 2 damage and fixed rolls on some attacks.' },
  { strip: [['World Splitter', 'Roll out of line'], ['Swords', 'Off the portal path']], name: 'Oriana, the Fractured', act: 'Act 6', lvl: 63, zone: /oriana/i,
    res: 'Physical: armour and life.',
    moves: [
      ['World Splitter', 'a line strike', 'roll out of the line. Can\'t be blocked or parried'],
      ['Flying swords', 'swords from portals and from her', 'watch the portals and move off their path'],
    ] },
  { strip: [['Ice walls', 'Stay away'], ['Arrow rain', 'Roll out']], name: 'Asala, the Divine Sekhema', act: 'Act 6', lvl: 61, zone: /asala/i,
    res: 'Cold capped, then physical.',
    moves: [
      ['Ice walls', 'walls of ice appear', 'stay away from them before they burst outward'],
      ['Arrow rain', 'after the walls', 'roll out of it'],
    ] },
  { strip: [['Chest blast', 'Out of its line'], ['Beams', 'Step out of lines']], name: 'Doryani, the Prodigium', act: 'Act 6', lvl: 61, zone: /doryani's dream/i,
    res: 'Lightning capped, then fire.',
    moves: [
      ['Chest blast', 'a blast from his chest', 'move out of its line. Can\'t be blocked or parried'],
      ['Lightning beams and spinning laser', 'beams point out from him', 'step out of the beam lines'],
    ] },
  { strip: [['Jade', 'Leave it early'], ['Leap', 'Roll after landing']], name: 'Tavakai, the Ngakuramakoi', act: 'Act 6', lvl: 61, zone: /tavakai's dream/i,
    res: 'Mostly physical: armour and life (one guide adds fire and cold).',
    moves: [
      ['Jade on the ground', 'jade appears on the floor', 'leave it early: it explodes'],
      ['Leap earthquake', 'he leaps', 'roll after he lands'],
    ] },
  { strip: [['Rectangle pulse', 'Get out'], ['Beams', 'Keep moving'], ['Leaps', 'Keep moving']], name: 'The Beast', act: 'Act 6', lvl: 64, zone: /nexus of nightmare/i,
    res: 'All three elemental resistances capped plus physical mitigation: he uses physical, fire, cold and lightning.',
    moves: [
      ['Rectangular pulse', 'first form, a long rectangle on the ground', 'get out of the rectangle: his hardest hit'],
      ['Elemental beams', 'second form', 'keep moving, never stand still'],
      ['Leaping form', 'third form, fast leaps', 'keep moving'],
    ] },
];
