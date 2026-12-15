// Follows "Successfully allocated / unallocated passive skill" lines from the game log.
// The log doesn't say which couch co-op player allocated a node, so each node is assigned
// to the player whose current tree (or class start) it connects to. Ties go to the player
// whose guide uses the node.

'use strict';

const fs = require('fs');
const path = require('path');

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

  // Returns the player index the change applied to, or -1.
  apply(kind, stringId, name) {
    const node = this.sid[stringId];
    if (node == null) {
      // Not a main-tree node: ascendancy points are matched by name.
      const nm = String(name || '').toLowerCase();
      const i = this.ascNames.findIndex((s) => s.has(nm));
      if (i < 0) return -1;
      if (kind === 'allocated') this.asc[i].add(name); else this.asc[i].delete(name);
      return i;
    }
    if (kind === 'unallocated') {
      const i = this.taken.findIndex((s) => s.has(node));
      if (i >= 0) this.taken[i].delete(node);
      return i;
    }
    if (this.taken.some((s) => s.has(node))) return -1;
    let cands = this.builds.map((_, i) => i).filter((i) => this.connects(i, node));
    if (cands.length > 1) {
      const g = cands.filter((i) => this.guide[i].has(node));
      if (g.length) cands = g;
    }
    if (!cands.length) {
      // Doesn't connect to either tree (log started mid-way): fall back to guide membership.
      cands = this.builds.map((_, i) => i).filter((i) => this.guide[i].has(node));
    }
    if (cands.length !== 1) return -1;
    this.taken[cands[0]].add(node);
    return cands[0];
  }
}

module.exports = { PassiveTracker };
