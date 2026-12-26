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

  const fearlessLockedSet = new Set(
    getLockedChampionIds(currentGameIndex, activeAction?.side)
  );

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
      return activeAction.type === 'PICK';
    }
    return false;
  };

  const availableCount = filteredChampions.filter(
    (champ) => !isTileDisabled(getTileStatus(champ.id))
  ).length;

  const activeHoverBorder =
    activeAction?.side === 'RED'
      ? 'hover:border-red-400/75'
      : 'hover:border-blue-400/75';

  return (
    <section className="rounded-xl border border-white/[0.08] bg-[#11141c]">
      <div className="flex flex-col gap-3 border-b border-white/[0.08] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7a8296]"
            strokeWidth={1.5}
          />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search"
            className="h-8 w-full rounded-md border border-white/[0.08] bg-[#0b0d14] pl-9 pr-8 text-xs text-[#eef0f5] placeholder:text-[#7a8296] focus:border-white/[0.2] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#7a8296] hover:text-[#eef0f5]"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {ROLE_FILTERS.map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => setRoleFilter(role)}
              className={`h-8 shrink-0 rounded-md px-3 text-xs font-medium transition-colors ${
                roleFilter === role
                  ? 'bg-[#eef0f5] text-[#0b0d14]'
                  : 'border border-white/[0.08] bg-[#1a1e28] text-[#a3a9b8] hover:border-white/[0.16] hover:text-[#eef0f5]'
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0e1118] px-4 py-2 text-xs text-[#7a8296]">
        <span className="tabular-nums">
          <span className="font-mono font-medium text-[#eef0f5]">{availableCount}</span> of{' '}
          <span className="font-mono font-medium text-[#eef0f5]">
            {filteredChampions.length}
          </span>{' '}
          selectable
        </span>
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#4cc38a]" />
            Available
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#e5484d]" />
            Banned
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
            Picked
          </span>
          <span className="inline-flex items-center gap-1.5 text-amber-300">
            <Lock className="h-3.5 w-3.5" strokeWidth={1.5} />
            Fearless locked
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 p-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-9 xl:grid-cols-10">
        {filteredChampions.map((champion) => {
          const status = getTileStatus(champion.id);
          const disabled = isTileDisabled(status);
          const isBanPhasePickLocked =
            status === 'FEARLESS_LOCKED' && activeAction?.type === 'BAN';

          return (
            <motion.button
              key={champion.id}
              type="button"
              disabled={disabled}
              whileTap={disabled ? undefined : { scale: 0.97 }}
              onClick={() => selectChampion(champion.id)}
              title={
                isBanPhasePickLocked
                  ? `${champion.name} — Locked for Pick (still bannable)`
                  : undefined
              }
              className={`group relative flex min-w-0 flex-col overflow-hidden rounded-lg border text-left transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/30 ${
                status === 'AVAILABLE'
                  ? `border-white/[0.08] bg-[#161a24] ${activeHoverBorder}`
                  : status === 'FEARLESS_LOCKED'
                    ? disabled
                      ? 'cursor-not-allowed border-amber-500/25 bg-[#12141b]'
                      : `border-amber-500/40 bg-[#161a24] ${activeHoverBorder}`
                    : status === 'BANNED'
                      ? 'cursor-not-allowed border-white/[0.06] bg-[#12141b]'
                      : 'cursor-not-allowed border-white/[0.06] bg-[#12141b]'
              }`}
            >
              <div className="relative aspect-square w-full overflow-hidden bg-[#0b0d14]">
                <img
                  src={champion.imageUrl}
                  alt={champion.name}
                  loading="lazy"
                  decoding="async"
                  className={`h-full w-full object-cover transition-opacity ${
                    status === 'AVAILABLE' || isBanPhasePickLocked
                      ? 'opacity-100'
                      : status === 'FEARLESS_LOCKED'
                        ? 'grayscale opacity-35'
                        : 'grayscale opacity-25'
                  }`}
                />

                {status === 'FEARLESS_LOCKED' && isBanPhasePickLocked && (
                  <span
                    aria-label="Locked for Pick"
                    className="absolute right-1 top-1 inline-flex items-center gap-0.5 rounded bg-[#0b0d14]/90 px-1 py-0.5 text-[10px] font-medium text-amber-300 ring-1 ring-amber-500/45"
                  >
                    <Lock className="h-3 w-3" strokeWidth={1.75} />
                    Pick
                  </span>
                )}

                {status === 'FEARLESS_LOCKED' && !isBanPhasePickLocked && (
                  <span
                    aria-label="Fearless locked"
                    className="absolute inset-0 flex items-center justify-center bg-[#0b0d14]/45"
                  >
                    <span className="inline-flex items-center gap-1 rounded bg-[#0b0d14]/90 px-1.5 py-0.5 text-[10px] font-medium text-amber-300 ring-1 ring-amber-500/45">
                      <Lock className="h-3 w-3" strokeWidth={1.75} />
                      {fearlessMode === 'HARD' ? 'Locked' : 'Team lock'}
                    </span>
                  </span>
                )}

                {status === 'BANNED' && (
                  <span className="absolute inset-0 flex items-center justify-center bg-[#0b0d14]/45">
                    <span className="inline-flex items-center gap-1 rounded bg-[#0b0d14]/90 px-1.5 py-0.5 text-[10px] font-medium text-[#e5484d] ring-1 ring-[#e5484d]/40">
                      <Ban className="h-3 w-3" strokeWidth={1.75} />
                      Ban
                    </span>
                  </span>
                )}

                {status === 'PICKED' && (
                  <span className="absolute inset-0 flex items-center justify-center bg-[#0b0d14]/45">
                    <span className="inline-flex items-center gap-1 rounded bg-[#0b0d14]/90 px-1.5 py-0.5 text-[10px] font-medium text-blue-300 ring-1 ring-blue-400/40">
                      <Check className="h-3 w-3" strokeWidth={1.75} />
                      Pick
                    </span>
                  </span>
                )}
              </div>

              <div className="px-2 py-1">
                <p
                  className={`truncate text-xs font-medium ${
                    status === 'AVAILABLE' || isBanPhasePickLocked
                      ? 'text-[#eef0f5]'
                      : status === 'FEARLESS_LOCKED'
                        ? 'text-amber-200/75'
                        : 'text-[#7a8296]'
                  }`}
                >
                  {champion.name}
                </p>
                <p className="truncate text-[11px] text-[#7a8296]">
                  {champion.roles.join(' / ')}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>

      {filteredChampions.length === 0 && (
        <div className="px-4 pb-6 pt-2 text-center text-xs text-[#7a8296]">
          No champions match &ldquo;{query}&rdquo; in {roleFilter}
        </div>
      )}
    </section>
  );
}
