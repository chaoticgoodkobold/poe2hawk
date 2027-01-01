'use strict';
// Shared table layout (Al's pick, Dec 29): the tab bar across the top, the shared middle column and the Bosses tab.
// Each player's side is strip.html with ?table=1 (see tblside.js). Spec: overlay-concepts/base-redesign/shared-table-spec.md v2.
const QS = new URLSearchParams(location.search);
const BAR = QS.get('bar') === '1';
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PC = ['#ffc15c', '#7fd0ff'], PINK = ['#241500', '#04202f'];
let M = null;
// The tab bar, middle and Bosses tab follow P1's look (assumption from the uniform looks spec)
const LOOKS5 = ['stone', 'vellum', 'frost', 'ember', 'vaal'];
const RETIRED = { classic: 'stone', glass: 'stone', glassw: 'ember', pixel: 'frost', moon: 'frost', comic: 'vellum', term: 'vaal' };
function lookCls() { let l = null; try { l = localStorage.getItem('look:0'); } catch (_) {} return ' L-' + (LOOKS5.includes(l) ? l : RETIRED[l] || 'stone'); }
function act(o) { window.overlay.act(Object.assign({ pid: 0 }, o)); }

// 1rem = 23px at 2560 wide (the middle is 960 of it), never under 19.7px so the smallest text stays 18px or more.
function sizeRoot() {
  const base = BAR ? 2560 : (M && M.tab === 'bosses' ? 2560 : 960);
  const z = (M && M.ui && M.ui.scale) || 1;
  const px = Math.max(19.7, 23 * innerWidth * z / base);
  document.documentElement.style.fontSize = px.toFixed(2) + 'px'; // zoom (text size) then scales it up
}
addEventListener('resize', () => { sizeRoot(); render(); });

const TABS = [['main', 'Board', 'home'], ['gear', 'Gear', 'helmet'], ['tree', 'Tree', 'tree'], ['ascend', 'Ascendancy', 'ascend'], ['gems', 'Gems', 'gem'], ['atlas', 'Atlas', 'atlas'], ['bosses', 'Bosses', 'boss'], ['quests', 'Quests', 'quest'], ['setup', 'Setup', 'cog']];
function renderBar() {
  document.body.className = 'tbl-mid tbl-bar' + lookCls();
  const cur = M.tab === 'board' || M.tab === 'route' ? 'main' : M.tab;
  $('mid').className = 'bar';
  $('mid').setAttribute('role', 'tablist');
  $('mid').innerHTML = TABS.map(([k, l, i]) => '<button role="tab" aria-selected="' + (cur === k) + '" class="' + (cur === k ? 'on' : '') + '" data-tab="' + k + '">' + ic(k === 'main' && M.main === 'route' ? 'map' : i, 30) + '<span>' + (k === 'main' ? (M.main === 'route' ? 'Route' : 'Board') : l) + '</span></button>').join('');
}

function sessionLine() {
  const parts = [];
  if (M.sessionStart) { const m = Math.max(0, Math.round((Date.now() - M.sessionStart) / 60000)); parts.push('Session ' + (m >= 60 ? Math.floor(m / 60) + 'h ' + (m % 60) + 'm' : m + 'm')); }
  parts.push(M.deaths ? M.deaths + (M.deaths === 1 ? ' death' : ' deaths') : 'no deaths');
  return parts.join(', ');
}

// The copied item: who should take it. Whoever gains more on their guide's stats wins; close when neither gains a guide stat the other doesn't.
function itemBlock() {
  const it = M.item; if (!it) return '';
  const P = M.players;
  const gain = (r) => r && (r.verdict === 'upgrade' || r.verdict === 'unique' || r.verdict === 'good') ? (r.verdict === 'unique' ? 999 : r.gain || 0) : null; // better than what's worn, a build unique, or a good fit with nothing saved
  const g = P.map((p, k) => gain(it.results[k]));
  const ok = g.map((x) => x != null);
  let ver = 'Neither of you needs this', cls = 'none', win = -1;
  if (ok.some(Boolean)) {
    win = ok[0] && ok[1] ? (g[0] >= g[1] ? 0 : 1) : ok[0] ? 0 : 1;
    const close = ok[0] && ok[1] && Math.abs(g[0] - g[1]) <= 5;
    ver = close ? 'Close: keep both options, ' + esc(P[win].name) + ' gains a bit more' : 'Give it to ' + esc(P[win].name);
    cls = 'p' + (win + 1);
  }
  const box = (k) => {
    const r = it.results[k] || {}; const p = P[k];
    const big = r.verdict === 'unique' ? 'Unique' : r.count ? '\u2605 ' + r.count.key : '\u2013';
    const sub = r.verdict === 'unique' ? 'their build uses it' : r.count ? (r.count.key === 1 ? 'key stat' : 'key stats') + (r.countEq ? ', ' + (r.vsRing ? 'Ring ' + r.vsRing : 'equipped') + ' has ' + r.countEq.key : ', nothing saved as worn') : 'not for this build';
    return '<div class="p' + (k + 1) + (k === win ? ' win' : '') + '"><b>' + esc(big) + '</b><span><span class="nm">' + esc(p.name) + '</span>' + esc(sub) + '</span></div>';
  };
  return '<section class="item" aria-label="Last copied item"><h1>' + esc(it.name) + '</h1><div class="ist">' + esc([it.base && it.base !== it.name ? it.base : '', it.ilvl ? 'level ' + it.ilvl : ''].filter(Boolean).join(', ')) + (it.mods.length ? '. ' + esc(it.mods.join(', ')) : '') + '</div>' +
    '<div class="ver ' + cls + '">' + ver + '</div>' + (win >= 0 && it.results[win].why ? '<div class="ist whyl">for ' + esc(it.results[win].why) + '</div>' : '') + '<div class="vs">' + P.map((_, k) => box(k)).join('') + '</div></section>';
}

// How you help each other: one arrow per synergy, in the giver's colour, from the Give and get data.
const SHORT = { 'Elemental Weakness': 'hits harder', Ignite: 'Harness the Elements +20%', Freeze: 'Minions take fewer hits' };
function helpBlock() {
  const Y = window.SYNERGY; const P = M.players; if (!Y || P.length < 2) return '';
  const S = P.map((p) => ({ gems: new Set(p.gems || []), taken: new Set(p.taken || []) }));
  const rows = [];
  for (const r of Y.rules) for (const [gi, ri] of [[0, 1], [1, 0]]) {
    if (!(r.giver(S[gi]) && r.receiver(S[ri]))) continue;
    let eff = r.effect || SHORT[r.name] || r.name;
    if (r.name === 'Elemental Weakness') eff = 'Ice Shot hits harder';
    rows.push({ gi, ri, name: r.name, icon: r.icon, eff });
  }
  if (!rows.length) return '';
  const icon = (k) => '<svg class="i" width="1.1rem" height="1.1rem" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">' + (Y.icons[k] || '') + '</svg>';
  const html = rows.map((x) => {
    const giv = '<span class="tag giv" data-g="' + x.gi + '">' + icon(x.icon) + esc(x.name) + '</span>';
    const rec = '<span class="tag rec" data-r="' + x.ri + '">' + esc(x.eff) + '</span>';
    // P1 on the left, P2 on the right; the arrow points at whoever receives
    return x.gi === 0 ? '<div class="ln" data-gi="0">' + giv + '<span class="bar"></span>' + rec + '</div>' : '<div class="ln back" data-gi="1">' + rec + '<span class="bar"></span>' + giv + '</div>';
  }).join('');
  return '<section class="sec help"><h2>How you help each other</h2>' + html + '</section>';
}

function doBlock() {
  const sh = M.players.map((p) => p.shared || {});
  const q = sh.find((x) => x.quest), a = sh.find((x) => x.atlas);
  if (!q && !a) return '';
  const row = (i, t, n) => '<div>' + ic(i, 32) + '<b>' + esc(t) + '</b><span class="note">' + esc(n || '') + '</span></div>';
  return '<section class="sec do"><h2>Do together</h2><div class="dg">' + (q ? row('quest', q.quest, q.questTag || 'quest') : '') + (a ? row('atlas', a.atlas, a.atlasCount) : '') + '</div></section>';
}

function renderBoard() {
  document.body.className = 'tbl-mid' + lookCls();
  $('mid').className = 'mid';
  $('mid').removeAttribute('role');
  $('mid').innerHTML = '<header class="zone">' + ic('map', 32) + '<span>' + esc(M.zone || 'No zone yet') + '</span><span class="sess">' + esc(sessionLine()) + '</span></header>' +
    itemBlock() + helpBlock() + '<div class="spacer"></div>' + doBlock();
  // colours from data attributes (no inline styles under this page's CSP)
  $('mid').querySelectorAll('.ln').forEach((ln) => {
    const gi = +ln.dataset.gi, ri = gi ? 0 : 1;
    ln.style.setProperty('--gc', PC[gi]); ln.style.setProperty('--gink', PINK[gi]); ln.style.setProperty('--rc', PC[ri]);
    const bar = ln.querySelector('.bar'); bar.style.background = 'linear-gradient(90deg,' + PC[gi === 0 ? 0 : 1] + ',' + PC[gi === 0 ? 1 : 0] + ')';
  });
  fitBoard();
}
// No scrolling: if the board is too tall (1920 wide, 150% text), drop the item's stat line, then the synergy rows past two.
function fitBoard() {
  const el = $('mid');
  const over = () => el.scrollHeight > el.clientHeight + 1;
  if (over()) { const s = el.querySelector('.item .ist'); if (s) s.remove(); }
  const lns = [...el.querySelectorAll('.ln')];
  while (over() && lns.length > 1) lns.pop().remove();
  if (over()) { const d = el.querySelector('.do .dg > div:last-child'); if (d) d.remove(); }
}

// ---------- Bosses tab: click only (Al: "make boss cards a separate tab only to click if needed") ----------
let bossPick = null; let bossList = false;
const EL = { fire: 'Fire', cold: 'Cold', lightning: 'Lightning', chaos: 'Chaos', physical: 'Physical' };
function bossNow() {
  const B = window.BOSSES || []; if (!B.length) return null;
  if (bossPick != null && B[bossPick]) return B[bossPick];
  const z = String(M.zone || '');
  const here = B.find((x) => x.zone.test(z)); if (here) return here;
  const lv = Math.min(...M.players.map((p) => p.level || 1));
  return B.find((x) => x.lvl >= lv - 1) || B[B.length - 1];
}
function renderBosses() {
  document.body.className = 'tbl-mid' + lookCls();
  $('mid').className = 'boss';
  $('mid').removeAttribute('role');
  const B = window.BOSSES || [], T = window.BOSS_TILES || { moves: [], dodges: {}, icons: {} };
  if (bossList) {
    $('mid').innerHTML = '<div class="top"><h1 class="serif">Pick a boss</h1><button class="btn back" data-boss="close">Back</button></div><div class="blist">' +
      B.map((b, k) => '<button class="btn" data-boss="' + k + '">' + esc(b.name) + ' <span class="sub">' + esc(b.act) + ', area ' + b.lvl + '</span></button>').join('') + '</div>';
    return;
  }
  const b = bossNow(); if (!b) { $('mid').innerHTML = '<p class="none">No boss data.</p>'; return; }
  const z = String(M.zone || ''); const here = b.zone.test(z);
  const tiles = T.moves.filter((m) => m.boss === b.name);
  const main = (String(b.res || '').match(/fire|cold|lightning|chaos/i) || [''])[0].toLowerCase();
  const bi = (k) => '<svg class="i" width="3.2rem" height="3.2rem" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' + (T.icons[k] || '') + '</svg>';
  const tileHtml = tiles.length ? '<div class="grid">' + tiles.slice(0, 6).map((m) => { const d = T.dodges[m.dodge] || { label: m.dodge, color: '#cfc9bb' }; return '<div class="t" data-c="' + esc(d.color) + '"><div class="d">' + bi(m.icon) + esc(d.label) + '</div><div class="x"><b>' + esc(m.attack) + '</b><span>' + esc(m.text) + '</span></div></div>'; }).join('') + '</div>'
    : '<p class="none">No dodge tiles for this boss yet. ' + esc(b.res || '') + '</p>';
  const res = main ? '<div class="res">' + M.players.map((p, k) => {
    const v = p.shared && p.shared.res ? p.shared.res[main] : null;
    return '<div data-k="' + k + '">' + ic(main === 'lightning' ? 'light' : main, 40) + (window.resOrb ? window.resOrb(main, v, 76) : '<b class="v">' + (v != null ? v + '%' : '?') + '</b>') + '<span><b>' + esc(p.name) + '</b>: ' + (v == null ? 'resist not known yet' : v >= 75 ? EL[main].toLowerCase() + ' capped' : (75 - v) + ' short of the ' + EL[main].toLowerCase() + ' cap') + '</span></div>';
  }).join('') + '</div>' : '';
  $('mid').innerHTML = '<div class="top"><h1 class="serif">' + esc(b.name) + '</h1><span class="sub">' + esc(b.act) + ', area ' + b.lvl + (here ? ' · you are in this area' : '') + '</span><span class="back pick">' +
    '<button class="btn" data-boss="list">Pick another boss</button>' + (bossPick != null ? '<button class="btn" data-boss="auto">Back to next boss</button>' : '') + '</span></div>' +
    '<p class="sub">' + esc(b.res || '') + '</p>' + tileHtml + res;
  $('mid').querySelectorAll('.t').forEach((t) => t.querySelector('.d').style.background = t.dataset.c);
  $('mid').querySelectorAll('.res > div').forEach((d) => d.style.setProperty('--c', PC[+d.dataset.k]));
}

function render() {
  if (!M) return;
  sizeRoot();
  if (BAR) return renderBar();
  if (M.tab === 'bosses') return renderBosses();
  renderBoard();
}

document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-tab]');
  if (t) { act({ type: 'tableTab', tab: t.dataset.tab }); return; }
  const b = e.target.closest('[data-boss]');
  if (b) {
    const v = b.dataset.boss;
    if (v === 'list') bossList = true; else if (v === 'close') bossList = false; else if (v === 'auto') bossPick = null; else { bossPick = +v; bossList = false; }
    render();
  }
});
window.overlay.onState((s) => { M = s; render(); });
setInterval(() => { if (M && !BAR && M.tab !== 'bosses') { const el = document.querySelector('.zone .sess'); if (el) el.textContent = sessionLine(); } }, 30000);
