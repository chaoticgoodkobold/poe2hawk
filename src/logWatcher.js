// Reads the game's own log file (Client.txt) for level-ups and zone changes.
// Read-only: it opens the file, reads new bytes, closes it. Nothing is written to the game.

'use strict';

const fs = require('fs');
const path = require('path');
const { EventEmitter } = require('events');
const { StringDecoder } = require('string_decoder');

const DEATH_RE = /\] : (\S+) has been slain\./;
const OPEN_RE = /\*\*\*\*\* LOG FILE OPENING \*\*\*\*\*/;
const TS_RE = /^(\d{4})\/(\d{2})\/(\d{2}) (\d{2}):(\d{2}):(\d{2})/;
const LEVEL_RE = /\] : (.+?) \(([^)]+)\) is now level (\d+)/;
// PoE1 style "You have entered X." and the PoE2 1.0 scene line "[SCENE] Set Source [X]".
const AREA_RE = /\] Generating level (\d+) area "([^"]+)"/;
const PASSIVE_RE = /Successfully (allocated|unallocated) passive skill id: ([^,]+), name: (.+?)\s*$/;
const ZONE_RE = /(?:\] : You have entered (.+?)\.?\s*$|\[SCENE\] Set Source \[(?!\(null\))(.+?)\])/;

const CANDIDATES = [
  'C:\\Program Files (x86)\\Steam\\steamapps\\common\\Path of Exile 2\\logs\\Client.txt',
  'C:\\Program Files\\Steam\\steamapps\\common\\Path of Exile 2\\logs\\Client.txt',
  'D:\\SteamLibrary\\steamapps\\common\\Path of Exile 2\\logs\\Client.txt',
  'E:\\SteamLibrary\\steamapps\\common\\Path of Exile 2\\logs\\Client.txt',
  'F:\\SteamLibrary\\steamapps\\common\\Path of Exile 2\\logs\\Client.txt',
  'C:\\Program Files (x86)\\Grinding Gear Games\\Path of Exile 2\\logs\\Client.txt',
  'C:\\Program Files\\Epic Games\\PathOfExile2\\logs\\Client.txt'
];

function findLog(preferred) {
  if (preferred && fs.existsSync(preferred)) return preferred;
  for (const c of CANDIDATES) if (fs.existsSync(c)) return c;
  return null;
}

class LogWatcher extends EventEmitter {
  constructor() {
    super();
    this.file = null;
    this.offset = 0;
    this.timer = null;
  }

  // resume: { offset, head } from the last run. If it is the same log file, everything written since then is
  // read too (however much that is), so nothing in between is missed; otherwise only the last 4 MB.
  start(preferredPath, resume) {
    this.stop();
    this.file = findLog(preferredPath);
    if (!this.file) { this.emit('status', { ok: false, path: preferredPath || null }); return; }
    this.emit('status', { ok: true, path: this.file });
    try {
      const size = fs.statSync(this.file).size;
      this.head = readHead(this.file);
      let from = Math.max(0, size - 4 * 1024 * 1024);
      if (resume && resume.full) from = 0;
      else if (resume && resume.head && resume.head === this.head && resume.offset <= size) from = Math.min(from, resume.offset);
      // Older lines are only read again for the zone, deaths and levels. Passive points in them were counted last time,
      // and counting them again gave one character's points to another: "fresh" marks what is really new.
      const same = !!(resume && resume.head && resume.head === this.head && resume.offset <= size);
      this.freshFrom = resume && resume.full ? 0 : same ? resume.offset : null;
      this.freshAfter = !same && resume && resume.ts ? resume.ts : 0;
      if (this.freshFrom != null && this.freshFrom > from) { this.fresh = false; this.readRange(from, this.freshFrom, true); this.fresh = true; this.readRange(this.freshFrom, size, true); }
      else { this.fresh = true; this.readRange(from, size, true); }
      this.fresh = true; this.freshAfter = 0;
      this.offset = size;
      this.emit('backfilled', { from, size });
    } catch (e) { this.emit('status', { ok: false, path: this.file, error: e.message }); return; }
    this.timer = setInterval(() => this.poll(), 1000);
  }

  stop() { if (this.timer) clearInterval(this.timer); this.timer = null; }

  poll() {
    try {
      const size = fs.statSync(this.file).size;
      if (size < this.offset) { this.offset = 0; this.head = readHead(this.file); } // log was rotated
      if (size > this.offset) { this.readRange(this.offset, size, false); this.offset = size; }
    } catch (_) { /* file busy or missing, try next tick */ }
  }

  // Reads in 8 MB pieces so even a very large log never needs one huge buffer.
  readRange(from, to, backfill) {
    if (to - from <= 0) return;
    const fd = fs.openSync(this.file, 'r');
    try {
      const CH = 8 * 1024 * 1024;
      let pos = from, carry = '';
      while (pos < to) {
        const len = Math.min(CH, to - pos);
        const buf = Buffer.alloc(len);
        fs.readSync(fd, buf, 0, len, pos);
        pos += len;
        const lines = (carry + buf.toString('utf8')).split(/\r?\n/);
        carry = pos < to ? lines.pop() : '';
        for (const line of lines) this.handle(line, backfill);
      }
      if (carry) this.handle(carry, backfill);
    } finally { fs.closeSync(fd); }
  }

  handle(line, backfill) {
    const t = line.match(TS_RE);
    const ts = t ? new Date(+t[1], +t[2] - 1, +t[3], +t[4], +t[5], +t[6]).getTime() : Date.now();
    if (OPEN_RE.test(line)) { this.emit('session', { ts, backfill }); return; }
    let m = line.match(DEATH_RE);
    if (m) { this.emit('death', { name: m[1], ts, backfill }); return; }
    m = line.match(PASSIVE_RE);
    if (m) { this.emit('passive', { kind: m[1], id: m[2].trim(), name: m[3], ts, backfill, fresh: this.fresh !== false && ts > (this.freshAfter || 0) }); return; }
    m = line.match(/\] : (\S+) has (joined|left) the area\.\s*$/);
    if (m) { this.emit('party', { name: m[1], ts, backfill }); return; }
    m = line.match(LEVEL_RE);
    if (m) { this.emit('level', { name: m[1], cls: m[2], level: +m[3], ts, backfill }); return; }
    m = line.match(AREA_RE);
    if (m) { this.emit('area', { level: +m[1], code: m[2], ts, backfill }); return; }
    m = line.match(ZONE_RE);
    if (m) this.emit('zone', { zone: m[1] || m[2], ts, backfill });
  }
}

function readHead(file) {
  try {
    const fd = fs.openSync(file, 'r');
    const b = Buffer.alloc(160);
    const n = fs.readSync(fd, b, 0, 160, 0);
    fs.closeSync(fd);
    return b.slice(0, n).toString('utf8');
  } catch (_) { return ''; }
}

// Every line of a log of any size, in 8 MB pieces.
function eachLogLine(file, fn) {
  const fd = fs.openSync(file, 'r');
  try {
    const size = fs.fstatSync(fd).size, buf = Buffer.alloc(8 * 1024 * 1024), dec = new StringDecoder('utf8');
    let pos = 0, carry = '';
    while (pos < size) {
      const n = fs.readSync(fd, buf, 0, Math.min(buf.length, size - pos), pos); if (!n) break;
      pos += n;
      const lines = (carry + dec.write(buf.subarray(0, n))).split(/\r?\n/);
      carry = lines.pop(); lines.forEach(fn);
    }
    if (carry) fn(carry);
  } finally { fs.closeSync(fd); }
}

module.exports = { LogWatcher, findLog, eachLogLine, LEVEL_RE, ZONE_RE, PASSIVE_RE, DEATH_RE };
