// Atlas masters: every board has 12 options, every pick is on it, and no pick comes before its row can open
const assert = require('assert'); global.window = {}; require('../data/atlas.js');
const M = window.ENDGAME.trees.filter((t) => t.grid);
assert.deepStrictEqual(M.map((t) => t.id), ['hilda', 'doryani', 'jado']);
for (const t of M) {
  assert.strictEqual(t.grid.length, 12); assert.strictEqual(new Set(t.grid.map((o) => o[0])).size, 12);
  assert.strictEqual(t.nodes.length, t.points);
  for (const x of t.nodes) {
    const row = Math.floor(t.grid.findIndex((o) => o[0] === x.n) / 3) + 1; assert(row >= 1, x.n);
    const said = x.gate ? +x.gate.match(/(\d)/)[1] : 1; assert.strictEqual(said, row, t.id + ' ' + x.n + ' row ' + row);
  }
}
assert.strictEqual(new Set(window.ENDGAME.trees.map((t) => t.id)).size, window.ENDGAME.trees.length);
console.log('ok  atlas masters');
