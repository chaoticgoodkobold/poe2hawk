'use strict';

const QS = new URLSearchParams(location.search);
const pid = Number(QS.get('pid') || 0);
const DASH = QS.get('mode') === 'dashboard';
const RAILQ = QS.get('rail'); // center rail layout: 'side' = a player's main screen, 'page' = the center panel (see railside.js)
if (DASH) document.body.classList.add('dash');
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let S = null;            // latest state from main
let GEM_NEED = null;
let CARD_OPEN = false;   // item card Details stays open once you open it     // highest attribute need across this stage's skill gems at your level
let viewIdx = null;      // phase being shown (null = follow level)
let lastItem = null;
let itemTimer = null;

// The item card says how many stats the build uses, never a percentage or a one-word verdict (Al, Dec 31).
function countLine(r) { return !r ? '' : r.verdict === 'unique' ? 'Build unique' + (r.countText ? ': ' + r.countText : '') : r.verdict === 'na' ? (r.lines && r.lines[0]) || 'Not for this build' : r.countText || (r.kind === 'gem' ? 'In this build' : ''); }
const TIER_MARK = { key: ['\u2605', 'the guide wants this here'], useful: ['+', 'your build uses this'], unsure: ['\u00b7', 'not sure'], unused: ['\u2715', 'not used by your build'], plain: ['', ''] };
const SLOT_ORDER = ['weapon', 'offhand', 'quiver', 'weapon2', 'offhand2', 'quiver2', 'weapon3', 'offhand3', 'quiver3', 'helmet', 'body', 'gloves', 'boots', 'belt', 'amulet', 'ring'];
const SLOT_LABEL = { weapon: 'Weapon', weapon2: 'Weapon II', weapon3: 'Weapon III', offhand: 'Off-hand', offhand2: 'Off-hand II', offhand3: 'Off-hand III', quiver2: 'Quiver II', quiver3: 'Quiver III', quiver: 'Quiver', helmet: 'Helmet', body: 'Body', gloves: 'Gloves', boots: 'Boots', belt: 'Belt', amulet: 'Amulet', ring: 'Rings', jewel: 'Jewel' };

// ---------- collapsible sections (remembered per strip) ----------
const secKey = (n) => (DASH ? 'dsec:' : 'sec:') + pid + ':' + n;
document.querySelectorAll('section[data-sec]').forEach((sec) => {
  const n = sec.dataset.sec;
  if (DASH) sec.classList.toggle('closed', ['vendor', 'tips'].includes(n)); // dashboard: reference sections start closed
  if (sec.classList.contains('pinned')) return; // always open
  const saved = localStorageSafe(secKey(n));
  if (saved === 'closed') sec.classList.add('closed');
  if (saved === 'open') sec.classList.remove('closed');
  sec.querySelector('h3').addEventListener('click', (e) => {
    if (e.target.closest('button')) return; // buttons in a header (Basic / Advanced) don't fold it
    if (document.body.classList.contains('tabbed') && !sec.classList.contains('railfold')) return; // folding rail sections still open and close
    if (!DASH && !document.body.classList.contains('edit')) return;
    sec.classList.toggle('closed');
    localStorageSafe(secKey(n), sec.classList.contains('closed') ? 'closed' : 'open');
  });
});
function localStorageSafe(k, v) {
  try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (_) { return null; }
}

// Ticked-off next steps belong to the character, not the slot. The old per-slot list goes to whoever was in that slot at the move.
const doneKey = (n) => n + ':' + (S && S.player.charName ? 'c:' + S.player.charName.toLowerCase() : pid);
function doneList(n) { const v = localStorageSafe(doneKey(n)); return v == null && S && S.player.legacyPid != null ? localStorageSafe(n + ':' + S.player.legacyPid) : v; }

// ---------- loot filter settings ----------
let lfDraft = null;
function lfSend() { act({ type: 'lootFilter', lf: lfDraft }); }
function renderLootFilter() {
  const lf = (S.filter || {}).lf; if (!lf || !$('lfBody')) return;
  if (!lfDraft) lfDraft = { cutoff: lf.cutoff, rows: lf.rows.map((r) => ({ src: r.src, weapons: r.weapons.slice(), defence: r.defence, color: r.color })) };
  // a row whose source just changed takes its gear types from the overlay once the overlay has them
  lfDraft.rows.forEach((r, k) => { const sv = lf.rows[k]; if (!r.weapons && sv && sv.src === r.src) { r.weapons = sv.weapons.slice(); r.defence = sv.defence; } });
  const view = lfDraft.rows.map((r, k) => { const sv = lf.rows[k] && lf.rows[k].src === r.src ? lf.rows[k] : {}; return Object.assign({ weapons: [], auto: '#c9a0ff' }, sv, JSON.parse(JSON.stringify(r)), { weapons: r.weapons || sv.weapons || [] }); });
  const groups = [...new Set(lf.sources.map((s) => s.group))];
  const srcSel = (r, k) => '<select class="lfsrc" data-k="' + k + '">' + groups.map((g) => '<optgroup label="' + esc(g) + '">' + lf.sources.filter((s) => s.group === g).map((s) => '<option value="' + esc(s.id) + '"' + (s.id === r.src ? ' selected' : '') + '>' + esc(s.name) + '</option>').join('') + '</optgroup>').join('') + '</select>';
  const rows = view.map((r, k) => {
    // colours by class name: the page's security rules block inline styles
    const sw = '<span class="lfsw lc-auto' + (!r.color ? ' on' : '') + '" data-act="lfColor" data-k="' + k + '" data-c="" title="The build\'s own colour">A</span>' +
      Object.keys(lf.colors).map((n) => '<span class="lfsw lc-' + n + (r.color === n ? ' on' : '') + '" data-act="lfColor" data-k="' + k + '" data-c="' + n + '" title="' + n + '"></span>').join('');
    const def = '<select class="lfdef" data-k="' + k + '">' + Object.entries(lf.defences).map(([v, n]) => '<option value="' + v + '"' + (v === r.defence ? ' selected' : '') + '>' + esc(n) + '</option>').join('') + '</select>';
    const wpn = lf.weapons.map((w) => '<button class="mini lfw' + (r.weapons.includes(w) ? ' on' : '') + '" data-act="lfWeapon" data-k="' + k + '" data-w="' + esc(w) + '">' + esc(w) + '</button>').join('');
    return '<div class="lfrow"><div class="lfhead"><b>' + (k + 1) + '</b> ' + srcSel(r, k) + (view.length > 1 ? ' <button class="mini" data-act="lfRemove" data-k="' + k + '" title="Remove">x</button>' : '') + '</div>' +
      '<div class="lfline"><span class="sl">Colour</span>' + sw + '</div><div class="lfline"><span class="sl">Armour</span>' + def + '</div><div class="lfline"><span class="sl">Weapons</span><span class="lfws">' + wpn + '</span></div></div>';
  }).join('');
  const cut = '<div class="lfline"><span class="sl">Green highlight</span><button class="mini' + (lfDraft.cutoff === 'divine' ? ' on' : '') + '" data-act="lfCut" data-c="divine">1 Divine and up</button> <button class="mini' + (lfDraft.cutoff === 'exalted' ? ' on' : '') + '" data-act="lfCut" data-c="exalted">1 Exalted and up</button> <span class="dim">Exalted shows a lot more green</span></div>';
  if (document.activeElement !== $('lfNameIn')) $('lfNameIn').value = lf.name;
  const fs_ = S.filter || {};
  $('lfNote').innerHTML = fs_.error ? '<span class="bad">' + esc(fs_.error) + '</span>' :
    'In game: Options &gt; Game, pick <b>' + esc(lf.name) + '</b> as the item filter' + (lf.isNew ? ' (once, it is new)' : '') + ', then press reload after each change here.';
  $('lfBody').innerHTML = rows + '<div class="lfline">' + (view.length < 4 ? '<button class="mini" data-act="lfAdd">Add a character</button> ' : '') + (lf.custom ? '<button class="mini" data-act="lfReset" title="Back to just your builds, default colours, 1 Divine">Reset to my builds</button>' : '') + '</div>' + cut;
}
document.addEventListener('change', (e) => {
  const t = e.target; if (!lfDraft || !t.closest('#lfBody')) return;
  const r = lfDraft.rows[+t.dataset.k]; if (!r) return;
  if (t.classList.contains('lfsrc')) { r.src = t.value; delete r.weapons; delete r.defence; lfSend(); renderLootFilter(); } // a new source brings its own gear types
  else if (t.classList.contains('lfdef')) { r.defence = t.value; lfSend(); }
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act, k = +b.dataset.k;
  if (a === 'lfOpen') { lfDraft = null; $('settingsBox').classList.add('hidden'); $('lfBox').classList.remove('hidden'); renderLootFilter(); return; }
  if (a === 'lfClose') { $('lfBox').classList.add('hidden'); lfDraft = null; return; }
  if (a === 'lfName') { act({ type: 'filterName', name: $('lfNameIn').value }); $('lfNameIn').blur(); return; }
  if (!/^lf/.test(a) || !lfDraft) return;
  const r = lfDraft.rows[k];
  if (a === 'lfColor' && r) r.color = b.dataset.c || undefined;
  else if (a === 'lfWeapon' && r) { const w = b.dataset.w; r.weapons = r.weapons.includes(w) ? r.weapons.filter((x) => x !== w) : r.weapons.concat(w); }
  else if (a === 'lfRemove') lfDraft.rows.splice(k, 1);
  else if (a === 'lfAdd') { const used = new Set(lfDraft.rows.map((x) => x.src)); const s = ((S.filter || {}).lf.sources || []).find((x) => !used.has(x.id) && !/^slot/.test(x.id)); lfDraft.rows.push({ src: s ? s.id : 'class:warrior' }); lfSend(); renderLootFilter(); return; }
  else if (a === 'lfCut') lfDraft.cutoff = b.dataset.c;
  else if (a === 'lfReset') { act({ type: 'lootFilter', lf: null }); lfDraft = null; setTimeout(renderLootFilter, 300); return; }
  else return;
  lfSend(); renderLootFilter();
});

// ---------- buttons ----------
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  // checklist rows only toggle from the box itself, so a stray click on the text does nothing
  if (b.matches('.tick, .qrow, .gsrow') && !e.target.closest('.box')) return;
  const a = b.dataset.act;
  if (a === 'lvup') act({ type: 'level', delta: 1 });
  else if (a === 'lvdown') act({ type: 'level', delta: -1 });
  else if (a === 'collapse') act({ type: 'collapse' });
  else if (a === 'resetTicks') act({ type: 'resetTicks' });
  else if (a === 'rebuildTree') act({ type: 'rebuildTree' });
  else if (a === 'clearPassives') { // two clicks, so a stray click can't wipe the tree
    if (b.dataset.armed) { delete b.dataset.armed; b.textContent = 'Clear passives'; act({ type: 'clearPassives' }); }
    else { b.dataset.armed = '1'; b.textContent = 'Click again to clear all passives'; setTimeout(() => { if (b.dataset.armed) { delete b.dataset.armed; b.textContent = 'Clear passives'; } }, 4000); }
  }
  else if (a === 'quit') act({ type: 'quit' });
  else if (a === 'modeRail') act({ type: 'mode', value: 'rail' });
  else if (a === 'mode') act({ type: 'mode', value: DASH ? 'strips' : 'dashboard' });
  else if (a === 'variant') act({ type: 'variant', key: b.dataset.key });
  else if (a === 'refreshGuides') act({ type: 'refreshGuides' });
  else if (a === 'quest') act({ type: 'quest', key: b.dataset.key });
  else if (a === 'gem') act({ type: 'gemOwned', name: b.dataset.name });
  else if (a === 'gemSlot') act({ type: 'gemSlot', key: b.dataset.key });
  else if (a === 'swapTick') act({ type: 'swapTick', key: b.dataset.key });
  else if (a === 'gempick') act({ type: 'gemPick', who: b.dataset.who });
  else if (a === 'copyReload') act({ type: 'copyReload' });
  else if (a === 'readClip') act({ type: 'readClip' });
  else if (a === 'filter') act({ type: 'filter' });
  else if (a === 'installUpdate') act({ type: 'installUpdate' });
  else if (a === 'pcount') act({ type: 'playerCount', n: +b.dataset.n });
  else if (a === 'updBtn') act({ type: (S.update && S.update.available) ? 'installUpdate' : 'checkUpdate' });
  else if (a === 'captureStart') act({ type: 'captureStart' });
  else if (a === 'captureStop') act({ type: 'captureStop' });
  else if (a === 'gearMode') { localStorageSafe('gearmode:' + pid, b.dataset.mode); render(); }
  else if (a === 'tradeUnique') act({ type: 'tradeUnique', name: b.dataset.name });
  else if (a === 'switchChar') {
    act({ type: 'switchChar', accept: b.dataset.accept === '1' });
    if (b.dataset.accept === '1' && b.dataset.cls != null) { CHANGE_FRESH = false; CHANGE_FILTER = b.dataset.cls || ''; renderCurBuild(); $('changeBox').classList.remove('hidden'); }
  }
  else if (a === 'captureSkip') act({ type: 'captureSkip', slot: b.dataset.slot });
  else if (a === 'trade') act({ type: 'trade', slot: b.dataset.slot, resShort: resShortNow() });
  else if (a === 'leagueSave') { act({ type: 'ui', league: $('leagueIn').value }); toast('Trade league saved'); }
  else if (a === 'egTick') act({ type: 'egTick', key: b.dataset.key });
  else if (a === 'tourNext') tourStep(tourIdx + 1);
  else if (a === 'tourSkip') tourEnd();
  else if (a === 'checkOpen') { renderCheck(); $('checkBox').classList.remove('hidden'); }
  else if (a === 'checkClose') $('checkBox').classList.add('hidden');
  else if (a === 'recapOpen') { $('settingsBox').classList.add('hidden'); showRecap(S.recapNow, false); }
  else if (a === 'recapClose') { $('recapBox').classList.add('hidden'); if (recapIsLast) act({ type: 'recapSeen' }); }
  else if (a === 'popupToggle') act({ type: 'ui', popup: !(S.ui && S.ui.popup !== false) });
  else if (a === 'soundToggle') act({ type: 'ui', sound: !(S.ui && S.ui.sound !== false) });
  else if (a === 'soundTest') chime(true);
  else if (a === 'flaskAck') act({ type: 'flaskAck', level: +b.dataset.level });
  else if (a === 'settingsOpen') { renderSettings(); $('settingsBox').classList.remove('hidden'); }
  else if (a === 'settingsClose') $('settingsBox').classList.add('hidden');
  else if (a === 'theme') act({ type: 'ui', theme: b.dataset.theme });
  else if (a === 'compactToggle') act({ type: 'ui', compact: !(S.ui && S.ui.compact !== false) });
  else if (a === 'look') { localStorageSafe('look:' + pid, b.dataset.look); applyUi(); renderSettings(); if (S) render(); }
  else if (a === 'pin') act({ type: 'pin', k: b.dataset.k, id: b.dataset.id, name: b.dataset.name });
  else if (a === 'unpin') act({ type: 'unpin', k: b.dataset.k, id: b.dataset.id });
  else if (a === 'openLink') act({ type: 'openLink', url: b.dataset.url });
  else if (a === 'copyLink') act({ type: 'copy', text: b.dataset.url, label: 'build link' });
  else if (a === 'charOpen') { charsOpen(false); }
  else if (a === 'charClose') { $('charBox').classList.add('hidden'); charAsked = false; act({ type: 'charClose' }); }
  else if (a === 'charPick') { $('charBox').classList.add('hidden'); charAsked = false; act({ type: 'charPick', id: b.dataset.id, key: b.dataset.key || null }); }
  else if (a === 'charNew') { $('charBox').classList.add('hidden'); openChange('', true); }
  else if (a === 'charAdd') { $('charBox').classList.add('hidden'); openChange(S.build.className || '', false); }
  else if (a === 'treeUndo' || a === 'showBackup') act({ type: a });
  else if (a === 'changeOpen') { CHANGE_FRESH = false; CHANGE_FILTER = S.player.charName ? S.build.className || '' : ''; renderCurBuild(); $('changeBox').classList.remove('hidden'); $('changeUrls').value = ''; setTimeout(() => $('changeUrls').focus(), 0); }
  else if (a === 'changeCancel') $('changeBox').classList.add('hidden');
  else if (a === 'preset') { act({ type: 'changeBuild', preset: b.dataset.key, fresh: CHANGE_FRESH }); $('changeBox').classList.add('hidden'); }
  else if (a === 'presetGo') { const k = $('presetPick').value; if (k) { act({ type: 'pickBuild', id: k, fresh: CHANGE_FRESH }); $('changeBox').classList.add('hidden'); } }
  else if (a === 'changeGo') {
    const urls = $('changeUrls').value.split(/\s+/).map((x) => x.trim()).filter(Boolean);
    if (!urls.some((u) => /mobalytics\.gg\/poe-2\/builds\//i.test(u))) { toast('Paste a mobalytics.gg/poe-2/builds/ link'); return; }
    act({ type: 'changeBuild', urls, fresh: CHANGE_FRESH });
    $('changeBox').classList.add('hidden');
  }
  else if (a === 'restoreGuide') { act({ type: 'restoreGuide' }); $('changeBox').classList.add('hidden'); }
  else if (a === 'filterAuto') act({ type: 'filterAuto' });
  else if (a === 'lootToggle') act({ type: 'lootToggle' });
  else if (a === 'lootClear') act({ type: 'lootClear' });
  else if (a === 'lootDrop') act({ type: 'lootDrop', idx: +b.dataset.idx });
  else if (a === 'tvToggle') act({ type: 'ui', tv: !(S.ui && S.ui.tv) });
  else if (a === 'nowMore') { NOW_ALL = !NOW_ALL; renderNow(); }
  else if (a === 'nowDone') { const k = b.dataset.key; const L = JSON.parse(doneList('nowdone') || '[]'); if (!L.includes(k)) L.push(k); localStorageSafe(doneKey('nowdone'), JSON.stringify(L.slice(-80))); renderNow(); }
  else if (a === 'more') { LESS = !LESS; localStorageSafe('less:' + pid, LESS ? '1' : '0'); applyLess(); }
  else if (a === 'scanGems') act({ type: 'scanGems' });
  else if (a === 'gemsBulk') act({ type: 'gemsBulk', names: (b.dataset.names || '').split('|').filter(Boolean) });
  else if (a === 'copy') { const v = (S.build.vendor || [])[+b.dataset.i]; if (v) act({ type: 'copy', text: v.text, label: 'vendor search (' + v.label + ')' }); }
  else if (a === 'equip') act({ type: 'equip', ring: +b.dataset.ring || 0, set: +b.dataset.set || 0, name: b.dataset.name });
  else if (a === 'ringCancel') act({ type: 'ringCancel' });
  else if (a === 'unequip') act({ type: 'unequip', slot: b.dataset.slot, ring: +b.dataset.ring || 0 });
  else if (a === 'prev' || a === 'next') {
    const n = S.build.phases.length;
    const cur = viewIdx == null ? S.phaseIdx : viewIdx;
    const nx = Math.max(0, Math.min(n - 1, cur + (a === 'next' ? 1 : -1)));
    viewIdx = nx === S.phaseIdx ? null : nx;
    render();
  } else if (a === 'tick') act({ type: 'tick', kind: b.dataset.kind, name: b.dataset.name });
});
function act(o) { window.overlay.act(Object.assign({ pid }, o)); }

$('charInput').addEventListener('change', (e) => act({ type: 'charName', value: e.target.value }));

// ---------- size sync ----------
// Window height follows the natural content height (scrollHeight), capped by main to the screen.
let lastCm = false;
let lastH = 0;
function syncSize() {
  if (DASH) return;
  requestAnimationFrame(() => {
    const h = $('strip').scrollHeight + 14;
    const cm = document.body.classList.contains('compact');
    if (Math.abs(h - lastH) > 1 || cm !== lastCm) { lastH = h; lastCm = cm; act({ type: 'resize', height: h, compact: cm }); }
  });
}
new ResizeObserver(syncSize).observe($('strip'));
new MutationObserver(syncSize).observe($('strip'), { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });

// ---------- gem attribute requirements ----------
// PoE2: gem level N needs character level GEM_LV_REQ[N-1]; attributes scale with that level and the gem's Str/Dex/Int split
// (same formula as Path of Building PoE2, calcLib.getGemStatRequirement).
const GEM_LV_REQ = [0, 3, 6, 10, 14, 18, 22, 26, 31, 36, 41, 46, 52, 58, 64, 66, 72, 78, 84, 90];
function gemReq(name, charLv) {
  const m = (window.GEM_ATTRS || {})[name];
  if (!m) return null;
  let gl = 1; for (let k = 0; k < GEM_LV_REQ.length; k++) if (GEM_LV_REQ[k] <= charLv) gl = k + 1;
  const lv = GEM_LV_REQ[gl - 1];
  const one = (mult) => { if (!mult) return 0; const r = Math.round((5 + (lv - 3) * 1.7) * Math.pow(mult / 100, 0.9)) + 4; return r < 8 ? 0 : r; };
  return { gemLv: gl, str: one(m[0]), dex: one(m[1]), int: one(m[2]) };
}
// Best guess at your attributes: the scanned character panel if fresh, else tree plus saved gear.
function haveAttrs(b, ph) {
  const sh = S.player.sheet;
  if (sh && sh.attrs && sh.level >= S.player.level - 1 && ['str', 'dex', 'int'].every((k) => sh.attrs[k] != null)) return { v: sh.attrs, real: true };
  const { tot } = treeAttributes(b.className, ph);
  const v = Object.assign({}, tot);
  for (const g of S.gearCheck || []) for (const k of ['str', 'dex', 'int']) v[k] += (g.has && g.has[k]) || 0;
  return { v, real: false };
}

// ---------- skill rotation (top of Skills, one line on the strip) ----------
let GP_OPEN = false;
let ROT_OPEN = false;
// Gem picture: the real game icon once it has been fetched (poe2db, cached by the app), otherwise a drawn gem in the
// gem's colour (red Str, green Dex, blue Int).
function gemPic(name, sup) {
  const src = (S.player.gemIcons || {})[name];
  if (src) return '<img class="gico" src="' + esc(src) + '" alt="">';
  const ga = (window.GEM_ATTRS || {})[name]; const k = ga && Math.max(...ga) > 0 ? ['s', 'd', 'i'][ga.indexOf(Math.max(...ga))] : 'w';
  const C = { s: '#e2584d', d: '#6fd77c', i: '#69a8ff', w: '#cfc9bb' }[k];
  return sup ? '<svg class="gico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="' + C + '" stroke="#111" stroke-width="1.4"/><circle cx="10" cy="10" r="3" fill="#fff" opacity=".45"/></svg>'
    : '<svg class="gico" viewBox="0 0 24 24"><path d="M12 2L21 9L17 22H7L3 9Z" fill="' + C + '" stroke="#111" stroke-width="1.4"/><path d="M3 9H21M12 2L8 9L12 22L16 9Z" fill="none" stroke="#fff" stroke-opacity=".45"/></svg>';
}
// ---------- Spirit budget: what reserves Spirit this stage, the total, and what to drop first if you're short ----------
let SP_OPEN = false;
function spiritHave() {
  const sh = S.player.sheet;
  if (sh && sh.spirit != null && Date.now() - (sh.at || 0) < 12 * 3600e3) return { v: +sh.spirit, how: 'character panel' };
  let v = 0;
  for (const q of S.quests || []) if (q.done) { const m = String(q.reward).match(/\+(\d+) to Spirit/); if (m) v += +m[1]; }
  v += S.player.gearSpirit || 0;
  return { v, how: 'quests and saved gear, estimate' };
}
function renderSpirit(b, ph, gemRows, lv, maxGl, GL, GP) {
  NOW.spirit = null;
  const el = $('rotation'); if (!el || !window.SPIRIT_COST) return;
  const gi = (g) => (b.gemInfo || {})[g];
  const AR = ((window.ARMY || {})[b.presetId] || {})[String(ph.name).replace(/\s*\(.*$/, '')] || {};
  const rows = [];
  for (const [g, sups] of gemRows) {
    const u = gi(g) || {};
    if (!(u.spirit || (u.tags || []).includes('persistent') || (!gi(g) && SPIRIT_COST[g] != null)) || (u.tags || []).includes('companion') || (u.level || 1) > lv) continue;
    const c = SPIRIT_COST[g] || SPIRIT_COST[g.replace(/^Summon /, '')];
    const glv = GL[g] != null ? GL[g] : maxGl;
    if (c == null) { rows.push({ g, cost: null }); continue; }
    if (c.perCurse) { const n = Math.max(1, (sups || []).filter((s) => (gi(s) ? gi(s).support === false : true) && /weakness|vulnerab|chains|despair|enfeeble|conductiv|flammab|frostbite|exposure|curse/i.test(s) && !/^Ritualistic|Curse$/i.test(s)).length); rows.push({ g, cost: c.perCurse * n, note: n + ' curse' + (n > 1 ? 's' : '') }); continue; }
    const each = Array.isArray(c) ? c[Math.min(c.length, Math.max(1, glv)) - 1] : c;
    if (/sceptre/i.test(String(AR[g] || ''))) { rows.push({ g, cost: 0, note: 'granted by your sceptre, no Spirit' }); continue; }
    const cnt = Array.isArray(c) || /^Spectre:/.test(g) ? (parseInt(String(AR[g] || '1'), 10) || 1) : 1; // each skeleton or spectre reserves its own Spirit
    rows.push({ g, cost: each * cnt, note: (cnt > 1 ? cnt + ' x ' + each : '') + (/^Spectre:/.test(g) ? (cnt > 1 ? ', ' : '') + 'as seen in game' : '') + (Array.isArray(c) ? (cnt > 1 ? ', ' : '') + 'gem Lv ' + glv + (GL[g] == null ? ' (max for your level)' : '') : '') });
  }
  if (!rows.length) return;
  const need = rows.reduce((a, r) => a + (r.cost || 0), 0);
  const H = spiritHave();
  const short = need - H.v;
  // drop first: lowest in the build's upgrade order (or last in the gem list), until it fits
  const rank = (g) => { const k = GP ? GP.findIndex((x) => x[0] === g) : -1; return k < 0 ? 100 + gemRows.findIndex((x) => x[0] === g) : k; };
  const drop = []; let left = short;
  for (const r of rows.filter((x) => x.cost).sort((x, y) => rank(y.g) - rank(x.g))) { if (left <= 0) break; drop.push(r); left -= r.cost; }
  const unknown = rows.filter((r) => r.cost == null);
  NOW.spirit = { need, have: H.v, how: H.how, short, unknown: unknown.length, drop: drop.map((r) => r.g), rows }; // center rail Stats
  el.insertAdjacentHTML('beforeend', '<div class="gprio spb' + (short > 0 ? ' short' : '') + '"><span class="rk">Spirit</span> needs <b>' + need + '</b>' + (unknown.length ? '+' : '') + ' of <b>' + H.v + '</b> <span class="dim">(' + H.how + ')</span>' +
    (short > 0 ? ' \u00b7 <span class="warn">short ' + short + ': drop ' + drop.map((r) => esc(r.g)).join(', ') + ' first</span>' : ' \u00b7 fits') + '</div>' +
    '<details class="rotfull spfull"' + (SP_OPEN ? ' open' : '') + '><summary>What uses Spirit</summary><ol>' + rows.map((r) => '<li><b>' + esc(r.g) + '</b>: ' + (r.cost == null ? '<span class="dim">cost not in the game data, check in game</span>' : r.cost + (r.note ? ' <span class="dim">(' + esc(r.note) + ')</span>' : '')) + '</li>').join('') +
    '</ol><div class="dim">Costs from Path of Building 1.0 data; minions cost less as their gem levels up. Spirit comes from quests, your sceptre or other gear and some passives.</div></details>');
  const sd = el.querySelector('.spfull'); if (sd) sd.addEventListener('toggle', () => { SP_OPEN = sd.open; });
}
// gem upgrade order for this build (data/gempriority.js), or null
function gemPriority(b) {
  const keys = [b.presetId, b.id, b.title, (b.urls || []).join(' '), b.url].filter(Boolean).join(' | ');
  const e = (window.GEM_PRIORITY || []).find((x) => x.match.test(keys));
  return e ? e.order : null;
}
function rotationFor(b, rows, lv) {
  const keys = [b.presetId, b.id, b.title, (b.urls || []).join(' '), b.url].filter(Boolean).join(' | ');
  const entry = (window.ROTATIONS || []).find((e) => e.match.test(keys));
  if (entry) { const st = entry.stages.filter((s) => s.from <= lv).pop() || entry.stages[0]; return { basic: st.basic, full: st.full, auto: false }; }
  // worked out from the gem list: first attack or spell is the main skill, a mark, curse, totem or big hit is for bosses
  const info = (g) => (b.gemInfo || {})[g] || {};
  const tags = (g) => info(g).tags || [];
  const buff = (g) => /^herald|^attrition|^berserk|^wind dancer|^ghost dance|^purity|^charge regulation|^combat frenzy/i.test(g) || tags(g).includes('persistent');
  const usable = rows.map((r) => r[0]).filter((g) => !(info(g).level > lv));
  const actives = usable.filter((g) => !buff(g));
  const main = actives[0];
  const boss = actives.find((g) => g !== main && /mark|curse|offering|totem|snipe|rod|calamity|rampage|engage|bomb|weakness|despair|vulnerability|conductivity|flammability/i.test(g)) || actives[1];
  const buffs = usable.filter(buff);
  if (!main) return null;
  const full = [];
  if (buffs.length) full.push('Keep ' + buffs.join(', ') + ' on.');
  full.push('Mapping: ' + main + ' into packs.');
  if (boss) full.push('Rares and bosses: ' + boss + ' first, then ' + main + '.');
  const rest = actives.filter((g) => g !== main && g !== boss);
  if (rest.length) full.push('Also in the build: ' + rest.join(', ') + '.');
  return { basic: main + (boss ? ' · ' + boss + ' on bosses' : ''), full, auto: true };
}

// Which gear piece a build unique is: the uniques database, else the guide's own data (its slot in a stage, or the item class)
function uniqueSlot(b, n, u) {
  if (u && u.slot) return u.slot;
  if ((b.uniqueSlots || {})[n]) return b.uniqueSlots[n];
  for (const ph of b.phases || []) for (const [slot, lines] of Object.entries(ph.gear || {})) if ((lines || []).includes('U:' + n)) return SLOT_LABEL[slot] || slot;
  return '';
}
// ---------- gear targets: Basic view (what to look for) ----------
const DEF_BASE = { es: 'Energy Shield (Int)', evasion: 'Evasion (Dex)', armour: 'Armour (Str)', 'armour/evasion': 'Armour/Evasion (Str/Dex)', 'armour/es': 'Armour/ES (Str/Int)', 'evasion/es': 'Evasion/ES (Dex/Int)' };
const ARMOUR_SLOTS = new Set(['helmet', 'body', 'gloves', 'boots']);
function renderGearBasic(b, ph) {
  const mode = localStorageSafe('gearmode:' + pid) || 'basic';
  document.querySelectorAll('[data-act="gearMode"]').forEach((x) => x.classList.toggle('on', x.dataset.mode === mode));
  const sec = document.querySelector('section[data-sec="gear"]');
  if (sec) sec.classList.toggle('gbasic', mode === 'basic');
  if (mode !== 'basic') { $('gearBasic').innerHTML = ''; return; }
  const defName = DEF_BASE[b.defence] || (b.defence ? b.defence : 'any');
  const weaponType = Object.entries(b.weaponClasses || {}).filter(([, s]) => s === 'weapon').map(([c]) => c).join(' or ');
  const offType = Object.entries(b.weaponClasses || {}).filter(([, s]) => s === 'offhand' || s === 'quiver').map(([c]) => c).join(' or ');
  const slots = Object.keys(ph.gear || {}).sort((x, y) => SLOT_ORDER.indexOf(x) - SLOT_ORDER.indexOf(y));
  const rows = slots.map((slot) => {
    const type = ARMOUR_SLOTS.has(slot) ? defName : slot === 'weapon' ? (weaponType || 'weapon') : (slot === 'offhand' || slot === 'quiver') ? (offType || '') : '';
    const stats = (ph.gear[slot] || []).filter((m) => !m.startsWith('U:')).slice(0, 3).map((m) => esc(shortMod(m.replace(/^!/, ''))));
    return '<div class="gbrow"><span class="slot">' + esc(SLOT_LABEL[slot] || slot) + '</span><span>' + (type ? '<b>' + esc(type) + '</b>' + (stats.length ? ' · ' : '') : '') + stats.join(', ') + '</span></div>';
  }).join('');
  const lv = S.player.level || 1;
  const U = window.UNIQUES || {};
  const uniq = (b.uniques || []).map((n) => ({ n, u: U[n] || {} })).sort((x, y) => (x.u.level || 0) - (y.u.level || 0));
  const urows = uniq.map(({ n, u }) => '<div class="gurow' + (u.level && u.level > lv ? ' later' : '') + '"><span class="ul">' + (u.level != null ? 'Lv ' + u.level : '') + '</span><a data-act="tradeUnique" data-name="' + esc(n) + '" title="Search the trade site for ' + esc(n) + '">' + esc(n) + '</a><span class="dim">' + esc(uniqueSlot(b, n, u)) + '</span></div>').join('');
  $('gearBasic').innerHTML = '<div class="gbh">What to look for</div>' + (rows || '<span class="dim">No gear targets for this stage.</span>') +
    (urows ? '<div class="gbh">Uniques for this build <span class="dim">· click to search trade</span></div>' + urows : '');
}

// Companion gear (the Knight's Squire wears its own items): shown under your gear targets in both views.
function renderCompanionGear(ph, b, idx) {
  const el = $('compGear'); if (!el) return;
  let c = ph && ph.companion; let from = '';
  // this stage lists no Squire gear (e.g. levelling): show the next stage that does, labelled
  if (!c && b && b.phases) { const nx = b.phases.slice(idx + 1).find((x) => x.companion); if (nx) { c = nx.companion; from = nx.name + ', Lv ' + nx.min; } }
  if (!c) { el.innerHTML = ''; return; }
  const rows = Object.keys(c).sort((x, y) => SLOT_ORDER.indexOf(x) - SLOT_ORDER.indexOf(y)).map((slot) => {
    const it = c[slot];
    const nm = it.unique ? '<a data-act="tradeUnique" data-name="' + esc(it.name) + '" title="Search trade for ' + esc(it.name) + '">' + esc(it.name) + '</a>' : '<b>' + esc(it.name) + '</b>';
    const mods = (it.mods || []).slice(0, 4).map((m) => esc(shortMod(m))).join(', ');
    return '<div class="gbrow"><span class="slot">' + esc(SLOT_LABEL[slot] || slot) + '</span><span>' + nm + (mods ? ' · ' + mods : '') + '</span></div>';
  }).join('');
  el.innerHTML = '<div class="gbh">Squire gear <span class="dim">· ' + (from ? 'from ' + esc(from) + ', the guide lists none before that' : 'your companion wears these') + '</span></div>' + rows;
}

// ---------- render ----------
function render() {
  if (!S) return;
  const b = S.build, p = S.player;
  document.documentElement.style.setProperty('--accent', b.accent);
  document.body.classList.toggle('edit', !!S.interact);
  $('strip').classList.toggle('collapsed', !!p.collapsed);

  $('tag').textContent = b.label;
  $('cls').textContent = b.className + (b.ascendancy ? ' · ' + b.ascendancy : '') + ' · ' + b.title;
  $('cls').title = b.title + ' by ' + b.author;
  $('lv').textContent = 'Lv ' + p.level;
  $('char').textContent = p.charName || (S.logStatus.ok ? 'waiting for a level-up in log' : 'set level with + / -');
  $('zone').textContent = S.zone || '';

  const idx = viewIdx == null ? S.phaseIdx : viewIdx;
  const ph = b.phases[idx];
  const prev = idx > 0 ? b.phases[idx - 1] : null;
  $('phaseName').textContent = ph.name;
  $('preview').classList.toggle('hidden', viewIdx == null);
  $('phaseNote').textContent = ph.note || '';

  // skills, with NEW markers vs previous phase
  const prevSkills = new Map((prev ? prev.gems : []).map((g) => [g[0], new Set(g[1])]));
  const lv = p.level;
  const gi = (g) => (b.gemInfo || {})[g];
  // optional variants (e.g. Tame Beast) layered onto the guide's gems
  const opts = Object.entries(b.optional || {});
  $('optRow').innerHTML = opts.map(([key, o]) => '<button class="mini optbtn' + ((p.variants || {})[key] ? ' on' : '') + '" data-act="variant" data-key="' + esc(key) + '">' + esc(o.label) + ': ' + ((p.variants || {})[key] ? 'on' : 'off') + '</button>').join('');
  let gemRows = ph.gems.map((g) => g.slice());
  const optNotes = [];
  for (const [key, o] of opts) {
    if (!(p.variants || {})[key]) continue;
    const step = (o.steps || []).filter((st) => st.from <= ph.max).pop();
    if (!step) { optNotes.push(o.label + ' starts at level ' + o.steps[0].from + '.'); continue; }
    gemRows.push([step.gem[0], step.gem[1], '', 'opt']);
    if (o.replaces) gemRows = gemRows.map((g) => (g[0] === o.replaces ? [g[0], g[1], g[2], 'swap'] : g));
    optNotes.push(o.note);
  }
  // a meta gem (Projected Mirage) holding a skill you already use: the game won't cut a second copy of it
  { const mains = new Set(gemRows.map((g) => g[0])); const dup = {};
    for (const [g, sups] of gemRows) { const inner = (sups || [])[0]; if (inner && mains.has(inner) && inner !== g && (/Mirage/.test(g) || ((gi(g) || {}).tags || []).includes('meta'))) (dup[inner] = dup[inner] || []).push(g); }
    for (const [inner, gs] of Object.entries(dup)) optNotes.push(gs.join(' and ') + (gs.length > 1 ? ' each want their' : ' wants its') + ' own ' + inner + ', but the game won\u2019t cut a second ' + inner + ' (it is greyed out). Use attacks you don\u2019t use elsewhere instead' + (/bow/i.test(b.title + ' ' + b.className + ' ' + gemRows.map((r) => r[0]).join(' ')) || /Deadeye|Ranger/.test(b.className + ' ' + b.ascendancy) ? ', for example ' + ['Freezing Salvo', 'Lightning Arrow'].filter((x) => !mains.has(x)).slice(0, gs.length).join(' and ') : '') + '.'); }
  const HA = haveAttrs(b, ph);
  const reqs = [];
  // gem levels: what you have (from a skills-window scan or a copied gem) vs the highest your level allows
  const GL = S.player.gemLevels || {};
  let maxGl = 1; for (let k = 0; k < GEM_LV_REQ.length; k++) if (GEM_LV_REQ[k] <= lv) maxGl = k + 1;
  const cuts = [];
  $('skills').innerHTML = gemRows.map(([skill, sups, ws, tag]) => {
    const isNew = prev && !prevSkills.has(skill);
    const ps = prevSkills.get(skill);
    const u = gi(skill);
    const locked = u && u.level > lv;
    // Click a gem to tick it as owned (shared with the Gem shopping list): owned goes dim with a check, needed stays bright.
    const OWN = new Set(Object.keys(S.player.gemsOwned || {}).map((g) => g.toLowerCase()));
    const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];
    const supHtml = sups.map((s) => {
      const su = gi(s);
      const own = OWN.has(s.toLowerCase());
      const txt = (prev && ps && !ps.has(s)) ? '<b>' + esc(s) + '</b>' : esc(s);
      // tier and level on hover only, unless you can't use it yet
      const tip = su ? 'Tier ' + (ROMAN[su.tier] || su.tier) + ' support, drops from about area level ' + (su.level || 1) + '. ' : '';
      const badge = su && su.level > lv ? '<i class="tierb">' + (ROMAN[su.tier] || su.tier) + ' · Lv ' + (su.level || 1) + '</i>' : '';
      // which uncut support gem level cuts it (its tier), always shown so it's easy to track
      const ucut = su && !badge ? '<i class="ucb' + (su.support === false ? ' ucskill' : '') + '" title="Cut from an Uncut ' + (su.support === false ? 'Skill' : 'Support') + ' Gem of level ' + Math.max(su.tier, 1) + ' or higher">' + Math.max(su.tier, 1) + '</i>' : '';
      // socket: the support's picture in a ring, its name, and a box under it that belongs to this one socket
      const slot = skill + '|' + s; const sown = !!(S.player.gemSlots || {})[slot];
      return '<span class="sock' + (sown ? ' on' : '') + (su && su.level > lv ? ' lk' : '') + '" data-act="gemSlot" data-key="' + esc(slot) + '" title="' + tip + 'Click to mark this socket ' + (sown ? 'not filled' : 'filled') + '"><span class="ring">' + gemPic(s, true) + '</span><span class="sn">' + txt + (badge ? ' ' + badge : '') + (ucut ? ' ' + ucut : '') + '</span><span class="scb">' + (sown ? '\u2713' : '') + '</span></span>';
    }).join('');
    const ownSkill = OWN.has(skill.toLowerCase());
    const ga = (window.GEM_ATTRS || {})[skill]; const gat = ga ? ['s', 'd', 'i'][ga.indexOf(Math.max(...ga))] : '';
    return '<div class="gem' + (locked ? ' locked' : '') + '"' + (gat && Math.max(...ga) > 0 ? ' data-attr="' + gat + '"' : '') + '><span class="gs-ico">' + gemPic(skill, false) + '</span><span class="s gpick ' + (ownSkill ? 'own' : 'need') + '" data-act="gem" data-name="' + esc(skill) + '" title="Click to mark ' + (ownSkill ? 'not owned' : 'owned') + '">' + (ownSkill ? '\u2713 ' : '') + esc(skill) + '</span>' +
      (u ? '<i class="ucb" title="Cut from an Uncut ' + ((u.tags || []).includes('persistent') || (u.tags || []).includes('meta') ? 'Spirit' : 'Skill') + ' Gem of level ' + Math.max(u.tier, 1) + ' or higher">' + Math.max(u.tier, 1) + '</i>' : '') +
      (ws ? '<span class="ws">' + esc(ws.replace('set', 'set ')) + '</span>' : '') +
      (isNew && !tag ? '<span class="new">NEW</span>' : '') +
      (tag === 'opt' ? '<span class="optb">optional</span>' : '') +
      (tag === 'swap' ? '<span class="swapb">off if Spirit is short</span>' : '') +
      (u && locked ? '<span class="lvb" title="Unlocks at character level ' + (u.level || 1) + ' (tier ' + u.tier + ' gem)">Lv ' + (u.level || 1) + '</span>' : '') +
      (() => {
        if (locked || !u) return '';
        const cur = GL[skill];
        if (cur == null) return ''; // unknown: Next steps asks for a skills-window scan instead
        if (cur < maxGl) cuts.push({ skill, cur, max: maxGl, row: gemRows.findIndex((g) => g[0] === skill), minion: (u.tags || []).includes('minion') });
        return cur < maxGl ? '<span class="glb behind" title="Gem level ' + cur + ' of ' + maxGl + ' your character level allows">' + cur + '/' + maxGl + '</span>' : '';
      })() +
      (() => {
        const r = !locked && gemReq(skill, lv);
        if (!r || !(r.str || r.dex || r.int)) return '';
        reqs.push(r);
        if (!['str', 'dex', 'int'].some((k) => r[k] && HA.v[k] < r[k])) return ''; // only shown when you're short
        const part = (k, l) => r[k] && HA.v[k] < r[k] ? '<span class="short">' + l + ' ' + r[k] + '</span>' : '';
        return '<span class="reqb" title="Attributes a level ' + r.gemLv + ' gem needs (the highest level you can use now). Yours: Str ' + HA.v.str + ', Dex ' + HA.v.dex + ', Int ' + HA.v.int + (HA.real ? ' (character panel)' : ' (tree and saved gear)') + '.">' + [part('str', 'Str'), part('dex', 'Dex'), part('int', 'Int')].filter(Boolean).join(' ') + '</span>';
      })() +
      (sups.length ? '<div class="sup socks">' + supHtml + '</div>' : '') + '</div>';
  }).join('') + optNotes.map((n) => '<div class="optnote">' + esc(n) + '</div>').join('');

  if (!DASH) $('pinGems').innerHTML = gemRows.map(([skill, sups]) => {
    const u = gi(skill);
    return '<div class="pg' + (u && u.level > lv ? ' locked' : '') + '"><span class="s">' + esc(skill) + '</span>' +
      (u && u.level > lv ? ' <span class="sp">Lv ' + u.level + '</span>' : '') +
      (sups.length ? ' <span class="sp">' + sups.map(esc).join(' · ') + '</span>' : '') + '</div>';
  }).join('') || '<span class="dim">No skills for this stage.</span>';
  // Cut next: main skill (first row) first, then minion gems (higher level also costs less Spirit), then the rest.
  const GP = gemPriority(b);
  const gpi = (s) => { const k = GP ? GP.findIndex((x) => x[0] === s) : -1; return k < 0 ? 99 : k; };
  if (GP) cuts.sort((x, y) => gpi(x.skill) - gpi(y.skill) || x.row - y.row); // the build's own upgrade order
  else cuts.sort((x, y) => (x.row === 0 ? 0 : x.minion ? 1 : 2) - (y.row === 0 ? 0 : y.minion ? 1 : 2) || (y.max - y.cur) - (x.max - x.cur));
  NOW.cut = !viewIdx || viewIdx === S.phaseIdx ? (cuts.length ? 'Cut <b>' + esc(cuts[0].skill) + '</b> to <b>Lv ' + cuts[0].max + '</b> <span class="dim">(now ' + cuts[0].cur + ')</span>' + (cuts.length > 1 ? ' <span class="dim">· then ' + cuts.slice(1, 3).map((c) => esc(c.skill)).join(', ') + '</span>' : '')
    : (gemRows.some(([sk]) => GL[sk] != null) ? null : 'Scan your skills window (open it, Ctrl+Shift+C) so the overlay knows your gem levels')) : NOW.cut;
  GEM_NEED = reqs.length ? { gemLv: reqs[0].gemLv, str: Math.max(...reqs.map((r) => r.str)), dex: Math.max(...reqs.map((r) => r.dex)), int: Math.max(...reqs.map((r) => r.int)), have: HA } : null;
  const ROT = rotationFor(b, gemRows, lv);
  $('rotation').innerHTML = ROT ? '<div class="rotb"><span class="rk">Rotation</span> ' + esc(ROT.basic) + '</div>' +
    '<details class="rotfull"' + (ROT_OPEN ? ' open' : '') + '><summary>Full rotation' + (ROT.auto ? ' <span class="dim">(from the gem list)</span>' : '') + '</summary><ol>' + ROT.full.map((l) => '<li>' + esc(l) + '</li>').join('') + '</ol></details>' : '';
  { const dd = $('rotation').querySelector('details'); if (dd) dd.addEventListener('toggle', () => { ROT_OPEN = dd.open; }); }
  // upgrade first: which of this stage's skills to spend uncut gems and Gemcutter's Prisms on, in order
  if (GP) {
    const have = new Set(gemRows.map((g) => g[0]).filter((s) => { const u = gi(s); return !(u && u.level > lv); }));
    const ord = GP.filter((x) => have.has(x[0]));
    if (ord.length) {
      const top = ord.slice(0, 3);
      $('rotation').insertAdjacentHTML('beforeend', '<div class="gprio"><span class="rk">Upgrade first</span> ' + top.map((x, k) => '<b>' + (k + 1) + '</b> ' + esc(x[0]) + (GL[x[0]] != null ? ' <span class="dim">Lv ' + GL[x[0]] + '</span>' : '')).join(' \u00b7 ') + '</div>' +
        '<details class="rotfull gpfull"' + (GP_OPEN ? ' open' : '') + '><summary>Why this order</summary><ol>' + ord.map((x) => '<li><b>' + esc(x[0]) + '</b>: ' + esc(x[1]) + '</li>').join('') + '</ol><div class="dim">Spend uncut skill gems and Gemcutter\'s Prisms in this order. Buffs and marks barely gain from levels.</div></details>');
      const gd = $('rotation').querySelector('.gpfull'); if (gd) gd.addEventListener('toggle', () => { GP_OPEN = gd.open; });
    }
  }
  renderSpirit(b, ph, gemRows, lv, maxGl, GL, GP);
  // ideal number of each minion for this stage (minion presets), under the skills
  const AR = ((window.ARMY || {})[b.presetId] || {})[String(ph.name).replace(/\s*\(.*$/, '')];
  $('army').innerHTML = AR ? '<div class="armyh">Ideal army <span class="dim">· + means more if your Spirit allows</span></div>' +
    Object.entries(AR).map(([k, v]) => '<div class="armyrow"><span class="an">' + esc(k.replace(/^Skeletal |^Summon /, '')) + '</span><span class="av">' + esc(v) + '</span></div>').join('') : '';
  if (!DASH && $('pinRot')) $('pinRot').innerHTML = ROT ? '<span class="rk">Rotation</span> ' + esc(ROT.basic) : '';
  renderNext(b, idx, lv);
  renderQuests();
  renderBosses();
  renderAtlas();
  renderSynergy(b, idx);
  renderSwap(b);
  if (typeof renderTableSide === 'function') renderTableSide();
  renderGemShop(b, idx, lv, gemRows);
  renderStats();
  applyUi();
  if (RAILQ === 'page' || (RAILQ && pid > 0)) { /* shown once, on the first player's side */ }
  else if (S.lastRecap && !recapShown) { recapShown = true; showRecap(S.lastRecap, true); }
  else if (pid === 0 && !RAILQ && S.ui && !S.ui.tourDone && tourIdx < 0 && !tourStarted) { tourStarted = true; setTimeout(() => tourStep(0), 1200); }
  addHints();
  if (!$('checkBox').classList.contains('hidden')) renderCheck();
  if (!$('settingsBox').classList.contains('hidden')) renderSettings();
  renderUpdate();
  renderCapture();
  document.querySelectorAll('.pcount button').forEach((x) => x.classList.toggle('on', +x.dataset.n === (S.playerCount || 1)));
  renderRes(b, idx);
  resViz();
  renderBosses(); // again, now with this pass's resists for the risk meter
  renderResFix();
  renderVendor(b);
  renderTree(b, idx);

  renderPassives(b, idx);
  renderAscList(b, idx);
  renderAscend(b, idx);
  renderCompact();

  renderAttrs(b, ph, idx);
  renderFlasks(b, lv);
  renderZone();
  renderNow();
  renderLoot();
  renderTv();

  // One compact row per slot: what you wear, how close it is to the guide target, and what it is missing.
  const GC = new Map((S.gearCheck || []).map((g) => [g.slot, g]));
  const slots = Object.keys(ph.gear).sort((x, y) => SLOT_ORDER.indexOf(x) - SLOT_ORDER.indexOf(y));
  const wornSlots = Object.keys(p.equipped || {}).filter((s) => !ph.gear[s] && [].concat(p.equipped[s] || []).filter(Boolean).length);
  const viewing = idx === S.phaseIdx;
  $('gear').innerHTML = slots.concat(wornSlots).map((slot) => {
    const mods = ph.gear[slot] || [];
    const g = GC.get(slot);
    const items = viewing && g && g.items ? g.items : [].concat(p.equipped[slot] || []).filter(Boolean).map((x) => ({ name: x.name || x, base: x.base }));
    const pct = viewing && g ? g.pct : null;
    const miss = new Set(viewing && g && g.missing ? g.missing.map((m) => m.replace(/^!/, '')) : []);
    const tgt = mods.map((m) => {
      const raw = m.replace(/^!/, '');
      if (m.startsWith('U:')) return '<span class="must">' + esc(m.slice(2)) + '</span>';
      const txt = esc(shortMod(raw));
      if (items.length && pct != null) return miss.has(raw) ? '<span class="gmiss">' + txt + '</span>' : '<span class="ghave">' + txt + '</span>';
      return m.startsWith('!') ? '<span class="must">' + txt + '</span>' : txt;
    }).join(', ');
    const RG = slot === 'ring' && p.rings && p.rings.some(Boolean) ? p.rings : null;
    const worn = RG ? RG.map((x, k) => '<span class="dim">Ring ' + (k + 1) + '</span> ' + (x ? '<b class="gname">' + esc(x.name) + '</b>' + (x.base && x.base !== x.name ? ' <span class="dim">' + esc(x.base) + '</span>' : '') + '<span class="x" data-act="unequip" data-slot="ring" data-ring="' + (k + 1) + '" title="Clear ring ' + (k + 1) + '">x</span>' : '<span class="dim">empty</span>')).join('<br>')
      : items.length
      ? items.map((x) => '<b class="gname">' + esc(x.name) + '</b>' + (x.base && x.base !== x.name ? ' <span class="dim">' + esc(x.base) + '</span>' : '')).join(' · ') +
        '<span class="x" data-act="unequip" data-slot="' + slot + '" title="Clear">x</span>'
      : '<span class="dim">nothing saved</span>';
    const bar = pct != null ? '<span class="gbar" title="' + pct + '% of the guide target"><i style="width:' + Math.max(4, Math.min(100, pct)) + '%" class="' + (pct >= 70 ? 'ok' : pct >= 35 ? 'mid' : 'low') + '"></i></span><span class="gpct">' + Math.min(pct, 999) + '%</span>' : '';
    const flags = viewing && g ? (g.wrong ? ' <span class="bad">wrong base</span>' : '') + (g.stale && items.length ? ' <span class="bad" title="Saved ' + (g.savedAt != null ? 'at Lv ' + g.savedAt : 'from an item made for Lv ' + g.lv) + '. Ctrl+C what you wear now, then Ctrl+V.">re-save</span>' : g.old ? ' <span class="warnc">old</span>' : '') : '';
    return '<div class="gear-row grow"><div class="gtop"><span class="slot">' + esc(SLOT_LABEL[slot] || slot) + '</span><span class="gworn">' + worn + '</span>' + (flags ? '<span class="gflags">' + flags + '</span>' : '') + bar + '</div>' +
      (tgt && (pct == null || pct < 70) ? '<div class="gtgt">' + tgt + '</div>' : '') + '</div>';
  }).join('') || '<span class="dim">No gear targets for this phase.</span>';

  renderGearBasic(b, ph);
  renderCompanionGear(ph, b, idx);
  $('gear').insertAdjacentHTML('afterbegin', '<div class="capline">' + CAPTURE_BTN + ' <span class="dim">or anytime: Ctrl+C compares an item, Ctrl+V saves it as worn for P1, Ctrl+Shift+V for P2. Red = missing from the guide target.</span></div>');
  $('tips').innerHTML = (b.tips || []).length ? '<ul class="tips">' + b.tips.map((t) => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '';
  document.querySelector('section[data-sec="tips"]').classList.toggle('hidden', !(b.tips || []).length);
  $('cls').title = b.title + (b.urls ? '\n' + b.urls.join('\n') : '');

  // footer
  const ci = $('charInput');
  if (document.activeElement !== ci) ci.value = p.charName || '';
  if (pid === 0) {
    $('logRow').innerHTML = 'Client.txt: ' + (S.logStatus.ok ? '<span class="ok">reading</span>' : '<span class="bad">not found</span>') +
      '<input id="logInput" type="text" spellcheck="false" placeholder="paste full path to Client.txt" value="' + esc(S.logPath || (S.logStatus.path || '')) + '">';
    $('logInput').addEventListener('change', (e) => act({ type: 'logPath', value: e.target.value }));
  } else {
    $('logRow').textContent = '';
  }
  const gs = S.guides || {};
  $('guideRow').innerHTML = 'Guides: ' + (gs.busy ? 'refreshing...' : gs.fetchedAt ? 'updated ' + ago(gs.fetchedAt) + (gs.stages ? ' (' + gs.stages + ' stages)' : '') : 'using built-in copy') +
    (gs.errors && gs.errors.length ? ' <span class="bad" title="' + esc(gs.errors.join('; ')) + '">(' + gs.errors.length + ' issue' + (gs.errors.length > 1 ? 's' : '') + ')</span>' : '') +
    ' <button class="mini" data-act="refreshGuides">Refresh</button>';
  const fs_ = S.filter || {};
  $('filterRow').innerHTML = 'Loot filter: ' + (fs_.error ? '<span class="bad">' + esc(fs_.error) + '</span>' : fs_.at ? 'saved ' + ago(fs_.at) : fs_.path ? 'up to date' : 'not saved yet') +
    ' <button class="mini" data-act="filter" title="Writes ' + esc(fs_.name || 'Hawk Filter') + '.filter to Documents\\My Games\\Path of Exile 2">Update now</button>' +
    ' <button class="mini" data-act="filterAuto">Auto: ' + (fs_.auto ? 'on' : 'off') + '</button>';
  $('keys').textContent = DASH
    ? S.hotkeys.visible + ': show / hide  ·  tray icon: move to next monitor'
    : S.hotkeys.interact + ': edit / lock  ·  ' + S.hotkeys.visible + ': show / hide  ·  ' + S.hotkeys.collapse + ': collapse';
  $('modeBtn').textContent = DASH ? 'Switch to strips' : 'Switch to dashboard';

  if (lastItem) renderItem(lastItem);
}

// ---------- coming next ----------
function renderNext(b, idx, lv) {
  const nx = b.phases[idx + 1];
  const ph = b.phases[idx];
  if (idx === S.phaseIdx) {
    NOW.prog = NOW.prog || {};
    NOW.prog.stage = [Math.max(0, Math.min(lv, ph.max) - ph.min + 1), ph.max - ph.min + 1];
  }
  if (idx === S.phaseIdx) NOW.stage = nx ? '<b>' + esc(nx.name) + '</b> <span class="dim">' + (nx.min - lv > 0 ? 'in ' + (nx.min - lv) + ' level' + (nx.min - lv === 1 ? '' : 's') : 'now') + (nx.note ? ': ' + esc(nx.note) : '') + '</span>' : null;
  if (!nx) { $('nextAt').textContent = ''; $('next').innerHTML = '<span class="dim">This is the final stage.</span>'; return; }
  const toGo = nx.min - lv;
  $('nextAt').textContent = '· ' + nx.name + (toGo > 0 ? ' starts in ' + toGo + ' level' + (toGo === 1 ? '' : 's') + ' (Lv ' + nx.min + ')' : ' now');
  const cur = new Map(ph.gems.map((g) => [g[0], g[1]]));
  const nxt = new Map(nx.gems.map((g) => [g[0], g[1]]));
  const rows = [];
  for (const [skill, sups] of nxt) {
    const u = (b.gemInfo || {})[skill];
    const lvTxt = u && u.level > 1 ? ' <span class="k">(' + (u.level > lv ? 'needs Lv ' + u.level : 'usable now') + ')</span>' : '';
    if (!cur.has(skill)) rows.push('<div class="nx">+ <b>' + esc(skill) + '</b>' + lvTxt + (sups.length ? ' <span class="k">with ' + sups.map(esc).join(', ') + '</span>' : '') + '</div>');
    else {
      const old = new Set(cur.get(skill));
      const added = sups.filter((s) => !old.has(s));
      const removed = cur.get(skill).filter((s) => !sups.includes(s));
      if (added.length || removed.length) rows.push('<div class="nx">' + esc(skill) + ': ' +
        added.map((s) => '<b>+' + esc(s) + '</b>').join(' ') + (removed.length ? ' <span class="gone">' + removed.map(esc).join(', ') + '</span>' : '') + '</div>');
    }
  }
  for (const skill of cur.keys()) if (!nxt.has(skill)) rows.push('<div class="nx"><span class="gone">' + esc(skill) + '</span> <span class="k">dropped</span></div>');
  const newPass = nx.passives.filter((n) => !ph.passives.includes(n));
  if (newPass.length) rows.push('<div class="nx"><span class="k">Passives:</span> ' + newPass.map((n) => '<b>' + esc(n) + '</b>').join(', ') + '</div>');
  const newAsc = nx.ascendancy.filter((n) => !ph.ascendancy.includes(n));
  if (newAsc.length) rows.push('<div class="nx"><span class="k">Ascendancy:</span> <b>' + newAsc.map(esc).join(', ') + '</b></div>');
  if (nx.note) rows.push('<div class="nx k">' + esc(nx.note) + '</div>');
  $('next').innerHTML = rows.join('') || '<span class="dim">No skill changes at the next stage.</span>';
}

// ---------- passive tree (dashboard) ----------
const TREE = window.POE2_TREE;
const ADJ = new Map();
if (TREE) for (const [a, b] of TREE.edges.concat(TREE.startEdges || [])) {
  if (!ADJ.has(a)) ADJ.set(a, []); if (!ADJ.has(b)) ADJ.set(b, []);
  ADJ.get(a).push(b); ADJ.get(b).push(a);
}
const tv = { scale: 0.05, cx: 0, cy: 0, key: null, user: false, hover: null, guide: new Set(), allGuide: new Set(), taken: new Set(), off: new Set(), refund: new Set(), dist: new Map(), start: null, cls: '' };
const WORLD_R = [26, 44, 60, 40, 0, 50, 26];
const ATTR_NAME = { s: 'Strength', d: 'Dexterity', i: 'Intelligence', a: 'any attribute' };
const RED = '#e0565b';
const ORANGE = '#f0913a';

function nodeName(id, cls) { const n = TREE.nodes[id]; if (!n) return '?'; return (n[7] && n[7][cls] && n[7][cls][0]) || n[3]; }
function nodeStats(id, cls) { const n = TREE.nodes[id]; return (n[7] && n[7][cls] && n[7][cls][1]) || n[4] || []; }

// Distance (in points) from what's taken to every guide node, walking only guide nodes.
function guideDistances(guide, taken, start) {
  const dist = new Map(); const q = [];
  for (const t of taken) { dist.set(t, 0); q.push(t); }
  if (start != null) { dist.set(start, 0); q.push(start); }
  while (q.length) {
    const x = q.shift();
    for (const y of ADJ.get(x) || []) {
      if (dist.has(y) || !guide.has(y)) continue;
      dist.set(y, dist.get(x) + (taken.has(y) ? 0 : 1)); q.push(y);
    }
  }
  return dist;
}

// The guide's tree is finished but you still have points: pick nearby notables that fit the build (its skills' tags
// and its defence), cheapest good ones first, and plan them like guide points so "Take next" and the tree rings work.
const KW = { projectile: [/projectile/i, 3], cold: [/cold|freez|chill/i, 3], bow: [/\bbows?\b|arrow/i, 3], attack: [/attack/i, 2], lightning: [/lightning|shock/i, 3], fire: [/fire|ignite|burn/i, 3],
  minion: [/minion/i, 4], spell: [/spell/i, 2], melee: [/melee|strike/i, 2], physical: [/physical|bleed/i, 2], chaos: [/chaos/i, 2], mark: [/\bmarks?\b/i, 2], herald: [/herald/i, 2] };
function extendPicks(b, taken, spare) {
  const tags = new Set();
  const late = b.phases.slice(-2); // endgame skills only: early leveling skills (Lightning Arrow before Ice Shot) don't count
  for (const ph of late) for (const [sk] of ph.gems || []) for (const t of (((b.gemInfo || {})[sk] || {}).tags || [])) tags.add(String(t).toLowerCase());
  if (/bow|ranger|deadeye/i.test(b.className + ' ' + b.title)) tags.add('bow');
  // gem tags aren't always loaded: read the main skills' names too (first gem row of each stage)
  const mains = late.map((ph) => ((ph.gems || [])[0] || [])[0] || '').join(' ') + ' ' + b.title;
  const NAME = [[/ice|frost|freez|cold|glacial/i, ['cold']], [/arrow|shot|snipe|barrage|tornado|bow/i, ['bow', 'projectile', 'attack']], [/lightning|storm|shock|spark|volt/i, ['lightning']],
    [/fire|flame|burn|ember|infernal|ash/i, ['fire']], [/skelet|minion|legion|raging spirit|summon/i, ['minion']], [/slash|strike|blade|cyclone|sword/i, ['melee', 'attack', 'physical']]];
  for (const [re, ts] of NAME) if (re.test(mains)) ts.forEach((t) => tags.add(t));
  const rules = [...tags].filter((t) => KW[t]).map((t) => KW[t]);
  const def = String(b.defence || '').toLowerCase();
  // things this build doesn't do count against a node
  const NOT = { melee: /melee|parr(y|ied)|strike range/i, minion: /minion|companion/i, spell: /\bspells?\b/i, fire: /ignite|fire damage/i, chaos: /poison|chaos/i, physical: /bleed/i };
  for (const [t, re] of Object.entries(NOT)) if (!tags.has(t)) rules.push([re, -6]);
  rules.push([/shield|block|totem|mace|sword|axe|dagger|spear|quarterstaff|crossbow|wand|staff/i, /bow/.test([...tags].join(' ')) ? -4 : 0]);
  rules.push([/to maximum life|increased maximum life/i, 2], [/resistance/i, 1], [/damage|critical|speed/i, 1]);
  if (/evasion/.test(def)) rules.push([/evasion/i, 2]); if (/energy/.test(def)) rules.push([/energy shield/i, 2]); if (/armour/.test(def)) rules.push([/armour/i, 2]);
  const score = (n) => { const st = nodeStats(n, b.className).join(' '); return rules.reduce((a, [re, w]) => a + (re.test(st) ? w : 0), 0); };
  const have = new Set(taken); const picks = []; let left = spare;
  while (left > 0 && picks.length < 6) {
    // 0-1 BFS from everything taken: cost = untaken nodes on the way, other classes' starts and masteries skipped
    const cost = new Map(), par = new Map(), dq = [];
    for (const t of have) { cost.set(t, 0); dq.push(t); }
    while (dq.length) {
      const x = dq.shift();
      for (const y of ADJ.get(x) || []) {
        const ny = TREE.nodes[y]; if (!ny || ny[2] === 4 || ny[2] === 5) continue;
        const c = cost.get(x) + (have.has(y) ? 0 : 1);
        if (cost.has(y) && cost.get(y) <= c) continue;
        cost.set(y, c); par.set(y, x); if (have.has(y)) dq.unshift(y); else dq.push(y);
      }
    }
    let best = null;
    for (const [n, c] of cost) {
      if (have.has(n) || c > left || c > 6 || TREE.nodes[n][2] !== 1) continue;
      const s = score(n); if (s < 4) continue;
      const v = s / (c + 1); // damage-heavy picks beat cheap side nodes
      if (!best || v > best.v) best = { n, c, v, s };
    }
    if (!best) break;
    const path = []; for (let x = best.n; x != null && !have.has(x); x = par.get(x)) path.push(x);
    path.forEach((x) => have.add(x));
    picks.push({ n: best.n, cost: path.length, path }); left -= path.length;
  }
  return picks;
}
function computeTreeState(b, idx) {
  const ph = b.phases[idx];
  tv.cls = b.className;
  tv.start = TREE && TREE.starts ? TREE.starts[b.className] : null;
  tv.guide = new Set(ph.tree ? ph.tree.main.filter((n) => TREE.nodes[n]) : []); // skip ids this tree data doesn't have (ascendancy-locked or newer nodes)
  tv.allGuide = new Set(b.phases.flatMap((p) => (p.tree ? p.tree.main : [])));
  tv.taken = new Set(S.player.taken || []);
  tv.off = new Set([...tv.taken].filter((n) => !tv.allGuide.has(n)));
  // Respec: taken nodes this stage's tree no longer uses (other stages use them, so not "off guide").
  // Nodes a later stage still uses aren't refunds: you're just ahead of the guide.
  const later = new Set(b.phases.slice(idx + 1).flatMap((p) => (p.tree ? p.tree.main : [])));
  tv.refund = new Set(ph.tree ? [...tv.taken].filter((n) => !tv.guide.has(n) && !later.has(n) && !tv.off.has(n) && TREE.nodes[n] && TREE.nodes[n][2] !== 5) : []);
  tv.attr = Object.fromEntries(((ph.tree && ph.tree.attr) || []).map(([n, a]) => [n, a]));
  // Every point this stage lists is taken but you still have points: plan from the next stages' trees.
  tv.ahead = null;
  tv.stageSize = tv.guide.size; tv.stageTaken = [...tv.guide].filter((n) => tv.taken.has(n)).length;
  if (ph.tree && tv.stageTaken >= tv.guide.size) {
    for (const nx of b.phases.slice(idx + 1)) {
      if (!nx.tree) continue;
      const extra = nx.tree.main.filter((n) => !tv.taken.has(n) && TREE.nodes[n]);
      if (!extra.length) continue;
      extra.forEach((n) => tv.guide.add(n));
      for (const [n, a] of nx.tree.attr || []) if (!(n in tv.attr)) tv.attr[n] = a;
      tv.ahead = nx.name;
      break;
    }
  }
  tv.extend = null;
  if (ph.tree && !tv.ahead && tv.stageTaken >= tv.guide.size && idx === S.phaseIdx) {
    const TD = treeDrift();
    const spare = TD.unspent != null ? TD.unspent : TD.max - TD.taken;
    if (spare > 0) { tv.extend = { spare, picks: extendPicks(b, tv.taken, spare) }; for (const p of tv.extend.picks) p.path.forEach((x) => tv.guide.add(x)); }
  }
  tv.dist = guideDistances(tv.guide, tv.taken, tv.start);
}

// Tracked tree vs what the game allows: one point per level after 1, plus 2 weapon set points per Book quest done.
// The last passive-tree scan (Ctrl+Shift+C) tells us the unspent points; without one we can only check the upper bound.
function treeDrift() {
  const lv = S.player.level || 1;
  const wsp = (S.quests || []).filter((q) => q.done && /Weapon Set Passive/.test(q.reward)).length * 2;
  const max = lv - 1 + wsp;
  const taken = (S.player.taken || []).length;
  const tp = S.player.treePoints;
  const fresh = tp && tp.unspent != null && Date.now() - tp.at < 6 * 3600e3 && (!tp.level || tp.level === lv);
  const unspent = fresh ? tp.unspent : null;
  const diff = taken + (unspent || 0) - max; // > 0: overlay counts points the game took back; < 0 (with a scan): it missed some
  return { max, taken, unspent, diff, fresh, scanAt: tp && tp.at };
}

// Passives by level: walk the stage's guide points from what you have, one at a time, always toward the nearest
// notable not taken yet (the same rule as "Take next"). Guides give one tree per stage, so this order is the overlay's.
let PBL_OPEN = false;
function passiveOrder(guide, taken, start, attr, cls, limit) {
  const have = new Set(taken); if (start != null) have.add(start);
  const bfs = (src) => { const d = new Map(); const q = []; for (const x of src) { d.set(x, 0); q.push(x); } while (q.length) { const x = q.shift(); for (const y of ADJ.get(x) || []) { if (d.has(y) || !guide.has(y)) continue; d.set(y, d.get(x) + 1); q.push(y); } } return d; };
  const out = [];
  while (out.length < limit) {
    const cand = [...guide].filter((n) => !have.has(n) && (ADJ.get(n) || []).some((y) => have.has(y)));
    if (!cand.length) break;
    const d = bfs(have);
    const tgt = [...guide].filter((n) => !have.has(n) && TREE.nodes[n][2] === 1 && d.has(n)).sort((a, c) => d.get(a) - d.get(c))[0];
    const dt = tgt != null ? bfs([tgt]) : new Map();
    cand.sort((a, c) => (dt.get(a) ?? 99) - (dt.get(c) ?? 99));
    const n = cand[0]; have.add(n);
    const x = TREE.nodes[n];
    out.push({ n, big: x[2] === 1 || x[2] === 2, label: x[2] === 6 && attr[n] ? '+' + ATTR_NAME[attr[n]] : nodeName(n, cls) });
  }
  return out;
}
function renderPassives(b, idx) {
  const ph = b.phases[idx];
  const live = idx === S.phaseIdx;
  if (live) { NOW.passive = null; NOW.refund = null; NOW.buildEnd = null; }
  const el = $('passives');
  if (!TREE || !ph.tree) { renderTicks('passives', 'p', ph.passives, 5, 'passCount'); return; }
  computeTreeState(b, idx);
  const takenInGuide = tv.stageTaken, stageSize = tv.stageSize;
  const TD = treeDrift();
  $('passCount').textContent = takenInGuide + '/' + stageSize + ' guide points' + (TD.unspent != null ? ' · ' + TD.unspent + ' unspent' : '') + (tv.ahead ? ' · planning ahead' : '') + (S.player.tracking ? '' : ' · waiting for log');
  if (live) {
    NOW.drift = null;
    const dr = S.player.treeDrift;
    if (dr && Date.now() - dr.at < 3 * 3600e3) NOW.drift = 'You just took <b>' + esc(dr.name) + '</b> again, so the game refunded it earlier without logging it. Other refunds may be missing too: check the tree and Ctrl+click any node you no longer have.';
  }
  if (live) { NOW.prog = NOW.prog || {}; NOW.prog.pass = [takenInGuide, stageSize]; NOW.passStat = { taken: takenInGuide, size: stageSize, refund: tv.refund.size, off: tv.off.size }; }
  const big = [...tv.guide].filter((n) => !tv.taken.has(n) && [1, 2, 3].includes(TREE.nodes[n][2]));
  big.sort((x, y) => (tv.dist.get(x) ?? 99) - (tv.dist.get(y) ?? 99));
  const nextSmall = [...tv.guide].filter((n) => !tv.taken.has(n) && tv.dist.get(n) === 1);
  const rows = [];
  if (tv.ahead) rows.push('<div class="pahead dim">This stage\u2019s points are all taken. Next points come from <b>' + esc(tv.ahead) + '</b>.</div>');
  if (nextSmall.length) {
    const names = {};
    for (const n of nextSmall) { const nm = TREE.nodes[n][2] === 6 && tv.attr[n] ? '+' + ATTR_NAME[tv.attr[n]] : nodeName(n, tv.cls); names[nm] = (names[nm] || 0) + 1; }
    rows.push('<div class="pnext"><span class="k">Take next:</span> ' + Object.entries(names).map(([k, c]) => esc(k) + (c > 1 ? ' x' + c : '')).join(', ') + '</div>');
    if (live) NOW.passive = 'Take ' + Object.entries(names).slice(0, 3).map(([k, c]) => '<b>' + esc(k) + '</b>' + (c > 1 ? ' x' + c : '')).join(', ');
  }
  if (live && !NOW.passive && big.length) NOW.passive = 'Head toward <b>' + esc(nodeName(big[0], tv.cls)) + '</b>';
  // end of the build: last stage reached and its tree finished, so it's time for an endgame guide or another build
  if (live && ph.tree && idx === b.phases.length - 1 && tv.stageTaken >= tv.stageSize && !tv.ahead) {
    const urls = [].concat(b.urls || [], b.url || []);
    const lev = urls.find((u) => /-leveling(-guide)?\/?$/i.test(u));
    const endUrl = lev ? lev.replace(/-leveling(-guide)?\/?$/i, '') : null;
    NOW.buildEnd = 'You\u2019ve reached the end of <b>' + esc(b.title) + '</b>. ' + (endUrl && !urls.includes(endUrl) ? 'This is a leveling guide: load its endgame guide <span class="dim">(' + esc(endUrl.replace(/^https:\/\/(www\.)?/, '')) + ')</span> or another build.' : 'Time to move to an endgame build.') +
      ' <span class="dim">Spare points go to nearby notables meanwhile.</span> <button class="mini" data-act="changeOpen">Change build</button>';
  }
  if (live && tv.refund.size) NOW.refund = 'Refund <b>' + tv.refund.size + '</b> point' + (tv.refund.size > 1 ? 's' : '') + ' this stage no longer uses';
  const limit = DASH ? 10 : 5;
  if (!tv.extend) rows.push(...big.slice(0, limit).map((n) => {
    const d = tv.dist.get(n);
    return '<div class="prow">' + pinBtn('node', n, nodeName(n, tv.cls)) + '<span class="pn">' + esc(nodeName(n, tv.cls)) + '</span><span class="pd">' + (d == null ? 'not linked yet' : d + ' pt' + (d === 1 ? '' : 's')) + '</span></div>';
  }));
  if (!tv.extend && big.length > limit) rows.push('<div class="more">+' + (big.length - limit) + ' more notables</div>');
  const doneBig = [...tv.guide].filter((n) => tv.taken.has(n) && [1, 2].includes(TREE.nodes[n][2])).map((n) => nodeName(n, tv.cls));
  if (doneBig.length) rows.push('<details class="pdoned"><summary>Taken (' + doneBig.length + ')</summary><div class="pdone">' + doneBig.map(esc).join(', ') + '</div></details>');
  if (tv.refund.size) {
    const names = {};
    for (const n of tv.refund) { const nm = nodeName(n, tv.cls); names[nm] = (names[nm] || 0) + 1; }
    rows.unshift('<div class="prefund"><b>Respec: refund ' + tv.refund.size + ' point' + (tv.refund.size > 1 ? 's' : '') + '</b> this stage no longer uses: ' +
      Object.entries(names).map(([k, c]) => esc(k) + (c > 1 ? ' x' + c : '')).join(', ') + '. Then take the next points below.</div>');
  }
  if (tv.off.size) rows.push('<div class="poff">Off guide: ' + [...tv.off].map((n) => esc(nodeName(n, tv.cls))).join(', ') + '</div>');
  if (tv.extend) rows.unshift('<div class="pext"><b>Guide tree done.</b> You have ' + tv.extend.spare + ' spare point' + (tv.extend.spare > 1 ? 's' : '') + (tv.extend.picks.length ? '. Good picks near your tree for this build (marked on the tree):' : ', and nothing close by fits this build well: save them for when the guide updates.') + '</div>' +
    tv.extend.picks.map((p) => '<div class="prow" title="' + esc(nodeStats(p.n, tv.cls).join(' \u00b7 ')) + '"><span class="pn">' + esc(nodeName(p.n, tv.cls)) + ' <span class="dim">' + esc(nodeStats(p.n, tv.cls).join(' \u00b7 ').slice(0, 70)) + '</span></span><span class="pd">' + p.cost + ' pt' + (p.cost === 1 ? '' : 's') + '</span></div>').join(''));
  // level-by-level list for the rest of this stage
  {
    const TDp = treeDrift();
    const spare = Math.max(0, TDp.unspent != null ? TDp.unspent : TDp.max - TDp.taken);
    const order = passiveOrder(tv.guide, tv.taken, tv.start, tv.attr, tv.cls, 60);
    if (order.length) {
      const lv0 = S.player.level || 1; const live2 = idx === S.phaseIdx;
      const lines = []; let k = 0;
      // group runs of points that land on one label ("now" or a level) into one line
      const at = (i) => (live2 && i < spare ? 'Now' : 'Lv ' + (live2 ? lv0 + 1 + (i - spare) : Math.max(ph.min || 1, 2) + i));
      while (k < order.length) {
        const lab = at(k); const grp = [];
        while (k < order.length && at(k) === lab) grp.push(order[k++]);
        const names = {}; for (const g of grp) { const t = g.big ? '<b>' + esc(g.label) + '</b>' : esc(g.label); names[t] = (names[t] || 0) + 1; }
        lines.push('<li><span class="pbl">' + lab + '</span> ' + Object.entries(names).map(([t, c]) => t + (c > 1 ? ' x' + c : '')).join(', ') + '</li>');
      }
      rows.push('<details class="rotfull pbylvl"' + (PBL_OPEN ? ' open' : '') + '><summary>Passives by level (' + order.length + ' points)</summary><ol class="pblist">' + lines.join('') + '</ol>' +
        '<div class="dim">The guide gives one tree for this stage, so this order is the overlay\u2019s: each point heads for the nearest notable. Weapon set points from the book quests take the next lines early.</div></details>');
    }
  }
  if (!big.length && !nextSmall.length && !tv.extend) rows.push('<span class="dim">' + (tv.ahead ? 'Nothing linked yet from the next stage.' : 'Every guide point in this build is taken.') + '</span>');
  el.innerHTML = rows.join('');
  { const pd = el.querySelector('.pbylvl'); if (pd) pd.addEventListener('toggle', () => { PBL_OPEN = pd.open; }); }
}

function renderTree(b, idx) {
  if (!TREE) return;
  if (!DASH) { renderMiniTree(b, idx); return; }
  const ph = b.phases[idx];
  computeTreeState(b, idx);
  const key = pid + ':' + idx + ':' + tv.guide.size + ':' + $('tree').clientHeight;
  $('treeCount').textContent = ph.tree ? '· ' + tv.stageTaken + ' of ' + tv.stageSize + ' taken' + (tv.ahead ? ', next from ' + tv.ahead : '') + (tv.refund.size ? ', ' + tv.refund.size + ' to refund' : '') + (tv.off.size ? ', ' + tv.off.size + ' off guide' : '') : '· no tree for this stage';
  if (tv.key !== key) { tv.key = key; tv.user = false; fitTree(); tv.nextKey = null; }
  tv.takenN = tv.taken.size; // taking a point no longer resets the view (hold still)
  tv.routeNow = ph.tree ? treeRoute() : { list: [], edges: [] };
  drawTree();
  // Auto-center on the next passive to take whenever it changes (unless you have moved the view yourself).
  const nk = tv.routeNow.list.map((o) => o.n).join(',') || nextNodes().join(',');
  // first time on a stage: frame the next points; after that the zoom never changes, and the view only glides over
  // when the next point is off screen
  if (nk && nk !== tv.nextKey && RAILQ !== 'page') { // the center rail's Full tree keeps the whole tree in view
    const first = tv.nextKey == null && !tv.user;
    tv.nextKey = nk;
    setTimeout(() => (first ? focusNext(true) : panToNext()), 300);
  }
}

// Strips: a small, fixed view of the build that is always on screen. Not interactive (the strip is click-through).
function renderMiniTree(b, idx) {
  const ph = b.phases[idx];
  computeTreeState(b, idx);
  const TDm = treeDrift();
  $('miniCount').textContent = ph.tree ? 'Tree: ' + tv.stageTaken + ' of ' + tv.stageSize + ' taken' + (TDm.unspent ? ', ' + TDm.unspent + ' unspent' : '') + (S.player.treeDrift && Date.now() - S.player.treeDrift.at < 3 * 3600e3 ? ', may be out of sync' : '') + (tv.refund.size ? ', ' + tv.refund.size + ' to refund' : '') + (tv.off.size ? ', ' + tv.off.size + ' off guide' : '') : 'No tree for this stage';
  const keep = { cx: tv.cx, cy: tv.cy, scale: tv.scale };
  fitTree('miniTree');
  drawTree('miniTree');
  Object.assign(tv, keep);
}

function nextNodes() {
  if (!tv.guide) return [];
  const near = [...tv.guide].filter((n) => !tv.taken.has(n) && tv.dist.get(n) === 1);
  if (near.length > 1) {
    // Next points can sit on opposite sides of the tree. Zoom to the one heading toward the closest notable
    // (plus any others right next to it), never to the empty space between them.
    const big = [...tv.guide].filter((n) => !tv.taken.has(n) && [1, 2, 3].includes(TREE.nodes[n][2]) && tv.dist.get(n) != null).sort((x, y) => tv.dist.get(x) - tv.dist.get(y));
    const goal = big.length ? TREE.nodes[big[0]] : null;
    const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
    const pick = goal ? near.slice().sort((x, y) => d2(TREE.nodes[x], goal) - d2(TREE.nodes[y], goal))[0] : near[0];
    const P = TREE.nodes[pick];
    return near.filter((n) => d2(TREE.nodes[n], P) < 1400 * 1400);
  }
  if (near.length) return near;
  const rest = [...tv.guide].filter((n) => !tv.taken.has(n) && tv.dist.get(n) != null).sort((a, b) => tv.dist.get(a) - tv.dist.get(b));
  return rest.slice(0, 1);
}
let focusAnim = 0;
// ---------- close-up route (Al's "Close-up" tree view) ----------
// The next points to take, in the overlay's order (passiveOrder), up to and including the next notable.
function treeRoute() {
  if (!tv.guide || !tv.guide.size) return { list: [], edges: [] };
  const all = passiveOrder(tv.guide, tv.taken, tv.start, tv.attr || {}, tv.cls, 40);
  const k = all.findIndex((o) => o.big);
  const list = (k >= 0 ? all.slice(0, k + 1) : all.slice(0, 12)).map((o, i) => Object.assign({ i: i + 1 }, o));
  const have = new Set([...tv.taken]); if (tv.start != null) have.add(tv.start);
  const edges = [];
  for (const o of list) { const p = (ADJ.get(o.n) || []).filter((y) => have.has(y)).pop(); if (p != null) edges.push([p, o.n]); have.add(o.n); }
  return { list, edges };
}
function routeView(w, h) {
  const R = tv.routeNow || treeRoute();
  if (!R.list.length) return null;
  let ids = R.list.map((o) => o.n); if (R.edges[0]) ids.unshift(R.edges[0][0]);
  const fit = (ids) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const i of ids) { const p = TREE.nodes[i]; x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } const pad = 330; x0 -= pad; x1 += pad; y0 -= pad; y1 += pad; return { scale: Math.min(ids.length <= 2 ? 0.25 : 0.6, w / (x1 - x0), h / (y1 - y0)), cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }; }; // one point: no closer than 0.25
  let v = fit(ids);
  // a long route: if points crowd closer than ~22px, show the first few and let the inset show the rest
  const minGap = () => { let m = 1e9; for (let i = 1; i < ids.length; i++) { const a = TREE.nodes[ids[i - 1]], b = TREE.nodes[ids[i]]; m = Math.min(m, Math.hypot(a[0] - b[0], a[1] - b[1]) * v.scale); } return m; };
  while (ids.length > 3 && minGap() < 22) { ids = ids.slice(0, Math.max(3, Math.ceil(ids.length / 2))); v = fit(ids); }
  return v;
}
// Slide (same zoom) so the next points are on screen; does nothing when they already are.
function panToNext() {
  const ids = nextNodes(); const { w, h } = treeCanvas(); if (!ids.length || !w) return;
  const pts = ids.map((n) => TREE.nodes[n]).filter(Boolean); if (!pts.length) return;
  const m = 50;
  const off = pts.some((p) => { const [x, y] = toScreen(p[0], p[1], w, h); return x < m || y < m || x > w - m || y > h - m; });
  if (!off) return;
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  const from = { cx: tv.cx, cy: tv.cy }, t0 = performance.now(), dur = 450, my = ++focusAnim;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const step = (now) => {
    if (my !== focusAnim) return;
    const k = reduce ? 1 : 1 - Math.pow(1 - Math.min(1, (now - t0) / dur), 3);
    tv.cx = from.cx + (cx - from.cx) * k; tv.cy = from.cy + (cy - from.cy) * k; drawTree();
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function focusNext(auto) {
  const ids = nextNodes();
  const { w, h } = treeCanvas();
  if (!ids.length || !w) { if (!auto) toast('Nothing left to take on this stage'); return; }
  const pts = ids.map((n) => TREE.nodes[n]).filter(Boolean);
  if (tv.start != null && TREE.nodes[tv.start]) { /* keep the start out: center on what to take */ }
  let cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  let target = Math.max(tv.scale, Math.min(w, h) / 3200);
  const RV = routeView(w, h); if (RV) { cx = RV.cx; cy = RV.cy; target = RV.scale; } // close-up: frame the numbered route
  const from = { cx: tv.cx, cy: tv.cy, scale: tv.scale };
  const t0 = performance.now(), dur = 600, my = ++focusAnim;
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const step = (now) => {
    if (my !== focusAnim) return;
    const k = ease(Math.min(1, (now - t0) / dur));
    tv.cx = from.cx + (cx - from.cx) * k; tv.cy = from.cy + (cy - from.cy) * k; tv.scale = from.scale + (target - from.scale) * k;
    drawTree();
    if (k < 1) requestAnimationFrame(step); else if (!auto) tv.user = true;
  };
  requestAnimationFrame(step);
}

// The numbered route on top of the tree: soft glow, a bright line, numbered points (last to first so low numbers
// stay on top), the notable as an octagon with a ring, names next to each point. Light looks use the want color.
let ROUTE_FS = 1; // route numbers and names scale up on the shared table board (bigger text there)
function drawRoute(ctx, w, h, P, R) {
  const F = RAILQ === 'page' ? Math.max(1, (parseFloat(document.documentElement.style.fontSize) || 23) / 14) : ROUTE_FS;
  const look = document.body.dataset.look || 'classic';
  const light = look === 'vellum' || look === 'comic', rail = !!P.rail;
  const fam = rail ? '"Hanken Grotesk", "Segoe UI", sans-serif' : 'Segoe UI, sans-serif';
  const line = rail && light ? P.ltext : light ? P.want : '#fffbe9', numC = light ? P.gfill : '#1b1405';
  const hexa = (c, a) => { const m = /^#(..)(..)(..)$/.exec(c); return m ? 'rgba(' + parseInt(m[1], 16) + ',' + parseInt(m[2], 16) + ',' + parseInt(m[3], 16) + ',' + a + ')' : c; };
  const glow = P.taken && P.taken[0] === '#' ? P.taken : '#e3a54a';
  if (R.edges.length) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [lw, a] of rail ? [] : [[26, 0.1], [18, 0.14], [12, 0.22]]) { ctx.lineWidth = lw; ctx.strokeStyle = hexa(glow, light ? a * 1.3 : a); ctx.beginPath(); for (const [a0, b0] of R.edges) edgePath(ctx, a0, b0, w, h); ctx.stroke(); }
    ctx.lineWidth = P.closeup > 1 ? 8 : 5; ctx.strokeStyle = line; ctx.beginPath(); for (const [a0, b0] of R.edges) edgePath(ctx, a0, b0, w, h); ctx.stroke();
  }
  const pt = (n) => toScreen(TREE.nodes[n][0], TREE.nodes[n][1], w, h);
  const oct = (x, y, r) => { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); };
  const few = R.list.length > 6;
  [...R.list].reverse().forEach((o) => {
    const [x, y] = pt(o.n); if (x < -30 || y < -30 || x > w + 30 || y > h + 30) return;
    const last = o.big;
    const r = (last ? (few ? 14 : 18) : (few ? 9.5 : 12)) * F;
    if (last && rail) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = line; ctx.fill(); } // round, like the sockets
    else if (last) { for (const [k, a] of [[1.9, 0.12], [1.55, 0.2], [1.25, 0.3]]) { ctx.beginPath(); ctx.arc(x, y, r * k, 0, 7); ctx.fillStyle = hexa(glow, a); ctx.fill(); } oct(x, y, r); ctx.fillStyle = line; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = glow; ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = line; ctx.fill(); }
    ctx.fillStyle = numC; ctx.font = '700 ' + Math.round(((last ? 18 : 14) - (few ? 4 : 0)) * F) + 'px ' + fam; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(o.i), x, y + 1);
  });
  // names: route points small, the notable big and bold; each label takes the free side (right, left, below, above)
  ctx.textAlign = 'left';
  const boxes = R.list.map((o) => { const [x, y] = pt(o.n); const r = (o.big ? 20 : 13) * F; return [x - r, y - r, x + r, y + r]; });
  { const ic = insetCorner(R, w, h); const iw = 126, ih = 104; const ix = ic === 'br' ? w - iw - 8 : 8, iy = ic === 'tl' ? 8 : h - ih - 8; boxes.push([ix, iy, ix + iw, iy + ih], [ix, iy, ix + iw, iy + ih]); } // keep labels off the inset
  const hit = (b) => boxes.reduce((s2, q) => { const ox = Math.min(b[2], q[2]) - Math.max(b[0], q[0]), oy = Math.min(b[3], q[3]) - Math.max(b[1], q[1]); return s2 + (ox > 0 && oy > 0 ? ox * oy : 0); }, 0);
  [...R.list].sort((a2, b2) => (b2.big ? 1 : 0) - (a2.big ? 1 : 0)).forEach((o) => {
    const [x, y] = pt(o.n); if (x < 0 || y < 0 || x > w || y > h) return;
    const big = o.big; const fs = Math.round((big ? 17 : 13) * F);
    ctx.font = (big ? '700 ' : '400 ') + fs + 'px ' + fam;
    const tw = ctx.measureText(o.label).width + 8, th = fs + 6, r = (big ? 24 : 15) * F;
    const cands = [[x + r, y - th / 2], [x - r - tw, y - th / 2], [x - tw / 2, y + r], [x - tw / 2, y - r - th], [x + r, y + r * 0.4], [x - r - tw, y + r * 0.4], [x + r, y - r - th * 0.6], [x - r - tw, y - r - th * 0.6]]
      .filter(([bx, by]) => bx >= 2 && by >= 2 && bx + tw <= w - 2 && by + th <= h - 2);
    if (!cands.length) return;
    let best = cands[0], bs = 1e12; for (const c2 of cands) { const sc = hit([c2[0], c2[1], c2[0] + tw, c2[1] + th]) + (P.closeup > 1 ? 4000 * Math.max(0, Math.hypot(Math.max(Math.abs(c2[0] - w / 2), Math.abs(c2[0] + tw - w / 2)) / (w / 2), (c2[1] + th / 2 - h / 2) / (h / 2)) - 0.7) : 0); if (sc < bs) { bs = sc; best = c2; } }
    if (!big && bs > 120) return; // a small label that would cover a number is left out (hover still names it)
    const [bx, by] = best; boxes.push([bx, by, bx + tw, by + th]);
    ctx.fillStyle = P.lbg; if (rail) { ctx.beginPath(); ctx.roundRect(bx, by, tw, th, th / 2); ctx.fill(); } else ctx.fillRect(bx, by, tw, th);
    ctx.fillStyle = big ? (light ? P.ltext : '#fffbe9') : P.ltext; ctx.textBaseline = 'middle'; ctx.fillText(o.label, bx + 4, by + th / 2);
  });
  if (F !== 1) return; // board tree (shared table): no inset or footer
  drawInset(P, R);
  treeFooter(R, w, h);
}
function insetCorner(R, W, H) {
  const iw = 126, ih = 104;
  const route = R.list.map((o) => toScreen(TREE.nodes[o.n][0], TREE.nodes[o.n][1], W, H));
  const under = (left, top) => route.some(([x, y]) => x > left - 30 && x < left + iw + 30 && y > top - 30 && y < top + ih + 30);
  if (!under(W - iw - 8, H - ih - 8)) return 'br';
  return !under(8, H - ih - 8) ? 'bl' : !under(8, 8) ? 'tl' : 'br';
}
// Inset: the whole guide tree small, with the current view outlined; moves to a free corner if the route runs under it.
function drawInset(P, R) {
  const c = $('treeInset'); if (!c) return;
  const main = $('tree'); const W = main.clientWidth, H = main.clientHeight;
  const iw = 126, ih = 104;
  c.dataset.corner = insetCorner(R, W, H);
  const dpr = window.devicePixelRatio || 1; c.width = iw * dpr; c.height = ih * dpr;
  const ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, iw, ih);
  ctx.fillStyle = P.gfill; ctx.fillRect(0, 0, iw, ih);
  const ids = [...tv.guide, ...tv.taken]; if (tv.start != null) ids.push(tv.start);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const i of ids) { const p = TREE.nodes[i]; if (!p) continue; x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const pad = 600; x0 -= pad; x1 += pad; y0 -= pad; y1 += pad;
  const s = Math.min(iw / (x1 - x0), ih / (y1 - y0)), ox = (iw - (x1 - x0) * s) / 2, oy = (ih - (y1 - y0) * s) / 2;
  const m = (p) => [(p[0] - x0) * s + ox, (p[1] - y0) * s + oy];
  tv.insetMap = { x0, y0, s, ox, oy };
  for (const i of ids) { const p = TREE.nodes[i]; if (!p) continue; const [x, y] = m(p); const t = tv.taken.has(i);
    ctx.beginPath(); ctx.arc(x, y, t ? 1.8 : 1.4, 0, 7); ctx.fillStyle = tv.refund.has(i) || tv.off.has(i) ? RED : t ? P.taken : P.want; ctx.globalAlpha = t ? 1 : 0.6; ctx.fill(); ctx.globalAlpha = 1; }
  for (const o of R.list) { const [x, y] = m(TREE.nodes[o.n]); ctx.beginPath(); ctx.arc(x, y, o.big ? 3.2 : 2, 0, 7); ctx.fillStyle = '#fffbe9'; ctx.fill(); }
  const a = m([tv.cx - W / 2 / tv.scale, tv.cy - H / 2 / tv.scale]), b = m([tv.cx + W / 2 / tv.scale, tv.cy + H / 2 / tv.scale]);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
}
// Footer under the tree: points to the next notable, its name and stats; refunds outside the view.
function treeFooter(R, w, h) {
  const el = $('treeFoot'); if (!el) return;
  const last = R.list.find((o) => o.big);
  const out = [...tv.refund].filter((n) => { const p = TREE.nodes[n]; if (!p) return false; const [x, y] = toScreen(p[0], p[1], w, h); return x < 0 || y < 0 || x > w || y > h; }).length;
  const stats = last ? nodeStats(last.n, tv.cls).map((t) => String(t).replace(/\[([^\]|]*\|)?([^\]]*)\]/g, '$2').replace(/\n/g, '. ')).join(' \u00b7 ') : '';
  el.innerHTML = (last ? '<div class="tf-n"><b>' + last.i + '</b><span>point' + (last.i > 1 ? 's' : '') + '</span></div><div class="tf-t"><b>' + esc(last.label) + '</b><div class="dim">' + esc(stats) + '</div></div>'
    : R.list.length ? '<div class="tf-t"><b>' + R.list.length + ' more point' + (R.list.length > 1 ? 's' : '') + '</b> <span class="dim">no notable left on this route</span></div>' : '<div class="tf-t dim">Every point on this stage is taken.</div>') +
    (out ? '<div class="tf-r">' + out + ' to refund outside this view (red in the inset)</div>' : '') +
    '<div class="tf-note dim">Numbers are the overlay\u2019s order: the guide gives one tree per stage.</div>';
}
function treeCanvas(id) {
  const c = $(id || 'tree');
  const dpr = window.devicePixelRatio || 1;
  const w = c.clientWidth, h = c.clientHeight;
  if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
  return { c, ctx: c.getContext('2d'), w, h, dpr };
}

function fitTree(id) {
  const { w, h } = treeCanvas(id);
  if (!w || !h) return;
  const ids = [...tv.guide, ...tv.taken];
  if (tv.start != null) ids.push(tv.start);
  let pts = ids.map((id) => TREE.nodes[id]).filter(Boolean);
  if (!pts.length) pts = [[TREE.bounds[0], TREE.bounds[1]], [TREE.bounds[2], TREE.bounds[3]]];
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of pts) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
  const pad = 500;
  x0 -= pad; y0 -= pad; x1 += pad * 2.2; y1 += pad;
  tv.scale = Math.min(w / (x1 - x0), h / (y1 - y0));
  tv.cx = (x0 + x1) / 2; tv.cy = (y0 + y1) / 2;
}

const toScreen = (x, y, w, h) => [(x - tv.cx) * tv.scale + w / 2, (y - tv.cy) * tv.scale + h / 2];

function edgePath(ctx, a, b, w, h) {
  const A = TREE.nodes[a], B = TREE.nodes[b];
  const [ax, ay] = toScreen(A[0], A[1], w, h), [bx, by] = toScreen(B[0], B[1], w, h);
  if ((ax < -60 && bx < -60) || (ax > w + 60 && bx > w + 60) || (ay < -60 && by < -60) || (ay > h + 60 && by > h + 60)) return;
  if (A[5] === B[5] && A[6] === B[6] && A[6] > 0 && TREE.groups[A[5]]) {
    // Same group and orbit: follow the orbit arc like the game does.
    const g = TREE.groups[A[5]];
    const [gx, gy] = toScreen(g[0], g[1], w, h);
    const r = TREE.radii[A[6]] * tv.scale;
    let a1 = Math.atan2(ay - gy, ax - gx), a2 = Math.atan2(by - gy, bx - gx);
    let d = a2 - a1;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    ctx.moveTo(ax, ay);
    ctx.arc(gx, gy, r, a1, a1 + d, d < 0);
  } else { ctx.moveTo(ax, ay); ctx.lineTo(bx, by); }
}

// tree colors per look (Settings > Style): the classic look keeps the player color for taken and wanted
function treePal(accent) {
  const look = document.body.dataset.look || 'classic';
  const P1 = pid === 0;
  if (look === 'stone') return { edge: '#3c3732', node: '#7d756b', big: '#8c8478', jewel: '#5d6a80', ring: 'rgba(0,0,0,0.5)', taken: '#f0a434', want: '#e8cf98', gfill: '#0d0c0c', lbg: 'rgba(13,12,12,0.85)', ltext: '#f3e6cb', lwant: '#e8cf98' };
  if (look === 'vellum') return { edge: '#8f7448', node: '#5d4526', big: '#5d4526', jewel: '#1d3f73', ring: 'rgba(43,29,16,0.4)', taken: P1 ? '#a02612' : '#1d3f73', want: '#2b1d10', gfill: '#cdb98f', lbg: 'rgba(205,185,143,0.9)', ltext: '#2b1d10', lwant: '#2b1d10', star: true };
  if (look === 'glass') return { edge: '#3d4443', node: '#7f8786', big: '#9aa2a1', jewel: '#6f8fb0', ring: 'rgba(255,255,255,0.18)', taken: P1 ? '#ffb84a' : '#6fcbff', want: '#ffffff', gfill: '#0b0d0f', lbg: 'rgba(11,13,15,0.82)', ltext: '#ffffff', lwant: '#ffffff' };
  if (look === 'frost') return { edge: '#24495a', node: '#6d9fb3', big: '#8bbccd', jewel: '#b9a8ff', ring: 'rgba(0,0,0,0.4)', taken: P1 ? '#ffc65c' : '#b9a8ff', want: '#e4f9ff', gfill: '#03131a', lbg: 'rgba(3,19,26,0.85)', ltext: '#eefaff', lwant: '#e4f9ff' };
  if (look === 'ember') return { edge: '#3d2c23', node: '#7a6355', big: '#957a68', jewel: '#62cdff', ring: 'rgba(0,0,0,0.5)', taken: P1 ? '#ff9a1f' : '#62cdff', want: '#ffe2a6', gfill: '#0a0705', lbg: 'rgba(10,7,5,0.85)', ltext: '#f3e3d3', lwant: '#ffe2a6' };
  if (look === 'vaal') return { edge: '#24493e', node: '#6d9181', big: '#86ab99', jewel: '#f6dd92', ring: 'rgba(0,0,0,0.4)', taken: P1 ? '#e8b83a' : '#45dcc4', want: P1 ? '#45dcc4' : '#e8b83a', gfill: '#071a15', lbg: 'rgba(7,26,21,0.88)', ltext: '#f2ecd6', lwant: '#f2ecd6' };
  if (look === 'glassw') return { edge: '#43365c', node: '#8d7bb0', big: '#a493c6', jewel: '#8cc4ff', ring: 'rgba(0,0,0,0.5)', taken: P1 ? '#ffc13d' : '#8cc4ff', want: '#ff8a6b', gfill: '#0d0915', lbg: 'rgba(13,9,21,0.88)', ltext: '#ffffff', lwant: '#ff8a6b' };
  if (look === 'comic') return { edge: '#a9cbdd', node: '#7fa9c2', big: '#5f8aa3', jewel: '#1f74e8', ring: 'rgba(0,0,0,0.35)', taken: P1 ? '#ff7a00' : '#1f74e8', want: '#111111', gfill: '#e2f4ff', lbg: 'rgba(255,255,255,0.92)', ltext: '#111111', lwant: '#111111' };
  if (look === 'moon') return { edge: '#40316f', node: '#c9bdf5', big: '#e0d8ff', jewel: '#7be8dc', ring: 'rgba(0,0,0,0.4)', taken: P1 ? '#ffcf8a' : '#7be8dc', want: '#ffffff', gfill: '#0a0618', lbg: 'rgba(10,6,24,0.88)', ltext: '#f1ecff', lwant: '#ffffff' };
  if (look === 'term') return P1 ? { edge: '#1d5532', node: '#3f9f62', big: '#5cc283', jewel: '#6dff9c', ring: 'rgba(0,0,0,0.4)', taken: '#6dff9c', want: '#e9fff0', gfill: '#010603', lbg: 'rgba(1,6,3,0.9)', ltext: '#e9fff0', lwant: '#e9fff0' }
    : { edge: '#55431d', node: '#9f7f3f', big: '#c29d5c', jewel: '#ffc14d', ring: 'rgba(0,0,0,0.4)', taken: '#ffc14d', want: '#fff3d6', gfill: '#060401', lbg: 'rgba(6,4,1,0.9)', ltext: '#fff3d6', lwant: '#fff3d6' };
  if (look === 'pixel') return { edge: '#333f9a', node: '#7f8be0', big: '#a5aef0', jewel: '#ffe98a', ring: 'rgba(0,0,0,0.4)', taken: P1 ? '#ffd83d' : '#7dffb0', want: '#ffffff', gfill: '#070b33', lbg: 'rgba(7,11,51,0.9)', ltext: '#ffffff', lwant: '#ffffff' };
  return { edge: 'rgba(255,255,255,0.10)', node: '#2a2830', big: '#3a3640', jewel: '#2b3550', ring: 'rgba(255,255,255,0.22)', taken: accent, want: accent, gfill: '#15131b', lbg: 'rgba(11,10,15,0.8)', ltext: '#fff', lwant: accent };
}
function drawTree(id) {
  if (!TREE || (!DASH && !id)) return;
  const mini = !!id && !/^tblTree/.test(id); // the shared table's board tree draws the numbered route too
  const { ctx, w, h, dpr } = treeCanvas(id);
  if (!w) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const P = RAILQ && typeof railPal === 'function' ? railPal() : treePal(getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#e3a54a');
  const Z = P.closeup = RAILQ === 'side' ? 1.7 : 1; // thicker lines in the center rail's close-up
  const accent = P.taken;
  const N = TREE.nodes;
  const takenOrStart = (n) => tv.taken.has(n) || n === tv.start;
  const guideOrStart = (n) => tv.guide.has(n) || n === tv.start;
  const allEdges = TREE.edges.concat(TREE.startEdges || []);
  // 1. every edge, faint
  ctx.lineWidth = Z; ctx.strokeStyle = P.edge; ctx.beginPath();
  for (const [a, b] of TREE.edges) edgePath(ctx, a, b, w, h);
  ctx.stroke();
  // 2. guide path still to take
  ctx.lineWidth = 2 * Z; ctx.strokeStyle = P.want; ctx.globalAlpha = P.want === accent ? 0.45 : 0.8; ctx.setLineDash([5, 4]); ctx.beginPath();
  for (const [a, b] of allEdges) if (guideOrStart(a) && guideOrStart(b) && !(takenOrStart(a) && takenOrStart(b))) edgePath(ctx, a, b, w, h);
  ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
  // 3. taken path
  ctx.lineWidth = 3.5 * Z; ctx.strokeStyle = accent; ctx.beginPath();
  for (const [a, b] of allEdges) if (takenOrStart(a) && takenOrStart(b) && !(tv.off.has(a) || tv.off.has(b))) edgePath(ctx, a, b, w, h);
  ctx.stroke();
  ctx.lineWidth = 3.5; ctx.strokeStyle = RED; ctx.beginPath();
  for (const [a, b] of allEdges) if (takenOrStart(a) && takenOrStart(b) && (tv.off.has(a) || tv.off.has(b))) edgePath(ctx, a, b, w, h);
  ctx.stroke();
  // 4. nodes
  for (const id in N) {
    const n = N[id], nid = +id, k = n[2];
    if (k === 4) continue;
    const [x, y] = toScreen(n[0], n[1], w, h);
    if (x < -15 || x > w + 15 || y < -15 || y > h + 15) continue;
    const r = Math.max(k === 0 || k === 6 ? 1.6 : 2.6, WORLD_R[k] * tv.scale);
    const taken = tv.taken.has(nid), guide = tv.guide.has(nid), off = tv.off.has(nid), start = nid === tv.start;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    if (start) { ctx.fillStyle = accent; ctx.fill(); continue; }
    // to refund: solid red with a red halo, so respec targets stand out
    if (taken && tv.refund.has(nid)) { ctx.fillStyle = RED; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, r + 4, 0, Math.PI * 2); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(224,86,91,0.55)'; ctx.stroke(); continue; }
    if (taken) { ctx.fillStyle = off ? RED : accent; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; if ((k === 1 || k === 2) && Z === 1) ctx.stroke(); }
    else if (guide) { ctx.fillStyle = P.gfill; ctx.fill(); ctx.lineWidth = k === 1 || k === 2 ? 2.4 : 1.8; ctx.strokeStyle = P.want; ctx.stroke(); }
    else { ctx.fillStyle = k === 1 || k === 2 ? P.big : k === 3 ? P.jewel : P.node; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = P.ring; ctx.stroke(); }
  }
  if (mini) return;
  const R = tv.routeNow || { list: [], edges: [] };
  const rid = new Set(R.list.map((o) => o.n));
  drawRoute(ctx, w, h, P, R);
  // 5. labels for guide and taken notables
  const LF = RAILQ ? Math.round(0.92 * (parseFloat(document.documentElement.style.fontSize) || 23)) : 12; // center rail: no small text
  ctx.font = LF + (RAILQ ? 'px "Hanken Grotesk", "Segoe UI", sans-serif' : 'px Segoe UI, sans-serif'); ctx.textBaseline = 'middle';
  const boxes = []; if (RAILQ) for (const o of R.list) { const m = N[o.n]; if (m) { const [a, b] = toScreen(m[0], m[1], w, h); boxes.push([a - 20, b - 18, a + LF * 7, b + 18]); } }
  const labelled = new Set([...(RAILQ ? [...tv.refund, ...tv.off] : []), ...tv.guide, ...tv.off, ...tv.refund].filter((n) => !rid.has(n)));
  for (const id of labelled) {
    const n = N[id];
    // notables always; small nodes only when they are to be refunded (so every respec target is named)
    if (!n || ((n[2] !== 1 && n[2] !== 2) && !tv.refund.has(id))) continue;
    const [x, y] = toScreen(n[0], n[1], w, h);
    if (x < 0 || x > w || y < 0 || y > h) continue;
    if (RAILQ === 'side' && Math.hypot((x - w / 2) / (w / 2), (y - h / 2) / (h / 2)) > 0.72) continue; // in the part that fades
    const label = nodeName(id, tv.cls);
    const tw = ctx.measureText(label).width;
    let off = Math.max(8, WORLD_R[n[2]] * tv.scale + 4);
    if (RAILQ && x + off + tw + 6 > w) off = -off - tw - 6; // no room on the right: put it on the left
    if (RAILQ) { // bigger names there: leave out one that would land on another
      const bx = [x + off, y - LF * 0.6, x + off + tw + 6, y + LF * 0.6];
      if (boxes.some((o) => bx[0] < o[2] && bx[2] > o[0] && bx[1] < o[3] && bx[3] > o[1])) continue;
      boxes.push(bx);
    }
    ctx.fillStyle = P.lbg; if (RAILQ) { ctx.beginPath(); ctx.roundRect(x + off, y - LF * 0.67, tw + 6, LF * 1.34, LF * 0.6); ctx.fill(); } else ctx.fillRect(x + off, y - LF * 0.67, tw + 6, LF * 1.34);
    ctx.fillStyle = tv.off.has(id) || tv.refund.has(id) ? RED : tv.taken.has(id) ? P.ltext : P.lwant;
    ctx.fillText(tv.refund.has(id) ? label + ' (refund)' : label, x + off + 3, y);
  }
  if (tv.hover != null) {
    const n = N[tv.hover];
    const [x, y] = toScreen(n[0], n[1], w, h);
    ctx.beginPath(); ctx.arc(x, y, Math.max(8, WORLD_R[n[2]] * tv.scale + 4), 0, Math.PI * 2); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
  }
}

(function wireTree() {
  if (!DASH) return;
  const c = $('tree');
  let drag = null;
  c.addEventListener('wheel', (e) => {
    e.preventDefault();
    const r = c.getBoundingClientRect();
    const mx = e.clientX - r.left, my = e.clientY - r.top;
    const wx = (mx - r.width / 2) / tv.scale + tv.cx, wy = (my - r.height / 2) / tv.scale + tv.cy;
    tv.scale = Math.max(0.012, Math.min(0.8, tv.scale * (e.deltaY < 0 ? 1.18 : 1 / 1.18)));
    tv.cx = wx - (mx - r.width / 2) / tv.scale; tv.cy = wy - (my - r.height / 2) / tv.scale;
    tv.user = true; drawTree();
  }, { passive: false });
  c.addEventListener('mousedown', (e) => { drag = { x: e.clientX, y: e.clientY, cx: tv.cx, cy: tv.cy }; c.classList.add('drag'); });
  window.addEventListener('mouseup', () => { drag = null; c.classList.remove('drag'); });
  c.addEventListener('mouseleave', () => { tv.hover = null; $('treeTip').classList.add('hidden'); drawTree(); });
  c.addEventListener('mousemove', (e) => {
    const r = c.getBoundingClientRect();
    if (drag) {
      tv.cx = drag.cx - (e.clientX - drag.x) / tv.scale; tv.cy = drag.cy - (e.clientY - drag.y) / tv.scale;
      tv.user = true; $('treeTip').classList.add('hidden'); drawTree(); return;
    }
    const mx = e.clientX - r.left, my = e.clientY - r.top;
    let best = null, bd = 14 * 14;
    for (const id in TREE.nodes) {
      const n = TREE.nodes[id];
      if (n[2] === 4 || n[2] === 5) continue;
      const [x, y] = toScreen(n[0], n[1], r.width, r.height);
      const d = (x - mx) ** 2 + (y - my) ** 2;
      if (d < bd) { bd = d; best = +id; }
    }
    if (best !== tv.hover) { tv.hover = best; drawTree(); }
    const tip = $('treeTip');
    if (best == null) { tip.classList.add('hidden'); return; }
    let html = '<b>' + esc(nodeName(best, tv.cls)) + '</b>';
    html += nodeStats(best, tv.cls).map((s) => '<div class="st">' + esc(s) + '</div>').join('');
    if (TREE.nodes[best][2] === 6 && tv.attr && tv.attr[best]) html += '<div class="st">Guide: ' + ATTR_NAME[tv.attr[best]] + '</div>';
    if (tv.off.has(best)) html += '<div class="tg off">Taken, not in the guide</div>';
    else if (tv.refund.has(best)) html += '<div class="tg refund">Refund: this stage no longer uses it</div>';
    else if (tv.taken.has(best)) html += '<div class="tg">Taken</div>';
    else if (tv.guide.has(best)) { const d = tv.dist.get(best); html += '<div class="tg">Guide wants this' + (d != null ? ' · ' + d + ' pt' + (d === 1 ? '' : 's') + ' away' : '') + '</div>'; }
    tip.innerHTML = html;
    tip.classList.remove('hidden');
    const tx = Math.min(mx + 14, r.width - tip.offsetWidth - 4);
    const ty = my + 14 + tip.offsetHeight > r.height ? my - tip.offsetHeight - 10 : my + 14;
    tip.style.left = tx + 'px'; tip.style.top = ty + 'px';
  });
  c.addEventListener('dblclick', () => { tv.user = false; fitTree(); drawTree(); });
  // Ctrl+click a node: mark it taken or not taken, when the game log missed a change.
  c.addEventListener('click', (e) => {
    if (!e.ctrlKey || tv.hover == null) return;
    act({ type: 'treeToggle', node: tv.hover });
    toast((tv.taken.has(tv.hover) ? 'Marked not taken: ' : 'Marked taken: ') + nodeName(tv.hover, tv.cls));
  });
  $('treeFit').addEventListener('click', () => { focusAnim++; tv.user = false; fitTree(); drawTree(); });
  { const ins = $('treeInset'); if (ins) ins.addEventListener('click', (e) => { const M = tv.insetMap; if (!M) return; const rc = ins.getBoundingClientRect(); tv.cx = (e.clientX - rc.left - M.ox) / M.s + M.x0; tv.cy = (e.clientY - rc.top - M.oy) / M.s + M.y0; tv.user = true; drawTree(); }); }
  $('treeNext').addEventListener('click', () => { focusAnim++; focusNext(false); });
  new ResizeObserver(() => { if (!tv.user) fitTree(); drawTree(); }).observe(c);
})();

// ---------- gem shopping list ----------
// What to cut for the stage being viewed: skills from Uncut Skill Gems, auras/buffs from Uncut Spirit Gems,
// supports engraved from Uncut Support Gems of the right tier. Click a row once you have that gem.
function renderGemShop(b, idx, lv, rows) {
  const owned = S.player.gemsOwned || {};
  const gi = (g) => (b.gemInfo || {})[g];
  const prev = idx > 0 ? b.phases[idx - 1] : null;
  const prevSet = new Set(prev ? prev.gems.flatMap(([s, sups]) => [s].concat(sups)) : []);
  const groups = { skill: [], spirit: [], support: [], special: [] };
  const seen = new Set();
  for (const [skill, sups] of rows) {
    for (const g of [skill].concat(sups)) {
      if (seen.has(g)) continue; seen.add(g);
      const u = gi(g);
      const kind = /^Spectre:/.test(g) ? 'special' : !u ? 'skill' : u.special ? 'special' : u.support ? 'support' : u.spirit ? 'spirit' : 'skill'; // spectres are bound from a corpse, not cut
      groups[kind].push({ g, u, isNew: prev && !prevSet.has(g), locked: u && u.level > lv && !u.approx, soon: u && u.approx && u.level > lv });
    }
  }
  groups.support.sort((x, y) => (x.u ? x.u.tier : 9) - (y.u ? y.u.tier : 9));
  const title = { skill: 'Uncut Skill Gems', spirit: 'Uncut Spirit Gems', support: 'Uncut Support Gems', special: 'Granted or special drop (not cut)' };
  let need = 0, have = 0;
  const html = [];
  const gotList = [];
  let firstMissing = null;
  for (const k of ['skill', 'spirit', 'support', 'special']) {
    const shown = groups[k].filter((e) => k === 'special' || !owned[e.g]);
    for (const e of groups[k]) if (k !== 'special') { need++; if (owned[e.g]) { have++; gotList.push(e.g); } }
    if (!shown.length) continue;
    html.push('<div class="gshead">' + title[k] + '</div>');
    for (const e of shown) {
      const got = false;
      if (!firstMissing && k !== 'special' && !e.locked && !e.soon) firstMissing = { e, k };
      let req = '';
      if (e.u && k === 'support') req = 'tier ' + e.u.tier + (e.soon ? ', drops around lvl ' + e.u.level : '');
      else if (e.u && (k === 'skill' || k === 'spirit')) req = 'cut at level ' + Math.max(e.u.tier, 1) + '+' + (e.locked ? ', usable at char lvl ' + e.u.level : '');
      html.push('<div class="gsrow' + (got ? ' got' : '') + (e.locked || e.soon ? ' later' : '') + '"' + (k !== 'special' ? ' data-act="gem" data-name="' + esc(e.g) + '"' : '') + '>' +
        (k !== 'special' ? '<span class="box"></span>' : '') + '<span class="gn">' + esc(e.g) + '</span>' + (k !== 'special' ? pinBtn('gem', e.g, e.g) : '') + (e.isNew ? '<span class="new">NEW</span>' : '') +
        (req ? '<span class="gr">' + esc(req) + '</span>' : '') + '</div>');
    }
  }
  if (gotList.length) html.push('<details class="gsgotd"><summary>In hand (' + gotList.length + ')</summary><div class="gsgot">' + gotList.map((g) => '<span class="gchip" data-act="gem" data-name="' + esc(g) + '" title="Click to untick">' + esc(g) + '</span>').join(' ') + '</div></details>');
  if (idx === S.phaseIdx) {
    const from = { skill: 'Uncut Skill Gem', spirit: 'Uncut Spirit Gem', support: 'Uncut Support Gem' };
    NOW.gem = firstMissing ? 'Cut <b>' + esc(firstMissing.e.g) + '</b> <span class="dim">from an ' + from[firstMissing.k] + '</span>' : null;
  }
  $('gemCount').textContent = need ? '· ' + have + '/' + need + ' in hand' : '';
  if (idx === S.phaseIdx) { NOW.prog = NOW.prog || {}; NOW.prog.gems = need ? [have, need] : null; }
  let pick = '';
  const gp = S.gemPick;
  if (gp) {
    pick = '<div class="gempick">Copied <b>' + esc(gp.name) + '</b>. Who has it?' + gp.who.map((w) => '<button data-act="gempick" data-who="' + w + '">P' + (w + 1) + '</button>').join('') +
      (gp.who.length > 1 ? '<button data-act="gempick" data-who="all">Both</button>' : '') + '<button data-act="gempick" data-who="skip">Skip</button></div>';
  }
  const how = S.keyHook === 'ctrl+c' ? 'Hover a gem in game and press Ctrl+C.'
    : 'Hover a gem in game, press Ctrl+C, then ' + (S.keyHookOk ? 'Ctrl+Shift+C' : '<span class="bad">Read copied item</span> (Ctrl+Shift+C is taken by another app)') + '.';
  // Gems already socketed can't be copied, so offer a one-click "I have these" for everything usable now.
  const usable = [];
  for (const k of ['skill', 'spirit', 'support']) for (const e of groups[k]) if (!owned[e.g] && !e.locked && !e.soon) usable.push(e.g);
  if (idx === S.phaseIdx) NOW.gemsMissing = usable;
  const bulk = usable.length ? '<button class="mini gsbulk" data-act="gemsBulk" data-names="' + esc(usable.join('|')) + '">I already have all ' + usable.length + ' usable now</button>' : '';
  const scan = '<div class="gsscan" title="Open the skills window, character panel (C) or passive tree and press Ctrl+Shift+C without copying anything first. For a support gem, hover it and press again.">Scan in game: <b>Ctrl+Shift+C</b> with the skills window open. <button class="mini" data-act="scanGems">Scan now</button></div>';
  $('gemshop').innerHTML = pick + scan + bulk + html.join('') + '<div class="dim gsh">' + how + ' <button class="mini" data-act="readClip">Read copied item</button> Or click a gem to tick it.</div>';
}

// ---------- Now card: the few things worth a glance ----------
const NOW = {};
// ---------- pinned goals ----------
const PIN_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6l-1 6 4 4H6l4-4z"/><path d="M12 13v8"/></svg>';
function pinBtn(k, id, name) {
  const on = (S.player.pins || []).some((x) => x.k === k && String(x.id) === String(id));
  return '<span class="pinbtn' + (on ? ' on' : '') + '" data-act="' + (on ? 'unpin' : 'pin') + '" data-k="' + k + '" data-id="' + esc(String(id)) + '" data-name="' + esc(name) + '" title="' + (on ? 'Unpin' : 'Pin to the top of the Now card') + '">' + PIN_SVG + '</span>';
}
const pinDone = new Set();
function pinRows() {
  const out = [];
  for (const x of S.player.pins || []) {
    let done = false, html;
    if (x.k === 'node') {
      const id = +x.id;
      done = (S.player.taken || []).includes(id);
      const dd = tv.dist && tv.dist.get(id);
      html = '<b>' + esc(x.name) + '</b> <span class="dim">' + (done ? 'taken' : dd != null ? dd + ' point' + (dd === 1 ? '' : 's') + ' away' : 'not on this stage\'s path') + '</span>';
    } else {
      done = !!(S.player.gemsOwned || {})[x.id];
      html = 'Get <b>' + esc(x.name) + '</b>' + (done ? ' <span class="dim">in hand</span>' : '');
    }
    const key = x.k + ':' + x.id;
    if (done && !pinDone.has(key)) { pinDone.add(key); toast('Goal done: ' + x.name); setTimeout(() => act({ type: 'unpin', k: x.k, id: x.id }), 1500); }
    out.push({ rank: 200, label: 'Pinned', html: html + ' <span class="pinx" data-act="unpin" data-k="' + x.k + '" data-id="' + esc(String(x.id)) + '" title="Unpin">\u2715</span>', cls: 'pinned' + (done ? ' hot' : ''), sec: x.k === 'node' ? 'passives' : 'gems' });
  }
  return out;
}

// Small line icons for the Now card (inline SVG, drawn with the text color).
const ICON = {
  Gear: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',
  Respec: '<path d="M4 12a8 8 0 0 1 13.6-5.7L20 8"/><path d="M20 3v5h-5"/><path d="M20 12a8 8 0 0 1-13.6 5.7L4 16"/><path d="M4 21v-5h5"/>',
  Resist: '<path d="M12 3c3 4 6 6.5 6 10.5a6 6 0 0 1-12 0C6 9.5 9 7 12 3z"/>',
  Attributes: '<path d="M5 20V11"/><path d="M12 20V5"/><path d="M19 20v-7"/>',
  Passive: '<circle cx="12" cy="12" r="3"/><path d="M12 3v6M12 15v6M3 12h6M15 12h6"/>',
  Gem: '<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 4l3 16 3-16"/>',
  Quest: '<path d="M6 21V4"/><path d="M6 4h11l-2 4 2 4H6"/>',
  'Next stage': '<path d="M5 12h13"/><path d="M13 6l6 6-6 6"/>',
  Flask: '<path d="M9 3h6"/><path d="M10 3v5L5 18a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-10V3"/><path d="M7 14h10"/>',
  Upgrade: '<path d="M12 19V5"/><path d="M5 12l7-7 7 7"/>',
  Pinned: '<path d="M9 3h6l-1 6 4 4H6l4-4z"/><path d="M12 13v8"/>'
};
const icon = (k) => ICON[k] ? '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ICON[k] + '</svg>' : '';
ICON.Points = ICON.Passive;
ICON.Zone = ICON.Quest;
let nowSeen = new Set();
function progBar(label, a, b) {
  const pct = b > 0 ? Math.max(0, Math.min(100, Math.round((a / b) * 100))) : 0;
  return '<div class="pbar" title="' + label + ': ' + a + ' of ' + b + '"><div class="pl"><span>' + label + '</span><b>' + a + '/' + b + '</b></div><div class="track"><div class="fill" data-w="' + pct + '"></div></div></div>';
}

// Ranked by urgency: things that change what you do right now come first.
let NOW_ALL = false;
function renderNow() {
  if (NOW.upgrade && Date.now() - NOW.upgradeAt > 15 * 60 * 1000) NOW.upgrade = null;
  const items = [];
  const add = (rank, label, html, cls, sec) => { if (html) items.push({ rank, label, html, cls, sec }); };
  add(100, 'Gear', NOW.upgrade, 'hot', 'gear');
  add(NOW.zoneRank || 0, 'Zone', NOW.zone, NOW.zoneCls, 'quests');
  add(98, 'Boss', NOW.boss, 'warn', 'bosses');
  add(45, 'Atlas', NOW.atlas, '', 'atlas');
  add(90, 'Respec', NOW.refund, 'warn', 'passives');
  add(88, 'Build end', NOW.buildEnd, 'hot', 'passives');
  const RF = S.player.resFix;
  if (RF) {
    const elName = RF.el === 'lightning' ? 'Lightning' : RF.el[0].toUpperCase() + RF.el.slice(1);
    NOW.res = '<b>' + elName + ' ' + RF.val + '%</b> <span class="dim">of 75.</span> ' + (RF.itemName ? 'Replace your ' + esc(RF.slotName) + ' <span class="dim">(' + esc(RF.itemName) + (RF.has ? ', ' + RF.has + '% ' + RF.el : ', no ' + RF.el + ' resist') + ')</span>' : 'Fill your empty ' + esc(RF.slotName) + ' slot') +
      ' with one rolling <b>+' + RF.add + '% ' + RF.el + '</b> <span class="dim">\u2192 ~' + RF.after + '%</span>' + (RF.second ? '. <span class="dim">Then your ' + esc(RF.second.slotName) + '.</span>' : '') +
      ' <button class="mini" data-act="trade" data-slot="' + esc(RF.slot) + '">Find</button>';
    NOW.resCls = RF.val < 30 ? 'warn' : NOW.resCls;
  }
  add(NOW.resCls === 'warn' ? 80 : 30, 'Resist', NOW.res, NOW.resCls, 'res');
  add(75, 'Attributes', NOW.attr, 'warn', 'attrs');
  const tp = S.player.treePoints;
  if (tp && tp.unspent > 0 && Date.now() - tp.at < 30 * 60 * 1000) add(78, 'Points', '<b>' + tp.unspent + '</b> unspent passive point' + (tp.unspent > 1 ? 's' : '') + (tp.weapon ? ' + <b>' + tp.weapon + '</b> weapon set' : '') + ' <span class="dim">· seen ' + ago(tp.at) + '</span>', 'warn', 'passives');
  const so = S.player.switchOffer;
  if (so) add(95, 'Character', '<b>' + esc(so.name) + '</b> (' + (so.cls ? esc(so.cls) + ', ' : '') + 'Lv ' + so.level + ') is playing, not ' + esc(S.player.charName || 'a linked character') + '. ' +
    (so.known ? '<span class="dim">Its saved build and progress come back.</span> ' : so.newChar ? '<span class="dim">No saved build yet: pick one for it.</span> ' : '') +
    '<button class="mini" data-act="switchChar" data-accept="1"' + (so.newChar ? ' data-cls="' + esc(so.cls) + '"' : '') + '>' + (so.newChar ? 'Pick a build' : 'Switch to ' + esc(so.name)) + '</button> <button class="mini" data-act="switchChar" data-accept="0">Keep</button>', 'warn', null);
  add(70, 'Passive', NOW.passive, '', 'passives');
  if (NOW.drift) add(/Ctrl\+click/.test(NOW.drift) ? 72 : 20, 'Tree sync', NOW.drift, /Ctrl\+click/.test(NOW.drift) ? 'warn' : 'soft', 'passives');
  add(60, 'Gem', NOW.gem, '', 'gems');
  const gs = S.player.gemScan;
  if (!gs || (S.player.level || 1) - (gs.level || 0) >= 5) add(18, 'Gems', 'Scan your skills window (open it, <b>Ctrl+Shift+C</b>) so owned gems and their levels are current' + (gs ? ' <span class="dim">· last scan at Lv ' + gs.level + '</span>' : ''), 'soft', 'skills');
  if (NOW.cut) add(/^Cut /.test(NOW.cut) ? 66 : 15, /^Cut /.test(NOW.cut) ? 'Cut next' : 'Gem levels', NOW.cut, /^Cut /.test(NOW.cut) ? '' : 'soft', 'skills');
  add(50, 'Quest', NOW.quest, '', 'quests');
  add(20, 'Next stage', NOW.stage, 'soft', 'next');
  add(65, 'Flask', NOW.flask, '', 'flasks');
  const savedAny = (S.gearCheck || []).some((g) => g.worn.length);
  if (!savedAny && !(S.player.capture && S.player.capture.mine)) add(35, 'Setup', 'Save what you wear so upgrade advice is accurate ' + CAPTURE_BTN, 'soft', 'gear');
  const up = savedAny ? upgradePlan()[0] : null;
  if (up && up.score >= 15) add(85, 'Upgrade', '<b>' + esc(up.label) + '</b>: ' + esc(up.why) + (up.want.length ? ' <span class="dim">· look for ' + esc(up.want.join(', ')) + '</span>' : '') +
    ' <button class="mini" data-act="trade" data-slot="' + esc(up.slot) + '">Find</button>', '', 'gear');
  items.push(...pinRows());
  items.sort((a, b) => b.rank - a.rank);
  NOW.items = items;
  if (typeof renderCompact === 'function' && S) renderCompact();
  if (typeof updateBadges === 'function') updateBadges(items);
  const P = NOW.prog || {};
  const bars = [P.stage ? progBar('Stage', P.stage[0], P.stage[1]) : '', P.pass ? progBar('Passives', P.pass[0], P.pass[1]) : '', P.gems ? progBar('Gems', P.gems[0], P.gems[1]) : ''].join('');
  const seen = new Set();
  // compact list: a small box ticks an item off (hidden until its text changes)
  const DONE = new Set(JSON.parse(doneList('nowdone') || '[]'));
  const keyOf = (x) => x.label + '|' + x.html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  for (let k = items.length - 1; k >= 0; k--) if (DONE.has(keyOf(items[k]))) items.splice(k, 1);
  const LIMIT = DASH ? 6 : 3;
  const extra = Math.max(0, items.length - LIMIT);
  const rows = items.map((x, idx) => {
    const key = x.label + '|' + x.html.replace(/<[^>]+>/g, '');
    seen.add(key);
    return '<div class="nowrow ' + (x.cls || '') + (idx === 0 ? ' top' : '') + (idx >= LIMIT ? ' over' : '') + (nowSeen.has(key) ? '' : ' enter') + '" data-goto="' + x.sec + '" title="' + esc(x.html.replace(/<[^>]+>/g, '')) + '"><span class="nbox" data-act="nowDone" data-key="' + esc(keyOf(x)) + '" title="Tick off"></span><span class="nv"><i class="nl">' + x.label + '</i> ' + x.html.replace(/\s*<button[\s\S]*?<\/button>/g, '') + '</span>' + ((x.html.match(/<button[\s\S]*?<\/button>/g) || []).length ? '<span class="nb">' + x.html.match(/<button[\s\S]*?<\/button>/g).join('') + '</span>' : '') + '</div>'; // buttons sit in their own column so the one-line text can't cut them off
  }).join('');
  nowSeen = seen;
  const head = '<div class="nowhead"><span>Next steps</span>' + (bars ? '<div class="prog">' + bars + '</div>' : '') + '</div>';
  const more = extra ? '<button class="nowmore" data-act="nowMore">' + (NOW_ALL ? 'Show fewer' : '+' + extra + ' more') + '</button>' : '';
  $('now').classList.toggle('all', NOW_ALL);
  $('now').innerHTML = head + (rows || '<div class="dim nowempty">Nothing pressing right now.</div>') + more;
  // set widths after insert so the bars slide to their value
  const prev = renderNow.widths || {};
  $('now').querySelectorAll('.fill').forEach((f, i) => { f.style.width = (prev[i] != null ? prev[i] : 0) + '%'; });
  requestAnimationFrame(() => {
    const w = {};
    $('now').querySelectorAll('.fill').forEach((f, i) => { f.style.width = f.dataset.w + '%'; w[i] = f.dataset.w; });
    renderNow.widths = w;
  });
  if (typeof renderTableSide === 'function' && S) renderTableSide();
}

// "Less" view: only the Now card, the last copied item and the passive tree. Everything else sits behind one button.
let LESS = localStorageSafe('less:' + pid) !== '0';
function applyLess() {
  document.body.classList.toggle('less', LESS);
  const b = document.getElementById('moreBtn');
  if (b) b.textContent = LESS ? 'Show skills, gems, quests, gear and more  \u25BE' : 'Show less  \u25B4';
  if (typeof render === 'function' && S) requestAnimationFrame(() => render());
}
applyLess();
document.addEventListener('click', (e) => {
  const row = e.target.closest('.nowrow');
  if (!row || e.target.closest('[data-act]')) return;
  const sec = document.querySelector('section[data-sec="' + row.dataset.goto + '"]');
  if (!sec) return;
  if (document.body.classList.contains('tabbed')) { const t = tabOf(row.dataset.goto); if (t && t !== TAB) showTab(t); }
  sec.classList.remove('closed');
  sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  sec.classList.add('flash'); setTimeout(() => sec.classList.remove('flash'), 1200);
});

// ---------- resistances ----------
function renderRes() {
  const R = S.res;
  NOW.res = null;
  if (!R) { $('res').innerHTML = ''; return; }
  const F = R.final, v = F.now;
  NOW.resVals = Object.assign({}, v);     // what the sheet shows where you stand
  NOW.resPlan = Object.assign({}, F.plan); // the same in maps: what to gear for
  NOW.resGear = F.from !== 'estimate' ? 1 : R.gearItems;
  const guess = F.from === 'estimate', name = (k) => k[0].toUpperCase() + k.slice(1);
  const low = ['fire', 'cold', 'lightning'].sort((x, y) => F.plan[x] - F.plan[y])[0];
  if (F.plan[low] < 75) {
    NOW.res = 'Lowest: <b>' + name(low) + ' ' + F.plan[low] + '%</b> <span class="dim">of 75' + (guess ? (R.gearItems ? ', estimate' : ', gear not saved') : ', from your character sheet') + '</span>';
    NOW.resCls = F.plan[low] < 30 && NOW.resGear ? 'warn' : '';
  }
  const cell = (k, label) => {
    const cls = k === 'chaos' ? (v[k] < 0 ? 'short' : '') : v[k] >= 75 ? 'capped' : v[k] < 30 ? 'short' : 'mid';
    return '<span class="' + cls + '"' + (F.over[k] ? ' title="' + F.over[k] + '% over the cap"' : '') + '>' + label + ' <b>' + v[k] + '%</b>' + (k !== 'chaos' ? '<span class="dim">/75</span>' : '') + '</span>';
  };
  const scan = 'open the character sheet (C) and press Ctrl+Shift+C';
  let note;
  if (F.from === 'sheet') note = 'From your character sheet, ' + ago(F.at) + '.';
  else if (F.from === 'moved') note = 'From your character sheet, ' + ago(F.at) + ', adjusted for this area.';
  else if (F.from === 'old') note = '<span class="short">May be out of date.</span> From your character sheet, ' + ago(F.at) + ', and your ' + (F.changed ? 'saved gear or tree' : 'level') + ' changed since. To refresh, ' + scan + '.';
  else {
    const sum = (o) => ['fire', 'cold', 'lightning', 'chaos'].map((k) => o[k]).join('/');
    note = '<span class="short">Estimate, not your sheet.</span> For the exact numbers, ' + scan + '.<br>Fire/cold/lightning/chaos: gear ' + sum(R.gear) + ', campaign ' + sum(R.quest) + ', tree ' + sum(R.tree) + '. Jewels and charms are not counted.' +
      (R.tattoos ? ' Assumes you took the resists in Halls of the Dead.' : '') +
      (!R.gearItems ? ' <span class="short">No gear saved yet: Ctrl+C a worn item, then Ctrl+V to save it.</span>' : R.oldItems ? ' <span class="short">' + R.oldItems + ' of ' + R.gearItems + ' saved pieces look old.</span>' : '');
  }
  note += ' Area penalty ' + R.penalty + '%' + (R.worst < R.penalty ? ' here, ' + R.worst + '% in maps' : '') + '.';
  $('res').innerHTML = '<div class="attrs res">' + cell('fire', 'Fire') + cell('cold', 'Cold') + cell('lightning', 'Light') + cell('chaos', 'Chaos') + '</div><div class="attrnote dim">' + note + '</div>';
}

// Resist visual for the looks: orbs (Stone), rulers (Vellum), number and bar (Glass). Read from the numbers already shown.
function resViz() {
  // resist orbs in every look (Al's pick, Dec 29), read from the numbers the resist row already shows
  const el = $('res'); if (!el) return;
  const old = el.querySelector('.orbs'); if (old) old.remove();
  const row = el.querySelector('.attrs.res'); if (!row) return;
  const keyOf = { fire: 'fire', cold: 'cold', light: 'lightning', lightning: 'lightning', chaos: 'chaos' };
  const vals = {};
  for (const sp of row.querySelectorAll(':scope > span')) { const m = sp.textContent.match(/^\s*([A-Za-z]+)\D*?(-?\d+)%/); if (m && keyOf[m[1].toLowerCase()]) vals[keyOf[m[1].toLowerCase()]] = +m[2]; }
  if (!Object.keys(vals).length || !window.resOrbs) return;
  row.classList.add('orbsrc');
  row.insertAdjacentHTML('afterend', window.resOrbs(vals, DASH ? 84 : 58));
}

// ---------- flasks and charms ----------
// Best life and mana flask bases for your level, and the charms worth slotting, from the game's base data.
function renderFlasks(b, lv) {
  const F = S.flasks || [];
  const best = (key) => F.filter((f) => f.type === 'Flask' && f[key] && f.level <= lv && !/Anemic/.test(f.name)).sort((x, y) => y.level - x.level)[0];
  const next = (key) => F.filter((f) => f.type === 'Flask' && f[key] && f.level > lv && !/Anemic/.test(f.name)).sort((x, y) => x.level - y.level)[0];
  const life = best('life'), mana = best('mana'), nl = next('life');
  const charm = (n) => F.find((f) => f.name === n);
  const ranged = Object.keys(b.weaponClasses || {}).some((c) => /Bows|Crossbows|Wands|Staves|Sceptres|Quivers/i.test(c));
  const rv = NOW.resPlan || {};
  const lowEl = ['fire', 'cold', 'lightning'].sort((x, y) => (rv[x] ?? 0) - (rv[y] ?? 0))[0];
  const elCharm = { fire: 'Ruby Charm', cold: 'Sapphire Charm', lightning: 'Topaz Charm' }[lowEl];
  const plan = (b.charms || []).concat([
    ['Thawing Charm', 'freeze can lock you in place until you die'],
    [elCharm, 'your lowest resistance is ' + lowEl],
    [ranged ? 'Silver Charm' : 'Stone Charm', ranged ? 'slows ruin a kiting build' : 'stuns interrupt melee attacks'],
    ['Staunching Charm', 'bleeding hurts while you move'],
    ['Grounding Charm', 'shock makes you take more damage'],
    ['Antidote Charm', 'poison stacks in later acts'],
    ['Cleansing Charm', 'curses get dangerous in maps'],
    ['Golden Charm', 'more item rarity once you are safe enough']
  ]).filter(([n], i, a) => a.findIndex(([m]) => m === n) === i) // a build's own charm picks go first
    .map(([n, why]) => Object.assign({ why }, charm(n))).filter((c) => c && c.name);
  const have = plan.filter((c) => c.level <= lv), soon = plan.filter((c) => c.level > lv).slice(0, 2);
  let html = '<div class="frow"><span class="fk">Life flask</span><b>' + esc(life ? life.name : '-') + '</b>' + (life ? ' <span class="dim">' + life.life + ' life</span>' : '') + (nl ? ' <span class="dim">· ' + esc(nl.name.replace(' Life Flask', '')) + ' at ' + nl.level + '</span>' : '') + '</div>';
  html += '<div class="frow"><span class="fk">Mana flask</span><b>' + esc(mana ? mana.name : '-') + '</b>' + (mana ? ' <span class="dim">' + mana.mana + ' mana</span>' : '') + '</div>';
  html += '<div class="fsub" title="Your belt decides how many charms you can use.">Charms, best first:</div>';
  html += have.slice(0, 4).map((c) => '<div class="frow"><span class="fk">' + esc(c.name.replace(' Charm', '')) + '</span>' + esc(c.buff || '') + ' <span class="dim">· ' + esc(c.why) + '</span></div>').join('');
  if (soon.length) html += '<div class="fsub dim">Coming: ' + soon.map((c) => esc(c.name) + ' at ' + c.level).join(', ') + '</div>';
  $('flasks').innerHTML = html;
  NOW.flaskRows = { life, mana, next: nl, charms: have.slice(0, 4), soon }; // center rail Stats
  // Now card: a newer flask base you haven't confirmed yet
  const newest = Math.max(life ? life.level : 0, mana ? mana.level : 0);
  NOW.flask = newest > 1 && newest > (S.player.flaskAck || 0)
    ? 'Swap to <b>' + esc(life.name) + '</b>' + (mana && mana.level === newest ? ' and <b>' + esc(mana.name) + '</b>' : '') + ' <button class="mini" data-act="flaskAck" data-level="' + newest + '">Got it</button>'
    : null;
}

// ---------- the build links this player is using ----------
function renderCurBuild() {
  const L = S.buildLinks || { links: [] };
  const rows = (L.links || []).map((u) => '<div class="cblink"><span class="cbu">' + esc(u.replace(/^https:\/\/(www\.)?/, '')) + '</span>' +
    '<button class="mini" data-act="openLink" data-url="' + esc(u) + '" title="Open the guide in your browser">Open</button>' +
    '<button class="mini" data-act="copyLink" data-url="' + esc(u) + '" title="Copy the link">Copy</button></div>').join('');
  $('curBuild').innerHTML = '<div class="cbh">Current build: <b>' + esc(S.build.title || '') + '</b>' + (L.preset ? ' <span class="dim">(' + esc(L.preset) + ')</span>' : '') + '</div>' +
    (rows || '<div class="dim">No link saved for this build.</div>');
  renderChoices(L);
  const who = S.player.charName;
  $('changeTitle').textContent = CHANGE_FRESH ? 'New character: pick a build' : who ? 'Add a build for ' + who : 'Change build';
  $('changeNote').textContent = CHANGE_FRESH && who ? who + '\'s progress is saved first.' : who ? 'A link for the same class goes on ' + who + '\'s list. Another class starts a new character. Nothing saved is lost.' : 'Nothing saved is lost.';
}
let CHANGE_FILTER = ''; // class to show first in Change build (set by a "Pick a build" offer)
let CHANGE_FRESH = false; // Change build is picking for a new character, so the one in this slot is put away first
function openChange(cls, fresh) { CHANGE_FRESH = fresh; CHANGE_FILTER = cls; renderCurBuild(); $('changeBox').classList.remove('hidden'); $('changeUrls').value = ''; }

// ---------- characters: tap who you are playing, and which of their builds ----------
let charAsked = false; // opened by itself after switching to one player
function charsOpen(asked) { charAsked = asked; $('charBox').classList.remove('hidden'); renderChars(); }
function charAgo(t) { const m = Math.round((Date.now() - t) / 60000); return m < 60 ? Math.max(1, m) + ' min ago' : m < 2880 ? Math.round(m / 60) + 'h ago' : Math.round(m / 1440) + ' days ago'; }
function renderChars() {
  const list = (S.chars || []).slice();
  if (charAsked) list.sort((a, b) => (b.likely ? 1 : 0) - (a.likely ? 1 : 0));
  else list.sort((a, b) => (b.here ? 1 : 0) - (a.here ? 1 : 0));
  $('charTitle').textContent = charAsked ? 'Who are you playing?' : 'Characters' + ((S.playerCount || 1) > 1 ? ' · P' + (pid + 1) : '');
  $('charNote').textContent = S.moved && S.moved.error ? S.moved.error : 'Tap the build you are playing. Each character keeps its own gear, passives, gems and ticks.';
  $('charKeep').textContent = charAsked && S.player.charName ? 'Stay on ' + S.player.charName : 'Done';
  const html = list.map((c) => {
    const away = c.slot && !c.here;
    const tag = c.here ? '<span class="ctag on">showing now</span>' : away ? '<span class="ctag">' + c.slot + ' now</span>' : c.likely ? '<span class="ctag hot">levelled last</span>' : '';
    return '<div class="ccard' + (c.here ? ' here' : '') + (away ? ' away' : '') + '"><div class="cch"><b>' + esc(c.name || 'No name yet') + '</b> <span class="dim">' + esc(c.cls) + ' · Lv ' + c.level + (c.passives ? ' · ' + c.passives + ' passives' : '') + (c.seen ? ' · levelled ' + charAgo(c.seen) : '') + '</span>' + tag + '</div><div class="ccb">' +
      c.builds.map((x) => '<button class="cbtn' + (c.here && x.cur ? ' on' : '') + '"' + (away ? ' disabled' : '') + ' data-act="charPick" data-id="' + esc(c.id) + '" data-key="' + esc(x.key) + '" title="' + (x.cur ? 'The build this character was last on' : 'On this character\'s list') + '">' + esc(x.title) + (x.cur && !c.here ? ' <span class="dim">last played</span>' : '') + '</button>').join('') +
      (c.here ? '<button class="cbtn add" data-act="charAdd" title="Add another build to this character\'s list">+ Add build</button>' : '') + '</div></div>';
  }).join('') || '<div class="dim">No characters yet. Level up once in game, or start with New character.</div>';
  if (renderChars.last !== html) { renderChars.last = html; $('charList').innerHTML = html; } // no redraw under the mouse
}
// what an entry in Change build is to this character
function saveTag(c) { return c.save && !CHANGE_FRESH ? c.save.now ? ' \u00b7 on now' : ' \u00b7 on the list' : ''; }
function saveInfo(c) {
  if (!c) return '';
  const who = S.player.charName;
  if (CHANGE_FRESH || !who) return CHANGE_FRESH && who ? who + '\'s progress is saved first. The new character links itself at its next level-up.' : '';
  if (c.save) return 'Already on ' + who + '\'s list. Its ticks come back.';
  return String(c.cls || '').split(' / ')[0] === S.build.className ? 'Goes on ' + who + '\'s list. Gear, passives and gems stay.' : 'Another class, so this starts a new character. ' + who + '\'s progress is saved first.';
}
function agoText(t) { if (!t) return 'last played some time ago'; const m = Math.round((Date.now() - t) / 60000); return 'last played ' + (m < 60 ? m + ' min' : m < 2880 ? Math.round(m / 60) + 'h' : Math.round(m / 1440) + ' days') + ' ago'; }
function renderChoices(L) {
  const sel = $('presetPick'); if (!sel) return;
  let list = L.choices || []; const groups = [];
  if (CHANGE_FILTER) { const f = CHANGE_FILTER.toLowerCase(); const hit = list.filter((c) => String(c.cls || c.label || '').toLowerCase().includes(f)); if (hit.length) list = hit; }
  for (const c of list) { let g = groups.find((x) => x.name === c.group); if (!g) groups.push(g = { name: c.group, items: [] }); g.items.push(c); }
  sel.innerHTML = groups.map((g) => '<optgroup label="' + esc(g.name) + '">' + g.items.map((c) => '<option value="' + esc(c.id) + '"' + (c.id === L.current ? ' selected' : '') + '>' + esc(c.label) + esc(saveTag(c)) + '</option>').join('') + '</optgroup>').join('');
  const info = () => { const c = list.find((x) => x.id === sel.value); const el = $('presetInfo'); if (el) el.textContent = saveInfo(c); };
  sel.onchange = info; info();
}
const _cls = document.getElementById('cls');
if (_cls) _cls.addEventListener('click', () => charsOpen(false));

// ---------- gear capture banner ----------
function renderCapture() {
  renderRingAsk();
  const c = S.player.capture;
  const bar = $('captureBar');
  if (!c || !c.mine) { bar.classList.add('hidden'); return; }
  bar.classList.remove('hidden');
  const chips = (c.slots || []).map((x) => x.done
    ? '<span class="capchip ok">' + (x.skipped ? '\u2013 ' : '\u2713 ') + esc(x.label) + '</span>'
    : '<span class="capchip">' + esc(x.label) + ' <button class="mini" data-act="captureSkip" data-slot="' + esc(x.slot) + '" title="Nothing equipped in this slot">none</button></span>').join('');
  bar.innerHTML = '<b>Saving ' + esc(c.who) + '\'s gear</b> · hover each item you wear, <b>Ctrl+C</b> to compare, <b>Ctrl+V</b> to save it' +
    '<span class="capn">' + c.saved + ' of ' + c.need + '</span><button class="mini" data-act="captureStop">Stop</button>' +
    '<div class="capchips">' + chips + '</div>';
}
// Ring slots: one button for each, saying what is saved there now.
function ringBtns(name, list, cls) {
  return [1, 2].map((n) => '<button class="' + cls + '" data-act="equip" data-ring="' + n + '" data-name="' + esc(name) + '">Save as Ring ' + n + ' <small>' + (list && list[n - 1] ? 'replaces ' + esc(list[n - 1]) : 'empty') + '</small></button>').join('');
}
// Weapon slots I, II and III (III only for characters who have it): one button each. at: the slot it is saved in now, which needs no button.
const ROMAN = ['', 'I', 'II', 'III'];
function setBtns(name, kind, cls, at) {
  const list = (S.player.sets || {})[kind] || [null, null], word = kind === 'off' ? 'Off-hand ' : 'Weapon ';
  return list.map((w, k) => k + 1 === at ? '' : '<button class="' + cls + '" data-act="equip" data-set="' + (k + 1) + '" data-name="' + esc(name) + '">' + (at ? 'Move to ' : 'Save as ') + word + ROMAN[k + 1] + ' <small>' + (w ? (at ? 'swaps with ' : 'replaces ') + esc(w) : 'empty') + '</small></button>').join('');
}
// Where an item is saved, in words.
const savedAs = (r) => r.wornRing ? ' as Ring ' + r.wornRing : r.wornSet ? ' as ' + (r.setKind === 'off' ? 'Off-hand ' : 'Weapon ') + ROMAN[r.wornSet] : '';
function renderRingAsk() {
  let el = $('ringAsk');
  const q = S.player.ringAsk;
  if (!q) { if (el) el.remove(); return; }
  const kind = q.kind === 'off' ? 'off-hand' : q.kind || 'ring';
  if (!el) { el = document.createElement('div'); el.id = 'ringAsk'; document.body.appendChild(el); }
  el.innerHTML = '<b>' + esc(q.name) + '</b><span>' + (q.both ? 'Pick the ' + kind + ' slot on the side of whoever wears it.' : 'Which ' + kind + ' slot is it in?') + '</span>' + (S.interact ? '<div>' + (q.kind === 'ring' ? ringBtns(q.name, (S.player.rings || []).map((x) => x && x.name), '') : setBtns(q.name, q.kind, '')) + '<button data-act="ringCancel">Cancel</button></div>'
    : '<span>Press ' + esc(S.hotkeys.interact) + ' to unlock the overlay, then pick ' + (q.kind === 'ring' ? 'Ring 1 or Ring 2' : 'slot ' + (S.player.sets[q.kind].length > 2 ? 'I, II or III' : 'I or II')) + '.</span>');
}
const CAPTURE_BTN = '<button class="mini capbtn" data-act="captureStart" title="Save what you are wearing by copying each equipped item in game">Capture gear</button>';

// ---------- which slot to upgrade next ----------
// Ranks slots by how much an upgrade there would help: a weak or old item, the resistances you are short on
// (armour and jewelry can carry them; better if the current item has none), and missing attributes.
const RES_SLOTS = new Set(['helmet', 'body', 'gloves', 'boots', 'belt', 'amulet', 'ring']);
const ATTR_SLOTS = new Set(['amulet', 'ring', 'belt', 'gloves', 'boots', 'helmet', 'body']);
const SHORT = { fire: 'fire res', cold: 'cold res', lightning: 'lightning res', str: '+Str', dex: '+Dex', int: '+Int' };
function upgradePlan() {
  if (!S) return [];
  const G = S.gearCheck || [];
  const rv = NOW.resPlan || {};
  const lv = S.player.level || 1;
  const resGap = {};
  for (const k of ['fire', 'cold', 'lightning']) resGap[k] = Math.max(0, 75 - (rv[k] ?? 0));
  const attrGap = {};
  for (const s of NOW.attrShort || []) { const m = s.match(/^(STR|DEX|INT) (\d+)\/(\d+)/); if (m) attrGap[m[1].toLowerCase()] = +m[3] - +m[2]; }
  const totalRes = Object.values(resGap).reduce((a, b) => a + b, 0);
  const plan = [];
  for (const g of G) {
    let score = 0; const why = []; const want = [];
    const has = g.has || {};
    if (g.keep) continue; // a unique this build uses
    if (g.worn.length) {
      if (g.wrong) { score += 40; why.push('wrong base type'); }
      if (g.must) { score += 25; why.push('missing a must-have mod'); }
      if (g.pct != null && g.pct < 70) { score += (70 - g.pct) * 0.5; why.push(g.pct + '% of the guide target'); }
      const age = g.lv ? lv - g.lv : 0;
      if (age >= 12) { score += Math.min(30, age); why.push('base is ' + age + ' levels old'); }
    } else if (!g.target) continue; // nothing saved and nothing the guide asks for here
    if (RES_SLOTS.has(g.slot) && totalRes > 0) {
      const worst = Object.entries(resGap).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 2);
      const already = worst.reduce((a, [k]) => a + (has[k] || 0), 0);
      const gain = Math.min(35, totalRes * 0.3) * (already > 15 ? 0.3 : 1);
      if (gain > 3) { score += gain; want.push(...worst.map(([k]) => SHORT[k])); if (!why.length) why.push('short ' + worst.map(([k, v]) => v + '% ' + k).join(', ')); }
    }
    if (ATTR_SLOTS.has(g.slot)) {
      for (const [k, gap] of Object.entries(attrGap)) {
        if (gap <= 0) continue;
        score += Math.min(20, gap) * ((has[k] || 0) > 0 ? 0.3 : 1);
        want.push(SHORT[k]);
        if (!why.length) why.push(gap + ' short on ' + k.toUpperCase());
      }
    }
    for (const t of (g.want || []).slice(0, 2)) if (!/^U:/.test(t)) want.unshift(shortMod(t.replace(/^!/, '')));
    if (!g.worn.length && g.target) { score += 10; why.unshift('nothing saved as worn'); }
    plan.push({ slot: g.slot, label: g.label, score: Math.round(score), why: why.slice(0, 2).join(', ') || 'room to improve', want: [...new Set(want)].slice(0, 4) });
  }
  return plan.sort((a, b) => b.score - a.score);
}

// ---------- build check ----------
function grade(ok, weak) { return ok ? '<span class="cg ok">\u2713</span>' : weak ? '<span class="cg weak">!</span>' : '<span class="cg bad">\u2715</span>'; }
function renderCheck() {
  if (!S) return;
  const b = S.build, ph = b.phases[S.phaseIdx];
  const fixes = [];
  let pts = 0, max = 0;
  const score = (v, w) => { pts += v * w; max += w; };
  const blocks = [];
  // gear
  const G = (S.gearCheck || []).filter((g) => g.target || g.worn.length);
  const gRows = G.map((g) => {
    let st, txt;
    if (!g.worn.length) { st = grade(false, true); txt = '<span class="dim">no worn item saved</span>'; score(0.5, 1); }
    else if (g.wrong) { st = grade(false, false); txt = esc(g.worn.join(', ')) + ' <span class="bad">wrong base type</span>'; fixes.push([80, 'Replace ' + g.label + ': wrong base type for this build']); score(0.2, 1); }
    else if (g.must) { st = grade(false, true); txt = esc(g.worn.join(', ')) + ' <span class="warnc">missing a must-have mod</span>'; fixes.push([70, g.label + ': find one with the must-have mod']); score(0.5, 1); }
    else if (g.pct == null || g.pct >= 70) { st = grade(true); txt = esc(g.worn.join(', ')) + (g.pct != null ? ' <span class="dim">' + Math.min(g.pct, 999) + '% of target</span>' : ''); score(1, 1); }
    else { st = grade(false, g.pct >= 35); txt = esc(g.worn.join(', ')) + ' <span class="dim">' + g.pct + '% of target</span>'; if (g.pct < 35) fixes.push([60, 'Upgrade ' + g.label + ' (' + g.pct + '% of the guide target)']); score(g.pct / 100, 1); }
    if (g.old && g.worn.length) { txt += ' <span class="warnc">old base</span>'; fixes.push([40, g.label + ' is an old base, look for a newer one']); }
    const weak = !g.worn.length || g.wrong || g.must || g.old || (g.pct != null && g.pct < 70);
    return '<div class="crow">' + st + '<span class="ck">' + esc(g.label) + '</span><span>' + txt + '</span>' + (weak ? '<button class="mini tradebtn" data-act="trade" data-slot="' + esc(g.slot) + '" title="Open the official trade site with this slot\'s guide mods and the resists you need">Find upgrade</button>' : '') + '</div>';
  });
  if (G.some((g) => !g.worn.length)) fixes.push([30, 'Save your worn gear with Capture gear (in the Gear section of this page)']);
  blocks.push(['Gear ' + CAPTURE_BTN, gRows.join('') || '<span class="dim">No gear targets for this stage.</span>']);
  // resists
  const rv = NOW.resPlan || {};
  const rRows = ['fire', 'cold', 'lightning'].map((k) => {
    const v = rv[k] ?? 0;
    if (v < 75) fixes.push([v < 30 ? 90 : 50, 'Raise ' + k + ' resistance (' + v + '% of 75)']);
    score(Math.max(0, Math.min(1, v / 75)), 1);
    return '<div class="crow">' + grade(v >= 75, v >= 40) + '<span class="ck">' + k[0].toUpperCase() + k.slice(1) + '</span><span>' + v + '% <span class="dim">of 75</span></span></div>';
  }).join('') + '<div class="crow"><span class="cg info">i</span><span class="ck">Chaos</span><span>' + (rv.chaos ?? 0) + '%</span></div>' + (NOW.resGear ? '' : '<div class="dim">Counts only gear you have saved, quest rewards and the tree.</div>');
  blocks.push(['Resistances', rRows]);
  // attributes
  const aS = NOW.attrShort || [];
  if (aS.length) fixes.push([55, 'Short on ' + aS.join(', ')]);
  score(aS.length ? 0.4 : 1, 1);
  blocks.push(['Attributes', '<div class="crow">' + grade(!aS.length, true) + '<span>' + (aS.length ? 'Short on ' + esc(aS.join(', ')) : 'Meets this stage\'s targets') + '</span></div>']);
  // gems and skills
  const miss = NOW.gemsMissing || [];
  const locked = ph.gems.filter(([sk]) => { const u = (b.gemInfo || {})[sk]; return u && u.level > S.player.level; }).map(([sk]) => sk);
  if (miss.length) fixes.push([65, 'Get ' + miss.length + ' gem' + (miss.length > 1 ? 's' : '') + ': ' + miss.slice(0, 3).join(', ') + (miss.length > 3 ? '...' : '')]);
  score(miss.length ? Math.max(0, 1 - miss.length / 6) : 1, 1.5);
  blocks.push(['Gems and skills', '<div class="crow">' + grade(!miss.length, miss.length <= 2) + '<span>' + (miss.length ? 'Missing ' + esc(miss.join(', ')) : 'All usable gems in hand') + '</span></div>' +
    (locked.length ? '<div class="crow"><span class="cg info">i</span><span class="dim">Unlocks later: ' + esc(locked.join(', ')) + '</span></div>' : '') +
    '<div class="crow"><span class="cg info">i</span><span class="dim">Skills: ' + esc(ph.gems.map(([sk]) => sk).join(', ')) + '</span></div>']);
  // passives
  const P = NOW.passStat || { taken: 0, size: 0, refund: 0, off: 0 };
  if (P.refund) fixes.push([75, 'Respec ' + P.refund + ' passive point' + (P.refund > 1 ? 's' : '') + ' this stage no longer uses']);
  if (P.off) fixes.push([45, P.off + ' passive' + (P.off > 1 ? 's are' : ' is') + ' off the guide']);
  score(P.size ? P.taken / P.size : 1, 1.5);
  blocks.push(['Passives', '<div class="crow">' + grade(P.size && P.taken >= P.size, P.size && P.taken / P.size >= 0.6) + '<span>' + P.taken + ' of ' + P.size + ' guide points taken' + (P.refund ? ', <span class="warnc">' + P.refund + ' to refund</span>' : '') + (P.off ? ', <span class="warnc">' + P.off + ' off guide</span>' : '') + '</span></div>']);
  // ascendancy
  const asc = ph.ascendancy || [];
  const at = new Set(S.player.ascTaken || []);
  const ascDone = asc.filter((n) => at.has(n) || (S.player.ticks || {})['a:' + n]).length;
  blocks.push(['Ascendancy', '<div class="crow">' + grade(ascDone >= asc.length, ascDone > 0) + '<span>' + ascDone + ' of ' + asc.length + (asc.length ? ': ' + esc(asc.filter((n) => !at.has(n)).slice(0, 3).join(', ')) : '') + '</span></div>']);
  // flasks
  if (NOW.flask) fixes.push([35, 'Upgrade your flasks to the newest base']);
  const pct = max ? Math.round((pts / max) * 100) : 0;
  $('checkScore').textContent = '· ' + pct + '% on track for ' + ph.name;
  fixes.sort((x, y) => y[0] - x[0]);
  const fixHtml = fixes.length ? '<div class="cfix"><div class="cfh">Fix first</div><ol>' + fixes.slice(0, 5).map((f) => '<li>' + esc(f[1]) + '</li>').join('') + '</ol></div>' : '<div class="cfix ok">Nothing to fix. You are on track.</div>';
  $('checkBody').innerHTML = fixHtml + '<div class="cgrid">' + blocks.map(([t, h]) => '<div class="cblock"><div class="cbt">' + t + '</div>' + h + '</div>').join('') + '</div>';
}

// ---------- first-run tour and hover hints ----------
const TOUR = [
  ['.now', 'Your next steps', 'The most useful things to do right now, most urgent first. Click a line to jump to its details.'],
  ['#tree', 'Passive tree', 'Solid = taken, rings = what the guide wants. It zooms to the next node to take. Scroll to zoom, drag to move.'],
  ['[data-act=checkOpen]', 'Build check', 'Grades your gear, resists, gems and passives against the guide, and lists what to fix first. "Find upgrade" opens the trade site with the right filters.'],
  ['[data-act=charOpen]', 'Characters', 'Tap the character and build you are playing. Each character keeps its own builds and progress.'],
  ['.morebar', 'Everything else', 'Skills, gem shopping list, quests, flasks, resists, gear targets and more. In game: hover an item, Ctrl+C, then Ctrl+Shift+C to rate it.'],
  ['[data-act=settingsOpen]', 'Settings', 'Colors, text size, sound, trade league and the loot filter. This tour won\'t show again.']
];
let tourIdx = -1, tourStarted = false;
function tourStep(n) {
  const box = $('tour');
  if (n >= TOUR.length) { tourEnd(); return; }
  const [sel, title, text] = TOUR[n];
  const el = document.querySelector(sel);
  if (!el || !el.offsetParent) { tourStep(n + 1); return; }
  tourIdx = n;
  box.classList.remove('hidden');
  const r = el.getBoundingClientRect();
  const ring = box.querySelector('.tring');
  Object.assign(ring.style, { left: (r.left - 6) + 'px', top: (r.top - 6) + 'px', width: (r.width + 12) + 'px', height: Math.min(r.height + 12, window.innerHeight - r.top) + 'px' });
  box.querySelector('.tt').textContent = title;
  box.querySelector('.tx').textContent = text;
  box.querySelector('.tn').textContent = (n + 1) + ' of ' + TOUR.length;
  box.querySelector('[data-act=tourNext]').textContent = n === TOUR.length - 1 ? 'Done' : 'Next';
  const tb = box.querySelector('.tbox');
  const below = r.bottom + 180 < window.innerHeight;
  tb.style.left = Math.max(12, Math.min(r.left, window.innerWidth - 380)) + 'px';
  tb.style.top = (below ? r.bottom + 14 : Math.max(12, r.top - 170)) + 'px';
}
function tourEnd() { $('tour').classList.add('hidden'); tourIdx = 99; act({ type: 'tourDone' }); }

// Plain one-line explanations on mouse-over for anything that doesn't have one yet.
const HINTS = {
  '.now .nowrow': 'Click to jump to the details',
  '.pbar': 'Your progress on this stage',
  '#treeFit': 'Show the whole build',
  '#treeNext': 'Zoom to the next passive to take',
  '[data-act=readClip]': 'Read the item you copied with Ctrl+C in game',
  '[data-act=scanGems]': 'Read gem names from the skills window on screen',
  '[data-act=gemsBulk]': 'Tick every gem you can use right now',
  '.gsrow': 'Click when you have this gem cut',
  '.qrow': 'Click to tick or untick',
  '[data-act=equip]': 'Save this item as what you are wearing, so new items get compared to it',
  '[data-act=more]': 'Show or hide the rest of the sections',
  '.pcount button': 'Show one player or two',
  '[data-act=copy]': 'Copy this text, then paste it in a vendor\'s search box'
};
function addHints() {
  for (const [sel, txt] of Object.entries(HINTS)) document.querySelectorAll(sel).forEach((el) => { if (!el.title) el.title = txt; });
}

// ---------- session recap ----------
let recapShown = false, recapIsLast = false;
function fmtMin(m) { return m < 60 ? m + 'm' : Math.floor(m / 60) + 'h ' + (m % 60) + 'm'; }
function showRecap(r, isLast) {
  if (!r) return;
  recapIsLast = isLast;
  $('recapTitle').textContent = isLast ? 'Last session' : 'This session so far';
  const acts = Object.entries(r.acts || {}).filter(([, ms]) => ms > 60000).map(([a, ms]) => esc(a) + ' ' + fmtMin(Math.round(ms / 60000))).join(', ');
  $('recapBody').innerHTML = '<div class="rrow"><b>' + fmtMin(r.minutes || 0) + '</b> played' + (r.start ? ' <span class="dim">from ' + new Date(r.start).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' }) + '</span>' : '') + '</div>' +
    (r.players || []).map((p) => '<div class="rrow"><span class="ck">' + esc(p.label) + '</span><b>' + esc(p.name) + '</b> level ' + p.from + (p.to > p.from ? ' \u2192 <b>' + p.to + '</b> (+' + (p.to - p.from) + ')' : '') + ' · ' + p.deaths + ' death' + (p.deaths === 1 ? '' : 's') + (p.worst ? ' <span class="dim">(most in ' + esc(p.worst) + ')</span>' : '') + '</div>').join('') +
    (acts ? '<div class="rrow"><span class="ck">Acts</span>' + acts + '</div>' : '') +
    '<div class="rrow"><span class="ck">Gear</span>' + (r.upgrades || 0) + ' item' + (r.upgrades === 1 ? '' : 's') + ' equipped</div>';
  $('recapBox').classList.remove('hidden');
}

// ---------- level-up cue: a soft two-note chime ----------
let audioCtx = null;
function chime(force) {
  if (!force && S && S.ui && S.ui.sound === false) return;
  try {
    audioCtx = audioCtx || new AudioContext();
    const t = audioCtx.currentTime;
    [[659.25, 0], [987.77, 0.12]].forEach(([f, d]) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(0.12, t + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.6);
      o.connect(g).connect(audioCtx.destination); o.start(t + d); o.stop(t + d + 0.65);
    });
  } catch (_) {}
}

// ---------- settings: theme and text size ----------
// The five looks Al kept (Dec 29). Every look uses the same layout and font sizes; only colours, textures, frames and
// the title font change. Retired looks map to a kept one (proposal, easy to change here).
const LOOK_NAMES = { stone: 'Stone and orbs', vellum: "Mapmaker's vellum", frost: 'Frostbound', ember: 'Emberforge', vaal: 'Vaal temple' };
const LOOK_RETIRED = { classic: 'stone', glass: 'stone', glassw: 'ember', pixel: 'frost', moon: 'frost', comic: 'vellum', term: 'vaal' };
function currentLook() {
  const raw = localStorageSafe('look:' + pid);
  if (raw && LOOK_NAMES[raw]) return raw;
  const lk = (raw && LOOK_RETIRED[raw]) || 'stone';
  if (raw) { // someone who picked a look that's gone: save the new one once and say so
    localStorageSafe('look:' + pid, lk);
    setTimeout(() => toast('Your old look was retired. You now have ' + LOOK_NAMES[lk] + '. Change it in Setup.'), 1500);
  }
  return lk;
}
const THEME_NAMES = { gold: 'PoE2 Gold', vaal: 'Vaal Red', azure: 'Azure', verdant: 'Verdant', midnight: 'Midnight' };
// ---------- duo synergy: what your partner gives you, then what you give back ----------
// The tile and heading take the GIVER's color. Rows only when both halves are in the current builds.
// ---------- swap checklist (Al's pick, Dec 29): a few levels before the build changes stage, a tick list of
// what to have ready: new skill gems and supports, gear and Squire gear that change, ascendancy points, refunds.
// Built from the guide's own stage data, so it works for any staged build. Ticks are kept per character.
const SWAP_AHEAD = 5;
function swapItems(b, cur, nx) {
  const P = S.player, items = [];
  const OWN = new Set(Object.keys(P.gemsOwned || {}).map((g) => g.toLowerCase()));
  const own = (n) => OWN.has(String(n).toLowerCase());
  const curSk = new Map((cur.gems || []).map(([g, s]) => [g, new Set(s || [])]));
  const seen = new Set();
  for (const [g, sups] of nx.gems || []) {
    if (!curSk.has(g) && !seen.has(g)) items.push({ k: 'gem:' + g, cat: 'Skill gems', txt: '<b>' + esc(g) + '</b>', have: own(g) });
    seen.add(g);
    for (const s of sups || []) if (!(curSk.get(g) || new Set()).has(s)) items.push({ k: 'sup:' + g + '|' + s, cat: 'Supports', txt: '<b>' + esc(s) + '</b> <span class="dim">for ' + esc(g) + '</span>', have: !!(P.gemSlots || {})[g + '|' + s] });
  }
  const worn = new Set(Object.values(P.equipped || {}).flatMap((v) => [].concat(v || [])).filter(Boolean).map((x) => String(x.name || x).toLowerCase()));
  const cg = cur.gear || {};
  for (const [slot, lines] of Object.entries(nx.gear || {})) {
    if (JSON.stringify(cg[slot] || []) === JSON.stringify(lines)) continue;
    const u = lines.find((l) => l.startsWith('U:'));
    if (u) { const n = u.slice(2); if ((cg[slot] || []).includes(u)) continue; items.push({ k: 'gear:' + slot + ':' + n, cat: 'Your gear', txt: esc(SLOT_LABEL[slot] || slot) + ': <b>' + esc(n) + '</b>', have: worn.has(n.toLowerCase()) }); }
    else items.push({ k: 'gear:' + slot, cat: 'Your gear', txt: esc(SLOT_LABEL[slot] || slot) + ': ' + lines.slice(0, 2).map((m) => esc(shortMod(m.replace(/^!/, '')))).join(', '), have: false });
  }
  const cc = cur.companion || {};
  for (const [slot, it] of Object.entries(nx.companion || {})) {
    if (cc[slot] && cc[slot].name === it.name && JSON.stringify(cc[slot].mods) === JSON.stringify(it.mods)) continue;
    items.push({ k: 'comp:' + slot + ':' + it.name, cat: 'Squire gear', txt: esc(SLOT_LABEL[slot] || slot) + ': <b>' + esc(it.name) + '</b>' + (it.mods && it.mods.length ? ' <span class="dim">' + it.mods.slice(0, 2).map((m) => esc(shortMod(m))).join(', ') + '</span>' : ''), have: false });
  }
  const at = new Set(P.ascTaken || []);
  for (const a of nx.ascendancy || []) if (!at.has(a) && !(cur.ascendancy || []).includes(a)) items.push({ k: 'asc:' + a, cat: 'Ascendancy', txt: '<b>' + esc(a) + '</b>', have: false });
  const want = new Set((nx.tree && nx.tree.main) || []);
  if (want.size) {
    const refund = (P.taken || []).filter((n) => !want.has(n)).length;
    if (refund) items.push({ k: 'refund', cat: 'Passives', txt: 'Refund <b>' + refund + ' points</b> the next stage doesn\'t use, and have the gold for it <span class="dim">(they turn red on the tree once you switch)</span>', have: false });
  }
  return items;
}
function renderSwap(b) {
  const el = $('swap'); const sec = el && el.closest('section'); if (!el) return;
  const i = S.phaseIdx, cur = b.phases[i], nx = b.phases[i + 1], lv = S.player.level || 1;
  const show = cur && nx && nx.min && lv >= nx.min - SWAP_AHEAD;
  if (sec) sec.classList.toggle('hidden', !show);
  if (!show) { el.innerHTML = ''; return; }
  const items = swapItems(b, cur, nx);
  const T = S.player.swapTicks || {}; const pre = (b.id || b.label) + '|' + nx.name + '|';
  let done = 0;
  const cats = [];
  for (const it of items) { it.on = it.have || !!T[pre + it.k]; if (it.on) done++; let c = cats.find((x) => x[0] === it.cat); if (!c) cats.push(c = [it.cat, []]); c[1].push(it); }
  $('swapTitle').textContent = nx.name;
  $('swapCount').textContent = items.length ? done + '/' + items.length + ' ready' + (lv >= nx.min ? '' : ' · in ' + (nx.min - lv) + (nx.min - lv === 1 ? ' level' : ' levels')) : '';
  const ORD = ['Skill gems', 'Supports', 'Your gear', 'Squire gear', 'Ascendancy', 'Passives']; cats.sort((x, y) => ORD.indexOf(x[0]) - ORD.indexOf(y[0]));
  el.innerHTML = items.length ? cats.map(([c, L]) => '<div class="swh">' + esc(c) + '</div>' + L.map((it) =>
    '<div class="swrow' + (it.on ? ' on' : '') + '" data-act="swapTick" data-key="' + esc(pre + it.k) + '"><span class="scb">' + (it.on ? '\u2713' : '') + '</span><span>' + it.txt + (it.have ? ' <span class="swhave">have it</span>' : '') + '</span></div>').join('')).join('')
    : '<div class="dim">Nothing new to get: the next stage uses what you have.</div>';
}

function renderSynergy(b, idx) {
  const el = $('synergy'), Y = window.SYNERGY; const sec = el && el.closest('section');
  if (!el || !Y) return;
  const P = S.partner;
  if (sec) sec.classList.toggle('hidden', !P);
  if (!P) return;
  const ph = b.phases[idx] || b.phases[0];
  const myGems = new Set(); for (const [g, sups] of ph.gems || []) { myGems.add(g); (sups || []).forEach((x) => myGems.add(x)); }
  const me = { gems: myGems, taken: new Set(S.player.taken || []) };
  const pa = { gems: new Set(P.gems || []), taken: new Set(P.taken || []) };
  const myName = S.player.charName || 'P' + (pid + 1), pName = P.name;
  const myC = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#e3a54a', pC = P.accent || '#62c6ff';
  const icon = (k) => '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">' + (Y.icons[k] || '') + '</svg>';
  const row = (r, txt, c) => '<div class="syn-row"><span class="syn-ic" data-c="' + c + '">' + icon(r.icon) + '</span><div><b>' + esc(r.name) + '</b><div>' + esc(txt) + '</div></div></div>';
  const gets = Y.rules.filter((r) => r.giver(pa) && r.receiver(me));
  const gives = Y.rules.filter((r) => r.giver(me) && r.receiver(pa));
  const foot = Y.footers.filter((f) => f.when(me, pa)).map((f) => f.text());
  $('synBadge').textContent = 'P' + (pid + 1) + ' ' + myName;
  if (!gets.length && !gives.length) { el.innerHTML = '<div class="dim">No confirmed synergies for these builds yet.</div>'; return; }
  el.innerHTML = (gets.length ? '<div class="syn-h" data-c="p">' + esc(pName) + ' gives you</div>' + gets.map((r) => row(r, r.get(pName), 'p')).join('') : '') +
    (gives.length ? '<div class="syn-h" data-c="m">You give ' + esc(pName) + '</div>' + gives.map((r) => row(r, r.give(pName), 'm')).join('') : '') +
    (foot.length ? '<div class="syn-foot dim">' + foot.map(esc).join(' ') + '</div>' : '') +
    '<div class="syn-foot dim">Static advice from skill text: it doesn\u2019t see whether an enemy is cursed, ignited or frozen right now.</div>';
  el.querySelectorAll('[data-c="p"]').forEach((x) => x.style.setProperty('--sc', pC));
  el.querySelectorAll('[data-c="m"]').forEach((x) => x.style.setProperty('--sc', myC));
}

// ---------- Endgame Maps tab: the Atlas tree and every league tree (Al, Dec 31) ----------
// One tree at a time: buttons switch trees, a drawn picture of the picks beside the numbered list. Ticks are one shared
// list for both players, kept by the overlay (the game doesn't log Atlas points). Data: data/atlas.js (window.ENDGAME).
let egTree = localStorageSafe('egTree:' + pid) || 'atlas';
function egDone(id) { return new Set(((S.egTicks || {})[id]) || []); }
// Drawn path for the picks at positions idxs (all of them, or the ones not on a screenshot yet)
function egDrawn(t, done, idxs) {
  const N = idxs.map((k) => t.nodes[k]), cols = 4, gx = 110, gy = RAILQ ? 106 : 92, ox = 58, oy = 46;
  const pos = N.map((_, k) => { const r = Math.floor(k / cols), c = k % cols; return [ox + (r % 2 && t.ordered ? cols - 1 - c : c) * gx, oy + r * gy]; });
  const W = ox * 2 + (cols - 1) * gx, H = oy * 2 + (Math.ceil(N.length / cols) - 1) * gy + (RAILQ ? 32 : 18);
  const nx = t.ordered ? t.nodes.findIndex((x) => !done.has(x.n)) : -1;
  let g = '';
  if (t.ordered) g += '<polyline points="' + pos.map((p) => p.join(',')).join(' ') + '" fill="none" stroke="' + t.color + '" stroke-opacity="0.45" stroke-width="3"/>';
  N.forEach((x, k) => {
    const [cx, cy] = pos[k], on = done.has(x.n), r = x.kind === 'k' ? 21 : 16, num = idxs[k];
    const fill = on ? t.color : '#15110c', stroke = t.color, dash = x.gate ? ' stroke-dasharray="4 3"' : '';
    const shape = x.kind === 'c' ? '<polygon points="' + [[cx, cy - r - 3], [cx + r + 3, cy], [cx, cy + r + 3], [cx - r - 3, cy]].map((p) => p.join(',')).join(' ') + '"'
      : x.kind === 'k' ? '<polygon points="' + [0, 1, 2, 3, 4, 5].map((a) => [cx + r * Math.cos(Math.PI / 3 * a + Math.PI / 6), cy + r * Math.sin(Math.PI / 3 * a + Math.PI / 6)].map((v) => v.toFixed(1)).join(',')).join(' ') + '"'
      : '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"';
    if (num === nx) g += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r + 8) + '" fill="none" stroke="#fff3c4" stroke-width="2" class="egpulse"/>';
    g += shape + ' fill="' + fill + '" stroke="' + stroke + '" stroke-width="3"' + dash + '/>';
    g += '<text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" class="egnum' + (on ? ' on' : '') + '">' + (t.ordered ? num + 1 : '\u2022') + '</text>';
    if (RAILQ) { // bigger names on two lines
      const ls = ['']; for (const wd of x.n.split(' ')) { if (ls.length < 2 && ls[0] && (ls[0] + ' ' + wd).length > 15) ls.push(wd); else ls[ls.length - 1] = (ls[ls.length - 1] + ' ' + wd).trim(); }
      g += ls.map((s, j) => '<text x="' + cx + '" y="' + (cy + r + 17 + j * 14) + '" text-anchor="middle" class="eglab' + (on ? ' on' : '') + '">' + esc(s) + '</text>').join('');
      return;
    }
    const lab = x.n.length > 24 ? x.n.slice(0, 23) + '\u2026' : x.n;
    g += '<text x="' + cx + '" y="' + (cy + r + 17) + '" text-anchor="middle" class="eglab' + (on ? ' on' : '') + '">' + esc(lab) + '</text>';
  });
  return '<svg class="egsvg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMin meet">' + g + '</svg>';
}
// An Atlas master's whole board: 4 rows of 3 as in the game, the picks numbered in order and joined, the rest dimmed
function egBoard(t, done) {
  const cx = (k) => 75 + (k % 3) * 145, cy = (k) => 40 + Math.floor(k / 3) * 98, at = t.nodes.map((x) => t.grid.findIndex((o) => o[0] === x.n));
  const nx = t.nodes.findIndex((x) => !done.has(x.n));
  let g = '';
  for (let r = 0; r < 4; r++) g += '<text x="6" y="' + (45 + r * 98) + '" class="egrow">' + (r + 1) + '</text>';
  g += '<polyline points="' + at.map((k) => cx(k) + ',' + cy(k)).join(' ') + '" fill="none" stroke="' + t.color + '" stroke-opacity="0.45" stroke-width="3"/>';
  t.grid.forEach(([n, what], k) => {
    const p = at.indexOf(k), on = p >= 0 && done.has(n), x = cx(k), y = cy(k);
    g += '<g' + (p >= 0 ? ' class="egpk" data-egpk="' + esc(n) + '"' : '') + '><title>' + esc(n + ': ' + what) + '</title>';
    if (p >= 0 && p === nx) g += '<circle cx="' + x + '" cy="' + y + '" r="27" fill="none" stroke="#fff3c4" stroke-width="2" class="egpulse"/>';
    g += '<circle cx="' + x + '" cy="' + y + '" r="' + (p >= 0 ? 19 : 14) + '" fill="' + (on ? t.color : '#15110c') + '" stroke="' + (p >= 0 ? t.color : '#6d614d') + '" stroke-width="' + (p >= 0 ? 3 : 2) + '"/>';
    if (p >= 0) g += '<text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle" class="egnum' + (on ? ' on' : '') + '">' + (on ? '\u2713' : p + 1) + '</text>';
    g += '<text x="' + x + '" y="' + (y + 40) + '" text-anchor="middle" class="eglab big' + (p >= 0 ? ' on' : '') + '">' + esc(n) + '</text></g>';
  });
  return '<svg class="egsvg" viewBox="0 0 440 390" preserveAspectRatio="xMidYMin meet">' + g + '</svg>';
}
// Al's in-game screenshot with the picks it shows marked (same numbers and "next" glow as the list); the rest stay drawn
function egPicture(t, done) {
  if (t.grid) return egBoard(t, done);
  const all = t.nodes.map((_, k) => k);
  const im = t.image; if (!im || !im.src) return egDrawn(t, done, all);
  const nx = t.ordered ? t.nodes.findIndex((x) => !done.has(x.n)) : -1;
  const R = Math.round(im.w / 30);
  let g = '<image href="' + esc(im.src) + '" x="0" y="0" width="' + im.w + '" height="' + im.h + '"/>';
  const marked = all.filter((k) => (im.marks || {})[t.nodes[k].n]);
  for (const k of marked) {
    const [x, y] = im.marks[t.nodes[k].n], on = done.has(t.nodes[k].n), bx = x + R * 1.3, by = y - R * 1.3;
    if (k === nx) g += '<circle cx="' + x + '" cy="' + y + '" r="' + (R * 1.9) + '" fill="none" stroke="#fff3c4" stroke-width="' + Math.round(R / 4) + '" class="egpulse"/>';
    g += '<circle cx="' + x + '" cy="' + y + '" r="' + (R * 1.45) + '" fill="none" stroke="' + t.color + '" stroke-width="' + Math.round(R / 5) + '"/>';
    g += '<circle cx="' + bx + '" cy="' + by + '" r="' + R + '" fill="' + (on ? t.color : '#15110c') + '" stroke="' + t.color + '" stroke-width="' + Math.round(R / 6) + '"/>';
    g += '<text x="' + bx + '" y="' + (by + R * 0.38) + '" text-anchor="middle" class="egbig' + (on ? ' on' : '') + '">' + (k + 1) + '</text>';
  }
  const rest = all.filter((k) => !marked.includes(k));
  return '<svg class="egsvg egshot" viewBox="0 0 ' + im.w + ' ' + im.h + '" preserveAspectRatio="xMidYMin meet">' + g + '</svg>' +
    (im.caption ? '<div class="eglegend dim">' + esc(im.caption) + '</div>' : '') +
    (rest.length ? '<div class="egrest">Not on your screenshot yet</div>' + egDrawn(t, done, rest) : '');
}
function renderAtlas() {
  const el = $('atlas'), E = window.ENDGAME; const sec = el && el.closest('section');
  NOW.atlas = null;
  if (!el || !E) return;
  const lv = S.player.level || 1, tabbed = document.body.classList.contains('tabbed');
  if (sec) sec.classList.toggle('hidden', !tabbed && lv < 60);
  // the old per-player Atlas ticks join the shared list once (anything either player ticked)
  if (!localStorageSafe('egMerged:' + pid)) { const old = JSON.parse(localStorageSafe('atlas:' + pid) || '[]'); if (old.length) act({ type: 'egMerge', names: old }); localStorageSafe('egMerged:' + pid, '1'); }
  const core = E.trees[0], cdone = egDone(core.id);
  const cn = core.nodes.find((x) => !cdone.has(x.n));
  if (lv >= 60 && cn) NOW.atlas = 'Atlas tree: take <b>' + esc(cn.n) + '</b>' + (cn.pick ? ' (pick ' + esc(cn.pick) + ')' : '') + ' <span class="dim">(' + esc(cn.why) + ')</span>';
  if (!E.trees.some((t) => t.id === egTree)) egTree = 'atlas';
  const t = E.trees.find((x) => x.id === egTree), done = egDone(t.id);
  const cnt = (x) => { const d = egDone(x.id); return x.nodes.filter((nd) => d.has(nd.n)).length; };
  $('atlasCount').textContent = '\u00b7 ' + t.name + ' ' + cnt(t) + '/' + t.nodes.length;
  const btns = '<div class="egtabs">' + E.trees.map((x) => '<button class="egtab' + (x.id === t.id ? ' on' : '') + '" data-egtree="' + x.id + '"><i class="egdot eg-' + x.id + '"></i>' + esc(x.name) + ' <span class="dim">' + cnt(x) + '/' + x.nodes.length + '</span></button>').join('') + '</div>';
  const nx = t.ordered ? t.nodes.findIndex((x) => !done.has(x.n)) : -1;
  const list = '<ol class="eglist' + (t.ordered ? '' : ' unordered') + '">' + t.nodes.map((x, k) => '<li class="' + (done.has(x.n) ? 'done' : '') + (k === nx ? ' nx' : '') + '"><label><input type="checkbox" data-egn="' + esc(x.n) + '"' + (done.has(x.n) ? ' checked' : '') + '>' +
    '<span class="egn">' + (t.ordered ? '<b class="egk">' + (k + 1) + '</b>' : '') + '<b>' + esc(x.n) + '</b>' + (x.kind === 'k' ? ' <i class="egtag">keystone</i>' : x.kind === 'c' ? ' <i class="egtag">choice</i>' : '') +
    (x.pick ? ' <span class="egpick">pick: ' + esc(x.pick) + '</span>' : '') + '<br><span class="dim">' + esc(x.why) + (x.gate ? ' \u00b7 opens ' + esc(x.gate) : '') + '</span></span></label></li>').join('') + '</ol>';
  const src = t.source.map(([n, u, d]) => n + ' (' + d + ')').join(', ');
  el.innerHTML = btns + '<div class="egbody eg-' + t.id + '"><div class="egpic">' + egPicture(t, done) +
    '<div class="eglegend dim">' + (t.grid ? 'Lit = picks in order, click one to tick it. Hover any for what it does.' : '\u25CF notable \u2B22 keystone \u25C6 choice \u00b7 dashed = opens later') + '</div></div><div class="egside"><div class="egmeta"><b>' + t.points + ' points.</b> ' + esc(t.how) + '</div>' +
    (t.note ? '<div class="egnote">' + esc(t.note) + '</div>' : '') + list + '<div class="dim bnote">Source: ' + esc(src) + '. Ticks are shared by both players.</div></div></div>';
  el.querySelectorAll('[data-egtree]').forEach((b) => b.addEventListener('click', () => { egTree = b.dataset.egtree; localStorageSafe('egTree:' + pid, egTree); renderAtlas(); }));
  el.querySelectorAll('[data-egpk]').forEach((p) => p.addEventListener('click', () => act({ type: 'egPick', tree: t.id, name: p.dataset.egpk, on: !done.has(p.dataset.egpk) })));
  el.querySelectorAll('input[data-egn]').forEach((cb) => cb.addEventListener('change', () => act({ type: 'egPick', tree: t.id, name: cb.dataset.egn, on: cb.checked })));
}

// ---------- compact combat mode (in-game strips only) ----------
// One bar per player outside towns: the top Next step and how many are waiting; in a boss area, up to three attacks
// with a short dodge each (a list, not a guess at what comes next). Main decides when (S.compact); Alt+Home flips it.
function renderCompact() {
  const bar = $('cbar'); if (!bar) return;
  const on = !DASH && !!S.compact && !S.interact; // edit mode (Home) always shows the full panel so it can be moved
  document.body.classList.toggle('compact', on);
  bar.classList.toggle('hidden', !on);
  if (!on) return;
  const z = String(S.zone || '');
  const boss = (window.BOSSES || []).find((x) => x.zone.test(z) && x.strip && x.strip.length);
  const badge = '<span class="cb-tag">P' + (pid + 1) + '</span>';
  if (boss) {
    bar.className = 'cbar boss';
    bar.innerHTML = badge + boss.strip.slice(0, 3).map(([a, d]) => '<span class="cb-at"><b>' + esc(a) + '</b><i>' + esc(d) + '</i></span>').join('');
    bar.title = boss.name + ' (from the boss card). Alt+Home for the full panel.';
    return;
  }
  const items = (NOW.items || []).filter((x) => x.html);
  const top = items[0];
  const txt = top ? top.html.replace(/<button[\s\S]*?<\/button>/g, '').replace(/<span class="dim">[\s\S]*?<\/span>/g, '').replace(/\s+/g, ' ').trim() : 'Nothing to do right now';
  bar.className = 'cbar';
  bar.innerHTML = badge + '<span class="cb-tip">' + txt + '</span>' + (items.length > 1 ? '<span class="cb-n">' + (items.length - 1) + ' more</span>' : '');
  bar.title = 'Compact mode outside towns. Alt+Home for the full panel.';
}

// ---------- boss cards ----------
// The boss for the area you're in opens on its own (and goes to the top of Next steps); otherwise the next boss for your level.
function renderBosses() {
  const el = $('bosses'); const B = window.BOSSES || []; if (!el || !B.length) return;
  const z = String(S.zone || ''); const lv = S.player.level || 1;
  const here = B.find((x) => x.zone.test(z));
  const nextB = here || B.find((x) => x.lvl >= lv - 1) || B[B.length - 1];
  NOW.boss = here && here.moves.length ? '<b>' + esc(here.name) + '</b>: ' + esc(here.moves[0][0]) + ' <span class="dim">\u2192 ' + esc(here.moves[0][2]) + '</span> <span class="dim">· ' + esc(here.res.split('.')[0]) + '</span>' : null;
  $('bossCount').textContent = '· ' + (here ? 'fighting ' : 'next: ') + nextB.name;
  // visual cards (Al's "Dodge tiles"): a colored tile per attack with its dodge word, element chips with your resists,
  // and a risk meter from your own resists only (proposed rule: any under 40 high, any under 75 medium, else low)
  const T = window.BOSS_TILES || { moves: [], icons: {}, dodges: {} };
  const RV = NOW.resPlan || null;
  const EL = [['fire', 'Fire'], ['cold', 'Cold'], ['lightning', 'Lightning'], ['chaos', 'Chaos']];
  const icon = (k) => '<svg class="ic" viewBox="' + (T.viewBox || '0 0 40 40') + '" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">' + (T.icons[k] || '') + '</svg>';
  el.innerHTML = B.map((x) => {
    const key = 'boss:' + pid + ':' + x.name; const saved = localStorageSafe(key);
    const open = x === here || (saved ? saved === 'open' : x === nextB);
    const els = EL.filter(([k]) => new RegExp(k === 'lightning' ? 'lightning|shock' : k, 'i').test(x.res));
    const phys = /physical|armour/i.test(x.res);
    const vals = RV ? els.map(([k]) => RV[k]).filter((v) => v != null) : [];
    const risk = vals.length ? (vals.some((v) => v < 40) ? 3 : vals.some((v) => v < 75) ? 2 : 1) : 0;
    const meter = risk ? '<div class="bk-risk r' + risk + '" title="Based on your resists only (not life or armour). Proposed rule: any of these under 40 is high, any under 75 medium."><span class="pips">' + [1, 2, 3].map((n) => '<i class="' + (n <= risk ? 'o' : '') + '"></i>').join('') + '</span><b>' + ['', 'Low', 'Medium', 'High'][risk] + ' risk for you</b></div>' : '';
    const chips = els.map(([k, l]) => { const v = RV ? RV[k] : null; return '<span class="' + (v != null && v < 75 ? 'bad' : '') + '"><b>' + l + '</b>' + (v != null ? ' ' + v + ' of 75' : '') + '</span>'; }).join('') + (phys ? '<span><b>Physical</b>: life, armour</span>' : '');
    const tiles = T.moves.filter((t) => t.boss === x.name);
    const rows = x.moves.map((m, k) => {
      const t = tiles[k]; const dg = t && T.dodges[t.dodge];
      return '<div class="bk-row">' + (dg ? '<div class="bk-tile" data-dodge="' + t.dodge + '">' + icon(t.icon) + '<span>' + esc(dg.label) + '</span></div>' : '') +
        '<div class="bk-txt"><div class="bk-an"><b>' + esc(m[0]) + '</b>' + (t && t.noBlock ? '<span class="nb">No block</span>' : '') + '</div><div class="dim">' + esc(m[1]) + '</div><div class="bk-do">' + esc(t ? t.text : m[2]) + '</div></div></div>';
    }).join('');
    return '<details class="bossd bk' + (x === here ? ' here' : '') + '" data-key="' + esc(key) + '"' + (open ? ' open' : '') + '><summary><b>' + esc(x.name) + '</b> <span class="dim">· ' + esc(x.act) + ', area ' + x.lvl + '</span></summary>' +
      '<div class="bk-head">' + meter + '</div><div class="bk-els">' + chips + '</div>' + rows +
      (x.moves.length === 1 ? '<div class="dim bnote">Guides confirm only this one. Expect more.</div>' : '') +
      (x.note ? '<div class="dim bnote">' + esc(x.note) + '</div>' : '') + '</details>';
  }).join('') + '<div class="dim bnote">From 1.0 boss guides, checked against two where they existed. Guides didn\u2019t cover every attack, so a missing move isn\u2019t a safe one. Dodge tiles are a reading of the guide text.</div>';
  el.querySelectorAll('details.bossd').forEach((d) => d.addEventListener('toggle', () => localStorageSafe(d.dataset.key, d.open ? 'open' : 'closed')));
}

// ---------- zone guide ----------
function renderZone() {
  const z = S.zoneInfo;
  NOW.zone = null; NOW.zoneCls = ''; NOW.zoneRank = 0;
  if (!z) return;
  const open = z.quests.filter((q) => !q.done);
  const parts = [];
  if (open.length) parts.push(open.map((q) => '<b>' + esc(q.name) + '</b> <span class="dim">· ' + esc(q.reward) + '</span>').join('; '));
  const danger = z.deathsHere >= 2;
  if (danger) parts.push('<span class="zdanger">Careful: ' + z.deathsHere + ' deaths here' + (z.mineHere ? ' (' + z.mineHere + ' yours)' : '') + '</span>');
  if (!parts.length) return;
  NOW.zone = '<span class="dim">' + esc(z.zone) + ':</span> ' + parts.join(' · ');
  NOW.zoneCls = danger ? 'warn' : '';
  NOW.zoneRank = open.length ? 88 : 40;
}

// ---------- loot mode ----------
const lootWord = (r) => !r ? '' : r.verdict === 'unique' ? 'Build unique' : r.verdict === 'base' ? 'Crafting base' : r.countText || r.verdict;
function renderLoot() {
  const L = S.loot || { on: false, items: [] };
  const btn = $('lootBtn');
  if (btn) { btn.classList.toggle('on', L.on); btn.textContent = L.on ? 'Loot: on' + (L.items.length ? ' (' + L.items.length + ')' : '') : 'Loot'; }
  const el = $('loot');
  if (!L.on && !L.items.length) { el.classList.add('hidden'); return; }
  el.classList.remove('hidden');
  const tag = (i) => '<span class="ltag p' + (i + 1) + '">P' + (i + 1) + '</span>';
  const rows = L.items.map((x, idx) => {
    const me = x.per.find((r) => r.i === pid);
    const dest = x.to == null ? '<span class="lsell">Sell / salvage</span>' : tag(x.to) + ' <b>' + esc(lootWord(x.per.find((r) => r.i === x.to))) + '</b>';
    const mine = x.to === pid ? ' mine' : '';
    return '<div class="lrow' + mine + '"><span class="lname ' + esc(x.rarity || '') + '">' + esc(x.name) + '</span><span class="ldest">' + dest + '</span>' +
      '<span class="lx" data-act="lootDrop" data-idx="' + idx + '" title="Remove">\u00d7</span>' +
      (me && x.to !== pid && me.verdict !== 'na' && me.verdict !== 'skip' ? '<div class="lme dim">You: ' + esc(lootWord(me)) + (me.slot ? ' · ' + esc(me.slot) : '') + '</div>' : '') + '</div>';
  }).join('');
  const mineCount = L.items.filter((x) => x.to === pid).length;
  el.innerHTML = '<div class="lhead"><span>Loot split</span><span class="dim">' + (L.on ? 'Ctrl+C then Ctrl+Shift+C on each drop' : 'loot mode off') + '</span>' +
    (L.items.length ? '<button class="mini" data-act="lootClear">Clear</button>' : '') + '</div>' +
    (rows || '<div class="dim lempty">No drops yet. Hover one in game, Ctrl+C, then Ctrl+Shift+C.</div>') +
    (L.items.length ? '<div class="lsum dim">' + mineCount + ' for you · ' + L.items.filter((x) => x.to == null).length + ' to sell</div>' : '');
}

// ---------- controller view: big text, pages through the top steps ----------
let tvPage = 0, tvTimer = null;
function renderTv() {
  const el = $('tv');
  if (!(S.ui && S.ui.tv && DASH)) { el.classList.add('hidden'); clearInterval(tvTimer); tvTimer = null; return; }
  el.classList.remove('hidden');
  if (!tvTimer) tvTimer = setInterval(() => { tvPage++; drawTv(); }, 8000);
  drawTv();
}
function drawTv() {
  const el = $('tv');
  const r0 = lastItem && lastItem.results ? lastItem.results[pid] : null;
  const banner = r0 && r0.kind === 'item' && Date.now() - lastItem.at < 60000;
  const items = (NOW.items || []).filter((x) => x.cls !== 'soft' && !(banner && x.label === 'Gear'));
  const per = 2, pages = Math.max(1, Math.ceil(items.length / per));
  const pg = tvPage % pages;
  const show = items.slice(pg * per, pg * per + per);
  let html = '';
  const r = lastItem && lastItem.results ? lastItem.results[pid] : null;
  if (r && r.kind === 'item' && Date.now() - lastItem.at < 60000) {
    html += '<div class="tvitem v-' + r.verdict + '"><span class="tvn">' + esc(lastItem.name) + '</span><span class="tvv">' + esc(countLine(r)) + '</span></div>';
  }
  html += show.map((x) => '<div class="tvrow ' + (x.cls || '') + '"><div class="tvk">' + icon(x.label) + x.label + '</div><div class="tvt">' + x.html + '</div></div>').join('') || '<div class="tvrow"><div class="tvt dim">Nothing pressing right now.</div></div>';
  if (pages > 1) html += '<div class="tvdots">' + Array.from({ length: pages }, (_, k) => '<i class="' + (k === pg ? 'on' : '') + '"></i>').join('') + '</div>';
  el.innerHTML = html;
}

function renderResFix() {
  const RF = S.player.resFix, el = $('res');
  if (!RF || !el) return;
  const old = el.querySelector('.resfix'); if (old) old.remove();
  const d = document.createElement('div');
  d.className = 'resfix';
  d.innerHTML = '<b>Fix ' + RF.el + ' first.</b> ' + (RF.itemName ? 'Your ' + esc(RF.slotName) + ' (' + esc(RF.itemName) + ') has ' + (RF.has ? RF.has + '%' : 'no') + ' ' + RF.el + ' resist.' : 'Your ' + esc(RF.slotName) + ' slot is empty.') +
    ' A replacement around your level can roll about +' + RF.add + '%, taking you to ~' + RF.after + '%.' + (RF.second ? ' You are ' + RF.short + '% short, so plan on your ' + esc(RF.second.slotName) + ' too.' : '') +
    ' <button class="mini" data-act="trade" data-slot="' + esc(RF.slot) + '">Find ' + esc(RF.slotName) + '</button>' + (RF.from === 'estimate' ? ' <span class="dim" title="Estimated from saved gear. Scan your character panel (Ctrl+Shift+C) for exact numbers.">(estimate)</span>' : '');
  el.appendChild(d);
}

function applyUi() {
  const u = S.ui || {};
  document.body.dataset.theme = 'gold'; // the separate colour theme is retired: the five looks carry the colours
  document.body.dataset.look = currentLook();
  document.body.dataset.pid = String(pid);
  document.body.classList.toggle('tvmode', !!u.tv && DASH && !RAILQ);
  document.documentElement.style.setProperty('--strip-alpha', String(u.alpha || 0.92));
  if ($('setTv')) $('setTv').textContent = u.tv ? 'On' : 'Off';
  if ($('setCompact')) $('setCompact').textContent = u.compact !== false ? 'On' : 'Off';
}
function renderSettings() {
  const u = S.ui || { theme: 'gold', scale: 1 };
  const lk = currentLook();
  $('lookRow').innerHTML = Object.entries(LOOK_NAMES).map(([k, n]) => '<button class="' + (lk === k ? 'on' : '') + '" data-act="look" data-look="' + k + '">' + n + '</button>').join('');
  if ($('themeRow')) $('themeRow').closest('.srow').classList.add('hidden');
  if (false) $('themeRow').innerHTML = Object.entries(THEME_NAMES).map(([k, n]) => '<button class="sw sw-' + k + (u.theme === k ? ' on' : '') + '" data-act="theme" data-theme="' + k + '"><i></i>' + n + '</button>').join('');
  const pct = Math.round((u.scale || 1) * 100);
  if (document.activeElement !== $('scaleIn')) $('scaleIn').value = pct;
  const ap = Math.round((u.alpha || 0.92) * 100);
  if ($('alphaIn') && document.activeElement !== $('alphaIn')) $('alphaIn').value = ap;
  if ($('alphaVal')) $('alphaVal').textContent = ap + '%';
  $('scaleVal').textContent = pct + '%';
  const f = S.filter || {};
  if ($('setFilterAuto')) $('setFilterAuto').textContent = 'Auto: ' + (f.auto ? 'on' : 'off');
  $('setSound').textContent = (u.sound !== false) ? 'On' : 'Off';
  if ($('setPopup')) $('setPopup').textContent = (u.popup !== false) ? 'On' : 'Off';
  if (document.activeElement !== $('leagueIn')) $('leagueIn').value = u.league || 'Conquerors of Wraeclast';
  const up = S.update || {};
  if ($('setUpd')) $('setUpd').textContent = up.available ? 'Install ' + up.available.version : 'Check (you have ' + (up.current || '?') + ')';
}
$('scaleIn').addEventListener('input', () => { $('scaleVal').textContent = $('scaleIn').value + '%'; });
$('scaleIn').addEventListener('change', () => act({ type: 'ui', scale: +$('scaleIn').value / 100 }));
if ($('alphaIn')) {
  $('alphaIn').addEventListener('input', () => { $('alphaVal').textContent = $('alphaIn').value + '%'; document.documentElement.style.setProperty('--strip-alpha', String(+$('alphaIn').value / 100)); });
  $('alphaIn').addEventListener('change', () => act({ type: 'ui', alpha: +$('alphaIn').value / 100 }));
}

// ---------- update banner ----------
function renderUpdate() {
  const u = S.update || {};
  const ub = $('updBtn');
  if (ub) {
    ub.classList.toggle('ready', !!u.available);
    ub.textContent = u.busy ? 'Updating...' : u.checking ? 'Checking...' : u.available ? 'Update to ' + u.available.version : 'v' + (u.current || '?') + '  \u21BB';
    ub.title = u.available ? 'Install version ' + u.available.version + ' and restart' : 'You have version ' + (u.current || '?') + '. Click to check for a newer one.';
  }
  const el = $('updateBar');
  if (!u.available) { el.classList.add('hidden'); return; }
  el.classList.remove('hidden');
  el.innerHTML = 'Update <b>' + esc(u.available.version) + '</b> is ready' + (u.available.notes ? ': ' + esc(u.available.notes) : '') +
    (u.busy ? ' <span class="dim">installing...</span>' : ' <button class="mini" data-act="installUpdate">Install and restart</button>') +
    (u.error ? ' <span class="bad">' + esc(u.error) + '</span>' : '');
}

// ---------- session stats ----------
function dur(ms) { const m = Math.round(ms / 60000); return m < 60 ? m + 'm' : Math.floor(m / 60) + 'h ' + (m % 60) + 'm'; }
function renderStats() {
  const st = S.stats || {};
  const parts = [];
  if (st.sessionStart) parts.push('Session ' + dur(Date.now() - st.sessionStart));
  if (st.curAct && st.actTime && st.actTime[st.curAct]) parts.push(st.curAct + ' ' + dur(st.actTime[st.curAct]));
  parts.push('Deaths ' + (st.deathsSession || 0) + ' this session' + (st.deathsTotal > st.deathsSession ? ', ' + st.deathsTotal + ' total' : ''));
  if (st.worstZone && st.worstCount > 1) parts.push('worst: ' + st.worstZone + ' (' + st.worstCount + ')');
  $('stats').textContent = parts.join(' · ');
  const acts = Object.entries(st.actTime || {});
  $('stats').title = acts.length ? 'Time per act: ' + acts.map(([a, t]) => a + ' ' + dur(t)).join(', ') : '';
}
setInterval(() => { if (S) renderStats(); }, 60000);

// ---------- quest rewards ----------
// ---------- endgame checklist (replaces the quest list once the campaign is behind you) ----------
function isEndgame() { return (S.player.level || 1) >= 65; }
function resShortNow() {
  const rv = NOW.resPlan || {};
  const o = {};
  for (const k of ['fire', 'cold', 'lightning']) o[k] = Math.max(0, 75 - (rv[k] ?? 0));
  return o;
}
function endgameItems() {
  const rv = NOW.resPlan || {};
  const G = S.gearCheck || [];
  const b = S.build;
  const capped = ['fire', 'cold', 'lightning'].every((k) => (rv[k] ?? 0) >= 75);
  const gearOk = G.length && G.every((g) => g.worn.length && !g.wrong && (g.pct == null || g.pct >= 70));
  const lastStage = S.phaseIdx === b.phases.length - 1;
  return [
    { key: 'maps', text: 'Reach the endgame map device and run your first Waystones' },
    { key: 'res', text: 'Elemental resistances capped at 75%', auto: capped, hint: capped ? '' : 'lowest is ' + Math.min(...['fire', 'cold', 'lightning'].map((k) => rv[k] ?? 0)) + '%' },
    { key: 'chaos', text: 'Chaos resistance at 0% or higher', auto: (rv.chaos ?? 0) >= 0 },
    { key: 'stage', text: 'Following the guide\'s endgame stage', auto: lastStage },
    { key: 'gear', text: 'Every gear slot at 70%+ of the guide target', auto: !!gearOk },
    { key: 'trials', text: 'Third and fourth ascendancy trials done (8 points)' },
    { key: 'atlas', text: 'Spend your atlas passive points' },
    { key: 't5', text: 'Waystones tier 1 to 5' },
    { key: 't10', text: 'Waystones tier 6 to 10' },
    { key: 't15', text: 'Waystones tier 11 to 15' },
    { key: 't16', text: 'Tier 16 Waystones and pinnacle boss prep' }
  ];
}
function renderEndgame() {
  const ticks = S.player.endgame || {};
  const items = endgameItems();
  const done = (x) => x.auto != null ? x.auto : !!ticks[x.key];
  const n = items.filter(done).length;
  $('questCount').textContent = '· endgame ' + n + '/' + items.length;
  $('quests').innerHTML = items.map((x) => '<div class="qrow' + (done(x) ? ' done' : '') + '"' + (x.auto == null ? ' data-act="egTick" data-key="' + x.key + '" title="Click the box to tick"' : ' title="Checked automatically"') + '><span class="box"></span><span class="qa">' + esc(x.text) + '</span>' + (x.auto != null ? ' <span class="dim">auto</span>' : '') + (x.hint ? ' <span class="dim">· ' + esc(x.hint) + '</span>' : '') + '</div>').join('');
  const nx = items.find((x) => !done(x));
  NOW.quest = nx ? 'Endgame: <b>' + esc(nx.text) + '</b>' : null;
  document.querySelector('section[data-sec="quests"] h3').firstChild.textContent = 'Endgame checklist ';
}

function renderQuests() {
  if (isEndgame()) { renderEndgame(); return; }
  { const h = document.querySelector('section[data-sec="quests"] h3'); if (h && h.firstChild) h.firstChild.textContent = 'Quest rewards '; }
  const qs = S.quests || [];
  const done = qs.filter((q) => q.done).length;
  const spirit = qs.filter((q) => q.done).reduce((s, q) => { const m = q.reward.match(/\+(\d+) to Spirit/); return s + (m ? +m[1] : 0); }, 0);
  const wsp = qs.filter((q) => q.done && /Weapon Set Passive/.test(q.reward)).length * 2;
  $('questCount').textContent = '· ' + done + '/' + qs.length + ' · ' + spirit + ' Spirit, ' + wsp + ' weapon set points earned';
  const z = (S.zone || '').toLowerCase();
  const acts = [...new Set(qs.map((q) => q.act))];
  const here = qs.find((q) => q.area.toLowerCase() === z);
  const focusAct = here ? here.act : (qs.find((q) => !q.done) || qs[qs.length - 1] || {}).act;
  // Every act gets its own group with all its rewards; the act you're in (or the next unfinished one) starts open.
  const rows = [];
  for (const act of acts) {
    const list = qs.filter((q) => q.act === act);
    const d = list.filter((q) => q.done).length;
    const saved = localStorageSafe('qact:' + pid + ':' + act);
    const open = saved ? saved === 'open' : act === focusAct;
    const sp = list.reduce((n, q) => { const m = q.reward.match(/\+(\d+) to Spirit/); return n + (m ? +m[1] : 0); }, 0);
    const ws = list.filter((q) => /Weapon Set Passive/.test(q.reward)).length * 2;
    const sum = [sp ? sp + ' Spirit' : '', ws ? ws + ' weapon set points' : ''].filter(Boolean).join(', ');
    rows.push('<details class="qactd' + (d === list.length ? ' alldone' : '') + '" data-act-name="' + esc(act) + '"' + (open ? ' open' : '') + '><summary class="qact">' + esc(act) + ' · ' + d + '/' + list.length + (sum ? ' <span class="dim">· ' + sum + '</span>' : '') + '</summary>');
    if (act === focusAct) {
      const nextQ = (here && !here.done) ? here : list.find((q) => !q.done);
      NOW.quest = nextQ ? (nextQ === here ? 'Here: ' : 'Next: ') + '<b>' + esc(nextQ.area) + '</b> <span class="dim">' + esc(nextQ.reward) + '</span>' +
        ' <button class="mini nowdone" data-act="quest" data-key="' + esc(nextQ.key) + '" title="Got this reward? Tick it now.">Done</button>' : null;
    }
    for (const q of list) {
      const isHere = q.area.toLowerCase() === z;
      rows.push('<div class="qrow' + (q.done ? ' done' : '') + (isHere ? ' here' : '') + '" data-act="quest" data-key="' + esc(q.key) + '" title="' + (q.manual ? 'Set by you. ' : q.done ? 'Ticked from the game log. ' : '') + 'Click the box to toggle.">' +
        '<span class="box"></span><span class="qa">' + esc(q.area) + '</span> <span class="qn">' + esc(q.name) + '</span>' + (isHere ? ' <span class="qhere">you are here</span>' : '') +
        '<div class="qr">' + esc(q.reward) + '</div></div>');
    }
    rows.push('</details>');
  }
  $('quests').innerHTML = rows.join('');
  $('quests').querySelectorAll('details.qactd').forEach((dd) => dd.addEventListener('toggle', () => localStorageSafe('qact:' + pid + ':' + dd.dataset.actName, dd.open ? 'open' : 'closed')));
}

function renderVendor(b) {
  const v = b.vendor || [];
  $('vendor').innerHTML = v.length ? v.map((x, i) => '<div class="vrow"><button class="mini" data-act="copy" data-i="' + i + '">Copy</button> <span class="vl">' + esc(x.label) + '</span><code>' + esc(x.text) + '</code></div>').join('') + '<div class="dim vh">Paste into the search box in a vendor window to highlight useful items.</div>' : '<span class="dim">This guide has no vendor search string.</span>';
}

function ago(iso) {
  const m = Math.round((Date.now() - (typeof iso === 'number' ? iso : Date.parse(iso))) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return m + ' min ago';
  const h = Math.round(m / 60);
  return h < 48 ? h + ' h ago' : Math.round(h / 24) + ' days ago';
}

// ---------- attributes from the tree you've allocated ----------
const CLASS_BASE = { Duelist: [11, 11, 7], Ranger: [7, 15, 7], Mercenary: [11, 11, 7], Huntress: [7, 15, 7] };
function treeAttributes(cls, ph) {
  const base = (S.build && S.build.classBase) || CLASS_BASE[cls] || [0, 0, 0];
  const tot = { str: base[0], dex: base[1], int: base[2] };
  let flex = 0;
  const guideAttr = Object.fromEntries(((ph.tree && ph.tree.attr) || []).map(([n, a]) => [n, a]));
  if (!TREE) return { tot, flex };
  for (const id of S.player.taken || []) {
    const n = TREE.nodes[id];
    if (!n) continue;
    if (n[2] === 6) {
      const a = guideAttr[id];
      if (a === 's') tot.str += 5; else if (a === 'd') tot.dex += 5; else if (a === 'i') tot.int += 5; else flex++;
      continue;
    }
    for (const st of nodeStats(id, cls)) {
      let m;
      if ((m = st.match(/^\+(\d+) to all Attributes/i))) { tot.str += +m[1]; tot.dex += +m[1]; tot.int += +m[1]; }
      else if ((m = st.match(/^\+(\d+) to (Strength|Dexterity|Intelligence) and (Strength|Dexterity|Intelligence)/i))) { for (const w of [m[2], m[3]]) tot[w.slice(0, 3).toLowerCase()] += +m[1]; }
      else if ((m = st.match(/^\+(\d+) to (Strength|Dexterity|Intelligence)$/i))) tot[m[2].slice(0, 3).toLowerCase()] += +m[1];
    }
  }
  return { tot, flex };
}

function renderAttrs(b, ph, idx) {
  // Target = the higher of the guide's target and what this stage's skill gems need at your level.
  const { flex } = treeAttributes(b.className, ph);
  const HA = haveAttrs(b, ph);
  const G = GEM_NEED || {};
  const need = (k) => Math.max(ph.attrs[k] || 0, G[k] || 0);
  const fromGems = (k) => (G[k] || 0) > (ph.attrs[k] || 0);
  NOW.attr = null;
  const tracked = HA.real || (S.player.taken || []).length > 0;
  const slack = HA.real ? 0 : flex * 5;
  // Flexible +5 points could have gone anywhere, so they only soften the guide's own targets, not what gems hard-require.
  const shortOn = ['str', 'dex', 'int'].filter((k) => tracked && HA.v[k] + (fromGems(k) ? 0 : slack) < need(k));
  const cell = (k, label) => '<span class="' + (shortOn.includes(k) ? 'short' : '') + '" title="' + (fromGems(k) ? 'Level ' + G.gemLv + ' skill gems need ' + G[k] + ' (guide target ' + (ph.attrs[k] || 0) + ')' : 'Guide target') + '">' + label + ' ' +
    (tracked ? '<b>' + HA.v[k] + '</b><span class="dim">/' + need(k) + '</span>' : '<b>' + need(k) + '</b>') + (fromGems(k) ? '<i class="gemsrc">gems</i>' : '') + '</span>';
  let html = '<div class="attrs">' + cell('str', 'Str') + cell('dex', 'Dex') + cell('int', 'Int') + '</div>';
  html += '<div class="attrnote dim">' + (HA.real ? 'Your real totals, from the character panel ' + ago(S.player.sheet.at) + '.' : 'From your tree and saved gear' + (flex ? ', plus ' + flex + ' flexible +5 point' + (flex > 1 ? 's' : '') : '') + '. Scan the character panel (Ctrl+Shift+C) for exact totals.') +
    (G.gemLv ? ' Targets marked <i class="gemsrc">gems</i> are what your level ' + G.gemLv + ' skill gems need.' : '') + '</div>';
  if (shortOn.length) {
    html += '<div class="attrnote"><span class="short">Short ' + shortOn.map((k) => (need(k) - HA.v[k]) + ' ' + k.toUpperCase()).join(', ') + '.</span> <span class="dim">Take attribute nodes, or gear and jewels with them.</span></div>';
    if (idx === S.phaseIdx) NOW.attr = 'Short on ' + shortOn.map((k) => '<b>' + k.toUpperCase() + '</b> ' + HA.v[k] + '/' + need(k) + (fromGems(k) ? ' <span class="dim">for level ' + G.gemLv + ' gems</span>' : '')).join(', ');
  }
  if (idx === S.phaseIdx) NOW.attrRows = [['str', 'Strength'], ['dex', 'Dexterity'], ['int', 'Intelligence']].map(([k, l]) => ({ label: l, have: tracked ? HA.v[k] : null, need: need(k), short: shortOn.includes(k) ? need(k) - HA.v[k] : 0, gems: fromGems(k) })); // center rail Stats
  if (idx === S.phaseIdx) NOW.attrShort = shortOn.map((k) => k.toUpperCase() + ' ' + HA.v[k] + '/' + need(k));
  $('attrs').innerHTML = html;
}

function renderTicks(el, kind, list, show, countEl) {
  const t = Object.assign({}, S.player.ticks || {});
  if (kind === 'a') for (const n of S.player.ascTaken || []) t['a:' + n] = true;
  const done = list.filter((n) => t[kind + ':' + n]).length;
  $(countEl).textContent = done + '/' + list.length;
  const editing = S.interact;
  // Locked: show only the next few. Edit: show all so you can tick them.
  const rows = editing ? list : list.filter((n) => !t[kind + ':' + n]).slice(0, show);
  const rest = editing ? 0 : list.filter((n) => !t[kind + ':' + n]).length - rows.length;
  $(el).innerHTML = rows.map((n) => {
    const isDone = !!t[kind + ':' + n];
    return '<div class="tick' + (isDone ? ' done' : '') + '" data-act="tick" data-kind="' + kind + '" data-name="' + esc(n) + '"><span class="box"></span>' + esc(n) + '</div>';
  }).join('') + (rest > 0 ? '<div class="more">+' + rest + ' more</div>' : '') + (!rows.length ? '<span class="dim">All taken.</span>' : '') +
    (kind === 'a' ? '<div class="dim asch">In the guide\'s order. Ticks itself if the game logs the point; otherwise click one when you take it.</div>' : '');
}

// Every ascendancy point in the build, in the order to unlock it, with the stage it comes in. Always the full list.
function renderAscList(b, idx) {
  const order = [];
  b.phases.forEach((ph, pi) => (ph.ascendancy || []).forEach((n) => { if (!order.some((o) => o.name === n)) order.push({ name: n, pi, min: ph.min }); }));
  const t = Object.assign({}, S.player.ticks || {});
  for (const n of S.player.ascTaken || []) t['a:' + n] = true;
  const done = order.filter((o) => t['a:' + o.name]).length;
  $('ascCount').textContent = done + '/' + order.length;
  const next = order.find((o) => !t['a:' + o.name]);
  $('asc').innerHTML = order.length ? '<ol class="asclist">' + order.map((o) => {
    const isDone = !!t['a:' + o.name];
    const when = o.pi <= idx ? 'now' : 'from Lv ' + o.min;
    return '<li class="tick' + (isDone ? ' done' : '') + (o === next ? ' ascnext' : '') + '" data-act="tick" data-kind="a" data-name="' + esc(o.name) + '"><span class="box"></span>' +
      esc(o.name) + ' <span class="dim">' + (isDone ? 'taken' : when) + '</span>' + (o === next ? ' <span class="pill">next</span>' : '') + '</li>';
  }).join('') + '</ol><div class="dim asch">Unlock them top to bottom. Ticks itself if the game logs the point; otherwise click one when you take it.</div>'
    : '<span class="dim">This build lists no ascendancy points.</span>';
}

function shortMod(m) {
  return m
    .replace(/^Adds (\d+) to (\d+) (\w+) [Dd]amage to Attacks$/, '$1-$2 $3 to attacks')
    .replace(/to maximum Life/, 'life')
    .replace(/to Level of all (\w+) Skills/, '$1 skills')
    .replace(/ Resistance$/, ' res')
    .replace(/increased Movement Speed/, 'move speed')
    .replace(/increased Attack Speed/, 'attack speed')
    .replace(/increased Evasion Rating/, 'inc evasion')
    .replace(/to Evasion Rating/, 'evasion');
}

// ---------- item card ----------
function renderItem(ev) {
  const r = ev.results[pid];
  const o = ev.results[1 - pid];
  const card = $('item');
  if (!r) { card.classList.add('hidden'); return; }

  let html = '<div class="t ' + esc(ev.rarity) + '">' + esc(ev.name) + '</div>';
  if (ev.base && ev.base !== ev.name) html += '<div class="meta">' + esc(ev.base) + (r.slotLabel ? ' · ' + esc(r.slotLabel) : '') + '</div>';
  else if (r.slotLabel) html += '<div class="meta">' + esc(r.slotLabel) + '</div>';

  html += '<div class="verdict cnt v-' + r.verdict + '">' + esc(countLine(r)) + (r.usefulText ? '<small>' + esc(r.usefulText) + '</small>' : '') + (r.but ? '<small class="but">' + esc(r.but) + '</small>' : '') + '</div>';
  if (r.rows && r.rows.length) html += '<ul class="cmp">' + r.rows.map((x) => { const [mk, tip] = TIER_MARK[x.tier] || TIER_MARK.unsure; return '<li class="c-' + x.tier + '"' + (tip ? ' title="' + tip + '"' : '') + '><i>' + mk + '</i><span>' + esc(x.text) + '</span></li>'; }).join('') + '</ul>';

  const info = [];
  if (r.notes) info.push(...r.notes);
  if (!r.hasEquipped && r.kind === 'item' && r.verdict !== 'na') info.push('No worn item saved for this slot');
  if (r.lines && r.verdict !== 'na') info.push(...r.lines);
  if (r.ringCmp && r.ringCmp.length) {
    html += '<div class="ringcmp">' + r.ringCmp.map((c) => '<span class="' + (c.replace ? 'rep' : '') + '">vs <b>' + c.tag + '</b> ' + esc(c.name) + ' <i>\u2605 ' + c.count.key + ', + ' + c.count.useful + '</i>' + (c.replace || c.tag === 'Ring ' + r.wornRing ? ' <em>' + [c.tag === 'Ring ' + r.wornRing ? 'this ring' : '', c.replace ? (r.ringCmp.length > 1 ? 'your weaker ring, compared above' : 'compared above') : ''].filter(Boolean).join(', ') + '</em>' : '') + '</span>').join('') + '</div>';
  }
  const li = (t) => '<li class="' + (/^Low item level/.test(t) ? 'lvl' : /^Wrong base|Missing a must/.test(t) ? 'warnl' : '') + '">' + esc(t) + '</li>';
  if (info.length) html += '<ul class="notes">' + info.slice(0, 3).map(li).join('') + '</ul>';
  let more = '';
  if (info.length > 3) more += '<ul class="notes">' + info.slice(3).map(li).join('') + '</ul>';
  if (r.matched && r.matched.length) {
    more += '<ul>' + r.matched.map((m) => '<li class="' + (m.ok ? 'ok' : 'miss') + (m.must ? ' must' : '') + '">' + esc(shortMod(m.text)) + '</li>').join('') + '</ul>';
  }

  if (o && o.verdict && o.verdict !== 'na') {
    const otherName = pid === 0 ? 'P2' : 'P1';
    html += '<div class="other">' + otherName + ': <b>' + esc(countLine(o)) + '</b>' + (o.usefulText ? ' <span class="dim">' + esc(o.usefulText) + '</span>' : '') + (o.but ? '<div class="dim">' + esc(o.but) + '</div>' : '') + '</div>';
  }

  if (r.craft && r.craft.lines && r.craft.lines.length) {
    more += '<div class="craft' + (r.craft.worth ? '' : ' no') + '"><span class="k">Craft</span><ul>' + r.craft.lines.map((l) => '<li>' + esc(l) + '</li>').join('') + '</ul></div>';
  }
  if (more) html += '<details class="carddet"' + (CARD_OPEN ? ' open' : '') + '><summary>Details</summary>' + more + '</details>';
  if (r.isWorn) html += '<div class="equiphint">\u2713 Saved as worn' + savedAs(r) + '</div>';
  else if (r.slot && ['upgrade', 'unique', 'good'].includes(r.verdict)) html += '<div class="equiphint">Equipped it? Press <b>Ctrl+V</b> ' + (r.slot === 'ring' ? (r.rings.every(Boolean) ? 'and pick Ring 1 or Ring 2.' : 'to save it in the empty ring slot.') : r.setKind === 'weapon' ? 'and pick its weapon slot.' : 'so later comparisons use it.') + '</div>';
  if (r.slot === 'ring') html += r.isWorn ? '<button class="edit-only" data-act="equip" data-ring="' + (3 - r.wornRing) + '" data-name="' + esc(ev.name) + '">Move to Ring ' + (3 - r.wornRing) + '</button>' : ringBtns(ev.name, r.rings, 'edit-only');
  else if (r.setKind && r.verdict !== 'na') html += setBtns(ev.name, r.setKind, 'edit-only', r.wornSet);
  else if (r.slot && r.verdict !== 'na' && !r.isWorn) html += '<button class="edit-only" data-act="equip">I\'m wearing this</button>';

  card.innerHTML = html;
  const det = card.querySelector('details.carddet');
  if (det) det.addEventListener('toggle', () => { CARD_OPEN = det.open; });
  card.classList.remove('hidden');
  if (renderItem.lastKey !== ev.at) { renderItem.lastKey = ev.at; card.classList.remove('enter'); void card.offsetWidth; card.classList.add('enter'); }

  clearTimeout(itemTimer);
  card.classList.remove('collapsed');
  if (!card._collapseWired) { card._collapseWired = true; card.addEventListener('click', (e) => { if (card.classList.contains('collapsed') && !e.target.closest('[data-act], summary, a')) card.classList.remove('collapsed'); }); }
  // dashboard keeps the last item, folded to its name and verdict after 3 minutes (click to open)
  if (DASH) { itemTimer = setTimeout(() => card.classList.add('collapsed'), 180000); return; }
  const quiet = r.verdict === 'na';
  itemTimer = setTimeout(() => { if (!S || !S.interact) { card.classList.add('hidden'); lastItem = null; } }, quiet ? 6000 : 30000);
}

window.overlay.onState((s) => {
  const phaseChanged = S && (S.phaseIdx !== s.phaseIdx || S.player.charName !== s.player.charName || S.build.title !== s.build.title);
  S = s;
  if (phaseChanged) viewIdx = null;
  render();
  $('treeUndo').classList.toggle('hidden', !(s.player.treeBefore > 0));
  $('showBackup').classList.toggle('hidden', !(s.moved && s.moved.backup));
  $('treeUndo').textContent = 'Switch tree back (' + s.player.treeBefore + ' points)';
  if (s.askChar && !charAsked && RAILQ !== 'page' && (DASH || s.interact)) charsOpen(true); // a strip over the game waits for edit mode
  else if (!s.askChar && charAsked) { charAsked = false; $('charBox').classList.add('hidden'); }
  if (!$('charBox').classList.contains('hidden')) renderChars();
  if ($('lfBox') && !$('lfBox').classList.contains('hidden')) renderLootFilter();
});

window.overlay.onItem((ev) => {
  lastItem = ev;
  renderItem(ev);
  if (RAILQ === 'page' && S) render(); // the center page was drawn before this item arrived
  if (S && S.ui && S.ui.tv) drawTv();
  const r = ev.results[pid];
  if (r && r.isWorn && NOW.upgrade && NOW.upgrade.includes('<b>' + esc(ev.name) + '</b>')) { NOW.upgrade = null; renderNow(); } // saved: that step is done
  if (r && !r.isWorn && (r.verdict === 'upgrade' || r.verdict === 'unique')) {
    NOW.upgrade = (r.verdict === 'unique' ? 'Build unique: ' : 'Equip ') + '<b>' + esc(ev.name) + '</b>' + (r.verdict === 'upgrade' ? ': ' + esc(r.why ? shortMod(r.why) : r.countText) : '') + (r.slotLabel ? ' <span class="dim">' + esc(r.slotLabel) + '</span>' : '');
    NOW.upgradeAt = Date.now();
    renderNow();
  }
  const strip = $('strip');
  if (r && !r.isWorn && (r.verdict === 'upgrade' || r.verdict === 'unique')) {
    const cls = r.verdict === 'unique' ? 'flash-unique' : 'flash';
    strip.classList.add(cls);
    setTimeout(() => strip.classList.remove(cls), 3500);
    if (!RAILQ) toast(r.verdict === 'unique' ? 'Build unique' : (r.slotLabel || 'Item') + ': ' + r.countText);
  }
});

window.overlay.onToast((t) => {
  if (t.kind === 'recap') { showRecap(S && S.recapNow, false); return; }
  toast(t.text, t.kind === 'filter');
  if (t.kind === 'phase' || t.kind === 'unlock') { chime(false); const st = $('strip'); st.classList.remove('flash'); void st.offsetWidth; st.classList.add('flash'); setTimeout(() => st.classList.remove('flash'), 1600); }
});

// filter: the loot filter changed. Stays 2 minutes, and a click copies the chat command that reloads it.
function toast(text, filter) {
  const el = $('toast'), click = !!filter && !!S && (DASH || S.interact);
  el.textContent = text + (click ? ' Click to copy.' : '');
  el.classList.toggle('tcopy', click);
  el.onclick = click ? () => act({ type: 'copyReload' }) : null;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show', 'tcopy'), filter ? 120000 : 3000);
}

// ---------- dashboard layout: action rail on the left, tabs on the right ----------
const TABS = [
  ['tree', 'Tree & Gear', ['tree', 'passives', 'attrs', 'asc', 'res', 'gear', 'flasks']],
  ['ascend', 'Ascendancy', ['ascend']],
  ['quests', 'Quests & Notes', ['synergy', 'bosses', 'quests', 'tips']],
  ['maps', 'Endgame Maps', ['atlas']],
];
const RAIL_SECS = ['swap', 'skills', 'gems', 'vendor', 'next'];
const RAIL_OPEN = ['swap', 'skills']; // the others fold to one-line headers; click to open (remembered)
let TAB = localStorageSafe('tab:' + pid) || 'tree';
function tabOf(sec) { const t = TABS.find(([, , s]) => s.includes(sec)); return t ? t[0] : null; }
function showTab(k) {
  if (!TABS.some((t) => t[0] === k)) k = 'tree';
  TAB = k; localStorageSafe('tab:' + pid, k);
  document.body.dataset.tab = k;
  document.querySelectorAll('.tabbar [data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === k));
  const secs = TABS.find((t) => t[0] === k)[2];
  document.querySelectorAll('.tabpane section[data-sec]').forEach((s) => s.classList.toggle('tabhide', !secs.includes(s.dataset.sec)));
  const foot = document.querySelector('.tabpane > footer'); if (foot) foot.classList.toggle('tabhide', k !== 'quests');
  const pane = document.querySelector('.tabpane'); if (pane) pane.scrollTop = 0;
  if (typeof render === 'function' && S) requestAnimationFrame(() => render());
}
function updateBadges(items) {
  if (!document.body.classList.contains('tabbed')) return;
  for (const [k] of TABS) {
    const el = document.getElementById('tb-' + k); if (!el) continue;
    const mine = (items || []).filter((x) => tabOf(x.sec) === k && x.cls !== 'soft' && x.html);
    el.textContent = mine.length ? String(mine.length) : '';
    el.className = 'tbadge' + (mine.some((x) => x.cls === 'warn') ? ' warn' : mine.some((x) => x.cls === 'hot') ? ' hot' : '');
  }
}
function setupTabs() {
  if (!DASH) return;
  const strip = $('strip'), body = $('body');
  const rail = document.createElement('div'); rail.className = 'rail';
  ['captureBar', 'now', 'item', 'loot'].forEach((id) => { const e = $(id); if (e) rail.appendChild(e); });
  // Gems live under Next steps on the left, always visible (not a tab). A copied item card sits above them.
  for (const n of RAIL_SECS) { const sec = document.querySelector('section[data-sec="' + n + '"]'); if (sec) { sec.classList.add('railsec'); if (RAIL_OPEN.includes(n)) sec.classList.remove('closed'); else { sec.classList.add('railfold'); if (localStorageSafe(secKey(n)) !== 'open') sec.classList.add('closed'); } rail.appendChild(sec); } }
  const area = document.createElement('div'); area.className = 'tabarea';
  const bar = document.createElement('nav'); bar.className = 'tabbar';
  bar.innerHTML = TABS.map(([k, l]) => '<button data-tab="' + k + '"><span>' + l + '</span><i class="tbadge" id="tb-' + k + '"></i></button>').join('');
  const pane = document.createElement('div'); pane.className = 'tabpane';
  const stage = document.createElement('div'); stage.className = 'stagebar';
  stage.addEventListener('click', (e) => { if (!e.target.closest('button')) stage.classList.toggle('open'); }); // long stage notes fold to two lines
  const ph = document.querySelector('.phase'), note = $('phaseNote');
  if (ph) stage.appendChild(ph); if (note) stage.appendChild(note);
  pane.appendChild(stage);
  // Tree & Gear tab: a compact tree on the left, gear on the right, side by side.
  const split = document.createElement('div'); split.className = 'tabsplit';
  const colL = document.createElement('div'), colR = document.createElement('div');
  colL.className = 'tscol'; colR.className = 'tscol'; split.appendChild(colL); split.appendChild(colR); pane.appendChild(split);
  const SPLIT_L = ['tree', 'asc', 'attrs', 'passives'], SPLIT_R = ['res', 'gear', 'flasks']; // resistances first: the most urgent fix
  for (const [list, col] of [[SPLIT_L, colL], [SPLIT_R, colR]]) for (const n of list) { const sec = document.querySelector('section[data-sec="' + n + '"]'); if (sec) { sec.classList.remove('closed'); col.appendChild(sec); } }
  document.querySelectorAll('section[data-sec]').forEach((sec) => { if (RAIL_SECS.includes(sec.dataset.sec) || sec.closest('.tabsplit')) return; sec.classList.remove('closed'); pane.appendChild(sec); });
  const foot = document.querySelector('footer'); if (foot) pane.appendChild(foot);
  area.appendChild(bar); area.appendChild(pane);
  strip.insertBefore(rail, body); strip.insertBefore(area, body);
  document.body.classList.add('tabbed');
  bar.addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) showTab(b.dataset.tab); });
  LESS = false; applyLess();
  showTab(TAB);
}
setupTabs();
