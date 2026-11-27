import { Jurisdiction, SpecFormState } from '../types/spec';

export function slugifyBusinessName(name: string): string {
  const cleaned = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'local-business';
}

const chk = (checked: boolean): string => (checked ? '[✓]' : '[ ]');

const val = (input: string, fallback = 'TBD'): string => {
  const trimmed = input.trim();
  return trimmed.length > 0 ? trimmed : fallback;
};

export interface ComplianceSummary {
  title: string;
  shortLabel: string;
  rules: string[];
  markdownSection: string;
}

export function getJurisdictionCompliance(jurisdiction: Jurisdiction): ComplianceSummary {
  switch (jurisdiction) {
    case 'na':
      return {
        title: 'North America (USA / Canada)',
        shortLabel: 'US / CA Standard (CCPA/CPRA, PIPEDA, ADA)',
        rules: [
          'Accessible Privacy Policy & Terms of Service linked in footer (CCPA/CPRA & PIPEDA aligned).',
          'Explicit SMS/Email opt-in disclosure beneath lead forms (TCPA / CASL compliance).',
          'Standard Google Fonts CDN or self-hosted fonts permitted; use font-display: swap.',
          'Maps and review widgets may load lazily on scroll; no mandatory pre-load wall required.',
          'WCAG 2.1 Level AA & ADA Title III accessibility baseline across all interactive controls.',
        ],
        markdownSection: `### Jurisdiction: North America (USA / Canada)
- [✓] **Legal Pages & Disclosures**: Include accessible \`Privacy Policy\` and \`Terms of Service\` links in the global footer aligned with CCPA/CPRA (US) and PIPEDA (Canada).
- [✓] **Lead Form Opt-In (TCPA / CASL)**: Display clear consent copy below every contact/quote form stating that submitting the form grants permission to respond via phone, email, or SMS (with opt-out notice).
- [✓] **Web Font Hosting**: Google Fonts CDN (\`preconnect\` + \`display=swap\`) OR locally self-hosted WOFF2 fonts are both permitted.
- [✓] **Third-Party Maps & Review Widgets**: Native \`loading="lazy"\` embeds are permitted without a two-click blocking wall (unless SAB mode disables the map entirely).
- [✓] **Cookie & Analytics Notice**: Provide a non-intrusive privacy/cookie notice if non-essential marketing pixels or analytics are added in LIVE mode.
- [✓] **Accessibility (ADA Title III / WCAG 2.1 AA)**: Enforce semantic landmarks, 4.5:1 text contrast, keyboard navigation, and descriptive \`alt\` attributes.`,
      };

    case 'uk':
      return {
        title: 'United Kingdom (UK GDPR / PECR)',
        shortLabel: 'UK GDPR & PECR (Granular Consent + 2-Click Embeds)',
        rules: [
          'Strict prior opt-in consent before firing any non-essential cookies, analytics, or ad tags (PECR).',
          'Granular Consent Banner with equally prominent "Accept All", "Reject All", and "Manage Preferences".',
          'Two-click consent facade required for Google Maps and external review widgets before third-party connections.',
          'Self-hosted WOFF2 fonts strongly recommended to minimize third-party IP disclosure.',
          'Dedicated Privacy Policy, Cookie Policy, and UK Company/VAT details (if applicable) in footer.',
        ],
        markdownSection: `### Jurisdiction: United Kingdom (UK GDPR / PECR)
- [✓] **Granular Cookie & Tracking Consent (PECR)**: Do NOT load non-essential analytics, pixels, or marketing scripts prior to explicit user opt-in. Provide a persistent consent banner & footer settings trigger with equally weighted **Accept All**, **Reject All**, and **Manage Preferences** buttons (no dark patterns).
- [✓] **Two-Click Facade for Maps & External Widgets**: Wrap any Google Maps iframe or live third-party review widget in a static local placeholder card ("Load Interactive Map / Reviews — connects to external provider") so zero external requests fire until the user clicks.
- [✓] **Font Hosting**: Self-host all WOFF2 font files locally from the origin domain (preferred under UK GDPR to eliminate third-party IP leakage to external CDNs).
- [✓] **Mandatory Legal Links**: Footer must include dedicated \`Privacy Policy\`, \`Cookie Policy\`, and UK statutory trading details (Registered Company Name, Registration Number, and VAT Number if registered).
- [✓] **Lead Form Data Minimization**: Collect only essential contact fields, include an unchecked marketing opt-in box (if marketing is used), and link directly to the Privacy Policy beside the submit button.`,
      };

    case 'eu':
      return {
        title: 'European Union / Switzerland (EU GDPR Strict / nFADP)',
        shortLabel: 'EU / CH Strict GDPR (Zero CDN Fonts + Impressum + 2-Click)',
        rules: [
          'Mandatory Impressum / Legal Notice + Datenschutzerklärung / Privacy Policy linked from every page.',
          'ZERO external font requests: all WOFF2 fonts MUST be self-hosted locally (no Google Fonts CDN).',
          'Mandatory Two-Click Consent Wall for ALL external embeds (Google Maps, Review Widgets, Video).',
          'Strict opt-in Consent Management Platform (CMP) blocking all non-essential scripts by default.',
          'Form privacy acknowledgment & zero unauthorized third-party trackers or US data transfers before consent.',
        ],
        markdownSection: `### Jurisdiction: European Union / Switzerland (EU GDPR Strict / nFADP)
- [✓] **Mandatory Impressum & Privacy Notice**: Every page footer MUST provide 1-click access to \`Impressum / Legal Notice\` (full legal entity, responsible person, trade registry, VAT/UID) and \`Privacy Policy / Datenschutzerklärung\` (Art. 13 GDPR / Swiss nFADP).
- [✓] **ZERO External Font Requests (Strict Self-Hosting)**: **NEVER** link to \`fonts.googleapis.com\` or \`fonts.gstatic.com\`. Download and bundle all WOFF2 font subsets locally under \`/public/fonts/\` and load exclusively via local \`@font-face\` declarations.
- [✓] **Mandatory Two-Click Consent Wall for ALL External Embeds**: Any Google Maps iframe, third-party review widget, or embedded video MUST render behind an accessible local click-to-load consent facade disclosing the external provider and data transfer before injecting the iframe/script.
- [✓] **Strict Granular Consent Before Non-Essential Scripts**: Default ALL analytics, marketing, and external functional scripts to **OFF**. Provide a balanced consent modal with equal-prominence **Accept All**, **Reject All**, and per-category toggles, plus a persistent footer "Privacy Settings" link to revoke consent at any time.
- [✓] **Contact Form GDPR Compliance**: Include explicit privacy processing disclosure next to the submit button, enforce HTTPS/TLS transport, avoid unnecessary personal fields, and document the form processor's DPA.`,
      };
  }
}

export function generateSpecMarkdown(state: SpecFormState): string {
  const businessName = val(state.businessName, '[Business Name]');
  const isSAB = state.locationModel === 'sab';
  const isDemo = state.projectMode === 'demo';
  const compliance = getJurisdictionCompliance(state.jurisdiction);

  const locationModelLabel =
    state.locationModel === 'storefront'
      ? 'Storefront Business (Public Walk-In Address)'
      : state.locationModel === 'sab'
        ? 'Service-Area Business (SAB — Mobile / Home-Based Privacy Protected)'
        : 'Hybrid Business (Storefront + Mobile Service Area)';

  const projectModeLabel = isDemo
    ? 'DEMO / Pitch Prototype'
    : 'LIVE Production Client';

  const architectureLabel =
    state.pageArchitecture === 'single-page'
      ? 'Single-Page Landing (Anchor-Linked Sections)'
      : 'Multi-View / Multi-Page Application';

  const serviceAreasList = state.serviceAreas
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const trustSignalsList = state.trustSignals
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const s = state.standardSections;

  // Calculate Project Overview metrics (Estimated Page Count & Total Content Modules Selected)
  const standardSectionFlags = [
    s.utilityBarHeader,
    s.cleanHero,
    s.coreServicesGrid,
    s.whyChooseUsTrustBar,
    s.midPageQuickRequestForm,
    s.customerReviewsShowcase,
    s.recentWorkGallery,
    s.ourTeamShowcase,
    s.interactiveFaq,
    s.locationServiceAreasFooter,
  ];
  const standardModulesCount = standardSectionFlags.filter(Boolean).length;
  const customModulesCount = state.customSections.length;
  const totalContentModules = standardModulesCount + customModulesCount;

  const corePagesCount =
    state.pageArchitecture === 'single-page'
      ? 1
      : 1 +
        (s.coreServicesGrid ? 1 : 0) +
        (s.whyChooseUsTrustBar || s.ourTeamShowcase ? 1 : 0) +
        (s.customerReviewsShowcase ? 1 : 0) +
        (s.recentWorkGallery ? 1 : 0) +
        (s.midPageQuickRequestForm || s.locationServiceAreasFooter ? 1 : 0);

  const serviceDetailPagesCount =
    s.coreServicesGrid && s.serviceDetailPages ? state.services.length : 0;

  const legalPagesLabel =
    state.jurisdiction === 'eu'
      ? 'Impressum + Privacy Policy'
      : state.jurisdiction === 'uk'
        ? 'Privacy Policy + Cookie Policy'
        : 'Privacy Policy + Terms of Service';
  const legalPagesCount = 2;

  const estimatedPageCount = corePagesCount + serviceDetailPagesCount + legalPagesCount;

  const pageBreakdownParts = [
    state.pageArchitecture === 'single-page'
      ? '1 primary landing page'
      : `${corePagesCount} core views`,
    ...(serviceDetailPagesCount > 0
      ? [
          `${serviceDetailPagesCount} service detail ${
            serviceDetailPagesCount === 1 ? 'page' : 'pages'
          }`,
        ]
      : []),
    `${legalPagesCount} legal (${legalPagesLabel})`,
  ];

  // Build JSON-LD preview block
  const jsonLdAddressSection = isSAB
    ? `  // SAB PRIVACY RULE: Omit streetAddress & geo coordinates completely.
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "${val(state.cityRegionCountry, 'City, Region, Country')}"
  },`
    : `  "address": {
    "@type": "PostalAddress",
    "streetAddress": "${val(state.streetAddress, '123 Main Street')}",
    "addressLocality": "${val(state.cityRegionCountry, 'City, Region, Country')}"
  },${
    state.geoCoordinates.trim()
      ? `\n  "geo": {\n    "@type": "GeoCoordinates",\n    "latitude": "${state.geoCoordinates.split(',')[0]?.trim() || 'LAT'}",\n    "longitude": "${state.geoCoordinates.split(',')[1]?.trim() || 'LNG'}"\n  },`
      : ''
  }`;

  const areaServedJson =
    serviceAreasList.length > 0
      ? `\n  "areaServed": [${serviceAreasList.map((a) => `"${a}"`).join(', ')}],`
      : '';

  // Services markdown
  const servicesMarkdown =
    state.services.length > 0
      ? state.services
          .map(
            (svc, idx) =>
              `${idx + 1}. **${val(svc.title, `Service ${idx + 1}`)}** — ${val(
                svc.description,
                'Clear customer-focused benefit and scope summary.'
              )}`
          )
          .join('\n')
      : '_No services listed yet. Add at least 3–6 core services in Section 4._';

  // Custom sections markdown
  const customSectionsMarkdown =
    state.customSections.length > 0
      ? state.customSections
          .map(
            (mod, idx) =>
              `- [✓] **Custom Module ${idx + 1}: ${val(mod.title, 'Untitled Custom Section')}**\n  - *Functionality & Content*: ${val(
                mod.description,
                'Define interactive behavior, user inputs, and conversion CTA.'
              )}`
          )
          .join('\n')
      : '- [ ] _No custom idea modules added._';

  // Review method markdown
  const reviewMarkdown =
    state.reviewMethod === 'widget'
      ? `- [✓] **Method A: Direct Live Review Widget Embed**
- [ ] **Method B: Verified Review Cards + Direct Review Wall Link**
- **Live Widget Embed URL**: \`${val(state.reviewWidgetUrl, 'PENDING_WIDGET_URL')}\`
- **Fallback Direct Google Reviews URL**: \`${val(state.reviewFallbackUrl, 'PENDING_GOOGLE_REVIEWS_URL')}\`
- **Implementation Rule**: ${
          state.jurisdiction === 'na'
            ? 'Lazy-load the live widget iframe/script below the fold with a reserved min-height container to prevent Cumulative Layout Shift (CLS) and provide a fallback link if third-party scripts are blocked.'
            : 'MANDATORY COMPLIANCE WRAPPER: Render a static two-click consent facade displaying the review summary before loading the third-party widget URL, plus always expose the direct fallback link.'
        }`
      : `- [ ] **Method A: Direct Live Review Widget Embed**
- [✓] **Method B: Verified Review Cards + Direct Review Wall Link**
- **Direct Google / Review Wall URL**: \`${val(state.reviewFallbackUrl, 'PENDING_GOOGLE_REVIEWS_URL')}\`
- **Verified Rating Summary**: ${val(state.reviewRatingSummary, 'Display verified average rating and total review count')}
- **Implementation Rule**: Render 3–6 attributable customer review cards (reviewer name, service performed, concise outcome quote, date) with zero third-party script bloat, paired with a high-visibility external CTA linking to the verified review wall (\`rel="noopener noreferrer"\`).`;

  // Map embed rule
  const mapMarkdown = isSAB
    ? `- **Google Maps Embed**: \`DISABLED (SAB Privacy Rule — Do NOT embed a pinned street address map. Display a clean visual Service-Area Coverage List / regional boundary badge instead.)\``
    : `- **Google Maps Embed URL**: \`${val(state.googleMapsEmbedUrl, 'PENDING_GOOGLE_MAPS_EMBED_URL')}\`
- **Map Loading Rule**: ${
        state.jurisdiction === 'na'
          ? 'Use `loading="lazy"` and descriptive `title="Business location map"` for accessibility.'
          : 'MANDATORY TWO-CLICK FACADE: Render a local static map placeholder card with a "Load Google Map" button; inject the iframe ONLY after explicit user click.'
      }`;

  // Project mode directive
  const modeDirectives = isDemo
    ? `> **DEMO / PITCH PROTOTYPE MODE ACTIVE**
> - Focus on rapid visual impact, conversion clarity, and realistic localized copy so the client immediately recognizes their business.
> - Mark unverified placeholder metrics, stock/generated demo imagery, or sample reviews clearly in code comments for client handoff.
> - Forms should show a realistic interactive confirmation state even if the access key is still a placeholder.`
    : `> **LIVE PRODUCTION CLIENT MODE ACTIVE**
> - **ZERO placeholder copy, lorem ipsum, or unverified claims permitted anywhere in the build.**
> - Every phone link (\`tel:\`), email (\`mailto:\`), license number, review URL, and form endpoint MUST be verified live client data before deployment.
> - Enforce production SEO hygiene: canonical URL, OpenGraph tags, XML sitemap, \`robots.txt\`, and Core Web Vitals optimization (LCP < 2.5s, CLS < 0.1).`;

  return `# Website Build Specification — ${businessName}

> Generated with **LocalBiz Spec.md Generator**
> **Project Mode**: ${projectModeLabel}
> **Location Model**: ${locationModelLabel}
> **Compliance Profile**: ${compliance.title}

---

## Project Overview

This build delivers a **${architectureLabel}** for **${businessName}** (${val(state.industryNiche)}) serving **${val(state.cityRegionCountry)}**, configured under **${compliance.title}** privacy rules.

| Scope Metric | Estimate / Summary |
| :--- | :--- |
| **Estimated Page Count** | **${estimatedPageCount} ${estimatedPageCount === 1 ? 'page' : 'pages'}** (${pageBreakdownParts.join(' + ')}) |
| **Total Content Modules Selected** | **${totalContentModules} ${totalContentModules === 1 ? 'module' : 'modules'}** (${standardModulesCount} of 10 standard sections + ${customModulesCount} custom ${customModulesCount === 1 ? 'section' : 'sections'}) |
| **Core Services Featured** | **${state.services.length}** ${state.services.length === 1 ? 'service' : 'services'}${serviceDetailPagesCount > 0 ? ' (with dedicated detail pages)' : ''} |
| **Reputation Strategy** | ${state.reviewMethod === 'widget' ? 'Method A — Direct Live Review Widget Embed' : 'Method B — Verified Review Cards + Review Wall Link'} |
| **Lead Capture Integration** | \`${state.formProvider}\` |

---

## 1. Project Mode & Business Identity

${modeDirectives}

### Core Business Profile
- **Project Mode**: ${projectModeLabel}
- **Operating Location Model**: ${locationModelLabel}
- **Business Name**: ${businessName}
- **Industry / Niche**: ${val(state.industryNiche)}
- **Schema.org \`@type\`**: \`${val(state.schemaType, 'LocalBusiness')}\`
${
  isSAB
    ? `- **Public Street Address**: \`NOT_PUBLIC\` *(Strict SAB Privacy Rule: Never display a home/private street address in UI, footer, meta tags, or JSON-LD)*
- **Geo Coordinates**: \`NOT_PUBLIC\``
    : `- **Public Street Address**: ${val(state.streetAddress)}
- **Geo Coordinates (Lat, Lng)**: ${val(state.geoCoordinates, 'Not specified')}`
}
- **City / Region / Country**: ${val(state.cityRegionCountry)}
- **Language / Locale**: \`${val(state.languageLocale, 'en-US')}\`
- **Primary Phone (E.164)**: \`${val(state.phone)}\` *(Render as clickable \`tel:\` link)*
- **Business Email**: \`${val(state.email)}\`
- **Opening Hours**: ${val(state.openingHours)}

### Service Areas
${
  serviceAreasList.length > 0
    ? serviceAreasList.map((area) => `- ${area}`).join('\n')
    : '- TBD'
}

### Verified Trust Signals & Licenses
${
  trustSignalsList.length > 0
    ? trustSignalsList.map((signal) => `- [✓] ${signal}`).join('\n')
    : '- [ ] Add verified licenses, insurance, warranties, and accreditations.'
}

---

## 2. Jurisdiction & Privacy Compliance

${compliance.markdownSection}

---

## 3. Visual Design System

### Color Tokens
| Token | Hex Value | Usage |
| :--- | :--- | :--- |
| **Primary Brand** | \`${state.primaryColor.toUpperCase()}\` | Headers, primary typography anchors, trust badges, key brand accents |
| **Secondary Surface** | \`${state.secondarySurfaceColor.toUpperCase()}\` | Alternating section backgrounds, subtle cards, callout panels |
| **CTA Accent** | \`${state.ctaAccentColor.toUpperCase()}\` | High-contrast primary action buttons (Call Now, Request Quote, Book) |
| **Page Background** | \`${state.backgroundColor.toUpperCase()}\` | Main canvas background (verify >= 4.5:1 WCAG AA text contrast) |

### Typography & Aesthetic Direction
- **Heading Font**: \`${val(state.headingFont)}\`
- **Body Font**: \`${val(state.bodyFont)}\`
- **Font Loading Policy**: ${
    state.jurisdiction === 'eu'
      ? 'STRICT LOCAL SELF-HOSTING ONLY (WOFF2 in `/public/fonts/`; zero requests to Google Fonts CDN).'
      : state.jurisdiction === 'uk'
        ? 'Self-hosted WOFF2 strongly recommended for UK GDPR minimization.'
        : 'Google Fonts CDN (`display=swap`) or self-hosted WOFF2.'
  }
- **Visual Vibe**: ${val(state.visualVibe)}
- **Competitor Reference & Differentiation Notes**: ${val(state.competitorNotes, 'None provided.')}

---

## 4. Modular Page Architecture & Sections

### Site Structure Mode
- ${chk(state.pageArchitecture === 'single-page')} **Single-Page Landing** *(Smooth anchor navigation with sticky header CTAs)*
- ${chk(state.pageArchitecture === 'multi-page')} **Multi-View / Multi-Page** *(Dedicated routes for Home, Services, About, Reviews, Contact, and Legal)*

### Standard Section Checklist
- ${chk(s.utilityBarHeader)} **Utility Bar & Sticky Header** *(Hours/service-area strip + single-row navigation + tap-to-call CTA)*
- ${chk(s.cleanHero)} **Clean Hero Without Heavy Form** *(Benefit-led H1, clear subheadline, primary Call + Quote CTAs, authentic visual)*
- ${chk(s.coreServicesGrid)} **Core Services Grid** *(Scannable cards covering all listed services below)*
  - ${chk(s.coreServicesGrid && s.serviceDetailPages)} **Dedicated Service Detail Pages / Views** *(Expandable SEO landing view per core service)*
- ${chk(s.whyChooseUsTrustBar)} **Why Choose Us & Trust Bar** *(Verified licenses, warranties, local credentials adjacent to claims)*
- ${chk(s.midPageQuickRequestForm)} **Mid-Page Quick Request Form** *(Low-friction 3–4 field lead capture integrated with form provider)*
- ${chk(s.customerReviewsShowcase)} **Customer Reviews Showcase** *(Configured per Section 5 Reputation Strategy)*
- ${chk(s.recentWorkGallery)} **Recent Work Gallery** *(Before/after or local project showcase with captions)*
- ${chk(s.ourTeamShowcase)} **Our Team Showcase** *(Real staff/owner portraits and credentials to build local trust)*
- ${chk(s.interactiveFaq)} **Interactive FAQ Accordion** *(Accessible keyboard-navigable answers addressing pricing, timing, and warranty)*
- ${chk(s.locationServiceAreasFooter)} **Location / Service Areas & Footer** *(Service coverage list, hours, NAP consistency${isSAB ? ' without street address' : ''}, and mandatory compliance links)*

### Core Services List
${servicesMarkdown}

### Custom Idea Modules
${customSectionsMarkdown}

---

## 5. Customer Reviews & Reputation Integration

${reviewMarkdown}

---

## 6. Technical, SEO & Integrations

### On-Page SEO Metadata
- **Page \`<title>\`** (${state.pageTitle.length} chars): \`${val(state.pageTitle)}\`
- **Meta \`description\`** (${state.metaDescription.length} chars): \`${val(state.metaDescription)}\`
- **OpenGraph & Canonical**: Mirror \`<title>\` and \`description\` in \`og:title\` / \`og:description\`, add canonical URL and valid \`lang="${val(state.languageLocale, 'en-US')}"\` on \`<html>\`.

### Structured Data (JSON-LD Blueprint)
\`\`\`json
{
  "@context": "https://schema.org",
  "@type": "${val(state.schemaType, 'LocalBusiness')}",
  "name": "${businessName}",
  "telephone": "${val(state.phone)}",
  "email": "${val(state.email)}",
${jsonLdAddressSection}${areaServedJson}
  "openingHours": "${val(state.openingHours)}"
}
\`\`\`

### Maps & Lead Form Integration
${mapMarkdown}
- **Form Provider**: \`${state.formProvider}\`
- **Form Access Key / Endpoint**: \`${val(state.formAccessKey, 'PENDING_FORM_KEY')}\`
- **Form Requirements**:
  - [✓] Client-side validation with accessible inline \`aria-invalid\` & \`aria-describedby\` error messages.
  - [✓] Hidden honeypot spam field (\`botcheck\` / \`_gotcha\`) + graceful loading, success, and fallback error states.
  - [✓] ${
    state.formProvider === 'Web3Forms'
      ? 'POST JSON to `https://api.web3forms.com/submit` using the configured `access_key`.'
      : 'POST JSON (`Accept: application/json`) to `https://formspree.io/f/[endpoint-id]` using the configured Formspree ID.'
  }

---

## 7. 3-Step Modular Execution Protocol

Execute this specification strictly in three sequential phases. Do NOT skip compliance or accessibility checks between phases.

### Step 1: Foundation, Design Tokens & Compliance Shell
- [ ] Initialize responsive layout architecture (**${architectureLabel}**) with semantic HTML5 landmarks (\`<header>\`, \`<main>\`, \`<section>\`, \`<footer>\`).
- [ ] Configure color tokens (\`${state.primaryColor.toUpperCase()}\`, \`${state.secondarySurfaceColor.toUpperCase()}\`, \`${state.ctaAccentColor.toUpperCase()}\`, \`${state.backgroundColor.toUpperCase()}\`) and typography (\`${val(state.headingFont)}\` / \`${val(state.bodyFont)}\`) obeying **${compliance.title}** font-hosting rules.
- [ ] Build the Sticky Header, Utility Bar, Footer, Legal/Compliance links${state.jurisdiction !== 'na' ? ', and Granular Consent Manager' : ''}.
- [ ] Enforce Location Model rules: ${
    isSAB
      ? 'Confirm `Public Street Address: NOT_PUBLIC` across all templates and zero map pins.'
      : 'Verify NAP (Name, Address, Phone) consistency across Header, Contact section, and Footer.'
  }

### Step 2: Core Modules, Dynamic Services, Custom Sections & Reputation
- [ ] Implement every section marked \`[✓]\` in Section 4 while omitting unchecked \`[ ]\` sections cleanly.
- [ ] Render all **${state.services.length}** Core Services${s.coreServicesGrid && s.serviceDetailPages ? ' along with their dedicated Service Detail Pages/Views' : ''}.
- [ ] Build all **${state.customSections.length}** Custom Idea Module(s) with working interactive UI controls (no static placeholder stubs).
- [ ] Integrate **${state.reviewMethod === 'widget' ? 'Method A (Live Review Widget Embed)' : 'Method B (Verified Review Cards + Review Wall Link)'}** adhering to **${compliance.title}** third-party loading rules.

### Step 3: SEO, JSON-LD Schema, Forms, Accessibility & QA Audit
- [ ] Inject \`<title>\`, \`<meta name="description">\`, OpenGraph tags, and valid \`${val(state.schemaType, 'LocalBusiness')}\` JSON-LD structured data.
- [ ] Wire the **${state.formProvider}** lead capture form with honeypot protection, consent disclosure, and accessible success/error feedback.
- [ ] Run final QA checklist:
  - [ ] Verify WCAG 2.1 AA color contrast (>= 4.5:1 body text), full keyboard Tab/Enter navigation, and screen reader labels.
  - [ ] Verify mobile responsiveness (375px–1440px), clickable \`tel:\` buttons, and zero horizontal overflow.
  - [ ] Confirm compliance audit for **${compliance.title}** (${
    state.jurisdiction === 'eu'
      ? 'zero external font calls, active two-click embed walls, Impressum & Privacy Policy verified'
      : state.jurisdiction === 'uk'
        ? 'PECR opt-in consent banner, two-click embed walls, UK Privacy & Cookie Policy verified'
        : 'Privacy Policy, TCPA/CASL form opt-in notice, and ADA accessibility verified'
  }).
`;
}
