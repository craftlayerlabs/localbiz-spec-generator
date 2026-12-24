import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Moon, Sun, Undo2 } from 'lucide-react';
import {
  DEFAULT_STANDARD_SECTIONS,
  INDUSTRY_PRESETS,
  INITIAL_FORM_STATE,
} from './data/presets';
import { DEFAULT_CONVERSION_ADDONS, getVisualDesignStyle } from './data/visualThemes';
import {
  IndustryCategoryId,
  IndustryPreset,
  SpecFormState,
  VisualDesignStyleId,
} from './types/spec';
import {
  generateSpecMarkdown,
  getSpecValidationWarnings,
  slugifyBusinessName,
} from './utils/markdownGenerator';
import {
  applyIndustryPreset,
  createNewProjectState,
  hasUnsavedClientData,
  updateLocationModel,
  ensureTemplateFields,
} from './utils/projectState';
import { AiImportResult } from './utils/aiFillExchange';
import { describeInvalidation, invalidateStaleVerification } from './utils/verificationRules';
import { FormBuilder, ImportBannerSummary, SectionKey } from './components/FormBuilder';
import { MOTHER_TEMPLATE_VERSION } from './data/motherTemplate';
import { exportMotherTemplateBundle } from './utils/motherTemplateExporter';
import { MarkdownPreview } from './components/MarkdownPreview';
import { MotherTemplateExportPanel } from './components/MotherTemplateExportPanel';
import { AiFillPromptModal } from './components/AiFillPromptModal';
import { ImportAiJsonModal } from './components/ImportAiJsonModal';

const STORAGE_KEY_STATE = 'localbiz-spec-generator-state-v1';
const STORAGE_KEY_OPEN = 'localbiz-spec-generator-open-v1';
const STORAGE_KEY_THEME = 'localbiz-spec-theme';
const STORAGE_KEY_CANONICAL = 'localbiz-spec-generator-canonical-v1';

const DEFAULT_OPEN_SECTIONS: Record<SectionKey, boolean> = {
  identity: true,
  compliance: false,
  design: true,
  architecture: false,
  addons: true,
  reviews: false,
  technical: false,
};

function loadInitialState(): SpecFormState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_STATE);
    if (!raw) return INITIAL_FORM_STATE;
    const parsed = JSON.parse(raw) as Partial<SpecFormState>;
    return ensureTemplateFields({
      ...INITIAL_FORM_STATE,
      ...parsed,
      publicAddressConfirmed:
        typeof parsed.publicAddressConfirmed === 'boolean'
          ? parsed.publicAddressConfirmed
          : false,
      addressLocality:
        typeof parsed.addressLocality === 'string' ? parsed.addressLocality : '',
      addressRegion:
        typeof parsed.addressRegion === 'string' ? parsed.addressRegion : '',
      postalCode:
        typeof parsed.postalCode === 'string' ? parsed.postalCode : '',
      addressCountry:
        typeof parsed.addressCountry === 'string' ? parsed.addressCountry : '',
      trustSignalsVerified:
        typeof parsed.trustSignalsVerified === 'boolean'
          ? parsed.trustSignalsVerified
          : false,
      reviewsVerified:
        typeof parsed.reviewsVerified === 'boolean' ? parsed.reviewsVerified : false,
      reviewSource:
        typeof parsed.reviewSource === 'string' ? parsed.reviewSource : '',
      reviewVerificationDate:
        typeof parsed.reviewVerificationDate === 'string'
          ? parsed.reviewVerificationDate
          : '',
      ratingValue:
        typeof parsed.ratingValue === 'string' ? parsed.ratingValue : '',
      reviewCount:
        typeof parsed.reviewCount === 'string' ? parsed.reviewCount : '',
      emergencyAvailability:
        typeof parsed.emergencyAvailability === 'string'
          ? parsed.emergencyAvailability
          : INITIAL_FORM_STATE.emergencyAvailability,
      standardSections: {
        ...DEFAULT_STANDARD_SECTIONS,
        ...(parsed.standardSections ?? {}),
      },
      conversionAddOns: {
        ...DEFAULT_CONVERSION_ADDONS,
        ...(parsed.conversionAddOns ?? {}),
      },
      services: Array.isArray(parsed.services) ? parsed.services : INITIAL_FORM_STATE.services,
      customSections: Array.isArray(parsed.customSections)
        ? parsed.customSections
        : INITIAL_FORM_STATE.customSections,
    });
  } catch {
    return INITIAL_FORM_STATE;
  }
}

function loadInitialOpenSections(): Record<SectionKey, boolean> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_OPEN);
    if (!raw) return DEFAULT_OPEN_SECTIONS;
    return { ...DEFAULT_OPEN_SECTIONS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_OPEN_SECTIONS;
  }
}

function loadInitialCanonicalUrl(): string {
  try {
    return localStorage.getItem(STORAGE_KEY_CANONICAL) ?? '';
  } catch {
    return '';
  }
}

function loadInitialTheme(): 'dark' | 'light' {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_THEME);
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

interface ToastState {
  id: number;
  message: string;
  canUndo?: boolean;
}

export default function App() {
  const [formState, setFormState] = useState<SpecFormState>(loadInitialState);
  const [openSections, setOpenSections] = useState<Record<SectionKey, boolean>>(
    loadInitialOpenSections
  );
  const [theme, setTheme] = useState<'dark' | 'light'>(loadInitialTheme);
  const [mobilePanel, setMobilePanel] = useState<'form' | 'preview'>('form');
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [isAiPromptOpen, setIsAiPromptOpen] = useState(false);
  const [isImportJsonOpen, setIsImportJsonOpen] = useState(false);
  const [importSummary, setImportSummary] = useState<ImportBannerSummary | null>(null);
  const [rightPanelTab, setRightPanelTab] = useState<'template' | 'markdown'>('template');
  const [canonicalUrl, setCanonicalUrl] = useState<string>(loadInitialCanonicalUrl);

  const undoSnapshotRef = useRef<SpecFormState | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  // Sync theme with <html> class and localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEY_THEME, theme);
    } catch {
      // ignore storage quota errors
    }
  }, [theme]);

  // Persist form state across session refreshes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_STATE, JSON.stringify(formState));
    } catch {
      // ignore storage quota errors
    }
  }, [formState]);

  // Persist canonical URL for Mother Template export
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CANONICAL, canonicalUrl);
    } catch {
      // ignore
    }
  }, [canonicalUrl]);

  // Persist open accordion sections
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_OPEN, JSON.stringify(openSections));
    } catch {
      // ignore
    }
  }, [openSections]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const showToast = useCallback((message: string, canUndo = false) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), message, canUndo });
    toastTimerRef.current = window.setTimeout(
      () => {
        setToast(null);
      },
      canUndo ? 5500 : 3400
    );
  }, []);

  // Set (idempotently) while a field change clears a stale confirmation; shown as a toast below.
  const pendingInvalidationNoticeRef = useRef<string>('');

  const handleFieldChange = useCallback(
    <K extends keyof SpecFormState>(field: K, value: SpecFormState[K]) => {
      setFormState((prev) => {
        if (field === 'locationModel') {
          return updateLocationModel(prev, value as SpecFormState['locationModel']);
        }
        // Central rule: editing data that a confirmation depends on clears that confirmation.
        const { state, invalidated } = invalidateStaleVerification(prev, {
          ...prev,
          [field]: value,
        });
        if (invalidated.length > 0) {
          pendingInvalidationNoticeRef.current = describeInvalidation(invalidated);
        }
        return state;
      });
    },
    []
  );

  useEffect(() => {
    if (pendingInvalidationNoticeRef.current) {
      const notice = pendingInvalidationNoticeRef.current;
      pendingInvalidationNoticeRef.current = '';
      showToast(notice);
    }
  }, [formState, showToast]);

  // Operation A: Change Industry Preset (preserves client identity, clears previous-industry trust & review data)
  const handleSelectBusinessType = useCallback(
    (preset: IndustryPreset) => {
      undoSnapshotRef.current = formState;
      const { nextState, notices } = applyIndustryPreset(formState, preset);
      setFormState(nextState);
      const suffix = notices.length > 0 ? ` — ${notices[0]}` : '';
      showToast(`Switched industry to ${preset.label}${suffix}`, true);
    },
    [formState, showToast]
  );

  const handleSelectCategory = useCallback(
    (categoryId: IndustryCategoryId) => {
      const firstPreset = INDUSTRY_PRESETS.find((p) => p.categoryId === categoryId);
      if (firstPreset) {
        handleSelectBusinessType(firstPreset);
      }
    },
    [handleSelectBusinessType]
  );

  // Operation B: Create New Project (clean DEMO defaults, clears all client-specific data)
  const handleCreateNewProject = useCallback(() => {
    undoSnapshotRef.current = formState;
    const freshState = createNewProjectState(
      formState.industryCategory,
      formState.businessTypeId
    );
    setFormState(freshState);
    setCanonicalUrl('');
    setImportSummary(null);
    showToast('Started new DEMO project (previous client data cleared)', true);
  }, [formState, showToast]);

  const handleApplyAiImport = useCallback(
    (result: AiImportResult) => {
      if (!result.ok || !result.nextState) return;
      undoSnapshotRef.current = formState;
      setFormState(result.nextState);
      setImportSummary({
        importedFieldsCount: result.importedFieldsCount,
        warnings: result.warnings,
      });
      const warnSuffix =
        result.warnings.length > 0
          ? ` (${result.warnings.length} warning${result.warnings.length === 1 ? '' : 's'} to review)`
          : ' — review verification items';
      showToast(
        `Imported ${result.importedFieldsCount} field${result.importedFieldsCount === 1 ? '' : 's'}${warnSuffix}`,
        true
      );
    },
    [formState, showToast]
  );

  const handleApplyVisualThemePalette = useCallback(
    (styleId: VisualDesignStyleId) => {
      const style = getVisualDesignStyle(styleId);
      setFormState((prev) => ({
        ...prev,
        primaryColor: style.suggestedPalette.primaryColor,
        secondarySurfaceColor: style.suggestedPalette.secondarySurfaceColor,
        ctaAccentColor: style.suggestedPalette.ctaAccentColor,
        backgroundColor: style.suggestedPalette.backgroundColor,
        headingFont: style.suggestedPalette.headingFont,
        bodyFont: style.suggestedPalette.bodyFont,
      }));
      showToast(`Applied ${style.label} palette & fonts`);
    },
    [showToast]
  );

  const handleToggleSection = useCallback((key: SectionKey) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleExpandAll = useCallback(() => {
    setOpenSections({
      identity: true,
      compliance: true,
      design: true,
      architecture: true,
      addons: true,
      reviews: true,
      technical: true,
    });
  }, []);

  const handleCollapseAll = useCallback(() => {
    setOpenSections({
      identity: false,
      compliance: false,
      design: false,
      architecture: false,
      addons: false,
      reviews: false,
      technical: false,
    });
  }, []);

  const markdown = useMemo(() => generateSpecMarkdown(formState), [formState]);
  const motherTemplateExport = useMemo(
    () => exportMotherTemplateBundle(formState, { canonicalUrl }),
    [formState, canonicalUrl]
  );
  const validationWarnings = useMemo(() => getSpecValidationWarnings(formState), [formState]);
  const hasUnsavedData = useMemo(() => hasUnsavedClientData(formState), [formState]);
  const fileName = useMemo(
    () => `${slugifyBusinessName(formState.businessName)}-spec.md`,
    [formState.businessName]
  );

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      showToast('Copied!');
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = markdown;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        setCopied(true);
        showToast('Copied!');
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
      } catch {
        showToast('Unable to copy automatically — please select and copy the preview.');
      }
    }
  }, [markdown, showToast]);

  const handleDownload = useCallback(() => {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${fileName}`);
  }, [markdown, fileName, showToast]);

  const handleReset = useCallback(() => {
    undoSnapshotRef.current = formState;
    setFormState(createNewProjectState());
    setCanonicalUrl('');
    setImportSummary(null);
    showToast('Form reset to clean DEMO defaults', true);
  }, [formState, showToast]);

  const handleUndo = useCallback(() => {
    if (undoSnapshotRef.current) {
      setFormState(undoSnapshotRef.current);
      undoSnapshotRef.current = null;
      setToast(null);
    }
  }, []);

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Skip Navigation Link for Screen Readers & Keyboard Users */}
      <a
        href="#workspace-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:outline-none focus:ring-2 focus:ring-indigo-300"
      >
        Skip to specification workspace
      </a>

      {/* Top Application Header */}
      <header className="shrink-0 h-14 w-full max-w-full flex items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="min-w-0 flex-1 flex items-center gap-3">
          <h1 className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white truncate">
            LocalBiz Spec.md Generator
          </h1>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Mobile Panel Switcher */}
          <div
            role="tablist"
            aria-label="Workspace view switcher"
            className="flex lg:hidden items-center gap-1 p-1 rounded-md bg-slate-100 dark:bg-slate-800"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mobilePanel === 'form'}
              onClick={() => setMobilePanel('form')}
              className={`px-2.5 sm:px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                mobilePanel === 'form'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Builder
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobilePanel === 'preview'}
              onClick={() => setMobilePanel('preview')}
              className={`px-2.5 sm:px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                mobilePanel === 'preview'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Preview
            </button>
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex items-center justify-center h-9 w-9 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            {theme === 'dark' ? (
              <Sun aria-hidden="true" className="w-4 h-4" />
            ) : (
              <Moon aria-hidden="true" className="w-4 h-4" />
            )}
          </button>
        </div>
      </header>

      {/* Split-Screen Workspace */}
      <main id="workspace-main" className="flex-1 min-h-0 w-full max-w-full grid grid-cols-1 lg:grid-cols-12">
        {/* Left Panel: Interactive Form Builder */}
        <div
          aria-label="Interactive Specification Form Builder"
          className={`min-w-0 lg:col-span-6 xl:col-span-6 lg:border-r border-slate-200 dark:border-slate-800 lg:overflow-y-auto ${
            mobilePanel === 'form' ? 'block' : 'hidden lg:block'
          }`}
        >
          <FormBuilder
            state={formState}
            openSections={openSections}
            hasUnsavedData={hasUnsavedData}
            importSummary={importSummary}
            onDismissImportSummary={() => setImportSummary(null)}
            onToggleSection={handleToggleSection}
            onExpandAll={handleExpandAll}
            onCollapseAll={handleCollapseAll}
            onChange={handleFieldChange}
            onSelectCategory={handleSelectCategory}
            onSelectBusinessType={handleSelectBusinessType}
            onCreateNewProject={handleCreateNewProject}
            onOpenAiFillPrompt={() => setIsAiPromptOpen(true)}
            onOpenImportJson={() => setIsImportJsonOpen(true)}
            onApplyVisualThemePalette={handleApplyVisualThemePalette}
          />
        </div>

        {/* Right Panel: Mother Template v1.4.0 JSON Export & Legacy spec.md Preview */}
        <div
          aria-label="Live Output Preview"
          className={`min-w-0 w-full max-w-full lg:col-span-6 xl:col-span-6 min-h-[70vh] lg:min-h-0 lg:overflow-hidden ${
            mobilePanel === 'preview' ? 'flex flex-col' : 'hidden lg:flex lg:flex-col'
          }`}
        >
          <div
            role="tablist"
            aria-label="Output format switcher"
            className="shrink-0 flex items-center justify-between gap-2 px-3 sm:px-5 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900"
          >
            <div className="flex items-center gap-1 p-1 rounded-md bg-slate-200/70 dark:bg-slate-800">
              <button
                type="button"
                role="tab"
                aria-selected={rightPanelTab === 'template'}
                onClick={() => setRightPanelTab('template')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded transition-colors cursor-pointer ${
                  rightPanelTab === 'template'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>Mother Template v{MOTHER_TEMPLATE_VERSION}</span>
                <span
                  className={`inline-flex items-center px-1.5 py-0.2 rounded-full text-[10px] font-semibold ${
                    motherTemplateExport.ok
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                      : 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300'
                  }`}
                >
                  {motherTemplateExport.ok ? 'OK' : motherTemplateExport.errors.length}
                </span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={rightPanelTab === 'markdown'}
                onClick={() => setRightPanelTab('markdown')}
                className={`px-3 py-1 text-xs font-semibold rounded transition-colors cursor-pointer ${
                  rightPanelTab === 'markdown'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Legacy spec.md
              </button>
            </div>
          </div>

          <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
            {rightPanelTab === 'template' ? (
              <MotherTemplateExportPanel
                result={motherTemplateExport}
                canonicalUrl={canonicalUrl}
                onCanonicalUrlChange={setCanonicalUrl}
                onNotify={(msg) => showToast(msg)}
              />
            ) : (
              <MarkdownPreview
                markdown={markdown}
                fileName={fileName}
                validationWarnings={validationWarnings}
                onCopy={handleCopy}
                onDownload={handleDownload}
                onReset={handleReset}
                copied={copied}
              />
            )}
          </div>
        </div>
      </main>

      {/* AI Auto-Fill Prompt & Structured JSON Importer Modals */}
      <AiFillPromptModal
        isOpen={isAiPromptOpen}
        state={formState}
        onClose={() => setIsAiPromptOpen(false)}
      />

      <ImportAiJsonModal
        isOpen={isImportJsonOpen}
        state={formState}
        hasUnsavedData={hasUnsavedData}
        onApplyImport={handleApplyAiImport}
        onClose={() => setIsImportJsonOpen(false)}
      />

      {/* Accessible Live Toast Notification */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="fixed bottom-5 right-5 z-50 pointer-events-none"
      >
        {toast && (
          <div className="pointer-events-auto flex items-center gap-3 rounded-lg border border-slate-700 bg-slate-900 text-slate-100 px-4 py-2.5 shadow-lg text-xs font-medium max-w-md">
            <Check aria-hidden="true" className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toast.message}</span>
            {toast.canUndo && (
              <button
                type="button"
                onClick={handleUndo}
                className="inline-flex items-center gap-1 ml-1 pl-2.5 border-l border-slate-700 text-indigo-400 hover:text-indigo-300 font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:underline"
              >
                <Undo2 aria-hidden="true" className="w-3.5 h-3.5" />
                <span>Undo</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
