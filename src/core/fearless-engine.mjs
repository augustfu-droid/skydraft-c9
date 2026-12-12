/**
 * SkyDraft C9 — Deterministic Bo5 Fearless Draft State Machine & Win-Probability Engine.
 * Zero external dependencies. Runs identically in Node.js (node --test) and modern browsers.
 */
import { CHAMPION_BY_ID, CHAMPIONS, PRESET_GAME3_SCENARIO, ROLES, TEAMS } from '../data/pro-dataset.mjs';

export const PRO_DRAFT_SEQUENCE = [
  // Phase 1 Bans (6)
  { step: 1, phase: 1, type: 'ban', side: 'blue', label: 'BB1' },
  { step: 2, phase: 1, type: 'ban', side: 'red', label: 'RB1' },
  { step: 3, phase: 1, type: 'ban', side: 'blue', label: 'BB2' },
  { step: 4, phase: 1, type: 'ban', side: 'red', label: 'RB2' },
  { step: 5, phase: 1, type: 'ban', side: 'blue', label: 'BB3' },
  { step: 6, phase: 1, type: 'ban', side: 'red', label: 'RB3' },
  // Phase 1 Picks (6)
  { step: 7, phase: 1, type: 'pick', side: 'blue', label: 'BP1' },
  { step: 8, phase: 1, type: 'pick', side: 'red', label: 'RP1' },
  { step: 9, phase: 1, type: 'pick', side: 'red', label: 'RP2' },
  { step: 10, phase: 1, type: 'pick', side: 'blue', label: 'BP2' },
  { step: 11, phase: 1, type: 'pick', side: 'blue', label: 'BP3' },
  { step: 12, phase: 1, type: 'pick', side: 'red', label: 'RP3' },
  // Phase 2 Bans (4)
  { step: 13, phase: 2, type: 'ban', side: 'red', label: 'RB4' },
  { step: 14, phase: 2, type: 'ban', side: 'blue', label: 'BB4' },
  { step: 15, phase: 2, type: 'ban', side: 'red', label: 'RB5' },
  { step: 16, phase: 2, type: 'ban', side: 'blue', label: 'BB5' },
  // Phase 2 Picks (4)
  { step: 17, phase: 2, type: 'pick', side: 'red', label: 'RP4' },
  { step: 18, phase: 2, type: 'pick', side: 'blue', label: 'BP4' },
  { step: 19, phase: 2, type: 'pick', side: 'blue', label: 'BP5' },
  { step: 20, phase: 2, type: 'pick', side: 'red', label: 'RP5' },
];

export function createEmptyGame(gameNumber, blueTeamId, redTeamId) {
  return {
    gameNumber,
    blueTeamId,
    redTeamId,
    blueBans: [],
    redBans: [],
    bluePicks: [],
    redPicks: [],
    history: [], // [{ step, type, side, championId, blueWinPct }]
  };
}

export function createSeriesState({
  blueTeamId = 'c9',
  redTeamId = 'fly',
  bestOf = 5,
  fearless = true,
  teamsMap = TEAMS,
} = {}) {
  const series = {
    bestOf,
    fearless,
    currentGameIndex: 0,
    games: [createEmptyGame(1, blueTeamId, redTeamId)],
    teamsMap,
    datasetMode: 'SAMPLE_PRO_GRID_SCHEMA',
  };
  return series;
}

export function createGame3FearlessPreset(teamsMap = TEAMS) {
  const series = {
    bestOf: 5,
    fearless: true,
    currentGameIndex: 2,
    teamsMap,
    datasetMode: 'SAMPLE_PRO_GRID_SCHEMA',
    games: [
      {
        gameNumber: 1,
        blueTeamId: PRESET_GAME3_SCENARIO.priorGames[0].blueTeamId,
        redTeamId: PRESET_GAME3_SCENARIO.priorGames[0].redTeamId,
        blueBans: ['rumble', 'skarner', 'maokai', 'ashe', 'nautilus'],
        redBans: ['yone', 'aurora', 'varus', 'rakan', 'gnar'],
        bluePicks: [...PRESET_GAME3_SCENARIO.priorGames[0].bluePicks],
        redPicks: [...PRESET_GAME3_SCENARIO.priorGames[0].redPicks],
        history: [],
      },
      {
        gameNumber: 2,
        blueTeamId: PRESET_GAME3_SCENARIO.priorGames[1].blueTeamId,
        redTeamId: PRESET_GAME3_SCENARIO.priorGames[1].redTeamId,
        blueBans: ['zyra', 'taliyah', 'kalista', 'braum', 'ambessa'],
        redBans: ['jayce', 'corki', 'jinx', 'leona', 'viego'],
        bluePicks: [...PRESET_GAME3_SCENARIO.priorGames[1].bluePicks],
        redPicks: [...PRESET_GAME3_SCENARIO.priorGames[1].redPicks],
        history: [],
      },
      createEmptyGame(3, 'c9', 'fly'),
    ],
  };
  return series;
}

export function getCurrentGame(series) {
  return series.games[series.currentGameIndex];
}

export function getCurrentStep(series) {
  const game = getCurrentGame(series);
  const doneCount = game.blueBans.length + game.redBans.length + game.bluePicks.length + game.redPicks.length;
  if (doneCount >= PRO_DRAFT_SEQUENCE.length) return null;
  return PRO_DRAFT_SEQUENCE[doneCount];
}

/**
 * Returns a Map<championId, { gameNumber, side, teamId, teamName }> for all champions
 * picked in earlier games (1 .. currentGameIndex), enforced under Fearless Draft rules.
 */
export function getFearlessLockedChampions(series, upToGameIndex = series.currentGameIndex) {
  const locked = new Map();
  if (!series.fearless) return locked;
  const teams = series.teamsMap || TEAMS;

  for (let i = 0; i < upToGameIndex && i < series.games.length; i++) {
    const g = series.games[i];
    const blueName = teams[g.blueTeamId]?.shortName || g.blueTeamId.toUpperCase();
    const redName = teams[g.redTeamId]?.shortName || g.redTeamId.toUpperCase();
    for (const champId of g.bluePicks) {
      if (!locked.has(champId)) {
        locked.set(champId, { gameNumber: g.gameNumber, side: 'blue', teamId: g.blueTeamId, teamName: blueName });
      }
    }
    for (const champId of g.redPicks) {
      if (!locked.has(champId)) {
        locked.set(champId, { gameNumber: g.gameNumber, side: 'red', teamId: g.redTeamId, teamName: redName });
      }
    }
  }
  return locked;
}

export function getUnavailableChampions(series) {
  const game = getCurrentGame(series);
  const locked = getFearlessLockedChampions(series);
  const usedInCurrent = new Set([
    ...game.blueBans,
    ...game.redBans,
    ...game.bluePicks,
    ...game.redPicks,
  ]);
  return { locked, usedInCurrent };
}

export function isChampionAvailable(series, championId) {
  if (!CHAMPION_BY_ID[championId]) return false;
  const { locked, usedInCurrent } = getUnavailableChampions(series);
  return !locked.has(championId) && !usedInCurrent.has(championId);
}

function getComfortScore(team, championId) {
  if (!team || !team.pools) return 0;
  for (const role of ROLES) {
    const tier = team.pools[role];
    if (!tier) continue;
    if (tier.S?.includes(championId)) return 2.8;
    if (tier.A?.includes(championId)) return 1.4;
    if (tier.B?.includes(championId)) return 0.4;
  }
  return -0.6;
}

function computePoolSqueeze(team, lockedMap, bannedSet, pickedSet) {
  const roleDetails = [];
  let totalRemainingS = 0;
  let totalInitialS = 0;

  for (const role of ROLES) {
    const tier = team?.pools?.[role] || { S: [], A: [], B: [] };
    const initS = tier.S || [];
    const initA = tier.A || [];
    const remS = initS.filter((c) => !lockedMap.has(c) && !bannedSet.has(c) && !pickedSet.has(c));
    const remA = initA.filter((c) => !lockedMap.has(c) && !bannedSet.has(c) && !pickedSet.has(c));
    totalInitialS += initS.length;
    totalRemainingS += remS.length;
    const vulnerability =
      remS.length === 0 ? 'CRITICAL' : remS.length === 1 && remA.length <= 1 ? 'HIGH' : remS.length === 1 ? 'MEDIUM' : 'SAFE';
    roleDetails.push({
      role,
      initialS: initS.length,
      remainingS: remS.length,
      remainingSIds: remS,
      remainingA: remA.length,
      vulnerability,
    });
  }

  const squeezeRatio = totalInitialS > 0 ? Number((1 - totalRemainingS / totalInitialS).toFixed(2)) : 0;
  const mostVulnerable = [...roleDetails].sort((a, b) => a.remainingS - b.remainingS || a.remainingA - b.remainingA)[0];
  return {
    totalInitialS,
    totalRemainingS,
    squeezeRatio,
    mostVulnerableRole: mostVulnerable?.role || 'Jungle',
    roles: roleDetails,
  };
}

function evaluateCompQuality(picks, oppPicks, team) {
  let metaScore = 0;
  let comfortScore = 0;
  let synergyScore = 0;
  let counterScore = 0;
  let balanceScore = 0;

  const pickObjs = picks.map((id) => CHAMPION_BY_ID[id]).filter(Boolean);
  const oppObjs = oppPicks.map((id) => CHAMPION_BY_ID[id]).filter(Boolean);

  for (const c of pickObjs) {
    metaScore += (c.baseWinRate - 51.0) * 1.15;
    comfortScore += getComfortScore(team, c.id);
  }

  // Synergy pairs
  for (let i = 0; i < pickObjs.length; i++) {
    for (let j = i + 1; j < pickObjs.length; j++) {
      if (pickObjs[i].synergies.includes(pickObjs[j].id) || pickObjs[j].synergies.includes(pickObjs[i].id)) {
        synergyScore += 1.6;
      }
    }
  }

  // Direct counters
  for (const c of pickObjs) {
    for (const o of oppObjs) {
      if (c.counters.includes(o.id)) counterScore += 1.5;
    }
  }

  // Damage & engage balance once >= 3 picks are locked
  if (pickObjs.length >= 3) {
    const adCount = pickObjs.filter((c) => c.damage === 'AD').length;
    const apCount = pickObjs.filter((c) => c.damage === 'AP').length;
    const hasEngage = pickObjs.some((c) => c.tags.includes('engage'));
    if (adCount === pickObjs.length || apCount === pickObjs.length) {
      balanceScore -= 2.4;
    } else if (adCount >= 1 && apCount >= 1) {
      balanceScore += 1.0;
    }
    if (!hasEngage && pickObjs.length >= 4) {
      balanceScore -= 1.8;
    } else if (hasEngage) {
      balanceScore += 0.8;
    }
  }

  return { metaScore, comfortScore, synergyScore, counterScore, balanceScore };
}

export function evaluateDraftState(series) {
  const game = getCurrentGame(series);
  const teams = series.teamsMap || TEAMS;
  const blueTeam = teams[game.blueTeamId] || TEAMS.c9;
  const redTeam = teams[game.redTeamId] || TEAMS.fly;
  const locked = getFearlessLockedChampions(series);
  const bannedSet = new Set([...game.blueBans, ...game.redBans]);
  const pickedSet = new Set([...game.bluePicks, ...game.redPicks]);

  const blueEval = evaluateCompQuality(game.bluePicks, game.redPicks, blueTeam);
  const redEval = evaluateCompQuality(game.redPicks, game.bluePicks, redTeam);

  // Side advantage
  const blueSideEdge = 1.2 + ((blueTeam.sideWinRate?.blue ?? 55) - (redTeam.sideWinRate?.red ?? 50)) * 0.12;

  // Pool squeeze pressure (remaining S-tier picks matter more in Games 2-5)
  const blueSqueeze = computePoolSqueeze(blueTeam, locked, bannedSet, pickedSet);
  const redSqueeze = computePoolSqueeze(redTeam, locked, bannedSet, pickedSet);
  const squeezeDelta = (redSqueeze.squeezeRatio - blueSqueeze.squeezeRatio) * (series.currentGameIndex >= 1 ? 7.5 : 3.5);

  const metaDelta = blueEval.metaScore - redEval.metaScore;
  const comfortDelta = blueEval.comfortScore - redEval.comfortScore;
  const synergyDelta = (blueEval.synergyScore + blueEval.balanceScore) - (redEval.synergyScore + redEval.balanceScore);
  const counterDelta = blueEval.counterScore - redEval.counterScore;

  const rawEdge = blueSideEdge + metaDelta + comfortDelta + synergyDelta + counterDelta + squeezeDelta;
  const logistic = 1 / (1 + Math.exp(-rawEdge / 11.5));
  const blueWinPct = Number(Math.max(15, Math.min(85, logistic * 100)).toFixed(1));
  const redWinPct = Number((100 - blueWinPct).toFixed(1));

  return {
    blueWinPct,
    redWinPct,
    breakdown: {
      sideAdvantage: Number(blueSideEdge.toFixed(2)),
      metaStrength: Number(metaDelta.toFixed(2)),
      playerComfort: Number(comfortDelta.toFixed(2)),
      synergyAndBalance: Number(synergyDelta.toFixed(2)),
      counterMatchups: Number(counterDelta.toFixed(2)),
      fearlessPoolSqueeze: Number(squeezeDelta.toFixed(2)),
    },
    poolSqueeze: {
      blue: blueSqueeze,
      red: redSqueeze,
    },
  };
}

export function applyDraftAction(series, championId) {
  const step = getCurrentStep(series);
  if (!step) {
    throw new Error('Draft for this game is already complete.');
  }
  if (!CHAMPION_BY_ID[championId]) {
    throw new Error(`Unknown championId: ${championId}`);
  }
  const { locked, usedInCurrent } = getUnavailableChampions(series);
  if (locked.has(championId)) {
    const info = locked.get(championId);
    throw new Error(`Fearless Draft violation: ${CHAMPION_BY_ID[championId].name} was already picked in Game ${info.gameNumber} (${info.teamName}).`);
  }
  if (usedInCurrent.has(championId)) {
    throw new Error(`${CHAMPION_BY_ID[championId].name} is already banned or picked in Game ${getCurrentGame(series).gameNumber}.`);
  }

  const game = getCurrentGame(series);
  if (step.type === 'ban') {
    if (step.side === 'blue') game.blueBans.push(championId);
    else game.redBans.push(championId);
  } else {
    if (step.side === 'blue') game.bluePicks.push(championId);
    else game.redPicks.push(championId);
  }

  const evalAfter = evaluateDraftState(series);
  game.history.push({
    step: step.step,
    label: step.label,
    type: step.type,
    side: step.side,
    championId,
    blueWinPct: evalAfter.blueWinPct,
  });
  return evalAfter;
}

export function undoDraftAction(series) {
  const game = getCurrentGame(series);
  const last = game.history.pop();
  if (!last) return evaluateDraftState(series);

  if (last.type === 'ban') {
    if (last.side === 'blue') game.blueBans.pop();
    else game.redBans.pop();
  } else {
    if (last.side === 'blue') game.bluePicks.pop();
    else game.redPicks.pop();
  }
  return evaluateDraftState(series);
}

export function advanceToNextGame(series, { swapSides = true } = {}) {
  if (series.games.length >= series.bestOf) {
    throw new Error(`Series is already at Game ${series.bestOf}.`);
  }
  const prev = getCurrentGame(series);
  const nextBlue = swapSides ? prev.redTeamId : prev.blueTeamId;
  const nextRed = swapSides ? prev.blueTeamId : prev.redTeamId;
  const nextGame = createEmptyGame(series.games.length + 1, nextBlue, nextRed);
  series.games.push(nextGame);
  series.currentGameIndex = series.games.length - 1;
  return nextGame;
}

export function resetCurrentGame(series) {
  const g = getCurrentGame(series);
  series.games[series.currentGameIndex] = createEmptyGame(g.gameNumber, g.blueTeamId, g.redTeamId);
  return evaluateDraftState(series);
}

function getFilledRoles(picks) {
  const roles = new Set();
  for (const id of picks) {
    const c = CHAMPION_BY_ID[id];
    if (c) roles.add(c.role);
  }
  return roles;
}

/**
 * Recommends Top-N legal champions for the active ban/pick step, ranked by
 * simulated win-rate impact (+Δ Win%) and coaching heuristics.
 */
export function recommendNextActions(series, limit = 5) {
  const step = getCurrentStep(series);
  if (!step) return [];

  const game = getCurrentGame(series);
  const teams = series.teamsMap || TEAMS;
  const activeTeam = teams[step.side === 'blue' ? game.blueTeamId : game.redTeamId] || TEAMS.c9;
  const oppTeam = teams[step.side === 'blue' ? game.redTeamId : game.blueTeamId] || TEAMS.fly;
  const activePicks = step.side === 'blue' ? game.bluePicks : game.redPicks;
  const oppPicks = step.side === 'blue' ? game.redPicks : game.bluePicks;
  const filledRoles = getFilledRoles(activePicks);
  const baseline = evaluateDraftState(series);
  const baseSideWin = step.side === 'blue' ? baseline.blueWinPct : baseline.redWinPct;

  const candidates = [];
  for (const champ of CHAMPIONS) {
    if (!isChampionAvailable(series, champ.id)) continue;

    // For picks, avoid suggesting duplicate primary role unless flex fills an open role
    if (step.type === 'pick') {
      const canFillOpen = champ.flexRoles.some((r) => !filledRoles.has(r));
      if (!canFillOpen) continue;
    }

    // Clone minimal game state to simulate exact delta
    const simGame = {
      ...game,
      blueBans: [...game.blueBans],
      redBans: [...game.redBans],
      bluePicks: [...game.bluePicks],
      redPicks: [...game.redPicks],
      history: [],
    };
    if (step.type === 'ban') {
      if (step.side === 'blue') simGame.blueBans.push(champ.id);
      else simGame.redBans.push(champ.id);
    } else {
      if (step.side === 'blue') simGame.bluePicks.push(champ.id);
      else simGame.redPicks.push(champ.id);
    }
    const simSeries = {
      ...series,
      games: series.games.map((g, idx) => (idx === series.currentGameIndex ? simGame : g)),
    };
    const after = evaluateDraftState(simSeries);
    const afterSideWin = step.side === 'blue' ? after.blueWinPct : after.redWinPct;
    let deltaWinPct = Number((afterSideWin - baseSideWin).toFixed(1));

    const reasons = [];
    if (step.type === 'ban') {
      const oppComfort = getComfortScore(oppTeam, champ.id);
      const tendency = (oppTeam.tendencies || []).find((t) => t.championId === champ.id);
      if (tendency) {
        deltaWinPct = Number((deltaWinPct + tendency.game1PickRate * 0.04).toFixed(1));
        reasons.push(`Denies ${tendency.game1PickRate}% G1 pick (n=${tendency.games})`);
      } else if (oppComfort >= 2.5) {
        deltaWinPct = Number((deltaWinPct + 1.4).toFixed(1));
        reasons.push(`S-tier comfort for ${oppTeam.shortName}`);
      }
      if (champ.banRate >= 30) reasons.push(`High pro priority (${champ.banRate}% ban)`);
      if (series.currentGameIndex >= 1 && oppComfort >= 2.5) {
        reasons.push(`Triggers G${game.gameNumber} Fearless pool squeeze`);
      }
    } else {
      const myComfort = getComfortScore(activeTeam, champ.id);
      if (myComfort >= 2.5) reasons.push(`S-tier comfort for ${activeTeam.shortName}`);
      const synHit = activePicks.find(
        (id) => CHAMPION_BY_ID[id]?.synergies.includes(champ.id) || champ.synergies.includes(id)
      );
      if (synHit) reasons.push(`Synergizes with ${CHAMPION_BY_ID[synHit].name}`);
      const counterHit = oppPicks.find((id) => champ.counters.includes(id));
      if (counterHit) reasons.push(`Counters ${CHAMPION_BY_ID[counterHit].name}`);
      if (reasons.length === 0) reasons.push(`Strong ${champ.role} meta fit (${champ.baseWinRate}% WR)`);
    }

    candidates.push({
      championId: champ.id,
      name: champ.name,
      role: champ.role,
      actionType: step.type,
      side: step.side,
      deltaWinPct,
      projectedSideWinPct: Number(Math.min(85, Math.max(15, baseSideWin + deltaWinPct)).toFixed(1)),
      reasons: reasons.slice(0, 2),
      sampleGames: oppTeam.sampleGames || 20,
    });
  }

  candidates.sort((a, b) => b.deltaWinPct - a.deltaWinPct || b.projectedSideWinPct - a.projectedSideWinPct);
  return candidates.slice(0, limit);
}

/**
 * Generates plain-language, data-backed "How to Win" coaching insights for Cloud9 coaches.
 */
export function generateHowToWinInsights(series) {
  const game = getCurrentGame(series);
  const teams = series.teamsMap || TEAMS;
  const blueTeam = teams[game.blueTeamId] || TEAMS.c9;
  const redTeam = teams[game.redTeamId] || TEAMS.fly;
  const c9IsBlue = game.blueTeamId === 'c9';
  const opponent = c9IsBlue ? redTeam : blueTeam;
  const evalState = evaluateDraftState(series);
  const oppSqueeze = c9IsBlue ? evalState.poolSqueeze.red : evalState.poolSqueeze.blue;
  const locked = getFearlessLockedChampions(series);

  const insights = [];

  // 1. Primary opponent tendency insight
  const topTendency = (opponent.tendencies || [])[0];
  if (topTendency && CHAMPION_BY_ID[topTendency.championId]) {
    const ch = CHAMPION_BY_ID[topTendency.championId];
    const isLocked = locked.has(topTendency.championId);
    if (isLocked) {
      const info = locked.get(topTendency.championId);
      insights.push({
        tag: 'FEARLESS ADVANTAGE',
        severity: 'good',
        text: `${opponent.name}'s signature ${ch.name} (${topTendency.game1PickRate}% G1 pick, n=${topTendency.games}) is already Fearless-locked from Game ${info.gameNumber}. Target their remaining ${topTendency.role} pool in Phase 2 bans.`,
      });
    } else {
      insights.push({
        tag: 'PHASE 1 BAN PRIORITY',
        severity: 'warn',
        text: `${opponent.name} picks ${ch.name} in ${topTendency.game1PickRate}% of Game 1s with a ${topTendency.winRate}% WR (n=${topTendency.games}). Banning or first-picking ${ch.name} cuts their ${topTendency.role} comfort depth immediately.`,
      });
    }
  }

  // 2. Fearless Pool Squeeze insight
  const vulnRole = oppSqueeze.roles.find((r) => r.role === oppSqueeze.mostVulnerableRole);
  if (vulnRole) {
    const remNames = vulnRole.remainingSIds.map((id) => CHAMPION_BY_ID[id]?.name || id).join(', ') || 'None';
    insights.push({
      tag: `GAME ${game.gameNumber} POOL SQUEEZE`,
      severity: vulnRole.remainingS <= 1 ? 'good' : 'info',
      text: `${opponent.name}'s ${vulnRole.role} pool is their tightest Fearless choke point (${vulnRole.remainingS}/${vulnRole.initialS} S-tier picks left: ${remNames}; n=${opponent.sampleGames} games). Pinching ${vulnRole.role} in Phase 2 bans forces off-comfort picks.`,
    });
  }

  // 3. Macro / Early Objective insight
  if (opponent.macro) {
    const m = opponent.macro;
    const focusObj = m.earlyObjectivePriority.voidgrubsPct >= m.earlyObjectivePriority.firstDragonPct
      ? `Voidgrubs (${m.earlyObjectivePriority.voidgrubsPct}%)`
      : `First Dragon (${m.earlyObjectivePriority.firstDragonPct}%)`;
    const clearPref = m.firstClearSplit.botToTop >= m.firstClearSplit.topToBot
      ? `Bot -> Top (${m.firstClearSplit.botToTop}%)`
      : `Top -> Bot (${m.firstClearSplit.topToBot}%)`;
    insights.push({
      tag: 'EARLY MACRO PREP',
      severity: 'info',
      text: `${opponent.name} paths ${clearPref} and prioritizes ${focusObj} (n=${opponent.sampleGames} games, avg GD@15: ${m.avgGoldDiff15 >= 0 ? '+' : ''}${m.avgGoldDiff15}). Draft mid/jungle wave priority before 5:30 to contest first setup.`,
    });
  }

  return insights;
}
