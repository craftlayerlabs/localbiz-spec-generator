import {
  DEFAULT_STANDARD_SECTIONS,
  INDUSTRY_PRESETS,
  INITIAL_FORM_STATE,
} from '../data/presets';
import { PAGE_IDS, createDefaultPagesItems } from '../data/motherTemplate';
import { DEFAULT_CONVERSION_ADDONS } from '../data/visualThemes';
import {
  IndustryCategoryId,
  IndustryPreset,
  LocationModel,
  PageRegistryItem,
  ServiceAreaItem,
  SpecFormState,
  TeamMemberItem,
} from '../types/spec';

export interface PresetSwitchResult {
  nextState: SpecFormState;
  notices: string[];
}

/**
 * Formats a human-readable location summary from structured address fields,
 * falling back to legacy cityRegionCountry only for display text (never JSON-LD).
 */
export function formatLocationSummary(state: Pick<
  SpecFormState,
  'addressLocality' | 'addressRegion' | 'addressCountry' | 'cityRegionCountry'
>): string {
  const parts = [
    state.addressLocality?.trim(),
    state.addressRegion?.trim(),
    state.addressCountry?.trim(),
  ].filter(Boolean);

  if (parts.length > 0) {
    return parts.join(', ');
  }

  return state.cityRegionCountry?.trim() || '';
}

function buildSeoTemplates(
  preset: IndustryPreset,
  businessName: string,
  addressLocality: string,
  cityRegionCountry: string
): { pageTitle: string; metaDescription: string } {
  const cleanName = businessName.trim() || '[Business Name]';
  const cleanCity =
    addressLocality.trim() || cityRegionCountry.split(',')[0]?.trim() || '[City]';

  return {
    pageTitle: preset.pageTitle
      .replace(/\[City\]/g, cleanCity)
      .replace(/\[Business Name\]/g, cleanName),
    metaDescription: preset.metaDescription
      .replace(/\[City\]/g, cleanCity)
      .replace(/\[Business Name\]/g, cleanName),
  };
}

/**
 * Updates operating location model without EVER auto-enabling publicAddressConfirmed.
 * Switching to SAB always resets publicAddressConfirmed to false;
 * switching to Storefront or Hybrid alone never sets publicAddressConfirmed to true.
 */
export function updateLocationModel(
  prev: SpecFormState,
  nextLocationModel: LocationModel
): SpecFormState {
  return {
    ...prev,
    locationModel: nextLocationModel,
    publicAddressConfirmed:
      nextLocationModel === 'sab' ? false : prev.publicAddressConfirmed,
  };
}

const serviceSignature = (items: { title: string; description: string }[]): string =>
  items.map((item) => `${item.title.trim()}\u0000${item.description.trim()}`).join('\u0001');

const recordSignature = (record: Record<string, unknown>): string =>
  JSON.stringify(Object.keys(record).sort().map((key) => [key, record[key]]));

/**
 * Detects whether the project holds meaningful user-created work that a New Project reset
 * or an AI import could overwrite:
 *  1. client identity / location / review / trust data, OR confirmed verification flags, OR
 *  2. any customization compared with the untouched defaults of the SAME industry preset
 *     (services, custom sections, hours, colors/fonts, vibe, SEO text, sections, add-ons,
 *     architecture, review method, ...).
 * A freshly created or freshly preset-switched project returns false.
 */
function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, child]) => [key, sortKeysDeep(child)]),
    );
  }
  return value;
}

/** Order-independent (for object keys) signature used to compare structured values with the baseline. */
function stableSignature(value: unknown): string {
  return JSON.stringify(sortKeysDeep(value));
}

function isNonEmptyString(value: unknown): boolean {
  return typeof value === 'string' && value.trim() !== '';
}

/**
 * Splits the legacy free-text service area field into structured items.
 * Separators: new line, semicolon, comma. A bare two-letter state/region code ("TX" or "tx") is joined to the previous
 * name ("Austin, TX"). Duplicates (case-insensitive) are dropped; names are capped at 60 characters; at most 30 areas.
 */
export function parseServiceAreasText(text: string): ServiceAreaItem[] {
  const tokens = text
    .split(/[\n;,]+/)
    .map((token) => token.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  const names: string[] = [];
  for (const token of tokens) {
    if (/^[A-Za-z]{2}$/.test(token) && names.length > 0) {
      // A bare two-letter token is a state/region code; normalise its case ("tx" -> "TX").
      names[names.length - 1] = `${names[names.length - 1]}, ${token.toUpperCase()}`;
    } else {
      names.push(token);
    }
  }
  const seen = new Set<string>();
  const areas: ServiceAreaItem[] = [];
  for (const name of names) {
    const trimmed = name.slice(0, 60).trim();
    const key = trimmed.toLowerCase();
    if (!trimmed || seen.has(key)) continue;
    seen.add(key);
    areas.push({ name: trimmed });
    if (areas.length >= 30) break;
  }
  return areas;
}

function isValidPagesItems(value: unknown): value is PageRegistryItem[] {
  if (!Array.isArray(value) || value.length === 0) return false;
  const seen = new Set<string>();
  for (const item of value) {
    if (!item || typeof item !== 'object') return false;
    const { id, inNav } = item as { id?: unknown; inNav?: unknown };
    if (typeof id !== 'string' || !(PAGE_IDS as readonly string[]).includes(id) || seen.has(id)) return false;
    if (typeof inNav !== 'boolean') return false;
    seen.add(id);
  }
  return seen.has('home');
}

function sanitizeTeamMembers(value: unknown): TeamMemberItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((member): member is TeamMemberItem => !!member && typeof member === 'object')
    .map((member) => ({
      ...member,
      // Consent is never inferred: anything other than boolean true means "no consent".
      publicConsent: (member as { publicConsent?: unknown }).publicConsent === true,
    }));
}

/**
 * Makes a loaded (possibly old or hand-edited) project state safe for the v1.3.0 alignment fields and migrates
 * legacy free text into structured fields WITHOUT deleting the legacy text.
 *  - service areas: legacy text -> serviceAreasStructured (only when the structured list is empty);
 *  - working hours: the legacy string stays the source until the Phase 2 parser fills openingHoursStructured.
 * Pure: never mutates the input.
 */
export function ensureTemplateFields(state: SpecFormState): SpecFormState {
  const defaults = createNewProjectState();
  const asArray = <T,>(value: unknown, fallback: T[]): T[] => (Array.isArray(value) ? (value as T[]) : fallback);

  let next: SpecFormState = {
    ...state,
    timezone: typeof state.timezone === 'string' ? state.timezone : defaults.timezone,
    tagline: typeof state.tagline === 'string' ? state.tagline : '',
    heroHeadline: typeof state.heroHeadline === 'string' ? state.heroHeadline : '',
    heroSubheadline: typeof state.heroSubheadline === 'string' ? state.heroSubheadline : '',
    teamLayout: state.teamLayout === 'family-tree' ? 'family-tree' : 'grid',
    pagesItems: isValidPagesItems(state.pagesItems) ? state.pagesItems : createDefaultPagesItems(),
    pageText:
      state.pageText && typeof state.pageText === 'object' && !Array.isArray(state.pageText) ? state.pageText : {},
    serviceAreasStructured: asArray(state.serviceAreasStructured, []),
    openingHoursStructured: asArray(state.openingHoursStructured, []),
    galleryItems: asArray(state.galleryItems, []),
    teamMembers: sanitizeTeamMembers(state.teamMembers),
    faqItems: asArray(state.faqItems, []),
    seasonalCampaigns: asArray(state.seasonalCampaigns, []),
  };

  if (next.serviceAreasStructured.length === 0 && isNonEmptyString(next.serviceAreas)) {
    next = { ...next, serviceAreasStructured: parseServiceAreasText(next.serviceAreas) };
  }
  return next;
}

export function hasUnsavedClientData(state: SpecFormState): boolean {
  const clientFields = [
    state.businessName,
    state.phone,
    state.email,
    state.streetAddress,
    state.addressLocality,
    state.addressRegion,
    state.postalCode,
    state.addressCountry,
    state.cityRegionCountry,
    state.geoCoordinates,
    state.serviceAreas,
    state.trustSignals,
    state.reviewWidgetUrl,
    state.reviewFallbackUrl,
    state.reviewSource,
    state.reviewVerificationDate,
    state.ratingValue,
    state.reviewCount,
    state.reviewRatingSummary,
    state.googleMapsEmbedUrl,
    state.formAccessKey,
    state.competitorNotes,
  ];

  // Client-supplied data introduced with the Mother Template v1.3.0 alignment.
  const templateClientFields = [state.timezone, state.tagline, state.heroHeadline, state.heroSubheadline, state.ogImage];
  const hasTemplateClientData =
    templateClientFields.some(isNonEmptyString) ||
    (state.teamMembers?.length ?? 0) > 0 ||
    (state.serviceAreasStructured?.length ?? 0) > 0 ||
    Boolean(state.brandLogo);

  if (
    clientFields.some((v) => typeof v === 'string' && v.trim().length > 0) ||
    state.publicAddressConfirmed ||
    state.trustSignalsVerified ||
    state.reviewsVerified ||
    hasTemplateClientData
  ) {
    return true;
  }

  return hasCustomizedProjectData(state);
}

const CUSTOMIZABLE_TEXT_FIELDS: (keyof SpecFormState)[] = [
  'industryNiche',
  'openingHours',
  'emergencyAvailability',
  'primaryColor',
  'secondarySurfaceColor',
  'ctaAccentColor',
  'backgroundColor',
  'headingFont',
  'bodyFont',
  'visualVibe',
  'visualDesignStyle',
  'pageTitle',
  'metaDescription',
  'pageArchitecture',
  'reviewMethod',
  'languageLocale',
];

function differsFromBaseline(state: SpecFormState, baseline: SpecFormState): boolean {
  const textChanged = CUSTOMIZABLE_TEXT_FIELDS.some((key) => {
    const current = state[key];
    const original = baseline[key];
    return typeof current === 'string' && typeof original === 'string'
      ? current.trim() !== original.trim()
      : current !== original;
  });

  return (
    textChanged ||
    serviceSignature(state.services) !== serviceSignature(baseline.services) ||
    serviceSignature(state.customSections) !== serviceSignature(baseline.customSections) ||
    recordSignature(state.standardSections as unknown as Record<string, unknown>) !==
      recordSignature(baseline.standardSections as unknown as Record<string, unknown>) ||
    recordSignature(state.conversionAddOns as unknown as Record<string, unknown>) !==
      recordSignature(baseline.conversionAddOns as unknown as Record<string, unknown>) ||
    // Mother Template v1.3.0 alignment fields (compared against the same untouched baselines).
    state.teamLayout !== baseline.teamLayout ||
    stableSignature(state.pagesItems) !== stableSignature(baseline.pagesItems) ||
    stableSignature(state.pageText) !== stableSignature(baseline.pageText) ||
    stableSignature(state.openingHoursStructured) !== stableSignature(baseline.openingHoursStructured) ||
    stableSignature(state.galleryItems) !== stableSignature(baseline.galleryItems) ||
    stableSignature(state.faqItems) !== stableSignature(baseline.faqItems) ||
    stableSignature(state.seasonalCampaigns) !== stableSignature(baseline.seasonalCampaigns)
  );
}

/**
 * True when editable design / content / structure fields differ from every known untouched
 * starting point of the selected industry: the preset defaults (new project / preset switch)
 * and the app's own initial state (first launch).
 */
export function hasCustomizedProjectData(state: SpecFormState): boolean {
  const pristineBaselines: SpecFormState[] = [
    createNewProjectState(state.industryCategory, state.businessTypeId),
  ];
  if (INITIAL_FORM_STATE.businessTypeId === state.businessTypeId) {
    pristineBaselines.push(INITIAL_FORM_STATE);
  }
  return pristineBaselines.every((baseline) => differsFromBaseline(state, baseline));
}

/**
 * Operation A — Change Industry Preset (Same Client / Same Project).
 * Preserves client identity & location fields.
 * Replaces industry-specific fields and clears previous-industry trust claims and review links/verification
 * to prevent cross-industry project data contamination.
 */
export function applyIndustryPreset(
  prev: SpecFormState,
  preset: IndustryPreset
): PresetSwitchResult {
  const notices: string[] = [];

  const hadPreviousTrustSignals = prev.trustSignals.trim().length > 0;
  const hadPreviousReviews =
    prev.reviewWidgetUrl.trim().length > 0 ||
    prev.reviewFallbackUrl.trim().length > 0 ||
    prev.reviewSource.trim().length > 0 ||
    prev.ratingValue.trim().length > 0 ||
    prev.reviewCount.trim().length > 0 ||
    prev.reviewRatingSummary.trim().length > 0;

  // Never silently overwrite the user's manually entered businessName
  const preservedBusinessName = prev.businessName;

  const seo = buildSeoTemplates(
    preset,
    preservedBusinessName,
    prev.addressLocality,
    prev.cityRegionCountry
  );

  if (hadPreviousTrustSignals) {
    notices.push('Previous industry trust claims were cleared for verification.');
  }
  if (hadPreviousReviews) {
    notices.push(
      'Previous review URLs, sources, and ratings were cleared to avoid cross-industry carryover.'
    );
  }

  const nextState: SpecFormState = {
    ...prev,
    // Updated industry metadata
    industryCategory: preset.categoryId,
    businessTypeId: preset.id,
    industryNiche: preset.industryNiche,
    schemaType: preset.schemaType,

    // Preserved client identity & project context
    businessName: preservedBusinessName,
    phone: prev.phone,
    email: prev.email,
    streetAddress: prev.streetAddress,
    addressLocality: prev.addressLocality,
    addressRegion: prev.addressRegion,
    postalCode: prev.postalCode,
    addressCountry: prev.addressCountry,
    cityRegionCountry: prev.cityRegionCountry,
    geoCoordinates: prev.geoCoordinates,
    languageLocale: prev.languageLocale,
    jurisdiction: prev.jurisdiction,
    projectMode: prev.projectMode,
    serviceAreas: prev.serviceAreas,
    publicAddressConfirmed: prev.publicAddressConfirmed,

    // Industry-specific defaults
    openingHours: preset.openingHours,
    emergencyAvailability: preset.emergencyAvailability,
    primaryColor: preset.primaryColor,
    secondarySurfaceColor: preset.secondarySurfaceColor,
    ctaAccentColor: preset.ctaAccentColor,
    backgroundColor: preset.backgroundColor,
    headingFont: preset.headingFont,
    bodyFont: preset.bodyFont,
    visualVibe: preset.visualVibe,
    services: preset.services.map((s, idx) => ({
      id: `preset-${preset.id}-svc-${idx + 1}`,
      title: s.title,
      description: s.description,
    })),
    customSections: preset.customSections.map((c, idx) => ({
      id: `preset-${preset.id}-custom-${idx + 1}`,
      title: c.title,
      description: c.description,
    })),
    pageTitle: seo.pageTitle,
    metaDescription: seo.metaDescription,

    // Clear previous-industry trust claims & review data/verification to prevent contamination
    trustSignals: '',
    trustSignalsVerified: false,
    reviewWidgetUrl: '',
    reviewFallbackUrl: '',
    reviewsVerified: false,
    reviewSource: '',
    reviewVerificationDate: '',
    ratingValue: '',
    reviewCount: '',
    reviewRatingSummary: '',
  };

  return { nextState, notices };
}

/**
 * Operation B — Create New Project.
 * Starts from clean DEMO defaults for a genuinely new customer/project,
 * clearing all previous client-specific data and resetting ALL verification flags to false.
 * publicAddressConfirmed ALWAYS defaults to false across all location models (sab, storefront, hybrid).
 */
export function createNewProjectState(
  categoryId: IndustryCategoryId = INITIAL_FORM_STATE.industryCategory,
  businessTypeId: string = INITIAL_FORM_STATE.businessTypeId
): SpecFormState {
  const preset =
    INDUSTRY_PRESETS.find((p) => p.id === businessTypeId) ??
    INDUSTRY_PRESETS.find((p) => p.categoryId === categoryId) ??
    INDUSTRY_PRESETS[0];

  const seo = buildSeoTemplates(preset, '', '', '');

  return {
    industryCategory: preset.categoryId,
    businessTypeId: preset.id,

    projectMode: 'demo',
    locationModel: preset.locationModel,
    publicAddressConfirmed: false,
    businessName: '',
    industryNiche: preset.industryNiche,
    schemaType: preset.schemaType,
    streetAddress: '',
    addressLocality: '',
    addressRegion: '',
    postalCode: '',
    addressCountry: '',
    geoCoordinates: '',
    cityRegionCountry: '',
    languageLocale: 'en-US',
    phone: '',
    email: '',
    openingHours: preset.openingHours,
    emergencyAvailability: preset.emergencyAvailability,
    serviceAreas: '',
    trustSignals: '',
    trustSignalsVerified: false,

    jurisdiction: 'na',

    visualDesignStyle: 'standard-local',
    primaryColor: preset.primaryColor,
    secondarySurfaceColor: preset.secondarySurfaceColor,
    ctaAccentColor: preset.ctaAccentColor,
    backgroundColor: preset.backgroundColor,
    headingFont: preset.headingFont,
    bodyFont: preset.bodyFont,
    visualVibe: preset.visualVibe,
    competitorNotes: '',

    pageArchitecture: 'single-page',
    standardSections: { ...DEFAULT_STANDARD_SECTIONS },
    services: preset.services.map((s, idx) => ({
      id: `preset-${preset.id}-svc-${idx + 1}`,
      title: s.title,
      description: s.description,
    })),
    customSections: preset.customSections.map((c, idx) => ({
      id: `preset-${preset.id}-custom-${idx + 1}`,
      title: c.title,
      description: c.description,
    })),

    conversionAddOns: { ...DEFAULT_CONVERSION_ADDONS },

    reviewMethod: 'cards',
    reviewWidgetUrl: '',
    reviewFallbackUrl: '',
    reviewsVerified: false,
    reviewSource: '',
    reviewVerificationDate: '',
    ratingValue: '',
    reviewCount: '',
    reviewRatingSummary: '',

    pageTitle: seo.pageTitle,
    metaDescription: seo.metaDescription,
    googleMapsEmbedUrl: '',
    formProvider: 'Web3Forms',
    formAccessKey: '',

    // --- Mother Template v1.3.0 alignment (Phase 1) ---
    timezone: '',
    tagline: '',
    heroHeadline: '',
    heroSubheadline: '',
    teamLayout: 'grid',
    pagesItems: createDefaultPagesItems(),
    pageText: {},
    serviceAreasStructured: [],
    openingHoursStructured: [],
    galleryItems: [],
    teamMembers: [],
    faqItems: [],
    seasonalCampaigns: [],
  };
}
