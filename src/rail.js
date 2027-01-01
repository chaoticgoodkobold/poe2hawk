'use strict';
// Center rail layout: what is open, where each view sits, and the three choices that are easy to change.
// Nothing here touches Electron, so test/rail.test.js can check all of it.
const CHOICES = {
  main: ['steps', 'gear', 'tree'], // what stays on the main screen, per player (any of these three, in this order)
  cycleKey: 'collapse',            // which hotkey steps through the tabs: a name in state.hotkeys ("collapse" = Shift+Home, unused in second-monitor layouts)
  itemOpens: 'panel'               // a copied item opens its comparison: 'panel' (center) or 'none' (only the pop-up by the mouse)
};
// id, name, icon, and whether it has a P1 / P2 switch
const PAGES = [['gear', 'Gear', 'body', true], ['uniques', 'Uniques', 'star', false], ['tree', 'Full tree', 'tree', true], ['gems', 'Gems', 'gem', true], ['atlas', 'Atlas', 'atlas', false], ['quests', 'Quests', 'quest', true],
  ['bosses', 'Bosses', 'boss', false], ['stats', 'Stats', 'offhand', true], ['setup', 'Setup', 'cog', false]];
const IDS = PAGES.map((p) => p[0]);

// page = the open tab (null = closed), sub = a page inside it, item = the copied item lies over whatever was open
const start = () => ({ page: null, sub: null, pid: 0, item: false, itemPid: 0 });
const isOpen = (s) => !!(s.item || s.page);
// Click an icon: opens it, the same icon again closes it. With an item up, the icon of the tab underneath brings that tab back.
function open(s, page, o) {
  if (!IDS.includes(page)) return s;
  o = o || {};
  const pid = o.pid === 0 || o.pid === 1 ? o.pid : s.pid;
  const same = s.page === page && pid === s.pid && !o.keep;
  if (same && !s.item) return Object.assign({}, s, { page: null, sub: null });
  return Object.assign({}, s, { page, sub: o.sub || (s.page === page ? s.sub : null), pid, item: false });
}
const sub = (s, name) => (s.page ? Object.assign({}, s, { sub: name || null }) : s);
// X: an item goes away and the tab under it returns; otherwise the panel closes.
const close = (s) => (s.item ? Object.assign({}, s, { item: false }) : Object.assign({}, s, { page: null, sub: null }));
const player = (s, pid) => (s.item ? Object.assign({}, s, { itemPid: pid }) : Object.assign({}, s, { pid }));
function item(s, pid, choices) {
  if ((choices || CHOICES).itemOpens !== 'panel') return s;
  return Object.assign({}, s, { item: true, itemPid: pid === 1 ? 1 : 0 });
}
// One key: closed, then every tab in order, then closed again. An item up front is put away first.
function cycle(s) {
  if (s.item) return close(s);
  const k = s.page ? IDS.indexOf(s.page) : -1;
  return Object.assign({}, s, { page: IDS[k + 1] || null, sub: null });
}
// Which player's page view is showing. Shared pages use whoever fits (Atlas: whoever has reached maps).
function viewPid(s, n, levels) {
  if (n < 2) return 0;
  if (s.item) return s.itemPid;
  if (s.page === 'atlas') return levels && levels[0] < 60 && levels[1] >= 60 ? 1 : 0;
  if (s.page === 'bosses' || s.page === 'uniques' || (s.page === 'setup' && !s.sub)) return 0;
  return s.pid;
}
// Window pixels. 760 | 124 | panel | 760 at 2560 wide when open, side | 124 | side when closed.
function layout(w, h, n, opened, scale) {
  const g = Math.max(4, Math.round(w * 8 / 2560));
  const rail = Math.round(Math.max(92, w * 124 / 2560) * Math.max(1, Math.min(1.3, scale || 1)));
  const R = { sides: [], rail: null, panel: null };
  const box = (x, width) => ({ x, y: 0, width: Math.max(0, width), height: h });
  if (!opened) {
    if (n < 2) { R.sides.push(box(0, w - rail - g)); R.rail = box(w - rail - g, rail + g); return R; }
    const a = Math.floor((w - rail - 2 * g) / 2);
    R.sides.push(box(0, a)); R.rail = box(a, rail + 2 * g); /* the strip's colour fills the gaps */ R.sides.push(box(a + rail + 2 * g, w - a - rail - 2 * g));
    return R;
  }
  const side = Math.round(n < 2 ? w * 0.42 : w * 760 / 2560);
  R.sides.push(box(0, side)); R.rail = box(side, rail + g);
  const px = side + g + rail, right = n < 2 ? 0 : side + g;
  R.panel = box(px, w - px - right + (n < 2 ? 0 : g)); // its right edge draws the gap
  if (n > 1) R.sides.push(box(w - side, side));
  return R;
}
module.exports = { CHOICES, PAGES, start, isOpen, open, sub, close, player, item, cycle, viewPid, layout };
