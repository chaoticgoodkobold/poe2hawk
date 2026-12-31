// Which ascendancy picks to take and in what order, for the Ascendancy tab (Al, Dec 31).
// Order comes from, in turn: the guide's own words (WORDS), the stage a pick first shows up in, then what the tree forces.
// Picks still level after that are marked tie: the guide gives no order, and the tab says so instead of guessing.
(function (root) {
  const ALIAS = { 'Master of Arms': 'Master at Arms' };
  // key: preset id, or the last part of the guide link. pick: the option the guide names on a choice node.
  const WORDS = {
    'ice-shot-deadeye': { order: ['Projectile Proximity Specialisation', 'Endless Munitions', 'Gathering Winds', 'Mirage Deadeye'], pick: { 'Projectile Proximity Specialisation': 'Point Blank' }, said: 'Order as the guide states it.' },
    'bone-cage-infernalist': { order: ['Demonic Possession', "Vassal of K'Tash", 'Infernal Covenant', 'Mastered Darkness'], pick: { 'Infernal Covenant': 'Surrender to Beidat' }, said: 'Order from the guide\'s stage notes.' },
    'walking-calamity-shaman': { order: ['Reactive Growth', 'Sacred Flow', 'Avatar of Evolution', 'Wisdom of the Maji'], said: 'Order as the Maxroll guide states it.' },
  };
  WORDS['pohx-walking-calamity-shaman'] = { order: ['Reactive Growth', 'Avatar of Evolution'], said: 'Order from the guide\'s stage notes.', noLv: true, short: 'The guide names only these two. It doesn\'t say where the other 4 points go.' };
  WORDS['d638d2ab-775e-4b6d-92ac-1d3a108ec09e'] = WORDS['bone-cage-infernalist'];
  function wordsFor(b) {
    const k = [b.presetId, b.url].concat(b.urls || []).filter(Boolean).map((x) => String(x).split(/[?#]/)[0].replace(/\/+$/, '').split('/').pop());
    return WORDS[k.find((x) => WORDS[x])] || null;
  }
  // idx: the stage being shown. Returns null when this ascendancy has no tree data.
  function plan(b, idx, ASC) {
    const name = ALIAS[b.ascendancy] || b.ascendancy, T = (ASC || {})[name]; if (!T) return null;
    const N = T.nodes, big = (i) => N[i][2] === 1 || N[i][2] === 4 || N[i][2] === 5, free = (i) => N[i][2] === 4;
    const byName = {}; for (const id in N) if (big(id)) byName[N[id][3]] = +id;
    const adj = {}; for (const l of T.links) { (adj[l[0]] = adj[l[0]] || []).push(l[1]); (adj[l[1]] = adj[l[1]] || []).push(l[0]); }
    const W = wordsFor(b);
    const raw = b.phases.map((ph) => new Set(((ph.tree && ph.tree.asc) || []).map(Number)));
    const sets = b.phases.map((ph, k) => { const s = new Set([...raw[k]].filter((i) => N[i] && N[i][2] !== 2)); for (const n of ph.ascendancy || []) if (byName[n]) s.add(byName[n]); return s; });
    const inWords = W ? W.order.map((n) => byName[n]).filter(Boolean) : [];
    const bigs = sets.map((s) => [...s].filter(big));
    if (W && !bigs.some((s) => s.length)) bigs[bigs.length - 1] = inWords.slice();
    // what to aim for: this stage's picks, plus later stages for as long as they only add; the first swap ends it
    let target = bigs[idx].slice(), tk = idx; const swaps = [];
    for (let k = idx + 1; k < bigs.length; k++) {
      if (!swaps.length && target.every((i) => bigs[k].includes(i))) { if (bigs[k].length > target.length) { target = bigs[k].slice(); tk = k; } continue; }
      const prev = swaps.length ? bigs[k - 1] : target;
      const out = prev.filter((i) => !bigs[k].includes(i)), inn = bigs[k].filter((i) => !prev.includes(i));
      if (out.length || inn.length) swaps.push({ stage: k, min: b.phases[k].min, name: b.phases[k].name, out: out.map((i) => N[i][3]), in: inn.map((i) => N[i][3]) });
    }
    const allow = new Set([...sets[tk], ...target]);
    const first = (i) => bigs.findIndex((s) => s.includes(i));
    const route = (to) => { // shortest way from the start through the build's own nodes and small ones
      const q = [[T.start]], seen = new Set([T.start]);
      for (const p of q) { const e = p[p.length - 1]; if (e === to) return p.slice(1); for (const n of adj[e] || []) if (!seen.has(n) && N[n][2] !== 3 && (allow.has(n) || N[n][2] === 0)) { seen.add(n); q.push(p.concat(n)); } }
      return [to];
    };
    const optionOf = (i) => {
      const o = N[i][5]; if (!o || !o.length) return null;
      if (W && W.pick && W.pick[N[i][3]]) return [W.pick[N[i][3]]];
      const at = o.filter((x) => raw.some((s) => s.has(x[0]))); if (at.length) return at.map((x) => x[1]);
      const gems = new Set((b.phases[tk].gems || []).map((g) => g[0])); // a choice that grants a skill the build uses
      const g = o.filter((x) => x[2].some((s) => gems.has(s.replace(/^Grants Skill: /, '')))); return g.map((x) => x[1]);
    };
    const wi = (i) => { const w = inWords.indexOf(i); return w < 0 ? 99 : w; };
    const pre = {}; for (const i of target) pre[i] = route(i).filter((x) => x !== i && target.includes(x));
    const have = new Set(), steps = []; let left = target.filter((i) => !free(i));
    const key = (i) => (inWords.length && wi(i) < 99 ? wi(i) : 1000 + first(i));
    while (left.length) {
      const ready = left.filter((i) => pre[i].every((x) => have.has(x) || free(x)));
      const pool = ready.length ? ready : left; const lo = Math.min(...pool.map(key));
      const i = pool.find((x) => key(x) === lo);
      const take = route(i).filter((x) => !have.has(x)); take.forEach((x) => have.add(x));
      steps.push({ id: i, name: N[i][3], take, min: !(W && W.noLv) && b.phases[first(i)] ? b.phases[first(i)].min : 1, stage: first(i), after: pre[i].map((x) => N[x][3]), option: optionOf(i), options: (N[i][5] || []).length });
      left = left.filter((x) => x !== i);
    }
    // same stage, not in the guide's words, and neither needs the other: no order given
    for (const s of steps) s.tie = steps.some((o) => o !== s && wi(s.id) === 99 && wi(o.id) === 99 && o.stage === s.stage && !pre[s.id].includes(o.id) && !pre[o.id].includes(s.id));
    // waiting on a pick that has no order leaves this one without a place too
    for (const s of steps) if (!s.tie && wi(s.id) === 99 && steps.some((o) => o.tie && o.stage >= s.stage && pre[s.id].includes(o.id))) s.tie = true;
    const frees = target.filter(free).map((i) => ({ id: i, name: N[i][3] }));
    const points = steps.reduce((n, s) => n + s.take.length, 0);
    const own = /^preset:|^$/.test(b.url || '') && b.presetId;
    const said = W ? W.said : own ? 'Order from this ready-made build\'s own stages.' : steps.every((s) => s.tie) && steps.length > 1 ? '' : 'Order from the stage each pick first appears in.';
    return { name, tree: T, steps, frees, points, swaps, said, short: W && W.short || '', lit: new Set([...have, ...frees.map((f) => f.id)]), ties: steps.some((s) => s.tie) };
  }
  const api = { plan, WORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ASCPLAN = api;
})(typeof window !== 'undefined' ? window : globalThis);
