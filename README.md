# SkyDraft C9 — Cloud9 League of Legends Fearless Draft & Macro Scouting Workbench

> **Cloud9 × JetBrains: Sky's The Limit Hackathon 2026**
> - **Main Category**: Category 2 (LoL) — *Macro Scouting & Draft Management System (Fearless Draft Ready)*
> - **Bonus Prize**: *Best AI-Powered Workflow Story* — see [`AI_SHOWCASE.md`](AI_SHOWCASE.md)
> - **Live Zero-Install Demo**: **`https://augustfu-droid.github.io/skydraft-c9/`**

**SkyDraft C9** eliminates pre-match spreadsheet chaos for competitive League of Legends coaching staffs by unifying a **Bo5 Fearless Draft Simulator**, a **transparent 5-factor live win-probability engine**, an **interactive Summoner's Rift early-macro scouting map**, **Cloud9 self-scouting**, and an **official GRID Central Data GraphQL + Series State / Event JSONL telemetry importer** in a 100% browser-native, zero-dependency workbench.

---

## Key Features

1. **True Bo5 Fearless Draft Engine (`src/core/fearless-engine.mjs`)**:
   - Enforces the full official 20-step pro draft sequence (`BB1–RB3 → BP1–RP3 → RB4–BB5 → RP4–RP5`), Blue/Red side swaps between games, Undo, and automatic **Fearless Draft lockouts** across Games 1–5.
   - One-click **"Load Game 3 Fearless Scenario (20 Locked)"** immediately drops coaches and judges into a live Game 3 Bo5 state where 20 prior picks are locked out and opponent role pools are visibly squeezed.
2. **Real-Time 5-Factor Win-Probability Swing & AI Coach Recommendations**:
   - Evaluates every legal candidate champion at the active ban/pick step via full state simulation and ranks Top-3 recommendations by exact **`Δ Win%`**, sample-size-cited tendencies (`n`), synergy pairs, and Fearless pool-squeeze pressure.
   - Renders a live SVG **Win-Rate Swing Curve** across all 20 actions plus explicit factor breakdowns (Side Advantage, Meta Strength, Player Comfort, Synergy & Damage Balance, Counter Matchups, Fearless Pool Squeeze).
3. **Macro Scouting & Cloud9 Self-Scouting (`Tab 2`)**:
   - Interactive **SVG Summoner's Rift Tactical Map** showing Jungle First-Clear pathing splits (`Bot→Top %`, `Top→Bot %`, `Invade %`), Voidgrub vs First Dragon priority rings, and early vision/ward hotspots.
   - **Per-Role Fearless Vulnerability Matrix** highlighting which opponent role runs out of `S`-tier comfort picks first in Game 3–5, plus a 1-click **Cloud9 Self-Scouting Mode**.
4. **Official GRID Telemetry Connector & Offline JSONL Importer (`Tab 3`)**:
   - Real GraphQL client targeting `https://api-op.grid.gg/central-data/graphql` (LoL `titleId: 3`, `x-api-key` kept strictly in memory).
   - Resilient parser for official GRID **Series State JSON** and **Event JSONL** logs (`team-picked-character`, `team-banned-character`), plus a 1-click **"Load Sample Official GRID JSONL"** button so judges without a GRID key can verify live telemetry ingestion immediately.
5. **One-Click Bo5 Coach Dossier Export (`Tab 4`)**:
   - Exports a clean, Zero-PII Markdown or JSON pre-match coach briefing packet summarizing draft state, data-backed "How to Win" insights (citing sample size `n`), recommended actions, and Fearless pool alerts.

---

## JetBrains Tooling Used

- **JetBrains WebStorm `2026.3.1`** (Free for Non-Commercial Use):
  - Committed `.idea/` project configuration (`modules.xml`, `skydraft-c9.iml`, `inspectionProfiles/Project_Default.xml`, `runConfigurations/Run_Tests.xml`, `runConfigurations/Dev_Server.xml`, `jsLibraryMappings.xml`) for instant 1-click test and local dev-server execution inside WebStorm.
  - See [`AI_SHOWCASE.md`](AI_SHOWCASE.md) for our complete JetBrains + AI-assisted engineering workflow story.

---

## Run Locally & Verify

```bash
# Run all 16 deterministic unit tests (Node.js >= 20, zero npm dependencies)
npm test

# Start local dev server at http://127.0.0.1:4173/
npm run serve
```

---

## License

MIT License — Kestrel DevTools
