import assert from 'node:assert/strict';
import test from 'node:test';
import { MOTHER_TEMPLATE_VERSION } from '../src/data/motherTemplate';
import { exportMotherTemplateBundle } from '../src/utils/motherTemplateExporter';
import {
  parseOpeningHours,
  sanitizeStructuredOpeningHours,
} from '../src/utils/openingHoursConverter';
import { createNewProjectState } from '../src/utils/projectState';
import type { SpecFormState } from '../src/types/spec';
import { APP_VERSION } from '../src/version';

function makeValidLiveState(): SpecFormState {
  const base = createNewProjectState('home-trade', 'plumbing');
  return {
    ...base,
    projectMode: 'live',
    emergencyAvailability: '24/7 Emergency Dispatch',
    locationModel: 'sab',
    pageArchitecture: 'single-page',
    businessName: 'Austin Flow Plumbing',
    timezone: 'America/Chicago',
    tagline: 'Licensed Austin plumbers with upfront flat-rate pricing.',
    heroHeadline: 'Fast, Reliable Plumbing Across Greater Austin',
    heroSubheadline: 'Same-day leak detection, water heater repair, and drain clearing.',
    phone: '(512) 555-0194',
    email: 'dispatch@austinflowplumbing.com',
    addressLocality: 'Austin',
    addressRegion: 'TX',
    addressCountry: 'US',
    serviceAreas: 'Austin, TX, Round Rock, TX',
    openingHours: 'Mo-Fr 07:00-19:00; Sa 08:00-16:00; Su Closed',
    trustSignals: 'TX Master Plumber #M-41892\n$2M General Liability Coverage',
    trustSignalsVerified: true,
    formProvider: 'Web3Forms',
    formAccessKey: 'w3f_super_secret_key_987654321',
  };
}

test('[Phase 2 Hours #1] parses Schema.org ranges, comma days, and excludes Closed', () => {
  const res = parseOpeningHours('Mo,We,Fr 09:00-17:00; Sa 08:00-12:00; Su Closed');
  assert.equal(res.unparsedEntries.length, 0);
  assert.deepEqual(res.closedEntries, ['Su Closed']);
  assert.deepEqual(res.entries, [
    { days: ['Monday', 'Wednesday', 'Friday'], opens: '09:00', closes: '17:00' },
    { days: ['Saturday'], opens: '08:00', closes: '12:00' },
  ]);
});

test('[Phase 2 Hours #2] parses multiple intervals on the same day group', () => {
  const res = parseOpeningHours('Mo-Fr 09:00-12:00, 13:00-17:00');
  assert.equal(res.unparsedEntries.length, 0);
  assert.equal(res.entries.length, 2);
  assert.deepEqual(res.entries[0], {
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '09:00',
    closes: '12:00',
  });
  assert.deepEqual(res.entries[1], {
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '13:00',
    closes: '17:00',
  });
});

test('[Phase 2 Hours #3] parses 12-hour AM/PM and full/short day names', () => {
  const res = parseOpeningHours('Mon-Fri 8:00 AM - 5:30 PM; Saturday 9am-1pm');
  assert.equal(res.unparsedEntries.length, 0);
  assert.deepEqual(res.entries, [
    {
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '08:00',
      closes: '17:30',
    },
    {
      days: ['Saturday'],
      opens: '09:00',
      closes: '13:00',
    },
  ]);
});

test('[Phase 2 Hours #4] normalizes 24:00 close time to 23:59 with a warning', () => {
  const res = parseOpeningHours('Mo-Fr 00:00-24:00');
  assert.equal(res.entries.length, 1);
  assert.equal(res.entries[0].closes, '23:59');
  assert.ok(res.warnings.some((w) => w.includes('24:00')));
});

test('[Phase 2 Hours #5] reports unparseable clauses explicitly without silent drop', () => {
  const res = parseOpeningHours('Mo-Fr 08:00-17:00; By appointment only');
  assert.equal(res.entries.length, 1);
  assert.deepEqual(res.unparsedEntries, ['By appointment only']);
});

test('[Phase 2 Hours #6] sanitizeStructuredOpeningHours flags invalid HH:MM entries as errors', () => {
  const res = sanitizeStructuredOpeningHours([
    { days: ['Monday'], opens: '08:00', closes: '17:00' },
    { days: ['Tuesday'], opens: '25:00', closes: '17:00' },
  ]);
  assert.equal(res.valid.length, 1);
  assert.equal(res.errors.length, 1);
});

test('[Phase 2 Exporter #1] exports valid split systemConfig, siteData, and manifest with exact key order', () => {
  const state = makeValidLiveState();
  const result = exportMotherTemplateBundle(state, {
    canonicalUrl: 'https://austinflowplumbing.com',
  });

  assert.equal(result.ok, true, `Unexpected errors: ${result.errors.join('; ')}`);
  assert.equal(result.errors.length, 0);

  assert.deepEqual(Object.keys(result.systemConfig), [
    'schemaVersion',
    'mode',
    'locationModel',
    'jurisdiction',
    'pageArchitecture',
    'pages',
    'teamLayout',
    'business',
    'location',
    'theme',
    'sections',
    'addOns',
    'services',
    'customSections',
    'reviews',
    'form',
    'seo',
    'legal',
  ]);

  assert.deepEqual(Object.keys(result.siteData), [
    'business',
    'pageText',
    'gallery',
    'team',
    'faq',
    'seasonalCampaigns',
  ]);

  const sysBiz = result.systemConfig.business as Record<string, unknown>;
  const contentBiz = result.siteData.business as Record<string, unknown>;
  assert.deepEqual(Object.keys(sysBiz), [
    'name',
    'industryNiche',
    'languageLocale',
    'schemaType',
    'timezone',
    'trustSignals',
  ]);
  assert.deepEqual(Object.keys(contentBiz), [
    'tagline',
    'heroHeadline',
    'heroSubheadline',
    'phoneDisplay',
    'phoneE164',
    'email',
    'emergencyAvailability',
    'openingHours',
    'serviceAreas',
  ]);

  const overlap = Object.keys(sysBiz).filter((k) => k in contentBiz);
  assert.deepEqual(overlap, []);

  assert.equal(result.manifest.schemaVersion, '1.0');
  assert.equal(result.manifest.generatorVersion, APP_VERSION);
  assert.equal(result.manifest.motherTemplateVersion, MOTHER_TEMPLATE_VERSION);
  assert.deepEqual(result.manifest.files, [
    'src/config/systemConfig.json',
    'src/config/siteData.json',
  ]);
});

test('[Phase 2 Exporter #2] NEVER leaks formAccessKey into systemConfigJson, siteDataJson, or manifestJson', () => {
  const state = makeValidLiveState();
  const result = exportMotherTemplateBundle(state, {
    canonicalUrl: 'https://austinflowplumbing.com',
  });

  assert.equal(result.systemConfigJson.includes('w3f_super_secret_key_987654321'), false);
  assert.equal(result.siteDataJson.includes('w3f_super_secret_key_987654321'), false);
  assert.equal(result.manifestJson.includes('w3f_super_secret_key_987654321'), false);
  assert.equal(result.deploymentEnvGuidance.envVarName, 'VITE_WEB3FORMS_ACCESS_KEY');
  assert.equal(result.deploymentEnvGuidance.actionRequired, true);
});

test('[Phase 2 Exporter #3] blocks live export when timezone is empty, warns and falls back in demo mode', () => {
  const liveState = { ...makeValidLiveState(), timezone: '' };
  const liveRes = exportMotherTemplateBundle(liveState, {
    canonicalUrl: 'https://austinflowplumbing.com',
  });
  assert.equal(liveRes.ok, false);
  assert.ok(liveRes.errors.some((e) => e.toLowerCase().includes('timezone')));

  const demoState = createNewProjectState('home-trade', 'plumbing');
  const demoRes = exportMotherTemplateBundle(demoState);
  assert.equal(demoRes.ok, true);
  assert.equal((demoRes.systemConfig.business as Record<string, unknown>).timezone, 'America/Chicago');
  assert.ok(demoRes.warnings.some((w) => w.toLowerCase().includes('timezone')));
});

test('[Phase 2 Exporter #4] blocks export explicitly when openingHours contains unparseable text', () => {
  const state: SpecFormState = {
    ...makeValidLiveState(),
    openingHours: 'Mo-Fr 08:00-17:00; By appointment only',
  };
  const res = exportMotherTemplateBundle(state, {
    canonicalUrl: 'https://austinflowplumbing.com',
  });
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => e.includes('By appointment only')));
});

test('[Phase 2 Exporter #5] allows live multi-page while still blocking placeholder canonical/email in live mode', () => {
  const state: SpecFormState = {
    ...makeValidLiveState(),
    pageArchitecture: 'multi-page',
    email: 'info@austinflow.example',
  };
  const res = exportMotherTemplateBundle(state, {
    canonicalUrl: 'https://example.com/services',
  });
  assert.equal(res.ok, false);
  assert.ok(!res.errors.some((e) => e.includes('multi-page')));
  assert.ok(res.errors.some((e) => e.includes('email')));
  assert.ok(res.errors.some((e) => e.includes('canonicalUrl')));
});

test('[Phase 2 Exporter #6] enforces SAB and unconfirmed-address privacy stripping', () => {
  const sabState: SpecFormState = {
    ...makeValidLiveState(),
    locationModel: 'sab',
    publicAddressConfirmed: true,
    streetAddress: '456 Private Home Dr',
    postalCode: '78701',
    geoCoordinates: '30.2672, -97.7431',
    googleMapsEmbedUrl: 'https://www.google.com/maps/embed?pb=secret',
  };
  const sabRes = exportMotherTemplateBundle(sabState, {
    canonicalUrl: 'https://austinflowplumbing.com',
  });
  const loc = sabRes.systemConfig.location as Record<string, unknown>;
  assert.equal(loc.publicAddressConfirmed, false);
  assert.equal(loc.streetAddress, '');
  assert.equal(loc.postalCode, '');
  assert.equal(loc.geoCoordinates, '');
  assert.equal(loc.googleMapsEmbedUrl, '');
  assert.equal(loc.addressLocality, 'Austin');
  assert.ok(sabRes.warnings.some((w) => w.includes('SAB')));
});

test('[Phase 2 Exporter #7] warns on neo-brutalist theme fallback and unsupported conversion add-ons', () => {
  const state: SpecFormState = {
    ...makeValidLiveState(),
    visualDesignStyle: 'neo-brutalist',
    conversionAddOns: {
      liveSliderCostEstimator: true,
      beforeAfterSlider: true,
      usVsCompetitorsTable: false,
      localPaymentTrustStrip: false,
      licensedExpertEeatHeader: false,
      adCampaignZeroNavHeader: true,
    },
  };
  const res = exportMotherTemplateBundle(state, {
    canonicalUrl: 'https://austinflowplumbing.com',
  });
  assert.equal(
    (res.systemConfig.theme as Record<string, unknown>).visualDesignStyle,
    'industrial-trust',
  );
  assert.equal(
    (res.systemConfig.addOns as Record<string, unknown>).adCampaignZeroNavHeader,
    true,
  );
  assert.ok(res.warnings.some((w) => w.includes('neo-brutalist')));
  assert.ok(res.warnings.some((w) => w.includes('liveSliderCostEstimator')));
  assert.ok(res.warnings.some((w) => w.includes('beforeAfterSlider')));
});

test('[Phase 2 Exporter #8] never infers team publicConsent and warns on unconsented members', () => {
  const state: SpecFormState = {
    ...makeValidLiveState(),
    teamMembers: [
      {
        name: 'Marcus Delgado',
        role: 'Master Plumber',
        bio: '18 years serving Austin.',
        publicConsent: false,
      },
      {
        name: 'Hannah Lindqvist',
        role: 'Lead Technician',
        bio: 'Tankless water heater specialist.',
        publicConsent: true,
      },
    ],
  };
  const res = exportMotherTemplateBundle(state, {
    canonicalUrl: 'https://austinflowplumbing.com',
  });
  const team = res.siteData.team as Array<Record<string, unknown>>;
  assert.equal(team.length, 2);
  assert.equal(team[0].publicConsent, false);
  assert.equal(team[1].publicConsent, true);
  assert.ok(res.warnings.some((w) => w.includes('publicConsent=false')));
});