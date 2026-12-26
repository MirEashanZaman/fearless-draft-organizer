'use client';

import { ChangeEvent, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileWarning,
  Flame,
  Layers,
  Upload,
} from 'lucide-react';
import { CHAMPION_BY_ID } from '@/data/champions';
import { useDraftStore } from '@/store/useDraftStore';
import { DamageType } from '@/types/draft';

interface SideMetrics {
  counts: Record<DamageType, number>;
  engageCount: number;
  pickedCount: number;
}

const DAMAGE_TYPES: readonly DamageType[] = ['AD', 'AP', 'Hybrid', 'Tank'];

const DAMAGE_STYLES: Record<DamageType, string> = {
  AD: 'border-orange-500/30 bg-orange-500/10 text-orange-300',
  AP: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
  Hybrid: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  Tank: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
};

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
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const currentGameIndex = useDraftStore((state) => state.currentGameIndex);
  const games = useDraftStore((state) => state.games);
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
    <section className="rounded-xl border border-zinc-800/90 bg-[#10131a] p-3">
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-6">
          <div className="rounded-lg border border-blue-500/20 bg-[#0c1018] p-2.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium text-blue-200 tabular-nums">
                Blue comp ({blueMetrics.pickedCount}/5)
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-xs text-zinc-300 tabular-nums">
                <Flame className="h-3.5 w-3.5 text-blue-400" />
                Engage {blueMetrics.engageCount}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {DAMAGE_TYPES.map((type) => (
                <div
                  key={type}
                  className={`rounded border px-1.5 py-1 text-center ${DAMAGE_STYLES[type]}`}
                >
                  <p className="text-[10px] opacity-80">{type}</p>
                  <p className="font-mono text-xs font-semibold tabular-nums">
                    {blueMetrics.counts[type]}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-red-500/20 bg-[#140d10] p-2.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium text-red-200 tabular-nums">
                Red comp ({redMetrics.pickedCount}/5)
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-xs text-zinc-300 tabular-nums">
                <Flame className="h-3.5 w-3.5 text-red-400" />
                Engage {redMetrics.engageCount}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {DAMAGE_TYPES.map((type) => (
                <div
                  key={type}
                  className={`rounded border px-1.5 py-1 text-center ${DAMAGE_STYLES[type]}`}
                >
                  <p className="text-[10px] opacity-80">{type}</p>
                  <p className="font-mono text-xs font-semibold tabular-nums">
                    {redMetrics.counts[type]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1.5 lg:col-span-4">
          <label htmlFor="coach-notes" className="text-xs font-medium text-zinc-400">
            Game {currentGameIndex + 1} tactical notes
          </label>
          <textarea
            id="coach-notes"
            rows={2}
            maxLength={2000}
            value={currentGame.notes}
            onChange={(event) => updateGameNotes(event.target.value, currentGameIndex)}
            placeholder="Win conditions, flex angles, next-game priority bans"
            className="w-full flex-1 resize-none rounded-lg border border-zinc-800 bg-[#090b0f] px-2.5 py-1.5 text-xs text-zinc-200 placeholder:text-zinc-600 focus:border-zinc-600 focus:outline-none"
          />
        </div>

        <div className="flex flex-col justify-between gap-1.5 lg:col-span-2">
          <button
            type="button"
            onClick={handleLoadDemo}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/25"
          >
            <Layers className="h-3.5 w-3.5" />
            Load Demo Bo5
          </button>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center justify-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-800"
            >
              <Download className="h-3.5 w-3.5" />
              Export
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-1 rounded-md border border-zinc-800 bg-zinc-900 px-2 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-800"
            >
              <Upload className="h-3.5 w-3.5" />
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

      {feedback && (
        <div
          className={`mt-2.5 flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs font-medium ${
            feedback.type === 'success'
              ? 'border-emerald-500/30 bg-emerald-950/35 text-emerald-200'
              : 'border-red-500/30 bg-red-950/35 text-red-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <FileWarning className="h-3.5 w-3.5 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}
    </section>
  );
}
