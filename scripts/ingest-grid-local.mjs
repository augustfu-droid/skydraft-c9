#!/usr/bin/env node
/**
 * SkyDraft C9 — Local Official GRID Starter Repo Indexer (Zero Data Redistribution).
 *
 * Reads official Cloud9 x JetBrains hackathon metadata from `$STL_DATA_DIR`
 * (defaults to `../stl-hackathon-2026-grid-starter`, kept strictly OUTSIDE this repo)
 * and writes a local summary JSON to gitignored `.local-grid-cache/summary.json`.
 *
 * Usage:
 *   STL_DATA_DIR=../stl-hackathon-2026-grid-starter node scripts/ingest-grid-local.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseGridMetaCsv } from '../src/core/grid-connector.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const dataDir = path.resolve(
  repoRoot,
  process.env.STL_DATA_DIR || '../stl-hackathon-2026-grid-starter'
);

const gamesPath = path.join(dataDir, 'meta', 'games.csv');
const rostersPath = path.join(dataDir, 'meta', 'rosters.csv');

if (!fs.existsSync(gamesPath) || !fs.existsSync(rostersPath)) {
  console.log('[SkyDraft C9] Local official GRID starter repo not found at:', dataDir);
  console.log('To ingest official 2025-2026 LoL data locally (without committing any licensed data):');
  console.log('  1. Clone https://github.com/cloud9esports/stl-hackathon-2026-grid-starter next to skydraft-c9/');
  console.log('  2. Re-run: node scripts/ingest-grid-local.mjs');
  console.log('  3. Or select meta/games.csv + meta/rosters.csv / events_*_grid.jsonl directly in Tab 3.');
  process.exit(0);
}

const gamesCsv = fs.readFileSync(gamesPath, 'utf8');
const rostersCsv = fs.readFileSync(rostersPath, 'utf8');
const result = parseGridMetaCsv({ gamesCsv, rostersCsv });

const cacheDir = path.join(repoRoot, '.local-grid-cache');
fs.mkdirSync(cacheDir, { recursive: true });
const outPath = path.join(cacheDir, 'summary.json');
fs.writeFileSync(outPath, JSON.stringify(result, null, 2), 'utf8');

console.log(
  `[SkyDraft C9] Indexed ${result.gamesParsed} valid LoL games across ${result.teamsCount} teams (${result.invalidRowsSkipped} non-LoL/invalid rows skipped).`
);
console.log('[SkyDraft C9] Saved local gitignored cache to:', outPath);
