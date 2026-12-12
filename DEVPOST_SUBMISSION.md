# Devpost Submission Kit — Cloud9 × JetBrains: Sky's The Limit Hackathon 2026 (`$25,000` Pool)

- **Hackathon Portal**: `https://cloud9.devpost.com/`
- **Deadline**: `2027-01-12 @ 11:00am PT` (Winners announced ~`2027-02-08`)
- **Main Category**: **Category 2 (LoL) — Macro Scouting & Draft Management System** (`$6,000` 1st + GDC 2027 Trip / `$2,000` 2nd)
- **Bonus Prize**: **Best AI-Powered Workflow Story** (`$1,000` + 1-yr JetBrains All Products Pack) — Link: `https://github.com/augustfu-droid/skydraft-c9/blob/main/AI_SHOWCASE.md`
- **Live Working Demo URL**: `https://augustfu-droid.github.io/skydraft-c9/`
- **Public Open-Source GitHub Repo**: `https://github.com/augustfu-droid/skydraft-c9` (MIT License, `.idea/` committed)

---

## Copy-Paste Devpost Fields

### Project Name
`SkyDraft C9`

### Tagline
`Cloud9 LoL Bo5 Fearless Draft simulator, live 5-factor win-rate swing engine, Summoner's Rift macro scouting map & official GRID JSONL connector.`

### Built With
`jetbrains-webstorm`, `javascript`, `html5`, `css3`, `svg`, `nodejs`, `grid-api`, `graphql`, `github-pages`

### What It Does & Methodology Write-up
Pro League of Legends coaching staffs currently stitch together 4–5 separate spreadsheets during Bo5 Fearless Draft preparation—tracking prior-game pick lockouts, opponent Game 1 tendencies, shrinking Game 3–5 comfort pools, and early jungle pathing.

**SkyDraft C9** replaces that spreadsheet chaos with a fast, deterministic, 100% client-side coaching workbench:
1. **Modular Bo5 Fearless Draft Organizer (Tab 1)**: Enforces the exact 20-step pro pick/ban order across Games 1–5 with automatic side swaps, Undo, and strict Fearless lockouts. Includes a 1-click **Load Game 3 Fearless Scenario (20 Locked)** preset so judges can test mid-series Fearless constraints immediately.
2. **Live 5-Factor Win-Probability Swing & "How to Win" Insights**: Every ban and pick updates a transparent, clamped (`15%–85%`) logistic win-rate model decomposed into Side Advantage, Meta Strength, Player Comfort (`S/A/B`), Synergy & Damage Balance, Counter Matchups, and **Fearless Pool Squeeze Pressure**. Recommendations simulate every legal candidate and cite exact `Δ Win%` and sample sizes (`n`).
3. **Macro Scouting & Cloud9 Self-Scouting (Tab 2)**: Interactive SVG Summoner's Rift tactical map showing first-clear jungle pathing splits, early ward hotspots, and Voidgrub vs First Dragon priority, paired with a Per-Role Fearless Vulnerability Matrix and a 1-click **Cloud9 Self-Scouting Mode**.
4. **Official GRID Starter Repo & Telemetry Connector (Tab 3)**: Connects directly to `https://api-op.grid.gg/central-data/graphql` (LoL `titleId: 3`, memory-only `x-api-key`) and natively ingests Cloud9's official `stl-hackathon-2026-grid-starter` formats—multi-envelope `events_*_grid.jsonl` (`includesFullState` deduplication, `valid` session filtering, real `objectives[]` Voidgrubs/Drakes/Herald/Scuttlers, `firstKill`, `moneyDifference`) AND `meta/games.csv` + `meta/rosters.csv` via a 100% client-side file picker (plus `scripts/ingest-grid-local.mjs` reading `$STL_DATA_DIR`, zero licensed data committed). Includes a 1-click official-envelope sample loader for zero-key judging.
5. **One-Click Coach Dossier Export (Tab 4)**: Exports a structured Markdown or JSON pre-match coaching packet.

### JetBrains Tooling Explanation
- Built and verified using **JetBrains WebStorm 2026.3.1** with committed `.idea/` project configuration (`modules.xml`, `skydraft-c9.iml`, `inspectionProfiles/Project_Default.xml`, `runConfigurations/Run_Tests.xml`, `runConfigurations/Dev_Server.xml`, `jsLibraryMappings.xml`) and ES6/Node.js static inspections. Full workflow write-up in [`AI_SHOWCASE.md`](https://github.com/augustfu-droid/skydraft-c9/blob/main/AI_SHOWCASE.md).

---

## Under-3-Minute Demo Video Script (YouTube Public)
- **0:00–0:25**: Hook — show how Bo5 Fearless Draft turns 10-ban/10-pick prep into a shrinking-pool puzzle across Games 3–5. Open `https://augustfu-droid.github.io/skydraft-c9/`.
- **0:25–1:15**: Click **Load Game 3 Fearless Scenario (20 Locked)** — show 20 prior picks locked with red Game 1/2 badges, click Top AI Coach Recommendations (`+Δ%`), and watch the live SVG Win-Rate Swing Curve and data-backed "How to Win" insights update in real time.
- **1:15–1:55**: Switch to **Tab 2 (Macro Scouting)** — walk through the SVG Summoner's Rift jungle pathing map, Per-Role Fearless Vulnerability Matrix, and toggle **Cloud9 Self-Scouting Mode**.
- **1:55–2:30**: Switch to **Tab 3 (Official GRID Telemetry)** — click **Load Sample Official GRID JSONL** → **Ingest & Update Workbench**, showing the header badge flip to `LIVE GRID TELEMETRY` and new team profiles auto-populate in Tabs 1–2.
- **2:30–2:55**: Switch to **Tab 4 (Coach Dossier & JetBrains Workflow)** — show Markdown export, `.idea/` WebStorm setup, `AI_SHOWCASE.md`, and `20/20` passing tests.
