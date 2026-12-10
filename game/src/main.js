import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const requested = Number(params.get('seed') ?? '7');
let seed = Number.isFinite(requested) ? requested >>> 0 : 7;
let world = createWorld(seed), screen = 'title';
const renderer = createRenderer(document.getElementById('game'));
const status = document.getElementById('status');
function restart(newSeed = seed) { seed = newSeed; world = createWorld(seed); screen = 'play'; }
const shot = params.get('shot');
if (shot) {
  try { stageShot(shot, world); screen = 'play'; }
  catch (err) { window.__shotError = String(err); console.error(err); }
} else createInput(action => {
  if (action === 'new') { restart((seed + 1) >>> 0); return; }
  if (action === 'retry' || (action === 'confirm' && world.state.outcome)) { restart(); return; }
  if (action === 'help') { screen = screen === 'help' ? 'play' : 'help'; return; }
  if (screen === 'title' && action === 'confirm') { screen = 'play'; return; }
  if (screen === 'play') world.act(action);
});
let painted = 0, lastStatus = '';
function frame() {
  renderer.draw(world.state, screen);
  const s = world.state;
  const announcement = `Seed ${s.seed}. Region ${s.region + 1}. HP ${s.hp}. Turn ${s.turns}. ${s.log.at(-1)?.text ?? ''} ${s.outcome ?? ''}`;
  if (announcement !== lastStatus) { status.textContent = announcement; lastStatus = announcement; }
  if (shot && ++painted === 2 && !window.__shotError) window.__shotReady = true;
  requestAnimationFrame(frame);
}
// Exposed read-only by convention for local diagnostics, not a second game implementation.
window.mountain = { get world() { return world; } };
requestAnimationFrame(frame);
