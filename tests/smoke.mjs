// Run with Node 22: node --experimental-default-type=module tests/smoke.mjs
import assert from 'node:assert/strict';
import { createWorld, distance, regionOf, tileAt, vision, options } from '../game/src/world.js';
import { stageShot, navigate } from '../game/src/shots.js';
import { QUESTS, TUNE } from '../game/src/config.js';

const seen = new Set();
for (const seed of [7, 1, 2, 3, 4, 5, 6, 8, 9, 10]) {
  const world = createWorld(seed), s = world.state;
  const replay = createWorld(seed);
  assert.equal(JSON.stringify(s), JSON.stringify(replay.state), 'seed determinism');
  seen.add(s.quest);
  assert.equal(s.regions.filter(r => r.objective).length, 1, 'exactly one objective');
  stageShot('return', world);
  assert.ok(s.returning && !s.outcome);
  assert.equal(s.region, QUESTS[s.quest].region);
  assert.ok(s.gear[QUESTS[s.quest].key], 'pilot picked up quest equipment');
  assert.equal(tileAt(regionOf(s), 30, 14), '#');
  assert.equal(tileAt(regionOf(s), 30, 8), '.', 'actual open detour');
  assert.ok(s.regions.every(r => r.changed));
  assert.equal(tileAt(s.regions[1], 25, 21), '~', 'ford floods');
  const t = s.turns;
  while (s.region > 0) {
    navigate(world, p => p.x === 1 && p.y === 14);
    world.act('use');
    if (s.region === 5) assert.equal(vision(s), TUNE.blizzardVision);
  }
  navigate(world, p => p.x === 2 && p.y === 14);
  assert.equal(s.outcome, 'won');
  assert.ok(s.turns > t, 'must walk home, not auto-win on quest');
  const frozen = JSON.stringify(s); world.act('wait'); assert.equal(JSON.stringify(s), frozen);
  console.log(`seed ${seed}: ${s.quest}, equipment found, changed pass traversed, WON in ${s.turns}`);
}
assert.equal(seen.size, 3);
for (const name of ['start', 'encounter', 'end']) {
  const world = createWorld(7), s = world.state;
  stageShot(name, world);
  if (name === 'start') { assert.equal(s.region, 0); assert.equal(distance(s, { x: 3, y: 13 }), 1); }
  if (name === 'encounter') {
    assert.equal(s.encounter.kind, 'goat'); assert.equal(options(s).length, 5);
    const turns = s.turns, herbs = s.bag.herb;
    assert.equal(s.bag.pebble, 0);
    world.act(2); assert.equal(s.turns, turns, 'missing resource does not consume a turn');
    world.act(3); assert.equal(s.bag.herb, herbs - 1); assert.equal(s.hp, 20);
    assert.equal(s.encounter, null, 'herb resolves goat peacefully');
  }
  if (name === 'end') {
    assert.equal(s.outcome, 'dead'); assert.equal(s.hp, 0); assert.equal(s.cause, 'freezing water');
    assert.ok(s.turns > 0 && s.furthest >= 2);
    const frozen = JSON.stringify(s); world.act('herb'); assert.equal(JSON.stringify(s), frozen);
  }
  console.log(`scene ${name}: OK (${s.turns} real turns)`);
}
{
  const w = createWorld(7), s = w.state; stageShot('encounter', w);
  const m = s.encounter, turns = s.turns, hp = m.hp;
  w.act([m.x - s.x, m.y - s.y]);
  assert.ok(m.hp < hp && s.turns === turns + 1, 'bump attack works');
  assert.ok(s.hp < 20, 'hostile goat retaliates');
  w.act(3); w.act('herb'); // Offering the only herb means it cannot also heal.
  assert.equal(s.bag.herb, 0);
}
console.log('All simulation / scene checks passed.');
