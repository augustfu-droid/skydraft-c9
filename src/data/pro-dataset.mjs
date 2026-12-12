/**
 * SkyDraft C9 — Curated Pro League of Legends Dataset (GRID-Schema Compatible).
 * Transparently badged as SAMPLE_PRO_GRID_SCHEMA when no live GRID API key or JSONL file is loaded.
 * All stats, sample sizes, and matchups are designed to power deterministic Fearless Draft
 * simulations and macro scouting workflows for Cloud9 coaching staff.
 */

export const ROLES = ['Top', 'Jungle', 'Mid', 'Bot', 'Support'];

export const CHAMPIONS = [
  // TOP (10)
  { id: 'ksante', name: "K'Sante", role: 'Top', flexRoles: ['Top'], damage: 'AD', baseWinRate: 51.8, pickRate: 34, banRate: 28, tags: ['engage', 'frontline', 'skirmish'], synergies: ['sejuani', 'orianna', 'kaisa'], counters: ['renekton', 'gnar'], accent: '#38bdf8' },
  { id: 'rumble', name: 'Rumble', role: 'Top', flexRoles: ['Top', 'Mid'], damage: 'AP', baseWinRate: 52.4, pickRate: 26, banRate: 41, tags: ['engage', 'teamfight', 'objective'], synergies: ['jarvaniv', 'sejuani', 'jhin'], counters: ['ksante', 'ornn'], accent: '#f97316' },
  { id: 'renekton', name: 'Renekton', role: 'Top', flexRoles: ['Top'], damage: 'AD', baseWinRate: 50.6, pickRate: 29, banRate: 18, tags: ['skirmish', 'frontline', 'early'], synergies: ['nidalee', 'taliyah', 'sejuani'], counters: ['jax', 'gnar'], accent: '#22c55e' },
  { id: 'gnar', name: 'Gnar', role: 'Top', flexRoles: ['Top'], damage: 'AD', baseWinRate: 51.1, pickRate: 24, banRate: 14, tags: ['engage', 'split', 'teamfight'], synergies: ['azir', 'ori', 'viego'], counters: ['ornn', 'ksante'], accent: '#eab308' },
  { id: 'jax', name: 'Jax', role: 'Top', flexRoles: ['Top'], damage: 'MIXED', baseWinRate: 51.5, pickRate: 21, banRate: 19, tags: ['split', 'skirmish', 'scaling'], synergies: ['orianna', 'lulu', 'sejuani'], counters: ['camille', 'gnar'], accent: '#a855f7' },
  { id: 'ornn', name: 'Ornn', role: 'Top', flexRoles: ['Top'], damage: 'MIXED', baseWinRate: 51.2, pickRate: 18, banRate: 10, tags: ['engage', 'frontline', 'scaling'], synergies: ['jinx', 'azir', 'orianna'], counters: ['renekton', 'jayce'], accent: '#ef4444' },
  { id: 'jayce', name: 'Jayce', role: 'Top', flexRoles: ['Top', 'Mid'], damage: 'AD', baseWinRate: 50.9, pickRate: 19, banRate: 17, tags: ['poke', 'early', 'split'], synergies: ['maokai', 'nidalee', 'varus'], counters: ['ksante', 'rumble'], accent: '#60a5fa' },
  { id: 'camille', name: 'Camille', role: 'Top', flexRoles: ['Top'], damage: 'AD', baseWinRate: 51.0, pickRate: 15, banRate: 12, tags: ['engage', 'split', 'pick'], synergies: ['galio', 'taliyah', 'sejuani'], counters: ['jayce', 'rumble'], accent: '#38bdf8' },
  { id: 'aatrox', name: 'Aatrox', role: 'Top', flexRoles: ['Top'], damage: 'AD', baseWinRate: 50.4, pickRate: 17, banRate: 11, tags: ['skirmish', 'frontline', 'teamfight'], synergies: ['sejuani', 'orianna', 'rell'], counters: ['gnar', 'rumble'], accent: '#dc2626' },
  { id: 'ambessa', name: 'Ambessa', role: 'Top', flexRoles: ['Top'], damage: 'AD', baseWinRate: 52.1, pickRate: 22, banRate: 31, tags: ['engage', 'skirmish', 'dive'], synergies: ['orianna', 'vi', 'rakan'], counters: ['jayce', 'gnar'], accent: '#f59e0b' },

  // JUNGLE (10)
  { id: 'sejuani', name: 'Sejuani', role: 'Jungle', flexRoles: ['Jungle'], damage: 'AP', baseWinRate: 52.6, pickRate: 36, banRate: 32, tags: ['engage', 'frontline', 'objective'], synergies: ['renekton', 'jax', 'yone', 'ksante'], counters: ['vi', 'viego'], accent: '#38bdf8' },
  { id: 'vi', name: 'Vi', role: 'Jungle', flexRoles: ['Jungle'], damage: 'AD', baseWinRate: 51.9, pickRate: 31, banRate: 27, tags: ['engage', 'pick', 'dive'], synergies: ['ahri', 'taliyah', 'kaisa', 'ambessa'], counters: ['zyra', 'nidalee'], accent: '#ec4899' },
  { id: 'maokai', name: 'Maokai', role: 'Jungle', flexRoles: ['Jungle', 'Support'], damage: 'AP', baseWinRate: 52.2, pickRate: 28, banRate: 30, tags: ['engage', 'objective', 'frontline'], synergies: ['jayce', 'varus', 'corki'], counters: ['viego', 'leesin'], accent: '#10b981' },
  { id: 'viego', name: 'Viego', role: 'Jungle', flexRoles: ['Jungle'], damage: 'AD', baseWinRate: 51.3, pickRate: 25, banRate: 16, tags: ['skirmish', 'reset', 'scaling'], synergies: ['lissandra', 'nautilus', 'gnar'], counters: ['maokai', 'sejuani'], accent: '#14b8a6' },
  { id: 'jarvaniv', name: 'Jarvan IV', role: 'Jungle', flexRoles: ['Jungle'], damage: 'AD', baseWinRate: 51.1, pickRate: 22, banRate: 13, tags: ['engage', 'early', 'teamfight'], synergies: ['rumble', 'orianna', 'kaisa'], counters: ['zyra', 'skarner'], accent: '#f59e0b' },
  { id: 'skarner', name: 'Skarner', role: 'Jungle', flexRoles: ['Jungle', 'Top'], damage: 'AD', baseWinRate: 52.8, pickRate: 30, banRate: 44, tags: ['engage', 'frontline', 'objective'], synergies: ['orianna', 'azir', 'jinx'], counters: ['leesin', 'vi'], accent: '#a855f7' },
  { id: 'xinzhao', name: 'Xin Zhao', role: 'Jungle', flexRoles: ['Jungle'], damage: 'AD', baseWinRate: 50.8, pickRate: 20, banRate: 11, tags: ['early', 'skirmish', 'objective'], synergies: ['ahri', 'orianna', 'rakan'], counters: ['nidalee', 'viego'], accent: '#3b82f6' },
  { id: 'leesin', name: 'Lee Sin', role: 'Jungle', flexRoles: ['Jungle'], damage: 'AD', baseWinRate: 50.2, pickRate: 18, banRate: 12, tags: ['early', 'skirmish', 'pick'], synergies: ['taliyah', 'ahri', 'kaisa'], counters: ['zyra', 'nidalee'], accent: '#ef4444' },
  { id: 'nidalee', name: 'Nidalee', role: 'Jungle', flexRoles: ['Jungle'], damage: 'AP', baseWinRate: 50.9, pickRate: 14, banRate: 15, tags: ['poke', 'early', 'skirmish'], synergies: ['renekton', 'jayce', 'caitlyn'], counters: ['sejuani', 'maokai'], accent: '#22c55e' },
  { id: 'zyra', name: 'Zyra', role: 'Jungle', flexRoles: ['Jungle'], damage: 'AP', baseWinRate: 51.7, pickRate: 16, banRate: 21, tags: ['objective', 'poke', 'teamfight'], synergies: ['jhin', 'varus', 'ksante'], counters: ['sejuani', 'skarner'], accent: '#84cc16' },

  // MID (10)
  { id: 'azir', name: 'Azir', role: 'Mid', flexRoles: ['Mid'], damage: 'AP', baseWinRate: 52.5, pickRate: 35, banRate: 38, tags: ['scaling', 'teamfight', 'engage'], synergies: ['skarner', 'ornn', 'rell'], counters: ['orianna', 'corki'], accent: '#eab308' },
  { id: 'orianna', name: 'Orianna', role: 'Mid', flexRoles: ['Mid'], damage: 'AP', baseWinRate: 51.9, pickRate: 33, banRate: 22, tags: ['teamfight', 'scaling', 'control'], synergies: ['jarvaniv', 'vi', 'ksante', 'ambessa'], counters: ['taliyah', 'ahri'], accent: '#38bdf8' },
  { id: 'taliyah', name: 'Taliyah', role: 'Mid', flexRoles: ['Mid', 'Jungle'], damage: 'AP', baseWinRate: 51.6, pickRate: 27, banRate: 24, tags: ['pick', 'objective', 'control'], synergies: ['vi', 'renekton', 'leesin'], counters: ['sylas', 'ahri'], accent: '#f97316' },
  { id: 'ahri', name: 'Ahri', role: 'Mid', flexRoles: ['Mid'], damage: 'AP', baseWinRate: 51.4, pickRate: 29, banRate: 18, tags: ['pick', 'skirmish', 'dive'], synergies: ['vi', 'xinzhao', 'kaisa'], counters: ['orianna', 'hwei'], accent: '#ec4899' },
  { id: 'yone', name: 'Yone', role: 'Mid', flexRoles: ['Mid', 'Top'], damage: 'MIXED', baseWinRate: 52.3, pickRate: 26, banRate: 39, tags: ['skirmish', 'scaling', 'engage'], synergies: ['sejuani', 'maokai', 'rell'], counters: ['azir', 'hwei'], accent: '#ef4444' },
  { id: 'corki', name: 'Corki', role: 'Mid', flexRoles: ['Mid', 'Bot'], damage: 'MIXED', baseWinRate: 51.2, pickRate: 24, banRate: 17, tags: ['poke', 'scaling', 'early'], synergies: ['maokai', 'sejuani', 'braum'], counters: ['sylas', 'galio'], accent: '#f59e0b' },
  { id: 'sylas', name: 'Sylas', role: 'Mid', flexRoles: ['Mid'], damage: 'AP', baseWinRate: 51.0, pickRate: 19, banRate: 15, tags: ['skirmish', 'dive', 'pick'], synergies: ['sejuani', 'vi', 'rakan'], counters: ['azir', 'maokai'], accent: '#6366f1' },
  { id: 'galio', name: 'Galio', role: 'Mid', flexRoles: ['Mid', 'Support'], damage: 'AP', baseWinRate: 51.3, pickRate: 16, banRate: 12, tags: ['engage', 'protect', 'teamfight'], synergies: ['camille', 'vi', 'kaisa'], counters: ['ahri', 'sylas'], accent: '#cbd5e1' },
  { id: 'hwei', name: 'Hwei', role: 'Mid', flexRoles: ['Mid'], damage: 'AP', baseWinRate: 50.8, pickRate: 17, banRate: 11, tags: ['poke', 'control', 'teamfight'], synergies: ['jarvaniv', 'skarner', 'jhin'], counters: ['taliyah', 'orianna'], accent: '#818cf8' },
  { id: 'aurora', name: 'Aurora', role: 'Mid', flexRoles: ['Mid', 'Top'], damage: 'AP', baseWinRate: 52.0, pickRate: 23, banRate: 34, tags: ['teamfight', 'skirmish', 'dive'], synergies: ['jarvaniv', 'rumble', 'missfortune'], counters: ['orianna', 'azir'], accent: '#2dd4bf' },

  // BOT (9)
  { id: 'kaisa', name: "Kai'Sa", role: 'Bot', flexRoles: ['Bot'], damage: 'MIXED', baseWinRate: 52.1, pickRate: 34, banRate: 23, tags: ['dive', 'skirmish', 'scaling'], synergies: ['nautilus', 'rakan', 'vi', 'rell'], counters: ['ezreal', 'jhin'], accent: '#a855f7' },
  { id: 'varus', name: 'Varus', role: 'Bot', flexRoles: ['Bot'], damage: 'MIXED', baseWinRate: 51.8, pickRate: 31, banRate: 29, tags: ['poke', 'early', 'engage'], synergies: ['maokai', 'zyra', 'ashe'], counters: ['kaisa', 'xayah'], accent: '#c084fc' },
  { id: 'ashe', name: 'Ashe', role: 'Bot', flexRoles: ['Bot', 'Support'], damage: 'AD', baseWinRate: 52.0, pickRate: 28, banRate: 33, tags: ['engage', 'pick', 'early'], synergies: ['braum', 'zyra', 'rumble'], counters: ['kalista', 'ezreal'], accent: '#38bdf8' },
  { id: 'jhin', name: 'Jhin', role: 'Bot', flexRoles: ['Bot'], damage: 'AD', baseWinRate: 51.4, pickRate: 27, banRate: 14, tags: ['pick', 'poke', 'early'], synergies: ['rumble', 'hwei', 'nautilus'], counters: ['ezreal', 'xayah'], accent: '#f43f5e' },
  { id: 'ezreal', name: 'Ezreal', role: 'Bot', flexRoles: ['Bot'], damage: 'AD', baseWinRate: 50.9, pickRate: 25, banRate: 12, tags: ['poke', 'skirmish', 'safe'], synergies: ['karma', 'leona', 'maokai'], counters: ['ashe', 'jinx'], accent: '#facc15' },
  { id: 'jinx', name: 'Jinx', role: 'Bot', flexRoles: ['Bot'], damage: 'AD', baseWinRate: 51.6, pickRate: 21, banRate: 13, tags: ['scaling', 'teamfight', 'protect'], synergies: ['lulu', 'thresh', 'ornn', 'skarner'], counters: ['jhin', 'varus'], accent: '#ec4899' },
  { id: 'xayah', name: 'Xayah', role: 'Bot', flexRoles: ['Bot'], damage: 'AD', baseWinRate: 51.1, pickRate: 20, banRate: 11, tags: ['protect', 'teamfight', 'scaling'], synergies: ['rakan', 'nautilus', 'sejuani'], counters: ['kaisa', 'vi'], accent: '#e11d48' },
  { id: 'kalista', name: 'Kalista', role: 'Bot', flexRoles: ['Bot'], damage: 'AD', baseWinRate: 51.9, pickRate: 19, banRate: 35, tags: ['early', 'objective', 'engage'], synergies: ['renata', 'rell', 'nautilus'], counters: ['kaisa', 'jinx'], accent: '#14b8a6' },
  { id: 'missfortune', name: 'Miss Fortune', role: 'Bot', flexRoles: ['Bot'], damage: 'AD', baseWinRate: 50.8, pickRate: 16, banRate: 9, tags: ['teamfight', 'early', 'objective'], synergies: ['rell', 'aurora', 'jarvaniv'], counters: ['ashe', 'varus'], accent: '#fb7185' },

  // SUPPORT (9)
  { id: 'rell', name: 'Rell', role: 'Support', flexRoles: ['Support'], damage: 'AP', baseWinRate: 52.3, pickRate: 35, banRate: 26, tags: ['engage', 'frontline', 'teamfight'], synergies: ['missfortune', 'kaisa', 'azir', 'yone'], counters: ['leona', 'nautilus'], accent: '#f59e0b' },
  { id: 'nautilus', name: 'Nautilus', role: 'Support', flexRoles: ['Support'], damage: 'AP', baseWinRate: 51.5, pickRate: 32, banRate: 19, tags: ['engage', 'pick', 'frontline'], synergies: ['kaisa', 'jhin', 'kalista', 'viego'], counters: ['lulu', 'karma'], accent: '#38bdf8' },
  { id: 'rakan', name: 'Rakan', role: 'Support', flexRoles: ['Support'], damage: 'AP', baseWinRate: 51.8, pickRate: 30, banRate: 21, tags: ['engage', 'dive', 'teamfight'], synergies: ['xayah', 'kaisa', 'ambessa', 'xinzhao'], counters: ['braum', 'renata'], accent: '#fbbf24' },
  { id: 'alistar', name: 'Alistar', role: 'Support', flexRoles: ['Support'], damage: 'AP', baseWinRate: 51.2, pickRate: 23, banRate: 14, tags: ['engage', 'frontline', 'protect'], synergies: ['orianna', 'kaisa', 'jinx'], counters: ['nautilus', 'leona'], accent: '#818cf8' },
  { id: 'leona', name: 'Leona', role: 'Support', flexRoles: ['Support'], damage: 'AP', baseWinRate: 51.1, pickRate: 24, banRate: 15, tags: ['engage', 'pick', 'early'], synergies: ['ezreal', 'jhin', 'missfortune'], counters: ['lulu', 'renata'], accent: '#eab308' },
  { id: 'braum', name: 'Braum', role: 'Support', flexRoles: ['Support'], damage: 'AP', baseWinRate: 51.4, pickRate: 19, banRate: 11, tags: ['protect', 'frontline', 'counterengage'], synergies: ['ashe', 'corki', 'jinx'], counters: ['nautilus', 'rell'], accent: '#60a5fa' },
  { id: 'renata', name: 'Renata Glasc', role: 'Support', flexRoles: ['Support'], damage: 'AP', baseWinRate: 51.7, pickRate: 18, banRate: 20, tags: ['protect', 'counterengage', 'teamfight'], synergies: ['kalista', 'varus', 'jinx'], counters: ['rell', 'rakan'], accent: '#c084fc' },
  { id: 'lulu', name: 'Lulu', role: 'Support', flexRoles: ['Support'], damage: 'AP', baseWinRate: 50.9, pickRate: 15, banRate: 12, tags: ['protect', 'scaling', 'peel'], synergies: ['jinx', 'jax', 'kaisa'], counters: ['vi', 'sylas'], accent: '#a855f7' },
  { id: 'karma', name: 'Karma', role: 'Support', flexRoles: ['Support', 'Mid'], damage: 'AP', baseWinRate: 50.7, pickRate: 16, banRate: 14, tags: ['poke', 'early', 'protect'], synergies: ['ezreal', 'varus', 'jayce'], counters: ['braum', 'alistar'], accent: '#10b981' },
];

export const CHAMPION_BY_ID = Object.fromEntries(CHAMPIONS.map((c) => [c.id, c]));

export const TEAMS = {
  c9: {
    id: 'c9',
    name: 'Cloud9',
    shortName: 'C9',
    region: 'LTA North',
    sampleGames: 24,
    sideWinRate: { blue: 64.3, red: 54.5 },
    macro: {
      firstClearSplit: { botToTop: 58, topToBot: 30, invade: 12 },
      earlyObjectivePriority: { voidgrubsPct: 68, firstDragonPct: 54, riftHeraldPct: 62 },
      avgGoldDiff15: 1180,
      firstBloodPct: 58,
      wardHotspots: [
        { x: 36, y: 31, label: 'Top River Grub Pixel', pct: 74, side: 'Blue' },
        { x: 48, y: 46, label: 'Mid Raptor Entrance', pct: 66, side: 'Both' },
        { x: 64, y: 69, label: 'Bot Tri-Brush Dive', pct: 59, side: 'Red' },
      ],
      junglePaths: [
        { from: [62, 76], to: [34, 30], pct: 58, label: 'Bot -> Top 6-Camp into Grubs' },
        { from: [32, 34], to: [68, 72], pct: 30, label: 'Top -> Bot Level-3 Dive' },
        { from: [45, 52], to: [56, 36], pct: 12, label: 'Raptor / Red Invade' },
      ],
    },
    pools: {
      Top: { S: ['ksante', 'rumble', 'jax'], A: ['gnar', 'ambessa', 'renekton'], B: ['ornn', 'aatrox'] },
      Jungle: { S: ['vi', 'sejuani', 'skarner'], A: ['viego', 'xinzhao', 'maokai'], B: ['jarvaniv', 'leesin'] },
      Mid: { S: ['azir', 'orianna', 'yone'], A: ['ahri', 'taliyah', 'aurora'], B: ['sylas', 'corki'] },
      Bot: { S: ['kaisa', 'varus', 'ashe'], A: ['jhin', 'ezreal', 'jinx'], B: ['xayah', 'kalista'] },
      Support: { S: ['rell', 'rakan', 'nautilus'], A: ['alistar', 'braum', 'renata'], B: ['leona', 'lulu'] },
    },
    tendencies: [
      { championId: 'rumble', role: 'Top', game1PickRate: 46, winRate: 71, games: 11, note: 'High-priority Blue-1/2 flex anchor for Voidgrub fights.' },
      { championId: 'vi', role: 'Jungle', game1PickRate: 52, winRate: 67, games: 12, note: 'Preferred dive enabler paired with Ahri/Orianna.' },
      { championId: 'rell', role: 'Support', game1PickRate: 49, winRate: 69, games: 13, note: 'Primary engage engage tool; Game 3+ fallback shifts to Alistar/Braum.' },
    ],
  },
  fly: {
    id: 'fly',
    name: 'FlyQuest',
    shortName: 'FLY',
    region: 'LTA North',
    sampleGames: 22,
    sideWinRate: { blue: 63.6, red: 54.5 },
    macro: {
      firstClearSplit: { botToTop: 64, topToBot: 22, invade: 14 },
      earlyObjectivePriority: { voidgrubsPct: 73, firstDragonPct: 48, riftHeraldPct: 68 },
      avgGoldDiff15: 940,
      firstBloodPct: 55,
      wardHotspots: [
        { x: 35, y: 29, label: 'Grub Pit Control Ward', pct: 81, side: 'Blue' },
        { x: 52, y: 41, label: 'Enemy Blue Sentinel', pct: 63, side: 'Both' },
        { x: 67, y: 65, label: 'Bot River Scuttle', pct: 52, side: 'Red' },
      ],
      junglePaths: [
        { from: [60, 74], to: [33, 28], pct: 64, label: 'Bot -> Top Full Clear for 6-Grub Stack' },
        { from: [31, 33], to: [67, 71], pct: 22, label: 'Top -> Bot Counter-Gank' },
        { from: [46, 48], to: [58, 34], pct: 14, label: 'Level-2 Jungle Track Invade' },
      ],
    },
    pools: {
      Top: { S: ['ksante', 'ornn'], A: ['gnar', 'renekton', 'rumble'], B: ['aatrox', 'camille'] },
      Jungle: { S: ['sejuani', 'maokai', 'zyra'], A: ['skarner', 'xinzhao'], B: ['viego', 'nidalee'] },
      Mid: { S: ['orianna', 'azir', 'hwei'], A: ['taliyah', 'corki'], B: ['galio', 'ahri'] },
      Bot: { S: ['jhin', 'ashe', 'varus'], A: ['kaisa', 'jinx'], B: ['ezreal', 'missfortune'] },
      Support: { S: ['rell', 'renata'], A: ['nautilus', 'braum', 'rakan'], B: ['alistar', 'karma'] },
    },
    tendencies: [
      { championId: 'sejuani', role: 'Jungle', game1PickRate: 68, winRate: 73, games: 19, note: 'Core Game 1 frontline anchor; banning Sejuani forces risky AP jungle pivots by Game 3.' },
      { championId: 'orianna', role: 'Mid', game1PickRate: 54, winRate: 67, games: 15, note: 'Controls mid wave prior to 6-minute Voidgrub spawn.' },
      { championId: 'renata', role: 'Support', game1PickRate: 41, winRate: 69, games: 13, note: 'Signature counter-engage pick against dive comps.' },
    ],
  },
  tl: {
    id: 'tl',
    name: 'Team Liquid',
    shortName: 'TL',
    region: 'LTA North',
    sampleGames: 26,
    sideWinRate: { blue: 69.2, red: 53.8 },
    macro: {
      firstClearSplit: { botToTop: 42, topToBot: 49, invade: 9 },
      earlyObjectivePriority: { voidgrubsPct: 58, firstDragonPct: 69, riftHeraldPct: 54 },
      avgGoldDiff15: 1320,
      firstBloodPct: 62,
      wardHotspots: [
        { x: 64, y: 67, label: 'Dragon Pit Deep Vision', pct: 79, side: 'Both' },
        { x: 46, y: 54, label: 'Mid Bot-Side River Bush', pct: 71, side: 'Blue' },
        { x: 32, y: 31, label: 'Top Lane Swap Ward', pct: 62, side: 'Red' },
      ],
      junglePaths: [
        { from: [30, 32], to: [68, 72], pct: 49, label: 'Top -> Bot 3-Camp into Early Dragon' },
        { from: [62, 76], to: [34, 30], pct: 42, label: 'Bot -> Top Standard Lane-Swap Cover' },
        { from: [44, 56], to: [58, 66], pct: 9, label: 'Bot Jungle Split Invade' },
      ],
    },
    pools: {
      Top: { S: ['ksante', 'renekton', 'gnar'], A: ['rumble', 'ornn'], B: ['jax', 'aatrox'] },
      Jungle: { S: ['skarner', 'sejuani'], A: ['vi', 'maokai', 'jarvaniv'], B: ['xinzhao', 'viego'] },
      Mid: { S: ['taliyah', 'azir'], A: ['corki', 'ahri', 'aurora'], B: ['orianna', 'galio'] },
      Bot: { S: ['kalista', 'varus', 'ashe'], A: ['kaisa', 'jhin'], B: ['ezreal', 'missfortune'] },
      Support: { S: ['nautilus', 'rell', 'leona'], A: ['rakan', 'braum'], B: ['alistar', 'renata'] },
    },
    tendencies: [
      { championId: 'kalista', role: 'Bot', game1PickRate: 62, winRate: 75, games: 16, note: 'Drives TL early Dragon stacking & 2v2 bot lane priority.' },
      { championId: 'taliyah', role: 'Mid', game1PickRate: 58, winRate: 69, games: 17, note: 'Heavy side-lane roam threat; leaves TL mid comfort thin in Game 4.' },
      { championId: 'skarner', role: 'Jungle', game1PickRate: 64, winRate: 71, games: 14, note: 'Must-ban on Red side to prevent guaranteed 2v2 skirmish control.' },
    ],
  },
  '100t': {
    id: '100t',
    name: '100 Thieves',
    shortName: '100T',
    region: 'LTA North',
    sampleGames: 18,
    sideWinRate: { blue: 55.6, red: 44.4 },
    macro: {
      firstClearSplit: { botToTop: 38, topToBot: 46, invade: 16 },
      earlyObjectivePriority: { voidgrubsPct: 50, firstDragonPct: 61, riftHeraldPct: 44 },
      avgGoldDiff15: -240,
      firstBloodPct: 52,
      wardHotspots: [
        { x: 50, y: 50, label: 'Mid Skirmish River', pct: 72, side: 'Both' },
        { x: 65, y: 70, label: 'Bot Tribush Flank', pct: 64, side: 'Blue' },
        { x: 37, y: 36, label: 'Top Krugs Dive Setup', pct: 48, side: 'Red' },
      ],
      junglePaths: [
        { from: [32, 34], to: [66, 70], pct: 46, label: 'Top -> Bot Early Skirmish' },
        { from: [60, 74], to: [35, 32], pct: 38, label: 'Bot -> Top Standard Clear' },
        { from: [46, 52], to: [55, 42], pct: 16, label: 'Aggressive Mid-Jungle 2v2 Invade' },
      ],
    },
    pools: {
      Top: { S: ['ambessa', 'jax'], A: ['renekton', 'gnar'], B: ['ksante', 'aatrox'] },
      Jungle: { S: ['vi', 'viego'], A: ['leesin', 'xinzhao'], B: ['jarvaniv', 'sejuani'] },
      Mid: { S: ['ahri', 'sylas'], A: ['yone', 'aurora'], B: ['orianna', 'azir'] },
      Bot: { S: ['kaisa', 'jinx'], A: ['ezreal', 'xayah'], B: ['jhin', 'varus'] },
      Support: { S: ['rakan', 'nautilus'], A: ['leona', 'alistar'], B: ['rell', 'lulu'] },
    },
    tendencies: [
      { championId: 'vi', role: 'Jungle', game1PickRate: 61, winRate: 64, games: 14, note: '100T relies heavily on Vi+Ahri pick combos; taking Vi crashes their engage reliability.' },
      { championId: 'ahri', role: 'Mid', game1PickRate: 56, winRate: 62, games: 16, note: 'Primary mid playmaker; pool narrows sharply after Game 2.' },
      { championId: 'kaisa', role: 'Bot', game1PickRate: 52, winRate: 61, games: 15, note: 'Follow-up dive carry; counter with Renata or Xayah.' },
    ],
  },
  geng: {
    id: 'geng',
    name: 'Gen.G',
    shortName: 'GEN',
    region: 'LCK',
    sampleGames: 28,
    sideWinRate: { blue: 78.6, red: 67.9 },
    macro: {
      firstClearSplit: { botToTop: 55, topToBot: 33, invade: 12 },
      earlyObjectivePriority: { voidgrubsPct: 75, firstDragonPct: 71, riftHeraldPct: 79 },
      avgGoldDiff15: 1890,
      firstBloodPct: 64,
      wardHotspots: [
        { x: 47, y: 45, label: 'Mid Wave Control Ward', pct: 86, side: 'Both' },
        { x: 36, y: 30, label: 'Voidgrub Cross-Map Setup', pct: 77, side: 'Blue' },
        { x: 63, y: 66, label: 'Dragon Soul Timer Setup', pct: 75, side: 'Red' },
      ],
      junglePaths: [
        { from: [61, 75], to: [34, 29], pct: 55, label: 'Bot -> Top Tempo Clear into Grubs' },
        { from: [31, 33], to: [67, 71], pct: 33, label: 'Top -> Bot Wave-Crash Cover' },
        { from: [45, 50], to: [57, 36], pct: 12, label: 'Canyon Counter-Jungle Tempo Steal' },
      ],
    },
    pools: {
      Top: { S: ['ksante', 'jax', 'rumble'], A: ['jayce', 'ambessa', 'gnar'], B: ['ornn', 'camille'] },
      Jungle: { S: ['nidalee', 'skarner', 'maokai'], A: ['sejuani', 'zyra', 'viego'], B: ['vi', 'leesin'] },
      Mid: { S: ['azir', 'yone', 'corki'], A: ['aurora', 'orianna', 'taliyah'], B: ['ahri', 'sylas'] },
      Bot: { S: ['ezreal', 'kaisa', 'varus'], A: ['jinx', 'ashe', 'kalista'], B: ['jhin', 'xayah'] },
      Support: { S: ['rell', 'rakan', 'braum'], A: ['nautilus', 'renata', 'leona'], B: ['alistar', 'lulu'] },
    },
    tendencies: [
      { championId: 'nidalee', role: 'Jungle', game1PickRate: 44, winRate: 82, games: 17, note: 'Extreme tempo threat when paired with Jayce/Renekton; high Phase-1 ban priority.' },
      { championId: 'yone', role: 'Mid', game1PickRate: 51, winRate: 79, games: 19, note: 'Unmatched side-lane scaling pressure; force off Yone/Azir early.' },
      { championId: 'ksante', role: 'Top', game1PickRate: 57, winRate: 76, games: 21, note: 'Blind-pickable weak-side anchor; punish with Rumble/Jayce counter.' },
    ],
  },
};

export const PRESET_GAME3_SCENARIO = {
  blueTeamId: 'c9',
  redTeamId: 'fly',
  priorGames: [
    {
      gameNumber: 1,
      blueTeamId: 'c9',
      redTeamId: 'fly',
      bluePicks: ['ksante', 'vi', 'azir', 'kaisa', 'rell'],
      redPicks: ['ornn', 'sejuani', 'orianna', 'jhin', 'renata'],
      winner: 'blue',
    },
    {
      gameNumber: 2,
      blueTeamId: 'fly',
      redTeamId: 'c9',
      bluePicks: ['gnar', 'maokai', 'hwei', 'ashe', 'nautilus'],
      redPicks: ['rumble', 'skarner', 'yone', 'varus', 'rakan'],
      winner: 'red',
    },
  ],
};
