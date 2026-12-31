// The four resist numbers on the character panel. Windows' text reader drops short numbers that stand far apart
// (a row of four can come back as one), so each number is cut out, its % sign and minus sign are dealt with here,
// and the digits are printed large behind the word "Points", which it reads reliably. Pure functions: no screen, no files.

'use strict';

const KEYS = ['fire', 'cold', 'lightning', 'chaos'];

// words: OCR boxes. Returns the box holding the numbers under the "Resistances" label, or null.
function area(words, width, height) {
  const lab = (words || []).find((w) => /^resistances?:?$/i.test(w.text));
  if (!lab) return null;
  const cx = lab.x + lab.w / 2;
  const x = Math.max(0, Math.round(cx - lab.w * 1.75)), x1 = Math.min(width, Math.round(cx + lab.w * 1.75));
  const y = Math.max(0, Math.round(lab.y + lab.h * 1.15)), y1 = Math.min(height, Math.round(lab.y + lab.h * 3.6));
  if (x1 - x < 40 || y1 - y < 8) return null;
  return { x, y, width: x1 - x, height: y1 - y, center: cx - x, step: lab.w * 0.86 };
}

// px: BGRA bytes of that box. Returns four cells { x0, x1, y0, y1, minus, parts } of digits only, or null when it isn't four numbers.
function cells(px, W, H, a) {
  const lum = new Float32Array(W * H);
  let top = 0;
  for (let i = 0; i < W * H; i++) { const v = Math.max(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]); lum[i] = v; if (v > top) top = v; }
  if (top < 90) return null;
  const cut = top * 0.55;
  const ink = (x, y) => lum[y * W + x] > cut;
  // The numbers are the first band of ink under the label; the round icons come after a gap.
  const rowInk = []; for (let y = 0; y < H; y++) { let n = 0; for (let x = 0; x < W; x++) if (ink(x, y)) n++; rowInk.push(n); }
  let bands = [], s = -1;
  for (let y = 0; y <= H; y++) { const on = y < H && rowInk[y] > 0; if (on && s < 0) s = y; if (!on && s >= 0) { bands.push([s, y - 1]); s = -1; } }
  bands = bands.filter(([p, q]) => q - p >= H * 0.12);
  if (!bands.length) return null;
  const [by0, by1] = bands[0], bh = by1 - by0 + 1;
  const out = [];
  for (let k = 0; k < 4; k++) {
    const mid = a.center + (k - 1.5) * a.step;
    const lo = Math.max(0, Math.round(mid - a.step / 2)), hi = Math.min(W - 1, Math.round(mid + a.step / 2));
    const cols = []; let c = -1;
    for (let x = lo; x <= hi + 1; x++) { let on = false; if (x <= hi) for (let y = by0; y <= by1 && !on; y++) on = ink(x, y); if (on && c < 0) c = x; if (!on && c >= 0) { cols.push([c, x - 1]); c = -1; } }
    const parts = cols.map(([x0, x1]) => { let y0 = by1, y1 = by0; for (let y = by0; y <= by1; y++) for (let x = x0; x <= x1; x++) if (ink(x, y)) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x0, x1, y0, y1, w: x1 - x0 + 1, h: y1 - y0 + 1 }; });
    // A minus sign is thin, so it can be fainter than the digits: look for a short level stroke at mid height, at a lower cut.
    let faint = false;
    if (parts.length) {
      const y0 = Math.round(by0 + bh * 0.3), y1 = Math.round(by0 + bh * 0.8), need = Math.max(3, bh * 0.14);
      for (let y = y0; y <= y1 && !faint; y++) for (let x = Math.max(lo, Math.round(parts[0].x0 - bh * 0.7)), run = 0; x < parts[0].x0 - 1; x++) { run = lum[y * W + x] > top * 0.3 ? run + 1 : 0; if (run >= need) { faint = true; break; } }
    }
    out.push({ parts, faint });
  }
  return { list: out, ink, by0, by1, bh };
}


// Splits a cell into its minus sign, digits and % sign. Returns { minus, x0, x1 } of the digits, or null.
function digits(cell, bh) {
  let p = cell.parts.filter((q) => q.w > 1 && (q.h > bh * 0.2 || q.w >= bh * 0.12));
  let minus = cell.faint;
  if (p.length && p[0].h < bh * 0.35 && p[0].w > p[0].h * 0.8) { minus = true; p = p.slice(1); }
  if (!p.length) return null;
  // the % sign is the last bit, about as wide as the row is high; it can come apart into two pieces
  const end = p[p.length - 1].x1;
  let k = p.length - 1;
  while (k > 0 && end - p[k].x0 + 1 < bh * 0.75) k--;
  let x1 = k > 0 ? p[k - 1].x1 : null;
  if (x1 == null) { const only = p[0]; if (end - only.x0 + 1 < bh * 1.3) return null; x1 = Math.round(end - bh * 1.02); } // digits touching the %
  if (x1 <= p[0].x0) return null;
  const own = p.filter((q) => q.x0 <= x1);
  return { minus, x0: p[0].x0, x1, y0: Math.min(...own.map((q) => q.y0)), y1: Math.max(...own.map((q) => q.y1)) };
}

// Each number is printed three times, as it stands on its line and twice grown to full height (some fonts have low digits); rows of the sheet are ROW px high.
const ROW = 170, SIZES = [100, 76, 110];
// words: OCR boxes of the printed sheet. Returns [fire, cold, lightning, chaos] digits as numbers, null unless two of the three prints agree.
function readSheet(words) {
  const rows = Array.from({ length: 4 * SIZES.length }, () => []);
  for (const w of words || []) { const r = Math.floor((w.y + w.h / 2) / ROW); if (rows[r]) rows[r].push(w); }
  const val = rows.map((r) => {
    const t = r.sort((a, b) => a.x - b.x).map((w) => w.text).join('').replace(/^p[o0]ints[:.]?/i, '').replace(/[Oo]/g, '0').replace(/[lI|]/g, '1').replace(/[Ss]/g, '5').replace(/B/g, '8');
    return /^\d{1,3}$/.test(t) && +t <= 200 ? +t : null;
  });
  return [0, 1, 2, 3].map((k) => { const v = SIZES.map((_, n) => val[n * 4 + k]).filter((x) => x != null); const hit = v.find((x, i) => v.indexOf(x) !== i); return hit == null ? null : hit; });
}

module.exports = { KEYS, ROW, SIZES, area, cells, digits, readSheet };
