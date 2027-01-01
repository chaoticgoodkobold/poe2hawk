# PoE2 Build Overlay

A build tracker for Path of Exile 2, solo or two-player couch co-op. Paste a Mobalytics build link and it shows what to do next at your current level: passives to take or refund, gems to cut, quest rewards, resistances and attributes, gear targets, and a rating for any item you copy. It also writes a loot filter that colors gear by which player it's for.

This product isn't affiliated with or endorsed by Grinding Gear Games in any way.

It's free to use. If you'd like to support it, you can do that on [Ko-fi](https://ko-fi.com/novahawk).

## Screenshots

Two players side by side: next steps on the left, tabs for the tree, gear, gems, quests and notes on the right.

![Dashboard, passive tree](docs/screenshots/dashboard-tree.png)

| Gear tab: resists, fix finder, gear targets | Gems tab: skills and shopping list |
|---|---|
| ![Gear tab](docs/screenshots/dashboard-gear.png) | ![Gems tab](docs/screenshots/dashboard-gems.png) |

Controller view, big text for the couch:

![Controller view](docs/screenshots/controller-view.png)

## Download and start (Windows)

1. Open **Releases** on the right side of this page and download the latest `PoE2 Build Overlay.zip`.
2. Unzip it anywhere, for example your Documents.
3. Double-click `PoE2 Build Overlay.exe`. Windows may warn about an unknown publisher: click **More info**, then **Run anyway**. It's an unsigned hobby tool.
4. In the Build setup window, pick 1 or 2 players, paste a Mobalytics PoE 2 build link for each (`mobalytics.gg/poe-2/builds/...`), press **Load build**, then **Save and start**.

To update, download the newest release and unzip it over the old folder. Your settings are kept in `%APPDATA%\PoE2 Build Overlay`. To get an email when a new version is out, click **Watch > Custom > Releases** at the top of this page.

## Using it

- **The panel** opens on your second monitor. The left side lists your next steps, most urgent first, plus the last item you checked. The right side has tabs for the Tree, Gear, Gems, Quests and Notes. Click a next step to jump to its tab.
- **Save what you wear**: hover an item you have on, press **Ctrl+C** to compare it, then **Ctrl+V** to save it as worn for P1 (**Ctrl+Shift+V** for P2). **Capture gear** shows a checklist of slots, with a **none** button for empty ones, and ticks each slot as you save it. Ctrl+V only acts when the clipboard still holds the item you just compared, so pasting elsewhere is left alone.
- **Rate an item**: hover it in game and press **Ctrl+C** (if the key listener can't load, press **Ctrl+Shift+C** after it, or click **Read copied item**).
- **Screen scan**: open the character panel (C), the skills window or the passive tree, then press **Ctrl+Shift+C** without copying anything first. The overlay reads the screen once with Windows' built-in text recognition and updates resistances, attributes, life, equipped gems and unspent points. With two players, the left half is P1 and the right half is P2. For a support gem, hover it and press again.
- **Loot split**: click **Loot**, then Ctrl+C on each drop. It tells you which player should take it, or to sell it.
- **Controller view**: big text for the couch, under Settings.
- **Loot filter**: saved as `PoE2 Build Overlay.filter` in `Documents\My Games\Path of Exile 2`. Pick it in **Options > Game > Item Filter**. Rare gear is colored by player, purple means useful to both, and white and blue weapons and armour are hidden. It updates when your builds change. Press reload in the game's filter options to pick up a change.
- **Build check**: grades your gear, resistances, attributes, gems, passives and ascendancy against the guide, and lists what to fix first.
- **Characters**: every character keeps its own builds, gear, passives, gems and ticks, by name. Press **Characters** and tap the build you are playing. **+ Add build** puts another ready-made build or Mobalytics link on that character's list, **New character** starts a fresh one. Going from 2 players to 1 asks who is playing, and nothing carries over from one player to the other.
- **Old saves**: the first start with this version sorts your saves by character and keeps a copy of the old file (**Setup > Show old save**). To go back: quit the overlay, unzip an older release over the folder, and rename that copy to `state.json`.
- **Settings** (gear icon): five color themes, text size, unlock sound, session recap, loot filter.
- **Pin a goal**: pin a notable passive or a gem so it stays at the top until you have it.
- **Find upgrade**: in Build check, opens the official PoE2 trade site with your weakest slot's guide mods and the resistances you need. Set your league under Settings.
- **Endgame checklist**: after level 65 the quest list turns into an endgame checklist (maps, resist caps, trials, Waystone tiers).
- **Ascendancy tab**: the whole ascendancy with your build's picks lit and numbered. Ticks belong to each character.
- **Endgame Maps tab**: the Atlas tree, the three Atlas masters and the league trees, with picks to tick off.
- **Flasks and charms**: the best flask bases for your level and which charms to use.
- **Levels, passives, zones and deaths** come from the game's log file. Steam installs are found automatically.
- **Center rail layout**: next steps, gear and the passive tree stay on screen, and round icons in the middle open everything else one page at a time. It is the standard layout; the older ones are under Setup > More settings, the tray icon or Build setup.
- **Tray icon**: Build setup, layout, refresh builds, quit. **Ctrl+Home** shows or hides the overlay.

## What it touches

It follows Grinding Gear Games' rules for overlays:

- It reads the clipboard only when you press a key (once per press), and the screen only when you press the gem-scan key (once per press, nothing saved).
- It reads the game's log file for levels, zones and passives.
- It never reads game memory, never injects into the game, and never sends keys or clicks to it.

GGG doesn't certify third-party tools, so use it at your own judgment.

## Credits

- Trade site stat ids: [Exiled Exchange 2](https://github.com/Kvan7/Exiled-Exchange-2) public data.

- Loot filter base: [NeverSink's PoE2 filter](https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2), MIT License, Copyright (c) 2026 NeverSink. See `data/NEVERSINK-LICENSE.txt`.
- Passive tree and gem data: Path of Building Community (PoE2).
- Builds come from the Mobalytics pages you paste in.

## Running from source

Install Node.js LTS, then run `install.bat` once and `start.bat` to launch.
