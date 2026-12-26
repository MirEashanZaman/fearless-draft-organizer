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
const EASE = [0.22, 1, 0.36, 1] as const;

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
  const lockedCount = getLockedChampionIds(currentGameIndex).length;

  if (!currentGame) return null;

  const formats: SeriesFormat[] = ['Bo3', 'Bo5'];
  const modes: FearlessMode[] = ['SOFT', 'HARD'];

  return (
    <section className="rounded-xl border border-white/[0.08] bg-[#11141c]">
      <div className="flex items-center justify-between gap-3 overflow-x-auto border-b border-white/[0.08] px-4 py-2">
        <div className="flex shrink-0 items-center gap-1">
          {games.map((game, index) => {
            const isSelected = index === currentGameIndex;
            const gameDone = game.stepIndex >= DRAFT_ORDER.length;
            return (
              <button
                key={index}
                type="button"
                onClick={() => setGameIndex(index)}
                className={`relative h-8 rounded-md px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/30 ${
                  isSelected
                    ? 'text-[#eef0f5]'
                    : 'text-[#7a8296] hover:bg-white/[0.04] hover:text-[#eef0f5]'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="active-game-tab"
                    transition={{ duration: 0.16, ease: EASE }}
                    className="absolute inset-0 rounded-md border border-white/[0.1] bg-[#1a1e28] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                  />
                )}
                <span className="relative z-10 flex items-center gap-2 tabular-nums">
                  <span>G{index + 1}</span>
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      gameDone
                        ? 'bg-[#4cc38a]'
                        : game.stepIndex > 0
                          ? 'bg-amber-400'
                          : 'bg-[#7a8296]/40'
                    }`}
                  />
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="flex h-8 items-center rounded-md border border-white/[0.08] bg-[#0b0d14] p-0.5">
            {formats.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFormat(item)}
                className={`h-full rounded px-2 text-xs font-medium transition-colors ${
                  format === item
                    ? 'bg-[#1a1e28] text-[#eef0f5] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                    : 'text-[#7a8296] hover:text-[#eef0f5]'
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="flex h-8 items-center rounded-md border border-white/[0.08] bg-[#0b0d14] p-0.5">
            {modes.map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setFearlessMode(mode)}
                className={`h-full rounded px-2 text-xs font-medium transition-colors ${
                  fearlessMode === mode
                    ? mode === 'HARD'
                      ? 'bg-amber-500/15 text-amber-300'
                      : 'bg-sky-500/15 text-sky-300'
                    : 'text-[#7a8296] hover:text-[#eef0f5]'
                }`}
              >
                {mode === 'HARD' ? 'Hard' : 'Soft'}
              </button>
            ))}
          </div>

          <div className="h-4 w-px bg-white/[0.08]" />

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={undo}
              disabled={pastCount === 0}
              aria-label="Undo"
              className="inline-flex h-8 items-center gap-2 rounded-md border border-white/[0.08] bg-[#1a1e28] px-2 text-xs font-medium text-[#eef0f5] transition-colors hover:border-white/[0.16] hover:bg-[#222736] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Undo2 className="h-4 w-4 text-[#a3a9b8]" strokeWidth={1.5} />
              <span className="hidden sm:inline">Undo</span>
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={futureCount === 0}
              aria-label="Redo"
              className="inline-flex h-8 items-center gap-2 rounded-md border border-white/[0.08] bg-[#1a1e28] px-2 text-xs font-medium text-[#eef0f5] transition-colors hover:border-white/[0.16] hover:bg-[#222736] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Redo2 className="h-4 w-4 text-[#a3a9b8]" strokeWidth={1.5} />
              <span className="hidden sm:inline">Redo</span>
            </button>
            <button
              type="button"
              onClick={() => resetGame(currentGameIndex)}
              aria-label="Reset game"
              className="inline-flex h-8 items-center gap-2 rounded-md border border-white/[0.08] bg-[#1a1e28] px-2 text-xs font-medium text-[#a3a9b8] transition-colors hover:border-[#e5484d]/40 hover:text-[#eef0f5]"
            >
              <RotateCcw className="h-4 w-4 text-[#a3a9b8]" strokeWidth={1.5} />
              <span className="hidden sm:inline">Reset</span>
            </button>
            <button
              type="button"
              onClick={nextGame}
              disabled={currentGameIndex + 1 >= games.length}
              className="inline-flex h-8 items-center gap-1 rounded-md bg-[#eef0f5] px-3 text-xs font-medium text-[#0b0d14] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-35"
            >
              <span>Next game</span>
              <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0e1118] px-4 py-2">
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
                  className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium ${
                    activeAction.side === 'BLUE'
                      ? 'bg-blue-500/15 text-blue-300 ring-1 ring-blue-500/30'
                      : 'bg-red-500/15 text-red-300 ring-1 ring-red-500/30'
                  }`}
                >
                  {activeAction.type === 'BAN' ? (
                    <Shield className="h-4 w-4" strokeWidth={1.5} />
                  ) : (
                    <Swords className="h-4 w-4" strokeWidth={1.5} />
                  )}
                  {activeAction.side === 'BLUE' ? 'Blue' : 'Red'}{' '}
                  {activeAction.type === 'BAN' ? 'ban' : 'pick'}
                </span>
                <span className="font-mono text-xs text-[#7a8296] tabular-nums">
                  {currentGame.stepIndex + 1}/{DRAFT_ORDER.length}
                </span>
              </>
            ) : (
              <span className="font-mono text-xs font-medium text-[#4cc38a] tabular-nums">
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
                    ? 'bg-[#1a1e28] text-[#eef0f5] ring-1 ring-white/[0.12]'
                    : 'text-[#7a8296]'
                }`}
              >
                {PHASE_LABELS[phase]}
              </span>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 text-xs text-[#7a8296] tabular-nums">
          <Lock className="h-4 w-4 text-[#a3a9b8]" strokeWidth={1.5} />
          <span className="font-mono font-medium text-[#eef0f5]">{lockedCount}</span>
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
          <div className="min-w-0 space-y-3 rounded-lg border border-white/[0.08] border-t-2 border-t-blue-500/80 bg-[#0e1118] p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-blue-500" />
                <h2 className="text-xs font-medium text-[#eef0f5]">Blue side</h2>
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
                      className={`relative h-8 w-8 overflow-hidden rounded border bg-[#0b0d14] transition-colors ${
                        isActive
                          ? 'border-blue-400 ring-1 ring-blue-400/50'
                          : 'border-white/[0.08]'
                      }`}
                    >
                      {champion ? (
                        <motion.img
                          key={champion.id}
                          initial={{ scale: 1.08, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.16, ease: EASE }}
                          src={champion.imageUrl}
                          alt={champion.name}
                          title={`Ban: ${champion.name}`}
                          className="h-full w-full object-cover grayscale opacity-60"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center font-mono text-[10px] text-[#7a8296]">
                          B{idx + 1}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {currentGame.bluePicks.map((champId, idx) => {
                const champion = champId ? CHAMPION_BY_ID[champId] : undefined;
                const isActive =
                  activeAction?.side === 'BLUE' &&
                  activeAction.type === 'PICK' &&
                  activeAction.slotIndex === idx;
                return (
                  <div
                    key={idx}
                    className={`flex min-w-0 items-center gap-2 rounded-md border p-2 transition-colors sm:flex-col sm:items-start ${
                      isActive
                        ? 'border-blue-400 bg-[#1a1e28]'
                        : champion
                          ? 'border-white/[0.1] bg-[#161a24]'
                          : 'border-white/[0.06] bg-[#11141c]'
                    }`}
                  >
                    <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded border border-white/[0.08] bg-[#0b0d14]">
                      {champion ? (
                        <motion.img
                          key={champion.id}
                          initial={{ scale: 1.08, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.16, ease: EASE }}
                          src={champion.imageUrl}
                          alt={champion.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center font-mono text-[11px] font-medium text-[#7a8296]">
                          {BLUE_PICK_LABELS[idx]}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1 sm:w-full">
                      <p className="truncate text-xs font-medium text-[#eef0f5]">
                        {champion ? champion.name : `Pick ${idx + 1}`}
                      </p>
                      <p className="truncate text-[11px] text-[#7a8296]">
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

          <div className="min-w-0 space-y-3 rounded-lg border border-white/[0.08] border-t-2 border-t-red-500/80 bg-[#0e1118] p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                <h2 className="text-xs font-medium text-[#eef0f5]">Red side</h2>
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
                      className={`relative h-8 w-8 overflow-hidden rounded border bg-[#0b0d14] transition-colors ${
                        isActive
                          ? 'border-red-400 ring-1 ring-red-400/50'
                          : 'border-white/[0.08]'
                      }`}
                    >
                      {champion ? (
                        <motion.img
                          key={champion.id}
                          initial={{ scale: 1.08, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.16, ease: EASE }}
                          src={champion.imageUrl}
                          alt={champion.name}
                          title={`Ban: ${champion.name}`}
                          className="h-full w-full object-cover grayscale opacity-60"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center font-mono text-[10px] text-[#7a8296]">
                          R{idx + 1}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {currentGame.redPicks.map((champId, idx) => {
                const champion = champId ? CHAMPION_BY_ID[champId] : undefined;
                const isActive =
                  activeAction?.side === 'RED' &&
                  activeAction.type === 'PICK' &&
                  activeAction.slotIndex === idx;
                return (
                  <div
                    key={idx}
                    className={`flex min-w-0 items-center gap-2 rounded-md border p-2 transition-colors sm:flex-col sm:items-start ${
                      isActive
                        ? 'border-red-400 bg-[#1a1e28]'
                        : champion
                          ? 'border-white/[0.1] bg-[#161a24]'
                          : 'border-white/[0.06] bg-[#11141c]'
                    }`}
                  >
                    <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded border border-white/[0.08] bg-[#0b0d14]">
                      {champion ? (
                        <motion.img
                          key={champion.id}
                          initial={{ scale: 1.08, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.16, ease: EASE }}
                          src={champion.imageUrl}
                          alt={champion.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center font-mono text-[11px] font-medium text-[#7a8296]">
                          {RED_PICK_LABELS[idx]}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1 sm:w-full">
                      <p className="truncate text-xs font-medium text-[#eef0f5]">
                        {champion ? champion.name : `Pick ${idx + 1}`}
                      </p>
                      <p className="truncate text-[11px] text-[#7a8296]">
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
