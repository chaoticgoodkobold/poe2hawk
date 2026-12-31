// An update restart must never take the keyboard from the game (Al, Dec 31: "so it doesn't tab me out").
// Showing a window the normal way, or maximizing it, makes it the active one. After an update the dashboard comes back
// filling the same screen without being activated, and only becomes truly maximized once Al clicks it.
const fs = require('fs'); const path = require('path');

// True when one of the app's own files changed in the last 30 seconds: this start is the restart after an update.
// (Read from the files, not a flag, so it also works for the restart done by an older version.)
function isUpdateRestart(dir, now = Date.now(), within = 30000) {
  for (const d of ['.', 'renderer', 'data', 'src', 'builds']) {
    let list = []; try { list = fs.readdirSync(path.join(dir, d)); } catch (_) { continue; }
    for (const f of list) {
      if (!/\.(js|html|css|json)$/i.test(f) || /^state\.json$/i.test(f)) continue;
      try { const age = now - fs.statSync(path.join(dir, d, f)).mtimeMs; if (age > -5000 && age < within) return true; } catch (_) {}
    }
  }
  return false;
}

// Shows win; quiet = without making it active. Returns { pendingMax() } so the saved state still says "maximized" meanwhile.
function showDash(win, { max, quiet, area }) {
  if (!quiet) { if (max) win.maximize(); win.show(); return { pendingMax: () => false }; }
  let pending = !!max;
  if (max && area) win.setBounds(area);
  win.showInactive();
  if (max) win.once('focus', () => { pending = false; if (!win.isDestroyed()) win.maximize(); });
  return { pendingMax: () => pending };
}
module.exports = { isUpdateRestart, showDash };
