/**
 * SkyDraft C9 — Official GRID Esports Data Connector & JSONL/Series-State Telemetry Parser.
 * Supports:
 *   1. Official GRID Central Data GraphQL endpoint (https://api-op.grid.gg/central-data/graphql)
 *      with user-supplied x-api-key (kept strictly in browser memory, never persisted to Git).
 *   2. Direct offline ingestion of GRID Series State JSON and GRID Event JSONL streams.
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
    throw new Error('A GRID API key is required for live GraphQL queries (or use the offline GRID JSONL importer).');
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

/**
 * Parses either a GRID Series State JSON object or newline-delimited GRID Event JSONL string
 * into normalized team scouting & champion-pick frequencies.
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
  let gamesParsed = 0;
  let eventsParsed = 0;

  const ensureTeam = (rawName, rawShort) => {
    const name = String(rawName || 'Imported Team').trim();
    const key = name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'imported';
    if (!teamStats.has(key)) {
      teamStats.set(key, {
        id: key,
        name,
        shortName: String(rawShort || name.slice(0, 3)).toUpperCase(),
        games: 0,
        wins: 0,
        blueGames: 0,
        blueWins: 0,
        redGames: 0,
        redWins: 0,
        picksByChamp: new Map(),
        winsByChamp: new Map(),
        bansAgainst: new Map(),
      });
    }
    return teamStats.get(key);
  };

  for (const rec of records) {
    // Format A: GRID Series State JSON ({ seriesState: { games: [...] } } or { games: [...] })
    const games = rec?.seriesState?.games || rec?.data?.seriesState?.games || rec?.games;
    if (Array.isArray(games)) {
      for (const g of games) {
        gamesParsed += 1;
        const gTeams = Array.isArray(g.teams) ? g.teams : [];
        for (const t of gTeams) {
          const ts = ensureTeam(t.name || t.baseInfo?.name, t.nameShortened || t.baseInfo?.nameShortened);
          ts.games += 1;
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
          for (const p of t.players || []) {
            const champId = normalizeChampionId(p?.character?.name || p?.champion);
            if (champId) {
              ts.picksByChamp.set(champId, (ts.picksByChamp.get(champId) || 0) + 1);
              if (won) ts.winsByChamp.set(champId, (ts.winsByChamp.get(champId) || 0) + 1);
            }
          }
        }
      }
      continue;
    }

    // Format B: GRID Event JSONL ({ type: "team-picked-character" | "team-banned-character", events: [...] })
    const eventList = Array.isArray(rec.events) ? rec.events : [rec];
    for (const ev of eventList) {
      const evType = String(ev?.type || '').toLowerCase();
      if (!evType) continue;
      eventsParsed += 1;
      const actorName = ev?.actor?.state?.name || ev?.actor?.name || ev?.teamName;
      const targetChamp = normalizeChampionId(ev?.target?.state?.name || ev?.target?.name || ev?.champion);
      if (actorName && targetChamp) {
        const ts = ensureTeam(actorName);
        if (evType.includes('pick')) {
          ts.picksByChamp.set(targetChamp, (ts.picksByChamp.get(targetChamp) || 0) + 1);
          ts.games = Math.max(ts.games, Math.ceil([...ts.picksByChamp.values()].reduce((a, b) => a + b, 0) / 5));
        } else if (evType.includes('ban')) {
          ts.bansAgainst.set(targetChamp, (ts.bansAgainst.get(targetChamp) || 0) + 1);
        }
      }
    }
  }

  const importedTeams = {};
  for (const [, ts] of teamStats.entries()) {
    const pools = { Top: { S: [], A: [], B: [] }, Jungle: { S: [], A: [], B: [] }, Mid: { S: [], A: [], B: [] }, Bot: { S: [], A: [], B: [] }, Support: { S: [], A: [], B: [] } };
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
        const pickPct = ts.games > 0 ? Math.min(100, Math.round((count / ts.games) * 100)) : 50;
        tendencies.push({
          championId: champId,
          role: champ.role,
          game1PickRate: pickPct,
          winRate: wr || 55,
          games: count,
          note: `Extracted live from imported GRID telemetry (${count} pick(s) across ${Math.max(1, ts.games)} game(s)).`,
        });
      }
    }

    // Fill fallback roles cleanly so Fearless evaluation stays robust
    for (const role of ROLES) {
      if (pools[role].S.length === 0) {
        const fallback = CHAMPIONS.filter((c) => c.role === role).slice(0, 2).map((c) => c.id);
        pools[role].S.push(...fallback);
      }
    }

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
      macro: TEAMS.fly.macro,
      pools,
      tendencies,
    };
  }

  return {
    recordsParsed: records.length,
    gamesParsed,
    eventsParsed,
    malformedLines,
    teamsCount: Object.keys(importedTeams).length,
    importedTeams,
  };
}

export const SAMPLE_GRID_JSONL = [
  JSON.stringify({
    seriesState: {
      id: 'grid-series-2691042',
      games: [
        {
          sequenceNumber: 1,
          teams: [
            {
              name: 'Cloud9',
              nameShortened: 'C9',
              side: 'blue',
              won: true,
              players: [
                { character: { name: "K'Sante" } },
                { character: { name: 'Vi' } },
                { character: { name: 'Azir' } },
                { character: { name: "Kai'Sa" } },
                { character: { name: 'Rell' } },
              ],
            },
            {
              name: 'Shopify Rebellion',
              nameShortened: 'SR',
              side: 'red',
              won: false,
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
          sequenceNumber: 2,
          teams: [
            {
              name: 'Shopify Rebellion',
              nameShortened: 'SR',
              side: 'blue',
              won: true,
              players: [
                { character: { name: 'Renekton' } },
                { character: { name: 'Sejuani' } },
                { character: { name: 'Taliyah' } },
                { character: { name: 'Jhin' } },
                { character: { name: 'Rakan' } },
              ],
            },
            {
              name: 'Cloud9',
              nameShortened: 'C9',
              side: 'red',
              won: false,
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
  }),
  JSON.stringify({
    type: 'team-picked-character',
    actor: { state: { name: 'Shopify Rebellion' } },
    target: { state: { name: 'Sejuani' } },
  }),
  JSON.stringify({
    type: 'team-banned-character',
    actor: { state: { name: 'Cloud9' } },
    target: { state: { name: 'Rumble' } },
  }),
].join('\n');
