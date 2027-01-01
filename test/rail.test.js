'use strict';
// Center rail: opening, closing, the one cycle key, the copied item over a tab, and the view sizes.
const assert = require('assert'), R = require('../src/rail');
let s = R.start();
assert.equal(R.isOpen(s), false);
s = R.open(s, 'gems'); assert.equal(s.page, 'gems'); assert.ok(R.isOpen(s));
assert.equal(R.open(s, 'gems').page, null); // same icon closes
assert.equal(R.open(s, 'nope'), s);
s = R.sub(s, 'shop'); assert.equal(s.sub, 'shop');
assert.equal(R.player(s, 1).sub, 'shop'); // the switch keeps the page inside
// copied item over an open tab: X, or that tab's icon, brings it back as it was
let t = R.item(s, 1); assert.ok(t.item); assert.equal(R.viewPid(t, 2), 1); assert.equal(t.page, 'gems');
assert.deepEqual([R.close(t).page, R.close(t).sub, R.close(t).item], ['gems', 'shop', false]);
assert.deepEqual([R.open(t, 'gems').page, R.open(t, 'gems').sub, R.open(t, 'gems').item], ['gems', 'shop', false]);
assert.deepEqual([R.open(t, 'stats').page, R.open(t, 'stats').sub], ['stats', null]);
assert.equal(R.player(t, 0).itemPid, 0); assert.equal(R.player(t, 0).pid, 0);
// copied item with nothing open: X closes the panel
t = R.item(R.start(), 0); assert.ok(R.isOpen(t)); assert.equal(R.isOpen(R.close(t)), false);
assert.equal(R.item(R.start(), 0, { itemOpens: 'none' }).item, false);
// one key goes through every tab once, then closes
let c = R.start(); const seen = []; for (let k = 0; k < 10; k++) { c = R.cycle(c); seen.push(c.page); }
assert.deepEqual(seen, ['gear', 'uniques', 'tree', 'gems', 'atlas', 'quests', 'bosses', 'stats', 'setup', null]);
assert.equal(R.cycle(R.item(R.open(R.start(), 'stats'), 0)).page, 'stats');
// a step on player 2's side opens their page even if player 1's is open
assert.equal(R.open(R.open(R.start(), 'tree'), 'tree', { pid: 1 }).pid, 1); assert.equal(R.open(R.open(R.start(), 'tree'), 'tree', { pid: 1 }).page, 'tree');
// shared pages
assert.equal(R.viewPid(Object.assign(R.start(), { page: 'atlas', pid: 1 }), 2, [76, 76]), 0); assert.equal(R.viewPid(Object.assign(R.start(), { page: 'atlas' }), 2, [20, 70]), 1);
assert.equal(R.viewPid(Object.assign(R.start(), { page: 'setup', pid: 1 }), 2), 0); assert.equal(R.viewPid(Object.assign(R.start(), { page: 'setup', sub: 'look', pid: 1 }), 2), 1);
assert.equal(R.viewPid(Object.assign(R.start(), { page: 'gems', pid: 1 }), 1), 0);
// sizes: nothing overlaps, everything inside the window
for (const [w, h] of [[2560, 1369], [1920, 1040], [1280, 700]]) for (const n of [1, 2]) for (const o of [false, true]) for (const z of [0.8, 1, 1.5]) {
  const L = R.layout(w, h, n, o, z); const B = [...L.sides, L.rail, L.panel].filter(Boolean).sort((a, b) => a.x - b.x);
  assert.equal(L.sides.length, n); assert.equal(!!L.panel, o);
  B.forEach((b, k) => { assert.ok(b.width > 60); if (k) assert.ok(b.x >= B[k - 1].x + B[k - 1].width, [w, n, o, z] + ''); });
  const e = B[B.length - 1]; assert.equal(e.x + e.width, w);
}
const L = R.layout(2560, 1369, 2, true, 1); assert.deepEqual([L.sides[0].width, L.rail.width, L.panel.width, L.sides[1].width], [760, 132, 908, 760]);
console.log('rail: all passed');
