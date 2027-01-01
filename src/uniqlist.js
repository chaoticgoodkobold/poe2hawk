'use strict';
// The Uniques tab: what a character's build uses, plus the player's own changes to that list.
// Changes are kept per character as { add: [names], hide: [names], order: [names] } (uniqList, see CHAR_FIELDS in src/chars.js).
const low = (s) => String(s == null ? '' : s).trim().toLowerCase();
const clean = (s) => String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, '').replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim().slice(0, 60);
const list = (a) => (Array.isArray(a) ? a.map(clean).filter(Boolean) : []);
const norm = (u) => ({ add: list(u && u.add), hide: list(u && u.hide), order: list(u && u.order) });
const has = (a, n) => a.some((x) => low(x) === low(n));
const SLOT_OF = { weapon: 'Weapon', weapon2: 'Weapon', weapon3: 'Weapon', offhand: 'Off-hand', quiver: 'Quiver', helmet: 'Helmet', body: 'Body Armour', gloves: 'Gloves', boots: 'Boots', belt: 'Belt', amulet: 'Amulet', ring: 'Ring', jewel: 'Jewel' };

// Every unique a build names: its own list, the ones a stage asks for, and what the Squire wears.
function ofBuild(b) {
  const out = [], put = (n, o) => { n = clean(n); if (!n) return; const was = out.find((x) => low(x.n) === low(n)); if (!was) out.push(Object.assign({ n }, o)); else if (o && o.slot && !was.slot) was.slot = o.slot; };
  for (const n of (b && b.uniques) || []) put(n, { slot: (b.uniqueSlots || {})[n] || '' });
  for (const ph of (b && b.phases) || []) {
    for (const [slot, lines] of Object.entries(ph.gear || {})) for (const l of lines || []) { const m = /^!?U:(.+)$/i.exec(l); if (m) put(m[1], { slot: SLOT_OF[slot] || '' }); }
    for (const [slot, it] of Object.entries(ph.companion || {})) if (it && it.unique) put(it.name, { slot: SLOT_OF[slot] || '', squire: true });
  }
  return out;
}
// The list to show, and what was taken off it. known: lowercase name -> { n, slot, base, level }. worn: names saved as worn.
function build(b, mine, known, worn) {
  const u = norm(mine), all = ofBuild(b), rows = [], hidden = [];
  for (const n of u.add) if (!has(all.map((x) => x.n), n)) all.push({ n, added: true });
  for (const x of all) {
    const k = known.get(low(x.n)) || {};
    const r = { n: k.n || x.n, slot: k.slot || x.slot || '', base: k.base || '', level: k.level || null, worn: has(worn || [], x.n), added: !!x.added, squire: !!x.squire };
    (has(u.hide, x.n) ? hidden : rows).push(r);
  }
  // the player's own order first, then by the level it can be worn
  const at = (n) => { const k = u.order.findIndex((x) => low(x) === low(n)); return k < 0 ? 1e6 : k; };
  rows.sort((p, q) => at(p.n) - at(q.n) || (p.level || 999) - (q.level || 999) || p.n.localeCompare(q.n));
  return { rows, hidden };
}
// Changes. Each returns the new { add, hide, order }, or null when nothing is left to remember.
const pack = (u) => (u.add.length || u.hide.length || u.order.length ? u : null);
function add(mine, name, b) {
  const u = norm(mine), n = clean(name); if (!n) return pack(u);
  u.hide = u.hide.filter((x) => low(x) !== low(n));
  if (!has(u.add, n) && !has(ofBuild(b).map((x) => x.n), n) && u.add.length < 60) u.add.push(n);
  return pack(u);
}
function remove(mine, name, b) {
  const u = norm(mine), n = clean(name); if (!n) return pack(u);
  u.add = u.add.filter((x) => low(x) !== low(n)); u.order = u.order.filter((x) => low(x) !== low(n));
  if (has(ofBuild(b).map((x) => x.n), n) && !has(u.hide, n)) u.hide.push(n);
  return pack(u);
}
// to: 'top', 'up' or 'down'. shown = the names as they are on screen now.
function move(mine, name, to, shown) {
  const u = norm(mine), a = list(shown), k = a.findIndex((x) => low(x) === low(clean(name))); if (k < 0) return pack(u);
  const j = to === 'top' ? 0 : to === 'up' ? k - 1 : k + 1; if (j < 0 || j >= a.length || j === k) return pack(u);
  const [x] = a.splice(k, 1); a.splice(j, 0, x);
  u.order = a; return pack(u);
}
module.exports = { ofBuild, build, add, remove, move, norm, clean, low };
