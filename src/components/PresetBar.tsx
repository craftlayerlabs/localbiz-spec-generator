import { useState } from 'react';
import { AlertTriangle, FileJson, FilePlus2, Sparkles } from 'lucide-react';
import { MOTHER_TEMPLATE_VERSION } from '../data/motherTemplate';
import { INDUSTRY_CATEGORIES, INDUSTRY_PRESETS } from '../data/presets';
import { IndustryCategoryId, IndustryPreset } from '../types/spec';

interface PresetBarProps {
  selectedCategory: IndustryCategoryId;
  selectedBusinessTypeId: string;
  hasUnsavedData: boolean;
  onSelectCategory: (categoryId: IndustryCategoryId) => void;
  onSelectBusinessType: (preset: IndustryPreset) => void;
  onCreateNewProject: () => void;
  onOpenAiFillPrompt: () => void;
  onOpenImportJson: () => void;
}

const selectBaseClass =
  'w-full min-h-[40px] rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:border-indigo-500 cursor-pointer';

export function PresetBar({
  selectedCategory,
  selectedBusinessTypeId,
  hasUnsavedData,
  onSelectCategory,
  onSelectBusinessType,
  onCreateNewProject,
  onOpenAiFillPrompt,
  onOpenImportJson,
}: PresetBarProps) {
  const [confirmNewProject, setConfirmNewProject] = useState(false);

  const filteredBusinessTypes = INDUSTRY_PRESETS.filter(
    (preset) => preset.categoryId === selectedCategory
  );

  const activePreset =
    filteredBusinessTypes.find((p) => p.id === selectedBusinessTypeId) ??
    filteredBusinessTypes[0];

  const handleCategoryChange = (nextCategory: IndustryCategoryId) => {
    setConfirmNewProject(false);
    onSelectCategory(nextCategory);
  };

  const handleBusinessTypeChange = (nextId: string) => {
    setConfirmNewProject(false);
    const matched = INDUSTRY_PRESETS.find((p) => p.id === nextId);
    if (matched) {
      onSelectBusinessType(matched);
    }
  };

  const handleNewProjectRequest = () => {
    if (!hasUnsavedData) {
      setConfirmNewProject(false);
      onCreateNewProject();
      return;
    }
    setConfirmNewProject(true);
  };

  const handleConfirmNewProject = () => {
    setConfirmNewProject(false);
    onCreateNewProject();
  };

  const handleCancelNewProject = () => {
    setConfirmNewProject(false);
  };

  return (
    <div
      role="region"
      aria-label="Categorized Industry Preset Selector"
      className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3">
        <div className="min-w-0">
          <span className="block text-xs font-semibold text-slate-800 dark:text-slate-100">
            Change Industry Preset
          </span>
          <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Preserves client identity; updates industry services, Schema @type &amp; palette
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenAiFillPrompt}
            aria-label="Generate AI Auto-Fill Prompt and Blank Template"
            className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1.5 text-xs font-medium rounded-md border border-indigo-500/40 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <Sparkles aria-hidden="true" className="w-3.5 h-3.5" />
            <span>AI Fill Prompt</span>
          </button>

          <button
            type="button"
            onClick={onOpenImportJson}
            aria-label="Import AI-generated JSON to auto-fill form"
            className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-indigo-500/70 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <FileJson aria-hidden="true" className="w-3.5 h-3.5" />
            <span>Import JSON</span>
          </button>

          <button
            type="button"
            onClick={handleNewProjectRequest}
            aria-label="Create New Project with clean DEMO defaults"
            className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-indigo-500/70 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <FilePlus2 aria-hidden="true" className="w-3.5 h-3.5" />
            <span>New Project</span>
          </button>
        </div>
      </div>

      {/* Explicit Unsaved Client Data Warning before resetting via New Project */}
      {confirmNewProject && (
        <div
          role="alert"
          className="mb-3 rounded-md border border-amber-400/70 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-950/40 p-3 text-xs text-amber-950 dark:text-amber-100 space-y-2.5"
        >
          <div className="flex items-start gap-2">
            <AlertTriangle
              aria-hidden="true"
              className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400"
            />
            <p className="leading-relaxed">
              <strong>Unsaved client data will be cleared.</strong> Copy or download{' '}
              <code className="font-mono">spec.md</code> first if you want to keep this project.
              Starting a New Project clears all client fields and resets every verification flag.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 pl-6">
            <button
              type="button"
              onClick={handleConfirmNewProject}
              className="inline-flex items-center min-h-[32px] px-3 py-1 text-xs font-semibold rounded-md bg-amber-600 hover:bg-amber-500 text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              Confirm New Project
            </button>
            <button
              type="button"
              onClick={handleCancelNewProject}
              className="inline-flex items-center min-h-[32px] px-3 py-1 text-xs font-medium rounded-md border border-amber-400/70 dark:border-amber-600/60 bg-white dark:bg-slate-900 text-amber-900 dark:text-amber-200 hover:bg-amber-100/70 dark:hover:bg-slate-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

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
                {preset.motherTemplateStatus === 'coming-soon'
                  ? `${preset.label} (Coming Soon)`
                  : preset.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {activePreset && (
        <div className="mt-3 pt-2.5 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
              activePreset.motherTemplateStatus === 'active'
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'
                : 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
            }`}
          >
            {activePreset.motherTemplateStatus === 'active'
              ? `Mother Template v${MOTHER_TEMPLATE_VERSION} Ready`
              : 'Coming Soon (Demo Only)'}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Schema{' '}
            <code className="font-mono text-indigo-600 dark:text-indigo-400">
              {activePreset.schemaType}
            </code>
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            {activePreset.services.length} default services
          </span>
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
