import { describe, expect, it } from 'vitest';
import { CHAMPION_BY_ID } from '@/data/champions';
import { OPPONENT_POOLS } from '@/data/opponentPools';
import { computeOpponentAttrition } from '@/lib/scoutingAttrition';
import { GameState } from '@/types/draft';
import { OpponentTeamProfile } from '@/types/scouting';

const makeGame = (
  overrides: Partial<GameState> = {}
): GameState => ({
  blueBans: [null, null, null, null, null],
  redBans: [null, null, null, null, null],
  bluePicks: [null, null, null, null, null],
  redPicks: [null, null, null, null, null],
  stepIndex: 20,
  notes: '',
  ...overrides,
});

const SAMPLE_PROFILE: OpponentTeamProfile = {
  id: 'test-team',
  name: 'Test Team (Sample)',
  region: 'LCS',
  gamesPlayed: 20,
  sourceLabel: 'Sample scouting snapshot (replace with GRID export)',
  champions: [
    { championId: 'KSante', role: 'Top', picks: 8, bans: 4 },
    { championId: 'Vi', role: 'Jg', picks: 7, bans: 3 },
    { championId: 'Orianna', role: 'Mid', picks: 6, bans: 2 },
    { championId: 'Varus', role: 'Bot', picks: 5, bans: 4 },
    { championId: 'Rell', role: 'Sup', picks: 5, bans: 3 },
  ],
};

describe('computeOpponentAttrition', () => {
  it('computes HARD vs SOFT attrition across G1-G5 and never locks prior-game bans', () => {
    const games: GameState[] = [
      makeGame({
        blueBans: ['Rell', null, null, null, null],
        redBans: ['Varus', null, null, null, null],
        bluePicks: ['KSante', 'Vi', null, null, null],
        redPicks: ['Orianna', null, null, null, null],
      }),
      makeGame({
        bluePicks: ['Varus', null, null, null, null],
        redPicks: ['Rell', null, null, null, null],
      }),
      makeGame(),
      makeGame(),
      makeGame(),
    ];

    const g1Hard = computeOpponentAttrition(SAMPLE_PROFILE, { games }, 0, 'HARD');
    expect(g1Hard.comfortTotal).toBe(5);
    expect(g1Hard.comfortRemaining).toBe(5);
    expect(g1Hard.comfortRemainingPct).toBe(100);

    const g2Hard = computeOpponentAttrition(SAMPLE_PROFILE, { games }, 1, 'HARD');
    expect(g2Hard.comfortRemaining).toBe(2);
    expect(g2Hard.comfortRemainingPct).toBe(40);
    expect(g2Hard.champions.find((c) => c.championId === 'Rell')?.status).toBe('AVAILABLE');
    expect(g2Hard.champions.find((c) => c.championId === 'Varus')?.status).toBe('AVAILABLE');

    const g2SoftRed = computeOpponentAttrition(SAMPLE_PROFILE, { games }, 1, 'SOFT', 'RED');
    expect(g2SoftRed.comfortRemaining).toBe(4);
    expect(g2SoftRed.comfortRemainingPct).toBe(80);
    expect(g2SoftRed.champions.find((c) => c.championId === 'Orianna')?.status).toBe('LOCKED');
    expect(g2SoftRed.champions.find((c) => c.championId === 'KSante')?.status).toBe('AVAILABLE');

    const g2SoftBlue = computeOpponentAttrition(SAMPLE_PROFILE, { games }, 1, 'SOFT', 'BLUE');
    expect(g2SoftBlue.comfortRemaining).toBe(3);
    expect(g2SoftBlue.comfortRemainingPct).toBe(60);
    expect(g2SoftBlue.champions.find((c) => c.championId === 'KSante')?.status).toBe('LOCKED');
    expect(g2SoftBlue.champions.find((c) => c.championId === 'Vi')?.status).toBe('LOCKED');
    expect(g2SoftBlue.champions.find((c) => c.championId === 'Orianna')?.status).toBe('AVAILABLE');

    const g5Hard = computeOpponentAttrition(SAMPLE_PROFILE, { games }, 4, 'HARD');
    expect(g5Hard.comfortRemaining).toBe(0);
    expect(g5Hard.comfortRemainingPct).toBe(0);

    const g5SoftRed = computeOpponentAttrition(SAMPLE_PROFILE, { games }, 4, 'SOFT', 'RED');
    expect(g5SoftRed.comfortRemaining).toBe(3);
    expect(g5SoftRed.comfortRemainingPct).toBe(60);
  });

  it('attributes exact 1-indexed lockedInGame and computes comfortRemainingPct accurately', () => {
    const games: GameState[] = [
      makeGame({ bluePicks: ['KSante', null, null, null, null] }),
      makeGame({ redPicks: ['Vi', 'KSante', null, null, null] }),
      makeGame({ bluePicks: ['Orianna', null, null, null, null] }),
      makeGame(),
      makeGame(),
    ];

    const g4Hard = computeOpponentAttrition(SAMPLE_PROFILE, { games }, 3, 'HARD');
    expect(g4Hard.champions.find((c) => c.championId === 'KSante')).toMatchObject({
      status: 'LOCKED',
      lockedInGame: 1,
    });
    expect(g4Hard.champions.find((c) => c.championId === 'Vi')).toMatchObject({
      status: 'LOCKED',
      lockedInGame: 2,
    });
    expect(g4Hard.champions.find((c) => c.championId === 'Orianna')).toMatchObject({
      status: 'LOCKED',
      lockedInGame: 3,
    });
    expect(g4Hard.champions.find((c) => c.championId === 'Varus')).toMatchObject({
      status: 'AVAILABLE',
    });
    expect(g4Hard.champions.find((c) => c.championId === 'Varus')?.lockedInGame).toBeUndefined();
    expect(g4Hard.comfortTotal).toBe(5);
    expect(g4Hard.comfortRemaining).toBe(2);
    expect(g4Hard.comfortRemainingPct).toBe(40);

    const emptyProfile: OpponentTeamProfile = {
      ...SAMPLE_PROFILE,
      champions: [],
    };
    const emptyResult = computeOpponentAttrition(emptyProfile, { games }, 3, 'HARD');
    expect(emptyResult.comfortTotal).toBe(0);
    expect(emptyResult.comfortRemaining).toBe(0);
    expect(emptyResult.comfortRemainingPct).toBe(0);
  });

  it('validates that every champion ID in OPPONENT_POOLS exists in CHAMPION_BY_ID', () => {
    expect(OPPONENT_POOLS.length).toBeGreaterThanOrEqual(3);

    for (const profile of OPPONENT_POOLS) {
      expect(profile.gamesPlayed).toBeGreaterThan(0);
      expect(profile.sourceLabel).toBe(
        'Sample scouting snapshot (replace with GRID export)'
      );
      expect(profile.champions.length).toBeGreaterThan(0);

      for (const entry of profile.champions) {
        expect(Object.hasOwn(CHAMPION_BY_ID, entry.championId)).toBe(true);
        expect(entry.picks).toBeGreaterThanOrEqual(0);
        expect(entry.bans).toBeGreaterThanOrEqual(0);
        expect(entry.picks + entry.bans).toBeLessThanOrEqual(profile.gamesPlayed);
      }
    }
  });
});
