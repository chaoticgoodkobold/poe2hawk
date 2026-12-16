'use strict';
// Reads numbers from OCR text of one screenshot (one key press): the character panel,
// the passive tree's point counter and the quest list. Everything here is best effort:
// a value is only returned when the text clearly shows it.

const num = (s) => +String(s).replace(/[^\d-]/g, '');

// Character panel (C): "Fire Resistance 30%" style lines. Item tooltips put the number first
// ("+12% to Fire Resistance"), so we only accept a number after the label, on the same line.
function readCharSheet(text) {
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
  const okRes = Object.keys(res).length >= 2;      // one stray line is not a character sheet
  const okAttr = Object.keys(attrs).length >= 2;
  if (!okRes && !okAttr) return null;
  const out = {};
  if (okRes) out.res = res;
  if (okAttr) out.attrs = attrs;
  if (life) out.life = life;
  if (spirit != null) out.spirit = spirit;
  if (es) out.es = es;
  return out;
}

// Passive tree screen: unspent points, e.g. "3 Passive Skill Points Left" or "Passive Points: 3".
function readPassivePoints(text) {
  const t = String(text || '');
  let m = t.match(/(\d{1,3})\s+(?:passive\s+)?(?:skill\s+)?points?\s+(?:left|remaining|available|to spend)/i);
  if (!m) m = t.match(/passive (?:skill )?points?(?: left| remaining| available)?[^\d\n]{0,6}(\d{1,3})\b/i);
  if (!m) return null;
  const weapon = t.match(/(\d{1,3})\s+weapon set (?:passive )?(?:skill )?points?/i) || t.match(/weapon set (?:passive )?(?:skill )?points?[^\d\n]{0,6}(\d{1,3})\b/i);
  return { unspent: num(m[1]), weapon: weapon ? num(weapon[1]) : null };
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

module.exports = { readCharSheet, readPassivePoints, readQuests };
