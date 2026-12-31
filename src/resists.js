// Resists as the character sheet shows them.
// Best source is a scan of the sheet itself. Without one: saved gear + tree + campaign rewards - the area's penalty.
// Pure functions, tested in test/resists.test.js.

'use strict';

const ELE = ['fire', 'cold', 'lightning'], ALL = ELE.concat('chaos');
const zero = () => ({ fire: 0, cold: 0, lightning: 0, chaos: 0 });

// Elemental penalty by the level of the area you stand in, chaos has none (game version 1.0.1, checked Dec 31 2026:
// raiddex.com/en/path-of-exile-2/guides/resistances and allthings.how/path-of-exile-2-resistance-penalty). It follows the
// area, not the character, so the sheet reads higher in an old town. Maps and hideouts are 65 and up.
const STEPS = [[65, -60], [60, -50], [54, -40], [45, -30], [33, -20], [16, -10], [1, 0]];
const penaltyAt = (areaLevel) => STEPS.find(([l]) => (areaLevel || 1) >= l)[1];

// One stat line -> { res: {...}, max: {...} } or null. Lines with a condition ("while", "if", "per") don't count.
function parse(line) {
  const t = String(line).replace(/\(-?[\d.]+\s*[-\u2013]\s*-?[\d.]+\)/g, '').replace(/\s*\((implicit|rune|enchant|crafted|fractured|desecrated|augmented|corrupted)\)/gi, '').replace(/\s{2,}/g, ' ').trim();
  const m = t.match(/^([+-]\d+)% to (all )?(maximum )?(all )?(?:(elemental|fire|cold|lightning|chaos)(?: and (fire|cold|lightning|chaos))? )?resistances?$/i);
  if (!m) return null;
  const max = /maximum/i.test(t), a = (m[5] || '').toLowerCase(), b = (m[6] || '').toLowerCase();
  if (!a && !(m[2] || m[4])) return null;
  const keys = a === 'elemental' ? ELE : a ? [a].concat(b || []) : ALL;
  const out = zero(); for (const k of keys) out[k] += +m[1];
  return max ? { res: zero(), max: out } : { res: out, max: zero() };
}
function sum(lines) {
  const res = zero(), max = zero();
  for (const l of lines) { const p = parse(l); if (p) for (const k of ALL) { res[k] += p.res[k]; max[k] += p.max[k]; } }
  return { res, max };
}

// base: gear + tree + rewards per element. sheet: the last scan ({ res, resAt, resLevel, resPen, resBase }).
// Returns the numbers for here (now) and for maps or wherever the penalty is worst for this character (plan).
function combine({ base, max, penalty, worst, level, sheet }) {
  const cap = (k) => Math.min(90, 75 + ((max || {})[k] || 0));
  const s = sheet && sheet.res && sheet.resLevel != null && ELE.every((k) => sheet.res[k] != null) && level - sheet.resLevel <= 3 ? sheet : null;
  const now = {}, plan = {}, over = {};
  let moved = false;
  for (const k of ALL) {
    const pen = k === 'chaos' ? 0 : penalty, pl = k === 'chaos' ? 0 : Math.min(penalty, worst);
    let raw = base[k] + pen, top = cap(k);
    if (s && s.res[k] != null) {
      const then = k === 'chaos' || s.resPen == null ? pen : s.resPen;
      raw = s.res[k] + pen - then;
      if (pen !== then) moved = true;
      // the sheet stops at the cap: how far above it you were is only known from the estimate
      if (s.res[k] >= 75) { top = Math.max(top, s.res[k]); if (s.resBase) raw = Math.max(raw, s.resBase[k] + pen); if (pen === then) raw = Math.max(raw, s.res[k]); }
    }
    now[k] = Math.min(top, raw); plan[k] = Math.min(top, raw + pl - pen); over[k] = Math.max(0, raw - top);
  }
  const changed = !!(s && s.resBase && ALL.some((k) => s.resBase[k] !== base[k]));
  const from = !s ? 'estimate' : changed || level - s.resLevel >= 2 ? 'old' : moved ? 'moved' : 'sheet';
  return { now, plan, over, from, at: s ? s.resAt : null, changed };
}

// Is this the character whose panel was scanned? The reader can get a letter or two of the name wrong.
function sameName(a, b) {
  const x = String(a || '').toLowerCase(), y = String(b || '').toLowerCase();
  if (!x || !y) return false;
  if (x === y) return true;
  if (Math.min(x.length, y.length) < 5) return false;
  let prev = Array.from({ length: y.length + 1 }, (_, i) => i);
  for (let i = 1; i <= x.length; i++) { const cur = [i]; for (let j = 1; j <= y.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1)); prev = cur; }
  return prev[y.length] <= 2;
}

module.exports = { ELE, ALL, penaltyAt, parse, sum, combine, sameName };
