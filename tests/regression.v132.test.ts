import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_FORM_STATE, INDUSTRY_PRESETS } from '../src/data/presets';
import type { SpecFormState } from '../src/types/spec';
import {
  buildAiFillPrompt,
  buildAiImportTemplate,
  parseAndValidateAiJson,
} from '../src/utils/aiFillExchange';
import { buildLocalBusinessJsonLd } from '../src/utils/jsonLdBuilder';
import { generateSpecMarkdown } from '../src/utils/markdownGenerator';
import { createNewProjectState, hasUnsavedClientData } from '../src/utils/projectState';
import {
  VERIFICATION_DEPENDENCIES,
  describeInvalidation,
  invalidateStaleVerification,
  type VerificationFlag,
} from '../src/utils/verificationRules';

/** A realistic, fully verified storefront project (all three confirmations are TRUE). */
function verifiedProject(overrides: Partial<SpecFormState> = {}): SpecFormState {
  return {
    ...createNewProjectState('home-trade', 'hvac'),
    projectMode: 'live',
    locationModel: 'storefront',
    businessName: 'Maple Ridge Heating & Air',
    streetAddress: '412 Maple Avenue',
    addressLocality: 'Sherman',
    addressRegion: 'TX',
    postalCode: '75090',
    addressCountry: 'US',
    geoCoordinates: '33.6357, -96.6089',
    googleMapsEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3',
    trustSignals: 'Licensed, Insured',
    reviewMethod: 'widget',
    reviewWidgetUrl: 'https://reviews.mapleridgehvac.net/widget',
    reviewFallbackUrl: 'https://reviews.mapleridgehvac.net/all',
    reviewSource: 'Google Business Profile',
    reviewVerificationDate: '2026-11-01',
    ratingValue: '4.8',
    reviewCount: '120',
    publicAddressConfirmed: true,
    trustSignalsVerified: true,
    reviewsVerified: true,
    ...overrides,
  };
}

function importPatch(patch: Record<string, unknown>, state: SpecFormState) {
  const result = parseAndValidateAiJson(JSON.stringify(patch), state);
  assert.ok(result.ok && result.nextState, `import should succeed: ${result.error ?? ''}`);
  return { next: result.nextState!, warnings: result.warnings, result };
}

// ---------------------------------------------------------------------------------------------
// 1-4: AI template reflects the CURRENT project state
// ---------------------------------------------------------------------------------------------

test('[v1.3.2 #1] AI template keeps the customized services instead of reverting to preset defaults', () => {
  const state = {
    ...createNewProjectState('home-trade', 'hvac'),
    services: [
      { id: 'u1', title: 'Heat-Pump Retrofits', description: 'Cold-climate retrofits.' },
      { id: 'u2', title: 'Duct Sealing', description: 'Blower-door tested.' },
    ],
  };
  const template = buildAiImportTemplate(state);
  assert.deepEqual(
    template.services.map((s) => s.title),
    ['Heat-Pump Retrofits', 'Duct Sealing']
  );
  assert.equal(template.services[0].description, 'Cold-climate retrofits.');
});

test('[v1.3.2 #2] AI template keeps the customized custom sections', () => {
  const state = {
    ...createNewProjectState('home-trade', 'hvac'),
    customSections: [{ id: 'c1', title: 'Rebate Guide', description: 'Utility rebates explained.' }],
  };
  const template = buildAiImportTemplate(state);
  assert.deepEqual(template.customSections.map((s) => s.title), ['Rebate Guide']);
});

test('[v1.3.2 #3] AI template keeps current design tokens (colors, fonts, niche, vibe)', () => {
  const state = {
    ...createNewProjectState('home-trade', 'hvac'),
    primaryColor: '#123456',
    secondarySurfaceColor: '#ABCDEF',
    ctaAccentColor: '#FF6600',
    backgroundColor: '#FAFAFA',
    headingFont: 'Lora',
    bodyFont: 'Source Sans 3',
    industryNiche: 'Heat-pump specialist',
    visualVibe: 'Warm, family-run, honest.',
  };
  const t = buildAiImportTemplate(state);
  assert.equal(t.primaryColor, '#123456');
  assert.equal(t.secondarySurfaceColor, '#ABCDEF');
  assert.equal(t.ctaAccentColor, '#FF6600');
  assert.equal(t.backgroundColor, '#FAFAFA');
  assert.equal(t.headingFont, 'Lora');
  assert.equal(t.bodyFont, 'Source Sans 3');
  assert.equal(t.industryNiche, 'Heat-pump specialist');
  assert.equal(t.visualVibe, 'Warm, family-run, honest.');
});

test('[v1.3.2 #4] AI template falls back to preset defaults ONLY for genuinely empty fields', () => {
  const preset = INDUSTRY_PRESETS.find((p) => p.id === 'hvac')!;
  const state = {
    ...createNewProjectState('home-trade', 'hvac'),
    services: [],
    customSections: [],
    primaryColor: '',
    headingFont: '   ',
    visualVibe: '',
  };
  const t = buildAiImportTemplate(state);
  assert.equal(t.services.length, preset.services.length);
  assert.equal(t.customSections.length, preset.customSections.length);
  assert.equal(t.primaryColor, preset.primaryColor);
  assert.equal(t.headingFont, preset.headingFont);
  assert.equal(t.visualVibe, preset.visualVibe);
});

test('[v1.3.2 #5] end-to-end: echoing the template back does NOT revert the user\'s customizations', () => {
  const state = {
    ...createNewProjectState('home-trade', 'hvac'),
    businessName: 'Acme',
    services: [{ id: 'u1', title: 'My custom service', description: 'user wrote this' }],
    primaryColor: '#123456',
    headingFont: 'Lora',
  };
  const template = buildAiImportTemplate(state);
  const { next } = importPatch({ ...template, businessName: 'Acme HVAC LLC' }, state);
  assert.equal(next.businessName, 'Acme HVAC LLC');
  assert.deepEqual(next.services.map((s) => s.title), ['My custom service']);
  assert.equal(next.primaryColor, '#123456');
  assert.equal(next.headingFont, 'Lora');
});

// ---------------------------------------------------------------------------------------------
// 6-12: verification invalidation (AI import + manual edits share one rule)
// ---------------------------------------------------------------------------------------------

test('[v1.3.2 #6] AI import of a new postal code resets the public-address confirmation', () => {
  const { next, warnings } = importPatch({ postalCode: '10001' }, verifiedProject());
  assert.equal(next.postalCode, '10001');
  assert.equal(next.publicAddressConfirmed, false);
  assert.ok(warnings.some((w) => /public disclosure confirmation/.test(w)));
});

test('[v1.3.2 #7] AI import of a new map URL, locality, region or country resets the address confirmation', () => {
  const patches: Record<string, unknown>[] = [
    { googleMapsEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d9' },
    { addressLocality: 'Dallas' },
    { addressRegion: 'OK' },
    { addressCountry: 'CA' },
  ];
  for (const patch of patches) {
    const { next } = importPatch(patch, verifiedProject());
    assert.equal(next.publicAddressConfirmed, false, `${Object.keys(patch)[0]} must reset the confirmation`);
  }
});

test('[v1.3.2 #8] AI import of a new review widget URL, fallback URL or review method resets review verification', () => {
  const patches: Record<string, unknown>[] = [
    { reviewWidgetUrl: 'https://reviews.mapleridgehvac.net/new-widget' },
    { reviewFallbackUrl: 'https://reviews.mapleridgehvac.net/new-list' },
    { reviewMethod: 'cards' },
  ];
  for (const patch of patches) {
    const { next, warnings } = importPatch(patch, verifiedProject());
    assert.equal(next.reviewsVerified, false, `${Object.keys(patch)[0]} must reset review verification`);
    assert.ok(warnings.some((w) => /review \/ rating fields remain unverified/.test(w)));
  }
});

test('[v1.3.2 #9] an import that changes unrelated fields keeps every confirmation intact', () => {
  const state = verifiedProject();
  const { next } = importPatch(
    { businessName: 'Maple Ridge Heating & Air LLC', postalCode: '75090', visualVibe: 'Calm and trustworthy.' },
    state
  );
  assert.equal(next.publicAddressConfirmed, true);
  assert.equal(next.trustSignalsVerified, true);
  assert.equal(next.reviewsVerified, true);
});

test('[v1.3.2 #10] manual edits: EVERY dependency field clears exactly its own confirmation', () => {
  const state = verifiedProject();
  const allFlags: VerificationFlag[] = ['publicAddressConfirmed', 'trustSignalsVerified', 'reviewsVerified'];

  for (const flag of allFlags) {
    for (const key of VERIFICATION_DEPENDENCIES[flag]) {
      const edited = {
        ...state,
        [key]: key === 'reviewMethod' ? 'cards' : `${String(state[key] ?? '')}x`,
      } as SpecFormState;
      const { state: after, invalidated } = invalidateStaleVerification(state, edited);
      assert.equal(after[flag], false, `${String(key)} must clear ${flag}`);
      assert.deepEqual(invalidated, [flag], `${String(key)} must clear ONLY ${flag}`);
      for (const other of allFlags.filter((f) => f !== flag)) {
        assert.equal(after[other], true, `${String(key)} must not touch ${other}`);
      }
    }
  }
});

test('[v1.3.2 #11] manual edits: unrelated fields, whitespace-only changes and toggling a flag never invalidate', () => {
  const state = verifiedProject();
  const unrelated = invalidateStaleVerification(state, { ...state, businessName: 'Something else', visualVibe: 'new' });
  assert.deepEqual(unrelated.invalidated, []);

  const whitespace = invalidateStaleVerification(state, { ...state, postalCode: '  75090  ', reviewSource: 'Google Business Profile ' });
  assert.deepEqual(whitespace.invalidated, []);
  assert.equal(whitespace.state.publicAddressConfirmed, true);

  const unticked = invalidateStaleVerification(state, { ...state, publicAddressConfirmed: false });
  assert.equal(unticked.state.publicAddressConfirmed, false);
  assert.deepEqual(unticked.invalidated, []);

  // A confirmation that is already false is left alone (nothing to invalidate).
  const already = invalidateStaleVerification(
    { ...state, reviewsVerified: false },
    { ...state, reviewsVerified: false, ratingValue: '3.1' }
  );
  assert.deepEqual(already.invalidated, []);
});

test('[v1.3.2 #12] describeInvalidation produces a readable notice for the toast', () => {
  const notice = describeInvalidation(['publicAddressConfirmed', 'reviewsVerified']);
  assert.match(notice, /public address confirmation/);
  assert.match(notice, /review verification/);
});

// ---------------------------------------------------------------------------------------------
// 13-15: schemaType / reviewVerificationDate are no longer AI-importable
// ---------------------------------------------------------------------------------------------

test('[v1.3.2 #13] AI cannot change schemaType (JSON-LD @type stays the preset value)', () => {
  const state = verifiedProject();
  const { next, warnings } = importPatch({ schemaType: 'Banana', businessName: 'Maple Ridge HVAC' }, state);
  assert.equal(next.schemaType, state.schemaType);
  assert.ok(warnings.some((w) => /protected.*"schemaType"/.test(w)));
  assert.equal((buildLocalBusinessJsonLd(next).jsonLd as Record<string, unknown>)['@type'], state.schemaType);
});

test('[v1.3.2 #14] AI cannot set the human review verification date', () => {
  const state = verifiedProject({ reviewVerificationDate: '2026-11-01' });
  const { next, warnings } = importPatch({ reviewVerificationDate: '2026-12-01', businessName: 'Maple Ridge HVAC' }, state);
  assert.equal(next.reviewVerificationDate, '2026-11-01');
  assert.ok(warnings.some((w) => /protected.*"reviewVerificationDate"/.test(w)));
  assert.equal(next.reviewsVerified, true, 'an ignored field must not invalidate anything');
});

test('[v1.3.2 #15] the generated template/prompt no longer offers schemaType or reviewVerificationDate', () => {
  const template = buildAiImportTemplate(verifiedProject()) as unknown as Record<string, unknown>;
  assert.ok(!('schemaType' in template));
  assert.ok(!('reviewVerificationDate' in template));
  assert.deepEqual(template.sourceWarnings, []);
});

// ---------------------------------------------------------------------------------------------
// 16-18: array replacement is explicit; missing fields preserve current values
// ---------------------------------------------------------------------------------------------

test('[v1.3.2 #16] a partial services import warns exactly what was replaced and what is missing', () => {
  const state = createNewProjectState('home-trade', 'hvac');
  assert.ok(state.services.length >= 3);
  const { next, warnings } = importPatch(
    { services: [{ title: 'Emergency Repair', description: '24/7 dispatch.' }] },
    state
  );
  assert.equal(next.services.length, 1);
  const warning = warnings.find((w) => /"services" was replaced as a whole/.test(w));
  assert.ok(warning, 'replacement warning expected');
  assert.match(warning!, new RegExp(`${state.services.length} current item\\(s\\) → 1 imported item\\(s\\)`));
  assert.ok(warning!.includes(state.services[0].title), 'names the items that are no longer present');
});

test('[v1.3.2 #17] no replacement warning when there was nothing to replace, or when lists are identical', () => {
  const empty = { ...createNewProjectState('home-trade', 'hvac'), services: [], customSections: [] };
  const first = importPatch({ services: [{ title: 'Emergency Repair', description: '24/7 dispatch.' }] }, empty);
  assert.ok(!first.warnings.some((w) => /replaced as a whole/.test(w)));

  const state = createNewProjectState('home-trade', 'hvac');
  const same = parseAndValidateAiJson(JSON.stringify({ services: buildAiImportTemplate(state).services }), state);
  assert.equal(same.ok, false, 'identical list = nothing to import');
  assert.ok(!same.warnings.some((w) => /replaced as a whole/.test(w)));
});

test('[v1.3.2 #18] fields missing from the imported JSON preserve the current values', () => {
  const state = verifiedProject({ visualVibe: 'Keep me', primaryColor: '#123456' });
  const { next } = importPatch({ phone: '+1 903 893 3060' }, state);
  assert.equal(next.visualVibe, 'Keep me');
  assert.equal(next.primaryColor, '#123456');
  assert.deepEqual(next.services, state.services);
  assert.equal(next.trustSignals, state.trustSignals);
});

// ---------------------------------------------------------------------------------------------
// 19-21: sourceWarnings (prompt/schema contradiction fix)
// ---------------------------------------------------------------------------------------------

test('[v1.3.2 #19] sourceWarnings are shown as import warnings and never written to the form', () => {
  const state = verifiedProject();
  const { next, warnings, result } = importPatch(
    { businessName: 'Maple Ridge HVAC', sourceWarnings: ['Website URL could not be retrieved', 'Opening hours not found'] },
    state
  );
  assert.ok(warnings.includes('AI source note: Website URL could not be retrieved'));
  assert.ok(warnings.includes('AI source note: Opening hours not found'));
  assert.equal(result.importedFieldsCount, 1, 'sourceWarnings is not an imported field');
  assert.ok(!JSON.stringify(next).includes('could not be retrieved'), 'never stored in the project state');
  assert.equal((next as unknown as Record<string, unknown>).sourceWarnings, undefined);
});

test('[v1.3.2 #20] a JSON containing only sourceWarnings imports nothing but still shows the notes', () => {
  const r = parseAndValidateAiJson(JSON.stringify({ sourceWarnings: ['Website URL could not be retrieved'] }), verifiedProject());
  assert.equal(r.ok, false);
  assert.equal(r.importedFieldsCount, 0);
  assert.ok(r.warnings.some((w) => /AI source note: Website URL could not be retrieved/.test(w)));
});

test('[v1.3.2 #21] sourceWarnings are sanitized, capped and type-checked', () => {
  const many = Array.from({ length: 25 }, (_, i) => `note ${i}`);
  const a = importPatch({ businessName: 'X Heating', sourceWarnings: many }, verifiedProject());
  assert.equal(a.warnings.filter((w) => w.startsWith('AI source note:')).length, 10);

  const b = importPatch(
    { businessName: 'X Heating', sourceWarnings: ['line1\n## FAKE HEADING\n`code`'] },
    verifiedProject()
  );
  const note = b.warnings.find((w) => w.startsWith('AI source note:'))!;
  assert.ok(!/[\n`]/.test(note));

  const c = importPatch({ businessName: 'X Heating', sourceWarnings: 'not an array' }, verifiedProject());
  assert.ok(c.warnings.some((w) => /Skipped "sourceWarnings"/.test(w)));
});

test('[v1.3.2 #22] the prompt no longer asks for text outside the JSON and routes notes to sourceWarnings', () => {
  const prompt = buildAiFillPrompt(verifiedProject());
  assert.ok(prompt.includes('`sourceWarnings`'));
  assert.ok(prompt.includes('no explanatory text outside the code block'));
  assert.ok(!/explicitly state that the URL could not be retrieved/.test(prompt), 'old contradictory rule is gone');
  assert.ok(/do NOT include `schemaType`/.test(prompt) || /Do NOT add `schemaType`/.test(prompt));
});

// ---------------------------------------------------------------------------------------------
// 23-24: hasUnsavedClientData
// ---------------------------------------------------------------------------------------------

test('[v1.3.2 #23] untouched projects are NOT reported as unsaved (no false positives)', () => {
  assert.equal(hasUnsavedClientData(INITIAL_FORM_STATE), false);
  for (const preset of INDUSTRY_PRESETS) {
    assert.equal(
      hasUnsavedClientData(createNewProjectState(preset.categoryId, preset.id)),
      false,
      `fresh ${preset.id}`
    );
  }
});

test('[v1.3.2 #24] customized design/content/structure counts as unsaved even without name or phone', () => {
  const base = createNewProjectState('home-trade', 'hvac');
  assert.equal(base.businessName, '');
  assert.equal(base.phone, '');
  const firstSection = Object.keys(base.standardSections)[0] as keyof typeof base.standardSections;
  const firstAddOn = Object.keys(base.conversionAddOns)[0] as keyof typeof base.conversionAddOns;

  const customizations: [string, Partial<SpecFormState>][] = [
    ['services', { services: [{ id: 'x', title: 'Mine', description: 'mine' }] }],
    ['customSections', { customSections: [] }],
    ['openingHours', { openingHours: 'Mo-Fr 10:00-14:00' }],
    ['emergencyAvailability', { emergencyAvailability: 'Never' }],
    ['colors', { primaryColor: '#010203' }],
    ['fonts', { headingFont: 'Lora' }],
    ['visualVibe', { visualVibe: 'custom vibe' }],
    ['pageTitle', { pageTitle: 'Custom title' }],
    ['metaDescription', { metaDescription: 'Custom description' }],
    ['pageArchitecture', { pageArchitecture: 'multi-page' }],
    ['reviewMethod', { reviewMethod: 'widget' }],
    ['standardSections', { standardSections: { ...base.standardSections, [firstSection]: !base.standardSections[firstSection] } }],
    ['conversionAddOns', { conversionAddOns: { ...base.conversionAddOns, [firstAddOn]: !base.conversionAddOns[firstAddOn] } }],
  ];
  for (const [name, patch] of customizations) {
    assert.equal(hasUnsavedClientData({ ...base, ...patch }), true, `${name} customization must count as unsaved data`);
  }
});

// ---------------------------------------------------------------------------------------------
// 25-26: postal code follows the same public-address gate as street address / coordinates
// ---------------------------------------------------------------------------------------------

test('[v1.3.2 #25] JSON-LD: postalCode is withheld until the address is confirmed (storefront + hybrid); SAB never emits it', () => {
  for (const locationModel of ['storefront', 'hybrid'] as const) {
    const pending = buildLocalBusinessJsonLd(verifiedProject({ locationModel, publicAddressConfirmed: false }));
    const pendingAddress = (pending.jsonLd as Record<string, any>).address;
    assert.equal(pendingAddress.postalCode, undefined, `${locationModel}: postal code must be withheld`);
    assert.equal(pendingAddress.streetAddress, undefined);
    assert.equal(pendingAddress.addressLocality, 'Sherman', 'city stays ungated');
    assert.ok(pending.warnings.some((w) => /Postal code was omitted/.test(w)));

    const confirmed = buildLocalBusinessJsonLd(verifiedProject({ locationModel, publicAddressConfirmed: true }));
    const confirmedAddress = (confirmed.jsonLd as Record<string, any>).address;
    assert.equal(confirmedAddress.postalCode, '75090');
    assert.equal(confirmedAddress.streetAddress, '412 Maple Avenue');
  }
  for (const publicAddressConfirmed of [false, true]) {
    const sab = buildLocalBusinessJsonLd(verifiedProject({ locationModel: 'sab', publicAddressConfirmed }));
    const sabAddress = (sab.jsonLd as Record<string, any>).address;
    assert.equal(sabAddress.postalCode, undefined);
    assert.equal(sabAddress.streetAddress, undefined);
    assert.equal((sab.jsonLd as Record<string, unknown>).geo, undefined);
  }
});

test('[v1.3.2 #26] spec.md withholds the postal code until the public address is confirmed', () => {
  const pending = generateSpecMarkdown(verifiedProject({ publicAddressConfirmed: false, postalCode: '75090' }));
  assert.ok(!pending.includes('75090'), 'raw postal code must not appear while unconfirmed');
  assert.match(pending, /Postal \/ ZIP Code\*\*: `PENDING_PUBLICATION_CONFIRMATION`/);

  const confirmed = generateSpecMarkdown(verifiedProject({ publicAddressConfirmed: true, postalCode: '75090' }));
  assert.ok(confirmed.includes('**Postal / ZIP Code**: 75090'));
});

test('[v1.3.2 #27] contract: the dependency table must always cover these exact fields (hard-coded, not derived)', () => {
  const required: Record<VerificationFlag, string[]> = {
    publicAddressConfirmed: [
      'streetAddress', 'geoCoordinates', 'postalCode', 'googleMapsEmbedUrl',
      'addressLocality', 'addressRegion', 'addressCountry',
    ],
    trustSignalsVerified: ['trustSignals'],
    reviewsVerified: [
      'reviewMethod', 'reviewWidgetUrl', 'reviewFallbackUrl', 'reviewSource',
      'reviewVerificationDate', 'ratingValue', 'reviewCount',
    ],
  };
  for (const flag of Object.keys(required) as VerificationFlag[]) {
    for (const key of required[flag]) {
      assert.ok(
        (VERIFICATION_DEPENDENCIES[flag] as readonly string[]).includes(key),
        `${key} must invalidate ${flag}`
      );
    }
  }
});
