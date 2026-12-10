// Original turn-based simulation. No DOM, clock or rendering dependencies.
import { MAP, PLAYER, TUNE, MONSTERS, GEAR, ITEMS, REGIONS, QUESTS, QUEST_ORDER } from './config.js';
import { createRandom, mixSeed } from './random.js';

export const distance = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
export const regionOf = s => s.regions[s.region];
export const tileAt = (r, x, y) => r.tiles[y]?.[x] ?? '#';
export const living = r => r.monsters.filter(m => m.hp > 0);
const put = (r, x, y, t) => { if (x > 0 && x < MAP.cols - 1 && y > 0 && y < MAP.rows - 1) r.tiles[y][x] = t; };
const line = (r, a, b, t = '.') => {
  let { x, y } = a;
  put(r, x, y, t);
  while (x !== b.x) { x += Math.sign(b.x - x); put(r, x, y, t); }
  while (y !== b.y) { y += Math.sign(b.y - y); put(r, x, y, t); }
};
function monster(r, kind, x, y) {
  const m = { kind, x, y, hp: MONSTERS[kind].hp, hostile: ['wolf', 'wraith', 'lynx', 'beast', 'drowned'].includes(kind), distracted: 0, fed: 0, rings: 0 };
  r.monsters.push(m); return m;
}
function generate(seed, index, quest) {
  const rng = createRandom(mixSeed(seed, index, 91));
  const r = { index, tiles: Array.from({ length: MAP.rows }, () => Array(MAP.cols).fill('#')), monsters: [], items: [], caches: [], changed: false };
  // A guaranteed connected, winding spine, with seeded side pockets and shrines.
  r.spine = Array(MAP.cols).fill(14);
  let y = 14;
  for (let x = 1; x < 53; x++) {
    if (x > 4 && x < 49 && x % 6 === 0) y = Math.max(12, Math.min(16, y + rng.pick([-1, 0, 1])));
    r.spine[x] = y;
    for (let dy = -1; dy <= 1; dy++) { put(r, x, y + dy, '.'); if (x > 1) put(r, x - 1, y + dy, '.'); }
  }
  r.spine[1] = 14; r.spine[52] = 14;
  line(r, { x: 1, y: 14 }, { x: 3, y: r.spine[3] });
  line(r, { x: 50, y: r.spine[50] }, { x: 52, y: 14 });
  r.west = { x: 1, y: 14 }; r.east = { x: 52, y: 14 };
  put(r, 1, 14, '<'); put(r, 52, 14, '>');
  for (let n = 0; n < 8; n++) {
    const x = rng.int(5, 48), yy = rng.pick([rng.int(4, 9), rng.int(20, 24)]);
    line(r, { x, y: r.spine[x] }, { x, y: yy });
    for (let dx = -2; dx <= 2; dx++) for (let dy = -1; dy <= 1; dy++) put(r, x + dx, yy + dy, '.');
  }
  for (const [key, gear] of Object.entries(GEAR)) if (gear.region === index) {
    const x = key === 'bell' ? 18 : 12, yy = 6;
    line(r, { x, y: r.spine[x] }, { x, y: yy });
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) put(r, x + dx, yy + dy, '.');
    put(r, x, yy, '&'); r.caches.push({ x, y: yy, key, taken: false });
  }
  // Consumables are on the ground, not granted to the player by scenes.
  for (const [n, kind] of ['herb', 'pebble', 'gold', 'bait', 'pebble', 'gold', 'pebble'].entries()) {
    const x = 4 + n * 5;
    r.items.push({ x, y: r.spine[x], kind, amount: kind === 'gold' ? 5 : 1 });
  }
  if (index === 0) { put(r, 3, 13, '!'); monster(r, 'goat', 18, r.spine[18]); }
  if (index === 1) {
    for (let yy = 1; yy < 27; yy++) for (let x = 24; x <= 26; x++) put(r, x, yy, '~');
    for (let x = 24; x <= 26; x++) put(r, x, r.spine[25], '=');
    line(r, { x: 22, y: r.spine[22] }, { x: 22, y: 21 });
    line(r, { x: 22, y: 21 }, { x: 28, y: 21 }, ',');
    line(r, { x: 28, y: 21 }, { x: 28, y: r.spine[28] });
    monster(r, 'troll', 25, r.spine[25]);
    monster(r, 'wolf', 38, r.spine[38]); monster(r, 'wolf', 41, r.spine[41]);
  }
  if (index === 2) { monster(r, 'goat', 32, r.spine[32]); monster(r, 'wolf', 45, r.spine[45]); }
  if (index === 3) {
    for (let yy = 1; yy < 27; yy++) if (tileAt(r, 26, yy) !== '#') put(r, 26, yy, '^');
    monster(r, 'goat', 39, r.spine[39]);
  }
  if (index === 4) {
    for (let x = 33; x <= 48; x++) for (let yy = 9; yy <= 21; yy++) put(r, x, yy, '~');
    line(r, { x: 32, y: r.spine[32] }, { x: 49, y: r.spine[32] }, '=');
    // The island connects to the causeway; the actual quest target is placed below.
    r.spine.fill(r.spine[32], 33, 49);
    for (let x = 43; x <= 47; x++) for (let yy = r.spine[45] - 2; yy <= r.spine[45] + 2; yy++) put(r, x, yy, '.');
    put(r, 45, r.spine[45] - 1, '&');
    monster(r, 'wraith', 35, r.spine[35] - 1);
  }
  if (index === 5) {
    for (let yy = 1; yy < 27; yy++) for (let x = 8; x < 51; x++) if (tileAt(r, x, yy) === '.') put(r, x, yy, x >= 29 ? ':' : '_');
    monster(r, 'lynx', 22, r.spine[22]); monster(r, 'wraith', 39, r.spine[39]);
  }
  if (index === 6) monster(r, 'goat', 35, r.spine[35]);
  if (index === 7) { monster(r, 'wolf', 16, r.spine[16]); monster(r, 'wolf', 19, r.spine[19]); }
  if (QUESTS[quest].region === index) {
    r.objective = { x: 45, y: r.spine[45] };
    put(r, 45, r.spine[45], 'A');
    if (quest === 'curse') monster(r, 'drowned', 45, r.spine[45]);
    if (quest === 'beast') monster(r, 'beast', 45, r.spine[45]);
  }
  // Regional texture changes glyphs, not connectivity. Side paths stay legible.
  for (let yy = 1; yy < 27; yy++) for (let x = 2; x < 52; x++) {
    if (tileAt(r, x, yy) !== '.') continue;
    if (index === 0 && rng.chance(0.4)) put(r, x, yy, '"');
    if (index === 1 && rng.chance(0.35)) put(r, x, yy, 't');
    if ([2, 3, 8].includes(index) && rng.chance(0.3)) put(r, x, yy, ';');
  }
  return r;
}
export function createWorld(seed = 7) {
  seed = Number(seed) >>> 0;
  const rng = createRandom(mixSeed(seed, 77));
  const quest = QUEST_ORDER[createRandom(seed).int(0, 2)];
  const s = { seed, quest, region: 0, furthest: 1, x: 2, y: 14, hp: PLAYER.hp, turns: 0, gear: {}, bag: { pebble: 0, herb: 0, bait: 0, gold: 0 }, oil: TUNE.lanternOil, lit: false, returning: false, outcome: null, cause: '', log: [], encounter: null, regions: Array.from({ length: 9 }, (_, i) => generate(seed, i, quest)) };
  function say(text, tone = 'info') { s.log.push({ text, tone }); if (s.log.length > 60) s.log.shift(); }
  function hurt(n, cause) {
    s.hp = Math.max(0, s.hp - n); say(`-${n} HP: ${cause}.`, 'bad');
    if (!s.hp) { s.outcome = 'dead'; s.cause = cause; s.encounter = null; }
  }
  function complete() {
    if (s.returning) return;
    s.returning = true; say('THE MOUNTAIN ANSWERS. Quest complete. Return to the Meadow Gate!', 'good');
    for (const r of s.regions) {
      // The main route collapses. An opened upper traverse is a real, connected detour.
      line(r, { x: 28, y: r.spine[28] }, { x: 28, y: 8 });
      line(r, { x: 28, y: 8 }, { x: 33, y: 8 });
      line(r, { x: 33, y: 8 }, { x: 33, y: r.spine[33] });
      for (let yy = 9; yy < 27; yy++) put(r, 30, yy, '#');
      r.changed = true;
      if (r.index === 1) for (let x = 24; x <= 26; x++) put(r, x, 21, '~');
    }
    say('Rockfall # seals the old trail at x30; a high bypass opens. River rises; ice-field blizzard.', 'warn');
  }
  function collect() {
    const r = regionOf(s);
    for (const it of r.items) if (!it.taken && it.x === s.x && it.y === s.y) {
      it.taken = true; s.bag[it.kind] += it.amount; say(`Picked up ${it.amount} ${ITEMS[it.kind].plural}.`, 'good');
    }
    for (const c of r.caches) if (!c.taken && c.x === s.x && c.y === s.y) {
      c.taken = true; s.gear[c.key] = true; if (c.key === 'lantern') s.lit = true;
      say(`Found ${GEAR[c.key].name}: ${GEAR[c.key].use}.`, 'good');
    }
    if (s.region === 0 && distance(s, { x: 3, y: 13 }) <= 1) say(`SIGNPOST: ${QUESTS[s.quest].clue}`);
    if (s.returning && s.region === 0 && s.x <= 2) { s.outcome = 'won'; s.cause = 'Returned alive with the mountain answered'; }
  }
  function refresh() {
    s.encounter = s.outcome ? null : living(regionOf(s)).find(m => distance(s, m) <= 1) ?? null;
  }
  function bell() {
    if (!s.gear.bell) { say('You need the Warding Bell from the Scree Slope shrine.', 'warn'); return false; }
    let heard = false;
    for (const m of living(regionOf(s))) if (distance(s, m) <= TUNE.bellRadius) {
      if (m.kind === 'wraith') { m.hp = 0; heard = true; say('The bell scatters the wraith into mist.', 'good'); }
      if (m.kind === 'drowned') {
        heard = true; m.rings++; say(`The curse fractures: bell ${m.rings}/${TUNE.drownedRings}.`, 'good');
        if (m.rings >= TUNE.drownedRings) { m.hp = 0; complete(); }
      }
    }
    if (!heard) say('A clear bell note carries over the pass.');
    return true;
  }
  function attack(m) {
    if (MONSTERS[m.kind].immune) { say('Your weapon passes through mist. Only the bell can banish this spirit!', 'warn'); m.hostile = true; return; }
    const dmg = rng.range(s.gear.spear ? PLAYER.spear : PLAYER.fist);
    m.hp -= dmg; m.hostile = true; say(`You strike ${MONSTERS[m.kind].name} for ${dmg}.`);
    if (m.hp <= 0) {
      say(`${MONSTERS[m.kind].name} yields the trail.`, 'good');
      if (m.kind === 'beast') { if (s.gear.spear) complete(); else { m.hp = 8; say('Mortal steel cannot drive it away. Find silver or use bait!', 'warn'); } }
    }
  }
  function choice(n) {
    const m = s.encounter; if (!m || m.hp <= 0) return false;
    const spend = (key, count, effect) => {
      if (s.bag[key] < count) { say(`Need ${count} ${key}. No turn spent.`, 'warn'); return false; }
      s.bag[key] -= count; effect(); return true;
    };
    const dismiss = () => { m.hp = 0; say(`${MONSTERS[m.kind].name} leaves the trail.`, 'good'); };
    if (m.kind === 'goat') {
      if (n === 1) { hurt(2, 'squeezing past a stubborn goat'); dismiss(); return true; }
      if (n === 2) return spend('pebble', 1, dismiss);
      if (n === 3) return spend('herb', 1, dismiss);
    }
    if (m.kind === 'wolf') {
      if (n === 1) return spend('bait', 1, () => { for (const w of living(regionOf(s)).filter(w => w.kind === 'wolf')) w.distracted = TUNE.wolfEat; say('The pack feeds for ten turns. Walk around it now.'); });
      if (n === 2) {
        if (!s.gear.lantern || !s.oil) { say('You need a lantern with oil.', 'warn'); return false; }
        s.lit = true; m.distracted = TUNE.wolfScared; moveMonster(m, true); say('You raise the lamp; the wolf backs off.'); return true;
      }
    }
    if (m.kind === 'troll') {
      if (n === 1) return spend('gold', TUNE.toll, dismiss);
      if (n === 2) { say(isSleeping(s) ? 'You slip past the sleeping troll.' : 'You wait. The troll has not fallen asleep yet.'); if (isSleeping(s)) dismiss(); return true; }
    }
    if (m.kind === 'lynx') {
      if (n === 1) return spend('bait', 1, dismiss);
      if (n === 2) return spend('pebble', 1, () => { m.distracted = 6; say('The lynx stalks the sound for six turns.'); });
    }
    if (['wraith', 'drowned'].includes(m.kind) && n === 1) return bell();
    if (m.kind === 'beast' && n === 1) return spend('bait', 1, () => { m.fed++; m.distracted = 3; say(`Bait thrown: ${m.fed}/3.`, 'good'); if (m.fed >= TUNE.beastBait) { dismiss(); complete(); } });
    if (n === 4) { attack(m); return true; }
    return false;
  }
  function tick() {
    // The action that kills (or saves) you is still a turn.
    s.turns++;
    if (s.outcome) return;
    if (s.lit && s.oil > 0) { s.oil--; if (!s.oil) { s.lit = false; say('The storm lantern burns dry.', 'warn'); } }
    if (s.turns % 100 === 0) hurt(1, 'cold and exhaustion');
    for (const m of living(regionOf(s))) {
      if (s.outcome) break;
      if (m.distracted > 0) {
        m.distracted--;
        if (m.kind === 'lynx') moveMonster(m, true);
        continue;
      }
      if (m.kind === 'troll' && isSleeping(s)) continue;
      const d = distance(s, m);
      if (m.kind === 'wolf' && s.lit && d <= TUNE.lightRadius + 1) {
        // The pack holds outside the pool of light, not just a cosmetic aura.
        if (d < TUNE.lightRadius + 1) moveMonster(m, true);
        continue;
      }
      if (m.hostile && d <= 1) hurt(rng.range(MONSTERS[m.kind].dmg), MONSTERS[m.kind].cause);
      else if (['wolf', 'lynx'].includes(m.kind) && d < TUNE.wolfSight) moveMonster(m, false);
    }
    refresh();
  }
  function moveMonster(m, away) {
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].sort((a, b) => {
      const da = distance({ x: m.x + a[0], y: m.y + a[1] }, s), db = distance({ x: m.x + b[0], y: m.y + b[1] }, s);
      return away ? db - da : da - db;
    });
    const r = regionOf(s);
    for (const [dx, dy] of dirs) {
      const p = { x: m.x + dx, y: m.y + dy }, d = distance(p, s);
      if (!walkable(r, p.x, p.y) || ['~', '^'].includes(tileAt(r, p.x, p.y)) || d === 0 || living(r).some(w => w !== m && distance(w, p) === 0)) continue;
      if (s.lit && m.kind === 'wolf' && d <= TUNE.lightRadius) continue;
      if (away ? d > distance(m, s) : d < distance(m, s)) { m.x = p.x; m.y = p.y; break; }
    }
  }
  function step(dx, dy, sliding = false) {
    const r = regionOf(s), x = s.x + dx, y = s.y + dy, t = tileAt(r, x, y);
    if (!walkable(r, x, y)) { say('Solid rock. No turn spent.'); return false; }
    const m = living(r).find(m => m.x === x && m.y === y);
    if (m) { attack(m); return true; }
    if (t === '^' && !s.gear.rope) { hurt(TUNE.fallDamage, 'falling into a cliff crevasse without a rope'); return true; }
    s.x = x; s.y = y;
    if (t === '~') hurt(s.returning ? 5 : 3, s.returning ? 'swept by the swollen river' : 'freezing water');
    if (t === ',') hurt(1, 'wading the cold ford');
    if (!s.outcome) collect();
    if (!sliding && ['_', ':'].includes(t) && !s.gear.crampons && !s.outcome) {
      say('No crampons: you slide across the ice!', 'warn');
      let sx = dx, sy = dy;
      if (rng.chance(TUNE.slipVeer)) [sx, sy] = [-dy, dx];
      for (let i = 0; i < 2 && !s.outcome; i++) if (!step(sx, sy, true)) break;
    }
    return true;
  }
  function act(action) {
    if (s.outcome) return false;
    let used = false;
    if (Array.isArray(action)) used = step(action[0], action[1]);
    else if (typeof action === 'number') used = choice(action);
    else if (action === 'wait') { say('You listen to the mountain.'); used = true; }
    else if (action === 'herb') {
      if (s.bag.herb && s.hp < PLAYER.hp) { s.bag.herb--; s.hp = Math.min(PLAYER.hp, s.hp + TUNE.herbHeal); say('You eat an herb: +6 HP.', 'good'); used = true; }
      else say('No herb needed or none left.');
    } else if (action === 'lamp') {
      if (s.gear.lantern && s.oil) { s.lit = !s.lit; say(s.lit ? 'Lantern lit. Wolves fear its glow.' : 'Lantern shuttered. Saving oil.'); used = true; }
    } else if (action === 'bell') used = bell();
    else if (action === 'use') {
      const r = regionOf(s);
      if (!s.returning && r.objective && distance(s, r.objective) <= 1) {
        if (s.quest === 'relic' && s.gear.spear) { complete(); used = true; }
        else say(s.quest === 'relic' ? 'The altar seal needs the Silver Spear.' : 'Use the encounter choices, or ring B.');
      } else if (s.x === 52 && s.region < 8) { s.region++; s.x = 1; s.y = 14; used = true; }
      else if (s.x === 1 && s.region > 0) { s.region--; s.x = 52; s.y = 14; used = true; }
      else say('Stand on < or > and press E to travel. At the altar, E breaks its seal.');
      if (used) { s.furthest = Math.max(s.furthest, s.region + 1); say(REGIONS[s.region].intro); collect(); }
    }
    if (used) tick();
    refresh(); return used;
  }
  say(REGIONS[0].intro); say(`SIGNPOST: ${QUESTS[quest].clue}`); refresh();
  return { state: s, act };
}
export function walkable(r, x, y) { return !['#', undefined].includes(tileAt(r, x, y)); }
export function isSleeping(s) { return s.turns % (TUNE.trollAwake + TUNE.trollAsleep) >= TUNE.trollAwake; }
export function vision(s) {
  if (s.region === 5 && s.returning) return TUNE.blizzardVision;
  if (s.region === 5 && s.x >= 29) return s.lit ? TUNE.lanternVision : TUNE.darkVision;
  return Infinity;
}
export function options(s) {
  const m = s.encounter;
  if (!m) return [];
  const table = {
    goat: ['1 Push past (-2 HP)', '2 Toss a pebble (1 pebble)', '3 Offer herb (1 herb)'],
    wolf: [`1 Bait pack (1 bait / ${m.distracted ? `${m.distracted} turns left` : '10 turns'})`, '2 Raise lantern (needs oil)'],
    troll: [`1 Pay toll (${TUNE.toll} gold)`, `2 Wait / sneak (${isSleeping(s) ? 'ASLEEP: safe now' : `sleeps in ${TUNE.trollAwake - s.turns % (TUNE.trollAwake + TUNE.trollAsleep)} turns`})`],
    lynx: ['1 Feed it (1 bait)', '2 Throw pebble (6 turns distraction)'],
    wraith: ['1 Ring bell (only way to banish)'],
    drowned: [`1 Ring bell (${m.rings}/3 notes sung)`],
    beast: [`1 Throw bait (${m.fed}/3 fed)`],
  };
  return [...table[m.kind], '4 Attack (or bump into foe)', 'Move away to retreat / reposition'];
}
