#!/usr/bin/env python3
"""Weekly PoE2 market scan for the overlay's loot filter. One scan writes two lists in the same format:
  highvalue.json       worth a Divine or more. Released overlays (friends) read this one.
  highvalue-1ex.json   sells for a Chaos or Exalted Orb or more (Al's pick, Dec 30).
                       Its "divine" part repeats the names worth a Divine or more, for the louder look.
Prices are in Divine: "prices" for names, "price" on uncut gems.
Usage: scan.py <base .filter file> <output folder>"""
import json, os, re, sys, time, urllib.parse, urllib.request
from collections import defaultdict
API = 'https://poe.ninja/poe2/api/economy'
MIN_LISTINGS = 5      # fewer listings than this is too thin to trust a price, so the base is only a maybe
MIN_TRADED = 5        # currency-type items: fewer trades than this and the price is a guess
EXCHANGE = 'Currency Fragments Abyss UncutGems LineageSupportGems Essences SoulCores Idols Runes Ritual Expedition Delirium Breach Verisium Forgemarks'.split()
STASH = 'UniqueWeapons UniqueArmours UniqueAccessories UniqueFlasks UniqueCharms UniqueJewels UniqueSanctumRelics UniqueTablets PrecursorTablets'.split()

def get(url):
    r = urllib.request.Request(url, headers={'User-Agent': 'poe2-market-scan'})
    with urllib.request.urlopen(r, timeout=30) as f: d = json.load(f)
    time.sleep(1)
    return d

def exalted_bar(d):
    # The cheaper of a Chaos and an Exalted Orb, at this feed's own rates: the unique pages use slightly different
    # ones, and a shared bar made every 1 Exalted unique flip in and out. 1% slack so rounding never drops them.
    return 0.99 / max(d['core']['rates']['exalted'], d['core']['rates']['chaos'])

def build(ex, st, rates, known, league, bar_of):
    bar = bar_of(ex['Currency'])
    items, skipped, by, thin = {}, [], defaultdict(dict), set()
    for d in ex.values():
        bar = bar_of(d)
        names = {i['id']: i['name'] for i in d['items']}
        for l in d['lines']:
            n, v = names.get(l['id']), l.get('primaryValue') or 0
            if not n or v < bar: continue
            if (l.get('volumePrimaryValue') or 0) / v < MIN_TRADED: skipped.append(n)
            else: items[n] = round(v, 5)
    tablets = defaultdict(list)
    bars = {}
    for t, d in st.items():
        bar = bar_of(d)
        for l in d['lines']:
            if l.get('corrupted') or not l.get('baseType'): continue
            v, n, b = l.get('primaryValue') or 0, l['name'], l['baseType']
            bars[b] = bar
            if t == 'PrecursorTablets':
                tablets[b].append(v)
                continue
            if v >= bar and (l.get('listingCount') or 0) < MIN_LISTINGS: skipped.append(n); thin.add(b)
            by[b][n] = max(v, by[b].get(n, 0))
    for b, vs in tablets.items():  # the filter can't tell a tablet's variants apart here, so the cheapest one counts
        if min(vs) >= bars[b]: items[b] = round(min(vs), 5)
    sure, maybe = {}, {}
    for b, us in by.items():
        hi = {n: round(v, 5) for n, v in us.items() if v >= bars[b]}
        if hi: (sure if len(hi) == len(us) and b not in thin else maybe)[b] = hi
    gems = []
    for n in list(items):  # the filter reads uncut gems as a name plus GemLevel
        m = re.match(r'(Uncut \w+ Gem) \(Level (\d+)\)$', n)
        if m: gems.append({'name': m[1], 'level': int(m[2]), 'price': items.pop(n)})
    bar = bar_of(ex['Currency'])
    unknown = sorted(n for n in [*items, *sure, *maybe] if n not in known)
    ok = lambda d: {k: d[k] for k in sorted(d) if k in known}
    items, sure, maybe = ok(items), ok(sure), ok(maybe)
    if len(items) < 5: sys.exit('too little data, keeping the old lists')
    # Runeforged and Runemastered bases are crafted, not dropped, so they are not worth listing here
    print(f'bar {bar:.5f} divine: {len(items)} items, {len(gems)} uncut gems, {len(sure)} sure bases, {len(maybe)} maybe bases')
    print('  name not in the base filter:', [n for n in unknown if not n.startswith('Rune')])
    print('  too few trades or listings (items left out, uniques only a maybe):', skipped)
    return {'updated': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'league': league, 'minDivine': round(bar, 6),
            'divineInExalted': rates['exalted'], 'divineInChaos': rates['chaos'],
            'items': list(items), 'uniques': list(sure), 'maybeUniques': list(maybe), 'uncutGems': sorted(gems, key=lambda g: (g['name'], -g['level'])),
            'prices': {'items': items, 'uniques': sure, 'maybeUniques': maybe}}

def main():
    base, out = sys.argv[1:3]
    known = set()
    for l in open(base, encoding='utf-8'):
        if re.match(r'\s*BaseType\b', l): known.update(re.findall(r'"([^"]+)"', l))
    league = get(API + '/leagues')[0]['id']
    q = urllib.parse.quote(league)
    ex = {t: get(f'{API}/exchange/current/overview?league={q}&type={t}') for t in EXCHANGE}
    st = {t: get(f'{API}/stash/current/item/overview?league={q}&type={t}') for t in STASH}
    if any(d['core']['primary'] != 'divine' for d in ex.values()): sys.exit('price unit is no longer divine')
    rates = ex['Currency']['core']['rates']
    print(f'{league}: 1 divine = {rates["exalted"]} exalted = {rates["chaos"]} chaos')
    lists = {'highvalue.json': build(ex, st, rates, known, league, lambda d: 1.0), 'highvalue-1ex.json': build(ex, st, rates, known, league, exalted_bar)}
    # Al's pick, Dec 30: all green, but a Divine and up is louder. "divine" marks that tier inside the longer list.
    hi = lists['highvalue.json']
    lists['highvalue-1ex.json']['divine'] = {k: hi[k] for k in ('items', 'uniques', 'maybeUniques', 'uncutGems')}
    for name, d in lists.items():
        with open(os.path.join(out, name), 'w', encoding='utf-8') as f: json.dump(d, f, indent=1, ensure_ascii=False)
if __name__ == '__main__': main()
