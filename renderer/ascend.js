'use strict';
// Ascendancy tab (Al, Dec 31): the whole ascendancy with real node positions, the build's picks lit and numbered, the
// rest dimmed, and a list beside it. Ticks belong to the character on this panel; the next pick to take glows.
// Data: data/ascend.js (window.ASCEND), order: data/ascplan.js (window.ASCPLAN). Uses strip.js globals: S, $, esc, act.
function ascTicked() {
  const t = new Set(S.player.ascTaken || []);
  for (const k of Object.keys(S.player.ticks || {})) if (k.startsWith('a:')) t.add(k.slice(2));
  return t;
}
function ascWrap(s) { // node names on up to two lines
  if (s.length <= 13) return [s];
  const mid = s.length / 2; let at = -1;
  for (let i = 0; i < s.length; i++) if (s[i] === ' ' && (at < 0 || Math.abs(i - mid) < Math.abs(at - mid))) at = i;
  return at < 0 ? [s] : [s.slice(0, at), s.slice(at + 1)];
}
function ascPicture(p, done, next) {
  const T = p.tree, N = T.nodes, step = {}, free = new Set(p.frees.map((f) => f.id));
  p.steps.forEach((s, k) => { step[s.id] = { s, k }; });
  const doneIds = new Set([+T.start]); p.steps.forEach((s) => { if (done.has(s.name)) s.take.forEach((i) => doneIds.add(i)); });
  const lit = (i) => +i === T.start || p.lit.has(+i);
  const path = (l) => {
    const a = N[l[0]], b = N[l[1]];
    if (l.length === 2) return 'M' + a[0] + ' ' + a[1] + 'L' + b[0] + ' ' + b[1];
    const sweep = l.length === 5 ? ((a[0] - l[3]) * (b[1] - l[4]) - (a[1] - l[4]) * (b[0] - l[3]) > 0 ? 1 : 0) : l[3] > 0 ? 1 : 0;
    return 'M' + a[0] + ' ' + a[1] + 'A' + l[2] + ' ' + l[2] + ' 0 0 ' + sweep + ' ' + b[0] + ' ' + b[1];
  };
  let dimL = '', litL = '', dimN = '', litN = ''; const labs = []; // names go on top of everything
  for (const l of T.links) {
    if (lit(l[0]) && lit(l[1])) litL += '<path d="' + path(l) + '" class="asl on' + (doneIds.has(l[0]) && doneIds.has(l[1]) ? ' done' : '') + '"/>';
    else dimL += '<path d="' + path(l) + '" class="asl"/>';
  }
  const spots = {}; // some nodes share a spot (one shows at a time in game): draw one, name them all on hover
  for (const id in N) { const n = N[id], k = Math.round(n[0] / 12) + ',' + Math.round(n[1] / 12); (spots[k] = spots[k] || []).push(+id); }
  for (const ids of Object.values(spots)) {
    const id = ids.find((i) => lit(i)) || ids[0], n = N[id], [x, y, kind] = n, st = step[id], on = lit(id);
    const tip = ids.map((i) => N[i][3] + (N[i][4].length ? '\n' + N[i][4].join('\n') : '') + (N[i][5] ? '\nChoose one: ' + N[i][5].map((o) => o[1]).join(', ') : '')).join('\n\n');
    const wrap = (cls, h) => '<g class="asn ' + cls + '"' + (st ? ' data-ascn="' + esc(st.s.name) + '"' : '') + '><title>' + esc(tip) + '</title>' + h + '</g>';
    if (kind === 2) { litN += wrap('start', '<circle cx="' + x + '" cy="' + y + '" r="34"/>'); continue; }
    if (kind === 0 || kind === 3) { const h = '<circle cx="' + x + '" cy="' + y + '" r="' + (on ? 34 : 26) + '"/>'; if (on) litN += wrap('sm on' + (doneIds.has(id) ? ' done' : ''), h); else dimN += wrap('sm', h); continue; }
    const isFree = kind === 4, r = isFree ? 44 : st ? 74 : 58, isDone = st ? done.has(st.s.name) : false, nx = st && next.has(id);
    const lab = ids.length > 1 ? [] : ascWrap(n[3].replace(/^Weapon Mastery: /, ''));
    let h = nx ? '<circle cx="' + x + '" cy="' + y + '" r="' + (r + 26) + '" class="aspulse"/>' : '';
    h += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>';
    if (st) h += '<text x="' + x + '" y="' + (y + 27) + '" class="asnum">' + (isDone ? '\u2713' : st.s.tie ? '\u2022' : st.k + 1) + '</text>';
    if (lab.length) labs.push({ x, y, r, lab, isFree, on: !!st || isFree && free.has(id) });
    const cls = 'nt' + (st || free.has(id) ? ' on' : '') + (isDone ? ' done' : '') + (nx ? ' nx' : '');
    if (st || free.has(id)) litN += wrap(cls, h); else dimN += wrap(cls, h);
  }
  // names: picks first, under the node, or above it when that spot is taken. A dimmed name with no room shows on hover only.
  const used = [], names = labs.sort((a, b) => b.on - a.on).map((l) => {
    const fs = l.isFree ? 24 : T.w > 1700 ? (l.on ? 58 : 52) : l.on ? 50 : 44, w = Math.max(...l.lab.map((s) => s.length)) * fs * 0.54, h = l.lab.length * fs;
    const box = (top) => [l.x - w / 2, top, l.x + w / 2, top + h], hit = (q) => used.some((u) => q[0] < u[2] && q[2] > u[0] && q[1] < u[3] && q[3] > u[1]);
    const under = l.y + l.r + (l.isFree ? 6 : 10), above = l.y - l.r - 14 - h; let top = under;
    if (hit(box(under))) { if (!hit(box(above))) top = above; else if (!l.on) return ''; }
    used.push(box(top));
    return '<g class="' + (l.on ? 'on' : '') + '">' + l.lab.map((s, k) => '<text x="' + l.x + '" y="' + Math.round(top + fs * (0.82 + k)) + '" class="aslab' + (l.isFree ? ' tiny' : '') + '">' + esc(s) + '</text>').join('') + '</g>';
  }).join('');
  return '<svg class="assvg' + (T.w > 1700 ? ' wide' : '') + '" viewBox="-230 -130 ' + (T.w + 460) + ' ' + (T.h + 340) + '" preserveAspectRatio="xMidYMid meet">' + dimL + dimN + litL + litN + names + '</svg>';
}
function renderAscend(b, idx) {
  const el = $('ascend'), sec = el && el.closest('section'); if (!el) return;
  if (sec) sec.classList.toggle('hidden', !document.body.classList.contains('tabbed')); // its own tab only, never in the in-game strip
  if (!document.body.classList.contains('tabbed')) return;
  const p = window.ASCPLAN.plan(b, idx, window.ASCEND), cnt = $('ascendCount');
  if (!p || !p.steps.length) {
    cnt.textContent = '';
    el.innerHTML = '<div class="dim">' + (p ? 'This build lists no ascendancy points.' : 'No picture for this ascendancy' + (b.ascendancy ? ' (' + esc(b.ascendancy) + ')' : '') + ' yet.') + '</div>';
    return;
  }
  const done = ascTicked(), N = p.tree.nodes;
  // next: the first pick left; where the guide gives no order, every pick you could take now
  const left = p.steps.filter((s) => !done.has(s.name)), next = new Set();
  if (left.length) { if (!left[0].tie) next.add(left[0].id); else left.filter((s) => s.tie && s.stage === left[0].stage && s.after.every((a) => done.has(a))).forEach((s) => next.add(s.id)); }
  cnt.textContent = '\u00b7 ' + p.name + ' ' + (p.steps.length - left.length) + '/' + p.steps.length;
  let pt = 0;
  const rows = p.steps.map((s, k) => {
    const n = N[s.id], from = pt + 1; pt += s.take.length;
    const opt = !s.options ? '' : !s.option || !s.option.length ? '<span class="aspick none">Choice: the guide doesn\'t say which option.</span>'
      : '<span class="aspick">Pick: ' + esc(s.option.join(', or ')) + '</span>';
    const o = s.option && s.option.length === 1 ? n[5].find((x) => x[1] === s.option[0]) : null;
    const stats = (n[4].length ? n[4] : o ? o[2] : []).slice(0, 3).join(' \u00b7 ');
    const meta = [(s.tie ? s.take.length + ' point' + (s.take.length > 1 ? 's' : '') : 'Points ' + from + (pt > from ? '-' + pt : ''))].concat(s.min >= 20 ? 'from Lv ' + s.min : []).concat(s.after.length ? 'needs ' + s.after.join(', ') : []);
    return '<li class="' + (done.has(s.name) ? 'done' : '') + (next.has(s.id) ? ' nx' : '') + '"><label><input type="checkbox" data-ascn="' + esc(s.name) + '"' + (done.has(s.name) ? ' checked' : '') + '><span class="ask">' + (s.tie ? '\u2022' : k + 1) + '</span>' +
      '<span class="asx"><b>' + esc(s.name) + '</b>' + (next.has(s.id) ? ' <i class="asnx">next</i>' : '') + (s.tie ? ' <i class="astie">no order given</i>' : '') + (opt ? '<br>' + opt : '') +
      (stats ? '<br><span class="asst">' + esc(stats) + '</span>' : '') + '<br><span class="asmeta">' + esc(meta.join(' \u00b7 ')) + '</span></span></label></li>';
  }).join('');
  const notes = [];
  if (p.steps.length > 1 && p.steps.every((s) => s.tie)) notes.push('The guide gives no order for these picks, so they aren\'t numbered.');
  if (p.frees.length) notes.push('Free with Manifold Master, no points: ' + p.frees.map((f) => f.name.replace(/^Weapon Mastery: /, '')).join(', ') + '.');
  if (p.short) notes.push(p.short);
  for (const s of p.swaps.slice(0, 3)) notes.push('Later, at Lv ' + s.min + ' (' + s.name + '): ' + (s.out.length && s.in.length ? 'swap ' + s.out.join(', ') + ' for ' + s.in.join(', ') : s.out.length ? 'drop ' + s.out.join(', ') : 'add ' + s.in.join(', ')) + '.');
  el.innerHTML = '<div class="asbody"><div class="aspic">' + ascPicture(p, done, next) + '<div class="asleg">Lit = this build\'s picks. Click one to tick it. Hover any node for what it does.</div></div>' +
    '<div class="asside"><ol class="aslist">' + rows + '</ol>' + notes.map((n) => '<div class="asnote">' + esc(n) + '</div>').join('') +
    '<div class="asmeta">' + esc([p.said, b.url ? 'Source: ' + b.title + ', ' + (/mobalytics/.test(b.url) ? 'Mobalytics' : b.url) + '.' : 'Source: ' + b.title + ', made for this overlay.', 'Ticks belong to this character.'].filter(Boolean).join(' ')) + '</div></div></div>';
  const flip = (n) => act({ type: 'ascPick', name: n, on: !done.has(n) });
  el.querySelectorAll('input[data-ascn]').forEach((c) => c.addEventListener('change', () => flip(c.dataset.ascn)));
  el.querySelectorAll('g[data-ascn]').forEach((g) => g.addEventListener('click', () => flip(g.dataset.ascn)));
}
