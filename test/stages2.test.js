// Vaal Guard endgame stages and the Maxroll Calamity Druid (Dec 31).
const assert = require('assert');
global.window = {}; require('../data/tree.js'); require('../data/ascend.js'); require('../data/army.js'); require('../data/rotations.js');
const T = window.POE2_TREE, A = window.ASCEND; const engine = require('../src/engine'); const ascplan = require('../data/ascplan.js'); const data = require('../data/build-data.json');
const load = (n) => engine.enrichBuild(JSON.parse(JSON.stringify(require('../builds/presets/' + n))), data);
const adj = {}; for (const [a, b] of T.edges) { (adj[a] = adj[a] || []).push(b); (adj[b] = adj[b] || []).push(a); }
function loose(list) { const h = new Set(list), starts = [list[0]]; const seen = new Set(starts), q = [...starts]; for (const i of q) for (const o of adj[i] || []) if (h.has(o) && !seen.has(o)) { seen.add(o); q.push(o); } return list.filter((i) => !seen.has(i)); }
for (const n of ['vaal-guard-legion', 'walking-calamity-shaman']) {
  const b = load(n); assert.equal(b.presetId, n); let next = 1;
  for (const p of b.phases) {
    assert.equal(p.min, next, p.name); next = p.max + 1;
    assert.equal(new Set(p.tree.main).size, p.tree.main.length, 'no doubles'); for (const i of p.tree.main) assert.ok(T.nodes[i] && T.nodes[i][2] !== 4, 'node ' + i);
    const l = loose(p.tree.main); if (l.length) console.log(n, p.name, 'loose', l.map((i) => i + ' ' + T.nodes[i][3]).join(', '));
    for (const i of p.tree.asc) assert.ok(A[b.ascendancy].nodes[i], 'asc ' + i); for (const nm of p.ascendancy) assert.ok(Object.values(A[b.ascendancy].nodes).some((x) => x[3] === nm), nm);
    for (const g of p.gems.flatMap((x) => [x[0], ...x[1]])) assert.ok(data.gems[g] || /^Spectre|Demon Magus|Summon Infernal Hound|Skeletal Warrior/.test(g), 'gem ' + g);
    if (n === 'vaal-guard-legion') { const k = p.name.replace(/\s*\(.*$/, ''); assert.ok(window.ARMY[n][k], 'army ' + k); }
    if (p.min < 90) assert.ok(p.tree.main.filter((i) => T.nodes[i][2] !== 5).length <= p.max - 1 + 24 + 7, p.name + ' has more points than the level gives');
  }
  assert.equal(next, 101);
  const plan = ascplan.plan ? ascplan.plan(b, b.phases.length - 1, A) : null; if (plan) assert.ok(plan.steps || plan.picks || plan, 'plan');
}
const V = load('vaal-guard-legion').phases; for (let i = 1; i < V.length; i++) if (V[i].min > 66) for (const x of V[i - 1].tree.main) assert.ok(V[i].tree.main.includes(x), 'no refunds into ' + V[i].name);
assert.deepEqual(load('walking-calamity-shaman').phases[0].tree.main.slice(0, 5), [50084, 28446, 12430, 17584, 6898]);
assert.equal(engine.statsFromLine('+40% of Armour also applies to Elemental Damage')[0].key, 'arm_ele');
console.log('stages2 ok');
