// Real-rule screenshot pilot. It knows the map, but can only change it through world.act.
// No teleports, inventory injection, HP edits, or synthetic quest/result flags.
import { MAP, QUESTS, GEAR } from './config.js';
import { regionOf, living, walkable, tileAt, distance } from './world.js';

/** Breadth-first route, re-planned after every turn (moving packs can change occupancy). */
export function route(s, goal, allowWater = false, throughFoes = false) {
  const r = regionOf(s), start = s.y * MAP.cols + s.x;
  const queue = [start], prev = new Map([[start, null]]);
  let found = null;
  for (let head = 0; head < queue.length; head++) {
    const id = queue[head], p = { x: id % MAP.cols, y: Math.floor(id / MAP.cols) };
    if (goal(p)) { found = id; break; }
    for (const [dx, dy] of [[1, 0], [0, -1], [0, 1], [-1, 0]]) {
      const x = p.x + dx, y = p.y + dy, next = y * MAP.cols + x, t = tileAt(r, x, y);
      if (prev.has(next) || !walkable(r, x, y) || (!allowWater && ['~', ','].includes(t)) || (t === '^' && !s.gear.rope)) continue;
      if (!throughFoes && living(r).some(m => m.x === x && m.y === y)) continue;
      prev.set(next, id); queue.push(next);
    }
  }
  if (found === null) return null;
  if (found === start) return [];
  while (prev.get(found) !== start) found = prev.get(found);
  return [found % MAP.cols - s.x, Math.floor(found / MAP.cols) - s.y];
}
function prepare(world) {
  const s = world.state, r = regionOf(s);
  if (s.hp <= 13 && s.bag.herb) { world.act('herb'); return true; }
  const spirit = living(r).find(m => ['wraith', 'drowned'].includes(m.kind) && distance(s, m) <= 2);
  if (spirit && s.gear.bell) { world.act('bell'); return true; }
  const needLight = living(r).some(m => m.kind === 'wolf' && distance(s, m) < 12) || (s.region === 5 && s.x >= 27);
  if (s.gear.lantern && s.oil && needLight !== s.lit) { world.act('lamp'); return true; }
  const m = s.encounter;
  if (!m) return false;
  if (m.kind === 'goat') { world.act(s.bag.pebble ? 2 : 1); return true; }
  if (m.kind === 'troll') { world.act(s.bag.gold >= 5 ? 1 : 2); return true; }
  if (m.kind === 'beast') { world.act(s.bag.bait ? 1 : 4); return true; }
  if (m.kind === 'lynx') { world.act(s.bag.bait ? 1 : 4); return true; }
  if (m.kind === 'wolf' && !s.lit && m.distracted === 0) { world.act(s.bag.bait ? 1 : 4); return true; }
  return false;
}
export function navigate(world, goal, allowWater = false) {
  for (let i = 0; i < 5000; i++) {
    const s = world.state;
    if (goal(s)) return;
    if (s.outcome) throw new Error(`Pilot run ended: ${s.cause}`);
    if (prepare(world)) continue;
    // A blocked bridge is an encounter to solve, not an unreachable map.
    // The next adjacent turn invokes prepare; any remaining bump is a real attack.
    const step = route(s, goal, allowWater) ?? route(s, goal, allowWater, true);
    if (!step?.length) throw new Error(`Pilot has no route: region ${s.region + 1}, ${s.x},${s.y}`);
    world.act(step);
  }
  throw new Error('Pilot exceeded route budget');
}
function travel(world, region) {
  while (world.state.region !== region) {
    const east = world.state.region < region;
    navigate(world, p => p.x === (east ? 52 : 1) && p.y === 14);
    world.act('use');
  }
}
export function stageShot(name, world) {
  const s = world.state;
  navigate(world, p => p.x === 3 && p.y === 14);
  if (name === 'start') return;
  const goat = regionOf(s).monsters.find(m => m.kind === 'goat');
  navigate(world, p => distance(p, goat) === 1);
  if (name === 'encounter') return;
  if (name === 'end') {
    travel(world, 1);
    // Deliberately wade off the bridge into freezing water. Death is dealt by terrain.
    navigate(world, p => p.x === 24 && p.y === 10, true);
    for (let i = 0; i < 40 && !s.outcome; i++) world.act([0, s.y === 10 ? 1 : -1]);
    if (s.outcome !== 'dead') throw new Error('End scene did not die under real rules');
    return;
  }
  // Read quest metadata: seed 7 is not assumed to select any particular call.
  const target = QUESTS[s.quest].region;
  for (let index = 0; index <= target; index++) {
    travel(world, index);
    for (const [key, gear] of Object.entries(GEAR)) if (gear.region === index) {
      const cache = regionOf(s).caches.find(c => c.key === key);
      navigate(world, p => p.x === cache.x && p.y === cache.y);
    }
  }
  const objective = regionOf(s).objective;
  navigate(world, p => distance(p, objective) <= 1);
  for (let i = 0; i < 30 && !s.returning; i++) {
    if (!prepare(world)) world.act('use');
  }
  if (!s.returning) throw new Error('Pilot failed to fulfil the actual quest');
  // Move west on the changed pass, until the new rockfall and traverse are in view.
  navigate(world, p => p.x === 33 && p.y === regionOf(s).spine[33]);
}
