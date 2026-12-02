import { INDUSTRY_CATEGORIES, INDUSTRY_PRESETS } from '../data/presets';
import {
  CustomSectionItem,
  ReviewMethod,
  ServiceItem,
  SpecFormState,
} from '../types/spec';
import {
  parseGeoCoordinates,
  parseStructuredOpeningHours,
} from './jsonLdBuilder';
import {
  isPlaceholderValue,
  validateAndNormalizePhone,
  validateEmail,
} from './validators';
import { APP_VERSION } from '../version';
import {
  FIELD_LIMITS,
  isSafeFontName,
  sanitizeFieldWithWarnings,
} from './textSanitizer';
import { invalidateStaleVerification } from './verificationRules';

/**
 * Editable business-specification schema permitted for AI export & import.
 * Strictly excludes internal app state, UI state, preset selectors, projectMode,
 * locationModel, jurisdiction, integration secrets, and all verification/confirmation flags.
 */
export interface AiImportTemplate {
  businessName: string;
  industryNiche: string;
  languageLocale: string;
  phone: string;
  email: string;
  openingHours: string;
  emergencyAvailability: string;
  serviceAreas: string;
  addressLocality: string;
  addressRegion: string;
  addressCountry: string;
  streetAddress?: string;
  postalCode?: string;
  geoCoordinates?: string;
  googleMapsEmbedUrl?: string;
  trustSignals: string;
  primaryColor: string;
  secondarySurfaceColor: string;
  ctaAccentColor: string;
  backgroundColor: string;
  headingFont: string;
  bodyFont: string;
  visualVibe: string;
  competitorNotes: string;
  services: ServiceItem[];
  customSections: CustomSectionItem[];
  reviewMethod: ReviewMethod;
  reviewWidgetUrl: string;
  reviewFallbackUrl: string;
  reviewSource: string;
  ratingValue: string;
  reviewCount: string;
  pageTitle: string;
  metaDescription: string;
  /**
   * Exchange metadata ONLY: short notes from the AI (e.g. "website could not be opened").
   * Shown as import warnings, never mapped to any form field.
   */
  sourceWarnings: string[];
}

export interface AiImportResult {
  ok: boolean;
  nextState?: SpecFormState;
  importedFieldsCount: number;
  warnings: string[];
  error?: string;
}

/**
 * Explicit allowlist of SpecFormState keys permitted to be imported from AI JSON.
 */
const ALLOWED_IMPORT_KEYS = new Set<keyof AiImportTemplate>([
  'businessName',
  'industryNiche',
  'languageLocale',
  'phone',
  'email',
  'openingHours',
  'emergencyAvailability',
  'serviceAreas',
  'addressLocality',
  'addressRegion',
  'addressCountry',
  'streetAddress',
  'postalCode',
  'geoCoordinates',
  'googleMapsEmbedUrl',
  'trustSignals',
  'primaryColor',
  'secondarySurfaceColor',
  'ctaAccentColor',
  'backgroundColor',
  'headingFont',
  'bodyFont',
  'visualVibe',
  'competitorNotes',
  'services',
  'customSections',
  'reviewMethod',
  'reviewWidgetUrl',
  'reviewFallbackUrl',
  'reviewSource',
  'ratingValue',
  'reviewCount',
  'pageTitle',
  'metaDescription',
]);

/**
 * Security-sensitive verification and confirmation flags that AI JSON can NEVER enable.
 */
const VERIFICATION_FLAG_KEYS = new Set([
  'publicAddressConfirmed',
  'reviewsVerified',
  'trustSignalsVerified',
]);

/**
 * App/config/privacy keys that external AI JSON must never modify.
 */
const PROTECTED_APP_KEYS = new Set([
  // Human-controlled: derived from the selected preset / entered by the person who verified reviews.
  'schemaType',
  'reviewVerificationDate',
  'industryCategory',
  'businessTypeId',
  'projectMode',
  'locationModel',
  'jurisdiction',
  'visualDesignStyle',
  'pageArchitecture',
  'standardSections',
  'conversionAddOns',
  'formProvider',
  'formAccessKey',
  'cityRegionCountry',
  'reviewRatingSummary',
]);

/**
 * Prototype-pollution keys explicitly rejected at every object level.
 */
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Fields that are strictly blocked in SAB mode to prevent private residential address exposure.
 */
const SAB_RESTRICTED_KEYS = new Set([
  'streetAddress',
  'postalCode',
  'geoCoordinates',
  'googleMapsEmbedUrl',
]);

const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;
const LOCALE_REGEX = /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const EXAMPLE_PHONE_DIGITS = new Set([
  '1234567890',
  '11234567890',
  '5555555555',
  '15555555555',
  '0000000000',
  '10000000000',
  '9999999999',
  '19999999999',
]);

const EXAMPLE_ADDRESS_PATTERNS = [
  /^123\s+main\b/i,
  /^123\s+example\b/i,
  /^456\s+example\b/i,
  /^123\s+any\s*street\b/i,
  /^000\s+/i,
];

function isAiPlaceholderText(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (isPlaceholderValue(trimmed)) return true;

  const lower = trimmed.toLowerCase();
  if (
    lower === 'pending' ||
    lower === 'unknown' ||
    lower === 'placeholder' ||
    lower === 'example' ||
    lower.includes('example.com') ||
    lower.includes('example.org') ||
    lower.includes('example.net')
  ) {
    return true;
  }

  return false;
}

function isExampleStreetAddress(raw: string): boolean {
  const trimmed = raw.trim();
  return EXAMPLE_ADDRESS_PATTERNS.some((pattern) => pattern.test(trimmed));
}

function isExamplePhoneNumber(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  return EXAMPLE_PHONE_DIGITS.has(digits);
}

function isValidHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || isAiPlaceholderText(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    if (
      !host ||
      host === 'example.com' ||
      host === 'www.example.com' ||
      host.endsWith('.example') ||
      host.endsWith('.example.com')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Strips a single surrounding Markdown code fence (```json ... ``` or ``` ... ```).
 * Does not attempt to repair malformed JSON.
 */
export function stripMarkdownCodeFence(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed.startsWith('```')) {
    return trimmed;
  }

  const multilineMatch = trimmed.match(/^```(?:json|JSON)?[ \t]*\r?\n([\s\S]*?)\r?\n```$/);
  if (multilineMatch) {
    return multilineMatch[1].trim();
  }

  const singleLineMatch = trimmed.match(/^```(?:json|JSON)?[ \t]+([\s\S]*?)[ \t]*```$/);
  if (singleLineMatch) {
    return singleLineMatch[1].trim();
  }

  return trimmed;
}

/**
 * Builds a blank, preset-aligned JSON template containing ONLY allowlisted editable
 * business-specification fields. Excludes all internal app/UI state and verification flags.
 */
export function buildAiImportTemplate(state: SpecFormState): AiImportTemplate {
  const preset = INDUSTRY_PRESETS.find((p) => p.id === state.businessTypeId);
  const isSAB = state.locationModel === 'sab';

  // The template must mirror what the person is currently editing. Preset values are only a
  // fallback for fields that are genuinely empty (never an override of the user's edits).
  const currentOrPreset = (current: string, presetValue: string | undefined): string =>
    current.trim().length > 0 ? current : (presetValue ?? current);

  const services: ServiceItem[] = (
    state.services.length > 0 ? state.services : (preset?.services ?? [])
  ).map((svc, idx) => ({
    id: `svc-${idx + 1}`,
    title: svc.title,
    description: svc.description,
  }));

  const customSections: CustomSectionItem[] = (
    state.customSections.length > 0 ? state.customSections : (preset?.customSections ?? [])
  ).map((sec, idx) => ({
    id: `custom-${idx + 1}`,
    title: sec.title,
    description: sec.description,
  }));

  const baseTemplate: AiImportTemplate = {
    businessName: '',
    industryNiche: currentOrPreset(state.industryNiche, preset?.industryNiche),
    languageLocale: state.languageLocale || 'en-US',
    phone: '',
    email: '',
    openingHours: '',
    emergencyAvailability: '',
    serviceAreas: '',
    addressLocality: '',
    addressRegion: '',
    addressCountry: '',
    trustSignals: '',
    primaryColor: currentOrPreset(state.primaryColor, preset?.primaryColor),
    secondarySurfaceColor: currentOrPreset(
      state.secondarySurfaceColor,
      preset?.secondarySurfaceColor
    ),
    ctaAccentColor: currentOrPreset(state.ctaAccentColor, preset?.ctaAccentColor),
    backgroundColor: currentOrPreset(state.backgroundColor, preset?.backgroundColor),
    headingFont: currentOrPreset(state.headingFont, preset?.headingFont),
    bodyFont: currentOrPreset(state.bodyFont, preset?.bodyFont),
    visualVibe: currentOrPreset(state.visualVibe, preset?.visualVibe),
    competitorNotes: '',
    services,
    customSections,
    reviewMethod: state.reviewMethod,
    reviewWidgetUrl: '',
    reviewFallbackUrl: '',
    reviewSource: '',
    ratingValue: '',
    reviewCount: '',
    pageTitle: '',
    metaDescription: '',
    sourceWarnings: [],
  };

  if (!isSAB) {
    return {
      businessName: baseTemplate.businessName,
      industryNiche: baseTemplate.industryNiche,
      languageLocale: baseTemplate.languageLocale,
      phone: baseTemplate.phone,
      email: baseTemplate.email,
      openingHours: baseTemplate.openingHours,
      emergencyAvailability: baseTemplate.emergencyAvailability,
      serviceAreas: baseTemplate.serviceAreas,
      streetAddress: '',
      addressLocality: baseTemplate.addressLocality,
      addressRegion: baseTemplate.addressRegion,
      postalCode: '',
      addressCountry: baseTemplate.addressCountry,
      geoCoordinates: '',
      googleMapsEmbedUrl: '',
      trustSignals: baseTemplate.trustSignals,
      primaryColor: baseTemplate.primaryColor,
      secondarySurfaceColor: baseTemplate.secondarySurfaceColor,
      ctaAccentColor: baseTemplate.ctaAccentColor,
      backgroundColor: baseTemplate.backgroundColor,
      headingFont: baseTemplate.headingFont,
      bodyFont: baseTemplate.bodyFont,
      visualVibe: baseTemplate.visualVibe,
      competitorNotes: baseTemplate.competitorNotes,
      services: baseTemplate.services,
      customSections: baseTemplate.customSections,
      reviewMethod: baseTemplate.reviewMethod,
      reviewWidgetUrl: baseTemplate.reviewWidgetUrl,
      reviewFallbackUrl: baseTemplate.reviewFallbackUrl,
      reviewSource: baseTemplate.reviewSource,
      ratingValue: baseTemplate.ratingValue,
      reviewCount: baseTemplate.reviewCount,
      pageTitle: baseTemplate.pageTitle,
      metaDescription: baseTemplate.metaDescription,
      sourceWarnings: baseTemplate.sourceWarnings,
    };
  }

  return baseTemplate;
}

/**
 * Generates a ready-to-copy AI Auto-Fill prompt tailored to the currently selected
 * industry preset, project mode, and operating location model.
 */
export function buildAiFillPrompt(state: SpecFormState): string {
  const category = INDUSTRY_CATEGORIES.find((c) => c.id === state.industryCategory);
  const preset = INDUSTRY_PRESETS.find((p) => p.id === state.businessTypeId);
  const template = buildAiImportTemplate(state);
  const isSAB = state.locationModel === 'sab';

  const locationModelDescription =
    state.locationModel === 'sab'
      ? 'Service-Area Business (SAB — private/residential street address MUST NOT be included)'
      : state.locationModel === 'storefront'
        ? 'Storefront Business (public walk-in address — requires human confirmation in CraftLayer)'
        : 'Hybrid Business (public storefront + mobile service area — address requires human confirmation in CraftLayer)';

  const projectModeDescription =
    state.projectMode === 'demo'
      ? 'DEMO / Pitch Prototype'
      : 'LIVE Production Client';

  const presetServiceTitles = template.services.map((s) => s.title).join(', ');

  const humanConfirmationFields = isSAB
    ? '`trustSignals`, `ratingValue`, `reviewCount`, `reviewSource`'
    : '`streetAddress`, `postalCode`, `geoCoordinates`, `googleMapsEmbedUrl`, `trustSignals`, `ratingValue`, `reviewCount`, `reviewSource`';

  return `You are extracting verified business details for **CraftLayer (LocalBiz Spec Generator v${APP_VERSION})** so I can import the JSON directly into my website specification form.

## Selected Preset Context
- **Industry Category**: ${category?.label ?? state.industryCategory}
- **Business Type**: ${preset?.label ?? state.businessTypeId}
- **Schema.org \`@type\`** (fixed by the preset; do NOT include \`schemaType\` in your JSON): ${state.schemaType || preset?.schemaType || 'LocalBusiness'}
- **Project Mode**: ${projectModeDescription}
- **Operating Location Model**: ${locationModelDescription}
- **Suggested Preset Services**: ${presetServiceTitles || 'None'}

## Strict Anti-Hallucination & Data Integrity Rules
1. Use ONLY information explicitly provided in my notes, documents, or accessible official business sources (website, Google Business Profile, official directory listing).
2. If you cannot access a URL I provide, do NOT guess or invent details. Instead add one short note to the \`sourceWarnings\` array in the JSON (for example \`"Website URL could not be retrieved"\`).
3. NEVER invent business facts. NEVER fabricate phone numbers, email addresses, licenses, certifications, years in business, guarantees, coordinates, ratings, review counts, addresses, or opening hours.
4. Leave any unknown or unverified field as an empty string \`""\`. For \`services\`, \`customSections\`, colors, fonts, and \`visualVibe\`, keep the values already shown in the template unless my notes clearly provide different ones.
5. NEVER use placeholder strings such as \`"TBD"\`, \`"PENDING"\`, \`"N/A"\`, \`".example"\` domains, fake phone numbers (e.g. \`123-456-7890\`), or example addresses (e.g. \`"123 Main Street"\`).
6. Distinguish verified facts from missing or uncertain details; omit uncertain claims rather than guessing.
7. NEVER claim that a license, credential, address, review, or rating is verified unless the supplied evidence directly supports it.
8. Keep ALL verification and confirmation flags set to \`false\` (do NOT add \`publicAddressConfirmed: true\`, \`reviewsVerified: true\`, or \`trustSignalsVerified: true\`).
9. Separate normal structured business hours in \`openingHours\` (Schema.org format like \`"Mo-Fr 08:00-17:00, Sa 09:00-13:00"\` or \`"Mo,We,Fr 09:00-17:00"\`) from after-hours/emergency prose in \`emergencyAvailability\`.
10. Use discrete structured address fields (\`addressLocality\`, \`addressRegion\`, \`addressCountry\`${isSAB ? '' : ', `streetAddress`, `postalCode`'}) — NEVER combine city, state, and country into one field.${isSAB ? ' Because this is a Service-Area Business (SAB), do NOT include any private/residential street address, postal code, map pin, or geo coordinates.' : ''}
11. Fields requiring explicit human confirmation after import: ${humanConfirmationFields}.
12. Preserve the exact JSON structure and field names below. Do NOT add \`schemaType\` or \`reviewVerificationDate\` (the person controls them). Return **one single valid JSON object inside a \`\`\`json code block** with no explanatory text outside the code block; put any notes about missing, inaccessible, or uncertain sources ONLY in the \`sourceWarnings\` array (never in other fields).

## Target JSON Template (Fill With Supplied Business Facts Only)
\`\`\`json
${JSON.stringify(template, null, 2)}
\`\`\`

## Client Source Information (Paste URL or Business Notes Below)
[PASTE CLIENT WEBSITE URL, GOOGLE BUSINESS PROFILE DETAILS, OR BUSINESS NOTES HERE]`;
}

function normalizeCollectionItems<T extends { id: string; title: string; description: string }>(
  rawValue: unknown,
  fieldName: 'services' | 'customSections',
  idPrefix: string,
  warnings: string[]
): T[] | null {
  if (!Array.isArray(rawValue)) {
    warnings.push(`Skipped "${fieldName}": expected an array of objects.`);
    return null;
  }

  if (rawValue.length === 0) {
    return null;
  }

  if (rawValue.length > FIELD_LIMITS.collectionItems) {
    warnings.push(
      `"${fieldName}" had ${rawValue.length} items; only the first ${FIELD_LIMITS.collectionItems} were imported.`
    );
  }

  const normalized: T[] = [];
  const usedIds = new Set<string>();

  for (let i = 0; i < Math.min(rawValue.length, FIELD_LIMITS.collectionItems); i += 1) {
    const entry = rawValue[i];
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
      warnings.push(`Skipped invalid item at ${fieldName}[${i}]: expected an object.`);
      continue;
    }

    const record = entry as Record<string, unknown>;
    const entryKeys = Object.getOwnPropertyNames(record);
    if (entryKeys.some((k) => DANGEROUS_KEYS.has(k))) {
      warnings.push(`Skipped unsafe item at ${fieldName}[${i}] containing forbidden keys.`);
      continue;
    }

    const rawTitle =
      typeof record.title === 'string'
        ? sanitizeFieldWithWarnings(
            record.title,
            `${fieldName}[${i}].title`,
            FIELD_LIMITS.collectionTitle,
            warnings
          )
        : '';
    if (!rawTitle || isAiPlaceholderText(rawTitle)) {
      warnings.push(
        `Skipped ${fieldName}[${i}]: missing or placeholder title.`
      );
      continue;
    }

    const rawDesc =
      typeof record.description === 'string'
        ? sanitizeFieldWithWarnings(
            record.description,
            `${fieldName}[${i}].description`,
            FIELD_LIMITS.collectionDescription,
            warnings
          )
        : '';
    const cleanDesc = isAiPlaceholderText(rawDesc) ? '' : rawDesc;

    const rawId =
      typeof record.id === 'string'
        ? record.id.trim().replace(/[^a-zA-Z0-9_-]/g, '')
        : '';

    let finalId = rawId;
    if (!finalId || usedIds.has(finalId)) {
      let counter = normalized.length + 1;
      while (usedIds.has(`${idPrefix}-${counter}`)) {
        counter += 1;
      }
      finalId = `${idPrefix}-${counter}`;
    }
    usedIds.add(finalId);

    normalized.push({
      id: finalId,
      title: rawTitle,
      description: cleanDesc,
    } as T);
  }

  if (normalized.length === 0) {
    warnings.push(`No valid entries found in "${fieldName}"; kept existing items.`);
    return null;
  }

  return normalized;
}

function areCollectionsEqual(
  a: Array<{ id: string; title: string; description: string }>,
  b: Array<{ id: string; title: string; description: string }>
): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (
      a[i].title !== b[i].title ||
      a[i].description !== b[i].description
    ) {
      return false;
    }
  }
  return true;
}

function normalizeCommaSeparatedField(
  rawValue: unknown,
  fieldName: string,
  warnings: string[]
): string | null {
  let candidates: string[];

  if (typeof rawValue === 'string') {
    if (!rawValue.trim()) return null;
    candidates = rawValue.split(',');
  } else if (Array.isArray(rawValue)) {
    candidates = rawValue.filter((item): item is string => typeof item === 'string');
  } else {
    warnings.push(`Skipped "${fieldName}": expected a string or array of strings.`);
    return null;
  }

  const nonEmpty = candidates.filter((c) => c.trim().length > 0);
  if (nonEmpty.length > FIELD_LIMITS.listItems) {
    warnings.push(
      `"${fieldName}" had ${nonEmpty.length} entries; only the first ${FIELD_LIMITS.listItems} were imported.`
    );
  }

  // Cap BEFORE sanitizing so a huge array cannot generate hundreds of warnings.
  const parts = nonEmpty
    .slice(0, FIELD_LIMITS.listItems)
    .map((p) => sanitizeFieldWithWarnings(p, fieldName, FIELD_LIMITS.listItem, warnings))
    // commas inside an array item would break the comma-separated format
    .map((p) => p.replace(/,/g, ' ').replace(/\s{2,}/g, ' ').trim())
    .filter((p) => p.length > 0 && !isAiPlaceholderText(p));

  if (parts.length === 0) {
    if (candidates.length > 0) {
      warnings.push(`Ignored invalid or placeholder values in "${fieldName}".`);
    }
    return null;
  }

  return parts.join(', ');
}

/**
 * Builds an explicit warning when an imported list REPLACES a non-empty current list
 * (services / custom sections are replaced as a whole, never merged).
 */
function buildCollectionReplacementWarning(
  fieldName: string,
  current: { title: string }[],
  imported: { title: string }[]
): string | null {
  if (current.length === 0) return null;

  const importedTitles = new Set(imported.map((item) => item.title.trim().toLowerCase()));
  const dropped = current
    .map((item) => item.title.trim())
    .filter((title) => title.length > 0 && !importedTitles.has(title.toLowerCase()));

  let message = `"${fieldName}" was replaced as a whole: ${current.length} current item(s) → ${imported.length} imported item(s).`;
  if (dropped.length > 0) {
    const shown = dropped.slice(0, 5).join(', ');
    const more = dropped.length > 5 ? `, +${dropped.length - 5} more` : '';
    message += ` Not in the imported list: ${shown}${more}.`;
  }
  return message;
}

/**
 * Safely parses, allowlist-filters, validates, and merges external AI-generated JSON
 * onto `currentState` without mutating `currentState`.
 *
 * `importedFieldsCount` counts ONLY allowlisted editable fields whose validated value
 * was actually applied and changed compared to `currentState`.
 */
export function parseAndValidateAiJson(
  rawInput: string,
  currentState: SpecFormState
): AiImportResult {
  const warnings: string[] = [];

  if (typeof rawInput !== 'string' || rawInput.trim().length === 0) {
    return {
      ok: false,
      importedFieldsCount: 0,
      warnings,
      error: 'Please paste a JSON response or load a .json file before importing.',
    };
  }

  const cleaned = stripMarkdownCodeFence(rawInput);

  let parsedRaw: unknown;
  try {
    parsedRaw = JSON.parse(cleaned);
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Syntax error';
    return {
      ok: false,
      importedFieldsCount: 0,
      warnings,
      error: `Invalid JSON: ${detail}. Copy only the JSON object returned by the AI assistant.`,
    };
  }

  if (!parsedRaw || typeof parsedRaw !== 'object' || Array.isArray(parsedRaw)) {
    return {
      ok: false,
      importedFieldsCount: 0,
      warnings,
      error: 'Imported JSON must be a single JSON object (e.g. { "businessName": "..." }).',
    };
  }

  const source = parsedRaw as Record<string, unknown>;
  const ownKeys = Object.getOwnPropertyNames(source);
  const isSAB = currentState.locationModel === 'sab';

  const nextState: SpecFormState = {
    ...currentState,
    standardSections: { ...currentState.standardSections },
    conversionAddOns: { ...currentState.conversionAddOns },
    services: currentState.services.map((s) => ({ ...s })),
    customSections: currentState.customSections.map((c) => ({ ...c })),
  };

  let importedFieldsCount = 0;

  const setStringField = <K extends keyof SpecFormState>(
    key: K,
    nextVal: string
  ) => {
    if (nextState[key] !== nextVal) {
      nextState[key] = nextVal as SpecFormState[K];
      importedFieldsCount += 1;
    }
  };

  // First pass: check languageLocale if valid so phone normalization uses it accurately
  let effectiveLocale = currentState.languageLocale;
  if (Object.prototype.hasOwnProperty.call(source, 'languageLocale')) {
    const candidate = source.languageLocale;
    if (typeof candidate === 'string') {
      const trimmed = candidate.trim();
      if (trimmed && !isAiPlaceholderText(trimmed) && LOCALE_REGEX.test(trimmed)) {
        effectiveLocale = trimmed;
      }
    }
  }

  for (const key of ownKeys) {
    // 1. Prototype-pollution defense
    if (DANGEROUS_KEYS.has(key)) {
      warnings.push(`Blocked unsafe key "${key}" for security.`);
      continue;
    }

    const value = source[key];

    // 2. Verification / confirmation flags — NEVER allow AI to set true
    if (VERIFICATION_FLAG_KEYS.has(key)) {
      if (value === true) {
        warnings.push(
          `Blocked "${key}: true" — AI imports cannot self-verify credentials, reviews, or public addresses.`
        );
      }
      continue;
    }

    // 3. Protected app/config/privacy fields
    if (PROTECTED_APP_KEYS.has(key)) {
      warnings.push(
        `Ignored protected application/privacy field "${key}" to preserve your current preset and safety settings.`
      );
      continue;
    }

    // 3b. Exchange metadata: AI notes about its sources. Surfaced as warnings ONLY,
    // never mapped to a form field and never counted as an imported field.
    if (key === 'sourceWarnings') {
      if (Array.isArray(value)) {
        const notes = value
          .filter((note): note is string => typeof note === 'string')
          .slice(0, FIELD_LIMITS.sourceWarnings);
        for (const note of notes) {
          const clean = sanitizeFieldWithWarnings(
            note,
            'sourceWarnings',
            FIELD_LIMITS.sourceWarningLength,
            warnings
          );
          if (clean && !isAiPlaceholderText(clean)) {
            warnings.push(`AI source note: ${clean}`);
          }
        }
      } else if (value !== null && value !== undefined && value !== '') {
        warnings.push('Skipped "sourceWarnings": expected an array of short text notes.');
      }
      continue;
    }

    // 4. Unknown keys
    if (!ALLOWED_IMPORT_KEYS.has(key as keyof AiImportTemplate)) {
      warnings.push(`Ignored unknown field "${key}".`);
      continue;
    }

    // Null or undefined values never overwrite existing state
    if (value === null || value === undefined) {
      continue;
    }

    // 5. SAB privacy enforcement
    if (isSAB && SAB_RESTRICTED_KEYS.has(key)) {
      const hasContent = typeof value === 'string' && value.trim().length > 0;
      if (hasContent) {
        warnings.push(
          `Blocked "${key}" because Service-Area Business (SAB) mode protects private residential addresses.`
        );
      }
      continue;
    }

    const typedKey = key as keyof AiImportTemplate;

    // 6. Field-specific validation & normalization
    switch (typedKey) {
      case 'services': {
        const normalized = normalizeCollectionItems<ServiceItem>(
          value,
          'services',
          'ai-svc',
          warnings
        );
        if (normalized && !areCollectionsEqual(nextState.services, normalized)) {
          const replacement = buildCollectionReplacementWarning(
            'services',
            nextState.services,
            normalized
          );
          if (replacement) warnings.push(replacement);
          nextState.services = normalized;
          importedFieldsCount += 1;
        }
        break;
      }

      case 'customSections': {
        const normalized = normalizeCollectionItems<CustomSectionItem>(
          value,
          'customSections',
          'ai-custom',
          warnings
        );
        if (normalized && !areCollectionsEqual(nextState.customSections, normalized)) {
          const replacement = buildCollectionReplacementWarning(
            'customSections',
            nextState.customSections,
            normalized
          );
          if (replacement) warnings.push(replacement);
          nextState.customSections = normalized;
          importedFieldsCount += 1;
        }
        break;
      }

      case 'phone': {
        if (typeof value !== 'string') {
          warnings.push('Skipped "phone": expected a string.');
          break;
        }
        const trimmed = value.trim();
        if (!trimmed) break;
        if (isAiPlaceholderText(trimmed) || isExamplePhoneNumber(trimmed)) {
          warnings.push('Skipped placeholder/example phone number.');
          break;
        }
        const check = validateAndNormalizePhone(
          trimmed,
          currentState.jurisdiction,
          effectiveLocale
        );
        if (!check.isValid) {
          warnings.push(check.warning ?? 'Skipped invalid phone number.');
          break;
        }
        setStringField('phone', trimmed);
        break;
      }

      case 'email': {
        if (typeof value !== 'string') {
          warnings.push('Skipped "email": expected a string.');
          break;
        }
        const trimmed = value.trim();
        if (!trimmed) break;
        if (isAiPlaceholderText(trimmed)) {
          warnings.push('Skipped placeholder/example email address.');
          break;
        }
        const check = validateEmail(trimmed);
        if (!check.isValid || !check.normalized) {
          warnings.push(check.warning ?? 'Skipped malformed email address.');
          break;
        }
        setStringField('email', check.normalized);
        break;
      }

      case 'geoCoordinates': {
        if (typeof value !== 'string') {
          warnings.push('Skipped "geoCoordinates": expected a "latitude, longitude" string.');
          break;
        }
        const trimmed = value.trim();
        if (!trimmed) break;
        if (isAiPlaceholderText(trimmed)) {
          warnings.push('Skipped placeholder value in "geoCoordinates".');
          break;
        }
        const geo = parseGeoCoordinates(trimmed);
        if (geo.warning || !geo.coordinates) {
          warnings.push(geo.warning ?? 'Skipped invalid geo coordinates.');
          break;
        }
        const normalizedGeo = `${geo.coordinates.latitude}, ${geo.coordinates.longitude}`;
        if (nextState.geoCoordinates !== normalizedGeo) {
          nextState.geoCoordinates = normalizedGeo;
          importedFieldsCount += 1;
        }
        break;
      }

      case 'streetAddress': {
        if (typeof value !== 'string') {
          warnings.push('Skipped "streetAddress": expected a string.');
          break;
        }
        const trimmed = sanitizeFieldWithWarnings(
          value,
          'streetAddress',
          FIELD_LIMITS.streetAddress,
          warnings
        );
        if (!trimmed) break;
        if (isAiPlaceholderText(trimmed) || isExampleStreetAddress(trimmed)) {
          warnings.push('Skipped placeholder/example street address.');
          break;
        }
        if (nextState.streetAddress !== trimmed) {
          nextState.streetAddress = trimmed;
          importedFieldsCount += 1;
        }
        break;
      }

      case 'openingHours': {
        if (typeof value !== 'string') {
          warnings.push('Skipped "openingHours": expected a string.');
          break;
        }
        const trimmed = value.trim();
        if (!trimmed) break;
        if (isAiPlaceholderText(trimmed)) {
          warnings.push('Skipped placeholder value in "openingHours".');
          break;
        }
        const parsedHours = parseStructuredOpeningHours(trimmed);
        if (parsedHours.validEntries.length === 0) {
          warnings.push(
            'Skipped malformed "openingHours": use Schema.org format like "Mo-Fr 08:00-17:00" and place emergency info in "emergencyAvailability".'
          );
          break;
        }
        if (parsedHours.unparsedEntries.length > 0) {
          warnings.push(
            `Imported structured opening hours, omitting unstructured fragments (${parsedHours.unparsedEntries
              .map((e) => `"${e}"`)
              .join(', ')}).`
          );
        }
        const cleanHours = [
          ...parsedHours.validEntries,
          ...parsedHours.closedEntries,
        ].join(', ');
        setStringField('openingHours', cleanHours);
        break;
      }

      case 'serviceAreas': {
        const normalized = normalizeCommaSeparatedField(value, 'serviceAreas', warnings);
        if (normalized) {
          setStringField('serviceAreas', normalized);
        }
        break;
      }

      case 'trustSignals': {
        const normalized = normalizeCommaSeparatedField(value, 'trustSignals', warnings);
        if (normalized) {
          if (nextState.trustSignals !== normalized) {
            nextState.trustSignals = normalized;
            importedFieldsCount += 1;
          }
        }
        break;
      }

      case 'languageLocale': {
        if (typeof value !== 'string') {
          warnings.push('Skipped "languageLocale": expected a string.');
          break;
        }
        const trimmed = value.trim();
        if (!trimmed) break;
        if (isAiPlaceholderText(trimmed) || !LOCALE_REGEX.test(trimmed)) {
          warnings.push(`Skipped invalid language locale "${trimmed}".`);
          break;
        }
        setStringField('languageLocale', trimmed);
        break;
      }

      case 'primaryColor':
      case 'secondarySurfaceColor':
      case 'ctaAccentColor':
      case 'backgroundColor': {
        if (typeof value !== 'string') {
          warnings.push(`Skipped "${typedKey}": expected a #RRGGBB hex string.`);
          break;
        }
        const trimmed = value.trim().toUpperCase();
        if (!trimmed) break;
        if (!HEX_COLOR_REGEX.test(trimmed)) {
          warnings.push(`Skipped invalid hex color "${value}" for "${typedKey}".`);
          break;
        }
        setStringField(typedKey, trimmed);
        break;
      }

      case 'reviewMethod': {
        if (value !== 'widget' && value !== 'cards') {
          warnings.push('Skipped "reviewMethod": must be "widget" or "cards".');
          break;
        }
        setStringField('reviewMethod', value);
        break;
      }

      case 'reviewWidgetUrl':
      case 'reviewFallbackUrl':
      case 'googleMapsEmbedUrl': {
        if (typeof value !== 'string') {
          warnings.push(`Skipped "${typedKey}": expected an https:// URL string.`);
          break;
        }
        const trimmed = value.trim();
        if (!trimmed) break;
        if (trimmed.length > FIELD_LIMITS.url || !isValidHttpUrl(trimmed)) {
          warnings.push(`Skipped invalid or placeholder URL in "${typedKey}".`);
          break;
        }
        setStringField(typedKey, trimmed);
        break;
      }

      case 'reviewSource': {
        if (typeof value !== 'string') {
          warnings.push('Skipped "reviewSource": expected a string.');
          break;
        }
        const trimmed = sanitizeFieldWithWarnings(
          value,
          'reviewSource',
          FIELD_LIMITS.reviewSource,
          warnings
        );
        if (!trimmed) break;
        if (isAiPlaceholderText(trimmed)) {
          warnings.push('Skipped placeholder value in "reviewSource".');
          break;
        }
        if (/^https?:\/\//i.test(trimmed) && !isValidHttpUrl(trimmed)) {
          warnings.push('Skipped invalid URL in "reviewSource".');
          break;
        }
        if (nextState.reviewSource !== trimmed) {
          nextState.reviewSource = trimmed;
          importedFieldsCount += 1;
        }
        break;
      }

      case 'ratingValue': {
        const rawStr =
          typeof value === 'number'
            ? String(value)
            : typeof value === 'string'
              ? value.trim()
              : null;
        if (rawStr === null) {
          warnings.push('Skipped "ratingValue": expected a numeric score between 1.0 and 5.0.');
          break;
        }
        if (!rawStr) break;
        if (isAiPlaceholderText(rawStr)) {
          warnings.push('Skipped placeholder value in "ratingValue".');
          break;
        }
        const parsedNum = Number(rawStr);
        if (!Number.isFinite(parsedNum) || parsedNum < 1 || parsedNum > 5) {
          warnings.push(
            `Skipped invalid "ratingValue" ("${rawStr}"): must be between 1.0 and 5.0.`
          );
          break;
        }
        const cleanRating = String(Math.round(parsedNum * 10) / 10);
        if (nextState.ratingValue !== cleanRating) {
          nextState.ratingValue = cleanRating;
          importedFieldsCount += 1;
        }
        break;
      }

      case 'reviewCount': {
        const rawStr =
          typeof value === 'number'
            ? String(value)
            : typeof value === 'string'
              ? value.trim()
              : null;
        if (rawStr === null) {
          warnings.push('Skipped "reviewCount": expected a whole positive integer.');
          break;
        }
        if (!rawStr) break;
        if (isAiPlaceholderText(rawStr)) {
          warnings.push('Skipped placeholder value in "reviewCount".');
          break;
        }
        if (!/^\d+$/.test(rawStr) || Number(rawStr) < 1) {
          warnings.push(
            `Skipped invalid "reviewCount" ("${rawStr}"): must be a positive whole number.`
          );
          break;
        }
        if (nextState.reviewCount !== rawStr) {
          nextState.reviewCount = rawStr;
          importedFieldsCount += 1;
        }
        break;
      }

      case 'businessName':
      case 'industryNiche':
      case 'emergencyAvailability':
      case 'addressLocality':
      case 'addressRegion':
      case 'postalCode':
      case 'addressCountry':
      case 'headingFont':
      case 'bodyFont':
      case 'visualVibe':
      case 'competitorNotes':
      case 'pageTitle':
      case 'metaDescription': {
        if (typeof value !== 'string') {
          warnings.push(`Skipped "${typedKey}": expected a string.`);
          break;
        }
        // Fonts are validated on the RAW value (before sanitizing), so a character the
        // sanitizer would rewrite (e.g. a backtick) can never become an accepted one.
        if ((typedKey === 'headingFont' || typedKey === 'bodyFont') && value.trim()) {
          const rawFont = value.trim();
          if (isAiPlaceholderText(rawFont)) {
            warnings.push(`Skipped placeholder value in "${typedKey}".`);
            break;
          }
          if (!isSafeFontName(rawFont)) {
            warnings.push(
              `Skipped "${typedKey}": font names may only contain letters, digits, spaces, dots, hyphens and underscores (max 60 characters).`
            );
            break;
          }
        }
        const trimmed = sanitizeFieldWithWarnings(
          value,
          typedKey,
          FIELD_LIMITS[typedKey as keyof typeof FIELD_LIMITS] as number,
          warnings
        );
        if (!trimmed) break;
        if (isAiPlaceholderText(trimmed)) {
          warnings.push(`Skipped placeholder value in "${typedKey}".`);
          break;
        }
        setStringField(typedKey, trimmed);
        break;
      }
    }
  }

  // Enforce verification invariants strictly after merge.
  // Central rule (shared with manual edits): if ANY data a confirmation depends on changed,
  // that confirmation is cleared - not only street address / coordinates.
  const verification = invalidateStaleVerification(currentState, nextState);
  const finalState: SpecFormState = verification.state;

  if (isSAB) {
    finalState.publicAddressConfirmed = false;
  } else if (verification.changed.publicAddressConfirmed) {
    finalState.publicAddressConfirmed = false;
    warnings.push(
      'Imported address / location details (street, postal code, coordinates, map URL, city/region/country) require explicit public disclosure confirmation in Section 01.'
    );
  }

  if (verification.changed.trustSignalsVerified) {
    finalState.trustSignalsVerified = false;
    warnings.push(
      'Imported trust signals / credentials remain unverified until confirmed with client documentation in Section 01.'
    );
  }

  if (verification.changed.reviewsVerified) {
    finalState.reviewsVerified = false;
    warnings.push(
      'Imported review / rating fields remain unverified until confirmed against an official source in Section 06.'
    );
  }

  if (importedFieldsCount === 0) {
    return {
      ok: false,
      importedFieldsCount: 0,
      warnings,
      error:
        'No valid new fields were found to import. Check any warnings below or supply populated business fields.',
    };
  }

  return {
    ok: true,
    nextState: finalState,
    importedFieldsCount,
    warnings,
  };
}
