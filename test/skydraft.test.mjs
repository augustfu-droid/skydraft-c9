import test from 'node:test';
import assert from 'node:assert/strict';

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

test('15. parseGridTelemetryPayload parses official GRID Series State + Event JSONL and tolerates malformed lines', () => {
  const withNoise = `${SAMPLE_GRID_JSONL}\n{not valid json}\n`;
  const parsed = parseGridTelemetryPayload(withNoise);
  assert.equal(parsed.gamesParsed, 2);
  assert.equal(parsed.eventsParsed, 2);
  assert.equal(parsed.malformedLines, 1);
  assert.equal(parsed.teamsCount, 2);
  assert.ok(parsed.importedTeams.shopifyrebellion, 'Must normalize imported Shopify Rebellion team');
  assert.ok(
    parsed.importedTeams.shopifyrebellion.pools.Jungle.S.includes('sejuani'),
    'Must extract Sejuani into Jungle S-tier from GRID telemetry'
  );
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
