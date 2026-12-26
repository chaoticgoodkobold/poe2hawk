// Which skill gems to level first (uncut gems and Gemcutter's Prisms), per build. Shown under Skills, and the
// "Cut next" step follows this order. Skills not listed come after, in gem-list order. Skills you don't use yet are skipped.
// The order is worked out from how each skill scales: main damage first, buffs and utility last (their level barely matters).
(function () {
  const minion = (third) => [
    ['Raging Spirits', 'your main damage: each level makes every spirit hit harder and live longer'],
    ['Skeletal Arsonist', 'frontline and boss damage: minion level raises its damage and life'],
    third,
    ...[['Skeletal Frost Mage', 'Cold Exposure: more cold damage for both players'], ['Skeletal Storm Mage', 'shock: every hit from both players deals more damage']].filter((x) => x[0] !== third[0]),
    ['Demon Magus', 'its spells scale with its level, and so does the curse it casts'],
    ['Flame Wall', 'more burning damage and more fire added to projectiles that pass through'],
    ['Skeletal Warrior', 'tanks for the army: levels add life so they hold the line'],
    ['Pain Offering', 'boss buff: a little more damage per level, low priority'],
    ['Summon Infernal Hound', 'level adds damage, low priority'],
  ];
  window.GEM_PRIORITY = [
    { match: /ice-shot|Ice Shot Deadeye/i, order: [
      ['Ice Shot', 'your clear skill: each level is a big jump in damage'],
      ['Snipe', 'your boss hit: level scales the charged shot'],
      ['Tornado Shot', 'mapping clear once you use it'],
      ['Blazing Vortex', 'endgame guide damage skill from level 75: level is damage'],
      ['Lightning Arrow', 'early clear skill, until Ice Shot takes over'],
      ['Freezing Salvo', 'extra cold hits and freeze build-up'],
      ['Herald of Ice', 'shatter explosions scale with level, helps clear'],
      ['Freezing Mark', 'mark: level adds a little freeze, low priority'],
      ['Barrage', 'buff: level barely matters'],
      ['Combat Frenzy', 'buff: level barely matters'],
      ['Wind Dancer', 'buff: level barely matters'],
    ] },
    { match: /vaal-guard-legion|Vaal Guard Legion/i, order: [['Spectre: Vaal Guard', 'your main damage: spectre level raises the Guards\' damage and life'], ['Raging Spirits', 'second damage source: each level makes every spirit hit harder'], ['Demon Magus', 'its spells and curse scale with its level'], ['Ravenous Swarm', 'level adds swarm damage'], ['Flame Wall', 'more burning and more fire added to projectiles passing through, Guard grenades included'], ['Skeletal Warrior', 'tanks: levels add life'], ['Pain Offering', 'boss buff, low priority'], ['Summon Infernal Hound', 'low priority']] },
    { match: /frost-legion|Frost Legion/i, order: minion(['Skeletal Frost Mage', 'its Cold Exposure raises your partner\'s Ice Shot damage too']) },
    { match: /storm-legion|Storm Legion/i, order: [['Orb of Storms', 'your button in this build: level adds lightning damage']].concat(minion(['Skeletal Storm Mage', 'shock makes every hit from both players deal more damage'])) },
    { match: /flamewall-legion|Flame Wall Legion/i, order: minion(['Skeletal Storm Mage', 'shock makes every hit from both players deal more damage']) },
    { match: /Lightning Arrow Deadeye|lightning-arrow/i, order: [
      ['Lightning Arrow', 'your clear skill: each level is a big jump in damage'],
      ['Tornado Shot', 'mapping clear once you use it'],
      ['Electrocuting Arrow', 'boss damage'],
      ['Lightning Rod', 'extra lightning damage on the ground'],
      ['Herald of Thunder', 'its bolts scale with level, helps clear'],
      ['Voltaic Mark', 'mark: low priority'],
      ['Barrage', 'buff: level barely matters'],
      ['Wind Dancer', 'buff: level barely matters'],
      ['Ghost Dance', 'buff: level barely matters'],
    ] },
    { match: /Cyclone|Charged Slash|Duelist/i, order: [
      ['Cyclone', 'your main skill once you have it: level is damage'],
      ['Charged Slash', 'main damage until Cyclone, then boss damage'],
      ['Bloodied Blade', 'early main skill'],
      ['Sword Slash', 'early filler'],
      ['Herald of Ash', 'burn spread scales with level, helps clear'],
      ['Herald of Blood', 'explosions scale with level'],
      ['Shroud', 'utility: low priority'],
      ['Intimidate', 'utility: low priority'],
      ['Parry', 'defence: low priority'],
      ['Berserk', 'buff: level barely matters'],
    ] },
  ];
})();
