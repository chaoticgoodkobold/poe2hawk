// Turns one or more public Mobalytics PoE2 build pages into a build the overlay can track.
// It reads the build data the page itself embeds (window.__PRELOADED_STATE__): stages (build variants),
// gems, passive tree, gear targets, attribute targets, quest rewards and any vendor search strings.

'use strict';

const prettify = (slug) => String(slug || '').replace(/-/g, ' ')
  .replace(/\b(i|ii|iii|iv)\b/g, (m) => m.toUpperCase()).replace(/\b\w/g, (c) => c.toUpperCase());

function extractState(html) {
  const i = html.indexOf('__PRELOADED_STATE__=');
  if (i < 0) throw new Error('This page has no build data. Is it a Mobalytics PoE 2 build link?');
  const end = html.indexOf('</script>', i);
  return JSON.parse(html.slice(i + 20, end).trim().replace(/;\s*$/, ''));
}

function findDoc(st) {
  const q = (((st || {}).poe2State || {}).apollo || {}).graphqlV2;
  if (!q) throw new Error('Not a PoE 2 build page');
  for (const k in q.queries) {
    try {
      const x = q.queries[k].state.data[0].game.documents.userGeneratedDocumentBySlug;
      if (x && x.data && x.data.data && x.data.data.buildVariants) return x.data;
    } catch (_) { /* keep looking */ }
  }
  // profile builds (mobalytics.gg/poe-2/profile/<user>/builds/<id>) sit under another query name: find any document with stages
  let hit = null;
  walk(q.queries, (o) => { if (!hit && o.data && o.data.data && o.data.data.buildVariants) hit = o.data; });
  if (hit) return hit;
  throw new Error('No build stages found on this page');
}

function walk(o, fn, d = 0) {
  if (d > 45 || !o || typeof o !== 'object') return;
  fn(o);
  for (const k in o) walk(o[k], fn, d + 1);
}

function richText(node) {
  const out = [];
  (function w(x) {
    if (!x || typeof x !== 'object') return;
    if (typeof x.text === 'string') out.push(x.text);
    if (x.label && x.type === 'static-data-widget') out.push(x.label);
    if (x.type === 'linebreak') out.push('\n');
    if (Array.isArray(x.children)) x.children.forEach(w);
  })(node);
  return out.join('');
}

// ---------- stages and level ranges ----------
const SKIP_STAGE = /twink|my character|live char|showcase|^pob$|outdated/i;
// Campaign acts as character levels (1.0): "Act 1-3" is levels 1-45, not 1-3.
const ACT_MIN = { 1: 1, 2: 16, 3: 33, 4: 46, 5: 55, 6: 62 };
const ACT_MAX = { 1: 15, 2: 32, 3: 45, 4: 54, 5: 61, 6: 65 };

function guessRange(title, siblings) {
  const t = title.toLowerCase();
  if (/\bt\d{1,2}\b/.test(t)) return [80, null]; // map tiers like "T15+"
  let m = t.match(/\bacts?\s*(\d)(?:\s*(?:-|–|to|&|and)\s*(?:act\s*)?(\d))?\b/);
  if (m && ACT_MIN[+m[1]] && !/(?:lvl|level)\s*\d/.test(t)) return [ACT_MIN[+m[1]], ACT_MAX[+(m[2] || m[1])] || ACT_MAX[+m[1]]];
  if (/interlude/.test(t) && !/\d/.test(t)) return [62, null];
  m = t.match(/(\d+)\s*(?:-|–|to)\s*(\d+)/);
  if (m) return [+m[1], +m[2]];
  m = t.match(/(\d+)\s*\+/);
  if (m) return [+m[1], 100];
  m = t.match(/(?:lvl|level)\s*(\d+)/);
  if (m) return [+m[1], null];
  const endgameish = siblings.some((s) => /endgame|end game|maps|mid/i.test(s));
  if (/early/.test(t) && (/endgame|end game|maps/.test(t) || endgameish)) return [65, null];
  if (/mid/.test(t)) return [75, null];
  if (/late|uber|pinnacle|final|endgame|end game|hybrid|bis/.test(t)) return [85, null];
  if (/campaign|leveling|levelling|act|start/.test(t)) return [1, null];
  return [null, null];
}

// Sorts stages and fills in any missing level boundaries so every level 1-100 maps to one stage.
function assignLevels(stages) {
  stages.forEach((s, i) => { s._ord = i; });
  let last = 1;
  for (const s of stages) { if (s.min == null) s.min = last; last = s.min; }
  stages.sort((a, b) => a.min - b.min || a._ord - b._ord);
  stages[0].min = 1;
  for (let i = 0; i < stages.length; i++) {
    const next = stages[i + 1];
    if (next && next.min <= stages[i].min) next.min = stages[i].min + 1;
    stages[i].max = next ? Math.max(stages[i].min, next.min - 1) : 100;
    delete stages[i]._ord;
  }
  return stages;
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
  const set1 = (v) => v && (v.set1 || v.set2 || v.set3);
  const mh = item(set1(eq.mainHand)); const oh = item(set1(eq.offHand));
  if (mh && !mh.isUnique) { const l = lines(mh); if (l.length) out.weapon = l; }
  // Weapons, quivers and off-hands of every set, for marking stats on the item card. Kept apart from gear, which Build check reads.
  const more = {};
  for (const [v, main] of [[eq.mainHand, true], [eq.offHand, false]]) for (const k of ['set1', 'set2', 'set3']) {
    const c = item(v && v[k]); if (!c || c.isUnique) continue;
    const s = c.itemClassSlug === 'quiver' ? 'quiver' : main || /sword|axe|mace|dagger|claw|flail/.test(c.itemClassSlug) ? 'weapon' : 'offhand';
    if (s === 'weapon' && out.weapon) continue;
    const l = lines(c); if (l.length) more[s] = [...new Set((more[s] || []).concat(l))];
  }
  // which gear piece each unique is, so the uniques list can say it (Al, Dec 29)
  const PRETTY = { utilityflask: 'Charm', lifeflask: 'Life flask', manaflask: 'Mana flask', 'body-armour': 'Body armour', warstaff: 'Quarterstaff', towershield: 'Tower shield' };
  const uniqueSlots = {};
  for (const v of Object.values(eq)) for (const c of [item(v), item(v && v.set1), item(v && v.set2), item(v && v.set3)]) if (c && c.isUnique && c.name && c.itemClassSlug) uniqueSlots[c.name] = PRETTY[c.itemClassSlug] || (c.itemClassSlug[0].toUpperCase() + c.itemClassSlug.slice(1)).replace(/-/g, ' ');
  return { gear: out, more, uniqueSlots, mainClass: mh && mh.itemClassSlug, offClass: oh && oh.itemClassSlug, uniques: Object.values(eq).flatMap((v) => {
    const r = [];
    for (const c of [item(v), item(v && v.set1), item(v && v.set2), item(v && v.set3)]) if (c && c.isUnique && c.name) r.push(c.name);
    return r;
  }) };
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
  const req = sg.gemRequirements || {};
  const g = gearFrom(v.equipment || {});
  return {
    gems,
    passives: pri('mainTree'),
    ascendancy: pri('ascendancyTree'),
    attrs: { str: req.str || 0, dex: req.dex || 0, int: req.int || 0 },
    gear: g.gear, gearMore: g.more, companion: companionFrom(v.squireEquipment), mainClass: g.mainClass, offClass: g.offClass, uniques: g.uniques, uniqueSlots: g.uniqueSlots,
    tree: {
      main: nodeIds(pt.mainTree && pt.mainTree.selectedSlugs),
      asc: nodeIds(pt.ascendancyTree && pt.ascendancyTree.selectedSlugs),
      attr: (pt.attributeNodes || []).map((a) => [+String(a.nodeSlug).replace('node-', ''), String(a.attribute || 'a')[0]])
    }
  };
}

// Vendor search strings: quoted text in paragraphs near the word "regex".
function vendorStrings(doc) {
  const out = [];
  const paras = [];
  walk(doc.content || [], (o) => {
    if (o.type === 'root' && Array.isArray(o.children)) for (const c of o.children) paras.push(richText(c));
  });
  for (let i = 0; i < paras.length; i++) {
    if (!/regex|vendor search|search string/i.test(paras[i])) continue;
    const chunk = paras.slice(i, i + 4).join('\n');
    const lines = chunk.split('\n');
    let label = '';
    for (const line of lines) {
      const lab = line.match(/^\s*(act[^:"]*|campaign[^:"]*|endgame[^:"]*|maps[^:"]*):/i);
      if (lab) label = lab[1].trim();
      const q = line.match(/"[^"]{6,}"(\s+"[^"]{3,}")*/);
      if (q && !out.some((o) => o.text === q[0].trim())) out.push({ label: label || 'Vendor search', text: q[0].trim() });
    }
    if (out.length >= 4) break;
  }
  return out.slice(0, 4);
}

function classInfo(doc) {
  let cls = null; const ascs = [];
  walk(doc.tags || {}, (o) => {
    if (o.groupSlug === 'class' && o.name && !cls) cls = o.name;
    if (o.groupSlug === 'ascendancy' && o.name) ascs.push(o.name);
  });
  return { className: cls, ascendancy: ascs[0] || null };
}

// Fetch and parse one page.
async function importPage(url, fetchFn, renderFn) {
  if (!/^https:\/\/(www\.)?mobalytics\.gg\/poe-2\/(profile\/[^/]+\/)?builds\//i.test(url)) throw new Error('Paste a Mobalytics PoE 2 build link (mobalytics.gg/poe-2/builds/...)');
  const res = await fetchFn(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) PoE2BuildOverlay/1.0', 'Accept': 'text/html' } });
  if (!res.ok) throw new Error('Could not load the page (HTTP ' + res.status + ')');
  let st = extractState(await res.text());
  let doc;
  try { doc = findDoc(st); } catch (e) {
    // profile builds load their stages after the page opens: renderFn opens the page and returns the build data it fetched
    if (!renderFn) throw e;
    const texts = await renderFn(url);
    st = { poe2State: { apollo: { graphqlV2: { queries: Object.fromEntries((texts || []).map((t, k) => { try { return [k, JSON.parse(t)]; } catch (_) { return [k, null]; } })) } } } };
    doc = findDoc(st);
  }
  const titles = {}; const descs = {};
  walk(st, (o) => {
    if (o.__typename === 'NgfDocumentCmWidgetContentVariantsV1') for (const c of o.data.childrenVariants) {
      titles[c.id] = c.title;
      descs[c.id] = richText(c.description && c.description.value && c.description.value.root).trim().slice(0, 300);
    }
  });
  const variants = doc.data.buildVariants.values.map((v) => ({ id: v.id, title: (titles[v.id] || 'Stage').trim(), note: descs[v.id] || '', ...parseVariant(v) }));
  const quests = ((doc.data.questRewards || {}).quests || []).filter((q) => q.quest && q.reward)
    .map((q) => [q.quest.act, q.quest.area, q.quest.name, q.reward.bakedDescription]);
  return { url, name: doc.data.name || 'Build', ...classInfo(doc), variants, vendor: vendorStrings(doc), quests };
}

const ITEM_CLASS = {
  'two-hand-sword': 'Two Hand Swords', 'one-hand-sword': 'One Hand Swords', 'two-hand-mace': 'Two Hand Maces', 'one-hand-mace': 'One Hand Maces',
  'two-hand-axe': 'Two Hand Axes', 'one-hand-axe': 'One Hand Axes', bow: 'Bows', crossbow: 'Crossbows', quiver: 'Quivers', staff: 'Staves',
  quarterstaff: 'Quarterstaves', wand: 'Wands', sceptre: 'Sceptres', spear: 'Spears', focus: 'Foci', shield: 'Shields', buckler: 'Bucklers',
  dagger: 'Daggers', claw: 'Claws', flail: 'Flails', talisman: 'Talismans'
};

// ---------- scoring weights from what the build actually uses ----------
function makeWeights(gemNames, gemData, attrs) {
  const tagCount = {};
  const elemCount = { physical: 1, lightning: 0, cold: 0, fire: 0, chaos: 0 };
  for (const n of gemNames) {
    const g = gemData[n]; if (!g || !g.tags) continue;
    for (const t of g.tags) tagCount[t] = (tagCount[t] || 0) + (g.support ? 0.4 : 1);
    for (const e of Object.keys(elemCount)) if (g.tags.includes(e)) elemCount[e] += g.support ? 0.4 : 1;
  }
  const style = (tagCount.minion || 0) > Math.max(tagCount.attack || 0, tagCount.spell || 0) ? 'minion'
    : (tagCount.spell || 0) > (tagCount.attack || 0) ? 'spell'
    : (tagCount.projectile || 0) > (tagCount.melee || 0) ? 'ranged' : 'melee';
  const maxE = Math.max(...Object.values(elemCount)) || 1;
  const ew = (e) => 0.6 + 1.8 * (elemCount[e] / maxE);
  const a = attrs || { str: 1, dex: 1, int: 1 };
  const tot = (a.str + a.dex + a.int) || 3;
  const w = {
    life: 1, mana: style === 'spell' ? 0.6 : 0.3, spirit: style === 'minion' ? 3 : 2,
    res_fire: 1.2, res_cold: 1.2, res_lightning: 1.2, res_chaos: 0.8,
    str: 0.4 + a.str / tot, dex: 0.4 + a.dex / tot, int: 0.4 + a.int / tot,
    ms: 4, attack_speed: style === 'melee' || style === 'ranged' ? 3 : 0, cast_speed: style === 'spell' ? 3 : 0,
    flat_phys: style === 'melee' || style === 'ranged' ? ew('physical') : 0,
    flat_lightning: style === 'melee' || style === 'ranged' ? ew('lightning') : 0,
    flat_cold: style === 'melee' || style === 'ranged' ? ew('cold') : 0,
    flat_fire: style === 'melee' || style === 'ranged' ? ew('fire') : 0,
    flat_chaos: style === 'melee' || style === 'ranged' ? ew('chaos') : 0,
    lvl_melee: style === 'melee' ? 30 : 0, lvl_projectile: style === 'ranged' ? 25 : 0, lvl_bow: style === 'ranged' ? 25 : 0,
    lvl_attack: style === 'melee' || style === 'ranged' ? 20 : 0, lvl_spell: style === 'spell' ? 30 : 0, lvl_minion: style === 'minion' ? 30 : 0,
    spell_dmg: style === 'spell' ? 1.5 : 0, minion_dmg: style === 'minion' ? 1.5 : 0,
    crit_chance: 2, crit_dmg: 1, leech: 1.5, rarity: 0.4, accuracy: style === 'spell' || style === 'minion' ? 0 : 0.05,
    eva_ele: 0, deflect: 1, mana_kill: 3, phys_pct_global: 0.8, ele_atk_pct: style === 'spell' || style === 'minion' ? 0 : 1,
    lightning_pct: ew('lightning') * 0.5, cold_pct: ew('cold') * 0.5, fire_pct: ew('fire') * 0.5, chaos_pct: ew('chaos') * 0.5,
    proj_speed: style === 'ranged' ? 1 : 0, bow_dmg: style === 'ranged' ? 1.5 : 0, arm_ele: 1,
    arm_flat: 0.15 * a.str / tot * 3, arm_pct: 0.6 * a.str / tot * 3, eva_flat: 0.15 * a.dex / tot * 3, eva_pct: 0.6 * a.dex / tot * 3,
    es_flat: 0.25 * a.int / tot * 3, es_pct: 0.5 * a.int / tot * 3,
    base_armour: 0.1 * a.str / tot * 3, base_evasion: 0.1 * a.dex / tot * 3, base_es: 0.12 * a.int / tot * 3
  };
  const dps = { phys: ew('physical') / 2.4, lightning: ew('lightning') / 2.4, cold: ew('cold') / 2.4, fire: ew('fire') / 2.4, chaos: ew('chaos') / 2.4, ele: 0.6 };
  return { weights: w, dpsWeights: dps, style };
}

// Combines one or more imported pages into a build object. levelOverrides: { stageKey: minLevel }.
function buildFromPages(pages, opts) {
  const { id, label, accent, gemData, levelOverrides = {} } = opts;
  const all = [];
  for (const p of pages) {
    const titles = p.variants.map((v) => v.title);
    for (const v of p.variants) {
      if (SKIP_STAGE.test(v.title) || v.gems.length < 2) continue;
      const key = p.url + '#' + v.title;
      const [gmin] = guessRange(v.title, titles);
      const min = levelOverrides[key] != null ? +levelOverrides[key] : gmin;
      all.push({ key, name: v.title.replace(/^lvl\b/i, 'Lvl'), min, guessed: levelOverrides[key] == null, note: v.note, ...v });
    }
  }
  if (!all.length) throw new Error('None of the stages on these pages have skill gems listed');
  // gems renamed in 1.0 that guides may still list under the old name
  const RENAMED = { 'Mirage Archer': 'Projected Mirage' };
  for (const s of all) s.gems = s.gems.map(([g, sups]) => [RENAMED[g] || g, sups.map((x) => RENAMED[x] || x)]);
  assignLevels(all);
  const first = pages[0];
  const gemNames = new Set();
  for (const s of all) for (const [g, sups] of s.gems) { gemNames.add(g); sups.forEach((x) => gemNames.add(x)); }
  const maxAttrs = all.reduce((m, s) => ({ str: Math.max(m.str, s.attrs.str), dex: Math.max(m.dex, s.attrs.dex), int: Math.max(m.int, s.attrs.int) }), { str: 0, dex: 0, int: 0 });
  const { weights, dpsWeights, style } = makeWeights([...gemNames], gemData || {}, maxAttrs);
  const weaponClasses = {};
  for (const s of all) {
    if (s.mainClass && ITEM_CLASS[s.mainClass]) weaponClasses[ITEM_CLASS[s.mainClass]] = 'weapon';
    if (s.offClass && ITEM_CLASS[s.offClass]) weaponClasses[ITEM_CLASS[s.offClass]] = s.offClass === 'quiver' ? 'quiver' : 'offhand';
  }
  const quests = []; const seenQ = new Set();
  for (const p of pages) for (const q of p.quests) { const k = q[1] + '|' + q[2]; if (!seenQ.has(k)) { seenQ.add(k); quests.push(q); } }
  return {
    id, label, accent,
    className: first.className || 'Unknown', ascendancy: first.ascendancy || '',
    title: first.name.replace(/^\[[^\]]+\]\s*/, ''), author: '', url: first.url, urls: pages.map((p) => p.url),
    classMatch: [first.className, first.ascendancy].filter(Boolean).map((s) => s.replace(/[^a-z ]/gi, '')).join('|') || '.',
    style, weaponClasses, weights, dpsWeights,
    uniques: [...new Set(all.flatMap((s) => s.uniques))],
    uniqueSlots: Object.assign({}, ...all.map((s) => s.uniqueSlots || {})),
    vendor: pages.flatMap((p) => p.vendor).slice(0, 4),
    quests,
    tips: [],
    phases: all.map((s) => ({
      key: s.key, name: s.name, min: s.min, max: s.max, guessed: s.guessed,
      attrs: s.attrs, note: s.note, gems: s.gems, passives: s.passives,
      ascendancy: s.ascendancy, gear: s.gear, gearMore: s.gearMore, tree: s.tree.main.length ? s.tree : null
    }))
  };
}

module.exports = { importPage, buildFromPages, guessRange, assignLevels, extractState, parseVariant, vendorStrings, ITEM_CLASS };
