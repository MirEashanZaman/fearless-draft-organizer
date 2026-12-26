'use client';

import { ChangeEvent, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileWarning,
  Flame,
  Sparkles,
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
  AD: 'border-orange-500/35 bg-orange-500/15 text-orange-300',
  AP: 'border-sky-500/35 bg-sky-500/15 text-sky-300',
  Hybrid: 'border-amber-500/35 bg-amber-500/15 text-amber-300',
  Tank: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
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
    window.setTimeout(() => setFeedback(null), 3200);
  };

  const handleLoadDemo = () => {
    loadDemoBo5Series();
    notify('success', 'Loaded Demo Bo5 at Game 4 (30 Fearless-locked champions).');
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
    notify('success', 'Exported series JSON.');
  };

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const ok = importSeriesJson(text);
      if (ok) {
        notify('success', `Imported ${file.name}.`);
      } else {
        notify('error', 'Invalid Fearless Draft series JSON.');
      }
    } catch {
      notify('error', 'Failed to read JSON file.');
    }
  };

  return (
    <section className="rounded-xl border border-slate-800/90 bg-[#0c1018] p-4 shadow-2xl">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-6">
          <div className="rounded-lg border border-blue-500/25 bg-[#090e18] p-3">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-bold tracking-wider text-blue-300">
                BLUE COMP ({blueMetrics.pickedCount}/5)
              </span>
              <span className="inline-flex items-center gap-1 rounded bg-blue-500/15 px-2 py-0.5 text-[11px] font-semibold text-blue-200 ring-1 ring-blue-500/30">
                <Flame className="h-3 w-3" />
                Engage: {blueMetrics.engageCount}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {DAMAGE_TYPES.map((type) => (
                <div
                  key={type}
                  className={`rounded border px-2 py-1.5 text-center ${DAMAGE_STYLES[type]}`}
                >
                  <p className="text-[10px] font-semibold opacity-80">{type}</p>
                  <p className="text-sm font-bold leading-tight">
                    {blueMetrics.counts[type]}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-red-500/25 bg-[#140b0e] p-3">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-bold tracking-wider text-red-300">
                RED COMP ({redMetrics.pickedCount}/5)
              </span>
              <span className="inline-flex items-center gap-1 rounded bg-red-500/15 px-2 py-0.5 text-[11px] font-semibold text-red-200 ring-1 ring-red-500/30">
                <Flame className="h-3 w-3" />
                Engage: {redMetrics.engageCount}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {DAMAGE_TYPES.map((type) => (
                <div
                  key={type}
                  className={`rounded border px-2 py-1.5 text-center ${DAMAGE_STYLES[type]}`}
                >
                  <p className="text-[10px] font-semibold opacity-80">{type}</p>
                  <p className="text-sm font-bold leading-tight">
                    {redMetrics.counts[type]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 lg:col-span-4">
          <label
            htmlFor="coach-notes"
            className="text-xs font-semibold tracking-wider text-slate-400"
          >
            GAME {currentGameIndex + 1} TACTICAL NOTES
          </label>
          <textarea
            id="coach-notes"
            rows={3}
            value={currentGame.notes}
            onChange={(event) => updateGameNotes(event.target.value, currentGameIndex)}
            placeholder="Win conditions, flex angles, priority bans for next game..."
            className="w-full flex-1 resize-none rounded-lg border border-slate-800 bg-[#07090e] p-2.5 text-xs text-slate-200 placeholder:text-slate-600 focus:border-slate-600 focus:outline-none"
          />
        </div>

        <div className="flex flex-col justify-between gap-2 lg:col-span-2">
          <button
            type="button"
            onClick={handleLoadDemo}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-amber-500/45 bg-amber-500/15 px-3 py-2 text-xs font-bold text-amber-200 transition hover:bg-amber-500/25"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Load Demo Bo5
          </button>

          <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-700/90 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-700/90 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
            >
              <Upload className="h-3.5 w-3.5" />
              Import JSON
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
          className={`mt-3 flex items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium ${
            feedback.type === 'success'
              ? 'border-emerald-500/35 bg-emerald-950/40 text-emerald-200'
              : 'border-red-500/35 bg-red-950/40 text-red-200'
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
