// Reads the game's own log file (Client.txt) for level-ups and zone changes.
// Read-only: it opens the file, reads new bytes, closes it. Nothing is written to the game.

'use strict';

const fs = require('fs');
const path = require('path');
const { EventEmitter } = require('events');

const DEATH_RE = /\] : (\S+) has been slain\./;
const OPEN_RE = /\*\*\*\*\* LOG FILE OPENING \*\*\*\*\*/;
const TS_RE = /^(\d{4})\/(\d{2})\/(\d{2}) (\d{2}):(\d{2}):(\d{2})/;
const LEVEL_RE = /\] : (.+?) \(([^)]+)\) is now level (\d+)/;
// PoE1 style "You have entered X." and the PoE2 1.0 scene line "[SCENE] Set Source [X]".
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

  start(preferredPath) {
    this.stop();
    this.file = findLog(preferredPath);
    if (!this.file) { this.emit('status', { ok: false, path: preferredPath || null }); return; }
    this.emit('status', { ok: true, path: this.file });
    try {
      const size = fs.statSync(this.file).size;
      // Backfill: scan the last 4 MB so current levels show up right away.
      const from = Math.max(0, size - 4 * 1024 * 1024);
      this.readRange(from, size, true);
      this.offset = size;
    } catch (e) { this.emit('status', { ok: false, path: this.file, error: e.message }); return; }
    this.timer = setInterval(() => this.poll(), 1000);
  }

  stop() { if (this.timer) clearInterval(this.timer); this.timer = null; }

  poll() {
    try {
      const size = fs.statSync(this.file).size;
      if (size < this.offset) this.offset = 0; // log was rotated
      if (size > this.offset) { this.readRange(this.offset, size, false); this.offset = size; }
    } catch (_) { /* file busy or missing, try next tick */ }
  }

  readRange(from, to, backfill) {
    const len = to - from;
    if (len <= 0) return;
    const fd = fs.openSync(this.file, 'r');
    try {
      const buf = Buffer.alloc(len);
      fs.readSync(fd, buf, 0, len, from);
      const lines = buf.toString('utf8').split(/\r?\n/);
      for (const line of lines) this.handle(line, backfill);
    } finally { fs.closeSync(fd); }
  }

  handle(line, backfill) {
    const t = line.match(TS_RE);
    const ts = t ? new Date(+t[1], +t[2] - 1, +t[3], +t[4], +t[5], +t[6]).getTime() : Date.now();
    if (OPEN_RE.test(line)) { this.emit('session', { ts, backfill }); return; }
    let m = line.match(DEATH_RE);
    if (m) { this.emit('death', { name: m[1], ts, backfill }); return; }
    m = line.match(PASSIVE_RE);
    if (m) { this.emit('passive', { kind: m[1], id: m[2].trim(), name: m[3], backfill }); return; }
    m = line.match(LEVEL_RE);
    if (m) { this.emit('level', { name: m[1], cls: m[2], level: +m[3], ts, backfill }); return; }
    m = line.match(ZONE_RE);
    if (m) this.emit('zone', { zone: m[1] || m[2], ts, backfill });
  }
}

module.exports = { LogWatcher, findLog, LEVEL_RE, ZONE_RE, PASSIVE_RE, DEATH_RE };
