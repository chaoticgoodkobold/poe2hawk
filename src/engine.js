// Item parsing and build scoring. Pure functions, no game access.
// Input is the text PoE2 itself puts on the clipboard when a player presses Ctrl+C on an item.

'use strict';

const SEP = /^-{6,}$/;

const SLOT_BY_CLASS = {
  'Amulets': 'amulet', 'Rings': 'ring', 'Belts': 'belt', 'Gloves': 'gloves',
  'Boots': 'boots', 'Body Armours': 'body', 'Helmets': 'helmet', 'Jewels': 'jewel',
  'Quivers': 'quiver'
};

const SLOT_LABEL = {
  amulet: 'Amulet', ring: 'Ring', belt: 'Belt', gloves: 'Gloves', boots: 'Boots',
  body: 'Body', helmet: 'Helmet', jewel: 'Jewel', quiver: 'Quiver',
  weapon: 'Weapon', weapon3: 'Weapon set 3', offhand: 'Off-hand'
};

const ARMOUR_SLOTS = new Set(['body', 'helmet', 'gloves', 'boots', 'offhand']);

// ---------- parsing ----------

function parseItem(text) {
  if (typeof text !== 'string') return null;
  const raw = text.replace(/\r/g, '').trim();
  if (!/^Item Class: /m.test(raw) || !/^Rarity: /m.test(raw)) return null;

  const sections = [];
  let cur = [];
  for (const line of raw.split('\n')) {
    const l = line.trim();
    if (SEP.test(l)) { if (cur.length) sections.push(cur); cur = []; continue; }
    if (l) cur.push(l);
  }
  if (cur.length) sections.push(cur);
  if (!sections.length) return null;

  const head = sections[0];
  const item = {
    itemClass: '', rarity: '', name: '', base: '',
    props: {}, req: { level: 0, str: 0, dex: 0, int: 0 },
    itemLevel: 0, mods: [], corrupted: false, unidentified: false, raw
  };
  const names = [];
  for (const l of head) {
    let m;
    if ((m = l.match(/^Item Class: (.+)$/))) item.itemClass = m[1];
    else if ((m = l.match(/^Rarity: (.+)$/))) item.rarity = m[1];
    else names.push(l);
  }
  item.name = names[0] || '';
  item.base = names[1] || names[0] || '';

  for (let i = 1; i < sections.length; i++) {
    const sec = sections[i];
    if (sec[0] === 'Requirements:') {
      for (const l of sec.slice(1)) {
        const m = l.match(/^(Level|Str|Dex|Int): (\d+)/);
        if (m) item.req[m[1].toLowerCase()] = +m[2];
      }
      continue;
    }
    // PoE2 sometimes inlines requirements on one line
    if (/^Requires: /.test(sec[0])) {
      const s = sec[0];
      const lv = s.match(/Level (\d+)/); if (lv) item.req.level = +lv[1];
      for (const [k, re] of [['str', /(\d+) Str/], ['dex', /(\d+) Dex/], ['int', /(\d+) Int/]]) {
        const m = s.match(re); if (m) item.req[k] = +m[1];
      }
      continue;
    }
    const il = sec[0].match(/^Item Level: (\d+)/);
    if (il) { item.itemLevel = +il[1]; continue; }

    for (const l of sec) {
      if (l === 'Corrupted') { item.corrupted = true; continue; }
      if (l === 'Unidentified') { item.unidentified = true; continue; }
      if (/^\{.*\}$/.test(l)) continue; // advanced copy tier headers
      if (/^Note: /.test(l)) continue;
      const pm = l.match(/^([A-Za-z' ]+): (.+)$/);
      if (pm && !/^Adds /.test(l)) { item.props[pm[1]] = pm[2]; continue; }
      const clean = l.replace(/\s*\((implicit|rune|enchant|crafted|fractured|desecrated|augmented|unmet)\)\s*/gi, '').trim()
      const cleanText = stripRanges(clean);
      const isImplicit = /\(implicit\)/i.test(l);
      const isSocketed = /\((rune|enchant)\)/i.test(l); // from runes or enchants, not an affix slot
      item.mods.push({ text: cleanText, implicit: isImplicit, socketed: isSocketed });
    }
  }
  return item;
}

// ---------- stat extraction ----------

const RES = { Fire: 'res_fire', Cold: 'res_cold', Lightning: 'res_lightning', Chaos: 'res_chaos' };
const ATTR = { Strength: 'str', Dexterity: 'dex', Intelligence: 'int' };

function addStat(out, key, val) { out[key] = (out[key] || 0) + val; }

// Returns list of {key, value, local} for one mod line.
// Advanced copies show roll ranges: "+27(20-30)% to Fire Resistance". Keep only the rolled value.
function stripRanges(text) { return String(text).replace(/\(-?[\d.]+\s*[-\u2013]\s*-?[\d.]+\)/g, '').replace(/\s{2,}/g, ' ').trim(); }

function statsFromLine(text) {
  const t = stripRanges(text);
  const out = [];
  let m;
  const push = (key, value, local) => out.push({ key, value, local: !!local });

  if ((m = t.match(/^\+(\d+) to maximum Life/i))) push('life', +m[1]);
  else if ((m = t.match(/^\+(\d+) to maximum Mana/i))) push('mana', +m[1]);
  else if ((m = t.match(/^\+(\d+) to maximum Energy Shield/i))) push('es_flat', +m[1], true);
  else if ((m = t.match(/^(\d+)% increased (?:maximum )?Energy Shield$/i))) push('es_pct', +m[1], true);
  else if ((m = t.match(/^\+(\d+) to Evasion Rating$/i))) push('eva_flat', +m[1], true);
  else if ((m = t.match(/^(\d+)% increased Evasion Rating$/i))) push('eva_pct', +m[1], true);
  else if ((m = t.match(/^\+(\d+) to Armour$/i))) push('arm_flat', +m[1], true);
  else if ((m = t.match(/^(\d+)% increased Armour$/i))) push('arm_pct', +m[1], true);
  else if ((m = t.match(/^(\d+)% increased Armour and Evasion$/i))) { push('arm_pct', +m[1], true); push('eva_pct', +m[1], true); }
  else if ((m = t.match(/^(\d+)% increased Armour and Energy Shield$/i))) { push('arm_pct', +m[1], true); push('es_pct', +m[1], true); }
  else if ((m = t.match(/^(\d+)% increased Evasion and Energy Shield$/i))) { push('eva_pct', +m[1], true); push('es_pct', +m[1], true); }
  else if ((m = t.match(/^\+(\d+) to Armour and Evasion Rating$/i))) { push('arm_flat', +m[1], true); push('eva_flat', +m[1], true); }
  else if ((m = t.match(/^\+(\d+)% to all Elemental Resistances/i))) { push('res_fire', +m[1]); push('res_cold', +m[1]); push('res_lightning', +m[1]); }
  else if ((m = t.match(/^\+(\d+)% to (Fire|Cold|Lightning) and (Fire|Cold|Lightning) Resistances/i))) { push(RES[cap(m[2])], +m[1]); push(RES[cap(m[3])], +m[1]); }
  else if ((m = t.match(/^\+(\d+)% to (Fire|Cold|Lightning|Chaos) Resistance/i))) push(RES[cap(m[2])], +m[1]);
  else if ((m = t.match(/^\+(\d+) to all Attributes/i))) { push('str', +m[1]); push('dex', +m[1]); push('int', +m[1]); }
  else if ((m = t.match(/^\+(\d+) to (Strength|Dexterity|Intelligence) and (Strength|Dexterity|Intelligence)$/i))) { push(ATTR[cap(m[2])], +m[1]); push(ATTR[cap(m[3])], +m[1]); }
  else if ((m = t.match(/^\+(\d+) to (Strength|Dexterity|Intelligence)$/i))) push(ATTR[cap(m[2])], +m[1]);
  else if ((m = t.match(/^(\d+)% increased Movement Speed/i))) push('ms', +m[1]);
  else if ((m = t.match(/^(\d+)% increased Attack Speed/i))) push('attack_speed', +m[1], true);
  else if ((m = t.match(/^Adds (\d+) to (\d+) (Physical|Fire|Cold|Lightning|Chaos) [Dd]amage( to Attacks)?/i))) {
    const el = m[3].toLowerCase();
    push('flat_' + (el === 'physical' ? 'phys' : el), (+m[1] + +m[2]) / 2, !m[4]);
  }
  else if ((m = t.match(/^\+(\d+) to Level of all (Melee|Projectile|Attack|Bow|Spell|Minion) Skills/i))) push('lvl_' + m[2].toLowerCase(), +m[1]);
  else if ((m = t.match(/^(\d+)% increased Spell Damage/i))) push('spell_dmg', +m[1]);
  else if ((m = t.match(/^(\d+)% increased Cast Speed/i))) push('cast_speed', +m[1]);
  else if ((m = t.match(/^Minions deal (\d+)% increased Damage/i))) push('minion_dmg', +m[1]);
  else if ((m = t.match(/^Minions have (\d+)% increased maximum Life/i))) push('minion_life', +m[1]);
  else if ((m = t.match(/^Minions have \+(\d+)% to all Elemental Resistances/i))) push('minion_res', +m[1]);
  else if ((m = t.match(/^Minions have (\d+)% increased (?:Attack and Cast )?Speed/i))) push('minion_speed', +m[1]);
  else if ((m = t.match(/^(\d+)% increased (Cold|Fire|Chaos) Damage$/i))) push(m[2].toLowerCase() + '_pct', +m[1]);
  else if ((m = t.match(/^\+(\d+) to Spirit/i))) push('spirit', +m[1]);
  else if ((m = t.match(/^(\d+)% increased Critical Hit Chance/i))) push('crit_chance', +m[1], true);
  else if ((m = t.match(/^\+([\d.]+)% to Critical Hit Chance/i))) push('crit_chance', +m[1] * 10, true);
  else if ((m = t.match(/^(\d+)% increased Critical (?:Damage Bonus|Strike Multiplier)/i))) push('crit_dmg', +m[1]);
  else if ((m = t.match(/^(\d+)% increased Rarity of Items found/i))) push('rarity', +m[1]);
  else if ((m = t.match(/^Leeches ([\d.]+)% of Physical (?:Attack )?Damage as Life/i))) push('leech', +m[1] * 10);
  else if ((m = t.match(/^Gain (\d+) Mana per Enemy Killed/i))) push('mana_kill', +m[1] / 3);
  else if ((m = t.match(/^Recover (\d+)% of maximum Mana on Kill/i))) push('mana_kill', +m[1] * 5);
  else if ((m = t.match(/^(\d+)% increased Projectile Speed/i))) push('proj_speed', +m[1]);
  else if ((m = t.match(/^(\d+)% increased Damage with Bow Skills/i))) push('bow_dmg', +m[1]);
  else if ((m = t.match(/^(\d+)% increased Elemental Damage with Attacks/i))) push('ele_atk_pct', +m[1]);
  else if ((m = t.match(/^(\d+)% increased Lightning Damage$/i))) push('lightning_pct', +m[1]);
  else if ((m = t.match(/^(\d+)% increased Physical Damage$/i))) push('phys_pct', +m[1], true);
  else if ((m = t.match(/^Gain Deflection Rating equal to (\d+)% of Evasion Rating/i))) push('deflect', +m[1]);
  else if ((m = t.match(/^(\d+)% of Armour also applies to Elemental Damage/i))) push('arm_ele', +m[1]);
  else if ((m = t.match(/^\+(\d+) to Accuracy Rating/i))) push('accuracy', +m[1]);
  return out;
}

function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); }

function parseRange(s) {
  if (!s) return 0;
  let total = 0;
  for (const m of String(s).matchAll(/(\d+)-(\d+)/g)) total += (+m[1] + +m[2]) / 2;
  return total;
}

function weaponDps(item, dw) {
  const aps = parseFloat(item.props['Attacks per Second']) || 0;
  if (!aps) return { total: 0, weighted: 0, parts: {} };
  const parts = {
    phys: parseRange(item.props['Physical Damage']),
    fire: parseRange(item.props['Fire Damage']),
    cold: parseRange(item.props['Cold Damage']),
    lightning: parseRange(item.props['Lightning Damage']),
    chaos: parseRange(item.props['Chaos Damage']),
    ele: parseRange(item.props['Elemental Damage'])
  };
  let total = 0, weighted = 0;
  for (const [k, v] of Object.entries(parts)) {
    total += v * aps;
    weighted += v * aps * (dw[k] != null ? dw[k] : 0.7);
  }
  return { total: Math.round(total), weighted, parts, aps };
}

// ---------- slot resolution ----------

function slotFor(item, build) {
  if (build.weaponClasses[item.itemClass]) return build.weaponClasses[item.itemClass];
  if (SLOT_BY_CLASS[item.itemClass]) {
    const s = SLOT_BY_CLASS[item.itemClass];
    if (s === 'quiver' && !build.weaponClasses['Quivers']) return null;
    return s;
  }
  return null;
}

function isWeaponSlot(s) { return s === 'weapon' || s === 'weapon3'; }

// ---------- scoring ----------

const DEF_KEYS = new Set(['arm_flat', 'arm_pct', 'eva_flat', 'eva_pct', 'es_flat', 'es_pct']);
const WEAPON_LOCAL = new Set(['flat_phys', 'flat_fire', 'flat_cold', 'flat_lightning', 'flat_chaos', 'phys_pct', 'attack_speed', 'crit_chance']);

// mode: 'weapon' skips local damage lines (already in DPS), 'armour' skips local defence lines
// (already in the Armour/Evasion/ES properties), 'all' keeps everything.
function collectStats(lines, mode) {
  const stats = {};
  const unknown = [];
  for (const text of lines) {
    const st = statsFromLine(text);
    if (!st.length) { unknown.push(text); continue; }
    for (const s of st) {
      if (mode === 'weapon' && s.local && WEAPON_LOCAL.has(s.key)) continue;
      if (mode === 'armour' && DEF_KEYS.has(s.key)) continue;
      const key = s.key === 'phys_pct' ? 'phys_pct_global' : s.key;
      addStat(stats, key, s.value);
    }
  }
  return { stats, unknown };
}

function weightedSum(stats, w) {
  let sum = 0;
  for (const [k, v] of Object.entries(stats)) sum += v * (w[k] || 0);
  return sum;
}

function baseDefence(item) {
  return {
    base_armour: +(item.props['Armour'] || '').replace(/[^\d]/g, '') || 0,
    base_evasion: +(item.props['Evasion Rating'] || '').replace(/[^\d]/g, '') || 0,
    base_es: +(item.props['Energy Shield'] || '').replace(/[^\d]/g, '') || 0
  };
}

const DEF_WANT = { armour: 'base_armour', evasion: 'base_evasion', es: 'base_es', energy_shield: 'base_es' };
// Per point of the build's own defence type: roughly a mid-tier mod's worth on a typical base of that level.
const BASE_DEF_WEIGHT = { base_armour: 0.35, base_evasion: 0.35, base_es: 0.9 };
const DEF_NAME = { armour: 'Armour', evasion: 'Evasion', es: 'Energy Shield', energy_shield: 'Energy Shield' };

// Score one parsed item for one build. Returns null when slot is irrelevant.
function scoreItem(item, build) {
  const slot = slotFor(item, build);
  if (!slot) return null;
  const w = build.weights;
  const weapon = isWeaponSlot(slot);
  const armourPiece = ARMOUR_SLOTS.has(slot);
  const lines = item.mods.map((m) => m.text);

  // Weapons and armour pieces: local mods are already baked into the displayed properties.
  const { stats, unknown } = collectStats(lines, weapon ? 'weapon' : armourPiece ? 'armour' : 'all');
  // Affix-only stats (for comparison with guide targets, which are just mod lines).
  const affix = collectStats(lines, 'all').stats;

  let total = weightedSum(stats, w);
  let dps = null;
  if (weapon) {
    dps = weaponDps(item, build.dpsWeights);
    total += dps.weighted * 1.5;
  }
  // Base defence matters a lot more than a token weight: it is what a higher-level base mostly gains.
  // The build's own defence type counts fully; other types count at the build's small weight.
  let defenceFit = null;
  if (armourPiece) {
    const bd = baseDefence(item);
    const want = DEF_WANT[build.defence] || null;
    const has = Object.keys(bd).filter((k) => bd[k] > 0);
    defenceFit = !has.length ? 'none' : !want ? 'unknown' : !has.includes(want) ? 'off' : has.length > 1 ? 'hybrid' : 'match';
    for (const [k, v] of Object.entries(bd)) total += v * (k === want ? Math.max(w[k] || 0, BASE_DEF_WEIGHT[k]) : (w[k] || 0));
    if (defenceFit === 'off') total *= 0.75;
  }
  const affixScore = weightedSum(affix, w);
  return { slot, stats: affix, unknown, total, affixScore, dps, defenceFit };
}

function targetScore(modLines, build) {
  const clean = modLines.filter((l) => !/^U:/.test(l)).map((l) => l.replace(/^!/, ''));
  const { stats } = collectStats(clean, 'all');
  return weightedSum(stats, build.weights);
}

function matchTargets(itemStats, modLines) {
  const res = [];
  for (const line of modLines) {
    if (/^U:/.test(line)) continue;
    const must = line.startsWith('!');
    const text = line.replace(/^!/, '');
    const keys = statsFromLine(text).map((s) => s.key === 'phys_pct' ? 'phys_pct_global' : s.key);
    if (!keys.length) continue;
    const ok = keys.some((k) => itemStats[k] > 0 || itemStats[k.replace('_global', '')] > 0);
    res.push({ text, must, ok });
  }
  return res;
}

function phaseFor(build, level) {
  const lv = Math.max(1, level || 1);
  let idx = build.phases.findIndex((p) => lv >= p.min && lv <= p.max);
  if (idx < 0) idx = lv > build.phases[build.phases.length - 1].max ? build.phases.length - 1 : 0;
  return idx;
}

function gearKey(slot) { return slot === 'ring' ? 'ring' : slot; }

// Full evaluation for one player. equipped: {slot: parsedItem | [ring1, ring2]}
// ---------- gear comparison: item level first, then the build's priority stats, everything else neutral ----------
// Item level comes first. Compare like with like: Item Level when both items show it, else the required level.
function itemLevelOf(it) { return (it && it.itemLevel) || (it && it.req && it.req.level) || 0; }
function levelPair(a, b) {
  if (a.itemLevel && b.itemLevel) return [a.itemLevel, b.itemLevel];
  if (a.req && a.req.level && b.req && b.req.level) return [a.req.level, b.req.level];
  return [itemLevelOf(a), itemLevelOf(b)];
}
// Priority stats: the guide's mods for this slot plus the build's most heavily weighted stats.
function priorityKeys(build, phase, slot) {
  const keys = new Set();
  for (const line of (phase.gear[gearKey(slot)] || [])) {
    if (/^U:/.test(line)) continue;
    for (const st of statsFromLine(line.replace(/^!/, ''))) keys.add(st.key);
  }
  Object.entries(build.weights || {}).filter(([k, v]) => v > 0 && !/^base_/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, 6).forEach(([k]) => keys.add(k));
  // life and resistances matter for every build
  ['life', 'life_pct', 'res_fire', 'res_cold', 'res_lightning', 'res_ele', 'res_all'].forEach((k) => keys.add(k));
  return keys;
}
function priorityScore(item, build, phase, slot) {
  const w = build.weights || {};
  const keys = priorityKeys(build, phase, slot);
  const weapon = isWeaponSlot(slot), armourPiece = ARMOUR_SLOTS.has(slot);
  const lines = item.mods.map((m) => m.text);
  const { stats } = collectStats(lines, weapon ? 'weapon' : armourPiece ? 'armour' : 'all');
  let total = 0;
  for (const [k, v] of Object.entries(stats)) if (keys.has(k)) total += v * (w[k] || 1);
  if (weapon) total += weaponDps(item, build.dpsWeights).weighted * 1.5; // damage is always a priority on a weapon
  if (armourPiece) { // the build's own defence type on the base
    const want = DEF_WANT[build.defence];
    const bd = baseDefence(item);
    if (want && bd[want]) total += bd[want] * Math.max(w[want] || 0, BASE_DEF_WEIGHT[want]);
  }
  return total;
}

function evaluate(item, build, player) {
  const level = player.level || 1;
  const phaseIdx = phaseFor(build, level);
  const phase = build.phases[phaseIdx];

  // Gems
  if (/Gem/i.test(item.itemClass) || item.rarity === 'Gem') {
    const name = item.name.toLowerCase();
    let hit = null;
    build.phases.forEach((p, i) => {
      for (const [skill, sups] of p.gems) {
        if (skill.toLowerCase() === name) { if (!hit || (i >= phaseIdx && hit.i < phaseIdx)) hit = { i, as: 'skill', skill, phase: p.name }; }
        for (const s of sups) if (s.toLowerCase() === name) { if (!hit || (i >= phaseIdx && hit.i < phaseIdx)) hit = { i, as: 'support', skill, phase: p.name }; }
      }
    });
    if (!hit) return { kind: 'gem', verdict: 'na', title: item.name, lines: ['Not in this build'] };
    const when = hit.i === phaseIdx ? 'now' : hit.i > phaseIdx ? 'later (' + hit.phase + ')' : 'earlier phase';
    return {
      kind: 'gem', verdict: hit.i >= phaseIdx ? 'good' : 'side', title: item.name,
      lines: [hit.as === 'skill' ? 'Main skill, used ' + when : 'Support for ' + hit.skill + ', used ' + when]
    };
  }

  // Wanted uniques
  if (item.rarity === 'Unique') {
    const nm = item.name.toLowerCase();
    const wanted = build.uniques.find((u) => u.toLowerCase() === nm);
    if (wanted) {
      const inPhase = Object.values(phase.gear).some((mods) => mods.some((l) => l.toLowerCase() === ('u:' + nm)));
      return { kind: 'unique', verdict: 'unique', title: item.name, lines: [inPhase ? 'Guide item for this phase' : 'Build unique'], slot: slotFor(item, build) };
    }
  }

  const sc = scoreItem(item, build);
  if (!sc) return { kind: 'item', verdict: 'na', title: item.name, lines: ['Not for this build'] };

  const notes = [];
  if (item.req.level && item.req.level > level) notes.push('Needs Lv ' + item.req.level);
  if (item.unidentified) notes.push('Unidentified');
  if (item.corrupted) notes.push('Corrupted');
  if (sc.dps && sc.dps.total) notes.push('DPS ' + sc.dps.total);

  const targets = phase.gear[gearKey(sc.slot)] || null;
  let pctTarget = null, matched = [];
  if (targets) {
    const ts = targetScore(targets, build);
    if (ts > 0) pctTarget = Math.round((sc.affixScore / ts) * 100);
    matched = matchTargets(sc.stats, targets);
  }
  const missingMust = matched.some((m) => m.must && !m.ok);

  if (sc.defenceFit === 'off') notes.push('Wrong base type: build wants ' + (DEF_NAME[build.defence] || build.defence));
  else if (sc.defenceFit === 'hybrid') notes.push('Hybrid base');

  let eq = player.equipped && player.equipped[sc.slot];
  let eqItem = null;
  if (eq) {
    // compare against the weakest worn piece (for rings: the lower level one, then fewer priority stats)
    const list = (Array.isArray(eq) ? eq : [eq]).filter(Boolean);
    eqItem = list.sort((a, b) => itemLevelOf(a) - itemLevelOf(b) || priorityScore(a, build, phase, sc.slot) - priorityScore(b, build, phase, sc.slot))[0] || null;
  }
  const [newLv, wornLv] = eqItem ? levelPair(item, eqItem) : [itemLevelOf(item), 0];
  const levelGap = eqItem && newLv && wornLv ? newLv - wornLv : 0;
  // How far the item sits below your character (item level tracks the area it dropped in)
  const belowChar = item.itemLevel ? level - item.itemLevel : 0;

  let pctEq = null, verdict;
  if (eqItem) {
    // 1) item level  2) the build's priority stats  3) everything else counts for nothing
    const pNew = priorityScore(item, build, phase, sc.slot), pOld = priorityScore(eqItem, build, phase, sc.slot);
    pctEq = pOld > 0 ? Math.round(((pNew - pOld) / pOld) * 100) : null;
    if (levelGap <= -5) { verdict = 'skip'; notes.unshift('Lower level: Lv ' + newLv + ' vs worn Lv ' + wornLv); }
    else if (levelGap >= 5) { verdict = pctEq >= -10 ? 'upgrade' : 'side'; notes.unshift('Higher level: Lv ' + newLv + ' vs worn Lv ' + wornLv); }
    else if (pctEq == null) verdict = pNew > 0 ? 'upgrade' : 'side';
    else verdict = pctEq >= 10 ? 'upgrade' : pctEq > -10 ? 'side' : 'skip';
    if (levelGap >= 5 && pctEq == null) verdict = 'upgrade';
    notes.push(pctEq == null ? (pNew > 0 ? 'Worn item has none of the build priority stats' : 'Neither has build priority stats') : 'Build priority stats ' + (pctEq >= 0 ? '+' : '') + pctEq + '% vs worn');
  } else if (pctTarget != null) {
    verdict = pctTarget >= 70 ? 'good' : pctTarget >= 35 ? 'side' : 'skip';
  } else {
    verdict = sc.total > 0 ? 'side' : 'skip';
  }
  if (missingMust && verdict === 'upgrade') verdict = 'side';
  if (missingMust) notes.push('Missing a must-have mod');
  // A white item of the right type is a crafting base, not a skip.
  if (item.rarity === 'Normal' && verdict === 'skip' && sc.defenceFit !== 'off' && !(item.req.level && item.req.level < level - 15)) verdict = 'base';
  // With nothing worn saved: judge the level against your character first.
  if (!eqItem && belowChar >= 10 && verdict !== 'base') { verdict = 'skip'; notes.unshift('Lower level: item Lv ' + item.itemLevel + ', you are Lv ' + level); }
  else if (!eqItem && belowChar >= 5 && (verdict === 'good' || verdict === 'upgrade')) { verdict = 'side'; notes.unshift('A bit low: item Lv ' + item.itemLevel + ', you are Lv ' + level); }
  // Wrong defence type: never better than a sidegrade unless it is a big jump over what is worn.
  if (sc.defenceFit === 'off' && (verdict === 'good' || (verdict === 'upgrade' && (pctEq == null || pctEq < 25)))) verdict = 'side';

  // Rings: compare against each worn ring (R1, R2 in the order saved) and say which one it would replace.
  let ringCmp = null;
  if (sc.slot === 'ring' && eq) {
    const worn = (Array.isArray(eq) ? eq : [eq]).filter(Boolean).slice(0, 2);
    const pNew = priorityScore(item, build, phase, sc.slot);
    ringCmp = worn.map((w, k) => {
      const pOld = priorityScore(w, build, phase, sc.slot);
      return { tag: 'R' + (k + 1), name: w.name, lv: itemLevelOf(w), pct: pOld > 0 ? Math.round(((pNew - pOld) / pOld) * 100) : null, replace: w === eqItem };
    });
  }
  const out = {
    kind: 'item', verdict, title: item.name, slot: sc.slot, slotLabel: SLOT_LABEL[sc.slot] || sc.slot,
    pctEq, pctTarget, matched, notes, total: Math.round(sc.total), hasEquipped: !!eqItem, ringCmp
  };
  out.craft = craftAdvice(item, build, player, out);
  return out;
}

// ---------- crafting helper (safe steps only) ----------
// Uses only additive currency: Transmutation, Augmentation, Regal, Exalted, quality and Artificer's Orbs.
// Never suggests rerolling (Chaos), removing (Annulment) or corrupting (Vaal).
const ARMOUR_CLASS = /Body Armours|Boots|Gloves|Helmets|Shields|Bucklers|Foci|Targes/i;
function craftAdvice(item, build, player, res) {
  const out = [];
  const lv = player.level || 1;
  if (item.rarity === 'Gem' || /Gem/i.test(item.itemClass)) return null;
  if (!res || res.kind !== 'item' && res.kind !== 'unique') return null;
  if (res.verdict === 'na') return null;
  if (item.corrupted) return { worth: false, lines: ['Corrupted: it can\'t be changed any more.'] };
  if (item.unidentified) return { worth: true, lines: ['Identify it first (Scroll of Wisdom), then copy it again.'] };
  const wrongBase = /Wrong base type/.test((res.notes || []).join(' '));
  // A white item has no mods yet, so a low score says nothing about it: judge it by its base.
  const notForYou = wrongBase || (res.verdict === 'skip' && item.rarity !== 'Normal');
  const quality = parseInt(String(item.props['Quality'] || '').replace(/[^\d]/g, ''), 10) || 0;
  const sockets = String(item.props['Sockets'] || '').trim();
  const weapon = /Bows|Swords|Axes|Maces|Spears|Staves|Quarterstaves|Crossbows|Daggers|Claws|Flails|Wands|Sceptres/i.test(item.itemClass);
  const armour = ARMOUR_CLASS.test(item.itemClass);
  const affixes = item.mods.filter((m) => !m.implicit && !m.socketed);
  const n = affixes.length;
  const good = (res.matched || []).filter((m) => m.ok).length;
  const want = (res.matched || []).length;
  const lowIlvl = item.itemLevel && item.itemLevel < lv - 12;
  const greater = lv >= 55;

  if (item.rarity === 'Unique') {
    if ((weapon || armour) && quality < 20) out.push((weapon ? 'Blacksmith\'s Whetstone' : 'Armourer\'s Scrap') + ': raise quality to 20% (' + quality + '% now).');
    return out.length ? { worth: true, lines: out } : null;
  }
  if (notForYou) return { worth: false, lines: ['Not worth crafting for this build. Salvage or sell it.'] };
  if (lowIlvl) out.push('Item level ' + item.itemLevel + ' is low for you: new mods can only roll low tiers. Better to find a newer base.');

  const T = greater ? 'Greater Orb of Transmutation' : 'Orb of Transmutation';
  const A = greater ? 'Greater Orb of Augmentation' : 'Orb of Augmentation';
  if (item.rarity === 'Normal' && item.req.level && item.req.level < lv - 15) {
    out.push('Old base (Lv ' + item.req.level + '): not worth crafting at your level.');
    return { worth: false, lines: out };
  }
  if (item.rarity === 'Normal') {
    out.push(T + ' to make it magic, then ' + A + ' for a second mod.');
    out.push('If either mod is one you want, a Regal Orb makes it rare with a third.');
  } else if (item.rarity === 'Magic') {
    if (n <= 1) out.push(A + ' adds a second mod (' + n + ' of 2 now).');
    if (n >= 1 && good >= 1) out.push('It has ' + good + ' mod' + (good > 1 ? 's' : '') + ' you want: a Regal Orb makes it rare and adds a third.');
    else if (n >= 2) out.push('No mods you want: stop here, it isn\'t worth a Regal.');
  } else if (item.rarity === 'Rare') {
    const room = Math.max(0, 6 - n);
    if (room && (res.verdict === 'upgrade' || res.verdict === 'good' || good >= Math.max(1, Math.ceil(want / 2)))) {
      out.push('Exalted Orb adds a mod: room for ' + room + ' more (' + n + ' of 6 now).');
    } else if (room) {
      out.push('Room for ' + room + ' more mod' + (room > 1 ? 's' : '') + ', but it\'s not good enough yet to spend Exalted Orbs on.');
    } else {
      out.push('All 6 mods are filled: no safe crafts left.');
    }
  }
  if ((weapon || armour) && quality < 20) out.push((weapon ? 'Blacksmith\'s Whetstone' : 'Armourer\'s Scrap') + ': quality ' + quality + '% to 20% for more ' + (weapon ? 'damage' : 'defence') + '.');
  if ((weapon || armour) && !sockets) out.push('If it has no rune socket yet, an Artificer\'s Orb adds one.');
  return out.length ? { worth: true, lines: out } : null;
}

// ---------- gem unlocks and tree data ----------

// Support gems have no level requirement; they are gated by uncut support gem tier.
// Approximate area level where each tier starts dropping (community gemcutting guides).
const SUPPORT_TIER_LEVEL = { 0: 1, 1: 1, 2: 16, 3: 33, 4: 45, 5: 55 };

function gemUnlock(info) {
  if (!info) return null;
  const tags = info.tags || [];
  const special = info.tier === 0; // lineage supports and ascendancy-granted skills: not cut from uncut gems
  if (info.support) return { level: SUPPORT_TIER_LEVEL[info.tier] || 1, approx: info.tier > 1, tier: info.tier, support: true, special };
  const spirit = tags.includes('persistent') && !tags.includes('companion');
  return { level: Math.max(1, info.level || 1), approx: false, tier: info.tier, support: false, spirit, special };
}

// Adds gemInfo (unlock levels for every gem the build uses) and per-phase tree node lists.
function enrichBuild(build, data) {
  const trees = (data.trees || {})[build.id] || {};
  build.gemInfo = {};
  for (const ph of build.phases) {
    ph.tree = ph.tree || trees[ph.name] || null;
    for (const [skill, sups] of ph.gems) {
      for (const g of [skill].concat(sups)) {
        if (!(g in build.gemInfo)) build.gemInfo[g] = gemUnlock((data.gems || {})[g]);
      }
    }
  }
  for (const opt of Object.values(build.optional || {})) {
    for (const step of opt.steps || []) for (const g of [step.gem[0]].concat(step.gem[1])) {
      if (!(g in build.gemInfo)) build.gemInfo[g] = gemUnlock((data.gems || {})[g]);
    }
  }
  return build;
}

// Gems the build uses from the current stage onward whose unlock level was crossed going from prevLv to nowLv.
function newlyUnlocked(build, prevLv, nowLv) {
  if (!(nowLv > prevLv)) return [];
  const idx = phaseFor(build, nowLv);
  const phases = build.phases.slice(idx);
  const seen = new Set(); const out = [];
  for (const ph of phases) for (const [skill, sups] of ph.gems) for (const g of [skill].concat(sups)) {
    if (seen.has(g)) continue; seen.add(g);
    const u = build.gemInfo && build.gemInfo[g];
    if (u && !u.approx && u.level > prevLv && u.level <= nowLv) out.push(g);
  }
  return out;
}

module.exports = { stripRanges, craftAdvice, parseItem, statsFromLine, scoreItem, evaluate, phaseFor, slotFor, SLOT_LABEL, targetScore, enrichBuild, newlyUnlocked, gemUnlock };
