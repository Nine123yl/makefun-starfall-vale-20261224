// Starfall Vale hand-in program for Node 22.
//
// The playable game is a folder of static browser files. This program copies
// that folder and its screenshots into the grader's output directory, then
// asks the vendored make.fun library to build the dossier the judge reads.
// MAKEFUN_OUTPUT_DIR replaces /output for local checks.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, type DossierCaps } from "./vendor/makefun-game.ts";

const repositoryRoot = fileURLToPath(new URL(".", import.meta.url));
const outputRoot = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const gameSource = join(repositoryRoot, "game");
const screenshotSource = join(repositoryRoot, "screenshots");
const gameDestination = join(outputRoot, "game");
const screenshotDestination = join(outputRoot, "screenshots");

const dossierCaps: DossierCaps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
  game_path_max_bytes: 1_000,
};

function copyEntryFolder(source: string, destination: string): void {
  // A local preview may reuse an output folder. Clearing only the two folders
  // this program owns prevents stale screenshots or scripts entering a dossier.
  rmSync(destination, { recursive: true, force: true });
  mkdirSync(destination, { recursive: true });
  if (existsSync(source)) {
    cpSync(source, destination, { recursive: true, force: true });
  }
}

if (!existsSync(join(gameSource, "index.html"))) {
  throw new Error("Starfall Vale hand-in is missing game/index.html");
}

mkdirSync(outputRoot, { recursive: true });
copyEntryFolder(gameSource, gameDestination);
copyEntryFolder(screenshotSource, screenshotDestination);

const dossier = buildDossier(outputRoot, dossierCaps);
writeFileSync(join(outputRoot, "dossier.json"), dossier);
