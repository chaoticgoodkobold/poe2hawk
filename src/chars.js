// Progress belongs to a character, by name. A slot (P1, P2) only shows one of them at a time.
// Level, tree, ascendancy, gear and gems are the character's own and shared by all its builds, because the game only has
// one of each. Checklist ticks and options belong to one build of one character.

'use strict';

const CHAR_FIELDS = ['level', 'equipped', 'gemsOwned', 'gemLevels', 'gemSlots', 'swapTicks', 'wornAt', 'sheet', 'treePoints', 'treeDrift',
  'treeRebuiltAt', 'treeBefore', 'flaskAck', 'pins', 'endgame', 'gemScan', 'legacyPid', 'uniqList'];
const BUILD_FIELDS = ['ticks', 'variants'];

const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const copy = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
const idOf = (name) => String(name == null ? '' : name).trim().toLowerCase();
const nums = (a) => (Array.isArray(a) ? [...new Set(a.filter((n) => Number.isFinite(n)))] : []);
const strs = (a) => (Array.isArray(a) ? [...new Set(a.filter((n) => typeof n === 'string' && n))] : []);
const level = (v) => Math.max(1, Math.min(100, Math.floor(+v) || 1));
const filled = (o) => isObj(o) && Object.values(o).some((v) => (Array.isArray(v) ? v.filter(Boolean).length : !!v));

const blank = () => ({ charName: '', level: 1, equipped: {}, ticks: {}, collapsed: false, variants: {}, gemsOwned: {} });

// Anything worth keeping in this slot or save?
function hasContent(p, taken, asc) {
  return !!(nums(taken).length || strs(asc).length || filled(p.equipped) || filled(p.gemsOwned) || filled(p.ticks) || filled(p.gemSlots) || (p.pins || []).length);
}

// Which build a slot is on. Always names the guide outright, so the key means the same thing in either slot.
function keyOf(p, i) {
  if (p.preset) return 'preset:' + p.preset;
  if (Array.isArray(p.customUrls) && p.customUrls.length) return 'urls:' + p.customUrls.join('|');
  return 'guide:' + (p.guide != null ? p.guide : i);
}
function setKey(p, key) {
  delete p.preset; delete p.customUrls; delete p.guide;
  if (key.startsWith('preset:')) p.preset = key.slice(7);
  else if (key.startsWith('urls:')) p.customUrls = key.slice(5).split('|');
  else p.guide = +key.slice(6);
}

// Write a slot's progress to its character. info: { title, cls, asc } of the build it is on.
function store(chars, id, p, live, key, info, now) {
  const rec = chars[id] || (chars[id] = { name: p.charName || '', builds: [] });
  rec.name = p.charName || rec.name || '';
  if (info && info.cls) rec.cls = info.cls;
  for (const f of CHAR_FIELDS) { if (p[f] === undefined || p[f] === null) delete rec[f]; else rec[f] = copy(p[f]); }
  rec.taken = nums(live.taken); rec.ascTaken = strs(live.asc);
  let b = rec.builds.find((x) => x.key === key);
  if (!b) rec.builds.push(b = { key });
  if (info && info.title) { b.title = info.title; b.cls = info.cls + (info.asc ? ' / ' + info.asc : ''); }
  for (const f of BUILD_FIELDS) b[f] = copy(p[f] || {});
  if (rec.cur !== key || !b.at) b.at = now;
  rec.cur = key; rec.at = now;
  return rec;
}
// Put a character into a slot object, in place. Everything the slot held before is cleared first.
function load(rec, key, p) {
  const keep = p.collapsed;
  for (const k of Object.keys(p)) delete p[k];
  Object.assign(p, blank(), { collapsed: !!keep });
  setKey(p, key);
  if (!rec) return p;
  p.charName = rec.name || '';
  for (const f of CHAR_FIELDS) if (rec[f] !== undefined) p[f] = copy(rec[f]);
  const b = (rec.builds || []).find((x) => x.key === key);
  for (const f of BUILD_FIELDS) p[f] = copy((b && b[f]) || {});
  return p;
}

// ---------- which character a passive point belongs to ----------
// The game's log never says. who = [{ start, taken:Set, guide:Set?, on:bool, seen:number }] : on = in a slot now.
function connects(adj, start, taken, node) {
  const nb = adj.get(node); if (!nb) return false;
  if (nb.has(start)) return true;
  for (const n of nb) if (taken.has(n)) return true;
  return false;
}
// Every point still joined to the class start.
function joined(adj, start, taken) {
  const seen = new Set(); const q = [];
  for (const n of adj.get(start) || []) if (taken.has(n)) { seen.add(n); q.push(n); }
  while (q.length) for (const m of adj.get(q.pop()) || []) if (taken.has(m) && !seen.has(m)) { seen.add(m); q.push(m); }
  return seen;
}
// Returns { k, sure } (index into who) or null when nobody fits or it can't be told.
function ownerOf(adj, who, kind, node) {
  let c = who.map((_, k) => k).filter((k) => (kind === 'allocated' ? !who[k].taken.has(node) && connects(adj, who[k].start, who[k].taken, node) : who[k].taken.has(node)));
  if (!c.length) return null;
  if (c.length > 1 && kind !== 'allocated') {
    // the game only refunds a point nothing else hangs on
    const free = c.filter((k) => { const s = new Set(who[k].taken); const was = joined(adj, who[k].start, s).size; s.delete(node); return joined(adj, who[k].start, s).size === was - 1; });
    if (free.length) c = free;
  }
  if (c.length === 1) return { k: c[0], sure: true };
  // Someone who isn't in a slot has levelled more recently than everyone here: the player switched characters in game first.
  const on = c.filter((k) => who[k].on), off = c.filter((k) => !who[k].on);
  if (off.length) {
    const top = (l) => l.reduce((a, k) => (a < 0 || (who[k].seen || 0) > (who[a].seen || 0) ? k : a), -1);
    const o = top(off), n = top(who.map((_, k) => k).filter((k) => who[k].on));
    if (!on.length) return { k: o, sure: false };
    if (n >= 0 && (who[o].seen || 0) > (who[n].seen || 0)) return { k: o, sure: false };
    c = on;
  }
  if (c.length > 1) { const g = c.filter((k) => who[k].guide && who[k].guide.has(node)); if (g.length) c = g; }
  return c.length === 1 ? { k: c[0], sure: !off.length } : null;
}

// ---------- one-time move from per-slot and per-build saves ----------
// env: { classOf(key), titleOf(key), sockets(key) -> Set|null, starts, adj, events: [{ ts, kind, node }], seen: Map(id -> { ts, level, cls }), now }
// Never edits old: returns { chars, setAside, duo, players, report }. Old saves stay in state.buildSnaps as they were.
function migrate(old, env) {
  const report = [], setAside = [], chars = {};
  const snaps = Object.entries(isObj(old.buildSnaps) ? old.buildSnaps : {}).filter(([k, v]) => /^(guide|preset|urls):./.test(k) && isObj(v));
  const live = (Array.isArray(old.players) ? old.players : []).map((p, i) => (isObj(p) ? { p, i, id: idOf(p.charName), key: keyOf(p, i) } : null)).filter(Boolean);
  const contentOf = (v) => hasContent(v, v.taken, v.asc);
  const names = new Map();
  for (const l of live) if (l.id && !names.has(l.id)) names.set(l.id, String(l.p.charName).trim());
  for (const [k, v] of snaps) {
    const id = idOf(v.charName);
    if (id && (contentOf(v) || names.has(id))) { if (!names.has(id)) names.set(id, String(v.charName).trim()); }
    else if (contentOf(v) || id) { setAside.push({ from: k, why: id ? 'nothing saved but a name' : 'no character name', save: copy(v) }); report.push({ kind: 'aside', from: k, name: v.charName || '', level: v.level || 0 }); }
  }
  const legacyAsc = isObj(old.ascByChar) ? old.ascByChar : {};
  for (const [id, name] of names) {
    const mine = snaps.filter(([, v]) => idOf(v.charName) === id).sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
    const slots = live.filter((l) => l.id === id);
    // the same character in both slots is the old bug: the fuller copy counts, the other is kept aside
    slots.sort((a, b) => nums(b.p.savedPassives).length - nums(a.p.savedPassives).length || a.i - b.i);
    for (const d of slots.slice(1)) { setAside.push({ from: 'P' + (d.i + 1), why: 'second copy of ' + name, save: copy(d.p) }); report.push({ kind: 'aside', from: 'P' + (d.i + 1), name, level: d.p.level || 0 }); }
    const s = slots[0], rec = { name, builds: [] };
    const fullest = (mine.find(([, v]) => nums(v.taken).length) || [])[1];
    if (s) for (const f of CHAR_FIELDS) if (s.p[f] != null) rec[f] = copy(s.p[f]);
    const pick = (f, from) => { if (!filled(rec[f])) { const v = mine.map((x) => x[1][from || f]).find(filled); if (v) rec[f] = copy(v); } };
    pick('equipped'); pick('gemsOwned');
    const seen = env.seen.get(id);
    rec.level = level(Math.max(rec.level || 1, ...mine.map(([, v]) => +v.level || 1), (seen && seen.level) || 1));
    if (seen) rec.seen = seen.ts;
    const src = s && nums(s.p.savedPassives).length ? s.p.savedPassives : fullest ? fullest.taken : [];
    rec.taken = nums(src);
    const asc = (s && strs(s.p.savedAsc).length ? s.p.savedAsc : (mine.find(([, v]) => strs(v.asc).length) || [0, {}])[1].asc) || [];
    rec.ascTaken = strs([].concat(legacyAsc[id] || [], asc));
    const add = (key, v, at) => { if (!rec.builds.some((b) => b.key === key)) rec.builds.push({ key, title: env.titleOf(key), at: at || 0, ticks: isObj(v.ticks) ? copy(v.ticks) : {}, variants: isObj(v.variants) ? copy(v.variants) : {} }); };
    if (s) add(s.key, s.p, env.now);
    for (const [k, v] of mine) add(k, v, v.at);
    rec.cur = s ? s.key : rec.builds.length ? rec.builds[0].key : null;
    rec.cls = env.classOf(rec.cur) || null;
    if (s) rec.legacyPid = s.i;
    rec.at = s ? env.now : (mine[0] && mine[0][1].at) || 0;
    chars[id] = rec;
  }
  // Support socket ticks were never cleared when a slot changed character. One that only fits another character's build goes there.
  const socketsOf = (rec) => { const out = new Set(); let known = true; for (const b of rec.builds) { const s = env.sockets(b.key); if (!s) known = false; else for (const x of s) out.add(x); } return { set: out, known }; };
  const fits = new Map(Object.entries(chars).map(([id, r]) => [id, socketsOf(r)]));
  for (const [id, rec] of Object.entries(chars)) {
    if (!isObj(rec.gemSlots) || !fits.get(id).known) continue;
    for (const k of Object.keys(rec.gemSlots)) {
      const others = [...fits].filter(([o, f]) => o !== id && f.set.has(k)).map(([o]) => o);
      if (fits.get(id).set.has(k)) { if (others.length) report.push({ kind: 'socketShared', key: k, stays: rec.name, also: others.map((o) => chars[o].name) }); continue; }
      if (others.length !== 1) { report.push({ kind: 'socketUnknown', key: k, stays: rec.name }); continue; }
      const to = chars[others[0]]; to.gemSlots = to.gemSlots || {};
      to.gemSlots[k] = rec.gemSlots[k]; delete rec.gemSlots[k];
      report.push({ kind: 'socketMoved', key: k, from: rec.name, to: to.name });
    }
  }
  repairTrees(chars, snaps, env, report);
  const duo = live.map((l) => (l.id && chars[l.id] ? { id: l.id, key: l.key } : { id: '', key: l.key }));
  for (let i = 1; i < duo.length; i++) if (duo[i].id && duo.slice(0, i).some((d) => d.id === duo[i].id)) duo[i] = { id: '', key: duo[i].key };
  return { chars, setAside, duo, report };
}

// Points of another character can sit in a tree (old log lines were read again on every restart). A tree is only changed when
// every point is accounted for: the last clean save plus what the log added since gives a tree that the saved one contains whole,
// and everything beyond it is in another character's own saved tree. Otherwise it is left alone and only reported.
function repairTrees(chars, snaps, env, report) {
  const all = Object.entries(chars);
  const start = (r) => env.starts[r.cls];
  const base = new Map(all.map(([id]) => { const s = snaps.filter(([, v]) => idOf(v.charName) === id && nums(v.taken).length).sort((a, b) => (b[1].at || 0) - (a[1].at || 0))[0]; return [id, s ? s[1] : null]; }));
  const net = new Map(); // how many characters hold each point, going by the whole log
  for (const e of env.events) net.set(e.node, Math.max(0, (net.get(e.node) || 0) + (e.kind === 'allocated' ? 1 : -1)));
  const fixes = [];
  for (const [id, rec] of all) {
    const b = base.get(id); if (!b || !b.at || start(rec) == null || !rec.taken.length) continue;
    const set = new Set(nums(b.taken));
    if (joined(env.adj, start(rec), set).size !== set.size) continue; // that save isn't clean itself
    for (const e of env.events) {
      if (!(e.ts > b.at)) continue;
      if (e.kind === 'unallocated') { set.delete(e.node); continue; }
      if (!connects(env.adj, start(rec), set, e.node)) continue;
      // Another character has it too: it only counts for this one when the log shows it taken more often than others have it.
      if ((net.get(e.node) || 0) <= all.filter(([o, r]) => o !== id && r.taken.includes(e.node)).length) continue;
      set.add(e.node);
    }
    const extra = rec.taken.filter((n) => !set.has(n)), short = [...set].filter((n) => !rec.taken.includes(n));
    if (!extra.length) continue;
    const others = new Set(all.filter(([o]) => o !== id).flatMap(([, r]) => r.taken));
    if (!short.length && extra.every((n) => others.has(n))) fixes.push([rec, [...set], extra.length]);
    else report.push({ kind: 'treeUnsure', name: rec.name, points: rec.taken.length, extra: extra.length });
  }
  for (const [rec, tree, extra] of fixes) {
    report.push({ kind: 'treeFixed', name: rec.name, before: rec.taken.length, after: tree.length, extra });
    rec.treeBefore = rec.taken.slice(); rec.taken = tree;
  }
}

module.exports = { CHAR_FIELDS, BUILD_FIELDS, blank, idOf, keyOf, setKey, store, load, hasContent, connects, joined, ownerOf, migrate };
