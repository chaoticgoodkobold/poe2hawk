'use strict';
const assert = require('assert');
const R = require('../src/resists'), S = require('../src/resStrip');
const eq = assert.deepStrictEqual;
// penalty by area level
eq([1, 15, 16, 32, 33, 44, 45, 53, 54, 59, 60, 64, 65, 79].map(R.penaltyAt), [0, 0, -10, -10, -20, -20, -30, -30, -40, -40, -50, -50, -60, -60].map((x) => x || 0));
// stat lines
const res = (l) => { const p = R.parse(l); return p && Object.values(p.res); };
eq(res('+8% to all Elemental Resistances'), [8, 8, 8, 0]);
eq(res('+12(11-15)% to Fire Resistance'), [12, 0, 0, 0]);
eq(res('+13% to Fire and Chaos Resistances'), [13, 0, 0, 13]);
eq(res('-7% to Chaos Resistance'), [0, 0, 0, -7]);
eq(res('+5% to all Resistances'), [5, 5, 5, 5]);
eq(res('+12% to Cold Resistance (rune)'), [0, 12, 0, 0]);
for (const l of ['Minions have +20% to all Elemental Resistances', 'Enemies Frozen by you have -8% to Cold Resistance', '+2% to Maximum Fire Resistance while Ignited', '+20% to Honour Resistance', 'Companions have +30% to Chaos Resistance']) eq(R.parse(l), null, l);
eq(Object.values(R.parse('+1% to Maximum Lightning Resistance').max), [0, 0, 1, 0]);
eq(Object.values(R.parse('+1% to all Maximum Elemental Resistances').max), [1, 1, 1, 0]);
// an estimate in maps takes off the full 60
const base = { fire: 50, cold: 80, lightning: 90, chaos: 20 };
const est = R.combine({ base, penalty: -60, worst: -60, level: 75, sheet: { res: undefined, level: 30 } });
eq([est.from, est.now], ['estimate', { fire: -10, cold: 20, lightning: 30, chaos: 20 }]);
// a scan wins, exactly
const sheet = { res: { fire: 5, cold: 75, lightning: 40, chaos: 30 }, resAt: 1, resLevel: 75, resPen: -60, resBase: base };
eq(R.combine({ base, penalty: -60, worst: -60, level: 75, sheet }).now, sheet.res);
eq(R.combine({ base, penalty: -60, worst: -60, level: 75, sheet }).from, 'sheet');
// walking into an old town moves the elements, not chaos; plan stays at the map numbers
const town = R.combine({ base, penalty: -10, worst: -60, level: 75, sheet });
eq([town.from, town.now.fire, town.now.cold, town.now.chaos, town.plan.fire, town.plan.lightning], ['moved', 55, 75, 30, 5, 40]);
// scanned in the old town at the cap, back in maps: the estimate says how far above the cap it was
const back = R.combine({ base: Object.assign({}, base, { cold: 100 }), penalty: -60, worst: -60, level: 75, sheet: { res: { fire: 55, cold: 75, lightning: 75, chaos: 30 }, resLevel: 75, resPen: -10, resBase: Object.assign({}, base, { cold: 100 }) } });
eq([back.now.fire, back.now.cold, back.now.lightning], [5, 40, 30]);
// out of date: gear changed, or levels since; too old is dropped
eq(R.combine({ base: Object.assign({}, base, { fire: 60 }), penalty: -60, worst: -60, level: 75, sheet }).from, 'old');
eq(R.combine({ base, penalty: -60, worst: -60, level: 77, sheet }).from, 'old');
eq(R.combine({ base, penalty: -60, worst: -60, level: 79, sheet }).from, 'estimate');
// over the cap and raised caps
const hi = R.combine({ base: { fire: 150, cold: 140, lightning: 0, chaos: 0 }, max: { fire: 2 }, penalty: -60, worst: -60, level: 80 });
eq([hi.now.fire, hi.over.fire, hi.now.cold, hi.over.cold], [77, 13, 75, 5]);
// names
assert(R.sameName('ExampleRanger', 'Examp1eRanger') && !R.sameName('ExampleRanger', 'OtherWitch') && !R.sameName('', ''));
// reading the printed numbers: two of three must agree
const w = (row, t) => ({ x: 400, y: row * S.ROW + 60, w: 50, h: 60, text: t });
eq(S.readSheet([w(0, '8'), w(4, '8'), w(1, '16'), w(5, '18'), w(9, '16'), w(2, '27'), w(6, '21'), w(3, '0'), w(11, 'O')]), [8, 16, null, 0]);
console.log('ok  resists match the sheet');
