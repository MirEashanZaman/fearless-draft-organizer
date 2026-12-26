import { OpponentTeamProfile } from '@/types/scouting';

const SAMPLE_SOURCE_LABEL = 'Sample scouting snapshot (replace with GRID export)';

export const OPPONENT_POOLS: readonly OpponentTeamProfile[] = [
  {
    id: 'c9-sample',
    name: 'Cloud9 (Sample)',
    region: 'LCS',
    gamesPlayed: 24,
    sourceLabel: SAMPLE_SOURCE_LABEL,
    champions: [
      { championId: 'KSante', role: 'Top', picks: 8, bans: 6, note: 'Blind weak-side anchor' },
      { championId: 'Rumble', role: 'Top', picks: 6, bans: 7, note: 'Blue-side B1 priority' },
      { championId: 'Vi', role: 'Jg', picks: 9, bans: 4, note: 'Mid-jungle pick combo' },
      { championId: 'Skarner', role: 'Jg', picks: 6, bans: 8, note: 'High ban pressure' },
      { championId: 'Orianna', role: 'Mid', picks: 7, bans: 4, note: 'Paired with Vi / Rell' },
      { championId: 'Aurora', role: 'Mid', picks: 5, bans: 11, note: 'Top flex threat' },
      { championId: 'Varus', role: 'Bot', picks: 8, bans: 5, note: 'Lane priority pick' },
      { championId: 'Kaisa', role: 'Bot', picks: 7, bans: 3, note: 'Dive follow-up carry' },
      { championId: 'Rell', role: 'Sup', picks: 8, bans: 4, note: 'Primary engage comfort' },
      { championId: 'Rakan', role: 'Sup', picks: 6, bans: 5, note: 'Secondary engage pivot' },
    ],
  },
  {
    id: 'tl-sample',
    name: 'Team Liquid (Sample)',
    region: 'LCS',
    gamesPlayed: 28,
    sourceLabel: SAMPLE_SOURCE_LABEL,
    champions: [
      { championId: 'Renekton', role: 'Top', picks: 9, bans: 5, note: 'Strong early skirmish' },
      { championId: 'Gnar', role: 'Top', picks: 8, bans: 4, note: 'Side-lane teamfight angle' },
      { championId: 'Sejuani', role: 'Jg', picks: 10, bans: 5, note: 'Melee mid synergy' },
      { championId: 'Maokai', role: 'Jg', picks: 7, bans: 8, note: 'Objective zone control' },
      { championId: 'Azir', role: 'Mid', picks: 9, bans: 7, note: 'Scaling control core' },
      { championId: 'Taliyah', role: 'Mid', picks: 6, bans: 6, note: 'Anti-dash mid control' },
      { championId: 'Ashe', role: 'Bot', picks: 9, bans: 6, note: 'Cross-map engage utility' },
      { championId: 'Kalista', role: 'Bot', picks: 7, bans: 9, note: 'Paired with Renata' },
      { championId: 'Nautilus', role: 'Sup', picks: 8, bans: 4, note: 'Point-and-click lock' },
      { championId: 'Renata', role: 'Sup', picks: 7, bans: 6, note: 'Counter-engage staple' },
    ],
  },
  {
    id: 'fly-sample',
    name: 'FlyQuest (Sample)',
    region: 'LCS',
    gamesPlayed: 26,
    sourceLabel: SAMPLE_SOURCE_LABEL,
    champions: [
      { championId: 'Jax', role: 'Top', picks: 7, bans: 6, note: 'Counter-pick split threat' },
      { championId: 'Ornn', role: 'Top', picks: 6, bans: 3, note: 'Late-series tank pivot' },
      { championId: 'Poppy', role: 'Jg', picks: 6, bans: 9, note: 'Flex jungle / support' },
      { championId: 'XinZhao', role: 'Jg', picks: 8, bans: 4, note: 'Early grubs skirmisher' },
      { championId: 'Yone', role: 'Mid', picks: 7, bans: 8, note: 'Side-lane AD threat' },
      { championId: 'Sylas', role: 'Mid', picks: 6, bans: 5, note: 'Ultimate steal counter' },
      { championId: 'Ezreal', role: 'Bot', picks: 8, bans: 4, note: 'Safe weak-side bot' },
      { championId: 'Xayah', role: 'Bot', picks: 7, bans: 4, note: 'Anti-dive insurance' },
      { championId: 'Alistar', role: 'Sup', picks: 7, bans: 5, note: 'Roam + peel frontline' },
      { championId: 'Bard', role: 'Sup', picks: 5, bans: 6, note: 'Pocket tempo roamer' },
    ],
  },
];
