// Mina and the Tide Clock — make.fun entry hand-in (Node 22, stdlib only).
// Copies this repo's game/ and screenshots/ into the output directory and
// writes dossier.json there with the vendored make.fun library, so the
// judge reads exactly the files this repository ships. The game itself:
// a painted dusk pier with a walking character, eight usable hotspots,
// branching dialogue with an NPC who remembers (spectacles, promises),
// a four-item inventory, a story puzzle chain (oil → wind → set the
// hands to HIGH TIDE 6:40 → bell → lanterns) with visible checklist
// progress, and cursor labels that name every pairing.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Local play: node serve.ts  →  http://localhost:8080

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The output directory is a mounted volume in the grader: create it if
// needed, but never remove it — only ever add our files inside it.
mkdirSync(outDir, { recursive: true });
cpSync(join(repoDir, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoDir, 'screenshots'))) {
  cpSync(join(repoDir, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// The sealed scorer's caps, mirrored so a local run refuses exactly what
// the grader would refuse: at most 4 screenshots of 256 KiB each, at most
// 993 game files totalling 48 MiB, and no game path over 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  const gameCount = listFiles(join(outDir, 'game')).length;
  const shotCount = listFiles(join(outDir, 'screenshots')).length;
  console.log(`dossier.json written (${gameCount} game files, ${shotCount} screenshots)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`dossier refused: ${err.message}`);
  console.error(refusalReport(outDir, caps));
  process.exitCode = 1;
}

// ---- refusal report: every cap breach, one per line ----

function listFiles(root: string): string[] {
  const found: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) found.push(full);
    }
  };
  if (existsSync(root)) walk(root);
  return found;
}

function refusalReport(out: string, caps: DossierCaps): string {
  const lines: string[] = [];
  const shots = listFiles(join(out, 'screenshots'));
  if (caps.screenshots && shots.length > caps.screenshots.max) {
    lines.push(`dossier cap: screenshots.max — ${shots.length} screenshots, cap ${caps.screenshots.max}`);
  }
  for (const shot of shots) {
    const size = statSync(shot).size;
    if (caps.screenshots && size > caps.screenshots.max_bytes) {
      lines.push(`dossier cap: screenshots.max_bytes — ${relative(out, shot)} is ${size} bytes, cap ${caps.screenshots.max_bytes}`);
    }
  }
  const gameFiles = listFiles(join(out, 'game'));
  if (caps.game_max_files !== undefined && gameFiles.length > caps.game_max_files) {
    lines.push(`dossier cap: game_max_files — ${gameFiles.length} files, cap ${caps.game_max_files}`);
  }
  let total = 0;
  for (const file of gameFiles) {
    total += statSync(file).size;
    const rel = relative(join(out, 'game'), file);
    const pathBytes = Buffer.byteLength(rel, 'utf8');
    if (caps.game_path_max_bytes !== undefined && pathBytes > caps.game_path_max_bytes) {
      lines.push(`dossier cap: game_path_max_bytes — ${rel} is ${pathBytes} bytes, cap ${caps.game_path_max_bytes}`);
    }
  }
  if (caps.game_max_bytes !== undefined && total > caps.game_max_bytes) {
    lines.push(`dossier cap: game_max_bytes — game files total ${total} bytes, cap ${caps.game_max_bytes}`);
  }
  if (lines.length === 0) lines.push('dossier: refused for a reason outside the size caps — see the refusal above');
  return lines.join('\n');
}
