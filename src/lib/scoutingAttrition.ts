import { FearlessMode, SeriesState, Side } from '@/types/draft';
import {
  OpponentAttritionSummary,
  OpponentChampionAttrition,
  OpponentTeamProfile,
} from '@/types/scouting';

export function computeOpponentAttrition(
  profile: OpponentTeamProfile,
  series: Pick<SeriesState, 'games'>,
  targetGameIndex: number,
  fearlessMode: FearlessMode,
  opponentSide: Side = 'RED'
): OpponentAttritionSummary {
  const lockedInGameById = new Map<string, number>();
  const priorLimit = Math.max(0, Math.min(targetGameIndex, series.games.length));

  for (let i = 0; i < priorLimit; i += 1) {
    const priorGame = series.games[i];
    const gameNumber = i + 1;

    if (fearlessMode === 'HARD') {
      for (const id of priorGame.bluePicks) {
        if (id && !lockedInGameById.has(id)) {
          lockedInGameById.set(id, gameNumber);
        }
      }
      for (const id of priorGame.redPicks) {
        if (id && !lockedInGameById.has(id)) {
          lockedInGameById.set(id, gameNumber);
        }
      }
    } else {
      const sidePicks =
        opponentSide === 'BLUE' ? priorGame.bluePicks : priorGame.redPicks;
      for (const id of sidePicks) {
        if (id && !lockedInGameById.has(id)) {
          lockedInGameById.set(id, gameNumber);
        }
      }
    }
  }

  const champions: OpponentChampionAttrition[] = profile.champions.map((stat) => {
    const lockedInGame = lockedInGameById.get(stat.championId);
    if (lockedInGame !== undefined) {
      return {
        ...stat,
        status: 'LOCKED',
        lockedInGame,
      };
    }
    return {
      ...stat,
      status: 'AVAILABLE',
    };
  });

  const comfortTotal = champions.length;
  const comfortRemaining = champions.filter((item) => item.status === 'AVAILABLE').length;
  const comfortRemainingPct =
    comfortTotal === 0 ? 0 : Math.round((comfortRemaining / comfortTotal) * 100);

  return {
    champions,
    comfortTotal,
    comfortRemaining,
    comfortRemainingPct,
  };
}
