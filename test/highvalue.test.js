'use strict';
// node test/highvalue.test.js : checks the high value section of the loot filter.
const assert = require('assert'), fs = require('fs'), path = require('path');
const root = process.argv[2] || path.join(__dirname, '..');
const G = require(path.join(root, 'src/filterGen.js'));
const base = fs.readFileSync(process.argv[3] || path.join(root, 'data/neversink-soft.filter'), 'utf8').replace(/\r/g, '');
const hvFile = fs.existsSync(path.join(root, 'data/highvalue-1ex.json')) ? 'data/highvalue-1ex.json' : 'data/highvalue.json';
const hv = JSON.parse(fs.readFileSync(path.join(root, hvFile), 'utf8'));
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
// 1 Divine and up: bigger text and its own sound; the rest of the green: plain size and sound; "maybe" bases smaller
const D = hv.divine || {};
const anyU = new Set([].concat(hv.uniques || [], hv.maybeUniques || [], D.uniques || [], D.maybeUniques || []));
const dItem = (D.items || []).find((n) => known.has(n) && !anyU.has(n)), pItem = (hv.items || []).find((n) => known.has(n) && !(D.items || []).includes(n) && !anyU.has(n));
if (dItem) assert(of(dItem).includes('SetFontSize 45') && of(dItem).includes('PlayAlertSound 6'), 'divine tier ' + dItem);
if (pItem) assert(of(pItem).includes('SetFontSize 40') && of(pItem).includes('PlayAlertSound 8'), 'plain tier ' + pItem);
const dMaybe = (D.maybeUniques || []).find((n) => known.has(n) && !(D.uniques || []).includes(n));
if (dMaybe) { const b = blocks.find((x) => x.includes('1 Divine+') && x.includes('"' + dMaybe + '"')); assert(b && /SetFontSize (4\d)/.test(b) && b.includes('PlayAlertSound 5'), 'divine maybe ' + dMaybe); }
// first match wins: the 1 Divine rules come before the plain ones
assert(sec.indexOf('1 Divine+') < sec.indexOf('Show # high value: '), 'divine tier first');
// Rarity keeps its own text colour; the character is the border, best match only when two could use it (Al, Dec 30)
const three = G.duoLayer([{ label: 'R', rgb: [255, 196, 50], defence: 'evasion', weaponClasses: { Bows: 'weapon' }, uniqueBases: ['Tribal Bow'] }, { label: 'I', rgb: [80, 150, 255], defence: 'es', weaponClasses: { Sceptres: 'weapon' } }, { label: 'K', rgb: [40, 220, 190], defence: 'armour', weaponClasses: { Sceptres: 'weapon' }, uniqueBases: ['Warding Quarterstaff', 'Tribal Bow'] }]);
assert(/Sceptres for I and K[\s\S]*?SetTextColor 255 255 119[\s\S]*?SetBorderColor 80 150 255/.test(three), 'best match border');
assert(!/Rarity Rare[\s\S]*?SetTextColor (40 220 190|255 196 50|80 150 255)/.test(three), 'rare text stays yellow');
assert(/uniques K[\s\S]*?"Warding Quarterstaff"[\s\S]*?SetFontSize 45[\s\S]*?SetTextColor 255 135 35[\s\S]*?SetBorderColor 40 220 190/.test(three), 'unique look with the character border');
assert((three.match(/"Tribal Bow"/g) || []).length === 1, 'a shared unique base goes to the best match only');
// valuable uniques: unique text on dark green, character border, lime border when nobody uses that base
const hvu = G.highValueLayer({ uniques: ['Tribal Bow', 'Ornate Belt'] }, base, 'lime', [{ label: 'R', rgb: [255, 196, 50], uniqueBases: ['Tribal Bow'] }]);
if (known.has('Tribal Bow')) assert(/for R\n[^\n]*Rarity Unique[\s\S]*?SetTextColor 255 135 35[\s\S]*?SetBorderColor 255 196 50[\s\S]*?SetBackgroundColor 6 42 14/.test(hvu), 'valuable unique for a character');
if (known.has('Ornate Belt')) assert(/"Ornate Belt"[\s\S]*?SetBorderColor 190 255 0/.test(hvu), 'valuable unique nobody uses');
if ((hv.uncutGems || []).length) assert(of(hv.uncutGems[0].name).includes('GemLevel'));
console.log('high value filter: all checks passed');
