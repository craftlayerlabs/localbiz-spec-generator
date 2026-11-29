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
