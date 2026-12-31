// Follows "Successfully allocated / unallocated passive skill" lines from the game log.
// The log doesn't say which couch co-op player allocated a node, so each node is assigned
// to the player whose current tree (or class start) it connects to. Ties go to the player
// whose guide uses the node.

'use strict';

const fs = require('fs');
const path = require('path');
const { ownerOf, connects } = require('./chars');

class PassiveTracker {
  constructor(builds) {
    const idx = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'tree-index.json'), 'utf8'));
    this.sid = idx.sid;
    this.adj = new Map();
    for (const [a, b] of idx.adj) {
      if (!this.adj.has(a)) this.adj.set(a, new Set());
      if (!this.adj.has(b)) this.adj.set(b, new Set());
      this.adj.get(a).add(b); this.adj.get(b).add(a);
    }
    this.startIdx = idx.starts;
    this.setBuilds(builds);
    this.reset();
  }

  // Called again after the guides are refreshed.
  setBuilds(builds) {
    this.builds = builds;
    this.starts = builds.map((b) => this.startIdx[b.className]);
    if (!this.taken || this.taken.length !== builds.length) this.reset();
    this.guide = builds.map((b) => {
      const s = new Set();
      for (const ph of b.phases) if (ph.tree) ph.tree.main.forEach((n) => s.add(n));
      return s;
    });
    this.ascNames = builds.map((b) => new Set(b.phases.flatMap((p) => p.ascendancy.map((n) => n.toLowerCase()))));
  }

  reset() {
    this.taken = this.builds.map(() => new Set());
    this.asc = this.builds.map(() => new Set());
  }

  connects(i, node) {
    const nb = this.adj.get(node);
    if (!nb) return false;
    if (nb.has(this.starts[i])) return true;
    for (const n of nb) if (this.taken[i].has(n)) return true;
    return false;
  }

  // Returns the player index the change applied to, or -1. ctx.on(i): is this slot showing someone now.
  // ctx.off: characters that aren't in a slot ({ start, taken:Set, seen, rec }), ctx.seen(i): when the slot's character last levelled.
  // A point that is an off-slot character's goes to their save, never to whoever happens to be on screen.
  apply(kind, stringId, name, ctx) {
    const c = ctx || {};
    this.wentTo = null;
    const slots = this.builds.map((_, i) => i).filter((i) => !c.on || c.on(i));
    const node = this.sid[stringId];
    if (node == null) {
      // Not a main-tree node: ascendancy points are matched by name.
      const nm = String(name || '').toLowerCase();
      const i = slots.find((k) => this.ascNames[k].has(nm));
      if (i == null) { // one of your other characters, when only one of them is on a build with that point
        const o = (c.off || []).filter((x) => x.asc && x.asc().has(nm));
        if (o.length === 1) { const s = new Set(o[0].rec.ascTaken || []); if (kind === 'allocated') s.add(name); else s.delete(name); this.wentTo = { rec: o[0].rec, asc: [...s], sure: true }; }
        return -1;
      }
      if (kind === 'allocated') this.asc[i].add(name); else this.asc[i].delete(name);
      return i;
    }
    const who = slots.map((i) => ({ i, on: true, start: this.starts[i], taken: this.taken[i], guide: this.guide[i], seen: c.seen ? c.seen(i) : 0 }))
      .concat((c.off || []).map((o) => Object.assign({ on: false }, o)));
    let own = ownerOf(this.adj, who, kind, node);
    if (!own && kind === 'allocated' && !who.some((w) => w.taken.has(node) || connects(this.adj, w.start, w.taken, node))) {
      // Doesn't connect to anyone's tree (log started mid-way): fall back to guide membership.
      const g = who.map((_, k) => k).filter((k) => who[k].on && this.guide[who[k].i].has(node));
      if (g.length === 1) own = { k: g[0], sure: true };
    }
    if (!own) return -1;
    const w = who[own.k];
    if (kind === 'allocated') w.taken.add(node);
    else {
      w.taken.delete(node);
      // Full refund: once nothing next to the class start is left, nothing else can still be allocated (the game keeps
      // the tree connected), so leftovers the log never refunded (e.g. another character's old points) go too.
      const st = this.adj.get(w.start);
      if (st && ![...st].some((n) => w.taken.has(n))) w.taken.clear();
    }
    if (w.on) return w.i;
    this.wentTo = { rec: w.rec, taken: [...w.taken], sure: own.sure };
    return -1;
  }
}

// Rebuild one player's tree from the game log, starting at their last full refund (Al, Dec 29: a respec left old
// nodes behind). A full refund shows up as a burst of "unallocated" lines; from there, every allocation that connects to
// this class's start (through nodes kept so far) belongs to this player.
PassiveTracker.prototype.rebuildFromLog = function (text, i, others) {
  const re = /^(\d{4}\/\d\d\/\d\d \d\d:\d\d):\d\d .*Successfully (un)?allocated passive skill id: ([^,\r\n]+)/;
  const ev = [];
  for (const line of String(text).split(/\r?\n/)) { const m = re.exec(line); if (m) ev.push({ t: m[1], un: !!m[2], id: m[3].trim() }); }
  // last burst: 15+ unallocations in a row within two minutes of each other
  let start = -1;
  for (let k = ev.length - 1, run = 0; k >= 0; k--) {
    if (ev[k].un) { run++; if (run >= 15) { let s = k; while (s > 0 && ev[s - 1].un) s--; start = s; break; } } else run = 0;
  }
  if (start < 0) return null;
  // the refund must be this player's: it takes back a point next to this class's start
  let end = start; while (end < ev.length && ev[end].un) end++;
  const st = this.adj.get(this.starts[i]);
  if (!st || !ev.slice(start, end).some((e) => st.has(this.sid[e.id]))) return null;
  const set = new Set();
  for (const e of ev.slice(start)) {
    const node = this.sid[e.id]; if (node == null) continue;
    if (e.un) { set.delete(node); continue; }
    const nb = this.adj.get(node); if (!nb) continue;
    // a point only another character has, and this guide never asks for, is theirs
    if (others && others.has(node) && !this.guide[i].has(node) && !this.taken[i].has(node)) continue;
    if (nb.has(this.starts[i]) || [...nb].some((n) => set.has(n))) set.add(node);
  }
  return { nodes: set, since: ev[start].t };
};

module.exports = { PassiveTracker };
