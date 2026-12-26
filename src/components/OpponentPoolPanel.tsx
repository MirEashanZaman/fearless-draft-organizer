'use client';

import { useMemo } from 'react';
import { Lock, Users } from 'lucide-react';
import { CHAMPION_BY_ID } from '@/data/champions';
import { OPPONENT_POOLS } from '@/data/opponentPools';
import { computeOpponentAttrition } from '@/lib/scoutingAttrition';
import { useDraftStore } from '@/store/useDraftStore';
import { Side } from '@/types/draft';

interface OpponentPoolPanelProps {
  selectedTeamId: string;
  onSelectTeamId: (teamId: string) => void;
  opponentSide: Side;
  onSelectOpponentSide: (side: Side) => void;
}

export function OpponentPoolPanel({
  selectedTeamId,
  onSelectTeamId,
  opponentSide,
  onSelectOpponentSide,
}: OpponentPoolPanelProps) {
  const games = useDraftStore((state) => state.games);
  const currentGameIndex = useDraftStore((state) => state.currentGameIndex);
  const fearlessMode = useDraftStore((state) => state.fearlessMode);

  const profile = useMemo(
    () => OPPONENT_POOLS.find((team) => team.id === selectedTeamId) ?? OPPONENT_POOLS[0],
    [selectedTeamId]
  );

  const attrition = useMemo(
    () =>
      computeOpponentAttrition(
        profile,
        { games },
        currentGameIndex,
        fearlessMode,
        opponentSide
      ),
    [profile, games, currentGameIndex, fearlessMode, opponentSide]
  );

  const sortedChampions = useMemo(
    () =>
      [...attrition.champions].sort((a, b) => {
        const presenceDiff = b.picks + b.bans - (a.picks + a.bans);
        if (presenceDiff !== 0) return presenceDiff;
        return b.picks - a.picks;
      }),
    [attrition.champions]
  );

  const sides: Side[] = ['BLUE', 'RED'];

  return (
    <div className="mt-3 rounded-lg border border-white/[0.08] bg-[#0e1118] p-3">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#a3a9b8]" strokeWidth={1.5} />
            <label htmlFor="opponent-team-select" className="sr-only">
              Opponent team
            </label>
            <select
              id="opponent-team-select"
              value={profile.id}
              onChange={(event) => onSelectTeamId(event.target.value)}
              className="h-8 rounded-md border border-white/[0.08] bg-[#0b0d14] px-2 text-xs font-medium text-[#eef0f5] focus:border-white/[0.2] focus:outline-none"
            >
              {OPPONENT_POOLS.map((team) => (
                <option key={team.id} value={team.id} className="bg-[#0b0d14]">
                  {team.name} · {team.region} ({team.gamesPlayed}G)
                </option>
              ))}
            </select>
          </div>

          <div className="flex h-8 items-center rounded-md border border-white/[0.08] bg-[#0b0d14] p-0.5">
            {sides.map((side) => (
              <button
                key={side}
                type="button"
                onClick={() => onSelectOpponentSide(side)}
                className={`h-full rounded px-2 text-xs font-medium transition-colors ${
                  opponentSide === side
                    ? side === 'BLUE'
                      ? 'bg-blue-500/15 text-blue-300'
                      : 'bg-red-500/15 text-red-300'
                    : 'text-[#7a8296] hover:text-[#eef0f5]'
                }`}
              >
                {side === 'BLUE' ? 'Blue' : 'Red'}
              </button>
            ))}
          </div>

          <span className="text-[11px] text-[#7a8296]">
            {fearlessMode === 'SOFT'
              ? `Soft lock tracks ${opponentSide === 'BLUE' ? 'Blue' : 'Red'} prior picks`
              : 'Hard lock tracks all prior picks'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-md border border-white/[0.08] bg-[#161a24] px-2.5 py-1 font-mono text-xs text-[#eef0f5] tabular-nums">
            Comfort remaining: {attrition.comfortRemaining} / {attrition.comfortTotal} (
            {attrition.comfortRemainingPct}%)
          </span>
          <span className="text-[11px] text-[#7a8296]">{profile.sourceLabel}</span>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {sortedChampions.map((entry) => {
          const champion = CHAMPION_BY_ID[entry.championId];
          if (!champion) return null;
          const isLocked = entry.status === 'LOCKED';

          return (
            <div
              key={entry.championId}
              className={`flex min-w-0 items-center justify-between gap-2 rounded-md border p-2 ${
                isLocked
                  ? 'border-amber-500/25 bg-[#12141b]'
                  : 'border-white/[0.06] bg-[#161a24]'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2">
                <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded border border-white/[0.08] bg-[#0b0d14]">
                  <img
                    src={champion.imageUrl}
                    alt={champion.name}
                    loading="lazy"
                    decoding="async"
                    className={`h-full w-full object-cover ${
                      isLocked ? 'grayscale opacity-40' : ''
                    }`}
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p
                      className={`truncate text-xs font-medium ${
                        isLocked ? 'text-[#7a8296]' : 'text-[#eef0f5]'
                      }`}
                    >
                      {champion.name}
                    </p>
                    <span className="shrink-0 rounded bg-[#0b0d14] px-1 py-0.5 font-mono text-[10px] text-[#a3a9b8]">
                      {entry.role}
                    </span>
                  </div>
                  <p className="font-mono text-[11px] text-[#7a8296] tabular-nums">
                    P {entry.picks}/{profile.gamesPlayed} · B {entry.bans}/
                    {profile.gamesPlayed}
                  </p>
                  {entry.note && (
                    <p className="truncate text-[10px] text-[#7a8296]">{entry.note}</p>
                  )}
                </div>
              </div>

              <span
                className={`shrink-0 inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[10px] font-medium tabular-nums ${
                  isLocked
                    ? 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/35'
                    : 'bg-[#4cc38a]/15 text-[#4cc38a] ring-1 ring-[#4cc38a]/30'
                }`}
              >
                {isLocked ? (
                  <>
                    <Lock className="h-3 w-3" strokeWidth={1.75} />
                    Locked in G{entry.lockedInGame}
                  </>
                ) : (
                  'Open'
                )}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
