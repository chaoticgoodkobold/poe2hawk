'use strict';
// Uniques tab: the build's list plus the player's own changes (add, hide, move, reset), saved per character.
const assert = require('assert'), U = require('../src/uniqlist'), C = require('../src/chars');
const known = new Map(Object.entries({ headhunter: { n: 'Headhunter', slot: 'Belt', base: 'Heavy Belt', level: 50 }, foxshade: { n: 'Foxshade', slot: 'Body Armour', base: 'Quilted Vest', level: 4 }, temporalis: { n: 'Temporalis', slot: 'Body Armour', base: 'Silk Robe', level: 66 } }));
const b = { uniques: ['Headhunter', 'Foxshade'], phases: [{ gear: { belt: ['U:Headhunter', '+50 Life'], ring: ['!U:The Taming'] }, companion: { body: { name: 'Greentusk', unique: true }, boots: { name: 'Plain Boots' } } }] };
const names = (m, w) => U.build(b, m, known, w).rows.map((x) => x.n);
assert.deepEqual(names(null), ['Foxshade', 'Headhunter', 'Greentusk', 'The Taming']);
assert.deepEqual(U.build(b, null, known, ['headhunter']).rows.filter((x) => x.worn).map((x) => x.n), ['Headhunter']);
let m = U.add(null, 'temporalis'); assert.ok(names(m).includes('Temporalis')); // name as the game writes it
assert.equal(U.add(m, 'TEMPORALIS').add.length, 1);
assert.equal(U.remove(m, 'Temporalis', b), null); // the player's own pick just goes away
m = U.remove(null, 'Headhunter', b); assert.ok(!names(m).includes('Headhunter')); assert.deepEqual(U.build(b, m, known).hidden.map((x) => x.n), ['Headhunter']);
assert.equal(U.add(m, 'Headhunter', b), null); // putting a build unique back leaves nothing behind
m = U.move(null, 'The Taming', 'top', names(null)); assert.deepEqual(names(m), ['The Taming', 'Foxshade', 'Headhunter', 'Greentusk']);
m = U.move(m, 'The Taming', 'down', names(m)); assert.equal(names(m)[1], 'The Taming');
assert.deepEqual(names(U.move(m, 'Foxshade', 'up', names(m))), names(m)); // already first
m = U.add(m, 'Temporalis'); assert.equal(names(m).length, 5); assert.equal(names(m)[4], 'Temporalis'); // new ones go under the ordered ones
assert.equal(U.add(null, '  '), null); assert.equal(U.clean('<b>x</b>\u2019s'), "bx/b's");
assert.deepEqual(U.build(null, U.add(null, 'Foxshade'), known).rows.map((x) => x.n), ['Foxshade']); // a build that can't be read
for (const bad of [5, [], { add: 'x', hide: {} }]) assert.equal(names(bad).length, 4);
// follows the character in and out of a slot
const chars = {}, p = Object.assign(C.blank(), { charName: 'A', preset: 'x', uniqList: m });
C.store(chars, 'a', p, { taken: [], asc: [] }, 'preset:x', null, 1); assert.deepEqual(C.load(chars.a, 'preset:x', {}).uniqList, m);
assert.equal(C.load(null, 'preset:x', p).uniqList, undefined);
console.log('uniqlist: all passed');
