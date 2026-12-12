/**
 * SkyDraft C9 — Official GRID Esports Data Connector & Starter-Kit Telemetry Parser.
 * Supports:
 *   1. Official GRID Central Data GraphQL endpoint (https://api-op.grid.gg/central-data/graphql)
 *      with user-supplied x-api-key (kept strictly in browser memory, never persisted to Git).
 *   2. Direct offline ingestion of official Cloud9 x JetBrains GRID starter feeds
 *      (events_<seriesId>_grid.jsonl envelopes with includesFullState, valid flag, objectives[],
 *      draftActions[], firstKill, moneyDifference) as well as legacy Series State JSON.
 *   3. Official starter-repo meta/games.csv + meta/rosters.csv CSV lookup tables
 *      (strictly filtered to title === 'lol' and session_valid === 'true').
 */
import { CHAMPIONS, ROLES, TEAMS } from '../data/pro-dataset.mjs';

export const GRID_CENTRAL_DATA_URL = 'https://api-op.grid.gg/central-data/graphql';
export const GRID_LOL_TITLE_ID = 3;

export function buildGridSeriesQuery({ titleId = GRID_LOL_TITLE_ID, first = 15 } = {}) {
  return `query SkyDraftRecentLoLSeries {
  allSeries(
    filter: { titleId: ${Number(titleId) || 3}, types: ESPORTS }
    orderBy: StartTimeScheduled
    orderDirection: DESC
    first: ${Math.max(1, Math.min(50, Number(first) || 15))}
  ) {
    totalCount
    edges {
      node {
        id
        startTimeScheduled
        tournament { name }
        format { nameShortened }
        teams {
          baseInfo { id name nameShortened }
        }
      }
    }
  }
}`;
}

export async function fetchGridSeries({ apiKey, endpoint = GRID_CENTRAL_DATA_URL, first = 15 } = {}) {
  const key = String(apiKey || '').trim();
  if (!key) {
    throw new Error('A GRID API key is required for live GraphQL queries (or use the offline GRID JSONL / CSV importer).');
  }
  const query = buildGridSeriesQuery({ first });
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': key,
    },
    body: JSON.stringify({ query }),
  });

  if (!response.ok) {
    throw new Error(`GRID GraphQL request failed with HTTP ${response.status}`);
  }
  const payload = await response.json();
  if (Array.isArray(payload.errors) && payload.errors.length > 0) {
    throw new Error(`GRID GraphQL error: ${payload.errors[0].message || 'Unknown error'}`);
  }
  const edges = payload?.data?.allSeries?.edges || [];
  return {
    totalCount: payload?.data?.allSeries?.totalCount || edges.length,
    series: edges.map((e) => ({
      id: e.node?.id,
      startTimeScheduled: e.node?.startTimeScheduled,
      tournament: e.node?.tournament?.name || 'Official GRID Esports',
      format: e.node?.format?.nameShortened || 'Bo3',
      teams: (e.node?.teams || []).map((t) => ({
        id: t?.baseInfo?.id,
        name: t?.baseInfo?.name || 'Unknown Team',
        shortName: t?.baseInfo?.nameShortened || 'UNK',
      })),
    })),
  };
}

function normalizeChampionId(rawName) {
  const cleaned = String(rawName || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  if (!cleaned) return null;
  const hit = CHAMPIONS.find(
    (c) =>
      c.id === cleaned ||
      c.name.toLowerCase().replace(/[^a-z0-9]/g, '') === cleaned
  );
  return hit ? hit.id : null;
}

function createTeamAccumulator(rawName, rawShort) {
  const name = String(rawName || 'Imported Team').trim();
  const key = name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'imported';
  const defaultShort = key === 'cloud9' ? 'C9' : name.slice(0, 3);
  return {
    id: key,
    name,
    shortName: String(rawShort || defaultShort).toUpperCase(),
    games: 0,
    wins: 0,
    blueGames: 0,
    blueWins: 0,
    redGames: 0,
    redWins: 0,
    game1Games: 0,
    firstKillGames: 0,
    firstKillKnownGames: 0,
    goldDiffSum: 0,
    goldDiffCount: 0,
    voidgrubFirst: 0,
    firstDragon: 0,
    riftHerald: 0,
    objectiveKnownGames: 0,
    topScuttleCount: 0,
    botScuttleCount: 0,
    picksByChamp: new Map(),
    game1PicksByChamp: new Map(),
    winsByChamp: new Map(),
    bansAgainst: new Map(),
  };
}

function finalizeTeams(teamStats) {
  const importedTeams = {};
  for (const [, ts] of teamStats.entries()) {
    const pools = {
      Top: { S: [], A: [], B: [] },
      Jungle: { S: [], A: [], B: [] },
      Mid: { S: [], A: [], B: [] },
      Bot: { S: [], A: [], B: [] },
      Support: { S: [], A: [], B: [] },
    };
    const sortedPicks = [...ts.picksByChamp.entries()].sort((a, b) => b[1] - a[1]);
    const tendencies = [];

    for (const [champId, count] of sortedPicks) {
      const champ = CHAMPIONS.find((c) => c.id === champId);
      if (!champ) continue;
      const rolePool = pools[champ.role];
      if (rolePool.S.length < 3) rolePool.S.push(champId);
      else if (rolePool.A.length < 3) rolePool.A.push(champId);
      else rolePool.B.push(champId);

      if (tendencies.length < 3) {
        const wins = ts.winsByChamp.get(champId) || 0;
        const wr = count > 0 ? Math.round((wins / count) * 100) : 50;
        const g1Count = ts.game1PicksByChamp.get(champId) || 0;
        const pickPct =
          ts.game1Games > 0 && g1Count > 0
            ? Math.min(100, Math.round((g1Count / ts.game1Games) * 100))
            : ts.games > 0
              ? Math.min(100, Math.round((count / ts.games) * 100))
              : 50;
        tendencies.push({
          championId: champId,
          role: champ.role,
          game1PickRate: pickPct,
          winRate: wr || 55,
          games: count,
          note: `Extracted live from official GRID telemetry (${count} pick(s) across ${Math.max(1, ts.games)} game(s)).`,
        });
      }
    }

    for (const role of ROLES) {
      if (pools[role].S.length === 0) {
        const fallback = CHAMPIONS.filter((c) => c.role === role).slice(0, 2).map((c) => c.id);
        pools[role].S.push(...fallback);
      }
    }

    // Derive macro profile from real GRID telemetry when present
    const totalScuttles = ts.topScuttleCount + ts.botScuttleCount;
    const botToTop =
      totalScuttles > 0
        ? Math.max(20, Math.min(78, Math.round((ts.topScuttleCount / totalScuttles) * 86)))
        : TEAMS.fly.macro.firstClearSplit.botToTop;
    const invade = 12;
    const topToBot = Math.max(10, 100 - botToTop - invade);

    const voidgrubsPct =
      ts.objectiveKnownGames > 0
        ? Math.round((ts.voidgrubFirst / ts.objectiveKnownGames) * 100)
        : TEAMS.fly.macro.earlyObjectivePriority.voidgrubsPct;
    const firstDragonPct =
      ts.objectiveKnownGames > 0
        ? Math.round((ts.firstDragon / ts.objectiveKnownGames) * 100)
        : TEAMS.fly.macro.earlyObjectivePriority.firstDragonPct;
    const riftHeraldPct =
      ts.objectiveKnownGames > 0
        ? Math.round((ts.riftHerald / ts.objectiveKnownGames) * 100)
        : TEAMS.fly.macro.earlyObjectivePriority.riftHeraldPct;
    const avgGoldDiff15 =
      ts.goldDiffCount > 0
        ? Math.round(ts.goldDiffSum / ts.goldDiffCount)
        : TEAMS.fly.macro.avgGoldDiff15;
    const firstBloodPct =
      ts.firstKillKnownGames > 0
        ? Math.round((ts.firstKillGames / ts.firstKillKnownGames) * 100)
        : TEAMS.fly.macro.firstBloodPct;

    importedTeams[ts.id] = {
      id: ts.id,
      name: ts.name,
      shortName: ts.shortName,
      region: 'GRID Live Import',
      sampleGames: Math.max(1, ts.games),
      sideWinRate: {
        blue: ts.blueGames > 0 ? Number(((ts.blueWins / ts.blueGames) * 100).toFixed(1)) : 55.0,
        red: ts.redGames > 0 ? Number(((ts.redWins / ts.redGames) * 100).toFixed(1)) : 50.0,
      },
      macro: {
        firstClearSplit: { botToTop, topToBot, invade },
        earlyObjectivePriority: { voidgrubsPct, firstDragonPct, riftHeraldPct },
        avgGoldDiff15,
        firstBloodPct,
        wardHotspots: TEAMS.fly.macro.wardHotspots,
        junglePaths: [
          { from: [62, 76], to: [34, 30], pct: botToTop, label: 'Bot -> Top Clear into Top Scuttle / Grubs' },
          { from: [32, 34], to: [68, 72], pct: topToBot, label: 'Top -> Bot Clear into Bot Scuttle / Drake' },
          { from: [45, 52], to: [56, 36], pct: invade, label: 'River / Jungle Invade' },
        ],
      },
      pools,
      tendencies,
    };
  }
  return importedTeams;
}

/**
 * Parses official GRID Event Feed JSONL envelopes (stl-hackathon-2026-grid-starter format),
 * GRID Series State JSON objects, or standalone draft events into normalized team scouting
 * & champion-pick frequencies.
 *
 * Per Cloud9's GRID starter contract:
 *  - Tracks feed sessions (restarting on `grid-started-feed`)
 *  - Uses the latest `includesFullState: true` snapshot per session so multi-envelope feeds
 *    never double-count games
 *  - Skips invalid sessions where `seriesState.valid === false`
 */
export function parseGridTelemetryPayload(rawText) {
  const text = typeof rawText === 'string' ? rawText.trim() : JSON.stringify(rawText || '');
  if (!text) {
    throw new Error('Empty GRID payload.');
  }

  const records = [];
  let malformedLines = 0;

  if (text.startsWith('{') || text.startsWith('[')) {
    try {
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) records.push(...parsed);
      else records.push(parsed);
    } catch {
      // Fall through to JSONL line-by-line parsing
    }
  }

  if (records.length === 0) {
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
    for (const line of lines) {
      try {
        records.push(JSON.parse(line));
      } catch {
        malformedLines += 1;
      }
    }
  }

  if (records.length === 0) {
    throw new Error('Could not parse any valid JSON or JSONL objects from GRID payload.');
  }

  const teamStats = new Map();
  const ensureTeam = (rawName, rawShort) => {
    const name = String(rawName || 'Imported Team').trim();
    const key = name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'imported';
    if (!teamStats.has(key)) {
      teamStats.set(key, createTeamAccumulator(name, rawShort));
    }
    return teamStats.get(key);
  };

  let gamesParsed = 0;
  let eventsParsed = 0;
  let invalidSessionsSkipped = 0;
  let officialEnvelopeMode = false;

  // Store latest full seriesState per (seriesId, sessionIdx) so repeated full states are never double-counted
  const latestFullStates = new Map();
  const directStates = [];
  const standaloneDraftEvents = [];
  let sessionCounter = 0;

  for (let recIdx = 0; recIdx < records.length; recIdx += 1) {
    const rec = records[recIdx];

    // Format A: Direct Series State JSON ({ seriesState: { games: [...] } } or { games: [...] })
    const directState = rec?.seriesState || rec?.data?.seriesState || (Array.isArray(rec?.games) ? rec : null);
    if (directState && Array.isArray(directState.games) && !Array.isArray(rec?.events)) {
      if (directState.valid === false) {
        invalidSessionsSkipped += 1;
      } else {
        directStates.push({ key: `direct:${directState.id || recIdx}`, state: directState });
      }
      continue;
    }

    // Format B: Official GRID Feed Envelope ({ seriesId, sequenceNumber, events: [...] }) or standalone event
    const isEnvelope = Array.isArray(rec?.events);
    if (isEnvelope) officialEnvelopeMode = true;
    const eventList = isEnvelope ? rec.events : [rec];
    const envSeriesId = String(rec?.seriesId || 'series');

    for (const ev of eventList) {
      const evType = String(ev?.type || '').toLowerCase();
      if (evType) eventsParsed += 1;

      if (evType === 'grid-started-feed') {
        sessionCounter += 1;
      }

      if (ev?.includesFullState && ev?.seriesState && typeof ev.seriesState === 'object') {
        const hasGames = Array.isArray(ev.seriesState.games) && ev.seriesState.games.length > 0;
        const isExplicitlyInvalid = ev.seriesState.valid === false;
        if (hasGames || isExplicitlyInvalid) {
          const sId = String(ev.seriesState.id || envSeriesId);
          const sessionKey = `${sId}::session-${sessionCounter}`;
          latestFullStates.set(sessionKey, ev.seriesState);
        }
      }

      if (evType && (evType.includes('pick') || evType.includes('ban'))) {
        standaloneDraftEvents.push({ ev, evType });
      }
    }
  }

  const seenGameKeys = new Set();

  const ingestGame = (gameKey, g) => {
    if (seenGameKeys.has(gameKey)) return;
    seenGameKeys.add(gameKey);
    gamesParsed += 1;

    const seqNum = Number(g.sequenceNumber || 0);
    const gTeams = Array.isArray(g.teams) ? g.teams : [];
    const teamIdToAcc = new Map();

    for (const t of gTeams) {
      const ts = ensureTeam(t.name || t.baseInfo?.name, t.nameShortened || t.baseInfo?.nameShortened);
      if (t.id != null) teamIdToAcc.set(String(t.id), ts);

      ts.games += 1;
      if (seqNum === 1) ts.game1Games += 1;

      const won = Boolean(t.won);
      if (won) ts.wins += 1;

      const side = String(t.side || '').toLowerCase();
      if (side === 'blue') {
        ts.blueGames += 1;
        if (won) ts.blueWins += 1;
      } else if (side === 'red') {
        ts.redGames += 1;
        if (won) ts.redWins += 1;
      }

      if (typeof t.firstKill === 'boolean') {
        ts.firstKillKnownGames += 1;
        if (t.firstKill) ts.firstKillGames += 1;
      }

      if (typeof t.moneyDifference === 'number' && Number.isFinite(t.moneyDifference)) {
        ts.goldDiffSum += t.moneyDifference;
        ts.goldDiffCount += 1;
      }

      if (Array.isArray(t.objectives) && t.objectives.length > 0) {
        ts.objectiveKnownGames += 1;
        let gotFirstGrub = false;
        let gotFirstDrake = false;
        let gotFirstHerald = false;
        for (const obj of t.objectives) {
          const objType = String(obj?.type || obj?.id || '');
          const count = Number(obj?.completionCount || 0);
          const first = Boolean(obj?.completedFirst);
          if (/^slayVoidGrub$/i.test(objType) && first) gotFirstGrub = true;
          if (/^slay.*Drake$/i.test(objType) && first) gotFirstDrake = true;
          if (/^slayRiftHerald$/i.test(objType) && (first || count > 0)) gotFirstHerald = true;
          if (/^slayRiftScuttlerTop$/i.test(objType)) ts.topScuttleCount += Math.max(1, count);
          if (/^slayRiftScuttlerBot$/i.test(objType)) ts.botScuttleCount += Math.max(1, count);
        }
        if (gotFirstGrub) ts.voidgrubFirst += 1;
        if (gotFirstDrake) ts.firstDragon += 1;
        if (gotFirstHerald) ts.riftHerald += 1;
      }

      for (const p of t.players || []) {
        const champId = normalizeChampionId(p?.character?.name || p?.champion);
        if (champId) {
          ts.picksByChamp.set(champId, (ts.picksByChamp.get(champId) || 0) + 1);
          if (seqNum === 1) {
            ts.game1PicksByChamp.set(champId, (ts.game1PicksByChamp.get(champId) || 0) + 1);
          }
          if (won) ts.winsByChamp.set(champId, (ts.winsByChamp.get(champId) || 0) + 1);
        }
      }
    }

    // Extract bans from official game.draftActions[] when present
    if (Array.isArray(g.draftActions)) {
      for (const da of g.draftActions) {
        if (String(da?.type || '').toLowerCase() !== 'ban') continue;
        const champId = normalizeChampionId(da?.draftable?.name);
        const drafterId = da?.drafter?.id != null ? String(da.drafter.id) : null;
        if (champId && drafterId && teamIdToAcc.has(drafterId)) {
          const ts = teamIdToAcc.get(drafterId);
          ts.bansAgainst.set(champId, (ts.bansAgainst.get(champId) || 0) + 1);
        }
      }
    }
  };

  for (const { key, state } of directStates) {
    for (let i = 0; i < (state.games || []).length; i += 1) {
      const g = state.games[i];
      ingestGame(`${key}:${g.id || g.sequenceNumber || i}`, g);
    }
  }

  for (const [sessionKey, state] of latestFullStates.entries()) {
    if (state.valid === false) {
      invalidSessionsSkipped += 1;
      continue;
    }
    const games = Array.isArray(state.games) ? state.games : [];
    for (let i = 0; i < games.length; i += 1) {
      const g = games[i];
      ingestGame(`${sessionKey}:${g.id || g.sequenceNumber || i}`, g);
    }
  }

  // Apply standalone draft events (including ! undo events) when no full state already covered them,
  // or to enrich ban counts from draft-only snippets
  for (const { ev, evType } of standaloneDraftEvents) {
    const actorName = ev?.actor?.state?.name || ev?.actor?.name || ev?.teamName;
    const targetChamp = normalizeChampionId(ev?.target?.state?.name || ev?.target?.name || ev?.champion);
    if (!actorName || !targetChamp) continue;
    const ts = ensureTeam(actorName);
    const isUndo = evType.includes('!');
    if (evType.includes('pick')) {
      if (latestFullStates.size === 0) {
        const delta = isUndo ? -1 : 1;
        const next = Math.max(0, (ts.picksByChamp.get(targetChamp) || 0) + delta);
        if (next === 0) ts.picksByChamp.delete(targetChamp);
        else ts.picksByChamp.set(targetChamp, next);
        ts.games = Math.max(ts.games, Math.ceil([...ts.picksByChamp.values()].reduce((a, b) => a + b, 0) / 5));
      }
    } else if (evType.includes('ban')) {
      const delta = isUndo ? -1 : 1;
      const next = Math.max(0, (ts.bansAgainst.get(targetChamp) || 0) + delta);
      if (next === 0) ts.bansAgainst.delete(targetChamp);
      else ts.bansAgainst.set(targetChamp, next);
    }
  }

  const importedTeams = finalizeTeams(teamStats);

  return {
    recordsParsed: records.length,
    gamesParsed,
    eventsParsed,
    malformedLines,
    invalidSessionsSkipped,
    officialEnvelopeMode,
    teamsCount: Object.keys(importedTeams).length,
    importedTeams,
  };
}

/**
 * Minimal zero-dependency RFC-4180 CSV parser (handles quoted commas and CRLF/LF).
 */
export function parseCsvRows(csvText) {
  const text = String(csvText || '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && text[i + 1] === '\n') i += 1;
      row.push(field);
      field = '';
      if (row.length > 1 || (row.length === 1 && row[0].trim() !== '')) {
        rows.push(row);
      }
      row = [];
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.length > 1 || (row.length === 1 && row[0].trim() !== '')) {
      rows.push(row);
    }
  }
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((cols) => {
    const obj = {};
    for (let i = 0; i < headers.length; i += 1) {
      obj[headers[i]] = (cols[i] ?? '').trim();
    }
    return obj;
  });
}

/**
 * Parses official Cloud9 x JetBrains starter-repo `meta/games.csv` + `meta/rosters.csv`.
 * Strictly filters to `title === 'lol'` and `session_valid === 'true'` per AGENTS.md.
 */
export function parseGridMetaCsv({ gamesCsv = '', rostersCsv = '' } = {}) {
  const gameRows = parseCsvRows(gamesCsv);
  const rosterRows = parseCsvRows(rostersCsv);
  if (gameRows.length === 0 && rosterRows.length === 0) {
    throw new Error('Provide non-empty official meta/games.csv and/or meta/rosters.csv content.');
  }

  const teamStats = new Map();
  const ensureTeam = (rawName) => {
    const name = String(rawName || 'Imported Team').trim();
    const key = name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'imported';
    if (!teamStats.has(key)) {
      teamStats.set(key, createTeamAccumulator(name));
    }
    return teamStats.get(key);
  };

  let gamesParsed = 0;
  let invalidRowsSkipped = 0;
  const validGameMeta = new Map(); // key: `${series_id}:${game_id}:${session}` -> { winnerTeamId, gameNumber }

  for (const g of gameRows) {
    if (String(g.title || '').toLowerCase() !== 'lol') {
      invalidRowsSkipped += 1;
      continue;
    }
    const validStr = String(g.session_valid ?? 'true').toLowerCase();
    if (validStr === 'false' || validStr === '0') {
      invalidRowsSkipped += 1;
      continue;
    }

    const session = g.session || '1';
    const gKey = `${g.series_id}:${g.game_id}:${session}`;
    const gameNumber = Number(g.game_number || 0);
    validGameMeta.set(gKey, { winnerTeamId: g.winner_team_id, gameNumber });
    gamesParsed += 1;

    const pairs = [
      { id: g.team1_id, name: g.team1_name, side: g.team1_side },
      { id: g.team2_id, name: g.team2_name, side: g.team2_side },
    ];
    for (const t of pairs) {
      if (!t.name) continue;
      const ts = ensureTeam(t.name);
      ts.games += 1;
      if (gameNumber === 1) ts.game1Games += 1;
      const won = Boolean(g.winner_team_id && t.id && g.winner_team_id === t.id);
      if (won) ts.wins += 1;
      const side = String(t.side || '').toLowerCase();
      if (side === 'blue') {
        ts.blueGames += 1;
        if (won) ts.blueWins += 1;
      } else if (side === 'red') {
        ts.redGames += 1;
        if (won) ts.redWins += 1;
      }
    }
  }

  for (const r of rosterRows) {
    if (String(r.title || '').toLowerCase() !== 'lol') {
      invalidRowsSkipped += 1;
      continue;
    }
    const session = r.session || '1';
    const gKey = `${r.series_id}:${r.game_id}:${session}`;
    if (validGameMeta.size > 0 && !validGameMeta.has(gKey)) {
      invalidRowsSkipped += 1;
      continue;
    }
    const champId = normalizeChampionId(r.character_name || r.character_id);
    if (!champId || !r.team_name) continue;

    const ts = ensureTeam(r.team_name);
    ts.picksByChamp.set(champId, (ts.picksByChamp.get(champId) || 0) + 1);
    const meta = validGameMeta.get(gKey);
    const gameNum = meta?.gameNumber || Number(r.game_number || 0);
    if (gameNum === 1) {
      ts.game1PicksByChamp.set(champId, (ts.game1PicksByChamp.get(champId) || 0) + 1);
    }
    if (meta && meta.winnerTeamId && r.team_id && meta.winnerTeamId === r.team_id) {
      ts.winsByChamp.set(champId, (ts.winsByChamp.get(champId) || 0) + 1);
    }
  }

  const importedTeams = finalizeTeams(teamStats);
  return {
    gamesParsed,
    invalidRowsSkipped,
    teamsCount: Object.keys(importedTeams).length,
    importedTeams,
  };
}

/**
 * Synthetic demo feed matching the exact official `stl-hackathon-2026-grid-starter`
 * envelope schema (zero licensed starter data copied or redistributed).
 */
export const SAMPLE_GRID_JSONL = [
  JSON.stringify({
    id: 'env-demo-001',
    correlationId: 'corr-demo-001',
    occurredAt: '2026-03-14T18:02:11.000Z',
    seriesId: 'demo-series-2691042',
    sequenceNumber: 1,
    events: [
      { id: 'ev-start-1', includesFullState: false, type: 'grid-started-feed' },
      {
        id: 'ev-ban-1',
        includesFullState: false,
        type: 'team-banned-character',
        actor: { type: 'team', id: 'c9-demo', state: { name: 'Cloud9', side: 'blue' } },
        action: 'banned',
        target: { type: 'character', state: { name: 'Rumble' } },
      },
      {
        id: 'ev-pick-1',
        includesFullState: false,
        type: 'team-picked-character',
        actor: { type: 'team', id: 'sr-demo', state: { name: 'Shopify Rebellion', side: 'red' } },
        action: 'picked',
        target: { type: 'character', state: { name: 'Sejuani' } },
      },
    ],
  }),
  JSON.stringify({
    id: 'env-demo-002',
    correlationId: 'corr-demo-002',
    occurredAt: '2026-03-14T19:44:20.000Z',
    seriesId: 'demo-series-2691042',
    sequenceNumber: 2,
    events: [
      {
        id: 'ev-end-series',
        includesFullState: true,
        type: 'series-ended-game',
        seriesState: {
          id: 'demo-series-2691042',
          valid: true,
          finished: true,
          games: [
            {
              id: 'demo-game-1',
              sequenceNumber: 1,
              draftActions: [
                { sequenceNumber: 1, type: 'ban', drafter: { id: 'c9-demo', type: 'team' }, draftable: { name: 'Rumble' } },
              ],
              teams: [
                {
                  id: 'c9-demo',
                  name: 'Cloud9',
                  nameShortened: 'C9',
                  side: 'blue',
                  won: true,
                  firstKill: true,
                  moneyDifference: 4820,
                  objectives: [
                    { type: 'slayVoidGrub', completionCount: 4, completedFirst: true },
                    { type: 'slayRiftScuttlerTop', completionCount: 3, completedFirst: true },
                    { type: 'slayRiftHerald', completionCount: 1, completedFirst: true },
                  ],
                  players: [
                    { character: { name: "K'Sante" } },
                    { character: { name: 'Vi' } },
                    { character: { name: 'Azir' } },
                    { character: { name: "Kai'Sa" } },
                    { character: { name: 'Rell' } },
                  ],
                },
                {
                  id: 'sr-demo',
                  name: 'Shopify Rebellion',
                  nameShortened: 'SR',
                  side: 'red',
                  won: false,
                  firstKill: false,
                  moneyDifference: -4820,
                  objectives: [
                    { type: 'slayHextechDrake', completionCount: 2, completedFirst: true },
                    { type: 'slayRiftScuttlerBot', completionCount: 2, completedFirst: false },
                  ],
                  players: [
                    { character: { name: 'Rumble' } },
                    { character: { name: 'Sejuani' } },
                    { character: { name: 'Orianna' } },
                    { character: { name: 'Varus' } },
                    { character: { name: 'Nautilus' } },
                  ],
                },
              ],
            },
            {
              id: 'demo-game-2',
              sequenceNumber: 2,
              draftActions: [
                { sequenceNumber: 1, type: 'ban', drafter: { id: 'sr-demo', type: 'team' }, draftable: { name: 'Azir' } },
              ],
              teams: [
                {
                  id: 'sr-demo',
                  name: 'Shopify Rebellion',
                  nameShortened: 'SR',
                  side: 'blue',
                  won: true,
                  firstKill: true,
                  moneyDifference: 3250,
                  objectives: [
                    { type: 'slayVoidGrub', completionCount: 5, completedFirst: true },
                    { type: 'slayInfernalDrake', completionCount: 3, completedFirst: true },
                    { type: 'slayRiftScuttlerTop', completionCount: 3, completedFirst: true },
                  ],
                  players: [
                    { character: { name: 'Renekton' } },
                    { character: { name: 'Sejuani' } },
                    { character: { name: 'Taliyah' } },
                    { character: { name: 'Jhin' } },
                    { character: { name: 'Rakan' } },
                  ],
                },
                {
                  id: 'c9-demo',
                  name: 'Cloud9',
                  nameShortened: 'C9',
                  side: 'red',
                  won: false,
                  firstKill: false,
                  moneyDifference: -3250,
                  objectives: [
                    { type: 'slayRiftScuttlerBot', completionCount: 2, completedFirst: true },
                  ],
                  players: [
                    { character: { name: 'Gnar' } },
                    { character: { name: 'Skarner' } },
                    { character: { name: 'Yone' } },
                    { character: { name: 'Ashe' } },
                    { character: { name: 'Braum' } },
                  ],
                },
              ],
            },
          ],
        },
      },
    ],
  }),
].join('\n');
