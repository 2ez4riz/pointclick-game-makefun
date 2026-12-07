// "The Lighthouse Keeper's Last Night" — make.fun entrypoint.
//
// This script hands the game in: it copies this project's game/ and
// screenshots/ into the output directory (MAKEFUN_OUTPUT_DIR, or /output
// when the variable is unset) and writes dossier.json there, the summary
// the judge reads, built by the vendored make.fun library.
//
// The run is deterministic on purpose: the output directory's old game/
// and screenshots/ are removed first, so a stale file from an earlier run
// can never leak into the entry, and two runs over the same inputs write
// byte-identical dossier.json files.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play the game locally with `node serve.ts` (http://localhost:8080).

import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// The scorer's caps for this bounty (gate.json): the text cap shapes the
// dossier bytes; the rest refuse an entry the scorer would refuse anyway
// (more than 4 screenshots or one over 256 KiB; more than 993 files in
// game/ or 48 MiB of game files in all, or a path under game/ over
// 1000 bytes).
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const PROJECT_DIR = fileURLToPath(new URL('.', import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/**
 * Fail fast on the mistakes a builder can fix by hand, before anything is
 * copied: the output directory must not be the project itself, nor sit
 * inside game/ or screenshots/ (copying a tree into itself would recurse);
 * a plain `out/` folder next to game/ is fine. game/index.html must exist,
 * and screenshots/ must hold 3 or 4 images.
 */
function preflight(outDir: string): void {
  const project = resolve(PROJECT_DIR);
  const out = resolve(outDir);
  const inside = (dir: string): boolean => out === dir || out.startsWith(dir + sep);
  if (out === project || inside(join(project, 'game')) || inside(join(project, 'screenshots'))) {
    throw new Error(`main.ts: MAKEFUN_OUTPUT_DIR (${outDir}) must not be the project itself or inside game/ or screenshots/`);
  }
  if (!existsSync(join(PROJECT_DIR, 'game', 'index.html'))) {
    throw new Error('main.ts: game/index.html is missing — the game builder has not landed it yet');
  }
  const shotsDir = join(PROJECT_DIR, 'screenshots');
  if (!existsSync(shotsDir)) throw new Error('main.ts: screenshots/ is missing — capture the 4 shots first');
  const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.'));
  if (shots.length < 3 || shots.length > 4) {
    throw new Error(`main.ts: screenshots/ holds ${shots.length} images, need 3 or 4`);
  }
}

/** Replace `dest` with an exact copy of the directory `src`. */
function replaceTree(src: string, dest: string): void {
  if (!existsSync(src)) {
    throw new Error(`main.ts: ${src} is missing — nothing to hand in`);
  }
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dest, { recursive: true });
  cpSync(src, dest, { recursive: true });
}

/** Count the files under `dir` (recursively) and add up their bytes. */
function tally(dir: string): { files: number; bytes: number } {
  let files = 0;
  let bytes = 0;
  const walk = (d: string): void => {
    for (const entry of readdirSync(d, { withFileTypes: true })) {
      const path = join(d, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile()) {
        files += 1;
        bytes += statSync(path).size;
      }
    }
  };
  walk(dir);
  return { files, bytes };
}

/**
 * A short, human-readable diagnosis when buildDossier refuses the entry:
 * the checks a builder can fix by hand (missing index.html, an empty or
 * oversized screenshots/ folder), followed by buildDossier's own words.
 */
function refusalNote(outDir: string, err: Error): string {
  const lines: string[] = [`main.ts: no dossier.json written: ${err.message}`];
  const index = join(outDir, 'game', 'index.html');
  if (!existsSync(index)) lines.push('  - game/index.html is missing (the page a browser opens)');
  const shotsDir = join(outDir, 'screenshots');
  if (!existsSync(shotsDir)) {
    lines.push('  - screenshots/ is missing (3 or 4 JPEGs, the first by name the cover)');
  } else {
    const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.')).sort();
    if (shots.length === 0) lines.push('  - screenshots/ holds no image');
    for (const name of shots) {
      const bytes = statSync(join(shotsDir, name)).size;
      if (bytes > 262144) lines.push(`  - screenshots/${name} is ${bytes} bytes (max 262144)`);
    }
  }
  return lines.join('\n');
}

function run(): void {
  preflight(OUTPUT_DIR);
  mkdirSync(OUTPUT_DIR, { recursive: true });
  replaceTree(join(PROJECT_DIR, 'game'), join(OUTPUT_DIR, 'game'));
  replaceTree(join(PROJECT_DIR, 'screenshots'), join(OUTPUT_DIR, 'screenshots'));

  let dossier: string;
  try {
    dossier = buildDossier(OUTPUT_DIR, CAPS);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(refusalNote(OUTPUT_DIR, err));
      process.exitCode = 1;
      return;
    }
    throw err;
  }
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier);

  const game = tally(join(OUTPUT_DIR, 'game'));
  const shots = readdirSync(join(OUTPUT_DIR, 'screenshots')).filter((n) => !n.startsWith('.')).length;
  const dossierSha = createHash('sha256').update(dossier, 'utf8').digest('hex');
  console.log(
    `main.ts: entry written to ${OUTPUT_DIR} — game/ ${game.files} files, ${game.bytes} bytes; ` +
      `${shots} screenshots; dossier.json ${Buffer.byteLength(dossier, 'utf8')} bytes (sha256 ${dossierSha})`,
  );
}

run();
