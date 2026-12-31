// Re-pulls each build guide from its public Mobalytics page (once a day) so author updates reach the overlay.
// Reads the build data the page itself embeds (window.__PRELOADED_STATE__). Only the parts that map
// cleanly are refreshed: gems, passive priority, tree nodes, gear targets and attribute targets.
// Level ranges, notes, tips and ascendancy order stay as written in builds/*.js.

'use strict';

const SOURCES = {
  p1: [
    { url: 'https://mobalytics.gg/poe-2/builds/cyclone-duelist-build-leveling-starter',
      map: { 'Lvl 1-23': 'Lvl 1-23', 'Lvl 23-46': 'Lvl 23-46', 'Lvl 46-65': 'Lvl 46-65', 'Early Endgame': 'Early Endgame', 'Endgame': 'Endgame', 'Late Endgame': 'Late Endgame (Full screen)', 'Speed': 'Speed (NO JEWEL)', 'Speed High-end': 'Speed (High-end)' } }
  ],
  p2: [
    { url: 'https://mobalytics.gg/poe-2/builds/fubgun-deadeye-leveling',
      map: { 'Lvl 1-14': 'lvl 1-14', 'Lvl 15-27': 'lvl 15-27', 'Lvl 28-40': 'lvl 28-40', 'Lvl 41-52': 'lvl 40-52', 'Lvl 53-64': 'lvl 53+' } },
    { url: 'https://mobalytics.gg/poe-2/builds/lightning-arrow-farmer-fubgun',
      map: { 'Early maps': 'Early', 'Midgame': 'midgame', 'Hybrid Endgame': 'Hybrid Endgame', 'Uber Endgame': 'Uber Endgame' } }
  ]
};

const prettify = (slug) => String(slug || '').replace(/-/g, ' ')
  .replace(/\b(i|ii|iii|iv)\b/g, (m) => m.toUpperCase()).replace(/\b\w/g, (c) => c.toUpperCase());

function extractState(html) {
  const i = html.indexOf('__PRELOADED_STATE__=');
  if (i < 0) throw new Error('page has no embedded build data');
  const end = html.indexOf('</script>', i);
  return JSON.parse(html.slice(i + 20, end).trim().replace(/;\s*$/, ''));
}

function findDoc(st) {
  const q = st.poe2State.apollo.graphqlV2.queries;
  for (const k in q) {
    try {
      const x = q[k].state.data[0].game.documents.userGeneratedDocumentBySlug.data.data;
      if (x && x.buildVariants) return x;
    } catch (_) { /* keep looking */ }
  }
  throw new Error('build variants not found');
}

function variantTitles(st) {
  const titles = {};
  (function walk(o, d) {
    if (d > 40 || !o || typeof o !== 'object') return;
    if (o.__typename === 'NgfDocumentCmWidgetContentVariantsV1') for (const c of o.data.childrenVariants) titles[c.id] = c.title;
    for (const k in o) walk(o[k], d + 1);
  })(st, 0);
  return titles;
}

const nodeIds = (a) => (a || []).map((s) => +String(s).replace('node-', '')).filter((n) => !Number.isNaN(n));

function gearFrom(eq) {
  const out = {};
  const item = (v) => v && v.commonItem;
  const lines = (ci) => ci.isUnique ? ['U:' + ci.name] : (ci.explicitDescriptions || []).map((e) => (e.mustHave ? '!' : '') + e.description);
  for (const slot of ['amulet', 'belt', 'body', 'boots', 'gloves', 'helmet']) {
    const ci = item(eq[slot]);
    if (ci) { const l = lines(ci); if (l.length) out[slot] = l; }
  }
  const rings = [item(eq.rightRing), item(eq.leftRing)].filter(Boolean);
  const ring = rings.find((r) => !r.isUnique) || rings[0];
  if (ring) { const l = lines(ring); if (l.length) out.ring = l; }
  return out;
}

// The companion's own gear (Knight's Squire on Mobalytics: squireEquipment). Each slot: base or unique name plus its mods.
function companionFrom(eq) {
  if (!eq) return null;
  const out = {};
  const pick = (v) => v && (v.commonItem || (v.set1 && v.set1.commonItem) || (v.set2 && v.set2.commonItem));
  for (const [slot, key] of [['weapon', 'mainHand'], ['offhand', 'offHand'], ['helmet', 'helmet'], ['body', 'body'], ['gloves', 'gloves'], ['boots', 'boots'], ['amulet', 'amulet'], ['ring', 'rightRing'], ['ring', 'leftRing'], ['belt', 'belt']]) {
    const ci = pick(eq[key]); if (!ci || !ci.name || out[slot]) continue;
    out[slot] = { name: ci.name, unique: !!ci.isUnique, mods: ci.isUnique ? [] : (ci.explicitDescriptions || []).map((e) => e.description).filter(Boolean) };
  }
  return Object.keys(out).length ? out : null;
}

function parseVariant(v) {
  const sg = v.skillGems || {};
  const names = {};
  for (const g of sg.priorityGems || []) if (g.gemSlug && g.name) names[g.gemSlug] = g.name;
  for (const g of sg.gems || []) if (g.activeSkill && g.activeSkill.gemSlug) names[g.activeSkill.gemSlug] = g.activeSkill.name;
  const gems = (sg.gems || []).filter((g) => g.activeSkill && g.activeSkill.name).map((g) => {
    const row = [g.activeSkill.name, (g.subSkills || []).map((s) => names[s.gemSlug] || prettify(s.gemSlug))];
    if (g.weaponSet) row.push(g.weaponSet);
    return row;
  });
  const pt = v.passiveTree || {};
  const pri = (t) => (pt[t] && pt[t].priorityList ? pt[t].priorityList.map((n) => n.name).filter(Boolean) : []);
  const req = sg.gemRequirements;
  return {
    gems,
    passives: pri('mainTree'),
    attrs: req && (req.str || req.dex || req.int) ? { str: req.str || 0, dex: req.dex || 0, int: req.int || 0 } : null,
    gear: gearFrom(v.equipment || {}),
    companion: companionFrom(v.squireEquipment),
    tree: {
      main: nodeIds(pt.mainTree && pt.mainTree.selectedSlugs),
      asc: nodeIds(pt.ascendancyTree && pt.ascendancyTree.selectedSlugs),
      attr: (pt.attributeNodes || []).map((a) => [+String(a.nodeSlug).replace('node-', ''), String(a.attribute || 'a')[0]])
    }
  };
}

// Returns { p1: { phaseName: data }, p2: {...} }, skipping anything that didn't parse.
async function fetchGuides(fetchFn) {
  const out = {}; const errors = [];
  for (const [bid, sources] of Object.entries(SOURCES)) {
    out[bid] = {};
    for (const src of sources) {
      try {
        const res = await fetchFn(src.url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) PoE2DuoOverlay/1.0', 'Accept': 'text/html' } });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const st = extractState(await res.text());
        const doc = findDoc(st);
        const titles = variantTitles(st);
        const byTitle = {};
        for (const v of doc.buildVariants.values) byTitle[(titles[v.id] || '').trim().toLowerCase()] = v;
        for (const [phase, title] of Object.entries(src.map)) {
          const v = byTitle[title.toLowerCase()];
          if (!v) { errors.push(bid + ': stage "' + title + '" not found'); continue; }
          const d = parseVariant(v);
          if (d.gems.length) out[bid][phase] = d;
        }
      } catch (e) { errors.push(bid + ': ' + e.message); }
    }
  }
  return { guides: out, errors };
}

// Overwrites the refreshable parts of each phase in place. Returns number of phases updated.
function applyGuides(builds, guides) {
  let n = 0;
  for (const b of builds) {
    const g = guides && guides[b.id];
    if (!g) continue;
    for (const ph of b.phases) {
      const d = g[ph.name];
      if (!d) continue;
      ph.gems = d.gems;
      if (d.passives.length) ph.passives = d.passives;
      if (d.attrs) ph.attrs = d.attrs;
      if (Object.keys(d.gear).length) ph.gear = d.gear;
      if (d.companion) ph.companion = d.companion;
      if (d.tree.main.length) ph.tree = d.tree;
      n++;
    }
  }
  return n;
}

module.exports = { fetchGuides, applyGuides, extractState, parseVariant, SOURCES };
