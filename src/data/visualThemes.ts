import {
  ConversionAddOnDefinition,
  ConversionAddOnsState,
  Jurisdiction,
  TemplateThemeId,
  VisualDesignStyleDefinition,
  VisualDesignStyleId,
} from '../types/spec';

export const DEFAULT_CONVERSION_ADDONS: ConversionAddOnsState = {
  liveSliderCostEstimator: false,
  beforeAfterSlider: false,
  usVsCompetitorsTable: false,
  localPaymentTrustStrip: false,
  licensedExpertEeatHeader: false,
  adCampaignZeroNavHeader: false,
};

export const VISUAL_DESIGN_STYLES: VisualDesignStyleDefinition[] = [
  {
    id: 'standard-local',
    label: 'Standard Local Conversion',
    shortDescription: 'Clean, high-trust traditional local layout focused on tap-to-call speed and clarity.',
    templateThemeId: 'industrial-trust',
    status: 'active',
    suggestedPalette: {
      primaryColor: '#0F3D5E',
      secondarySurfaceColor: '#F1F5F9',
      ctaAccentColor: '#D97706',
      backgroundColor: '#FFFFFF',
      headingFont: 'Plus Jakarta Sans',
      bodyFont: 'DM Sans',
    },
    directives: [
      'Use a clean, high-trust local service layout with strong above-the-fold phone and quote CTAs.',
      'Maintain crisp visual hierarchy with subtle `1px` borders, generous padding, and alternating light surface bands.',
      'Keep cards scannable with clear icons/headings, concise 2-line descriptions, and obvious local trust markers adjacent to conversion points.',
    ],
  },
  {
    id: 'modern-saas',
    label: 'Modern SaaS-Inspired (Calendly Style)',
    shortDescription: 'Generous whitespace, crisp rounded-2xl cards, interactive hero estimator card, 60-30-10 color rule.',
    templateThemeId: 'modern-minimal',
    status: 'active',
    suggestedPalette: {
      primaryColor: '#0B3558',
      secondarySurfaceColor: '#F8FAFC',
      ctaAccentColor: '#006BFF',
      backgroundColor: '#FFFFFF',
      headingFont: 'Plus Jakarta Sans',
      bodyFont: 'DM Sans',
    },
    directives: [
      'Enforce strict **60-30-10 color distribution**: 60% clean white canvas, 30% soft slate surfaces, 10% vivid brand accent strictly on primary CTAs and active states.',
      'Use generous vertical breathing room (`py-20`–`py-28`) and crisp `rounded-2xl` surface cards with subtle `1px` borders and soft elevation.',
      'Pair the clean left-aligned hero copy with a sleek, interactive **Hero Estimator / Quick-Booking Preview Card** on the right (no bloated 10-field legacy contact form).',
      'Use crisp micro-interactions (`150ms` transitions), tabular numerals on pricing/stats, and clean stepped workflow callouts.',
    ],
  },
  {
    id: 'boutique-wellness',
    label: 'Boutique Wellness & Warm Hospitality (Tend Style)',
    shortDescription: 'Warm cream #FAF8F5 background, deep forest green #1B3B36, rounded-full pill buttons, calming editorial serif headings.',
    templateThemeId: 'warm-local',
    status: 'active',
    suggestedPalette: {
      primaryColor: '#1B3B36',
      secondarySurfaceColor: '#F2EDE4',
      ctaAccentColor: '#1B3B36',
      backgroundColor: '#FAF8F5',
      headingFont: 'Fraunces',
      bodyFont: 'DM Sans',
    },
    directives: [
      'Anchor the entire experience on a warm cream canvas (`#FAF8F5`) paired with deep forest green (`#1B3B36`) typography, anchors, and primary surfaces.',
      'Style all primary and secondary CTA buttons as refined `rounded-full` pill buttons with generous horizontal padding (`px-7 py-3.5`).',
      'Use calming editorial serif headings (`Fraunces` or `Playfair Display`) with balanced line wrapping paired with airy, human sans-serif body prose.',
      'Prioritize hospitality-grade photography, soft organic spacing, anxiety-reducing copy, and calm, reassuring appointment flows.',
    ],
  },
  {
    id: 'heritage-editorial',
    label: 'Heritage Craft & Bold Editorial (Beardbrand Style)',
    shortDescription: 'High-contrast charcoal #121212 & stark white, bold uppercase display typography, warm amber accents, 2-step guided service selector.',
    templateThemeId: 'signature-atelier',
    status: 'active',
    suggestedPalette: {
      primaryColor: '#121212',
      secondarySurfaceColor: '#1C1C1E',
      ctaAccentColor: '#D97706',
      backgroundColor: '#FFFFFF',
      headingFont: 'Oswald',
      bodyFont: 'Public Sans',
    },
    directives: [
      'Alternate dramatic high-contrast charcoal (`#121212`) bands with stark white (`#FFFFFF`) editorial sections for unmistakable craft authority.',
      'Use bold, condensed uppercase display typography (`Oswald` or `Barlow Condensed`) with tight tracking for section titles and hero statements, accented sparingly with warm amber (`#D97706`).',
      'Feature a **2-Step Guided Service Selector** ("Step 1: Choose Your Need -> Step 2: Match Service & Book") that funnels visitors directly into the right offering.',
      'Emphasize tactile close-up craft imagery, sharp `rounded-none` or `rounded-sm` edges, and crisp hairline rules.',
    ],
  },
  {
    id: 'neo-brutalist',
    label: 'Crisp Neo-Brutalist Shopfront (Gumroad Style)',
    shortDescription: '2px solid dark borders, hard offset shadows shadow-[4px_4px_0px_#0F172A], productized service cards with clear price tags.',
    templateThemeId: null,
    status: 'coming-soon',
    suggestedPalette: {
      primaryColor: '#0F172A',
      secondarySurfaceColor: '#FEF9C3',
      ctaAccentColor: '#FF90E8',
      backgroundColor: '#FFFFFF',
      headingFont: 'Space Grotesk',
      bodyFont: 'DM Sans',
    },
    directives: [
      'Style all primary cards, inputs, and buttons with crisp `border-2 border-[#0F172A]` outlines and hard offset shadows (`shadow-[4px_4px_0px_#0F172A]`) that shift cleanly on hover/active (`translate-x-[2px] translate-y-[2px] shadow-[2px_2px_0px_#0F172A]`).',
      'Present services as **productized shopfront cards** featuring bold upfront price tags (e.g., `"From $149"` or `"Flat Rate $295"`), concise bullet deliverables, and direct instant-booking CTAs.',
      'Use high-contrast ink (`#0F172A`) on crisp white or soft pastel accent panels with zero blurry gradients or glassmorphism.',
      'Ensure strict WCAG AA contrast on every colored button and price tag.',
    ],
  },
];

export function getVisualDesignStyle(id: VisualDesignStyleId): VisualDesignStyleDefinition {
  return VISUAL_DESIGN_STYLES.find((style) => style.id === id) ?? VISUAL_DESIGN_STYLES[0];
}

export const CONVERSION_ADDONS: ConversionAddOnDefinition[] = [
  {
    key: 'liveSliderCostEstimator',
    label: 'Live Slider Cost Estimator',
    shortDescription: 'Interactive range slider for instant ballpark quotes before contact',
    devHours: 2.0,
    getSpecRules: () => [
      'Implement an interactive range slider (`<input type="range">` with accessible `aria-label`, `aria-valuetext`, and tabular-num live readout) plus 2–3 quick scope toggles (e.g., Property Size / Service Tier / Urgency).',
      'Display an instant non-binding ballpark price range (e.g., `$180 – $260`) that updates smoothly in real time with zero network latency.',
      'Include a direct CTA button ("Lock In Exact Quote") that scrolls to or pre-fills the lead request form with the visitor’s selected estimate parameters.',
    ],
  },
  {
    key: 'beforeAfterSlider',
    label: 'Before & After Interactive Visual Slider',
    shortDescription: 'Lightweight comparison slider for visual results',
    devHours: 1.5,
    getSpecRules: () => [
      'Build a lightweight, zero-dependency Before/After split-image comparison slider supporting mouse drag, touch swipe, and keyboard Left/Right arrow control (`role="slider"`, `aria-valuemin="0"`, `aria-valuemax="100"`).',
      'Label both panes explicitly ("Before" and "After") with high-contrast scrim labels and descriptive `alt` text explaining the real transformation.',
      'Ensure smooth compositor-only clip-path/transform updates with zero layout shift on mobile and desktop.',
    ],
  },
  {
    key: 'usVsCompetitorsTable',
    label: 'Us vs. Traditional Competitors Table',
    shortDescription: 'Transparent comparison grid highlighting no hidden fees',
    devHours: 1.0,
    getSpecRules: () => [
      'Render a semantic accessible `<table>` comparing **[Business Name]** against **Typical Local Competitors** across 5–6 concrete customer criteria (Upfront Flat Pricing, No Hidden Fees, Licensed/Insured Staff, Written Warranty, Response Time, Clean-Up Guarantee).',
      'Highlight the business column subtly using surface contrast and explicit text + check/cross icons (never convey comparison status by color alone).',
      'Keep copy factual, non-defamatory, and grounded in verifiable operational policies.',
    ],
  },
  {
    key: 'localPaymentTrustStrip',
    label: 'Local Payment & Trust Strip',
    shortDescription: 'Regional payment badges like Apple Pay, iDEAL, Klarna, Venmo',
    devHours: 0.75,
    getSpecRules: (jurisdiction: Jurisdiction) => {
      const regionalMethods =
        jurisdiction === 'eu'
          ? 'SEPA Bank Transfer, iDEAL / Bancontact / TWINT (region-matched), Klarna, Apple Pay, Visa & Mastercard'
          : jurisdiction === 'uk'
            ? 'Faster Payments / Direct Debit, Apple Pay, Google Pay, Klarna, Visa, Mastercard & Amex'
            : 'Apple Pay, Google Pay, Venmo / Zelle, HSA/FSA or 0% Financing (if applicable), Visa, Mastercard & Amex';
      return [
        `Render a clean, low-noise monochrome payment & acceptance strip near pricing/CTAs featuring regionally relevant methods: **${regionalMethods}**.`,
        'Use crisp inline SVG/text marks with accessible labels rather than heavy third-party image hotlinks.',
        'Pair with a 1-line billing clarity statement (e.g., "No surprise dispatch fees · Pay securely upon completion").',
      ];
    },
  },
  {
    key: 'licensedExpertEeatHeader',
    label: 'Licensed Expert E-E-A-T Header',
    shortDescription: 'Verified license/credentials bar for medical, legal, and financial pros',
    devHours: 1.0,
    getSpecRules: () => [
      'Display a dedicated E-E-A-T (Experience, Expertise, Authoritativeness, Trustworthiness) credential banner immediately beneath the hero or in the primary service header.',
      'Include the Lead Practitioner/Owner’s full name, verifiable State/Board License Number, active regulatory association, years in practice, and a "Last Reviewed / Verified" date stamp.',
      'Mirror professional credentials and `hasCredential` / `memberOf` attributes inside the page’s JSON-LD structured data.',
    ],
  },
  {
    key: 'adCampaignZeroNavHeader',
    label: 'Ad-Campaign Focus Mode (Zero-Nav Header)',
    shortDescription: 'Hides top navigation links to maximize paid ad call/form conversions',
    devHours: 0.75,
    getSpecRules: () => [
      'Enforce **Zero-Nav Conversion Header** mode: remove standard multi-link navigation menus (`About`, `Blog`, `FAQ`, etc.) from the top header to eliminate exit leaks for paid Google/Meta Ads traffic.',
      'Display ONLY the Business Brand Wordmark on the left, a single high-contrast primary `tel:` Call button + Quote anchor CTA on the right, and optional service-area/hours utility line.',
      'Retain all mandatory legal/compliance links (`Privacy Policy`, `Terms` / `Impressum`) cleanly in the global footer so ad-network and regional compliance remain 100% intact.',
    ],
  },
];

/**
 * Visual style -> Mother Template theme pack (palette- and name-based; confirm visually).
 * `clean-clinical` has no generator style yet: it is reserved for the health presets (coming-soon).
 * `neo-brutalist` has no template equivalent: it stays coming-soon and exports fall back to industrial-trust with a warning.
 */
export function getTemplateThemeId(styleId: VisualDesignStyleId): { themeId: TemplateThemeId; exact: boolean } {
  const style = VISUAL_DESIGN_STYLES.find((candidate) => candidate.id === styleId);
  if (style && style.templateThemeId) return { themeId: style.templateThemeId, exact: true };
  return { themeId: 'industrial-trust', exact: false };
}
