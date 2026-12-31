'use strict';
// Reads numbers from OCR text of one screenshot (one key press): the character panel,
// the passive tree's point counter and the quest list. Everything here is best effort:
// a value is only returned when the text clearly shows it.

const num = (s) => +String(s).replace(/[^\d-]/g, '');

// Character panel (C): "Fire Resistance 30%" style lines. Item tooltips put the number first
// ("+12% to Fire Resistance"), so we only accept a number after the label, on the same line.
// OCR word boxes from ocr.ps1 -Boxes: "x,y,w,h<TAB>line<TAB>text" per word.
function parseBoxes(out) {
  return String(out || '').split(/\r?\n/).map((row) => {
    const m = row.match(/^(-?\d+),(-?\d+),(\d+),(\d+)\t(\d+)\t(.*)$/);
    return m ? { x: +m[1], y: +m[2], w: +m[3], h: +m[4], line: +m[5], text: m[6].trim() } : null;
  }).filter(Boolean);
}
// The zoomed resist strip reads like "39% 16% 4% 19%": fire, cold, lightning, chaos from left to right.
function readResistWords(words) {
  const toks = [];
  const sorted = words.slice().sort((a, b) => a.x - b.x);
  for (let k = 0; k < sorted.length; k++) {
    let t = sorted[k].text.replace(/[Oo]/g, '0').replace(/[lI|]/g, '1').replace(/\s/g, '');
    if (/^-?\d{1,3}$/.test(t) && sorted[k + 1] && /^%$/.test(sorted[k + 1].text)) { t += '%'; k++; }
    const m = t.match(/^(-?\d{1,3})%$/) || t.match(/^(-?\d{1,2})9[56]$/); // "%" sometimes reads as 96
    if (m) toks.push(+m[1]);
  }
  if (toks.length < 3) return null;
  const keys = ['fire', 'cold', 'lightning', 'chaos'];
  const res = {};
  toks.slice(0, 4).forEach((v, i) => { res[keys[i]] = v; });
  return res;
}

// Controller panel: LIFE, ENERGY SHIELD, MANA and SPIRIT stand in a row, each number under its label. The reader returns the
// words in no fixed order and drops short numbers, so a number counts only when it stands right under its label.
const PANEL = { life: 'LIFE', es: 'SHIELD', mana: 'MANA', spirit: 'SPIRIT' };
function panelLabel(words, key) { return (words || []).find((w) => w.text === PANEL[key]) || null; }
function readPanelCells(words) {
  const out = {}; let labels = 0;
  for (const key of Object.keys(PANEL)) {
    const l = panelLabel(words, key); if (!l) continue;
    labels++;
    const cx = l.x + l.w / 2;
    const n = words.find((w) => /^\d{1,5}$/.test(w.text.replace(/[,.]/g, '')) && Math.abs(w.x + w.w / 2 - cx) < l.w * (key === 'es' ? 1.2 : 0.7) && w.y > l.y + l.h * 0.7 && w.y < l.y + l.h * 3);
    if (n) out[key] = +n.text.replace(/[,.]/g, '');
  }
  return labels >= 2 ? out : null;
}
// Drops a Spirit that can't be right: far past what gear can give, or the same as life, mana or energy shield (a number taken from the wrong place).
function saneSheet(sh) {
  if (!sh || sh.spirit == null) return sh;
  if (sh.spirit <= 1000 && !(sh.spirit > 0 && [sh.life, sh.mana, sh.es].includes(sh.spirit))) return sh;
  const c = Object.assign({}, sh); delete c.spirit; return c;
}

// The attribute circles: each number stands above its own label (120 over DEX).
function readAttrCells(words) {
  const out = {};
  for (const [lab, key] of [['STR', 'str'], ['DEX', 'dex'], ['INT', 'int']]) {
    const l = (words || []).find((w) => w.text.toUpperCase() === lab); if (!l) continue;
    const n = words.find((w) => /^\d{1,4}$/.test(w.text) && Math.abs(w.x + w.w / 2 - l.x - l.w / 2) < l.w * 0.6 && w.y < l.y && l.y - w.y < l.h * 3);
    if (n) out[key] = +n.text;
  }
  return out;
}
// Each number needs the same value in two reads. All three or none: a missing one would count as zero.
function agreeAttrs(reads) {
  const out = {};
  for (const k of ['str', 'dex', 'int']) {
    const v = reads.map((r) => r && r[k]).filter((x) => x != null), hit = v.find((x, i) => v.indexOf(x) !== i);
    if (hit == null) return null;
    out[k] = hit;
  }
  return out;
}

function readCharSheet(text, resistStrip, cells, panelAttrs) {
  const t = String(text || '');
  const res = {};
  for (const k of ['Fire', 'Cold', 'Lightning', 'Chaos']) {
    const m = t.match(new RegExp('(?:^|\\n)[^\\n\\d+]{0,12}' + k + ' Resistance[^\\d\\n-]{0,14}(-?\\d{1,3})\\s*%', 'i'));
    if (m) res[k.toLowerCase()] = num(m[1]);
  }
  const attrs = {};
  for (const [k, key] of [['Strength', 'str'], ['Dexterity', 'dex'], ['Intelligence', 'int']]) {
    const m = t.match(new RegExp('(?:^|\\n)[^\\n\\d+]{0,6}' + k + '[^\\d\\n]{0,8}(\\d{1,4})\\b', 'i'));
    if (m) attrs[key] = num(m[1]);
  }
  const one = (re) => { const m = t.match(re); return m ? num(m[1]) : null; };
  const life = one(/(?:^|\n)[^\n\d+]{0,10}(?:Maximum )?Life[^\d\n]{0,8}(\d{2,5})\b/i);
  const spirit = one(/(?:^|\n)[^\n\d+]{0,10}(?:Maximum )?Spirit[^\d\n]{0,8}(\d{1,4})\b/i);
  const es = one(/(?:^|\n)[^\n\d+]{0,10}(?:Maximum )?Energy Shield[^\d\n]{0,8}(\d{1,5})\b/i);
  // Controller layout of the panel: big labels on their own line with the number next to them.
  const lines = t.split(/\r?\n/).map((l) => l.trim());
  const isNum = (l) => /^-?\d{1,5}$/.test(l || '');
  const after = (label) => { const i = lines.findIndex((l) => l.toUpperCase() === label); return i >= 0 && isNum(lines[i + 1]) ? +lines[i + 1] : null; };
  if (panelAttrs) Object.assign(attrs, panelAttrs);
  if (resistStrip) Object.assign(res, resistStrip);
  const okRes = Object.keys(res).length >= 2;      // one stray line is not a character sheet
  const okAttr = Object.keys(attrs).length >= 2;
  const out = {};
  if (okRes) out.res = res;
  if (okAttr) out.attrs = attrs;
  const C = cells || {};
  const lifeC = C.life || after('LIFE'), spiritC = C.spirit, esC = C.es, manaC = C.mana; // never by reading order: that once saved life as Spirit
  if (lifeC || life) out.life = lifeC || life;
  if (spiritC != null) out.spirit = spiritC;
  if (esC != null) out.es = esC;
  if (manaC != null) out.mana = manaC;
  if (!okRes && !okAttr && !lifeC) return null;
  if (spirit != null && out.spirit == null) out.spirit = spirit;
  if (es && out.es == null) out.es = es;
  return saneSheet(out);
}

// Passive tree screen: unspent points, e.g. "3 Passive Skill Points Left" or "Passive Points: 3".
function readPassivePoints(text) {
  const t = String(text || '');
  let m = t.match(/(\d{1,3})\s+(?:passive\s+)?(?:skill\s+)?points?\s+(?:left|remaining|available|to spend)/i);
  if (!m) m = t.match(/passive (?:skill )?points?(?: left| remaining| available)?[^\d\n]{0,6}(\d{1,3})\b/i);
  // 1.0 tree header: "+ SKILL POINTS: 4" (and "WEAPON SET: 8 (8)" twice, then "ASCENDANCY POINTS: 0")
  if (!m) m = t.match(/(?:^|\n)[^\n\d]{0,4}skill points:?[ \t]*(\d{1,3})\b/i);
  if (!m) return null;
  const weapon = t.match(/(\d{1,3})\s+weapon set (?:passive )?(?:skill )?points?/i) || t.match(/weapon set (?:passive )?(?:skill )?points?[^\d\n]{0,6}(\d{1,3})\b/i);
  const sets = [...t.matchAll(/weapon set:?[ \t]*(\d{1,2})\s*\((\d{1,2})\)/gi)].map((x) => ({ free: +x[1], total: +x[2] }));
  return { unspent: num(m[1]), weapon: weapon ? num(weapon[1]) : (sets.length ? sets.reduce((s, x) => s + x.free, 0) : null), sets: sets.length ? sets : null };
}

// Quest list: a quest counts as done when its name or area sits on a line that also says complete/finished.
function readQuests(text, quests) {
  const lines = String(text || '').split(/\r?\n/).map((l) => l.toLowerCase());
  const done = [];
  for (const q of quests) {
    const name = String(q.name || '').toLowerCase(), area = String(q.area || '').toLowerCase();
    const hit = lines.some((l, idx) => {
      if (!(name && l.includes(name)) && !(area && l.includes(area))) return false;
      const near = l + ' ' + (lines[idx + 1] || '');
      return /\b(complete|completed|finished|done)\b/.test(near);
    });
    if (hit) done.push(q.key);
  }
  return done;
}

// Inventory and passive tree screens show the character's name with "Lvl 42" (OCR may read "Lvi 46") under or after it.
function readCharName(text) {
  const lines = String(text || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 25);
  const LV = /^lv[li1i]?\.?\s*(\d{1,3})$/i;
  const NAME = /^[A-Za-z][A-Za-z0-9_]{2,23}$/;
  const SKIP = /^(inventory|passives|stash|character|skills|equipment|lb|rb)$/i;
  for (let k = 0; k < lines.length; k++) {
    let m = lines[k].match(/^([A-Za-z][A-Za-z0-9_]{2,23})\s+lv[li1i]?\.?\s*(\d{1,3})$/i);
    if (m && !SKIP.test(m[1])) return { name: m[1], level: +m[2] };
    if (NAME.test(lines[k]) && !SKIP.test(lines[k]) && lines[k + 1] && LV.test(lines[k + 1])) return { name: lines[k], level: +lines[k + 1].match(LV)[1] };
  }
  return null;
}

module.exports = { readAttrCells, agreeAttrs, panelLabel, readPanelCells, saneSheet, readCharName, parseBoxes, readResistWords, readCharSheet, readPassivePoints, readQuests };
