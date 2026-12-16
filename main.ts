// The Midnight Signal Box — hand-in program (Node 22, standard library only).
// The game itself is the static site under game/ (open game/index.html in a
// desktop browser; it plays offline with keyboard and mouse). This program
// copies game/ and screenshots/ beside it into /output — or into
// MAKEFUN_OUTPUT_DIR outside the grader — and writes /output/dossier.json
// with the kit's vendored buildDossier, byte for byte as the gate rebuilds it.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps for this bounty: dossier text, screenshot count/size,
// and the game tree limits that share /output's own entry cap.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log('The Midnight Signal Box: game/, screenshots/ and dossier.json written to', out);
