'use strict';
// Builds a co-op loot filter: a small "duo layer" that colors gear by which player it is for,
// placed on top of NeverSink's SOFT filter (MIT license, bundled in data/), which handles
// currency, gems, uniques, waystones and everything else.
// The result is a plain .filter text file, the same kind of file any filter site gives you.

const ARMOUR_CLASSES = '"Body Armours" "Boots" "Gloves" "Helmets"';
const JEWELRY_CLASSES = '"Amulets" "Belts" "Rings"';
// Only class names NeverSink's 1.0 filter uses, so the game accepts every one.
const GEAR_CLASSES = '"Body Armours" "Boots" "Bows" "Bucklers" "Crest Shields" "Crossbows" "Daggers" "Foci" "Gloves" "Helmets" "One Hand Maces" ' +
  '"One Hand Swords" "Quarterstaves" "Quivers" "Sceptres" "Spears" "Staves" "Talismans" "Targes" "Tower Shields" "Traps" "Two Hand Maces" "Two Hand Swords" "Wands"';
const DEF_KEY = { armour: 'BaseArmour', evasion: 'BaseEvasion', es: 'BaseEnergyShield', energy_shield: 'BaseEnergyShield' };
const SHARED = { rgb: [205, 160, 255], name: 'Purple' };
// Off-hand item classes as the builds name them, mapped to the class names the game's filter uses.
const OFFHAND_CLASSES = { Shields: ['Crest Shields', 'Tower Shields', 'Targes'], 'Crest Shields': ['Crest Shields'], 'Tower Shields': ['Tower Shields'], Targes: ['Targes'], Bucklers: ['Bucklers'], Foci: ['Foci'] };
// Shields come in every defence type, so they are split by the player's defence. Foci and Bucklers are not.
const SPLIT_BY_DEFENCE = new Set(['Crest Shields', 'Tower Shields', 'Targes']);

function hexToRgb(hex) {
  const m = String(hex || '').match(/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
  return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [255, 255, 255];
}
// Nearest of the color names the game accepts for minimap icons and light beams.
function colorName([r, g, b]) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  if (max - min < 30) return 'White';
  let h;
  if (max === r) h = ((g - b) / (max - min)) % 6; else if (max === g) h = (b - r) / (max - min) + 2; else h = (r - g) / (max - min) + 4;
  h = (h * 60 + 360) % 360;
  if (h < 15 || h >= 345) return 'Red';
  if (h < 45) return 'Orange';
  if (h < 70) return 'Yellow';
  if (h < 160) return 'Green';
  if (h < 200) return 'Cyan';
  if (h < 255) return 'Blue';
  if (h < 300) return 'Purple';
  return 'Pink';
}

function style(rgb, name, rare, sound) {
  const c = rgb.join(' ');
  if (rare) {
    return [
      '\tSetFontSize 42', '\tSetTextColor ' + c + ' 255', '\tSetBorderColor ' + c + ' 255', '\tSetBackgroundColor 25 20 15 235',
      '\tPlayAlertSound ' + sound + ' 300', '\tPlayEffect ' + name + ' Temp', '\tMinimapIcon 1 ' + name + ' Diamond'
    ];
  }
  return ['\tSetFontSize 36', '\tSetTextColor ' + c + ' 230', '\tSetBorderColor ' + c + ' 150'];
}

function block(comment, conds, sty) {
  return ['Show # ' + comment].concat(conds.map((c) => '\t' + c), sty).join('\n');
}

// players: [{ label, className, accent, defence, weaponClasses }]
function duoLayer(players) {
  const out = [];
  const ps = players.map((p, i) => ({
    label: p.label || 'P' + (i + 1), cls: p.className || '', rgb: hexToRgb(p.accent),
    def: DEF_KEY[p.defence] || null,
    weapons: Object.entries(p.weaponClasses || {}).filter(([, role]) => role !== 'offhand').map(([c]) => c),
    offhands: [...new Set(Object.entries(p.weaponClasses || {}).filter(([, role]) => role === 'offhand').flatMap(([c]) => OFFHAND_CLASSES[c] || []))],
    sound: i === 0 ? 1 : 3
  }));
  ps.forEach((p) => { p.name = colorName(p.rgb); });

  // Weapons each player uses (a class both use becomes shared)
  const wCount = {};
  ps.forEach((p) => p.weapons.forEach((w) => { wCount[w] = (wCount[w] || 0) + 1; }));
  const sharedW = Object.keys(wCount).filter((w) => wCount[w] > 1);
  for (const rare of [true]) {
    const rar = 'Rarity Rare';
    const extra = [];
    if (sharedW.length) out.push(block('duo: shared weapons ' + (rare ? 'rare' : 'magic'), [rar, 'Class == ' + sharedW.map((w) => '"' + w + '"').join(' ')].concat(extra), style(SHARED.rgb, SHARED.name, rare, 2)));
    for (const p of ps) {
      const own = p.weapons.filter((w) => !sharedW.includes(w));
      if (own.length) out.push(block('duo: ' + p.label + ' ' + p.cls + ' weapons ' + (rare ? 'rare' : 'magic'), [rar, 'Class == ' + own.map((w) => '"' + w + '"').join(' ')].concat(extra), style(p.rgb, p.name, rare, p.sound)));
    }
  }

  // Armour by defence type. A base with both players' defence types is shared.
  const defs = [...new Set(ps.map((p) => p.def).filter(Boolean))];

  // Off-hands. Foci and Bucklers go to whoever uses them (purple if both do). Shields go by defence type,
  // like armour, so an Energy Shield crest shield is the caster's and an Armour one is the melee player's.
  const oCount = {};
  ps.forEach((p) => p.offhands.filter((c) => !SPLIT_BY_DEFENCE.has(c)).forEach((c) => { oCount[c] = (oCount[c] || 0) + 1; }));
  const sharedO = Object.keys(oCount).filter((c) => oCount[c] > 1);
  if (sharedO.length) out.push(block('duo: shared off-hands rare', ['Rarity Rare', 'Class == ' + sharedO.map((c) => '"' + c + '"').join(' ')], style(SHARED.rgb, SHARED.name, true, 2)));
  for (const p of ps) {
    const plain = p.offhands.filter((c) => !SPLIT_BY_DEFENCE.has(c) && !sharedO.includes(c));
    if (plain.length) out.push(block('duo: ' + p.label + ' ' + p.cls + ' off-hands rare', ['Rarity Rare', 'Class == ' + plain.map((c) => '"' + c + '"').join(' ')], style(p.rgb, p.name, true, p.sound)));
    const shields = p.offhands.filter((c) => SPLIT_BY_DEFENCE.has(c));
    if (shields.length && p.def) {
      const others = defs.filter((d) => d !== p.def);
      out.push(block('duo: ' + p.label + ' ' + p.cls + ' shields rare', ['Rarity Rare', 'Class == ' + shields.map((c) => '"' + c + '"').join(' '), p.def + ' > 0'].concat(ps.length > 1 ? others.map((d) => d + ' 0') : []), style(p.rgb, p.name, true, p.sound)));
    }
  }

  for (const rare of [true]) {
    const rar = 'Rarity Rare';
    const extra = [];
    if (defs.length > 1 && ps.length > 1) {
      out.push(block('duo: shared hybrid armour ' + (rare ? 'rare' : 'magic'), [rar, 'Class == ' + ARMOUR_CLASSES].concat(defs.map((d) => d + ' > 0'), extra), style(SHARED.rgb, SHARED.name, rare, 2)));
    }
    for (const p of ps) {
      if (!p.def) continue;
      const others = defs.filter((d) => d !== p.def);
      const conds = [rar, 'Class == ' + ARMOUR_CLASSES, p.def + ' > 0'].concat(defs.length > 1 && ps.length > 1 ? others.map((d) => d + ' 0') : [], extra);
      out.push(block('duo: ' + p.label + ' ' + p.cls + ' armour ' + (rare ? 'rare' : 'magic'), conds, style(p.rgb, p.name, rare, p.sound)));
    }
  }

  // Rare jewelry is useful to everyone
  out.push(block('duo: rare jewelry (anyone)', ['Rarity Rare', 'Class == ' + JEWELRY_CLASSES], style(SHARED.rgb, SHARED.name, true, 2)));

  // Only rare and better weapons and armour. White and blue ones are hidden; jewelry, flasks, charms
  // and everything else keep NeverSink's rules. Exceptional bases (quality, sockets) were already shown above.
  out.push(['Hide # duo: normal and magic weapons and armour', '\tRarity Normal Magic', '\tClass == ' + GEAR_CLASSES].join('\n'));
  return out.join('\n\n');
}

// High value drops: items worth a Divine or more, from the weekly market scan (data/highvalue.json).
// Its colors are used by no NeverSink rule and no player. "maybe" uniques share their base with cheap ones,
// and an unidentified unique only shows its base, so they get a smaller label and another sound.
const HV_THEMES = {
  lime: { bg: '190 255 0 255', text: '0 0 0 255', edge: '255 0 150 255', beam: 'Green', icon: 'Green' },
  blackout: { bg: '0 0 0 255', text: '190 255 0 255', edge: '255 0 150 255', beam: 'Green', icon: 'Green' },
  gold: { bg: '10 30 160 255', text: '255 215 0 255', edge: '255 215 0 255', beam: 'Yellow', icon: 'Yellow' }
};
// The game rejects a whole filter over one unknown item name, so only names the base filter already uses get in.
function knownNames(baseText) {
  const set = new Set();
  for (const l of baseText.split('\n')) if (/^\s*#?\s*BaseType\b/.test(l) && !/^\s*#/.test(l)) for (const m of l.matchAll(/"([^"]+)"/g)) set.add(m[1]);
  return set;
}
function highValueLayer(hv, baseText, themeName) {
  if (!hv) return '';
  const t = HV_THEMES[themeName] || HV_THEMES.lime;
  const known = knownNames(baseText);
  const names = (list) => [...new Set((list || []).filter((n) => typeof n === 'string' && known.has(n)))].sort();
  const look = (sure) => ['\tSetFontSize ' + (sure ? 45 : 38), '\tSetTextColor ' + t.text, '\tSetBorderColor ' + t.edge, '\tSetBackgroundColor ' + t.bg,
    '\tPlayAlertSound ' + (sure ? 8 : 5) + ' 300', '\tPlayEffect ' + t.beam, '\tMinimapIcon ' + (sure ? 0 : 1) + ' ' + t.icon + ' Moon'];
  const q = (a) => a.map((n) => '"' + n + '"').join(' ');
  const sure = names(hv.uniques), items = names(hv.items), maybe = names(hv.maybeUniques).filter((n) => !sure.includes(n));
  const out = [];
  if (items.length) out.push(block('high value: currency, gems and other named items', ['BaseType == ' + q(items)], look(true)));
  for (const g of hv.uncutGems || []) {
    if (!known.has(g.name) || !(g.level >= 1 && g.level <= 20)) continue;
    out.push(block('high value: ' + g.name + ' level ' + g.level, ['GemLevel ' + (g.level === 20 ? '>= 20' : g.level), 'BaseType "' + g.name + '"'], look(true)));
  }
  if (sure.length) out.push(block('high value: uniques', ['Rarity Unique', 'BaseType == ' + q(sure)], look(true)));
  if (maybe.length) out.push(block('high value: uniques that may be the valuable one on this base', ['Rarity Unique', 'BaseType == ' + q(maybe)], look(false)));
  return out.join('\n\n');
}

function header(players, baseVersion) {
  const who = players.map((p, i) => '#   ' + (p.label || 'P' + (i + 1)) + ': ' + (p.className || '') + (p.ascendancy ? ' (' + p.ascendancy + ')' : '') + ' - ' + (p.title || '')).join('\n');
  return [
    '#===============================================================================================================',
    '# PoE2 Build Overlay - duo loot filter',
    '# Rare gear is colored by who it is for. Purple = useful to both. White and blue weapons and armour are hidden.',
    '# Everything else follows NeverSink\'s SOFT filter.',
    who,
    '# Generated: ' + new Date().toISOString().slice(0, 10) + ' from the guides in the overlay. Base: NeverSink ' + baseVersion + '.',
    '# NeverSink\'s filter: MIT License, Copyright (c) 2026 NeverSink. https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2',
    '# In game: Options > Game > Item Filter, pick this file. After an update, press the reload button next to it.',
    '#==============================================================================================================='
  ].join('\n');
}

// Insert the duo layer after NeverSink's "Exceptional Items" section, so exotic and exceptional
// bases keep NeverSink's styling and everything below is ours first.
function generate(baseText, players, hv, hvTheme) {
  const lines = baseText.replace(/\r/g, '').split('\n');
  const verLine = lines.find((l) => /^# VERSION:/.test(l)) || '';
  const baseVersion = verLine.replace(/^# VERSION:\s*/, '').trim() || 'unknown';
  const marks = lines.map((l, i) => (/^# \[\[0400\]\]/.test(l) ? i : -1)).filter((i) => i >= 0);
  let at = marks.length > 1 ? marks[1] - 1 : -1; // the second one is the real section (the first is the table of contents)
  while (at > 0 && !/^#====/.test(lines[at])) at--;
  if (at <= 0) at = lines.findIndex((l) => /^(Show|Hide)\b/.test(l));
  const hvText = highValueLayer(hv, baseText.replace(/\r/g, ''), hvTheme);
  let top = lines.findIndex((l) => /^(Show|Hide)\b/.test(l)); // above every other rule: the first match wins
  if (top < 0 || top > at) top = at;
  const bar = '#===============================================================================================================';
  const hvLayer = hvText ? [bar, '# [[VALUE]] PoE2 Build Overlay - high value drops, market scan of ' + String(hv.updated || '').slice(0, 10), bar, hvText, ''].join('\n') + '\n' : '';
  const layer = [
    '#===============================================================================================================',
    '# [[DUO]] PoE2 Build Overlay - gear by player',
    '#===============================================================================================================',
    duoLayer(players),
    ''
  ].join('\n');
  return header(players, baseVersion) + '\n\n' + lines.slice(0, top).join('\n') + '\n' + hvLayer + lines.slice(top, at).join('\n') + '\n' + layer + '\n' + lines.slice(at).join('\n') + '\n';
}

module.exports = { generate, duoLayer, highValueLayer, colorName };
