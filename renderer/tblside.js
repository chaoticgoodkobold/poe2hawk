'use strict';
// Shared table layout, one player's side (Al's pick, Dec 29; spec v2 in overlay-concepts/base-redesign).
// This page is strip.html with ?table=1. Tabs: board (steps, close-up tree, skills, resists), route (Route map row),
// gear (character sheet), and tree / gems / atlas / quests / setup, which show today's dashboard sections.
// Uses strip.js globals: S, NOW, pid, esc, $, act, gi, gemPic, upgradePlan, shortMod, tv, TREE, routeView, fitTree,
// treeCanvas, drawTree, swapItems, localStorageSafe, renderNow, lastItem, SLOT_LABEL.
const TBLQ = QS.get('table') === '1';
const TB = { more: false, recent: {}, slot: null, pane: 'slot', fitDrop: 0 };
const SEC_OF = { tree: ['tree', 'passives', 'asc', 'attrs'], ascend: ['ascend'], atlas: ['atlas'], quests: ['synergy', 'quests', 'tips'], setup: [] };
const SLOT_WORD = { helmet: 'helmet', body: 'body armour', gloves: 'gloves', boots: 'boots', belt: 'belt', amulet: 'amulet', ring: 'ring', weapon: 'weapon', offhand: 'shield or focus', quiver: 'quiver', weapon2: 'second weapon', weapon3: 'third weapon', offhand2: 'shield or focus', offhand3: 'shield or focus', quiver2: 'quiver', quiver3: 'quiver' };
const SLOT_ICON = { helmet: 'helmet', body: 'body', gloves: 'gloves', boots: 'boots', belt: 'belt', amulet: 'amulet', ring: 'ring', weapon: 'weapon', offhand: 'offhand', quiver: 'quiver', weapon2: 'weapon', weapon3: 'weapon', offhand2: 'offhand', offhand3: 'offhand', quiver2: 'quiver', quiver3: 'quiver' };

if (TBLQ) {
  document.body.classList.add('tblmode');
  for (const id of ['tbl', 'tblRoute', 'tblGear', 'tblGems', 'tblMainPick']) { const d = document.createElement('div'); d.id = id; document.body.appendChild(d); }
  $('tblMainPick').innerHTML = '<span>Main view</span><button data-tblmain="board">Shared table</button><button data-tblmain="route">Route map</button>';
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tblopen],[data-tbldone],[data-tblundo],[data-tblslot],[data-tblmore],[data-tblmain],[data-tblpane]');
    if (!t) return;
    if (t.dataset.tblopen) { if (t.dataset.slot) TB.slot = t.dataset.slot; TB.pane = 'slot'; act({ type: 'tableTab', tab: t.dataset.tblopen }); }
    else if (t.dataset.tbldone) tblDone(t.dataset.tbldone);
    else if (t.dataset.tblundo) tblUndo(t.dataset.tblundo);
    else if (t.dataset.tblslot) { TB.slot = t.dataset.tblslot; TB.pane = 'slot'; renderTableSide(); }
    else if (t.dataset.tblpane) { TB.pane = t.dataset.tblpane; renderTableSide(); }
    else if (t.dataset.tblmore) { TB.more = !TB.more; renderTableSide(); }
    else if (t.dataset.tblmain) act({ type: 'tableMain', value: t.dataset.tblmain });
  });
  addEventListener('click', (e) => { if (S && e.target.closest('.nm > b')) charsOpen(false); }); // the name opens the characters
  addEventListener('resize', () => { if (S) renderTableSide(); });
}

// 1rem = 23px at 2560 wide (a side is 800 of it, a half 1280, a Route row 2560); never under 19.7px.
function tblRoot(base) {
  const z = (S.ui && S.ui.scale) || 1;
  const px = Math.max(19.7, 23 * innerWidth * z / base);
  document.documentElement.style.fontSize = px.toFixed(2) + 'px'; // zoom (text size) then scales it up
  return px;
}
const plainOf = (h) => String(h || '').replace(/<button[\s\S]*?<\/button>/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\u2192/g, 'to').replace(/\s+/g, ' ').trim();
const nowKey = (x) => x.label + '|' + x.html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); // same key the dashboard's tick uses
const cap = (s) => s ? s[0].toUpperCase() + s.slice(1) : s;

// ---------- the steps: one job per gear slot, action titles, shared rows moved to the middle ----------
function tblSteps() {
  const out = [];
  const G = S.gearCheck || [];
  const jobs = {};
  const job = (slot, rank, part, first) => {
    if (!slot) return; const j = jobs[slot] || (jobs[slot] = { slot, rank: 0, parts: [] });
    j.rank = Math.max(j.rank, rank); if (part && !j.parts.includes(part)) first ? j.parts.unshift(part) : j.parts.push(part);
  };
  const r = lastItem && lastItem.results ? lastItem.results[pid] : null;
  if (NOW.upgrade && r && r.slot) job(r.slot, 100, 'You copied ' + lastItem.name + (r.verdict === 'upgrade' ? ' (' + r.countText + ')' : ''), true);
  const RF = S.player.resFix;
  if (RF && RF.slot) job(RF.slot, RF.val < 30 ? 80 : 30, '+' + RF.add + '% ' + RF.el + ' resistance', true);
  const savedAny = G.some((g) => g.worn.length);
  const up = savedAny ? upgradePlan()[0] : null;
  if (up && up.score >= 15) {
    job(up.slot, 85, null);
    for (const w of up.want) { const el = (w.match(/^(fire|cold|lightning|chaos) res/i) || [])[1]; if (el && (jobs[up.slot].parts || []).some((x) => new RegExp(el, 'i').test(x))) continue; job(up.slot, 85, w.replace(/ res$/, ' resistance')); }
  }
  for (const j of Object.values(jobs)) {
    const g = G.find((x) => x.slot === j.slot);
    const empty = g && !g.worn.length;
    const plan = upgradePlan().find((p) => p.slot === j.slot);
    out.push({ key: 'gear|' + j.slot + '|' + j.parts.join(','), store: 'tbl', rank: j.rank, icon: SLOT_ICON[j.slot] || 'helmet', slot: j.slot,
      parts: j.parts, title: (empty ? 'Fill your ' : 'Replace your ') + (SLOT_WORD[j.slot] || j.slot), detail: j.parts.slice(0, 4).join(', ') || (plan ? cap(plan.why) : ''),
      btn: { kind: 'find', slot: j.slot }, open: 'gear', warn: RF && RF.slot === j.slot && RF.val < 30 });
  }
  const SKIP = new Set(['Gear', 'Upgrade', 'Resist', 'Zone', 'Quest', 'Atlas', 'Boss', 'Next stage']);
  for (const x of NOW.items || []) {
    if (!x.html || SKIP.has(x.label)) continue;
    const p = plainOf(x.html);
    const st = { key: nowKey(x), store: 'now', rank: x.rank, icon: 'arr', title: p, detail: '', btn: { kind: 'done' }, warn: x.cls === 'warn' };
    let m;
    if (x.label === 'Respec') { const n = (p.match(/\d+/) || ['?'])[0]; Object.assign(st, { icon: 'tree', title: 'Refund ' + n + ' passive point' + (n === '1' ? '' : 's'), detail: 'This stage no longer uses them. They show red on the tree.', btn: { kind: 'show', tab: 'tree' }, open: 'tree' }); }
    else if (x.label === 'Passive') Object.assign(st, { icon: 'tree', title: p.replace(/^Head toward/, 'Head for'), detail: 'Next points on the tree, in order.', btn: { kind: 'show', tab: 'tree' }, open: 'tree' });
    else if (x.label === 'Points') Object.assign(st, { icon: 'tree', title: 'Spend ' + p.replace(/ · seen.*$/, ''), detail: 'The tree shows where they go.', btn: { kind: 'show', tab: 'tree' }, open: 'tree' });
    else if (x.label === 'Tree sync') Object.assign(st, { icon: 'tree', title: 'Check your tree', detail: p, btn: { kind: 'show', tab: 'tree' }, open: 'tree' });
    else if (x.label === 'Gem' && (m = p.match(/^Cut (.+?) from an? (.+)$/))) Object.assign(st, { icon: 'gem', title: 'Cut ' + m[1], detail: 'From an ' + m[2] + '.', open: 'gems' });
    else if (x.label === 'Cut next' && (m = p.match(/^Cut (.+?) \(now (\d+)\)(?: · then (.+))?$/))) Object.assign(st, { icon: 'gem', title: 'Cut ' + m[1], detail: 'Now level ' + m[2] + (m[3] ? '. Then ' + m[3] + '.' : '.'), open: 'gems' });
    else if (x.label === 'Gems') Object.assign(st, { icon: 'gem', title: 'Scan your skills window', detail: 'Open it in game and press Ctrl+Shift+C, so gem levels stay current.', open: 'gems' });
    else if (x.label === 'Gem levels') Object.assign(st, { icon: 'gem', title: 'Scan your skills window', detail: 'So the overlay knows your gem levels.', open: 'gems' });
    else if (x.label === 'Flask') { const [a, ...rest] = p.split(/\. |: /); Object.assign(st, { icon: 'flask', title: a.replace(/\.$/, ''), detail: rest.join('. ') }); }
    else if (x.label === 'Attributes' && (m = p.match(/^Short on (\w+) (\d+)\/(\d+)(.*)$/i))) Object.assign(st, { icon: 'up', title: 'Raise ' + ({ STR: 'Strength', DEX: 'Dexterity', INT: 'Intelligence' }[m[1].toUpperCase()] || m[1]), detail: m[2] + ' of ' + m[3] + m[4].replace(/,? ?(STR|DEX|INT) .*$/i, '') + '. Take attribute nodes or gear with it.', btn: { kind: 'show', tab: 'tree' }, open: 'tree' });
    else if (x.label === 'Build end') Object.assign(st, { icon: 'swap', title: 'Pick your next build', detail: p.replace(/^You.ve reached the end of /, 'End of '), btn: { kind: 'show', tab: 'setup' } });
    else if (x.label === 'Setup') Object.assign(st, { icon: 'helmet', title: 'Save what you wear', detail: 'Copy each worn item in game, so upgrade advice is accurate.', btn: { kind: 'html', html: CAPTURE_BTN.replace('mini capbtn', 'go') } });
    else if (x.label === 'Character') { const so = S.player.switchOffer || {}; Object.assign(st, { icon: 'swap', title: 'Switch to ' + (so.name || 'this character') + '?', detail: p.replace(/ Switch to .*$|Pick a build.*$/, ''), btn: { kind: 'html', html: '<button class="go" data-act="switchChar" data-accept="1"' + (so.newChar ? ' data-cls="' + esc(so.cls) + '"' : '') + '>' + (so.newChar ? 'Pick' : 'Switch') + '</button>' } }); }
    else { const k = p.search(/[.:] /); if (k > 8 && k < 70) { st.title = p.slice(0, k); st.detail = p.slice(k + 2); } }
    if (st.title.length > 80) { st.detail = st.title.slice(60) + (st.detail ? '. ' + st.detail : ''); st.title = st.title.slice(0, 60).replace(/\s+\S*$/, ''); }
    out.push(st);
  }
  const DONE = new Set(JSON.parse(doneList('tbldone') || '[]'));
  let list = out.filter((s) => !(s.store === 'tbl' && DONE.has(s.key)));
  // ticked a few seconds ago: shown struck through with Undo
  const now = Date.now();
  for (const [k, v] of Object.entries(TB.recent)) { if (now - v.at > 5000) { delete TB.recent[k]; continue; } if (!list.some((s) => s.key === k)) list.push(Object.assign({}, v.step, { struck: true })); }
  list.sort((a, b) => b.rank - a.rank);
  return list;
}
function tblDone(key) {
  const st = tblSteps().find((s) => s.key === key); if (!st) return;
  const list = st.store === 'tbl' ? 'tbldone' : 'nowdone', store = doneKey(list); // kept per character, like the dashboard's ticks
  const L = JSON.parse(doneList(list) || '[]'); if (!L.includes(key)) L.push(key); localStorageSafe(store, JSON.stringify(L.slice(-80)));
  TB.recent[key] = { step: st, at: Date.now(), store };
  setTimeout(() => { if (S) renderTableSide(); }, 5100);
  if (st.store === 'now') renderNow(); else renderTableSide();
}
function tblUndo(key) {
  const r = TB.recent[key]; if (!r) return;
  const L = JSON.parse(localStorageSafe(r.store) || '[]').filter((k) => k !== key); localStorageSafe(r.store, JSON.stringify(L));
  delete TB.recent[key];
  renderNow(); renderTableSide();
}
function stepHtml(s, first) {
  const b = s.struck ? '<button class="go" data-tblundo="' + esc(s.key) + '">Undo</button>'
    : s.btn.kind === 'find' ? '<button class="go" data-act="trade" data-slot="' + esc(s.btn.slot) + '">Find</button>'
      : s.btn.kind === 'show' ? '<button class="go" data-tblopen="' + esc(s.btn.tab) + '">Show</button>'
        : s.btn.kind === 'html' ? s.btn.html
          : '<button class="go" data-tbldone="' + esc(s.key) + '">Done</button>';
  const txt = '<h3>' + esc(s.title) + '</h3>' + (s.detail ? '<p>' + esc(s.detail) + '</p>' : '');
  return '<div class="s' + (first ? ' first' : '') + (s.warn ? ' warn' : '') + (s.struck ? ' struck' : '') + '">' + ic(s.icon, first ? 46 : 40) +
    (s.open ? '<button class="tx" data-tblopen="' + esc(s.open) + '"' + (s.slot ? ' data-slot="' + esc(s.slot) + '"' : '') + ' title="Open the ' + esc(s.open) + ' tab">' + txt + '</button>' : '<div class="tx">' + txt + '</div>') + b + '</div>';
}
function stepsBlock(max) {
  const all = tblSteps();
  const shown = TB.more ? all : all.slice(0, max);
  const extra = all.length - shown.length;
  return '<div class="stw"><div class="st">' + (shown.map((s, i) => stepHtml(s, i === 0)).join('') || '<div class="s first"><span></span><div class="tx"><h3>Nothing pressing right now</h3></div><span></span></div>') + '</div>' +
    (extra > 0 || TB.more ? '<button class="more" data-tblmore="1">' + (TB.more ? 'Show fewer' : extra + ' more') + '</button>' : '') + '</div>';
}

// a support socket: the gem's picture, solid green ring and tick when filled, dashed and faded when not; click marks it
function sockHtml(g, sup) {
  const on = !!(S.player.gemSlots || {})[g + '|' + sup];
  return '<button class="gsk ' + (on ? 'f' : 'e') + '" data-act="gemSlot" data-key="' + esc(g + '|' + sup) + '" title="' + esc(sup) + (on ? ' (socketed)' : ' (click when socketed)') + '" aria-label="' + esc(sup) + (on ? ', socketed' : ', not socketed') + '">' + gemPic(sup, true) + (on ? '<span class="tick">\u2713</span>' : '') + '</button>';
}
// board: up to six skills in two columns, each with its support sockets (Al, Dec 29: gems with graphics + supports)
function skillsBlock(max) {
  const ph = S.build.phases[S.phaseIdx] || S.build.phases[0];
  const rows = (ph.gems || []).filter(([, sups]) => (sups || []).length).slice(0, max || 6).map(([g, sups]) =>
    '<div class="g"><span class="gi">' + gemPic(g, false) + '</span><b>' + esc(g.replace('Spectre: ', '')) + '</b><span class="sup">' + (sups || []).map((x) => sockHtml(g, x)).join('') + '</span></div>').join('');
  return rows ? '<div class="gm">' + rows + '</div>' : '';
}
// resist orbs, the same graphic in every look; size in rem (1rem = 23px at 2560 wide)
function resBlock(rem) {
  const px = parseFloat(document.documentElement.style.fontSize) || 23;
  return window.resOrbs ? window.resOrbs(NOW.resVals || {}, Math.round(px * (rem || 5.2))) : '';
}
const lookCls = () => ' L-' + (document.body.dataset.look || 'stone');
function sizeBars(root) { root.querySelectorAll('u[data-w]').forEach((u) => { u.style.width = u.dataset.w + '%'; }); }

function tblTree(id) {
  const c = $(id); if (!c || !TREE || !tv.guide || !tv.guide.size) return false;
  const { w, h } = treeCanvas(id); if (!w || !h) return false;
  const keep = { cx: tv.cx, cy: tv.cy, scale: tv.scale };
  ROUTE_FS = Math.min(1.7, Math.max(1, parseFloat(document.documentElement.style.fontSize) / 14));
  // board tree: framed once per stage and size; after that the zoom holds and it only slides when the next point is off screen
  const rail = RAILQ === 'side';
  const vk = id + ':' + S.phaseIdx + ':' + w + 'x' + h + (rail ? ':' + (tv.routeNow || treeRoute()).list.map((o) => o.n).join() : '');
  TB.views = TB.views || {};
  let V = TB.views[vk];
  if (!V) { const RV = rail ? railTreeView(w, h) : routeView(w, h); if (RV) V = { cx: RV.cx, cy: RV.cy, scale: RV.scale }; else { fitTree(id); V = { cx: tv.cx, cy: tv.cy, scale: tv.scale }; } TB.views[vk] = V; }
  tv.cx = V.cx; tv.cy = V.cy; tv.scale = V.scale;
  const nx = nextNodes().map((n) => TREE.nodes[n]).filter(Boolean);
  if (!rail && nx.length && nx.some((p) => { const [x, y] = toScreen(p[0], p[1], w, h); return x < 40 || y < 40 || x > w - 40 || y > h - 40; })) {
    V.cx = tv.cx = nx.reduce((a, p) => a + p[0], 0) / nx.length; V.cy = tv.cy = nx.reduce((a, p) => a + p[1], 0) / nx.length;
  }
  drawTree(id);
  Object.assign(tv, keep); ROUTE_FS = 1;
  return true;
}

// ---------- board ----------
function renderBoard() {
  const el = $('tbl');
  tblRoot(800);
  const narrow = innerWidth < 700;
  el.className = 'p' + (pid + 1) + (narrow ? ' narrow' : '') + lookCls();
  const name = S.player.charName || 'P' + (pid + 1);
  el.innerHTML = '<div class="nm"><b>' + esc(name) + '</b><span>' + esc(S.build.ascendancy || S.build.className) + '</span><span class="lvl">Level ' + (S.player.level || 1) + '</span></div>' +
    stepsBlock(3) +
    '<div class="tr"><canvas id="tblTree"></canvas><p>Next points on the tree</p></div>' + (narrow ? '' : skillsBlock(6)) + resBlock(5.2);
  sizeBars(el);
  // no scrolling: drop the skills row, then steps, until it fits; the tree takes what is left
  const fits = () => el.scrollHeight <= el.clientHeight + 1 && el.querySelector('.tr').clientHeight >= Math.max(160, 200 * innerWidth / 800);
  // drop the last row of gems first (two per row), then a step; never the orbs
  let gq = [...el.querySelectorAll('.gm > .g')]; while (!fits() && gq.length) { gq.pop().remove(); if (gq.length % 2) gq.pop().remove(); }
  if (!el.querySelector('.gm > .g')) { const gm = el.querySelector('.gm'); if (gm) gm.remove(); }
  while (!fits() && el.querySelectorAll('.st > .s').length > 2 && !TB.more) { const all = el.querySelectorAll('.st > .s'); all[all.length - 1].remove(); }
  if (!tblTree('tblTree')) { const tr = el.querySelector('.tr'); if (tr) tr.insertAdjacentHTML('beforeend', '<span class="none">No tree for this stage.</span>'); }
}

// ---------- Route map: one row per player on a shared level scale ----------
function renderRoute() {
  const el = $('tblRoute');
  tblRoot(2560);
  el.className = 'p' + (pid + 1) + lookCls();
  const b = S.build, lv = S.player.level || 1;
  const sc = (S.table && S.table.scale) || { lo: Math.max(1, lv - 3), hi: lv + 12 };
  const name = S.player.charName || 'P' + (pid + 1);
  const cur = b.phases[S.phaseIdx], nx = b.phases[S.phaseIdx + 1];
  // markers
  const stages = b.phases.map((ph, i) => ({ lv: ph.min, label: ph.name, i })).filter((m) => m.lv > sc.lo && m.lv <= sc.hi);
  const gemSteps = [];
  const seen = new Set();
  for (const ph of b.phases) for (const [g] of ph.gems || []) { if (seen.has(g)) continue; seen.add(g); const u = (b.gemInfo || {})[g]; if (u && u.level > sc.lo && u.level <= sc.hi) gemSteps.push({ lv: u.level, label: g.replace('Spectre: ', '') }); }
  gemSteps.sort((x, y) => x.lv - y.lv);
  const pos = (v) => ((v - sc.lo) / (sc.hi - sc.lo) * 100).toFixed(2);
  const line = '<div class="rl"><div class="rlbar"></div><div class="rldone" data-w="' + pos(lv) + '"></div>' +
    stages.map((m) => '<div class="rst" data-x="' + pos(m.lv) + '"><span>' + esc(m.label) + ' <em>Lv ' + m.lv + '</em></span><i></i></div>').join('') +
    gemSteps.map((m) => '<div class="rgm" data-x="' + pos(m.lv) + '"><i></i><span>' + esc(m.label) + ' ' + m.lv + '</span></div>').join('') +
    '<div class="rnow" data-x="' + pos(lv) + '"><b>' + lv + '</b></div></div>';
  // third column: get ready for the next stage, or the remaining points on the last stage
  let ready;
  if (nx) {
    const items = swapItems(b, cur, nx); const T = S.player.swapTicks || {}; const pre = (b.id || b.label) + '|' + nx.name + '|';
    ready = '<h4>Get ready for ' + esc(nx.name) + '</h4><div class="rdy">' + items.map((it) => { const on = it.have || !!T[pre + it.k]; return '<button class="rrow' + (on ? ' on' : '') + '" data-act="swapTick" data-key="' + esc(pre + it.k) + '"><span class="scb">' + (on ? '\u2713' : '') + '</span><span>' + it.txt + '</span></button>'; }).join('') + '</div>';
  } else {
    const left = Math.max(0, (tv.stageSize || 0) - (tv.stageTaken || 0));
    ready = '<h4>Last stage</h4><p class="rleft"><b>' + left + '</b> passive point' + (left === 1 ? '' : 's') + ' of this stage still to take.</p>';
  }
  el.innerHTML = '<div class="rhd"><div class="nm"><b>' + esc(name) + '</b><span>' + esc(b.ascendancy || b.className) + '</span><span class="lvl">Level ' + lv + '</span></div>' + resBlock(2.9) + '</div>' + line +
    '<div class="rcols"><div class="rc"><h4>Do now</h4>' + stepsBlock(4) + '</div><div class="rc tr"><canvas id="tblTreeR"></canvas><p>Next points on the tree</p></div><div class="rc">' + ready + '</div><div class="rc"><h4>Skills</h4>' + skillsBlock(4) + '</div></div>';
  sizeBars(el);
  el.querySelectorAll('[data-x]').forEach((d) => { d.style.left = d.dataset.x + '%'; });
  const dn = el.querySelector('.rldone'); if (dn) dn.style.width = dn.dataset.w + '%';
  // labels must not collide: drop gem step labels first
  const boxes = []; const hit = (r) => boxes.some((q) => r.left < q.right + 6 && r.right > q.left - 6);
  el.querySelectorAll('.rst span').forEach((s) => boxes.push(s.getBoundingClientRect()));
  el.querySelectorAll('.rgm').forEach((g) => { const s = g.querySelector('span'); const r = s.getBoundingClientRect(); if (hit(r)) g.classList.add('nolabel'); else boxes.push(r); });
  // cut the get-ready list to what fits
  const rdy = el.querySelector('.rdy');
  if (rdy && rdy.scrollHeight > rdy.clientHeight + 1) {
    const rows = [...rdy.children]; let cut = 0;
    rdy.insertAdjacentHTML('beforeend', '<button class="rrow more" data-tblopen="gems"></button>'); const mb = rdy.lastChild;
    while (rdy.scrollHeight > rdy.clientHeight + 1 && rows.length > 1) { rows.pop().remove(); cut++; }
    mb.textContent = cut + ' more in the Gems tab';
  }
  // Do now: drop steps from the bottom until the column fits
  const dnc = el.querySelector('.rc');
  if (dnc) { let ss = [...dnc.querySelectorAll('.st > .s')]; while (dnc.scrollHeight > dnc.clientHeight + 1 && ss.length > 1) { ss.pop().remove(); } }
  tblTree('tblTreeR');
}

// ---------- Gear tab: the character sheet ----------
function gearStatus(g) {
  if (!g || !g.worn.length) return { w: 'Empty', k: 'empty', i: 'no' };
  if (g.keep) return { w: 'Good', k: 'good', i: 'ok' }; // a unique this build uses
  if (!g.target || g.pct == null) return { w: 'No target', k: 'none', i: 'notes' };
  if (g.pct < 30) return { w: 'Replace', k: 'rep', i: 'warn' };
  if (g.pct < 60) return { w: 'Improve', k: 'imp', i: 'up' };
  return { w: 'Good', k: 'good', i: 'ok' };
}
function renderGear() {
  const el = $('tblGear');
  tblRoot(1280);
  el.className = 'p' + (pid + 1) + lookCls();
  const G = S.gearCheck || [];
  const ph = S.build.phases[S.phaseIdx] || S.build.phases[0];
  const plan = (G.some((g) => g.worn.length) ? upgradePlan() : []);
  if (!TB.slot || !G.some((g) => g.slot === TB.slot)) { const top = tblSteps().find((s) => s.slot); TB.slot = top ? top.slot : (plan[0] ? plan[0].slot : 'weapon'); }
  const AREAS = { weapon: 'wep', helmet: 'helm', offhand: 'off', quiver: 'off', amulet: 'amu', body: 'body', ring: 'ring', gloves: 'glov', belt: 'belt', boots: 'boot' };
  const slots = G.filter((g) => AREAS[g.slot]);
  if (!slots.some((g) => g.slot === 'offhand' || g.slot === 'quiver')) slots.push({ slot: 'offhand', label: 'Off-hand', worn: [], target: false, want: [] });
  const sheet = slots.map((g) => { const st = gearStatus(g); return '<button class="gs ' + st.k + (TB.slot === g.slot && TB.pane === 'slot' ? ' sel' : '') + '" data-a="' + AREAS[g.slot] + '" data-tblslot="' + esc(g.slot) + '">' + ic(SLOT_ICON[g.slot] || 'helmet', 40) + '<b>' + esc(SLOT_LABEL[g.slot] || g.label) + '</b><span class="gw">' + ic(st.i, 20) + st.w + (g.pct != null && g.worn.length && g.target ? ' · ' + g.pct + '%' : '') + '</span></button>'; }).join('');
  const extraBtns = (ph.companion ? '<button class="gx' + (TB.pane === 'squire' ? ' sel' : '') + '" data-tblpane="squire">Squire gear</button>' : '') + ((S.build.uniques || []).length ? '<button class="gx' + (TB.pane === 'uniques' ? ' sel' : '') + '" data-tblpane="uniques">Uniques</button>' : '');
  // detail pane
  let det;
  if (TB.pane === 'squire' && ph.companion) {
    det = '<h3>Squire gear</h3><p class="why">Your companion wears these at this stage.</p><ul class="want">' + Object.entries(ph.companion).map(([s, it]) => '<li>' + ic(SLOT_ICON[s] || 'helmet', 24) + '<span><b>' + esc(SLOT_LABEL[s] || s) + ':</b> ' + (it.unique ? '<button class="lnk" data-act="tradeUnique" data-name="' + esc(it.name) + '">' + esc(it.name) + '</button>' : esc(it.name)) + (it.mods && it.mods.length ? '. ' + esc(it.mods.slice(0, 3).map(shortMod).join(', ')) : '') + '</span></li>').join('') + '</ul>';
  } else if (TB.pane === 'uniques') {
    det = '<h3>Uniques for this build</h3><ul class="want">' + (S.build.uniques || []).slice(0, 12).map((n) => '<li>' + ic('gem', 24) + '<button class="lnk" data-act="tradeUnique" data-name="' + esc(n) + '">' + esc(n) + '</button></li>').join('') + '</ul>';
  } else {
    const g = G.find((x) => x.slot === TB.slot) || { slot: TB.slot, worn: [], want: [], missing: [] };
    const st = gearStatus(g); const pl = plan.find((p) => p.slot === g.slot);
    const miss = new Set((g.missing || []).map((m) => m.replace(/^!/, '')));
    const wornNames = new Set((g.items || []).map((x) => x.name));
    const wants = (g.want || []).map((t) => {
      if (t.startsWith('U:')) { const n = t.slice(2); const ok = wornNames.has(n); return '<li class="' + (ok ? 'ok' : 'no') + '">' + ic(ok ? 'ok' : 'no', 24) + '<span>Unique: ' + esc(n) + '</span></li>'; }
      const tx = t.replace(/^!/, ''); const ok = g.worn.length && !miss.has(tx);
      return '<li class="' + (ok ? 'ok' : 'no') + '">' + ic(ok ? 'ok' : 'no', 24) + '<span>' + esc(shortMod(tx)) + (t.startsWith('!') ? ' <em>must have</em>' : '') + '</span></li>';
    }).join('');
    const r = lastItem && lastItem.results ? lastItem.results[pid] : null;
    const canEquip = r && (r.slot === g.slot || (r.slot === 'weapon2' && g.slot === 'weapon')) && r.verdict !== 'na' && !r.isWorn;
    det = '<h3>' + esc(SLOT_LABEL[g.slot] || g.slot) + ' <span class="gw ' + st.k + '">' + ic(st.i, 20) + st.w + '</span></h3>' +
      '<p class="cur">' + (g.slot === 'ring' && (S.player.rings || []).some(Boolean) ? S.player.rings.map((x, k) => 'Ring ' + (k + 1) + ': ' + (x ? esc(x.name) + (x.base && x.base !== x.name ? ' <span>(' + esc(x.base) + ')</span>' : '') : 'empty')).join('<br>') : g.items && g.items.length ? g.items.map((x) => esc(x.name) + (x.base && x.base !== x.name ? ' <span>(' + esc(x.base) + ')</span>' : '')).join(' and ') : 'Nothing saved as worn.') + '</p>' +
      (pl ? '<p class="why">' + esc(cap(pl.why)) + (pl.want.length ? '. Look for ' + esc(pl.want.join(', ')) + '.' : '.') + '</p>' : '') +
      (wants ? '<ul class="want">' + wants + '</ul>' : '<p class="why">The guide has no target for this slot.</p>') +
      '<div class="gbtn"><button class="go first" data-act="trade" data-slot="' + esc(g.slot) + '">Find</button>' + (canEquip && g.slot === 'ring' ? ringBtns(lastItem.name, r.rings, 'go') : canEquip && r.setKind ? setBtns(lastItem.name, r.setKind, 'go') : canEquip ? '<button class="go" data-act="equip">I have it on</button>' : '') + '</div>';
  }
  const after = plan.filter((p) => p.slot !== TB.slot && p.score >= 10).slice(0, 3).map((p) => '<li>' + ic(SLOT_ICON[p.slot] || 'helmet', 24) + '<span><b>' + esc(cap(SLOT_WORD[p.slot] || p.slot)) + ':</b> ' + esc(p.why) + '</span></li>').join('') +
    (NOW.flask ? '<li>' + ic('flask', 24) + '<span>' + esc(plainOf(NOW.flask)) + '</span></li>' : '');
  let bottom = '';
  if (lastItem && lastItem.results && Date.now() - lastItem.at < 15 * 60 * 1000 && !/Gem/i.test(lastItem.itemClass || '')) {
    const R = lastItem.results; const mine = R[pid] || {};
    const pct = (x) => x && x.verdict === 'upgrade' ? x.gain || 0 : x && x.verdict === 'unique' ? 999 : null;
    const me = pct(mine), them = R.length > 1 ? pct(R[pid ? 0 : 1]) : null;
    const who = me == null && them == null ? 'Neither of you needs it.' : them == null || (me != null && me >= them) ? 'You gain more.' : (S.partner ? S.partner.name : 'Your partner') + ' gains more.';
    bottom = '<div class="gbot">' + ic('arr', 26) + '<span><b>' + esc(lastItem.name) + '</b> ' + (mine.verdict === 'unique' ? 'is a build unique for you' : mine.countText ? 'has ' + mine.countText : 'is not for your build') + '. ' + esc(who) + '</span></div>';
  }
  el.innerHTML = '<div class="nm"><b>' + esc(S.player.charName || 'P' + (pid + 1)) + '</b><span>' + esc(S.build.ascendancy || S.build.className) + '</span><span class="lvl">Level ' + (S.player.level || 1) + '</span></div>' +
    '<div class="gmain"><div class="gl"><div class="sheet">' + sheet + '</div>' + (extraBtns ? '<div class="gxs">' + extraBtns + '</div>' : '') + '</div><div class="gd">' + det + '<div class="gres">' + resBlock(3.6) + '</div>' + (after ? '<h4>After that</h4><ul class="after">' + after + '</ul>' : '') + '</div></div>' + bottom;
  sizeBars(el);
  // no scrolling: drop "After that" rows, then wanted stats past four
  const gd = el.querySelector('.gd');
  const over = () => el.scrollHeight > el.clientHeight + 1 || gd.scrollHeight > gd.clientHeight + 1;
  let li = [...el.querySelectorAll('.after li')]; while (over() && li.length) li.pop().remove();
  if (over()) { const h = el.querySelector('.gd h4'); if (h && !el.querySelector('.after li')) { h.remove(); const a = el.querySelector('.after'); if (a) a.remove(); } }
  li = [...el.querySelectorAll('.want li')]; while (over() && li.length > 3) li.pop().remove();
}

// ---------- Gems tab: every skill with its supports as pictures and names (Al, Dec 29) ----------
function renderGemsTab() {
  const el = $('tblGems');
  tblRoot(1280);
  el.className = 'p' + (pid + 1) + lookCls();
  const ph = S.build.phases[S.phaseIdx] || S.build.phases[0];
  const slots = S.player.gemSlots || {};
  const gems = ph.gems || [];
  const tot = gems.reduce((a, [, s]) => a + (s || []).length, 0), fil = gems.reduce((a, [g, s]) => a + (s || []).filter((x) => slots[g + '|' + x]).length, 0);
  const rows = gems.map(([g, sups]) => {
    sups = sups || []; const n = sups.filter((x) => slots[g + '|' + x]).length;
    return '<div class="gr"><span class="gi">' + gemPic(g, false) + '</span><div><b>' + esc(g.replace('Spectre: ', '')) + '</b><span>' + (sups.length ? n + ' of ' + sups.length : 'no supports') + '</span></div><div class="cs' + (sups.length > 4 ? ' five' : '') + '">' +
      sups.map((x) => '<div class="c1">' + sockHtml(g, x) + '<span>' + esc(x) + '</span></div>').join('') + '</div></div>';
  }).join('');
  // rotation and Spirit notes as text, one piece per line of the Skills panel (it is hidden here, so read its HTML)
  const raw = (($('rotation') || {}).innerHTML || '').replace(/<(\/?)(div|p|br|li|summary|details|h\d)[^>]*>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&#39;/g, "'");
  let notes = raw.split(/\n+/).map((x) => x.replace(/\s+/g, ' ').trim()).filter((x) => x && !/^(Full rotation|What uses Spirit|Why this order)/i.test(x)).join(' \u00b7 ');
  if (notes.length > 330) notes = notes.slice(0, 330).replace(/\s\S*$/, '') + ' \u2026 (full notes in the old dashboard)';
  el.innerHTML = '<div class="nm"><b>' + esc(S.player.charName || 'P' + (pid + 1)) + '</b><span>' + fil + ' of ' + tot + ' support sockets filled</span><span class="lvl">Level ' + (S.player.level || 1) + '</span></div>' +
    '<div class="rows">' + rows + '</div>' + (notes ? '<div class="notes">' + esc(notes) + '</div>' : '');
}

// ---------- which tab ----------
let tblSharedLast = '';
function tblReportShared() {
  const qh = NOW.quest || '', q = plainOf(qh), at = plainOf(NOW.atlas || '');
  const bold = (qh.match(/<b>([\s\S]*?)<\/b>/) || [])[1];
  const area = bold ? plainOf(bold) : q.replace(/^(Next|Here|Endgame): /, '');
  const rest = bold ? plainOf(qh.slice(qh.indexOf('</b>') + 4)) : '';
  const o = { quest: (/^Endgame/.test(q) ? '' : /^Here/.test(q) ? 'Here: ' : 'Go to ') + area, questTag: rest.length > 48 ? rest.slice(0, 48).replace(/\s+\S*$/, '') : rest,
    atlas: at.replace(/^Atlas tree: take /, 'Atlas: take ').replace(/ \(.*\)$/, ''), atlasCount: (($('atlasCount') || {}).textContent || '').replace(/^\W+/, ''), res: NOW.resVals || null };
  const j = JSON.stringify(o); if (j === tblSharedLast) return; tblSharedLast = j;
  act(Object.assign({ type: 'tableShared' }, o));
}
function renderTableSide() {
  if (RAILQ) { if (S && typeof renderRailView === 'function') renderRailView(); return; }
  if (!TBLQ || !S || !S.table) return;
  tblReportShared();
  const tab = S.table.tab || 'board';
  document.body.dataset.ttab = tab;
  const secTab = SEC_OF[tab] != null;
  document.body.classList.toggle('tblsec', secTab);
  if (secTab) {
    document.documentElement.style.fontSize = '';
    document.querySelectorAll('#tblMainPick [data-tblmain]').forEach((b) => b.classList.toggle('on', b.dataset.tblmain === S.table.main));
    const keep = new Set(SEC_OF[tab]);
    document.querySelectorAll('section[data-sec]').forEach((s) => s.classList.toggle('tblshow', keep.has(s.dataset.sec)));
    return;
  }
  try {
    if (tab === 'board') renderBoard();
    else if (tab === 'route') renderRoute();
    else if (tab === 'gear') renderGear();
    else if (tab === 'gems') renderGemsTab();
  } catch (e) { console.error('table side', e); }
}
