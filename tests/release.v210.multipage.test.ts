import test from 'node:test';
import assert from 'node:assert/strict';
import { MOTHER_TEMPLATE_VERSION } from '../src/data/motherTemplate';
import { INITIAL_FORM_STATE } from '../src/data/presets';
import { exportMotherTemplateBundle } from '../src/utils/motherTemplateExporter';
import type { SpecFormState } from '../src/types/spec';

function makeValidLiveMultiPageState(): SpecFormState {
  return {
    ...INITIAL_FORM_STATE,
    projectMode: 'live',
    locationModel: 'sab',
    pageArchitecture: 'multi-page',
    businessName: 'Summit Flow Plumbing',
    industryNiche: 'Residential & Emergency Plumbing',
    addressLocality: 'Austin',
    addressRegion: 'TX',
    addressCountry: 'US',
    timezone: 'America/Chicago',
    phone: '(512) 555-0194',
    email: 'dispatch@summitflowplumbing.com',
    openingHours: 'Mo-Fr 08:00-18:00, Sa 09:00-14:00',
    emergencyAvailability: '24/7 Emergency Dispatch',
    serviceAreas: 'Austin, Round Rock, Cedar Park',
    tagline: 'Licensed Austin plumbers with upfront flat-rate pricing.',
    heroHeadline: 'Fast, Licensed Plumbing Repair Across Greater Austin',
    heroSubheadline: 'Same-day leak detection, water heaters, and drain clearing.',
  };
}

test('[v2.1.0 #1] MOTHER_TEMPLATE_VERSION targets 1.4.0', () => {
  assert.equal(MOTHER_TEMPLATE_VERSION, '1.4.0');
});

test('[v2.1.0 #2] allows LIVE + Multi-Page export with valid client data', () => {
  const res = exportMotherTemplateBundle(makeValidLiveMultiPageState(), {
    canonicalUrl: 'https://summitflowplumbing.com',
  });
  assert.equal(res.ok, true, `Expected ok=true, got errors: ${res.errors.join('; ')}`);
  assert.equal(res.errors.length, 0);
  assert.equal(res.templateVersion, '1.4.0');
  assert.equal(res.manifest.motherTemplateVersion, '1.4.0');
  assert.equal(res.manifest.pageArchitecture, 'multi-page');
  assert.equal(res.systemConfig.mode, 'live');
  assert.equal(res.systemConfig.pageArchitecture, 'multi-page');
});

test('[v2.1.0 #3] LIVE + Multi-Page still enforces canonicalUrl, real email, and timezone gates', () => {
  const res = exportMotherTemplateBundle(
    { ...makeValidLiveMultiPageState(), timezone: '', email: 'info@example.com' },
    { canonicalUrl: 'https://summit.example' },
  );
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => e.toLowerCase().includes('timezone')));
  assert.ok(res.errors.some((e) => e.toLowerCase().includes('email')));
  assert.ok(res.errors.some((e) => e.toLowerCase().includes('canonicalurl')));
  assert.ok(!res.errors.some((e) => e.includes('multi-page')));
});
