'use strict';
// A unique the build wants can be saved as worn like any other item, and still says the build uses it.
const assert = require('assert'), fs = require('fs'), path = require('path');
const engine = require('../src/engine.js'); const DATA = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/build-data.json'), 'utf8'));
const B = engine.enrichBuild(JSON.parse(JSON.stringify(require('../builds/presets/ice-shot-deadeye.js'))), DATA);
const mk = (cls, name, base, mods, rarity) => engine.parseItem(['Item Class: ' + cls, 'Rarity: ' + (rarity || 'Unique'), name, base, '--------', 'Requirements:', 'Level: 60', '--------', 'Item Level: 80', '--------'].concat(mods).join('\n'));
const at = (it, eq) => engine.evaluate(it, B, { level: 75, equipped: eq || {} });
for (const [cls, name, slot] of [['Bows', 'The Flame of Hope', 'weapon2'], ['Body Armours', 'Pragmatism', 'body'], ['Belts', 'Headhunter', 'belt']]) {
  const it = mk(cls, name, 'Base', ['+50 to maximum Life']), r = at(it);
  assert.equal(r.verdict, 'unique', name); assert.equal(r.slot, slot, name); assert.ok(/Build unique|Guide item/.test(r.lines[0]));
  const w = at(it, { [slot]: it }); assert.equal(w.verdict, 'unique'); assert.equal(w.hasEquipped, true); assert.equal(w.isWorn, true); assert.equal(r.isWorn, false); // saved: still a build unique, now compared with itself
  if (slot !== 'weapon2') assert.equal(at(mk(cls, 'Rare Thing', 'Base', ['+60 to maximum Life'], 'Rare'), { [slot]: it }).hasEquipped, true);
}
// the guides put The Flame of Hope in weapon set 2: it must never stand in for the main bow
const flame = mk('Bows', 'The Flame of Hope', 'Tribal Bow', ['+50 to maximum Life']), rare = mk('Bows', 'Rare Thing', 'Heavy Bow', ['+60 to maximum Life'], 'Rare');
assert.equal(engine.slotFor(rare, B), 'weapon'); assert.equal(engine.slotFor(mk('Bows', 'Widowhail', 'Crude Bow', []), B), 'weapon');
assert.equal(at(flame, { weapon: rare }).hasEquipped, false); assert.equal(at(rare, { weapon2: flame }).hasEquipped, false); assert.equal(at(rare, { weapon: rare, weapon2: flame }).isWorn, true);
const charm = at(mk('Charms', 'Nascent Hope', 'Thawing Charm', ['15% increased Charm Effect Duration']));
assert.equal(charm.verdict, 'unique'); assert.equal(charm.slot, null); assert.ok(charm.lines.some((l) => /not saved as worn/.test(l)));
// every place that offers to save it goes by the slot, never by the item being an ordinary one
for (const f of ['strip.js', 'tblside.js']) for (const l of fs.readFileSync(path.join(__dirname, '../renderer', f), 'utf8').split('\n')) if (/data-act="equip"|equiphint">|canEquip =/.test(l)) assert.ok(!/kind === 'item'/.test(l), f + ': ' + l.trim().slice(0, 90));
console.log('ok  uniques can be saved as worn');
