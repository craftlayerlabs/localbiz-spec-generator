import { Jurisdiction, SpecFormState } from '../types/spec';
import { INDUSTRY_PRESETS } from '../data/presets';
import { CONVERSION_ADDONS, getVisualDesignStyle } from '../data/visualThemes';
import { buildLocalBusinessJsonLd, isPlaceholderValue } from './jsonLdBuilder';
import { ProjectOverview } from './projectOverview';
import { neutralizeInlineText } from './textSanitizer';
import { APP_VERSION } from '../version';
import { formatLocationSummary } from './projectState';
import {
  validateAndNormalizePhone,
  validateEmail,
  validateFormConfig,
  validateReviewData,
} from './validators';

export function slugifyBusinessName(name: string): string {
  const cleaned = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'local-business';
}

/**
 * Color tokens are printed upper-cased inside code spans AND inside a Markdown table.
 * Valid hex values pass through; anything else is neutralized to a single safe line and
 * "|" is replaced so a stray pipe cannot add a table column.
 */
const colorToken = (input: string): string => {
  const safe = neutralizeInlineText(input);
  if (/^#[0-9A-Fa-f]{3,8}$/.test(safe)) return safe.toUpperCase();
  return safe.replace(/\|/g, '/').toUpperCase();
};

const chk = (checked: boolean): string => (checked ? '[✓]' : '[ ]');

const val = (input: string, fallback = 'TBD — confirm with client'): string => {
  // Single-line + control/backtick-safe so pasted text cannot inject Markdown structure.
  const trimmed = neutralizeInlineText(input);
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
        shortLabel: 'US / CA Technical Checklist (CCPA/CPRA, PIPEDA, WCAG AA)',
        rules: [
          'Link accessible Privacy Policy & Terms of Service in footer (requires jurisdiction-specific legal review).',
          'Include explicit SMS/Email opt-in disclosure beneath lead forms (review against TCPA / CASL).',
          'Standard Google Fonts CDN or locally self-hosted WOFF2 fonts permitted; use font-display: swap.',
          'Maps and review widgets may load lazily on scroll; no pre-load consent wall strictly required by default.',
          'Target WCAG 2.1 Level AA accessibility across all interactive controls, contrast, and landmarks.',
        ],
        markdownSection: `### Jurisdiction: North America (USA / Canada)
> **Technical Checklist Notice**: The items below are engineering guardrails, not legal advice. Legal copy, privacy policies, and SMS/email disclosures MUST be reviewed by qualified counsel for the client's specific state, province, and industry.

- [✓] **Legal Pages & Disclosures**: Include accessible \`Privacy Policy\` and \`Terms of Service\` links in the global footer (client-approved copy aligned with applicable US state privacy laws / PIPEDA).
- [✓] **Lead Form Opt-In Disclosure**: Display clear consent copy below every contact/quote form explaining how submitted contact details are used (review SMS/email wording against TCPA / CASL).
- [✓] **Web Font Hosting**: Google Fonts CDN (\`preconnect\` + \`display=swap\`) OR locally self-hosted WOFF2 fonts are permitted.
- [✓] **Third-Party Maps & Review Widgets**: Native \`loading="lazy"\` embeds are permitted (unless SAB mode disables the map entirely).
- [✓] **Cookie & Analytics Notice**: Provide a clear privacy/cookie notice if non-essential marketing pixels or analytics are added in LIVE mode.
- [✓] **Accessibility (WCAG 2.1 AA Baseline)**: Enforce semantic landmarks, 4.5:1 text contrast, keyboard navigation, and descriptive \`alt\` attributes.`,
      };

    case 'uk':
      return {
        title: 'United Kingdom (UK GDPR / PECR)',
        shortLabel: 'UK Technical Checklist (Granular Consent + 2-Click Embeds)',
        rules: [
          'Block non-essential cookies, analytics, and ad tags until explicit opt-in consent is recorded.',
          'Provide a balanced Consent Banner with equally prominent "Accept All", "Reject All", and "Manage Preferences".',
          'Wrap Google Maps and third-party review widgets behind a two-click local consent facade.',
          'Self-host WOFF2 fonts locally from origin to minimize third-party IP disclosure.',
          'Include Privacy Policy, Cookie Policy, and statutory UK trading details (reviewed by legal counsel).',
        ],
        markdownSection: `### Jurisdiction: United Kingdom (UK GDPR / PECR)
> **Technical Checklist Notice**: The items below are engineering guardrails, not legal advice. Have qualified UK privacy counsel review final policies, lawful bases, and statutory company disclosures before launch.

- [✓] **Granular Cookie & Tracking Consent**: Do NOT load non-essential analytics, pixels, or marketing scripts prior to explicit user opt-in. Provide a persistent consent banner & footer settings trigger with equally weighted **Accept All**, **Reject All**, and **Manage Preferences** controls.
- [✓] **Two-Click Facade for Maps & External Widgets**: Wrap any Google Maps iframe or live third-party review widget in a static local placeholder card ("Load Interactive Map / Reviews — connects to external provider") so zero external requests fire before user interaction.
- [✓] **Font Hosting**: Self-host all WOFF2 font files locally from the origin domain to avoid third-party CDN IP disclosure.
- [✓] **Legal Links & Trading Details**: Footer must include dedicated \`Privacy Policy\`, \`Cookie Policy\`, and client-verified UK statutory trading details (Registered Company Name, Registration Number, and VAT Number where applicable).
- [✓] **Lead Form Data Minimization**: Collect only essential contact fields, keep optional marketing checkboxes unchecked by default, and link directly to the Privacy Policy beside the submit button.`,
      };

    case 'eu':
      return {
        title: 'European Union / Switzerland (EU GDPR Strict / nFADP)',
        shortLabel: 'EU / CH Strict Technical Checklist (Local Fonts + Impressum + 2-Click)',
        rules: [
          'Link Impressum / Legal Notice + Datenschutzerklärung / Privacy Policy from every page (counsel-reviewed copy).',
          'ZERO external font requests: self-host all WOFF2 fonts locally (no Google Fonts CDN).',
          'Mandatory Two-Click Consent Wall for ALL external embeds (Google Maps, Review Widgets, Video).',
          'Block all non-essential scripts by default behind a granular opt-in Consent Management modal.',
          'Document form processor DPA and display explicit privacy processing notice beside every submit button.',
        ],
        markdownSection: `### Jurisdiction: European Union / Switzerland (EU GDPR Strict / nFADP)
> **Technical Checklist Notice**: The items below are strict privacy-by-design engineering guardrails, not legal advice. Final Impressum, Datenschutzerklärung, and Data Processing Agreements (DPAs) MUST be reviewed by qualified EU/Swiss legal counsel before launch.

- [✓] **Impressum & Privacy Notice**: Every page footer MUST provide 1-click access to \`Impressum / Legal Notice\` (client-verified legal entity, responsible person, registry, VAT/UID) and \`Privacy Policy / Datenschutzerklärung\`.
- [✓] **ZERO External Font Requests (Strict Self-Hosting)**: **NEVER** link to \`fonts.googleapis.com\` or \`fonts.gstatic.com\`. Bundle all WOFF2 font subsets locally under \`/public/fonts/\` and load exclusively via local \`@font-face\` declarations.
- [✓] **Mandatory Two-Click Consent Wall for ALL External Embeds**: Any Google Maps iframe, third-party review widget, or embedded video MUST render behind an accessible local click-to-load consent facade disclosing the external provider before injecting the iframe/script.
- [✓] **Strict Granular Consent Before Non-Essential Scripts**: Default ALL analytics, marketing, and external functional scripts to **OFF**. Provide a balanced consent modal with equal-prominence **Accept All**, **Reject All**, and per-category toggles, plus a persistent footer "Privacy Settings" link to revoke consent at any time.
- [✓] **Contact Form Privacy Hygiene**: Include explicit privacy processing disclosure next to the submit button, enforce HTTPS/TLS transport, minimize personal fields, and verify the form processor's DPA.`,
      };
  }
}

/**
 * Collects actionable validation & production-readiness warnings for both the UI and generated spec.md.
 */
export function getSpecValidationWarnings(state: SpecFormState): string[] {
  const { warnings: jsonLdWarnings } = buildLocalBusinessJsonLd(state);
  const warnings = [...jsonLdWarnings];

  const phoneCheck = validateAndNormalizePhone(
    state.phone,
    state.jurisdiction,
    state.languageLocale
  );
  const emailCheck = validateEmail(state.email);
  const reviewCheck = validateReviewData(state);
  const formConfigCheck = validateFormConfig(state);

  if (state.trustSignals.trim().length > 0 && !state.trustSignalsVerified) {
    warnings.push(
      'Trust signals / licenses are marked unverified and will be rendered as unchecked [ ] items until confirmed with the client.'
    );
  }

  for (const w of reviewCheck.warnings) {
    warnings.push(w);
  }

  for (const w of formConfigCheck.warnings) {
    warnings.push(w);
  }

  if (state.projectMode === 'live') {
    if (phoneCheck.isEmpty) {
      warnings.push('LIVE mode requires a valid client phone number (E.164 format).');
    }
    if (!emailCheck.isEmpty && !emailCheck.isValid) {
      // Already reported via jsonLdWarnings; no duplicate needed
    }
    if (state.locationModel !== 'sab' && !state.publicAddressConfirmed) {
      const alreadyWarned = warnings.some((w) =>
        w.toLowerCase().includes('public address disclosure is not confirmed')
      );
      if (!alreadyWarned) {
        warnings.push(
          'Storefront/Hybrid LIVE build requires explicit public address disclosure confirmation in Section 01 before publishing street address or map embeds.'
        );
      }
    }
  }

  return warnings;
}

export function generateSpecMarkdown(state: SpecFormState): string {
  const businessName = val(state.businessName, '[Business Name — TBD]');
  const isSAB = state.locationModel === 'sab';
  const isDemo = state.projectMode === 'demo';
  const compliance = getJurisdictionCompliance(state.jurisdiction);
  const visualStyle = getVisualDesignStyle(state.visualDesignStyle);
  const activePreset = INDUSTRY_PRESETS.find((p) => p.id === state.businessTypeId);

  const phoneCheck = validateAndNormalizePhone(
    state.phone,
    state.jurisdiction,
    state.languageLocale
  );
  const emailCheck = validateEmail(state.email);
  const reviewCheck = validateReviewData(state);
  const formConfig = validateFormConfig(state);
  const locationSummary = neutralizeInlineText(formatLocationSummary(state));
  const reviewSourceSafe = neutralizeInlineText(state.reviewSource);
  const reviewDateSafe = neutralizeInlineText(state.reviewVerificationDate);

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
    .map((s) => neutralizeInlineText(s))
    .filter((s) => !isPlaceholderValue(s));

  const trustSignalsList = state.trustSignals
    .split(',')
    .map((s) => neutralizeInlineText(s))
    .filter((s) => !isPlaceholderValue(s));

  const s = state.standardSections;

  // High-Conversion Modular Add-Ons
  const activeAddOns = CONVERSION_ADDONS.filter((addon) => state.conversionAddOns[addon.key]);
  const addOnsChecklistMarkdown = CONVERSION_ADDONS.map(
    (addon) =>
      `- ${chk(state.conversionAddOns[addon.key])} **${addon.label}** *(${addon.shortDescription})*`
  ).join('\n');

  const activeAddOnsTechnicalRules =
    activeAddOns.length > 0
      ? activeAddOns
          .map((addon) => {
            const rules = addon
              .getSpecRules(state.jurisdiction)
              .map((rule) => `  - [✓] ${rule.replace(/\[Business Name\]/g, businessName)}`)
              .join('\n');
            return `#### ${addon.label}\n${rules}`;
          })
          .join('\n\n')
      : '_No specialized conversion add-ons selected._';

  // Safe JSON-LD object built purely and serialized via JSON.stringify (zero comments, zero manual concatenation)
  const { jsonLd, warnings: jsonLdWarnings } = buildLocalBusinessJsonLd(state);
  const serializedJsonLd = JSON.stringify(jsonLd, null, 2);

  const jsonLdNotesLines: string[] = [];
  if (isSAB) {
    jsonLdNotesLines.push(
      '- **SAB Privacy Enforcement**: `streetAddress`, `postalCode`, and `geo` coordinates are strictly omitted from JSON-LD so private residential addresses are never exposed.'
    );
  } else if (!state.publicAddressConfirmed) {
    jsonLdNotesLines.push(
      '- **Public Address Confirmation Pending**: Street address, postal code, and geo coordinates are omitted until public disclosure is explicitly confirmed in Section 01.'
    );
  }
  jsonLdNotesLines.push(
    '- **Reviews & Ratings Schema Policy**: `Review` and `AggregateRating` are intentionally omitted from business JSON-LD by default to prevent unverified or non-compliant rich-snippet markup.'
  );
  if (state.emergencyAvailability.trim()) {
    jsonLdNotesLines.push(
      `- **Emergency / After-Hours Availability**: Kept separate from Schema.org \`openingHours\` (\`${neutralizeInlineText(state.emergencyAvailability)}\`); display in human-readable UI copy only.`
    );
  }
  for (const warning of jsonLdWarnings) {
    jsonLdNotesLines.push(`- **Validation Notice**: ${warning}`);
  }

  const jsonLdNotesMarkdown =
    jsonLdNotesLines.length > 0 ? `\n${jsonLdNotesLines.join('\n')}\n` : '';

  // Trust signals section — NEVER mark unverified claims as [✓]
  let trustSignalsMarkdown: string;
  if (trustSignalsList.length > 0) {
    const marker = state.trustSignalsVerified ? '[✓]' : '[ ]';
    const suffix = state.trustSignalsVerified
      ? ''
      : ' *(Unverified — confirm documentation with client before launch)*';
    trustSignalsMarkdown = trustSignalsList
      .map((signal) => `- ${marker} ${signal}${suffix}`)
      .join('\n');
  } else if (activePreset && activePreset.suggestedTrustChecklist.length > 0) {
    trustSignalsMarkdown = activePreset.suggestedTrustChecklist
      .map((prompt) => `- [ ] ${prompt}`)
      .join('\n');
  } else {
    trustSignalsMarkdown =
      '- [ ] Add and verify client licenses, insurance, warranties, and accreditations before launch.';
  }

  // Phone display & tel: link — NEVER emit invalid phone into tel: link or mark as verified
  let phoneMarkdownLines: string;
  if (phoneCheck.isEmpty) {
    phoneMarkdownLines = `- **Primary Phone**: \`TBD — confirm with client\` *(Do not emit \`tel:\` link until a valid E.164 phone number is provided)*`;
  } else if (phoneCheck.isValid && phoneCheck.e164) {
    phoneMarkdownLines = `- **Primary Phone (Visible Display)**: \`${phoneCheck.displayValue}\`
- **Primary Phone (\`tel:\` Link & Schema E.164)**: \`tel:${phoneCheck.e164}\` *(Validated E.164: \`${phoneCheck.e164}\`)*`;
  } else {
    phoneMarkdownLines = `- **Primary Phone**: \`INVALID_PHONE — omitted from tel: links and JSON-LD\` *(Entered value could not be validated as E.164; confirm valid phone number with client)*`;
  }

  // Email display — optional when blank; NEVER emit malformed email into JSON-LD or mailto:
  let emailMarkdownLine: string;
  if (emailCheck.isEmpty) {
    emailMarkdownLine = `- **Business Email (Optional)**: \`Not provided\``;
  } else if (emailCheck.isValid && emailCheck.normalized) {
    emailMarkdownLine = `- **Business Email**: \`${emailCheck.normalized}\` *(Valid format; render as \`mailto:${emailCheck.normalized}\`)*`;
  } else {
    emailMarkdownLine = `- **Business Email**: \`INVALID_EMAIL — omitted from mailto: and JSON-LD\` *(Correct or omit email before launch)*`;
  }

  // Structured Address display in Section 1
  const structuredAddressLines = [
    `- **City / Locality**: ${val(state.addressLocality, 'Not provided')}`,
    `- **State / Province / Region**: ${val(state.addressRegion, 'Not provided')}`,
    ...(!isSAB
      ? [
          state.publicAddressConfirmed
            ? `- **Postal / ZIP Code**: ${val(state.postalCode, 'Not provided')}`
            : `- **Postal / ZIP Code**: \`PENDING_PUBLICATION_CONFIRMATION\` *(withheld together with the street address until public disclosure is confirmed)*`,
        ]
      : []),
    `- **Country**: ${val(state.addressCountry, 'Not provided')}`,
  ].join('\n');

  let addressMarkdownLines: string;
  if (isSAB) {
    addressMarkdownLines = `- **Public Street Address**: \`NOT_PUBLIC\` *(Strict SAB Privacy Rule: Never display a home/private street address in UI, footer, meta tags, or JSON-LD)*
- **Geo Coordinates**: \`NOT_PUBLIC\`
${structuredAddressLines}`;
  } else if (!state.publicAddressConfirmed) {
    addressMarkdownLines = `- **Public Street Address**: \`PENDING_PUBLICATION_CONFIRMATION\` *(Public address disclosure is NOT confirmed — do not publish street address, postal code, geo coordinates, or map pin until explicitly confirmed)*
- **Geo Coordinates (Lat, Lng)**: \`OMITTED_UNTIL_CONFIRMED\`
${structuredAddressLines}`;
  } else {
    addressMarkdownLines = `- **Public Street Address** *(Client Disclosure Confirmed)*: ${val(state.streetAddress, 'TBD — confirm with client')}
- **Geo Coordinates (Lat, Lng)**: ${val(state.geoCoordinates, 'Not provided')}
${structuredAddressLines}`;
  }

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

  // Review & Rating Source Verification section — NEVER label unverified data as Verified
  const reviewStatusLabel = reviewCheck.isVerified
    ? `Source-Confirmed (${reviewSourceSafe}${
        reviewDateSafe
          ? ` — checked ${reviewDateSafe}`
          : ''
      })`
    : 'Unverified / Requires Client Confirmation';

  let ratingMetricLine: string;
  if (reviewCheck.parsedRatingValue !== undefined || reviewCheck.parsedReviewCount !== undefined) {
    const scorePart =
      reviewCheck.parsedRatingValue !== undefined
        ? `${reviewCheck.parsedRatingValue.toFixed(1)} / 5.0`
        : 'Rating TBD';
    const countPart =
      reviewCheck.parsedReviewCount !== undefined
        ? `${reviewCheck.parsedReviewCount} reviews`
        : 'Review count TBD';

    ratingMetricLine = reviewCheck.isVerified
      ? `- **Rating & Review Count**: ${scorePart} (${countPart}) — **Verified against source**: \`${reviewSourceSafe}\`${
          reviewDateSafe
            ? ` *(Confirmed ${reviewDateSafe})*`
            : ''
        }`
      : `- **Rating & Review Count**: \`Unverified / Requires Client Confirmation\` *(Draft figures: ${scorePart}, ${countPart} — DO NOT display as verified or publish until source and client confirmation are recorded)*`;
  } else {
    ratingMetricLine = `- **Rating & Review Count**: \`Unverified / Requires Client Confirmation\` *(No rating figures supplied; never fabricate scores, counts, reviewer names, quotes, or dates)*`;
  }

  const reviewSourceLine = `- **Review Source**: ${
    reviewCheck.hasVerifiedSource
      ? `\`${reviewSourceSafe}\``
      : '`Not provided — Unverified / Requires Client Confirmation`'
  }`;
  const reviewDateLine = `- **Verification Date**: ${
    reviewDateSafe
      ? `\`${reviewDateSafe}\``
      : '`Not recorded`'
  }`;
  const reviewVerificationStatusLine = `- **Verification Status**: **${reviewStatusLabel}**`;

  const reviewMarkdown =
    state.reviewMethod === 'widget'
      ? `- [✓] **Method A: Direct Live Review Widget Embed**
- [ ] **Method B: Curated Review Cards + Direct Review Wall Link**
- **Live Widget Embed URL**: \`${val(state.reviewWidgetUrl, 'PENDING_CLIENT_WIDGET_URL')}\`
- **Fallback Direct Google Reviews URL**: \`${val(state.reviewFallbackUrl, 'PENDING_CLIENT_REVIEWS_URL')}\`
${reviewVerificationStatusLine}
${reviewSourceLine}
${reviewDateLine}
${ratingMetricLine}
- **JSON-LD Policy**: Do NOT emit \`Review\` or \`AggregateRating\` in business JSON-LD by default.
- **Implementation Rule**: ${
          state.jurisdiction === 'na'
            ? 'Lazy-load the live widget iframe/script below the fold with a reserved min-height container to prevent Cumulative Layout Shift (CLS) and provide a fallback link if third-party scripts are blocked. Never fabricate review quotes, reviewer names, dates, or star counts.'
            : 'MANDATORY COMPLIANCE WRAPPER: Render a static two-click consent facade before loading the third-party widget URL, plus always expose the direct fallback link. Only display rating metadata once confirmed against the listed source.'
        }`
      : `- [ ] **Method A: Direct Live Review Widget Embed**
- [✓] **Method B: Curated Review Cards + Direct Review Wall Link**
- **Direct Google / Review Wall URL**: \`${val(state.reviewFallbackUrl, 'PENDING_CLIENT_REVIEWS_URL')}\`
${reviewVerificationStatusLine}
${reviewSourceLine}
${reviewDateLine}
${ratingMetricLine}
- **JSON-LD Policy**: Do NOT emit \`Review\` or \`AggregateRating\` in business JSON-LD by default.
- **Implementation Rule**: Render only real, client-confirmed customer reviews sourced from the profile above (never fabricate reviewer names, quotes, dates, ratings, or review totals). If status is \`Unverified / Requires Client Confirmation\`, omit public rating claims until confirmed. Always link out to the review wall with \`rel="noopener noreferrer"\`.`;

  // Map embed rule
  const mapMarkdown = isSAB
    ? `- **Google Maps Embed**: \`DISABLED (SAB Privacy Rule — Do NOT embed a pinned street address map. Display a clean visual Service-Area Coverage List instead.)\``
    : !state.publicAddressConfirmed
      ? `- **Google Maps Embed**: \`HOLD (Public street address disclosure is NOT confirmed in Section 01.)\``
      : `- **Google Maps Embed URL**: \`${val(state.googleMapsEmbedUrl, 'PENDING_GOOGLE_MAPS_EMBED_URL')}\`
- **Map Loading Rule**: ${
          state.jurisdiction === 'na'
            ? 'Use `loading="lazy"` and descriptive `title="Business location map"` for accessibility.'
            : 'MANDATORY TWO-CLICK FACADE: Render a local static map placeholder card with a "Load Google Map" button; inject the iframe ONLY after explicit user click.'
        }`;

  // Project mode directive — strictly forbids fake form success confirmations in DEMO mode
  const modeDirectives = isDemo
    ? `> **DEMO / PITCH PROTOTYPE MODE ACTIVE**
> - Focus on rapid visual structure, conversion clarity, and clean placeholder labeling where client data is still pending.
> - **Do NOT fabricate licenses, review scores, testimonials, awards, dates, or years in business.** Mark any placeholder slots visibly for client handoff.
> - **Non-Submitting Demo Form Rule**: Real form submissions to ${state.formProvider} MUST be disabled (or simulated locally) in DEMO mode. NEVER display a fake "Message Sent!" success state — transparently notify the visitor that demo mode is active and no actual request was sent.`
    : `> **LIVE PRODUCTION CLIENT MODE ACTIVE**
> - **ZERO placeholder copy, lorem ipsum, or unverified claims permitted anywhere in the build.**
> - Every phone link (\`tel:\`), email (\`mailto:\`), license number, review source, and form endpoint MUST be validated live client data before deployment.
> - **Fail-Closed Form Guard**: Missing or placeholder ${state.formProvider} keys MUST block live form submission rather than firing requests with invalid keys.
> - Enforce production SEO hygiene: canonical URL, OpenGraph tags, XML sitemap, \`robots.txt\`, and Core Web Vitals optimization (LCP < 2.5s, CLS < 0.1).`;

  const projectOverviewMarkdown = ProjectOverview.generateMarkdown(state, {
    businessName,
    industryNiche: val(state.industryNiche),
    cityRegionCountry: locationSummary || 'Target Service Area (TBD)',
    architectureLabel,
    complianceTitle: compliance.title,
    visualStyleLabel: visualStyle.label,
  });

  const visualStyleDirectivesMarkdown = visualStyle.directives
    .map((d) => `- [✓] ${d}`)
    .join('\n');

  // Form configuration & environment setup block (only referenced where used, with explicit setup instructions)
  const formEnvSetupSection = isDemo
    ? `- **Demo Mode Form Handling**: Real submissions are **disabled** in DEMO mode. Do NOT configure or bundle real client keys in shareable demos, public specs, or Git repositories. On form submit, keep the submission local/simulated and transparently inform the user that no actual message was transmitted.`
    : `- **Environment Variable Setup (\`${formConfig.envVarName}\`)**:
  - **Public Client-Side Key Notice**: \`${formConfig.envVarName}\` is bundled into client-side browser code by Vite (\`import.meta.env.${formConfig.envVarName}\`). It is a **public form routing key**, NOT a private server secret. Never place private backend secrets or admin API keys in \`VITE_*\` variables.
  - **Local & Deployment Setup**: Add \`${formConfig.envVarName}=<client-public-key>\` to an untracked \`.env.local\` file locally and configure it in your hosting provider's environment settings (never commit real client keys to Git or public specs).
  - **Fail-Closed LIVE Guard**: Before sending any network request, check that \`import.meta.env.${formConfig.envVarName}\` is non-empty and not a placeholder token. Missing or placeholder keys MUST block live form submission and display a clear fallback (e.g., direct phone CTA).${
      formConfig.blocksLiveSubmission
        ? '\n  - **CURRENT STATUS — BLOCKED**: No valid key or environment reference is configured yet; LIVE submission MUST remain blocked until configured.'
        : ''
    }`;

  return `# Website Build Specification — ${businessName}

> Generated with **LocalBiz Spec.md Generator (CraftLayer v${APP_VERSION})**
> **Project Mode**: ${projectModeLabel}
> **Location Model**: ${locationModelLabel}
> **Compliance Checklist**: ${compliance.title} *(Technical guardrails — legal review required)*

---

${projectOverviewMarkdown}

---

## 1. Project Mode & Business Identity

${modeDirectives}

### Core Business Profile
- **Project Mode**: ${projectModeLabel}
- **Operating Location Model**: ${locationModelLabel}
- **Public Address Disclosure Confirmed**: \`${isSAB ? 'NOT_APPLICABLE_SAB' : state.publicAddressConfirmed ? 'CONFIRMED' : 'NOT_CONFIRMED'}\`
- **Business Name**: ${businessName}
- **Industry / Niche**: ${val(state.industryNiche)}
- **Schema.org \`@type\`**: \`${val(state.schemaType, 'LocalBusiness')}\`
${addressMarkdownLines}
- **Language / Locale**: \`${val(state.languageLocale, 'en-US')}\`
${phoneMarkdownLines}
${emailMarkdownLine}
- **Normal Opening Hours (Structured)**: ${val(state.openingHours)}
- **Emergency / After-Hours Availability**: ${val(state.emergencyAvailability, 'None specified')}

### Service Areas
${
  serviceAreasList.length > 0
    ? serviceAreasList.map((area) => `- ${area}`).join('\n')
    : '- TBD — confirm target cities/neighborhoods with client'
}

### Trust Signals & Licenses ${state.trustSignalsVerified ? '(Client Verified)' : '(Pending Client Verification)'}
${trustSignalsMarkdown}

---

## 2. Jurisdiction & Privacy Compliance Checklist

${compliance.markdownSection}

---

## 3. Visual Design System

### Visual Design Style: ${visualStyle.label}
> ${visualStyle.shortDescription}

#### Style-Specific UI/UX Directives
${visualStyleDirectivesMarkdown}

### Color Tokens
| Token | Hex Value | Usage |
| :--- | :--- | :--- |
| **Primary Brand** | \`${colorToken(state.primaryColor)}\` | Headers, primary typography anchors, trust badges, key brand accents |
| **Secondary Surface** | \`${colorToken(state.secondarySurfaceColor)}\` | Alternating section backgrounds, subtle cards, callout panels |
| **CTA Accent** | \`${colorToken(state.ctaAccentColor)}\` | High-contrast primary action buttons (Call Now, Request Quote, Book) |
| **Page Background** | \`${colorToken(state.backgroundColor)}\` | Main canvas background (verify >= 4.5:1 WCAG AA text contrast) |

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
- ${chk(state.pageArchitecture === 'multi-page')} **Multi-View / Multi-Page** *(Dedicated routes for Home, Services, About, Gallery, Service Areas, Contact, and Legal)*

### Standard Section Checklist
- ${chk(s.utilityBarHeader)} **Utility Bar & Sticky Header** *(${
    state.conversionAddOns.adCampaignZeroNavHeader
      ? 'AD-CAMPAIGN FOCUS MODE: Zero-Nav Header — hide nav links, display Brand + Call/Quote CTA only'
      : 'Hours/service-area strip + single-row navigation + tap-to-call CTA'
  })*
- ${chk(s.cleanHero)} **Clean Hero Without Heavy Form** *(Benefit-led H1, clear subheadline, primary Call + Quote CTAs, authentic visual)*
- ${chk(s.coreServicesGrid)} **Core Services Grid** *(Scannable cards covering all listed services below)*
  - ${chk(s.coreServicesGrid && s.serviceDetailPages)} **Dedicated Service Detail Pages / Views** *(Expandable SEO landing view per core service)*
- ${chk(s.whyChooseUsTrustBar)} **Why Choose Us & Trust Bar** *(Client-verified licenses, warranties, local credentials adjacent to claims)*
- ${chk(s.midPageQuickRequestForm)} **Mid-Page Quick Request Form** *(Low-friction 3–4 field lead capture integrated with form provider)*
- ${chk(s.customerReviewsShowcase)} **Customer Reviews Showcase** *(Configured per Section 6 Reputation Strategy)*
- ${chk(s.recentWorkGallery)} **Recent Work Gallery** *(Authentic local project showcase with captions)*
- ${chk(s.ourTeamShowcase)} **Our Team Showcase** *(Real staff/owner portraits and verified credentials)*
- ${chk(s.interactiveFaq)} **Interactive FAQ Accordion** *(Accessible keyboard-navigable answers addressing scope, scheduling, and policies)*
- ${chk(s.locationServiceAreasFooter)} **Location / Service Areas & Footer** *(Service coverage list, hours, NAP consistency${isSAB ? ' without street address' : ''}, and legal review links)*

### Core Services List
${servicesMarkdown}

### Custom Idea Modules
${customSectionsMarkdown}

---

## 5. High-Conversion Modular Add-Ons

### Add-On Selection Checklist
${addOnsChecklistMarkdown}

### Technical Implementation Rules for Active Add-Ons
${activeAddOnsTechnicalRules}

---

## 6. Customer Reviews & Reputation Integration

${reviewMarkdown}

---

## 7. Technical, SEO & Integrations

### On-Page SEO Metadata
- **Page \`<title>\`** (${state.pageTitle.length} chars): \`${val(state.pageTitle)}\`
- **Meta \`description\`** (${state.metaDescription.length} chars): \`${val(state.metaDescription)}\`
- **OpenGraph & Canonical**: Mirror \`<title>\` and \`description\` in \`og:title\` / \`og:description\`, add canonical URL and valid \`lang="${val(state.languageLocale, 'en-US')}"\` on \`<html>\`.

### Structured Data (Valid JSON-LD)
\`\`\`json
${serializedJsonLd}
\`\`\`
${jsonLdNotesMarkdown}
### Maps & Lead Form Integration
${mapMarkdown}
- **Form Provider**: \`${state.formProvider}\`
- **Form Configuration Reference**: \`${formConfig.specDisplayValue}\`
${formEnvSetupSection}
- **Form Requirements**:
  - [✓] Client-side validation with accessible inline \`aria-invalid\` & \`aria-describedby\` error messages (helps UX and reduces malformed input; does not replace provider/server-side validation).
  - [✓] Hidden honeypot field (\`botcheck\` / \`_gotcha\`) + graceful loading, real network response handling, and fallback error states (note: honeypots and client-side checks reduce casual spam but do not provide absolute security; pair with provider-side spam filtering/rate limiting).
  - [✓] **No Fake or Placeholder Submissions**: Placeholder keys must NEVER trigger real HTTP requests. In DEMO mode, keep real submission disabled/simulated and explicitly tell the user no actual request was sent. In LIVE mode, block submission if the key is missing or placeholder, and show confirmation ONLY after an HTTP 2xx response from the real endpoint.
  - [✓] ${
    state.formProvider === 'Web3Forms'
      ? `In LIVE mode only (when \`import.meta.env.${formConfig.envVarName}\` is a valid non-placeholder key), POST JSON to \`https://api.web3forms.com/submit\` using that public client-side \`access_key\`.`
      : `In LIVE mode only (when \`import.meta.env.${formConfig.envVarName}\` is a valid non-placeholder ID), POST JSON (\`Accept: application/json\`) to \`https://formspree.io/f/\${import.meta.env.${formConfig.envVarName}}\`.`
  }

---

## 8. 3-Step Modular Execution Protocol

Execute this specification strictly in three sequential phases. Do NOT skip compliance, verification, or accessibility checks between phases.

### Step 1: Foundation, Design Tokens & Privacy Shell
- [ ] Initialize responsive layout architecture (**${architectureLabel}**) applying the **${visualStyle.label}** UI/UX directives.
- [ ] Configure color tokens (\`${colorToken(state.primaryColor)}\`, \`${colorToken(state.secondarySurfaceColor)}\`, \`${colorToken(state.ctaAccentColor)}\`, \`${colorToken(state.backgroundColor)}\`) and typography (\`${val(state.headingFont)}\` / \`${val(state.bodyFont)}\`) obeying **${compliance.title}** font-hosting rules.
- [ ] Build the ${
    state.conversionAddOns.adCampaignZeroNavHeader
      ? '**Zero-Nav Ad-Campaign Header** (brand + Call/Quote CTA only, no nav links)'
      : 'Sticky Header, Utility Bar'
  }, Footer, Legal/Privacy links (flagged for counsel review)${state.jurisdiction !== 'na' ? ', and Granular Consent Manager' : ''}.
- [ ] Enforce Location Model rules: ${
    isSAB
      ? 'Confirm `Public Street Address: NOT_PUBLIC` across all templates and zero map pins.'
      : 'Verify NAP (Name, Address, Phone) consistency across Header, Contact section, and Footer ONLY after public address disclosure is confirmed.'
  }

### Step 2: Core Modules, Dynamic Services, Add-Ons & Reputation
- [ ] Implement every section marked \`[✓]\` in Section 4 while omitting unchecked \`[ ]\` sections cleanly.
- [ ] Render all **${state.services.length}** Core Services${s.coreServicesGrid && s.serviceDetailPages ? ' along with their dedicated Service Detail Pages/Views' : ''}.
- [ ] Build all **${state.customSections.length}** Custom Idea Module(s)${
    activeAddOns.length > 0
      ? ` and **${activeAddOns.length}** High-Conversion Add-On(s) (${activeAddOns.map((a) => a.label).join(', ')})`
      : ''
  } with working interactive UI controls (no static placeholder stubs).
- [ ] Integrate **${state.reviewMethod === 'widget' ? 'Method A (Live Review Widget Embed)' : 'Method B (Curated Review Cards + Review Wall Link)'}** adhering to **${compliance.title}** third-party loading rules and NEVER displaying unverified ratings as verified.

### Step 3: SEO, JSON-LD Schema, Forms, Accessibility & QA Audit
- [ ] Inject \`<title>\`, \`<meta name="description">\`, OpenGraph tags, and the validated \`${val(state.schemaType, 'LocalBusiness')}\` JSON-LD block (keeping \`Review\` / \`AggregateRating\` omitted by default).
- [ ] Wire the **${state.formProvider}** lead capture form with honeypot field, consent disclosure, DEMO non-submitting safeguard, LIVE missing/placeholder key blocking, and environment-configured public key.
- [ ] Run final QA checklist:
  - [ ] Verify WCAG 2.1 AA color contrast (>= 4.5:1 body text), full keyboard Tab/Enter navigation, and screen reader labels.
  - [ ] Verify mobile responsiveness (375px–1440px), validated \`tel:\` E.164 buttons, and zero horizontal overflow.
  - [ ] Confirm technical checklist for **${compliance.title}** and schedule jurisdiction-specific legal review before production launch.
`;
}
