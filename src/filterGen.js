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
// hybrid defences (e.g. the Druid's Armour and Energy Shield bodies) as two keys
const DEF_PAIR = { armour_es: ['BaseArmour', 'BaseEnergyShield'], armour_evasion: ['BaseArmour', 'BaseEvasion'], evasion_es: ['BaseEvasion', 'BaseEnergyShield'] };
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

// Al, Dec 30: the text keeps the item's own rarity colour (rare yellow, unique orange) so rarity reads at a glance;
// the character's colour is the border. One border per item, so gear two characters could use shows the best match only.
const RARE_TEXT = '255 255 119';
const UNIQUE_TEXT = '255 135 35'; // brighter than the game's own unique orange (Al, Dec 30), still clear of rare yellow and the Ranger's gold
function style(rgb, name, rare, sound) {
  const c = rgb.join(' ');
  if (rare) {
    return [
      '\tSetFontSize 42', '\tSetTextColor ' + RARE_TEXT + ' 255', '\tSetBorderColor ' + c + ' 255', '\tSetBackgroundColor 25 20 15 235',
      '\tPlayAlertSound ' + sound + ' 300', '\tPlayEffect ' + name + ' Temp', '\tMinimapIcon 1 ' + name + ' Diamond'
    ];
  }
  return ['\tSetFontSize 36', '\tSetTextColor ' + c + ' 230', '\tSetBorderColor ' + c + ' 150'];
}

// Gear that fits more than one character: the best match's border only (Al, Dec 30, "Best match only").
function style2(a, b, sound) { return style(a.rgb, a.name, true, sound); }
// A unique a character's endgame build uses (matched by base): big unique-colour text, that character's border.
function uniqueStyle(p) {
  return ['\tSetFontSize 45', '\tSetTextColor ' + UNIQUE_TEXT + ' 255', '\tSetBorderColor ' + p.rgb.join(' ') + ' 255', '\tSetBackgroundColor 30 18 8 240',
    '\tPlayAlertSound ' + p.sound + ' 300', '\tPlayEffect ' + p.name, '\tMinimapIcon 0 ' + p.name + ' Star'];
}
function block(comment, conds, sty) {
  return ['Show # ' + comment].concat(conds.map((c) => '\t' + c), sty).join('\n');
}

// players: [{ label, className, accent, defence, weaponClasses }]
function duoLayer(players, known) {
  const out = [];
  const ps = players.map((p, i) => ({
    label: p.label || 'P' + (i + 1), cls: p.className || '', rgb: p.rgb || hexToRgb(p.accent),
    def: DEF_KEY[p.defence] || null, pair: DEF_PAIR[p.defence] || null,
    weapons: [...new Set(Object.entries(p.weaponClasses || {}).filter(([, role]) => role !== 'offhand').map(([c]) => c).concat(p.squire ? ['Quarterstaves'] : []))],
    offhands: [...new Set(Object.entries(p.weaponClasses || {}).filter(([, role]) => role === 'offhand').flatMap(([c]) => OFFHAND_CLASSES[c] || []))],
    sound: [1, 3, 4, 6][i] || 3,
    bases: [...new Set((p.uniqueBases || []).filter((n) => !known || known.has(n)))]
  }));
  ps.forEach((p) => { p.name = colorName(p.rgb); });

  // Uniques each character's endgame build uses (a filter can only see the base, so this is "may be the one")
  const claimedU = new Set();
  for (const p of ps) {
    const mine = p.bases.filter((n) => !claimedU.has(n)); mine.forEach((n) => claimedU.add(n));
    if (mine.length) out.push(block('duo: uniques ' + p.label + ' ' + p.cls + ' may want', ['Rarity Unique', 'BaseType == ' + mine.map((n) => '"' + n + '"').join(' ')], uniqueStyle(p)));
  }

  // Weapons each player uses (a class both use becomes shared)
  const wCount = {};
  ps.forEach((p) => p.weapons.forEach((w) => { wCount[w] = (wCount[w] || 0) + 1; }));
  const sharedW = Object.keys(wCount).filter((w) => wCount[w] > 1);
  for (const rare of [true]) {
    const rar = 'Rarity Rare';
    const extra = [];
    for (const w of sharedW) { const who = ps.filter((p) => p.weapons.includes(w)); out.push(block('duo: ' + w + ' for ' + who.map((p) => p.label).join(' and '), [rar, 'Class == "' + w + '"'], style2(who[0], who[1], who[0].sound))); }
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
  for (const c of sharedO) { const who = ps.filter((p) => p.offhands.includes(c)); out.push(block('duo: ' + c + ' for ' + who.map((p) => p.label).join(' and '), ['Rarity Rare', 'Class == "' + c + '"'], style2(who[0], who[1], who[0].sound))); }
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
    // characters who wear a hybrid base (Armour and Energy Shield, ...) get those bases first
    const ALLK = ['BaseArmour', 'BaseEvasion', 'BaseEnergyShield'];
    const pairs = {};
    ps.filter((p) => p.pair).forEach((p) => { const k = p.pair.join('+'); (pairs[k] = pairs[k] || []).push(p); });
    for (const k of Object.keys(pairs)) {
      const who = pairs[k], keys = k.split('+'), third = ALLK.filter((x) => !keys.includes(x));
      out.push(block('duo: ' + who.map((p) => p.label).join(' and ') + ' hybrid armour', [rar, 'Class == ' + ARMOUR_CLASSES].concat(keys.map((x) => x + ' > 0'), third.map((x) => x + ' 0')), who.length > 1 ? style2(who[0], who[1], who[0].sound) : style(who[0].rgb, who[0].name, true, who[0].sound)));
    }
    // other hybrid bases: each pair of characters with different single defence types; the earlier one colours the text
    for (let a = 0; a < ps.length; a++) for (let b = a + 1; b < ps.length; b++) {
      const A = ps[a], B = ps[b]; if (!A.def || !B.def || A.def === B.def || A.pair || B.pair) continue;
      out.push(block('duo: hybrid armour for ' + A.label + ' and ' + B.label, [rar, 'Class == ' + ARMOUR_CLASSES, A.def + ' > 0', B.def + ' > 0'], style2(A, B, A.sound)));
    }
    // single defence bases: one rule per defence type; two characters on the same type share it (second one as the border)
    const single = ps.filter((p) => p.def && !p.pair);
    const sdefs = [...new Set(single.map((p) => p.def))];
    for (const d of sdefs) {
      const who = single.filter((p) => p.def === d);
      const conds = [rar, 'Class == ' + ARMOUR_CLASSES, d + ' > 0'].concat(ps.length > 1 ? ALLK.filter((x) => x !== d).map((x) => x + ' 0') : [], extra);
      out.push(block('duo: ' + who.map((p) => p.label + ' ' + p.cls).join(' and ') + ' armour rare', conds, who.length > 1 ? style2(who[0], who[1], who[0].sound) : style(who[0].rgb, who[0].name, rare, who[0].sound)));
    }
  }

  // Rare jewelry is useful to everyone
  out.push(block('duo: rare jewelry (anyone)', ['Rarity Rare', 'Class == ' + JEWELRY_CLASSES], ps.length > 1 ? style2(ps[0], ps[1], 2) : style(ps[0].rgb, ps[0].name, true, 2)));

  // Only rare and better weapons and armour. White and blue ones are hidden; jewelry, flasks, charms
  // and everything else keep NeverSink's rules. Exceptional bases (quality, sockets) were already shown above.
  out.push(['Hide # duo: normal and magic weapons and armour', '\tRarity Normal Magic', '\tClass == ' + GEAR_CLASSES].join('\n'));
  return out.join('\n\n');
}

// High value drops: items worth 1 Exalted or more (1 Divine and up louder), from the market scan (data/highvalue-1ex.json).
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
function highValueLayer(hv, baseText, themeName, players) {
  if (!hv) return '';
  const t = HV_THEMES[themeName] || HV_THEMES.lime;
  const known = knownNames(baseText);
  const names = (list) => [...new Set((list || []).filter((n) => typeof n === 'string' && known.has(n)))].sort();
  // Same green for everything worth 1 Exalted and up; 1 Divine and up is louder: bigger text and its own sound
  // (Al, Dec 30). The list's "divine" part holds the 1 Divine tier. First match wins, uniques before items
  // (Abyss Tablet and the like are both); a "maybe" unique keeps the maybe sound but is never smaller than plain green.
  const look = (size, sound, icon) => ['\tSetFontSize ' + size, '\tSetTextColor ' + t.text, '\tSetBorderColor ' + t.edge, '\tSetBackgroundColor ' + t.bg,
    '\tPlayAlertSound ' + sound + ' 300', '\tPlayEffect ' + t.beam, '\tMinimapIcon ' + icon + ' ' + t.icon + ' Moon'];
  const L = { divine: look(45, 6, 0), divineMaybe: look(40, 5, 1), value: look(40, 8, 1), maybe: look(36, 5, 2) };
  // Valuable uniques keep the unique colour on a dark green label, with the border of the character whose build uses
  // that base, lime when none does (Al, Dec 30). Currency, gems and other items keep the solid lime label.
  const who = (players || []).map((p) => ({ label: p.label, rgb: p.rgb || hexToRgb(p.accent), bases: new Set(p.uniqueBases || []) }));
  const uLook = (size, sound, icon, edge) => ['\tSetFontSize ' + size, '\tSetTextColor ' + UNIQUE_TEXT + ' 255', '\tSetBorderColor ' + edge + ' 255', '\tSetBackgroundColor 6 42 14 245',
    '\tPlayAlertSound ' + sound + ' 300', '\tPlayEffect ' + t.beam, '\tMinimapIcon ' + icon + ' ' + t.icon + ' Star'];
  const uBlocks = (list, tag, size, sound, icon) => {
    const r = []; const left = new Set(list);
    for (const w of who) { const mine = list.filter((n) => left.has(n) && w.bases.has(n)); mine.forEach((n) => left.delete(n)); if (mine.length) r.push(block('high value' + tag + ' for ' + w.label, ['Rarity Unique', 'BaseType == ' + q(mine)], uLook(size, sound, icon, w.rgb.join(' ')))); }
    if (left.size) r.push(block('high value' + tag, ['Rarity Unique', 'BaseType == ' + q([...left])], uLook(size, sound, icon, '190 255 0')));
    return r;
  };
  const q = (a) => a.map((n) => '"' + n + '"').join(' ');
  const D = hv.divine || {};
  const dU = names(D.uniques), dM = names(D.maybeUniques).filter((n) => !dU.includes(n)), dI = names(D.items);
  const pU = names(hv.uniques).filter((n) => !dU.includes(n) && !dM.includes(n));
  const pM = names(hv.maybeUniques).filter((n) => !dU.includes(n) && !dM.includes(n) && !pU.includes(n));
  const pI = names(hv.items).filter((n) => !dI.includes(n));
  const gems = (list, sty, tag, skip) => { const r = []; for (const g of list || []) { if (!g || !known.has(g.name) || !(g.level >= 1 && g.level <= 20) || (skip && skip.has(g.name + g.level))) continue; r.push(block('high value' + tag + ': ' + g.name + ' level ' + g.level, ['GemLevel ' + (g.level === 20 ? '>= 20' : g.level), 'BaseType "' + g.name + '"'], sty)); } return r; };
  const dG = new Set((D.uncutGems || []).map((g) => g && g.name + g.level));
  const out = [];
  out.push(...uBlocks(dU, ' 1 Divine+: uniques', 45, 6, 0));
  out.push(...uBlocks(dM, ' 1 Divine+: uniques that may be the valuable one on this base', 40, 5, 1));
  if (dI.length) out.push(block('high value 1 Divine+: currency, gems and other named items', ['BaseType == ' + q(dI)], L.divine));
  out.push(...gems(D.uncutGems, L.divine, ' 1 Divine+'));
  out.push(...uBlocks(pU, ': uniques', 40, 8, 1));
  out.push(...uBlocks(pM, ': uniques that may be the valuable one on this base', 36, 5, 2));
  if (pI.length) out.push(block('high value: currency, gems and other named items', ['BaseType == ' + q(pI)], L.value));
  out.push(...gems(hv.uncutGems, L.value, '', dG));
  return out.join('\n\n');
}

function header(players, baseVersion, hv) {
  const divOnly = hv && hv.divine && !hv.items && !hv.uniques;
  const who = players.map((p, i) => '#   ' + (p.label || 'P' + (i + 1)) + ': ' + (p.className || '') + (p.ascendancy ? ' (' + p.ascendancy + ')' : '') + ' - ' + (p.title || '')).join('\n');
  return [
    '#===============================================================================================================',
    '# PoE2 Build Overlay - duo loot filter',
    '# Rare gear keeps its yellow text; the border shows which character it is for (the best match when two could use it). Uniques a build uses: big unique text, that character\'s border. ' + (divOnly ? 'Lime = worth 1 Divine and up' : 'Lime = worth 1 Exalted and up, bigger and louder from 1 Divine') + '; valuable uniques show on dark green.',
    '# White and blue weapons and armour are hidden.',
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
  const known = knownNames(baseText.replace(/\r/g, ''));
  const hvText = highValueLayer(hv, baseText.replace(/\r/g, ''), hvTheme, players);
  let top = lines.findIndex((l) => /^(Show|Hide)\b/.test(l)); // above every other rule: the first match wins
  if (top < 0 || top > at) top = at;
  const bar = '#===============================================================================================================';
  const hvLayer = hvText ? [bar, '# [[VALUE]] PoE2 Build Overlay - high value drops, market scan of ' + String(hv.updated || '').slice(0, 10), bar, hvText, ''].join('\n') + '\n' : '';
  const layer = [
    '#===============================================================================================================',
    '# [[DUO]] PoE2 Build Overlay - gear by player',
    '#===============================================================================================================',
    duoLayer(players, known),
    ''
  ].join('\n');
  return header(players, baseVersion, hv) + '\n\n' + lines.slice(0, top).join('\n') + '\n' + hvLayer + lines.slice(top, at).join('\n') + '\n' + layer + '\n' + lines.slice(at).join('\n') + '\n';
}

module.exports = { generate, duoLayer, highValueLayer, colorName };
