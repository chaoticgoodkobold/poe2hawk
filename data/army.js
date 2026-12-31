// Ideal number of each minion per stage for the minion presets, shown under Skills.
// "+" means more if your Spirit allows (sceptre and body armour Spirit, Beidat's Will, gem levels).
(function () {
  const RS = (n) => 'up to ' + n + ' (from your Flame Wall casts)';
  const base = {
    'Act 1': { 'Skeletal Arsonist': '1', 'Raging Spirits': RS(6), 'Skeletal Warrior': '2 (free from the Rattling Sceptre)' },
    'Act 2': { 'Skeletal Arsonist': '2', 'Raging Spirits': RS(8), 'Skeletal Warrior': '2 (sceptre)', 'Demon Magus': '1' },
    'Act 3': { 'Skeletal Arsonist': '2', 'Raging Spirits': RS(10), 'Skeletal Frost Mage': '1', 'Skeletal Storm Mage': '1 (from Lv 41)', 'Skeletal Warrior': '2 (sceptre)', 'Summon Infernal Hound': '1', 'Demon Magus': '1' }
  };
  const later = (storm, frost) => ({
    'Act 4': { 'Skeletal Arsonist': '2', 'Raging Spirits': RS(10), 'Skeletal Storm Mage': storm, 'Skeletal Frost Mage': frost, 'Skeletal Warrior': '2 (sceptre)', 'Summon Infernal Hound': '1', 'Demon Magus': '1' },
    'Act 5': { 'Skeletal Arsonist': '2', 'Raging Spirits': RS(10), 'Skeletal Storm Mage': storm, 'Skeletal Frost Mage': frost, 'Skeletal Brute': '1', 'Skeletal Cleric': '1', 'Skeletal Warrior': '2 (sceptre)', 'Summon Infernal Hound': '1', 'Demon Magus': '1' },
    'Act 6': { 'Skeletal Arsonist': '3', 'Raging Spirits': RS(12), 'Skeletal Storm Mage': storm, 'Skeletal Frost Mage': frost, 'Skeletal Cleric': '1', 'Skeletal Warrior': '2 (sceptre)', 'Summon Infernal Hound': '1', 'Demon Magus': '1' },
    'Early maps': { 'Skeletal Arsonist': '3+', 'Raging Spirits': RS(14), 'Skeletal Storm Mage': storm, 'Skeletal Frost Mage': frost, 'Skeletal Brute': '1', 'Skeletal Cleric': '1', 'Skeletal Warrior': '2 (sceptre)', 'Summon Infernal Hound': '1', 'Demon Magus': '1' },
    'Endgame': { 'Skeletal Arsonist': '4+', 'Raging Spirits': RS(14), 'Skeletal Storm Mage': storm, 'Skeletal Frost Mage': frost, 'Skeletal Brute': '1', 'Skeletal Reaver': '1', 'Skeletal Cleric': '1', 'Skeletal Warrior': '2 (sceptre)', 'Summon Infernal Hound': '1', 'Demon Magus': '1' }
  });
  const storm = {
    'Act 4': { 'Skeletal Storm Mage': '3+ (the rest of your Spirit)', 'Raging Spirits': 'up to 10 (from the Magus\'s Flame Wall)', 'Skeletal Frost Mage': '1', 'Skeletal Warrior': '2 (sceptre)', 'Summon Infernal Hound': '1', 'Demon Magus': '1' }
  };
  ['Act 5', 'Act 6', 'Early maps', 'Endgame'].forEach((k, n) => { storm[k] = Object.assign({}, storm['Act 4'], { 'Skeletal Storm Mage': (4 + n) + '+ (the rest of your Spirit)', 'Raging Spirits': 'up to ' + (n >= 2 ? 14 : 12) + ' (from the Magus\'s Flame Wall)' }); });
  window.ARMY = {
    'flamewall-legion': Object.assign({}, base, later('2', '1')),
    'frost-legion': Object.assign({}, base, later('1', '2')),
    'storm-legion': Object.assign({}, base, storm),
    // Vaal Guard spectres take the skeleton mages' Spirit from Act 3
    'vaal-guard-legion': Object.assign({}, base, Object.fromEntries(['Act 3', 'Act 4', 'Act 5', 'Act 6', 'Early maps', 'Endgame'].map((k, n) => [k, { 'Spectre: Vaal Guard': (n < 1 ? '3' : n < 3 ? '4' : '5') + '+ (as Spirit allows)', 'Raging Spirits': RS(n < 1 ? 10 : n < 3 ? 12 : 14), 'Skeletal Warrior': '2 (sceptre)', 'Summon Infernal Hound': '1', 'Demon Magus': '1' }])))
  };
  // Vaal Guard endgame stages (Dec 31): one Storm Mage and one Cleric make Muster stronger. Guard counts are estimates from Path of Building Spirit costs.
  [['Endgame', '5+ (about 10 with the full gear, all your spare Spirit)'], ['High Endgame', '7+ (about 10 with the full gear, all your spare Spirit)'], ['Top Endgame', '8+ (10 or more with the full gear, all your spare Spirit)']].forEach(([k, n]) => {
    window.ARMY['vaal-guard-legion'][k] = { 'Spectre: Vaal Guard': n, 'Raging Spirits': RS(14), 'Skeletal Storm Mage': '1', 'Skeletal Cleric': '1', 'Skeletal Warrior': '2 (sceptre)', 'Summon Infernal Hound': '1', 'Demon Magus': '1' };
  });
})();
