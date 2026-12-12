import { CHAMPION_BY_ID, CHAMPIONS, ROLES, TEAMS } from './data/pro-dataset.mjs';
import {
  advanceToNextGame,
  applyDraftAction,
  createGame3FearlessPreset,
  createSeriesState,
  evaluateDraftState,
  generateHowToWinInsights,
  getCurrentGame,
  getCurrentStep,
  getUnavailableChampions,
  recommendNextActions,
  resetCurrentGame,
  undoDraftAction,
} from './core/fearless-engine.mjs';
import {
  buildGridSeriesQuery,
  fetchGridSeries,
  parseGridMetaCsv,
  parseGridTelemetryPayload,
  SAMPLE_GRID_JSONL,
} from './core/grid-connector.mjs';
import { buildCoachBriefingJson, buildCoachBriefingMarkdown } from './core/briefing-export.mjs';

let teamsRegistry = { ...TEAMS };
let series = createSeriesState({ blueTeamId: 'c9', redTeamId: 'fly', teamsMap: teamsRegistry });
let activeRoleFilter = 'All';
let searchTerm = '';
let scoutMode = 'opponent'; // 'opponent' | 'c9'

const $ = (id) => document.getElementById(id);

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function populateTeamSelects() {
  const game = getCurrentGame(series);
  const blueSel = $('blue-team-select');
  const redSel = $('red-team-select');
  const optionsHtml = Object.values(teamsRegistry)
    .map((t) => `<option value="${escapeHtml(t.id)}">${escapeHtml(t.name)} (${escapeHtml(t.shortName)})</option>`)
    .join('');
  blueSel.innerHTML = optionsHtml;
  redSel.innerHTML = optionsHtml;
  blueSel.value = game.blueTeamId;
  redSel.value = game.redTeamId;
}

function renderWinRateCurve(game, currentBlueWinPct) {
  const points = [{ step: 0, pct: 50.0 }, ...game.history.map((h) => ({ step: h.step, pct: h.blueWinPct }))];
  if (points.length === 1) points.push({ step: 1, pct: currentBlueWinPct });

  const w = 560;
  const h = 110;
  const padX = 28;
  const padY = 14;
  const toX = (step) => padX + (step / 20) * (w - padX * 2);
  const toY = (pct) => padY + ((85 - pct) / 70) * (h - padY * 2);

  const polyline = points.map((p) => `${toX(p.step).toFixed(1)},${toY(p.pct).toFixed(1)}`).join(' ');
  const dots = points
    .slice(1)
    .map(
      (p) =>
        `<circle cx="${toX(p.step).toFixed(1)}" cy="${toY(p.pct).toFixed(1)}" r="3.2" fill="${p.pct >= 50 ? '#00aeef' : '#f43f5e'}" />`
    )
    .join('');

  return `
    <svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" role="img" aria-label="Live draft win-rate swing chart">
      <rect x="0" y="0" width="${w}" height="${h}" rx="8" fill="#040914" />
      <line x1="${padX}" y1="${toY(50)}" x2="${w - padX}" y2="${toY(50)}" stroke="#334155" stroke-dasharray="4 4" />
      <text x="6" y="${toY(50) + 3}" fill="#64748b" font-size="9">50%</text>
      <text x="6" y="${toY(75) + 3}" fill="#00aeef" font-size="9">75%</text>
      <text x="6" y="${toY(25) + 3}" fill="#f43f5e" font-size="9">25%</text>
      <polyline fill="none" stroke="#00aeef" stroke-width="2.4" points="${polyline}" />
      ${dots}
    </svg>
  `;
}

function renderRiftSvg(team) {
  const m = team.macro || TEAMS.fly.macro;
  const pathsSvg = (m.junglePaths || [])
    .map((p, idx) => {
      const color = idx === 0 ? '#00aeef' : idx === 1 ? '#f59e0b' : '#f43f5e';
      const x1 = p.from[0] * 3.2;
      const y1 = p.from[1] * 3.2;
      const x2 = p.to[0] * 3.2;
      const y2 = p.to[1] * 3.2;
      return `
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${idx === 0 ? 4 : 2.5}" stroke-linecap="round" stroke-dasharray="${idx === 2 ? '5 4' : ''}" marker-end="url(#arrow-${idx})" />
        <text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 6}" fill="${color}" font-size="10" font-weight="700" text-anchor="middle">${p.pct}%</text>
      `;
    })
    .join('');

  const wardsSvg = (m.wardHotspots || [])
    .map((w) => {
      const cx = w.x * 3.2;
      const cy = w.y * 3.2;
      return `
        <circle cx="${cx}" cy="${cy}" r="12" fill="rgba(16,185,129,0.22)" stroke="#10b981" stroke-width="1.5" />
        <text x="${cx}" y="${cy + 3}" fill="#ecfdf5" font-size="8.5" font-weight="700" text-anchor="middle">${w.pct}%</text>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 320 320" width="320" height="320" role="img" aria-label="Summoner's Rift early macro pathing map">
      <defs>
        <marker id="arrow-0" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#00aeef"/></marker>
        <marker id="arrow-1" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#f59e0b"/></marker>
        <marker id="arrow-2" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#f43f5e"/></marker>
      </defs>
      <rect x="0" y="0" width="320" height="320" rx="14" fill="#071426" stroke="#1e3354" stroke-width="2" />
      <!-- River diagonal -->
      <path d="M 35 35 Q 160 160 285 285" stroke="#0c2d4d" stroke-width="28" fill="none" stroke-linecap="round" />
      <!-- Lanes -->
      <polyline points="26,294 26,26 294,26" fill="none" stroke="#1e293b" stroke-width="8" />
      <polyline points="26,294 294,294 294,26" fill="none" stroke="#1e293b" stroke-width="8" />
      <line x1="26" y1="294" x2="294" y2="26" stroke="#1e293b" stroke-width="7" />
      <!-- Objective pits -->
      <circle cx="105" cy="96" r="18" fill="rgba(168,85,247,0.18)" stroke="#a855f7" stroke-width="1.5" />
      <text x="105" y="73" fill="#d8b4fe" font-size="9" font-weight="700" text-anchor="middle">GRUBS ${m.earlyObjectivePriority.voidgrubsPct}%</text>
      <circle cx="215" cy="222" r="18" fill="rgba(244,63,94,0.18)" stroke="#f43f5e" stroke-width="1.5" />
      <text x="215" y="252" fill="#fda4af" font-size="9" font-weight="700" text-anchor="middle">DRAGON ${m.earlyObjectivePriority.firstDragonPct}%</text>
      <!-- Bases -->
      <circle cx="30" cy="290" r="14" fill="rgba(0,174,239,0.3)" stroke="#00aeef" />
      <text x="30" y="293" fill="#e0f2fe" font-size="8" font-weight="800" text-anchor="middle">BLUE</text>
      <circle cx="290" cy="30" r="14" fill="rgba(244,63,94,0.3)" stroke="#f43f5e" />
      <text x="290" y="33" fill="#ffe4e6" font-size="8" font-weight="800" text-anchor="middle">RED</text>
      ${pathsSvg}
      ${wardsSvg}
    </svg>
  `;
}

function renderDraftTab() {
  const game = getCurrentGame(series);
  const step = getCurrentStep(series);
  const blueTeam = teamsRegistry[game.blueTeamId] || TEAMS.c9;
  const redTeam = teamsRegistry[game.redTeamId] || TEAMS.fly;
  const evalState = evaluateDraftState(series);
  const { locked, usedInCurrent } = getUnavailableChampions(series);

  // Series pills
  $('series-game-pills').innerHTML = series.games
    .map(
      (g, idx) =>
        `<button class="game-pill ${idx === series.currentGameIndex ? 'active' : ''}" data-game-idx="${idx}">Game ${g.gameNumber} (${(teamsRegistry[g.blueTeamId]?.shortName || g.blueTeamId).toUpperCase()} vs ${(teamsRegistry[g.redTeamId]?.shortName || g.redTeamId).toUpperCase()})</button>`
    )
    .join('');

  // Win-rate banner
  $('wr-blue-name').textContent = `${blueTeam.name} (Blue)`;
  $('wr-red-name').textContent = `${redTeam.name} (Red)`;
  $('wr-blue-pct').textContent = `${evalState.blueWinPct.toFixed(1)}%`;
  $('wr-red-pct').textContent = `${evalState.redWinPct.toFixed(1)}%`;
  $('wr-bar-blue').style.width = `${evalState.blueWinPct}%`;
  $('step-indicator').textContent = step
    ? `Game ${game.gameNumber} · Step ${step.step}/20 · ${step.side === 'blue' ? blueTeam.shortName : redTeam.shortName} ${step.type.toUpperCase()} (${step.label})`
    : `Game ${game.gameNumber} Draft Complete · Click "Next Game (Swap Sides)" to lock Fearless picks!`;

  $('blue-col-title').textContent = `${blueTeam.name} · Blue Side`;
  $('red-col-title').textContent = `${redTeam.name} · Red Side`;
  $('fearless-lock-count').textContent = `${locked.size} Fearless Locked`;

  // Bans
  const renderBans = (bans) =>
    Array.from({ length: 5 }, (_, i) => {
      const id = bans[i];
      const name = id ? CHAMPION_BY_ID[id]?.name || id : `B${i + 1}`;
      return `<div class="ban-slot ${id ? 'filled' : ''}">${escapeHtml(name)}</div>`;
    }).join('');
  $('blue-bans').innerHTML = renderBans(game.blueBans);
  $('red-bans').innerHTML = renderBans(game.redBans);

  // Picks
  const renderPicks = (picks, side) =>
    Array.from({ length: 5 }, (_, i) => {
      const id = picks[i];
      const ch = id ? CHAMPION_BY_ID[id] : null;
      return `<div class="pick-slot ${ch ? `filled-${side}` : ''}"><span>${ch ? escapeHtml(ch.name) : `Pick ${i + 1}`}</span><span class="champ-meta">${ch ? escapeHtml(ch.role) : ''}</span></div>`;
    }).join('');
  $('blue-picks').innerHTML = renderPicks(game.bluePicks, 'blue');
  $('red-picks').innerHTML = renderPicks(game.redPicks, 'red');

  // Squeeze boxes
  const renderSqueeze = (sq, team) => `
    <strong>${escapeHtml(team.shortName)} Fearless Pool</strong><br/>
    S-Tier Remaining: <strong>${sq.totalRemainingS}/${sq.totalInitialS}</strong><br/>
    Tightest Role: <strong class="vuln-${sq.roles.find((r) => r.role === sq.mostVulnerableRole)?.vulnerability || 'SAFE'}">${escapeHtml(sq.mostVulnerableRole)}</strong>
  `;
  $('blue-squeeze-box').innerHTML = renderSqueeze(evalState.poolSqueeze.blue, blueTeam);
  $('red-squeeze-box').innerHTML = renderSqueeze(evalState.poolSqueeze.red, redTeam);

  // Recommendations
  const recs = recommendNextActions(series, 3);
  $('recommendations-list').innerHTML = recs.length
    ? recs
        .map(
          (r) => `
        <button class="rec-card" data-rec-champ="${escapeHtml(r.championId)}" type="button">
          <div class="rec-top">
            <strong>${r.actionType.toUpperCase()} ${escapeHtml(r.name)}</strong>
            <span class="rec-delta">${r.deltaWinPct >= 0 ? '+' : ''}${r.deltaWinPct}%</span>
          </div>
          <div class="rec-reasons">${escapeHtml(r.role)} · ${escapeHtml(r.reasons.join(' · '))}</div>
        </button>
      `
        )
        .join('')
    : `<div class="muted">Game ${game.gameNumber} draft finished. Advance to Game ${Math.min(5, game.gameNumber + 1)} to enforce Fearless lockouts.</div>`;

  // Role filter pills
  $('role-filter-bar').innerHTML = ['All', ...ROLES]
    .map(
      (role) =>
        `<button class="role-btn ${activeRoleFilter === role ? 'active' : ''}" data-role="${role}" type="button">${role}</button>`
    )
    .join('');

  // Champion grid
  const filtered = CHAMPIONS.filter((c) => {
    const roleOk = activeRoleFilter === 'All' || c.role === activeRoleFilter || c.flexRoles.includes(activeRoleFilter);
    const searchOk = !searchTerm || c.name.toLowerCase().includes(searchTerm.toLowerCase());
    return roleOk && searchOk;
  });
  $('champion-grid').innerHTML = filtered
    .map((c) => {
      const lockInfo = locked.get(c.id);
      const usedNow = usedInCurrent.has(c.id);
      const disabled = Boolean(lockInfo || usedNow || !step);
      return `
        <button class="champ-btn ${lockInfo ? 'fearless-locked' : ''}" data-champ="${escapeHtml(c.id)}" ${disabled ? 'disabled' : ''} type="button">
          <span class="champ-name">${escapeHtml(c.name)}</span>
          <span class="champ-meta">${escapeHtml(c.role)} · ${c.damage}</span>
          ${lockInfo ? `<span class="lock-tag">LOCKED G${lockInfo.gameNumber} (${escapeHtml(lockInfo.teamName)})</span>` : usedNow ? `<span class="lock-tag">USED G${game.gameNumber}</span>` : ''}
        </button>
      `;
    })
    .join('');

  // Win-rate swing chart & breakdown
  $('winrate-chart-wrap').innerHTML = renderWinRateCurve(game, evalState.blueWinPct);
  const b = evalState.breakdown;
  const factors = [
    ['Side Edge', b.sideAdvantage],
    ['Meta Strength', b.metaStrength],
    ['Player Comfort', b.playerComfort],
    ['Synergy & Balance', b.synergyAndBalance],
    ['Counters', b.counterMatchups],
    ['Fearless Squeeze', b.fearlessPoolSqueeze],
  ];
  $('breakdown-pills').innerHTML = factors
    .map(
      ([lbl, val]) =>
        `<div class="factor-pill"><span>${lbl}</span><span class="${val >= 0 ? 'pos' : 'neg'}">${val >= 0 ? '+' : ''}${val.toFixed(1)}</span></div>`
    )
    .join('');

  // Coaching Insights
  const insights = generateHowToWinInsights(series);
  $('insights-list').innerHTML = insights
    .map(
      (ins) => `
      <div class="insight-item">
        <span class="insight-tag tag-${ins.severity}">${escapeHtml(ins.tag)}</span>
        <div>${escapeHtml(ins.text)}</div>
      </div>
    `
    )
    .join('');
}

function renderScoutingTab() {
  const game = getCurrentGame(series);
  const oppId = game.blueTeamId === 'c9' ? game.redTeamId : game.blueTeamId;
  const team = scoutMode === 'c9' ? teamsRegistry.c9 || TEAMS.c9 : teamsRegistry[oppId] || TEAMS.fly;
  const evalState = evaluateDraftState(series);
  const squeeze =
    scoutMode === 'c9'
      ? game.blueTeamId === 'c9'
        ? evalState.poolSqueeze.blue
        : evalState.poolSqueeze.red
      : game.blueTeamId === 'c9'
        ? evalState.poolSqueeze.red
        : evalState.poolSqueeze.blue;

  $('scouting-title').textContent =
    scoutMode === 'c9'
      ? `Cloud9 Self-Scouting & Tendency Audit (n=${team.sampleGames} games)`
      : `Opponent Macro Scouting: ${team.name} (${team.region}, n=${team.sampleGames} games)`;

  const m = team.macro || TEAMS.fly.macro;
  $('macro-summary-line').textContent =
    `Blue WR ${team.sideWinRate?.blue ?? 55}% / Red WR ${team.sideWinRate?.red ?? 50}% · First Clear: Bot->Top ${m.firstClearSplit.botToTop}%, Top->Bot ${m.firstClearSplit.topToBot}%, Invade ${m.firstClearSplit.invade}%`;
  $('rift-map-wrap').innerHTML = renderRiftSvg(team);

  $('macro-metrics-grid').innerHTML = `
    <div class="metric-box"><strong>${m.earlyObjectivePriority.voidgrubsPct}%</strong><span>Voidgrub Priority</span></div>
    <div class="metric-box"><strong>${m.earlyObjectivePriority.firstDragonPct}%</strong><span>First Dragon %</span></div>
    <div class="metric-box"><strong>${m.avgGoldDiff15 >= 0 ? '+' : ''}${m.avgGoldDiff15}</strong><span>Avg Gold Diff @15</span></div>
    <div class="metric-box"><strong>${m.firstBloodPct}%</strong><span>First Blood %</span></div>
  `;

  $('pool-matrix').innerHTML = squeeze.roles
    .map(
      (r) => `
      <div class="pool-row">
        <div>
          <strong>${escapeHtml(r.role)}</strong>
          <div class="muted">Remaining S-tier: ${escapeHtml(r.remainingSIds.map((id) => CHAMPION_BY_ID[id]?.name || id).join(', ') || 'None')}</div>
        </div>
        <div class="vuln-${r.vulnerability}">${r.remainingS}/${r.initialS} S-Tier · ${r.vulnerability}</div>
      </div>
    `
    )
    .join('');

  $('tendency-cards').innerHTML = (team.tendencies || [])
    .map((t) => {
      const ch = CHAMPION_BY_ID[t.championId];
      return `
        <div class="tendency-item">
          <strong>${escapeHtml(ch?.name || t.championId)} (${escapeHtml(t.role)})</strong> —
          ${t.game1PickRate}% G1 Pick · ${t.winRate}% WR (n=${t.games})<br/>
          <span class="muted">${escapeHtml(t.note)}</span>
        </div>
      `;
    })
    .join('');
}

function renderBriefingTab() {
  $('briefing-preview').textContent = buildCoachBriefingMarkdown(series);
}

function renderAll() {
  const badge = $('dataset-badge');
  if (series.datasetMode === 'LIVE_GRID_TELEMETRY') {
    badge.className = 'badge badge-live';
    badge.textContent = 'LIVE GRID TELEMETRY';
  } else {
    badge.className = 'badge badge-sample';
    badge.textContent = 'SAMPLE PRO (GRID-SCHEMA)';
  }
  renderDraftTab();
  renderScoutingTab();
  renderBriefingTab();
}

function switchTab(tabName) {
  document.querySelectorAll('.tab').forEach((btn) => {
    const active = btn.dataset.tab === tabName;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('.tab-panel').forEach((p) => {
    p.classList.toggle('active', p.id === `tab-${tabName}`);
  });
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function bindEvents() {
  document.querySelectorAll('.tab').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  $('blue-team-select').addEventListener('change', (e) => {
    const redId = $('red-team-select').value;
    series = createSeriesState({ blueTeamId: e.target.value, redTeamId: redId, teamsMap: teamsRegistry });
    renderAll();
  });

  $('red-team-select').addEventListener('change', (e) => {
    const blueId = $('blue-team-select').value;
    series = createSeriesState({ blueTeamId: blueId, redTeamId: e.target.value, teamsMap: teamsRegistry });
    renderAll();
  });

  $('series-game-pills').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-game-idx]');
    if (!btn) return;
    series.currentGameIndex = Number(btn.dataset.gameIdx);
    populateTeamSelects();
    renderAll();
  });

  $('btn-load-g3').addEventListener('click', () => {
    series = createGame3FearlessPreset(teamsRegistry);
    populateTeamSelects();
    renderAll();
  });

  $('btn-auto-step').addEventListener('click', () => {
    const recs = recommendNextActions(series, 1);
    if (recs.length > 0) {
      applyDraftAction(series, recs[0].championId);
      renderAll();
    }
  });

  $('btn-undo').addEventListener('click', () => {
    undoDraftAction(series);
    renderAll();
  });

  $('btn-next-game').addEventListener('click', () => {
    if (series.games.length < series.bestOf) {
      advanceToNextGame(series, { swapSides: true });
      populateTeamSelects();
      renderAll();
    }
  });

  $('btn-reset-game').addEventListener('click', () => {
    resetCurrentGame(series);
    renderAll();
  });

  $('recommendations-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-rec-champ]');
    if (!btn) return;
    applyDraftAction(series, btn.dataset.recChamp);
    renderAll();
  });

  $('champion-grid').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-champ]');
    if (!btn || btn.disabled) return;
    applyDraftAction(series, btn.dataset.champ);
    renderAll();
  });

  $('role-filter-bar').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-role]');
    if (!btn) return;
    activeRoleFilter = btn.dataset.role;
    renderDraftTab();
  });

  $('champ-search').addEventListener('input', (e) => {
    searchTerm = e.target.value || '';
    renderDraftTab();
  });

  $('btn-scout-opp').addEventListener('click', () => {
    scoutMode = 'opponent';
    renderScoutingTab();
  });
  $('btn-scout-c9').addEventListener('click', () => {
    scoutMode = 'c9';
    renderScoutingTab();
  });

  $('btn-grid-fetch').addEventListener('click', async () => {
    const statusEl = $('grid-live-status');
    const apiKey = $('grid-api-key').value.trim();
    statusEl.textContent = 'Querying official GRID Central Data GraphQL endpoint...';
    try {
      const res = await fetchGridSeries({ apiKey, first: 15 });
      series.datasetMode = 'LIVE_GRID_TELEMETRY';
      statusEl.textContent = `Connected to GRID! Retrieved ${res.series.length} recent official LoL series (total matching: ${res.totalCount}).`;
      renderAll();
    } catch (err) {
      statusEl.textContent = `GRID query notice: ${err.message}`;
    }
  });

  $('btn-load-sample-jsonl').addEventListener('click', () => {
    $('grid-jsonl-input').value = SAMPLE_GRID_JSONL;
    $('grid-import-result').textContent = 'Sample official GRID envelope JSONL loaded (includesFullState + objectives[]). Click "Ingest & Update Workbench".';
  });

  const applyImportedTeams = (importedTeams, summaryMsg) => {
    teamsRegistry = { ...teamsRegistry, ...importedTeams };
    const importedIds = Object.keys(importedTeams);
    const blueId = importedTeams.cloud9 ? 'cloud9' : 'c9';
    const oppId = importedIds.find((id) => id !== 'c9' && id !== 'cloud9') || 'fly';
    series = createSeriesState({ blueTeamId: blueId, redTeamId: oppId, teamsMap: teamsRegistry });
    series.datasetMode = 'LIVE_GRID_TELEMETRY';
    populateTeamSelects();
    $('grid-import-result').textContent = summaryMsg;
    renderAll();
  };

  $('grid-file-input').addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const out = $('grid-import-result');
    try {
      const csvFiles = files.filter((f) => f.name.toLowerCase().endsWith('.csv'));
      if (csvFiles.length > 0) {
        let gamesCsv = '';
        let rostersCsv = '';
        for (const f of csvFiles) {
          const text = await f.text();
          const lower = f.name.toLowerCase();
          if (lower.includes('game') || text.slice(0, 200).includes('winner_team_id')) gamesCsv = text;
          else if (lower.includes('roster') || text.slice(0, 200).includes('character_name')) rostersCsv = text;
        }
        const parsed = parseGridMetaCsv({ gamesCsv, rostersCsv });
        applyImportedTeams(
          parsed.importedTeams,
          `Ingested official GRID meta CSV (${parsed.gamesParsed} valid LoL games, ${parsed.invalidRowsSkipped} non-LoL/invalid rows skipped). Loaded ${parsed.teamsCount} teams into Tabs 1-2!`
        );
      } else {
        const chunks = [];
        for (const f of files) chunks.push(await f.text());
        const combined = chunks.join('\n');
        const parsed = parseGridTelemetryPayload(combined);
        applyImportedTeams(
          parsed.importedTeams,
          `Ingested ${files.length} local GRID file(s): ${parsed.gamesParsed} games, ${parsed.eventsParsed} events (${parsed.invalidSessionsSkipped} invalid session(s) skipped). Loaded ${parsed.teamsCount} team profile(s)!`
        );
      }
    } catch (err) {
      out.textContent = `Local file import error: ${err.message}`;
    }
  });

  $('btn-parse-jsonl').addEventListener('click', () => {
    const raw = $('grid-jsonl-input').value.trim();
    const out = $('grid-import-result');
    try {
      const parsed = parseGridTelemetryPayload(raw);
      applyImportedTeams(
        parsed.importedTeams,
        `Ingested ${parsed.recordsParsed} envelope(s) (${parsed.gamesParsed} games, ${parsed.eventsParsed} events, ${parsed.invalidSessionsSkipped} invalid skipped, ${parsed.malformedLines} malformed). Loaded ${parsed.teamsCount} team profile(s) with real GRID objectives into Tabs 1-2!`
      );
    } catch (err) {
      out.textContent = `Parse error: ${err.message}`;
    }
  });

  $('btn-export-dossier').addEventListener('click', () => {
    switchTab('briefing');
    renderBriefingTab();
  });

  $('btn-copy-md').addEventListener('click', async () => {
    const md = buildCoachBriefingMarkdown(series);
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(md);
    }
    $('btn-copy-md').textContent = 'Copied!';
    setTimeout(() => {
      $('btn-copy-md').textContent = 'Copy Markdown';
    }, 1500);
  });

  $('btn-download-md').addEventListener('click', () => {
    downloadFile('skydraft-c9-coach-dossier.md', buildCoachBriefingMarkdown(series), 'text/markdown');
  });

  $('btn-download-json').addEventListener('click', () => {
    downloadFile(
      'skydraft-c9-coach-dossier.json',
      JSON.stringify(buildCoachBriefingJson(series), null, 2),
      'application/json'
    );
  });
}

// Init
$('grid-graphql-preview').textContent = buildGridSeriesQuery({ first: 15 });
populateTeamSelects();
bindEvents();
renderAll();
