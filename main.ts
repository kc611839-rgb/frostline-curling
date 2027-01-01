// Frostline Curling — entry program for the make.fun curling bounty.
//
// What this does, in order:
//   1. Works out where the hand-in goes: /output in the grader, or the
//      directory named by MAKEFUN_OUTPUT_DIR when run by hand.
//   2. Copies the playable game (game/) and its screenshots
//      (screenshots/) from this repository into that directory.
//   3. Builds dossier.json from the copied files with the kit library
//      and writes it beside them.
//
// Node 22 standard library only; the one import beyond node: builtins
// is the kit's own vendor/makefun-game.ts, kept byte for byte.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildDossier } from './vendor/makefun-game.ts';

// The repository root is wherever this file sits, so the program works
// no matter which directory it is launched from.
const repoRoot = dirname(fileURLToPath(import.meta.url));

// The grader collects /output; MAKEFUN_OUTPUT_DIR lets a local run
// point the same hand-in at a scratch folder instead.
function outputDirectory(): string {
  const override = process.env.MAKEFUN_OUTPUT_DIR;
  return override ? resolve(override) : '/output';
}

// Copy one repository folder into the output, replacing whatever a
// previous run left there so stale files never reach the judge.
function copyIntoOutput(folder: string, destination: string): void {
  cpSync(join(repoRoot, folder), join(destination, folder), {
    recursive: true,
    force: true,
  });
}

function main(): void {
  const destination = outputDirectory();
  mkdirSync(destination, { recursive: true });

  copyIntoOutput('game', destination);
  copyIntoOutput('screenshots', destination);

  // The caps are the bounty's own: 160 KiB of source text in the
  // dossier, at most 4 screenshots of 256 KiB each, and the game tree
  // bounded at 993 entries / 48 MiB.
  const dossier = buildDossier(destination, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(destination, 'dossier.json'), dossier);

  console.log(`Frostline Curling handed in to ${destination}`);
}

main();
