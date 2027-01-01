'use strict';
// Ring 1 and ring 2 are separate slots.
const assert = require('assert'), fs = require('fs'), path = require('path');
const R = require('../src/rings'), engine = require('../src/engine.js');
const a = { name: 'A', raw: 'a' }, b = { name: 'B', raw: 'b' }, c = { name: 'C', raw: 'c' };
assert.deepEqual(R.two(undefined), [null, null]); assert.deepEqual(R.two([a, b]), [a, b]); assert.deepEqual(R.two(a), [a, null]); // old saves keep both rings
assert.equal(R.auto([a, null], b), 1); assert.equal(R.auto([null, a], b), 0); assert.equal(R.auto([a, b], c), -1); assert.equal(R.auto([a, b], b), 1);
assert.deepEqual(R.put([a, b], c, 0), [c, b]); assert.deepEqual(R.put([a, b], c, 1), [a, c]); assert.deepEqual(R.put([a, b], a, 1), [b, a]); assert.deepEqual(R.put([a, null], a, 1), [null, a]);
const DATA = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/build-data.json'), 'utf8'));
const B = engine.enrichBuild(JSON.parse(JSON.stringify(require('../builds/presets/ice-shot-deadeye.js'))), DATA);
const mk = (n, mods) => engine.parseItem(['Item Class: Rings', 'Rarity: Rare', n, 'Iron Ring', '--------', 'Item Level: 80', '--------'].concat(mods).join('\n'));
const weak = mk('Weak', ['10% increased Light Radius']), good = mk('Good', ['+100 to maximum Life', '+30% to Fire Resistance']), it = mk('New', ['+90 to maximum Life']);
const at = (ring) => engine.evaluate(it, B, { level: 75, equipped: { ring } });
// compared with the weaker ring, by its real slot, also when the first slot is empty
assert.equal(at([weak, good]).vsRing, 1); assert.equal(at([good, weak]).vsRing, 2); assert.match(at([good, weak]).countText, /Ring 2 has/);
assert.equal(at([null, good]).vsRing, 2); assert.deepEqual(at([null, good]).rings, [null, 'Good']); assert.equal(at([null, null]).hasEquipped, false);
assert.equal(at([good, it]).wornRing, 2); assert.equal(at([good, weak]).wornRing, 0);
console.log('ok  ring 1 and ring 2');
