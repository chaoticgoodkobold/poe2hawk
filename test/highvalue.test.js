'use strict';
// node test/highvalue.test.js : checks the high value section of the loot filter.
const assert = require('assert'), fs = require('fs'), path = require('path');
const root = process.argv[2] || path.join(__dirname, '..');
const G = require(path.join(root, 'src/filterGen.js'));
const base = fs.readFileSync(process.argv[3] || path.join(root, 'data/neversink-soft.filter'), 'utf8').replace(/\r/g, '');
const hv = JSON.parse(fs.readFileSync(path.join(root, 'data/highvalue.json'), 'utf8'));
const ps = [{ label: 'P1', accent: '#5fb8e8', defence: 'evasion', weaponClasses: { Bows: 'weapon' } }, { label: 'P2', accent: '#e0603a', defence: 'es', weaponClasses: { Wands: 'weapon' } }];
const plain = G.generate(base, ps), t = G.generate(base, ps, hv);
// Without the high value section the filter is the same as before
const sec = G.highValueLayer(hv, base);
assert(sec && t.includes(sec));
const squash = (x) => x.replace(/\n{2,}/g, '\n');
assert(squash(t.replace(/#=+\n# \[\[VALUE\]\].*\n#=+\n/, '').replace(sec, '')) === squash(plain), 'other rules changed');
// It comes before every other rule
assert(t.indexOf('Show # high value') === t.search(/^(Show|Hide)\b/m));
// Every name is one the base filter uses, and unknown names are dropped
const known = new Set([...base.matchAll(/^\s*BaseType\b.*$/gm)].flatMap((m) => [...m[0].matchAll(/"([^"]+)"/g)].map((x) => x[1])));
for (const m of sec.matchAll(/"([^"]+)"/g)) assert(known.has(m[1]), m[1]);
assert(!G.highValueLayer({ items: ['Not An Item'], uniques: [], maybeUniques: [] }, base));
// The colors and icon are used by no other rule
const bg = sec.match(/SetBackgroundColor (.*)/)[1];
assert(!plain.includes('SetBackgroundColor ' + bg) && !/MinimapIcon \d \w+ Moon/.test(plain));
// Shared bases get the softer look; Divine Orb and level 20 uncut gems get the full one
const blocks = sec.split('\n\n'), of = (n) => blocks.find((b) => b.includes('"' + n + '"'));
assert(of('Heavy Belt').includes('SetFontSize 38') && of('Divine Orb').includes('SetFontSize 45'));
if ((hv.uncutGems || []).length) assert(of(hv.uncutGems[0].name).includes('GemLevel'));
console.log('high value filter: all checks passed');
