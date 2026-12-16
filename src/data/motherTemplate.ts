import type {
  MotherTemplateSchemaType,
  PageId,
  PageRegistryItem,
  TemplateThemeId,
  Weekday,
} from '../types/spec';

/**
 * Constants mirrored from CraftLayer Mother Template v1.3.0 (see docs in the template repo).
 * A contract test must keep these in sync with the template's validators.
 */
export const MOTHER_TEMPLATE_VERSION = '1.3.0';

export const MOTHER_TEMPLATE_SCHEMA_TYPES: readonly MotherTemplateSchemaType[] = [
  'Plumber',
  'HVACBusiness',
  'Electrician',
  'RoofingContractor',
  'AutoRepair',
  'Dentist',
  'MedicalClinic',
  'LocalBusiness',
];

export const TEMPLATE_THEME_IDS: readonly TemplateThemeId[] = [
  'industrial-trust',
  'clean-clinical',
  'warm-local',
  'modern-minimal',
  'signature-atelier',
];

export const PAGE_IDS: readonly PageId[] = [
  'home',
  'services',
  'about',
  'team',
  'reviews',
  'gallery',
  'faq',
  'service-areas',
  'contact',
];

export const WEEKDAYS: readonly Weekday[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

/** The full registry the template validates; the team page stays out of the legacy single-page menu. */
export function createDefaultPagesItems(): PageRegistryItem[] {
  return PAGE_IDS.map((id) =>
    id === 'team' ? { id, inNav: true, inNavSinglePage: false } : { id, inNav: true },
  );
}
