'use client';

import { useSyncExternalStore } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert } from 'lucide-react';
import { ChampionGrid } from '@/components/ChampionGrid';
import { DraftBoard } from '@/components/DraftBoard';
import { SeriesCompStrip } from '@/components/SeriesCompStrip';
import { useDraftStore } from '@/store/useDraftStore';

const emptySubscribe = () => () => {};

export default function Home() {
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const format = useDraftStore((state) => state.format);
  const fearlessMode = useDraftStore((state) => state.fearlessMode);
  const currentGameIndex = useDraftStore((state) => state.currentGameIndex);

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100">
      <header className="border-b border-slate-800/90 bg-[#0a0e16]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-500/40 bg-amber-500/15 text-amber-300">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-wider text-white sm:text-base">
                FEARLESS DRAFT ORGANIZER
              </h1>
              <p className="text-xs text-slate-400">
                League of Legends Pro Series Draft Room
              </p>
            </div>
          </div>

          {hydrated && (
            <div className="flex items-center gap-2 text-xs">
              <span className="rounded border border-slate-700/80 bg-slate-900 px-2.5 py-1 font-semibold text-slate-200">
                {format} · Game {currentGameIndex + 1}
              </span>
              <span
                className={`rounded border px-2.5 py-1 font-bold tracking-wide ${
                  fearlessMode === 'HARD'
                    ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                    : 'border-sky-500/40 bg-sky-500/15 text-sky-300'
                }`}
              >
                {fearlessMode} FEARLESS
              </span>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-4 px-4 py-4 sm:px-6 sm:py-6">
        {hydrated ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            <DraftBoard />
            <SeriesCompStrip />
            <ChampionGrid />
          </motion.div>
        ) : (
          <div className="space-y-4">
            <div className="h-64 animate-pulse rounded-xl border border-slate-800/80 bg-[#0c1018]" />
            <div className="h-32 animate-pulse rounded-xl border border-slate-800/80 bg-[#0c1018]" />
            <div className="h-80 animate-pulse rounded-xl border border-slate-800/80 bg-[#0c1018]" />
          </div>
        )}
      </main>
    </div>
  );
}
