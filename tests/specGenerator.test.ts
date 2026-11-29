import test from 'node:test';
import assert from 'node:assert/strict';
import { INDUSTRY_PRESETS, INITIAL_FORM_STATE } from '../src/data/presets';
import { SpecFormState } from '../src/types/spec';
import {
  buildLocalBusinessJsonLd,
  isPlaceholderValue,
  parseGeoCoordinates,
  parseStructuredOpeningHours,
} from '../src/utils/jsonLdBuilder';
import {
  generateSpecMarkdown,
  getSpecValidationWarnings,
} from '../src/utils/markdownGenerator';
import {
  applyIndustryPreset,
  createNewProjectState,
  hasUnsavedClientData,
  updateLocationModel,
} from '../src/utils/projectState';
import {
  validateAndNormalizePhone,
  validateEmail,
  validateFormConfig,
  validateReviewData,
} from '../src/utils/validators';

function extractJsonLdBlock(markdown: string): string {
  const match = markdown.match(/```json\n([\s\S]*?)\n```/);
  assert.ok(match, 'Expected a fenced ```json block in generated Markdown');
  return match[1];
}

function makeState(overrides: Partial<SpecFormState>): SpecFormState {
  return {
    ...INITIAL_FORM_STATE,
    ...overrides,
  };
}

// =========================================================================
// EXISTING v1.2.0 RELIABILITY SUITE (PRESERVED)
// =========================================================================

test('SAB mode emits strictly valid JSON-LD with no // comments, no streetAddress, and no geo', () => {
  const state = makeState({
    locationModel: 'sab',
    publicAddressConfirmed: true,
    businessName: 'Summit Flow Plumbing',
    streetAddress: '742 Private Residence Ln',
    addressLocality: 'Austin',
    addressRegion: 'TX',
    postalCode: '78701',
    addressCountry: 'US',
    geoCoordinates: '30.2672, -97.7431',
    phone: '+15125550199',
    email: 'hello@summitflow.test',
    serviceAreas: 'Austin, Round Rock, Cedar Park',
    openingHours: 'Mo-Fr 07:00-19:00, Sa 08:00-16:00',
  });

  const md = generateSpecMarkdown(state);
  const rawJson = extractJsonLdBlock(md);

  assert.equal(/^\s*\/\//m.test(rawJson), false, 'JSON block must not contain JS comments');

  const parsed = JSON.parse(rawJson) as Record<string, unknown>;
  assert.equal(parsed['@context'], 'https://schema.org');
  assert.equal(parsed['@type'], 'Plumber');
  assert.equal(parsed.name, 'Summit Flow Plumbing');
  assert.equal('geo' in parsed, false, 'SAB mode must omit geo');

  const address = parsed.address as Record<string, unknown>;
  assert.ok(address, 'Expected PostalAddress with structured locality/region/country');
  assert.equal(address.addressLocality, 'Austin');
  assert.equal(address.addressRegion, 'TX');
  assert.equal(address.addressCountry, 'US');
  assert.equal('streetAddress' in address, false, 'SAB mode must omit streetAddress');
  assert.equal('postalCode' in address, false, 'SAB mode must omit private postalCode');
  assert.deepEqual(parsed.areaServed, ['Austin', 'Round Rock', 'Cedar Park']);
  assert.deepEqual(parsed.openingHours, ['Mo-Fr 07:00-19:00', 'Sa 08:00-16:00']);
});

test('Storefront & Hybrid modes emit numeric latitude/longitude when publicAddressConfirmed is true', () => {
  for (const locationModel of ['storefront', 'hybrid'] as const) {
    const state = makeState({
      locationModel,
      publicAddressConfirmed: true,
      businessName: 'Harbor Dental Studio',
      schemaType: 'Dentist',
      streetAddress: '410 Congress Ave, Suite 200',
      addressLocality: 'Austin',
      addressRegion: 'TX',
      postalCode: '78701',
      addressCountry: 'US',
      geoCoordinates: '30.2666, -97.7429',
      openingHours: 'Mo-Fr 08:00-17:30',
    });

    const md = generateSpecMarkdown(state);
    const parsed = JSON.parse(extractJsonLdBlock(md)) as Record<string, unknown>;

    const address = parsed.address as Record<string, unknown>;
    assert.equal(address.streetAddress, '410 Congress Ave, Suite 200');
    assert.equal(address.addressLocality, 'Austin');
    assert.equal(address.addressRegion, 'TX');
    assert.equal(address.postalCode, '78701');
    assert.equal(address.addressCountry, 'US');

    const geo = parsed.geo as Record<string, unknown>;
    assert.equal(geo['@type'], 'GeoCoordinates');
    assert.equal(typeof geo.latitude, 'number');
    assert.equal(typeof geo.longitude, 'number');
    assert.equal(geo.latitude, 30.2666);
    assert.equal(geo.longitude, -97.7429);
  }
});

test('Storefront/Hybrid without publicAddressConfirmed omits streetAddress and geo and emits warning', () => {
  const state = makeState({
    locationModel: 'storefront',
    publicAddressConfirmed: false,
    businessName: 'Oakwood Clinic',
    streetAddress: '88 Oakwood Rd',
    addressLocality: 'London',
    addressCountry: 'GB',
    geoCoordinates: '51.5074, -0.1278',
  });

  const { jsonLd, warnings } = buildLocalBusinessJsonLd(state);
  const address = jsonLd.address as Record<string, unknown>;

  assert.equal('streetAddress' in address, false);
  assert.equal(address.addressLocality, 'London');
  assert.equal(address.addressCountry, 'GB');
  assert.equal('geo' in jsonLd, false);
  assert.ok(
    warnings.some((w) => w.toLowerCase().includes('not confirmed')),
    'Expected confirmation warning when street address is unconfirmed'
  );
});

test('Special characters, quotes, ampersands, backslashes, and Unicode serialize safely', () => {
  const trickyName = 'Café München — "O\'Reilly" & Sons \\ Plumbing';
  const state = makeState({
    locationModel: 'storefront',
    publicAddressConfirmed: true,
    businessName: trickyName,
    streetAddress: 'Straße der Einheit 12 "B"',
    addressLocality: 'München',
    addressRegion: 'BY',
    postalCode: '80331',
    addressCountry: 'DE',
  });

  const md = generateSpecMarkdown(state);
  const parsed = JSON.parse(extractJsonLdBlock(md)) as Record<string, unknown>;

  assert.equal(parsed.name, trickyName);
  assert.equal(
    (parsed.address as Record<string, unknown>).streetAddress,
    'Straße der Einheit 12 "B"'
  );
});

test('Blank and placeholder values are omitted from JSON-LD', () => {
  assert.equal(isPlaceholderValue(''), true);
  assert.equal(isPlaceholderValue('TBD'), true);
  assert.equal(isPlaceholderValue('PENDING_CLIENT_INFO'), true);
  assert.equal(isPlaceholderValue('123 Main Street'), true);
  assert.equal(isPlaceholderValue('[Business Name]'), true);
  assert.equal(isPlaceholderValue('info@business.example'), true);
  assert.equal(isPlaceholderValue('Real Business LLC'), false);

  const state = makeState({
    locationModel: 'storefront',
    publicAddressConfirmed: true,
    businessName: 'TBD',
    phone: '',
    email: 'contact@client.example',
    streetAddress: '123 Main Street',
    addressLocality: '[City]',
    addressRegion: 'TBD',
    postalCode: 'N/A',
    addressCountry: 'NONE',
    geoCoordinates: 'TBD',
    serviceAreas: 'TBD, PENDING_AREA',
    openingHours: '',
  });

  const { jsonLd, warnings } = buildLocalBusinessJsonLd(state);
  assert.equal('name' in jsonLd, false);
  assert.equal('telephone' in jsonLd, false);
  assert.equal('email' in jsonLd, false);
  assert.equal('address' in jsonLd, false);
  assert.equal('geo' in jsonLd, false);
  assert.equal('areaServed' in jsonLd, false);
  assert.equal('openingHours' in jsonLd, false);
  assert.ok(warnings.length > 0);
});

test('Invalid or partial geo coordinates are omitted with human-readable warnings', () => {
  for (const invalid of ['30.2672', '30.2672, ', 'abc, def', '95.1, -97.7', '30.2, 210.5']) {
    const res = parseGeoCoordinates(invalid);
    assert.equal(res.coordinates, undefined, `Expected "${invalid}" to be rejected`);
    assert.ok(res.warning, `Expected warning for "${invalid}"`);
  }

  const valid = parseGeoCoordinates('47.3769, 8.5417');
  assert.deepEqual(valid.coordinates, { latitude: 47.3769, longitude: 8.5417 });
  assert.equal(valid.warning, undefined);
});

test('All 21 industry presets have valid structured openingHours and zero fabricated defaults', () => {
  assert.equal(INDUSTRY_PRESETS.length, 21);

  for (const preset of INDUSTRY_PRESETS) {
    const parsed = parseStructuredOpeningHours(preset.openingHours);
    assert.ok(
      parsed.validEntries.length >= 1,
      `Preset "${preset.id}" must have at least one valid structured openingHours entry`
    );
    assert.equal(
      parsed.unparsedEntries.length,
      0,
      `Preset "${preset.id}" has unparsed prose in openingHours: ${parsed.unparsedEntries.join(', ')}`
    );
    assert.ok(
      preset.suggestedTrustChecklist.length >= 2,
      `Preset "${preset.id}" should provide non-fabricated verification prompts`
    );
  }
});

test('Operation A (applyIndustryPreset) preserves client identity and clears previous-industry trust/review data', () => {
  const dentalPreset = INDUSTRY_PRESETS.find((p) => p.id === 'dental');
  assert.ok(dentalPreset, 'Expected dental preset');

  const existingProject = makeState({
    projectMode: 'live',
    jurisdiction: 'uk',
    businessName: 'BrightSmile Family Care',
    phone: '+442079460958',
    email: 'care@brightsmile.co.uk',
    streetAddress: '14 King Street',
    addressLocality: 'Manchester',
    addressRegion: 'Greater Manchester',
    postalCode: 'M2 6AG',
    addressCountry: 'GB',
    geoCoordinates: '53.4808, -2.2426',
    publicAddressConfirmed: true,
    languageLocale: 'en-GB',
    serviceAreas: 'Manchester, Salford',
    trustSignals: 'State Plumbing License #99999',
    trustSignalsVerified: true,
    reviewWidgetUrl: 'https://reviews.example/plumbing-widget',
    reviewFallbackUrl: 'https://g.page/r/old-plumbing-reviews',
    reviewsVerified: true,
    reviewSource: 'Google Business Profile',
    reviewVerificationDate: '2026-11-01',
    ratingValue: '4.9',
    reviewCount: '300',
  });

  const { nextState, notices } = applyIndustryPreset(existingProject, dentalPreset);

  // Client identity & project context preserved
  assert.equal(nextState.businessName, 'BrightSmile Family Care');
  assert.equal(nextState.phone, '+442079460958');
  assert.equal(nextState.email, 'care@brightsmile.co.uk');
  assert.equal(nextState.streetAddress, '14 King Street');
  assert.equal(nextState.addressLocality, 'Manchester');
  assert.equal(nextState.addressRegion, 'Greater Manchester');
  assert.equal(nextState.postalCode, 'M2 6AG');
  assert.equal(nextState.addressCountry, 'GB');
  assert.equal(nextState.geoCoordinates, '53.4808, -2.2426');
  assert.equal(nextState.publicAddressConfirmed, true);
  assert.equal(nextState.languageLocale, 'en-GB');
  assert.equal(nextState.jurisdiction, 'uk');
  assert.equal(nextState.projectMode, 'live');
  assert.equal(nextState.serviceAreas, 'Manchester, Salford');

  // Industry fields updated
  assert.equal(nextState.industryCategory, 'health-beauty');
  assert.equal(nextState.businessTypeId, 'dental');
  assert.equal(nextState.schemaType, 'Dentist');
  assert.equal(nextState.primaryColor, dentalPreset.primaryColor);
  assert.ok(nextState.pageTitle.includes('BrightSmile Family Care'));
  assert.ok(nextState.pageTitle.includes('Manchester'));

  // Cross-industry trust & review data/verification cleared
  assert.equal(nextState.trustSignals, '');
  assert.equal(nextState.trustSignalsVerified, false);
  assert.equal(nextState.reviewWidgetUrl, '');
  assert.equal(nextState.reviewFallbackUrl, '');
  assert.equal(nextState.reviewsVerified, false);
  assert.equal(nextState.reviewSource, '');
  assert.equal(nextState.reviewVerificationDate, '');
  assert.equal(nextState.ratingValue, '');
  assert.equal(nextState.reviewCount, '');
  assert.ok(notices.length >= 2);
});

test('P1 guardrails: unverified trust claims never get [✓], legal copy requires counsel review', () => {
  const unverifiedState = makeState({
    projectMode: 'demo',
    jurisdiction: 'eu',
    businessName: 'Nordic Air HVAC',
    trustSignals: 'Certified Technician Team, 2-Year Labor Warranty',
    trustSignalsVerified: false,
  });

  const mdUnverified = generateSpecMarkdown(unverifiedState);
  assert.equal(
    mdUnverified.includes('- [✓] Certified Technician Team'),
    false,
    'Unverified trust signal must never be marked [✓]'
  );
  assert.ok(mdUnverified.includes('- [ ] Certified Technician Team'));
  assert.ok(mdUnverified.includes('not legal advice'));

  const warnings = getSpecValidationWarnings(unverifiedState);
  assert.ok(warnings.some((w) => w.toLowerCase().includes('unverified')));

  const verifiedState = makeState({
    ...unverifiedState,
    trustSignalsVerified: true,
  });
  const mdVerified = generateSpecMarkdown(verifiedState);
  assert.ok(mdVerified.includes('- [✓] Certified Technician Team'));
});

// =========================================================================
// v1.2.1 FINAL RELIABILITY PATCH — 17 REQUIRED TEST CASES
// =========================================================================

test('[v1.2.1 #1] publicAddressConfirmed defaults to false for all locationModel values', () => {
  assert.equal(INITIAL_FORM_STATE.publicAddressConfirmed, false);

  // Test presets spanning sab (plumbing), storefront (dental), and hybrid (hvac / auto-repair)
  const sabPreset = INDUSTRY_PRESETS.find((p) => p.locationModel === 'sab');
  const storefrontPreset = INDUSTRY_PRESETS.find((p) => p.locationModel === 'storefront');
  const hybridPreset = INDUSTRY_PRESETS.find((p) => p.locationModel === 'hybrid');

  assert.ok(sabPreset, 'Expected an SAB preset');
  assert.ok(storefrontPreset, 'Expected a Storefront preset');

  assert.equal(
    createNewProjectState(sabPreset.categoryId, sabPreset.id).publicAddressConfirmed,
    false,
    'SAB preset must default publicAddressConfirmed to false'
  );
  assert.equal(
    createNewProjectState(storefrontPreset.categoryId, storefrontPreset.id).publicAddressConfirmed,
    false,
    'Storefront preset must default publicAddressConfirmed to false'
  );
  if (hybridPreset) {
    assert.equal(
      createNewProjectState(hybridPreset.categoryId, hybridPreset.id).publicAddressConfirmed,
      false,
      'Hybrid preset must default publicAddressConfirmed to false'
    );
  }
  // Explicitly verify every single preset across all 21 types defaults to false
  for (const preset of INDUSTRY_PRESETS) {
    const fresh = createNewProjectState(preset.categoryId, preset.id);
    assert.equal(
      fresh.publicAddressConfirmed,
      false,
      `Preset "${preset.id}" (${preset.locationModel}) must default publicAddressConfirmed to false`
    );
  }
});

test('[v1.2.1 #2] Selecting Storefront or Hybrid alone does not enable address confirmation', () => {
  const initial = createNewProjectState('home-trade', 'plumbing');
  assert.equal(initial.locationModel, 'sab');
  assert.equal(initial.publicAddressConfirmed, false);

  const asStorefront = updateLocationModel(initial, 'storefront');
  assert.equal(asStorefront.locationModel, 'storefront');
  assert.equal(asStorefront.publicAddressConfirmed, false);

  const asHybrid = updateLocationModel(asStorefront, 'hybrid');
  assert.equal(asHybrid.locationModel, 'hybrid');
  assert.equal(asHybrid.publicAddressConfirmed, false);

  // Switching back to SAB resets confirmation even if it was previously confirmed
  const confirmedHybrid = { ...asHybrid, publicAddressConfirmed: true };
  const backToSab = updateLocationModel(confirmedHybrid, 'sab');
  assert.equal(backToSab.locationModel, 'sab');
  assert.equal(backToSab.publicAddressConfirmed, false);
});

test('[v1.2.1 #3] SAB mode never publishes a private street address without explicit confirmation', () => {
  const state = makeState({
    locationModel: 'sab',
    publicAddressConfirmed: false,
    businessName: 'Lone Star Plumbing',
    streetAddress: '99 Private Home Drive',
    addressLocality: 'Sherman',
    addressRegion: 'TX',
    postalCode: '75090',
    addressCountry: 'US',
    geoCoordinates: '33.6357, -96.6089',
  });

  const md = generateSpecMarkdown(state);
  const parsed = JSON.parse(extractJsonLdBlock(md)) as Record<string, unknown>;
  const address = parsed.address as Record<string, unknown>;

  assert.equal(md.includes('99 Private Home Drive'), false);
  assert.ok(md.includes('Public Street Address**: `NOT_PUBLIC`'));
  assert.equal('streetAddress' in address, false);
  assert.equal('postalCode' in address, false);
  assert.equal('geo' in parsed, false);
});

test('[v1.2.1 #4] "Mo,We,Fr 09:00-17:00" parses all three days without dropping any day', () => {
  const parsed = parseStructuredOpeningHours('Mo,We,Fr 09:00-17:00');
  assert.deepEqual(parsed.validEntries, ['Mo,We,Fr 09:00-17:00']);
  assert.deepEqual(parsed.unparsedEntries, []);

  // Also test spaces after commas in day list
  const parsedSpaced = parseStructuredOpeningHours('Mo, We, Fr 09:00-17:00');
  assert.deepEqual(parsedSpaced.validEntries, ['Mo,We,Fr 09:00-17:00']);
  assert.deepEqual(parsedSpaced.unparsedEntries, []);

  const state = makeState({
    businessName: 'Precision Clinic',
    openingHours: 'Mo,We,Fr 09:00-17:00',
  });
  const { jsonLd } = buildLocalBusinessJsonLd(state);
  assert.equal(jsonLd.openingHours, 'Mo,We,Fr 09:00-17:00');
});

test('[v1.2.1 #5] Multi-day and multi-interval opening hours parse accurately', () => {
  const parsed = parseStructuredOpeningHours(
    'Mo,We,Fr 08:30-12:00, 13:30-17:30; Tu,Th 09:00-18:00; Sa 09:00-13:00'
  );
  assert.deepEqual(parsed.validEntries, [
    'Mo,We,Fr 08:30-12:00',
    'Mo,We,Fr 13:30-17:30',
    'Tu,Th 09:00-18:00',
    'Sa 09:00-13:00',
  ]);
  assert.deepEqual(parsed.unparsedEntries, []);

  const singleDayMultiSlot = parseStructuredOpeningHours('Mo-Fr 09:00-12:00 13:00-17:00');
  assert.deepEqual(singleDayMultiSlot.validEntries, [
    'Mo-Fr 09:00-12:00',
    'Mo-Fr 13:00-17:00',
  ]);
  assert.deepEqual(singleDayMultiSlot.unparsedEntries, []);
});

test('[v1.2.1 #6] "Closed" days are excluded from Schema.org openingHours', () => {
  const parsed = parseStructuredOpeningHours('Mo-Fr 09:00-17:00, Sa 09:00-13:00, Su Closed');
  assert.deepEqual(parsed.validEntries, ['Mo-Fr 09:00-17:00', 'Sa 09:00-13:00']);
  assert.deepEqual(parsed.closedEntries, ['Su Closed']);
  assert.deepEqual(parsed.unparsedEntries, []);

  const parsedMultiClosed = parseStructuredOpeningHours('Mo-Fr 08:00-16:00; Sa,Su Closed');
  assert.deepEqual(parsedMultiClosed.validEntries, ['Mo-Fr 08:00-16:00']);
  assert.deepEqual(parsedMultiClosed.closedEntries, ['Sa,Su Closed']);

  const state = makeState({
    businessName: 'Metro Dental',
    openingHours: 'Mo-Fr 09:00-17:00, Su Closed',
  });
  const { jsonLd } = buildLocalBusinessJsonLd(state);
  assert.equal(jsonLd.openingHours, 'Mo-Fr 09:00-17:00');
  assert.equal(JSON.stringify(jsonLd).toLowerCase().includes('closed'), false);
});

test('[v1.2.1 #7] Malformed opening hours never break JSON-LD validity', () => {
  const state = makeState({
    businessName: 'Alpine HVAC',
    schemaType: 'HVACBusiness',
    openingHours: 'Mo-Fr 25:00-26:00, Open whenever you call, 24/7 Emergency, Mo-Fr 09:00-09:00',
  });

  const md = generateSpecMarkdown(state);
  const parsed = JSON.parse(extractJsonLdBlock(md)) as Record<string, unknown>;
  assert.equal(parsed['@type'], 'HVACBusiness');
  assert.equal('openingHours' in parsed, false, 'All malformed hours must be omitted');

  const warnings = getSpecValidationWarnings(state);
  assert.ok(
    warnings.some((w) => w.toLowerCase().includes('opening hours')),
    'Expected clear validation warning for malformed opening hours'
  );
});

test('[v1.2.1 #8] PostalAddress emits separate, properly structured fields', () => {
  const state = makeState({
    locationModel: 'storefront',
    publicAddressConfirmed: true,
    businessName: 'Texoma Auto Care',
    streetAddress: '1205 N Travis St',
    addressLocality: 'Sherman',
    addressRegion: 'TX',
    postalCode: '75090',
    addressCountry: 'US',
  });

  const { jsonLd } = buildLocalBusinessJsonLd(state);
  assert.deepEqual(jsonLd.address, {
    '@type': 'PostalAddress',
    streetAddress: '1205 N Travis St',
    addressLocality: 'Sherman',
    addressRegion: 'TX',
    postalCode: '75090',
    addressCountry: 'US',
  });
});

test('[v1.2.1 #9] Incomplete addresses omit missing fields without generating fake defaults or lumping combined strings', () => {
  const partialState = makeState({
    locationModel: 'storefront',
    publicAddressConfirmed: true,
    businessName: 'Northside Bakery',
    streetAddress: '',
    addressLocality: 'Portland',
    addressRegion: '',
    postalCode: '',
    addressCountry: 'US',
  });

  const { jsonLd: partialLd } = buildLocalBusinessJsonLd(partialState);
  assert.deepEqual(partialLd.address, {
    '@type': 'PostalAddress',
    addressLocality: 'Portland',
    addressCountry: 'US',
  });

  // Legacy unparsed single string must NOT be lumped into addressLocality or heuristically split
  const legacyOnlyState = makeState({
    locationModel: 'storefront',
    publicAddressConfirmed: false,
    businessName: 'Legacy Co',
    addressLocality: '',
    addressRegion: '',
    postalCode: '',
    addressCountry: '',
    cityRegionCountry: 'Austin, TX, USA',
  });
  const { jsonLd: legacyLd, warnings: legacyWarnings } = buildLocalBusinessJsonLd(legacyOnlyState);
  assert.equal('address' in legacyLd, false, 'Must not lump combined string into addressLocality');
  assert.ok(
    legacyWarnings.some((w) => w.toLowerCase().includes('discrete')),
    'Expected warning asking for discrete structured address fields'
  );
});

test('[v1.2.1 #10] Unverified reviews/ratings are never displayed as Verified', () => {
  // Case 1: rating/count entered, reviewsVerified = false
  const unverifiedState = makeState({
    businessName: 'Apex Roofing',
    reviewMethod: 'cards',
    reviewsVerified: false,
    reviewSource: 'Google Business Profile',
    ratingValue: '4.9',
    reviewCount: '215',
  });

  const mdUnverified = generateSpecMarkdown(unverifiedState);
  assert.ok(mdUnverified.includes('Unverified / Requires Client Confirmation'));
  assert.equal(mdUnverified.includes('Verified Review Cards'), false);
  assert.equal(mdUnverified.includes('Client-Verified'), false);
  assert.equal(mdUnverified.includes('Verified against source'), false);

  // Case 2: reviewsVerified = true BUT reviewSource is blank -> STILL must NOT be verified
  const missingSourceState = makeState({
    businessName: 'Apex Roofing',
    reviewMethod: 'cards',
    reviewsVerified: true,
    reviewSource: '',
    ratingValue: '4.9',
    reviewCount: '215',
  });
  const reviewCheck = validateReviewData(missingSourceState);
  assert.equal(reviewCheck.isVerified, false);
  const mdMissingSource = generateSpecMarkdown(missingSourceState);
  assert.ok(mdMissingSource.includes('Unverified / Requires Client Confirmation'));
  assert.equal(mdMissingSource.includes('Verified against source'), false);

  // Case 3: Invalid rating (>5) or invalid count ("340+") rejected cleanly
  const badRatingState = makeState({
    reviewsVerified: true,
    reviewSource: 'Google Business Profile',
    ratingValue: '6.5',
    reviewCount: '340+',
  });
  const badCheck = validateReviewData(badRatingState);
  assert.equal(badCheck.isRatingValueValid, false);
  assert.equal(badCheck.isReviewCountValid, false);
  assert.equal(badCheck.isVerified, false);
});

test('[v1.2.1 #11] Review and AggregateRating are omitted from business JSON-LD by default', () => {
  const verifiedReviewsState = makeState({
    businessName: 'Harbor Dental Studio',
    schemaType: 'Dentist',
    reviewsVerified: true,
    reviewSource: 'https://g.page/r/harbor-dental',
    reviewVerificationDate: '2026-11-29',
    ratingValue: '4.9',
    reviewCount: '184',
  });

  const { jsonLd } = buildLocalBusinessJsonLd(verifiedReviewsState);
  assert.equal('review' in jsonLd, false);
  assert.equal('Review' in jsonLd, false);
  assert.equal('aggregateRating' in jsonLd, false);
  assert.equal('AggregateRating' in jsonLd, false);

  const md = generateSpecMarkdown(verifiedReviewsState);
  const parsed = JSON.parse(extractJsonLdBlock(md)) as Record<string, unknown>;
  assert.equal('review' in parsed, false);
  assert.equal('aggregateRating' in parsed, false);
});

test('[v1.2.1 #12] Invalid phone numbers are rejected by validation and omitted from tel: links and JSON-LD', () => {
  for (const invalidPhone of [
    '555-CALL-NOW',
    '12345',
    '555-1234',
    '+1-000-000-0000',
    '+11111111111',
    '+1-555-123',
    '++19038933060',
  ]) {
    const check = validateAndNormalizePhone(invalidPhone, 'na', 'en-US');
    assert.equal(check.isValid, false, `Expected "${invalidPhone}" to fail phone validation`);
    assert.equal(check.e164, undefined);
    assert.ok(check.warning);
  }

  const state = makeState({
    businessName: 'Test Plumbing',
    phone: '555-CALL-NOW',
  });
  const { jsonLd, warnings } = buildLocalBusinessJsonLd(state);
  assert.equal('telephone' in jsonLd, false);
  assert.ok(warnings.some((w) => w.toLowerCase().includes('phone')));

  const md = generateSpecMarkdown(state);
  assert.equal(md.includes('tel:555-CALL-NOW'), false);
  assert.ok(md.includes('INVALID_PHONE'));
});

test('[v1.2.1 #13] Valid phone numbers normalize cleanly to E.164 for tel: links while keeping local display', () => {
  const localUs = validateAndNormalizePhone('(903) 893-3060', 'na', 'en-US');
  assert.equal(localUs.isValid, true);
  assert.equal(localUs.displayValue, '(903) 893-3060');
  assert.equal(localUs.e164, '+19038933060');

  const localUk = validateAndNormalizePhone('020 7946 0958', 'uk', 'en-GB');
  assert.equal(localUk.isValid, true);
  assert.equal(localUk.e164, '+442079460958');

  const intlDe = validateAndNormalizePhone('+49 30 901820', 'eu', 'de-DE');
  assert.equal(intlDe.isValid, true);
  assert.equal(intlDe.e164, '+4930901820');

  const state = makeState({
    businessName: 'Texoma Plumbing',
    jurisdiction: 'na',
    languageLocale: 'en-US',
    phone: '(903) 893-3060',
  });

  const md = generateSpecMarkdown(state);
  assert.ok(md.includes('(903) 893-3060'), 'Visible display formatting preserved');
  assert.ok(md.includes('tel:+19038933060'), 'tel: link uses normalized E.164');

  const parsed = JSON.parse(extractJsonLdBlock(md)) as Record<string, unknown>;
  assert.equal(parsed.telephone, '+19038933060');
});

test('[v1.2.1 #14] Invalid email addresses are rejected and omitted from structured data while blank remains optional', () => {
  for (const invalidEmail of [
    'not-an-email',
    'user@',
    '@domain.com',
    'user@localhost',
    'user..name@domain.com',
    'user name@domain.com',
    'user@domain.c',
  ]) {
    const check = validateEmail(invalidEmail);
    assert.equal(check.isValid, false, `Expected "${invalidEmail}" to be rejected`);
    assert.equal(check.normalized, undefined);
    assert.ok(check.warning);
  }

  // Blank email is optional and produces no error
  const emptyCheck = validateEmail('');
  assert.equal(emptyCheck.isEmpty, true);
  assert.equal(emptyCheck.warning, undefined);

  // Valid email passes
  const validCheck = validateEmail('dispatch@summitflow.com');
  assert.equal(validCheck.isValid, true);
  assert.equal(validCheck.normalized, 'dispatch@summitflow.com');

  // Invalid email omitted from JSON-LD and mailto:
  const state = makeState({
    businessName: 'Summit Flow',
    email: 'broken@@email',
  });
  const { jsonLd, warnings } = buildLocalBusinessJsonLd(state);
  assert.equal('email' in jsonLd, false);
  assert.ok(warnings.some((w) => w.toLowerCase().includes('email')));

  const md = generateSpecMarkdown(state);
  assert.equal(md.includes('mailto:broken@@email'), false);
  assert.ok(md.includes('INVALID_EMAIL'));
});

test('[v1.2.1 #15] DEMO mode spec enforces non-submitting / demo-only form behavior', () => {
  const demoState = makeState({
    projectMode: 'demo',
    businessName: 'Demo Plumbing Co',
    formProvider: 'Web3Forms',
    formAccessKey: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  });

  const md = generateSpecMarkdown(demoState);
  assert.ok(md.includes('DISABLED_IN_DEMO_MODE'));
  assert.ok(md.includes('no actual request was sent'));
  assert.equal(
    md.includes('a1b2c3d4-e5f6-7890-abcd-ef1234567890'),
    false,
    'Raw access key must never be embedded in DEMO spec output'
  );
});

test('[v1.2.1 #16] Missing or placeholder Web3Forms keys block LIVE form submission in generated spec rules', () => {
  for (const badKey of ['', 'TBD', 'YOUR_ACCESS_KEY', 'PENDING_KEY', '00000000-0000-0000-0000-000000000000']) {
    const liveState = makeState({
      projectMode: 'live',
      businessName: 'Live Plumbing Co',
      formProvider: 'Web3Forms',
      formAccessKey: badKey,
    });

    const formCheck = validateFormConfig(liveState);
    assert.equal(
      formCheck.blocksLiveSubmission,
      true,
      `Expected key "${badKey}" to block LIVE submission`
    );
    assert.ok(formCheck.warnings.length > 0);

    const md = generateSpecMarkdown(liveState);
    assert.ok(md.includes('BLOCKED_MISSING_KEY'));
    assert.ok(md.includes('Missing or placeholder keys MUST block live form submission'));
    assert.ok(
      md.includes('bundled into client-side browser code'),
      'Must accurately document VITE_WEB3FORMS_ACCESS_KEY as a public client-side key, not a private secret'
    );
    assert.ok(md.includes('NOT a private server secret'));
  }

  // Proper env var reference passes cleanly without blocking
  const configuredLive = makeState({
    projectMode: 'live',
    businessName: 'Live Plumbing Co',
    formProvider: 'Web3Forms',
    formAccessKey: 'env:VITE_WEB3FORMS_ACCESS_KEY',
  });
  const okCheck = validateFormConfig(configuredLive);
  assert.equal(okCheck.isEnvReference, true);
  assert.equal(okCheck.blocksLiveSubmission, false);
  assert.equal(okCheck.warnings.length, 0);
});

test('[v1.2.1 #17] New Project resets all verification flags and unsaved client data from the previous project', () => {
  const previousProject = makeState({
    projectMode: 'live',
    locationModel: 'storefront',
    publicAddressConfirmed: true,
    trustSignals: 'Licensed Master Plumber #4421',
    trustSignalsVerified: true,
    reviewsVerified: true,
    reviewSource: 'Google Business Profile',
    reviewVerificationDate: '2026-11-20',
    ratingValue: '4.9',
    reviewCount: '190',
    businessName: 'Previous Client LLC',
    phone: '+19038933060',
    email: 'owner@previousclient.com',
    streetAddress: '500 Main Ave',
    addressLocality: 'Sherman',
    addressRegion: 'TX',
    postalCode: '75090',
    addressCountry: 'US',
  });

  assert.equal(hasUnsavedClientData(previousProject), true);

  const fresh = createNewProjectState('health-beauty', 'dental');

  assert.equal(fresh.projectMode, 'demo');
  assert.equal(fresh.publicAddressConfirmed, false);
  assert.equal(fresh.trustSignalsVerified, false);
  assert.equal(fresh.reviewsVerified, false);
  assert.equal(fresh.businessName, '');
  assert.equal(fresh.phone, '');
  assert.equal(fresh.email, '');
  assert.equal(fresh.streetAddress, '');
  assert.equal(fresh.addressLocality, '');
  assert.equal(fresh.addressRegion, '');
  assert.equal(fresh.postalCode, '');
  assert.equal(fresh.addressCountry, '');
  assert.equal(fresh.reviewSource, '');
  assert.equal(fresh.reviewVerificationDate, '');
  assert.equal(fresh.ratingValue, '');
  assert.equal(fresh.reviewCount, '');
  assert.equal(hasUnsavedClientData(fresh), false);
});
