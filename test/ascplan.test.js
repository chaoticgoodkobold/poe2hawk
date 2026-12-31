'use strict';
// Ascendancy tab: every ready-made build gets a drawable plan, at every stage.
const assert = require('assert'), fs = require('fs'), path = require('path');
const window = {}; new Function('window', fs.readFileSync(path.join(__dirname, '../data/ascend.js'), 'utf8'))(window);
const { plan } = require('../data/ascplan.js');
const dir = path.join(__dirname, '../builds/presets'), at = (f, k) => plan(require(path.join(dir, f)), k, window.ASCEND);
for (const f of fs.readdirSync(dir)) {
  const b = require(path.join(dir, f));
  b.phases.forEach((_, k) => {
    const p = plan(b, k, window.ASCEND); assert(p && p.steps.length, f + ' stage ' + k + ' has no picks');
    assert(p.points <= 8, f + ' stage ' + k + ' spends ' + p.points);
    const seen = []; for (const s of p.steps) { s.after.forEach((a) => assert(seen.includes(a), f + ': ' + s.name + ' before ' + a)); seen.push(s.name); }
  });
}
const names = (p) => p.steps.map((s) => s.name).join(' > ');
assert.strictEqual(names(at('ice-shot-deadeye.js', 0)), 'Projectile Proximity Specialisation > Endless Munitions > Gathering Winds > Mirage Deadeye');
assert.strictEqual(names(at('vaal-guard-legion.js', 0)), "Vassal of K'Tash > Loyal Hellhound > Altered Flesh > Beidat's Will");
assert(at('sandblast-master-at-arms.js', 0).steps.every((s) => s.tie), 'Sandblast has no order in its guide');
assert(at('squire-knight.js', 3).swaps[0].in.includes('Bannerlord'));
console.log('ok  ascendancy plans');
