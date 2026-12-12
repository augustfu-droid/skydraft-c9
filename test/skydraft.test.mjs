import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { CHAMPIONS, TEAMS } from '../src/data/pro-dataset.mjs';
import {
  PRO_DRAFT_SEQUENCE,
  advanceToNextGame,
  applyDraftAction,
  createGame3FearlessPreset,
  createSeriesState,
  evaluateDraftState,
  generateHowToWinInsights,
  getCurrentGame,
  getCurrentStep,
  getFearlessLockedChampions,
  recommendNextActions,
  resetCurrentGame,
  undoDraftAction,
} from '../src/core/fearless-engine.mjs';
import {
  GRID_CENTRAL_DATA_URL,
  SAMPLE_GRID_JSONL,
  buildGridSeriesQuery,
  fetchGridSeries,
  parseGridMetaCsv,
  parseGridTelemetryPayload,
} from '../src/core/grid-connector.mjs';
import { buildCoachBriefingJson, buildCoachBriefingMarkdown } from '../src/core/briefing-export.mjs';

test('1. Dataset ships 48 pro champions across all 5 roles and 5 pro teams', () => {
  assert.equal(CHAMPIONS.length, 48);
  assert.equal(Object.keys(TEAMS).length, 5);
  assert.ok(TEAMS.c9 && TEAMS.fly && TEAMS.tl && TEAMS['100t'] && TEAMS.geng);
});

test('2. Official Pro Draft sequence has exact 20 steps (10 bans + 10 picks)', () => {
  assert.equal(PRO_DRAFT_SEQUENCE.length, 20);
  assert.equal(PRO_DRAFT_SEQUENCE.filter((s) => s.type === 'ban').length, 10);
  assert.equal(PRO_DRAFT_SEQUENCE.filter((s) => s.type === 'pick').length, 10);
  assert.equal(PRO_DRAFT_SEQUENCE[0].label, 'BB1');
  assert.equal(PRO_DRAFT_SEQUENCE[6].label, 'BP1');
  assert.equal(PRO_DRAFT_SEQUENCE[19].label, 'RP5');
});

test('3. applyDraftAction advances sequence, records history, and rejects duplicate picks/bans', () => {
  const s = createSeriesState({ blueTeamId: 'c9', redTeamId: 'fly' });
  assert.equal(getCurrentStep(s).label, 'BB1');
  applyDraftAction(s, 'sejuani');
  assert.equal(getCurrentGame(s).blueBans[0], 'sejuani');
  assert.equal(getCurrentStep(s).label, 'RB1');
  assert.throws(() => applyDraftAction(s, 'sejuani'), /already banned or picked/i);
});

test('4. undoDraftAction cleanly reverts last ban/pick and restores prior step', () => {
  const s = createSeriesState();
  applyDraftAction(s, 'rumble');
  applyDraftAction(s, 'skarner');
  assert.equal(getCurrentStep(s).step, 3);
  undoDraftAction(s);
  assert.equal(getCurrentStep(s).step, 2);
  assert.equal(getCurrentGame(s).redBans.length, 0);
});

test('5. Fearless Draft enforces strict lockouts across Game 1 -> Game 2 -> Game 3', () => {
  const s = createGame3FearlessPreset();
  const locked = getFearlessLockedChampions(s);
  assert.equal(locked.size, 20, 'Game 3 Fearless preset must lock all 20 picks from Games 1-2');
  assert.equal(locked.get('sejuani').gameNumber, 1);
  assert.equal(locked.get('maokai').gameNumber, 2);
  assert.throws(() => applyDraftAction(s, 'sejuani'), /Fearless Draft violation/i);
});

test('6. advanceToNextGame swaps Blue/Red sides cleanly and preserves Game 1 lockouts', () => {
  const s = createSeriesState({ blueTeamId: 'c9', redTeamId: 'tl' });
  // Complete 6 bans + 2 picks quickly
  const seq = ['sejuani', 'rumble', 'skarner', 'yone', 'maokai', 'aurora', 'ksante', 'kalista'];
  for (const ch of seq) applyDraftAction(s, ch);
  const g2 = advanceToNextGame(s, { swapSides: true });
  assert.equal(g2.gameNumber, 2);
  assert.equal(g2.blueTeamId, 'tl');
  assert.equal(g2.redTeamId, 'c9');
  const locked = getFearlessLockedChampions(s);
  assert.ok(locked.has('ksante'));
  assert.ok(locked.has('kalista'));
  assert.equal(locked.has('sejuani'), false, 'Bans are NOT Fearless-locked in subsequent games');
});

test('7. resetCurrentGame clears current game without erasing prior Fearless lockouts', () => {
  const s = createGame3FearlessPreset();
  applyDraftAction(s, 'taliyah');
  assert.equal(getCurrentGame(s).blueBans.length, 1);
  resetCurrentGame(s);
  assert.equal(getCurrentGame(s).blueBans.length, 0);
  assert.equal(getFearlessLockedChampions(s).size, 20);
});

test('8. evaluateDraftState stays clamped in [15, 85] and sums to 100%', () => {
  const s = createSeriesState({ blueTeamId: 'c9', redTeamId: 'geng' });
  const ev = evaluateDraftState(s);
  assert.ok(ev.blueWinPct >= 15 && ev.blueWinPct <= 85);
  assert.equal(Number((ev.blueWinPct + ev.redWinPct).toFixed(1)), 100);
});

test('9. Comp evaluation rewards synergy pairs and penalizes full-AD / zero-engage comps', () => {
  const sBalanced = createSeriesState({ blueTeamId: 'c9', redTeamId: 'fly' });
  getCurrentGame(sBalanced).bluePicks.push('ksante', 'sejuani', 'orianna', 'kaisa');
  const evBalanced = evaluateDraftState(sBalanced);

  const sFullAd = createSeriesState({ blueTeamId: 'c9', redTeamId: 'fly' });
  getCurrentGame(sFullAd).bluePicks.push('jayce', 'leesin', 'jhin', 'ezreal');
  const evFullAd = evaluateDraftState(sFullAd);

  assert.ok(
    evBalanced.breakdown.synergyAndBalance > evFullAd.breakdown.synergyAndBalance,
    'Balanced AP/AD + engage + synergy comp must score higher than full-AD zero-engage comp'
  );
});

test('10. Fearless Pool Squeeze escalates from Game 1 to Game 3', () => {
  const g1 = evaluateDraftState(createSeriesState({ blueTeamId: 'c9', redTeamId: 'fly' }));
  const g3 = evaluateDraftState(createGame3FearlessPreset());
  assert.ok(
    g3.poolSqueeze.red.squeezeRatio > g1.poolSqueeze.red.squeezeRatio,
    'Game 3 opponent Fearless squeeze ratio must exceed Game 1'
  );
  assert.ok(g3.poolSqueeze.red.totalRemainingS < g1.poolSqueeze.red.totalRemainingS);
});

test('11. recommendNextActions returns only legal champions sorted by descending deltaWinPct', () => {
  const s = createGame3FearlessPreset();
  const locked = getFearlessLockedChampions(s);
  const recs = recommendNextActions(s, 5);
  assert.equal(recs.length, 5);
  for (let i = 0; i < recs.length; i++) {
    assert.equal(locked.has(recs[i].championId), false, 'Must never recommend Fearless-locked champions');
    if (i > 0) {
      assert.ok(recs[i - 1].deltaWinPct >= recs[i].deltaWinPct, 'Recommendations must be sorted descending');
    }
  }
});

test('12. generateHowToWinInsights returns plain-language Cloud9 coaching insights citing sample size n', () => {
  const s = createSeriesState({ blueTeamId: 'c9', redTeamId: 'fly' });
  const insights = generateHowToWinInsights(s);
  assert.ok(insights.length >= 3);
  assert.ok(insights.every((i) => /n=\d+/.test(i.text)), 'Every insight must cite explicit sample size n');
});

test('13. buildGridSeriesQuery builds valid GRID Central Data GraphQL query for LoL titleId 3', () => {
  const q = buildGridSeriesQuery({ titleId: 3, first: 12 });
  assert.equal(GRID_CENTRAL_DATA_URL, 'https://api-op.grid.gg/central-data/graphql');
  assert.match(q, /titleId:\s*3/);
  assert.match(q, /first:\s*12/);
  assert.match(q, /allSeries/);
});

test('14. fetchGridSeries rejects empty API key cleanly without leaking secrets', async () => {
  await assert.rejects(() => fetchGridSeries({ apiKey: '' }), /GRID API key is required/i);
});

test('15. parseGridTelemetryPayload parses official GRID envelope JSONL, extracts objectives, and tolerates malformed lines', () => {
  const withNoise = `${SAMPLE_GRID_JSONL}\n{not valid json}\n`;
  const parsed = parseGridTelemetryPayload(withNoise);
  assert.equal(parsed.gamesParsed, 2);
  assert.equal(parsed.eventsParsed, 4);
  assert.equal(parsed.officialEnvelopeMode, true);
  assert.equal(parsed.malformedLines, 1);
  assert.equal(parsed.teamsCount, 2);
  assert.ok(parsed.importedTeams.shopifyrebellion, 'Must normalize imported Shopify Rebellion team');
  assert.ok(
    parsed.importedTeams.shopifyrebellion.pools.Jungle.S.includes('sejuani'),
    'Must extract Sejuani into Jungle S-tier from GRID telemetry'
  );
  assert.equal(parsed.importedTeams.cloud9.shortName, 'C9');
  assert.equal(parsed.importedTeams.cloud9.macro.earlyObjectivePriority.voidgrubsPct, 50);
  assert.equal(parsed.importedTeams.cloud9.macro.firstBloodPct, 50);
});

test('16. Coach Briefing Markdown & JSON exports contain draft state, insights, and Zero-PII', () => {
  const s = createGame3FearlessPreset();
  applyDraftAction(s, 'zyra');
  const md = buildCoachBriefingMarkdown(s);
  const json = buildCoachBriefingJson(s);
  assert.match(md, /SkyDraft C9/);
  assert.match(md, /Fearless Draft/);
  assert.match(md, /Zyra/);
  assert.equal(json.gameNumber, 3);
  assert.equal(json.fearlessLockedCount, 20);
  assert.equal(/[A-Za-z]:\\Users\\|\/(?:Users|home)\/|@gmail\.com/i.test(md + JSON.stringify(json)), false);
});

test('17. Multi-envelope GRID feed deduplicates repeated includesFullState and ignores trailing empty grid-ended-feed state', () => {
  const feed = [
    JSON.stringify({
      seriesId: '99001',
      sequenceNumber: 1,
      events: [{ type: 'grid-started-feed', includesFullState: true, seriesState: { id: '99001', valid: true, games: [] } }],
    }),
    JSON.stringify({
      seriesId: '99001',
      sequenceNumber: 2,
      events: [
        {
          type: 'series-started-game',
          includesFullState: true,
          seriesState: {
            id: '99001',
            valid: true,
            games: [
              {
                id: 'g1',
                sequenceNumber: 1,
                teams: [{ id: '1', name: 'Cloud9', side: 'blue', won: false, players: [{ character: { name: 'Vi' } }] }],
              },
            ],
          },
        },
      ],
    }),
    JSON.stringify({
      seriesId: '99001',
      sequenceNumber: 3,
      events: [
        {
          type: 'series-ended-game',
          includesFullState: true,
          seriesState: {
            id: '99001',
            valid: true,
            finished: true,
            games: [
              {
                id: 'g1',
                sequenceNumber: 1,
                teams: [
                  {
                    id: '1',
                    name: 'Cloud9',
                    side: 'blue',
                    won: true,
                    firstKill: true,
                    moneyDifference: 4200,
                    objectives: [
                      { type: 'slayVoidGrub', completionCount: 6, completedFirst: true },
                      { type: 'slayChemtechDrake', completionCount: 3, completedFirst: true },
                    ],
                    players: [{ character: { name: 'Vi' } }, { character: { name: 'Azir' } }],
                  },
                ],
              },
            ],
          },
        },
      ],
    }),
    JSON.stringify({
      seriesId: '99001',
      sequenceNumber: 4,
      events: [{ type: 'grid-ended-feed', includesFullState: true, seriesState: {} }],
    }),
  ].join('\n');

  const parsed = parseGridTelemetryPayload(feed);
  assert.equal(parsed.gamesParsed, 1, 'Repeated includesFullState snapshots must never double-count');
  assert.equal(parsed.importedTeams.cloud9.sampleGames, 1);
  assert.equal(parsed.importedTeams.cloud9.macro.earlyObjectivePriority.voidgrubsPct, 100);
  assert.equal(parsed.importedTeams.cloud9.macro.earlyObjectivePriority.firstDragonPct, 100);
  assert.equal(parsed.importedTeams.cloud9.macro.firstBloodPct, 100);
  assert.equal(parsed.importedTeams.cloud9.macro.avgGoldDiff15, 4200);
});

test('18. Invalid GRID session (valid: false) is strictly excluded per Cloud9 AGENTS.md contract', () => {
  const invalidFeed = JSON.stringify({
    seriesId: 'bad-99',
    sequenceNumber: 1,
    events: [
      {
        type: 'series-ended-game',
        includesFullState: true,
        seriesState: {
          id: 'bad-99',
          valid: false,
          games: [{ id: 'g1', sequenceNumber: 1, teams: [{ id: '1', name: 'TestTeam', side: 'blue', won: true }] }],
        },
      },
    ],
  });
  const parsed = parseGridTelemetryPayload(invalidFeed);
  assert.equal(parsed.invalidSessionsSkipped, 1);
  assert.equal(parsed.gamesParsed, 0);
  assert.equal(parsed.teamsCount, 0);
});

test('19. parseGridMetaCsv parses official meta/games.csv + meta/rosters.csv and filters out val & invalid sessions', () => {
  const gamesCsv = [
    'title,series_id,game_id,game_number,map,patch,started_at,finished,winner_team_id,team1_id,team1_name,team1_side,team1_score,team2_id,team2_name,team2_side,team2_score,session,session_valid',
    'val,100,v1,1,Ascent,9.0,2026-01-01T00:00:00Z,true,t1,t1,Cloud9,attack,13,t2,Sentinels,defend,9,1,true',
    'lol,200,g1,1,Summoners Rift,15.2,2026-01-24T18:00:00Z,true,c9id,c9id,Cloud9,blue,1,tlid,Team Liquid,red,0,1,true',
    'lol,201,g2,1,Summoners Rift,15.2,2026-01-25T18:00:00Z,true,tlid,c9id,Cloud9,blue,0,tlid,Team Liquid,red,1,1,false',
  ].join('\n');
  const rostersCsv = [
    'title,series_id,game_id,game_number,team_id,team_name,side,player_id,player_name,character_id,character_name,participation_status,session',
    'val,100,v1,1,t1,Cloud9,attack,p1,OXY,c1,Jett,active,1',
    'lol,200,g1,1,c9id,Cloud9,blue,p2,Blaber,ch1,Vi,active,1',
    'lol,200,g1,1,tlid,Team Liquid,red,p3,UmTi,ch2,Sejuani,active,1',
    'lol,201,g2,1,c9id,Cloud9,blue,p2,Blaber,ch3,Maokai,active,1',
  ].join('\n');

  const parsed = parseGridMetaCsv({ gamesCsv, rostersCsv });
  assert.equal(parsed.gamesParsed, 1);
  assert.ok(parsed.invalidRowsSkipped >= 3);
  assert.equal(parsed.teamsCount, 2);
  assert.equal(parsed.importedTeams.cloud9.sideWinRate.blue, 100);
  assert.ok(parsed.importedTeams.cloud9.pools.Jungle.S.includes('vi'));
  assert.ok(parsed.importedTeams.teamliquid.pools.Jungle.S.includes('sejuani'));
});

test('20. Repository .gitignore enforces Cloud9 GRID data non-redistribution rules and contains zero .zst/.jsonl files', () => {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const gitignore = fs.readFileSync(path.join(rootDir, '.gitignore'), 'utf8');
  assert.match(gitignore, /stl-hackathon-2026-grid-starter\//);
  assert.match(gitignore, /\*\.zst/);
  assert.match(gitignore, /\*\.jsonl/);

  const walk = (dir) => {
    const hits = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === '.git' || entry.name === 'node_modules') continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) hits.push(...walk(full));
      else if (/\.(zst|jsonl)$/i.test(entry.name)) hits.push(full);
    }
    return hits;
  };
  assert.deepEqual(walk(rootDir), [], 'Repository must never contain licensed .zst or .jsonl data files');
});
