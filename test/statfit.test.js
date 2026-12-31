// The item card's stat marks and the comparison behind them.
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path');
const engine = require('../src/engine.js'); const DATA = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/build-data.json'), 'utf8'));
const load = (f) => engine.enrichBuild(JSON.parse(JSON.stringify(require(f))), DATA);
const dir = path.join(__dirname, '../builds/presets');
const P = Object.fromEntries(fs.readdirSync(dir).map((f) => [f.replace('.js', ''), load(path.join(dir, f))]));
const LA = load('../builds/p2-ranger.js'), CY = load('../builds/p1-duelist.js');
const mk = (cls, lvl, mods, props) => engine.parseItem(['Item Class: ' + cls, 'Rarity: Rare', 'Test Thing', 'Some Base', '--------', ...(props || ['Quality: +0%']), '--------', 'Requirements:', 'Level: 40', '--------', 'Item Level: ' + lvl, '--------', ...mods].join('\n'));
const ev = (b, it, eq, level) => { const s = engine.slotFor(it, b); return engine.evaluate(it, b, { level: level || 74, equipped: eq ? { [s]: eq } : {} }); };
const tier = (r, re) => { const x = r.rows.find((y) => re.test(y.text)); assert.ok(x, 'no row ' + re + ' in ' + JSON.stringify(r.rows)); return x.tier; };
const VG = P['vaal-guard-legion'], ICE = P['ice-shot-deadeye'];

// + Minion levels beat life, in both directions, and also from a much lower item level
let a = mk('Helmets', 50, ['+2 to Level of all Minion Skills']), b = mk('Helmets', 50, ['+36 to maximum Life']);
assert.equal(ev(VG, a, b).verdict, 'upgrade'); assert.equal(ev(VG, b, a).verdict, 'skip');
const old = mk('Helmets', 44, ['+2 to Level of all Minion Skills', '+30 to maximum Life']), neu = mk('Helmets', 60, ['+40 to maximum Life', '+20% to Cold Resistance', '+15% to Fire Resistance', '+30 to maximum Mana']);
assert.equal(ev(VG, old, neu).verdict, 'upgrade'); assert.equal(ev(VG, neu, old).verdict, 'skip');
// with the asked-for stats level, item level and the rest settle it
const h = (l) => mk('Helmets', l, ['+2 to Level of all Minion Skills', '+80 to maximum Life']);
assert.equal(ev(VG, h(65), h(50)).verdict, 'upgrade'); assert.equal(ev(VG, h(50), h(65)).verdict, 'skip'); assert.equal(ev(VG, h(50), h(50)).verdict, 'side');

// the list: scanned first, worn in brackets, one-sided stats on their own line, red on both items
let r = ev(VG, mk('Helmets', 50, ['+2 to Level of all Minion Skills', '+36 to maximum Life', '+80 to Accuracy Rating']), mk('Helmets', 45, ['+60 to maximum Life', 'Adds 5 to 9 Physical Damage to Attacks', '10% increased Light Radius']));
assert.equal(r.rows[0].text, 'Item level 50 (equipped 45)');
const texts = r.rows.map((x) => x.text);
for (const t of ['+2 to Level of all Minion Skills (equipped none)', '+36 to maximum Life (equipped +60)', '+80 to Accuracy Rating (equipped none)', 'Adds 5 to 9 Physical Damage to Attacks (equipped only)']) assert.ok(texts.includes(t), t + ' / ' + texts.join(' | '));
assert.equal(tier(r, /Minion/), 'key'); assert.equal(tier(r, /Accuracy/), 'unused'); assert.equal(tier(r, /Physical/), 'unused'); assert.equal(tier(r, /Light/), 'unused');
assert.equal(r.countText, '\u2605 2 key stats, equipped has 1'); assert.equal(r.usefulText, '+ 0 useful, equipped has 0');
assert.ok(!/%/.test(r.countText));

// every build, every slot: nothing any guide lists is ever marked unused
for (const [n, B] of Object.entries(Object.assign({ LA, CY }, P))) B.phases.forEach((ph, i) => { for (const [slot, lines] of Object.entries(ph.gear)) { const f = engine.statFit.fitFor(B, i, slot, ph.min); for (const l of lines) if (!/^U:/.test(l)) assert.equal(f.tier(l), 'key', n + ' ' + slot + ' ' + l); for (const s of ['ring', 'amulet', 'gloves']) for (const l of lines) if (!/^U:/.test(l)) assert.notEqual(engine.statFit.fitFor(B, i, s, ph.min).tier(l), 'unused', n + ' ' + l); } });
// gaps filled from the guides
r = ev(ICE, mk('Quivers', 70, ['36% increased Damage with Bow Skills', '14% increased Attack Speed', '+1 to Level of all Projectile Skills', '+2 to Level of all Minion Skills', '20% increased Spell Damage']));
assert.equal(tier(r, /Bow Skills/), 'key'); assert.equal(tier(r, /Projectile/), 'key'); assert.equal(tier(r, /Spell/), 'unused');
assert.equal(tier(ev(LA, mk('Gloves', 70, ['Leeches 7% of Physical Damage as Life'])), /Leech/), 'unused');
assert.notEqual(tier(ev(CY, mk('Gloves', 70, ['Leeches 7% of Physical Damage as Life'])), /Leech/), 'unused');
const SQ = P['squire-knight']; assert.notEqual(tier(ev(SQ, mk('Rings', 70, ['Minions deal 30% increased Damage'])), /Minions/), 'unused');
// can't tell = normal text, not counted
r = ev(VG, mk('Belts', 70, ['Flasks gain 0.25 charges per Second'])); assert.equal(tier(r, /Flasks/), 'unsure'); assert.deepEqual(r.count, { key: 0, useful: 0 });
// two rings: replaces the one it gains most over
const good = mk('Rings', 70, ['+100 to maximum Life', '+30% to Fire Resistance', 'Minions deal 20% increased Damage']), bad = mk('Rings', 70, ['10% increased Light Radius']);
r = engine.evaluate(mk('Rings', 70, ['+90 to maximum Life']), VG, { level: 74, equipped: { ring: [good, bad] } });
assert.equal(r.ringCmp[1].replace, true); assert.equal(r.verdict, 'upgrade');
// fewer stars but ranked higher (or the reverse): the card must say why. Random items, every build and slot.
let seed = 7; const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n;
const POOL = (B) => [...new Set(B.phases.flatMap((p) => Object.values(p.gear).flat()).filter((l) => !/^U:/.test(l)).map((l) => l.replace(/^!/, '')))].concat(['+80 to Accuracy Rating', '10% increased Light Radius', '+20 to Strength', '15% increased Rarity of Items found']);
const CLS = { helmet: 'Helmets', gloves: 'Gloves', boots: 'Boots', ring: 'Rings', amulet: 'Amulets', belt: 'Belts', body: 'Body Armours' };
let n = 0, opp = 0; const kinds = {};
for (const [name, B] of Object.entries(Object.assign({ LA, CY }, P))) { const pool = POOL(B), cls = Object.values(CLS).concat(Object.keys(B.weaponClasses));
  for (let k = 0; k < 1500; k++) {
    const c = cls[rnd(cls.length)], roll = () => mk(c, 30 + rnd(50), Array.from({ length: 1 + rnd(6) }, () => pool[rnd(pool.length)].replace(/\d+/g, (x) => Math.max(1, Math.round(+x * (20 + rnd(100)) / 100)))), ['Physical Damage: ' + (5 + rnd(60)) + '-' + (70 + rnd(90)), 'Attacks per Second: 1.4']);
    const q = ev(B, roll(), roll(), 1 + rnd(99)); if (!q.countEq) continue; n++;
    const d = q.count.key - q.countEq.key, bad = (q.verdict === 'upgrade' && d < 0) || (q.verdict === 'skip' && d > 0);
    if (bad) { opp++; assert.ok(q.but && q.why, name + ' says nothing: ' + q.countText); const w = /damage per/.test(q.why) ? 'damage' : /better rolls/.test(q.why) ? 'rest' : 'stat'; kinds[w] = (kinds[w] || 0) + 1; } else assert.equal(q.but, '');
    if (q.verdict === 'upgrade') assert.ok(q.why, 'no reason'); } }
console.log(n + ' random pairs, star count against the ranking in ' + opp + ' (all explained): ' + JSON.stringify(kinds));
console.log('ok  stat marks and comparison');
