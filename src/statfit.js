// Which stats on an item matter to a build, and how two items compare on them (Al, Dec 31: real values instead of a percentage).
// Every stat line gets one mark:
//   key     the build's guide asks for it on this gear slot at this stage
//   useful  the build uses it, but the guide doesn't ask for it here
//   unsure  can't tell, so it is shown in normal text and never counted
//   unused  the build has no use for it
'use strict';
const FILL = require('../data/gearfill.js');

module.exports = function makeStatFit(E) { // E: helpers from engine.js
  const clean = (t) => E.stripRanges(String(t).replace(/^!/, '')).trim();
  const NUM = /\d+(?:\.\d+)?/g;
  const lineId = (t) => clean(t).toLowerCase().replace(NUM, '#');
  const nums = (t) => (clean(t).match(NUM) || []).map(Number);
  const mean = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 1;

  // Kinds of stat the engine's own list doesn't know.
  const MORE = [
    [/thorns/, 'thorns'], [/light radius/, 'light'], [/accuracy/, 'accuracy'], [/stun buildup/, 'stun_build'], [/stun threshold/, 'stun_thr'],
    [/^allies in your presence/, 'allies'], [/^companions?\b/, 'minion_other'], [/^minions?\b|\bper undead minion|\bminions\b/, 'minion_other'], [/aura skills|aura magnitude/, 'aura'],
    [/armour also applies/, 'arm_ele'], [/deflection/, 'deflect'], [/maximum (elemental |fire |cold |lightning |chaos )?resistance/, 'max_res'], [/maximum elemental resistances/, 'max_res'],
    [/critical hit chance for spells|spell critical/, 'spell_crit'], [/critical hit chance/, 'crit_chance'], [/critical damage bonus/, 'crit_dmg'],
    [/leech/, 'leech'], [/increased cold damage/, 'cold_pct'], [/increased chaos damage/, 'chaos_pct'], [/spell damage/, 'spell_dmg'],
    [/equipped quiver/, 'quiver_bonus'], [/projectile damage/, 'proj_dmg'], [/increased attack damage/, 'attack_dmg'], [/increased elemental damage$/, 'ele_dmg'],
    [/increased spirit$/, 'spirit'], [/maximum life$/, 'life'], [/maximum mana$/, 'mana'], [/mana regeneration/, 'mana_regen'], [/life regeneration/, 'life_regen'],
    [/life per enemy/, 'life_gain'], [/mana per enemy/, 'mana_kill'], [/increased (strength)/, 'str'], [/increased (dexterity)/, 'dex'], [/increased (intelligence)/, 'int'],
    [/additional physical damage reduction/, 'phys_red'], [/energy shield/, 'es']
  ];
  const DEF = { arm_flat: 'armour', arm_pct: 'armour', arm_ele: 'armour', eva_flat: 'evasion', eva_pct: 'evasion', deflect: 'evasion', es_flat: 'es', es_pct: 'es' };
  // The kinds of stat one line gives. A hybrid line gives several.
  function kinds(text) {
    const t = clean(text), l = t.toLowerCase();
    let m = l.match(/level of all (.+?) skills/);
    if (m) { const k = ['minion', 'spell', 'melee', 'projectile', 'bow', 'attack'].find((x) => m[1].includes(x)); return ['lvl_' + (k || 'other')]; }
    if (/global armour, evasion and energy shield/.test(l)) return ['armour', 'evasion', 'es'];
    if (/armour, evasion and energy shield/.test(l)) return ['armour', 'evasion', 'es'];
    if (/(armour|evasion|energy shield).* and .*(evasion|energy shield)/.test(l) && !/deflection|applies/.test(l)) return ['armour', 'evasion', 'es'].filter((k) => l.includes(k === 'es' ? 'energy shield' : k));
    if ((m = l.match(/to (fire|cold|lightning) and (cold|lightning|chaos) resistances/))) return ['res_' + m[1], 'res_' + m[2]];
    const st = E.statsFromLine(t).map((s) => DEF[s.key] || s.key);
    if (st.length) return [...new Set(st)];
    if (/\b(slower|reduced|less)\b/.test(l)) return ['text:' + lineId(t)]; // a downside, or not clear either way
    for (const [re, k] of MORE) if (re.test(l)) return [DEF[k] || k];
    return ['text:' + lineId(t)];
  }

  const slugOf = (u) => String(u || '').split('?')[0].replace(/\/+$/, '').split('/').pop();
  const LVL_ANY = new Set(['lvl_melee', 'lvl_projectile', 'lvl_bow', 'lvl_attack', 'lvl_spell', 'lvl_minion']);
  const DEFKINDS = ['armour', 'evasion', 'es'];

  // What the build uses anywhere, worked out once per build object.
  const cache = new WeakMap();
  function base(build) {
    let c = cache.get(build); if (c) return c;
    const fills = [...new Set([build.url].concat(build.urls || []).map(slugOf))].map((s) => FILL[s]).filter(Boolean);
    const used = new Set(), avoid = {};
    const eat = (lines) => (lines || []).forEach((x) => { if (!/^U:/.test(x)) kinds(x).forEach((k) => used.add(k)); });
    for (const p of build.phases) { Object.values(p.gear || {}).forEach(eat); Object.values(p.gearMore || {}).forEach(eat); }
    for (const f of fills) { Object.values(f.slots).forEach((a) => a.forEach((x) => eat(x.lines))); (f.also || []).forEach((k) => used.add(k)); Object.assign(avoid, f.avoid || {}); }
    for (const k of used) delete avoid[k];
    const w = build.weights || {};
    const style = w.lvl_minion > 0 ? 'minion' : w.lvl_spell > 0 ? 'spell' : 'attack';
    const minions = style === 'minion' || !!build.hasMinions || !!build.optional || [...used].some((k) => /minion|allies/.test(k));
    c = { fills, used, avoid, style, minions, w, def: build.defence === 'energy_shield' ? 'es' : build.defence || null };
    cache.set(build, c);
    return c;
  }

  // The guide's lines for one slot at one stage. A stage that lists nothing (or only a unique) borrows the nearest stage that does.
  function wanted(build, phaseIdx, slot, level) {
    const b = base(build);
    const own = (i) => { const p = build.phases[i]; if (!p) return []; return [].concat((p.gear || {})[slot] || [], (p.gearMore || {})[slot] || []).filter((x) => !/^U:/.test(x)); };
    for (let d = 0; d < build.phases.length; d++) for (const i of d ? [phaseIdx + d, phaseIdx - d] : [phaseIdx]) { const l = own(i); if (l.length) return l; }
    for (const f of b.fills) { const rows = f.slots[slot]; if (rows && rows.length) return (rows.filter((r) => r.min <= Math.max(level, rows[0].min)).pop() || rows[0]).lines; }
    return [];
  }

  function fitFor(build, phaseIdx, slot, level) {
    const b = base(build), w = b.w;
    const key = new Set(), must = new Set();
    for (const l of wanted(build, phaseIdx, slot === 'weapon3' ? 'weapon3' : slot, level)) for (const k of kinds(l)) { key.add(k); if (l.startsWith('!')) must.add(k); }
    // "+ to all Projectile Skills" and "all Attack Skills" are the same wish when the build uses both
    if ([...key].some((k) => LVL_ANY.has(k))) for (const k of LVL_ANY) if (w[k] > 0) key.add(k);
    const never = (k) => {
      if (b.avoid[k]) return true;
      if (b.used.has(k)) return false;
      if (k === 'light' || k === 'thorns') return true;
      if (/^minion_|^lvl_minion$/.test(k)) return !b.minions;
      if (k === 'lvl_spell' || k === 'spell_dmg' || k === 'spell_crit') return b.style === 'attack';
      if (DEFKINDS.includes(k)) return !!b.def && k !== b.def;
      if (LVL_ANY.has(k)) return b.style === 'attack' ? w[k] === 0 : k !== 'lvl_projectile';
      if (/^flat_|^attack_speed$|^accuracy$|^ele_atk_pct$|^bow_dmg$|^quiver_bonus$|^attack_dmg$|^phys_pct$/.test(k)) return b.style !== 'attack' || (/^bow_dmg$|^quiver_bonus$/.test(k) && !(w.lvl_bow > 0));
      if (k === 'crit_chance' || k === 'crit_dmg' || k === 'leech') return b.style === 'minion';
      return false;
    };
    const GOOD = new Set(['life', 'res_fire', 'res_cold', 'res_lightning', 'res_chaos', 'max_res', 'phys_red', 'ms', 'str', 'dex', 'int', 'spirit', 'mana', 'mana_regen', 'mana_kill', 'life_regen', 'life_gain', 'allies']);
    const one = (k) => {
      if (key.has(k)) return 'key';
      if (never(k)) return 'unused';
      if (b.used.has(k) || GOOD.has(k) || w[k] > 0) return 'useful';
      if (k === b.def) return 'useful';
      if (/^minion_/.test(k) && b.style === 'minion') return 'useful';
      if (k === 'phys_pct' && w.phys_pct_global > 0) return 'useful';
      return 'unsure';
    };
    const RANK = ['unused', 'unsure', 'useful', 'key'];
    return {
      tier: (text) => kinds(text).map(one).sort((x, y) => RANK.indexOf(y) - RANK.indexOf(x))[0], // a hybrid line counts by its best part
      tierOf: one,
      top: (text) => kinds(text).some((k) => key.has(k) && (must.has(k) || LVL_ANY.has(k))),
      def: b.def, style: b.style
    };
  }

  // ---------- the stat lines of one item ----------
  const SKIP_LINE = /^(can only be equipped|has \d+ charm slots?|requires |right click|place into|this item)/i;
  const WORDS_OK = /^(immune|cannot|always|trigger|grants|your? |enemies|minions|allies|gain|causes|bow |skills|all )/i;
  function linesOf(item) {
    const map = new Map();
    for (const m of (item && item.mods) || []) {
      const t = clean(m.text); if (!t || SKIP_LINE.test(t)) continue;
      if (!/\d/.test(t) && (!WORDS_OK.test(t) || /[,;"]$/.test(t) || /^"/.test(t))) continue; // flavour text on uniques
      const id = lineId(t) + (m.socketed ? '|rune' : ''), v = nums(t), had = map.get(id);
      if (had) had.v = had.v.map((x, i) => Math.round((x + (v[i] || 0)) * 100) / 100); else map.set(id, { id, text: t, v, rune: !!m.socketed });
    }
    return map;
  }
  const withNums = (t, v) => { let i = 0; return t.replace(NUM, () => String(v[i++])); };
  const short = (x) => { // the value alone, as the item writes it: +32%, 5 to 9, 14%
    const m = withNums(x.text, x.v).match(/[+-]?\d+(?:\.\d+)?%?(?: to \d+(?:\.\d+)?%?)?/); return m ? m[0] : 'yes';
  };

  const num = (s) => { const m = String(s || '').replace(/,/g, '').match(/\d+(\.\d+)?/); return m ? +m[0] : 0; };
  const PROPS = [['Armour', 'armour'], ['Evasion Rating', 'evasion'], ['Energy Shield', 'es']];
  function levelsOf(a, eq) { // like with like: item level when both show it, else the level needed to wear it
    const r = (x) => (x.req && x.req.level) || 0;
    if (!eq) return a.itemLevel ? ['Item level', a.itemLevel, 0] : ['Required level', r(a), 0];
    return a.itemLevel && eq.itemLevel ? ['Item level', a.itemLevel, eq.itemLevel] : ['Required level', r(a), r(eq)];
  }

  // One combined list: the scanned value first, the worn one in brackets; a stat on only one of the two keeps its own line.
  function rows(item, eq, fit, weapon, dps) {
    const out = [], say = (n) => eq ? ' (equipped ' + n + ')' : '';
    const [lw, a, b] = levelsOf(item, eq);
    if (a) out.push({ tier: 'plain', text: lw + ' ' + a + say(b || 'unknown') });
    if (weapon && dps) { const x = dps(item).total, y = eq ? dps(eq).total : 0; if (x || y) out.push({ tier: fit.style === 'attack' ? 'plain' : 'unused', text: 'Damage per second ' + x + say(y) }); }
    for (const [p, k] of PROPS) {
      const x = num(item.props[p]), y = eq ? num(eq.props[p]) : 0; if (!x && !y) continue;
      out.push({ tier: fit.tierOf(k) === 'unused' ? 'unused' : 'plain', text: p + ' ' + (x || 'none') + say(y || 'none') });
    }
    const A = linesOf(item), B = eq ? linesOf(eq) : new Map(), list = [];
    const row = (x, text) => list.push({ tier: fit.tier(x.text), rune: x.rune, text: text + (x.rune ? ' [rune]' : '') });
    for (const x of A.values()) row(x, withNums(x.text, x.v) + (eq ? ' (equipped ' + (B.has(x.id) ? short(B.get(x.id)) : 'none') + ')' : ''));
    for (const y of B.values()) if (!A.has(y.id)) row(y, withNums(y.text, y.v) + ' (equipped only)');
    const ORDER = ['key', 'useful', 'unsure', 'unused'];
    return out.concat(ORDER.flatMap((t) => list.filter((r) => r.tier === t)));
  }

  // Build stats on one item: what the guide asks for plus what the build uses. Runes move with neither item, so they don't count.
  function count(item, fit) {
    const n = { key: 0, useful: 0 }; for (const x of linesOf(item).values()) { const t = fit.tier(x.text); if (!x.rune && t in n) n[t]++; }
    return n;
  }

  // ---------- which item is better for the build ----------
  // 1) must-have stats and + skill levels, 2) the stats the guide asks for on this slot, 3) only when those are level:
  // other useful stats, roll sizes, damage or defence, item level. Returns { gain, better, worse }; gain is for ranking only.
  function tally(item, fit) {
    const top = {}, key = {}, useful = {};
    for (const x of linesOf(item).values()) {
      if (x.rune) continue;
      const t = fit.tier(x.text); if (t !== 'key' && t !== 'useful') continue;
      for (const k of kinds(x.text)) {
        const kt = fit.tierOf(k); if (kt !== 'key' && kt !== 'useful') continue;
        const box = kt === 'useful' ? useful : fit.top(x.text) ? top : key;
        const kk = LVL_ANY.has(k) ? 'lvl' : k; box[kk] = (box[kk] || 0) + mean(x.v);
      }
    }
    return { top, key, useful };
  }
  // Each kind of stat is worth up to 1 per item: a small roll next to a big one counts for its share only.
  const share = (x, y) => { let d = 0; for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) { const p = x[k] || 0, q = y[k] || 0, m = Math.max(p, q); if (m) d += (p - q) / m; } return d; };
  const rel = (x, y) => { const m = Math.max(x, y); return m ? (x - y) / m : 0; };
  function compare(item, eq, fit, weapon, dps) {
    const a = tally(item, fit), b = eq ? tally(eq, fit) : { top: {}, key: {}, useful: {} };
    const top = share(a.top, b.top);
    let key = share(a.key, b.key);
    const hit = weapon && fit.style === 'attack' && dps;
    const stats = key, dmg = hit ? 2 * rel(dps(item).total, eq ? dps(eq).total : 0) : 0; // damage is what an attack build's weapon is for
    key += dmg;
    let rest = 0.5 * share(a.useful, b.useful);
    const [, la, lb] = levelsOf(item, eq);
    if (eq && la && lb) rest += Math.max(-1, Math.min(1, (la - lb) / 10));
    if (fit.def) { const p = PROPS.find((x) => x[1] === fit.def)[0]; rest += rel(num(item.props[p]), eq ? num(eq.props[p]) : 0); }
    let d, by;
    if (Math.abs(top) >= 0.2) { d = top; by = 'stat'; } else if (Math.abs(key) >= 0.75) { d = key; by = Math.abs(dmg) > Math.abs(stats) ? 'damage' : 'stat'; } else { d = top + key + rest; by = 'rest'; }
    const gain = Math.round(top * 100 + key * 10 + rest);
    return { gain, by, better: d >= 0.5, worse: d <= -0.5 };
  }

  // The one stat that most makes the scanned item better: a must-have or + skill level first, then what the guide asks for.
  function why(item, eq, fit) {
    const B = eq ? linesOf(eq) : new Map(); let best = null;
    for (const x of linesOf(item).values()) {
      if (x.rune || fit.tier(x.text) !== 'key') continue;
      const y = B.get(x.id), s = rel(mean(x.v), y ? mean(y.v) : 0) + (fit.top(x.text) ? 2 : 0);
      if ((!y || mean(x.v) > mean(y.v)) && (!best || s > best.s)) best = { s, text: withNums(x.text, x.v) };
    }
    return best ? best.text : '';
  }

  // What decided it, in words. Used in Next steps, and on the card when the star count alone points the other way.
  function reason(win, lose, fit, by) {
    if (by === 'damage') return 'higher damage per second';
    return (by === 'stat' && why(win, lose, fit)) || 'better rolls, other useful stats or item level';
  }
  // The headline counts the starred stats; the useful ones go on a smaller line under it.
  const countText = (n, eq) => '\u2605 ' + n.key + (n.key === 1 ? ' key stat' : ' key stats') + (eq ? ', equipped has ' + eq.key : '');
  const usefulText = (n, eq) => '+ ' + n.useful + ' useful' + (eq ? ', equipped has ' + eq.useful : '');
  return { fitFor, reason, usefulText, rows, count, compare, kinds, countText, wanted };
};
