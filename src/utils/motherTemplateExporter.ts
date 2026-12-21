import {
  MOTHER_TEMPLATE_SCHEMA_TYPES,
  MOTHER_TEMPLATE_VERSION,
  PAGE_IDS,
  createDefaultPagesItems,
} from '../data/motherTemplate';
import { INDUSTRY_PRESETS } from '../data/presets';
import { CONVERSION_ADDONS, getTemplateThemeId } from '../data/visualThemes';
import type {
  ConversionAddOnsState,
  FormProvider,
  LocationModel,
  MotherTemplateSchemaType,
  OpeningHoursEntry,
  PageArchitecture,
  PageId,
  PageRegistryItem,
  PageTextEntry,
  PageTextMap,
  ProjectMode,
  SpecFormState,
} from '../types/spec';
import { APP_VERSION } from '../version';
import { parseGeoCoordinates } from './jsonLdBuilder';
import {
  findConflictingOpeningHoursDays,
  parseOpeningHours,
  sanitizeStructuredOpeningHours,
} from './openingHoursConverter';
import { ensureTemplateFields, parseServiceAreasText } from './projectState';
import {
  isPlaceholderValue,
  validateAndNormalizePhone,
  validateEmail,
  validateFormConfig,
} from './validators';

export interface DeploymentEnvGuidance {
  provider: FormProvider;
  envVarName: string;
  actionRequired: boolean;
  instructions: string;
}

export interface CraftLayerManifest {
  schemaVersion: '1.0';
  generatorVersion: string;
  motherTemplateVersion: string;
  mode: ProjectMode;
  locationModel: LocationModel;
  pageArchitecture: PageArchitecture;
  files: string[];
}

export interface MotherTemplateExportOptions {
  /** Site origin URL required in live mode (e.g. "https://clientdomain.com"). */
  canonicalUrl?: string;
}

export interface MotherTemplateExportResult {
  ok: boolean;
  mode: ProjectMode;
  templateVersion: string;
  systemConfig: Record<string, unknown>;
  siteData: Record<string, unknown>;
  manifest: CraftLayerManifest;
  systemConfigJson: string;
  siteDataJson: string;
  manifestJson: string;
  errors: string[];
  warnings: string[];
  deploymentEnvGuidance: DeploymentEnvGuidance;
}

const HEX_COLOR_REGEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const BRAND_ASSET_REGEX = /^\/brand\/.+\.(?:svg|png|webp|jpe?g)$/i;
const MM_DD_REGEX = /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const YYYY_MM_DD_REGEX = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const ACCENT_ICONS = new Set(['none', 'tag', 'snowflake', 'pumpkin', 'sparkles']);

const BUNDLED_TEMPLATE_FONTS = new Set([
  'Plus Jakarta Sans',
  'Public Sans',
  'JetBrains Mono',
  'Cormorant Garamond',
]);
const SYSTEM_FONTS = new Set([
  'Georgia',
  'system-ui',
  'serif',
  'sans-serif',
  'monospace',
]);

const PLACEHOLDER_HOSTS = ['localhost', 'example.com', 'example.org', 'example.net'];
const PLACEHOLDER_HOST_SUFFIXES = ['.example', '.test', '.invalid', '.localhost', '.local'];
const UNVERIFIED_DRAFT_MARKER_REGEX =
  /\(\s*verify\s+with\s+client\s*\)|\b(?:verify\s+with\s+client|tbd|todo|fixme)\b/i;

function findUnverifiedDraftMarker(value: string): string | null {
  const match = (value ?? '').match(UNVERIFIED_DRAFT_MARKER_REGEX);
  return match ? match[0] : null;
}

const DEFAULT_PAGE_LABELS: Record<PageId, string> = {
  home: 'Home',
  services: 'Services',
  about: 'About',
  team: 'Our Team',
  reviews: 'Reviews',
  gallery: 'Recent Work',
  faq: 'FAQ',
  'service-areas': 'Service Areas',
  contact: 'Contact',
};

const DAYS_IN_MONTH: Record<number, number> = {
  1: 31,
  2: 29,
  3: 31,
  4: 30,
  5: 31,
  6: 30,
  7: 31,
  8: 31,
  9: 30,
  10: 31,
  11: 30,
  12: 31,
};

function isSafeRelativeAssetPath(value: string): boolean {
  return !value.includes('//') && !value.includes('\\') && !value.includes('..');
}

function isPlaceholderHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, '');
  if (
    PLACEHOLDER_HOSTS.some(
      (placeholder) => host === placeholder || host.endsWith(`.${placeholder}`),
    )
  ) {
    return true;
  }
  return PLACEHOLDER_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix));
}

function normalizeIanaTimezone(value: string): string | null {
  const trimmed = (value ?? '').trim();
  if (!trimmed) return null;
  try {
    const resolved = new Intl.DateTimeFormat('en-CA', { timeZone: trimmed }).resolvedOptions()
      .timeZone;
    return resolved || trimmed;
  } catch {
    return null;
  }
}

function isValidCalendarDate(value: string): boolean {
  if (MM_DD_REGEX.test(value)) {
    const [m, d] = value.split('-').map(Number);
    return d <= (DAYS_IN_MONTH[m] ?? 0);
  }
  if (YYYY_MM_DD_REGEX.test(value)) {
    const [y, m, d] = value.split('-').map(Number);
    const candidate = new Date(Date.UTC(y, m - 1, d));
    return (
      candidate.getUTCFullYear() === y &&
      candidate.getUTCMonth() === m - 1 &&
      candidate.getUTCDate() === d
    );
  }
  return false;
}

function slugify(input: string, fallback: string): string {
  const slug = input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug.length > 0 ? slug : fallback;
}

function sanitizeHex(raw: string, fallback: string, fieldName: string, warnings: string[]): string {
  const trimmed = (raw ?? '').trim();
  if (HEX_COLOR_REGEX.test(trimmed)) return trimmed;
  warnings.push(`Invalid hex color for "${fieldName}" ("${trimmed}"); fell back to "${fallback}".`);
  return fallback;
}

function resolveTemplateFont(
  raw: string,
  fallback: string,
  label: string,
  warnings: string[],
): string {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return fallback;
  const family = trimmed.replace(/ Variable$/, '').replace(/^"|"$/g, '').split(',')[0]!.trim();
  if (BUNDLED_TEMPLATE_FONTS.has(family) || SYSTEM_FONTS.has(family)) {
    return trimmed;
  }
  warnings.push(
    `${label} font "${family}" is not bundled in Mother Template v${MOTHER_TEMPLATE_VERSION} (selfHostFontsOnly=true); substituted with "${fallback}".`,
  );
  return fallback;
}

function parseTrustSignals(
  raw: string,
  verified: boolean,
): Array<{ label: string; verified: boolean }> {
  const trimmed = (raw ?? '').trim();
  if (!trimmed || isPlaceholderValue(trimmed)) return [];

  const lines = trimmed
    .split(/[\n;]+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0 && !isPlaceholderValue(part));

  const items =
    lines.length === 1 && lines[0].includes(',')
      ? lines[0]
          .split(',')
          .map((part) => part.trim())
          .filter((part) => part.length > 0 && !isPlaceholderValue(part))
      : lines;

  return items.map((label) => ({
    label,
    verified: verified === true,
  }));
}

function resolveSchemaType(
  state: SpecFormState,
  isLive: boolean,
  errors: string[],
  warnings: string[],
): MotherTemplateSchemaType {
  const preset = INDUSTRY_PRESETS.find((p) => p.id === state.businessTypeId);
  if (preset && preset.motherTemplateStatus === 'coming-soon') {
    if (isLive) {
      errors.push(
        `Industry preset "${preset.label}" is marked coming-soon and cannot be exported in live mode for Mother Template v${MOTHER_TEMPLATE_VERSION}.`,
      );
    } else {
      warnings.push(
        `Industry preset "${preset.label}" is marked coming-soon for Mother Template v${MOTHER_TEMPLATE_VERSION}.`,
      );
    }
  }

  const candidate = (state.schemaType ?? '').trim();
  if ((MOTHER_TEMPLATE_SCHEMA_TYPES as readonly string[]).includes(candidate)) {
    return candidate as MotherTemplateSchemaType;
  }

  if (preset?.motherTemplateSchemaType) {
    warnings.push(
      `Schema type "${candidate || '(empty)'}" is not in Mother Template v${MOTHER_TEMPLATE_VERSION}; mapped to "${preset.motherTemplateSchemaType}".`,
    );
    return preset.motherTemplateSchemaType;
  }

  warnings.push(
    `Schema type "${candidate || '(empty)'}" is not supported by Mother Template v${MOTHER_TEMPLATE_VERSION}; fell back to "LocalBusiness".`,
  );
  return 'LocalBusiness';
}

function buildConsentCopy(jurisdiction: SpecFormState['jurisdiction']): string {
  if (jurisdiction === 'eu' || jurisdiction === 'uk') {
    return 'By submitting this form, you consent to us processing your details solely to respond to your service inquiry in accordance with our Privacy Policy.';
  }
  return 'By submitting this request, you agree to be contacted by phone or email regarding your service inquiry. We never sell or share your information.';
}

function validateCanonicalUrl(
  rawCanonical: string | undefined,
  mode: ProjectMode,
  businessSlug: string,
  errors: string[],
  warnings: string[],
): string {
  const trimmed = (rawCanonical ?? '').trim();
  if (mode === 'demo') {
    if (!trimmed) {
      return `https://${businessSlug}.example`;
    }
    const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed);
    const candidate = hasScheme ? trimmed : `https://${trimmed}`;
    try {
      const parsedDemo = new URL(candidate);
      if (parsedDemo.protocol === 'https:' && parsedDemo.hostname.includes('.')) {
        if (
          !hasScheme ||
          parsedDemo.pathname !== '/' ||
          parsedDemo.search !== '' ||
          parsedDemo.hash !== ''
        ) {
          warnings.push(
            `Demo canonicalUrl "${trimmed}" was normalized to "${parsedDemo.origin}".`,
          );
        }
        return parsedDemo.origin;
      }
    } catch {
      // fall through to demo fallback
    }
    const fallback = `https://${businessSlug}.example`;
    warnings.push(
      `Demo canonicalUrl "${trimmed}" is not a valid https:// URL; fell back to "${fallback}".`,
    );
    return fallback;
  }

  let parsed: URL | null = null;
  try {
    parsed = new URL(trimmed);
  } catch {
    parsed = null;
  }

  if (!parsed || parsed.protocol !== 'https:') {
    errors.push(
      'Live mode requires a valid https:// canonicalUrl origin (e.g. "https://clientdomain.com").',
    );
    return trimmed;
  }
  if (isPlaceholderHost(parsed.hostname)) {
    errors.push(
      `Live mode requires the client's real domain for canonicalUrl; "${parsed.hostname}" is a placeholder.`,
    );
    return trimmed;
  }
  if (parsed.pathname !== '/' || parsed.search !== '' || parsed.hash !== '') {
    errors.push(
      'Live mode canonicalUrl must be the site origin only (e.g. "https://clientdomain.com") without path, query, or hash.',
    );
    return trimmed;
  }

  return parsed.origin;
}

function normalizePageTextForExport(
  pagesItems: PageRegistryItem[],
  rawPageText: PageTextMap,
): Record<string, PageTextEntry> {
  const allowedIds = new Set<PageId>(pagesItems.map((item) => item.id));
  const out: Record<string, PageTextEntry> = {};

  for (const id of PAGE_IDS) {
    if (!allowedIds.has(id)) continue;
    const override = rawPageText[id];
    const label = (override?.label?.trim() || DEFAULT_PAGE_LABELS[id]).slice(0, 24);

    if (id === 'home') {
      out[id] = { label };
      continue;
    }

    const entry: PageTextEntry = {
      label,
      enabled: typeof override?.enabled === 'boolean' ? override.enabled : true,
    };
    const headline = override?.headline?.trim();
    const intro = override?.intro?.trim();
    if (headline && (id === 'about' || id === 'team' || id === 'contact')) {
      entry.headline = headline.slice(0, 100);
    }
    if (intro && (id === 'about' || id === 'team' || id === 'contact')) {
      entry.intro = intro.slice(0, 300);
    }
    out[id] = entry;
  }

  return out;
}

/**
 * Exports a SpecFormState into Mother Template v1.3.0 split configuration files:
 *  - src/config/systemConfig.json (protected builder/system settings)
 *  - src/config/siteData.json (Pages CMS editable business content)
 *  - craftlayer.manifest.json (template/schema compatibility metadata)
 *
 * Enforces all Mother Template v1.3.0 invariants:
 *  - strict key separation matching configSplitSchema.ts and .pages.yml
 *  - explicit blocking on unparseable or conflicting opening hours (zero silent drops)
 *  - bundled self-hosted font substitution with warnings
 *  - SAB and unconfirmed-address privacy stripping
 *  - live-mode blockers (timezone, phone, multi-page, coming-soon presets, real email, canonicalUrl, required copy)
 *  - zero secret leakage (formAccessKey is never written to JSON)
 */
export function exportMotherTemplateBundle(
  inputState: SpecFormState,
  options: MotherTemplateExportOptions = {},
): MotherTemplateExportResult {
  const state = ensureTemplateFields(inputState);
  const errors: string[] = [];
  const warnings: string[] = [];
  const mode = state.projectMode;
  const isLive = mode === 'live';

  // 1. Live-mode multi-page gate (Mother Template v1.3.0 Phase B rule)
  if (isLive && state.pageArchitecture === 'multi-page') {
    errors.push(
      'Live multi-page sites are blocked in Mother Template v1.3.0 until real routes and prerendering ship. Switch pageArchitecture to "single-page" for live mode or keep mode "demo".',
    );
  }

  // 2. Business identity & required template copy
  const rawName = (state.businessName ?? '').trim();
  const hasRealName = !isPlaceholderValue(rawName);
  let businessName = hasRealName ? rawName : '';
  if (!hasRealName) {
    if (isLive) {
      errors.push('Business name is required in live mode.');
    } else {
      businessName = 'Demo Local Business';
      warnings.push(
        'Business name was blank or a placeholder; used "Demo Local Business" for demo export.',
      );
    }
  }

  const industryNiche =
    (state.industryNiche ?? '').trim() || 'Local Service Business';
  const languageLocale =
    (state.languageLocale ?? '').trim().length >= 2
      ? state.languageLocale.trim()
      : 'en-US';
  const schemaType = resolveSchemaType(state, isLive, errors, warnings);

  // 3. Timezone validation
  const rawTz = (state.timezone ?? '').trim();
  let timezone = rawTz;
  if (!rawTz) {
    if (isLive) {
      errors.push(
        'IANA timezone is required in live mode (e.g. "America/Chicago", "Europe/London").',
      );
    } else {
      timezone = 'America/Chicago';
      warnings.push(
        'Timezone was not set; defaulted to "America/Chicago" for demo export. Select the client timezone before switching to live mode.',
      );
    }
  } else {
    const normalizedTz = normalizeIanaTimezone(rawTz);
    if (!normalizedTz) {
      if (isLive) {
        errors.push(`Invalid IANA timezone "${rawTz}".`);
      } else {
        timezone = 'America/Chicago';
        warnings.push(
          `Invalid IANA timezone "${rawTz}"; defaulted to "America/Chicago" for demo export.`,
        );
      }
    } else {
      timezone = normalizedTz;
    }
  }

  // 4. Required content copy (tagline, heroHeadline, heroSubheadline)
  const rawTagline = (state.tagline ?? '').trim();
  let tagline = !isPlaceholderValue(rawTagline) ? rawTagline : '';
  if (!tagline) {
    if (isLive) {
      errors.push('Tagline is required in live mode for Mother Template siteData.json.');
    } else {
      tagline = `Reliable ${industryNiche} services with transparent upfront estimates.`;
      warnings.push('Tagline was empty; generated a demo fallback for siteData.json.');
    }
  }

  const rawHeroHeadline = (state.heroHeadline ?? '').trim();
  let heroHeadline = !isPlaceholderValue(rawHeroHeadline) ? rawHeroHeadline : '';
  if (!heroHeadline) {
    if (isLive) {
      errors.push('Hero headline is required in live mode for Mother Template siteData.json.');
    } else {
      heroHeadline = `${businessName || 'Trusted Local'} — ${industryNiche}`;
      warnings.push('Hero headline was empty; generated a demo fallback for siteData.json.');
    }
  }

  const rawHeroSubheadline = (state.heroSubheadline ?? '').trim();
  let heroSubheadline = !isPlaceholderValue(rawHeroSubheadline)
    ? rawHeroSubheadline
    : '';
  if (!heroSubheadline) {
    if (isLive) {
      errors.push('Hero subheadline is required in live mode for Mother Template siteData.json.');
    } else {
      heroSubheadline =
        !isPlaceholderValue(state.metaDescription) && !/\[[^\]]+\]/.test(state.metaDescription)
          ? state.metaDescription.trim()
          : `Professional ${industryNiche.toLowerCase()} backed by local technicians and clear communication.`;
      warnings.push('Hero subheadline was empty; generated a demo fallback for siteData.json.');
    }
  }

  // 5. Phone & Email validation
  const phoneCheck = validateAndNormalizePhone(
    state.phone,
    state.jurisdiction,
    languageLocale,
  );
  let phoneDisplay = '';
  let phoneE164 = '';
  if (!phoneCheck.isEmpty) {
    if (phoneCheck.isValid && phoneCheck.e164) {
      phoneDisplay = phoneCheck.displayValue;
      phoneE164 = phoneCheck.e164;
    } else if (isLive) {
      errors.push(
        phoneCheck.warning || 'A valid E.164 phone number is required in live mode.',
      );
    } else if (phoneCheck.warning) {
      warnings.push(phoneCheck.warning);
    }
  } else if (isLive) {
    errors.push('A valid business phone number is required in live mode.');
  }

  const emailCheck = validateEmail(state.email);
  let email = '';
  const businessSlug = slugify(businessName || industryNiche, 'demo-local-business');
  if (emailCheck.isValid && emailCheck.normalized) {
    const domain = emailCheck.normalized.split('@').pop() ?? '';
    if (isLive && isPlaceholderHost(domain)) {
      errors.push(
        `Live mode requires a real business email; domain "${domain}" is a placeholder.`,
      );
      email = emailCheck.normalized;
    } else {
      email = emailCheck.normalized;
    }
  } else {
    if (isLive) {
      errors.push(
        emailCheck.warning ||
          'A valid non-placeholder business email address is required in live mode.',
      );
    } else {
      email = `hello@${businessSlug}.example`;
      warnings.push(
        emailCheck.warning
          ? `${emailCheck.warning} Used "${email}" for demo export.`
          : `Business email was blank; used "${email}" for demo export.`,
      );
    }
  }

  // 6. Opening hours (structured source of truth, else legacy parser; NEVER silently drop or allow conflicts)
  let openingHours: OpeningHoursEntry[] = [];
  if (state.openingHoursStructured.length > 0) {
    const sanitized = sanitizeStructuredOpeningHours(state.openingHoursStructured);
    openingHours = sanitized.valid;
    errors.push(...sanitized.errors);
    warnings.push(...sanitized.warnings);
  } else if ((state.openingHours ?? '').trim().length > 0) {
    const converted = parseOpeningHours(state.openingHours);
    openingHours = converted.entries;
    warnings.push(...converted.warnings);
    if (converted.unparsedEntries.length > 0) {
      errors.push(
        `Opening hours contain unparseable clauses that cannot be silently dropped: ${converted.unparsedEntries
          .map((item) => `"${item}"`)
          .join(', ')}. Fix them or enter structured opening hours before exporting.`,
      );
    }
  }

  const conflictingDays = findConflictingOpeningHoursDays(openingHours);
  if (conflictingDays.length > 0) {
    errors.push(
      `Conflicting overlapping opening hours detected for: ${conflictingDays.join(', ')}. Resolve duplicate day schedules before exporting.`,
    );
  }

  if (isLive && openingHours.length === 0) {
    warnings.push(
      'Opening hours are empty in live mode; add business working hours before launch.',
    );
  }

  // 7. Service areas (structured source of truth, else legacy parser)
  const rawAreas =
    state.serviceAreasStructured.length > 0
      ? state.serviceAreasStructured
      : parseServiceAreasText(state.serviceAreas ?? '');
  const serviceAreas: Array<Record<string, string>> = [];
  for (const area of rawAreas.slice(0, 30)) {
    const name = (area.name ?? '').trim().slice(0, 60);
    if (!name || isPlaceholderValue(name)) continue;
    const item: Record<string, string> = { name };
    const imageSrc = (area.imageSrc ?? '').trim();
    const imageAlt = (area.imageAlt ?? '').trim().slice(0, 160);
    const imageCredit = (area.imageCredit ?? '').trim().slice(0, 120);
    if (imageSrc) {
      if (!imageCredit) {
        warnings.push(
          `Service area "${name}" has an imageSrc without imageCredit; Mother Template requires photo credit/permission whenever an area photo is set.`,
        );
      }
      item.imageSrc = imageSrc;
      if (imageAlt) item.imageAlt = imageAlt;
      if (imageCredit) item.imageCredit = imageCredit;
    }
    serviceAreas.push(item);
  }

  // 8. Location & SAB privacy enforcement
  const isSab = state.locationModel === 'sab';
  const publicAddressConfirmed = isSab ? false : state.publicAddressConfirmed === true;
  const allowPrivateLocation = !isSab && publicAddressConfirmed;

  const rawStreet = !isPlaceholderValue(state.streetAddress)
    ? state.streetAddress.trim()
    : '';
  const rawPostal = !isPlaceholderValue(state.postalCode) ? state.postalCode.trim() : '';
  const rawGeo = !isPlaceholderValue(state.geoCoordinates)
    ? state.geoCoordinates.trim()
    : '';
  const rawMaps = !isPlaceholderValue(state.googleMapsEmbedUrl)
    ? state.googleMapsEmbedUrl.trim()
    : '';

  if (!allowPrivateLocation && (rawStreet || rawPostal || rawGeo || rawMaps)) {
    warnings.push(
      'Private location fields (streetAddress, postalCode, geoCoordinates, googleMapsEmbedUrl) were stripped from systemConfig.json to enforce SAB / unconfirmed-address privacy.',
    );
  }

  if (isLive && allowPrivateLocation && (!rawStreet || !rawPostal)) {
    const missingFields = [
      !rawStreet ? 'streetAddress' : null,
      !rawPostal ? 'postalCode' : null,
    ].filter(Boolean);
    errors.push(
      `Live ${state.locationModel} mode with publicAddressConfirmed=true requires non-empty ${missingFields.join(' and ')}. Fill in the confirmed address or uncheck public address confirmation.`,
    );
  }

  let safeGeo = '';
  if (allowPrivateLocation && rawGeo) {
    const parsedGeo = parseGeoCoordinates(rawGeo);
    if (parsedGeo.coordinates) {
      safeGeo = `${parsedGeo.coordinates.latitude},${parsedGeo.coordinates.longitude}`;
    } else if (parsedGeo.warning) {
      warnings.push(parsedGeo.warning);
    }
  }

  const location = {
    publicAddressConfirmed,
    streetAddress: allowPrivateLocation ? rawStreet : '',
    addressLocality: !isPlaceholderValue(state.addressLocality)
      ? state.addressLocality.trim()
      : '',
    addressRegion: !isPlaceholderValue(state.addressRegion)
      ? state.addressRegion.trim()
      : '',
    postalCode: allowPrivateLocation ? rawPostal : '',
    addressCountry: !isPlaceholderValue(state.addressCountry)
      ? state.addressCountry.trim()
      : '',
    geoCoordinates: safeGeo,
    googleMapsEmbedUrl: allowPrivateLocation ? rawMaps : '',
  };

  // 9. Theme mapping & self-hosted font check
  const themeMapping = getTemplateThemeId(state.visualDesignStyle);
  if (!themeMapping.exact) {
    warnings.push(
      `Visual style "${state.visualDesignStyle}" is not supported by Mother Template v${MOTHER_TEMPLATE_VERSION}; mapped to "${themeMapping.themeId}".`,
    );
  }

  const theme = {
    visualDesignStyle: themeMapping.themeId,
    primaryColor: sanitizeHex(state.primaryColor, '#162C46', 'primaryColor', warnings),
    secondarySurfaceColor: sanitizeHex(
      state.secondarySurfaceColor,
      '#F1F5F9',
      'secondarySurfaceColor',
      warnings,
    ),
    ctaAccentColor: sanitizeHex(state.ctaAccentColor, '#C2410C', 'ctaAccentColor', warnings),
    backgroundColor: sanitizeHex(state.backgroundColor, '#FFFFFF', 'backgroundColor', warnings),
    headingFont: resolveTemplateFont(
      state.headingFont,
      'Plus Jakarta Sans Variable',
      'Heading',
      warnings,
    ),
    bodyFont: resolveTemplateFont(
      state.bodyFont,
      'Public Sans Variable',
      'Body',
      warnings,
    ),
    selfHostFontsOnly: true,
  };

  // 10. Add-ons mapping & unsupported add-on warnings
  const supportedAddOnKey: keyof ConversionAddOnsState = 'adCampaignZeroNavHeader';
  for (const addon of CONVERSION_ADDONS) {
    if (addon.key !== supportedAddOnKey && state.conversionAddOns[addon.key]) {
      warnings.push(
        `Conversion add-on "${addon.label}" (${addon.key}) is not supported by Mother Template v${MOTHER_TEMPLATE_VERSION} and was omitted from systemConfig.json.`,
      );
    }
  }

  const emergencyAvailability = !isPlaceholderValue(state.emergencyAvailability)
    ? state.emergencyAvailability.trim()
    : '';

  const addOns = {
    adCampaignZeroNavHeader: state.conversionAddOns.adCampaignZeroNavHeader === true,
    stickyMobileCallBar: true,
    emergencyStatusBadge: emergencyAvailability.length > 0,
  };

  // 11. Services with unique IDs and URL-safe slugs
  const usedServiceIds = new Set<string>();
  const usedServiceSlugs = new Set<string>();
  const services: Array<{ id: string; slug: string; title: string; description: string }> = [];

  for (const [idx, svc] of state.services.entries()) {
    const title = (svc.title ?? '').trim();
    const description = (svc.description ?? '').trim();
    if (!title || !description) {
      warnings.push(`Service item #${idx + 1} was missing title or description and was omitted.`);
      continue;
    }

    const baseSlug = slugify(title, `service-${idx + 1}`);
    let slug = baseSlug;
    let slugSuffix = 2;
    while (usedServiceSlugs.has(slug)) {
      slug = `${baseSlug}-${slugSuffix}`;
      slugSuffix += 1;
    }
    usedServiceSlugs.add(slug);

    const baseId = (svc.id ?? '').trim() || `svc-${slug}`;
    let id = baseId;
    let idSuffix = 2;
    while (usedServiceIds.has(id)) {
      id = `${baseId}-${idSuffix}`;
      idSuffix += 1;
    }
    usedServiceIds.add(id);

    services.push({ id, slug, title, description });
  }

  // 12. Custom sections
  const customSections = state.customSections
    .map((sec, idx) => {
      const heading = (sec.title ?? '').trim();
      const body = (sec.description ?? '').trim();
      if (!heading || !body) return null;
      return {
        id: (sec.id ?? '').trim() || `custom-${idx + 1}`,
        heading,
        body,
        placement: 'after-services' as const,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  // 13. Reviews (never fabricate curated cards)
  const reviews = {
    method: state.reviewMethod,
    widgetUrl: !isPlaceholderValue(state.reviewWidgetUrl) ? state.reviewWidgetUrl.trim() : '',
    fallbackUrl: !isPlaceholderValue(state.reviewFallbackUrl)
      ? state.reviewFallbackUrl.trim()
      : '',
    curatedCards: [],
  };

  // 14. Form config & secret hygiene (NEVER put formAccessKey in JSON)
  const formValidation = validateFormConfig(state);
  warnings.push(...formValidation.warnings);

  const deploymentEnvGuidance: DeploymentEnvGuidance = {
    provider: state.formProvider,
    envVarName: formValidation.envVarName,
    actionRequired: isLive,
    instructions: isLive
      ? `Set ${formValidation.envVarName} in Cloudflare Pages -> Settings -> Environment variables (Production). Never store form keys in systemConfig.json or siteData.json.`
      : `Demo mode keeps live form submissions disabled. Before launching live, set ${formValidation.envVarName} in Cloudflare Pages environment variables.`,
  };

  const form = {
    provider: state.formProvider,
    consentCopy: buildConsentCopy(state.jurisdiction),
  };

  // 15. Optional brand logo validation
  let validLogo: Record<string, unknown> | undefined;
  if (state.brandLogo) {
    const src = (state.brandLogo.src ?? '').trim();
    const srcDark = (state.brandLogo.srcDark ?? '').trim();
    const alt = (state.brandLogo.alt ?? '').trim();
    const width = state.brandLogo.width;
    const height = state.brandLogo.height;
    const srcOk = isSafeRelativeAssetPath(src) && BRAND_ASSET_REGEX.test(src);
    const srcDarkOk =
      !srcDark || (isSafeRelativeAssetPath(srcDark) && BRAND_ASSET_REGEX.test(srcDark));
    const dimsOk =
      Number.isInteger(width) &&
      width >= 1 &&
      width <= 4000 &&
      Number.isInteger(height) &&
      height >= 1 &&
      height <= 4000;

    if (srcOk && srcDarkOk && alt.length > 0 && alt.length <= 120 && dimsOk) {
      validLogo = {
        src,
        ...(srcDark ? { srcDark } : {}),
        alt,
        width,
        height,
        ...(state.brandLogo.size ? { size: state.brandLogo.size } : {}),
      };
    } else {
      warnings.push(
        'brandLogo did not meet Mother Template asset/dimension rules (must start with "/brand/", valid alt, integer width/height 1..4000) and was omitted.',
      );
    }
  }

  // 16. SEO & optional ogImage
  const canonicalUrl = validateCanonicalUrl(
    options.canonicalUrl,
    mode,
    businessSlug,
    errors,
    warnings,
  );
  const resolveSeoTemplateText = (
    raw: string,
    fallback: string,
    fieldLabel: string
  ): string => {
    if (isPlaceholderValue(raw)) return fallback;
    let resolved = raw.trim();
    const cleanBiz = !isPlaceholderValue(businessName) ? businessName.trim() : '';
    const cleanCity = !isPlaceholderValue(state.addressLocality) ? state.addressLocality.trim() : '';
    if (cleanBiz) {
      resolved = resolved.replace(/\[Business Name\]/gi, cleanBiz);
    }
    if (cleanCity) {
      resolved = resolved.replace(/\[City\]/gi, cleanCity);
    }
    if (/\[[^\]]+\]/.test(resolved)) {
      warnings.push(
        `SEO ${fieldLabel} contained unresolved template placeholders; used a clean fallback value.`
      );
      return fallback;
    }
    return resolved;
  };

  const seo: Record<string, unknown> = {
    defaultTitle: resolveSeoTemplateText(
      state.pageTitle,
      `${businessName || 'Local Business'} | ${industryNiche}`,
      'defaultTitle'
    ),
    defaultDescription: resolveSeoTemplateText(
      state.metaDescription,
      tagline,
      'defaultDescription'
    ),
    canonicalUrl,
  };

  if (state.ogImage && state.ogImage.trim().length > 0) {
    const og = state.ogImage.trim();
    const isLocalOg =
      (og.startsWith('/brand/') || og.startsWith('/images/uploads/')) &&
      isSafeRelativeAssetPath(og) &&
      !og.endsWith('/');
    let isHttpsOg = false;
    try {
      isHttpsOg = new URL(og).protocol === 'https:';
    } catch {
      isHttpsOg = false;
    }
    if (isLocalOg || isHttpsOg) {
      seo.ogImage = og;
    } else {
      warnings.push(
        `seo.ogImage "${og}" must be a "/brand/..." path, "/images/uploads/..." path, or https:// URL and was omitted.`,
      );
    }
  }

  // 17. Legal
  const legal: Record<string, string> = {
    privacyPolicyUrl: '/privacy',
    termsUrl: '/terms',
  };
  if (state.jurisdiction === 'eu') {
    legal.impressumUrl = '/impressum';
  }
  if (!isLive) {
    legal.companyRegistrationDetails = `${businessName || 'Local Business'} — Demo Configuration`;
  }

  // 18. Pages & pageText
  const pagesItems =
    state.pagesItems.length > 0 ? state.pagesItems : createDefaultPagesItems();
  const pageText = normalizePageTextForExport(pagesItems, state.pageText);

  // 19. Gallery
  const gallery: Array<Record<string, unknown>> = [];
  for (const [idx, item] of state.galleryItems.slice(0, 24).entries()) {
    const title = (item.title ?? '').trim().slice(0, 100);
    const photos = (item.photos ?? [])
      .map((p) => p.trim())
      .filter(Boolean)
      .slice(0, 12);
    if (!title || photos.length === 0) {
      warnings.push(`Gallery project #${idx + 1} requires a title and at least one photo and was omitted.`);
      continue;
    }
    const entry: Record<string, unknown> = {};
    if (item.id?.trim()) entry.id = item.id.trim();
    entry.title = title;
    if (item.category?.trim()) entry.category = item.category.trim().slice(0, 40);
    if (item.description?.trim()) entry.description = item.description.trim().slice(0, 300);
    entry.photos = photos;
    gallery.push(entry);
  }

  // 20. Team (NEVER infer publicConsent)
  const team: Array<Record<string, unknown>> = [];
  let unconsentedTeamCount = 0;
  for (const [idx, member] of state.teamMembers.slice(0, 20).entries()) {
    const name = (member.name ?? '').trim().slice(0, 80);
    const role = (member.role ?? '').trim().slice(0, 100);
    const bio = (member.bio ?? '').trim().slice(0, 400);
    if (!name || !role || !bio) {
      warnings.push(`Team member #${idx + 1} is missing required name, role, or bio and was omitted.`);
      continue;
    }
    const publicConsent = member.publicConsent === true;
    if (!publicConsent) unconsentedTeamCount += 1;

    const entry: Record<string, unknown> = {};
    if (member.id?.trim()) entry.id = member.id.trim();
    entry.name = name;
    entry.role = role;
    if (member.relation?.trim()) entry.relation = member.relation.trim().slice(0, 30);
    if (
      typeof member.level === 'number' &&
      Number.isInteger(member.level) &&
      member.level >= 1 &&
      member.level <= 4
    ) {
      entry.level = member.level;
    }
    if (
      typeof member.yearsExperience === 'number' &&
      Number.isInteger(member.yearsExperience) &&
      member.yearsExperience >= 0 &&
      member.yearsExperience <= 70
    ) {
      entry.yearsExperience = member.yearsExperience;
    }
    if (Array.isArray(member.skills) && member.skills.length > 0) {
      const cleanSkills = member.skills
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 8);
      if (cleanSkills.length > 0) entry.skills = cleanSkills;
    }
    entry.bio = bio;
    if (member.credentials?.trim()) entry.credentials = member.credentials.trim().slice(0, 160);
    if (member.photoSrc?.trim()) entry.photoSrc = member.photoSrc.trim();
    entry.publicConsent = publicConsent;
    team.push(entry);
  }
  if (unconsentedTeamCount > 0) {
    warnings.push(
      `${unconsentedTeamCount} team member(s) have publicConsent=false and will remain hidden on the published site until explicit consent is confirmed.`,
    );
  }

  // 21. FAQ
  const faq: Array<Record<string, string>> = [];
  for (const item of state.faqItems) {
    const question = (item.question ?? '').trim();
    const answer = (item.answer ?? '').trim();
    if (!question || !answer) continue;
    const entry: Record<string, string> = {};
    if (item.id?.trim()) entry.id = item.id.trim();
    entry.question = question;
    entry.answer = answer;
    faq.push(entry);
  }

  // 22. Seasonal campaigns
  const seasonalCampaigns: Array<Record<string, unknown>> = [];
  for (const [idx, campaign] of state.seasonalCampaigns.entries()) {
    const name = (campaign.name ?? '').trim();
    const startDate = (campaign.startDate ?? '').trim();
    const endDate = (campaign.endDate ?? '').trim();
    const bannerText = (campaign.bannerText ?? '').trim();

    const startIsFull = YYYY_MM_DD_REGEX.test(startDate);
    const endIsFull = YYYY_MM_DD_REGEX.test(endDate);
    const datesValid =
      isValidCalendarDate(startDate) &&
      isValidCalendarDate(endDate) &&
      startIsFull === endIsFull &&
      (!startIsFull || startDate <= endDate);

    if (!name || !bannerText || !datesValid) {
      warnings.push(
        `Seasonal campaign #${idx + 1} ("${name || 'unnamed'}") has invalid required fields or date range and was omitted.`,
      );
      continue;
    }

    const entry: Record<string, unknown> = {};
    if (campaign.id?.trim()) entry.id = campaign.id.trim();
    entry.name = name;
    entry.enabled = campaign.enabled === true;
    entry.startDate = startDate;
    entry.endDate = endDate;
    entry.bannerText = bannerText;
    if (campaign.bannerCtaLabel?.trim()) entry.bannerCtaLabel = campaign.bannerCtaLabel.trim();
    if (campaign.bannerCtaHref?.trim()) entry.bannerCtaHref = campaign.bannerCtaHref.trim();
    if (campaign.ctaAccentOverride?.trim()) {
      if (HEX_COLOR_REGEX.test(campaign.ctaAccentOverride.trim())) {
        entry.ctaAccentOverride = campaign.ctaAccentOverride.trim();
      } else {
        warnings.push(
          `Seasonal campaign "${name}" has an invalid ctaAccentOverride color and it was omitted.`,
        );
      }
    }
    if (campaign.accentIcon?.trim() && ACCENT_ICONS.has(campaign.accentIcon.trim())) {
      entry.accentIcon = campaign.accentIcon.trim();
    }
    seasonalCampaigns.push(entry);
  }

  // 23. Live-mode unverified draft marker guardrail (e.g. "(verify with client)", TBD, TODO, FIXME)
  if (isLive) {
    const checkDraftMarker = (label: string, value: string | undefined) => {
      if (!value) return;
      const marker = findUnverifiedDraftMarker(value);
      if (marker) {
        errors.push(
          `Live mode blocks unverified draft marker "${marker}" in ${label}. Replace or clear this draft text before exporting.`,
        );
      }
    };

    checkDraftMarker('business.name', businessName);
    checkDraftMarker('business.industryNiche', industryNiche);
    checkDraftMarker('business.tagline', tagline);
    checkDraftMarker('business.heroHeadline', heroHeadline);
    checkDraftMarker('business.heroSubheadline', heroSubheadline);
    checkDraftMarker('business.emergencyAvailability', emergencyAvailability);

    services.forEach((svc, idx) => {
      checkDraftMarker(`services[${idx}].title`, svc.title);
      checkDraftMarker(`services[${idx}].description`, svc.description);
    });
    customSections.forEach((sec, idx) => {
      checkDraftMarker(`customSections[${idx}].heading`, sec.heading);
      checkDraftMarker(`customSections[${idx}].body`, sec.body);
    });
    faq.forEach((item, idx) => {
      checkDraftMarker(`faq[${idx}].question`, item.question);
      checkDraftMarker(`faq[${idx}].answer`, item.answer);
    });
    seasonalCampaigns.forEach((campaign, idx) => {
      checkDraftMarker(`seasonalCampaigns[${idx}].bannerText`, campaign.bannerText as string);
      checkDraftMarker(
        `seasonalCampaigns[${idx}].bannerCtaLabel`,
        campaign.bannerCtaLabel as string | undefined,
      );
    });
  }

  // Assemble systemConfig.json in exact SYSTEM_TOP_LEVEL_KEYS order
  const systemConfig: Record<string, unknown> = {
    schemaVersion: '1.0',
    mode,
    locationModel: state.locationModel,
    jurisdiction: state.jurisdiction,
    pageArchitecture: state.pageArchitecture,
    pages: { items: pagesItems },
    teamLayout: state.teamLayout,
  };
  if (validLogo) {
    systemConfig.logo = validLogo;
  }
  systemConfig.business = {
    name: businessName,
    industryNiche,
    languageLocale,
    schemaType,
    timezone,
    trustSignals: parseTrustSignals(state.trustSignals, state.trustSignalsVerified),
  };
  systemConfig.location = location;
  systemConfig.theme = theme;
  systemConfig.sections = { ...state.standardSections };
  systemConfig.addOns = addOns;
  systemConfig.services = services;
  systemConfig.customSections = customSections;
  systemConfig.reviews = reviews;
  systemConfig.form = form;
  systemConfig.seo = seo;
  systemConfig.legal = legal;

  // Assemble siteData.json in exact CONTENT_TOP_LEVEL_KEYS order (.pages.yml order)
  const siteData: Record<string, unknown> = {
    business: {
      tagline,
      heroHeadline,
      heroSubheadline,
      phoneDisplay,
      phoneE164,
      email,
      emergencyAvailability,
      openingHours,
      serviceAreas,
    },
    pageText,
    gallery,
    team,
    faq,
    seasonalCampaigns,
  };

  // Assemble craftlayer.manifest.json
  const manifest: CraftLayerManifest = {
    schemaVersion: '1.0',
    generatorVersion: APP_VERSION,
    motherTemplateVersion: MOTHER_TEMPLATE_VERSION,
    mode,
    locationModel: state.locationModel,
    pageArchitecture: state.pageArchitecture,
    files: [
      'src/config/systemConfig.json',
      'src/config/siteData.json',
    ],
  };

  return {
    ok: errors.length === 0,
    mode,
    templateVersion: MOTHER_TEMPLATE_VERSION,
    systemConfig,
    siteData,
    manifest,
    systemConfigJson: `${JSON.stringify(systemConfig, null, 2)}\n`,
    siteDataJson: `${JSON.stringify(siteData, null, 2)}\n`,
    manifestJson: `${JSON.stringify(manifest, null, 2)}\n`,
    errors,
    warnings,
    deploymentEnvGuidance,
  };
}