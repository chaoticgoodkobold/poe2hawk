// The restart after an update is recognised from freshly changed files, and only then
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path');
const { isUpdateRestart, showDash } = require('../src/quietShow');
const d = fs.mkdtempSync(path.join(os.tmpdir(), 'quiet-')); fs.mkdirSync(path.join(d, 'renderer'));
const f = path.join(d, 'renderer', 'strip.js'), old = new Date(Date.now() - 3600e3); fs.writeFileSync(f, ''); fs.utimesSync(f, old, old);
assert.strictEqual(isUpdateRestart(d), false, 'old files: normal start');
fs.writeFileSync(path.join(d, 'state.json'), '{}'); assert.strictEqual(isUpdateRestart(d), false, 'saved state is not an update');
fs.utimesSync(f, new Date(), new Date()); assert.strictEqual(isUpdateRestart(d), true, 'fresh file: update');
const mk = () => { const c = [], h = {}; return { c, h, maximize: () => c.push('maximize'), show: () => c.push('show'), showInactive: () => c.push('showInactive'), setBounds: () => c.push('setBounds'), once: (e, fn) => { h[e] = fn; }, isDestroyed: () => false }; };
let w = mk(); showDash(w, { max: true, quiet: false }); assert.deepStrictEqual(w.c, ['maximize', 'show']);
w = mk(); const r = showDash(w, { max: true, quiet: true, area: {} }); assert.deepStrictEqual(w.c, ['setBounds', 'showInactive']); assert.strictEqual(r.pendingMax(), true);
w.h.focus(); assert.deepStrictEqual(w.c, ['setBounds', 'showInactive', 'maximize']); assert.strictEqual(r.pendingMax(), false);
fs.rmSync(d, { recursive: true }); console.log('ok  quiet update restart');
