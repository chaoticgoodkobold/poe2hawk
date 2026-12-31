// The guide's late stages (Dec 31): present, reachable by level, with a tree, and a refresh keeps them.
const assert = require('assert');
const engine = require('../src/engine'); const refresh = require('../src/guideRefresh'); const ascplan = require('../data/ascplan.js');
const data = require('../data/build-data.json');
const load = (f) => engine.enrichBuild(JSON.parse(JSON.stringify(require(f))), data);
const P1 = load('../builds/p1-duelist'), P2 = load('../builds/p2-ranger');
const want = { p1: [['Late Endgame', 90], ['Speed', 94], ['Speed High-end', 97]], p2: [['Uber Endgame', 92]] };
for (const b of [P1, P2]) {
  let next = 1;
  for (const p of b.phases) { assert.equal(p.min, next, b.id + ' ' + p.name + ' starts where the last ends'); assert.ok(p.max >= p.min); next = p.max + 1; }
  assert.equal(next, 101);
  for (const [name, lv] of want[b.id]) {
    const p = b.phases[engine.phaseFor(b, lv)];
    assert.equal(p.name, name); assert.ok(p.tree && p.tree.main.length > 90 && p.tree.asc.length, name + ' tree'); assert.ok(p.gems.length >= 7);
    for (const g of p.gems.flatMap((x) => [x[0], ...x[1]])) assert.ok(data.gems[g], 'unknown gem ' + g);
    assert.ok(refresh.SOURCES[b.id].some((s) => name in s.map), name + ' is in the daily refresh');
  }
}
console.log('stages ok');
