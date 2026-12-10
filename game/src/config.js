// When the Mountain Calls — every constant and tuning number lives here, so balance changes never
// touch the rules. The canvas is a fixed 1280x800 logical screen that render.js scales to the window.

export const VIEW = { width: 1280, height: 800 };

/** One region of the pass is one map of this many cells; the whole region is always on screen. */
export const MAP = { cols: 54, rows: 28 };

/** Map cell size and where the map sits on the 1280x800 screen. */
export const CELL = { w: 16, h: 21, x: 14, y: 14 };

/** The right-hand panel and the message log under the map. */
export const PANEL = { x: 898, y: 14, w: 368, h: 772, line: 18, font: 14 };
export const LOG = { x: 14, y: 616, w: 864, h: 170, line: 20, font: 15 };

export const FONT = '"DejaVu Sans Mono", "Menlo", "Consolas", "Liberation Mono", "Courier New", monospace';

export const CREDITS = [
  'When the Mountain Calls - original game, design and code by tanakatsu33 for make.fun',
  'No external assets: every glyph, colour and mountain is drawn in code on a canvas.',
];

export const PLAYER = {
  hp: 20,
  fist: [1, 3],
  spear: [4, 7],
};

export const TUNE = {
  herbHeal: 6,
  toll: 5,
  lanternOil: 360,
  /** Wolves will not step within this many cells of a lit lantern. */
  lightRadius: 3,
  /** How far you can see in a dark cave with a lit lantern, and without one. */
  lanternVision: 6,
  darkVision: 1,
  /** How far you can see in the return-trip blizzard on the Ice Field. */
  blizzardVision: 4,
  fallDamage: 6,
  fallTurns: 3,
  /** The chance a slide on bare ice veers off the way you meant to go. */
  slipVeer: 0.3,
  slideMax: 12,
  goatPatience: 3,
  wolfSight: 14,
  wolfEat: 10,
  wolfScared: 6,
  trollAwake: 7,
  trollAsleep: 6,
  beastBait: 3,
  drownedRings: 3,
  bellRadius: 2,
};

/** Monster kinds: glyph, colour, stats and the words used when they hurt you. */
export const MONSTERS = {
  goat: { glyph: 'g', color: '#e8dcc0', name: 'mountain goat', hp: 6, dmg: [1, 2], verb: 'butts', cause: 'butted off the trail by a mountain goat' },
  wolf: { glyph: 'w', color: '#b8bcc8', name: 'grey wolf', hp: 5, dmg: [1, 3], verb: 'bites', cause: 'pulled down by the wolf pack' },
  troll: { glyph: 'T', color: '#8fbf6a', name: 'bridge troll', hp: 16, dmg: [2, 5], verb: 'clubs', cause: 'clubbed by the bridge troll' },
  wraith: { glyph: 'W', color: '#7fd6e0', name: 'drowned wraith', hp: 99, dmg: [1, 3], verb: 'chills', cause: 'chilled to death by a drowned wraith', immune: true },
  lynx: { glyph: 'c', color: '#e0a35a', name: 'snow lynx', hp: 6, dmg: [2, 3], verb: 'rakes', cause: 'ambushed by a snow lynx' },
  beast: { glyph: 'B', color: '#ff6b4a', name: 'Pass Beast', hp: 16, dmg: [3, 5], verb: 'mauls', cause: 'mauled by the Pass Beast' },
  drowned: { glyph: 'D', color: '#4fe0c8', name: 'Drowned One', hp: 99, dmg: [2, 3], verb: 'drags at', cause: 'dragged under by the Drowned Curse', immune: true },
};

/** Gear found in caches across the pass. `region` is where the cache always is (0-based). */
export const GEAR = {
  rope: { name: 'Climbing Rope', glyph: '[', region: 1, use: 'cross crevasses safely' },
  lantern: { name: 'Storm Lantern', glyph: '[', region: 2, use: 'light the ice cave, keep wolves back (L)' },
  bell: { name: 'Warding Bell', glyph: '(', region: 2, use: 'banish wraiths and curses (B)' },
  crampons: { name: 'Iron Crampons', glyph: '[', region: 4, use: 'walk on ice without sliding' },
  spear: { name: 'Silver Spear', glyph: '/', region: 6, use: 'pierce the Beast, break the altar seal' },
};
export const GEAR_ORDER = ['rope', 'lantern', 'crampons', 'bell', 'spear'];

export const ITEMS = {
  pebble: { glyph: 'o', color: '#b9b2a6', name: 'pebble', plural: 'pebbles' },
  herb: { glyph: '+', color: '#6fdc6f', name: 'herb', plural: 'herbs' },
  bait: { glyph: '*', color: '#e0705a', name: 'bait', plural: 'bait' },
  gold: { glyph: '$', color: '#ffd54a', name: 'gold', plural: 'gold' },
};

export const REGIONS = [
  { name: 'Meadow Gate', intro: 'Grass bends in the wind at the foot of the pass. The trailhead signpost stands here.' },
  { name: 'Pinewood', intro: 'Dark pines crowd a cold river. A troll keeps the bridge; a ford lies somewhere nearby.' },
  { name: 'Scree Slope', intro: 'Loose stone shifts underfoot. An old shrine leans among the boulders.' },
  { name: 'Cliff Ledge', intro: 'A narrow ledge above the void, split by crevasses.' },
  { name: 'High Lake', intro: 'A black lake lies still under the peaks. Something waits by the island shrine.' },
  { name: 'Ice Field & Cave', intro: 'Bare blue ice, then the mouth of a lightless ice cave.' },
  { name: 'Shrine Hollow', intro: 'A sheltered hollow with a stone shrine to the mountain.' },
  { name: "Beast's Lair", intro: 'Gnawed bones in the snow. The gorge narrows ahead.' },
  { name: 'The Summit', intro: 'Wind and sky. An altar of old stones crowns the peak.' },
];

export const QUESTS = {
  relic: {
    name: 'Recover the Sun Relic',
    region: 8,
    key: 'spear',
    clue: 'The Sun Relic lies sealed in ice on the Summit altar (9). Only the Silver Spear, cached in the Shrine Hollow shrine (7), can break the seal.',
  },
  curse: {
    name: 'Break the Drowned Curse',
    region: 4,
    key: 'bell',
    clue: 'The Drowned Curse festers on the island shrine of the High Lake (5). Ring the Warding Bell from the Scree Slope shrine (3) three times to break it.',
  },
  beast: {
    name: 'Drive off the Pass Beast',
    region: 7,
    key: 'spear',
    clue: "The Pass Beast blocks the gorge in the Beast's Lair (8). Wound it with the Silver Spear from the Shrine Hollow (7), or throw it three bait.",
  },
};
export const QUEST_ORDER = ['relic', 'curse', 'beast'];

export const GEAR_CLUE = 'Gear caches (&): Rope in the Pinewood (2), Lantern and Bell on the Scree Slope (3), Crampons by the High Lake (5), Spear in the Shrine Hollow (7).';

export const PALETTE = {
  backdrop: '#0d1017',
  frame: '#2b3242',
  panel: '#141924',
  text: '#e8ecf2',
  muted: '#8a93a6',
  dim: '#566075',
  accent: '#ffd166',
  good: '#7ee08a',
  bad: '#ff6b6b',
  warn: '#ffb454',
  info: '#7fc8ff',
  player: '#ffffff',
  playerBg: '#3a4a6a',
  light: 'rgba(255, 196, 92, 0.10)',
};
