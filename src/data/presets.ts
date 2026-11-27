import { IndustryPreset, SpecFormState, StandardSectionsState } from '../types/spec';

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
  projectMode: 'demo',
  locationModel: 'sab',
  businessName: 'Summit Flow Plumbing Co.',
  industryNiche: 'Residential & Emergency Plumbing',
  schemaType: 'Plumber',
  streetAddress: '',
  geoCoordinates: '',
  cityRegionCountry: 'Austin, TX, USA',
  languageLocale: 'en-US',
  phone: '+1-512-555-0194',
  email: 'dispatch@summitflowplumbing.example',
  openingHours: 'Mo-Fr 07:00-19:00, Sa 08:00-16:00, 24/7 Emergency Dispatch',
  serviceAreas: 'Austin, Round Rock, Cedar Park, Pflugerville, Lakeway',
  trustSignals: 'Texas Master Plumber License #M-41892, Fully Bonded & Insured, BBB A+ Accredited, 2-Year Workmanship Warranty',

  jurisdiction: 'na',

  primaryColor: '#0F3D5E',
  secondarySurfaceColor: '#F1F5F9',
  ctaAccentColor: '#D97706',
  backgroundColor: '#FFFFFF',
  headingFont: 'Plus Jakarta Sans',
  bodyFont: 'DM Sans',
  visualVibe: 'Clean, authoritative, high-trust tradesperson brand with crisp blue/amber contrast and zero clutter.',
  competitorNotes: 'Differentiate from dated directory sites by featuring transparent upfront pricing, real local technician photography, and frictionless tap-to-call emergency access.',

  pageArchitecture: 'single-page',
  standardSections: { ...DEFAULT_STANDARD_SECTIONS },
  services: [
    {
      id: 'svc-1',
      title: '24/7 Emergency Leak & Pipe Repair',
      description: 'Rapid response for burst pipes, slab leaks, and urgent water shutoffs with fully stocked service trucks.',
    },
    {
      id: 'svc-2',
      title: 'Tankless & Standard Water Heaters',
      description: 'Same-day diagnostic, repair, and high-efficiency tankless water heater installation with manufacturer warranties.',
    },
    {
      id: 'svc-3',
      title: 'Hydro-Jetting & Drain Clearing',
      description: 'Camera-inspected sewer line diagnostics and high-pressure clearing for stubborn residential clogs.',
    },
    {
      id: 'svc-4',
      title: 'Fixture Upgrades & Whole-Home Repiping',
      description: 'PEX/copper repiping, pressure-reducing valves, and kitchen or bath fixture installations.',
    },
  ],
  customSections: [
    {
      id: 'custom-1',
      title: 'Transparent Flat-Rate Price Estimator',
      description: 'Interactive service tier selector showing typical upfront price ranges before a technician is dispatched, with a CTA to lock in an exact on-site quote.',
    },
  ],

  reviewMethod: 'cards',
  reviewWidgetUrl: '',
  reviewFallbackUrl: 'https://g.page/r/summit-flow-plumbing-reviews',
  reviewRatingSummary: '4.9 / 5.0 across 340+ verified Google reviews',

  pageTitle: 'Summit Flow Plumbing | 24/7 Licensed Plumbers in Austin, TX',
  metaDescription: 'Fast, licensed residential plumbing in Austin, TX. Emergency leak repair, tankless water heaters, and drain clearing with upfront flat-rate pricing. Call today.',
  googleMapsEmbedUrl: '',
  formProvider: 'Web3Forms',
  formAccessKey: 'YOUR_WEB3FORMS_ACCESS_KEY',
};

export const INDUSTRY_PRESETS: IndustryPreset[] = [
  {
    id: 'plumbing',
    label: 'Plumbing',
    schemaType: 'Plumber',
    industryNiche: 'Residential & Emergency Plumbing',
    locationModel: 'sab',
    businessNamePlaceholder: 'Summit Flow Plumbing Co.',
    openingHours: 'Mo-Fr 07:00-19:00, Sa 08:00-16:00, 24/7 Emergency Dispatch',
    trustSignals: 'Licensed Master Plumber, Fully Bonded & Insured, Upfront Flat-Rate Pricing, 2-Year Workmanship Warranty',
    primaryColor: '#0F3D5E',
    secondarySurfaceColor: '#F1F5F9',
    ctaAccentColor: '#D97706',
    backgroundColor: '#FFFFFF',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'DM Sans',
    visualVibe: 'Clean, authoritative tradesperson brand with deep navy trust tones and high-visibility amber emergency CTAs.',
    services: [
      {
        title: '24/7 Emergency Leak & Pipe Repair',
        description: 'Rapid dispatch for burst pipes, slab leaks, and urgent shutoffs with fully stocked trucks.',
      },
      {
        title: 'Water Heater Repair & Tankless Installs',
        description: 'Same-day diagnostics and energy-efficient tankless or traditional water heater replacements.',
      },
      {
        title: 'Hydro-Jetting & Sewer Line Diagnostics',
        description: 'HD sewer camera inspections and root-clearing hydro-jetting for lasting drain flow.',
      },
      {
        title: 'Whole-Home Repiping & Water Filtration',
        description: 'PEX/copper repiping, water softeners, and carbon filtration tailored to local water hardness.',
      },
    ],
    customSections: [
      {
        title: 'Upfront Service Pricing Guide',
        description: 'Clear breakdown of diagnostic fee waivers with repair and common flat-rate service tiers.',
      },
    ],
    pageTitle: '24/7 Licensed Plumbers in [City] | [Business Name]',
    metaDescription: 'Reliable residential & emergency plumbing in [City]. Leak repair, water heaters, and drain clearing with upfront flat-rate pricing. Licensed & insured.',
  },
  {
    id: 'hvac',
    label: 'HVAC',
    schemaType: 'HVACBusiness',
    industryNiche: 'Heating, Cooling & Indoor Air Quality',
    locationModel: 'hybrid',
    businessNamePlaceholder: 'Northstar Climate Control',
    openingHours: 'Mo-Sa 07:00-20:00, 24/7 No-Heat / No-AC Emergency Service',
    trustSignals: 'NATE-Certified Technicians, EPA Section 608 Certified, Authorized Carrier/Trane Dealer, 10-Year Parts Warranty',
    primaryColor: '#1E3A5F',
    secondarySurfaceColor: '#F0F6FA',
    ctaAccentColor: '#DC2626',
    backgroundColor: '#FFFFFF',
    headingFont: 'Outfit',
    bodyFont: 'Public Sans',
    visualVibe: 'Crisp climate-engineering aesthetic balancing cool air-blue surfaces with warm red/orange heating accents.',
    services: [
      {
        title: 'AC Repair & Seasonal Tune-Ups',
        description: 'Precision diagnostics, refrigerant checks, and rapid cooling restoration on all major brands.',
      },
      {
        title: 'Furnace & Heat Pump Installation',
        description: 'Manual J load-calculated system sizing and high-SEER heat pump or gas furnace replacements.',
      },
      {
        title: 'Ductless Mini-Split Systems',
        description: 'Zoned comfort solutions for additions, historic homes, and garages without invasive ductwork.',
      },
      {
        title: 'Indoor Air Quality & Duct Sealing',
        description: 'HEPA filtration, whole-home dehumidifiers, and Aeroseal duct balancing for healthier air.',
      },
    ],
    customSections: [
      {
        title: 'Seasonal Maintenance Club & Financing',
        description: 'Two-tier annual tune-up membership comparison plus 0% APR financing pre-qualification info.',
      },
    ],
    pageTitle: 'HVAC Repair & AC Installation in [City] | [Business Name]',
    metaDescription: 'NATE-certified heating & cooling specialists in [City]. Same-day AC repair, heat pump installation, and seasonal tune-ups. Book online or call 24/7.',
  },
  {
    id: 'electrical',
    label: 'Electrical',
    schemaType: 'Electrician',
    industryNiche: 'Residential & Commercial Electrical Services',
    locationModel: 'sab',
    businessNamePlaceholder: 'VoltLine Master Electric',
    openingHours: 'Mo-Fr 07:30-18:30, Sa 08:00-14:00, Emergency Fault Response',
    trustSignals: 'State Licensed Master Electrician, NEC Code-Compliant Installations, $2M Liability Coverage, Background-Checked Techs',
    primaryColor: '#111827',
    secondarySurfaceColor: '#F8FAFC',
    ctaAccentColor: '#EAB308',
    backgroundColor: '#FFFFFF',
    headingFont: 'Manrope',
    bodyFont: 'Public Sans',
    visualVibe: 'High-contrast charcoal and safety-amber industrial precision with crisp technical typography.',
    services: [
      {
        title: '200-Amp Electrical Panel Upgrades',
        description: 'Code-compliant breaker box replacements, grounding updates, and whole-home surge protection.',
      },
      {
        title: 'EV Charger Installation (Level 2)',
        description: 'Permitted Tesla Wall Connector and J1772 dedicated circuit installs with load calculations.',
      },
      {
        title: 'Recessed Lighting & Smart Home Wiring',
        description: 'Architectural LED retrofits, landscape lighting, and Lutron smart dimmer integration.',
      },
      {
        title: 'Standby Generators & Troubleshooting',
        description: 'Transfer switch installations, GFCI/AFCI safety upgrades, and urgent circuit fault diagnostics.',
      },
    ],
    customSections: [
      {
        title: 'EV Charger Readiness Checklist',
        description: 'Interactive 4-point panel capacity & garage setup checklist helping homeowners estimate EV install scope.',
      },
    ],
    pageTitle: 'Licensed Electrician in [City] | [Business Name]',
    metaDescription: 'Master electricians serving [City]. Panel upgrades, Level 2 EV charger installs, recessed lighting, and code-compliant repairs. Request an estimate.',
  },
  {
    id: 'dental',
    label: 'Dental Clinic',
    schemaType: 'Dentist',
    industryNiche: 'Family, Preventive & Cosmetic Dentistry',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Harborview Dental Studio',
    openingHours: 'Mo-Th 08:00-17:30, Fr 08:00-14:00, Emergency Toothache Slots Daily',
    trustSignals: 'ADA Member Practice, Digital Low-Radiation X-Rays, Direct Insurance Billing, Sedation Options Available',
    primaryColor: '#134E4A',
    secondarySurfaceColor: '#F0FDFA',
    ctaAccentColor: '#0D9488',
    backgroundColor: '#FFFFFF',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'DM Sans',
    visualVibe: 'Calm, welcoming clinical serenity with deep eucalyptus teal, generous white space, and reassuring patient-first copy.',
    services: [
      {
        title: 'Preventive Exams & Gentle Cleanings',
        description: 'Comprehensive digital exams, oral cancer screenings, and stress-free periodontal hygiene care.',
      },
      {
        title: 'Cosmetic Dentistry & Clear Aligners',
        description: 'Custom porcelain veneers, professional whitening, and 3D-scanned clear orthodontic aligners.',
      },
      {
        title: 'Dental Implants & Restorative Crowns',
        description: 'Same-day ceramic crowns, natural-looking tooth replacements, and durable bite restoration.',
      },
      {
        title: 'Same-Day Emergency Dental Care',
        description: 'Reserved daily appointments for severe toothaches, chipped teeth, and lost crowns.',
      },
    ],
    customSections: [
      {
        title: 'Accepted Insurance & New Patient Special',
        description: 'Clear grid of accepted PPO dental plans, membership plan for uninsured patients, and online intake link.',
      },
    ],
    pageTitle: 'Family & Cosmetic Dentist in [City] | [Business Name]',
    metaDescription: 'Gentle, modern dental care in [City]. Preventive cleanings, dental implants, clear aligners, and same-day emergency appointments. Accepting new patients.',
  },
  {
    id: 'auto-repair',
    label: 'Auto Repair',
    schemaType: 'AutoRepair',
    industryNiche: 'Independent Full-Service Automotive Repair',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Ironworks Auto & Diagnostics',
    openingHours: 'Mo-Fr 07:30-18:00, Sa 08:00-13:00',
    trustSignals: 'ASE Blue Seal Certified Shop, 3-Year / 36,000-Mile Nationwide Warranty, Digital Vehicle Inspections with Photos',
    primaryColor: '#1E293B',
    secondarySurfaceColor: '#F1F5F9',
    ctaAccentColor: '#EA580C',
    backgroundColor: '#FFFFFF',
    headingFont: 'Archivo',
    bodyFont: 'DM Sans',
    visualVibe: 'Precision mechanical craft—slate steel tones, crisp orange action highlights, and transparent inspection proof.',
    services: [
      {
        title: 'Factory-Scheduled Maintenance & Oil Service',
        description: 'Warranty-safe mileage intervals, synthetic oil changes, and 40-point photo inspection reports.',
      },
      {
        title: 'Brake Systems, Suspension & Alignment',
        description: 'OEM-grade pads, rotors, shocks, struts, and precision four-wheel laser alignments.',
      },
      {
        title: 'Engine Diagnostics & Check Engine Light',
        description: 'Dealer-level OBD-II telemetry, electrical fault tracing, and hybrid/EV maintenance.',
      },
      {
        title: 'Transmission, Cooling & AC Service',
        description: 'Fluid exchanges, radiator replacements, and R-1234yf / R-134a climate control repairs.',
      },
    ],
    customSections: [
      {
        title: 'Digital Vehicle Inspection (DVI) Preview',
        description: 'Explains how customers receive SMS photo/video inspection reports with transparent approval before any wrench turns.',
      },
    ],
    pageTitle: 'ASE-Certified Auto Repair in [City] | [Business Name]',
    metaDescription: 'Honest, ASE-certified auto repair & diagnostics in [City]. Brakes, scheduled maintenance, engine diagnostics, and 3-year/36k-mile warranty.',
  },
  {
    id: 'cleaning',
    label: 'Cleaning Service',
    schemaType: 'HousekeepingService',
    industryNiche: 'Residential Eco-Friendly House Cleaning',
    locationModel: 'sab',
    businessNamePlaceholder: 'BrightLeaf Home Cleaning',
    openingHours: 'Mo-Fr 08:00-18:00, Sa 09:00-15:00',
    trustSignals: '100% Background-Checked W-2 Staff, Insured & Bonded, Non-Toxic Plant-Based Products, 24-Hour Re-Clean Guarantee',
    primaryColor: '#14532D',
    secondarySurfaceColor: '#F0FDF4',
    ctaAccentColor: '#16A34A',
    backgroundColor: '#FFFFFF',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'DM Sans',
    visualVibe: 'Fresh, airy botanical cleanliness with crisp white space, forest-green anchors, and effortless booking clarity.',
    services: [
      {
        title: 'Recurring Weekly & Bi-Weekly Cleaning',
        description: 'Consistent dedicated teams following our 52-point room-by-room maintenance checklist.',
      },
      {
        title: 'Deep Spring & First-Time Reset Cleans',
        description: 'Detail-focused scrubbing of baseboards, grout lines, vents, cabinets, and window sills.',
      },
      {
        title: 'Move-In / Move-Out Turnover Cleaning',
        description: 'Landlord- and closing-ready empty-home sanitization including inside ovens and refrigerators.',
      },
      {
        title: 'Post-Renovation Dust & Detail Cleanup',
        description: 'HEPA-filtered fine drywall dust removal and surface polishing after remodeling projects.',
      },
    ],
    customSections: [
      {
        title: '52-Point Room-by-Room Checklist Tabs',
        description: 'Interactive tabbed checklist (Kitchen, Bathrooms, Bedrooms, Living Areas) showing exact tasks included in Standard vs Deep Clean.',
      },
    ],
    pageTitle: 'Trusted Eco-Friendly House Cleaning in [City] | [Business Name]',
    metaDescription: 'Background-checked residential cleaning in [City]. Recurring maid service, deep cleans, and move-out turnovers backed by our 24-hour happiness guarantee.',
  },
  {
    id: 'law-firm',
    label: 'Law Firm',
    schemaType: 'LegalService',
    industryNiche: 'Local Trial, Family & Estate Law Practice',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Alder & Vance Law Group',
    openingHours: 'Mo-Fr 08:30-17:30, Evening & Weekend Consultations by Appointment',
    trustSignals: 'State Bar Licensed Attorneys, 25+ Years Combined Trial Experience, Super Lawyers Recognized, Confidential Case Reviews',
    primaryColor: '#1E293B',
    secondarySurfaceColor: '#F8FAFC',
    ctaAccentColor: '#B45309',
    backgroundColor: '#FFFFFF',
    headingFont: 'Playfair Display',
    bodyFont: 'Source Serif 4',
    visualVibe: 'Restrained editorial gravitas—deep charcoal-navy, warm bronze accents, generous margins, and authoritative serif headings.',
    services: [
      {
        title: 'Estate Planning, Wills & Living Trusts',
        description: 'Tailored asset protection, revocable trusts, healthcare directives, and probate administration.',
      },
      {
        title: 'Family Law & Mediation',
        description: 'Discreet, resolution-focused representation for divorce, custody agreements, and asset division.',
      },
      {
        title: 'Small Business & Commercial Counsel',
        description: 'Entity formation, commercial lease review, contract drafting, and partnership dispute resolution.',
      },
      {
        title: 'Real Estate Transactions & Disputes',
        description: 'Title reviews, purchase agreements, boundary matters, and closing representation.',
      },
    ],
    customSections: [
      {
        title: 'Confidential Case Evaluation Process',
        description: 'Clear 3-step explanation of what happens during an initial consultation, including attorney-client disclaimer.',
      },
    ],
    pageTitle: 'Experienced Local Attorneys in [City] | [Business Name]',
    metaDescription: 'Dedicated legal counsel in [City] for estate planning, family law, and business matters. Schedule a confidential consultation with our attorneys.',
  },
  {
    id: 'restaurant',
    label: 'Restaurant',
    schemaType: 'Restaurant',
    industryNiche: 'Neighborhood Bistro & Wood-Fired Kitchen',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Osteria Verbena',
    openingHours: 'Tu-Th 17:00-22:00, Fr-Sa 16:30-23:00, Su 11:00-21:00, Mo Closed',
    trustSignals: 'Locally Sourced Seasonal Ingredients, James Beard Semifinalist Chef, 4.8 Stars on Google, Private Dining Available',
    primaryColor: '#292524',
    secondarySurfaceColor: '#FAF8F5',
    ctaAccentColor: '#9A3412',
    backgroundColor: '#FFFFFF',
    headingFont: 'Cormorant Garamond',
    bodyFont: 'DM Sans',
    visualVibe: 'Warm, tactile hospitality editorial—espresso stone tones, terracotta highlights, and inviting culinary photography.',
    services: [
      {
        title: 'Seasonal Dinner Menu',
        description: 'Handmade pastas, wood-fired mains, and market-driven small plates updated weekly.',
      },
      {
        title: 'Weekend Brunch & Espresso Bar',
        description: 'Wood-oven pastries, savory skillets, and craft morning cocktails every Saturday and Sunday.',
      },
      {
        title: 'Private Dining & Chef’s Table',
        description: 'Intimate seated menus for 12–40 guests with curated wine pairings and dedicated service.',
      },
      {
        title: 'Curated Wine List & Craft Cocktails',
        description: 'Low-intervention old-world wines, house-infused aperitifs, and zero-proof botanical pairings.',
      },
    ],
    customSections: [
      {
        title: 'Interactive Menu Preview & Table Reservations',
        description: 'Filterable menu highlights (Dietary tags: GF, V, Vegetarian) paired with a direct OpenTable/Resy reservation CTA.',
      },
    ],
    pageTitle: '[Business Name] | Wood-Fired Kitchen & Wine Bar in [City]',
    metaDescription: 'Neighborhood bistro in [City] serving handmade pasta, wood-fired seasonal dishes, and curated wines. View our menu and reserve a table online.',
  },
];
