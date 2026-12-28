// Duo synergy (Al's "Give and get", Dec 28): effects one player's build puts on enemies that help the other.
// A row shows only when both halves are in the current builds. Sources: poe2db (Elemental Weakness, Ice Shot,
// Freezing Mark, Fully Broken Armour), Mobalytics (curses on bosses, freeze); Harness the Elements from the tree data.
// That an enemy debuff helps the other player too is reasoned from skill text, not tested in game.
// Fire Exposure on the Infernal Hound is left out: sources disagree on what it lowers.
(function () {
  const HARNESS = 12611; // Harness the Elements: 20% increased Damage for each type of Elemental Ailment on Enemy
  const minions = (s) => [...s.gems].some((g) => /^Spectre|^Skeletal|Raging Spirits|^Summon|Ravenous Swarm/.test(g));
  window.SYNERGY = {
    rules: [
      { name: 'Elemental Weakness', icon: 'down',
        giver: (g) => g.gems.has('Elemental Weakness'), receiver: (r) => r.gems.has('Ice Shot'),
        get: () => 'Enemy cold resistance drops, so Ice Shot hits harder. Half effect on bosses.',
        give: (p) => 'Your Magus lowers cold resistance for ' + p + "'s Ice Shot. Half effect on bosses." },
      { name: 'Ignite', icon: 'fire',
        giver: (g) => g.gems.has('Flame Wall'), receiver: (r) => r.taken.has(HARNESS),
        get: () => 'Adds an ailment type for your Harness the Elements: 20% increased damage.',
        give: (p) => 'Keep Flame Wall burning. It adds 20% increased damage through ' + p + "'s Harness the Elements." },
      { name: 'Freeze', icon: 'snow',
        giver: (g) => g.gems.has('Ice Shot') || g.gems.has('Freezing Salvo'), receiver: minions,
        get: () => "Enemies can't move or use skills, so your minions take fewer hits. Bosses are much harder to freeze.",
        give: () => 'Enemies stop, so the minions in front take fewer hits.' },
    ],
    footers: [
      { when: (me) => me.gems.has('Freezing Mark'), text: () => 'Your Freezing Mark bonus stays with you.' },
      { when: (me, p) => me.gems.has('Armour Demolisher II') || me.gems.has('Armour Demolisher I') ? p.gems.has('Ice Shot') : false, text: () => 'Your armour break helps physical hits, so it does little for Ice Shot.' },
    ],
    icons: {
      down: '<path d="M20 5V25M12 17L20 25L28 17M8 33H32"/>',
      fire: '<path d="M20 4C24 12 30 15 30 24A10 10 0 0 1 10 24C10 18 14 15 15 10C17 14 18 16 20 17C21 13 21 9 20 4Z"/>',
      snow: '<path d="M20 3V37M5 11.5L35 28.5M35 11.5L5 28.5M15 6L20 11L25 6M15 34L20 29L25 34"/>',
    },
  };
})();
