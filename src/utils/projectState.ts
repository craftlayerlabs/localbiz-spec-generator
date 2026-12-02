import {
  DEFAULT_STANDARD_SECTIONS,
  INDUSTRY_PRESETS,
  INITIAL_FORM_STATE,
} from '../data/presets';
import { DEFAULT_CONVERSION_ADDONS } from '../data/visualThemes';
import {
  IndustryCategoryId,
  IndustryPreset,
  LocationModel,
  SpecFormState,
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

  if (
    clientFields.some((v) => typeof v === 'string' && v.trim().length > 0) ||
    state.publicAddressConfirmed ||
    state.trustSignalsVerified ||
    state.reviewsVerified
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
      recordSignature(baseline.conversionAddOns as unknown as Record<string, unknown>)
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
  };
}
