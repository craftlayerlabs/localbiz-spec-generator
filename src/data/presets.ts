import {
  IndustryCategory,
  IndustryPreset,
  SpecFormState,
  StandardSectionsState,
} from '../types/spec';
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
  trustSignals:
    'Texas Master Plumber License #M-41892, Fully Bonded & Insured, BBB A+ Accredited, 2-Year Workmanship Warranty',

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
  competitorNotes:
    'Differentiate from dated directory sites by featuring transparent upfront pricing, real local technician photography, and frictionless tap-to-call emergency access.',

  pageArchitecture: 'single-page',
  standardSections: { ...DEFAULT_STANDARD_SECTIONS },
  services: [
    {
      id: 'svc-1',
      title: '24/7 Emergency Leak & Pipe Repair',
      description:
        'Rapid response for burst pipes, slab leaks, and urgent water shutoffs with fully stocked service trucks.',
    },
    {
      id: 'svc-2',
      title: 'Tankless & Standard Water Heaters',
      description:
        'Same-day diagnostic, repair, and high-efficiency tankless water heater installation with manufacturer warranties.',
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
      title: 'Transparent Flat-Rate Price Estimator',
      description:
        'Interactive service tier selector showing typical upfront price ranges before a technician is dispatched, with a CTA to lock in an exact on-site quote.',
    },
  ],

  conversionAddOns: { ...DEFAULT_CONVERSION_ADDONS },

  reviewMethod: 'cards',
  reviewWidgetUrl: '',
  reviewFallbackUrl: 'https://g.page/r/summit-flow-plumbing-reviews',
  reviewRatingSummary: '4.9 / 5.0 across 340+ verified Google reviews',

  pageTitle: 'Summit Flow Plumbing | 24/7 Licensed Plumbers in Austin, TX',
  metaDescription:
    'Fast, licensed residential plumbing in Austin, TX. Emergency leak repair, tankless water heaters, and drain clearing with upfront flat-rate pricing. Call today.',
  googleMapsEmbedUrl: '',
  formProvider: 'Web3Forms',
  formAccessKey: 'YOUR_WEB3FORMS_ACCESS_KEY',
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
    industryNiche: 'Residential & Emergency Plumbing',
    locationModel: 'sab',
    businessNamePlaceholder: 'Summit Flow Plumbing Co.',
    openingHours: 'Mo-Fr 07:00-19:00, Sa 08:00-16:00, 24/7 Emergency Dispatch',
    trustSignals:
      'Licensed Master Plumber, Fully Bonded & Insured, Upfront Flat-Rate Pricing, 2-Year Workmanship Warranty',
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
        title: '24/7 Emergency Leak & Pipe Repair',
        description:
          'Rapid dispatch for burst pipes, slab leaks, and urgent shutoffs with fully stocked trucks.',
      },
      {
        title: 'Water Heater Repair & Tankless Installs',
        description:
          'Same-day diagnostics and energy-efficient tankless or traditional water heater replacements.',
      },
      {
        title: 'Hydro-Jetting & Sewer Line Diagnostics',
        description:
          'HD sewer camera inspections and root-clearing hydro-jetting for lasting drain flow.',
      },
      {
        title: 'Whole-Home Repiping & Water Filtration',
        description:
          'PEX/copper repiping, water softeners, and carbon filtration tailored to local water hardness.',
      },
    ],
    customSections: [
      {
        title: 'Upfront Service Pricing Guide',
        description:
          'Clear breakdown of diagnostic fee waivers with repair and common flat-rate service tiers.',
      },
    ],
    pageTitle: '24/7 Licensed Plumbers in [City] | [Business Name]',
    metaDescription:
      'Reliable residential & emergency plumbing in [City]. Leak repair, water heaters, and drain clearing with upfront flat-rate pricing. Licensed & insured.',
  },
  {
    id: 'hvac',
    categoryId: 'home-trade',
    label: 'HVAC',
    schemaType: 'HVACBusiness',
    industryNiche: 'Heating, Cooling & Indoor Air Quality',
    locationModel: 'hybrid',
    businessNamePlaceholder: 'Northstar Climate Control',
    openingHours: 'Mo-Sa 07:00-20:00, 24/7 No-Heat / No-AC Emergency Service',
    trustSignals:
      'NATE-Certified Technicians, EPA Section 608 Certified, Authorized Carrier/Trane Dealer, 10-Year Parts Warranty',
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
          'Precision diagnostics, refrigerant checks, and rapid cooling restoration on all major brands.',
      },
      {
        title: 'Furnace & Heat Pump Installation',
        description:
          'Manual J load-calculated system sizing and high-SEER heat pump or gas furnace replacements.',
      },
      {
        title: 'Ductless Mini-Split Systems',
        description:
          'Zoned comfort solutions for additions, historic homes, and garages without invasive ductwork.',
      },
      {
        title: 'Indoor Air Quality & Duct Sealing',
        description:
          'HEPA filtration, whole-home dehumidifiers, and Aeroseal duct balancing for healthier air.',
      },
    ],
    customSections: [
      {
        title: 'Seasonal Maintenance Club & Financing',
        description:
          'Two-tier annual tune-up membership comparison plus 0% APR financing pre-qualification info.',
      },
    ],
    pageTitle: 'HVAC Repair & AC Installation in [City] | [Business Name]',
    metaDescription:
      'NATE-certified heating & cooling specialists in [City]. Same-day AC repair, heat pump installation, and seasonal tune-ups. Book online or call 24/7.',
  },
  {
    id: 'electrical',
    categoryId: 'home-trade',
    label: 'Electrical',
    schemaType: 'Electrician',
    industryNiche: 'Residential & Commercial Electrical Services',
    locationModel: 'sab',
    businessNamePlaceholder: 'VoltLine Master Electric',
    openingHours: 'Mo-Fr 07:30-18:30, Sa 08:00-14:00, Emergency Fault Response',
    trustSignals:
      'State Licensed Master Electrician, NEC Code-Compliant Installations, $2M Liability Coverage, Background-Checked Techs',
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
        title: '200-Amp Electrical Panel Upgrades',
        description:
          'Code-compliant breaker box replacements, grounding updates, and whole-home surge protection.',
      },
      {
        title: 'EV Charger Installation (Level 2)',
        description:
          'Permitted Tesla Wall Connector and J1772 dedicated circuit installs with load calculations.',
      },
      {
        title: 'Recessed Lighting & Smart Home Wiring',
        description:
          'Architectural LED retrofits, landscape lighting, and Lutron smart dimmer integration.',
      },
      {
        title: 'Standby Generators & Troubleshooting',
        description:
          'Transfer switch installations, GFCI/AFCI safety upgrades, and urgent circuit fault diagnostics.',
      },
    ],
    customSections: [
      {
        title: 'EV Charger Readiness Checklist',
        description:
          'Interactive 4-point panel capacity & garage setup checklist helping homeowners estimate EV install scope.',
      },
    ],
    pageTitle: 'Licensed Electrician in [City] | [Business Name]',
    metaDescription:
      'Master electricians serving [City]. Panel upgrades, Level 2 EV charger installs, recessed lighting, and code-compliant repairs. Request an estimate.',
  },
  {
    id: 'carpentry-woodwork',
    categoryId: 'home-trade',
    label: 'Carpentry & Woodwork',
    schemaType: 'HomeAndConstructionBusiness',
    industryNiche: 'Custom Cabinetry, Trim & Architectural Woodwork',
    locationModel: 'hybrid',
    businessNamePlaceholder: 'Oak & Mortise Custom Carpentry',
    openingHours: 'Mo-Fr 08:00-17:30, Sa By Consultation',
    trustSignals:
      'Licensed Finish Carpenter, Sustainably Sourced Hardwoods, 5-Year Craftsmanship Guarantee, Dustless Jobsite Prep',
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
          'Dovetail hardwood drawers, soft-close inset doors, and bespoke pantry storage systems.',
      },
      {
        title: 'Crown Molding, Wainscoting & Trim',
        description:
          'Architectural casing, coffered ceilings, and mudroom lockers finished to paint- or stain-grade.',
      },
      {
        title: 'Decks, Pergolas & Exterior Timber',
        description:
          'Cedar and composite outdoor structures engineered for longevity and local building codes.',
      },
    ],
    customSections: [
      {
        title: 'Wood Species & Finish Swatch Explorer',
        description:
          'Interactive guide comparing White Oak, Walnut, Maple, and Painted Poplar options with lead times.',
      },
    ],
    pageTitle: 'Custom Carpentry & Built-In Cabinetry in [City] | [Business Name]',
    metaDescription:
      'Master finish carpentry & custom woodwork in [City]. Built-in bookcases, bespoke cabinetry, architectural trim, and decks crafted to last.',
  },
  {
    id: 'cleaning',
    categoryId: 'home-trade',
    label: 'Cleaning Services',
    schemaType: 'HousekeepingService',
    industryNiche: 'Residential Eco-Friendly House Cleaning',
    locationModel: 'sab',
    businessNamePlaceholder: 'BrightLeaf Home Cleaning',
    openingHours: 'Mo-Fr 08:00-18:00, Sa 09:00-15:00',
    trustSignals:
      '100% Background-Checked W-2 Staff, Insured & Bonded, Non-Toxic Plant-Based Products, 24-Hour Re-Clean Guarantee',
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
          'Consistent dedicated teams following our 52-point room-by-room maintenance checklist.',
      },
      {
        title: 'Deep Spring & First-Time Reset Cleans',
        description:
          'Detail-focused scrubbing of baseboards, grout lines, vents, cabinets, and window sills.',
      },
      {
        title: 'Move-In / Move-Out Turnover Cleaning',
        description:
          'Landlord- and closing-ready empty-home sanitization including inside ovens and refrigerators.',
      },
      {
        title: 'Post-Renovation Dust & Detail Cleanup',
        description:
          'HEPA-filtered fine drywall dust removal and surface polishing after remodeling projects.',
      },
    ],
    customSections: [
      {
        title: '52-Point Room-by-Room Checklist Tabs',
        description:
          'Interactive tabbed checklist (Kitchen, Bathrooms, Bedrooms, Living Areas) showing exact tasks included in Standard vs Deep Clean.',
      },
    ],
    pageTitle: 'Trusted Eco-Friendly House Cleaning in [City] | [Business Name]',
    metaDescription:
      'Background-checked residential cleaning in [City]. Recurring maid service, deep cleans, and move-out turnovers backed by our 24-hour happiness guarantee.',
  },
  {
    id: 'pest-control',
    categoryId: 'home-trade',
    label: 'Pest Control',
    schemaType: 'HomeAndConstructionBusiness',
    industryNiche: 'Eco-Smart Residential & Commercial Pest Control',
    locationModel: 'sab',
    businessNamePlaceholder: 'ShieldGuard Pest Solutions',
    openingHours: 'Mo-Sa 07:30-19:00, Same-Day Urgent Treatment Available',
    trustSignals:
      'State Certified Pest Applicators, Pet- & Kid-Safe Botanical Treatments, 100% Pest-Free Re-Service Guarantee, QualityPro Accredited',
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
          'WDI real-estate inspections and non-invasive Sentricon colony elimination with annual monitoring.',
      },
      {
        title: 'Rodent Exclusion & Attic Sealing',
        description:
          'Humane trapping, entry-point hardware cloth sealing, and sanitization to keep mice out permanently.',
      },
      {
        title: 'Mosquito, Tick & Yard Treatments',
        description:
          'Monthly warm-season foliage treatments safe for children, pets, and pollinators.',
      },
    ],
    customSections: [
      {
        title: 'Interactive Local Pest Identifier',
        description:
          'Quick visual selector of top 6 regional pests showing risk level, seasonal peak, and recommended treatment plan.',
      },
    ],
    pageTitle: 'Safe, Licensed Pest Control in [City] | [Business Name]',
    metaDescription:
      'Family- and pet-safe pest control in [City]. Ants, termites, rodents, and mosquitoes eliminated with our 100% pest-free re-service guarantee.',
  },

  // =========================================================================
  // 2. HEALTH, WELLNESS & BEAUTY (5)
  // =========================================================================
  {
    id: 'dental',
    categoryId: 'health-beauty',
    label: 'Dental Clinic',
    schemaType: 'Dentist',
    industryNiche: 'Family, Preventive & Cosmetic Dentistry',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Harborview Dental Studio',
    openingHours: 'Mo-Th 08:00-17:30, Fr 08:00-14:00, Emergency Toothache Slots Daily',
    trustSignals:
      'ADA Member Practice, Digital Low-Radiation X-Rays, Direct Insurance Billing, Sedation Options Available',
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
          'Comprehensive digital exams, oral cancer screenings, and stress-free periodontal hygiene care.',
      },
      {
        title: 'Cosmetic Dentistry & Clear Aligners',
        description:
          'Custom porcelain veneers, professional whitening, and 3D-scanned clear orthodontic aligners.',
      },
      {
        title: 'Dental Implants & Restorative Crowns',
        description:
          'Same-day ceramic crowns, natural-looking tooth replacements, and durable bite restoration.',
      },
      {
        title: 'Same-Day Emergency Dental Care',
        description:
          'Reserved daily appointments for severe toothaches, chipped teeth, and lost crowns.',
      },
    ],
    customSections: [
      {
        title: 'Accepted Insurance & New Patient Special',
        description:
          'Clear grid of accepted PPO dental plans, membership plan for uninsured patients, and online intake link.',
      },
    ],
    pageTitle: 'Family & Cosmetic Dentist in [City] | [Business Name]',
    metaDescription:
      'Gentle, modern dental care in [City]. Preventive cleanings, dental implants, clear aligners, and same-day emergency appointments. Accepting new patients.',
  },
  {
    id: 'medspa',
    categoryId: 'health-beauty',
    label: 'MedSpa & Aesthetics',
    schemaType: 'HealthAndBeautyBusiness',
    industryNiche: 'Medical Aesthetics, Injectables & Skin Rejuvenation',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Lumina Skin & MedSpa',
    openingHours: 'Tu-Fr 09:30-18:30, Sa 09:00-16:00',
    trustSignals:
      'Board-Certified Medical Director, RN & NP Master Injectors, FDA-Cleared Laser Devices, Complimentary VISIA Skin Consults',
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
          'Natural, balanced facial rejuvenation performed exclusively by licensed RN/NP medical injectors.',
      },
      {
        title: 'HydraFacial & Medical-Grade Peels',
        description:
          'Custom lymphatic cleansing, painless exfoliation, and antioxidant infusion for immediate glow.',
      },
      {
        title: 'Laser Skin Resurfacing & IPL',
        description:
          'Targeted pigment correction, redness reduction, and collagen remodeling with minimal downtime.',
      },
      {
        title: 'Microneedling & Regenerative Skin Care',
        description:
          'RF microneedling and medical-grade topical protocols designed for texture and scar smoothing.',
      },
    ],
    customSections: [
      {
        title: 'Treatment Concern Matcher',
        description:
          'Interactive selector by skin goal (Fine Lines, Sun Damage, Hydration, Acne Scars) recommending tailored treatments.',
      },
    ],
    pageTitle: 'Luxury MedSpa & Medical Aesthetics in [City] | [Business Name]',
    metaDescription:
      'Physician-led MedSpa in [City] specializing in natural injectables, HydraFacials, laser rejuvenation, and personalized skin plans. Book a consult.',
  },
  {
    id: 'physical-therapy',
    categoryId: 'health-beauty',
    label: 'Physical Therapy',
    schemaType: 'MedicalClinic',
    industryNiche: 'Orthopedic & Sports Physical Therapy Clinic',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Stride & Restore Physical Therapy',
    openingHours: 'Mo-Fr 07:00-19:00, Sa 08:00-13:00',
    trustSignals:
      'Doctors of Physical Therapy (DPT), 1-on-1 Full-Hour Sessions, Direct Access (No Referral Needed), Most Major Insurance Accepted',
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
          'Structured ACL, rotator cuff, and joint replacement recovery milestones with dedicated 1-on-1 DPT care.',
      },
      {
        title: 'Sports Injury & Running Gait Analysis',
        description:
          'Biomechanical assessment and return-to-sport strength programming for athletes of all levels.',
      },
      {
        title: 'Back, Neck & Spine Pain Relief',
        description:
          'Manual therapy, dry needling, and targeted stabilization to resolve chronic disc and posture pain.',
      },
      {
        title: 'Balance, Vestibular & Mobility Care',
        description:
          'Targeted dizziness rehabilitation and fall-prevention conditioning for confident daily movement.',
      },
    ],
    customSections: [
      {
        title: 'Body-Area Pain & Recovery Guide',
        description:
          'Clickable region selector (Shoulder, Lower Back, Knee, Foot/Ankle) detailing typical recovery timelines and insurance eligibility.',
      },
    ],
    pageTitle: '1-on-1 Physical Therapy & Sports Rehab in [City] | [Business Name]',
    metaDescription:
      'Doctor-led physical therapy in [City]. Full-hour 1-on-1 orthopedic rehab, sports injury recovery, and back pain relief. Book an evaluation today.',
  },
  {
    id: 'barbershop',
    categoryId: 'health-beauty',
    label: 'Barbershop',
    schemaType: 'BarberShop',
    industryNiche: 'Classic & Modern Men’s Grooming Barbershop',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Iron & Blade Barbershop',
    openingHours: 'Tu-Fr 09:00-20:00, Sa 08:30-18:00, Su 10:00-16:00',
    trustSignals:
      'State Licensed Master Barbers, Hot-Towel Straight-Razor Finish, Online Walk-In Queue & Appointments, Complimentary Craft Espresso',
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
          'Sharp razor line-up, aromatic steam towel wrap, and natural beard oil finish.',
      },
      {
        title: 'Traditional Straight-Razor Shave',
        description:
          'Multi-towel prep, rich whipped lather, two-pass straight razor shave, and soothing alum balm.',
      },
      {
        title: 'The Full Executive Package',
        description:
          'Tailored haircut, detailed beard trim, charcoal facial mask, and scalp massage.',
      },
    ],
    customSections: [
      {
        title: 'Transparent Menu & Barber Booking Cards',
        description:
          'Clean service menu with exact durations and pricing paired with direct individual barber booking links.',
      },
    ],
    pageTitle: 'Classic Barbershop & Skin Fades in [City] | [Business Name]',
    metaDescription:
      'Master barbers in [City] offering precision haircuts, skin fades, hot-towel shaves, and beard sculpting. Book your chair online in 30 seconds.',
  },
  {
    id: 'tattoo-studio',
    categoryId: 'health-beauty',
    label: 'Tattoo Studio',
    schemaType: 'TattooParlor',
    industryNiche: 'Custom Fine-Line, Blackwork & Illustrative Tattoo Studio',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Obsidian Needle Tattoo Collective',
    openingHours: 'Tu-Sa 11:00-20:00, Su 12:00-18:00, Consultations & Walk-Ins',
    trustSignals:
      'Health Department Licensed & Inspected, Hospital-Grade Autoclave Sterilization, 100% Single-Use Cartridges, Vegan Cruelty-Free Inks',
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
          'Collaborative design sessions with specialized artists across blackwork, neo-traditional, and realism.',
      },
      {
        title: 'Fine-Line & Micro-Botanical Tattoos',
        description:
          'Delicate single-needle precision linework crafted to age cleanly and gracefully.',
      },
      {
        title: 'Cover-Ups & Reworks',
        description:
          'Thoughtful custom redesigns transforming faded or unwanted pieces into cohesive new art.',
      },
      {
        title: 'Curated Flash Days & Walk-Ins',
        description:
          'Original artist flash sheets available weekly with transparent piece pricing.',
      },
    ],
    customSections: [
      {
        title: 'Artist Portfolio Filter & Booking Inquiry',
        description:
          'Filterable resident artist showcase by tattoo style (Fine-Line, Traditional, Blackwork) with placement & sizing intake form.',
      },
    ],
    pageTitle: 'Custom Tattoo Studio & Resident Artists in [City] | [Business Name]',
    metaDescription:
      'Licensed custom tattoo studio in [City]. Fine-line, blackwork, traditional, and cover-up artists in a sterile, welcoming studio. Request a consult.',
  },

  // =========================================================================
  // 3. AUTOMOTIVE & TECH REPAIR (3)
  // =========================================================================
  {
    id: 'auto-repair',
    categoryId: 'auto-tech',
    label: 'Auto Repair',
    schemaType: 'AutoRepair',
    industryNiche: 'Independent Full-Service Automotive Repair',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Ironworks Auto & Diagnostics',
    openingHours: 'Mo-Fr 07:30-18:00, Sa 08:00-13:00',
    trustSignals:
      'ASE Blue Seal Certified Shop, 3-Year / 36,000-Mile Nationwide Warranty, Digital Vehicle Inspections with Photos',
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
          'Warranty-safe mileage intervals, synthetic oil changes, and 40-point photo inspection reports.',
      },
      {
        title: 'Brake Systems, Suspension & Alignment',
        description:
          'OEM-grade pads, rotors, shocks, struts, and precision four-wheel laser alignments.',
      },
      {
        title: 'Engine Diagnostics & Check Engine Light',
        description:
          'Dealer-level OBD-II telemetry, electrical fault tracing, and hybrid/EV maintenance.',
      },
      {
        title: 'Transmission, Cooling & AC Service',
        description:
          'Fluid exchanges, radiator replacements, and R-1234yf / R-134a climate control repairs.',
      },
    ],
    customSections: [
      {
        title: 'Digital Vehicle Inspection (DVI) Preview',
        description:
          'Explains how customers receive SMS photo/video inspection reports with transparent approval before any wrench turns.',
      },
    ],
    pageTitle: 'ASE-Certified Auto Repair in [City] | [Business Name]',
    metaDescription:
      'Honest, ASE-certified auto repair & diagnostics in [City]. Brakes, scheduled maintenance, engine diagnostics, and 3-year/36k-mile warranty.',
  },
  {
    id: 'auto-detailing',
    categoryId: 'auto-tech',
    label: 'Auto Detailing',
    schemaType: 'AutoWash',
    industryNiche: 'Ceramic Coating, Paint Correction & Mobile Detailing',
    locationModel: 'hybrid',
    businessNamePlaceholder: 'Apex Gloss Auto Detailing',
    openingHours: 'Mo-Sa 08:00-18:00, Mobile & Climate-Controlled Studio Bays',
    trustSignals:
      'IDA Certified Detailer, Authorized Ceramic Pro Installer, Carfax-Reported Coating Warranty, Deionized Spot-Free Water',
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
        title: '5-Year & 9-Year Ceramic Coatings',
        description:
          'Hydrophobic SiO2 paint protection shielding against UV fade, road salt, and bird droppings.',
      },
      {
        title: 'Multi-Stage Paint Correction',
        description:
          'Machine compounding and polishing to remove 85–95% of swirl marks, haze, and light scratches.',
      },
      {
        title: 'Deep Interior Restoration & Steam',
        description:
          'Hot-water carpet extraction, leather conditioning, odor neutralization, and UV matte protection.',
      },
      {
        title: 'Paint Protection Film (PPF)',
        description:
          'Self-healing optically clear rock-chip armor for high-impact front clips and hoods.',
      },
    ],
    customSections: [
      {
        title: 'Vehicle Size Package Selector',
        description:
          'Toggle between Coupe/Sedan, Crossover/SUV, and Truck/3-Row to see exact transparent detailing package prices.',
      },
    ],
    pageTitle: 'Ceramic Coating & Auto Detailing in [City] | [Business Name]',
    metaDescription:
      'IDA-certified auto detailing, ceramic coatings, and paint correction in [City]. Studio & mobile packages with transparent vehicle-size pricing.',
  },
  {
    id: 'mobile-laptop-repair',
    categoryId: 'auto-tech',
    label: 'Mobile & Laptop Repair',
    schemaType: 'ElectronicsStore',
    industryNiche: 'Same-Day Smartphone, Tablet & Computer Repair',
    locationModel: 'storefront',
    businessNamePlaceholder: 'CircuitFix Tech Repair Lab',
    openingHours: 'Mo-Sa 09:00-19:00, Su 11:00-17:00, Most Repairs Under 45 Mins',
    trustSignals:
      'Lifetime Warranty on Screen Repairs, Micro-Soldering Board Specialists, Strict Zero-Data-Access Privacy Policy, OEM-Grade Parts',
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
        title: 'iPhone & Android Screen Replacement',
        description:
          'Same-hour OLED and LCD glass replacements preserving True Tone, Face ID, and water seals.',
      },
      {
        title: 'MacBook & Windows Laptop Repair',
        description:
          'Battery swaps, USB-C charging ports, keyboard replacements, and NVMe SSD speed upgrades.',
      },
      {
        title: 'Liquid Damage & Data Recovery',
        description:
          'Ultrasonic logic-board cleaning and micro-soldering recovery for photos and critical work files.',
      },
      {
        title: 'Game Console & Tablet Repair',
        description:
          'HDMI port soldering for PS5/Xbox, Nintendo Switch digitizers, and iPad glass repairs.',
      },
    ],
    customSections: [
      {
        title: 'Instant Device & Issue Repair Lookup',
        description:
          'Two-step selector (Device Brand/Model + Common Issue) displaying estimated turnaround time and starting repair price.',
      },
    ],
    pageTitle: 'Same-Day Phone & Laptop Repair in [City] | [Business Name]',
    metaDescription:
      'Fast phone, MacBook, and PC repair in [City]. Cracked screens, batteries, charging ports, and data recovery backed by our lifetime parts warranty.',
  },

  // =========================================================================
  // 4. PROFESSIONAL & LEGAL (3)
  // =========================================================================
  {
    id: 'law-firm',
    categoryId: 'professional-legal',
    label: 'Law Firm',
    schemaType: 'LegalService',
    industryNiche: 'Local Trial, Family & Estate Law Practice',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Alder & Vance Law Group',
    openingHours: 'Mo-Fr 08:30-17:30, Evening & Weekend Consultations by Appointment',
    trustSignals:
      'State Bar Licensed Attorneys, 25+ Years Combined Trial Experience, Super Lawyers Recognized, Confidential Case Reviews',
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
          'Clear 3-step explanation of what happens during an initial consultation, including attorney-client disclaimer.',
      },
    ],
    pageTitle: 'Experienced Local Attorneys in [City] | [Business Name]',
    metaDescription:
      'Dedicated legal counsel in [City] for estate planning, family law, and business matters. Schedule a confidential consultation with our attorneys.',
  },
  {
    id: 'cpa-accounting',
    categoryId: 'professional-legal',
    label: 'CPA & Accounting',
    schemaType: 'AccountingService',
    industryNiche: 'Small Business Tax Strategy, Bookkeeping & Advisory CPA',
    locationModel: 'hybrid',
    businessNamePlaceholder: 'Meridian CPA & Tax Advisory',
    openingHours: 'Mo-Fr 08:30-17:30, Extended Tax Season Hours Feb–Apr',
    trustSignals:
      'Licensed Certified Public Accountants (CPA), AICPA Member Firm, QuickBooks Elite ProAdvisor, Bank-Grade Encrypted Client Portal',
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
          'S-Corp elections, quarterly tax projections, and federal/state return preparation minimizing legal liability.',
      },
      {
        title: 'Monthly Bookkeeping & Payroll',
        description:
          'Clean monthly reconciliations, cash-flow dashboards, and automated multi-state payroll compliance.',
      },
      {
        title: 'Fractional CFO & Growth Advisory',
        description:
          'Margin analysis, budgeting, and lender-ready financial statements for scaling local businesses.',
      },
      {
        title: 'Individual High-Earner & Equity Tax',
        description:
          'RSU/ISO planning, rental property schedules, and IRS notice representation.',
      },
    ],
    customSections: [
      {
        title: 'Monthly Accounting Tier Comparison',
        description:
          'Clear 3-tier monthly retainer comparison (Essentials, Growth, Advisory) showing exact deliverables and onboarding timeline.',
      },
    ],
    pageTitle: 'Small Business CPA & Tax Advisory in [City] | [Business Name]',
    metaDescription:
      'Proactive CPA firm in [City] offering business tax strategy, monthly bookkeeping, payroll, and fractional CFO advisory. Book a discovery call.',
  },
  {
    id: 'real-estate',
    categoryId: 'professional-legal',
    label: 'Real Estate Agency',
    schemaType: 'RealEstateAgent',
    industryNiche: 'Residential Buying, Selling & Neighborhood Advisory',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Keystone Neighborhood Realty',
    openingHours: 'Mo-Su 08:30-20:00, Private Showings By Appointment',
    trustSignals:
      'Licensed Real Estate Brokerage, Top 2% Regional Sales Volume, 420+ Local Closings, Complimentary Staging Consultation',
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
          'Architectural photography, 3D tours, pre-listing staging, and data-backed pricing for maximum sale value.',
      },
      {
        title: 'Buyer Representation & Off-Market Access',
        description:
          'Neighborhood-by-neighborhood scouting, skilled offer negotiation, and trusted local inspector networks.',
      },
      {
        title: 'Relocation & First-Time Buyer Guidance',
        description:
          'School-district insights, commute mapping, and step-by-step closing coordination.',
      },
      {
        title: 'Free Local Home Valuation (CMA)',
        description:
          'Human-verified comparative market analysis using real recent neighborhood sales, not generic algorithms.',
      },
    ],
    customSections: [
      {
        title: 'Local Neighborhood Market Guides',
        description:
          'Card strip highlighting 4–6 top local neighborhoods with median sale price, days on market, and lifestyle highlights.',
      },
    ],
    pageTitle: 'Local Real Estate Agents & Home Valuation in [City] | [Business Name]',
    metaDescription:
      'Top-rated local real estate team in [City]. Strategic home selling, buyer representation, and accurate neighborhood market valuations.',
  },

  // =========================================================================
  // 5. FOOD, FITNESS & LIFESTYLE (4)
  // =========================================================================
  {
    id: 'restaurant',
    categoryId: 'food-lifestyle',
    label: 'Restaurant & Cafe',
    schemaType: 'Restaurant',
    industryNiche: 'Neighborhood Bistro & Wood-Fired Kitchen',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Osteria Verbena',
    openingHours: 'Tu-Th 17:00-22:00, Fr-Sa 16:30-23:00, Su 11:00-21:00, Mo Closed',
    trustSignals:
      'Locally Sourced Seasonal Ingredients, James Beard Semifinalist Chef, 4.8 Stars on Google, Private Dining Available',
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
          'Handmade pastas, wood-fired mains, and market-driven small plates updated weekly.',
      },
      {
        title: 'Weekend Brunch & Espresso Bar',
        description:
          'Wood-oven pastries, savory skillets, and craft morning cocktails every Saturday and Sunday.',
      },
      {
        title: 'Private Dining & Chef’s Table',
        description:
          'Intimate seated menus for 12–40 guests with curated wine pairings and dedicated service.',
      },
      {
        title: 'Curated Wine List & Craft Cocktails',
        description:
          'Low-intervention old-world wines, house-infused aperitifs, and zero-proof botanical pairings.',
      },
    ],
    customSections: [
      {
        title: 'Interactive Menu Preview & Table Reservations',
        description:
          'Filterable menu highlights (Dietary tags: GF, V, Vegetarian) paired with a direct OpenTable/Resy reservation CTA.',
      },
    ],
    pageTitle: '[Business Name] | Wood-Fired Kitchen & Wine Bar in [City]',
    metaDescription:
      'Neighborhood bistro in [City] serving handmade pasta, wood-fired seasonal dishes, and curated wines. View our menu and reserve a table online.',
  },
  {
    id: 'artisan-bakery',
    categoryId: 'food-lifestyle',
    label: 'Artisan Bakery',
    schemaType: 'Bakery',
    industryNiche: 'Naturally Leavened Sourdough & French Viennoiserie Bakery',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Hearth & Crumb Bakehouse',
    openingHours: 'We-Su 07:00-15:00 (Or Until Sold Out), Mo-Tu Closed',
    trustSignals:
      '100% Organic Stone-Milled Regional Flour, 36-Hour Cold-Fermented Sourdough, Baked Fresh Every Morning, Custom Event Pre-Orders',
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
          'Country boules, seeded rye, and rosemary olive oil focaccia pulled hot from our deck ovens.',
      },
      {
        title: 'Laminated Pastries & Viennoiserie',
        description:
          'Cultured-butter croissants, cardamom buns, and seasonal fruit galettes baked at dawn.',
      },
      {
        title: 'Custom Celebration & Wedding Cakes',
        description:
          'Bespoke tiered cakes and dessert tables crafted with local orchard fruit and Belgian chocolate.',
      },
      {
        title: 'Morning Espresso & Catering Boxes',
        description:
          'Pre-order pastry assortments for local office meetings, brunches, and weekend gatherings.',
      },
    ],
    customSections: [
      {
        title: 'Weekly Bake Schedule & Pre-Order Cutoff',
        description:
          'Day-by-day specialty loaf calendar (e.g., Friday Jalapeño Cheddar, Saturday Brioche) with 48-hour pre-order CTA.',
      },
    ],
    pageTitle: 'Artisan Sourdough & Pastry Bakery in [City] | [Business Name]',
    metaDescription:
      'Small-batch sourdough bread, butter croissants, and custom celebration cakes baked fresh daily in [City]. View today’s bake schedule & pre-order.',
  },
  {
    id: 'boutique-gym',
    categoryId: 'food-lifestyle',
    label: 'Boutique Gym & Studio',
    schemaType: 'ExerciseGym',
    industryNiche: 'Small-Group Strength Training, Pilates & Mobility Studio',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Forge & Flow Athletic Studio',
    openingHours: 'Mo-Fr 05:30-20:30, Sa-Su 07:00-16:00',
    trustSignals:
      'CSCS & Certified Strength Coaches, Capped 12-Person Classes, No Long-Term Lock-In Contracts, 14-Day Intro Trial Pass',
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
          'Coach-led progressive barbell and kettlebell classes capped at 12 members for personalized form feedback.',
      },
      {
        title: 'Athletic Mobility & Reformer Recovery',
        description:
          'Core stability, joint longevity, and active stretch sessions balancing heavy training days.',
      },
      {
        title: '1-on-1 Personal Coaching',
        description:
          'Custom periodized programming, body-composition check-ins, and habit accountability.',
      },
      {
        title: '14-Day Intro Experience Pass',
        description:
          'Low-commitment introductory package including a movement screen and unlimited classes.',
      },
    ],
    customSections: [
      {
        title: 'Weekly Class Timetable & Intro Offer',
        description:
          'Filterable daily class schedule (Strength, Conditioning, Mobility) paired with a high-conversion 14-Day Trial CTA.',
      },
    ],
    pageTitle: 'Small-Group Strength & Boutique Gym in [City] | [Business Name]',
    metaDescription:
      'Coach-led small-group strength training, mobility classes, and personal coaching in [City]. Capped class sizes & no annual lock-in. Start a 14-day trial.',
  },
  {
    id: 'custom-tailoring',
    categoryId: 'food-lifestyle',
    label: 'Custom Tailoring',
    schemaType: 'ClothingStore',
    industryNiche: 'Bespoke Suits, Bridal Alterations & Master Tailoring',
    locationModel: 'storefront',
    businessNamePlaceholder: 'Sartoria Bellini Tailors',
    openingHours: 'Tu-Fr 10:00-18:30, Sa 10:00-17:00, Private Fittings Available',
    trustSignals:
      '30+ Years Master Tailor Craftsmanship, Italian & British Mill Fabrics, Precision Bridal & Formal Specialist, Express Turnaround Option',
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
          'Full canvas suits and jackets cut from Loro Piana, Vitale Barberis, and Holland & Sherry cloths.',
      },
      {
        title: 'Bridal Gown & Eveningwear Alterations',
        description:
          'Delicate lace hemming, bodice restructuring, and custom bustles handled with multi-fitting precision.',
      },
      {
        title: 'Executive Wardrobe & Denim Tailoring',
        description:
          'Jacket sleeve shortening, trouser tapering, original-hem denim, and coat relining.',
      },
      {
        title: 'Wedding Party & Tuxedo Styling',
        description:
          'Coordinated groom and groomsmen fittings with guaranteed event-week readiness.',
      },
    ],
    customSections: [
      {
        title: '3-Fitting Journey & Turnaround Guide',
        description:
          'Visual timeline explaining Measurement, Basted Fitting, and Final Press for bespoke suiting and bridal alterations.',
      },
    ],
    pageTitle: 'Master Tailor, Bespoke Suits & Alterations in [City] | [Business Name]',
    metaDescription:
      'Master tailoring, made-to-measure suiting, and bridal gown alterations in [City]. Precision craftsmanship & private fittings. Book your appointment.',
  },
];
