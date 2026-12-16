import {
  IndustryCategory,
  IndustryPreset,
  SpecFormState,
  StandardSectionsState,
} from '../types/spec';
import { createDefaultPagesItems } from './motherTemplate';
import { DEFAULT_CONVERSION_ADDONS } from './visualThemes';

export const INDUSTRY_CATEGORIES: IndustryCategory[] = [
  { id: 'home-trade', label: 'Home & Trade Services' },
  { id: 'health-beauty', label: 'Health, Wellness & Beauty' },
  { id: 'auto-tech', label: 'Automotive & Tech Repair' },
  { id: 'professional-legal', label: 'Professional & Legal' },
  { id: 'food-lifestyle', label: 'Food, Fitness & Lifestyle' },
];

export const DEFAULT_STANDARD_SECTIONS: StandardSectionsState = {
  utilityBarHeader: true,
  cleanHero: true,
  coreServicesGrid: true,
  serviceDetailPages: false,
  whyChooseUsTrustBar: true,
  midPageQuickRequestForm: true,
  customerReviewsShowcase: true,
  recentWorkGallery: true,
  ourTeamShowcase: false,
  interactiveFaq: true,
  locationServiceAreasFooter: true,
};

export const INITIAL_FORM_STATE: SpecFormState = {
  industryCategory: 'home-trade',
  businessTypeId: 'plumbing',

  projectMode: 'demo',
  locationModel: 'sab',
  publicAddressConfirmed: false,
  businessName: '',
  industryNiche: 'Residential & Emergency Plumbing',
  schemaType: 'Plumber',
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
  openingHours: 'Mo-Fr 07:00-19:00, Sa 08:00-16:00',
  emergencyAvailability: '24/7 Emergency Dispatch (verify with client)',
  serviceAreas: '',
  trustSignals: '',
  trustSignalsVerified: false,

  jurisdiction: 'na',

  visualDesignStyle: 'standard-local',
  primaryColor: '#0F3D5E',
  secondarySurfaceColor: '#F1F5F9',
  ctaAccentColor: '#D97706',
  backgroundColor: '#FFFFFF',
  headingFont: 'Plus Jakarta Sans',
  bodyFont: 'DM Sans',
  visualVibe:
    'Clean, authoritative, high-trust tradesperson brand with crisp blue/amber contrast and zero clutter.',
  competitorNotes: '',

  pageArchitecture: 'single-page',
  standardSections: { ...DEFAULT_STANDARD_SECTIONS },
  services: [
    {
      id: 'svc-1',
      title: 'Emergency Leak & Pipe Repair',
      description:
        'Rapid response for burst pipes, slab leaks, and urgent water shutoffs.',
    },
    {
      id: 'svc-2',
      title: 'Tankless & Standard Water Heaters',
      description:
        'Diagnostic, repair, and high-efficiency tankless or tank water heater installation.',
    },
    {
      id: 'svc-3',
      title: 'Hydro-Jetting & Drain Clearing',
      description:
        'Camera-inspected sewer line diagnostics and high-pressure clearing for stubborn residential clogs.',
    },
    {
      id: 'svc-4',
      title: 'Fixture Upgrades & Whole-Home Repiping',
      description:
        'PEX/copper repiping, pressure-reducing valves, and kitchen or bath fixture installations.',
    },
  ],
  customSections: [
    {
      id: 'custom-1',
      title: 'Upfront Service Scope & Estimate Guide',
      description:
        'Interactive service tier selector showing client-approved ballpark pricing ranges before dispatch, with a CTA to request an exact quote.',
    },
  ],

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

  pageTitle: 'Licensed Plumbers in [City] | [Business Name]',
  metaDescription:
    'Residential plumbing in [City]. Leak repair, water heaters, and drain clearing. Contact [Business Name] to request an estimate.',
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

export const INDUSTRY_PRESETS: IndustryPreset[] = [
  // =========================================================================
  // 1. HOME & TRADE SERVICES (6)
  // =========================================================================
  {
    id: 'plumbing',
    categoryId: 'home-trade',
    label: 'Plumbing',
    schemaType: 'Plumber',
    motherTemplateStatus: 'active',
    motherTemplateSchemaType: 'Plumber',
    industryNiche: 'Residential & Emergency Plumbing',
    locationModel: 'sab',
    businessNamePlaceholder: 'Plumbing Business Name',
    openingHours: 'Mo-Fr 07:00-19:00, Sa 08:00-16:00',
    emergencyAvailability: '24/7 Emergency Dispatch (verify with client)',
    suggestedTrustChecklist: [
      'Verify active state/regional plumbing license number',
      'Confirm general liability insurance & bonding status',
      'Confirm written workmanship warranty terms',
    ],
    primaryColor: '#0F3D5E',
    secondarySurfaceColor: '#F1F5F9',
    ctaAccentColor: '#D97706',
    backgroundColor: '#FFFFFF',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'DM Sans',
    visualVibe:
      'Clean, authoritative tradesperson brand with deep navy trust tones and high-visibility amber emergency CTAs.',
    services: [
      {
        title: 'Emergency Leak & Pipe Repair',
        description:
          'Rapid dispatch for burst pipes, slab leaks, and urgent shutoffs.',
      },
      {
        title: 'Water Heater Repair & Tankless Installs',
        description:
          'Diagnostics and energy-efficient tankless or traditional water heater replacements.',
      },
      {
        title: 'Hydro-Jetting & Sewer Line Diagnostics',
        description:
          'Sewer camera inspections and high-pressure drain clearing for lasting flow.',
      },
      {
        title: 'Whole-Home Repiping & Water Filtration',
        description:
          'PEX/copper repiping, water softeners, and carbon filtration tailored to local water conditions.',
      },
    ],
    customSections: [
      {
        title: 'Upfront Service Pricing Guide',
        description:
          'Clear breakdown of client-confirmed diagnostic fees and common flat-rate service tiers.',
      },
    ],
    pageTitle: 'Licensed Plumbers in [City] | [Business Name]',
    metaDescription:
      'Residential plumbing in [City]. Leak repair, water heaters, and drain clearing. Contact [Business Name] to request a quote.',
  },
  {
    id: 'hvac',
    categoryId: 'home-trade',
    label: 'HVAC',
    schemaType: 'HVACBusiness',
    motherTemplateStatus: 'active',
    motherTemplateSchemaType: 'HVACBusiness',
    industryNiche: 'Heating, Cooling & Indoor Air Quality',
    locationModel: 'hybrid',
    businessNamePlaceholder: 'HVAC Business Name',
    openingHours: 'Mo-Sa 07:00-20:00',
    emergencyAvailability: 'After-hours no-heat / no-AC emergency dispatch (verify with client)',
    suggestedTrustChecklist: [
      'Verify HVAC contractor license & EPA Section 608 certification',
      'Confirm NATE or manufacturer dealer authorizations',
      'Confirm parts & labor warranty terms',
    ],
    primaryColor: '#1E3A5F',
    secondarySurfaceColor: '#F0F6FA',
    ctaAccentColor: '#DC2626',
    backgroundColor: '#FFFFFF',
    headingFont: 'Outfit',
    bodyFont: 'Public Sans',
    visualVibe:
      'Crisp climate-engineering aesthetic balancing cool air-blue surfaces with warm red/orange heating accents.',
    services: [
      {
        title: 'AC Repair & Seasonal Tune-Ups',
        description:
          'Precision diagnostics, refrigerant checks, and cooling restoration on major brands.',
      },
      {
        title: 'Furnace & Heat Pump Installation',
        description:
          'Load-calculated system sizing and high-efficiency heat pump or gas furnace replacements.',
      },
      {
        title: 'Ductless Mini-Split Systems',
        description:
          'Zoned comfort solutions for additions, older homes, and garages without invasive ductwork.',
      },
      {
        title: 'Indoor Air Quality & Duct Sealing',
        description:
          'HEPA filtration, whole-home dehumidifiers, and duct balancing for cleaner air.',
      },
    ],
    customSections: [
      {
        title: 'Seasonal Maintenance Plan & Financing',
        description:
          'Comparison of annual tune-up plans and client-verified financing disclosures.',
      },
    ],
    pageTitle: 'HVAC Repair & AC Installation in [City] | [Business Name]',
    metaDescription:
      'Heating & cooling specialists in [City]. AC repair, heat pump installation, and seasonal tune-ups by [Business Name].',
  },
  {
    id: 'electrical',
    categoryId: 'home-trade',
    label: 'Electrical',
    schemaType: 'Electrician',
    motherTemplateStatus: 'active',
    motherTemplateSchemaType: 'Electrician',
    industryNiche: 'Residential & Commercial Electrical Services',
    locationModel: 'sab',
    businessNamePlaceholder: 'Electrical Contractor Name',
    openingHours: 'Mo-Fr 07:30-18:30, Sa 08:00-14:00',
    emergencyAvailability: 'Urgent electrical fault response (verify hours with client)',
    suggestedTrustChecklist: [
      'Verify Master Electrician / electrical contractor license number',
      'Confirm liability insurance & permit-pulling credentials',
      'Confirm code-compliance inspection process',
    ],
    primaryColor: '#111827',
    secondarySurfaceColor: '#F8FAFC',
    ctaAccentColor: '#EAB308',
    backgroundColor: '#FFFFFF',
    headingFont: 'Manrope',
    bodyFont: 'Public Sans',
    visualVibe:
      'High-contrast charcoal and safety-amber industrial precision with crisp technical typography.',
    services: [
      {
        title: 'Electrical Panel Upgrades',
        description:
          'Code-compliant breaker box replacements, grounding updates, and whole-home surge protection.',
      },
      {
        title: 'EV Charger Installation (Level 2)',
        description:
          'Permitted home EV charger dedicated circuit installs with panel load calculations.',
      },
      {
        title: 'Recessed Lighting & Smart Home Wiring',
        description:
          'Architectural LED retrofits, exterior lighting, and smart dimmer integration.',
      },
      {
        title: 'Standby Generators & Troubleshooting',
        description:
          'Transfer switch installations, GFCI/AFCI safety upgrades, and circuit fault diagnostics.',
      },
    ],
    customSections: [
      {
        title: 'EV Charger Readiness Checklist',
        description:
          'Interactive 4-point panel capacity & garage setup checklist helping homeowners prepare for an EV install quote.',
      },
    ],
    pageTitle: 'Licensed Electrician in [City] | [Business Name]',
    metaDescription:
      'Residential & commercial electricians serving [City]. Panel upgrades, Level 2 EV chargers, lighting, and electrical repairs.',
  },
  {
    id: 'carpentry-woodwork',
    categoryId: 'home-trade',
    label: 'Carpentry & Woodwork',
    schemaType: 'HomeAndConstructionBusiness',
    motherTemplateStatus: 'active',
    motherTemplateSchemaType: 'LocalBusiness',
    industryNiche: 'Custom Cabinetry, Trim & Architectural Woodwork',
    locationModel: 'hybrid',
    businessNamePlaceholder: 'Carpentry Studio Name',
    openingHours: 'Mo-Fr 08:00-17:30',
    emergencyAvailability: 'Saturday consultations by appointment (verify with client)',
    suggestedTrustChecklist: [
      'Verify contractor registration or carpentry license (where required)',
      'Confirm liability insurance & jobsite protection practices',
      'Confirm workmanship guarantee terms',
    ],
    primaryColor: '#3B2F2F',
    secondarySurfaceColor: '#F7F4EF',
    ctaAccentColor: '#B45309',
    backgroundColor: '#FFFFFF',
    headingFont: 'Fraunces',
    bodyFont: 'DM Sans',
    visualVibe:
      'Warm artisan millwork aesthetic pairing espresso walnut tones, natural linen surfaces, and tactile joinery photography.',
    services: [
      {
        title: 'Built-In Bookcases & Media Walls',
        description:
          'Floor-to-ceiling custom millwork scribed cleanly to existing walls with concealed hardware.',
      },
      {
        title: 'Custom Kitchen Cabinetry & Islands',
        description:
          'Hardwood drawers, soft-close inset doors, and bespoke pantry storage systems.',
      },
      {
        title: 'Crown Molding, Wainscoting & Trim',
        description:
          'Architectural casing, coffered ceilings, and mudroom lockers finished to paint- or stain-grade.',
      },
      {
        title: 'Decks, Pergolas & Exterior Timber',
        description:
          'Cedar and composite outdoor structures built to local building codes.',
      },
    ],
    customSections: [
      {
        title: 'Wood Species & Finish Swatch Explorer',
        description:
          'Interactive guide comparing White Oak, Walnut, Maple, and Painted Poplar options with client-confirmed lead times.',
      },
    ],
    pageTitle: 'Custom Carpentry & Built-In Cabinetry in [City] | [Business Name]',
    metaDescription:
      'Finish carpentry & custom woodwork in [City]. Built-in bookcases, bespoke cabinetry, architectural trim, and decks.',
  },
  {
    id: 'cleaning',
    categoryId: 'home-trade',
    label: 'Cleaning Services',
    schemaType: 'HousekeepingService',
    motherTemplateStatus: 'active',
    motherTemplateSchemaType: 'LocalBusiness',
    industryNiche: 'Residential Eco-Friendly House Cleaning',
    locationModel: 'sab',
    businessNamePlaceholder: 'Cleaning Service Name',
    openingHours: 'Mo-Fr 08:00-18:00, Sa 09:00-15:00',
    emergencyAvailability: '',
    suggestedTrustChecklist: [
      'Verify bonding & general liability insurance',
      'Confirm staff vetting / employee classification details',
      'Confirm satisfaction or re-clean policy terms',
    ],
    primaryColor: '#14532D',
    secondarySurfaceColor: '#F0FDF4',
    ctaAccentColor: '#16A34A',
    backgroundColor: '#FFFFFF',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'DM Sans',
    visualVibe:
      'Fresh, airy botanical cleanliness with crisp white space, forest-green anchors, and effortless booking clarity.',
    services: [
      {
        title: 'Recurring Weekly & Bi-Weekly Cleaning',
        description:
          'Consistent maintenance cleaning following a structured room-by-room checklist.',
      },
      {
        title: 'Deep Spring & First-Time Reset Cleans',
        description:
          'Detail-focused cleaning of baseboards, grout lines, vents, cabinets, and window sills.',
      },
      {
        title: 'Move-In / Move-Out Turnover Cleaning',
        description:
          'Empty-home sanitization including inside ovens, cabinets, and refrigerators.',
      },
      {
        title: 'Post-Renovation Dust & Detail Cleanup',
        description:
          'Fine drywall dust removal and surface detailing after remodeling projects.',
      },
    ],
    customSections: [
      {
        title: 'Room-by-Room Cleaning Checklist Tabs',
        description:
          'Interactive tabbed checklist (Kitchen, Bathrooms, Bedrooms, Living Areas) showing exact tasks included in Standard vs Deep Clean.',
      },
    ],
    pageTitle: 'Residential House Cleaning in [City] | [Business Name]',
    metaDescription:
      'Home cleaning services in [City]. Recurring maintenance cleans, deep cleans, and move-out turnovers by [Business Name].',
  },
  {
    id: 'pest-control',
    categoryId: 'home-trade',
    label: 'Pest Control',
    schemaType: 'HomeAndConstructionBusiness',
    motherTemplateStatus: 'active',
    motherTemplateSchemaType: 'LocalBusiness',
    industryNiche: 'Residential & Commercial Pest Control',
    locationModel: 'sab',
    businessNamePlaceholder: 'Pest Control Business Name',
    openingHours: 'Mo-Sa 07:30-19:00',
    emergencyAvailability: 'Same-day urgent treatment availability (verify with client)',
    suggestedTrustChecklist: [
      'Verify state pest applicator license number',
      'Confirm treatment safety disclosures for children & pets',
      'Confirm re-service policy terms',
    ],
    primaryColor: '#1E3A2F',
    secondarySurfaceColor: '#F3F7F4',
    ctaAccentColor: '#EA580C',
    backgroundColor: '#FFFFFF',
    headingFont: 'Outfit',
    bodyFont: 'DM Sans',
    visualVibe:
      'Reassuring, clean botanical-protection feel with deep pine trust tones and crisp urgent-response CTAs.',
    services: [
      {
        title: 'Quarterly Perimeter Pest Protection',
        description:
          'Year-round exterior barrier defense against ants, spiders, roaches, and seasonal invaders.',
      },
      {
        title: 'Termite Inspection & Baiting Systems',
        description:
          'Wood-destroying insect inspections and targeted colony monitoring treatments.',
      },
      {
        title: 'Rodent Exclusion & Attic Sealing',
        description:
          'Entry-point exclusion, trapping, and sanitation to prevent repeat rodent activity.',
      },
      {
        title: 'Mosquito, Tick & Yard Treatments',
        description:
          'Seasonal yard treatments tailored to local pest pressure.',
      },
    ],
    customSections: [
      {
        title: 'Interactive Local Pest Identifier',
        description:
          'Quick visual selector of common regional pests showing seasonal activity and recommended inspection steps.',
      },
    ],
    pageTitle: 'Licensed Pest Control in [City] | [Business Name]',
    metaDescription:
      'Residential & commercial pest control in [City]. Ants, termites, rodents, and seasonal yard treatments by [Business Name].',
  },

  // =========================================================================
  // 2. HEALTH, WELLNESS & BEAUTY (5)
  // =========================================================================
  {
    id: 'dental',
    categoryId: 'health-beauty',
    label: 'Dental Clinic',
    schemaType: 'Dentist',
    motherTemplateStatus: 'coming-soon',
    motherTemplateSchemaType: 'Dentist',
    industryNiche: 'Family, Preventive & Cosmetic Dentistry',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Dental Clinic Name',
    openingHours: 'Mo-Th 08:00-17:30, Fr 08:00-14:00',
    emergencyAvailability: 'Urgent toothache slots (verify daily availability with clinic)',
    suggestedTrustChecklist: [
      'Verify DDS/DMD practitioner license numbers & professional memberships',
      'Confirm accepted insurance networks & patient privacy (HIPAA/GDPR) notice',
      'Confirm emergency & sedation services actually offered',
    ],
    primaryColor: '#134E4A',
    secondarySurfaceColor: '#F0FDFA',
    ctaAccentColor: '#0D9488',
    backgroundColor: '#FFFFFF',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'DM Sans',
    visualVibe:
      'Calm, welcoming clinical serenity with deep eucalyptus teal, generous white space, and reassuring patient-first copy.',
    services: [
      {
        title: 'Preventive Exams & Gentle Cleanings',
        description:
          'Comprehensive exams, digital imaging, and routine periodontal hygiene care.',
      },
      {
        title: 'Cosmetic Dentistry & Clear Aligners',
        description:
          'Porcelain veneers, professional whitening, and custom clear orthodontic aligners.',
      },
      {
        title: 'Dental Implants & Restorative Crowns',
        description:
          'Ceramic crowns, tooth replacements, and durable bite restoration.',
      },
      {
        title: 'Emergency Dental Care',
        description:
          'Prompt evaluation for severe toothaches, chipped teeth, and lost crowns.',
      },
    ],
    customSections: [
      {
        title: 'Accepted Insurance & New Patient Guide',
        description:
          'Clear list of clinic-confirmed insurance plans, financing/membership options, and intake instructions.',
      },
    ],
    pageTitle: 'Family & Cosmetic Dentist in [City] | [Business Name]',
    metaDescription:
      'Modern dental care in [City]. Preventive cleanings, dental implants, clear aligners, and restorative dentistry at [Business Name].',
  },
  {
    id: 'medspa',
    categoryId: 'health-beauty',
    label: 'MedSpa & Aesthetics',
    schemaType: 'HealthAndBeautyBusiness',
    motherTemplateStatus: 'coming-soon',
    industryNiche: 'Medical Aesthetics, Injectables & Skin Rejuvenation',
    locationModel: 'storefront',
    businessNamePlaceholder: 'MedSpa Clinic Name',
    openingHours: 'Tu-Fr 09:30-18:30, Sa 09:00-16:00',
    emergencyAvailability: '',
    suggestedTrustChecklist: [
      'Verify Medical Director credentials & RN/NP injector licenses',
      'Confirm cleared device models & medical consultation disclaimers',
      'Verify before/after photo patient consent releases',
    ],
    primaryColor: '#1B3B36',
    secondarySurfaceColor: '#F5F0E8',
    ctaAccentColor: '#9A6B4C',
    backgroundColor: '#FAF8F5',
    headingFont: 'Cormorant Garamond',
    bodyFont: 'DM Sans',
    visualVibe:
      'Serene luxury wellness editorial—warm cream surfaces, forest botanicals, restrained bronze accents, and natural results.',
    services: [
      {
        title: 'Neuromodulators & Dermal Fillers',
        description:
          'Balanced facial rejuvenation performed by licensed medical aesthetics practitioners.',
      },
      {
        title: 'HydraFacial & Medical-Grade Peels',
        description:
          'Custom cleansing, gentle exfoliation, and targeted serum infusion.',
      },
      {
        title: 'Laser Skin Resurfacing & IPL',
        description:
          'Targeted pigment correction, redness reduction, and collagen stimulation.',
      },
      {
        title: 'Microneedling & Regenerative Skin Care',
        description:
          'Clinical microneedling and topical protocols tailored to texture and tone goals.',
      },
    ],
    customSections: [
      {
        title: 'Treatment Concern Matcher',
        description:
          'Interactive selector by skin goal recommending consultation pathways (with medical disclaimer).',
      },
    ],
    pageTitle: 'MedSpa & Medical Aesthetics in [City] | [Business Name]',
    metaDescription:
      'Medical aesthetics studio in [City] offering injectables, clinical facials, and laser skin rejuvenation. Request a consultation.',
  },
  {
    id: 'physical-therapy',
    categoryId: 'health-beauty',
    label: 'Physical Therapy',
    schemaType: 'MedicalClinic',
    motherTemplateStatus: 'coming-soon',
    motherTemplateSchemaType: 'MedicalClinic',
    industryNiche: 'Orthopedic & Sports Physical Therapy Clinic',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Physical Therapy Clinic Name',
    openingHours: 'Mo-Fr 07:00-19:00, Sa 08:00-13:00',
    emergencyAvailability: '',
    suggestedTrustChecklist: [
      'Verify clinician DPT / PT state license numbers',
      'Confirm direct-access referral rules for the clinic jurisdiction',
      'Confirm accepted insurance networks & session format',
    ],
    primaryColor: '#0F4C5C',
    secondarySurfaceColor: '#F0F7F9',
    ctaAccentColor: '#0284C7',
    backgroundColor: '#FFFFFF',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'Public Sans',
    visualVibe:
      'Active clinical confidence—crisp coastal slate-teal, airy spacing, evidence-based movement focus.',
    services: [
      {
        title: 'Orthopedic & Post-Surgical Rehab',
        description:
          'Structured ACL, rotator cuff, and joint replacement recovery milestones.',
      },
      {
        title: 'Sports Injury & Running Gait Analysis',
        description:
          'Biomechanical assessment and return-to-sport strength programming.',
      },
      {
        title: 'Back, Neck & Spine Pain Relief',
        description:
          'Manual therapy and targeted stabilization for spinal and posture-related pain.',
      },
      {
        title: 'Balance, Vestibular & Mobility Care',
        description:
          'Targeted dizziness rehabilitation and fall-prevention conditioning.',
      },
    ],
    customSections: [
      {
        title: 'Body-Area Pain & Recovery Guide',
        description:
          'Clickable region selector (Shoulder, Lower Back, Knee, Foot/Ankle) outlining evaluation steps and scheduling CTA.',
      },
    ],
    pageTitle: 'Physical Therapy & Sports Rehab in [City] | [Business Name]',
    metaDescription:
      'Orthopedic & sports physical therapy in [City]. Post-surgical rehab, back pain relief, and movement evaluations at [Business Name].',
  },
  {
    id: 'barbershop',
    categoryId: 'health-beauty',
    label: 'Barbershop',
    schemaType: 'BarberShop',
    motherTemplateStatus: 'coming-soon',
    industryNiche: 'Classic & Modern Men’s Grooming Barbershop',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Barbershop Name',
    openingHours: 'Tu-Fr 09:00-20:00, Sa 08:30-18:00, Su 10:00-16:00',
    emergencyAvailability: '',
    suggestedTrustChecklist: [
      'Verify state barber shop & master barber licenses',
      'Confirm walk-in vs online appointment policy',
      'Confirm exact service menu prices & durations',
    ],
    primaryColor: '#18181B',
    secondarySurfaceColor: '#F4F4F5',
    ctaAccentColor: '#B45309',
    backgroundColor: '#FFFFFF',
    headingFont: 'Oswald',
    bodyFont: 'DM Sans',
    visualVibe:
      'Heritage grooming editorial—deep charcoal ink, crisp off-white contrast, warm brass accents, and sharp craft photography.',
    services: [
      {
        title: 'Precision Haircut & Skin Fade',
        description:
          'Consultation, scissor or taper fade cut, hot-lather neck shave, and styled finish.',
      },
      {
        title: 'Beard Sculpting & Hot Towel Conditioning',
        description:
          'Razor line-up, aromatic steam towel wrap, and conditioning beard oil finish.',
      },
      {
        title: 'Traditional Straight-Razor Shave',
        description:
          'Multi-towel prep, whipped lather, straight-razor shave, and soothing post-shave balm.',
      },
      {
        title: 'Full Haircut & Beard Package',
        description:
          'Combined tailored haircut, detailed beard trim, and hot-towel finish.',
      },
    ],
    customSections: [
      {
        title: 'Transparent Menu & Barber Booking Cards',
        description:
          'Clean service menu with client-confirmed durations and pricing paired with direct booking links.',
      },
    ],
    pageTitle: 'Barbershop & Skin Fades in [City] | [Business Name]',
    metaDescription:
      'Classic & modern barbershop in [City] offering precision haircuts, skin fades, hot-towel shaves, and beard sculpting.',
  },
  {
    id: 'tattoo-studio',
    categoryId: 'health-beauty',
    label: 'Tattoo Studio',
    schemaType: 'TattooParlor',
    motherTemplateStatus: 'coming-soon',
    industryNiche: 'Custom Fine-Line, Blackwork & Illustrative Tattoo Studio',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Tattoo Studio Name',
    openingHours: 'Tu-Sa 11:00-20:00, Su 12:00-18:00',
    emergencyAvailability: 'Consultations & walk-ins subject to artist availability',
    suggestedTrustChecklist: [
      'Verify local health department studio permit & sterilization standards',
      'Confirm minimum age/ID policy & deposit terms',
      'Confirm portfolio ownership & artist booking links',
    ],
    primaryColor: '#121212',
    secondarySurfaceColor: '#F4F4F5',
    ctaAccentColor: '#DC2626',
    backgroundColor: '#FFFFFF',
    headingFont: 'Oswald',
    bodyFont: 'Public Sans',
    visualVibe:
      'Gallery-grade monochrome ink editorial with dramatic black/white portfolio frames and sharp crimson accents.',
    services: [
      {
        title: 'Custom Large-Scale Sleeves & Backpieces',
        description:
          'Collaborative design sessions with resident artists across blackwork, traditional, and realism.',
      },
      {
        title: 'Fine-Line & Micro-Botanical Tattoos',
        description:
          'Delicate single-needle precision linework designed to heal cleanly.',
      },
      {
        title: 'Cover-Ups & Reworks',
        description:
          'Custom redesigns transforming faded or unwanted pieces into cohesive new art.',
      },
      {
        title: 'Curated Flash Sheets',
        description:
          'Original artist flash designs available with transparent piece pricing.',
      },
    ],
    customSections: [
      {
        title: 'Artist Portfolio Filter & Booking Inquiry',
        description:
          'Filterable resident artist showcase by tattoo style with placement & sizing intake form.',
      },
    ],
    pageTitle: 'Custom Tattoo Studio & Artists in [City] | [Business Name]',
    metaDescription:
      'Custom tattoo studio in [City]. Explore resident artist portfolios for fine-line, blackwork, traditional, and cover-up tattoos.',
  },

  // =========================================================================
  // 3. AUTOMOTIVE & TECH REPAIR (3)
  // =========================================================================
  {
    id: 'auto-repair',
    categoryId: 'auto-tech',
    label: 'Auto Repair',
    schemaType: 'AutoRepair',
    motherTemplateStatus: 'active',
    motherTemplateSchemaType: 'AutoRepair',
    industryNiche: 'Independent Full-Service Automotive Repair',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Auto Repair Shop Name',
    openingHours: 'Mo-Fr 07:30-18:00, Sa 08:00-13:00',
    emergencyAvailability: '',
    suggestedTrustChecklist: [
      'Verify ASE certifications & state repair shop registration',
      'Confirm parts & labor warranty duration/mileage terms',
      'Confirm supported vehicle makes (domestic, Asian, European, EV)',
    ],
    primaryColor: '#1E293B',
    secondarySurfaceColor: '#F1F5F9',
    ctaAccentColor: '#EA580C',
    backgroundColor: '#FFFFFF',
    headingFont: 'Archivo',
    bodyFont: 'DM Sans',
    visualVibe:
      'Precision mechanical craft—slate steel tones, crisp orange action highlights, and transparent inspection proof.',
    services: [
      {
        title: 'Factory-Scheduled Maintenance & Oil Service',
        description:
          'Warranty-safe mileage intervals, synthetic oil service, and multi-point safety inspections.',
      },
      {
        title: 'Brake Systems, Suspension & Alignment',
        description:
          'OEM-grade pads, rotors, shocks, struts, and precision four-wheel alignments.',
      },
      {
        title: 'Engine Diagnostics & Check Engine Light',
        description:
          'Advanced OBD-II diagnostics, electrical fault tracing, and hybrid/EV maintenance.',
      },
      {
        title: 'Transmission, Cooling & AC Service',
        description:
          'Fluid exchanges, radiator replacements, and automotive climate control repairs.',
      },
    ],
    customSections: [
      {
        title: 'Digital Vehicle Inspection (DVI) Preview',
        description:
          'Explains how customers review inspection findings and approve estimates before repair work begins.',
      },
    ],
    pageTitle: 'Auto Repair & Diagnostics in [City] | [Business Name]',
    metaDescription:
      'Independent auto repair & diagnostics in [City]. Brakes, scheduled maintenance, and engine diagnostics at [Business Name].',
  },
  {
    id: 'auto-detailing',
    categoryId: 'auto-tech',
    label: 'Auto Detailing',
    schemaType: 'AutoWash',
    motherTemplateStatus: 'coming-soon',
    industryNiche: 'Ceramic Coating, Paint Correction & Mobile Detailing',
    locationModel: 'hybrid',
    businessNamePlaceholder: 'Auto Detailing Studio Name',
    openingHours: 'Mo-Sa 08:00-18:00',
    emergencyAvailability: '',
    suggestedTrustChecklist: [
      'Verify detailing certifications & authorized coating installer status',
      'Confirm garage/bailee insurance coverage for client vehicles',
      'Confirm studio vs mobile water/power requirements',
    ],
    primaryColor: '#0F172A',
    secondarySurfaceColor: '#F8FAFC',
    ctaAccentColor: '#2563EB',
    backgroundColor: '#FFFFFF',
    headingFont: 'Outfit',
    bodyFont: 'DM Sans',
    visualVibe:
      'Showroom obsidian and crisp cobalt sheen with high-impact before/after gloss comparisons and clear vehicle-size tiers.',
    services: [
      {
        title: 'Ceramic Coatings',
        description:
          'Hydrophobic SiO2 paint protection shielding against UV fade, road grime, and environmental fallout.',
      },
      {
        title: 'Multi-Stage Paint Correction',
        description:
          'Machine compounding and polishing to reduce swirl marks, haze, and light surface defects.',
      },
      {
        title: 'Deep Interior Restoration & Steam',
        description:
          'Carpet extraction, leather conditioning, odor treatment, and UV interior protection.',
      },
      {
        title: 'Paint Protection Film (PPF)',
        description:
          'Optically clear stone-chip protection for high-impact front clips and hoods.',
      },
    ],
    customSections: [
      {
        title: 'Vehicle Size Package Selector',
        description:
          'Toggle between Coupe/Sedan, Crossover/SUV, and Truck/3-Row to display client-confirmed detailing packages.',
      },
    ],
    pageTitle: 'Ceramic Coating & Auto Detailing in [City] | [Business Name]',
    metaDescription:
      'Auto detailing, ceramic coatings, and paint correction in [City]. Studio & mobile packages tailored by vehicle size.',
  },
  {
    id: 'mobile-laptop-repair',
    categoryId: 'auto-tech',
    label: 'Mobile & Laptop Repair',
    schemaType: 'ElectronicsStore',
    motherTemplateStatus: 'coming-soon',
    industryNiche: 'Smartphone, Tablet & Computer Repair',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Tech Repair Shop Name',
    openingHours: 'Mo-Sa 09:00-19:00, Su 11:00-17:00',
    emergencyAvailability: '',
    suggestedTrustChecklist: [
      'Confirm repair parts & labor warranty terms',
      'Confirm customer data privacy & device passcode policy',
      'Confirm OEM vs aftermarket part disclosure practices',
    ],
    primaryColor: '#0F172A',
    secondarySurfaceColor: '#F1F5F9',
    ctaAccentColor: '#4F46E5',
    backgroundColor: '#FFFFFF',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'DM Sans',
    visualVibe:
      'Clean precision tech-lab aesthetic—slate charcoal, crisp electric indigo highlights, instant device lookup clarity.',
    services: [
      {
        title: 'Smartphone Screen & Battery Replacement',
        description:
          'iPhone and Android display and battery replacements tested before handoff.',
      },
      {
        title: 'MacBook & Windows Laptop Repair',
        description:
          'Battery swaps, USB-C charging ports, keyboard replacements, and SSD upgrades.',
      },
      {
        title: 'Liquid Damage & Data Recovery',
        description:
          'Board-level diagnostics and data recovery for photos and important files.',
      },
      {
        title: 'Game Console & Tablet Repair',
        description:
          'HDMI port repairs, handheld digitizers, and tablet screen replacements.',
      },
    ],
    customSections: [
      {
        title: 'Instant Device & Issue Repair Lookup',
        description:
          'Two-step selector (Device Category + Common Issue) showing client-confirmed turnaround estimates and quote CTA.',
      },
    ],
    pageTitle: 'Phone & Laptop Repair in [City] | [Business Name]',
    metaDescription:
      'Smartphone, MacBook, and PC repair in [City]. Cracked screens, batteries, charging ports, and diagnostics at [Business Name].',
  },

  // =========================================================================
  // 4. PROFESSIONAL & LEGAL (3)
  // =========================================================================
  {
    id: 'law-firm',
    categoryId: 'professional-legal',
    label: 'Law Firm',
    schemaType: 'LegalService',
    motherTemplateStatus: 'coming-soon',
    industryNiche: 'Local Trial, Family & Estate Law Practice',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Law Firm Name',
    openingHours: 'Mo-Fr 08:30-17:30',
    emergencyAvailability: 'Evening & weekend consultations by appointment (verify with firm)',
    suggestedTrustChecklist: [
      'Verify State Bar admission numbers & jurisdictions licensed to practice',
      'Include mandatory attorney advertising & no-attorney-client-relationship disclaimers',
      'Verify practice areas & consultation fee structure',
    ],
    primaryColor: '#1E293B',
    secondarySurfaceColor: '#F8FAFC',
    ctaAccentColor: '#B45309',
    backgroundColor: '#FFFFFF',
    headingFont: 'Playfair Display',
    bodyFont: 'Source Serif 4',
    visualVibe:
      'Restrained editorial gravitas—deep charcoal-navy, warm bronze accents, generous margins, and authoritative serif headings.',
    services: [
      {
        title: 'Estate Planning, Wills & Living Trusts',
        description:
          'Tailored asset protection, revocable trusts, healthcare directives, and probate administration.',
      },
      {
        title: 'Family Law & Mediation',
        description:
          'Discreet, resolution-focused representation for divorce, custody agreements, and asset division.',
      },
      {
        title: 'Small Business & Commercial Counsel',
        description:
          'Entity formation, commercial lease review, contract drafting, and partnership dispute resolution.',
      },
      {
        title: 'Real Estate Transactions & Disputes',
        description:
          'Title reviews, purchase agreements, boundary matters, and closing representation.',
      },
    ],
    customSections: [
      {
        title: 'Confidential Case Evaluation Process',
        description:
          'Clear 3-step explanation of an initial consultation including bar-compliant legal disclaimers.',
      },
    ],
    pageTitle: 'Local Attorneys in [City] | [Business Name]',
    metaDescription:
      'Legal counsel in [City] for estate planning, family law, and business matters. Request a confidential consultation with [Business Name].',
  },
  {
    id: 'cpa-accounting',
    categoryId: 'professional-legal',
    label: 'CPA & Accounting',
    schemaType: 'AccountingService',
    motherTemplateStatus: 'coming-soon',
    industryNiche: 'Small Business Tax Strategy, Bookkeeping & Advisory CPA',
    locationModel: 'hybrid',
    businessNamePlaceholder: 'CPA Firm Name',
    openingHours: 'Mo-Fr 08:30-17:30',
    emergencyAvailability: 'Extended tax-season hours (verify dates with firm)',
    suggestedTrustChecklist: [
      'Verify CPA license numbers & state board of accountancy registration',
      'Confirm professional memberships & software partner certifications',
      'Confirm secure document portal link & tax-advice disclaimer',
    ],
    primaryColor: '#102A43',
    secondarySurfaceColor: '#F0F4F8',
    ctaAccentColor: '#0F766E',
    backgroundColor: '#FFFFFF',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'Public Sans',
    visualVibe:
      'Crisp fiduciary clarity—deep institutional slate-navy, tabular numerals, calm teal accents, and zero jargon.',
    services: [
      {
        title: 'Proactive Business Tax Strategy & Filing',
        description:
          'Entity tax planning, quarterly projections, and federal/state return preparation.',
      },
      {
        title: 'Monthly Bookkeeping & Payroll',
        description:
          'Monthly reconciliations, cash-flow reporting, and payroll compliance support.',
      },
      {
        title: 'Fractional CFO & Growth Advisory',
        description:
          'Margin analysis, budgeting, and lender-ready financial statements for growing businesses.',
      },
      {
        title: 'Individual & Equity Tax Planning',
        description:
          'Equity compensation planning, rental schedules, and tax notice representation.',
      },
    ],
    customSections: [
      {
        title: 'Monthly Accounting Tier Comparison',
        description:
          'Clear 3-tier monthly engagement comparison showing client-approved deliverables and onboarding steps.',
      },
    ],
    pageTitle: 'Small Business CPA & Tax Advisory in [City] | [Business Name]',
    metaDescription:
      'CPA firm in [City] offering business tax planning, monthly bookkeeping, payroll, and advisory services. Schedule a discovery call.',
  },
  {
    id: 'real-estate',
    categoryId: 'professional-legal',
    label: 'Real Estate Agency',
    schemaType: 'RealEstateAgent',
    motherTemplateStatus: 'coming-soon',
    industryNiche: 'Residential Buying, Selling & Neighborhood Advisory',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Real Estate Agency Name',
    openingHours: 'Mo-Su 08:30-20:00',
    emergencyAvailability: 'Private showings by appointment',
    suggestedTrustChecklist: [
      'Verify brokerage license number & managing broker disclosures',
      'Include Equal Housing Opportunity & regional MLS disclaimers',
      'Verify any market volume or closing statistics before publishing',
    ],
    primaryColor: '#1C2B2D',
    secondarySurfaceColor: '#F6F5F2',
    ctaAccentColor: '#B45309',
    backgroundColor: '#FFFFFF',
    headingFont: 'Playfair Display',
    bodyFont: 'DM Sans',
    visualVibe:
      'Architectural magazine sophistication—warm stone neutrals, dark slate ink, editorial typography, and neighborhood authority.',
    services: [
      {
        title: 'Strategic Home Selling & Marketing',
        description:
          'Architectural photography, pre-listing staging guidance, and data-backed pricing strategy.',
      },
      {
        title: 'Buyer Representation',
        description:
          'Neighborhood scouting, skilled offer negotiation, and closing coordination.',
      },
      {
        title: 'Relocation & First-Time Buyer Guidance',
        description:
          'Local neighborhood orientation and step-by-step transaction support.',
      },
      {
        title: 'Local Home Valuation (CMA)',
        description:
          'Agent-prepared comparative market analysis using recent neighborhood sales.',
      },
    ],
    customSections: [
      {
        title: 'Local Neighborhood Market Guides',
        description:
          'Card strip highlighting key local neighborhoods with verified market context and buyer/seller CTAs.',
      },
    ],
    pageTitle: 'Local Real Estate Agents in [City] | [Business Name]',
    metaDescription:
      'Local real estate team in [City]. Home selling, buyer representation, and comparative market valuations from [Business Name].',
  },

  // =========================================================================
  // 5. FOOD, FITNESS & LIFESTYLE (4)
  // =========================================================================
  {
    id: 'restaurant',
    categoryId: 'food-lifestyle',
    label: 'Restaurant & Cafe',
    schemaType: 'Restaurant',
    motherTemplateStatus: 'coming-soon',
    industryNiche: 'Neighborhood Bistro & Kitchen',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Restaurant Name',
    openingHours: 'Tu-Th 17:00-22:00, Fr-Sa 16:30-23:00, Su 11:00-21:00',
    emergencyAvailability: '',
    suggestedTrustChecklist: [
      'Confirm allergen & dietary labeling disclosures',
      'Confirm live reservation provider link (OpenTable / Resy / direct)',
      'Confirm exact current menu items and pricing',
    ],
    primaryColor: '#292524',
    secondarySurfaceColor: '#FAF8F5',
    ctaAccentColor: '#9A3412',
    backgroundColor: '#FFFFFF',
    headingFont: 'Cormorant Garamond',
    bodyFont: 'DM Sans',
    visualVibe:
      'Warm, tactile hospitality editorial—espresso stone tones, terracotta highlights, and inviting culinary photography.',
    services: [
      {
        title: 'Seasonal Dinner Menu',
        description:
          'Handmade dishes and market-driven plates crafted fresh by the kitchen.',
      },
      {
        title: 'Weekend Brunch & Espresso Bar',
        description:
          'Fresh pastries, savory brunch plates, and espresso drinks on weekends.',
      },
      {
        title: 'Private Dining & Group Events',
        description:
          'Seated group menus and curated pairings for private celebrations.',
      },
      {
        title: 'Curated Wine & Beverage Program',
        description:
          'Thoughtfully selected wines, cocktails, and zero-proof botanical pairings.',
      },
    ],
    customSections: [
      {
        title: 'Interactive Menu Preview & Table Reservations',
        description:
          'Filterable menu highlights (Dietary tags: GF, V, Vegetarian) paired with a direct reservation CTA.',
      },
    ],
    pageTitle: '[Business Name] | Neighborhood Kitchen in [City]',
    metaDescription:
      'Neighborhood restaurant in [City] serving seasonal dishes and curated beverages. View our menu and reserve a table.',
  },
  {
    id: 'artisan-bakery',
    categoryId: 'food-lifestyle',
    label: 'Artisan Bakery',
    schemaType: 'Bakery',
    motherTemplateStatus: 'coming-soon',
    industryNiche: 'Naturally Leavened Sourdough & Viennoiserie Bakery',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Artisan Bakery Name',
    openingHours: 'We-Su 07:00-15:00',
    emergencyAvailability: 'Open until sold out (verify daily schedule with bakery)',
    suggestedTrustChecklist: [
      'Confirm allergen disclosures (gluten, dairy, nuts, sesame)',
      'Confirm custom cake & catering pre-order cutoff times',
      'Confirm ingredient sourcing claims before publishing',
    ],
    primaryColor: '#451A03',
    secondarySurfaceColor: '#FDF8F2',
    ctaAccentColor: '#C2410C',
    backgroundColor: '#FAF8F5',
    headingFont: 'Fraunces',
    bodyFont: 'DM Sans',
    visualVibe:
      'Warm flour-dusted artisan craft—cream parchment canvas, toasted crust umber, joyful serif display, and daily bake schedules.',
    services: [
      {
        title: 'Daily Sourdough Loaves & Baguettes',
        description:
          'Country boules, seeded loaves, and seasonal focaccia baked fresh each morning.',
      },
      {
        title: 'Laminated Pastries & Viennoiserie',
        description:
          'Butter croissants, spiced buns, and seasonal fruit galettes.',
      },
      {
        title: 'Custom Celebration Cakes',
        description:
          'Pre-ordered celebration cakes and pastry platters for local gatherings.',
      },
      {
        title: 'Morning Espresso & Catering Boxes',
        description:
          'Pre-order pastry assortments for local offices, brunches, and events.',
      },
    ],
    customSections: [
      {
        title: 'Weekly Bake Schedule & Pre-Order Cutoff',
        description:
          'Day-by-day specialty loaf calendar with pre-order cutoff notice and order CTA.',
      },
    ],
    pageTitle: 'Artisan Sourdough & Pastry Bakery in [City] | [Business Name]',
    metaDescription:
      'Small-batch sourdough bread, pastries, and celebration cakes baked fresh in [City]. View the bake schedule & pre-order.',
  },
  {
    id: 'boutique-gym',
    categoryId: 'food-lifestyle',
    label: 'Boutique Gym & Studio',
    schemaType: 'ExerciseGym',
    motherTemplateStatus: 'coming-soon',
    industryNiche: 'Small-Group Strength Training, Pilates & Mobility Studio',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Fitness Studio Name',
    openingHours: 'Mo-Fr 05:30-20:30, Sa-Su 07:00-16:00',
    emergencyAvailability: '',
    suggestedTrustChecklist: [
      'Verify coach certifications (CSCS, NASM, Pilates, etc.)',
      'Confirm class size caps, cancellation terms, and intro pass pricing',
      'Confirm booking platform link (Mindbody / Momence / Walla)',
    ],
    primaryColor: '#111827',
    secondarySurfaceColor: '#F3F4F6',
    ctaAccentColor: '#E11D48',
    backgroundColor: '#FFFFFF',
    headingFont: 'Barlow Condensed',
    bodyFont: 'DM Sans',
    visualVibe:
      'Energetic boutique athletic discipline—obsidian ink, crisp studio light, kinetic crimson CTAs, and real member community.',
    services: [
      {
        title: 'Small-Group Strength & Conditioning',
        description:
          'Coach-led progressive strength classes focused on technique and measurable progress.',
      },
      {
        title: 'Athletic Mobility & Recovery',
        description:
          'Core stability, joint mobility, and active stretch sessions balancing training days.',
      },
      {
        title: '1-on-1 Personal Coaching',
        description:
          'Individualized training programming and progress check-ins.',
      },
      {
        title: 'Intro Experience Pass',
        description:
          'Introductory starter pass for new local members to try studio classes.',
      },
    ],
    customSections: [
      {
        title: 'Weekly Class Timetable & Intro Offer',
        description:
          'Filterable daily class schedule paired with a client-confirmed introductory trial CTA.',
      },
    ],
    pageTitle: 'Small-Group Strength & Boutique Gym in [City] | [Business Name]',
    metaDescription:
      'Coach-led small-group strength training, mobility classes, and personal coaching in [City] at [Business Name].',
  },
  {
    id: 'custom-tailoring',
    categoryId: 'food-lifestyle',
    label: 'Custom Tailoring',
    schemaType: 'ClothingStore',
    motherTemplateStatus: 'coming-soon',
    industryNiche: 'Bespoke Suits, Bridal Alterations & Master Tailoring',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Tailoring Atelier Name',
    openingHours: 'Tu-Fr 10:00-18:30, Sa 10:00-17:00',
    emergencyAvailability: 'Private fittings by appointment',
    suggestedTrustChecklist: [
      'Confirm standard & express alteration turnaround timelines',
      'Confirm fabric mill partnerships actually stocked in-house',
      'Confirm bridal fitting booking lead times & deposit policies',
    ],
    primaryColor: '#1E293B',
    secondarySurfaceColor: '#F8F6F2',
    ctaAccentColor: '#92400E',
    backgroundColor: '#FAF9F6',
    headingFont: 'Playfair Display',
    bodyFont: 'DM Sans',
    visualVibe:
      'Quiet sartorial heritage—tailored navy-charcoal, chalk-linen backgrounds, cognac accents, and precise fit craftsmanship.',
    services: [
      {
        title: 'Bespoke & Made-to-Measure Suiting',
        description:
          'Custom-measured suits and jackets crafted from client-selected suiting fabrics.',
      },
      {
        title: 'Bridal Gown & Eveningwear Alterations',
        description:
          'Delicate lace hemming, bodice adjustments, and custom bustles with multi-fitting care.',
      },
      {
        title: 'Executive Wardrobe & Denim Tailoring',
        description:
          'Jacket sleeve adjustments, trouser tapering, original-hem denim, and coat relining.',
      },
      {
        title: 'Wedding Party Styling & Fittings',
        description:
          'Coordinated groom and wedding party fittings timed to the event date.',
      },
    ],
    customSections: [
      {
        title: '3-Fitting Journey & Turnaround Guide',
        description:
          'Visual timeline explaining Measurement, Basted Fitting, and Final Press for suiting and bridal alterations.',
      },
    ],
    pageTitle: 'Tailor, Bespoke Suits & Alterations in [City] | [Business Name]',
    metaDescription:
      'Tailoring, made-to-measure suiting, and bridal gown alterations in [City]. Schedule a private fitting with [Business Name].',
  },
];
