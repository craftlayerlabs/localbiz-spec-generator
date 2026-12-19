import { CheckCircle2, Palette, Plus, ShieldAlert, Trash2, X } from 'lucide-react';
import {
  ConversionAddOnsState,
  CustomSectionItem,
  FormProvider,
  IndustryCategoryId,
  IndustryPreset,
  Jurisdiction,
  LocationModel,
  PageArchitecture,
  ProjectMode,
  ReviewMethod,
  ServiceItem,
  SpecFormState,
  StandardSectionsState,
  VisualDesignStyleId,
} from '../types/spec';
import {
  CONVERSION_ADDONS,
  getTemplateThemeId,
  getVisualDesignStyle,
  VISUAL_DESIGN_STYLES,
} from '../data/visualThemes';
import { getJurisdictionCompliance } from '../utils/markdownGenerator';
import {
  validateAndNormalizePhone,
  validateEmail,
  validateReviewData,
} from '../utils/validators';
import { AccordionSection } from './AccordionSection';
import { PresetBar } from './PresetBar';

export type SectionKey =
  | 'identity'
  | 'compliance'
  | 'design'
  | 'architecture'
  | 'addons'
  | 'reviews'
  | 'technical';

export interface ImportBannerSummary {
  importedFieldsCount: number;
  warnings: string[];
}

interface FormBuilderProps {
  state: SpecFormState;
  openSections: Record<SectionKey, boolean>;
  hasUnsavedData: boolean;
  importSummary: ImportBannerSummary | null;
  onDismissImportSummary: () => void;
  onToggleSection: (key: SectionKey) => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  onChange: <K extends keyof SpecFormState>(field: K, value: SpecFormState[K]) => void;
  onSelectCategory: (categoryId: IndustryCategoryId) => void;
  onSelectBusinessType: (preset: IndustryPreset) => void;
  onCreateNewProject: () => void;
  onOpenAiFillPrompt: () => void;
  onOpenImportJson: () => void;
  onApplyVisualThemePalette: (styleId: VisualDesignStyleId) => void;
}

const inputBaseClass =
  'w-full min-h-[40px] rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:border-indigo-500';

const labelBaseClass =
  'block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5';

const STANDARD_SECTION_OPTIONS: {
  key: keyof StandardSectionsState;
  label: string;
  helper: string;
}[] = [
  {
    key: 'utilityBarHeader',
    label: 'Utility Bar & Sticky Header',
    helper: 'Hours strip, clean single-row nav, and primary call CTA',
  },
  {
    key: 'cleanHero',
    label: 'Clean Hero without heavy form',
    helper: 'Benefit-led headline, primary call & quote buttons, clean visual',
  },
  {
    key: 'coreServicesGrid',
    label: 'Core Services Grid',
    helper: 'Structured cards rendering every service listed below',
  },
  {
    key: 'whyChooseUsTrustBar',
    label: 'Why Choose Us & Trust Bar',
    helper: 'Verified licenses, warranties, and local differentiators',
  },
  {
    key: 'midPageQuickRequestForm',
    label: 'Mid-Page Quick Request Form',
    helper: 'Low-friction 3–4 field lead capture form',
  },
  {
    key: 'customerReviewsShowcase',
    label: 'Customer Reviews Showcase',
    helper: 'Configured via Section 6 Reputation Integration',
  },
  {
    key: 'recentWorkGallery',
    label: 'Recent Work Gallery',
    helper: 'Local project showcase / before-and-after photography',
  },
  {
    key: 'ourTeamShowcase',
    label: 'Our Team Showcase',
    helper: 'Owner and technician portraits with credentials',
  },
  {
    key: 'interactiveFaq',
    label: 'Interactive FAQ',
    helper: 'Keyboard-accessible accordion answering common buyer objections',
  },
  {
    key: 'locationServiceAreasFooter',
    label: 'Location / Service Areas & Footer',
    helper: 'Coverage towns, opening hours, NAP, and legal compliance links',
  },
];

function getCounterStatus(length: number, min: number, max: number): {
  label: string;
  colorClass: string;
} {
  if (length === 0) {
    return { label: 'Empty', colorClass: 'text-slate-500 dark:text-slate-400' };
  }
  if (length < min) {
    return { label: 'Short', colorClass: 'text-amber-600 dark:text-amber-400' };
  }
  if (length <= max) {
    return { label: 'Optimal', colorClass: 'text-emerald-600 dark:text-emerald-400' };
  }
  return { label: 'Too long', colorClass: 'text-red-600 dark:text-red-400' };
}

function isValidHex(hex: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(hex.trim());
}

interface ColorTokenInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (val: string) => void;
}

function ColorTokenInput({ id, label, value, onChange }: ColorTokenInputProps) {
  const pickerValue = isValidHex(value) ? value : '#000000';
  return (
    <div>
      <label htmlFor={`${id}-hex`} className={labelBaseClass}>
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={`${id}-picker`}
          type="color"
          aria-label={`${label} color swatch`}
          value={pickerValue}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="h-10 w-11 shrink-0 cursor-pointer rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        />
        <input
          id={`${id}-hex`}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="#0F3D5E"
          maxLength={7}
          className={`${inputBaseClass} font-mono uppercase`}
        />
      </div>
    </div>
  );
}

const COMMON_IANA_TIMEZONES = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Phoenix',
  'America/Los_Angeles',
  'America/Anchorage',
  'America/Toronto',
  'America/Vancouver',
  'Europe/London',
  'Europe/Dublin',
  'Europe/Berlin',
  'Europe/Paris',
  'Europe/Amsterdam',
  'Europe/Zurich',
  'Europe/Madrid',
  'Europe/Rome',
] as const;

export function FormBuilder({
  state,
  openSections,
  hasUnsavedData,
  importSummary,
  onDismissImportSummary,
  onToggleSection,
  onExpandAll,
  onCollapseAll,
  onChange,
  onSelectCategory,
  onSelectBusinessType,
  onCreateNewProject,
  onOpenAiFillPrompt,
  onOpenImportJson,
  onApplyVisualThemePalette,
}: FormBuilderProps) {
  const isSAB = state.locationModel === 'sab';
  const compliance = getJurisdictionCompliance(state.jurisdiction);
  const selectedVisualStyle = getVisualDesignStyle(state.visualDesignStyle);
  const phoneValidation = validateAndNormalizePhone(
    state.phone,
    state.jurisdiction,
    state.languageLocale
  );
  const emailValidation = validateEmail(state.email);
  const reviewValidation = validateReviewData(state);

  const checkedStandardCount = STANDARD_SECTION_OPTIONS.filter(
    (opt) => state.standardSections[opt.key]
  ).length;

  const activeAddOnsCount = CONVERSION_ADDONS.filter(
    (addon) => state.conversionAddOns[addon.key]
  ).length;

  const titleStatus = getCounterStatus(state.pageTitle.length, 30, 60);
  const metaStatus = getCounterStatus(state.metaDescription.length, 120, 160);

  const toggleStandardSection = (key: keyof StandardSectionsState) => {
    const nextVal = !state.standardSections[key];
    onChange('standardSections', {
      ...state.standardSections,
      [key]: nextVal,
      ...(key === 'coreServicesGrid' && !nextVal ? { serviceDetailPages: false } : {}),
    });
  };

  const toggleConversionAddOn = (key: keyof ConversionAddOnsState) => {
    onChange('conversionAddOns', {
      ...state.conversionAddOns,
      [key]: !state.conversionAddOns[key],
    });
  };

  const handleAddService = () => {
    const newService: ServiceItem = {
      id: `svc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: '',
      description: '',
    };
    onChange('services', [...state.services, newService]);
  };

  const handleUpdateService = (id: string, field: 'title' | 'description', value: string) => {
    onChange(
      'services',
      state.services.map((svc) => (svc.id === id ? { ...svc, [field]: value } : svc))
    );
  };

  const handleRemoveService = (id: string) => {
    onChange(
      'services',
      state.services.filter((svc) => svc.id !== id)
    );
  };

  const handleAddCustomSection = () => {
    const newMod: CustomSectionItem = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: '',
      description: '',
    };
    onChange('customSections', [...state.customSections, newMod]);
  };

  const handleUpdateCustomSection = (
    id: string,
    field: 'title' | 'description',
    value: string
  ) => {
    onChange(
      'customSections',
      state.customSections.map((mod) => (mod.id === id ? { ...mod, [field]: value } : mod))
    );
  };

  const handleRemoveCustomSection = (id: string) => {
    onChange(
      'customSections',
      state.customSections.filter((mod) => mod.id !== id)
    );
  };

  return (
    <div className="p-4 sm:p-5 space-y-4">
      {/* Two-Step Categorized Industry Selector */}
      <PresetBar
        selectedCategory={state.industryCategory}
        selectedBusinessTypeId={state.businessTypeId}
        hasUnsavedData={hasUnsavedData}
        onSelectCategory={onSelectCategory}
        onSelectBusinessType={onSelectBusinessType}
        onCreateNewProject={onCreateNewProject}
        onOpenAiFillPrompt={onOpenAiFillPrompt}
        onOpenImportJson={onOpenImportJson}
      />

      {/* Post-Import Summary & Warnings Banner */}
      {importSummary && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-lg border border-emerald-400/60 dark:border-emerald-500/35 bg-emerald-50/80 dark:bg-emerald-950/30 p-3.5 text-xs text-emerald-950 dark:text-emerald-100 space-y-2"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2 min-w-0">
              <CheckCircle2
                aria-hidden="true"
                className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400"
              />
              <div className="min-w-0">
                <p className="font-semibold">
                  Imported {importSummary.importedFieldsCount}{' '}
                  {importSummary.importedFieldsCount === 1 ? 'field' : 'fields'} from AI JSON.
                </p>
                <p className="text-[11px] text-emerald-800 dark:text-emerald-200/90 mt-0.5">
                  Review imported values before exporting. Public address disclosure, credentials,
                  and review ratings remain unverified until you confirm them manually.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onDismissImportSummary}
              aria-label="Dismiss import summary"
              className="inline-flex items-center justify-center h-6 w-6 rounded text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200/50 dark:hover:bg-emerald-900/50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <X aria-hidden="true" className="w-3.5 h-3.5" />
            </button>
          </div>
          {importSummary.warnings.length > 0 && (
            <div className="rounded-md border border-amber-300/70 dark:border-amber-500/30 bg-amber-50/90 dark:bg-amber-950/40 px-3 py-2 text-amber-900 dark:text-amber-200 space-y-1">
              <p className="font-semibold text-[11px]">
                Review Warnings ({importSummary.warnings.length})
              </p>
              <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-amber-800 dark:text-amber-200/90">
                {importSummary.warnings.map((w, idx) => (
                  <li key={idx}>{w}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Section Controls */}
      <div className="flex items-center justify-between px-1">
        <span className="text-xs text-slate-500 dark:text-slate-400">
          7 specification sections · Auto-saved locally
        </span>
        <div className="flex items-center gap-3 text-xs">
          <button
            type="button"
            onClick={onExpandAll}
            className="text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
          >
            Expand all
          </button>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            /
          </span>
          <button
            type="button"
            onClick={onCollapseAll}
            className="text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline"
          >
            Collapse all
          </button>
        </div>
      </div>

      {/* 01. Project Mode & Operating Location Model */}
      <AccordionSection
        id="identity"
        stepNumber="01"
        title="Project Mode & Operating Location Model"
        summary={`${state.projectMode === 'demo' ? 'DEMO Prototype' : 'LIVE Production'} · ${
          state.locationModel === 'sab'
            ? 'SAB (Address Hidden)'
            : state.locationModel === 'storefront'
              ? 'Storefront'
              : 'Hybrid'
        } · ${state.businessName || 'Untitled'}`}
        isOpen={openSections.identity}
        onToggle={() => onToggleSection('identity')}
      >
        {/* Project Mode Radio Group */}
        <fieldset>
          <legend className={labelBaseClass}>Project Mode</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="radiogroup">
            {(
              [
                {
                  value: 'demo' as ProjectMode,
                  title: 'DEMO / Pitch Prototype',
                  desc: 'Rapid visual pitch with clear placeholder markers',
                },
                {
                  value: 'live' as ProjectMode,
                  title: 'LIVE Production Client',
                  desc: 'Strict zero-placeholder build ready for launch',
                },
              ] as const
            ).map((opt) => {
              const selected = state.projectMode === opt.value;
              return (
                <label
                  key={opt.value}
                  className={`flex items-start gap-3 rounded-md border p-3 cursor-pointer transition-colors ${
                    selected
                      ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-500/10'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="projectMode"
                    value={opt.value}
                    checked={selected}
                    onChange={() => onChange('projectMode', opt.value)}
                    className="mt-0.5 h-4 w-4 accent-indigo-600 dark:accent-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  />
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {opt.title}
                    </span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {opt.desc}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Operating Location Model Radio Group */}
        <fieldset>
          <legend className={labelBaseClass}>Operating Location Model</legend>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5" role="radiogroup">
            {(
              [
                {
                  value: 'storefront' as LocationModel,
                  title: 'Storefront Business',
                  desc: 'Public walk-in address & geo coordinates',
                },
                {
                  value: 'sab' as LocationModel,
                  title: 'Service-Area Business (SAB)',
                  desc: 'Hides street address (NOT_PUBLIC) & map pin',
                },
                {
                  value: 'hybrid' as LocationModel,
                  title: 'Hybrid Business',
                  desc: 'Public storefront plus mobile service areas',
                },
              ] as const
            ).map((opt) => {
              const selected = state.locationModel === opt.value;
              return (
                <label
                  key={opt.value}
                  className={`flex items-start gap-2.5 rounded-md border p-3 cursor-pointer transition-colors ${
                    selected
                      ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-500/10'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="locationModel"
                    value={opt.value}
                    checked={selected}
                    onChange={() => onChange('locationModel', opt.value)}
                    className="mt-0.5 h-4 w-4 accent-indigo-600 dark:accent-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  />
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {opt.title}
                    </span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {opt.desc}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
          {isSAB ? (
            <div
              role="status"
              className="mt-2.5 flex items-start gap-2.5 rounded-md border border-amber-300/70 dark:border-amber-500/30 bg-amber-50/80 dark:bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200"
            >
              <ShieldAlert
                aria-hidden="true"
                className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400"
              />
              <span>
                <strong>SAB Privacy Protection Active:</strong> Street Address, Geo Coordinates,
                and Google Maps Embed are hidden and locked to{' '}
                <code className="font-mono font-semibold">Public Street Address: NOT_PUBLIC</code>{' '}
                in the spec output.
              </span>
            </div>
          ) : (
            <label className="mt-2.5 flex items-start gap-2.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-3.5 py-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={state.publicAddressConfirmed}
                onChange={(e) => onChange('publicAddressConfirmed', e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-indigo-600 dark:accent-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              />
              <span className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <strong className="text-slate-900 dark:text-slate-100">
                  Client confirmed this street address is public
                </strong>{' '}
                — Required before emitting street address, geo coordinates, or map pins in JSON-LD.
              </span>
            </label>
          )}
        </fieldset>

        {/* Business Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="businessName" className={labelBaseClass}>
              Business Name
            </label>
            <input
              id="businessName"
              type="text"
              value={state.businessName}
              onChange={(e) => onChange('businessName', e.target.value)}
              placeholder="e.g. Summit Flow Plumbing Co."
              className={inputBaseClass}
            />
          </div>

          <div>
            <label htmlFor="industryNiche" className={labelBaseClass}>
              Industry / Niche
            </label>
            <input
              id="industryNiche"
              type="text"
              value={state.industryNiche}
              onChange={(e) => onChange('industryNiche', e.target.value)}
              placeholder="e.g. Residential & Emergency Plumbing"
              className={inputBaseClass}
            />
          </div>

          <div>
            <label htmlFor="schemaType" className={labelBaseClass}>
              Schema.org @type
            </label>
            <input
              id="schemaType"
              type="text"
              value={state.schemaType}
              onChange={(e) => onChange('schemaType', e.target.value)}
              placeholder="e.g. Plumber, HVACBusiness, Dentist"
              className={`${inputBaseClass} font-mono`}
            />
          </div>

          <div>
            <label htmlFor="addressLocality" className={labelBaseClass}>
              City / Locality
            </label>
            <input
              id="addressLocality"
              type="text"
              value={state.addressLocality}
              onChange={(e) => onChange('addressLocality', e.target.value)}
              placeholder="e.g. Austin"
              className={inputBaseClass}
            />
          </div>

          <div>
            <label htmlFor="addressRegion" className={labelBaseClass}>
              State / Province / Region
            </label>
            <input
              id="addressRegion"
              type="text"
              value={state.addressRegion}
              onChange={(e) => onChange('addressRegion', e.target.value)}
              placeholder="e.g. TX"
              className={inputBaseClass}
            />
          </div>

          <div>
            <label htmlFor="addressCountry" className={labelBaseClass}>
              Country (ISO or Name)
            </label>
            <input
              id="addressCountry"
              type="text"
              value={state.addressCountry}
              onChange={(e) => onChange('addressCountry', e.target.value)}
              placeholder="e.g. US, GB, DE"
              className={inputBaseClass}
            />
          </div>

          {!isSAB && (
            <>
              <div>
                <label htmlFor="streetAddress" className={labelBaseClass}>
                  Street Address
                </label>
                <input
                  id="streetAddress"
                  type="text"
                  value={state.streetAddress}
                  onChange={(e) => onChange('streetAddress', e.target.value)}
                  placeholder="e.g. 420 Congress Ave, Suite 120"
                  className={inputBaseClass}
                />
              </div>

              <div>
                <label htmlFor="postalCode" className={labelBaseClass}>
                  Postal / ZIP Code
                </label>
                <input
                  id="postalCode"
                  type="text"
                  value={state.postalCode}
                  onChange={(e) => onChange('postalCode', e.target.value)}
                  placeholder="e.g. 78701"
                  className={`${inputBaseClass} font-mono`}
                />
              </div>

              <div>
                <label htmlFor="geoCoordinates" className={labelBaseClass}>
                  Geo Coordinates (Lat, Lng)
                </label>
                <input
                  id="geoCoordinates"
                  type="text"
                  value={state.geoCoordinates}
                  onChange={(e) => onChange('geoCoordinates', e.target.value)}
                  placeholder="e.g. 30.2672, -97.7431"
                  className={`${inputBaseClass} font-mono`}
                />
              </div>
            </>
          )}

          <div>
            <label htmlFor="languageLocale" className={labelBaseClass}>
              Language / Locale
            </label>
            <input
              id="languageLocale"
              type="text"
              value={state.languageLocale}
              onChange={(e) => onChange('languageLocale', e.target.value)}
              placeholder="e.g. en-US, en-GB, de-DE"
              className={`${inputBaseClass} font-mono`}
            />
          </div>

          <div>
            <label htmlFor="timezone" className={labelBaseClass}>
              IANA Timezone {state.projectMode === 'live' ? '(Required in LIVE)' : '(Mother Template)'}
            </label>
            <input
              id="timezone"
              type="text"
              list="iana-timezone-options"
              value={state.timezone}
              onChange={(e) => onChange('timezone', e.target.value)}
              placeholder="e.g. America/Chicago, Europe/London"
              className={`${inputBaseClass} font-mono`}
            />
            <datalist id="iana-timezone-options">
              {COMMON_IANA_TIMEZONES.map((tz) => (
                <option key={tz} value={tz} />
              ))}
            </datalist>
            {!state.timezone.trim() && (
              <p className="mt-1 text-[11px] text-amber-700 dark:text-amber-400">
                {state.projectMode === 'live'
                  ? 'Required to unlock LIVE Mother Template export.'
                  : 'Leave empty only for DEMO; choose client timezone before LIVE.'}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="phone" className={labelBaseClass}>
              Phone (Local Display or E.164)
            </label>
            <input
              id="phone"
              type="tel"
              value={state.phone}
              aria-invalid={!phoneValidation.isEmpty && !phoneValidation.isValid}
              onChange={(e) => onChange('phone', e.target.value)}
              placeholder="e.g. (903) 893-3060 or +19038933060"
              className={`${inputBaseClass} font-mono`}
            />
            {!phoneValidation.isEmpty && phoneValidation.isValid && phoneValidation.e164 && (
              <p className="mt-1 text-[11px] text-emerald-700 dark:text-emerald-400 font-mono">
                Normalized tel: {phoneValidation.e164}
              </p>
            )}
            {!phoneValidation.isEmpty && !phoneValidation.isValid && (
              <p className="mt-1 text-[11px] text-amber-700 dark:text-amber-400">
                Invalid phone — omitted from tel: links and JSON-LD.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="email" className={labelBaseClass}>
              Email Address (Optional)
            </label>
            <input
              id="email"
              type="email"
              value={state.email}
              aria-invalid={!emailValidation.isEmpty && !emailValidation.isValid}
              onChange={(e) => onChange('email', e.target.value)}
              placeholder="hello@business.com"
              className={inputBaseClass}
            />
            {!emailValidation.isEmpty && !emailValidation.isValid && (
              <p className="mt-1 text-[11px] text-amber-700 dark:text-amber-400">
                Malformed email — omitted from JSON-LD and final spec.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="openingHours" className={labelBaseClass}>
              Normal Opening Hours (Schema.org format)
            </label>
            <input
              id="openingHours"
              type="text"
              value={state.openingHours}
              onChange={(e) => onChange('openingHours', e.target.value)}
              placeholder="Mo,We,Fr 09:00-17:00; Sa 09:00-13:00"
              className={`${inputBaseClass} font-mono`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="emergencyAvailability" className={labelBaseClass}>
            Emergency / After-Hours Availability (Kept Separate from JSON-LD Hours)
          </label>
          <input
            id="emergencyAvailability"
            type="text"
            value={state.emergencyAvailability}
            onChange={(e) => onChange('emergencyAvailability', e.target.value)}
            placeholder="e.g. 24/7 Emergency Dispatch, Evening consults by appointment"
            className={inputBaseClass}
          />
        </div>

        <div>
          <label htmlFor="serviceAreas" className={labelBaseClass}>
            Service Areas (comma-separated)
          </label>
          <input
            id="serviceAreas"
            type="text"
            value={state.serviceAreas}
            onChange={(e) => onChange('serviceAreas', e.target.value)}
            placeholder="Austin, Round Rock, Cedar Park, Lakeway"
            className={inputBaseClass}
          />
        </div>

        {/* Mother Template v1.3.0 Core Brand & Hero Copy */}
        <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 space-y-3">
          <div>
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Mother Template Hero & Brand Copy {state.projectMode === 'live' ? '(Required in LIVE)' : '(Optional in DEMO)'}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Exported directly into <code className="font-mono">siteData.json</code> for the Hero section and header tagline.
            </p>
          </div>
          <div>
            <label htmlFor="tagline" className={labelBaseClass}>
              Business Tagline
            </label>
            <input
              id="tagline"
              type="text"
              value={state.tagline}
              onChange={(e) => onChange('tagline', e.target.value)}
              placeholder="e.g. Licensed Austin plumbers — upfront flat-rate pricing."
              className={inputBaseClass}
            />
          </div>
          <div>
            <label htmlFor="heroHeadline" className={labelBaseClass}>
              Hero Headline (H1)
            </label>
            <input
              id="heroHeadline"
              type="text"
              value={state.heroHeadline}
              onChange={(e) => onChange('heroHeadline', e.target.value)}
              placeholder="e.g. Fast, Licensed Plumbing Repair Across Greater Austin"
              className={inputBaseClass}
            />
          </div>
          <div>
            <label htmlFor="heroSubheadline" className={labelBaseClass}>
              Hero Subheadline
            </label>
            <textarea
              id="heroSubheadline"
              rows={2}
              value={state.heroSubheadline}
              onChange={(e) => onChange('heroSubheadline', e.target.value)}
              placeholder="e.g. Same-day leak detection, water heaters, and drain clearing backed by master-plumber guarantees."
              className={`${inputBaseClass} resize-y`}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="trustSignals" className={labelBaseClass}>
            Trust Signals &amp; Licenses (comma-separated — enter verified client facts only)
          </label>
          <textarea
            id="trustSignals"
            rows={2}
            value={state.trustSignals}
            onChange={(e) => onChange('trustSignals', e.target.value)}
            placeholder="Enter client-confirmed license numbers, insurance, or written warranty terms..."
            className={`${inputBaseClass} resize-y`}
          />
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={state.trustSignalsVerified}
              onChange={(e) => onChange('trustSignalsVerified', e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded accent-indigo-600 dark:accent-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            />
            <span className="text-xs text-slate-600 dark:text-slate-400">
              Client has verified all licenses, credentials, and claims above (unchecked items emit{' '}
              <code className="font-mono">[ ]</code> instead of{' '}
              <code className="font-mono">[✓]</code>)
            </span>
          </label>
        </div>
      </AccordionSection>

      {/* 02. Jurisdiction & Privacy Compliance Switch */}
      <AccordionSection
        id="compliance"
        stepNumber="02"
        title="Jurisdiction & Privacy Compliance Switch"
        summary={compliance.shortLabel}
        isOpen={openSections.compliance}
        onToggle={() => onToggleSection('compliance')}
      >
        <fieldset>
          <legend className={labelBaseClass}>Select Target Legal Jurisdiction</legend>
          <div className="space-y-2.5" role="radiogroup">
            {(
              [
                {
                  value: 'na' as Jurisdiction,
                  title: 'North America (USA / Canada)',
                  desc: 'CCPA/CPRA, PIPEDA, TCPA/CASL form opt-in notice, ADA/WCAG AA, standard or local fonts',
                },
                {
                  value: 'uk' as Jurisdiction,
                  title: 'United Kingdom (UK GDPR / PECR)',
                  desc: 'Granular PECR opt-in consent banner, two-click map/widget facades, self-hosted fonts recommended',
                },
                {
                  value: 'eu' as Jurisdiction,
                  title: 'European Union / Switzerland (EU GDPR Strict)',
                  desc: 'Mandatory Impressum + Privacy Policy, ZERO external font CDNs (local WOFF2 only), mandatory two-click embed walls',
                },
              ] as const
            ).map((opt) => {
              const selected = state.jurisdiction === opt.value;
              return (
                <label
                  key={opt.value}
                  className={`flex items-start gap-3 rounded-md border p-3.5 cursor-pointer transition-colors ${
                    selected
                      ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-500/10'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="jurisdiction"
                    value={opt.value}
                    checked={selected}
                    onChange={() => onChange('jurisdiction', opt.value)}
                    className="mt-0.5 h-4 w-4 accent-indigo-600 dark:accent-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  />
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {opt.title}
                    </span>
                    <span className="block text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                      {opt.desc}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Active rules summary */}
        <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-3.5">
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2">
            Injected Rules for {compliance.title}
          </p>
          <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 list-disc pl-4">
            {compliance.rules.map((rule, idx) => (
              <li key={idx} className="leading-relaxed">
                {rule}
              </li>
            ))}
          </ul>
        </div>
      </AccordionSection>

      {/* 03. Visual Design System */}
      <AccordionSection
        id="design"
        stepNumber="03"
        title="Visual Design System"
        summary={`${selectedVisualStyle.label} · ${state.primaryColor.toUpperCase()} / ${state.ctaAccentColor.toUpperCase()}`}
        isOpen={openSections.design}
        onToggle={() => onToggleSection('design')}
      >
        {/* Visual Aesthetic Theme Selector */}
        <div>
          <label htmlFor="visualDesignStyle" className={labelBaseClass}>
            Visual Design Style
          </label>
          <select
            id="visualDesignStyle"
            value={state.visualDesignStyle}
            onChange={(e) =>
              onChange('visualDesignStyle', e.target.value as VisualDesignStyleId)
            }
            aria-describedby="visualDesignStyle-preview"
            className={`${inputBaseClass} cursor-pointer`}
          >
            {VISUAL_DESIGN_STYLES.map((style) => {
              const mapping = getTemplateThemeId(style.id);
              return (
                <option key={style.id} value={style.id}>
                  {mapping.exact ? style.label : `${style.label} (Maps to ${mapping.themeId})`}
                </option>
              );
            })}
          </select>

          {!getTemplateThemeId(state.visualDesignStyle).exact && (
            <p className="mt-2 rounded-md border border-amber-300/70 dark:border-amber-500/30 bg-amber-50/80 dark:bg-amber-950/30 px-3 py-2 text-[11px] text-amber-900 dark:text-amber-200">
              Style <code className="font-mono">{state.visualDesignStyle}</code> has no direct theme pack in Mother Template v1.3.0 and exports as{' '}
              <code className="font-mono">{getTemplateThemeId(state.visualDesignStyle).themeId}</code>.
            </p>
          )}

          {/* Short Preview Description & Optional Palette Sync */}
          <div
            id="visualDesignStyle-preview"
            className="mt-2.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-3.5 space-y-2.5"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {selectedVisualStyle.label}
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {selectedVisualStyle.shortDescription}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onApplyVisualThemePalette(selectedVisualStyle.id)}
                className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 py-1.5 text-xs font-medium rounded-md border border-indigo-500/40 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <Palette aria-hidden="true" className="w-3.5 h-3.5" />
                <span>Apply theme colors &amp; fonts</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
              <span>Signature tokens:</span>
              <span className="font-mono text-slate-700 dark:text-slate-300">
                {selectedVisualStyle.suggestedPalette.backgroundColor}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-slate-700 dark:text-slate-300">
                {selectedVisualStyle.suggestedPalette.primaryColor}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-slate-700 dark:text-slate-300">
                {selectedVisualStyle.suggestedPalette.ctaAccentColor}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {selectedVisualStyle.suggestedPalette.headingFont} /{' '}
                {selectedVisualStyle.suggestedPalette.bodyFont}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ColorTokenInput
            id="primaryColor"
            label="Primary Color"
            value={state.primaryColor}
            onChange={(val) => onChange('primaryColor', val)}
          />
          <ColorTokenInput
            id="secondarySurfaceColor"
            label="Secondary Surface Color"
            value={state.secondarySurfaceColor}
            onChange={(val) => onChange('secondarySurfaceColor', val)}
          />
          <ColorTokenInput
            id="ctaAccentColor"
            label="CTA Accent Color"
            value={state.ctaAccentColor}
            onChange={(val) => onChange('ctaAccentColor', val)}
          />
          <ColorTokenInput
            id="backgroundColor"
            label="Background Color"
            value={state.backgroundColor}
            onChange={(val) => onChange('backgroundColor', val)}
          />
        </div>

        {/* Palette Swatch Bar Preview */}
        <div
          aria-label="Color palette preview"
          className="flex h-3 w-full overflow-hidden rounded border border-slate-200 dark:border-slate-800"
        >
          <span
            className="flex-1"
            style={{
              backgroundColor: isValidHex(state.backgroundColor)
                ? state.backgroundColor
                : '#FFFFFF',
            }}
            title={`Background: ${state.backgroundColor}`}
          />
          <span
            className="flex-1"
            style={{
              backgroundColor: isValidHex(state.secondarySurfaceColor)
                ? state.secondarySurfaceColor
                : '#F1F5F9',
            }}
            title={`Secondary Surface: ${state.secondarySurfaceColor}`}
          />
          <span
            className="flex-1"
            style={{
              backgroundColor: isValidHex(state.primaryColor) ? state.primaryColor : '#0F3D5E',
            }}
            title={`Primary: ${state.primaryColor}`}
          />
          <span
            className="w-1/5"
            style={{
              backgroundColor: isValidHex(state.ctaAccentColor)
                ? state.ctaAccentColor
                : '#D97706',
            }}
            title={`CTA Accent: ${state.ctaAccentColor}`}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="headingFont" className={labelBaseClass}>
              Heading Font
            </label>
            <input
              id="headingFont"
              type="text"
              value={state.headingFont}
              onChange={(e) => onChange('headingFont', e.target.value)}
              placeholder="e.g. Plus Jakarta Sans"
              className={inputBaseClass}
            />
          </div>
          <div>
            <label htmlFor="bodyFont" className={labelBaseClass}>
              Body Font
            </label>
            <input
              id="bodyFont"
              type="text"
              value={state.bodyFont}
              onChange={(e) => onChange('bodyFont', e.target.value)}
              placeholder="e.g. DM Sans"
              className={inputBaseClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="visualVibe" className={labelBaseClass}>
            Visual Vibe &amp; Aesthetic Direction
          </label>
          <input
            id="visualVibe"
            type="text"
            value={state.visualVibe}
            onChange={(e) => onChange('visualVibe', e.target.value)}
            placeholder="e.g. Clean, authoritative local brand with warm photography and crisp hierarchy"
            className={inputBaseClass}
          />
        </div>

        <div>
          <label htmlFor="competitorNotes" className={labelBaseClass}>
            Competitor Reference Notes
          </label>
          <textarea
            id="competitorNotes"
            rows={2}
            value={state.competitorNotes}
            onChange={(e) => onChange('competitorNotes', e.target.value)}
            placeholder="Key visual or messaging gaps to beat local competitors..."
            className={`${inputBaseClass} resize-y`}
          />
        </div>
      </AccordionSection>

      {/* 04. Modular Page Architecture & Custom Sections */}
      <AccordionSection
        id="architecture"
        stepNumber="04"
        title="Modular Page Architecture & Custom Sections"
        summary={`${state.pageArchitecture === 'single-page' ? 'Single-Page' : 'Multi-Page'} · ${checkedStandardCount}/10 sections · ${state.services.length} services · ${state.customSections.length} custom`}
        isOpen={openSections.architecture}
        onToggle={() => onToggleSection('architecture')}
      >
        {/* Single-Page vs Multi-Page Segmented Toggle */}
        <fieldset>
          <legend className={labelBaseClass}>Page Architecture</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="radiogroup">
            {(
              [
                {
                  value: 'single-page' as PageArchitecture,
                  title: 'Single-Page Landing',
                  desc: 'Focused conversion flow with anchor-linked sections',
                },
                {
                  value: 'multi-page' as PageArchitecture,
                  title: 'Multi-View / Multi-Page',
                  desc: 'Dedicated routes for Services, About, Reviews, Contact',
                },
              ] as const
            ).map((opt) => {
              const selected = state.pageArchitecture === opt.value;
              return (
                <label
                  key={opt.value}
                  className={`flex items-start gap-3 rounded-md border p-3 cursor-pointer transition-colors ${
                    selected
                      ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-500/10'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="pageArchitecture"
                    value={opt.value}
                    checked={selected}
                    onChange={() => onChange('pageArchitecture', opt.value)}
                    className="mt-0.5 h-4 w-4 accent-indigo-600 dark:accent-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  />
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {opt.title}
                    </span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {opt.desc}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
          {state.projectMode === 'live' && state.pageArchitecture === 'multi-page' && (
            <p className="mt-2 rounded-md border border-red-300/70 dark:border-red-500/35 bg-red-50/80 dark:bg-red-950/30 px-3 py-2 text-[11px] text-red-900 dark:text-red-200">
              Mother Template v1.3.0 blocks <code className="font-mono">multi-page</code> in LIVE mode until Phase B routing ships. Switch to{' '}
              <code className="font-mono">Single-Page Landing</code> for LIVE exports.
            </p>
          )}
        </fieldset>

        {/* Standard Sections Interactive Checklist */}
        <fieldset>
          <legend className={labelBaseClass}>Standard Page Sections Checklist</legend>
          <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-md border border-slate-200 dark:border-slate-800">
            {STANDARD_SECTION_OPTIONS.map((item) => {
              const checked = state.standardSections[item.key];
              return (
                <div key={item.key} className="px-3.5 py-2.5">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleStandardSection(item.key)}
                      className="mt-0.5 h-4 w-4 rounded accent-indigo-600 dark:accent-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-medium text-slate-900 dark:text-slate-100">
                        {item.label}
                      </span>
                      <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                        {item.helper}
                      </span>
                    </span>
                  </label>

                  {/* Optional Service Detail Pages sub-toggle */}
                  {item.key === 'coreServicesGrid' && checked && (
                    <div className="mt-2.5 ml-7 pt-2 border-t border-slate-200/70 dark:border-slate-800/80">
                      <label className="flex items-center gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={state.standardSections.serviceDetailPages}
                          onChange={() =>
                            onChange('standardSections', {
                              ...state.standardSections,
                              serviceDetailPages: !state.standardSections.serviceDetailPages,
                            })
                          }
                          className="h-4 w-4 rounded accent-indigo-600 dark:accent-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                        />
                        <span className="text-xs text-slate-700 dark:text-slate-300">
                          Include dedicated Service Detail Pages / Views for each core service
                        </span>
                      </label>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </fieldset>

        {/* Dynamic Service List Builder */}
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Core Services List
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Add or edit the primary services featured in the Services Grid
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddService}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md border border-indigo-500/40 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <Plus aria-hidden="true" className="w-3.5 h-3.5" />
              <span>Add Service</span>
            </button>
          </div>

          {state.services.length === 0 ? (
            <div className="rounded-md border border-dashed border-slate-300 dark:border-slate-700 p-4 text-center text-xs text-slate-500 dark:text-slate-400">
              No services added yet. Click &ldquo;Add Service&rdquo; or load an industry preset.
            </div>
          ) : (
            <div className="space-y-3">
              {state.services.map((svc, idx) => (
                <div
                  key={svc.id}
                  className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                      Service {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveService(svc.id)}
                      aria-label={`Remove service ${idx + 1}${svc.title ? `: ${svc.title}` : ''}`}
                      className="inline-flex items-center gap-1 px-2 py-1 text-xs text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    >
                      <Trash2 aria-hidden="true" className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5">
                    <div>
                      <label htmlFor={`svc-title-${svc.id}`} className="sr-only">
                        Service {idx + 1} Title
                      </label>
                      <input
                        id={`svc-title-${svc.id}`}
                        type="text"
                        value={svc.title}
                        onChange={(e) => handleUpdateService(svc.id, 'title', e.target.value)}
                        placeholder="Service title (e.g. Tankless Water Heater Install)"
                        className={inputBaseClass}
                      />
                    </div>
                    <div>
                      <label htmlFor={`svc-desc-${svc.id}`} className="sr-only">
                        Service {idx + 1} Short Description
                      </label>
                      <input
                        id={`svc-desc-${svc.id}`}
                        type="text"
                        value={svc.description}
                        onChange={(e) =>
                          handleUpdateService(svc.id, 'description', e.target.value)
                        }
                        placeholder="Short benefit-oriented description"
                        className={inputBaseClass}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Custom Idea Module Builder */}
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Custom Idea Modules
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Add bespoke sections (Cost Estimator, Financing, Seasonal Plan, etc.)
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddCustomSection}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md border border-indigo-500/40 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <Plus aria-hidden="true" className="w-3.5 h-3.5" />
              <span>Add Custom Section</span>
            </button>
          </div>

          {state.customSections.length === 0 ? (
            <div className="rounded-md border border-dashed border-slate-300 dark:border-slate-700 p-4 text-center text-xs text-slate-500 dark:text-slate-400">
              No custom sections added. Click &ldquo;+ Add Custom Section&rdquo; to specify unique
              conversion modules.
            </div>
          ) : (
            <div className="space-y-3">
              {state.customSections.map((mod, idx) => (
                <div
                  key={mod.id}
                  className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold tabular-nums text-indigo-600 dark:text-indigo-400">
                      Custom Section {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveCustomSection(mod.id)}
                      aria-label={`Remove custom section ${idx + 1}${mod.title ? `: ${mod.title}` : ''}`}
                      className="inline-flex items-center gap-1 px-2 py-1 text-xs text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    >
                      <Trash2 aria-hidden="true" className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    <div>
                      <label htmlFor={`custom-title-${mod.id}`} className="sr-only">
                        Custom Section {idx + 1} Title
                      </label>
                      <input
                        id={`custom-title-${mod.id}`}
                        type="text"
                        value={mod.title}
                        onChange={(e) =>
                          handleUpdateCustomSection(mod.id, 'title', e.target.value)
                        }
                        placeholder="Section title (e.g. Instant Cost Estimator, 0% Financing)"
                        className={inputBaseClass}
                      />
                    </div>
                    <div>
                      <label htmlFor={`custom-desc-${mod.id}`} className="sr-only">
                        Custom Section {idx + 1} Functionality &amp; Content Description
                      </label>
                      <textarea
                        id={`custom-desc-${mod.id}`}
                        rows={2}
                        value={mod.description}
                        onChange={(e) =>
                          handleUpdateCustomSection(mod.id, 'description', e.target.value)
                        }
                        placeholder="Describe interactive functionality, content structure, and user CTA..."
                        className={`${inputBaseClass} resize-y`}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </AccordionSection>

      {/* 05. High-Conversion Modular Add-Ons */}
      <AccordionSection
        id="addons"
        stepNumber="05"
        title="High-Conversion Modular Add-Ons"
        summary={
          activeAddOnsCount === 0
            ? '0 of 6 specialized conversion widgets active'
            : `${activeAddOnsCount} of ${CONVERSION_ADDONS.length} conversion widgets active`
        }
        isOpen={openSections.addons}
        onToggle={() => onToggleSection('addons')}
      >
        <fieldset>
          <legend className={labelBaseClass}>
            Specialized Conversion Widgets (Appends Exact Technical Rules to spec.md)
          </legend>
          <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-md border border-slate-200 dark:border-slate-800">
            {CONVERSION_ADDONS.map((addon) => {
              const checked = state.conversionAddOns[addon.key];
              return (
                <div
                  key={addon.key}
                  className={`px-3.5 py-3 transition-colors ${
                    checked ? 'bg-indigo-50/50 dark:bg-indigo-500/10' : ''
                  }`}
                >
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleConversionAddOn(addon.key)}
                      className="mt-0.5 h-4 w-4 rounded accent-indigo-600 dark:accent-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                          <span>{addon.label}</span>
                          <span
                            className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium ${
                              addon.key === 'adCampaignZeroNavHeader'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300'
                                : 'bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                            }`}
                          >
                            {addon.key === 'adCampaignZeroNavHeader' ? 'Mother Template v1.3.0' : 'spec.md only'}
                          </span>
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                          +{addon.devHours}h
                        </span>
                      </span>
                      <span className="block text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {addon.shortDescription}
                      </span>
                    </span>
                  </label>
                </div>
              );
            })}
          </div>
        </fieldset>
      </AccordionSection>

      {/* 06. Customer Reviews & Reputation Integration */}
      <AccordionSection
        id="reviews"
        stepNumber="06"
        title="Customer Reviews & Reputation Integration"
        summary={`${
          state.reviewMethod === 'widget'
            ? 'Method A: Live Widget Embed'
            : 'Method B: Curated Review Cards'
        } · ${reviewValidation.isVerified ? 'Source-Confirmed' : 'Unverified'}`}
        isOpen={openSections.reviews}
        onToggle={() => onToggleSection('reviews')}
      >
        <fieldset>
          <legend className={labelBaseClass}>Review Integration Method</legend>
          <div className="space-y-2.5" role="radiogroup">
            {(
              [
                {
                  value: 'widget' as ReviewMethod,
                  title: 'Method A: Direct Live Review Widget Embed',
                  desc: 'Embed live feed from Housecall Pro, Birdeye, Elfsight, or NiceJob + Google Reviews fallback',
                },
                {
                  value: 'cards' as ReviewMethod,
                  title: 'Method B: Curated Review Cards + Direct Review Wall Link',
                  desc: 'Fast, zero-script client-confirmed testimonial cards linking out to your Google / Review Wall',
                },
              ] as const
            ).map((opt) => {
              const selected = state.reviewMethod === opt.value;
              return (
                <label
                  key={opt.value}
                  className={`flex items-start gap-3 rounded-md border p-3.5 cursor-pointer transition-colors ${
                    selected
                      ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-500/10'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="reviewMethod"
                    value={opt.value}
                    checked={selected}
                    onChange={() => onChange('reviewMethod', opt.value)}
                    className="mt-0.5 h-4 w-4 accent-indigo-600 dark:accent-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  />
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {opt.title}
                    </span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {opt.desc}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {state.reviewMethod === 'widget' ? (
          <div className="space-y-4">
            <div>
              <label htmlFor="reviewWidgetUrl" className={labelBaseClass}>
                Review Widget URL (Housecall Pro / Birdeye / Elfsight)
              </label>
              <input
                id="reviewWidgetUrl"
                type="url"
                value={state.reviewWidgetUrl}
                onChange={(e) => onChange('reviewWidgetUrl', e.target.value)}
                placeholder="https://widgets.birdeye.com/..."
                className={`${inputBaseClass} font-mono`}
              />
            </div>
            <div>
              <label htmlFor="reviewFallbackUrl" className={labelBaseClass}>
                Fallback Google Reviews URL
              </label>
              <input
                id="reviewFallbackUrl"
                type="url"
                value={state.reviewFallbackUrl}
                onChange={(e) => onChange('reviewFallbackUrl', e.target.value)}
                placeholder="https://g.page/r/your-business/review"
                className={`${inputBaseClass} font-mono`}
              />
            </div>
          </div>
        ) : (
          <div>
            <label htmlFor="reviewFallbackUrlCards" className={labelBaseClass}>
              Direct Google / Review Wall URL
            </label>
            <input
              id="reviewFallbackUrlCards"
              type="url"
              value={state.reviewFallbackUrl}
              onChange={(e) => onChange('reviewFallbackUrl', e.target.value)}
              placeholder="https://g.page/r/your-business/review"
              className={`${inputBaseClass} font-mono`}
            />
          </div>
        )}

        {/* Structured Rating & Source Verification Controls */}
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="reviewSource" className={labelBaseClass}>
                Review Source (Platform Name or Profile URL)
              </label>
              <input
                id="reviewSource"
                type="text"
                value={state.reviewSource}
                onChange={(e) => onChange('reviewSource', e.target.value)}
                placeholder="e.g. Google Business Profile (https://g.page/...)"
                className={inputBaseClass}
              />
            </div>
            <div>
              <label htmlFor="reviewVerificationDate" className={labelBaseClass}>
                Verification Date
              </label>
              <input
                id="reviewVerificationDate"
                type="date"
                value={state.reviewVerificationDate}
                onChange={(e) => onChange('reviewVerificationDate', e.target.value)}
                className={`${inputBaseClass} font-mono`}
              />
            </div>
            <div>
              <label htmlFor="ratingValue" className={labelBaseClass}>
                Rating Value (1.0 – 5.0)
              </label>
              <input
                id="ratingValue"
                type="text"
                inputMode="decimal"
                value={state.ratingValue}
                aria-invalid={!reviewValidation.isRatingValueValid}
                onChange={(e) => onChange('ratingValue', e.target.value)}
                placeholder="e.g. 4.9"
                className={`${inputBaseClass} font-mono`}
              />
              {!reviewValidation.isRatingValueValid && (
                <p className="mt-1 text-[11px] text-amber-700 dark:text-amber-400">
                  Enter a numeric rating between 1.0 and 5.0.
                </p>
              )}
            </div>
            <div>
              <label htmlFor="reviewCount" className={labelBaseClass}>
                Review Count (Whole Number)
              </label>
              <input
                id="reviewCount"
                type="text"
                inputMode="numeric"
                value={state.reviewCount}
                aria-invalid={!reviewValidation.isReviewCountValid}
                onChange={(e) => onChange('reviewCount', e.target.value)}
                placeholder="e.g. 142"
                className={`${inputBaseClass} font-mono`}
              />
              {!reviewValidation.isReviewCountValid && (
                <p className="mt-1 text-[11px] text-amber-700 dark:text-amber-400">
                  Enter a whole positive integer (no &ldquo;+&rdquo; or text).
                </p>
              )}
            </div>
          </div>

          <label className="flex items-start gap-2.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-3.5 py-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={state.reviewsVerified}
              onChange={(e) => onChange('reviewsVerified', e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded accent-indigo-600 dark:accent-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            />
            <span className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              <strong className="text-slate-900 dark:text-slate-100">
                Client confirmed reviews &amp; rating against the source above
              </strong>{' '}
              — Without an explicit source and confirmation, ratings are marked{' '}
              <code className="font-mono">Unverified / Requires Client Confirmation</code>.
              <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Review and AggregateRating remain omitted from business JSON-LD by default.
              </span>
            </span>
          </label>
        </div>
      </AccordionSection>

      {/* 07. Technical, SEO & Integrations */}
      <AccordionSection
        id="technical"
        stepNumber="07"
        title="Technical, SEO & Integrations"
        summary={`Title ${state.pageTitle.length}ch · Meta ${state.metaDescription.length}ch · ${state.formProvider}`}
        isOpen={openSections.technical}
        onToggle={() => onToggleSection('technical')}
      >
        <div>
          <div className="flex items-baseline justify-between gap-2 mb-1.5">
            <label
              htmlFor="pageTitle"
              className="text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Page Title (&lt;title&gt;)
            </label>
            <span
              id="pageTitle-counter"
              aria-live="polite"
              className={`font-mono text-[11px] tabular-nums font-medium ${titleStatus.colorClass}`}
            >
              {titleStatus.label} ({state.pageTitle.length} / 60 chars)
            </span>
          </div>
          <input
            id="pageTitle"
            type="text"
            aria-describedby="pageTitle-counter"
            value={state.pageTitle}
            onChange={(e) => onChange('pageTitle', e.target.value)}
            placeholder="Primary Service in City | Business Name"
            className={inputBaseClass}
          />
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-2 mb-1.5">
            <label
              htmlFor="metaDescription"
              className="text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Meta Description
            </label>
            <span
              id="metaDescription-counter"
              aria-live="polite"
              className={`font-mono text-[11px] tabular-nums font-medium ${metaStatus.colorClass}`}
            >
              {metaStatus.label} ({state.metaDescription.length} / 160 chars)
            </span>
          </div>
          <textarea
            id="metaDescription"
            rows={3}
            aria-describedby="metaDescription-counter"
            value={state.metaDescription}
            onChange={(e) => onChange('metaDescription', e.target.value)}
            placeholder="Compelling local search snippet summarizing core services, city, trust proof, and CTA..."
            className={`${inputBaseClass} resize-y`}
          />
        </div>

        {isSAB ? (
          <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 px-3.5 py-3 text-xs text-slate-600 dark:text-slate-400">
            <strong className="text-slate-800 dark:text-slate-200">
              Google Maps Embed URL hidden:
            </strong>{' '}
            Disabled automatically because{' '}
            <code className="font-mono">Service-Area Business (SAB)</code> is selected in Section
            01.
          </div>
        ) : (
          <div>
            <label htmlFor="googleMapsEmbedUrl" className={labelBaseClass}>
              Google Maps Embed URL
            </label>
            <input
              id="googleMapsEmbedUrl"
              type="url"
              value={state.googleMapsEmbedUrl}
              onChange={(e) => onChange('googleMapsEmbedUrl', e.target.value)}
              placeholder="https://www.google.com/maps/embed?pb=..."
              className={`${inputBaseClass} font-mono`}
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="formProvider" className={labelBaseClass}>
              Form Provider
            </label>
            <select
              id="formProvider"
              value={state.formProvider}
              onChange={(e) => onChange('formProvider', e.target.value as FormProvider)}
              className={inputBaseClass}
            >
              <option value="Web3Forms">Web3Forms</option>
              <option value="Formspree">Formspree</option>
            </select>
          </div>

          <div>
            <label htmlFor="formAccessKey" className={labelBaseClass}>
              {state.formProvider === 'Web3Forms'
                ? 'Public Form Access Key (or env var reference)'
                : 'Formspree Endpoint ID (or env var reference)'}
            </label>
            <input
              id="formAccessKey"
              type="text"
              value={state.formAccessKey}
              onChange={(e) => onChange('formAccessKey', e.target.value)}
              placeholder={
                state.formProvider === 'Web3Forms'
                  ? 'e.g. env:VITE_WEB3FORMS_ACCESS_KEY'
                  : 'e.g. env:VITE_FORMSPREE_ID'
              }
              className={`${inputBaseClass} font-mono`}
            />
          </div>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
          <strong className="text-slate-700 dark:text-slate-300">Client-side key notice:</strong>{' '}
          <code className="font-mono">VITE_WEB3FORMS_ACCESS_KEY</code> is bundled into browser code
          as a public form routing key — it is <strong>not</strong> a private server secret. Never
          paste real client keys into public specs, demos, or Git repositories; reference{' '}
          <code className="font-mono">env:VITE_WEB3FORMS_ACCESS_KEY</code> instead.
        </p>
      </AccordionSection>
    </div>
  );
}
