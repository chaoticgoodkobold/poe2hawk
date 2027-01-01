'use strict';
// Builds a link to the official PoE2 trade site with filters for one gear slot, from the guide's targets
// for that slot plus any resistance you are short on. It only makes a URL; your browser opens it.
// Stat ids come from Exiled Exchange 2's public data (data/tradeids.json).
const path = require('path');
const fs = require('fs');
const { statsFromLine } = require('./engine');
const IDS = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'tradeids.json'), 'utf8'));

const SLOT_CAT = { helmet: 'armour.helmet', body: 'armour.chest', gloves: 'armour.gloves', boots: 'armour.boots', belt: 'accessory.belt', amulet: 'accessory.amulet', ring: 'accessory.ring', quiver: 'armour.quiver' };
const WEAPON_CAT = {
  'Two Hand Swords': 'weapon.twosword', 'One Hand Swords': 'weapon.onesword', 'Two Hand Maces': 'weapon.twomace', 'One Hand Maces': 'weapon.onemace',
  'Two Hand Axes': 'weapon.twoaxe', 'One Hand Axes': 'weapon.oneaxe', Bows: 'weapon.bow', Crossbows: 'weapon.crossbow', Spears: 'weapon.spear',
  Quarterstaves: 'weapon.warstaff', Staves: 'weapon.staff', Wands: 'weapon.wand', Sceptres: 'weapon.sceptre', Daggers: 'weapon.dagger',
  Claws: 'weapon.claw', Flails: 'weapon.flail', Talismans: 'weapon.talisman', Quivers: 'armour.quiver', Shields: 'armour.shield', Bucklers: 'armour.buckler', Foci: 'armour.focus'
};
const RES_PSEUDO = { fire: 'pseudo.pseudo_total_fire_resistance', cold: 'pseudo.pseudo_total_cold_resistance', lightning: 'pseudo.pseudo_total_lightning_resistance' };

function categoryFor(slot, build, itemClass) {
  if (itemClass && WEAPON_CAT[itemClass]) return WEAPON_CAT[itemClass]; // weapon slots II and III: the kind you have there now
  if (SLOT_CAT[slot]) return SLOT_CAT[slot];
  const wc = Object.entries(build.weaponClasses || {});
  const want = /^offhand/.test(slot) ? 'offhand' : /^quiver/.test(slot) ? 'quiver' : slot === 'weapon3' ? 'weapon3' : 'weapon';
  const hit = wc.find(([, role]) => role === want) || wc.find(([, role]) => role === 'weapon');
  return hit ? WEAPON_CAT[hit[0]] || null : null;
}

// targets: the guide's mod lines for the slot; resShort: { fire: 30, ... } how far below 75 each resist is
function tradeUrl({ league, slot, build, level, targets, resShort, itemClass }) {
  const filters = [];
  const seen = new Set();
  for (const raw of targets || []) {
    if (/^U:/.test(raw)) continue;
    for (const st of statsFromLine(raw.replace(/^!/, ''))) {
      const key = st.key === 'phys_pct_global' ? 'phys_pct' : st.key;
      const id = IDS[key];
      if (!id || seen.has(id)) continue;
      seen.add(id);
      filters.push({ id, value: { min: Math.max(1, Math.floor(st.value * 0.8)) } });
    }
  }
  const resFilters = [];
  if (!/^weapon|^offhand/.test(slot)) {
    for (const [el, gap] of Object.entries(resShort || {}).sort((x, y) => y[1] - x[1])) {
      if (gap > 0 && RES_PSEUDO[el]) resFilters.push({ id: RES_PSEUDO[el], value: { min: Math.min(30, Math.max(10, Math.round(gap / 2))) } });
    }
  }
  const query = { status: { option: 'securable' }, stats: [], filters: {} }; // Instant Buyout listings (Al, Dec 30)
  if (filters.length) query.stats.push({ type: 'count', value: { min: Math.max(1, filters.length - 1) }, filters });
  if (resFilters.length) query.stats.push({ type: 'and', filters: resFilters.slice(0, 2) });
  if (!query.stats.length) query.stats.push({ type: 'and', filters: [] });
  const cat = categoryFor(slot, build, itemClass);
  if (cat) query.filters.type_filters = { filters: { category: { option: cat } } };
  if (level) query.filters.req_filters = { filters: { lvl: { max: level } } };
  const body = { query, sort: { price: 'asc' } };
  return 'https://www.pathofexile.com/trade2/search/poe2/' + encodeURIComponent(league || 'Standard') + '?q=' + encodeURIComponent(JSON.stringify(body));
}

module.exports = { tradeUrl, categoryFor };
