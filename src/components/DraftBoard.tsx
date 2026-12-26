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
  BAN_1: 'BAN 1',
  PICK_1: 'PICK 1',
  BAN_2: 'BAN 2',
  PICK_2: 'PICK 2',
};

const PHASE_SEQUENCE: readonly DraftPhase[] = [
  'BAN_1',
  'PICK_1',
  'BAN_2',
  'PICK_2',
];

const PICK_LABELS = ['B1', 'B2', 'B3', 'B4', 'B5'] as const;
const RED_PICK_LABELS = ['R1', 'R2', 'R3', 'R4', 'R5'] as const;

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
    <section className="rounded-xl border border-slate-800/90 bg-[#0c1018] shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/90 px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {games.map((game, index) => {
            const isSelected = index === currentGameIndex;
            const gameDone = game.stepIndex >= DRAFT_ORDER.length;
            return (
              <button
                key={index}
                type="button"
                onClick={() => setGameIndex(index)}
                className={`relative rounded-md px-3 py-1.5 text-xs font-semibold tracking-wide transition-colors ${
                  isSelected
                    ? 'text-white'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="active-game-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-md border border-slate-600/80 bg-slate-800/90"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <span>G{index + 1}</span>
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      gameDone
                        ? 'bg-emerald-400'
                        : game.stepIndex > 0
                          ? 'bg-amber-400'
                          : 'bg-slate-600'
                    }`}
                  />
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-md border border-slate-800 bg-[#07090e] p-0.5">
            {formats.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFormat(item)}
                className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors ${
                  format === item
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="flex items-center rounded-md border border-slate-800 bg-[#07090e] p-0.5">
            {modes.map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setFearlessMode(mode)}
                className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors ${
                  fearlessMode === mode
                    ? mode === 'HARD'
                      ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40'
                      : 'bg-sky-500/20 text-sky-300 ring-1 ring-sky-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <div className="h-4 w-px bg-slate-800 hidden sm:block" />

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={undo}
              disabled={pastCount === 0}
              aria-label="Undo"
              className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-slate-900/90 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Undo2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Undo</span>
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={futureCount === 0}
              aria-label="Redo"
              className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-slate-900/90 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Redo2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Redo</span>
            </button>
            <button
              type="button"
              onClick={() => resetGame(currentGameIndex)}
              className="inline-flex items-center gap-1 rounded-md border border-slate-800 bg-slate-900/90 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-red-500/40 hover:bg-red-950/40 hover:text-red-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
            <button
              type="button"
              onClick={nextGame}
              disabled={currentGameIndex + 1 >= games.length}
              className="inline-flex items-center gap-1 rounded-md border border-blue-500/40 bg-blue-600/20 px-2.5 py-1.5 text-xs font-semibold text-blue-200 transition hover:bg-blue-600/35 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <span>Next Game</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 bg-[#090d14] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${currentGameIndex}-${activeAction ? `${activeAction.side}-${activeAction.phase}` : 'DONE'}`}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.16 }}
              className="flex items-center gap-2"
            >
              {activeAction ? (
                <>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-bold tracking-wider ${
                      activeAction.side === 'BLUE'
                        ? 'bg-blue-500/20 text-blue-300 ring-1 ring-blue-500/40'
                        : 'bg-red-500/20 text-red-300 ring-1 ring-red-500/40'
                    }`}
                  >
                    {activeAction.type === 'BAN' ? (
                      <Shield className="h-3 w-3" />
                    ) : (
                      <Swords className="h-3 w-3" />
                    )}
                    {activeAction.side} {activeAction.type}
                  </span>
                  <span className="text-xs font-medium text-slate-300">
                    Step {currentGame.stepIndex + 1} / {DRAFT_ORDER.length}
                  </span>
                </>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold tracking-wider text-emerald-300 ring-1 ring-emerald-500/35">
                  DRAFT COMPLETE · 20 / 20
                </span>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-1.5">
          {PHASE_SEQUENCE.map((phase) => {
            const isCurrent = activeAction?.phase === phase;
            return (
              <span
                key={phase}
                className={`rounded px-2 py-0.5 text-[11px] font-semibold tracking-wider transition-colors ${
                  isCurrent
                    ? activeAction.side === 'BLUE'
                      ? 'bg-blue-500/25 text-blue-200 ring-1 ring-blue-400/50'
                      : 'bg-red-500/25 text-red-200 ring-1 ring-red-400/50'
                    : isComplete
                      ? 'bg-slate-800/70 text-slate-400'
                      : 'bg-slate-900 text-slate-500'
                }`}
              >
                {PHASE_LABELS[phase]}
              </span>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 text-xs text-amber-300/90">
          <Lock className="h-3.5 w-3.5" />
          <span className="font-semibold">{lockedCount}</span>
          <span className="text-slate-400">Fearless Locked</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentGameIndex}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
          className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-2"
        >
          <div className="space-y-3 rounded-lg border border-blue-500/25 bg-[#090e18] p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-blue-500" />
                <h2 className="text-xs font-bold tracking-widest text-blue-300">
                  BLUE SIDE
                </h2>
              </div>
              <div className="flex items-center gap-1.5">
                {currentGame.blueBans.map((champId, idx) => {
                  const champion = champId ? CHAMPION_BY_ID[champId] : undefined;
                  const isActive =
                    activeAction?.side === 'BLUE' &&
                    activeAction.type === 'BAN' &&
                    activeAction.slotIndex === idx;
                  return (
                    <div
                      key={idx}
                      className={`relative h-9 w-9 overflow-hidden rounded border bg-slate-950 transition ${
                        isActive
                          ? 'border-blue-400 ring-2 ring-blue-500/40'
                          : 'border-slate-800'
                      }`}
                    >
                      {champion ? (
                        <motion.img
                          key={champion.id}
                          initial={{ scale: 1.15, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.18 }}
                          src={champion.imageUrl}
                          alt={champion.name}
                          title={`Ban: ${champion.name}`}
                          className="h-full w-full object-cover grayscale opacity-65"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-[10px] font-semibold text-slate-600">
                          B{idx + 1}
                        </span>
                      )}
                      {champion && (
                        <span className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-red-950/60 via-transparent to-transparent" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-5 lg:grid-cols-1 xl:grid-cols-5">
              {currentGame.bluePicks.map((champId, idx) => {
                const champion = champId ? CHAMPION_BY_ID[champId] : undefined;
                const isActive =
                  activeAction?.side === 'BLUE' &&
                  activeAction.type === 'PICK' &&
                  activeAction.slotIndex === idx;
                return (
                  <div
                    key={idx}
                    className={`relative flex items-center gap-2.5 overflow-hidden rounded-md border p-2 transition sm:flex-col sm:items-start lg:flex-row lg:items-center xl:flex-col xl:items-start ${
                      isActive
                        ? 'border-blue-400 bg-blue-950/40 ring-1 ring-blue-400/50'
                        : champion
                          ? 'border-blue-500/30 bg-slate-900/90'
                          : 'border-slate-800/80 bg-[#0b101b]'
                    }`}
                  >
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded border border-slate-700/80 bg-slate-950">
                      {champion ? (
                        <motion.img
                          key={champion.id}
                          initial={{ scale: 1.18, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.2 }}
                          src={champion.imageUrl}
                          alt={champion.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-xs font-bold text-slate-600">
                          {PICK_LABELS[idx]}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-slate-100">
                        {champion ? champion.name : `Pick ${idx + 1}`}
                      </p>
                      <p className="truncate text-[11px] text-slate-400">
                        {champion
                          ? `${champion.roles[0]} · ${champion.damageType}`
                          : isActive
                            ? 'Selecting...'
                            : 'Open'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 rounded-lg border border-red-500/25 bg-[#140b0e] p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-red-500" />
                <h2 className="text-xs font-bold tracking-widest text-red-300">
                  RED SIDE
                </h2>
              </div>
              <div className="flex items-center gap-1.5">
                {currentGame.redBans.map((champId, idx) => {
                  const champion = champId ? CHAMPION_BY_ID[champId] : undefined;
                  const isActive =
                    activeAction?.side === 'RED' &&
                    activeAction.type === 'BAN' &&
                    activeAction.slotIndex === idx;
                  return (
                    <div
                      key={idx}
                      className={`relative h-9 w-9 overflow-hidden rounded border bg-slate-950 transition ${
                        isActive
                          ? 'border-red-400 ring-2 ring-red-500/40'
                          : 'border-slate-800'
                      }`}
                    >
                      {champion ? (
                        <motion.img
                          key={champion.id}
                          initial={{ scale: 1.15, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.18 }}
                          src={champion.imageUrl}
                          alt={champion.name}
                          title={`Ban: ${champion.name}`}
                          className="h-full w-full object-cover grayscale opacity-65"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-[10px] font-semibold text-slate-600">
                          R{idx + 1}
                        </span>
                      )}
                      {champion && (
                        <span className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-red-950/60 via-transparent to-transparent" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-5 lg:grid-cols-1 xl:grid-cols-5">
              {currentGame.redPicks.map((champId, idx) => {
                const champion = champId ? CHAMPION_BY_ID[champId] : undefined;
                const isActive =
                  activeAction?.side === 'RED' &&
                  activeAction.type === 'PICK' &&
                  activeAction.slotIndex === idx;
                return (
                  <div
                    key={idx}
                    className={`relative flex items-center gap-2.5 overflow-hidden rounded-md border p-2 transition sm:flex-col sm:items-start lg:flex-row lg:items-center xl:flex-col xl:items-start ${
                      isActive
                        ? 'border-red-400 bg-red-950/40 ring-1 ring-red-400/50'
                        : champion
                          ? 'border-red-500/30 bg-slate-900/90'
                          : 'border-slate-800/80 bg-[#140d11]'
                    }`}
                  >
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded border border-slate-700/80 bg-slate-950">
                      {champion ? (
                        <motion.img
                          key={champion.id}
                          initial={{ scale: 1.18, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.2 }}
                          src={champion.imageUrl}
                          alt={champion.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-xs font-bold text-slate-600">
                          {RED_PICK_LABELS[idx]}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-slate-100">
                        {champion ? champion.name : `Pick ${idx + 1}`}
                      </p>
                      <p className="truncate text-[11px] text-slate-400">
                        {champion
                          ? `${champion.roles[0]} · ${champion.damageType}`
                          : isActive
                            ? 'Selecting...'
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
