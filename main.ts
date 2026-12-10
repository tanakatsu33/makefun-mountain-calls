// Assemble a static expedition for the make.fun reader. No build step or network needed.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
const source = fileURLToPath(new URL('.', import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
try {
  mkdirSync(destination, { recursive: true });
  for (const folder of ['game', 'screenshots']) {
    mkdirSync(join(destination, folder), { recursive: true });
    if (existsSync(join(source, folder))) {
      cpSync(join(source, folder), join(destination, folder), { recursive: true });
    }
  }
  const dossier = buildDossier(destination, caps);
  writeFileSync(join(destination, 'dossier.json'), dossier);
  console.log(`When the Mountain Calls: wrote ${join(destination, 'dossier.json')} (${dossier.byteLength} bytes)`);
} catch (error) {
  console.error(`When the Mountain Calls: export failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
