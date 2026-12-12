# AI-Powered Workflow Story — Building SkyDraft C9 with JetBrains WebStorm & AI Agents

> Submitted for **Cloud9 × JetBrains: Sky's The Limit Hackathon 2026** — *Bonus Prize: Best AI-Powered Workflow Story*

## 1. The Coaching Problem We Targeted
Professional League of Legends coaching staffs preparing for Bo5 **Fearless Draft** series routinely juggle four or five disconnected spreadsheets: one for prior-game pick lockouts, one for opponent Game 1 pick/ban tendencies, one for role-by-role comfort pools, and separate notes for early jungle pathing and Voidgrub/Dragon priority.

Our goal was to build **SkyDraft C9** (`https://augustfu-droid.github.io/skydraft-c9/`): a zero-backend, sub-millisecond coaching workbench that replaces spreadsheet chaos with an interactive Bo5 Fearless Draft simulator, a transparent 5-factor win-probability swing engine, an interactive SVG Summoner's Rift macro map, and an official **GRID Central Data GraphQL + Series State / Event JSONL** connector.

---

## 2. How JetBrains WebStorm + AI Accelerated Delivery

### A. Project Structure & Run Configurations in JetBrains WebStorm (`2026.3.1`)
We structured `skydraft-c9` as a clean, zero-dependency ES Modules (`"type": "module"`) project configured directly for **JetBrains WebStorm 2026.3.1** (see committed `.idea/` directory):
- `.idea/modules.xml` & `.idea/skydraft-c9.iml`: Defines the WebStorm `WEB_MODULE` layout with `node_modules/` and binary `demo/` artifacts cleanly excluded from indexing.
- `.idea/jsLibraryMappings.xml`: Maps `Node.js Core` standard libraries (`node:test`, `node:assert/strict`, `node:http`, `node:fs`) so WebStorm's JavaScript language service resolves both browser ES modules and Node.js test runners with zero false positives.
- `.idea/inspectionProfiles/Project_Default.xml`: Enables strict `ES6UnusedImports`, `JSUnusedLocalSymbols`, and `JSUnresolvedReference` static checks across all engine modules.
- `.idea/runConfigurations/Run_Tests.xml` & `.idea/runConfigurations/Dev_Server.xml`: One-click WebStorm run configurations for `node --test test/skydraft.test.mjs` and the local preview server (`scripts/dev-server.mjs`).

### B. Iterative AI + Deterministic Verification Loop
Rather than relying on opaque LLM chat responses for draft advice—which hallucinate patch statistics and cannot guarantee Fearless lockout integrity—we used AI to accelerate engineering of a **100% deterministic, auditable simulation engine**:
1. **State-Machine First (`src/core/fearless-engine.mjs`)**: Modeled the exact 20-step official pro pick/ban order (`BB1–RB3 → BP1–RP3 → RB4–BB5 → RP4–RP5`), strict cross-game Fearless lockouts, side swaps, and undo stacks—locked down by 16 automated `node --test` assertions (`16/16` passing in ~110ms).
2. **Explainable 5-Factor Win Probability**: Decomposed win probability into explicit Side Advantage, Meta Strength, Player Comfort (`S/A/B`), Synergy & Damage Balance, Counter Matchups, and **Fearless Pool Squeeze Pressure**, so coaches always see *why* a ban or pick shifts win probability by `+Δ%`.
3. **Resilient GRID Telemetry Ingestion (`src/core/grid-connector.mjs`)**: Built both a live GraphQL client for `https://api-op.grid.gg/central-data/graphql` (LoL `titleId: 3`, memory-only `x-api-key`) and a fault-tolerant Series State JSON / Event JSONL parser verified against malformed lines.
4. **Zero-Spreadsheet Coach Dossier (`src/core/briefing-export.mjs`)**: Added 1-click Markdown and JSON briefing exports so coaches can share Game 1–5 preparation packets immediately.

---

## 3. Verification Summary
- **Unit & Integration Suite (`npm test`)**: **16/16 passing** (`~110ms`, zero external runtime dependencies).
- **Zero-PII & Static Hygiene**: All source, `.idea/` configs, and exports audited for zero BOMs, zero hardcoded secrets, and zero personal PII.
- **Live Zero-Install Deployment**: Hosted on GitHub Pages at `https://augustfu-droid.github.io/skydraft-c9/` so judges and coaches can run full Game 3 Fearless simulations and sample GRID JSONL ingestion in one click.
