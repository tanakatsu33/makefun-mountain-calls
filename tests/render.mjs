// Canvas API smoke test, not a browser screenshot or visual approval.
import assert from 'node:assert/strict';
import { createWorld } from '../game/src/world.js';
import { createRenderer } from '../game/src/render.js';
import { stageShot } from '../game/src/shots.js';
globalThis.window = { innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1 };
let calls = [];
const ctx = {
  setTransform() {}, fillRect() {}, strokeRect() {},
  fillText(str, x, y) {
    const size = Number.parseFloat(this.font);
    calls.push({ str, x, y });
    assert.ok(x >= 0 && y >= 0 && y + size <= 800, `Text outside viewport: ${str}`);
    assert.ok(x + str.length * size * 0.61 <= 1280, `Text wider than viewport: ${str}`);
  },
};
const canvas = { getContext: () => ctx };
const renderer = createRenderer(canvas);
for (const name of ['title', 'start', 'encounter', 'return', 'end', 'help']) {
  const world = createWorld(7);
  if (!['title', 'help'].includes(name)) stageShot(name, world);
  calls = []; renderer.draw(world.state, ['title', 'help'].includes(name) ? name : 'play');
  assert.ok(calls.some(c => c.str.includes('SEED 7')));
  assert.ok(calls.some(c => c.str.startsWith('HP ')));
  if (['title', 'help', 'end'].includes(name)) assert.ok(calls.some(c => c.str.includes('No external assets')));
  console.log(`Canvas draw ${name}: OK (${calls.length} text calls)`);
}
