'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Ban, Check, Lock, Search, X } from 'lucide-react';
import { CHAMPIONS } from '@/data/champions';
import { useDraftStore } from '@/store/useDraftStore';
import { DRAFT_ORDER, Role } from '@/types/draft';

type RoleFilter = 'All' | Role;
type TileStatus = 'AVAILABLE' | 'BANNED' | 'PICKED' | 'FEARLESS_LOCKED';

const ROLE_FILTERS: readonly RoleFilter[] = ['All', 'Top', 'Jg', 'Mid', 'Bot', 'Sup'];

export function ChampionGrid() {
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('All');

  const fearlessMode = useDraftStore((state) => state.fearlessMode);
  const currentGameIndex = useDraftStore((state) => state.currentGameIndex);
  const games = useDraftStore((state) => state.games);
  const selectChampion = useDraftStore((state) => state.selectChampion);
  const getLockedChampionIds = useDraftStore((state) => state.getLockedChampionIds);

  const currentGame = games[currentGameIndex];
  const activeAction = currentGame ? DRAFT_ORDER[currentGame.stepIndex] : undefined;

  const bannedSet = useMemo(() => {
    const set = new Set<string>();
    if (!currentGame) return set;
    for (const id of currentGame.blueBans) if (id) set.add(id);
    for (const id of currentGame.redBans) if (id) set.add(id);
    return set;
  }, [currentGame]);

  const pickedSet = useMemo(() => {
    const set = new Set<string>();
    if (!currentGame) return set;
    for (const id of currentGame.bluePicks) if (id) set.add(id);
    for (const id of currentGame.redPicks) if (id) set.add(id);
    return set;
  }, [currentGame]);

  const lockedIds = getLockedChampionIds(currentGameIndex, activeAction?.side);

  const fearlessLockedSet = useMemo(() => new Set(lockedIds), [lockedIds]);

  const filteredChampions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return CHAMPIONS.filter((champion) => {
      const matchesRole = roleFilter === 'All' || champion.roles.includes(roleFilter);
      const matchesQuery =
        normalized.length === 0 ||
        champion.name.toLowerCase().includes(normalized) ||
        champion.id.toLowerCase().includes(normalized);
      return matchesRole && matchesQuery;
    });
  }, [query, roleFilter]);

  const getTileStatus = (championId: string): TileStatus => {
    if (bannedSet.has(championId)) return 'BANNED';
    if (pickedSet.has(championId)) return 'PICKED';
    if (fearlessLockedSet.has(championId)) return 'FEARLESS_LOCKED';
    return 'AVAILABLE';
  };

  const isTileDisabled = (status: TileStatus): boolean => {
    if (!activeAction) return true;
    if (status === 'BANNED' || status === 'PICKED') return true;
    if (status === 'FEARLESS_LOCKED') {
      return fearlessMode === 'HARD' || activeAction.type === 'PICK';
    }
    return false;
  };

  const availableCount = filteredChampions.filter(
    (champ) => !isTileDisabled(getTileStatus(champ.id))
  ).length;

  const activeHoverRing =
    activeAction?.side === 'RED'
      ? 'hover:border-red-400/80 hover:ring-1 hover:ring-red-400/40'
      : 'hover:border-blue-400/80 hover:ring-1 hover:ring-blue-400/40';

  return (
    <section className="rounded-xl border border-slate-800/90 bg-[#0c1018] shadow-2xl">
      <div className="flex flex-col gap-3 border-b border-slate-800/90 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search champion..."
            className="w-full rounded-md border border-slate-800 bg-[#07090e] py-2 pl-9 pr-8 text-sm text-slate-100 placeholder:text-slate-500 focus:border-slate-600 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {ROLE_FILTERS.map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => setRoleFilter(role)}
              className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                roleFilter === role
                  ? 'bg-slate-200 text-slate-950'
                  : 'border border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/70 bg-[#090d14] px-4 py-2 text-[11px] text-slate-400">
        <span>
          Showing <strong className="text-slate-200">{filteredChampions.length}</strong>{' '}
          champions · <strong className="text-slate-200">{availableCount}</strong>{' '}
          selectable
        </span>
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Available
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            Banned
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-blue-400" />
            Picked
          </span>
          <span className="inline-flex items-center gap-1 text-amber-300/90">
            <Lock className="h-3 w-3" />
            Fearless Locked
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 p-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-9">
        {filteredChampions.map((champion) => {
          const status = getTileStatus(champion.id);
          const disabled = isTileDisabled(status);

          return (
            <motion.button
              key={champion.id}
              type="button"
              disabled={disabled}
              whileHover={disabled ? undefined : { y: -2 }}
              whileTap={disabled ? undefined : { scale: 0.97 }}
              onClick={() => selectChampion(champion.id)}
              className={`group relative flex flex-col overflow-hidden rounded-lg border text-left transition ${
                status === 'AVAILABLE'
                  ? `border-slate-800 bg-[#0f1522] ${activeHoverRing}`
                  : status === 'FEARLESS_LOCKED'
                    ? disabled
                      ? 'cursor-not-allowed border-amber-500/30 bg-[#12110e]'
                      : `border-amber-500/45 bg-[#16130d] ${activeHoverRing}`
                    : status === 'BANNED'
                      ? 'cursor-not-allowed border-red-900/60 bg-[#140b0e]'
                      : 'cursor-not-allowed border-blue-900/60 bg-[#0b111d]'
              }`}
            >
              <div className="relative aspect-square w-full overflow-hidden bg-slate-950">
                <img
                  src={champion.imageUrl}
                  alt={champion.name}
                  loading="lazy"
                  decoding="async"
                  className={`h-full w-full object-cover transition duration-200 ${
                    status === 'AVAILABLE'
                      ? 'group-hover:scale-105'
                      : status === 'FEARLESS_LOCKED'
                        ? 'grayscale opacity-35'
                        : 'grayscale opacity-25'
                  }`}
                />

                {status === 'FEARLESS_LOCKED' && (
                  <span className="absolute right-1.5 top-1.5 inline-flex items-center gap-0.5 rounded bg-amber-950/90 px-1.5 py-0.5 text-[10px] font-bold text-amber-300 ring-1 ring-amber-500/50">
                    <Lock className="h-2.5 w-2.5" />
                  </span>
                )}

                {status === 'BANNED' && (
                  <span className="absolute inset-0 flex items-center justify-center bg-red-950/35">
                    <span className="inline-flex items-center gap-1 rounded bg-red-950/90 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-red-300 ring-1 ring-red-500/40">
                      <Ban className="h-2.5 w-2.5" />
                      BAN
                    </span>
                  </span>
                )}

                {status === 'PICKED' && (
                  <span className="absolute inset-0 flex items-center justify-center bg-blue-950/35">
                    <span className="inline-flex items-center gap-1 rounded bg-blue-950/90 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-blue-200 ring-1 ring-blue-400/40">
                      <Check className="h-2.5 w-2.5" />
                      PICK
                    </span>
                  </span>
                )}
              </div>

              <div className="px-2 py-1.5">
                <p
                  className={`truncate text-xs font-semibold ${
                    status === 'AVAILABLE'
                      ? 'text-slate-100'
                      : status === 'FEARLESS_LOCKED'
                        ? 'text-amber-200/70'
                        : 'text-slate-500'
                  }`}
                >
                  {champion.name}
                </p>
                <p className="truncate text-[10px] text-slate-500">
                  {champion.roles.join(' / ')}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>

      {filteredChampions.length === 0 && (
        <div className="px-4 pb-8 pt-2 text-center text-sm text-slate-500">
          No champions match &ldquo;{query}&rdquo; in {roleFilter}.
        </div>
      )}
    </section>
  );
}
