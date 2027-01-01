'use strict';
// Weapon slots I, II and III.
const assert = require('assert'), fs = require('fs'), path = require('path');
const W = require('../src/wsets'), engine = require('../src/engine.js'), { categoryFor } = require('../src/tradeLink');
const a = { name: 'A', raw: 'a' }, b = { name: 'B', raw: 'b' }, c = { name: 'C', raw: 'c' }, q = { name: 'Q', raw: 'q' };
assert.deepEqual(['weapon', 'weapon2', 'offhand3', 'quiver2', 'ring', 'body'].map(W.setOf), [1, 2, 3, 2, 1, 1]); assert.equal(W.kindOf('ring'), null); assert.equal(W.kindOf('quiver3'), 'off');
assert.deepEqual(W.put({ weapon: a }, b, 'weapon', 2), { weapon: a, weapon2: b }); assert.deepEqual(W.put({ weapon: a }, b, 'weapon', 1), { weapon: b });
assert.deepEqual(W.put({ weapon: a, weapon2: b }, a, 'weapon', 2), { weapon: b, weapon2: a }); // changes places, nothing lost
assert.deepEqual(W.put({ weapon: a }, a, 'weapon', 3), { weapon3: a }); assert.deepEqual(W.put({ weapon: a }, a, 'weapon', 1), { weapon: a });
assert.deepEqual(W.put({ offhand2: c }, q, 'quiver', 2), { quiver2: q }); // one thing per off-hand slot
assert.deepEqual(W.put({ quiver: q, offhand2: c }, q, 'quiver', 2), { offhand: c, quiver2: q });
const maa = { ascendancy: 'Master at Arms' }, kn = { ascendancy: 'Knight' }, late = { ascendancy: ['Manifold Master'] };
assert.equal(W.third(kn, {}, ['Manifold Master', 'Bannerlord'], {}), false); assert.equal(W.third(maa, {}, ['Manifold Master'], {}), true); assert.equal(W.third(maa, late, ['Formative Years'], {}), false);
assert.equal(W.third({ ascendancy: 'Master of Arms' }, late, [], {}), true); assert.equal(W.third(maa, {}, [], {}), false); assert.equal(W.third(kn, {}, [], { weapon3: a }), true);
const DATA = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/build-data.json'), 'utf8'));
const B = engine.enrichBuild(JSON.parse(JSON.stringify(require('../builds/presets/ice-shot-deadeye.js'))), DATA);
const mk = (n) => engine.parseItem(['Item Class: Bows', 'Rarity: Rare', n, 'Base', '--------', 'Item Level: 80', '--------', '+60 to maximum Life'].join('\n'));
const x = mk('X'), y = mk('Y'), ev = (equipped) => engine.evaluate(x, B, { level: 75, equipped });
assert.equal(ev({ weapon: y, weapon2: x }).wornSet, 2); assert.equal(ev({ weapon: y, weapon2: x }).isWorn, true); assert.equal(ev({ weapon: y }).wornSet, 0); assert.equal(ev({ weapon2: y }).hasEquipped, false);
assert.equal(categoryFor('weapon2', B, 'Sceptres'), 'weapon.sceptre'); assert.equal(categoryFor('quiver2', B), 'armour.quiver');
console.log('ok  weapon slots I, II, III');
