'use client';

import { useSyncExternalStore } from 'react';
import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';
import { ChampionGrid } from '@/components/ChampionGrid';
import { DraftBoard } from '@/components/DraftBoard';
import { SeriesCompStrip } from '@/components/SeriesCompStrip';

const emptySubscribe = () => () => {};
const EASE = [0.22, 1, 0.36, 1] as const;

export default function Home() {
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#0b0d14] text-[#eef0f5]">
      <header className="border-b border-white/[0.08] bg-[#0e1118]">
        <div className="mx-auto flex h-12 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[#a3a9b8]" strokeWidth={1.5} />
            <h1 className="text-sm font-medium text-[#eef0f5]">
              Fearless Draft Organizer
            </h1>
          </div>
          <span className="font-mono text-xs text-[#7a8296]">
            LoL Pro Series Draft Room
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6">
        {hydrated ? (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: EASE }}
            className="space-y-4"
          >
            <DraftBoard />
            <SeriesCompStrip />
            <ChampionGrid />
          </motion.div>
        ) : (
          <div className="space-y-4">
            <div className="h-52 rounded-xl border border-white/[0.08] bg-[#11141c]" />
            <div className="h-24 rounded-xl border border-white/[0.08] bg-[#11141c]" />
            <div className="h-80 rounded-xl border border-white/[0.08] bg-[#11141c]" />
          </div>
        )}
      </main>
    </div>
  );
}
