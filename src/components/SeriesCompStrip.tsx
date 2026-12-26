'use client';

import { ChangeEvent, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  FileWarning,
  Layers,
  Upload,
  Users,
} from 'lucide-react';
import { OpponentPoolPanel } from '@/components/OpponentPoolPanel';
import { CHAMPION_BY_ID } from '@/data/champions';
import { OPPONENT_POOLS } from '@/data/opponentPools';
import { computeOpponentAttrition } from '@/lib/scoutingAttrition';
import { useDraftStore } from '@/store/useDraftStore';
import { DamageType, Side } from '@/types/draft';

interface SideMetrics {
  counts: Record<DamageType, number>;
  engageCount: number;
  pickedCount: number;
}

const DAMAGE_TYPES: readonly DamageType[] = ['AD', 'AP', 'Hybrid', 'Tank'];

const computeSideMetrics = (picks: (string | null)[]): SideMetrics => {
  const counts: Record<DamageType, number> = {
    AD: 0,
    AP: 0,
    Hybrid: 0,
    Tank: 0,
  };
  let engageCount = 0;
  let pickedCount = 0;

  for (const id of picks) {
    if (!id) continue;
    const champion = CHAMPION_BY_ID[id];
    if (!champion) continue;
    pickedCount += 1;
    counts[champion.damageType] += 1;
    if (champion.engage) engageCount += 1;
  }

  return { counts, engageCount, pickedCount };
};

export function SeriesCompStrip() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [showOpponentPool, setShowOpponentPool] = useState(false);
  const [selectedTeamId, setSelectedTeamId] = useState(OPPONENT_POOLS[0].id);
  const [opponentSide, setOpponentSide] = useState<Side>('RED');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const currentGameIndex = useDraftStore((state) => state.currentGameIndex);
  const games = useDraftStore((state) => state.games);
  const fearlessMode = useDraftStore((state) => state.fearlessMode);
  const updateGameNotes = useDraftStore((state) => state.updateGameNotes);
  const loadDemoBo5Series = useDraftStore((state) => state.loadDemoBo5Series);
  const exportSeriesJson = useDraftStore((state) => state.exportSeriesJson);
  const importSeriesJson = useDraftStore((state) => state.importSeriesJson);

  const currentGame = games[currentGameIndex];

  const blueMetrics = useMemo(
    () => computeSideMetrics(currentGame ? currentGame.bluePicks : []),
    [currentGame]
  );
  const redMetrics = useMemo(
    () => computeSideMetrics(currentGame ? currentGame.redPicks : []),
    [currentGame]
  );

  const activeProfile = useMemo(
    () => OPPONENT_POOLS.find((team) => team.id === selectedTeamId) ?? OPPONENT_POOLS[0],
    [selectedTeamId]
  );

  const opponentSummary = useMemo(
    () =>
      computeOpponentAttrition(
        activeProfile,
        { games },
        currentGameIndex,
        fearlessMode,
        opponentSide
      ),
    [activeProfile, games, currentGameIndex, fearlessMode, opponentSide]
  );

  if (!currentGame) return null;

  const notify = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    window.setTimeout(() => setFeedback(null), 3600);
  };

  const handleLoadDemo = () => {
    loadDemoBo5Series();
    notify('success', 'Loaded Demo Bo5 at Game 4 with 30 Fearless-locked champions');
  };

  const handleExport = () => {
    const json = exportSeriesJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fearless-series-g${currentGameIndex + 1}.json`;
    link.click();
    URL.revokeObjectURL(url);
    notify('success', 'Exported series JSON');
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (file.size > 100 * 1024) {
      notify('error', 'Import rejected: file exceeds 100 KB limit');
      return;
    }

    try {
      const text = await file.text();
      const result = importSeriesJson(text);
      if (result.ok) {
        notify('success', `Imported ${file.name}`);
      } else {
        notify('error', result.error ?? 'Invalid Fearless Draft series JSON');
      }
    } catch {
      notify('error', 'Failed to read JSON file');
    }
  };

  return (
    <section className="rounded-xl border border-white/[0.08] bg-[#11141c] p-3">
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-6">
          <div className="rounded-lg border border-white/[0.08] bg-[#0e1118] p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-medium text-[#eef0f5] tabular-nums">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                Blue comp ({blueMetrics.pickedCount}/5)
              </span>
              <span className="font-mono text-xs text-[#a3a9b8] tabular-nums">
                Engage {blueMetrics.engageCount}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {DAMAGE_TYPES.map((type) => {
                const count = blueMetrics.counts[type];
                return (
                  <div
                    key={type}
                    className="rounded-md border border-white/[0.06] bg-[#161a24] px-2 py-1 text-center"
                  >
                    <p className="text-[11px] text-[#7a8296]">{type}</p>
                    <p
                      className={`font-mono text-xs font-medium tabular-nums ${
                        count > 0 ? 'text-[#eef0f5]' : 'text-[#7a8296]'
                      }`}
                    >
                      {count}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-lg border border-white/[0.08] bg-[#0e1118] p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-medium text-[#eef0f5] tabular-nums">
                <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                Red comp ({redMetrics.pickedCount}/5)
              </span>
              <span className="font-mono text-xs text-[#a3a9b8] tabular-nums">
                Engage {redMetrics.engageCount}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {DAMAGE_TYPES.map((type) => {
                const count = redMetrics.counts[type];
                return (
                  <div
                    key={type}
                    className="rounded-md border border-white/[0.06] bg-[#161a24] px-2 py-1 text-center"
                  >
                    <p className="text-[11px] text-[#7a8296]">{type}</p>
                    <p
                      className={`font-mono text-xs font-medium tabular-nums ${
                        count > 0 ? 'text-[#eef0f5]' : 'text-[#7a8296]'
                      }`}
                    >
                      {count}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="coach-notes" className="text-xs font-medium text-[#a3a9b8]">
              Game {currentGameIndex + 1} tactical notes
            </label>
            <button
              type="button"
              onClick={() => setShowOpponentPool((open) => !open)}
              aria-expanded={showOpponentPool}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium transition-colors ${
                showOpponentPool
                  ? 'border-white/[0.18] bg-[#1a1e28] text-[#eef0f5]'
                  : 'border-white/[0.08] bg-[#0e1118] text-[#a3a9b8] hover:border-white/[0.16] hover:text-[#eef0f5]'
              }`}
            >
              <Users className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Opponent pool</span>
              <span className="font-mono text-[11px] text-[#7a8296] tabular-nums">
                {opponentSummary.comfortRemaining}/{opponentSummary.comfortTotal}
              </span>
              {showOpponentPool ? (
                <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.5} />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.5} />
              )}
            </button>
          </div>
          <textarea
            id="coach-notes"
            rows={2}
            maxLength={2000}
            value={currentGame.notes}
            onChange={(event) => updateGameNotes(event.target.value, currentGameIndex)}
            placeholder="Win conditions, flex angles, priority bans"
            className="w-full flex-1 resize-none rounded-lg border border-white/[0.08] bg-[#0b0d14] px-3 py-2 text-xs text-[#eef0f5] placeholder:text-[#7a8296] focus:border-white/[0.2] focus:outline-none"
          />
        </div>

        <div className="flex flex-col justify-between gap-2 lg:col-span-2">
          <button
            type="button"
            onClick={handleLoadDemo}
            className="inline-flex h-8 w-full items-center justify-center gap-2 rounded-md border border-amber-500/35 bg-amber-500/10 px-3 text-xs font-medium text-amber-200 transition-colors hover:bg-amber-500/20"
          >
            <Layers className="h-4 w-4 text-amber-300" strokeWidth={1.5} />
            Load Demo Bo5
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-white/[0.08] bg-[#1a1e28] px-2 text-xs font-medium text-[#eef0f5] transition-colors hover:border-white/[0.16] hover:bg-[#222736]"
            >
              <Download className="h-4 w-4 text-[#a3a9b8]" strokeWidth={1.5} />
              Export
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-white/[0.08] bg-[#1a1e28] px-2 text-xs font-medium text-[#eef0f5] transition-colors hover:border-white/[0.16] hover:bg-[#222736]"
            >
              <Upload className="h-4 w-4 text-[#a3a9b8]" strokeWidth={1.5} />
              Import
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>
      </div>

      {showOpponentPool && (
        <OpponentPoolPanel
          selectedTeamId={selectedTeamId}
          onSelectTeamId={setSelectedTeamId}
          opponentSide={opponentSide}
          onSelectOpponentSide={setOpponentSide}
        />
      )}

      {feedback && (
        <div
          className={`mt-3 flex items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium ${
            feedback.type === 'success'
              ? 'border-[#4cc38a]/30 bg-[#4cc38a]/10 text-[#4cc38a]'
              : 'border-[#e5484d]/30 bg-[#e5484d]/10 text-[#e5484d]'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.5} />
          ) : (
            <FileWarning className="h-4 w-4 shrink-0" strokeWidth={1.5} />
          )}
          <span>{feedback.message}</span>
        </div>
      )}
    </section>
  );
}
