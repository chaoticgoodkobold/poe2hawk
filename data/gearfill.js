// Stats a guide asks for that the builds' own gear lists leave out: main weapons, quivers, off-hands and jewels, plus
// stats the guide's text names as good (also) or as no use to the build (avoid). Used only to mark stats on the item card.
// Only the kind of stat matters here, not the numbers (the jewel lines come from text that gives none).
// The Ice Shot quiver below level 60 follows the same author's Lightning Arrow leveling guide.
// Read from each guide's gear section and text on 2026-12-31. A line applies from character level `min` on.
'use strict';
const LA_AVOID = { leech: 'guide: leech is a dead stat for this build, it deals mostly elemental damage' };
const BOW_JEWEL = ['10% increased Attack Damage', '10% increased Elemental Damage', '10% increased Projectile Damage', '3% increased Attack Speed', '2% increased Movement Speed', '20% increased bonuses gained from Equipped Quiver'];
const LA_WEAPON = [
  { min: 1, lines: ['+1 to Level of all Projectile Skills', 'Adds 1 to 4 Lightning damage to Attacks', '40% increased Physical Damage'] },
  { min: 15, lines: ['40% increased Physical Damage', 'Adds 4 to 8 Physical Damage', '5% increased Attack Speed', 'Adds 1 to 16 Lightning Damage', '+1 to Level of all Projectile Skills'] },
  { min: 28, lines: ['65% increased Physical Damage', '5% increased Attack Speed', '+1 to Level of all Projectile Skills'] },
  { min: 65, lines: ['155% increased Physical Damage', 'Adds 21 to 36 Physical Damage', 'Adds 1 to 48 Lightning Damage', '+2 to Level of all Attack Skills'] },
  { min: 85, lines: ['170% increased Physical Damage', 'Adds 26 to 44 Physical Damage', 'Adds 1 to 48 Lightning Damage', '14% increased Attack Speed', '+2 to Level of all Attack Skills'] }
];
const LA_QUIVER = [
  { min: 1, lines: ['Adds 1 to 4 Lightning damage to Attacks', '+1 to Level of all Projectile Skills'] },
  { min: 15, lines: ['Adds 6 to 10 Fire damage to Attacks', 'Adds 1 to 4 Lightning damage to Attacks', '+1 to Level of all Projectile Skills'] },
  { min: 28, lines: ['Adds 6 to 10 Fire damage to Attacks', 'Adds 1 to 4 Lightning damage to Attacks', '+1 to Level of all Projectile Skills', '31% increased Damage with Bow Skills'] },
  { min: 53, lines: ['5% increased Attack Speed', 'Adds 1 to 41 Lightning damage to Attacks', '+1 to Level of all Projectile Skills', '26% increased Damage with Bow Skills'] },
  { min: 65, lines: ['Adds 1 to 60 Lightning damage to Attacks', '14% increased Attack Speed', '36% increased Projectile Speed', '+1 to Level of all Projectile Skills', '36% increased Damage with Bow Skills'] }
];
module.exports = {
  'cyclone-duelist-build-leveling-starter': {
    slots: {
      weapon: [
        { min: 1, lines: ['Adds 1 to 4 Physical Damage'] },
        { min: 70, lines: ['11% increased Attack Speed', '135% increased Physical Damage', 'Adds 16 to 28 Physical Damage', '+2 to Level of all Melee Skills'] },
        { min: 85, lines: ['!155% increased Physical Damage', '!Adds 21 to 36 Physical Damage', '!+3 to Level of all Melee Skills', '25% increased Attack Speed'] }
      ],
      offhand: [{ min: 1, lines: ['26% increased Evasion Rating'] }]
    },
    also: ['leech', 'es', 'spirit', 'accuracy', 'stun_build']
  },
  'lightning-arrow-farmer-fubgun': { slots: { weapon: LA_WEAPON, quiver: LA_QUIVER, jewel: [{ min: 1, lines: BOW_JEWEL }] }, also: ['crit_chance', 'crit_dmg', 'rarity', 'es'], avoid: LA_AVOID },
  'fubgun-deadeye-leveling': { slots: { weapon: LA_WEAPON.slice(0, 3), quiver: LA_QUIVER.slice(0, 4) }, also: ['es'], avoid: LA_AVOID },
  'ice-shot-deadeye': {
    slots: {
      quiver: [
        { min: 1, lines: LA_QUIVER[0].lines }, { min: 15, lines: LA_QUIVER[1].lines }, { min: 28, lines: LA_QUIVER[2].lines },
        { min: 60, lines: ['14% increased Attack Speed', 'Adds 16 to 25 Cold damage to Attacks', '36% increased Projectile Speed', '+1 to Level of all Projectile Skills', '36% increased Damage with Bow Skills'] }
      ],
      jewel: [{ min: 1, lines: BOW_JEWEL }]
    },
    also: ['crit_chance', 'crit_dmg', 'rarity', 'es']
  },
  'phylaris-duelist-swords': { slots: {}, also: ['leech', 'stun_build'], avoid: { spirit: 'guide: no extra Spirit needed on gear' } },
  'ruetoo-whirling-assault-squire-knight': {
    slots: {
      weapon: [
        { min: 56, lines: ['Allies in your Presence deal 75% increased Damage', 'Allies in your Presence deal 1 to 30 added Attack Lightning Damage', '39% increased Spirit'] },
        { min: 65, lines: ['44% increased Spirit', 'Allies in your Presence deal 20 to 34 added Attack Fire Damage', 'Allies in your Presence deal 2 to 57 added Attack Lightning Damage', 'Allies in your Presence deal 24 to 37 added Attack Cold Damage', 'Allies in your Presence have 38% increased Critical Hit Chance', 'Aura Skills have 19% increased Magnitudes'] },
        { min: 88, lines: ['34% increased Spirit', 'Allies in your Presence deal 24 to 37 added Attack Cold Damage', 'Allies in your Presence deal 1 to 66 added Attack Lightning Damage', 'Allies in your Presence have 38% increased Critical Hit Chance', 'Allies in your Presence have 36% increased Critical Damage Bonus', 'Allies in your Presence deal 103% increased Damage', 'Aura Skills have 19% increased Magnitudes'] }
      ],
      offhand: [
        { min: 56, lines: ['+146 to maximum Life', '+18 to Strength', '+25% to Fire Resistance'] },
        { min: 65, lines: ['+174 to Armour', '101% increased Armour', '+146 to maximum Life', '+26% of Armour also applies to Elemental Damage', '+26 to Strength', '+2% to all Maximum Elemental Resistances'] }
      ]
    },
    also: ['str', 'int', 'rarity', 'max_res', 'phys_red']
  }
};
