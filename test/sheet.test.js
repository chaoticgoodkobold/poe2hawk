'use strict';
// The character panel: a number counts only when it stands under its own label. A scan could save life as Spirit.
const assert = require('assert');
const { readCharSheet, readPanelCells, saneSheet } = require('../src/screenRead');
// made-up numbers, in the order Windows reads them: Spirit's own number is missing and SPIRIT is followed by a number from the list below
const boxes = [[101, 325, 41, 19, 'LIFE'], [93, 355, 54, 21, '2000'], [268, 325, 80, 20, 'ENERGY'], [355, 325, 73, 20, 'SHIELD'], [542, 326, 65, 19, 'MANA'], [553, 352, 42, 24, '800'], [768, 325, 68, 20, 'SPIRIT'], [815, 757, 41, 17, '2000'], [49, 713, 43, 25, 'Life']]
  .map(([x, y, w, h, text]) => ({ x, y, w, h, line: 0, text }));
const text = 'LIFE\n2000\nMANA\n800\nRESISTANCES\nSPIRIT\n2000\n22.2\nMaximum Life';
const res = { fire: 10, cold: 40, lightning: 20, chaos: 30 };
const cells = readPanelCells(boxes);
assert.deepStrictEqual(cells, { life: 2000, mana: 800 });
let s = readCharSheet(text, res, cells);
assert.deepStrictEqual([s.life, s.mana, s.spirit, s.es], [2000, 800, undefined, undefined]);
assert.equal(readCharSheet(text, res, null).spirit, undefined); // no positions: blank, not guessed
s = readCharSheet(text, res, readPanelCells(boxes.concat({ x: 790, y: 352, w: 26, h: 22, line: 0, text: '90' })));
assert.equal(s.spirit, 90);
// a bad number already saved is ignored, a good one is kept
assert.equal(saneSheet({ life: 2000, spirit: 2000 }).spirit, undefined); assert.equal(saneSheet({ life: 2000, spirit: 2000 }).life, 2000);
assert.equal(saneSheet({ life: 1500, spirit: 4000 }).spirit, undefined); assert.equal(saneSheet({ life: 1500, spirit: 400 }).spirit, 400); assert.equal(saneSheet({ life: 2000, spirit: 0, es: 0 }).spirit, 0);
assert.equal(saneSheet(null), null);
console.log('ok  character panel numbers');
// attributes: number above its label, all three or none (the crop used to lose the third, and Dex then came from a low estimate)
const { readAttrCells, agreeAttrs } = require('../src/screenRead');
const at = (l) => l.map(([x, y, w, h, text]) => ({ x, y, w, h, line: 0, text }));
const three = [[544, 206, 161, 107, '120'], [542, 349, 187, 85, 'DEX'], [1193, 207, 181, 97, '100'], [1207, 349, 179, 84, 'INT'], [1870, 217, 160, 97, '130'], [1864, 350, 178, 87, 'STR']];
const A = readAttrCells(at(three));
assert.deepStrictEqual(A, { str: 130, dex: 120, int: 100 }); assert.deepStrictEqual(agreeAttrs([A, {}, A]), A);
assert.equal(agreeAttrs([A, Object.assign({}, A, { dex: 180 }), {}]), null); // the two reads differ
const two = readAttrCells(at(three.slice(0, 4))); assert.equal(agreeAttrs([two, two, two]), null);
assert.deepStrictEqual(readCharSheet(text, res, cells, A).attrs, A); assert.equal(readCharSheet(text + '\n120\nDEX\n100\nINT', res, cells, null).attrs, undefined);
