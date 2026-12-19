import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_FORM_STATE } from '../src/data/presets';
import { exportMotherTemplateBundle } from '../src/utils/motherTemplateExporter';
import type { SpecFormState } from '../src/types/spec';

function makeLiveState(overrides: Partial<SpecFormState> = {}): SpecFormState {
  return {
    ...INITIAL_FORM_STATE,
    projectMode: 'live',
    businessName: 'Apex Plumbing',
    addressLocality: 'Chicago',
    addressCountry: 'US',
    timezone: 'America/Chicago',
    phone: '(972) 548-2479',
    email: 'info@apexplumbing.com',
    tagline: 'Licensed Chicago plumbers with upfront pricing.',
    heroHeadline: 'Fast Plumbing Repair in Chicago',
    heroSubheadline: 'Same-day leak repair and water heater service across Chicago.',
    emergencyAvailability: '24/7 Emergency Dispatch',
    ...overrides,
  };
}

test('[Phase 4 SEO #1] interpolates [City] and [Business Name] in live SEO export without leaking brackets', () => {
  const result = exportMotherTemplateBundle(makeLiveState(), {
    canonicalUrl: 'https://apexplumbing.com',
  });
  assert.equal(result.ok, true, `Expected valid live export, got errors: ${result.errors.join('; ')}`);
  const seo = (result.systemConfig as { seo: { defaultTitle: string; defaultDescription: string } }).seo;
  assert.equal(seo.defaultTitle.includes('[City]'), false);
  assert.equal(seo.defaultTitle.includes('[Business Name]'), false);
  assert.equal(seo.defaultTitle.includes('Chicago'), true);
  assert.equal(seo.defaultTitle.includes('Apex Plumbing'), true);
  assert.equal(seo.defaultDescription.includes('[City]'), false);
  assert.equal(seo.defaultDescription.includes('[Business Name]'), false);
});

test('[Phase 4 SEO #2] falls back cleanly with warning when unresolved SEO bracket placeholders remain', () => {
  const result = exportMotherTemplateBundle(
    makeLiveState({ addressLocality: '' }),
    { canonicalUrl: 'https://apexplumbing.com' }
  );
  assert.equal(result.ok, true, `Expected valid live export, got errors: ${result.errors.join('; ')}`);
  const seo = (result.systemConfig as { seo: { defaultTitle: string; defaultDescription: string } }).seo;
  assert.equal(/\[[^\]]+\]/.test(seo.defaultTitle), false);
  assert.equal(/\[[^\]]+\]/.test(seo.defaultDescription), false);
  assert.equal(
    result.warnings.some((w) => w.includes('unresolved template placeholders')),
    true
  );
});