import { INDUSTRY_CATEGORIES, INDUSTRY_PRESETS } from '../data/presets';
import { IndustryCategoryId, IndustryPreset } from '../types/spec';

interface PresetBarProps {
  selectedCategory: IndustryCategoryId;
  selectedBusinessTypeId: string;
  onSelectCategory: (categoryId: IndustryCategoryId) => void;
  onSelectBusinessType: (preset: IndustryPreset) => void;
}

const selectBaseClass =
  'w-full min-h-[40px] rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:border-indigo-500 cursor-pointer';

export function PresetBar({
  selectedCategory,
  selectedBusinessTypeId,
  onSelectCategory,
  onSelectBusinessType,
}: PresetBarProps) {
  const filteredBusinessTypes = INDUSTRY_PRESETS.filter(
    (preset) => preset.categoryId === selectedCategory
  );

  const activePreset =
    filteredBusinessTypes.find((p) => p.id === selectedBusinessTypeId) ??
    filteredBusinessTypes[0];

  const handleCategoryChange = (nextCategory: IndustryCategoryId) => {
    onSelectCategory(nextCategory);
  };

  const handleBusinessTypeChange = (nextId: string) => {
    const matched = INDUSTRY_PRESETS.find((p) => p.id === nextId);
    if (matched) {
      onSelectBusinessType(matched);
    }
  };

  return (
    <div
      role="region"
      aria-label="Categorized Industry Preset Selector"
      className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
          Load Industry Preset
        </span>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Auto-fills services, Schema @type &amp; brand colors
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="industry-category-select"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            1. Industry Category
          </label>
          <select
            id="industry-category-select"
            value={selectedCategory}
            onChange={(e) => handleCategoryChange(e.target.value as IndustryCategoryId)}
            className={selectBaseClass}
          >
            {INDUSTRY_CATEGORIES.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="business-type-select"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
          >
            2. Specific Business Type
          </label>
          <select
            id="business-type-select"
            value={activePreset?.id ?? ''}
            onChange={(e) => handleBusinessTypeChange(e.target.value)}
            className={selectBaseClass}
          >
            {filteredBusinessTypes.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {activePreset && (
        <div className="mt-3 pt-2.5 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span>
            Schema <code className="font-mono text-indigo-600 dark:text-indigo-400">{activePreset.schemaType}</code>
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{activePreset.services.length} default services</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1.5">
            <span>Palette</span>
            <span
              aria-hidden="true"
              className="inline-block h-2.5 w-2.5 rounded-xs border border-slate-300 dark:border-slate-700"
              style={{ backgroundColor: activePreset.primaryColor }}
            />
            <span
              aria-hidden="true"
              className="inline-block h-2.5 w-2.5 rounded-xs border border-slate-300 dark:border-slate-700"
              style={{ backgroundColor: activePreset.ctaAccentColor }}
            />
          </span>
        </div>
      )}
    </div>
  );
}
