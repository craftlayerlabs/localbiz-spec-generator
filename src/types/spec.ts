export type ProjectMode = 'demo' | 'live';

export type LocationModel = 'storefront' | 'sab' | 'hybrid';

export type Jurisdiction = 'na' | 'uk' | 'eu';

export type PageArchitecture = 'single-page' | 'multi-page';

export type ReviewMethod = 'widget' | 'cards';

export type FormProvider = 'Web3Forms' | 'Formspree';

export type IndustryCategoryId =
  | 'home-trade'
  | 'health-beauty'
  | 'auto-tech'
  | 'professional-legal'
  | 'food-lifestyle';

export type VisualDesignStyleId =
  | 'standard-local'
  | 'modern-saas'
  | 'boutique-wellness'
  | 'heritage-editorial'
  | 'neo-brutalist';

export interface ConversionAddOnsState {
  liveSliderCostEstimator: boolean;
  beforeAfterSlider: boolean;
  usVsCompetitorsTable: boolean;
  localPaymentTrustStrip: boolean;
  licensedExpertEeatHeader: boolean;
  adCampaignZeroNavHeader: boolean;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
}

export interface CustomSectionItem {
  id: string;
  title: string;
  description: string;
}

export interface StandardSectionsState {
  utilityBarHeader: boolean;
  cleanHero: boolean;
  coreServicesGrid: boolean;
  serviceDetailPages: boolean;
  whyChooseUsTrustBar: boolean;
  midPageQuickRequestForm: boolean;
  customerReviewsShowcase: boolean;
  recentWorkGallery: boolean;
  ourTeamShowcase: boolean;
  interactiveFaq: boolean;
  locationServiceAreasFooter: boolean;
}

// ============================================================================
// Mother Template v1.3.0 alignment (Phase 1 of the v2.0.0 upgrade)
// ============================================================================

/** Whether a preset/style can be used with the current CraftLayer Mother Template. */
export type PresetStatus = 'active' | 'coming-soon';

/** Exactly the `business.schemaType` enum of Mother Template v1.3.0. */
export type MotherTemplateSchemaType =
  | 'Plumber'
  | 'HVACBusiness'
  | 'Electrician'
  | 'RoofingContractor'
  | 'AutoRepair'
  | 'Dentist'
  | 'MedicalClinic'
  | 'LocalBusiness';

/** The five official Mother Template theme packs. */
export type TemplateThemeId =
  | 'industrial-trust'
  | 'clean-clinical'
  | 'warm-local'
  | 'modern-minimal'
  | 'signature-atelier';

export type TeamLayout = 'grid' | 'family-tree';

export type PageId =
  | 'home'
  | 'services'
  | 'about'
  | 'team'
  | 'reviews'
  | 'gallery'
  | 'faq'
  | 'service-areas'
  | 'contact';

export interface PageRegistryItem {
  id: PageId;
  inNav: boolean;
  /** Overrides inNav in single-page mode only. */
  inNavSinglePage?: boolean;
}

export interface PageTextEntry {
  label?: string;
  enabled?: boolean;
  headline?: string;
  intro?: string;
}

export type PageTextMap = Partial<Record<PageId, PageTextEntry>>;

export type Weekday =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

/** Structured working hours: the source of truth for the exporter (24-hour "HH:MM"). */
export interface OpeningHoursEntry {
  days: Weekday[];
  opens: string;
  closes: string;
}

export interface ServiceAreaItem {
  name: string;
  imageSrc?: string;
  imageAlt?: string;
  /** Required whenever imageSrc is set (who took the photo / permission). */
  imageCredit?: string;
}

export interface TeamMemberItem {
  id?: string;
  name: string;
  role: string;
  relation?: string;
  /** Generation: integer 1..4 (1 = founder). */
  level?: number;
  yearsExperience?: number;
  /** At most 8 skills. */
  skills?: string[];
  bio: string;
  credentials?: string;
  photoSrc?: string;
  /** Explicit consent to publish name, photo and bio. ALWAYS defaults to false; never infer it. */
  publicConsent: boolean;
}

export interface GalleryProjectItem {
  id?: string;
  title: string;
  category?: string;
  description?: string;
  /** Flat list of image paths (what Pages CMS writes). */
  photos: string[];
}

export interface FaqItem {
  id?: string;
  question: string;
  answer: string;
}

export interface SeasonalCampaignItem {
  id?: string;
  name: string;
  enabled: boolean;
  /** "MM-DD" (recurring) or "YYYY-MM-DD" (one time); start and end must use the same format. */
  startDate: string;
  endDate: string;
  bannerText: string;
  bannerCtaLabel?: string;
  bannerCtaHref?: string;
  ctaAccentOverride?: string;
  accentIcon?: string;
}

export interface BrandLogoConfig {
  src: string;
  srcDark?: string;
  alt: string;
  width: number;
  height: number;
  size?: 'sm' | 'md' | 'lg';
}

export interface SpecFormState {
  // Industry Preset Selection (Two-Step Categorized Selector)
  industryCategory: IndustryCategoryId;
  businessTypeId: string;

  // Section 1: Project Mode & Operating Location Model
  projectMode: ProjectMode;
  locationModel: LocationModel;
  publicAddressConfirmed: boolean;
  businessName: string;
  industryNiche: string;
  schemaType: string;
  streetAddress: string;
  addressLocality: string;
  addressRegion: string;
  postalCode: string;
  addressCountry: string;
  geoCoordinates: string;
  /** Legacy combined location string kept for backward-compatible hydration; never lumped into JSON-LD addressLocality */
  cityRegionCountry: string;
  languageLocale: string;
  phone: string;
  email: string;
  openingHours: string;
  emergencyAvailability: string;
  serviceAreas: string;
  trustSignals: string;
  trustSignalsVerified: boolean;

  // Section 2: Jurisdiction & Privacy Compliance
  jurisdiction: Jurisdiction;

  // Section 3: Visual Design System
  visualDesignStyle: VisualDesignStyleId;
  primaryColor: string;
  secondarySurfaceColor: string;
  ctaAccentColor: string;
  backgroundColor: string;
  headingFont: string;
  bodyFont: string;
  visualVibe: string;
  competitorNotes: string;

  // Section 4: Modular Page Architecture & Custom Sections
  pageArchitecture: PageArchitecture;
  standardSections: StandardSectionsState;
  services: ServiceItem[];
  customSections: CustomSectionItem[];

  // High-Conversion Modular Add-Ons
  conversionAddOns: ConversionAddOnsState;

  // Customer Reviews & Reputation Integration
  reviewMethod: ReviewMethod;
  reviewWidgetUrl: string;
  reviewFallbackUrl: string;
  reviewsVerified: boolean;
  reviewSource: string;
  reviewVerificationDate: string;
  ratingValue: string;
  reviewCount: string;
  /** Legacy free-text rating summary kept for backward-compatible hydration only */
  reviewRatingSummary: string;

  // Technical, SEO & Integrations
  pageTitle: string;
  metaDescription: string;
  googleMapsEmbedUrl: string;
  formProvider: FormProvider;
  formAccessKey: string;

  // --- Mother Template v1.3.0 alignment (Phase 1). New fields only; no existing field was removed. ---
  /** IANA time zone, e.g. "America/Chicago". '' = not chosen yet (export blocked in live mode). */
  timezone: string;
  /** Template-required copy fields (the exporter needs them; the form gets inputs in a later phase). */
  tagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  teamLayout: TeamLayout;
  /** Always the full 9-page registry; the template validates it. */
  pagesItems: PageRegistryItem[];
  pageText: PageTextMap;
  /** SOURCE OF TRUTH for service areas. The free-text `serviceAreas` is a legacy input only. */
  serviceAreasStructured: ServiceAreaItem[];
  /** SOURCE OF TRUTH for working hours. The free-text `openingHours` is a legacy input only. */
  openingHoursStructured: OpeningHoursEntry[];
  galleryItems: GalleryProjectItem[];
  teamMembers: TeamMemberItem[];
  faqItems: FaqItem[];
  seasonalCampaigns: SeasonalCampaignItem[];
  brandLogo?: BrandLogoConfig;
  ogImage?: string;
}

export interface IndustryCategory {
  id: IndustryCategoryId;
  label: string;
}

export interface IndustryPreset {
  id: string;
  categoryId: IndustryCategoryId;
  label: string;
  schemaType: string;
  /** Can this preset be used with Mother Template v1.3.0 today? */
  motherTemplateStatus: PresetStatus;
  /** Mother Template `business.schemaType`. Always set for active presets. */
  motherTemplateSchemaType?: MotherTemplateSchemaType;
  industryNiche: string;
  locationModel: LocationModel;
  businessNamePlaceholder: string;
  openingHours: string;
  emergencyAvailability: string;
  suggestedTrustChecklist: string[];
  primaryColor: string;
  secondarySurfaceColor: string;
  ctaAccentColor: string;
  backgroundColor: string;
  headingFont: string;
  bodyFont: string;
  visualVibe: string;
  services: Omit<ServiceItem, 'id'>[];
  customSections: Omit<CustomSectionItem, 'id'>[];
  pageTitle: string;
  metaDescription: string;
}

export interface VisualDesignStyleDefinition {
  id: VisualDesignStyleId;
  label: string;
  shortDescription: string;
  /** Mother Template theme pack this style maps to (null = no equivalent yet). */
  templateThemeId: TemplateThemeId | null;
  /** 'coming-soon' styles have no Mother Template equivalent yet. */
  status: PresetStatus;
  suggestedPalette: {
    primaryColor: string;
    secondarySurfaceColor: string;
    ctaAccentColor: string;
    backgroundColor: string;
    headingFont: string;
    bodyFont: string;
  };
  directives: string[];
}

export interface ConversionAddOnDefinition {
  key: keyof ConversionAddOnsState;
  label: string;
  shortDescription: string;
  devHours: number;
  getSpecRules: (jurisdiction: Jurisdiction) => string[];
}
