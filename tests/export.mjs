// Integration test: fixture images exist ONLY in a temporary output tree, never screenshots/.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const out = mkdtempSync(join(tmpdir(), 'mountain-dossier-'));
const run = () => spawnSync(process.execPath, [join(root, 'main.ts')], { cwd: root, env: { ...process.env, MAKEFUN_OUTPUT_DIR: out }, encoding: 'utf8' });
let result = run();
assert.equal(result.status, 1, result.stderr);
assert.match(result.stderr, /screenshots\/ holds no image/);
console.log('Empty screenshots: correctly exits 1 with reason.');
// Real 1x1 PNG, strictly a dossier-validator fixture, NOT a captured game screenshot.
const pixel = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aX1sAAAAASUVORK5CYII=', 'base64');
writeFileSync(join(out, 'screenshots', 'validator-fixture.png'), pixel);
result = run();
assert.equal(result.status, 0, result.stderr);
const dossier = JSON.parse(readFileSync(join(out, 'dossier.json'), 'utf8'));
assert.equal(dossier.schema, 'makefun/dossier/v1');
assert.equal(dossier.images.length, 1);
assert.match(dossier.text, /When the Mountain Calls/);
assert.doesNotMatch(dossier.text, /\[Cut at/);
assert.equal(readFileSync(join(root, 'game/src/world.js'), 'utf8'), readFileSync(join(out, 'game/src/world.js'), 'utf8'));
assert.equal(readdirSync(join(root, 'screenshots')).filter(n => !n.startsWith('.')).length, 0);
console.log(result.stdout.trim());
console.log('Dossier schema, copied game, full sources, and untouched empty screenshots: OK.');
