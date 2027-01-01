// PoE2 Build Overlay (shareable): tracks one or two builds imported from Mobalytics links.
// Layouts: "dashboard" (one window, P1 and P2 side by side, meant for a second monitor)
// or "strips" (two slim click-through strips over the game).
// Safety model: reads the clipboard text the game produces on Ctrl+C and the game's Client.txt log.
// It never reads game memory, never injects, never sends keys or mouse input.

'use strict';

const { execFile } = require('child_process');
const os = require('os');
const gemScan = require('./src/gemScan');
const screenRead = require('./src/screenRead');
const resStrip = require('./src/resStrip');
const resists = require('./src/resists');
const tradeLink = require('./src/tradeLink');
const { shell } = require('electron');
const { app, BrowserWindow, WebContentsView, globalShortcut, clipboard, desktopCapturer, ipcMain, screen, Tray, Menu, nativeImage, net } = require('electron');
const path = require('path');
const fs = require('fs');
const engine = require('./src/engine');
const { LogWatcher, findLog, eachLogLine, PASSIVE_RE, LEVEL_RE } = require('./src/logWatcher');
const { isUpdateRestart, showDash } = require('./src/quietShow');
const { PassiveTracker } = require('./src/passiveTracker');
const importer = require('./src/importer');
const chars = require('./src/chars');

const DEFAULT_QUESTS = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'quests.json'), 'utf8'));
let QUESTS = [];
const TREE_INDEX = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'tree-index.json'), 'utf8'));
const ACCENTS = ['#e3a54a', '#55c3e8'];
const BUILD_DATA = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'build-data.json'), 'utf8'));
const BUILDS = []; // filled from the player's setup (Mobalytics links)
const STRIP_W = 290;
// Strip windows grow with the Text size setting (the page is zoomed), so nothing is cut off on the right.
const stripW = () => Math.round(STRIP_W * uiState().scale);
const DASH_BG = '#121117';

if (!app.requestSingleInstanceLock()) { app.quit(); }

const rail = require('./src/rail'); // center rail layout: what is open and the view sizes

// ---------- persistent state ----------
const statePath = () => path.join(app.getPath('userData'), 'state.json');
const DEFAULT_STATE = {
  mode: 'rail', railMoved: true,
  logPath: '',
  hotkeys: { interact: 'Home', visible: 'Control+Home', collapse: 'Shift+Home', compact: 'Alt+Home' },
  bounds: {},
  questManual: {},
  setup: { count: 2, players: [{ urls: [], levels: {} }, { urls: [], levels: {} }] },
  players: [0, 1].map(() => ({ charName: '', level: 1, equipped: {}, ticks: {}, collapsed: false, variants: {} }))
};
let state = JSON.parse(JSON.stringify(DEFAULT_STATE));
function loadState() {
  try {
    const s = JSON.parse(fs.readFileSync(statePath(), 'utf8'));
    state = Object.assign({}, state, s);
    state.hotkeys = Object.assign({}, DEFAULT_STATE.hotkeys, s.hotkeys || {});
    state.bounds = s.bounds || {};
    state.setup = Object.assign({}, DEFAULT_STATE.setup, s.setup || {});
    state.setup.players = [0, 1].map((i) => { const sp = (Array.isArray(state.setup.players) ? state.setup.players : [])[i]; return Object.assign({ levels: {} }, sp && typeof sp === 'object' ? sp : {}, { urls: sp && Array.isArray(sp.urls) ? sp.urls.map(String) : [] }); });
    state.players = [0, 1].map((i) => Object.assign({}, DEFAULT_STATE.players[i], (s.players || [])[i] || {}));
    if (!['strips', 'dashboard', 'table', 'rail'].includes(state.mode)) state.mode = 'dashboard';
    // 1.0.57: everyone moves to the center rail once. Whoever goes back to an older layout stays there.
    state.railMoved = true;
    if (!s.railMoved && state.mode !== 'rail') { state.railFrom = state.mode; state.mode = 'rail'; }
    rawState = s;
  } catch (_) {
    // first run, or a file that can't be read: keep that file, never write over it
    try { if (fs.existsSync(statePath())) fs.copyFileSync(statePath(), path.join(app.getPath('userData'), 'state.unreadable-' + stamp() + '.json')); } catch (_e) {}
  }
}
let rawState = null; // the save as it was read, before anything touched it
const stamp = () => new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-');
let noSave = false; // set when the old save could not be backed up: then nothing is written over it
// Written next to the save first, then swapped in, so a crash halfway never leaves half a file.
function writeState() {
  if (noSave) return;
  const tmp = statePath() + '.tmp', text = JSON.stringify(state, null, 2);
  try { fs.writeFileSync(tmp, text); fs.renameSync(tmp, statePath()); } catch (_) { try { fs.writeFileSync(statePath(), text); } catch (_e) {} }
}
let saveTimer = null;
let progressReady = false; // true once the saved trees are back in the tracker: before that an empty tree would be saved
// Passives, ascendancy and auto-ticked quests are saved too, with how far the log has been read,
// so progress survives restarts even when the log grows past what a fresh read would cover.
function syncProgress() {
  if (!progressReady) return;
  try {
    state.players.forEach((p, i) => {
      if (!tracker.taken || !tracker.taken[i]) return;
      p.savedPassives = [...tracker.taken[i]];
      p.savedAsc = [...tracker.asc[i]];
      keepSlot(i);
    });
    state.questAutoSaved = [...questAuto];
    // before the first build is set up nothing in the log has been counted yet
    if (watcher.file && BUILDS.length) state.logResume = { file: watcher.file, offset: watcher.offset, head: watcher.head, ts: Date.now() };
  } catch (_) {}
}
function saveState() {
  syncProgress();
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { syncProgress(); writeState(); }, 300); // the log may have been read further since
}

function saveStateNow() {
  clearTimeout(saveTimer);
  syncProgress(); writeState();
}

// ---------- runtime ----------
const strips = [];   // strip-mode BrowserWindows, one per player
const views = [];    // dashboard-mode WebContentsViews, one per player
let dashWin = null;
let midView = null;   // shared table layout: the middle view (both players)
let barView = null;   // shared table layout: the tab bar across the top
let railView = null;  // center rail layout: the strip of icons
const pageViews = []; // center rail layout: the center panel, one page per player, made when first opened
let railUi = rail.start(); // what is open in the center panel (src/rail.js)
const tableUi = { tab: 'main' }; // shared table: which tab is open (main = Board or Route, Al's Setup choice)
const TABLE_TABS = ['main', 'gear', 'tree', 'ascend', 'gems', 'atlas', 'bosses', 'quests', 'setup'];
const tableMain = () => ((state.ui || {}).tableMain === 'route' ? 'route' : 'board');
let switching = false;
let interact = false;
let visible = true;
let zone = '';
let logStatus = { ok: false, path: null };
let lastItem = null;
let lastEval = null;
let tray = null;
const watcher = new LogWatcher();
const tracker = new PassiveTracker(BUILDS);
let trackingLive = false;
// Quest rewards: an area counts as done once you go on to a different (non-town) area.
let questAreas = new Set();
function rebuildQuests() {
  const src = (BUILDS.find((b) => b.quests && b.quests.length) || {}).quests || DEFAULT_QUESTS;
  QUESTS = src.map(([act, area, name, reward]) => ({ act, area, name, reward, key: area + '|' + name }));
  questAreas = new Set(QUESTS.map((q) => q.area.toLowerCase()));
}
const questAuto = new Set();
let lastField = null;
const IGNORE_ZONE = /^(\(unknown\)|\(null\)|act \d+|interlude)$/i;
const TOWN_ZONE = /encampment|outpost|refuge|hideout|\btown\b|\bcamp\b|sanctuary/i;
let lastTown = null;
function onZone(z) {
  if (IGNORE_ZONE.test(z)) return false;
  const lz = z.toLowerCase();
  if (TOWN_ZONE.test(z) && !questAreas.has(lz)) {
    // A town we haven't been to before means a new act: the last quest area is finished.
    if (lastTown && lastTown !== lz && lastField && questAreas.has(lastField) && trackingLive) questAuto.add(lastField);
    lastTown = lz;
    return true;
  }
  if (lastField && lastField !== lz && questAreas.has(lastField) && trackingLive) questAuto.add(lastField);
  lastField = lz;
  return true;
}
// ---------- session stats (from the log) ----------
const stats = { sessionStart: null, deaths: {}, actTime: {}, curAct: null, lastTs: null };
function resetStats() { stats.sessionStart = null; stats.deaths = {}; stats.actTime = {}; stats.curAct = null; stats.lastTs = null; }
// ---------- session recap ----------
const recap = { base: {}, now: {}, upgrades: 0 };
function recapLevel(ev) {
  const k = String(ev.name).toLowerCase();
  if (!stats.sessionStart || (ev.ts && ev.ts < stats.sessionStart)) { recap.base[k] = ev.level; return; }
  if (recap.base[k] == null) recap.base[k] = ev.level - 1;
  recap.now[k] = ev.level;
}
function recapView() {
  const vis = typeof visibleCount === 'function' ? visibleCount() : BUILDS.length;
  const players = BUILDS.slice(0, vis).map((b, i) => {
    const p = state.players[i]; const k = String(p.charName || '').toLowerCase();
    const sv = statsView(i);
    const from = recap.base[k] != null ? recap.base[k] : p.level;
    return { label: b.label, cls: b.className, name: p.charName || b.className, from, to: recap.now[k] != null ? recap.now[k] : p.level, deaths: sv.deathsSession, worst: sv.worstZone };
  });
  return { at: new Date().toISOString(), start: stats.sessionStart, minutes: stats.sessionStart ? Math.round((Date.now() - stats.sessionStart) / 60000) : 0, players, acts: Object.assign({}, stats.actTime), upgrades: recap.upgrades };
}
app.on('before-quit', () => {
  syncProgress();
  try { fs.writeFileSync(statePath(), JSON.stringify(state, null, 2)); } catch (_) {}
  try {
    const r = recapView();
    if (r.minutes > 5 || r.players.some((x) => x.to > x.from)) { state.lastRecap = Object.assign(r, { seen: false }); fs.writeFileSync(statePath(), JSON.stringify(state, null, 2)); }
  } catch (_) {}
});

function statsZone(z, ts) {
  if (stats.lastTs && stats.curAct && stats.sessionStart && ts >= stats.sessionStart) {
    const dt = ts - stats.lastTs;
    if (dt > 0 && dt < 30 * 60 * 1000) stats.actTime[stats.curAct] = (stats.actTime[stats.curAct] || 0) + dt;
  }
  stats.lastTs = ts;
  const q = QUESTS.find((x) => x.area.toLowerCase() === String(z).toLowerCase());
  if (q && q.act !== stats.curAct) {
    stats.curAct = q.act;
  }
}
function statsView(i) {
  const p = state.players[i];
  const name = (p && p.charName || '').toLowerCase();
  const list = stats.deaths[name] || [];
  const sess = list.filter((d) => stats.sessionStart && d.ts >= stats.sessionStart);
  const byZone = {};
  for (const d of list) byZone[d.zone] = (byZone[d.zone] || 0) + 1;
  const worst = Object.entries(byZone).sort((a, b) => b[1] - a[1])[0];
  return { sessionStart: stats.sessionStart, deathsSession: sess.length, deathsTotal: list.length, worstZone: worst ? worst[0] : null, worstCount: worst ? worst[1] : 0, curAct: stats.curAct, actTime: stats.actTime };
}

// ---------- gem scan: one screenshot per key press, read with Windows' built-in OCR ----------
// GGG's overlay rules allow reading the screen once per manual key press while the player knows what it is for.
// Split screen is side by side: the left half is P1, the right half is P2.
let scanning = false;
let scanKeyOk = false;
let lastOcrError = '';
function runOcr(file, boxes) {
  return new Promise((resolve) => {
    execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'scripts', 'ocr.ps1'), file].concat(boxes ? ['-Boxes'] : []),
      { timeout: 20000, windowsHide: true, maxBuffer: 4 * 1024 * 1024 }, (err, out, errOut) => {
        if (err) {
          // Keep the full error next to the app so it can be read and fixed.
          lastOcrError = String(errOut || err.message || err).trim();
          try { fs.mkdirSync(path.join(__dirname, 'logs'), { recursive: true }); fs.writeFileSync(path.join(__dirname, 'logs', 'scan-error.txt'), new Date().toISOString() + '\n' + lastOcrError + '\n'); } catch (_) {}
          resolve(null);
        } else resolve(String(out || ''));
      });
  });
}
function gameDisplay() {
  const all = screen.getAllDisplays();
  const dash = dashWin && !dashWin.isDestroyed() ? screen.getDisplayMatching(dashWin.getBounds()) : null;
  const prim = screen.getPrimaryDisplay();
  if (!dash || dash.id !== prim.id) return prim;
  return all.find((d) => d.id !== dash.id) || prim;
}
function scanCandidates(i) {
  const b = BUILDS[i], p = state.players[i];
  const owned = new Set(Object.keys(p.gemsOwned || {}).map((g) => g.toLowerCase()));
  const names = new Set();
  b.phases.forEach((ph) => ph.gems.forEach(([sk, sups]) => [sk].concat(sups).forEach((g) => names.add(g))));
  for (const o of Object.values(b.optional || {})) for (const st of o.steps || []) if (st.gem) [st.gem[0]].concat(st.gem[1] || []).forEach((g) => names.add(g));
  return [...names].filter((g) => !owned.has(g.toLowerCase()));
}
// Find the word "Resistances" on a piece of the screenshot, crop the row of numbers under it, enlarge, read left to right.
// Passive tree open: the "Skill points" number sits at the far right of its label and often drops out of a
// full-screen read, so find the label and read the strip to its right (and the weapon set rows under it) zoomed in.
async function readPointsStrip(file, piece, tmp) {
  const out = await runOcr(file, true);
  if (!out) return null;
  const words = screenRead.parseBoxes(out);
  const lab = words.filter((w) => /^points:?$/i.test(w.text) && !words.some((v) => v.line === w.line && /ascend/i.test(v.text))).sort((p, q) => p.y - q.y)[0]; // the skill points row is the top one
  if (!lab) return null;
  const n = await readLoneNumber(piece, { x0: lab.x + lab.w + lab.h * 0.6, x1: lab.x + lab.w * 4.5, y0: lab.y - lab.h * 0.4, y1: lab.y + lab.h * 2.2 }, file.replace(/\.png$/, '-pts.png'), tmp, 100,
    (t) => { try { fs.writeFileSync(path.join(__dirname, 'logs', 'last-scan-points.txt'), new Date().toISOString() + '\n' + (t || '(nothing)')); } catch (_) {} });
  return n;
}
// One number in a box of the screenshot, read behind a printed word. null when it can't be read.
async function readLoneNumber(piece, box, f2, tmp, TH, log) {
  const sz = piece.getSize();
  const x0 = Math.max(0, Math.round(box.x0)), x1 = Math.min(sz.width, Math.round(box.x1));
  const y0 = Math.max(0, Math.round(box.y0)), y1 = Math.min(sz.height, Math.round(box.y1));
  if (x1 - x0 < 10 || y1 - y0 < 6) return null;
  // Windows OCR skips a lone digit, so: scale the strip to 300 px tall, make it dark text on white,
  // and put a printed word ("Points") in front of it. Then it reads "Points 4".
  const H = 300;
  let crop = piece.crop({ x: x0, y: y0, width: x1 - x0, height: y1 - y0 });
  const W = Math.round((x1 - x0) * H / (y1 - y0));
  crop = crop.resize({ width: W, height: H, quality: 'best' });
  const label = nativeImage.createFromPath(path.join(__dirname, 'assets', 'ocr-label.png'));
  const ls = label.getSize();
  const lb = label.resize({ width: Math.round(ls.width * H / ls.height), height: H }).toBitmap();
  const LW = Math.round(ls.width * H / ls.height);
  const cb = crop.toBitmap();
  // threshold, then keep only the ink (the number) so it sits right after the word
  const ink = (x, y) => { const si = (y * W + x) * 4; return (cb[si] + cb[si + 1] + cb[si + 2]) / 3 > 150; };
  let bx0 = W, bx1 = -1, by0 = H, by1 = -1;
  for (let y = 2; y < H - 2; y++) for (let x = 0; x < W; x++) if (ink(x, y)) { bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); by0 = Math.min(by0, y); by1 = Math.max(by1, y); }
  if (bx1 < 0) return null;
  // scale the number to the printed word's height (about 100 px, from y 95) so OCR reads them as one line
  const TY = 95, sc = TH / (by1 - by0 + 1), IW = Math.max(1, Math.round((bx1 - bx0 + 1) * sc)), gap = 45;
  const outW = LW + gap + IW + 60, buf = Buffer.alloc(outW * H * 4, 255);
  for (let y = 0; y < H; y++) lb.copy(buf, y * outW * 4, y * LW * 4, (y + 1) * LW * 4);
  for (let y = 0; y < TH; y++) for (let x = 0; x < IW; x++) {
    if (!ink(bx0 + Math.floor(x / sc), by0 + Math.floor(y / sc))) continue;
    const di = ((TY + y) * outW + LW + gap + x) * 4; buf[di] = buf[di + 1] = buf[di + 2] = 0;
  }
  fs.writeFileSync(f2, nativeImage.createFromBitmap(buf, { width: outW, height: H }).toPNG()); tmp.push(f2);
  const t = await runOcr(f2, false);
  if (log) log(t);
  const n = String(t || '').replace(/points/ig, ' ').replace(/[Oo]/g, '0').replace(/[lI|]/g, '1').match(/\b(\d{1,3})\b/);
  return n ? +n[1] : null;
}

// Cuts the four numbers out of the panel, prints them large behind the word "Points" and reads that. null = could not read all four.
async function readResistNumbers(piece, words, file, tmp) {
  const sz = piece.getSize();
  const a = resStrip.area(words, sz.width, sz.height);
  if (!a) return null;
  const crop = piece.crop({ x: a.x, y: a.y, width: a.width, height: a.height });
  const c = resStrip.cells(crop.toBitmap(), a.width, a.height, a);
  const ds = c && c.list.map((x) => resStrip.digits(x, c.bh));
  if (!ds || ds.some((d) => !d)) return null;
  const label = nativeImage.createFromPath(path.join(__dirname, 'assets', 'ocr-label.png')), ls = label.getSize();
  const { ROW, SIZES } = resStrip, W = 900, H = ROW * 4 * SIZES.length, buf = Buffer.alloc(W * H * 4, 255);
  SIZES.forEach((size, n) => {
    // the printed word is about a third of its picture high, from 95 to 195 of 300
    const LH = size * 3, LW = Math.round(ls.width * LH / ls.height), lb = label.resize({ width: LW, height: LH }).toBitmap();
    let end = 0; // where the printed word stops: the digits must follow closely to be read as one line
    for (let i = 0; i < lb.length; i += 4) if (lb[i] < 128) end = Math.max(end, (i / 4) % LW);
    ds.forEach((d, k) => {
      const row = (n * 4 + k) * ROW, ty = Math.round((ROW - size) / 2), off = ty - Math.round(LH * 95 / 300);
      for (let y = 0; y < ROW; y++) { const sy = y - off; if (sy >= 0 && sy < LH) for (let x = 0; x < LW; x++) lb.copy(buf, ((row + y) * W + x) * 4, (sy * LW + x) * 4, (sy * LW + x) * 4 + 4); }
      const y0 = n ? d.y0 : c.by0, h = n ? d.y1 - d.y0 + 1 : c.bh;
      const w = d.x1 - d.x0 + 1, sc = size / h, iw = Math.max(1, Math.round(w * sc));
      const big = crop.crop({ x: d.x0, y: y0, width: w, height: h }).resize({ width: iw, height: size, quality: 'best' }).toBitmap();
      let top = 1; for (let i = 0; i < big.length; i += 4) top = Math.max(top, big[i], big[i + 1], big[i + 2]);
      for (let y = 0; y < size; y++) for (let x = 0; x < iw; x++) {
        const i = (y * iw + x) * 4, v = Math.max(big[i], big[i + 1], big[i + 2]) / top;
        const g = Math.round(255 * (1 - Math.min(1, Math.max(0, (v - 0.22) / 0.3))));
        const o = ((row + ty + y) * W + end + Math.round(size * 0.45) + x) * 4; buf[o] = buf[o + 1] = buf[o + 2] = g;
      }
    });
  });
  const f = file.replace(/\.png$/, '-nums.png');
  fs.writeFileSync(f, nativeImage.createFromBitmap(buf, { width: W, height: H }).toPNG()); tmp.push(f);
  const got = resStrip.readSheet(screenRead.parseBoxes(await runOcr(f, true)));
  const res = {};
  got.forEach((v, k) => { if (v != null) res[resStrip.KEYS[k]] = ds[k].minus ? -v : v; });
  return res;
}

async function readResistStrip(file, piece, tmp) {
  const out = await runOcr(file, true);
  if (!out) return null;
  const words = screenRead.parseBoxes(out);
  const lab = words.find((w) => /^resistances$/i.test(w.text));
  if (!lab) return null;
  const sz = piece.getSize();
  const cx = lab.x + lab.w / 2;
  const nums = await readResistNumbers(piece, words, file, tmp);
  // Life, Energy Shield, Mana and Spirit: only the number standing under its own label counts. The reader often drops a short
  // one, so Spirit gets a second, enlarged look, read at three sizes of which two must agree. Otherwise it stays blank.
  const cells = screenRead.readPanelCells(words);
  if (cells && cells.spirit == null) {
    const l = screenRead.panelLabel(words, 'spirit');
    if (l) { try { const v = await Promise.all([100, 90, 115].map((th) => readLoneNumber(piece, { x0: l.x - l.w * 0.3, x1: l.x + l.w * 1.3, y0: l.y + l.h * 1.15, y1: l.y + l.h * 2.75 }, file.replace(/\.png$/, '-spirit' + th + '.png'), tmp, th))); const hit = v.find((x, k) => x != null && v.indexOf(x) !== k); if (hit != null) cells.spirit = hit; } catch (_) {} }
  }
  // the attribute circles sit to the right of the resists on the same row
  // (they reach almost six label widths out; a shorter crop used to cut the third one off). Read at three sizes; two must agree.
  let attrs = null, seen = [];
  const ax0 = Math.min(sz.width - 10, Math.round(cx + lab.w * 1.8)), ax1 = Math.min(sz.width, Math.round(cx + lab.w * 5.9));
  const ay0 = Math.max(0, Math.round(lab.y - lab.h * 0.6)), ay1 = Math.min(sz.height, Math.round(lab.y + lab.h * 5.2));
  if (ax1 - ax0 > 20) {
    const c2 = piece.crop({ x: ax0, y: ay0, width: ax1 - ax0, height: ay1 - ay0 });
    seen = await Promise.all([1200, 1500, 1700].map(async (W) => {
      const k2 = Math.min(4, W / Math.max(ax1 - ax0, ay1 - ay0));
      const f3 = file.replace(/\.png$/, '-attr' + W + '.png');
      fs.writeFileSync(f3, c2.resize({ width: Math.round((ax1 - ax0) * k2), height: Math.round((ay1 - ay0) * k2), quality: 'best' }).toPNG()); tmp.push(f3);
      return screenRead.readAttrCells(screenRead.parseBoxes(await runOcr(f3, true)));
    }));
    attrs = screenRead.agreeAttrs(seen);
  }
  try { fs.writeFileSync(path.join(__dirname, 'logs', 'last-scan-resists.txt'), new Date().toISOString() + '\n' + JSON.stringify(nums) + '\n' + JSON.stringify(cells) + '\n--- attributes ---\n' + JSON.stringify(seen)); } catch (_) {}
  return { res: nums, attrs, cells };
}

async function scanGems() {
  if (scanning) return;
  if (process.platform !== 'win32') { BUILDS.forEach((_, i) => send(i, 'toast', { text: 'Gem scan needs Windows' })); return; }
  scanning = true;
  const tmp = [];
  try {
    BUILDS.forEach((_, i) => send(i, 'toast', { text: 'Scanning your screen...' }));
    const d = gameDisplay();
    const size = { width: Math.round(d.size.width * d.scaleFactor), height: Math.round(d.size.height * d.scaleFactor) };
    const sources = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: size });
    const src = sources.find((x) => String(x.display_id) === String(d.id)) || sources[0];
    if (!src) throw new Error('no screen');
    const img = src.thumbnail;
    const { width, height } = img.getSize();
    const n = BUILDS.length;
    const found = [];
    for (let i = 0; i < n; i++) {
      const w = Math.floor(width / n);
      const part = img.crop({ x: i * w, y: 0, width: i === n - 1 ? width - i * w : w, height });
      // Windows OCR ignores images over 2600 px, and small UI text reads better enlarged,
      // so read each half in overlapping top and bottom pieces, each enlarged up to 2x.
      const ps = part.getSize();
      const pieceH = Math.ceil(ps.height / 2) + 80;
      let text = '';
      let resist = null;
      let ptsZoom = null;
      for (const y0 of [0, Math.max(0, ps.height - pieceH)]) {
        let piece = part.crop({ x: 0, y: y0, width: ps.width, height: Math.min(pieceH, ps.height - y0) });
        const q = piece.getSize();
        const k = Math.min(2, 2590 / Math.max(q.width, q.height));
        if (k > 1.05) piece = piece.resize({ width: Math.floor(q.width * k), height: Math.floor(q.height * k), quality: 'best' });
        const f = path.join(os.tmpdir(), 'poe2-overlay-scan-' + i + '-' + y0 + '-' + Date.now() + '.png');
        fs.writeFileSync(f, piece.toPNG()); tmp.push(f);
        const t = await runOcr(f);
        if (t == null) { text = null; break; }
        text += t + '\n';
        // Character panel open: the resist numbers are small, so find the label and read that strip again, zoomed in.
        if (!resist && /resistances/i.test(t)) { try { resist = await readResistStrip(f, piece, tmp); } catch (_) {} }
        if (ptsZoom == null && /skill\s+points/i.test(t)) { try { ptsZoom = await readPointsStrip(f, piece, tmp); } catch (_) {} }
      }
      // Keep what the last scan saw (a small picture and the text it read) next to the app, for troubleshooting.
      try {
        const dir = path.join(__dirname, 'logs');
        fs.mkdirSync(dir, { recursive: true });
        const small = part.resize({ width: Math.round(part.getSize().width / 2) });
        fs.writeFileSync(path.join(dir, 'last-scan-p' + (i + 1) + '.jpg'), small.toJPEG(70));
        const meanDark = (() => { const bmp = small.toBitmap(); let sum = 0, n = 0; for (let k = 0; k < bmp.length; k += 4 * 97) { sum += bmp[k] + bmp[k + 1] + bmp[k + 2]; n++; } return n ? sum / n / 3 : 0; })();
        fs.writeFileSync(path.join(dir, 'last-scan-p' + (i + 1) + '.txt'), new Date().toISOString() + '\ndisplay ' + d.id + ' ' + width + 'x' + height + ' brightness ' + meanDark.toFixed(1) + '\n---\n' + (text || '(no text)') + '\n');
        if (meanDark < 3) lastOcrError = 'black screenshot';
      } catch (_) {}
      if (text == null) throw new Error('Windows OCR: ' + (lastOcrError.split(/\r?\n/).find((l) => l.trim()) || 'did not run').slice(0, 120));
      const hits = gemScan.findGems(text, scanCandidates(i));
      for (const g of hits) markGem(i, g);
      // gem levels next to the names in the skills window
      const lvls = gemScan.findLevels(text, [...new Set(BUILDS[i].phases.flatMap((ph) => ph.gems.map(([sk]) => sk)))]);
      if (Object.keys(lvls).length) { const p0 = state.players[i]; p0.gemLevels = Object.assign({}, p0.gemLevels || {}, lvls); }
      if (Object.keys(lvls).length || hits.length) { const p0 = state.players[i]; p0.gemScan = { at: Date.now(), level: p0.level }; for (const g of Object.keys(lvls)) { p0.gemsOwned = p0.gemsOwned || {}; p0.gemsOwned[g] = true; } }
      // the same picture also feeds the character panel, the passive point counter and the quest list
      const p = state.players[i];
      const extra = [];
      const sheet = screenRead.readCharSheet(text, resist && resist.res, resist && resist.cells, resist && resist.attrs);
      const who = screenRead.readCharName(text);
      // four numbers or none: a half-read row would mix the sheet with a guess
      if (sheet && sheet.res && !resists.ALL.every((k) => sheet.res[k] != null)) delete sheet.res;
      if (sheet) {
        const other = keepSheet(i, sheet, who);
        if (other) extra.push('nothing from the panel: it belongs to ' + other);
        else extra.push(sheet.res ? 'resists' : resist ? 'but could not read the resists, try once more' : null, sheet.attrs ? 'attributes' : null, sheet.life ? 'life' : null);
      }
      if (who && !resists.sameName(who.name, p.charName)) offerFollow(i, { name: who.name, cls: null, level: who.level });
      const pts = screenRead.readPassivePoints(text + (ptsZoom != null ? '\nSKILL POINTS: ' + ptsZoom : ''));
      if (pts) { p.treePoints = Object.assign({ at: Date.now(), level: p.level }, pts); extra.push(pts.unspent + ' unspent point' + (pts.unspent === 1 ? '' : 's')); }
      const qkeys = screenRead.readQuests(text, QUESTS).filter((k) => !questView().find((q) => q.key === k && q.done));
      for (const k of qkeys) state.questManual[k] = true;
      if (qkeys.length) extra.push(qkeys.length + ' quest' + (qkeys.length === 1 ? '' : 's'));
      // also note gems it saw that were already ticked, so the message can say so
      const allNames = [...new Set(BUILDS[i].phases.flatMap((ph) => ph.gems.flatMap(([sk, sups]) => [sk].concat(sups))))];
      const seenOld = gemScan.findGems(text, allNames).filter((g) => !hits.includes(g));
      found.push({ hits, seenOld, extra: extra.filter(Boolean) });
    }
    saveState(); pushAll();
    found.forEach(({ hits, seenOld, extra }, i) => send(i, 'toast', { text: extra.length && !hits.length ? 'Updated from screen: ' + extra.join(', ') : (extra.length ? 'Updated ' + extra.join(', ') + '. ' : '') + (hits.length ? 'Ticked ' + hits.length + ' new: ' + hits.slice(0, 4).join(', ') + (hits.length > 4 ? '...' : '') + (seenOld.length ? ' (' + seenOld.length + ' already ticked)' : '')
      : seenOld.length ? 'Saw ' + seenOld.join(', ') + ': all already ticked'
      : lastOcrError === 'black screenshot' ? 'The screenshot came out black. Set PoE2 to Windowed Fullscreen so the scan can see it.'
      : extra.length ? '' : 'Nothing readable on your half. Open the character panel (C), skills window or passive tree, then press it again') }));
    startGearCaptureIfNeeded();
    lastOcrError = '';
  } catch (e) {
    BUILDS.forEach((_, i) => send(i, 'toast', { text: 'Screen scan failed: ' + e.message }));
  } finally {
    for (const f of tmp) { try { fs.unlinkSync(f); } catch (_) {} }
    scanning = false;
  }
}

// ---------- gems copied with Ctrl+C ----------
let gemPick = null; // { name, who: [player indexes] } when more than one player still needs the gem
function gemNeeders(name) {
  const n = String(name).toLowerCase();
  const out = [];
  BUILDS.forEach((b, i) => {
    const p = state.players[i];
    if (!p || Object.keys(p.gemsOwned || {}).some((g) => g.toLowerCase() === n)) return;
    const idx = engine.phaseFor(b, p.level);
    const opt = b.optional && b.optional.tameBeast && (p.variants || {}).tameBeast ? (b.optional.tameBeast.steps || []).flatMap((st) => (st.gem ? [st.gem[0]].concat(st.gem[1] || []) : [])) : [];
    const all = b.phases.slice(idx).flatMap((ph) => ph.gems.flatMap(([s, sups]) => [s].concat(sups))).concat(opt);
    const hit = all.find((g) => g.toLowerCase() === n);
    if (hit) out.push({ i, name: hit });
  });
  return out;
}
function markGem(i, name) {
  const p = state.players[i];
  p.gemsOwned = p.gemsOwned || {};
  p.gemsOwned[name] = true;
}
function onGemCopied(name) {
  const need = gemNeeders(name);
  if (need.length) showGamePopup(need.map((x) => ({ kind: 'gem', tag: 'GEM', text: 'the build uses ' + x.name, who: BUILDS[x.i] ? BUILDS[x.i].label : '' })));
  if (need.length === 1) {
    markGem(need[0].i, need[0].name); gemPick = null; saveState(); pushAll();
    send(need[0].i, 'toast', { text: 'In hand: ' + need[0].name });
  } else if (need.length > 1) {
    gemPick = { name: need[0].name, who: need.map((x) => x.i) }; pushAll();
  } else {
    BUILDS.forEach((_, i) => send(i, 'toast', { text: name + ': already ticked off, or not on a list' }));
  }
}

// ---------- resistances: a scan of the character sheet, or an estimate (see src/resists.js) ----------
// Level each reward's area has, so a new character isn't given rewards another one earned (quest ticks are shared).
const RES_REWARD_LEVEL = { 'Clearfell': 2, 'The Spires of Deshar': 30, "Jiquani's Machinarium": 37, 'Halls of the Dead': 51 };
let treeNodes = null;
function treeResLines(i) {
  if (!treeNodes) { try { const t = fs.readFileSync(path.join(__dirname, 'data', 'tree.js'), 'utf8'); treeNodes = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)).nodes; } catch (_) { treeNodes = {}; } }
  const cls = BUILDS[i] && BUILDS[i].className, out = [];
  for (const id of (tracker.taken[i] || [])) { const n = treeNodes[id]; if (n) for (const st of (n[7] && n[7][cls] && n[7][cls][1]) || n[4] || []) out.push(...String(st).split('\n')); }
  return out;
}
// The area you stand in sets the penalty. Before the log has named one, your level stands in for it.
const areaLevelOf = (p) => state.areaLevel || p.level || 1;
function resView(i) {
  const p = state.players[i], level = p.level || 1;
  const lines = []; let gearItems = 0, oldItems = 0;
  for (const [slot, val] of Object.entries(p.equipped || {})) {
    if (wsets.setOf(slot) > 1) continue; // the other weapon sets aren't worn at the same time
    for (const it of [].concat(val).filter(Boolean)) {
      gearItems++;
      const savedAt = (p.wornAt || {})[slot];
      if (level - (savedAt != null ? savedAt : (it.req && it.req.level) || level) >= 8) oldItems++;
      for (const m of it.mods || []) lines.push(m.text);
    }
  }
  const gear = resists.sum(lines), tree = resists.sum(treeResLines(i));
  const done = questView().filter((q) => q.done && !(level < (RES_REWARD_LEVEL[q.area] || 0) - 8));
  const quest = resists.sum(done.map((q) => q.reward));
  const base = {}, max = {};
  for (const k of resists.ALL) { base[k] = gear.res[k] + tree.res[k] + quest.res[k]; max[k] = gear.max[k] + tree.max[k] + quest.max[k]; }
  const areaLevel = areaLevelOf(p), penalty = resists.penaltyAt(areaLevel);
  const worst = level >= 65 ? -60 : penalty;
  // a slot can move on to another character: a scan only counts for the one it was made for
  const mine = p.sheet && (!p.sheet.resWho || resists.sameName(p.sheet.resWho, p.charName)) ? p.sheet : null;
  return Object.assign({ gear: gear.res, tree: tree.res, quest: quest.res, base, penalty, worst, areaLevel, gearItems, oldItems, tattoos: done.some((q) => q.area === 'Halls of the Dead' && /Resistance/.test(q.reward)) },
    { final: resists.combine({ base, max, penalty, worst, level, sheet: mine }) });
}
// Keep a scan with the character whose name is on the panel. Returns the name when that character isn't on screen.
// Numbers this scan didn't see are kept only from a recent scan: a new date on an old Spirit or life would pass it off as fresh.
const earlier = (sh, level) => (sh && sh.level >= level - 1 && Date.now() - (sh.at || 0) < 12 * 3600e3 ? screenRead.saneSheet(sh) : {});
function keepSheet(i, sheet, who) {
  let k = i;
  if (who && !resists.sameName(who.name, state.players[i].charName) && state.players[i].charName) {
    k = state.players.findIndex((q, j) => j < visibleCount() && resists.sameName(who.name, q.charName));
    if (k < 0) return who.name;
  }
  const p = state.players[k];
  p.sheet = Object.assign({}, earlier(p.sheet, p.level), sheet, { at: Date.now(), level: p.level });
  if (sheet.res) { const R = resView(k); Object.assign(p.sheet, { resAt: Date.now(), resLevel: p.level, resPen: R.penalty, resBase: R.base, resWho: p.charName || '' }); }
  return null;
}

// ---------- resist fix finder: which worn piece to replace to fix your lowest resist ----------
const rings = require('./src/rings');
const wsets = require('./src/wsets');
const RES_SLOTS = ['helmet', 'body', 'gloves', 'boots', 'belt', 'ring', 'amulet', 'offhand'];
const SLOT_NAME = { helmet: 'helmet', body: 'body armour', gloves: 'gloves', boots: 'boots', belt: 'belt', ring: 'ring', amulet: 'amulet', offhand: 'shield or focus' };
// Best single resist roll a drop can have around your level (rough PoE2 tiers).
function resRollAt(level) { return level >= 74 ? 40 : level >= 63 ? 35 : level >= 50 ? 30 : level >= 37 ? 25 : level >= 26 ? 20 : level >= 14 ? 15 : 10; }
// A worn unique that the build uses stays, unless this stage names a different unique for that slot.
function keepUnique(it, b, want) {
  if (!it || it.rarity !== 'Unique' || !(b.uniques || []).some((u) => u.toLowerCase() === String(it.name).toLowerCase())) return false;
  const named = (want || []).filter((m) => /^!?U:/i.test(m)).map((m) => m.replace(/^!?U:/i, '').trim().toLowerCase());
  return !named.length || named.includes(it.name.toLowerCase());
}
const itemRes = (it) => resists.sum(((it && it.mods) || []).map((m) => m.text)).res;
function resFix(i) {
  const p = state.players[i];
  const b = BUILDS[i];
  const R = resView(i), from = R.final.from;
  if (from === 'estimate' && !R.gearItems) return null;
  const cur = R.final.plan;
  const ele = ['fire', 'cold', 'lightning'].filter((k) => cur[k] != null).sort((x, y) => cur[x] - cur[y]);
  if (!ele.length || cur[ele[0]] >= 75) return null;
  const el = ele[0], val = cur[el], short = 75 - val;
  const eq = p.equipped || {};
  const wc = b.weaponClasses;
  const wlist = Array.isArray(wc) ? wc : wc instanceof Set ? [...wc] : wc && typeof wc === 'object' ? Object.keys(wc).concat(Object.values(wc).map(String)) : wc ? [String(wc)] : [];
  const offhandOk = !wlist.some((w) => /two hand|bow|staff|quarterstaff|crossbow/i.test(w)) || (eq.offhand != null);
  const cands = [], gearNow = (b.phases[engine.phaseFor(b, p.level)] || {}).gear || {};
  for (const slot of RES_SLOTS) {
    if (slot === 'offhand' && !offhandOk) continue;
    const list = [].concat(eq[slot] || []).filter(Boolean);
    const pieces = slot === 'ring' ? [list[0], list[1]] : [list[0]];
    for (const it of pieces) {
      if (keepUnique(it, b, gearNow[slot])) continue;
      const r = it ? itemRes(it) : { fire: 0, cold: 0, lightning: 0, chaos: 0 };
      const total = r.fire + r.cold + r.lightning;
      // best: a piece with none of this element and few resists overall; an empty slot is the easiest win
      cands.push({ slot, name: it ? it.name : null, has: r[el], total, score: (it ? 0 : 100) + (r[el] ? -50 : 0) - total + (it ? Math.max(0, (p.level - (it.itemLevel || 0))) : 0) });
    }
  }
  cands.sort((x, y) => y.score - x.score);
  const top = cands[0];
  if (!top) return null;
  const add = Math.min(short, resRollAt(p.level) - (top.has || 0) > 0 ? resRollAt(p.level) : 0);
  const second = cands.slice(1).find((c) => c.slot !== top.slot || c.name !== top.name);
  return { el, val, short, from, slot: top.slot, slotName: SLOT_NAME[top.slot], itemName: top.name, has: top.has, add: resRollAt(p.level), after: Math.min(75, val - (top.has || 0) + resRollAt(p.level)), second: short > resRollAt(p.level) && second ? { slot: second.slot, slotName: SLOT_NAME[second.slot], itemName: second.name } : null };
}

function questView() {
  return QUESTS.map((q) => {
    const m = state.questManual[q.key];
    return { act: q.act, area: q.area, name: q.name, reward: q.reward, key: q.key, done: m != null ? m : questAuto.has(q.area.toLowerCase()), manual: m != null };
  });
} // allocations count only after one of our characters shows up in the log

const isDash = () => state.mode === 'dashboard' || state.mode === 'table' || state.mode === 'rail'; // the shared table and the center rail are dashboards with extra views
const isTable = () => state.mode === 'table';
const isRail = () => state.mode === 'rail';
const pageMode = () => (isDash() ? 'dashboard' : state.mode); // what the pages are told: every second-monitor layout is a dashboard to them
function wc(i) {
  const t = isDash() ? views[i] : strips[i];
  if (!t || !t.webContents || t.webContents.isDestroyed()) return null;
  return t.webContents;
}
function send(i, ch, payload) {
  const w = wc(i); if (w) w.send(ch, payload);
  const v = isRail() && ch !== 'toast' && pageViews[i]; // messages show once, on the player's side
  if (v && !v.webContents.isDestroyed()) v.webContents.send(ch, payload);
}

// Spirit from saved gear in weapon set 1 (the item's Spirit line, or "+N to Spirit" mods), for the Spirit budget.
function gearSpirit(p) {
  let v = 0;
  for (const [slot, val] of Object.entries(p.equipped || {})) {
    if (wsets.setOf(slot) > 1) continue;
    for (const it of [].concat(val || [])) {
      if (!it) continue;
      const pv = it.props && it.props.Spirit; if (pv) { v += parseInt(pv, 10) || 0; continue; }
      for (const m of it.mods || []) { const mm = String(m.text || m).match(/^\+(\d+) to Spirit/i); if (mm) v += +mm[1]; }
    }
  }
  return v;
}
// Weapon slot III is only there for a Master at Arms who took Manifold Master (src/wsets.js).
function weaponSlots(i) { const b = BUILDS[i], p = state.players[i]; return wsets.third(b, b.phases[engine.phaseFor(b, p.level)], tracker.asc && tracker.asc[i], p.equipped) ? 3 : 2; }
// What is saved in each weapon slot, for the "save as Weapon I, II or III" buttons.
function setNames(i) {
  const eq = state.players[i].equipped, n = weaponSlots(i), row = (kind) => Array.from({ length: n }, (_, k) => (wsets.get(eq, kind, k + 1) || {}).name || null);
  return { weapon: row('weapon'), off: row('off') };
}
// The question on player i's side. A weapon only asks where that build can use it.
function askView(i) {
  if (!ringAsk || (ringAsk.i !== i && !ringAsk.both)) return null;
  if (ringAsk.kind !== 'ring' && wsets.kindOf(engine.slotFor(ringAsk.item, BUILDS[i])) !== ringAsk.kind) return null;
  const both = ringAsk.both && (ringAsk.kind === 'ring' || BUILDS.every((b, k) => k >= visibleCount() || wsets.kindOf(engine.slotFor(ringAsk.item, b)) === ringAsk.kind));
  return { name: ringAsk.name, both, kind: ringAsk.kind };
}
function playerView(i) {
  const p = state.players[i];
  const eq = {};
  for (const [slot, val] of Object.entries(p.equipped || {})) {
    const list = Array.isArray(val) ? val : [val];
    eq[slot] = list.filter(Boolean).map((it) => it.name);
  }
  return {
    charName: p.charName, legacyPid: p.legacyPid == null ? null : p.legacyPid, treeBefore: Array.isArray(p.treeBefore) ? p.treeBefore.length : 0, level: p.level, ticks: p.ticks, collapsed: isDash() ? false : p.collapsed, equipped: eq, gearSpirit: gearSpirit(p),
    taken: [...tracker.taken[i]], ascTaken: [...tracker.asc[i]], tracking: trackingLive, variants: p.variants || {}, gemsOwned: p.gemsOwned || {}, gemSlots: p.gemSlots || {}, swapTicks: p.swapTicks || {}, gemIcons: gemIconsFor(i), pins: p.pins || [], flaskAck: p.flaskAck || 0, endgame: p.endgame || {}, capture: captureView(i), rings: rings.two(p.equipped && p.equipped.ring).map((r) => r && { name: r.name, base: r.base }), sets: setNames(i), ringAsk: askView(i), sheet: screenRead.saneSheet(p.sheet) || null, treePoints: p.treePoints || null, treeDrift: p.treeDrift || null, switchOffer: p.switchOffer || null, gemLevels: p.gemLevels || {}, gemScan: p.gemScan || null, resFix: (() => { try { return resFix(i); } catch (e) { return null; } })()
  };
}

// Look settings shared by both panels: color theme and text size (page zoom).
const THEMES = ['gold', 'vaal', 'azure', 'verdant', 'midnight'];
function uiState() {
  const u = state.ui || {};
  return { theme: THEMES.includes(u.theme) ? u.theme : 'gold', scale: Math.min(1.5, Math.max(0.8, +u.scale || 1)), sound: u.sound !== false, league: u.league || 'Conquerors of Wraeclast', tourDone: !!u.tourDone, tv: !!u.tv, popup: u.popup !== false, compact: u.compact !== false, alpha: Math.min(1, Math.max(0.5, +u.alpha || 0.92)) };
}
// ---------- in-game pop-up (dashboard mode) ----------
// With the dashboard on the second screen, good news about a copied item or gem also shows for 4 seconds next to the
// mouse on the game screen: a small see-through, click-through window that never takes focus.
let popWin = null, popTimer = null;
const POP_COLORS = { unique: '#e3a54a', upgrade: '#6fcf7a', good: '#7fb2e8', gem: '#c58cf0' };
function showGamePopup(lines) {
  if (HEADLESS) return;
  if (!isDash() || !uiState().popup || !lines.length) return;
  try {
    const pt = screen.getCursorScreenPoint();
    const d = screen.getDisplayNearestPoint(pt);
    const W = 620, H = 22 + lines.length * 26;
    const x = Math.min(d.bounds.x + d.bounds.width - W - 8, pt.x + 28), y = Math.min(d.bounds.y + d.bounds.height - H - 8, pt.y + 28);
    if (!popWin || popWin.isDestroyed()) {
      popWin = new BrowserWindow({ width: W, height: H, x, y, frame: false, transparent: true, resizable: false, movable: false, alwaysOnTop: true,
        skipTaskbar: true, focusable: false, hasShadow: false, show: false, backgroundColor: '#00000000',
        webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, javascript: false } });
      popWin.setAlwaysOnTop(true, 'screen-saver');
      popWin.setIgnoreMouseEvents(true);
    }
    popWin.setBounds({ x, y, width: W, height: H });
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const html = '<!DOCTYPE html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><style>' +
      'body{margin:0;font:600 14px Segoe UI,sans-serif;color:#f3ead8}.b{margin:4px;padding:6px 10px;background:rgba(14,12,10,.88);border:1px solid #6b5a3a;border-radius:7px}' +
      '.r{display:flex;gap:8px;align-items:center;line-height:24px;white-space:nowrap;overflow:hidden}.t{font-weight:800;letter-spacing:.06em}.d{color:#b9ad96;font-weight:500}</style></head><body><div class="b">' +
      lines.map((l) => '<div class="r"><span class="t" style="color:' + (POP_COLORS[l.kind] || '#f3ead8') + '">' + esc(l.tag) + '</span><span>' + esc(l.text) + '</span><span class="d">' + esc(l.who) + '</span></div>').join('') +
      '</div></body></html>';
    popWin.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html)).then(() => { if (popWin && !popWin.isDestroyed()) popWin.showInactive(); }).catch(() => {});
    clearTimeout(popTimer);
    popTimer = setTimeout(() => { if (popWin && !popWin.isDestroyed()) popWin.hide(); }, 4000);
  } catch (_) {}
}
function popupForItem(results) {
  if (HEADLESS) return;
  const n = visibleCount();
  const lines = [];
  results.slice(0, n).forEach((r, i) => {
    const who = BUILDS[i] ? BUILDS[i].label : 'P' + (i + 1);
    if (r.verdict === 'unique') lines.push({ kind: 'unique', tag: 'BUILD UNIQUE', text: r.slot ? r.slotLabel + ' · equip, then Ctrl+V' : '', who });
    else if (r.verdict === 'upgrade') lines.push({ kind: 'upgrade', tag: engine.statFit.countText(r.count), text: (r.countEq ? (r.vsRing ? 'Ring ' + r.vsRing : 'equipped') + ' has ' + r.countEq.key + ' · ' : '') + (r.but ? r.why + ' · ' : '') + (r.slotLabel || '') + ' · equip, then Ctrl+V', who });
    else if (r.verdict === 'good') lines.push({ kind: 'good', tag: engine.statFit.countText(r.count), text: r.slotLabel || '', who });
  });
  showGamePopup(lines);
}

// ---------- build check: worn gear against this stage's targets ----------
const FLASKS = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'flasks.json'), 'utf8'));
// One worn item against this stage's targets.
function wornRow(it, b, p, slot) {
  const r = engine.evaluate(it, b, { level: p.level, equipped: {} });
  const pct = r.pctTarget != null ? r.pctTarget : null;
  const must = (r.matched || []).some((m) => m.must && !m.ok);
  const wrong = (r.notes || []).some((n) => /Wrong base type/.test(n));
  const lvGap = it.req && it.req.level ? p.level - it.req.level : 0;
  // what this item already gives: resists and attributes
  const has = { fire: 0, cold: 0, lightning: 0, chaos: 0, str: 0, dex: 0, int: 0 };
  for (const m of it.mods || []) for (const st of engine.statsFromLine(m.text)) {
    const k = st.key.replace(/^res_/, '');
    if (k in has) has[k] += st.value;
  }
  const missing = (r.matched || []).filter((m) => !m.ok).map((m) => (m.must ? '!' : '') + m.text);
  const savedAt = (p.wornAt || {})[slot];
  const stale = savedAt != null ? p.level - savedAt >= 8 : lvGap >= 8;
  return { name: it.name, base: it.base, rarity: it.rarity, pct, must, wrong, old: lvGap >= 15, stale, savedAt, has, lv: it.req && it.req.level || 0, missing };
}
const pct0 = (r) => r.pct || 0;
function gearCheck(i) {
  const b = BUILDS[i], p = state.players[i];
  const ph = b.phases[engine.phaseFor(b, p.level)];
  const out = [];
  // Every common slot, so upgrade advice can also point at slots the guide gives no target for.
  const slots = [...new Set(Object.keys(ph.gear || {}).concat(['weapon', 'helmet', 'body', 'gloves', 'boots', 'belt', 'amulet', 'ring']))];
  for (const slot of slots) {
    const target = !!(ph.gear || {})[slot];
    const val = (p.equipped || {})[slot];
    const worn = (Array.isArray(val) ? val : [val]).filter(Boolean);
    if (!worn.length) { out.push({ slot, label: engine.SLOT_LABEL[slot] || slot, worn: [], pct: null, target, want: (ph.gear || {})[slot] || [] }); continue; }
    let best = null, weak = null; // weak: the worse of two rings, for the center rail's one ring slot
    for (const it of worn) {
      const row = wornRow(it, b, p, slot);
      if (!best || (pct0(row) > pct0(best))) best = row;
      if (!weak || (pct0(row) < pct0(weak))) weak = row;
    }
    out.push({ slot, label: engine.SLOT_LABEL[slot] || slot, worn: worn.map((x) => x.name), items: worn.map((x) => ({ name: x.name, base: x.base, rarity: x.rarity })), missing: best.missing, pct: best.pct, must: best.must, wrong: best.wrong, old: best.old, stale: best.stale, savedAt: best.savedAt, has: best.has, lv: best.lv, target, keep: worn.every((x) => keepUnique(x, b, (ph.gear || {})[slot])) && (slot !== 'ring' || worn.length > 1), want: (ph.gear || {})[slot] || [], weak: slot === 'ring' ? (worn.length < 2 ? { empty: true } : { name: weak.name, base: weak.base, pct: weak.pct, missing: weak.missing }) : null });
  }
  return out;
}

// ---------- the Gear tab: every slot on its own row ----------
const setLabel = (slot) => engine.SLOT_LABEL[wsets.baseOf(slot)] + ' ' + wsets.ROMAN[wsets.setOf(slot)];
function gearTab(i) {
  const b = BUILDS[i], p = state.players[i], ph = b.phases[engine.phaseFor(b, p.level)] || b.phases[0], gear = ph.gear || {}, eq = p.equipped || {};
  const roles = Object.values(b.weaponClasses || {}), set2 = (b.uniques || []).find((n) => engine.SET2_UNIQUES.has(n.toLowerCase()));
  const on = (slot) => !!(gear[slot] || [].concat(eq[slot] || []).filter(Boolean).length);
  const off = ['quiver', 'offhand'].filter(on); if (!off.length) off.push(...['quiver', 'offhand'].filter((s) => roles.includes(s)).slice(0, 1));
  // the off-hand a saved weapon leaves room for
  const freeHand = (n) => { const c = (wsets.get(eq, 'weapon', n) || {}).itemClass || ''; return c === 'Bows' ? wsets.key('quiver', n) : /^(One Hand|Sceptres|Wands|Daggers|Claws|Flails|Spears)/.test(c) ? wsets.key('offhand', n) : null; };
  if (!off.length && freeHand(1)) off.push(freeHand(1));
  const slots = ['weapon', ...off];
  // Slots II and III always have a row. Their off-hand gets one when something is saved there, or the weapon in that slot leaves a hand free.
  for (let n = 2; n <= Math.max(weaponSlots(i), on('weapon3') || on('offhand3') ? 3 : 2); n++) {
    slots.push('weapon' + n);
    const h = wsets.at(eq, 'off', n) || freeHand(n); if (h) slots.push(h);
  }
  const rows = [];
  for (const slot of slots.concat(['helmet', 'body', 'gloves', 'boots', 'belt', 'amulet', 'ring'])) {
    const want = gear[slot] || (slot === 'weapon2' && set2 ? ['U:' + set2] : []);
    (slot === 'ring' ? rings.two(eq.ring) : [[].concat(eq[slot] || []).filter(Boolean)[0] || null]).forEach((it, k) => {
      const base = { slot, ring: slot === 'ring' ? k + 1 : 0, label: slot === 'ring' ? 'Ring ' + (k + 1) : wsets.kindOf(slot) ? setLabel(slot) : engine.SLOT_LABEL[slot] || slot, target: !!gear[slot], want, worn: [] };
      if (!it) { rows.push(base); return; }
      const r = wornRow(it, b, p, slot);
      rows.push(Object.assign(base, { worn: [it.name], keep: keepUnique(it, b, gear[slot]), pct: r.pct, missing: wsets.setOf(slot) > 1 && !gear[slot] ? [] : r.missing, item: { name: it.name, base: it.base, rarity: it.rarity, cls: it.itemClass, ilvl: it.itemLevel || null, mods: (it.mods || []).map((m) => m.text) } }));
    });
  }
  return rows;
}

// ---------- the Uniques tab: the uniques of every build in use, one group per character, by class and ascendancy ----------
const uniqlist = require('./src/uniqlist');
// Every unique in the game: slot, base and level, by lowercase name.
const UNIQ_SLOT = { 'Body Armours': 'Body Armour', Foci: 'Focus', Staves: 'Staff', Quarterstaves: 'Quarterstaff' };
const KNOWN_UNIQUES = (() => {
  const m = new Map();
  try { for (const [n, v] of Object.entries(JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'unique-list.json'), 'utf8')))) if (Array.isArray(v)) m.set(n.toLowerCase(), { n, slot: UNIQ_SLOT[v[0]] || (v[0] === 'Gloves' || v[0] === 'Boots' ? v[0] : v[0].replace(/s$/, '')), base: v[1], level: v[2] || null }); } catch (_) {}
  return m;
})();
function uniqTab() {
  const off = new Set(state.uniqOff || []);
  const group = (id, rec, b, slot) => {
    const g = { id, slot, name: rec.charName || rec.name || 'P' + slot, cls: b ? b.className : rec.cls || '', asc: b ? b.ascendancy || '' : '', title: b ? b.title : '', level: rec.level || 1, noBuild: !b, off: off.has(id), changed: !!rec.uniqList };
    const worn = Object.values(rec.equipped || {}).flat().filter((x) => x && x.rarity === 'Unique').map((x) => x.name);
    return Object.assign(g, uniqlist.build(b, rec.uniqList, KNOWN_UNIQUES, worn));
  };
  const out = []; // whoever is playing now, then the other characters, the one that levelled last first
  for (let i = 0; i < visibleCount(); i++) if (BUILDS[i] && state.players[i]) out.push(group(slotId(i), state.players[i], BUILDS[i], i + 1));
  const rest = Object.entries(state.chars || {}).filter(([id, r]) => r && r.name && r.cur && !id.startsWith('#') && slotOfId(id) < 0).sort((x, y) => (y[1].seen || 0) - (x[1].seen || 0));
  for (const [id, r] of rest) out.push(group(id, r, otherBuild(r.cur), 0));
  return { groups: out, known: [...KNOWN_UNIQUES.values()].map((x) => [x.n, x.slot]) };
}
// The build of a character nobody is playing right now. Kept a few minutes, since reading one takes a moment.
const otherBuilds = new Map();
function otherBuild(key) {
  const had = otherBuilds.get(key); if (had && Date.now() - had.at < 5 * 60 * 1000) return had.b;
  let b = null; try { b = buildFromKey(0, key); } catch (_) {}
  otherBuilds.set(key, { at: Date.now(), b }); return b;
}

// ---------- where each player's build came from ----------
function buildLinks(i) {
  const b = BUILDS[i];
  const sp = (state.setup.players || [])[i] || {};
  const ch = buildChoices(i);
  if (b && sp.urls && sp.urls.length && !(state.savedBuilds || []).some((x) => x.urls.join('|') === sp.urls.join('|'))) { rememberLinks(b, sp.urls); Object.assign(ch, buildChoices(i)); }
  if (sp.urls && sp.urls.length) return Object.assign({ links: sp.urls, preset: null }, ch);
  if (sp.preset) { const src = (guideRefresh.SOURCES[b.id] || []).map((x) => x.url); return Object.assign({ links: src, preset: (PRESETS[sp.preset] || {}).name || sp.preset }, ch); }
  return Object.assign({ links: [], preset: null }, ch);
}

function push(i) {
  pushMid(); pushRail();
  try { const w = wc(i); if (w) w.setZoomFactor(uiState().scale); const v = isRail() && pageViews[i]; if (v && !v.webContents.isDestroyed()) v.webContents.setZoomFactor(uiState().scale); } catch (_) {}
  send(i, 'state', {
    pid: i, build: BUILDS[i], player: playerView(i), zone, logStatus, compact: compactNow(),
    interact: isDash() ? true : interact, mode: pageMode(), rail: isRail() ? railState() : null, table: isTable() ? { tab: tableUi.tab === 'main' ? tableMain() : tableUi.tab, main: tableMain(), scale: tableScale() } : null,
    phaseIdx: engine.phaseFor(BUILDS[i], state.players[i].level),
    partner: partnerView(i),
    hotkeys: state.hotkeys, logPath: state.logPath, guides: guideStatus, quests: questView(), stats: statsView(i), res: resView(i), gemPick: gemPick && gemPick.who.includes(i) ? gemPick : null, keyHook, keyHookOk, playerCount: BUILDS.length, update: updateStatus, filter: Object.assign({ auto: state.filterAuto !== false, lf: lfView() }, filterStatus), egTicks: state.egTicks || {}, ui: uiState(), gearCheck: gearCheck(i), gearTab: isRail() && railUi.page === 'gear' ? gearTab(i) : null, uniqTab: isRail() && railUi.page === 'uniques' ? uniqTab() : null, buildLinks: buildLinks(i), flasks: FLASKS,
    chars: charsView(i), askChar: i === 0 && !!state.askChar, moved: state.charMove ? { backup: !!state.charMove.backup, error: state.charMove.error || (state.charMove.failed ? 'The old saves could not be sorted by character, so only what was showing carried over. Everything is still in the backup (Setup, Show old save).' : null) } : null,
    loot: lootView(), zoneInfo: zoneView(i), lastRecap: state.lastRecap && !state.lastRecap.seen ? state.lastRecap : null, recapNow: recapView()
  });
}
function pushAll() { BUILDS.forEach((_, i) => push(i)); }

// ---------- shared table: the middle view gets both players in one push ----------
let midTimer = null;
const tableShared = {}; // per player: next quest, atlas point and boss as the side view worked them out
function pushMid() {
  if (!isTable()) return;
  clearTimeout(midTimer);
  midTimer = setTimeout(() => {
    if (!midView || midView.webContents.isDestroyed()) return;
    try { midView.webContents.setZoomFactor(uiState().scale); } catch (_) {}
    const m = midState();
    midView.webContents.send('state', m);
    if (barView && !barView.webContents.isDestroyed()) { try { barView.webContents.setZoomFactor(uiState().scale); } catch (_) {} barView.webContents.send('state', m); }
  }, 60);
}
function midState() {
  const n = visibleCount();
  const players = [];
  for (let i = 0; i < n; i++) {
    const b = BUILDS[i], p = state.players[i]; if (!b || !p) continue;
    const ph = b.phases[engine.phaseFor(b, p.level)] || b.phases[0];
    const gems = new Set(); for (const [g, sups] of ph.gems || []) { gems.add(g); (sups || []).forEach((x) => gems.add(x)); }
    let res = null; try { res = resView(i); } catch (_) {}
    players.push({ pid: i, name: p.charName || 'P' + (i + 1), cls: b.ascendancy || b.className, level: p.level, gems: [...gems], taken: [...((tracker.taken && tracker.taken[i]) || [])], res, shared: tableShared[i] || null });
  }
  let item = null;
  if (lastEval && lastItem && Date.now() - lastEval.at < 15 * 60 * 1000 && !/Gem/i.test(lastEval.itemClass || '')) {
    const mods = (lastItem.mods || []).filter((m) => m && m.text && !m.implicit && !m.socketed).map((m) => m.text).slice(0, 3);
    item = { name: lastEval.name, base: lastEval.base, rarity: lastEval.rarity, ilvl: lastItem.itemLevel || null, mods, results: lastEval.results.slice(0, n) };
  }
  let st = null; try { st = statsView(0); } catch (_) {}
  const deaths = players.reduce((a, pl) => { try { return a + statsView(pl.pid).deathsSession; } catch (_) { return a; } }, 0);
  return { mid: true, zone, sessionStart: st && st.sessionStart, deaths, players, item, tab: tableUi.tab === 'main' ? tableMain() : tableUi.tab, main: tableMain(), ui: uiState(), quests: questView() };
}
// ---------- center rail: the icons, and the panel between the two sides ----------
// What every view needs: what is open, and both players in short (names for the switch, resists for Bosses).
function railState() {
  const n = visibleCount(), players = [];
  for (let i = 0; i < n; i++) {
    const b = BUILDS[i], p = state.players[i]; if (!b || !p) continue;
    let res = null; try { res = resView(i).final.now; } catch (_) {}
    players.push({ pid: i, name: p.charName || 'P' + (i + 1), cls: b.ascendancy || b.className, level: p.level, res });
  }
  return Object.assign({}, railUi, { pages: rail.PAGES, main: rail.CHOICES.main, players, view: railPid(), key: state.hotkeys[rail.CHOICES.cycleKey] || '', from: state.railFrom || null, loot: loot.on, ww: dashWin && !dashWin.isDestroyed() ? dashWin.getContentSize()[0] : 2560, ilvl: (lastItem && lastItem.itemLevel) || null });
}
function railPid() { return rail.viewPid(railUi, visibleCount(), state.players.map((p) => p.level)); }
let railTimer = null;
function pushRail() {
  if (!isRail()) return;
  clearTimeout(railTimer);
  railTimer = setTimeout(() => {
    if (!railView || railView.webContents.isDestroyed()) return;
    try { railView.webContents.setZoomFactor(uiState().scale); } catch (_) {}
    railView.webContents.send('state', Object.assign(railState(), { ui: uiState() }));
  }, 30);
}
function setRail(next) { if (!isRail() || next === railUi) return; railUi = next; layoutViews(); pushAll(); }
function makePage(i) {
  const v = new WebContentsView({ webPreferences: webPrefs() });
  v.setBackgroundColor(DASH_BG);
  dashWin.contentView.addChildView(v);
  v.webContents.loadFile(PAGE, { query: { pid: String(i), mode: 'dashboard', rail: 'page' } });
  v.webContents.on('did-finish-load', () => { push(i); if (lastEval) v.webContents.send('item', lastEval); });
  pageViews[i] = v;
}
function layoutRail() {
  const [w, h] = dashWin.getContentSize();
  const L = rail.layout(w, h, views.length, rail.isOpen(railUi), uiState().scale);
  views.forEach((v, i) => v && v.setBounds(L.sides[i]));
  if (railView) railView.setBounds(L.rail);
  const show = L.panel ? railPid() : -1;
  if (show >= 0 && !pageViews[show]) makePage(show);
  pageViews.forEach((v, i) => v && v.setBounds(i === show ? L.panel : { x: 0, y: 0, width: 0, height: 0 }));
}
function setTableUi(o) { Object.assign(tableUi, o); layoutViews(); pushAll(); pushMid(); }
// Route map: one level scale for both rows, from a little below the lower character to just past the last marker.
function tableScale() {
  const n = visibleCount(); let lo = 100, hi = 1;
  for (let i = 0; i < n; i++) {
    const b = BUILDS[i], p = state.players[i]; if (!b || !p) continue;
    lo = Math.min(lo, p.level);
    const next = (b.phases || []).map((ph) => ph.min).filter((m) => m > p.level).sort((x, y) => x - y).slice(0, 2);
    hi = Math.max(hi, next.length ? next[next.length - 1] : p.level + 6, p.level + 4);
  }
  lo = Math.max(1, lo - 3); hi = Math.min(100, hi + 2);
  return { lo, hi: Math.max(hi, lo + 8) };
}

// Test runs (OVERLAY_SNAP) open far off screen and never show a tray icon or a pop-up (Al, Dec 29: tests must not take over the PC).
const HEADLESS = !!process.env.OVERLAY_SNAP;
// A test run that crashes must not pop Electron's error box on the player's screen (Al, Dec 30): log it and quit.
if (HEADLESS) {
  const quiet = (e) => { try { fs.appendFileSync(path.join(process.env.OVERLAY_SNAP, 'crash.log'), new Date().toISOString() + ' ' + (e && e.stack || e) + '\n'); } catch (_) {} app.exit(3); };
  process.on('uncaughtException', quiet);
  process.on('unhandledRejection', quiet);
  try { require('electron').dialog.showErrorBox = () => {}; } catch (_) {}
}
const webPrefs = () => ({ preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true });
const pageQuery = (i) => ({ query: Object.assign({ pid: String(i), mode: pageMode() }, isTable() ? { table: '1' } : isRail() ? { rail: 'side' } : {}) });
const PAGE = path.join(__dirname, 'renderer', 'strip.html');

// ---------- strips layout ----------
function createStrip(i) {
  const wa = screen.getPrimaryDisplay().workArea;
  const saved = state.bounds['p' + i];
  const x = saved ? saved.x : (i === 0 ? wa.x + 12 : wa.x + wa.width - stripW() - 12);
  const y = HEADLESS ? -30000 : saved ? saved.y : wa.y + 110;
  const w = new BrowserWindow({
    width: stripW(), height: 300, x, y,
    frame: false, transparent: true, resizable: false, movable: true,
    alwaysOnTop: true, skipTaskbar: true, focusable: false, hasShadow: false,
    show: false, backgroundColor: '#00000000', webPreferences: webPrefs()
  });
  w.setAlwaysOnTop(true, 'screen-saver');
  w.setIgnoreMouseEvents(true, { forward: true });
  w.setVisibleOnAllWorkspaces(true);
  w.loadFile(PAGE, pageQuery(i));
  w.once('ready-to-show', () => { w.showInactive(); if (HEADLESS) w.setPosition(-30000 + i * 700, -30000); push(i); }); // tests: shown far off screen
  w.on('moved', () => { const b = w.getBounds(); state.bounds['p' + i] = { x: b.x, y: b.y }; saveState(); });
  strips[i] = w;
}

// ---------- dashboard layout ----------
function pickDashDisplay() {
  const all = screen.getAllDisplays();
  const saved = state.bounds.dash;
  if (saved) {
    const d = screen.getDisplayMatching(saved);
    if (d) return d;
  }
  const primary = screen.getPrimaryDisplay();
  return all.find((d) => d.id !== primary.id) || primary;
}

function layoutViews() {
  if (!dashWin || dashWin.isDestroyed()) return;
  if (isRail()) { layoutRail(); return; }
  const [w, h] = dashWin.getContentSize();
  if (isTable() && midView) {
    const hide = { x: 0, y: 0, width: 0, height: 0 };
    const n = views.length;
    const bh = Math.max(44, Math.min(84, Math.round(w * 84 / 2560))); // one tab bar across the top
    if (barView) barView.setBounds({ x: 0, y: 0, width: w, height: bh });
    const y = bh, H = h - bh;
    const tab = tableUi.tab === 'main' ? tableMain() : tableUi.tab;
    const all = (v) => v.setBounds({ x: 0, y, width: w, height: H });
    const halves = () => { const half = Math.floor(w / Math.max(1, n)); views.forEach((v, i) => v && v.setBounds({ x: i * half, y, width: i === n - 1 ? w - i * half : half, height: H })); };
    if (tab === 'bosses') { views.forEach((v) => v && v.setBounds(hide)); all(midView); return; }
    if (tab === 'route') { midView.setBounds(hide); const rh = Math.floor(H / Math.max(1, n)); views.forEach((v, i) => v && v.setBounds({ x: 0, y: y + i * rh, width: w, height: i === n - 1 ? H - i * rh : rh })); return; }
    if (tab === 'atlas' || tab === 'quests') { // shared: shown once (Atlas from whoever has reached maps)
      const one = tab === 'atlas' && n > 1 && state.players[0].level < 60 && state.players[1].level >= 60 ? 1 : 0;
      midView.setBounds(hide); views.forEach((v, i) => v && (i === one ? all(v) : v.setBounds(hide))); return;
    }
    if (tab !== 'board') { midView.setBounds(hide); halves(); return; }
    // board: P1 | shared | P2 at 31.25 / 37.5 / 31.25; one player: their side and the middle
    const sw = n > 1 ? Math.round(w * 0.3125) : Math.round(w * 0.4);
    if (views[0]) views[0].setBounds({ x: 0, y, width: sw, height: H });
    midView.setBounds({ x: sw, y, width: n > 1 ? w - 2 * sw : w - sw, height: H });
    if (n > 1 && views[1]) views[1].setBounds({ x: w - sw, y, width: sw, height: H });
    return;
  }
  const n = Math.max(1, views.length);
  const part = Math.floor(w / n);
  views.forEach((v, i) => v && v.setBounds({ x: i * part, y: 0, width: i === n - 1 ? w - i * part : part, height: h }));
}

let quietStart = isUpdateRestart(__dirname); // first window after an update: shown without taking focus
function createDashboard() {
  const d = pickDashDisplay();
  const saved = state.bounds.dash;
  const wh = (process.env.SNAP_WH || '2560x1369').split('x').map(Number);
  const b = HEADLESS ? { x: -30000, y: -30000, width: wh[0], height: wh[1] } : saved && !saved.maximized ? saved : d.workArea; // tests: far off screen
  dashWin = new BrowserWindow({
    x: b.x, y: b.y, width: b.width, height: b.height,
    title: 'PoE2 Build Overlay', backgroundColor: DASH_BG, autoHideMenuBar: true, show: false,
    icon: path.join(__dirname, 'assets', 'icon.png')
  });
  dashWin.setMenuBarVisibility(false);
  for (let i = 0; i < BUILDS.length; i++) {
    const v = new WebContentsView({ webPreferences: webPrefs() });
    v.setBackgroundColor(DASH_BG);
    dashWin.contentView.addChildView(v);
    v.webContents.loadFile(PAGE, pageQuery(i));
    v.webContents.on('did-finish-load', () => push(i));
    views[i] = v;
  }
  if (isTable()) {
    midView = new WebContentsView({ webPreferences: webPrefs() });
    midView.setBackgroundColor('#12291f');
    dashWin.contentView.addChildView(midView);
    midView.webContents.loadFile(path.join(__dirname, 'renderer', 'table.html'));
    midView.webContents.on('did-finish-load', pushMid);
    barView = new WebContentsView({ webPreferences: webPrefs() });
    barView.setBackgroundColor('#0b1a15');
    dashWin.contentView.addChildView(barView);
    barView.webContents.loadFile(path.join(__dirname, 'renderer', 'table.html'), { query: { bar: '1' } });
    barView.webContents.on('did-finish-load', pushMid);
  }
  if (isRail()) {
    railView = new WebContentsView({ webPreferences: webPrefs() });
    railView.setBackgroundColor(DASH_BG);
    dashWin.contentView.addChildView(railView);
    railView.webContents.loadFile(path.join(__dirname, 'renderer', 'rail.html'));
    railView.webContents.on('did-finish-load', pushRail);
  }
  layoutViews();
  dashWin.on('resize', layoutViews);
  if (HEADLESS) { dashWin.setSkipTaskbar(true); dashWin.setFocusable(false); dashWin.setContentSize(b.width, b.height); dashWin.setPosition(-30000, -30000); dashWin.showInactive(); dashWin.setPosition(-30000, -30000); }
  const quiet = quietStart; quietStart = false;
  let shown = null; // { pendingMax } once shown
  const showIt = () => { if (HEADLESS || shown || !dashWin || dashWin.isDestroyed()) return; shown = showDash(dashWin, { max: !saved || saved.maximized, quiet, area: d.workArea }); layoutViews(); };
  dashWin.once('ready-to-show', showIt);
  // ready-to-show may not fire for a window whose own page is empty; show anyway.
  setTimeout(showIt, 800);
  const remember = () => {
    if (!dashWin || dashWin.isDestroyed()) return;
    state.bounds.dash = Object.assign(dashWin.getNormalBounds(), { maximized: dashWin.isMaximized() || !!(shown && shown.pendingMax()) });
    saveState();
  };
  dashWin.on('moved', remember);
  dashWin.on('resized', remember);
  dashWin.on('maximize', remember);
  dashWin.on('unmaximize', remember);
  dashWin.on('close', remember);
  dashWin.on('closed', () => { dashWin = null; midView = null; barView = null; railView = null; pageViews.length = 0; views.length = 0; if (!switching) app.quit(); });
}

// ---------- mode switching ----------
function buildLayout() {
  if (!BUILDS.length) { openSetup(); updateTray(); return; }
  if (isDash()) createDashboard();
  else BUILDS.forEach((_, i) => createStrip(i));
  updateTray();
}

function teardown() {
  switching = true;
  for (const w of strips) if (w && !w.isDestroyed()) w.destroy();
  strips.length = 0;
  if (dashWin && !dashWin.isDestroyed()) dashWin.destroy();
  dashWin = null;
  midView = null; barView = null; tableUi.tab = 'main';
  railView = null; pageViews.length = 0; railUi = rail.start();
  views.length = 0;
  switching = false;
}

function setMode(mode) {
  if (state.mode === mode) return;
  state.mode = mode;
  delete state.railFrom; // the "new layout" line has done its job
  saveState();
  teardown();
  interact = false;
  buildLayout();
}

function setInteract(on) {
  if (isDash()) return;
  interact = on;
  for (const w of strips) {
    if (!w || w.isDestroyed()) continue;
    w.setIgnoreMouseEvents(!on, { forward: true });
    w.setFocusable(on);
  }
  pushAll();
}

function setVisible(on) {
  visible = on;
  if (isDash()) {
    if (!dashWin) return;
    if (on) { dashWin.showInactive(); } else dashWin.hide();
    return;
  }
  for (const w of strips) { if (!w || w.isDestroyed()) continue; on ? w.showInactive() : w.hide(); }
}

// ---------- compact combat mode ----------
// The game log has no fight start or end, so the size follows the area: full in towns, hideouts and act or Atlas
// screens, a one-line bar everywhere else (maps and campaign zones). The hotkey overrides it until the next area.
const SAFE_ZONE = /encampment|caravan|^kingsmarch$|hideaway|hideout|refuge|outpost|\btown\b|^act \d+$|^atlas$|^\((null|unknown)\)$/i; // not Ruins of Kingsmarch or Sanguar Sanctuary (pinnacle arenas)
let compactForce = null;
function compactNow() {
  if (state.ui && state.ui.compact === false) return false;
  if (compactForce) return compactForce === 'compact';
  return !!zone && !SAFE_ZONE.test(zone);
}
// Duo synergy: what the other player's current stage uses (gems and supports, taken passives), so each panel can
// show only effects both halves of are really in the builds.
function partnerView(i) {
  if (BUILDS.length < 2 || (typeof visibleCount === 'function' && visibleCount() < 2)) return null;
  const j = i === 0 ? 1 : 0; const b = BUILDS[j], p = state.players[j];
  if (!b || !p) return null;
  try {
    const ph = b.phases[engine.phaseFor(b, p.level)] || b.phases[0];
    const gems = new Set(); for (const [g, sups] of ph.gems || []) { gems.add(g); (sups || []).forEach((x) => gems.add(x)); }
    return { pid: j, name: p.charName || 'P' + (j + 1), level: p.level, accent: b.accent, gems: [...gems], taken: [...((tracker.taken && tracker.taken[j]) || [])] };
  } catch (_) { return null; }
}
// ---------- gem icons (Al picked the real game art): fetched once from poe2db, kept in the app's data folder ----------
const GEM_ICON_DIR = path.join(app.getPath('userData'), 'gemicons');
const gemIconSlug = (n) => String(n).replace(/[^A-Za-z0-9]+/g, '_');
const gemIconTried = new Set(); let gemIconBusy = false; const gemIconQueue = [];
function gemIconFile(n) { const f = path.join(GEM_ICON_DIR, gemIconSlug(n) + '.webp'); return fs.existsSync(f) ? f : null; }
async function gemIconPump() {
  if (gemIconBusy) return; gemIconBusy = true;
  try {
    fs.mkdirSync(GEM_ICON_DIR, { recursive: true });
    let got = 0;
    while (gemIconQueue.length) {
      const n = gemIconQueue.shift();
      try {
        const r = await net.fetch('https://poe2db.tw/us/' + encodeURIComponent(n.replace(/ /g, '_')), { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) PoE2BuildOverlay/1.0' } });
        if (!r.ok) continue;
        const t = await r.text();
        const m = t.match(/og:image" content="(https:\/\/cdn\.poe2db\.tw\/image\/Art\/2DItems\/Gems\/[^"]+\.webp)"/);
        if (!m) continue;
        const img = await net.fetch(m[1]); if (!img.ok) continue;
        const buf = Buffer.from(await img.arrayBuffer()); if (buf.length < 200 || buf.length > 600000) continue;
        fs.writeFileSync(path.join(GEM_ICON_DIR, gemIconSlug(n) + '.webp'), buf); got++;
      } catch (_) { /* offline or blocked: the drawn gem stays */ }
    }
    if (got) pushAll();
  } finally { gemIconBusy = false; }
}
function gemIconsFor(i) {
  const out = {}; const b = BUILDS[i]; const p = state.players[i]; if (!b || !p) return out;
  try {
    const ph = b.phases[engine.phaseFor(b, p.level)] || b.phases[0];
    const names = new Set(); for (const [g, sups] of ph.gems || []) { names.add(g); (sups || []).forEach((x) => names.add(x)); }
    for (const n of names) {
      const f = gemIconFile(n);
      if (f) out[n] = require('url').pathToFileURL(f).href;
      else if (!gemIconTried.has(n) && !/^Spectre:/.test(n)) { gemIconTried.add(n); gemIconQueue.push(n); }
    }
    if (gemIconQueue.length) setTimeout(gemIconPump, 200);
  } catch (_) {}
  return out;
}
function registerHotkeys() {
  globalShortcut.unregisterAll();
  const hk = state.hotkeys;
  const tryReg = (acc, fn) => { try { if (acc) globalShortcut.register(acc, fn); } catch (_) {} };
  keyHookOk = registerCopyKey(); // Ctrl+Shift+C always reads the clipboard or scans the screen, with or without the Ctrl+C hook
  tryReg(hk.scan || 'Control+Shift+G', () => scanGems());
  scanKeyOk = globalShortcut.isRegistered(hk.scan || 'Control+Shift+G');
  tryReg(hk.interact, () => setInteract(!interact));
  tryReg(hk.visible, () => setVisible(!visible));
  // compact combat mode: Alt+Home flips between the one-line bar and the full panel until the next area
  tryReg(hk.compact || 'Alt+Home', () => { compactForce = compactNow() ? 'full' : 'compact'; pushAll(); });
  tryReg(hk.collapse, () => {
    if (isRail() && rail.CHOICES.cycleKey === 'collapse') { setRail(rail.cycle(railUi)); return; } // center rail: next tab
    if (isDash()) return;
    const all = state.players.every((p) => p.collapsed);
    state.players.forEach((p) => { p.collapsed = !all; });
    saveState(); pushAll();
  });
}

// ---------- clipboard (Ctrl+C on an item in game) ----------
// GGG overlay rule: read the clipboard at most once per manual key press.
// A passive keyboard listener (uiohook) notices Ctrl+C and reads the clipboard once, 250 ms later.
// It never sends keys to the game. If the listener can't load, Ctrl+Shift+C does the same read.
let lastClip = '';
let keyHook = 'none';
let keyHookOk = false;
function registerCopyKey() { try { return globalShortcut.register('Control+Shift+C', () => readClipboardOnce(true)); } catch (_) { return false; } }
function startKeyHook() {
  try {
    const { uIOhook, UiohookKey } = require('uiohook-napi');
    uIOhook.on('keydown', (e) => {
      if (!e.ctrlKey || e.altKey) return;
      // Ctrl+C: compare the copied item. Ctrl+V: save it as worn (P1, or whoever is capturing). Ctrl+Shift+V: save for P2.
      if (e.keycode === UiohookKey.C && !e.shiftKey) setTimeout(readClipboardOnce, 250);
      else if (e.keycode === UiohookKey.V) saveWornKey(e.shiftKey);
    });
    uIOhook.start();
    app.on('will-quit', () => { try { uIOhook.stop(); } catch (_) {} });
    keyHook = 'ctrl+c';
  } catch (_) {
    keyHook = 'ctrl+shift+c';
    keyHookOk = globalShortcut.isRegistered('Control+Shift+C') || registerCopyKey();
  }
}
function readClipboardOnce(manual) { try { readClipboardInner(manual === true); } catch (e) { console.error('clipboard read failed', e); } }
// ---------- loot mode: copy a pile of drops, see who should take each one ----------
const loot = { on: false, items: [] };
const VERDICT_RANK = { unique: 5, upgrade: 4, good: 3, side: 2, base: 1, skip: 0, na: -1 };
function lootAdd(item, results) {
  if (loot.items.some((x) => x.raw === item.raw)) return;
  const vis = visibleCount();
  const per = results.slice(0, vis).map((r, i) => ({ i, verdict: r.verdict, countText: r.countText || '', slot: r.slotLabel || '', score: (VERDICT_RANK[r.verdict] != null ? VERDICT_RANK[r.verdict] : -1) * 1000 + Math.max(-499, Math.min(499, r.gain || 0)) }));
  const best = per.slice().sort((a, b) => b.score - a.score)[0];
  const keep = best && VERDICT_RANK[best.verdict] >= 2;
  loot.items.unshift({ raw: item.raw, at: Date.now(), name: item.name, base: item.base, rarity: item.rarity, per, to: keep ? best.i : null, why: keep ? best.verdict : 'sell' });
  loot.items = loot.items.slice(0, 30);
}
function lootView() {
  return { on: loot.on, items: loot.items.map((x) => ({ name: x.name, base: x.base, rarity: x.rarity, per: x.per, to: x.to, why: x.why, at: x.at })) };
}

// ---------- zone guide: the quest here and how often you died here ----------
function zoneView(i) {
  if (!zone) return null;
  const z = zone.toLowerCase();
  const qs = questView().filter((q) => q.area.toLowerCase() === z);
  const p = state.players[i];
  const list = stats.deaths[(p && p.charName || '').toLowerCase()] || [];
  const all = Object.values(stats.deaths).flat();
  const here = all.filter((d) => String(d.zone).toLowerCase() === z).length;
  const mine = list.filter((d) => String(d.zone).toLowerCase() === z).length;
  return { zone, quests: qs.map((q) => ({ name: q.name, reward: q.reward, done: q.done, key: q.key })), deathsHere: here, mineHere: mine };
}

// ---------- gear capture mode ----------
// While on, every item you copy is saved as worn for one player. Ends when the slots are full or after 2 idle minutes.
let capture = null; // { i, last, slots: Set }
function captureNeeded(i) {
  const b = BUILDS[i];
  const need = ['weapon', 'helmet', 'body', 'gloves', 'boots', 'belt', 'amulet', 'ring', 'ring2'];
  if ((b.weaponClasses || {})['Quivers']) need.push('quiver');
  return need;
}
function captureView(i) {
  if (!capture) return null;
  const need = captureNeeded(capture.i);
  return { mine: capture.i === i, who: BUILDS[capture.i] ? BUILDS[capture.i].label : '', saved: need.filter((s) => capture.slots.has(s)).length, need: need.length,
    slots: need.map((s) => ({ slot: s, label: s === 'ring2' ? 'Ring 2' : s === 'ring' ? 'Ring 1' : (engine.SLOT_LABEL[s] || s), done: capture.slots.has(s), skipped: !!(capture.skipped && capture.skipped.has(s)) })) };
}
// After a full scan: walk each player through saving gear when slots are empty or far behind their level.
let captureQueue = [];
function gearStale(i) {
  const p = state.players[i];
  const need = captureNeeded(i).filter((s) => s !== 'ring2');
  return need.some((slot) => {
    const list = [].concat((p.equipped || {})[slot] || []).filter(Boolean);
    if (!list.length) return true;
    return list.some((it) => (it.itemLevel || (it.req && it.req.level) || 0) <= p.level - 12);
  });
}
function startGearCaptureIfNeeded() {
  if (capture) return;
  captureQueue = [];
  for (let k = 0; k < visibleCount(); k++) if (gearStale(k)) captureQueue.push(k);
  nextCapture();
}
// Capture mode: a checklist of slots. Ctrl+C on each worn item, then Ctrl+V saves it and ticks the slot.
function beginCapture(k, msg) {
  try { lastClip = clipboard.readText(); } catch (_) { lastClip = ''; } // whatever was copied before does not count
  capture = { i: k, last: Date.now(), slots: new Set(), skipped: new Set() };
  pushAll();
  send(k, 'toast', { text: msg });
}
function nextCapture() {
  const k = captureQueue.shift();
  if (k == null) return;
  beginCapture(k, 'Now your gear: hover each item you wear, Ctrl+C, then Ctrl+V to save it');
}
function captureSkip(slot) {
  if (!capture) return;
  capture.slots.add(slot); capture.skipped.add(slot);
  capture.last = Date.now();
  const i = capture.i, need = captureNeeded(i);
  if (need.every((s) => capture.slots.has(s))) { captureStop('All gear saved for ' + BUILDS[i].label + '. Build check and upgrade advice now use it.'); return; }
  pushAll();
}
function captureStop(msg) {
  if (!capture) return;
  const i = capture.i;
  capture = null;
  if (/^All gear saved/.test(msg || '')) setTimeout(nextCapture, 1500); else captureQueue = [];
  saveState(); pushAll();
  if (msg) send(i, 'toast', { text: msg });
}
// Both ring slots are full and nobody said which: the overlay asks with two buttons. A new copy or two minutes drops the question.
// Weapons ask too: slot I, II or III. kind: 'ring', 'weapon' or 'off'.
let ringAsk = null;
// both: show it on both players' sides, so the side you tap also says who wears it (a plain Ctrl+V used to guess the player).
function askRing(i, item, both, kind) {
  ringAsk = { i, both: !!both && visibleCount() > 1, raw: item.raw, name: item.name, item, kind: kind || 'ring' };
  clearTimeout(askRing.t); askRing.t = setTimeout(() => { ringAsk = null; pushAll(); }, 120000);
  pushAll();
  const slots = (k) => 'Pick ' + (kind === 'off' ? 'off-hand' : 'weapon') + ' slot ' + (weaponSlots(k) > 2 ? 'I, II or III' : 'I or II');
  BUILDS.forEach((_, k) => { if (k < visibleCount() && askView(k)) send(k, 'toast', { text: ringAsk.kind === 'ring' ? 'Both ring slots are full: pick Ring 1 or Ring 2' : slots(k) }); });
}
// Save a weapon or off-hand for player i. set: 1 to 3, or 0 when nobody said which. Returns the slot it went in, or null when the overlay should ask.
function saveSet(i, item, slot, set) {
  const p = state.players[i], kind = wsets.kindOf(slot), base = wsets.baseOf(slot), here = wsets.find(p.equipped, item, kind);
  if (set > weaponSlots(i)) set = 0;
  if (!set && here) set = wsets.setOf(here); // already saved: stays where it is
  if (!set && slot === 'weapon2' && !wsets.get(p.equipped, 'weapon', 2)) set = 2; // a unique the guide wants in slot II
  // an off-hand only needs the question once a second weapon is saved
  if (!set && kind === 'off' && !wsets.get(p.equipped, 'weapon', 2) && !wsets.get(p.equipped, 'weapon', 3)) set = 1;
  if (!set) return null;
  const was = p.equipped, at = Object.assign({}, p.wornAt || {}), old = Object.assign({}, at);
  p.equipped = wsets.put(was, item, base, set);
  for (const s of Object.keys(p.equipped)) if (wsets.kindOf(s) && p.equipped[s] !== was[s]) { const from = Object.keys(was).find((x) => was[x] === p.equipped[s]); if (from && old[from] != null) at[s] = old[from]; }
  const to = wsets.key(base, set); at[to] = p.level; p.wornAt = at; ringAsk = null;
  return to;
}
function captureItem(item, ring, set) {
  const i = capture.i, p = state.players[i], b = BUILDS[i];
  const slot = engine.slotFor(item, b);
  if (!slot) { send(i, 'toast', { text: item.name + ': not a slot this build uses' }); return; }
  capture.last = Date.now();
  let label = engine.SLOT_LABEL[slot] || slot;
  if (slot === 'ring') {
    const k = ring ? ring - 1 : rings.auto(p.equipped.ring, item);
    if (k < 0) { askRing(i, item); return; }
    p.equipped.ring = rings.put(p.equipped.ring, item, k);
    capture.slots.add(k ? 'ring2' : 'ring');
    label = 'Ring ' + (k + 1);
    ringAsk = null;
  } else if (wsets.kindOf(slot)) {
    const to = saveSet(i, item, slot, set);
    if (!to) { askRing(i, item, false, wsets.kindOf(slot)); return; }
    capture.slots.add(wsets.setOf(to) === 1 || slot === 'weapon3' ? wsets.baseOf(to) : to);
    label = setLabel(to);
  } else {
    p.equipped[slot] = item;
    capture.slots.add(slot);
  }
  if (!wsets.kindOf(slot)) p.wornAt = Object.assign({}, p.wornAt || {}, { [slot]: p.level });
  recap.upgrades++;
  const need = captureNeeded(i);
  const done = need.filter((s) => capture.slots.has(s)).length;
  saveState();
  pushAll(); // refresh the checklist and gear rows right away
  if (lastItem && lastItem.raw === item.raw) resendItem(); // the card says it is saved
  if (done >= need.length) { captureStop('All gear saved for ' + b.label + '. Build check and upgrade advice now use it.'); return; }
  send(i, 'toast', { text: 'Saved as worn: ' + label + ' (' + done + ' of ' + need.length + ')' });
}
setInterval(() => { if (capture && Date.now() - capture.last > 120000) captureStop('Gear capture stopped after 2 idle minutes'); }, 10000);

// Save the last copied item as worn for player i (ring: 1 or 2, set: weapon slot 1 to 3, or left out). Returns what it was saved as, 'ask' when it needs a slot picked, or null.
function equipLast(i, ring, both, set) {
  if (!lastItem || !lastEval) return null;
  const p = state.players[i];
  const r = engine.evaluate(lastItem, BUILDS[i], p);
  if (!r || !r.slot) return null;
  let label = engine.SLOT_LABEL[r.slot] || r.slot;
  if (r.slot === 'ring') {
    const k = ring ? ring - 1 : rings.auto(p.equipped.ring, lastItem);
    if (k < 0) { askRing(i, lastItem, both); return 'ask'; }
    p.equipped.ring = rings.put(p.equipped.ring, lastItem, k);
    label = 'Ring ' + (k + 1);
    ringAsk = null;
  } else if (wsets.kindOf(r.slot)) {
    const to = saveSet(i, lastItem, r.slot, set);
    if (!to) { askRing(i, lastItem, both, wsets.kindOf(r.slot)); return 'ask'; }
    label = setLabel(to);
  } else p.equipped[r.slot] = lastItem;
  recap.upgrades++;
  if (!wsets.kindOf(r.slot)) p.wornAt = Object.assign({}, p.wornAt || {}, { [r.slot]: p.level });
  // Re-evaluate the shown item against the new baseline for both players.
  resendItem();
  return label;
}
function resendItem() {
  if (!lastItem || !lastEval) return;
  lastEval.results = BUILDS.map((b, k) => engine.evaluate(lastItem, b, state.players[k]));
  BUILDS.forEach((_, k) => send(k, 'item', lastEval));
}
// Ctrl+V / Ctrl+Shift+V. Only acts when the clipboard still holds the item you just compared, so pasting in other apps is left alone.
// Ctrl+V: save the item you just compared as worn, for whoever it suits. Ctrl+Shift+V: for the other player instead.
const VERDICT_PICK = { unique: 6, upgrade: 5, good: 4, side: 3, base: 2, skip: 1, na: 0 };
function wornTarget(item) {
  const n = visibleCount();
  const ok = BUILDS.map((b, i) => i).filter((i) => i < n && lastEval && lastEval.results[i] && lastEval.results[i].slot);
  if (ok.length <= 1) return ok.length ? ok[0] : -1;
  // a weapon class only one build uses decides it (bows and quivers, sceptres and foci, ...)
  const own = ok.filter((i) => Object.keys(BUILDS[i].weaponClasses || {}).includes(item.itemClass));
  if (own.length === 1) return own[0];
  // otherwise whoever it fits better: base type, then verdict, then how much they gain on their guide's stats
  const score = (i) => { const r = lastEval.results[i]; const wrong = (r.notes || []).some((x) => /Wrong base type/.test(x)); return (wrong ? 0 : 10000) + (VERDICT_PICK[r.verdict] || 0) * 1000 + Math.max(-499, Math.min(499, r.gain || 0)); };
  return ok.slice().sort((a, b) => score(b) - score(a))[0];
}
function saveWornKey(other) {
  let text = ''; try { text = clipboard.readText(); } catch (_) { return; }
  if (!lastItem || text !== lastItem.raw && text !== lastClip) return;
  if (!engine.parseItem(text)) return;
  let i = capture ? capture.i : wornTarget(lastItem);
  if (other && !capture && visibleCount() > 1) i = i === 0 ? 1 : 0;
  if (i < 0 || i >= visibleCount()) { BUILDS.forEach((_, k) => send(k, 'toast', { text: lastItem.name + ': neither build uses this slot' })); return; }
  if (capture && capture.i === i) { captureItem(lastItem); return; }
  const slot = equipLast(i, 0, !other);
  if (slot === 'ask') return;
  if (!slot) { send(i, 'toast', { text: lastItem.name + ': not a slot ' + BUILDS[i].label + ' uses' }); return; }
  saveState(); pushAll();
  const msg = 'Saved as worn for ' + BUILDS[i].label + ' (' + (state.players[i].charName || BUILDS[i].className) + '): ' + slot + (visibleCount() > 1 ? '. Wrong player? Ctrl+Shift+V' : '');
  BUILDS.forEach((_, k) => send(k, 'toast', { text: msg }));
}

function readClipboardInner(manual) {
  let text = '';
  try { text = clipboard.readText(); } catch (_) { return; }
  const item = text ? engine.parseItem(text) : null;
  // Nothing new copied since the last read: the key press means "scan what is on screen" instead.
  if (manual && !capture && (!item || text === lastClip)) { scanGems(); return; }
  if (!item) {
    if (manual) BUILDS.forEach((_, i) => send(i, 'toast', { text: 'No item on the clipboard. Hover it in game and press Ctrl+C first.' }));
    return;
  }
  lastClip = text;
  if (/Gem/i.test(item.itemClass) && !/^Uncut /i.test(item.name)) {
    onGemCopied(item.name);
    // a copied cut gem says its level ("Level: 9"): remember it for whoever uses that skill
    const lm = String(item.raw || text).match(/^Level:\s*(\d{1,2})/m);
    if (lm) BUILDS.forEach((b, k) => { if (b.phases.some((ph) => ph.gems.some(([sk]) => sk === item.name))) { const q = state.players[k]; q.gemLevels = Object.assign({}, q.gemLevels || {}, { [item.name]: +lm[1] }); } });
  }
  showCopied(item);
}
function showCopied(item) {
  lastItem = item;
  if (ringAsk && ringAsk.raw !== item.raw) { ringAsk = null; pushAll(); }
  const results = BUILDS.map((b, i) => engine.evaluate(item, b, state.players[i]));
  lastEval = { at: Date.now(), name: item.name, base: item.base, rarity: item.rarity, itemClass: item.itemClass, results };
  if (loot.on) lootAdd(item, results);
  if (!/Gem/i.test(item.itemClass)) popupForItem(results);
  // center rail: the comparison opens over whatever tab was up (not for gems, and not while saving worn gear)
  if (isRail() && !capture && !/Gem/i.test(item.itemClass || '')) { const who = wornTarget(item); setRail(rail.item(railUi, who < 0 ? railUi.itemPid : who)); pushAll(); }
  BUILDS.forEach((_, i) => send(i, 'item', lastEval));
  pushMid();
}

// ---------- log (levels and zones) ----------
function isOurs(ev) {
  return BUILDS.some((b, i) => { const p = state.players[i];
    return (p.charName && p.charName.toLowerCase() === ev.name.toLowerCase()) || (!p.charName && new RegExp(b.classMatch, 'i').test(ev.cls)); });
}

// Characters seen levelling this session (live log lines only), so a new character of the same class can be offered.
const seenThisSession = new Set();
// Every character's latest level-up in the log, in log order, so a newer character of the same class can be offered at startup too.
const lastLevel = new Map(); let levelSeq = 0;
// ---------- following a character switch (any class) ----------
// The log names a character only on a level-up or death, and a scan of the inventory or tree shows its name.
// When a slot's character changes, offer (never force) the switch: load that character's saved build if it has one,
// otherwise open Change build for its class.
// Online party members show up in your log ("X has joined the area", and their level-ups): never offer those.
const partyNames = new Set();
function offerFollow(j, o) {
  const p = state.players[j]; if (!p || !BUILDS[j]) return;
  // an open offer stays, unless another known character has levelled since
  if (p.switchOffer && !(knownChar(o.name) && o.cls && chars.idOf(o.name) !== chars.idOf(p.switchOffer.name))) return;
  const n = String(o.name || '').toLowerCase();
  if (partyNames.has(n)) return;
  if (!n || state.players.some((q) => q.charName && q.charName.toLowerCase() === n)) return;
  const rec = knownChar(o.name);
  const sameClass = !!o.cls && new RegExp(BUILDS[j].classMatch, 'i').test(o.cls);
  if (!o.cls && !rec && !p.charName) return; // a scan of an unlinked slot: the next level-up links it
  p.switchOffer = { name: o.name, cls: o.cls || '', level: o.level || p.level, at: Date.now(), known: !!rec, newChar: !rec && !sameClass };
  push(j);
}
// Which slot a newly seen character most likely replaced: one whose character hasn't shown up this session,
// preferring a slot with the same class.
function slotForNewChar(cls, startup) {
  const vis = BUILDS.map((_, i) => i).filter((i) => state.players[i]);
  const stale = vis.filter((i) => {
    const c = (state.players[i].charName || '').toLowerCase();
    if (!c) return true;
    if (startup) return true;
    return !seenThisSession.has(c);
  });
  const same = stale.filter((i) => cls && new RegExp(BUILDS[i].classMatch, 'i').test(cls));
  return same.length ? same[0] : stale.length === 1 ? stale[0] : -1;
}
function offerNewerCharacters() {
  // newest level-up in the log that no slot follows, if it is newer than the slot's own character
  let best = null;
  for (const [k, e] of lastLevel) if (!partyNames.has(k) && !state.players.some((q) => q.charName && q.charName.toLowerCase() === k) && (!best || e.seq > best.seq)) best = e;
  if (!best) return;
  const cands = BUILDS.map((_, i) => i).filter((i) => {
    const p = state.players[i]; if (!p) return false;
    const mine = p.charName ? lastLevel.get(p.charName.toLowerCase()) : null;
    return !mine || best.seq > mine.seq;
  });
  const same = cands.filter((i) => new RegExp(BUILDS[i].classMatch, 'i').test(best.cls));
  // at startup only a same-class character is offered: a different class may just be one you didn't play today
  if (same.length) offerFollow(same[0], best);
  // one player: whichever known character levelled last is the likely one, whatever its class
  else if (visibleCount() === 1 && cands.length && knownChar(best.name)) offerFollow(0, best);
}
function bindAndLevel(ev) {
  lastLevel.set(ev.name.toLowerCase(), { name: ev.name, cls: ev.cls, level: ev.level, seq: ++levelSeq });
  if (!ev.backfill) seenThisSession.add(ev.name.toLowerCase());
  recapLevel(ev);
  const known = knownChar(ev.name);
  if (known) { known.seen = Math.max(known.seen || 0, ev.ts || 0); if (slotOfName(ev.name) < 0) known.level = Math.max(known.level || 1, ev.level); }
  if (known || isOurs(ev)) trackingLive = true;
  // Match by saved character name first, then by class/ascendancy name.
  let idx = slotOfName(ev.name);
  // An unlinked slot takes a new character's name. One with its own saved progress is offered instead, so nothing mixes.
  // Someone who joined your party online is never linked: their level-ups are in your log too.
  if (idx < 0 && !known && !partyNames.has(chars.idOf(ev.name))) {
    idx = BUILDS.findIndex((b, i) => isActive(i) && !state.players[i].charName && new RegExp(b.classMatch, 'i').test(ev.cls));
    if (idx >= 0) nameSlot(idx, ev.name, ev.ts);
  }
  if (idx < 0) {
    // A different character of a tracked player's class is levelling and that player's saved character hasn't shown up
    // this session: offer to switch (one click in Next steps), never switch on our own.
    if (!ev.backfill) {
      const j = known && visibleCount() === 1 ? 0 : slotForNewChar(ev.cls, false);
      if (j >= 0) { offerFollow(j, { name: ev.name, cls: ev.cls, level: ev.level }); saveState(); }
    }
    return;
  }
  const p = state.players[idx];
  const prevPhase = engine.phaseFor(BUILDS[idx], p.level);
  const prevLevel = p.level;
  p.level = ev.level;
  saveState();
  push(idx);
  if (ev.backfill) return;
  const nowPhase = engine.phaseFor(BUILDS[idx], p.level);
  const unlocked = engine.newlyUnlocked(BUILDS[idx], prevLevel, p.level);
  if (nowPhase !== prevPhase) {
    const tr = BUILDS[idx].phases[nowPhase].tree;
    const guide = new Set(tr ? tr.main : []);
    const later = new Set(BUILDS[idx].phases.slice(nowPhase + 1).flatMap((p) => (p.tree ? p.tree.main : [])));
    const refund = tr ? [...tracker.taken[idx]].filter((n) => !guide.has(n) && !later.has(n)).length : 0;
    send(idx, 'toast', { kind: 'phase', text: 'New stage: ' + BUILDS[idx].phases[nowPhase].name + (refund ? ' · respec ' + refund + ' points' : '') });
  }
  else if (unlocked.length) send(idx, 'toast', { kind: 'unlock', text: 'Unlocked: ' + unlocked.join(', ') });
  else send(idx, 'toast', { kind: 'level', text: 'Level ' + ev.level });
}

// One-time repair: build switches used to wipe quest progress. Replay every zone change in the whole log
// (same rule as live: leaving a quest area, or reaching a new act's town, ticks it) to bring it back.
function rebuildQuestsFromLog() {
  try {
    const file = watcher.file; if (!file) return;
    const text = fs.readFileSync(file, 'latin1');
    const RE = /(?:\] : You have entered (.+?)\.?\s*$|\[SCENE\] Set Source \[(?!\(null\))(.+?)\])/;
    let field = null, town = null; const got = new Set();
    for (const line of text.split(/\r?\n/)) {
      const m = line.match(RE); if (!m) continue;
      const z = (m[1] || m[2] || '').trim(); if (!z || IGNORE_ZONE.test(z)) continue;
      const lz = z.toLowerCase();
      if (TOWN_ZONE.test(z) && !questAreas.has(lz)) { if (town && town !== lz && field && questAreas.has(field)) got.add(field); town = lz; continue; }
      if (field && field !== lz && questAreas.has(field)) got.add(field);
      field = lz;
    }
    for (const a of got) questAuto.add(a);
    state.questsRebuilt = true;
    pushAll();
  } catch (_) {}
}

function startLog() {
  watcher.removeAllListeners();
  watcher.on('status', (s) => { logStatus = s; pushAll(); });
  watcher.on('level', bindAndLevel);
  syncProgress();
  progressReady = false;
  tracker.reset();
  questAuto.clear();
  // bring back saved progress first; the log then only adds what happened since
  restoreTrees();
  for (const q of state.questAutoSaved || []) questAuto.add(q);
  progressReady = true;
  trackingLive = state.players.some((p) => p.charName);
  lastField = null; lastTown = null;
  resetStats();
  watcher.on('session', (ev) => { stats.sessionStart = ev.ts; stats.lastTs = null; if (!ev.backfill) pushAll(); });
  watcher.on('death', (ev) => {
    if (!trackingLive) return;
    const k = ev.name.toLowerCase();
    (stats.deaths[k] = stats.deaths[k] || []).push({ ts: ev.ts, zone: zone || '?' });
    if (!ev.backfill) pushAll();
  });
  watcher.on('party', (ev) => { if (!knownChar(ev.name) && !state.players.some((q) => q.charName && q.charName.toLowerCase() === ev.name.toLowerCase())) partyNames.add(ev.name.toLowerCase()); });
  watcher.on('passive', (ev) => {
    if (!trackingLive || !ev.fresh) return; // older lines were counted already
    // A node "allocated" that we already count as taken proves the game refunded it earlier without a log line.
    if (ev.kind === 'allocated' && !ev.backfill) {
      const node = tracker.sid[ev.id];
      const owner = node == null ? -1 : tracker.taken.findIndex((s, k) => isActive(k) && s.has(node));
      if (owner >= 0 && !tracker.taken.some((s, k) => k !== owner && isActive(k) && !s.has(node) && tracker.connects(k, node))) { state.players[owner].treeDrift = { at: Date.now(), name: ev.name }; push(owner); saveState(); }
    }
    const i = tracker.apply(ev.kind, ev.id, ev.name, trackCtx());
    if (i < 0 && tracker.wentTo) { offSlotPoint(tracker.wentTo, ev); if (!ev.backfill) saveState(); }
    if (i >= 0 && !ev.backfill) { push(i); saveState(); }
  });
  watcher.on('zone', (z) => {
    if (!onZone(z.zone)) return;
    zone = z.zone; compactForce = null; // a new area goes back to the automatic size
    if (trackingLive) statsZone(z.zone, z.ts);
    if (!z.backfill) { pushAll(); saveState(); }
  });
  // The area's own level sets the resist penalty. Say so once, the first time it gets worse than it has ever been.
  watcher.on('area', (ev) => {
    const pen = resists.penaltyAt(ev.level), was = state.worstPenalty;
    state.areaLevel = ev.level;
    if (was == null || pen < was) state.worstPenalty = pen;
    if (ev.backfill) return;
    if (was != null && pen < was) BUILDS.forEach((_, i) => send(i, 'toast', { text: 'Resist penalty is now ' + pen + '% here. Check Resistances.' }));
    pushAll(); saveState();
  });
  watcher.on('backfilled', () => { offerNewerCharacters(); if (!state.questsRebuilt) rebuildQuestsFromLog(); saveState(); });
  // First run with saved progress: read the whole log once to recover everything; after that, resume where we left off.
  // Right after the first Build setup only the recent part counts: an old log can hold characters long gone.
  watcher.start(state.logPath, state.logResume || (firstSetup ? null : { full: true }));
  pushAll();
}

// ---------- renderer actions ----------
ipcMain.on('action', (e, a) => {
  const i = a.pid;
  const p = state.players[i];
  if (!p) return;
  switch (a.type) {
    case 'resize': {
      if (isDash()) return;
      const w = strips[i]; if (!w || w.isDestroyed()) return;
      const b = w.getBounds();
      const wa = screen.getDisplayMatching(b).workArea;
      const room = wa.y + wa.height - b.y - 10;
      const h = Math.max(40, Math.min(Math.ceil(a.height * uiState().scale), room));
      const sw = a.compact ? Math.max(stripW(), Math.round(448 * uiState().scale)) : stripW(); // the compact bar is wider and one line high
      if (b.height !== h || b.width !== sw) w.setBounds({ x: b.x, y: b.y, width: sw, height: h });
      return;
    }
    case 'level': {
      const prev = p.level;
      p.level = Math.max(1, Math.min(100, p.level + a.delta));
      const un = engine.newlyUnlocked(BUILDS[i], prev, p.level);
      if (un.length) send(i, 'toast', { kind: 'unlock', text: 'Unlocked: ' + un.join(', ') });
      break;
    }
    case 'charName': typedName(i, String(a.value || '').trim().slice(0, 40)); return;
    case 'charPick': pickChar(i, String(a.id || ''), a.key ? String(a.key) : null); return;
    case 'charClose': delete state.askChar; break;
    case 'showBackup': try { if (state.charMove && state.charMove.backup) shell.showItemInFolder(state.charMove.backup); } catch (_) {} return;
    case 'treeUndo': { // put back the tree as it was before the clean-up, or the clean one again
      if (!Array.isArray(p.treeBefore) || !tracker.taken[i]) return;
      const was = [...tracker.taken[i]]; tracker.taken[i] = new Set(p.treeBefore); p.treeBefore = was; p.savedPassives = [...tracker.taken[i]];
      send(i, 'toast', { text: 'Tree put back: ' + tracker.taken[i].size + ' points. The same button returns to the other one (' + was.length + ').' });
      break;
    }
    case 'ascPick': setAsc(i, a.name, !!a.on); break; // Ascendancy tab
    case 'tick': {
      const key = a.kind + ':' + a.name;
      if (a.kind === 'a') { setAsc(i, a.name, !(tracker.asc[i].has(a.name) || p.ticks[key])); break; } // same ticks as the Ascendancy tab
      if (p.ticks[key]) delete p.ticks[key]; else p.ticks[key] = true;
      break;
    }
    case 'resetTicks': p.ticks = {}; break;
    case 'clearPassives': // after a full refund in game, start this player's tree from zero (ascendancy kept)
      if (tracker.taken[i]) tracker.taken[i].clear();
      p.savedPassives = []; p.ticks = {}; p.treeDrift = null; p.treePoints = null;
      saveState(); pushAll();
      send(i, 'toast', { text: 'Passives cleared: the tree starts from zero. New points are picked up from the game log.' });
      return;
    case 'rebuildTree': { // the tree since this player's last full refund, read back from the game log
      let r = null;
      try { const f = (watcher && watcher.file) || state.logPath; r = tracker.rebuildFromLog(fs.readFileSync(f, 'latin1'), i, othersTaken(i)); } catch (_) {}
      if (!r) { send(i, 'toast', { text: 'No full refund found in the game log, so nothing was changed.' }); return; }
      tracker.taken[i] = r.nodes; p.savedPassives = [...r.nodes]; p.treeRebuiltAt = r.since; p.treeDrift = null; p.treePoints = null;
      saveState(); pushAll();
      send(i, 'toast', { text: 'Tree rebuilt from your full refund at ' + r.since + ': ' + r.nodes.size + ' points.' });
      return;
    }
    case 'switchChar': {
      const o = p.switchOffer; if (!o) return;
      if (a.accept && o.known) {
        // a known character: bring back everything it had, on the build it was on
        delete p.switchOffer; seenThisSession.add(o.name.toLowerCase());
        pickChar(i, chars.idOf(o.name), null);
        return;
      }
      if (a.accept && o.newChar) {
        // no saved build and a different class: the panel opens Change build for that class; link the name once one is picked
        p.pendingLink = { name: o.name, level: o.level };
        delete p.switchOffer; seenThisSession.add(o.name.toLowerCase());
        break;
      }
      if (a.accept) {
        syncProgress();
        fillSlot(i, null, slotKey(i), state.setup.players[i].levels); rebuildBuilds(true);
        p.level = o.level || 1; nameSlot(i, o.name, Date.now());
        seenThisSession.add(o.name.toLowerCase());
        send(i, 'toast', { text: 'Now following ' + o.name + '. Its tree fills in as you take points; scan the tree (Ctrl+Shift+C) to check.' });
      } else seenThisSession.add(String(p.charName || '').toLowerCase()); // "keep": stop asking this session
      delete p.switchOffer;
      break;
    }
    // Manual fix for the tracked tree: the game sometimes refunds points without logging it.
    case 'treeToggle': {
      const n = +a.node; if (!tracker.taken[i] || !Number.isFinite(n)) return;
      if (tracker.taken[i].has(n)) tracker.taken[i].delete(n); else tracker.taken[i].add(n);
      p.treeDrift = null; // you've reviewed the tree
      break;
    }
    case 'collapse': p.collapsed = !p.collapsed; break;
    case 'equip': {
      const ring = a.ring === 1 || a.ring === 2 ? a.ring : 0, set = [1, 2, 3].includes(a.set) ? a.set : 0;
      if (a.name && (!lastItem || lastItem.name !== a.name)) return; // a newer item was copied since that button was drawn
      if (capture && capture.i === i && lastItem) { captureItem(lastItem, ring, set); return; }
      const got = equipLast(i, ring, false, set);
      if (!got || got === 'ask') return;
      break;
    }
    case 'ringCancel': ringAsk = null; break;
    case 'unequip': {
      if (a.slot === 'ring' && (a.ring === 1 || a.ring === 2)) { const l = rings.two(p.equipped.ring); l[a.ring - 1] = null; if (l.some(Boolean)) { p.equipped.ring = l; break; } }
      delete p.equipped[a.slot]; break;
    }
    case 'quest': {
      const q = questView().find((x) => x.key === a.key);
      if (!q) return;
      state.questManual[a.key] = !q.done;
      saveState(); pushAll(); return;
    }
    // Uniques tab: a character's own changes to its list, and which builds are listed
    case 'uniqAdd': case 'uniqRemove': case 'uniqMove': case 'uniqReset': {
      const id = String(a.id || ''), at = id ? slotOfId(id) : a.slot === 2 ? 1 : 0, who = at >= 0 ? state.players[at] : (state.chars || {})[id];
      if (!who) return;
      const b = at >= 0 ? BUILDS[at] : otherBuild((state.chars[id] || {}).cur);
      const typed = uniqlist.clean(a.name), k = KNOWN_UNIQUES.get(uniqlist.low(typed)), name = k ? k.n : typed;
      const next = a.type === 'uniqReset' ? null : a.type === 'uniqAdd' ? uniqlist.add(who.uniqList, name, b) : a.type === 'uniqMove' ? uniqlist.move(who.uniqList, name, a.to, uniqlist.build(b, who.uniqList, KNOWN_UNIQUES, []).rows.map((x) => x.n))
        : uniqlist.remove(who.uniqList, name, b);
      if (next) who.uniqList = next; else delete who.uniqList;
      break;
    }
    case 'uniqChar': {
      const id = String(a.id || ''); if (!(state.chars || {})[id]) return;
      const off = new Set(state.uniqOff || []); if (a.on) off.delete(id); else off.add(id);
      state.uniqOff = [...off].filter((x) => state.chars[x]); if (!state.uniqOff.length) delete state.uniqOff;
      break;
    }
    case 'tradeUnique': {
      // official trade site, searching for that unique by name
      const q = { query: { status: { option: 'securable' }, name: String(a.name || '').slice(0, 60) } }; // "securable" = Instant Buyout listings (Al, Dec 30)
      const url = 'https://www.pathofexile.com/trade2/search/poe2/' + encodeURIComponent(uiState().league) + '?q=' + encodeURIComponent(JSON.stringify(q));
      shell.openExternal(url); return;
    }
    case 'openLink': if (/^https:\/\/(www\.)?(mobalytics|maxroll)\.gg\//.test(String(a.url))) shell.openExternal(String(a.url)); return;
    case 'copy': lastClip = String(a.text || ''); clipboard.writeText(lastClip); send(i, 'toast', { kind: 'copy', text: 'Copied: ' + (a.label || 'text') }); return;
    case 'readClip': readClipboardOnce(true); return;
    case 'filter': writeFilter(true); return;
    case 'installUpdate': installUpdate(); return;
    case 'checkUpdate': checkForUpdate(true); return;
    case 'copyReload': lastClip = RELOAD_CMD; clipboard.writeText(lastClip); BUILDS.forEach((_, k) => send(k, 'toast', { kind: 'copy', text: 'Copied. In game: Enter, Ctrl+V, Enter.' })); return;
    case 'playerCount': setTimeout(() => setPlayerCount(+a.n), 0); return;
    case 'captureStart': beginCapture(i, 'Gear capture on for ' + BUILDS[i].label + ': hover each item you wear, Ctrl+C, then Ctrl+V to save it'); return;
    case 'captureSkip': captureSkip(String(a.slot || '')); return;
    case 'captureStop': captureStop('Gear capture off'); return;
    case 'lootToggle': loot.on = !loot.on; pushAll(); BUILDS.forEach((_, k) => send(k, 'toast', { text: loot.on ? 'Loot mode on: Ctrl+C then Ctrl+Shift+C on each drop' : 'Loot mode off' })); return;
    case 'lootClear': loot.items = []; pushAll(); return;
    case 'lootDrop': loot.items.splice(+a.idx, 1); pushAll(); return;
    case 'recapSeen': if (state.lastRecap) state.lastRecap.seen = true; break;
    case 'trade': {
      // Upgrade finder: open the official trade site with this slot's guide targets and the resists you need.
      const b = BUILDS[i];
      const ph = b.phases[engine.phaseFor(b, p.level)];
      const slot = String(a.slot || '');
      const url = tradeLink.tradeUrl({ league: uiState().league, slot, build: b, level: p.level, targets: (ph.gear || {})[slot] || (ph.gear || {})[wsets.baseOf(slot)] || [], itemClass: wsets.setOf(slot) > 1 ? (wsets.get(p.equipped, wsets.kindOf(slot), wsets.setOf(slot)) || {}).itemClass : '', resShort: a.resShort || {} });
      if (/^https:\/\/www\.pathofexile\.com\/trade2\//.test(url)) shell.openExternal(url);
      send(i, 'toast', { text: 'Opened the trade site for ' + (engine.SLOT_LABEL[slot] || slot) });
      return;
    }
    case 'egTick': { p.endgame = p.endgame || {}; const k = String(a.key); if (p.endgame[k]) delete p.endgame[k]; else p.endgame[k] = true; break; }
    case 'tourDone': state.ui = Object.assign({}, state.ui || {}, { tourDone: true }); saveState(); pushAll(); return;
    case 'flaskAck': p.flaskAck = Math.max(p.flaskAck || 0, +a.level || 0); break;
    case 'ui': {
      state.ui = Object.assign({}, state.ui || {});
      if (a.sound != null) state.ui.sound = !!a.sound;
      if (a.league != null) state.ui.league = String(a.league).trim().slice(0, 60) || 'Standard';
      if (a.theme && THEMES.includes(a.theme)) state.ui.theme = a.theme;
      if (typeof a.compact === 'boolean') state.ui.compact = a.compact;
      if (a.scale) state.ui.scale = Math.min(1.5, Math.max(0.8, +a.scale));
      if (a.tv != null) state.ui.tv = !!a.tv;
      if (a.popup != null) state.ui.popup = !!a.popup;
      if (a.alpha) state.ui.alpha = Math.min(1, Math.max(0.5, +a.alpha));
      saveState(); if (isRail()) layoutViews(); pushAll(); return;
    }
    case 'pin': {
      p.pins = (p.pins || []).filter((x) => !(x.k === a.k && String(x.id) === String(a.id)));
      p.pins.unshift({ k: a.k === 'gem' ? 'gem' : 'node', id: String(a.id), name: String(a.name || a.id) });
      p.pins = p.pins.slice(0, 5);
      break;
    }
    case 'unpin': p.pins = (p.pins || []).filter((x) => !(x.k === a.k && String(x.id) === String(a.id))); break;
    case 'changeBuild': if (a.preset) pickBuild(i, 'preset:' + a.preset, !!a.fresh); else changeBuild(i, a.urls, !!a.fresh); return;
    case 'pickBuild': pickBuild(i, a.id, !!a.fresh); return;
    case 'filterAuto': state.filterAuto = state.filterAuto === false; break;
    case 'egPick': { // Endgame Maps tab: one shared set of ticks per tree for both players (Al, Dec 31)
      const t = String(a.tree || '').slice(0, 20), n = String(a.name || '').slice(0, 80); if (!t || !n) return;
      state.egTicks = state.egTicks || {}; const set = new Set(state.egTicks[t] || []);
      if (a.on) set.add(n); else set.delete(n); state.egTicks[t] = [...set];
      saveState(); pushAll(); return;
    }
    case 'egMerge': { // the old per-player Atlas ticks move into the shared list once: anything either player ticked
      state.egTicks = state.egTicks || {}; state.egMerged = state.egMerged || {};
      if (state.egMerged[i]) return; state.egMerged[i] = true;
      const set = new Set(state.egTicks.atlas || []); (Array.isArray(a.names) ? a.names : []).slice(0, 60).forEach((n) => set.add(String(n).slice(0, 80)));
      state.egTicks.atlas = [...set]; saveState(); pushAll(); return;
    }
    case 'lootFilter': lfSave(a.lf); saveState(); pushAll(); setTimeout(() => writeFilter(false), 300); return;
    case 'filterName': state.filterName = cleanFilterName(a.name); saveState(); pushAll(); setTimeout(() => writeFilter(false), 300); return;
    case 'scanGems': scanGems(); return;
    case 'gemPick': {
      if (gemPick) {
        const who = a.who === 'all' ? gemPick.who : a.who === 'skip' ? [] : [+a.who];
        for (const w of who) markGem(w, gemPick.name);
        gemPick = null;
      }
      break;
    }
    case 'gemsBulk': {
      p.gemsOwned = p.gemsOwned || {};
      for (const g of (a.names || []).slice(0, 80)) p.gemsOwned[String(g)] = true;
      break;
    }
    case 'gemOwned': {
      p.gemsOwned = p.gemsOwned || {};
      if (p.gemsOwned[a.name]) delete p.gemsOwned[a.name]; else p.gemsOwned[a.name] = true;
      break;
    }
    case 'gemSlot': {
      // a tick belongs to one socket ("Skill|Support"), so the same support under another skill is not affected
      const key = String(a.key || ''); const name = key.split('|').pop(); if (!key || !name) break;
      p.gemSlots = p.gemSlots || {}; p.gemsOwned = p.gemsOwned || {};
      if (p.gemSlots[key]) delete p.gemSlots[key]; else p.gemSlots[key] = true;
      if (p.gemSlots[key]) p.gemsOwned[name] = true; // the shopping list knows you have at least one
      else if (!Object.keys(p.gemSlots).some((k) => k.split('|').pop() === name)) delete p.gemsOwned[name];
      break;
    }
    case 'swapTick': {
      // Swap checklist tick, kept per character: key is build|stage|item
      const k = String(a.key || '').slice(0, 300); if (!k) break;
      p.swapTicks = p.swapTicks || {};
      if (p.swapTicks[k]) delete p.swapTicks[k]; else p.swapTicks[k] = true;
      const keys = Object.keys(p.swapTicks); if (keys.length > 400) for (const x of keys.slice(0, keys.length - 400)) delete p.swapTicks[x];
      break;
    }
    case 'variant': p.variants = p.variants || {}; p.variants[a.key] = !p.variants[a.key]; break;
    case 'refreshGuides': refreshGuides(true); return;
    case 'logPath': state.logPath = String(a.value || '').trim(); saveState(); startLog(); return;
    case 'mode': setMode(a.value); return;
    case 'tableTab': { const t = a.tab === 'board' || a.tab === 'route' ? 'main' : a.tab; if (TABLE_TABS.includes(t)) setTableUi({ tab: t }); return; }
    case 'railOpen': setRail(rail.open(railUi, String(a.page || ''), { pid: a.who, sub: a.sub, keep: !!a.keep })); return;
    case 'railSub': setRail(rail.sub(railUi, a.sub ? String(a.sub) : null)); return;
    case 'railKeep': delete state.railFrom; saveState(); pushAll(); return;
    case 'railClose': setRail(rail.close(railUi)); return;
    case 'railPlayer': if (a.who === 0 || a.who === 1) setRail(rail.player(railUi, a.who)); return;
    case 'tableMain': state.ui = Object.assign({}, state.ui || {}, { tableMain: a.value === 'route' ? 'route' : 'board' }); saveState(); setTableUi({}); return;
    case 'tableShared': { // the side view's shared rows (quest, atlas, boss) for the middle
      tableShared[i] = { quest: String(a.quest || '').slice(0, 200), atlas: String(a.atlas || '').slice(0, 200), atlasCount: String(a.atlasCount || '').slice(0, 20), boss: String(a.boss || '').slice(0, 80), questTag: String(a.questTag || '').slice(0, 30), res: a.res && typeof a.res === 'object' ? { fire: +a.res.fire || 0, cold: +a.res.cold || 0, lightning: +a.res.lightning || 0, chaos: +a.res.chaos || 0 } : null };
      pushMid(); return;
    }
    case 'quit': app.quit(); return;
    default: return;
  }
  saveState();
  push(i);
});

// ---------- tray ----------
// ---------- updates from GitHub Releases ----------
const updater = require('./src/updater');
const updateStatus = { current: app.getVersion(), available: null, busy: false, error: null, checkedAt: null };
async function checkForUpdate(manual) {
  if (updateStatus.checking) return;
  updateStatus.checking = true; pushAll();
  try {
    updateStatus.available = await updater.check((u, o) => net.fetch(u, o), updateStatus.current);
    updateStatus.error = null;
  } catch (e) { updateStatus.error = e.message; }
  updateStatus.checking = false;
  updateStatus.checkedAt = new Date().toISOString();
  if (manual === true) {
    const msg = updateStatus.error ? 'Update check failed: ' + updateStatus.error
      : updateStatus.available ? 'Version ' + updateStatus.available.version + ' is ready. Click Update to install it.'
      : 'You have the newest version (' + updateStatus.current + ').';
    BUILDS.forEach((_, i) => send(i, 'toast', { text: msg }));
  }
  updateTray(); pushAll();
}
async function installUpdate() {
  const info = updateStatus.available;
  if (!info || updateStatus.busy) return;
  if (!app.isPackaged) { updateStatus.error = 'Running from source: use git pull instead'; pushAll(); return; }
  updateStatus.busy = true; updateStatus.error = null; pushAll();
  try {
    await updater.install((u, o) => net.fetch(u, o), info, __dirname);
    try { const t = new Date(); fs.utimesSync(path.join(__dirname, 'main.js'), t, t); } catch (_) {} // unpacked files keep old dates: marks this as an update restart (src/quietShow.js)
    saveStateNow();
    app.relaunch();
    app.exit(0);
  } catch (e) {
    updateStatus.busy = false; updateStatus.error = e.message; pushAll();
  }
}

function updateTray() {
  if (!tray) return;
  const dash = isDash();
  const two = BUILDS.length === 2;
  const items = [
    { label: '1 build (solo)', type: 'radio', checked: !two, click: () => setPlayerCount(1) },
    { label: '2 builds (couch co-op)', type: 'radio', checked: two, click: () => setPlayerCount(2) },
    { type: 'separator' },
    { label: 'Layout: dashboard (second monitor)', type: 'radio', checked: state.mode === 'dashboard', click: () => setMode('dashboard') },
    { label: 'Layout: shared table (second monitor)', type: 'radio', checked: state.mode === 'table', click: () => setMode('table') },
    { label: 'Layout: center rail (second monitor)', type: 'radio', checked: state.mode === 'rail', click: () => setMode('rail') },
    { label: 'Layout: strips over the game', type: 'radio', checked: !dash, click: () => setMode('strips') },
    { type: 'separator' }
  ];
  if (dash) {
    items.push({ label: 'Move dashboard to next monitor', click: moveDashNext });
  } else {
    items.push({ label: 'Toggle edit mode (' + state.hotkeys.interact + ')', click: () => setInteract(!interact) });
    items.push({ label: 'Reset strip positions', click: () => { delete state.bounds.p0; delete state.bounds.p1; saveState(); teardown(); buildLayout(); } });
  }
  items.push({ label: 'Build setup...', click: openSetup });
  items.push({ label: 'Show / hide (' + state.hotkeys.visible + ')', click: () => setVisible(!visible) });
  items.push({ label: 'Session recap', click: () => send(0, 'toast', { kind: 'recap' }) });
  const nVis = typeof visibleCount === 'function' ? visibleCount() : BUILDS.length;
  for (let k = 0; k < nVis; k++) if (BUILDS[k]) items.push({ label: 'Capture gear for ' + BUILDS[k].label + ' (' + BUILDS[k].className + ')', click: () => beginCapture(k, 'Gear capture on for ' + BUILDS[k].label + ': hover each item you wear, Ctrl+C, then Ctrl+V to save it') });
  items.push({ label: 'Refresh builds from Mobalytics now', click: () => refreshGuides(true) });
  if (updateStatus.available) items.push({ type: 'separator' }, { label: 'Install update ' + updateStatus.available.version + ' and restart', click: installUpdate });
  else items.push({ label: 'Check for updates (v' + updateStatus.current + ')', click: () => checkForUpdate(true) });
  items.push({ type: 'separator' }, { label: 'Quit', click: () => app.quit() });
  tray.setContextMenu(Menu.buildFromTemplate(items));
}

function moveDashNext() {
  if (!dashWin) return;
  const all = screen.getAllDisplays();
  const cur = screen.getDisplayMatching(dashWin.getBounds());
  const next = all[(all.findIndex((d) => d.id === cur.id) + 1) % all.length];
  dashWin.unmaximize();
  dashWin.setBounds(next.workArea);
  dashWin.maximize();
}

function makeTray() {
  if (HEADLESS) return;
  try {
    tray = new Tray(nativeImage.createFromPath(path.join(__dirname, 'assets', 'icon.png')));
    tray.setToolTip('PoE2 Build Overlay');
    updateTray();
  } catch (_) { /* tray is optional */ }
}

app.whenReady().then(() => {
  loadState();
  if (process.env.SNAP_MODE) state.mode = process.env.SNAP_MODE;
  if (process.env.SNAP_LOG) state.logPath = process.env.SNAP_LOG;
  if (process.env.SNAP_LOG && !process.env.SNAP_STEPS) { state.players[0].charName = process.env.SNAP_C1 || ''; if (state.players[1]) state.players[1].charName = process.env.SNAP_C2 || '';  }
  loadPageCache();
  moveToCharacters();
  rebuildBuilds();
  firstSetup = !BUILDS.length && !state.logResume;
  makeTray();
  buildLayout();
  registerHotkeys();
  startLog();
  if (!process.env.OVERLAY_SNAP) startKeyHook();
  if (process.env.OVERLAY_SNAP) devSnapshot(process.env.OVERLAY_SNAP);
  else {
    watchForUpdates();
    setTimeout(() => refreshGuides(false), 8000);
    if (state.filterAuto !== false) setTimeout(() => writeFilter(false), 4000);
    setTimeout(checkForUpdate, 10000);
    setInterval(checkForUpdate, 6 * 3600 * 1000);
    setInterval(() => refreshGuides(false), 6 * 3600 * 1000);
    setInterval(filterTick, 3600 * 1000);
  }
});

// ---------- builds from Mobalytics links ----------
let guideStatus = { fetchedAt: null, stages: 0, errors: [], busy: false };
const pagesPath = () => path.join(app.getPath('userData'), 'pages.json');
let PAGES = {}; // url -> { fetchedAt, page }

function loadPageCache() { try { PAGES = JSON.parse(fs.readFileSync(pagesPath(), 'utf8')); } catch (_) { PAGES = {}; } }
function savePageCache() { try { fs.writeFileSync(pagesPath(), JSON.stringify(PAGES)); } catch (_) {} }

// Profile builds (mobalytics.gg/poe-2/profile/...) fetch their stages after the page opens: open it hidden and keep that data.
async function renderBuildPage(url) {
  const w = new BrowserWindow({ show: false, width: 1200, height: 900, webPreferences: { preload: path.join(__dirname, 'src', 'capture-preload.js'), contextIsolation: false, sandbox: false, nodeIntegration: false } });
  try {
    w.webContents.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36');
    await w.loadURL(url);
    for (let k = 0; k < 40; k++) { await new Promise((r) => setTimeout(r, 500)); if (await w.webContents.executeJavaScript('(window.__caps || []).length')) break; }
    return await w.webContents.executeJavaScript('window.__caps || []');
  } finally { w.destroy(); }
}
async function fetchPage(url) {
  const page = await importer.importPage(url, (u, o) => net.fetch(u, o), renderBuildPage);
  PAGES[url] = { fetchedAt: new Date().toISOString(), page };
  savePageCache();
  return page;
}

// ---------- presets: hand-tuned guides bundled with the app ----------
const guideRefresh = require('./src/guideRefresh');
const PRESETS = {
  'cyclone-duelist': { file: './builds/p1-duelist', name: 'Cyclone / Charged Slash Duelist (Ronarray), tuned' },
  'la-deadeye': { file: './builds/p2-ranger', name: 'Lightning Arrow Deadeye (Fubgun), tuned, with optional Tame Beast' },
  'flamewall-legion': { file: './builds/presets/flamewall-legion', name: 'Flame Wall Legion Infernalist (minion, 1 button)' },
  'storm-legion': { file: './builds/presets/storm-legion', name: 'Storm Legion Infernalist (fire, lightning and cold hybrid, 1 button)' },
  'frost-legion': { file: './builds/presets/frost-legion', name: 'Frost Legion Infernalist (Flame Wall Legion tuned for a cold partner, 1 button)' },
  'sandblast-master-at-arms': { file: './builds/presets/sandblast-master-at-arms', name: 'Sandblast Master at Arms (Phylaris, Duelist endgame)' },
  'squire-knight': { file: './builds/presets/squire-knight', name: 'Whirling Assault Squire Knight (Ruetoo, Duelist)' },
  'walking-calamity-shaman': { file: './builds/presets/walking-calamity-shaman', name: 'Walking Calamity Shaman (Cptn Garbage, Maxroll, Druid)' },
  'vaal-guard-legion': { file: './builds/presets/vaal-guard-legion', name: 'Vaal Guard Legion Infernalist (Flame Wall, Vaal Guard spectres, 1 button)' },
  'bone-cage-infernalist': { file: './builds/presets/bone-cage-infernalist', name: 'Bone Cage Infernalist (MazBro, 1 button spell)' },
  'ice-shot-deadeye': { file: './builds/presets/ice-shot-deadeye', name: 'Ice Shot Deadeye (Fubgun 1.0 leveling + endgame)' }
};
const presetCachePath = () => path.join(app.getPath('userData'), 'preset-guides.json');
function presetGuides() { try { return JSON.parse(fs.readFileSync(presetCachePath(), 'utf8')); } catch (_) { return null; } }
function presetBuild(i, key) {
  const pr = PRESETS[key];
  if (!pr) return null;
  const b = JSON.parse(JSON.stringify(require(pr.file))); // a fresh copy, so both players can use the same preset
  const cache = presetGuides();
  if (cache && cache.guides) guideRefresh.applyGuides([b], cache.guides);
  b.label = 'P' + (i + 1);
  b.accent = ACCENTS[i];
  b.preset = key;
  b.classBase = (TREE_INDEX.classBase || {})[b.className] || [0, 0, 0];
  return engine.enrichBuild(b, BUILD_DATA);
}

function buildFor(i, setupPlayer) {
  if (setupPlayer && setupPlayer.preset) return presetBuild(i, setupPlayer.preset);
  const pages = (setupPlayer.urls || []).map((u) => PAGES[u] && PAGES[u].page).filter(Boolean);
  if (!pages.length) return null;
  const b = importer.buildFromPages(pages, { id: 'p' + (i + 1), label: 'P' + (i + 1), accent: ACCENTS[i], gemData: BUILD_DATA.gems, levelOverrides: setupPlayer.levels || {} });
  b.classBase = (TREE_INDEX.classBase || {})[b.className] || [0, 0, 0];
  return engine.enrichBuild(b, BUILD_DATA);
}

// ---------- loot filter (a plain .filter file in PoE2's filter folder) ----------
const filterGen = require('./src/filterGen');
const filterStatus = { at: null, path: null, error: null };
const CLASS_DEFENCE = { warrior: 'armour', titan: 'armour', smith: 'armour', mercenary: 'armour', duelist: 'armour', ranger: 'evasion', huntress: 'evasion', monk: 'evasion', sorceress: 'es', witch: 'es', druid: 'armour', templar: 'armour', shadow: 'evasion', marauder: 'armour' };
function guessDefence(b) {
  if (b.defence) return b.defence;
  const c = CLASS_DEFENCE[String(b.className || '').toLowerCase()];
  if (c) return c;
  const a = (b.phases[b.phases.length - 1] || {}).attrs || {};
  const top = ['str', 'dex', 'int'].sort((x, y) => (a[y] || 0) - (a[x] || 0))[0];
  return { str: 'armour', dex: 'evasion', int: 'es' }[top];
}
// The filter's name is the player's pick, "Hawk Filter" by default (Al, Dec 30). Cleaned so it is always a valid file name.
const FILTER_DEFAULT_NAME = 'Hawk Filter';
function cleanFilterName(n) {
  const c = String(n || '').replace(/[<>:"/\\|?*\x00-\x1f]/g, '').replace(/\.filter$/i, '').replace(/[. ]+$/, '').replace(/\s+/g, ' ').trim().slice(0, 40);
  return /^(con|prn|aux|nul|com\d|lpt\d)$/i.test(c) || !c ? FILTER_DEFAULT_NAME : c;
}
function filterName() { return cleanFilterName(state.filterName); }
function filterDir() { return HEADLESS ? process.env.OVERLAY_SNAP : path.join(app.getPath('documents'), 'My Games', 'Path of Exile 2'); } // test runs never touch the real filter
function filterPath(name) { return path.join(filterDir(), (name || filterName()) + '.filter'); }
// only files whose header says the overlay wrote them are ever overwritten or removed
function overlayMadeFilter(file) {
  try { const fd = fs.openSync(file, 'r'); const buf = Buffer.alloc(600); fs.readSync(fd, buf, 0, 600, 0); fs.closeSync(fd); return /# PoE2 (Build|Duo) Overlay - duo loot filter/.test(buf.toString('utf8')); } catch (_) { return false; }
}
// NeverSink's base filter: the newest of the bundled copy and the one downloaded from his GitHub.
// GGG sometimes renames items in a patch, and an old name makes the game reject the whole filter.
const NS_URL = 'https://raw.githubusercontent.com/NeverSinkDev/NeverSink-PoE2litefilter/main/' + encodeURIComponent("NeverSink's filter 2 - 0-SOFT.filter");
function nsVersion(t) { const m = String(t).match(/^# VERSION:\s*([\d.]+)([a-z]?)/m); return m ? m[1].split('.').map(Number).concat([m[2] ? m[2].charCodeAt(0) - 96 : 0]) : [0]; }
function newer(a, b) { const x = nsVersion(a), y = nsVersion(b); for (let k = 0; k < Math.max(x.length, y.length); k++) { if ((x[k] || 0) !== (y[k] || 0)) return (x[k] || 0) > (y[k] || 0); } return false; }
function nsCachePath() { return path.join(app.getPath('userData'), 'neversink-latest.filter'); }
function nsBaseText() {
  const bundled = fs.readFileSync(path.join(__dirname, 'data', 'neversink-soft.filter'), 'utf8');
  let cached = '';
  try { cached = fs.readFileSync(nsCachePath(), 'utf8'); } catch (_) {}
  return cached && newer(cached, bundled) ? cached : bundled;
}
let nsChecked = 0;
async function fetchNeverSink() {
  if (Date.now() - nsChecked < 6 * 3600 * 1000) return false;
  nsChecked = Date.now();
  try {
    const r = await net.fetch(NS_URL, { cache: 'no-store' });
    if (!r.ok) return false;
    const t = await r.text();
    if (!/^# VERSION:/m.test(t) || t.length < 50000) return false;
    if (!newer(t, nsBaseText())) return false;
    fs.writeFileSync(nsCachePath(), t);
    return true;
  } catch (_) { return false; }
}

// High value drops: a weekly market scan publishes this list to the repo's "market" branch.
// Offline, the last downloaded copy is used, then the one that came with the overlay.
const HV_URL = 'https://raw.githubusercontent.com/chaoticgoodkobold/poe2hawk/market/highvalue-1ex.json'; // 1 Exalted and up
function hvCachePath() { return path.join(app.getPath('userData'), 'highvalue-1ex.json'); } // new name, so the old 1 Divine cache never wins
function hvValid(d) { return !!d && !isNaN(Date.parse(d.updated)) && ['items', 'uniques', 'maybeUniques'].every((k) => Array.isArray(d[k])) && d.items.length > 0; }
function hvRead(file) { try { const d = JSON.parse(fs.readFileSync(file, 'utf8')); return hvValid(d) ? d : null; } catch (_) { return null; } }
function highValue() {
  const a = hvRead(hvCachePath()), b = hvRead(path.join(__dirname, 'data', 'highvalue-1ex.json'));
  return a && b ? (Date.parse(a.updated) >= Date.parse(b.updated) ? a : b) : a || b;
}
const RELOAD_CMD = '/reloaditemfilter'; // on PoE2DB's list of PoE2 chat commands
let hvChecked = 0;
async function fetchHighValue() {
  if (Date.now() - hvChecked < 6 * 3600 * 1000) return false;
  hvChecked = Date.now();
  try {
    const r = await net.fetch(HV_URL, { cache: 'no-store' });
    if (!r.ok) { hvChecked = 0; return false; } // not reached: the next hourly check tries again
    const d = await r.json();
    const cur = highValue();
    if (!hvValid(d) || (cur && Date.parse(d.updated) <= Date.parse(cur.updated))) return false;
    fs.writeFileSync(hvCachePath(), JSON.stringify(d));
    return true;
  } catch (_) { hvChecked = 0; return false; }
}

// Unique name -> base type, so the filter can mark the uniques each character's endgame build uses (Al, Dec 30)
const UNIQUE_BASES = (() => {
  const m = {};
  try { const w = {}; new Function('window', fs.readFileSync(path.join(__dirname, 'data', 'uniques.js'), 'utf8'))(w); for (const [n, u] of Object.entries(w.UNIQUES || {})) if (u && u.base) m[n] = u.base; } catch (_) {}
  try { for (const [n, b] of Object.entries(JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'unique-bases.json'), 'utf8')))) if (n[0] !== '_') m[n] = b; } catch (_) {}
  return m;
})();
const LEVELING_UNIQUES = new Set(['Agnar', 'Leer Cast']); // used only while levelling
function uniqueBasesOf(b) {
  const names = new Set((b.uniques || []).filter((n) => !LEVELING_UNIQUES.has(n)));
  (b.phases || []).filter((ph) => (ph.min || 0) >= 65 && ph.companion).forEach((ph) => Object.values(ph.companion).forEach((it) => { if (it && it.unique && !LEVELING_UNIQUES.has(it.name)) names.add(it.name); }));
  return [...new Set([...names].map((n) => UNIQUE_BASES[n]).filter(Boolean))];
}
// ---------- loot filter settings (each friend sets their own; Al, Dec 30) ----------
// Starts from the builds in the overlay's slots. Friends can change gear types, add characters (a ready-made
// build or just a class), pick colours, and choose 1 Divine or 1 Exalted for the green highlight.
const LF_WEAPONS = ['Bows', 'Quivers', 'Crossbows', 'Spears', 'Quarterstaves', 'One Hand Maces', 'Two Hand Maces', 'One Hand Swords', 'Two Hand Swords', 'Daggers', 'Sceptres', 'Wands', 'Staves', 'Talismans', 'Traps', 'Foci', 'Bucklers', 'Shields'];
const LF_OFFHAND = new Set(['Foci', 'Bucklers', 'Shields']);
const LF_DEFENCES = { armour: 'Armour', evasion: 'Evasion', es: 'Energy Shield', armour_evasion: 'Armour + Evasion', armour_es: 'Armour + Energy Shield', evasion_es: 'Evasion + Energy Shield' };
const LF_COLORS = { gold: [255, 196, 50], blue: [80, 150, 255], teal: [40, 220, 190], violet: [190, 120, 255], orange: [255, 140, 60], pink: [255, 110, 190], red: [235, 70, 70], white: [235, 235, 235] };
// Classes with no ready-made build: their usual defence and starting weapon
const LF_CLASSES = {
  warrior: { name: 'Warrior', defence: 'armour', weapons: ['Two Hand Maces', 'One Hand Maces', 'Shields'] },
  mercenary: { name: 'Mercenary', defence: 'armour_evasion', weapons: ['Crossbows'] },
  monk: { name: 'Monk', defence: 'evasion_es', weapons: ['Quarterstaves'] },
  huntress: { name: 'Huntress', defence: 'evasion', weapons: ['Spears', 'Bucklers'] },
  sorceress: { name: 'Sorceress', defence: 'es', weapons: ['Staves', 'Wands', 'Foci'] },
  ranger: { name: 'Ranger', defence: 'evasion', weapons: ['Bows', 'Quivers'] },
  witch: { name: 'Witch', defence: 'es', weapons: ['Wands', 'Sceptres', 'Foci'] },
  duelist: { name: 'Duelist', defence: 'armour_evasion', weapons: ['One Hand Swords', 'Two Hand Swords', 'Bucklers'] },
  druid: { name: 'Druid', defence: 'armour_es', weapons: ['Talismans'] }
};
const lfRoles = (list) => Object.fromEntries(list.filter((w) => LF_WEAPONS.includes(w)).map((w) => [w, LF_OFFHAND.has(w) ? 'offhand' : w === 'Quivers' ? 'quiver' : 'weapon']));
function lfState() {
  const s = state.lootFilter;
  return { cutoff: s && s.cutoff === 'exalted' ? 'exalted' : 'divine', rows: s && Array.isArray(s.rows) && s.rows.length ? s.rows : BUILDS.map((_, i) => ({ src: 'slot' + i })) };
}
function lfBase(src) {
  let m;
  const from = (b, label) => ({ label, className: b.className, ascendancy: b.ascendancy, title: b.title, accent: b.accent, defence: guessDefence(b), weaponClasses: b.weaponClasses || {}, uniqueBases: uniqueBasesOf(b) });
  if ((m = /^slot(\d)$/.exec(src))) { const b = BUILDS[+m[1]]; return b ? from(b, b.label) : null; }
  if ((m = /^preset:(.+)$/.exec(src)) && PRESETS[m[1]]) { try { const b = require(PRESETS[m[1]].file); return from(b, b.className); } catch (_) { return null; } }
  if ((m = /^class:(.+)$/.exec(src)) && LF_CLASSES[m[1]]) { const c = LF_CLASSES[m[1]]; return { label: c.name, className: c.name, title: 'any ' + c.name + ' build', accent: '#c9a0ff', defence: c.defence, weaponClasses: lfRoles(c.weapons) }; }
  return null;
}
function lfSourceName(src) {
  let m;
  if ((m = /^slot(\d)$/.exec(src))) { const b = BUILDS[+m[1]]; return b ? 'P' + (+m[1] + 1) + ': ' + (b.title || b.className) : 'P' + (+m[1] + 1) + ' (not set up)'; }
  if ((m = /^preset:(.+)$/.exec(src)) && PRESETS[m[1]]) return PRESETS[m[1]].name;
  if ((m = /^class:(.+)$/.exec(src)) && LF_CLASSES[m[1]]) return LF_CLASSES[m[1]].name + ' (any build)';
  return src;
}
function lfPlayers() {
  return lfState().rows.slice(0, 4).map((r) => {
    const p = lfBase(r.src); if (!p) return null;
    if (Array.isArray(r.weapons)) p.weaponClasses = lfRoles(r.weapons);
    if (r.defence && LF_DEFENCES[r.defence]) p.defence = r.defence;
    if (r.color && LF_COLORS[r.color]) p.rgb = LF_COLORS[r.color];
    return p;
  }).filter(Boolean);
}
// what the settings screen shows
function lfView() {
  const st = lfState();
  const rows = st.rows.slice(0, 4).map((r) => {
    const p = lfBase(r.src) || { weaponClasses: {}, defence: null, accent: '#c9a0ff' };
    const weapons = Array.isArray(r.weapons) ? r.weapons : Object.keys(p.weaponClasses).filter((w) => LF_WEAPONS.includes(w));
    return { src: r.src, name: lfSourceName(r.src), weapons, defence: r.defence || p.defence, color: r.color || null, auto: p.accent };
  });
  const sources = BUILDS.map((_, i) => ({ id: 'slot' + i, name: lfSourceName('slot' + i), group: 'Your builds' }))
    .concat(Object.entries(PRESETS).map(([k, pr]) => ({ id: 'preset:' + k, name: pr.name, group: 'Ready-made builds' })))
    .concat(Object.entries(LF_CLASSES).map(([k, c]) => ({ id: 'class:' + k, name: c.name + ' (any build)', group: 'Just a class' })));
  return { cutoff: st.cutoff, rows, custom: !!state.lootFilter, name: filterName(), isNew: !!filterStatus.isNew, sources, weapons: LF_WEAPONS, defences: LF_DEFENCES, colors: LF_COLORS };
}
function lfSave(lf) {
  if (!lf) { delete state.lootFilter; return; } // back to "follow my builds"
  const ok = (src) => /^slot[01]$/.test(src) || (/^preset:/.test(src) && PRESETS[src.slice(7)]) || (/^class:/.test(src) && LF_CLASSES[src.slice(6)]);
  const rows = (Array.isArray(lf.rows) ? lf.rows : []).filter((r) => r && ok(String(r.src))).slice(0, 4).map((r) => ({
    src: String(r.src),
    weapons: Array.isArray(r.weapons) ? r.weapons.filter((w) => LF_WEAPONS.includes(w)) : undefined,
    defence: LF_DEFENCES[r.defence] ? r.defence : undefined,
    color: LF_COLORS[r.color] ? r.color : undefined
  }));
  state.lootFilter = { cutoff: lf.cutoff === 'exalted' ? 'exalted' : 'divine', rows: rows.length ? rows : BUILDS.map((_, i) => ({ src: 'slot' + i })) };
}
// the high value list at the friend's cutoff: 1 Divine keeps only the list's 1 Divine part
function lfHighValue() {
  const hv = highValue();
  if (!hv || lfState().cutoff === 'exalted' || !hv.divine) return hv;
  return { updated: hv.updated, divine: hv.divine };
}

// Every hour while Auto is on: a new weekly list reaches the filter by itself. The downloads limit themselves to one check per 6 hours.
function filterTick() { if (state.filterAuto !== false) writeFilter(false); }
function writeFilter(manual) {
  if (manual) { nsChecked = 0; hvChecked = 0; }
  fetchHighValue().then((got) => { if (got) writeFilter(false); });
  fetchNeverSink().then((got) => { if (got) writeFilter(false); });
  try {
    if (!BUILDS.length) return;
    const dir = path.dirname(filterPath());
    if (!fs.existsSync(dir)) { filterStatus.error = 'PoE2 filter folder not found'; pushAll(); return; }
    const players = lfPlayers();
    if (!players.length) return;
    const text = filterGen.generate(nsBaseText(), players, lfHighValue());
    const strip = (t) => t.replace(/^# Generated:.*$/m, '');
    const file = filterPath(), name = filterName();
    if (fs.existsSync(file) && !overlayMadeFilter(file)) { filterStatus.error = 'A filter called "' + name + '" is already there and the overlay did not make it. Pick another name in Customize loot filter.'; pushAll(); return; }
    let old = '';
    try { old = fs.readFileSync(file, 'utf8'); } catch (_) {}
    filterStatus.path = file; filterStatus.name = name; filterStatus.error = null;
    if (strip(old) !== strip(text)) {
      fs.writeFileSync(file, text);
      filterStatus.at = new Date().toISOString();
      // the filter used to have another name (an older version, or a rename): remove that copy so it can't look current, if the overlay made it
      const prev = [].concat(state.filterWritten || [], 'PoE2 Build Overlay').filter((n) => n && n !== name);
      let moved = false;
      for (const n of [...new Set(prev)]) { const f = filterPath(n); if (fs.existsSync(f) && overlayMadeFilter(f)) { try { fs.unlinkSync(f); moved = true; } catch (_) {} } }
      const isNew = !old || state.filterWritten !== name;
      state.filterWritten = name; saveState();
      filterStatus.isNew = isNew;
      // the game only reads the filter again when told to. The overlay never types: it offers the chat command to copy.
      BUILDS.forEach((_, i) => send(i, 'toast', { kind: isNew ? '' : 'filter', text: isNew ? 'Loot filter saved as "' + name + '"' + (moved ? ' (it has a new name)' : '') + '. In game: Options > Game, pick "' + name + '" once.' : 'Loot filter updated. In game chat, type ' + RELOAD_CMD + '.' }));
    } else if (manual) {
      filterStatus.at = new Date().toISOString();
      BUILDS.forEach((_, i) => send(i, 'toast', { text: 'Loot filter already up to date' }));
    }
  } catch (e) { filterStatus.error = e.message; }
  pushAll();
}

let firstSetup = false; // no build was set up yet when the overlay started
// slotsSet: the slots were just filled and hold the right trees. Otherwise what the tracker knows is saved first.
function rebuildBuilds(slotsSet) {
  if (!slotsSet) syncProgress();
  const before = BUILDS.length, list = [];
  const n = state.setup.count === 1 ? 1 : 2;
  for (let i = 0; i < n; i++) {
    try { const b = buildFor(i, state.setup.players[i] || {}); if (!b) break; list.push(b); } catch (e) { guideStatus.errors = [e.message]; break; } // never show P2's build with P1's character
  }
  BUILDS.length = 0;
  list.forEach((b) => { b.defence = guessDefence(b); BUILDS.push(b); });
  // a slot whose build page only arrived now: its character's record has what the log added meanwhile
  if (!slotsSet && progressReady) for (let i = before; i < BUILDS.length; i++) { const id = slotId(i); if (id && state.chars[id]) fillSlot(i, slotOfId(id) < i ? null : id, slotKey(i), state.setup.players[i].levels); }
  tracker.setBuilds(BUILDS);
  if (progressReady) restoreTrees();
  rebuildQuests();
  const times = Object.values(PAGES).map((p) => p.fetchedAt).sort();
  guideStatus.fetchedAt = times[0] || null;
  guideStatus.stages = BUILDS.reduce((s, b) => s + b.phases.length, 0);
}

async function refreshGuides(force) {
  if (guideStatus.busy || !BUILDS.length) return;
  const urls = [...new Set(state.setup.players.flatMap((p) => p.urls || []))];
  const stale = urls.filter((u) => force || !PAGES[u] || Date.now() - Date.parse(PAGES[u].fetchedAt) > 20 * 3600 * 1000);
  // Presets refresh their Mobalytics data too, once a day.
  const usesPreset = state.setup.players.slice(0, state.setup.count === 1 ? 1 : 2).some((p) => p.preset);
  const pc = presetGuides();
  const presetStale = usesPreset && (force || !pc || Date.now() - Date.parse(pc.fetchedAt) > 20 * 3600 * 1000);
  if (!stale.length && !presetStale) return;
  if (presetStale) {
    try {
      const { guides } = await guideRefresh.fetchGuides((u, o) => net.fetch(u, o));
      if (guides && Object.keys(guides).length) fs.writeFileSync(presetCachePath(), JSON.stringify({ fetchedAt: new Date().toISOString(), guides }));
    } catch (_) {}
  }
  guideStatus.busy = true; pushAll();
  const errors = [];
  for (const u of stale) { try { await fetchPage(u); } catch (e) { errors.push(e.message); } }
  guideStatus.busy = false;
  rebuildBuilds();
  guideStatus.errors = errors;
  if (state.filterAuto !== false) writeFilter(false);
  if (force) BUILDS.forEach((_, i) => send(i, 'toast', { kind: 'guide', text: errors.length ? 'Some builds failed to refresh' : 'Builds refreshed' }));
  pushAll();
}

// ---------- setup window ----------
let setupWin = null;
// ---------- characters: everything saved belongs to one, by name (src/chars.js) ----------
// A slot (P1, P2) shows one character at a time. Which build it is on lives in state.setup.players, as before.
const slotOn = (i) => i < (state.setup && state.setup.count === 1 ? 1 : 2);
const isActive = (i) => slotOn(i) && i < BUILDS.length;
const keyOfSetup = (sp) => (sp && sp.preset ? 'preset:' + sp.preset : sp && (sp.urls || []).length ? 'urls:' + sp.urls.join('|') : '');
const slotKey = (i) => keyOfSetup((state.setup.players || [])[i]);
function setSlotKey(i, key, levels) {
  if (key.startsWith('preset:')) state.setup.players[i] = { urls: [], levels: {}, preset: key.slice(7) };
  else if (key.startsWith('urls:')) state.setup.players[i] = { urls: key.slice(5).split('|'), levels: Object.assign({}, levels || {}) };
}
const slotId = (i) => { const p = state.players[i] || {}; return p.charName ? chars.idOf(p.charName) : p.anon || ''; };
const knownChar = (name) => { const id = chars.idOf(name); return id && !id.startsWith('#') ? (state.chars || {})[id] || null : null; };
const slotOfName = (name) => state.players.findIndex((p, i) => isActive(i) && p.charName && chars.idOf(p.charName) === chars.idOf(name));
const slotOfId = (id) => state.players.findIndex((p, i) => isActive(i) && id && slotId(i) === id);
// Starting levels typed in Build setup stay with that build.
const levelsFor = (id, key) => { const b = id && state.chars[id] && (state.chars[id].builds || []).find((x) => x.key === key); return (b && b.levels) || {}; };
// Any saved build by its key. Null when it can't be built here (e.g. a link whose page isn't stored).
function buildFromKey(i, key, levels) {
  key = String(key || '');
  try {
    if (key.startsWith('preset:')) return presetBuild(i, key.slice(7));
    if (key.startsWith('urls:')) return buildFor(i, { urls: key.slice(5).split('|'), levels: levels || {} });
  } catch (_) {}
  return null;
}
// Save what a slot shows to its character. The hidden P2 slot of one-player mode is empty and never saves anything.
function keepSlot(i) {
  const p = state.players[i], key = slotKey(i), b = BUILDS[i];
  if (!state.chars || !p || !isActive(i) || !key || !b || !tracker.taken || !tracker.taken[i]) return;
  const live = { taken: [...tracker.taken[i]], asc: [...tracker.asc[i]] };
  if (!p.charName && !chars.hasContent(p, live.taken, live.asc) && !(p.level > 1)) { if (p.anon) { delete state.chars[p.anon]; delete p.anon; } return; }
  if (!p.charName && !p.anon) p.anon = '#' + Date.now() + '-' + i; // progress with no name yet
  const rec = chars.store(state.chars, slotId(i), p, live, key, { title: b.title, cls: b.className, asc: b.ascendancy }, Date.now());
  const lv = state.setup.players[i].levels || {}, rb = rec.builds.find((x) => x.key === key);
  if (Object.keys(lv).length) rb.levels = Object.assign({}, lv); else delete rb.levels;
}
// Give an unnamed slot its character's name. Its progress so far comes along.
function nameSlot(i, name, seen) {
  const p = state.players[i], anon = p.anon;
  p.charName = name; delete p.anon;
  if (anon && state.chars[anon]) { if (!state.chars[chars.idOf(name)]) state.chars[chars.idOf(name)] = state.chars[anon]; delete state.chars[anon]; }
  keepSlot(i);
  const rec = knownChar(name); if (rec && seen) rec.seen = Math.max(rec.seen || 0, seen);
}
// Put a character (or nobody: id null) in a slot. Everything the slot held is cleared first, so nothing carries over.
// Callers save the slots before (syncProgress) and rebuild the builds after (rebuildBuilds(true)).
function fillSlot(i, id, key, levels) {
  const rec = id ? state.chars[id] : null, p = state.players[i];
  chars.load(rec, key || 'guide:0', p); delete p.preset; delete p.customUrls; delete p.guide;
  if (id && id.startsWith('#')) p.anon = id;
  setSlotKey(i, key || '', levels || levelsFor(id, key));
  p.savedPassives = ((rec && rec.taken) || []).slice(); p.savedAsc = ((rec && rec.ascTaken) || []).slice();
  gemPick = null; if (capture && capture.i === i) capture = null;
}
// The saved trees back into the tracker, after it was rebuilt for a different set of builds.
function restoreTrees() {
  state.players.forEach((p, i) => {
    if (!tracker.taken[i]) return;
    tracker.taken[i] = new Set(Array.isArray(p.savedPassives) ? p.savedPassives : []);
    tracker.asc[i] = new Set(Array.isArray(p.savedAsc) ? p.savedAsc : []);
  });
}
function setAsc(i, name, on) {
  const p = state.players[i], n = String(name || '').slice(0, 80); if (!n || !tracker.asc || !tracker.asc[i]) return;
  if (p.ticks) delete p.ticks['a:' + n];
  if (on) tracker.asc[i].add(n); else tracker.asc[i].delete(n);
}
// For the log's passive points: who is in a slot, and which of the other characters a point could belong to.
const ascCache = new Map();
function ascNamesOf(rec) {
  if (!ascCache.has(rec.cur)) { const b = buildFromKey(0, rec.cur); if (!b) return new Set(); ascCache.set(rec.cur, new Set(b.phases.flatMap((ph) => (ph.ascendancy || []).map((n) => n.toLowerCase())))); }
  return ascCache.get(rec.cur);
}
function trackCtx() {
  const on = new Set(state.players.map((_, i) => (isActive(i) ? slotId(i) : '')));
  return {
    on: isActive,
    seen: (i) => { const r = state.chars[slotId(i)]; return (r && r.seen) || 0; },
    off: Object.entries(state.chars || {}).filter(([id, r]) => r && r.name && !on.has(id) && tracker.startIdx[r.cls] != null)
      .map(([, r]) => ({ start: tracker.startIdx[r.cls], taken: new Set(r.taken || []), seen: r.seen || 0, asc: () => ascNamesOf(r), rec: r }))
  };
}
function offSlotPoint(w, ev) {
  if (w.asc) w.rec.ascTaken = w.asc; else w.rec.taken = w.taken;
  if (!w.sure) w.rec.treeDrift = { at: Date.now(), name: ev.name }; // Next steps then asks to check the tree
  if (!ev.backfill) pushAll();
}
// Points only other characters have (for a rebuild from the log).
function othersTaken(i) {
  const mine = slotId(i), out = new Set();
  for (const [id, r] of Object.entries(state.chars || {})) if (id !== mine) for (const n of r.taken || []) out.add(n);
  return out;
}
// What the picker shows: every character, the one that levelled last first, each with its own builds.
function charsView(i) {
  const recs = Object.entries(state.chars || {}).filter(([, r]) => r && (r.builds || []).length);
  const seenMax = Math.max(0, ...recs.map(([, r]) => (r.name && r.seen) || 0));
  return recs.map(([id, r]) => {
    const sl = slotOfId(id);
    return { id, name: r.name || '', cls: r.cls || '', level: r.level || 1, passives: (r.taken || []).length, seen: r.seen || 0, at: r.at || 0, slot: sl < 0 ? null : 'P' + (sl + 1), here: sl === i, likely: !!r.name && !!r.seen && r.seen === seenMax,
      builds: r.builds.map((b) => ({ key: b.key, title: titleOfKey(b.key) || b.title || 'Saved build', cur: b.key === r.cur, at: b.at || 0 })).sort((a, b) => (b.cur ? 1 : 0) - (a.cur ? 1 : 0) || b.at - a.at) };
  }).sort((a, b) => (a.name ? 0 : 1) - (b.name ? 0 : 1) || b.seen - a.seen || b.at - a.at);
}
const savedLink = (key) => (state.savedBuilds || []).find((x) => 'urls:' + (x.urls || []).join('|') === key);
function titleOfKey(key) {
  key = String(key || '');
  if (key.startsWith('preset:')) return (PRESETS[key.slice(7)] || {}).name || null;
  const sv = savedLink(key); return sv ? sv.title + ' (link)' : null;
}
function classOfKey(key) {
  const b = buildFromKey(0, key); if (b) return b.className;
  const sv = savedLink(key); return sv ? String(sv.cls || '').split(' / ')[0] || null : null;
}
// Once, on the first start of this version: per-slot and per-build saves become one record per character.
// state.json is copied first, and the old per-build saves stay inside the file as they were.
function moveToCharacters() {
  if (state.chars && typeof state.chars === 'object') return;
  const had = rawState && ((Array.isArray(rawState.players) && rawState.players.length) || rawState.buildSnaps);
  state.chars = {};
  if (!had) return;
  try {
    const file = path.join(app.getPath('userData'), 'state.before-characters-' + stamp() + '.json');
    fs.copyFileSync(statePath(), file);
    if (!fs.readFileSync(file).equals(fs.readFileSync(statePath()))) throw new Error('backup differs');
    state.charMove = { at: Date.now(), backup: file };
  } catch (e) { noSave = true; state.charMove = { at: Date.now(), error: 'The old save could not be backed up, so nothing is saved this session: ' + e.message }; }
  try {
    const old = JSON.parse(JSON.stringify(rawState)); // each slot's build comes along under the name the move uses
    const sps = state.setup.players;
    old.players = [0, 1].map((i) => { const p = (Array.isArray(old.players) ? old.players : [])[i], k = keyOfSetup(sps[i]); const q = p && typeof p === 'object' ? p : {}; chars.setKey(q, k || 'guide:' + i); return q; });
    const m = chars.migrate(old, moveEnv());
    // progress that never got a name stays on the list, as "No name yet"
    m.setAside = m.setAside.filter((x, n) => {
      if (x.why !== 'no character name' || state.players.some((p, i) => slotOn(i) && !p.charName && slotKey(i) === x.from)) return true;
      const p = Object.assign(chars.blank(), x.save, { charName: '' });
      chars.store(m.chars, '#saved-' + n, p, { taken: x.save.taken, asc: x.save.asc }, x.from, { title: titleOfKey(x.from), cls: classOfKey(x.from) }, x.save.at || 0);
      return false;
    });
    for (const rec of Object.values(m.chars)) { rec.builds = rec.builds.filter((b) => !b.key.startsWith('guide:')); if (/^guide:/.test(rec.cur || '')) rec.cur = rec.builds.length ? rec.builds[0].key : null; }
    m.duo.forEach((d, i) => { // starting levels typed in Build setup
      if (/^guide:/.test(d.key)) d.key = '';
      const lv = (sps[i] || {}).levels, b = d.id && m.chars[d.id].builds.find((x) => x.key === d.key);
      if (b && lv && Object.keys(lv).length) b.levels = Object.assign({}, lv);
    });
    Object.assign(state, { chars: m.chars, setAside: m.setAside, duo: m.duo });
    state.charMove.report = m.report;
    state.players.forEach((p, i) => {
      const d = m.duo[i] || { id: '', key: '' };
      if (!slotOn(i) || (p.charName && !d.id)) fillSlot(i, null, d.key || slotKey(i), (sps[i] || {}).levels); // the hidden slot is empty from now on
      else if (d.id) fillSlot(i, d.id, d.key);
    });
  } catch (e) {
    // odd or half-filled save: open with each slot as it is; everything old is in the backup and in state.buildSnaps
    console.error('move to characters failed', e);
    state.chars = {}; delete state.duo; state.charMove.failed = String(e && e.message || e);
    state.players.forEach((p, i) => {
      for (const k of ['equipped', 'ticks', 'variants', 'gemsOwned']) if (!p[k] || typeof p[k] !== 'object') p[k] = {};
      p.charName = String(p.charName || ''); p.level = Math.max(1, Math.min(100, +p.level || 1));
      if (i > 0 && p.charName && state.players.slice(0, i).some((q) => chars.idOf(q.charName) === chars.idOf(p.charName))) fillSlot(i, null, slotKey(i));
    });
  }
}
function moveEnv() {
  const cls = new Map(), socks = new Map(), events = [], seen = new Map();
  try {
    const f = findLog(state.logPath);
    if (f) eachLogLine(f, (line) => {
      if (!line.includes('allocated passive skill id') && !line.includes(' is now level ')) return;
      const t = line.match(/^(\d{4})\/(\d{2})\/(\d{2}) (\d{2}):(\d{2}):(\d{2})/); if (!t) return;
      const ts = new Date(+t[1], +t[2] - 1, +t[3], +t[4], +t[5], +t[6]).getTime();
      let m = line.match(PASSIVE_RE);
      if (m) { const node = tracker.sid[m[2].trim()]; if (node != null) events.push({ ts, kind: m[1], node }); return; }
      m = line.match(LEVEL_RE); if (m) seen.set(chars.idOf(m[1]), { ts, level: +m[3], cls: m[2] });
    });
  } catch (_) {}
  return { classOf: (k) => { if (!k) return null; if (!cls.has(k)) cls.set(k, classOfKey(k)); return cls.get(k); }, titleOf: titleOfKey, starts: tracker.startIdx, adj: tracker.adj, events, seen, now: Date.now(),
    sockets: (k) => { if (!socks.has(k)) { const b = buildFromKey(0, k); socks.set(k, b ? new Set(b.phases.flatMap((ph) => (ph.gems || []).flatMap(([g, sups]) => (sups || []).map((x) => g + '|' + x)))) : null); } return socks.get(k); } };
}
function rememberLinks(b, urls) {
  const key = urls.join('|');
  state.savedBuilds = (state.savedBuilds || []).filter((x) => x.urls.join('|') !== key);
  state.savedBuilds.unshift({ title: b.title, cls: b.className + (b.ascendancy ? ' / ' + b.ascendancy : ''), urls, at: Date.now() });
  state.savedBuilds = state.savedBuilds.slice(0, 15);
}
const presetCls = (k) => { try { const b = require(PRESETS[k].file); return b.className + (b.ascendancy ? ' / ' + b.ascendancy : ''); } catch (_) { return ''; } };
function buildChoices(i) {
  const out = Object.entries(PRESETS).map(([k, p]) => ({ id: 'preset:' + k, label: p.name, cls: presetCls(k), group: 'Ready-made' }));
  (state.savedBuilds || []).forEach((x, k) => out.push({ id: 'saved:' + k, label: x.title + ' (' + x.cls + ') \u00b7 ' + linkSlug((x.urls || [])[0]), cls: x.cls, group: 'Your saved links' }));
  const key = slotKey(i), k = (state.savedBuilds || []).findIndex((x) => 'urls:' + x.urls.join('|') === key);
  for (const c of out) c.save = choiceSave(i, c.id);
  return { choices: out, current: key.startsWith('preset:') ? key : k >= 0 ? 'saved:' + k : '' };
}
const keyOfChoice = (id) => { if (!id.startsWith('saved:')) return id; const sv = (state.savedBuilds || [])[+id.slice(6)]; return sv ? 'urls:' + (sv.urls || []).join('|') : ''; };
// Change build: is this build already on the slot's character's own list?
function choiceSave(i, id) {
  const key = keyOfChoice(id), rec = (state.chars || {})[slotId(i)];
  const b = rec && (rec.builds || []).find((x) => x.key === key);
  return b ? { at: b.at || 0, now: slotKey(i) === key } : null;
}
const linkSlug = (u) => { try { return new URL(u).pathname.split('/').filter(Boolean).pop(); } catch (_) { return ''; } };

function afterBuildChange(i, msg) {
  rebuildBuilds(true);
  saveState(); updateTray(); pushAll();
  if (state.filterAuto !== false) writeFilter(false);
  send(i, 'toast', { text: msg });
  refreshGuides(false);
}
// One entry point for the dropdown: puts a build on this slot's character (and on that character's own list).
// A build for another class, or "new character", is someone else: the current character is put away first.
function pickBuild(i, id, fresh) {
  const key = keyOfChoice(String(id || '')); if (!key || !isActive(i)) return;
  const b = buildFromKey(i, key, levelsFor(slotId(i), key));
  if (b) return useBuild(i, key, b, fresh);
  if (key.startsWith('urls:')) return changeBuild(i, key.slice(5).split('|'), fresh);
  send(i, 'toast', { text: 'That build could not be loaded' });
}
function useBuild(i, key, b, fresh) {
  const p = state.players[i], pl = p.pendingLink, rec = state.chars[slotId(i)];
  const cls = (rec && rec.cls) || (BUILDS[i] && BUILDS[i].className);
  const other = fresh || (pl && chars.idOf(pl.name) !== chars.idOf(p.charName)) || cls !== b.className;
  const was = p.charName;
  syncProgress();
  delete state.askChar;
  if (other) {
    fillSlot(i, null, key);
    if (pl) { p.level = pl.level || 1; p.charName = pl.name; }
    afterBuildChange(i, 'Loaded ' + b.title + (pl ? ' for ' + pl.name + '.' : '. Level up once in game to link this character.') + (was ? ' ' + was + '\'s progress is saved.' : ''));
    if (pl) nameSlot(i, pl.name, Date.now());
    return;
  }
  fillSlot(i, slotId(i) || null, key);
  afterBuildChange(i, 'Loaded ' + b.title + (was ? ' for ' + was + '.' : '. Level up once in game to link your character.'));
}
// Tap a character (and one of its builds) in the picker.
async function pickChar(i, id, key) {
  const rec = state.chars[id]; if (!rec || !isActive(i)) return;
  const taken = () => { const at = slotOfId(id); return at >= 0 && at !== i ? at : -1; };
  if (taken() >= 0) { send(i, 'toast', { text: (rec.name || 'That character') + ' is already P' + (taken() + 1) }); return; }
  key = (rec.builds || []).some((b) => b.key === key) ? key : rec.cur;
  if (key && key.startsWith('urls:') && !buildFromKey(i, key)) { // its page isn't stored here any more
    send(i, 'toast', { text: 'Loading the build page...' });
    try { for (const u of key.slice(5).split('|')) if (!(PAGES[u] && PAGES[u].page)) await fetchPage(u); } catch (_) {}
    if (taken() >= 0 || !isActive(i) || !state.chars[id]) return; // things changed meanwhile
  }
  if (!buildFromKey(i, key, levelsFor(id, key))) { send(i, 'toast', { text: 'That build could not be loaded, so nothing was changed' }); return; }
  syncProgress();
  fillSlot(i, id, key);
  delete state.askChar;
  if (rec.name) seenThisSession.add(rec.name.toLowerCase());
  trackingLive = true;
  afterBuildChange(i, (rec.name || 'Unnamed character') + ', level ' + state.players[i].level + ': ' + (BUILDS[i] || {}).title);
}
// The game never logged the old name, so it was a typo: the character keeps everything under the new one.
function renameChar(oldId, name) {
  const rec = state.chars[oldId], id = chars.idOf(name); if (!rec || state.chars[id]) return false;
  rec.name = name; state.chars[id] = rec; delete state.chars[oldId]; return true;
}
const isTypo = (name) => !!name && !lastLevel.has(chars.idOf(name)) && !(knownChar(name) || {}).seen;
// A name typed in Setup. A character on the list: switch to it. Otherwise it names this slot, or corrects a typo.
function typedName(i, name) {
  const p = state.players[i], id = chars.idOf(name);
  if (!isActive(i)) return;
  if (id.startsWith('#') || id === chars.idOf(p.charName)) { if (id && !id.startsWith('#')) p.charName = name; saveState(); push(i); return; }
  if (id && state.chars[id]) { pickChar(i, id, null); return; }
  if (!p.charName) nameSlot(i, name, 0);
  else if (name && isTypo(p.charName)) { syncProgress(); renameChar(chars.idOf(p.charName), name); p.charName = name; }
  else { syncProgress(); fillSlot(i, null, slotKey(i), state.setup.players[i].levels); rebuildBuilds(true); if (name) nameSlot(i, name, 0); }
  saveState(); pushAll();
}
let changing = false;
async function changeBuild(i, urls, fresh) {
  if (changing) return;
  urls = [...new Set((urls || []).map((u) => String(u).trim()).filter((u) => /^https:\/\/(www\.)?mobalytics\.gg\/poe-2\/(profile\/[^/]+\/)?builds\//i.test(u)))].slice(0, 4);
  if (!urls.length) { send(i, 'toast', { text: 'Paste a mobalytics.gg/poe-2/builds/ link' }); return; }
  changing = true;
  const who = slotId(i);
  send(i, 'toast', { text: 'Loading the new build...' });
  try {
    for (const u of urls) if (!(PAGES[u] && PAGES[u].page)) await fetchPage(u);
    if (slotId(i) !== who || !isActive(i)) throw new Error('the character changed while it was loading, try again');
    const b = buildFor(i, { urls, levels: {} });
    if (!b) throw new Error('no build found on that page');
    rememberLinks(b, urls);
    useBuild(i, 'urls:' + urls.join('|'), b, fresh);
  } catch (e) {
    send(i, 'toast', { text: 'Could not load that build: ' + e.message });
  }
  changing = false;
}

// How many players are shown (the build list already matches the 1 or 2 player setting).
function visibleCount() { return Math.max(1, Math.min(BUILDS.length, state.setup && state.setup.count === 1 ? 1 : 2)); }

// Two players to one keeps P1 as it is, remembers the pair and empties P2. One to two brings that pair back by name.
// Nothing is ever copied from one slot to the other.
function setPlayerCount(n) {
  n = n === 1 ? 1 : 2;
  if (n === state.setup.count) { if (n === 2 && BUILDS.length < 2) openSetup(2); return; }
  syncProgress();
  if (n === 1) {
    state.duo = state.players.map((_, i) => ({ id: slotId(i), key: slotKey(i) }));
    state.setup.count = 1;
    if (charsView(0).length > 1) state.askChar = true;
    fillSlot(1, null, state.duo[1].key, state.setup.players[1].levels);
  } else {
    const now = { id: slotId(0), key: slotKey(0) }, duo = Array.isArray(state.duo) ? state.duo : [];
    // the build it was on, or another one on its list if that link's page is gone
    const find = (i, d) => {
      const rec = d && d.id && state.chars[d.id];
      const key = (rec ? [rec.cur].concat(rec.builds.map((x) => x.key)) : [d && d.key, slotKey(i)]).find((k) => k && buildFromKey(i, k, levelsFor(d && d.id, k)));
      return key ? { id: rec ? d.id : null, key } : null;
    };
    const one = find(0, duo[0]) || { id: now.id || null, key: now.key }, two = find(1, duo[1]) || find(1, { key: slotKey(1) });
    if (!two) { openSetup(2); return; } // P2 needs a build first
    if (two.id && two.id === one.id) two.id = null;
    delete state.askChar;
    state.setup.count = 2;
    [one, two].forEach((s, i) => fillSlot(i, s.id, s.key, s.id ? null : state.setup.players[i].levels));
  }
  switching = true;
  teardown();
  rebuildBuilds(true);
  switching = false;
  saveState();
  buildLayout();
  pushAll();
  if (state.filterAuto !== false) writeFilter(false);
}

let setupCount = 0; // Build setup opened to add a second player
function openSetup(count) {
  setupCount = count === 2 ? 2 : 0;
  if (setupWin && !setupWin.isDestroyed()) { setupWin.show(); setupWin.focus(); return; }
  setupWin = new BrowserWindow({
    width: 860, height: 760, title: 'Build setup', backgroundColor: '#121117', autoHideMenuBar: true,
    icon: path.join(__dirname, 'assets', 'icon.png'), webPreferences: webPrefs()
  });
  setupWin.setMenuBarVisibility(false);
  setupWin.loadFile(path.join(__dirname, 'renderer', 'setup.html'));
  setupWin.on('closed', () => { setupWin = null; if (!BUILDS.length && !switching) app.quit(); });
}

ipcMain.handle('setup:get', () => ({ setup: setupCount ? Object.assign({}, state.setup, { count: setupCount }) : state.setup, mode: state.mode,
  players: state.players.map((p, i) => ({ charName: isActive(i) || !Array.isArray(state.duo) ? p.charName : ((state.chars || {})[(state.duo[i] || {}).id] || {}).name || '' })) }));

ipcMain.handle('setup:preview', async (_e, { urls, levels, index }) => {
  const clean = (urls || []).map((u) => String(u).trim()).filter(Boolean);
  if (!clean.length) return { error: 'Paste at least one build link.' };
  try {
    for (const u of clean) if (!PAGES[u]) await fetchPage(u);
    const b = buildFor(index || 0, { urls: clean, levels: levels || {} });
    return { build: { className: b.className, ascendancy: b.ascendancy, title: b.title, style: b.style, vendor: b.vendor.length,
      phases: b.phases.map((p) => ({ key: p.key, name: p.name, min: p.min, max: p.max, guessed: p.guessed, gems: p.gems.length, tree: p.tree ? p.tree.main.length : 0 })) } };
  } catch (e) { return { error: e.message }; }
});

ipcMain.handle('setup:save', (_e, { setup, charNames, mode }) => {
  const count = setup.count === 1 ? 1 : 2;
  const want = [0, 1].map((k) => {
    const f = (setup.players || [])[k] || {}, urls = (f.urls || []).map((u) => String(u).trim()).filter(Boolean), prev = (state.setup.players || [])[k] || {};
    // keep a preset when no link was pasted
    const sp = urls.length ? { urls, levels: f.levels || {} } : { urls, levels: f.levels || {}, preset: prev.preset };
    return { sp, key: keyOfSetup(sp), levels: sp.levels };
  });
  const built = want.map((w, k) => (k < count ? buildFromKey(k, w.key, w.levels) : null));
  if (!built[0] || (count === 2 && !built[1])) return { error: (built[0] ? 'Player 2: ' : count === 2 ? 'Player 1: ' : '') + 'no build could be loaded from those links.' };
  syncProgress();
  const duo = Array.isArray(state.duo) ? state.duo : [];
  const used = new Set();
  want.forEach((w, k) => {
    // who was here: the slot's character, or the one put away when the overlay went to one player
    const oldId = isActive(k) || !duo[k] ? slotId(k) : duo[k].id || '', oldRec = state.chars[oldId];
    const oldName = (oldRec && oldRec.name) || (oldId && !oldId.startsWith('#') ? state.players[k].charName : '') || '';
    if (k >= count) { w.id = oldId || null; w.name = ''; return; }
    let name = String((charNames || [])[k] || '').trim().slice(0, 40); if (name.startsWith('#')) name = '';
    const id = chars.idOf(name), cls = built[k].className, sameCls = (r) => !r || !r.cls || r.cls === cls;
    if (id === chars.idOf(oldName)) { w.id = oldId || null; w.name = name; if (!sameCls(oldRec)) { w.id = null; w.name = ''; } } // the name box still shows the old character: another class is someone new
    else if (!name) { w.id = null; w.name = ''; }
    else if (state.chars[id]) { w.id = sameCls(state.chars[id]) ? id : null; w.name = w.id ? name : ''; }
    else if (!oldName) { w.id = sameCls(oldRec) ? oldId || null : null; w.name = name; }
    else if (sameCls(oldRec) && isTypo(oldName) && renameChar(oldId, name)) { w.id = id; w.name = name; }
    else { w.id = null; w.name = name; }
    const tag = w.name ? chars.idOf(w.name) : w.id;
    if (tag && used.has(tag)) { w.id = null; w.name = ''; } // one character can't be in both slots
    else if (tag) used.add(tag);
  });
  state.setup = { count, players: want.map((w) => w.sp) };
  if (['strips', 'dashboard', 'table', 'rail'].includes(mode)) state.mode = mode;
  want.forEach((w, k) => {
    if (k >= count) { fillSlot(k, null, w.key, w.levels); return; }
    fillSlot(k, w.id && state.chars[w.id] ? w.id : null, w.key, w.levels);
  });
  if (count === 1) state.duo = [{ id: want[0].id || '', key: want[0].key }, { id: want[1].id || '', key: want[1].key }]; else delete state.askChar;
  switching = true;
  teardown();
  rebuildBuilds(true);
  switching = false;
  want.forEach((w, k) => { if (k < count && w.name && isActive(k) && !state.players[k].charName) nameSlot(k, w.name, 0); });
  saveState();
  buildLayout();
  startLog();
  seedTrees();
  if (setupWin && !setupWin.isDestroyed()) setupWin.close();
  return { ok: true };
});
// A character that was just set up has no tree yet: take its points from the recent log, leaving out everyone else's.
function seedTrees() {
  let txt = null; let any = false;
  state.players.forEach((p, i) => {
    if (!isActive(i) || !p.charName || tracker.taken[i].size) return;
    try {
      if (txt == null) { const f = watcher.file, size = fs.statSync(f).size, len = Math.min(size, 4 * 1024 * 1024), b = Buffer.alloc(len), fd = fs.openSync(f, 'r'); try { fs.readSync(fd, b, 0, len, size - len); } finally { fs.closeSync(fd); } txt = b.toString('utf8'); }
      const others = othersTaken(i), set = new Set(), st = tracker.adj.get(tracker.starts[i]) || new Set();
      for (const line of txt.split(/\r?\n/)) {
        const m = line.match(PASSIVE_RE), node = m && tracker.sid[m[2].trim()]; if (node == null) continue;
        if (m[1] !== 'allocated') { set.delete(node); if (![...st].some((n) => set.has(n))) set.clear(); continue; }
        if (!others.has(node) && chars.connects(tracker.adj, tracker.starts[i], set, node)) set.add(node);
      }
      if (set.size) { tracker.taken[i] = set; any = true; }
    } catch (_) {}
  });
  if (any) { saveState(); pushAll(); }
}

// Auto-restart: when the app's own files change (an update was copied in), save and relaunch.
// Windows also reports a "change" when a file is only read and its last-access time moves (an antivirus scan when
// another program starts, or this app reading its own files). That restarted the overlay 3-4 times in a row (Al,
// Dec 31), so a restart now needs a real edit: the file's size or modified time differs from what it was at start.
function watchForUpdates() {
  const want = (rel) => rel && !/node_modules|\.git|state\.json/i.test(rel) && /\.(js|html|css|json)$/i.test(rel);
  const seen = new Map();
  const sig = (full) => { try { const st = fs.statSync(full); return st.size + ':' + Math.round(st.mtimeMs); } catch (_) { return 'gone'; } };
  const scan = (dir, rel) => {
    let list = []; try { list = fs.readdirSync(dir, { withFileTypes: true }); } catch (_) { return; }
    for (const e of list) {
      if (/^(node_modules|\.git)$/i.test(e.name)) continue;
      const r = rel ? rel + path.sep + e.name : e.name;
      if (e.isDirectory()) scan(path.join(dir, e.name), r); else if (want(r)) seen.set(r.toLowerCase(), sig(path.join(dir, e.name)));
    }
  };
  scan(__dirname, '');
  let timer = null;
  const onChange = (_ev, file) => {
    if (!want(file)) return;
    const key = String(file).toLowerCase(), now = sig(path.join(__dirname, file));
    if (seen.get(key) === now) return; // read, not edited
    seen.set(key, now);
    clearTimeout(timer);
    timer = setTimeout(() => {
      saveStateNow();
      app.relaunch();
      app.exit(0);
    }, 2000);
  };
  try { if (!HEADLESS) fs.watch(__dirname, { recursive: true }, onChange); } catch (_) { /* recursive watch unsupported: no auto-restart */ }
}

app.on('will-quit', () => { globalShortcut.unregisterAll(); watcher.stop(); });
app.on('window-all-closed', () => { if (!switching) app.quit(); });

// Dev only (OVERLAY_SNAP with SNAP_STEPS, a JSON file): act, add log lines, save the state or a picture, in order, then quit.
async function devSteps(outDir, steps) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  await wait(3500);
  for (const st of steps) {
    try {
      if (st.act) ipcMain.emit('action', {}, st.act);
      if (st.log) fs.appendFileSync(state.logPath, st.log.map((l) => l + '\r\n').join(''));
      if (st.js) for (const v of isDash() ? views : strips) await v.webContents.executeJavaScript(st.js);
      if (st.setup) st.got = await setupWin.webContents.executeJavaScript(st.setup);
      await wait(st.wait || 700);
      if (st.dump) { syncProgress(); fs.writeFileSync(path.join(outDir, st.dump + '.json'), JSON.stringify({ state, builds: BUILDS.map((b) => b.title), offer: state.players.map((p) => p.switchOffer || null), got: st.got }, null, 1)); }
      if (st.shot) for (const [i, v] of (isDash() ? views : strips).entries()) fs.writeFileSync(path.join(outDir, st.shot + '-p' + (i + 1) + '.png'), (await v.webContents.capturePage()).toPNG());
    } catch (e) { console.error('step failed', JSON.stringify(st), e); }
  }
  await wait(600);
  app.exit(0);
}
// Dev only: render with a sample item and save PNGs, then quit.
function devSnapshot(outDir) {
  if (process.env.SNAP_STEPS) return devSteps(outDir, JSON.parse(fs.readFileSync(process.env.SNAP_STEPS, 'utf8')));
  const sample = fs.readFileSync(process.env.SNAP_ITEM || path.join(__dirname, 'test', 'sample-item.txt'), 'utf8');
  if (!process.env.SNAP_LOG) {
    state.players[0].level = +(process.env.SNAP_L1 || 30);
    state.players[1].level = +(process.env.SNAP_L2 || 30);
    state.players[0].charName = 'BladeDad';
    state.players[1].charName = 'ZapKid';
    zone = process.env.SNAP_ZONE || 'The Grelwood';
  }
  setTimeout(() => {
    if (process.env.SNAP_TAB && isTable()) { tableUi.tab = process.env.SNAP_TAB; layoutViews(); }
    if (process.env.SNAP_WH && dashWin && !HEADLESS) { const [ww, hh] = process.env.SNAP_WH.split('x').map(Number); dashWin.unmaximize(); dashWin.setContentSize(ww, hh); layoutViews(); }
    if (process.env.SNAP_EDIT) setInteract(true); else pushAll();
    // The item goes straight in: the clipboard is shared with the player's own overlay and game.
    if (process.env.SNAP_PRESETS) process.env.SNAP_PRESETS.split(',').forEach((id, k) => { const pb = id && presetBuild(k, id); if (pb) BUILDS[k] = pb; });
    if (process.env.SNAP_WORN) for (const [k, list] of Object.entries(JSON.parse(fs.readFileSync(process.env.SNAP_WORN, 'utf8')))) state.players[+k].equipped = list.map((t) => engine.parseItem(t)).filter(Boolean).reduce((o, it) => { const s = engine.slotFor(it, BUILDS[+k]); if (s === 'ring') o.ring = (o.ring || []).concat(it); else if (s) o[s] = it; return o; }, {});
    pushAll();
    setTimeout(() => showCopied(engine.parseItem(sample)), 300);
    if (process.env.SNAP_GEM) setTimeout(() => { onGemCopied(process.env.SNAP_GEM); showCopied(engine.parseItem('Item Class: Support Gems\nRarity: Gem\n' + process.env.SNAP_GEM + '\n--------\nLevel: 1')); }, 1200);
  }, 1500);
  setTimeout(async () => {
    const tag = process.env.SNAP_TAG || '';
    if (process.env.SNAP_MIDJS && midView) { try { await midView.webContents.executeJavaScript(process.env.SNAP_MIDJS); } catch (_) {} }
    if (process.env.SNAP_JS) { for (const v of views) { try { await v.webContents.executeJavaScript(process.env.SNAP_JS); } catch (_) {} } await new Promise((r) => setTimeout(r, 400)); }
    if (isDash() && dashWin) {
      if (isTable() && midView) { const m = await midView.webContents.capturePage(); fs.writeFileSync(path.join(outDir, 'dash-mid' + tag + '.png'), m.toPNG()); if (barView) { const bb = await barView.webContents.capturePage(); fs.writeFileSync(path.join(outDir, 'dash-bar' + tag + '.png'), bb.toPNG()); } }
      const a = await views[0].webContents.capturePage();
      const b = views[1] ? await views[1].webContents.capturePage() : a;
      fs.writeFileSync(path.join(outDir, 'dash-p1' + tag + '.png'), a.toPNG());
      fs.writeFileSync(path.join(outDir, 'dash-p2' + tag + '.png'), b.toPNG());
    } else {
      for (let i = 0; i < strips.length; i++) {
        const img = await strips[i].webContents.capturePage();
        fs.writeFileSync(path.join(outDir, 'p' + (i + 1) + tag + '.png'), img.toPNG());
      }
    }
    app.exit(0);
  }, 4000);
}
