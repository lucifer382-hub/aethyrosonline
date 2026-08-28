/* AethyrosOnline — shared game data (vanilla JS port of lib/data.ts + lib/presets.ts) */

const ELEMENTS = {
  Flame: { color: "#FF3864", glow: "rgba(255,56,100,0.35)" },
  Frost: { color: "#22D3EE", glow: "rgba(34,211,238,0.35)" },
  Volt: { color: "#FBBF24", glow: "rgba(251,191,36,0.35)" },
  Void: { color: "#A78BFA", glow: "rgba(167,139,250,0.35)" },
  Radiant: { color: "#F472B6", glow: "rgba(244,114,182,0.35)" },
};

const CLASSES = {
  Blade: { desc: "High attack, fast strikes" },
  Guardian: { desc: "High defense, holds the line" },
  Mystic: { desc: "Balanced, elemental burst" },
  Ranger: { desc: "High speed, precision hits" },
};

const RARITIES = {
  D: { stars: 1, color: "#9CA3AF", bg: "#1a1b22", weight: 50 },
  C: { stars: 2, color: "#22D3EE", bg: "#0f2027", weight: 25 },
  B: { stars: 3, color: "#A78BFA", bg: "#1c1630", weight: 15 },
  A: { stars: 4, color: "#F472B6", bg: "#291326", weight: 5 },
  S: { stars: 5, color: "#FBBF24", bg: "#2a1e08", weight: 5 },
};

const FIRST = ["Kaze", "Ryo", "Sora", "Aki", "Hana", "Ren", "Yuki", "Kiri", "Sen", "Nova", "Ash", "Lux", "Vex", "Rei", "Mika", "Zan"];
const LAST = ["strike", "shade", "wing", "fang", "blossom", "storm", "veil", "blade", "spark", "frost", "ember", "glint"];

function randomName() {
  return FIRST[Math.floor(Math.random() * FIRST.length)] + LAST[Math.floor(Math.random() * LAST.length)];
}

function rollRarity() {
  const entries = Object.entries(RARITIES);
  const total = entries.reduce((s, [, r]) => s + r.weight, 0);
  let roll = Math.random() * total;
  for (const [key, r] of entries) {
    if (roll < r.weight) return key;
    roll -= r.weight;
  }
  return "D";
}

function statBudgetForRarity(rarity) {
  return { D: 30, C: 45, B: 65, A: 80, S: 90 }[rarity];
}

function genStatsFromBudget(budget) {
  let remaining = budget;
  const atk = Math.max(5, Math.floor(remaining * (0.28 + Math.random() * 0.2)));
  remaining -= atk;
  const def = Math.max(5, Math.floor(remaining * (0.4 + Math.random() * 0.3)));
  remaining -= def;
  const spd = Math.max(5, remaining);
  const hp = 80 + budget * 3;
  return { atk, def, spd, hp };
}

function powerScore(c) {
  return c.atk * 2 + c.def * 2 + c.spd + Math.floor(c.hp / 4);
}

let charCounter = 1;

function makeCharacter(name, cls, element, rarity, atk, def, spd, hp, custom, id, extras) {
  return Object.assign(
    {
      id: id || `c-${Date.now()}-${charCounter++}`,
      name,
      cls,
      element,
      rarity,
      atk,
      def,
      spd,
      hp,
      custom: !!custom,
    },
    extras || {}
  );
}

/* ---- World lore ---- */

const KINGDOMS = [
  {
    name: "Solara Dynasty",
    capital: "Heliocras",
    element: "Flame / Light",
    ruler: "Empress Kaelith Solara IV",
    summary: "A militaristic sun empire built into a dormant volcano, expanding eastward in the name of purification.",
  },
  {
    name: "Abyssal Marches",
    capital: "Nethyros",
    element: "Tide / Void",
    ruler: "High Admiral Veyra Morn",
    summary: "A floating coral archipelago ruled by naval supremacy, smuggling networks, and tide-binding rituals.",
  },
  {
    name: "Verdant Spires",
    capital: "Sylvanea",
    element: "Gale / Terra",
    ruler: "Archdruid Thessaly Windmere",
    summary: "A living tree-city where druids defend sacred groves and speak with the wind itself.",
  },
];

const GUILDS = [
  {
    name: "Crimson Covenant",
    hq: "Ironhold Bastion",
    motto: "Steel remembers. Gold forgets.",
    leader: "Commander Darius Ashfeld",
    specialty: "Mercenary warriors and relic recovery on the Axis Scar.",
  },
  {
    name: "Starseek Consortium",
    hq: "The Astral Spire",
    motto: "Knowledge is the only weapon that never dulls.",
    leader: "Magister Elara Quill",
    specialty: "Arcane research, prophecy, and artifact authentication.",
  },
  {
    name: "Phantom Veil",
    hq: "Unknown",
    motto: "You never saw us. You never will.",
    leader: "The Hollow Mask",
    specialty: "Espionage, assassination, and information brokerage.",
  },
];

const HEROES_RAW = [
  { name: "Ren Kurosaki", title: "Blade Dancer", cls: "Blade", element: "Volt", rarity: "B", weapon: "Twin Katanas", faction: "Crimson Covenant", hook: "A street orphan who stole a noble's sword and discovered he was born to wield wind.", quote: "The wind doesn't ask permission. Neither do I.", alignment: "hero", atk: 36, def: 18, spd: 34, hp: 240 },
  { name: "Lyra Sunveil", title: "Solar Knight", cls: "Guardian", element: "Flame", rarity: "S", weapon: "Longsword & Shield", faction: "Solara Dynasty (exile)", hook: "The empress's disowned niece who defected after witnessing a purification massacre.", quote: "I was born in sunlight. I chose to stand in it.", alignment: "hero", atk: 28, def: 38, spd: 22, hp: 320 },
  { name: "Captain Mira Deepcurrent", title: "Tide Corsair", cls: "Ranger", element: "Frost", rarity: "B", weapon: "Cutlass & Flintlock", faction: "Abyssal Marches (rogue)", hook: "Former admiral turned pirate to fight her own government's slave trade.", quote: "The tide takes everything. I'll take the slavers first.", alignment: "hero", atk: 30, def: 20, spd: 32, hp: 250 },
  { name: "Fenn Rootwhisper", title: "Beastcaller", cls: "Mystic", element: "Radiant", rarity: "B", weapon: "Living Staff", faction: "Verdant Spires", hook: "A quiet druid told by the Worldroot that the Axis Rift can be sealed — at a terrible cost.", quote: "The trees remember what kings forget.", alignment: "hero", atk: 24, def: 26, spd: 20, hp: 280 },
  { name: "Sable Nocturne", title: "Shadow Ranger", cls: "Ranger", element: "Void", rarity: "B", weapon: "Crossbow", faction: "Phantom Veil (defector)", hook: "Ex-operative who faked her death to atone for assassinations she can never undo.", quote: "I was a ghost. Now I fight so others don't become one.", alignment: "hero", atk: 32, def: 16, spd: 36, hp: 220 },
  { name: "Orion Starforge", title: "Arcane Smith", cls: "Mystic", element: "Flame", rarity: "C", weapon: "Enchanted Hammer", faction: "Starseek Consortium", hook: "A blacksmith-mage who forges weapons that choose their wielders.", quote: "Every blade has a destiny. I'm just the delivery service.", alignment: "hero", atk: 26, def: 24, spd: 18, hp: 260 },
  { name: "Aiko Emberheart", title: "Shrine Maiden", cls: "Mystic", element: "Radiant", rarity: "C", weapon: "Purification Bell", faction: "Independent", hook: "Heals with sacred flame and opposes Solara's ideology of burning the impure.", quote: "Let me warm your wounds, not burn your world.", alignment: "hero", atk: 20, def: 22, spd: 24, hp: 270 },
  { name: "Thane Ironwall", title: "Fortress Knight", cls: "Guardian", element: "Radiant", rarity: "C", weapon: "Tower Shield & Mace", faction: "Crimson Covenant", hook: "Held a mountain pass alone for three days — his presence alone calms allies.", quote: "...", alignment: "hero", atk: 22, def: 40, spd: 14, hp: 340 },
  { name: 'Zephyr "Zee" Quicksilver', title: "Wind Thief", cls: "Blade", element: "Volt", rarity: "C", weapon: "Daggers", faction: "Independent", hook: "Charming rogue who steals from corrupt nobles and funds orphanages.", quote: "Your gold? My orphans. Fair trade.", alignment: "hero", atk: 28, def: 14, spd: 38, hp: 200 },
  { name: "Dr. Elise Vantelle", title: "Rift Scholar", cls: "Mystic", element: "Void", rarity: "S", weapon: "Grimoire", faction: "Starseek Consortium", hook: "Discovered the Axis Rift is alive and growing — racing to find a solution.", quote: "The Rift is breathing. We need to stop it before it wakes up fully.", alignment: "hero", atk: 34, def: 22, spd: 28, hp: 290 },
];

const VILLAINS_RAW = [
  { name: "Lord Vexar Ashborn", title: "Pyre Tyrant", cls: "Blade", element: "Flame", rarity: "S", weapon: "Flamebrand Axe", faction: "Solara Dynasty", hook: "Solara's most feared general who believes burning the impure saves the world.", quote: "Ash is the only honest thing fire leaves behind.", alignment: "villain", atk: 42, def: 28, spd: 24, hp: 310 },
  { name: "The Drowned King", title: "Abyssal Lich", cls: "Mystic", element: "Void", rarity: "S", weapon: "Abyssfang Trident (seeking)", faction: "Abyssal Marches (undead)", hook: "An ancient ruler who drowned his kingdom and now wants to drown the rest of Aethyria.", quote: "The surface had its chance. Now sink.", alignment: "villain", atk: 38, def: 30, spd: 18, hp: 330 },
  { name: "Silas Thornweave", title: "Corrupt Druid", cls: "Mystic", element: "Void", rarity: "B", weapon: "Thorned Vine Whip", faction: "Verdant Spires (fallen)", hook: "Was Verdant Spires' greatest protector until Void energy twisted him.", quote: "I will prune this rotten world — starting with the roots.", alignment: "villain", atk: 30, def: 24, spd: 22, hp: 270 },
  { name: "Cipher", title: "Phantom Assassin", cls: "Ranger", element: "Void", rarity: "B", weapon: "Phase Daggers", faction: "Phantom Veil", hook: "Top killer with no face, no past, and no mercy.", quote: "You won't see me. You won't remember me. You simply won't be.", alignment: "villain", atk: 36, def: 16, spd: 40, hp: 210 },
  { name: "Magister Kael Dravos", title: "Void Sorcerer", cls: "Mystic", element: "Void", rarity: "S", weapon: "Rift Shard Orb", faction: "Starseek Consortium (exiled)", hook: "Believes the Rift is evolution and wants to merge all reality into the Void.", quote: "Why fear the Void when you can become it?", alignment: "villain", atk: 40, def: 20, spd: 26, hp: 280 },
  { name: "Queen Seraphine Duskmourn", title: "Shadow Empress", cls: "Mystic", element: "Void", rarity: "B", weapon: "Siren's Chalice", faction: "Duskmourn Depths", hook: "Rules a hidden undersea empire and manipulates surface wars from the deep.", quote: "Let them drown each other. The deep inherits all.", alignment: "villain", atk: 32, def: 26, spd: 24, hp: 300 },
  { name: "Gorefang the Ravager", title: "Berserker Warlord", cls: "Blade", element: "Flame", rarity: "C", weapon: "Spiked Greatclub", faction: "Crimson Covenant (exile)", hook: "Deserter who leads a bandit army and fights for the joy of destruction.", quote: "CRUSH. BURN. REPEAT.", alignment: "villain", atk: 38, def: 18, spd: 20, hp: 260 },
  { name: "Archivist Null", title: "Memory Thief", cls: "Ranger", element: "Void", rarity: "B", weapon: "Hollow Quill", faction: "Unknown", hook: "Steals memories and sells them, erasing identities for profit.", quote: "Who are you again? ...Exactly.", alignment: "villain", atk: 28, def: 18, spd: 34, hp: 230 },
  { name: "Sister Ignatia", title: "Fanatic Priestess", cls: "Mystic", element: "Flame", rarity: "B", weapon: "Chain Flail", faction: "Solara Dynasty", hook: "Aiko's dark mirror who preaches that suffering purifies the soul.", quote: "Pain is prayer. Let me help you worship.", alignment: "villain", atk: 30, def: 22, spd: 20, hp: 265 },
  { name: "The Rift Herald", title: "Primordial Entity", cls: "Mystic", element: "Void", rarity: "S", weapon: "None (is the weapon)", faction: "The Axis Rift", hook: "A fragment of the Axis Rift given form — the ultimate endgame threat.", quote: "I AM THE DOOR. YOU ARE ALREADY THROUGH IT.", alignment: "villain", atk: 44, def: 32, spd: 30, hp: 360 },
];

function toPreset(c, id) {
  return makeCharacter(c.name, c.cls, c.element, c.rarity, c.atk, c.def, c.spd, c.hp, false, id, {
    title: c.title,
    weapon: c.weapon,
    faction: c.faction,
    hook: c.hook,
    quote: c.quote,
    alignment: c.alignment,
  });
}

const PRESET_HEROES = HEROES_RAW.map((c, i) => toPreset(c, `preset-hero-${i + 1}`));
const PRESET_VILLAINS = VILLAINS_RAW.map((c, i) => toPreset(c, `preset-villain-${i + 1}`));
const PRESET_ROSTER = [...PRESET_HEROES, ...PRESET_VILLAINS];
