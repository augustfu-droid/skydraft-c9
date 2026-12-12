# AI-Powered Workflow Story — Building SkyDraft C9 with JetBrains WebStorm & AI Agents

> Submitted for **Cloud9 × JetBrains: Sky's The Limit Hackathon 2026** — *Bonus Prize: Best AI-Powered Workflow Story*

## 1. The Coaching Problem We Targeted
Professional League of Legends coaching staffs preparing for Bo5 **Fearless Draft** series routinely juggle four or five disconnected spreadsheets: one for prior-game pick lockouts, one for opponent Game 1 pick/ban tendencies, one for role-by-role comfort pools, and separate notes for early jungle pathing and Voidgrub/Dragon priority.

Our goal was to build **SkyDraft C9** (`https://augustfu-droid.github.io/skydraft-c9/`): a zero-backend, sub-millisecond coaching workbench that replaces spreadsheet chaos with an interactive Bo5 Fearless Draft simulator, a transparent 5-factor win-probability swing engine, an interactive SVG Summoner's Rift macro map, and an official **GRID Central Data GraphQL + `stl-hackathon-2026-grid-starter` JSONL / `meta/*.csv`** telemetry importer.

---

## 2. How JetBrains WebStorm + AI Accelerated Delivery

### A. Project Structure & Run Configurations in JetBrains WebStorm (`2026.3.1`, Build `263.8311.213`)
We structured `skydraft-c9` as a clean, zero-dependency ES Modules (`"type": "module"`) project configured directly for **JetBrains WebStorm 2026.3.1** (see committed `.idea/` directory):
- `.idea/modules.xml` & `.idea/skydraft-c9.iml`: Defines the WebStorm `WEB_MODULE` layout with `node_modules/` and binary `demo/` artifacts cleanly excluded from indexing.
- `.idea/jsLibraryMappings.xml`: Maps `Node.js Core` standard libraries (`node:test`, `node:assert/strict`, `node:http`, `node:fs`, `node:path`) so WebStorm's JavaScript language service resolves both browser ES modules and Node.js test runners with zero false positives.
- `.idea/inspectionProfiles/Project_Default.xml`: Enables strict `ES6UnusedImports`, `JSUnusedLocalSymbols`, and `JSUnresolvedReference` static checks across all engine modules.
- `.idea/runConfigurations/Run_Tests.xml` & `.idea/runConfigurations/Dev_Server.xml`: One-click WebStorm run configurations for `node --test test/skydraft.test.mjs` and the local preview server (`scripts/dev-server.mjs`).

### B. Iterative AI + Deterministic Verification Loop (Real Edge Cases Caught)
Rather than relying on opaque LLM chat responses for draft advice—which hallucinate patch statistics and cannot guarantee Fearless lockout integrity—we paired AI-assisted architecture & test generation with a **100% deterministic, auditable simulation engine**:
1. **State-Machine First (`src/core/fearless-engine.mjs`)**: Modeled the exact 20-step official pro pick/ban order (`BB1–RB3 → BP1–RP3 → RB4–BB5 → RP4–RP5`), strict cross-game Fearless lockouts, side swaps, and undo stacks—locked down by deterministic `node --test` assertions.
2. **Explainable 5-Factor Win Probability**: Decomposed win probability into explicit Side Advantage, Meta Strength, Player Comfort (`S/A/B`), Synergy & Damage Balance, Counter Matchups, and **Fearless Pool Squeeze Pressure**, so coaches always see *why* a ban or pick shifts win probability by `+Δ%`.
3. **Real Official GRID Starter-Repo Edge Case Caught (`src/core/grid-connector.mjs`)**: When auditing our parser against Cloud9's official `cloud9esports/stl-hackathon-2026-grid-starter` LoL schema (`events_*_grid.jsonl.zst` and `meta/*.csv`), we caught three real production pitfalls that would break naive JSONL parsers:
   - **Trailing empty `grid-ended-feed` snapshot**: In real GRID LoL feeds, the final `grid-ended-feed` event sets `includesFullState: true` with an empty `seriesState: {}` (`games: undefined`). Overwriting the session snapshot blindly wiped out the entire series box score; we fixed `parseGridTelemetryPayload()` to retain the latest snapshot carrying non-empty `games[]` (or explicit `valid: false`) and added regression Test 17.
   - **Multi-snapshot deduplication & `valid: false` filtering**: Real feeds emit multiple `includesFullState: true` envelopes per series and include 58 invalid sessions (`valid: false`). Our parser tracks feed sessions (`grid-started-feed`), deduplicates games by `(seriesId, session, gameId)`, and excludes `valid: false` sessions (Test 18).
   - **Real `objectives[]` & `meta/*.csv` ingestion with zero licensed data redistributed**: Extracted `slayVoidGrub`, `slay*Drake`, `slayRiftHerald`, `slayRiftScuttlerTop/Bot`, `firstKill`, and `moneyDifference` directly into Tab 2 macro scouting, added a zero-dependency RFC-4180 CSV parser for `meta/games.csv` + `meta/rosters.csv` (`title === 'lol'` & `session_valid === 'true'`, Test 19), and enforced Cloud9's non-redistribution `.gitignore` rules via Test 20.
4. **Zero-Spreadsheet Coach Dossier (`src/core/briefing-export.mjs`)**: Added 1-click Markdown and JSON briefing exports so coaches can share Game 1–5 preparation packets immediately.

---

## 3. Verification Summary
- **Unit & Integration Suite (`npm test`)**: **20/20 passing** (`~79ms`, zero external runtime dependencies).
- **Zero-PII, License & Static Hygiene**: All 23 tracked project files audited for `0` UTF-8 BOMs, `0` hardcoded secrets, `0` personal PII, and `0` redistributed `.zst`/`.jsonl` starter data files.
- **Live Zero-Install Deployment**: Hosted on GitHub Pages at `https://augustfu-droid.github.io/skydraft-c9/` so judges and coaches can run full Game 3 Fearless simulations, load local `stl-hackathon-2026-grid-starter` files in browser memory, or test 1-click official-envelope GRID ingestion immediately.
