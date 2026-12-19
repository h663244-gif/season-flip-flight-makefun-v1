// Season-Flip Flight — make.fun "Make the best flight game" entry (Node 22,
// standard library only). The game is this directory's game/ folder: plain
// static files a desktop browser loads offline (chase-view flight where every
// ring flips the season and its physics; 720 procedural sky routes, 48 season
// rings, 60 island hops). This program hands it in: it copies game/ and
// screenshots/ from beside this file to /output (or MAKEFUN_OUTPUT_DIR) and
// writes dossier.json with the vendored make.fun library.
//
//   node serve.ts                                  # play locally
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// ---- Preflight: fail loudly here rather than in the grader. ----
// 1. Screenshots: 3-4 real JPEGs, each within the scorer's 256 KiB cap.
const shots = readdirSync(join(here, 'screenshots')).filter((n) => /\.jpe?g$/i.test(n)).sort();
console.log(`preflight: ${shots.length} screenshots (${shots.join(', ')})`);
if (shots.length < 3 || shots.length > 4) throw new Error(`expected 3-4 screenshots, found ${shots.length}`);
for (const name of shots) {
  const path = join(here, 'screenshots', name);
  const bytes = statSync(path).size;
  const head = readFileSync(path).subarray(0, 3);
  const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
  console.log(`preflight: screenshots/${name} ${bytes} bytes${isJpeg ? '' : ' (NOT a JPEG!)'}`);
  if (!isJpeg) throw new Error(`screenshots/${name} is not a JPEG`);
  if (bytes > 262144) throw new Error(`screenshots/${name} is ${bytes} bytes, over the 256 KiB cap`);
}
// 2. The game must make zero network requests: no URLs, fetch or WebSocket
//    anywhere under game/.
function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]);
}
if (!existsSync(join(here, 'game', 'index.html'))) throw new Error('game/index.html is missing');
for (const file of walk(join(here, 'game'))) {
  const text = readFileSync(file, 'utf8');
  if (/https?:\/\/|fetch\s*\(|WebSocket/.test(text)) {
    throw new Error(`${file} contains a network reference; the game must play offline`);
  }
}
console.log('preflight: game/ has no network references');
// 3. The advertised content numbers must be real: run the game's own catalog
//    generator and count what it produces.
const catalog = await import(pathToFileURL(join(here, 'game', 'src', 'route-catalog.js')).href);
const counts = catalog.CATALOG.counts;
console.log(`preflight: catalog counts ${JSON.stringify(counts)}`);
const expected = { chains: 12, routes: 720, ringKinds: 48, islandHopsPerChain: 60, islands: 720 };
for (const [key, value] of Object.entries(expected)) {
  if (counts[key] !== value) throw new Error(`catalog ${key} is ${counts[key]}, title advertises ${value}`);
}
console.log('preflight: 720 sky routes, 48 season rings, 60 island hops verified');

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps: text_max_bytes shapes the dossier bytes; the others
// refuse an entry the scorer would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier.json written');
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: buildDossier refuses this entry: ${err.message}`);
  process.exitCode = 1;
}
