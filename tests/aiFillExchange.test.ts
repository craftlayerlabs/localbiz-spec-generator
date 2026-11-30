import test from 'node:test';
import assert from 'node:assert/strict';
import { INDUSTRY_PRESETS, INITIAL_FORM_STATE } from '../src/data/presets';
import { SpecFormState } from '../src/types/spec';
import {
  buildAiFillPrompt,
  buildAiImportTemplate,
  parseAndValidateAiJson,
  stripMarkdownCodeFence,
} from '../src/utils/aiFillExchange';
import { buildLocalBusinessJsonLd } from '../src/utils/jsonLdBuilder';
import { createNewProjectState } from '../src/utils/projectState';

function makeState(overrides: Partial<SpecFormState>): SpecFormState {
  return {
    ...INITIAL_FORM_STATE,
    ...overrides,
  };
}

// =========================================================================
// PROMPT GENERATION (1–5)
// =========================================================================

test('[AI Fill #1] Prompt includes currently selected industry preset context', () => {
  const dentalState = createNewProjectState('health-beauty', 'dental');
  const prompt = buildAiFillPrompt(dentalState);

  assert.ok(prompt.includes('Health, Wellness & Beauty'));
  assert.ok(prompt.includes('Dental Clinic'));
  assert.ok(prompt.includes('Dentist'));
  assert.ok(prompt.includes('DEMO / Pitch Prototype'));
  assert.ok(prompt.includes('Storefront Business'));
});

test('[AI Fill #2] Prompt includes anti-hallucination and verification instructions', () => {
  const prompt = buildAiFillPrompt(INITIAL_FORM_STATE);

  assert.ok(prompt.includes('NEVER invent business facts'));
  assert.ok(prompt.includes('NEVER fabricate phone numbers'));
  assert.ok(prompt.includes('TBD'));
  assert.ok(prompt.includes('123 Main Street'));
  assert.ok(prompt.includes('Keep ALL verification and confirmation flags set to `false`'));
  assert.ok(prompt.includes('cannot access a URL'));
  assert.ok(prompt.includes('emergencyAvailability'));
  assert.ok(prompt.includes('discrete structured address fields'));
});

test('[AI Fill #3] Prompt embeds the exact editable JSON template matching buildAiImportTemplate', () => {
  const storefrontState = makeState({
    industryCategory: 'auto-tech',
    businessTypeId: 'auto-repair',
    locationModel: 'storefront',
  });
  const template = buildAiImportTemplate(storefrontState);
  const prompt = buildAiFillPrompt(storefrontState);

  const match = prompt.match(/```json\n([\s\S]*?)\n```/);
  assert.ok(match, 'Expected a fenced JSON template inside the generated prompt');
  const parsedTemplate = JSON.parse(match[1]) as Record<string, unknown>;
  assert.deepEqual(parsedTemplate, template);
  assert.equal(parsedTemplate.businessName, '');
  assert.equal(parsedTemplate.phone, '');
  assert.equal(parsedTemplate.streetAddress, '');
  assert.equal(parsedTemplate.addressLocality, '');
});

test('[AI Fill #4] Template excludes internal app state, UI state, secrets, and verification flags', () => {
  const state = makeState({
    locationModel: 'sab',
    projectMode: 'live',
    publicAddressConfirmed: false,
    trustSignalsVerified: false,
    reviewsVerified: false,
    formAccessKey: 'env:VITE_WEB3FORMS_ACCESS_KEY',
  });
  const template = buildAiImportTemplate(state) as unknown as Record<string, unknown>;

  const forbiddenKeys = [
    'industryCategory',
    'businessTypeId',
    'projectMode',
    'locationModel',
    'jurisdiction',
    'visualDesignStyle',
    'pageArchitecture',
    'standardSections',
    'conversionAddOns',
    'formProvider',
    'formAccessKey',
    'publicAddressConfirmed',
    'trustSignalsVerified',
    'reviewsVerified',
    'cityRegionCountry',
    'reviewRatingSummary',
    // SAB must also omit private residential fields from template
    'streetAddress',
    'postalCode',
    'geoCoordinates',
    'googleMapsEmbedUrl',
  ];

  for (const key of forbiddenKeys) {
    assert.equal(key in template, false, `Template must not export "${key}"`);
  }
});

test('[AI Fill #5] Template preserves preset-specific services and custom sections', () => {
  const hvacPreset = INDUSTRY_PRESETS.find((p) => p.id === 'hvac');
  assert.ok(hvacPreset);
  const hvacState = createNewProjectState('home-trade', 'hvac');
  const template = buildAiImportTemplate(hvacState);

  assert.equal(template.services.length, hvacPreset.services.length);
  assert.equal(template.services[0].title, hvacPreset.services[0].title);
  assert.equal(template.customSections.length, hvacPreset.customSections.length);
  assert.equal(template.customSections[0].title, hvacPreset.customSections[0].title);
});

// =========================================================================
// JSON PARSING (6–10)
// =========================================================================

test('[AI Fill #6] Parses valid raw JSON object', () => {
  const raw = JSON.stringify({
    businessName: 'Summit Flow Plumbing',
    phone: '(903) 893-3060',
    email: 'hello@summitflow.com',
    addressLocality: 'Sherman',
    addressRegion: 'TX',
    addressCountry: 'US',
  });

  const result = parseAndValidateAiJson(raw, INITIAL_FORM_STATE);
  assert.equal(result.ok, true);
  assert.ok(result.nextState);
  assert.equal(result.nextState.businessName, 'Summit Flow Plumbing');
  assert.equal(result.nextState.phone, '(903) 893-3060');
  assert.equal(result.nextState.email, 'hello@summitflow.com');
  assert.equal(result.nextState.addressLocality, 'Sherman');
  assert.equal(result.nextState.addressRegion, 'TX');
  assert.equal(result.nextState.addressCountry, 'US');
});

test('[AI Fill #7] Parses JSON wrapped in Markdown ```json code fences', () => {
  const fenced = '```json\n{\n  "businessName": "Harbor Dental Studio",\n  "addressLocality": "Austin"\n}\n```';
  const result = parseAndValidateAiJson(fenced, INITIAL_FORM_STATE);

  assert.equal(result.ok, true);
  assert.equal(result.nextState?.businessName, 'Harbor Dental Studio');
  assert.equal(result.nextState?.addressLocality, 'Austin');
});

test('[AI Fill #8] Handles surrounding whitespace and plain ``` code fences safely', () => {
  const fenced = '   \n```\n  { "businessName": "Northside Electric" }  \n```\n  ';
  assert.equal(stripMarkdownCodeFence(fenced), '{ "businessName": "Northside Electric" }');

  const result = parseAndValidateAiJson(fenced, INITIAL_FORM_STATE);
  assert.equal(result.ok, true);
  assert.equal(result.nextState?.businessName, 'Northside Electric');
});

test('[AI Fill #9] Returns a clear error for malformed JSON', () => {
  const bad = '{ "businessName": "Broken", }';
  const result = parseAndValidateAiJson(bad, INITIAL_FORM_STATE);

  assert.equal(result.ok, false);
  assert.equal(result.nextState, undefined);
  assert.equal(result.importedFieldsCount, 0);
  assert.ok(result.error && result.error.includes('Invalid JSON'));
});

test('[AI Fill #10] Never throws an unhandled exception for invalid, empty, or non-object input', () => {
  for (const input of ['', '   ', 'null', '[]', '"hello"', '42', 'not json at all', '```json\n{broken']) {
    assert.doesNotThrow(() => {
      const res = parseAndValidateAiJson(input, INITIAL_FORM_STATE);
      assert.equal(res.ok, false);
      assert.ok(res.error);
    });
  }
});

// =========================================================================
// SAFE MERGE BEHAVIOR (11–16)
// =========================================================================

test('[AI Fill #11] Imports a valid partial JSON object', () => {
  const result = parseAndValidateAiJson(
    JSON.stringify({ businessName: 'Lone Star HVAC', serviceAreas: ['Austin', 'Round Rock'] }),
    INITIAL_FORM_STATE
  );
  assert.equal(result.ok, true);
  assert.equal(result.nextState?.businessName, 'Lone Star HVAC');
  assert.equal(result.nextState?.serviceAreas, 'Austin, Round Rock');
});

test('[AI Fill #12 & #13] Preserves current values for omitted or null fields without erasing existing data', () => {
  const existing = makeState({
    businessName: 'Existing Client Co',
    phone: '+19038933060',
    email: 'owner@existingclient.com',
    addressLocality: 'Dallas',
    addressRegion: 'TX',
  });

  const result = parseAndValidateAiJson(
    JSON.stringify({
      addressCountry: 'US',
      phone: null,
      email: '',
    }),
    existing
  );

  assert.equal(result.ok, true);
  assert.equal(result.nextState?.businessName, 'Existing Client Co');
  assert.equal(result.nextState?.phone, '+19038933060');
  assert.equal(result.nextState?.email, 'owner@existingclient.com');
  assert.equal(result.nextState?.addressLocality, 'Dallas');
  assert.equal(result.nextState?.addressRegion, 'TX');
  assert.equal(result.nextState?.addressCountry, 'US');
  assert.equal(result.importedFieldsCount, 1);
});

test('[AI Fill #14] Ignores unknown keys with clear warnings', () => {
  const result = parseAndValidateAiJson(
    JSON.stringify({
      businessName: 'Metro Plumbing',
      unknownAiField: 'should not be applied',
      anotherExtra: 123,
    }),
    INITIAL_FORM_STATE
  );

  assert.equal(result.ok, true);
  assert.equal(result.nextState?.businessName, 'Metro Plumbing');
  assert.equal('unknownAiField' in (result.nextState as unknown as Record<string, unknown>), false);
  assert.ok(result.warnings.some((w) => w.includes('unknownAiField')));
  assert.ok(result.warnings.some((w) => w.includes('anotherExtra')));
});

test('[AI Fill #15] Skips invalid field values with warnings without overwriting valid existing values', () => {
  const existing = makeState({
    phone: '+19038933060',
    email: 'valid@client.com',
    primaryColor: '#0F3D5E',
    openingHours: 'Mo-Fr 08:00-17:00',
  });

  const result = parseAndValidateAiJson(
    JSON.stringify({
      businessName: 'Clean Air HVAC',
      phone: '555-CALL-NOW',
      email: 'not-an-email',
      primaryColor: 'blue',
      openingHours: 'Open whenever you want',
      reviewFallbackUrl: 'javascript:alert(1)',
      ratingValue: '7.5',
      reviewCount: '340+',
    }),
    existing
  );

  assert.equal(result.ok, true);
  assert.equal(result.nextState?.businessName, 'Clean Air HVAC');
  // Valid existing fields preserved
  assert.equal(result.nextState?.phone, '+19038933060');
  assert.equal(result.nextState?.email, 'valid@client.com');
  assert.equal(result.nextState?.primaryColor, '#0F3D5E');
  assert.equal(result.nextState?.openingHours, 'Mo-Fr 08:00-17:00');
  assert.equal(result.nextState?.reviewFallbackUrl, '');
  assert.equal(result.nextState?.ratingValue, '');
  assert.equal(result.nextState?.reviewCount, '');
  assert.ok(result.warnings.length >= 6);
});

test('[AI Fill #16] Does not change selected industry preset, mode, jurisdiction, or formAccessKey unintentionally', () => {
  const existing = createNewProjectState('home-trade', 'plumbing');
  const result = parseAndValidateAiJson(
    JSON.stringify({
      businessName: 'Steady Flow Plumbing',
      industryCategory: 'health-beauty',
      businessTypeId: 'dental',
      projectMode: 'live',
      locationModel: 'storefront',
      jurisdiction: 'eu',
      formAccessKey: 'stolen-or-injected-key',
    }),
    existing
  );

  assert.equal(result.ok, true);
  assert.equal(result.nextState?.industryCategory, 'home-trade');
  assert.equal(result.nextState?.businessTypeId, 'plumbing');
  assert.equal(result.nextState?.projectMode, 'demo');
  assert.equal(result.nextState?.locationModel, 'sab');
  assert.equal(result.nextState?.jurisdiction, 'na');
  assert.equal(result.nextState?.formAccessKey, '');
  assert.ok(result.warnings.some((w) => w.includes('industryCategory')));
  assert.ok(result.warnings.some((w) => w.includes('locationModel')));
});

// =========================================================================
// PRIVACY & VERIFICATION INVARIANTS (17–21)
// =========================================================================

test('[AI Fill #17] Cannot set publicAddressConfirmed to true through AI import', () => {
  const storefront = makeState({
    locationModel: 'storefront',
    publicAddressConfirmed: false,
  });

  const result = parseAndValidateAiJson(
    JSON.stringify({
      businessName: 'Downtown Dental',
      streetAddress: '410 Congress Ave',
      addressLocality: 'Austin',
      publicAddressConfirmed: true,
    }),
    storefront
  );

  assert.equal(result.ok, true);
  assert.equal(result.nextState?.streetAddress, '410 Congress Ave');
  assert.equal(result.nextState?.publicAddressConfirmed, false);
  assert.ok(result.warnings.some((w) => w.includes('publicAddressConfirmed')));
});

test('[AI Fill #18] Cannot set reviewsVerified to true through AI import and omits JSON-LD Review/AggregateRating', () => {
  const result = parseAndValidateAiJson(
    JSON.stringify({
      businessName: 'BrightSmile Dental',
      reviewSource: 'Google Business Profile',
      reviewVerificationDate: '2026-11-29',
      ratingValue: '4.9',
      reviewCount: '215',
      reviewsVerified: true,
    }),
    INITIAL_FORM_STATE
  );

  assert.equal(result.ok, true);
  assert.ok(result.nextState);
  assert.equal(result.nextState.ratingValue, '4.9');
  assert.equal(result.nextState.reviewCount, '215');
  assert.equal(result.nextState.reviewsVerified, false);
  assert.ok(result.warnings.some((w) => w.includes('reviewsVerified')));

  const { jsonLd } = buildLocalBusinessJsonLd(result.nextState);
  assert.equal('review' in jsonLd, false);
  assert.equal('aggregateRating' in jsonLd, false);
});

test('[AI Fill #19] Cannot mark credentials/trust signals as verified through AI import', () => {
  const existing = makeState({ trustSignalsVerified: true });
  const result = parseAndValidateAiJson(
    JSON.stringify({
      trustSignals: 'Licensed Master Plumber #12345, Insured',
      trustSignalsVerified: true,
    }),
    existing
  );

  assert.equal(result.ok, true);
  assert.equal(result.nextState?.trustSignals, 'Licensed Master Plumber #12345, Insured');
  assert.equal(result.nextState?.trustSignalsVerified, false);
  assert.ok(result.warnings.some((w) => w.includes('trustSignalsVerified')));
});

test('[AI Fill #20] Preserves SAB address privacy by blocking streetAddress, postalCode, geoCoordinates, and maps embed', () => {
  const sabState = makeState({
    locationModel: 'sab',
    publicAddressConfirmed: false,
  });

  const result = parseAndValidateAiJson(
    JSON.stringify({
      businessName: 'Mobile Pipe Rescue',
      streetAddress: '742 Private Home Ln',
      postalCode: '78701',
      geoCoordinates: '30.2672, -97.7431',
      googleMapsEmbedUrl: 'https://www.google.com/maps/embed?pb=test',
      addressLocality: 'Austin',
      addressRegion: 'TX',
      addressCountry: 'US',
    }),
    sabState
  );

  assert.equal(result.ok, true);
  assert.equal(result.nextState?.businessName, 'Mobile Pipe Rescue');
  assert.equal(result.nextState?.streetAddress, '');
  assert.equal(result.nextState?.postalCode, '');
  assert.equal(result.nextState?.geoCoordinates, '');
  assert.equal(result.nextState?.googleMapsEmbedUrl, '');
  assert.equal(result.nextState?.publicAddressConfirmed, false);
  assert.equal(result.nextState?.addressLocality, 'Austin');
  assert.ok(result.warnings.some((w) => w.includes('streetAddress') && w.includes('SAB')));
});

test('[AI Fill #21] Invalid coordinates cannot bypass validation rules', () => {
  const storefront = makeState({
    locationModel: 'storefront',
    publicAddressConfirmed: false,
  });

  const result = parseAndValidateAiJson(
    JSON.stringify({
      businessName: 'Peak Auto Repair',
      geoCoordinates: '95.5, 210.2',
    }),
    storefront
  );

  assert.equal(result.ok, true);
  assert.equal(result.nextState?.geoCoordinates, '');
  assert.ok(result.warnings.some((w) => w.toLowerCase().includes('geo coordinates')));
});

// =========================================================================
// DATA NORMALIZATION & SECURITY (22–27)
// =========================================================================

test('[AI Fill #22] Normalizes services with valid unique IDs and skips malformed entries', () => {
  const result = parseAndValidateAiJson(
    JSON.stringify({
      services: [
        { title: 'Drain Cleaning', description: 'Fast residential drain clearing' },
        { id: 'dup-id', title: 'Water Heaters', description: 'Tank and tankless installs' },
        { id: 'dup-id', title: 'Leak Detection', description: 'Electronic slab leak detection' },
        { title: 'TBD', description: 'Should be skipped' },
        'not-an-object',
      ],
    }),
    INITIAL_FORM_STATE
  );

  assert.equal(result.ok, true);
  const svcs = result.nextState?.services ?? [];
  assert.equal(svcs.length, 3);
  const ids = new Set(svcs.map((s) => s.id));
  assert.equal(ids.size, 3, 'All service IDs must be unique');
  assert.ok(svcs.every((s) => s.id.length > 0));
  assert.equal(svcs[0].title, 'Drain Cleaning');
  assert.ok(result.warnings.length >= 2);
});

test('[AI Fill #23] Normalizes custom sections with valid unique IDs', () => {
  const result = parseAndValidateAiJson(
    JSON.stringify({
      customSections: [
        { title: 'Seasonal Maintenance Plan', description: 'Annual tune-up checklist' },
        { id: 'sec-1', title: 'Financing Options', description: 'Monthly payment estimator' },
        { id: 'sec-1', title: 'Emergency Dispatch SLA', description: 'Response window policy' },
      ],
    }),
    INITIAL_FORM_STATE
  );

  assert.equal(result.ok, true);
  const sections = result.nextState?.customSections ?? [];
  assert.equal(sections.length, 3);
  const ids = new Set(sections.map((s) => s.id));
  assert.equal(ids.size, 3, 'All custom section IDs must be unique');
  assert.ok(sections.every((s) => s.id.length > 0));
});

test('[AI Fill #24] Handles missing, empty, or malformed services/customSections arrays safely', () => {
  const existingServicesCount = INITIAL_FORM_STATE.services.length;
  const existingCustomCount = INITIAL_FORM_STATE.customSections.length;

  const result = parseAndValidateAiJson(
    JSON.stringify({
      businessName: 'Safe Array Co',
      services: 'not-an-array',
      customSections: [],
    }),
    INITIAL_FORM_STATE
  );

  assert.equal(result.ok, true);
  assert.equal(result.nextState?.services.length, existingServicesCount);
  assert.equal(result.nextState?.customSections.length, existingCustomCount);
  assert.ok(result.warnings.some((w) => w.includes('services')));
});

test('[AI Fill #25] Blocks prototype-pollution keys (__proto__, constructor, prototype)', () => {
  const payload = `{
    "businessName": "Safe Co",
    "__proto__": { "polluted": true },
    "constructor": { "prototype": { "polluted": true } },
    "prototype": { "polluted": true }
  }`;

  const result = parseAndValidateAiJson(payload, INITIAL_FORM_STATE);
  assert.equal(result.ok, true);
  assert.equal(({} as Record<string, unknown>).polluted, undefined);
  assert.equal(
    (result.nextState as unknown as Record<string, unknown>).polluted,
    undefined
  );
  assert.ok(result.warnings.some((w) => w.includes('__proto__')));
  assert.ok(result.warnings.some((w) => w.includes('constructor')));
  assert.ok(result.warnings.some((w) => w.includes('prototype')));
});

test('[AI Fill #26] Detects and rejects placeholder values (TBD, PENDING, .example, 123 Main Street, 123-456-7890)', () => {
  const storefront = makeState({ locationModel: 'storefront' });
  const result = parseAndValidateAiJson(
    JSON.stringify({
      businessName: 'TBD',
      phone: '123-456-7890',
      email: 'info@company.example',
      streetAddress: '123 Main Street',
      addressLocality: 'PENDING',
      reviewFallbackUrl: 'https://reviews.example.com/biz',
    }),
    storefront
  );

  assert.equal(result.ok, false, 'Must not report ok when all supplied fields are placeholders');
  assert.equal(result.importedFieldsCount, 0);
  assert.ok(result.warnings.length >= 5);
  assert.ok(result.error);
});

test('[AI Fill #27] Accurately counts only valid imported fields that actually changed', () => {
  const existing = makeState({
    businessName: 'Already Set Co',
    addressLocality: 'Austin',
  });

  const result = parseAndValidateAiJson(
    JSON.stringify({
      businessName: 'Already Set Co', // unchanged -> not counted
      addressLocality: 'Austin',      // unchanged -> not counted
      addressRegion: 'TX',            // valid & changed -> 1
      addressCountry: 'US',           // valid & changed -> 2
      phone: '(903) 893-3060',        // valid & changed -> 3
      email: 'bad-email',             // invalid -> not counted
      unknownKey: 'ignored',          // unknown -> not counted
      reviewsVerified: true,          // blocked flag -> not counted
      locationModel: 'storefront',    // protected key -> not counted
    }),
    existing
  );

  assert.equal(result.ok, true);
  assert.equal(result.importedFieldsCount, 3);
});
