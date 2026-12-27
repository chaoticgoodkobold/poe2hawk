#!/usr/bin/env python3
"""Weekly PoE2 market scan: writes highvalue.json for the overlay's loot filter.
Usage: scan.py <base .filter file> <out.json> [saved poe.ninja folder]"""
import json, re, sys, time, urllib.parse, urllib.request, os
from collections import defaultdict
API = 'https://poe.ninja/poe2/api/economy'
MIN_DIVINE = 1.0      # Al's pick, Dec 27
MIN_LISTINGS = 5      # fewer listings than this is too thin to trust a price, so the base is only a maybe
MIN_TRADED = 5        # currency-type items: fewer trades than this and the price is a guess
EXCHANGE = 'Currency Fragments Abyss UncutGems LineageSupportGems Essences SoulCores Idols Runes Ritual Expedition Delirium Breach Verisium Forgemarks'.split()
STASH = 'UniqueWeapons UniqueArmours UniqueAccessories UniqueFlasks UniqueCharms UniqueJewels UniqueSanctumRelics UniqueTablets'.split()

def get(url):
    r = urllib.request.Request(url, headers={'User-Agent': 'poe2-market-scan'})
    with urllib.request.urlopen(r, timeout=30) as f: d = json.load(f)
    time.sleep(1)
    return d

def main():
    base, out = sys.argv[1:3]
    saved = sys.argv[3] if len(sys.argv) > 3 else None
    known = set()
    for l in open(base, encoding='utf-8'):
        if re.match(r'\s*BaseType\b', l): known.update(re.findall(r'"([^"]+)"', l))
    league = 'saved copy' if saved else get(API + '/leagues')[0]['id']
    q = urllib.parse.quote(league)
    load = lambda pre, path, t: json.load(open(os.path.join(saved, pre + t + '.json'))) if saved else get(f'{API}/{path}/overview?league={q}&type={t}')
    items, rates, skipped = {}, {}, []
    for t in EXCHANGE:
        d = load('x_', 'exchange/current', t)
        if d['core']['primary'] != 'divine': sys.exit('price unit is no longer divine: ' + t)
        rates = rates or d['core']['rates']
        names = {i['id']: i['name'] for i in d['items']}
        for l in d['lines']:
            n, v = names.get(l['id']), l.get('primaryValue') or 0
            if n and v >= MIN_DIVINE:
                if (l.get('volumePrimaryValue') or 0) / v < MIN_TRADED: skipped.append(n)
                else: items[n] = round(v, 2)
    if not rates or len(items) < 5: sys.exit('too little data, keeping the old list')
    by, thin = defaultdict(dict), set()
    for t in STASH:
        for l in load('s_', 'stash/current/item', t)['lines']:
            if l.get('corrupted') or not l.get('baseType'): continue
            v, n = l.get('primaryValue') or 0, l['name']
            if v >= MIN_DIVINE and (l.get('listingCount') or 0) < MIN_LISTINGS: skipped.append(n); thin.add(l['baseType'])
            by[l['baseType']][n] = max(v, by[l['baseType']].get(n, 0))
    sure, maybe = {}, {}
    for b, us in by.items():
        hi = {n: round(v, 2) for n, v in us.items() if v >= MIN_DIVINE}
        if hi: (sure if len(hi) == len(us) and b not in thin else maybe)[b] = hi
    gems = []
    for n in list(items):  # the filter reads uncut gems as a name plus GemLevel
        m = re.match(r'(Uncut \w+ Gem) \(Level (\d+)\)$', n)
        if m: gems.append({'name': m[1], 'level': int(m[2]), 'price': items.pop(n)})
    unknown = sorted(n for n in [*items, *sure, *maybe] if n not in known)
    ok = lambda d: {k: d[k] for k in sorted(d) if k in known}
    items, sure, maybe = ok(items), ok(sure), ok(maybe)
    json.dump({'updated': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'league': league, 'minDivine': MIN_DIVINE, 'divineInExalted': rates.get('exalted'),
               'items': list(items), 'uniques': list(sure), 'maybeUniques': list(maybe), 'uncutGems': gems,
               'prices': {'items': items, 'uniques': sure, 'maybeUniques': maybe}}, open(out, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    print(f'{len(items)} items, {len(gems)} uncut gems, {len(sure)} sure bases, {len(maybe)} maybe bases; 1 divine = {rates.get("exalted")} ex')
    # Runeforged and Runemastered bases are crafted, not dropped, so they are not worth listing here
    print('Left out, name not in the base filter:', [n for n in unknown if not n.startswith('Rune')])
    print('Too few trades or listings to trust (items left out, uniques only a maybe):', skipped)
if __name__ == '__main__': main()
