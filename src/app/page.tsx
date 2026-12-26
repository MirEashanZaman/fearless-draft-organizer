'use client';

import { useSyncExternalStore } from 'react';
import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';
import { ChampionGrid } from '@/components/ChampionGrid';
import { DraftBoard } from '@/components/DraftBoard';
import { SeriesCompStrip } from '@/components/SeriesCompStrip';

const emptySubscribe = () => () => {};

export default function Home() {
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#090b0f] text-zinc-100">
      <header className="border-b border-zinc-800/80 bg-[#0c0f15]">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-3 py-2.5 sm:px-5">
          <div className="flex items-center gap-2.5">
            <Shield className="h-4 w-4 text-amber-400" />
            <h1 className="text-sm font-semibold text-zinc-50">
              Fearless Draft Organizer
            </h1>
          </div>
          <span className="font-mono text-xs text-zinc-500">
            LoL Pro Series Draft Room
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-3 py-3 sm:px-5">
        {hydrated ? (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
            className="space-y-3"
          >
            <DraftBoard />
            <SeriesCompStrip />
            <ChampionGrid />
          </motion.div>
        ) : (
          <div className="space-y-3">
            <div className="h-52 rounded-xl border border-zinc-800/80 bg-[#10131a]" />
            <div className="h-24 rounded-xl border border-zinc-800/80 bg-[#10131a]" />
            <div className="h-80 rounded-xl border border-zinc-800/80 bg-[#10131a]" />
          </div>
        )}
      </main>
    </div>
  );
}
