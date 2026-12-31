'use strict';
// Characters keep their own progress: the one-time move, switching, and whose passive point is whose. Made-up names and points.
const assert = require('assert');
const C = require('../src/chars');
// two class starts (1 and 100) whose trees touch at 5: 1-2-3-4-5, 100-101-102-5
const adj = new Map(); const link = (a, b) => { for (const [x, y] of [[a, b], [b, a]]) { if (!adj.has(x)) adj.set(x, new Set()); adj.get(x).add(y); } };
[[1, 2], [2, 3], [3, 4], [4, 5], [100, 101], [101, 102], [102, 5], [5, 6]].forEach(([a, b]) => link(a, b));
const env = (o) => Object.assign({ classOf: (k) => (k === 'preset:a' || k === 'preset:a2' ? 'A' : k === 'preset:b' ? 'B' : null), titleOf: (k) => k, sockets: (k) => new Set(k === 'preset:b' ? ['Totem|Haste'] : ['Bow|Fork']), starts: { A: 1, B: 100 }, adj, events: [], seen: new Map(), now: 1000 }, o);
const snap = (n, taken, at, x) => Object.assign({ charName: n, level: 10, equipped: {}, ticks: {}, gemsOwned: {}, variants: {}, taken, asc: [], at }, x);

// the move: one record per name, shared gear, ticks per build, the old save untouched
const old = { players: [{ charName: 'Ann', level: 12, preset: 'a', savedPassives: [2, 3, 101, 102], ticks: { x: true }, gemsOwned: { Bow: true }, gemSlots: { 'Bow|Fork': true, 'Totem|Haste': true } }, { charName: 'Bob', level: 9, preset: 'b', savedPassives: [101, 102] }],
  buildSnaps: { 'preset:a': snap('Ann', [2], 100), 'preset:a2': snap('Ann', [2], 50, { ticks: { y: true } }), 'urls:u': snap('', [7], 60), 'preset:b': snap('Cat', [], 70) } };
const before = JSON.stringify(old);
const ev = [{ ts: 110, kind: 'allocated', node: 101 }, { ts: 111, kind: 'allocated', node: 102 }, { ts: 120, kind: 'allocated', node: 3 }];
const m = C.migrate(old, env({ events: ev }));
assert.strictEqual(JSON.stringify(old), before, 'the old save is not edited');
assert.deepStrictEqual(Object.keys(m.chars).sort(), ['ann', 'bob']);
assert.deepStrictEqual(m.chars.ann.taken.sort(), [2, 3], 'points of the other character come out');
assert.deepStrictEqual(m.chars.ann.treeBefore, [2, 3, 101, 102], 'and the old tree is kept');
assert.deepStrictEqual(m.chars.ann.builds.map((b) => [b.key, b.ticks]), [['preset:a', { x: true }], ['preset:a2', { y: true }]]);
assert.deepStrictEqual(m.chars.bob.gemSlots, { 'Totem|Haste': true });
assert.deepStrictEqual(m.chars.ann.gemSlots, { 'Bow|Fork': true });
assert.deepStrictEqual(m.setAside.map((x) => x.from), ['urls:u', 'preset:b'], 'no name, or only a name: kept aside');
// a point nobody accounts for: the tree is left alone
const m2 = C.migrate(Object.assign({}, old, { players: [Object.assign({}, old.players[0], { savedPassives: [2, 3, 6, 101, 102] }), old.players[1]] }), env({ events: ev }));
assert.strictEqual(m2.chars.ann.taken.length, 5); assert.ok(m2.report.some((r) => r.kind === 'treeUnsure'));
// the same character in both slots: one record, second copy kept aside, second slot empty
const m3 = C.migrate({ players: [{ charName: 'Ann', preset: 'a', savedPassives: [2] }, { charName: 'ann', preset: 'a2', savedPassives: [2, 3] }] }, env());
assert.deepStrictEqual(m3.chars.ann.taken, [2, 3]); assert.strictEqual(m3.setAside.length, 1); assert.deepStrictEqual(m3.duo.map((d) => d.id), ['ann', '']);
// odd saves never throw
for (const o of [{}, { players: null }, { players: [null, 5, 'x'] }, { players: [{ charName: 7, savedPassives: 'no', level: 'x' }], buildSnaps: { a: 1, 'preset:zz': { charName: 'Zed', taken: [1, null, 'q'], asc: 4, equipped: [], ticks: 3 }, 'urls:': null } }, { buildSnaps: [] }]) C.migrate(o, env());

// in and out of a slot: nothing carries over
const chars = {}; const p = Object.assign(C.blank(), { charName: 'Ann', preset: 'a', level: 20, gemSlots: { s: true }, sheet: { life: 5 }, wornAt: { ring: 3 }, ticks: { t: true } });
C.store(chars, 'ann', p, { taken: [2], asc: ['x'] }, 'preset:a', { title: 'A', cls: 'A' }, 1);
C.load(null, 'preset:b', p);
assert.deepStrictEqual(p, Object.assign(C.blank(), { preset: 'b' }));
C.load(chars.ann, 'preset:a2', p);
assert.deepStrictEqual([p.charName, p.level, p.gemSlots, p.ticks], ['Ann', 20, { s: true }, {}], 'another build of the same character: same gear and gems, its own ticks');
C.load(chars.ann, 'preset:a', p); assert.deepStrictEqual(p.ticks, { t: true });

// whose point is it
const w = (start, taken, on, seen) => ({ start, taken: new Set(taken), on, seen });
const own = (who, kind, n) => { const r = C.ownerOf(adj, who, kind, n); return r && r.k; };
assert.strictEqual(own([w(1, [2], true, 1), w(100, [101], false, 9)], 'allocated', 3), 0);
assert.strictEqual(own([w(1, [2], true, 1), w(100, [101], false, 9)], 'allocated', 102), 1, 'fits only the character who is not on screen');
assert.strictEqual(own([w(1, [2, 3, 4], true, 1), w(100, [101, 102], false, 9)], 'allocated', 5), 1, 'fits both: whoever levelled last');
assert.strictEqual(own([w(1, [2, 3, 4], true, 9), w(100, [101, 102], false, 1)], 'allocated', 5), 0);
assert.strictEqual(own([w(1, [2, 3, 4], true, 1), w(100, [101, 102], true, 2)], 'allocated', 5), null, 'both on screen and nothing tells them apart: nobody');
assert.strictEqual(own([w(1, [2, 3, 4, 5, 6], true, 1), w(100, [101, 102, 5], true, 1)], 'unallocated', 5), 1, 'a refund comes off the tree where nothing hangs on it');
console.log('ok  characters keep their own progress');
