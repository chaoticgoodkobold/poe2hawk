'use strict';
// Center rail layout (concept 1a to 1d). strip.html?rail=side is a player's main screen: next steps, gear and the
// close-up tree, nothing else. strip.html?rail=page is the center panel for that player: one page at a time.
// What is open lives in main (src/rail.js, sent as S.rail). Uses strip.js and tblside.js globals.
const RS = { slot: null, key: '', bossPick: null, bossList: false, fresh: false, details: false, gear: null, edit: false };
const RW = { rep: 0, empty: 1, imp: 2, none: 3, good: 4 }; // worst first
const TILES = [['helmet'], ['amulet'], ['weapon', 'weapon2', 'weapon3'], ['body'], ['quiver', 'offhand'], ['gloves'], ['belt'], ['boots'], ['ring']];
const railGo = (page, o) => act(Object.assign({ type: 'railOpen', page, who: pid }, o || {}));
// 1rem = 23px at 2560 wide, never under 19.7px. The text size setting (page zoom) then scales it.
function railRoot() {
  const px = Math.max(19.7, 23 * (S.rail.ww || 2560) / 2560);
  document.documentElement.style.fontSize = px.toFixed(2) + 'px';
  document.documentElement.style.setProperty('--oz', (px / 14.4).toFixed(3)); // parts of the old pages grow by this
}
const longMod = (m) => String(m || '').replace(/^!/, '').replace(/^U:/, '').replace(/ to maximum (Life|Mana)/i, (_, x) => ' ' + x.toLowerCase()).replace(/ to (Fire|Cold|Lightning|Chaos) Resistance/i, (_, x) => ' ' + x.toLowerCase() + ' resistance')
  .replace(/ to Level of all (\w+) Skills/i, (_, x) => ' to all ' + x.toLowerCase() + ' skills').replace(/ increased /i, ' ').replace(/Attack Speed/, 'attack speed').replace(/Movement Speed/, 'movement speed').replace(/Cast Speed/, 'cast speed');

// The icon of the build's own weapon. What is worn can be another type, the step is about what to get.
const W_ICON = [[/Crossbow/i, 'crossbow'], [/Bow/i, 'weapon'], [/Sceptre/i, 'sceptre'], [/Wand/i, 'wand'], [/Quartersta/i, 'quarterstaff'], [/Sta(ff|ves)/i, 'staff'], [/Mace/i, 'mace'], [/Sword|Dagger|Claw/i, 'sword'], [/Axe/i, 'axe'], [/Spear/i, 'spear'], [/Flail/i, 'flail'], [/Talisman/i, 'chaos']];
function railIcon(slot, cls) {
  if (!/^weapon/.test(slot)) return SLOT_ICON[slot] || 'helmet';
  const c = cls || Object.entries(S.build.weaponClasses || {}).filter(([, r]) => r === 'weapon').map(([k]) => k)[0] || '';
  return (W_ICON.find(([re]) => re.test(c)) || [0, 'weapon'])[1];
}
// Tree colours: the look's own tokens, and the player's colour for what is taken.
function railPal() {
  const cs = getComputedStyle($(RAILQ === 'page' ? 'rp' : 'rs')), v = (k) => cs.getPropertyValue(k).trim();
  return { rail: true, edge: v('--edge'), node: v('--dot'), big: v('--dot'), jewel: v('--dot'), ring: 'rgba(0,0,0,0.25)', taken: v('--tc'), want: v('--dim'), gfill: v('--lb'), lbg: v('--lb'), ltext: v('--ink'), lwant: v('--ink') };
}
// The close-up: the next points and the taken ones around them, centred, inside the part of the picture that does not fade.
function railTreeView(w, h) {
  const R = tv.routeNow || treeRoute(); if (!R.list.length) return null;
  const P = (n) => TREE.nodes[n];
  const build = (route) => {
    const a = route.map(P), c0 = [a.reduce((t, p) => t + p[0], 0) / a.length, a.reduce((t, p) => t + p[1], 0) / a.length];
    const near = [...tv.taken].filter((n) => P(n) && !route.includes(n)).map((n) => [n, Math.hypot(P(n)[0] - c0[0], P(n)[1] - c0[1])]).sort((x, y) => x[1] - y[1]).filter((x) => x[1] < 1500).slice(0, 7).map((x) => x[0]);
    const all = a.concat(near.map(P)); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of all) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    // the middle leans to the next points
    const cx = (x0 + x1) / 2 * 0.7 + c0[0] * 0.3, cy = (y0 + y1) / 2 * 0.7 + c0[1] * 0.3;
    let sc = 0.5; const lim = (p, k) => { const d = Math.hypot((p[0] - cx) / (w / 2), (p[1] - cy) / (h / 2)); if (d > 0) sc = Math.min(sc, k / d); };
    a.forEach((p) => lim(p, 0.6)); const need = sc; near.forEach((n) => lim(P(n), 0.85));
    return { cx, cy, scale: Math.max(sc, Math.min(need, 0.2)) };
  };
  let ids = R.list.map((o) => o.n); if (R.edges[0]) ids.unshift(R.edges[0][0]);
  let v = build(ids);
  const gap = () => { let m = 1e9; for (let i = 1; i < ids.length; i++) m = Math.min(m, Math.hypot(P(ids[i - 1])[0] - P(ids[i])[0], P(ids[i - 1])[1] - P(ids[i])[1]) * v.scale); return m; };
  while (ids.length > 3 && gap() < 26) { ids = ids.slice(0, Math.max(3, Math.ceil(ids.length / 2))); v = build(ids); }
  return v;
}

if (RAILQ) {
  document.body.classList.add('railmode', RAILQ === 'page' ? 'railpage' : 'railsidev');
  delete document.body.dataset.tab;
  const bar = $('captureBar'); if (RAILQ === 'side' && bar) document.body.insertBefore(bar, $('strip').nextSibling); // gear capture sits on top of the side
  const el = document.createElement('div'); el.id = RAILQ === 'page' ? 'rp' : 'rs'; document.body.appendChild(el);
  if (RAILQ === 'page') el.innerHTML = '<div class="rhead"></div><div class="rchips"></div><div class="rbody"><div class="rcust"></div><div class="rold strip"></div></div>';
  document.addEventListener('click', railClick);
  addEventListener('resize', () => { if (S) renderRailView(); });
  if (RAILQ === 'page') {
    const b = el.querySelector('.rbody'); b.addEventListener('scroll', railMore, { passive: true });
    const ro = new ResizeObserver(railMore); [b, ...b.children].forEach((x) => ro.observe(x));
  }
}
document.addEventListener('input', (e) => { if (e.target.matches && e.target.matches('[data-usearch]')) uSearch(e.target); });
document.addEventListener('keydown', (e) => { if (e.key !== 'Enter' || !e.target.matches || !e.target.matches('[data-usearch]')) return; const b = e.target.parentElement.querySelector('.ures button'); if (b) b.click(); });
// the bottom of a page fades while there is more below
function railMore() { const b = $('rp').querySelector('.rbody'); b.classList.toggle('fades', b.scrollHeight - b.scrollTop - b.clientHeight > 6); }

function railClick(e) {
  const t = e.target.closest('[data-rgo],[data-rslot],[data-rdone],[data-rundo],[data-rclose],[data-rwho],[data-rsub],[data-rboss],[data-rsize],[data-rlook],[data-rmode],[data-rkeepit],[data-rgear],[data-redit],[data-uact]');
  if (t) {
    const d = t.dataset;
    if (d.rslot) { RS.slot = RS.slot === d.rslot && !d.rkeep ? null : d.rslot; renderRailView(); }
    else if (d.rgo) railGo(d.rgo, { sub: d.to || null, keep: true });
    else if (d.rdone) tblDone(d.rdone);
    else if (d.rundo) tblUndo(d.rundo);
    else if (d.rclose) act({ type: 'railClose' });
    else if (d.rwho) act({ type: 'railPlayer', who: +d.rwho });
    else if (d.rsub != null) act({ type: 'railSub', sub: d.rsub || null });
    else if (d.rboss) { if (d.rboss === 'list') RS.bossList = !RS.bossList; else { RS.bossPick = d.rboss === 'auto' ? null : +d.rboss; RS.bossList = false; } renderRailView(); }
    else if (d.rsize) act({ type: 'ui', scale: +d.rsize / 100 });
    else if (d.rlook) { localStorageSafe('look:' + pid, d.rlook); act({ type: 'railSub', sub: 'look' }); } // the side and the icons redraw with the new look
    else if (d.rkeepit) act({ type: 'railKeep' });
    else if (d.rmode) act({ type: 'mode', value: d.rmode });
    else if (d.rgear) { RS.gear = RS.gear === d.rgear ? null : d.rgear; renderRailView(); }
    else if (d.redit) { RS.edit = !RS.edit; renderRailView(); }
    else if (d.uact) { const g = { id: d.id || '', slot: +d.slot || 0 }; if (d.uact === 'uniqAdd') { const q = uSearchBox(d.id, d.slot); if (q) q.value = ''; }
      act(d.uact === 'uniqChar' ? { type: d.uact, id: g.id, on: d.on === '1' } : Object.assign({ type: d.uact, name: d.name || '', to: d.to || '' }, g)); }
    return;
  }
  if (RAILQ !== 'page') return;
  // the characters and builds boxes lead to each other: follow along inside Setup
  const a = (e.target.closest('[data-act]') || { dataset: {} }).dataset.act;
  if (a === 'charNew' || a === 'charAdd') { RS.fresh = true; act({ type: 'railSub', sub: 'builds' }); }
  else if (a === 'changeCancel' || a === 'presetGo' || a === 'restoreGuide') act({ type: 'railSub', sub: null });
  else if (a === 'changeGo' && /mobalytics\.gg\/poe-2\/builds\//i.test($('changeUrls').value)) act({ type: 'railSub', sub: null });
}

function renderRailView() {
  if (!RAILQ || !S || !S.rail) return;
  railRoot();
  try { RAILQ === 'page' ? renderRailPage() : renderRailSide(); } catch (e) { console.error('rail', e); }
}

// ---------- the main screen ----------
// The shared table's steps, plus the quest, Atlas and next stage steps that layout kept in its middle column.
function railSteps() {
  const list = tblSteps();
  const DONE = new Set(JSON.parse(doneList('nowdone') || '[]'));
  for (const s of list) {
    if (s.slot) s.icon = railIcon(s.slot);
    if (s.store === 'tbl') { const p = s.parts || []; s.detail = p.length ? p[0] + (p.length > 1 && /^[+\d]/.test(p[0]) ? ' first' : '') : s.detail; }
    if (s.open === 'tree' && /^Next points/.test(s.detail)) {
      const R = (tv.routeNow || treeRoute()).list, last = R.find((o) => o.big);
      if (last) { s.title = 'Take ' + last.label; s.note = last.i + (last.i === 1 ? ' point' : ' points'); s.detail = s.note + ' away'; }
      else if (R.length) s.note = R.length + (R.length === 1 ? ' point' : ' points');
    }
  }
  for (const x of NOW.items || []) {
    if (!x.html || DONE.has(nowKey(x))) continue;
    const bold = plainOf((x.html.match(/<b>([\s\S]*?)<\/b>/) || [])[1]), dim = plainOf((x.html.match(/<span class="dim">([\s\S]*?)<\/span>/) || [])[1]);
    const s = { key: nowKey(x), store: 'rail', rank: x.rank };
    if (x.label === 'Quest') {
      const eg = /^Endgame/.test(x.html), here = /^Here/.test(x.html);
      Object.assign(s, { icon: 'quest', title: eg ? bold : (here ? 'Get the reward in ' : 'Go to ') + bold, detail: eg ? 'Endgame checklist' : dim, open: 'quests', rank: here ? 88 : x.rank, btn: { kind: 'show', tab: 'quests' } });
    } else if (x.label === 'Atlas') Object.assign(s, { icon: 'atlas', title: 'Take ' + bold, note: 'Atlas', detail: 'Atlas tree. ' + cap(dim.replace(/^\(|\)$/g, '')), open: 'atlas', btn: { kind: 'show', tab: 'atlas' } });
    else if (x.label === 'Next stage') Object.assign(s, { icon: 'go', title: 'Next stage: ' + bold, note: dim.split(':')[0], detail: cap(dim), open: 'quests', btn: { kind: 'show', tab: 'quests' } });
    else continue;
    list.push(s);
  }
  return list.sort((a, b) => b.rank - a.rank);
}
function railBtn(s) {
  if (s.struck) return '<button class="go" data-rundo="' + esc(s.key) + '">Undo</button>';
  if (s.btn.kind === 'find') return '<button class="go" data-act="trade" data-slot="' + esc(s.btn.slot) + '">Find</button>';
  if (s.btn.kind === 'show') return '<button class="go" data-rgo="' + esc(s.btn.tab) + '">Show</button>';
  if (s.btn.kind === 'html') return s.btn.html;
  return '<button class="go" data-rdone="' + esc(s.key) + '">Done</button>';
}
const PAGE_OF = { ascend: 'tree' };
function stepTarget(s) { // what clicking the words does: show the gear slot here, or open the page in the center
  if (s.slot) return ' data-rslot="' + esc(tileOf(s.slot)) + '" data-rkeep="1" title="Show this slot"';
  return s.open ? ' data-rgo="' + esc(PAGE_OF[s.open] || s.open) + '" title="Open in the center"' : '';
}
function railFirst(s) {
  if (!s) return '<div class="rfirst none"><span></span><div class="tx"><h3>Nothing pressing right now</h3></div></div>';
  const tgt = stepTarget(s), tx = '<h3>' + esc(s.title) + '</h3>' + (s.detail ? '<p>' + esc(s.detail) + '</p>' : '');
  return '<div class="rfirst' + (s.struck ? ' struck' : '') + '">' + ic(s.icon, 50) + (tgt ? '<button class="tx"' + tgt + '>' + tx + '</button>' : '<div class="tx">' + tx + '</div>') + railBtn(s) + '</div>';
}
function railLine(s) {
  const tgt = stepTarget(s), tx = ic(s.icon, 30) + '<b>' + esc(s.title) + '</b>' + (s.note ? '<span>' + esc(s.note) + '</span>' : '');
  const b = s.struck || s.btn.kind === 'html' ? railBtn(s) : s.btn.kind === 'done' ? '<button class="tk" data-rdone="' + esc(s.key) + '" title="Tick off" aria-label="Tick off">' + ic('ok', 22) + '</button>' : '';
  return '<div class="rline' + (s.struck ? ' struck' : '') + '">' + (tgt ? '<button class="tx"' + tgt + '>' + tx + '</button>' : '<div class="tx">' + tx + '</div>') + b + '</div>';
}

const tileOf = (slot) => (TILES.find((t) => t.includes(slot)) || [slot])[0] === 'quiver' ? 'off' : (TILES.find((t) => t.includes(slot)) || [slot])[0];
// One entry per tile. Two rings share a tile and show the weaker one; so do weapon sets.
function railGear() {
  const G = S.gearCheck || [];
  return TILES.map((slots) => {
    const own = slots.map((s) => G.find((g) => g.slot === s)).filter((g) => g && (g.target || g.slot === slots[0] || g.worn.length));
    let best = null;
    for (let g of own.length ? own : [{ slot: slots[slots.length - 1], worn: [], want: [], missing: [], target: false }]) {
      if (g.slot === 'ring' && g.weak) g = g.weak.empty ? Object.assign({}, g, { worn: [], items: [], missing: null, pct: null, second: g.worn[0] }) : Object.assign({}, g, { pct: g.weak.pct, missing: g.weak.missing, worn: [g.weak.name], items: [g.weak] });
      let st = gearStatus(g);
      if (st.k === 'empty' && !g.target && (slots.length > 1)) st = { w: 'No target', k: 'none', i: 'notes' };
      if (!best || RW[st.k] < RW[best.st.k]) best = { g, st };
    }
    const offs = slots[0] === 'quiver';
    if (offs && !best.g.target && !best.g.worn.length) { // the guide says nothing here: still show what the build carries there
      const q = !!(S.build.weaponClasses || {}).Quivers, names = (S.player.equipped || {})[q ? 'quiver' : 'offhand'] || [];
      best.g = Object.assign({}, best.g, { slot: q ? 'quiver' : 'offhand', worn: names });
    }
    const slot = best.g.slot, id = offs ? 'off' : slots[0];
    return { id, slot, g: best.g, st: best.st, icon: railIcon(slot), label: slot === 'offhand' ? 'Off-hand' : SLOT_LABEL[slots[0] === 'quiver' ? slot : slots[0]] || slot };
  });
}
// What to look for in a slot, the most useful first.
function railLooks(g, st) {
  const RF = S.player.resFix, looks = [];
  const add = (x) => { if (x && !looks.includes(x)) looks.push(x); };
  if (RF && RF.slot === g.slot && (!g.ring || (RF.itemName || '') === (g.worn[0] || ''))) add('+' + RF.add + '% ' + RF.el + ' resistance');
  const miss = g.worn.length ? (g.missing || []) : (g.want || []);
  for (const m of miss) { const el = (m.match(/(fire|cold|lightning|chaos) res/i) || [])[1]; if (el && looks.some((x) => new RegExp(el, 'i').test(x))) continue; add(longMod(m)); }
  if (!looks.length && !g.target) { const pl = upgradePlan().find((p) => p.slot === g.slot); if (pl && st.k !== 'good') pl.want.forEach((w) => add(w.replace(/ res$/, ' resistance'))); }
  return looks;
}
function railSlotDetail(t, first) {
  const g = t.g, looks = railLooks(g, t.st);
  const what = (SLOT_WORD[g.slot] || g.slot), set = g.slot === 'weapon2' ? ' in weapon slot II' : g.slot === 'weapon3' ? ' in weapon slot III' : '';
  const wear = g.worn.length ? 'Wearing <b>' + esc(g.worn.join(' and ')) + '</b>' + set : g.second ? 'One ring slot is empty, the other has <b>' + esc(g.second) + '</b>' : 'Nothing saved for your ' + esc(what) + set;
  const none = g.keep ? 'A unique your build uses. Keep it.' : t.st.k === 'good' ? 'Everything the guide wants is on it.' : 'The guide has no target for this slot.';
  return '<div class="rdet"><p class="rwear">' + wear + '</p>' + (looks.length ? '<p class="rdim">Look for</p><ul>' + looks.slice(0, 3).map((x) => '<li><i>\u2605</i>' + esc(x) + '</li>').join('') + '</ul>' : '<p class="rdim">' + none + '</p>') +
    (first && first.slot === g.slot ? '' : '<button class="rfind" data-act="trade" data-slot="' + esc(g.slot) + '">Find</button>') + '</div>';
}
function renderRailSide() {
  const el = $('rs'); if (!el) return;
  const cssW = innerWidth / (parseFloat(document.documentElement.style.fontSize) || 23);
  const wide = cssW >= 42;
  el.className = 'rv p' + (pid + 1) + (wide ? ' wide' : ' tall') + (cssW < 27 ? ' slim' : '') + lookCls();
  const steps = railSteps(), tiles = railGear();
  // the step says what its tile says: Improve, not Replace, when most of the stats are already there
  for (const s of steps) { const t = s.slot && tiles.find((x) => x.slot === s.slot); if (!t) continue; if (t.st.k === 'imp') s.title = s.title.replace(/^Replace /, 'Improve '); if (!s.note && /^[+\d]/.test(s.detail)) s.note = s.detail.replace(/ first$/, ''); }
  for (const s of steps) { const m = !s.note && /^Raise /.test(s.title) && String(s.detail).match(/^(\d+) of (\d+)/); if (m) s.note = m[1] + ' of ' + m[2]; }
  const firstGear = steps.find((s) => s.slot && !s.struck);
  let cur = RS.slot && tiles.find((t) => t.id === RS.slot);
  if (!cur && firstGear) { cur = tiles.find((t) => t.id === tileOf(firstGear.slot)); }
  if (!cur) cur = tiles.slice().sort((a, b) => RW[a.st.k] - RW[b.st.k])[0];
  const show = new Set(S.rail.main || ['steps', 'gear', 'tree']);
  const tile = (t) => '<button class="rt ' + t.st.k + (t === cur ? ' sel' : '') + '" data-rslot="' + t.id + '" title="' + esc(t.label + ': ' + t.st.w) + '" aria-label="' + esc(t.label + ', ' + t.st.w) + '">' + ic(t.icon, wide ? 40 : 36) + (t.st.k === 'rep' || t.st.k === 'imp' || t.st.k === 'empty' ? '<span class="mk">' + ic(t.st.i, 20) + '</span>' : '') + '<b>' + esc(t.label) + '</b><span class="w">' + t.st.w + '</span></button>';
  const gear = '<div class="rgear"><h4>Gear</h4><div class="rtiles">' + tiles.map(tile).join('') + '</div>' + railSlotDetail(cur, steps[0]) + '</div>';
  const tree = '<div class="rtree"><h4>Passive tree</h4><div class="tr" data-rgo="tree" title="Open the full tree"><canvas id="tblTreeS"></canvas></div></div>';
  const nSteps = Math.min(3, steps.length);
  const u = pid === 0 && S.update && S.update.available ? S.update : null; // a newer version: one line on the first side
  const upd = u ? '<div class="rupd"><span>Update <b>' + esc(u.available.version) + '</b> is ready' + (u.error ? '. ' + esc(u.error) : '') + '</span>' + (u.busy ? '<span>Installing</span>' : '<button class="rbtn on" data-act="installUpdate" title="' + esc(u.available.notes || '') + '">Install and restart</button>') + '</div>' : '';
  const from = pid === 0 && S.rail.from ? '<div class="rupd"><span>This is the new layout. You can change it any time in Setup, More settings.</span><span><button class="rbtn" data-rmode="' + esc(S.rail.from) + '">Go back</button> <button class="rbtn on" data-rkeepit="1">Keep it</button></span></div>' : ''; // shown once, after the move from an older layout
  el.innerHTML = '<div class="nm"><b>' + esc(S.player.charName || 'P' + (pid + 1)) + '</b><span>' + esc(S.build.ascendancy || S.build.className) + '</span><span class="lvl">Level ' + (S.player.level || 1) + '</span></div>' + upd + from +
    (show.has('steps') ? '<div class="rsteps">' + railFirst(steps[0]) + steps.slice(1, nSteps).map(railLine).join('') + '</div>' : '') +
    '<div class="rmain">' + (show.has('gear') ? gear : '') + (show.has('tree') ? tree : '') + '</div>';
  // steps are never cut. In a very low window the tree gets small, then the stats to look for shorten, then the tree,
  // the slot's details and the gear go, in that order. Scrolling is the last resort.
  const li = [...el.querySelectorAll('.rdet li')];
  const tight = () => el.scrollHeight > el.clientHeight + 1;
  const cut = (s) => { const x = el.querySelector(s); if (x && tight()) x.remove(); };
  if (tight()) el.classList.add('snug');
  while (tight() && li.length > 1) li.pop().remove();
  if (!wide) { cut('.rtree'); if (!el.querySelector('.rtree')) el.classList.add('notree'); cut('.rdet'); cut('.rgear'); }
  if ($('tblTreeS') && !tblTree('tblTreeS')) { const tr = el.querySelector('.tr'); if (tr) tr.insertAdjacentHTML('beforeend', '<span class="none">No tree for this stage.</span>'); }
}

// ---------- the center panel ----------
const CHIPS = {
  tree: [[null, 'Passive tree'], ['ascend', 'Ascendancy'], ['passives', 'Passives']],
  gems: [[null, 'Skills'], ['shop', 'Shopping list'], ['ready', 'Get ready']]
};
const SETUP_SUBS = { chars: ['Characters', 1], builds: ['Builds', 1], filter: ['Loot filter', 0], check: ['Build check', 1], vendor: ['Vendor search', 1], notes: ['Build notes', 1], look: ['Look', 1], size: ['Text size', 0], more: ['More settings', 0] };
const mbox = (id) => $(id) && $(id).querySelector('.mbox');
// Parts of the old pages that a page shows as they are. Each goes back to where it was parked when the page changes.
const OLD = {
  'tree:': () => [document.querySelector('.treewrap'), $('treeFoot'), document.querySelector('.stagebar')],
  'tree:ascend': () => [$('ascend')], 'tree:passives': () => [$('passives')],
  'gems:': () => [$('rotation'), $('optRow'), $('army'), document.querySelector('.stagebar')], 'gems:shop': () => [$('gemshop')], 'gems:ready': () => [document.querySelector('section[data-sec="swap"]')],
  'atlas:': () => [$('atlas')],
  'quests:': () => ['quests', 'next', 'synergy'].map((n) => document.querySelector('section[data-sec="' + n + '"]')),
  'setup:builds': () => [mbox('changeBox')], 'setup:filter': () => [mbox('lfBox')], 'setup:check': () => [mbox('checkBox')],
  'setup:vendor': () => [$('vendor')], 'setup:notes': () => [$('tips'), $('compGear')], 'setup:more': () => [mbox('settingsBox'), document.querySelector('.pcount'), document.querySelector('footer')],
  'item:': () => [$('loot')]
};
const park = new Map(); // element -> placeholder where it came from
const mounted = () => [...$('rp').querySelector('.rold').children];
function mountOld(key) {
  const box = $('rp').querySelector('.rold');
  for (const x of mounted()) { const ph = park.get(x); if (ph) ph.replaceWith(x); }
  park.clear();
  for (const x of (OLD[key] ? OLD[key]() : [])) { if (!x) continue; const ph = document.createComment('rail'); x.replaceWith(ph); park.set(x, ph); x.classList.remove('closed', 'tabhide', 'railfold'); box.appendChild(x); }
}
const rrow = (l, r, cls) => '<div class="rvrow ' + (cls || '') + '"><b>' + l + '</b><span>' + r + '</span></div>';
function renderRailPage() {
  const R = S.rail, el = $('rp');
  if (R.view !== pid || !(R.item || R.page)) return; // another page is up: nothing to draw
  const page = R.item ? 'item' : R.page; let sb = R.item ? '' : R.sub || '';
  if (page === 'gems' && sb === 'ready' && $('swap') && document.querySelector('section[data-sec="swap"]').classList.contains('hidden')) sb = '';
  const key = page + ':' + sb;
  el.className = 'rv pg-' + page + (R.players.length > 1 ? ' duo' : '') + (innerWidth / parseFloat(document.documentElement.style.fontSize) < 30 ? ' slim' : '') + ' p' + (pid + 1) + lookCls(); el.dataset.sub = sb;
  const P = R.pages.find((p) => p[0] === page), set = page === 'setup' && sb ? SETUP_SUBS[sb] : null;
  const two = R.players.length > 1, sw = two && (page === 'item' ? false : set ? set[1] : P[3]);
  el.querySelector('.rhead').innerHTML = (set ? '<button class="rback" data-rsub="" title="Back to Setup" aria-label="Back to Setup">' + ic('go', 26) + '</button>' : '') + '<h1>' + (page === 'item' ? 'Copied item' : set ? set[0] : P[1]) + '</h1>' +
    (sw ? '<div class="rsw">' + R.players.map((p) => '<button class="c' + (p.pid + 1) + (p.pid === pid ? ' on' : '') + '" data-rwho="' + p.pid + '">' + esc(p.name) + '</button>').join('') + '</div>' : '') +
    '<button class="rx" data-rclose="1" title="Close" aria-label="Close">' + ic('no', 26) + '</button>';
  { const hd = el.querySelector('.rhead'), b = [...hd.querySelectorAll('.rsw button, h1')]; hd.classList.remove('two'); if (b.some((x) => x.scrollWidth > x.clientWidth + 1)) hd.classList.add('two'); } // long names get their own row
  const chips = (CHIPS[page] || []).filter(([k]) => k !== 'ready' || !document.querySelector('section[data-sec="swap"]').classList.contains('hidden'));
  el.querySelector('.rchips').innerHTML = chips.length > 1 ? chips.map(([k, l]) => '<button class="' + ((k || '') === sb ? 'on' : '') + '" data-rsub="' + (k || '') + '">' + l + '</button>').join('') : '';
  const changed = RS.key !== key;
  if (changed) {
    RS.key = key; mountOld(key); el.querySelector('.rbody').scrollTop = 0;
    if (key === 'setup:filter') lfDraft = null;
    if (key === 'setup:builds') { if (!RS.fresh) { CHANGE_FRESH = false; CHANGE_FILTER = S.player.charName ? S.build.className || '' : ''; $('changeUrls').value = ''; } RS.fresh = false; renderCurBuild(); }
  }
  const c = el.querySelector('.rcust');
  const html = page === 'item' ? pageItem() : page === 'gems' && !sb ? pageGems() : page === 'gear' ? pageGear() : page === 'uniques' ? pageUniques() : page === 'bosses' ? pageBosses() : page === 'stats' ? pageStats() : page === 'setup' ? pageSetup(sb) : key === 'tree:passives' ? pageRefund() : '';
  if (c._h !== html) { // what has the focus, and what is typed in a search, stays through a redraw
    const f = document.activeElement, fk = f && c.contains(f) ? f.dataset.fk : null, typed = fk && f.value;
    c._h = html; c.innerHTML = html;
    const n = fk && [...c.querySelectorAll('[data-fk]')].find((x) => x.dataset.fk === fk); if (n) { n.focus({ preventScroll: true }); if (typed) { n.value = typed; uSearch(n); } }
  }
  c.querySelectorAll('[data-c]').forEach((t) => { t.style.setProperty('--d', t.dataset.c); });
  const det = c.querySelector('details.rmoreinfo'); if (det) det.addEventListener('toggle', () => { RS.details = det.open; });
  railMore();
  if (key === 'setup:filter' && !(document.activeElement && document.activeElement.closest('#rp .rold select'))) renderLootFilter();
  else if (key === 'setup:check') renderCheck();
  else if (key === 'setup:more') renderSettings();
  else if (key === 'tree:' && changed) { tv.user = false; requestAnimationFrame(() => { fitTree(); drawTree(); }); }
}
function pageRefund() {
  const n = tv.refund ? tv.refund.size : 0;
  return n ? '<p class="rnote warn">' + ic('warn', 26) + '<span>Refund ' + n + ' point' + (n === 1 ? '' : 's') + ' this stage no longer uses. They are red on the tree.</span></p>' : '';
}
function pageGems() {
  const b = S.build, ph = b.phases[viewIdx == null ? S.phaseIdx : viewIdx] || b.phases[0], slots = S.player.gemSlots || {}, lv = S.player.level || 1;
  return '<div class="rrows">' + (ph.gems || []).map(([g, sups]) => {
    sups = sups || []; const n = sups.filter((x) => slots[g + '|' + x]).length, u = (b.gemInfo || {})[g];
    const sub = (u && u.level > lv ? 'Unlocks at level ' + u.level : sups.length ? n + ' of ' + sups.length + ' supports in' : 'No supports');
    return '<div class="rgem"><span class="gi">' + gemPic(g, false) + '</span><div><b>' + esc(g.replace('Spectre: ', '')) + '</b><span>' + sub + '</span></div><div class="sup">' + sups.map((x) => sockHtml(g, x)).join('') + '</div></div>';
  }).join('') + '</div><p class="rdim rtip">Click a support once it is in. Point at one for its name.</p>';
}
// ---------- Gear: every slot on its own row ----------
const gearUnique = (x) => (/^!?U:/i.test(x) ? x.replace(/^!?U:/i, '') : null);
const tradeName = (n, cls) => '<button class="rlnk' + (cls ? ' ' + cls : '') + '" data-act="tradeUnique" data-name="' + esc(n) + '" title="Search the trade site for ' + esc(n) + '">' + esc(n) + '</button>';
function pageGear() {
  const rows = S.gearTab; if (!rows) return '<p class="rdim">Reading your gear.</p>';
  const ph = S.build.phases[S.phaseIdx] || S.build.phases[0];
  return '<p class="rdim">' + esc(shortBuild(S.build.title || S.build.className)) + ', ' + esc(ph.name) + '. Click a piece for its stats.</p><div class="rrows rgl">' + rows.map((g) => {
    const key = g.slot + g.ring, open = RS.gear === key, multi = /^(weapon|offhand|quiver)/.test(g.slot);
    let st = gearStatus(g); if (st.k === 'empty' && !g.target && multi && !g.want.length) st = { w: 'No target', k: 'none', i: 'notes' };
    const it = g.item, names = g.want.map(gearUnique).filter(Boolean), uq = names.filter((n) => n !== (it && it.name)), onlyU = uq.length && names.length === g.want.length;
    // a good piece only says more when it is the one to swap for a missing resistance
    const RF = S.player.resFix, looks = railLooks(g, st).filter((x) => !names.includes(x)), res = RF && looks[0] === '+' + RF.add + '% ' + RF.el + ' resistance';
    const sub = looks.length && (st.k !== 'good' || res) ? 'Look for: ' + looks.slice(0, st.k === 'good' ? 1 : 2).join(', ') : '';
    let h = '<div class="rgr ' + st.k + (open ? ' open' : '') + '"><button class="tx" data-rgear="' + key + '" data-fk="g' + key + '" aria-expanded="' + open + '"><span class="sk">' + ic(railIcon(g.slot, it && it.cls), 30) + '</span><span class="nmx"><small>' + esc(g.label + (it && it.base && it.base !== it.name ? ', ' + it.base : '')) + '</small><b class="' + (it ? 'q-' + esc(it.rarity) : 'q-none') + '">' + esc(it ? it.name : 'Nothing saved') + '</b>' + (sub ? '<span class="sb">' + esc(sub) + '</span>' : '') + '</span><span class="gst">' + ic(st.i, 20) + st.w + '</span></button>' +
      (onlyU ? '<button class="rbtn" data-act="tradeUnique" data-name="' + esc(uq[0]) + '" title="Search the trade site for ' + esc(uq[0]) + '">Find</button></div>' : '<button class="rbtn" data-act="trade" data-slot="' + esc(g.slot) + '" title="Search the trade site for a better ' + esc(SLOT_WORD[g.slot] || g.slot) + '">Find</button></div>');
    if (open) {
      const miss = new Set((g.missing || []).map((m) => m.replace(/^!/, '')));
      const want = g.want.map((m) => { const u = gearUnique(m), tx = m.replace(/^!/, ''), ok = u ? it && it.name === u : it && !miss.has(tx); return '<li class="' + (ok ? 'ok' : 'no') + '">' + ic(ok ? 'ok' : 'no', 20) + '<span>' + (u ? tradeName(u) : esc(longMod(tx)) + (/^!/.test(m) ? ' (must have)' : '')) + '</span></li>'; }).join('');
      h += '<div class="rgd"><div><h3>' + (it ? 'On it now' : 'Not saved yet') + '</h3>' + (it ? '<p class="rdim">' + esc([it.base, it.ilvl ? 'item level ' + it.ilvl : ''].filter(Boolean).join(', ')) + '</p><ul>' + it.mods.map((m) => '<li>' + esc(m) + '</li>').join('') + '</ul>' : '<p class="rdim">Copy the piece you wear in game with Ctrl+C, then press Ctrl+V.</p>') + '</div>' +
        '<div><h3>The guide wants</h3>' + (want ? '<ul>' + want + '</ul>' : '<p class="rdim">No target for this slot at this stage.</p>') + '</div></div>';
    } else if (uq.length) h += '<p class="rgu">The guide uses ' + uq.map((n) => tradeName(n)).join(' or ') + '</p>';
    return '<div class="rgw">' + h + '</div>';
  }).join('') + '</div><div class="rcbt">' + CAPTURE_BTN.replace('mini capbtn', 'rbtn').replace('Capture gear', 'Save the gear you wear') + '<button class="rbtn" data-rgo="uniques">See your uniques</button></div>';
}

// ---------- Uniques: every build in use, by class and ascendancy ----------
const U_ICON = [[/Bow$/i, 'weapon'], [/Crossbow/i, 'crossbow'], [/Body/i, 'body'], [/Helmet/i, 'helmet'], [/Glove/i, 'gloves'], [/Boot/i, 'boots'], [/Belt/i, 'belt'], [/Amulet/i, 'amulet'], [/Ring/i, 'ring'], [/Quiver/i, 'quiver'], [/Shield|Buckler|Focus|Targe|Off-hand/i, 'offhand'], [/Flask|Charm/i, 'flask'], [/Jewel/i, 'gem'], [/Tablet|Relic/i, 'map'],
  [/Wand/i, 'wand'], [/Sceptre/i, 'sceptre'], [/Quarterstaff/i, 'quarterstaff'], [/Staff/i, 'staff'], [/Mace/i, 'mace'], [/Sword|Dagger|Claw/i, 'sword'], [/Axe/i, 'axe'], [/Spear/i, 'spear'], [/Flail/i, 'flail'], [/Talisman/i, 'chaos']];
const uIcon = (slot) => (/Crossbow/i.test(slot) ? 'crossbow' : (U_ICON.find(([re]) => re.test(slot)) || [0, 'star'])[1]);
const uSpec = (g) => [g.cls, g.asc && g.asc !== g.cls ? g.asc : ''].filter(Boolean).join(', ') || g.name;
function uSearchBox(id, slot) { return [...document.querySelectorAll('[data-usearch]')].find((x) => x.dataset.id === (id || '') && x.dataset.slot === String(slot || 0)); }
function uSearch(inp) {
  const box = inp.parentElement.querySelector('.ures'), q = inp.value.trim().toLowerCase(), T = S.uniqTab; if (!box || !T) return;
  const g = T.groups.find((x) => x.id === inp.dataset.id && String(x.slot) === inp.dataset.slot); if (!q || !g) { box.innerHTML = ''; railMore(); return; }
  const have = new Set(g.rows.map((x) => x.n.toLowerCase())), plain = (t) => t.toLowerCase().replace(/[^a-z0-9 ]/g, ''), pq = plain(q);
  const hit = T.known.map(([n, sl]) => [n, sl, plain(n).startsWith(pq) ? 0 : (' ' + plain(n)).includes(' ' + pq) ? 1 : plain(n).includes(pq) ? 2 : plain(sl).startsWith(pq) && pq.length > 2 ? 3 : 9]).filter((x) => x[2] < 9).sort((a, b) => a[2] - b[2] || a[0].localeCompare(b[0]));
  const at = ' data-id="' + esc(g.id) + '" data-slot="' + g.slot + '"', fresh = hit.filter((x) => !have.has(x[0].toLowerCase()));
  box.innerHTML = fresh.slice(0, 6).map(([n, sl]) => '<button class="rpick" data-uact="uniqAdd"' + at + ' data-name="' + esc(n) + '"><b>' + esc(n) + '</b><span>' + esc(sl) + '</span></button>').join('') +
    (fresh.length > 6 ? '<p class="rdim">' + (fresh.length - 6) + ' more. Keep typing.</p>' : '') +
    (hit.length ? (fresh.length ? '' : '<p class="rdim">Already on this list.</p>') : q.length > 2 ? '<button class="rpick" data-uact="uniqAdd"' + at + ' data-name="' + esc(inp.value.trim()) + '"><b>Add \u201c' + esc(inp.value.trim()) + '\u201d anyway</b><span>Not a unique I know</span></button>' : '');
  railMore();
}
function pageUniques() {
  const T = S.uniqTab; if (!T) return '<p class="rdim">Reading your builds.</p>';
  const ed = RS.edit, on = T.groups.filter((g) => !g.off), offs = T.groups.filter((g) => g.off);
  const also = new Map(); for (const g of on) for (const x of g.rows) { const k = x.n.toLowerCase(); also.set(k, (also.get(k) || []).concat(g)); }
  const head = '<div class="ruh"><p class="rdim">' + (ed ? 'Move, hide or add uniques. Changes save as you make them.' : 'The uniques your builds use. Click one to search the trade site.') + '</p><button class="rbtn' + (ed ? ' on' : '') + '" data-redit="1" data-fk="edit">' + (ed ? 'Done' : 'Customize') + '</button></div>';
  const row = (g, x, k, at) => {
    const both = (also.get(x.n.toLowerCase()) || []).filter((o) => o !== g).map((o) => o.asc || o.cls || o.name);
    const info = [x.slot, x.base, x.level ? 'level ' + x.level : '', x.squire ? 'for your Squire' : '', x.added ? 'added by you' : ''].filter(Boolean).join(', ');
    const b = (act, lab, inner, more, dis) => '<button class="rbtn ico" data-uact="' + act + '"' + at + ' data-name="' + esc(x.n) + '"' + (more || '') + ' data-fk="' + act + (more || '').replace(/\W/g, '') + g.id + g.slot + esc(x.n) + '" title="' + lab + '" aria-label="' + lab + ': ' + esc(x.n) + '"' + (dis ? ' disabled' : '') + '>' + inner + '</button>';
    return '<div class="ruq' + (x.worn ? ' worn' : '') + '"><span class="sk">' + ic(uIcon(x.slot), 26) + '</span><div class="nmx">' + tradeName(x.n, 'q-Unique') + (both.length ? ' <em>(also ' + esc([...new Set(both)].join(', ')) + ')</em>' : '') + '<span class="sb">' + esc(info) + '</span></div>' +
      (ed ? '<div class="ruc">' + b('uniqMove', 'Move to the top', 'Top', ' data-to="top"', !k) + b('uniqMove', 'Move up', ic('up', 20), ' data-to="up"', !k) + b('uniqMove', 'Move down', '<span class="dn">' + ic('up', 20) + '</span>', ' data-to="down"', k === g.rows.length - 1) + b('uniqRemove', x.added ? 'Take off the list' : 'Hide', ic('no', 20)) + '</div>'
        : x.worn ? '<span class="gst">' + ic('ok', 20) + 'Wearing</span>' : '<button class="rbtn" data-act="tradeUnique" data-name="' + esc(x.n) + '">Find</button>') + '</div>';
  };
  const grp = (g) => {
    const at = ' data-id="' + esc(g.id) + '" data-slot="' + g.slot + '"', who = g.name + (g.slot ? ', playing as P' + g.slot : ', level ' + g.level);
    return '<div class="rug' + (g.slot ? ' p' + g.slot : '') + '"><div class="rugh"><div><h2>' + esc(uSpec(g)) + '</h2><p class="rdim" title="' + esc(g.title) + '">' + esc([g.title && shortBuild(g.title), who].filter(Boolean).join(', ')) + '</p></div>' +
      (ed ? '<div class="ruc">' + (g.changed ? '<button class="rbtn" data-uact="uniqReset"' + at + ' title="Back to the uniques the build lists">Reset</button>' : '') + (g.id ? '<button class="rbtn" data-uact="uniqChar"' + at + ' data-on="0" title="Leave this build out of the list">Hide build</button>' : '') + '</div>' : '') + '</div>' +
      (g.rows.length ? '<div class="rrows">' + g.rows.map((x, k) => row(g, x, k, at)).join('') + '</div>' : '<p class="rdim">' + (g.noBuild ? 'This build could not be read, so only what you add is listed.' : 'No uniques on this list.') + '</p>') +
      (ed ? '<div class="rua"><input type="text" spellcheck="false" maxlength="60" placeholder="Add any unique: type its name" aria-label="Add a unique to ' + esc(uSpec(g)) + '" data-usearch="1"' + at + ' data-fk="s' + esc(g.id) + g.slot + '"><div class="ures"></div></div>' +
        (g.hidden.length ? '<div class="ruhid"><span class="rdim">Hidden</span>' + g.hidden.map((x) => '<button class="rbtn" data-uact="uniqAdd"' + at + ' data-name="' + esc(x.n) + '" title="Put it back on the list">' + esc(x.n) + ' <i>put back</i></button>').join('') + '</div>' : '') : '') + '</div>';
  };
  return head + on.map(grp).join('') + (offs.length ? '<div class="ruhid"><span class="rdim">' + (ed ? 'Builds left out' : 'Left out: ' + esc(offs.map(uSpec).join('; ')) + '. Customize brings them back.') + '</span>' + (ed ? offs.map((g) => '<button class="rbtn" data-uact="uniqChar" data-id="' + esc(g.id) + '" data-on="1">' + esc(uSpec(g) + ', ' + g.name) + ' <i>put back</i></button>').join('') : '') + '</div>' : '') +
    (on.length || offs.length ? '' : '<p class="rdim">No characters yet.</p>');
}
function pageStats() {
  const px = parseFloat(document.documentElement.style.fontSize) || 23;
  const note = $('res').querySelector('.attrnote'), A = NOW.attrRows || [], F = NOW.flaskRows, Sp = NOW.spirit;
  let h = (window.resOrbs ? window.resOrbs(NOW.resVals || {}, Math.round(Math.min(px * 6, innerWidth / 5.4))) : '') + (note ? '<p class="rdim">' + note.innerHTML + '</p>' : '');
  h += '<h2>Attributes</h2><div class="rrows">' + A.map((a) => rrow(a.label, a.have == null ? 'needs ' + a.need : a.have + ' of ' + a.need + (a.short ? ', short ' + a.short : '') + (a.gems ? ' <small>for your gems</small>' : ''), a.short ? 'low' : '')).join('') + '</div>';
  if (Sp) h += '<h2>Spirit</h2><div class="rrows">' + rrow('Needed', Sp.need + (Sp.unknown ? '+' : '') + ' of ' + Sp.have + (Sp.short > 0 ? ', short ' + Sp.short : ''), Sp.short > 0 ? 'low' : '') + (Sp.short > 0 && Sp.drop.length ? rrow('Drop first', esc(Sp.drop.join(', '))) : '') +
    Sp.rows.map((r) => rrow(esc(r.g), r.cost == null ? 'check in game' : r.cost + (r.note ? ' <small>' + esc(r.note) + '</small>' : ''), 'sm')).join('') + '</div><p class="rdim">What you have is from your ' + esc(Sp.how) + '.</p>';
  if (F) h += '<h2>Flasks</h2><div class="rrows">' + (F.life ? rrow(esc(F.life.name), F.life.life + ' life') : '') + (F.mana ? rrow(esc(F.mana.name), F.mana.mana + ' mana') : '') + (F.next ? rrow('Next: ' + esc(F.next.name), 'level ' + F.next.level, 'sm') : '') + '</div>' +
    '<h2>Charms, best first</h2><div class="rrows">' + F.charms.map((c) => rrow(esc(c.name), esc(c.why))).join('') + F.soon.map((c) => rrow('Later: ' + esc(c.name), 'level ' + c.level, 'sm')).join('') + '</div>';
  if (NOW.flask) h += '<p class="rdim">' + NOW.flask + '</p>';
  return h;
}
function pageBosses() {
  const B = window.BOSSES || [], T = window.BOSS_TILES || { moves: [], dodges: {}, icons: {} }, P = S.rail.players, z = String(S.zone || '');
  if (!B.length) return '<p class="rdim">No boss data.</p>';
  const lv = Math.min(...P.map((p) => p.level || 1));
  const b = (RS.bossPick != null && B[RS.bossPick]) || B.find((x) => x.zone.test(z)) || B.find((x) => x.lvl >= lv - 1) || B[B.length - 1];
  const head = '<div class="rbhead"><div><h2>' + esc(RS.bossList ? 'Pick a boss' : b.name) + '</h2>' + (RS.bossList ? '' : '<p class="rdim">' + esc(b.act) + ', area ' + b.lvl + (b.zone.test(z) ? ', you are here' : '') + '</p>') + '</div><button class="rbtn" data-rboss="list">' + (RS.bossList ? 'Back' : 'Pick another') + '</button></div>';
  if (RS.bossList) return head + '<div class="rrows">' + (RS.bossPick != null ? '<button class="rpick" data-rboss="auto"><b>The boss for your level or area</b></button>' : '') + B.map((x, k) => '<button class="rpick" data-rboss="' + k + '"><b>' + esc(x.name) + '</b><span>' + esc(x.act) + ', area ' + x.lvl + '</span></button>').join('') + '</div>';
  const bi = (k) => '<svg class="i" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' + (T.icons[k] || '') + '</svg>';
  const tiles = T.moves.filter((m) => m.boss === b.name);
  const EL = ['fire', 'cold', 'lightning', 'chaos'].filter((k) => new RegExp(k === 'lightning' ? 'lightning|shock' : k, 'i').test(b.res || ''));
  return head + '<p class="rbres">' + esc(b.res || '') + '</p>' + (tiles.length ? '<div class="rbt">' + tiles.map((m) => { const d = T.dodges[m.dodge] || { label: m.dodge, color: '#cfc9bb' }; return '<div class="t"><div class="d" data-c="' + esc(d.color) + '">' + bi(m.icon) + '</div><div class="x"><p><b>' + esc(m.attack) + '</b><em class="dl" data-c="' + esc(d.color) + '">' + esc(d.label) + '</em></p><span>' + esc(m.text) + '</span></div></div>'; }).join('') + '</div>' : '<p class="rdim">No dodge tiles for this boss yet.</p>') +
    (EL.length ? '<div class="rbp">' + P.map((p) => '<div><b class="c' + (p.pid + 1) + '">' + esc(p.name) + '</b> ' + EL.map((k) => { const v = p.res ? p.res[k] : null; return '<span class="' + (v != null && v < 75 ? 'low' : '') + '">' + k + ' ' + (v == null ? 'not known' : v + '%') + '</span>'; }).join(', ') + '</div>').join('') + '</div>' : '') +
    (b.note ? '<p class="rdim">' + esc(b.note) + '</p>' : '') + '<p class="rdim">From 1.0 boss guides. A move that isn\u2019t listed can still hit you.</p>';
}
const CLASS_ICON = { ranger: 'quiver', huntress: 'spear', warrior: 'mace', mercenary: 'crossbow', witch: 'fire', sorceress: 'cold', monk: 'quarterstaff', druid: 'light', duelist: 'sword' };
const shortBuild = (t) => String(t).replace(/, (?:tuned|with)\b.*$/, '').replace(/\s*\([^)]*\)\s*$/, '').split(/ - /)[0].trim() || String(t);
function pageChars() {
  const list = (S.chars || []).slice().sort((a, b) => (b.slot ? 1 : 0) - (a.slot ? 1 : 0) || String(a.slot || '').localeCompare(String(b.slot || '')));
  const slotOf = (c) => (c.here ? pid + 1 : +String(c.slot || '').replace(/\D/g, '') || 0);
  const cards = list.map((c) => {
    const n = slotOf(c), away = c.slot && !c.here, names = c.builds.map((x) => shortBuild(x.title));
    const more = [c.passives ? c.passives + ' passives' : '', c.seen ? 'levelled ' + charAgo(c.seen) : ''].filter(Boolean).join(', ');
    const pills = c.builds.map((x, k) => '<button class="rbtn' + (n && x.cur ? ' on' : '') + '"' + (away ? ' disabled' : '') + ' data-act="charPick" data-id="' + esc(c.id) + '" data-key="' + esc(x.key) + '" title="' + esc(x.title + (away ? '. Switch to ' + (c.name || 'that player') + ' at the top to change it.' : x.cur && !n ? '. Last played.' : '')) + '">' + esc(names.indexOf(names[k]) !== names.lastIndexOf(names[k]) ? x.title : names[k]) + '</button>').join('');
    return '<div class="rch' + (n ? ' p' + n : '') + '"><span class="csk">' + ic(CLASS_ICON[String(c.cls || '').toLowerCase()] || 'helmet', 40) + '</span><div class="cn"><h3>' + esc(c.name || 'No name yet') + '</h3>' + (n ? '<em class="ctg">playing as P' + n + '</em>' : c.likely ? '<em class="ctg plain">levelled last</em>' : '') + '</div><p class="rdim" title="' + esc(more) + '">' + esc(c.cls) + ', level ' + c.level + '</p><div class="cp">' + pills + (c.here ? '<button class="rbtn" data-act="charAdd" title="Add another build to this character\'s list">Add build</button>' : '') + '</div></div>';
  }).join('') || '<p class="rdim">No characters yet. Level up once in game, or start with New character.</p>';
  return '<p class="rdim">' + esc(S.moved && S.moved.error ? S.moved.error : 'Tap the build you are playing. Each character keeps its own gear, passives, gems and ticks.') + '</p><div class="rchl">' + cards + '</div>' +
    '<div class="rcbt"><button class="rbtn" data-act="charNew" title="Start tracking a character that isn\'t on this list">New character</button>' + CAPTURE_BTN.replace('mini capbtn', 'rbtn').replace('Capture gear', 'Save the gear you wear') + '</div>';
}
function pageSetup(sb) {
  const R = S.rail, scale = Math.round(((S.ui || {}).scale || 1) * 100);
  if (sb === 'look') return '<div class="rrows">' + Object.entries(LOOK_NAMES).map(([k, n]) => '<button class="rpick' + (currentLook() === k ? ' on' : '') + '" data-rlook="' + k + '"><b>' + esc(n) + '</b><span>' + (currentLook() === k ? 'On now' : '') + '</span></button>').join('') + '</div><p class="rdim">Each player picks their own. The icons follow the first player.</p>';
  if (sb === 'size') return '<div class="rsizes">' + [80, 90, 100, 110, 125, 150].map((n) => '<button class="rbtn' + (n === scale ? ' on' : '') + '" data-rsize="' + n + '">' + n + '%</button>').join('') + '</div>';
  if (sb === 'chars') return pageChars();
  if (sb === 'notes') return $('tips').textContent.trim() || $('compGear').textContent.trim() ? '' : '<p class="rdim">This guide has no notes for this stage.</p>';
  if (sb === 'more') return '<div class="rrows"><div class="rvrow"><b>Layout</b><span><button class="rbtn on">Center rail</button> <button class="rbtn" data-rmode="dashboard">Dashboard</button> <button class="rbtn" data-rmode="table">Shared table</button> <button class="rbtn" data-rmode="strips">Strips</button></span></div><div class="rvrow"><b>Loot mode</b><span><button class="rbtn' + (R.loot ? ' on' : '') + '" data-act="lootToggle">' + (R.loot ? 'On' : 'Off') + '</button></span></div></div>';
  if (sb) return '';
  const names = R.players.map((p) => p.name).join(' and '), f = S.filter || {};
  const vals = { chars: names, builds: 'Change or add a build', filter: f.error ? 'Could not save' : f.at || f.path ? 'Up to date' : 'Not saved yet', check: R.players.length > 1 ? 'Grade both builds' : 'Grade your build', vendor: 'Copy a search for your build', notes: 'Tips from your guide', look: LOOK_NAMES[currentLook()], size: scale + '%', more: 'Layout, league, sound, loot mode' };
  return '<div class="rrows">' + Object.entries(SETUP_SUBS).map(([k, [l]]) => '<button class="rpick" data-rsub="' + k + '"><b>' + l + '</b><span>' + esc(vals[k]) + '</span></button>').join('') + '</div>' + (R.key ? '<p class="rdim">' + esc(R.key.replace(/Control/g, 'Ctrl')) + ' steps through the tabs.</p>' : '');
}
// The comparison the item card has always shown: count on top, then every stat with what is worn beside it.
function pageItem() {
  const ev = lastItem; if (!ev || !ev.results) return '<p class="rdim">Copy an item in game with Ctrl+C.</p>';
  const r = ev.results[pid] || {}, P = S.rail.players;
  const cnt = (x) => !x || x.verdict === 'na' || !x.count ? [x && x.verdict === 'unique' ? 'Build unique' : 'Not for this build', ''] : [(x.verdict === 'unique' ? 'Build unique, ' : '') + countLine(x).replace(/^Build unique: /, '').replace(/^\u2605 /, ''), x.usefulText ? x.usefulText.replace(/^\+ /, '') : ''];
  const sub = [ev.base && ev.base !== ev.name ? ev.base : r.slotLabel || '', S.rail.ilvl ? 'item level ' + S.rail.ilvl : ''].filter(Boolean).join(', ');
  let h = '<h2 class="rin ' + esc(ev.rarity) + '">' + esc(ev.name) + '</h2><p class="rdim">' + esc(sub) + '</p>';
  h += '<div class="rwhos">' + P.map((p) => { const [a, b] = cnt(ev.results[p.pid]); return '<button class="c' + (p.pid + 1) + (p.pid === pid ? ' on' : '') + '" data-rwho="' + p.pid + '"><b>' + esc(p.name) + '</b><span>' + esc(a) + '</span>' + (b ? '<small>' + esc(b) + '</small>' : '') + '</button>'; }).join('') + '</div>';
  if (r.but) h += '<p class="rbut">' + esc(r.but) + '</p>';
  const rows = (r.rows || []).filter((x) => !/^Item level \d+$/.test(x.text)).map((x) => {
    const m = x.text.match(/^(.*) \(equipped ([^()]*)\)( \[rune\])?$/), mk = TIER_MARK[x.tier] || ['', ''];
    return '<div class="rcmp t-' + esc(x.tier) + '"' + (mk[1] ? ' title="' + esc(mk[1]) + '"' : '') + '><i>' + mk[0] + '</i><b>' + esc(m ? m[1] + (m[3] || '') : x.text) + '</b><span>' + (m ? 'equipped ' + esc(m[2]) : '') + '</span></div>';
  }).join('');
  if (rows) h += '<div class="rrows">' + rows + '</div>';
  const info = (r.notes || []).slice();
  if (!r.hasEquipped && r.kind === 'item' && r.verdict !== 'na') info.push('No worn item saved for this slot');
  if (r.lines) info.push(...r.lines);
  (r.ringCmp || []).forEach((c) => info.push('Against ' + c.tag + ', ' + c.name + ': ' + c.count.key + ' key, ' + c.count.useful + ' useful' + (c.replace ? ' (the weaker ring, compared above)' : '')));
  if (info.length) h += '<ul class="rinfo">' + info.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul>';
  if (r.isWorn) h += '<div class="rwear1"><span class="rok">' + ic('ok', 26) + 'Saved as worn' + savedAs(r) + '</span>' + (r.wornSet ? setBtns(ev.name, r.setKind, 'rbtn', r.wornSet) : r.slot === 'ring' && r.wornRing ? '<button class="rbtn" data-act="equip" data-ring="' + (3 - r.wornRing) + '" data-name="' + esc(ev.name) + '">Move to Ring ' + (3 - r.wornRing) + '</button>' : '') + '</div>';
  else if (r.slot && r.verdict !== 'na') h += '<div class="rwear1">' + (r.slot === 'ring' ? ringBtns(ev.name, r.rings, 'rbtn main') : r.setKind ? setBtns(ev.name, r.setKind, 'rbtn main') : '<button class="rbtn main" data-act="equip">I\'m wearing this</button>') + '<span class="rdim">or press Ctrl+V</span></div>';
  let more = '';
  if (r.matched && r.matched.length) more += '<ul class="rinfo">' + r.matched.map((m) => '<li class="' + (m.ok ? 'ok' : 'no') + '">' + esc(shortMod(m.text)) + (m.must ? ' (must have)' : '') + '</li>').join('') + '</ul>';
  if (r.craft && r.craft.lines && r.craft.lines.length) more += '<h3>Craft</h3><ul class="rinfo">' + r.craft.lines.map((l) => '<li>' + esc(l) + '</li>').join('') + '</ul>';
  if (more) h += '<details class="rmoreinfo"' + (RS.details ? ' open' : '') + '><summary>Details</summary>' + more + '</details>';
  return h;
}
