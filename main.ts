import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  readGameTree,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const MAX_SCREENSHOT_BYTES = 262144;
const MAX_SCREENSHOT_COUNT = 4;

interface ScreenshotReport {
  name: string;
  bytes: number;
  format: 'png' | 'jpeg' | 'unknown';
  oversize: boolean;
}

function detectImageFormat(bytes: Uint8Array): 'png' | 'jpeg' | 'unknown' {
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'png';
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'jpeg';
  }
  return 'unknown';
}

function inspectScreenshots(shotsDir: string): ScreenshotReport[] {
  if (!existsSync(shotsDir)) {
    console.warn(`Warning: screenshots directory not found at ${shotsDir}`);
    return [];
  }
  const names = readdirSync(shotsDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  const reports: ScreenshotReport[] = [];
  for (const name of names) {
    const fullPath = join(shotsDir, name);
    const size = lstatSync(fullPath).size;
    const raw = readFileSync(fullPath);
    const format = detectImageFormat(raw);
    const oversize = size > MAX_SCREENSHOT_BYTES;
    reports.push({ name, bytes: size, format, oversize });
  }

  console.log(`Screenshots inspected (${reports.length}/${MAX_SCREENSHOT_COUNT}):`);
  if (reports.length === 0) {
    console.warn('  Warning: screenshots/ is empty; at least 1 cover image (PNG or JPEG) is required.');
  } else {
    for (const r of reports) {
      const sizeNote = r.oversize ? ` [WARNING: exceeds ${MAX_SCREENSHOT_BYTES} byte cap]` : '';
      const fmtNote = r.format === 'unknown' ? ' [WARNING: not PNG/JPEG]' : ` (${r.format})`;
      console.log(`  - ${r.name}: ${r.bytes} bytes${fmtNote}${sizeNote}`);
    }
    if (reports.length > MAX_SCREENSHOT_COUNT) {
      console.warn(`  Warning: ${reports.length} screenshots exceed cap of ${MAX_SCREENSHOT_COUNT}.`);
    }
  }
  return reports;
}

function copyDirClean(src: string, dest: string): void {
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dest, { recursive: true });
  cpSync(src, dest, { recursive: true });
}

function main(): void {
  const entryDir = resolve(fileURLToPath(new URL('.', import.meta.url)));
  const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

  const srcGame = join(entryDir, 'game');
  const srcShots = join(entryDir, 'screenshots');
  const outGame = join(outputDir, 'game');
  const outShots = join(outputDir, 'screenshots');
  const outDossier = join(outputDir, 'dossier.json');

  mkdirSync(outputDir, { recursive: true });
  copyDirClean(srcGame, outGame);
  copyDirClean(srcShots, outShots);

  inspectScreenshots(outShots);

  try {
    const tree = readGameTree(outGame, {
      game_max_files: CAPS.game_max_files,
      game_max_bytes: CAPS.game_max_bytes,
      game_path_max_bytes: CAPS.game_path_max_bytes,
    });
    const dossierBytes = buildDossier(outputDir, CAPS);
    writeFileSync(outDossier, dossierBytes);

    console.log(
      `Bundle ready: ${tree.files.length} game files (${tree.totalBytes} bytes), dossier.json ${dossierBytes.length} bytes -> ${outputDir}`
    );
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`DossierError: ${err.message}`);
      process.exit(1);
    }
    throw err;
  }
}

main();
