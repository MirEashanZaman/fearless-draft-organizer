import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { CHAMPION_BY_ID } from '@/data/champions';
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
const MAX_IMPORT_BYTES = 100 * 1024;
const MAX_NOTES_LENGTH = 2000;

export interface ImportSeriesResult {
  ok: boolean;
  error?: string;
}

const clampNotes = (notes: string): string => notes.slice(0, MAX_NOTES_LENGTH);

const createEmptyGame = (notes = ''): GameState => ({
  blueBans: [null, null, null, null, null],
  redBans: [null, null, null, null, null],
  bluePicks: [null, null, null, null, null],
  redPicks: [null, null, null, null, null],
  stepIndex: 0,
  notes: clampNotes(notes),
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
  notes: clampNotes(game.notes),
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

const validateSlotArray = (
  value: unknown,
  seen: Set<string>,
  label: string,
  gameNumber: number
): { ok: true; slots: (string | null)[] } | { ok: false; error: string } => {
  if (!Array.isArray(value) || value.length !== 5) {
    return {
      ok: false,
      error: `Game ${gameNumber} ${label} must be an array of 5 slots`,
    };
  }

  const slots: (string | null)[] = [];
  for (const item of value) {
    if (item === null) {
      slots.push(null);
      continue;
    }
    if (typeof item !== 'string' || !Object.hasOwn(CHAMPION_BY_ID, item)) {
      return {
        ok: false,
        error: `Unknown champion ID in Game ${gameNumber} ${label}`,
      };
    }
    if (seen.has(item)) {
      return {
        ok: false,
        error: `Duplicate champion "${item}" in Game ${gameNumber}`,
      };
    }
    seen.add(item);
    slots.push(item);
  }

  return { ok: true, slots };
};

const sanitizeImportedSeries = (
  value: unknown
): { ok: true; series: SeriesState } | { ok: false; error: string } => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return { ok: false, error: 'Root payload must be a JSON object' };
  }

  const candidate = value as Record<string, unknown>;
  if (candidate.format !== 'Bo3' && candidate.format !== 'Bo5') {
    return { ok: false, error: 'Format must be Bo3 or Bo5' };
  }
  if (candidate.fearlessMode !== 'SOFT' && candidate.fearlessMode !== 'HARD') {
    return { ok: false, error: 'Fearless mode must be SOFT or HARD' };
  }

  const expectedLength = getGameCount(candidate.format);
  if (!Array.isArray(candidate.games) || candidate.games.length !== expectedLength) {
    return {
      ok: false,
      error: `Games array must contain ${expectedLength} entries for ${candidate.format}`,
    };
  }

  if (
    typeof candidate.currentGameIndex !== 'number' ||
    !Number.isInteger(candidate.currentGameIndex) ||
    candidate.currentGameIndex < 0 ||
    candidate.currentGameIndex >= expectedLength
  ) {
    return { ok: false, error: 'Current game index is out of bounds' };
  }

  const sanitizedGames: GameState[] = [];
  for (let i = 0; i < candidate.games.length; i += 1) {
    const rawGame = candidate.games[i];
    if (!rawGame || typeof rawGame !== 'object' || Array.isArray(rawGame)) {
      return { ok: false, error: `Game ${i + 1} must be an object` };
    }

    const gameObj = rawGame as Record<string, unknown>;
    const seen = new Set<string>();

    const blueBans = validateSlotArray(gameObj.blueBans, seen, 'blueBans', i + 1);
    if (!blueBans.ok) return blueBans;

    const redBans = validateSlotArray(gameObj.redBans, seen, 'redBans', i + 1);
    if (!redBans.ok) return redBans;

    const bluePicks = validateSlotArray(gameObj.bluePicks, seen, 'bluePicks', i + 1);
    if (!bluePicks.ok) return bluePicks;

    const redPicks = validateSlotArray(gameObj.redPicks, seen, 'redPicks', i + 1);
    if (!redPicks.ok) return redPicks;

    if (
      typeof gameObj.stepIndex !== 'number' ||
      !Number.isInteger(gameObj.stepIndex) ||
      gameObj.stepIndex < 0 ||
      gameObj.stepIndex > DRAFT_ORDER.length
    ) {
      return { ok: false, error: `Invalid stepIndex in Game ${i + 1}` };
    }

    if (typeof gameObj.notes !== 'string') {
      return { ok: false, error: `Notes must be a string in Game ${i + 1}` };
    }

    for (const action of DRAFT_ORDER) {
      const slotValue =
        action.side === 'BLUE' && action.type === 'BAN'
          ? blueBans.slots[action.slotIndex]
          : action.side === 'RED' && action.type === 'BAN'
            ? redBans.slots[action.slotIndex]
            : action.side === 'BLUE' && action.type === 'PICK'
              ? bluePicks.slots[action.slotIndex]
              : redPicks.slots[action.slotIndex];

      if (action.step < gameObj.stepIndex && slotValue === null) {
        return {
          ok: false,
          error: `Game ${i + 1} has an empty slot before stepIndex at step ${action.step + 1}`,
        };
      }
      if (action.step >= gameObj.stepIndex && slotValue !== null) {
        return {
          ok: false,
          error: `Game ${i + 1} has a populated slot beyond stepIndex at step ${action.step + 1}`,
        };
      }
    }

    sanitizedGames.push({
      blueBans: blueBans.slots,
      redBans: redBans.slots,
      bluePicks: bluePicks.slots,
      redPicks: redPicks.slots,
      stepIndex: gameObj.stepIndex,
      notes: clampNotes(gameObj.notes),
    });
  }

  return {
    ok: true,
    series: {
      format: candidate.format,
      fearlessMode: candidate.fearlessMode,
      currentGameIndex: candidate.currentGameIndex,
      games: sanitizedGames,
    },
  };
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
    createEmptyGame(
      'Game 4: 30 champions locked under Hard Fearless. Watch remaining engage tanks.'
    ),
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
  importSeriesJson: (json: string) => ImportSeriesResult;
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
        if (!Object.hasOwn(CHAMPION_BY_ID, championId)) return false;

        const currentGame = state.games[state.currentGameIndex];
        if (!currentGame) return false;

        const action = DRAFT_ORDER[currentGame.stepIndex];
        if (!action) return false;

        if (isUsedInGame(currentGame, championId)) {
          return false;
        }

        const lockedIds = computeLockedChampionIds(state, state.currentGameIndex, action.side);
        const blockedByFearless =
          action.type === 'PICK' && lockedIds.includes(championId);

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

        const safeNotes = clampNotes(notes);
        const nextGames = state.games.map((game, index) =>
          index === targetIndex ? { ...game, notes: safeNotes } : game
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
          games: state.games.map(cloneGame),
        };
        return JSON.stringify(payload, null, 2);
      },

      importSeriesJson: (json: string): ImportSeriesResult => {
        if (typeof json !== 'string') {
          return { ok: false, error: 'Import payload must be a JSON string' };
        }

        const byteLength = new TextEncoder().encode(json).length;
        if (byteLength > MAX_IMPORT_BYTES) {
          return { ok: false, error: 'Import rejected: file exceeds 100 KB limit' };
        }

        let parsed: unknown;
        try {
          parsed = JSON.parse(json);
        } catch {
          return { ok: false, error: 'Invalid JSON syntax' };
        }

        const validated = sanitizeImportedSeries(parsed);
        if (!validated.ok) {
          return { ok: false, error: validated.error };
        }

        const state = get();
        set({
          ...validated.series,
          past: pushPast(state.past, state),
          future: [],
        });
        return { ok: true };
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
