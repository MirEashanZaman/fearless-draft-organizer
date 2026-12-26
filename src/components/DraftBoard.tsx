'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronRight,
  Lock,
  Redo2,
  RotateCcw,
  Shield,
  Swords,
  Undo2,
} from 'lucide-react';
import { CHAMPION_BY_ID } from '@/data/champions';
import { useDraftStore } from '@/store/useDraftStore';
import {
  DRAFT_ORDER,
  DraftPhase,
  FearlessMode,
  SeriesFormat,
} from '@/types/draft';

const PHASE_LABELS: Record<DraftPhase, string> = {
  BAN_1: 'Ban 1',
  PICK_1: 'Pick 1',
  BAN_2: 'Ban 2',
  PICK_2: 'Pick 2',
};

const PHASE_SEQUENCE: readonly DraftPhase[] = [
  'BAN_1',
  'PICK_1',
  'BAN_2',
  'PICK_2',
];

const BLUE_PICK_LABELS = ['B1', 'B2', 'B3', 'B4', 'B5'] as const;
const RED_PICK_LABELS = ['R1', 'R2', 'R3', 'R4', 'R5'] as const;
const EASE = [0.2, 0, 0, 1] as const;

export function DraftBoard() {
  const format = useDraftStore((state) => state.format);
  const fearlessMode = useDraftStore((state) => state.fearlessMode);
  const currentGameIndex = useDraftStore((state) => state.currentGameIndex);
  const games = useDraftStore((state) => state.games);
  const pastCount = useDraftStore((state) => state.past.length);
  const futureCount = useDraftStore((state) => state.future.length);
  const undo = useDraftStore((state) => state.undo);
  const redo = useDraftStore((state) => state.redo);
  const setGameIndex = useDraftStore((state) => state.setGameIndex);
  const nextGame = useDraftStore((state) => state.nextGame);
  const setFearlessMode = useDraftStore((state) => state.setFearlessMode);
  const setFormat = useDraftStore((state) => state.setFormat);
  const resetGame = useDraftStore((state) => state.resetGame);
  const getLockedChampionIds = useDraftStore((state) => state.getLockedChampionIds);

  const currentGame = games[currentGameIndex];
  const activeAction = currentGame ? DRAFT_ORDER[currentGame.stepIndex] : undefined;
  const isComplete = currentGame ? currentGame.stepIndex >= DRAFT_ORDER.length : false;
  const lockedCount = getLockedChampionIds(currentGameIndex).length;

  if (!currentGame) return null;

  const formats: SeriesFormat[] = ['Bo3', 'Bo5'];
  const modes: FearlessMode[] = ['SOFT', 'HARD'];

  return (
    <section className="rounded-xl border border-zinc-800/90 bg-[#10131a]">
      <div className="flex items-center justify-between gap-2 overflow-x-auto border-b border-zinc-800/90 px-3 py-2">
        <div className="flex shrink-0 items-center gap-1">
          {games.map((game, index) => {
            const isSelected = index === currentGameIndex;
            const gameDone = game.stepIndex >= DRAFT_ORDER.length;
            return (
              <button
                key={index}
                type="button"
                onClick={() => setGameIndex(index)}
                className={`relative rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400 ${
                  isSelected
                    ? 'text-zinc-50'
                    : 'text-zinc-400 hover:bg-zinc-800/70 hover:text-zinc-200'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="active-game-tab"
                    transition={{ duration: 0.16, ease: EASE }}
                    className="absolute inset-0 rounded-md border border-zinc-700 bg-zinc-800"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5 tabular-nums">
                  <span>G{index + 1}</span>
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      gameDone
                        ? 'bg-emerald-400'
                        : game.stepIndex > 0
                          ? 'bg-amber-400'
                          : 'bg-zinc-600'
                    }`}
                  />
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="flex items-center rounded-md border border-zinc-800 bg-[#090b0f] p-0.5">
            {formats.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFormat(item)}
                className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                  format === item
                    ? 'bg-zinc-700 text-zinc-50'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="flex items-center rounded-md border border-zinc-800 bg-[#090b0f] p-0.5">
            {modes.map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setFearlessMode(mode)}
                className={`rounded px-2 py-1 text-xs font-medium transition-colors ${
                  fearlessMode === mode
                    ? mode === 'HARD'
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-sky-500/20 text-sky-300'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {mode === 'HARD' ? 'Hard' : 'Soft'}
              </button>
            ))}
          </div>

          <div className="h-4 w-px bg-zinc-800" />

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={undo}
              disabled={pastCount === 0}
              aria-label="Undo"
              className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Undo2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Undo</span>
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={futureCount === 0}
              aria-label="Redo"
              className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Redo2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Redo</span>
            </button>
            <button
              type="button"
              onClick={() => resetGame(currentGameIndex)}
              aria-label="Reset game"
              className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1 text-xs font-medium text-zinc-300 transition-colors hover:border-red-500/40 hover:bg-red-950/30 hover:text-red-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
            <button
              type="button"
              onClick={nextGame}
              disabled={currentGameIndex + 1 >= games.length}
              className="inline-flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-35"
            >
              <span>Next game</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 bg-[#0c0f15] px-3 py-2">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${currentGameIndex}-${activeAction ? `${activeAction.side}-${activeAction.phase}` : 'DONE'}`}
            initial={{ opacity: 0, y: -3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 3 }}
            transition={{ duration: 0.14, ease: EASE }}
            className="flex items-center gap-2"
          >
            {activeAction ? (
              <>
                <span
                  className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-semibold ${
                    activeAction.side === 'BLUE'
                      ? 'bg-blue-500/15 text-blue-300 ring-1 ring-blue-500/35'
                      : 'bg-red-500/15 text-red-300 ring-1 ring-red-500/35'
                  }`}
                >
                  {activeAction.type === 'BAN' ? (
                    <Shield className="h-3.5 w-3.5" />
                  ) : (
                    <Swords className="h-3.5 w-3.5" />
                  )}
                  {activeAction.side === 'BLUE' ? 'Blue' : 'Red'}{' '}
                  {activeAction.type === 'BAN' ? 'ban' : 'pick'}
                </span>
                <span className="font-mono text-xs text-zinc-400 tabular-nums">
                  {currentGame.stepIndex + 1}/{DRAFT_ORDER.length}
                </span>
              </>
            ) : (
              <span className="inline-flex items-center rounded bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/30">
                Draft complete · 20/20
              </span>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center gap-1">
          {PHASE_SEQUENCE.map((phase) => {
            const isCurrent = activeAction?.phase === phase;
            return (
              <span
                key={phase}
                className={`rounded px-2 py-0.5 text-xs font-medium transition-colors ${
                  isCurrent
                    ? activeAction.side === 'BLUE'
                      ? 'bg-blue-500/20 text-blue-200 ring-1 ring-blue-400/40'
                      : 'bg-red-500/20 text-red-200 ring-1 ring-red-400/40'
                    : isComplete
                      ? 'text-zinc-500'
                      : 'text-zinc-500'
                }`}
              >
                {PHASE_LABELS[phase]}
              </span>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 text-xs text-zinc-400 tabular-nums">
          <Lock className="h-3.5 w-3.5 text-amber-400" />
          <span className="font-mono font-medium text-amber-300">{lockedCount}</span>
          <span>locked</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentGameIndex}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16, ease: EASE }}
          className="grid grid-cols-1 gap-3 p-3 lg:grid-cols-2"
        >
          <div className="min-w-0 space-y-2.5 rounded-lg border border-blue-500/20 bg-[#0c1018] p-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-blue-500" />
                <h2 className="text-xs font-semibold text-blue-200">Blue side</h2>
              </div>
              <div className="flex items-center gap-1">
                {currentGame.blueBans.map((champId, idx) => {
                  const champion = champId ? CHAMPION_BY_ID[champId] : undefined;
                  const isActive =
                    activeAction?.side === 'BLUE' &&
                    activeAction.type === 'BAN' &&
                    activeAction.slotIndex === idx;
                  return (
                    <div
                      key={idx}
                      className={`relative h-8 w-8 overflow-hidden rounded border bg-zinc-950 transition-colors ${
                        isActive
                          ? 'border-blue-400 ring-1 ring-blue-400/50'
                          : 'border-zinc-800'
                      }`}
                    >
                      {champion ? (
                        <motion.img
                          key={champion.id}
                          initial={{ scale: 1.1, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.16, ease: EASE }}
                          src={champion.imageUrl}
                          alt={champion.name}
                          title={`Ban: ${champion.name}`}
                          className="h-full w-full object-cover grayscale opacity-60"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center font-mono text-[10px] text-zinc-600">
                          B{idx + 1}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5 lg:grid-cols-5">
              {currentGame.bluePicks.map((champId, idx) => {
                const champion = champId ? CHAMPION_BY_ID[champId] : undefined;
                const isActive =
                  activeAction?.side === 'BLUE' &&
                  activeAction.type === 'PICK' &&
                  activeAction.slotIndex === idx;
                return (
                  <div
                    key={idx}
                    className={`flex min-w-0 items-center gap-2 rounded-md border p-1.5 transition-colors sm:flex-col sm:items-start ${
                      isActive
                        ? 'border-blue-400 bg-blue-950/35'
                        : champion
                          ? 'border-zinc-800 bg-zinc-900/90'
                          : 'border-zinc-800/70 bg-[#090c12]'
                    }`}
                  >
                    <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded border border-zinc-800 bg-zinc-950">
                      {champion ? (
                        <motion.img
                          key={champion.id}
                          initial={{ scale: 1.1, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.16, ease: EASE }}
                          src={champion.imageUrl}
                          alt={champion.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center font-mono text-[11px] font-medium text-zinc-600">
                          {BLUE_PICK_LABELS[idx]}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1 sm:w-full">
                      <p className="truncate text-xs font-medium text-zinc-100">
                        {champion ? champion.name : `Pick ${idx + 1}`}
                      </p>
                      <p className="truncate text-[11px] text-zinc-500">
                        {champion
                          ? `${champion.roles[0]} · ${champion.damageType}`
                          : isActive
                            ? 'Active'
                            : 'Open'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="min-w-0 space-y-2.5 rounded-lg border border-red-500/20 bg-[#140d10] p-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                <h2 className="text-xs font-semibold text-red-200">Red side</h2>
              </div>
              <div className="flex items-center gap-1">
                {currentGame.redBans.map((champId, idx) => {
                  const champion = champId ? CHAMPION_BY_ID[champId] : undefined;
                  const isActive =
                    activeAction?.side === 'RED' &&
                    activeAction.type === 'BAN' &&
                    activeAction.slotIndex === idx;
                  return (
                    <div
                      key={idx}
                      className={`relative h-8 w-8 overflow-hidden rounded border bg-zinc-950 transition-colors ${
                        isActive
                          ? 'border-red-400 ring-1 ring-red-400/50'
                          : 'border-zinc-800'
                      }`}
                    >
                      {champion ? (
                        <motion.img
                          key={champion.id}
                          initial={{ scale: 1.1, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.16, ease: EASE }}
                          src={champion.imageUrl}
                          alt={champion.name}
                          title={`Ban: ${champion.name}`}
                          className="h-full w-full object-cover grayscale opacity-60"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center font-mono text-[10px] text-zinc-600">
                          R{idx + 1}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5 lg:grid-cols-5">
              {currentGame.redPicks.map((champId, idx) => {
                const champion = champId ? CHAMPION_BY_ID[champId] : undefined;
                const isActive =
                  activeAction?.side === 'RED' &&
                  activeAction.type === 'PICK' &&
                  activeAction.slotIndex === idx;
                return (
                  <div
                    key={idx}
                    className={`flex min-w-0 items-center gap-2 rounded-md border p-1.5 transition-colors sm:flex-col sm:items-start ${
                      isActive
                        ? 'border-red-400 bg-red-950/35'
                        : champion
                          ? 'border-zinc-800 bg-zinc-900/90'
                          : 'border-zinc-800/70 bg-[#110a0d]'
                    }`}
                  >
                    <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded border border-zinc-800 bg-zinc-950">
                      {champion ? (
                        <motion.img
                          key={champion.id}
                          initial={{ scale: 1.1, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.16, ease: EASE }}
                          src={champion.imageUrl}
                          alt={champion.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center font-mono text-[11px] font-medium text-zinc-600">
                          {RED_PICK_LABELS[idx]}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1 sm:w-full">
                      <p className="truncate text-xs font-medium text-zinc-100">
                        {champion ? champion.name : `Pick ${idx + 1}`}
                      </p>
                      <p className="truncate text-[11px] text-zinc-500">
                        {champion
                          ? `${champion.roles[0]} · ${champion.damageType}`
                          : isActive
                            ? 'Active'
                            : 'Open'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
