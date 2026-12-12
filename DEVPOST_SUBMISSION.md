# Devpost Submission Kit — Cloud9 × JetBrains: Sky's The Limit Hackathon 2026 (`$25,000` Pool)

- **Hackathon Portal**: `https://cloud9.devpost.com/`
- **Devpost Draft (`4/5` Green Checkmarks, Ready for Final Submit)**: `https://devpost.com/submit-to/31571-cloud9-x-jetbrains-sky-s-the-limit-hackathon-2026/manage/submissions/1346442-skydraft-c9/finalization`
- **Public YouTube Demo (`2m 06s`, Verified `HTTP 200`)**: `https://www.youtube.com/watch?v=NYWQaVXm4c4`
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

## Under-3-Minute Demo Video (Ready for YouTube Public Upload)
- **Local File**: `demo/skydraft-demo-final.mp4` (`1280×720`, H.264 + AAC, **`126.07s` / `2m 06s`**, **`4.70 MB`**, `edge-tts` `en-US-AriaNeural` English narration + synced burned-in English subtitles `demo/skydraft-demo-en.srt`, visually verified Zero-PII).
- **Suggested YouTube Title**: `SkyDraft C9 — Cloud9 LoL Fearless Draft & GRID Macro Scouting Workbench (Cloud9 x JetBrains Hackathon 2026)`
- **Suggested YouTube Description**:
  ```text
  SkyDraft C9 is a 100% browser-native League of Legends Bo5 Fearless Draft simulator, live 5-factor win-rate swing engine, Summoner's Rift macro scouting map, and official GRID telemetry importer built for the Cloud9 x JetBrains: Sky's The Limit Hackathon 2026 (Category 2: LoL).

  - Live Demo: https://augustfu-droid.github.io/skydraft-c9/
  - Open-Source Repo (MIT, 20/20 passing tests): https://github.com/augustfu-droid/skydraft-c9
  - AI-Powered JetBrains Workflow Story: https://github.com/augustfu-droid/skydraft-c9/blob/main/AI_SHOWCASE.md
  ```

### Segment Breakdown (`2m 06s` total)
- **0:00–0:29**: Hook + **Load Game 3 Fearless Scenario (20 Locked)** — 20 prior picks locked with red Game 1/2 badges & role squeeze.
- **0:29–0:44**: Live 20-step pro draft + deterministic 5-factor SVG Win-Rate Swing Curve & sample-size-cited (`n`) "How to Win" insights.
- **0:44–1:11**: **Tab 2 (Macro Scouting)** — Summoner's Rift SVG jungle pathing map, Per-Role Fearless Vulnerability Matrix, and **Cloud9 Self-Scouting Mode**.
- **1:11–1:47**: **Tab 3 (Official GRID Telemetry)** — GraphQL connector + local `stl-hackathon-2026-grid-starter` file picker (`events_*_grid.jsonl` + `meta/*.csv`), flipping to `LIVE GRID TELEMETRY` with real Voidgrub/Dragon/First Blood objectives.
- **1:47–2:06**: **Tab 4 (Coach Dossier & JetBrains Workflow)** — 1-click Markdown/JSON export, `.idea/` WebStorm setup, `AI_SHOWCASE.md`, and `20/20` passing tests.
