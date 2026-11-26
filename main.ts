// Nest Egg — hand-in program for the make.fun "best household budget site" bounty.
//
// Node 22, standard library only. It takes the site in app/ and the screenshots
// in screenshots/ from this repository and lays them out in /output (or in the
// directory MAKEFUN_OUTPUT_DIR names when run outside the grader), then writes
// /output/dossier.json with the vendored make.fun library — the summary the
// judge reads: the screenshots, the first load's files and bytes, and the source.
//
// The site itself is plain static files: app/index.html opens in desktop Chrome
// and on a phone and works with no network request. Run it twice and the two
// outputs must be byte-identical.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function fail(message) {
  throw new Error("main.ts: " + message);
}

function checkInputs() {
  const appDir = join(repoRoot, "app");
  const shotsDir = join(repoRoot, "screenshots");
  if (!existsSync(join(appDir, "index.html"))) fail("app/index.html is missing");
  if (!existsSync(shotsDir)) fail("screenshots/ is missing");
  const shots = readdirSync(shotsDir)
    .filter((name) => !name.startsWith("."))
    .filter((name) => statSync(join(shotsDir, name)).isFile());
  if (shots.length < 3 || shots.length > 4) {
    fail("screenshots/ must hold 3 or 4 images, found " + shots.length);
  }
  for (const name of shots) {
    const bytes = statSync(join(shotsDir, name)).size;
    if (bytes > 262144) fail("screenshot " + name + " is over 256 KiB (" + bytes + " bytes)");
  }
  return shots;
}

function copyTree(source, target) {
  mkdirSync(target, { recursive: true });
  cpSync(source, target, { recursive: true });
}

function main() {
  const shots = checkInputs();
  mkdirSync(outputDir, { recursive: true });
  copyTree(join(repoRoot, "app"), join(outputDir, "app"));
  copyTree(join(repoRoot, "screenshots"), join(outputDir, "screenshots"));

  // The scorer's own caps: the text cap shapes the dossier's bytes; the rest
  // refuse an entry the scorer would refuse (more than 4 screenshots or one
  // over 256 KiB; more than 993 files/directories in app/, or 16 MiB of app).
  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  });
  writeFileSync(join(outputDir, "dossier.json"), dossier);
  console.log(
    "Nest Egg handed in: " + shots.length + " screenshots, dossier " +
    Buffer.byteLength(dossier, "utf8") + " bytes -> " + outputDir,
  );
}

main();
