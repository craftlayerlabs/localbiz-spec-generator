import { INDUSTRY_PRESETS } from '../data/presets';
import { IndustryPreset } from '../types/spec';

interface PresetBarProps {
  activePresetId: string | null;
  onSelectPreset: (preset: IndustryPreset) => void;
}

export function PresetBar({ activePresetId, onSelectPreset }: PresetBarProps) {
  return (
    <div
      role="region"
      aria-label="Load Industry Preset"
      className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          Load Industry Preset:
        </span>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Auto-fills services, Schema @type &amp; palette
        </span>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Industry presets">
        {INDUSTRY_PRESETS.map((preset) => {
          const isActive = activePresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              aria-pressed={isActive}
              className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-950 ${
                isActive
                  ? 'bg-indigo-600 text-white border-indigo-600 dark:bg-indigo-500 dark:border-indigo-500'
                  : 'bg-slate-50 dark:bg-slate-950/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/70 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
