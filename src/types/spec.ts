export type ProjectMode = 'demo' | 'live';

export type LocationModel = 'storefront' | 'sab' | 'hybrid';

export type Jurisdiction = 'na' | 'uk' | 'eu';

export type PageArchitecture = 'single-page' | 'multi-page';

export type ReviewMethod = 'widget' | 'cards';

export type FormProvider = 'Web3Forms' | 'Formspree';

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
  // Section 1: Project Mode & Operating Location Model
  projectMode: ProjectMode;
  locationModel: LocationModel;
  businessName: string;
  industryNiche: string;
  schemaType: string;
  streetAddress: string;
  geoCoordinates: string;
  cityRegionCountry: string;
  languageLocale: string;
  phone: string;
  email: string;
  openingHours: string;
  serviceAreas: string;
  trustSignals: string;

  // Section 2: Jurisdiction & Privacy Compliance
  jurisdiction: Jurisdiction;

  // Section 3: Visual Design System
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

  // Section 5: Customer Reviews & Reputation Integration
  reviewMethod: ReviewMethod;
  reviewWidgetUrl: string;
  reviewFallbackUrl: string;
  reviewRatingSummary: string;

  // Section 6: Technical, SEO & Integrations
  pageTitle: string;
  metaDescription: string;
  googleMapsEmbedUrl: string;
  formProvider: FormProvider;
  formAccessKey: string;
}

export interface IndustryPreset {
  id: string;
  label: string;
  schemaType: string;
  industryNiche: string;
  locationModel: LocationModel;
  businessNamePlaceholder: string;
  openingHours: string;
  trustSignals: string;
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
