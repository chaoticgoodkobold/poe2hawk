'use strict';
// Weapon slots I, II and III. The game gives every character two weapon sets, each with its own main hand and off-hand.
// Manifold Master (Master at Arms) adds a third. Slot I keeps the old names (weapon, offhand, quiver); II and III add the number.
const ROMAN = ['', 'I', 'II', 'III'];
const baseOf = (slot) => String(slot || '').replace(/[23]$/, '');
const setOf = (slot) => +(String(slot || '').match(/^(?:weapon|offhand|quiver)([23])$/) || [0, 1])[1];
const kindOf = (slot) => { const b = baseOf(slot); return b === 'weapon' ? 'weapon' : b === 'offhand' || b === 'quiver' ? 'off' : null; };
const key = (base, n) => base + (n > 1 ? n : '');
const one = (v) => [].concat(v || []).filter(Boolean)[0] || null;
const BASES = { weapon: ['weapon'], off: ['offhand', 'quiver'] };
// The key of what is saved in slot n. An off-hand slot holds one thing: a shield, a focus or a quiver.
function at(eq, kind, n) { return BASES[kind].map((b) => key(b, n)).find((k) => one((eq || {})[k])) || null; }
const get = (eq, kind, n) => { const k = at(eq, kind, n); return k ? one(eq[k]) : null; };
// The key this exact item is saved under, or null.
function find(eq, item, kind) {
  if (!item || !item.raw) return null;
  for (let n = 1; n <= 3; n++) for (const b of BASES[kind]) { const k = key(b, n), w = one((eq || {})[k]); if (w && w.raw === item.raw) return k; }
  return null;
}
// Saves into slot n. An item already in another slot changes places with what was there, so neither is lost.
function put(eq, item, base, n) {
  const out = Object.assign({}, eq), kind = kindOf(base), to = key(base, n), from = find(out, item, kind);
  const had = one(out[to]) ? to : n > 1 ? at(out, kind, n) : null, old = had && one(out[had]);
  if (from) delete out[from];
  if (had) delete out[had];
  if (from && from !== to && old && old.raw !== item.raw) out[key(baseOf(had), setOf(from))] = old;
  out[to] = item;
  return out;
}
// Can this character have slot III? Only Master at Arms, once Manifold Master is taken. With no ascendancy ticks yet, the guide's stage decides.
function third(build, phase, asc, eq) {
  if (at(eq, 'weapon', 3) || at(eq, 'off', 3)) return true; // never hide something saved there
  if (!/master.{1,4}arms/i.test((build || {}).ascendancy || '')) return false;
  const has = [...(asc || [])];
  return has.length ? has.includes('Manifold Master') : JSON.stringify((phase || {}).ascendancy || '').includes('Manifold Master');
}
module.exports = { ROMAN, baseOf, setOf, kindOf, key, at, get, find, put, third };
