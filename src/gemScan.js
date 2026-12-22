'use strict';
// Finds gem names in OCR text from a screenshot of the skills window or a gem tooltip.
// OCR is fuzzy, so words may be off by a letter; tier numerals (I, II, III) must match exactly.

function norm(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9|]+/g, ' ').replace(/\s+/g, ' ').trim();
}
// OCR often reads "I" as l, 1 or |. A short token made only of those is a roman numeral.
function fixToken(t) {
  if (/^[il1|]{1,3}$/.test(t)) return 'i'.repeat(t.length);
  if (/^v[il1|]{0,3}$/.test(t)) return 'v' + 'i'.repeat(t.length - 1);
  return t;
}
const NUMERAL = /^(i|ii|iii|iv|v|vi|vii|viii|ix|x)$/;

function lev(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}

function tokenOk(want, got) {
  if (NUMERAL.test(want)) return want === got;
  if (want.length <= 3) return want === got;
  return lev(want, got) <= (want.length >= 7 ? 2 : 1);
}

// Returns the names (from the given list) that appear in the text.
function findGems(text, names) {
  const lines = String(text).split(/\r?\n/).map((l) => norm(l).split(' ').filter(Boolean).map(fixToken));
  const found = [];
  for (const name of names) {
    const want = norm(name).split(' ').filter(Boolean);
    if (!want.length) continue;
    const hit = lines.some((tok) => {
      for (let i = 0; i + want.length <= tok.length; i++) {
        let ok = true;
        for (let k = 0; k < want.length && ok; k++) ok = tokenOk(want[k], tok[i + k]);
        if (!ok) continue;
        // "Rage I" must not match "Rage II": a name without a numeral must not be followed by one either.
        const next = tok[i + want.length];
        if (next && NUMERAL.test(next) && !NUMERAL.test(want[want.length - 1])) continue;
        return true;
      }
      return false;
    });
    if (hit) found.push(name);
  }
  return found;
}

// Gem levels from a skills-window scan: a found gem name with "Lv 9", "Lvl 9" or "Level 9" on its line or the
// next two lines. OCR reads "l" as "i" or "1" at times ("Lvi 46"), so those are accepted too.
function findLevels(text, names) {
  const raw = String(text).split(/\r?\n/);
  const lines = raw.map((l) => norm(l).split(' ').filter(Boolean).map(fixToken));
  const LV = /\b(?:lv[li1i]?|level)\s*[.:]?\s*(\d{1,2})\b/i;
  const out = {};
  for (const name of names) {
    const want = norm(name).split(' ').filter(Boolean);
    for (let li = 0; li < lines.length && out[name] == null; li++) {
      const tok = lines[li];
      let at = -1;
      for (let i = 0; i + want.length <= tok.length && at < 0; i++) {
        let ok = true;
        for (let k = 0; k < want.length && ok; k++) ok = tokenOk(want[k], tok[i + k]);
        const next = tok[i + want.length];
        if (ok && !(next && NUMERAL.test(next) && !NUMERAL.test(want[want.length - 1]))) at = i;
      }
      if (at < 0) continue;
      for (const l of [raw[li], raw[li + 1], raw[li + 2]]) { const m = String(l || '').match(LV); if (m && +m[1] >= 1 && +m[1] <= 40) { out[name] = +m[1]; break; } }
    }
  }
  return out;
}

module.exports = { findGems, findLevels, norm, fixToken };
