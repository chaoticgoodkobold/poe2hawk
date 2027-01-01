'use strict';
// The two ring slots. Saved as [ring 1, ring 2]; an empty slot is null, so a ring never slides into the other place.
const two = (eq) => { const a = Array.isArray(eq) ? eq : [eq]; return [a[0] || null, a[1] || null]; };
const find = (eq, item) => two(eq).findIndex((r) => r && item && r.raw && r.raw === item.raw);
// Where a ring goes when nobody said which slot: where it already is, else the empty slot, else -1 (ask).
function auto(eq, item) { const j = find(eq, item); return j >= 0 ? j : two(eq).indexOf(null); }
// Saves into slot k (0 or 1). A ring already in the other slot changes places, so neither is lost.
function put(eq, item, k) {
  const a = two(eq), j = find(eq, item);
  if (j >= 0 && j !== k) a[j] = a[k];
  a[k] = item;
  return a;
}
module.exports = { two, find, auto, put };
