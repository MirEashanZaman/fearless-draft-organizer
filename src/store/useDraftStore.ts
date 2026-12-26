import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  DRAFT_ORDER,
  FearlessMode,
  GameState,
  SeriesFormat,
  SeriesState,
  Side,
} from '@/types/draft';

const STORAGE_KEY = 'fearless-draft-organizer-series';
const MAX_HISTORY = 50;

const createEmptyGame = (notes = ''): GameState => ({
  blueBans: [null, null, null, null, null],
  redBans: [null, null, null, null, null],
  bluePicks: [null, null, null, null, null],
  redPicks: [null, null, null, null, null],
  stepIndex: 0,
  notes,
});

const getGameCount = (format: SeriesFormat): number => (format === 'Bo3' ? 3 : 5);

const createInitialSeries = (
  format: SeriesFormat = 'Bo5',
  fearlessMode: FearlessMode = 'HARD'
): SeriesState => ({
  format,
  fearlessMode,
  currentGameIndex: 0,
  games: Array.from({ length: getGameCount(format) }, () => createEmptyGame()),
});

const cloneGame = (game: GameState): GameState => ({
  blueBans: [...game.blueBans],
  redBans: [...game.redBans],
  bluePicks: [...game.bluePicks],
  redPicks: [...game.redPicks],
  stepIndex: game.stepIndex,
  notes: game.notes,
});

const cloneSeries = (state: SeriesState): SeriesState => ({
  format: state.format,
  fearlessMode: state.fearlessMode,
  currentGameIndex: state.currentGameIndex,
  games: state.games.map(cloneGame),
});

const isUsedInGame = (game: GameState, championId: string): boolean =>
  game.blueBans.includes(championId) ||
  game.redBans.includes(championId) ||
  game.bluePicks.includes(championId) ||
  game.redPicks.includes(championId);

const computeLockedChampionIds = (
  state: SeriesState,
  gameIndex?: number,
  side?: Side
): string[] => {
  const targetIndex = gameIndex ?? state.currentGameIndex;
  if (targetIndex <= 0) {
    return [];
  }

  const targetGame = state.games[targetIndex];
  const activeSide =
    side ?? (targetGame ? DRAFT_ORDER[targetGame.stepIndex]?.side : undefined);
  const locked = new Set<string>();

  for (let i = 0; i < Math.min(targetIndex, state.games.length); i += 1) {
    const priorGame = state.games[i];

    if (state.fearlessMode === 'HARD' || !activeSide) {
      for (const id of priorGame.bluePicks) {
        if (id) locked.add(id);
      }
      for (const id of priorGame.redPicks) {
        if (id) locked.add(id);
      }
    } else if (activeSide === 'BLUE') {
      for (const id of priorGame.bluePicks) {
        if (id) locked.add(id);
      }
    } else {
      for (const id of priorGame.redPicks) {
        if (id) locked.add(id);
      }
    }
  }

  return Array.from(locked);
};

const isValidSlotArray = (value: unknown): value is (string | null)[] =>
  Array.isArray(value) &&
  value.length === 5 &&
  value.every((item) => item === null || typeof item === 'string');

const isValidGameState = (value: unknown): value is GameState => {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return (
    isValidSlotArray(candidate.blueBans) &&
    isValidSlotArray(candidate.redBans) &&
    isValidSlotArray(candidate.bluePicks) &&
    isValidSlotArray(candidate.redPicks) &&
    typeof candidate.stepIndex === 'number' &&
    Number.isInteger(candidate.stepIndex) &&
    candidate.stepIndex >= 0 &&
    candidate.stepIndex <= DRAFT_ORDER.length &&
    typeof candidate.notes === 'string'
  );
};

const isValidSeriesState = (value: unknown): value is SeriesState => {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  if (candidate.format !== 'Bo3' && candidate.format !== 'Bo5') return false;
  if (candidate.fearlessMode !== 'SOFT' && candidate.fearlessMode !== 'HARD') return false;
  if (!Array.isArray(candidate.games)) return false;
  const expectedLength = getGameCount(candidate.format);
  if (candidate.games.length !== expectedLength) return false;
  if (!candidate.games.every(isValidGameState)) return false;
  if (
    typeof candidate.currentGameIndex !== 'number' ||
    !Number.isInteger(candidate.currentGameIndex) ||
    candidate.currentGameIndex < 0 ||
    candidate.currentGameIndex >= expectedLength
  ) {
    return false;
  }
  return true;
};

const createDemoBo5Series = (): SeriesState => ({
  format: 'Bo5',
  fearlessMode: 'HARD',
  currentGameIndex: 3,
  games: [
    {
      blueBans: ['Aurora', 'Skarner', 'Yone', 'Kalista', 'Rakan'],
      redBans: ['Rumble', 'Ashe', 'Jax', 'Renata', 'Poppy'],
      bluePicks: ['KSante', 'Vi', 'Orianna', 'Varus', 'Rell'],
      redPicks: ['Gnar', 'Sejuani', 'Azir', 'Kaisa', 'Nautilus'],
      stepIndex: DRAFT_ORDER.length,
      notes: 'Game 1: Blue wins via Vi + Orianna ball delivery combo into Varus poke.',
    },
    {
      blueBans: ['Aurora', 'Jax', 'Sylas', 'Ezreal', 'Leona'],
      redBans: ['Corki', 'Poppy', 'Taliyah', 'Xayah', 'Alistar'],
      bluePicks: ['Rumble', 'Skarner', 'Yone', 'Ashe', 'Rakan'],
      redPicks: ['Renekton', 'Maokai', 'Ahri', 'Kalista', 'Renata'],
      stepIndex: DRAFT_ORDER.length,
      notes: 'Game 2: Red equalizes off Kalista + Renata lane dominance and Maokai vision.',
    },
    {
      blueBans: ['Aurora', 'Corki', 'Smolder', 'Braum', 'Poppy'],
      redBans: ['Gragas', 'LeeSin', 'Syndra', 'Jhin', 'Bard'],
      bluePicks: ['Jax', 'XinZhao', 'Sylas', 'Xayah', 'Alistar'],
      redPicks: ['Ambessa', 'Viego', 'Taliyah', 'Ezreal', 'Leona'],
      stepIndex: DRAFT_ORDER.length,
      notes: 'Game 3: Blue takes match point behind Jax side-lane pressure and Alistar peel.',
    },
    createEmptyGame('Game 4: 30 champions locked under Hard Fearless. Watch remaining engage tanks.'),
    createEmptyGame('Game 5: Silver Scrapes decider.'),
  ],
});

interface DraftStoreState extends SeriesState {
  past: SeriesState[];
  future: SeriesState[];
  selectChampion: (championId: string) => boolean;
  undo: () => void;
  redo: () => void;
  setGameIndex: (index: number) => void;
  nextGame: () => void;
  setFearlessMode: (mode: FearlessMode) => void;
  setFormat: (format: SeriesFormat) => void;
  updateGameNotes: (notes: string, gameIndex?: number) => void;
  getLockedChampionIds: (gameIndex?: number, side?: Side) => string[];
  exportSeriesJson: () => string;
  importSeriesJson: (json: string) => boolean;
  loadDemoBo5Series: () => void;
  resetGame: (gameIndex?: number) => void;
  resetSeries: () => void;
}

const pushPast = (past: SeriesState[], snapshot: SeriesState): SeriesState[] => {
  const next = [...past, cloneSeries(snapshot)];
  return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next;
};

export const useDraftStore = create<DraftStoreState>()(
  persist(
    (set, get) => ({
      ...createInitialSeries(),
      past: [],
      future: [],

      selectChampion: (championId: string) => {
        const state = get();
        const currentGame = state.games[state.currentGameIndex];
        if (!currentGame) return false;

        const action = DRAFT_ORDER[currentGame.stepIndex];
        if (!action) return false;

        if (isUsedInGame(currentGame, championId)) {
          return false;
        }

        const lockedIds = computeLockedChampionIds(state, state.currentGameIndex, action.side);
        const blockedByFearless =
          (state.fearlessMode === 'HARD' || action.type === 'PICK') &&
          lockedIds.includes(championId);

        if (blockedByFearless) {
          return false;
        }

        const updatedGame = cloneGame(currentGame);
        if (action.side === 'BLUE' && action.type === 'BAN') {
          updatedGame.blueBans[action.slotIndex] = championId;
        } else if (action.side === 'RED' && action.type === 'BAN') {
          updatedGame.redBans[action.slotIndex] = championId;
        } else if (action.side === 'BLUE' && action.type === 'PICK') {
          updatedGame.bluePicks[action.slotIndex] = championId;
        } else {
          updatedGame.redPicks[action.slotIndex] = championId;
        }
        updatedGame.stepIndex += 1;

        const nextGames = state.games.map((game, index) =>
          index === state.currentGameIndex ? updatedGame : game
        );

        set({
          games: nextGames,
          past: pushPast(state.past, state),
          future: [],
        });
        return true;
      },

      undo: () => {
        const state = get();
        if (state.past.length === 0) return;

        const previous = state.past[state.past.length - 1];
        set({
          ...cloneSeries(previous),
          past: state.past.slice(0, -1),
          future: [cloneSeries(state), ...state.future].slice(0, MAX_HISTORY),
        });
      },

      redo: () => {
        const state = get();
        if (state.future.length === 0) return;

        const [next, ...rest] = state.future;
        set({
          ...cloneSeries(next),
          past: pushPast(state.past, state),
          future: rest,
        });
      },

      setGameIndex: (index: number) => {
        const state = get();
        if (!Number.isInteger(index) || index < 0 || index >= state.games.length) {
          return;
        }
        set({ currentGameIndex: index });
      },

      nextGame: () => {
        const state = get();
        if (state.currentGameIndex + 1 >= state.games.length) {
          return;
        }
        set({ currentGameIndex: state.currentGameIndex + 1 });
      },

      setFearlessMode: (mode: FearlessMode) => {
        const state = get();
        if (state.fearlessMode === mode) return;
        set({
          fearlessMode: mode,
          past: pushPast(state.past, state),
          future: [],
        });
      },

      setFormat: (format: SeriesFormat) => {
        const state = get();
        if (state.format === format) return;

        const targetCount = getGameCount(format);
        const nextGames = Array.from({ length: targetCount }, (_, index) =>
          state.games[index] ? cloneGame(state.games[index]) : createEmptyGame()
        );
        const nextIndex = Math.min(state.currentGameIndex, targetCount - 1);

        set({
          format,
          games: nextGames,
          currentGameIndex: nextIndex,
          past: pushPast(state.past, state),
          future: [],
        });
      },

      updateGameNotes: (notes: string, gameIndex?: number) => {
        const state = get();
        const targetIndex = gameIndex ?? state.currentGameIndex;
        if (targetIndex < 0 || targetIndex >= state.games.length) return;

        const nextGames = state.games.map((game, index) =>
          index === targetIndex ? { ...game, notes } : game
        );
        set({ games: nextGames });
      },

      getLockedChampionIds: (gameIndex?: number, side?: Side) =>
        computeLockedChampionIds(get(), gameIndex, side),

      exportSeriesJson: () => {
        const state = get();
        const payload: SeriesState = {
          format: state.format,
          fearlessMode: state.fearlessMode,
          currentGameIndex: state.currentGameIndex,
          games: state.games,
        };
        return JSON.stringify(payload, null, 2);
      },

      importSeriesJson: (json: string) => {
        try {
          const parsed: unknown = JSON.parse(json);
          if (!isValidSeriesState(parsed)) {
            return false;
          }
          const state = get();
          set({
            ...cloneSeries(parsed),
            past: pushPast(state.past, state),
            future: [],
          });
          return true;
        } catch {
          return false;
        }
      },

      loadDemoBo5Series: () => {
        const state = get();
        set({
          ...createDemoBo5Series(),
          past: pushPast(state.past, state),
          future: [],
        });
      },

      resetGame: (gameIndex?: number) => {
        const state = get();
        const targetIndex = gameIndex ?? state.currentGameIndex;
        if (targetIndex < 0 || targetIndex >= state.games.length) return;

        const nextGames = state.games.map((game, index) =>
          index === targetIndex ? createEmptyGame() : game
        );
        set({
          games: nextGames,
          past: pushPast(state.past, state),
          future: [],
        });
      },

      resetSeries: () => {
        const state = get();
        set({
          ...createInitialSeries(state.format, state.fearlessMode),
          past: pushPast(state.past, state),
          future: [],
        });
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        format: state.format,
        fearlessMode: state.fearlessMode,
        currentGameIndex: state.currentGameIndex,
        games: state.games,
      }),
    }
  )
);
