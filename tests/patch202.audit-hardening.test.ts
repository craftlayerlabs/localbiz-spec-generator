import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { INITIAL_FORM_STATE } from '../src/data/presets';
import { exportMotherTemplateBundle } from '../src/utils/motherTemplateExporter';
import { APP_VERSION } from '../src/version';

function makeCleanLiveState() {
  return {
    ...INITIAL_FORM_STATE,
    projectMode: 'live' as const,
    pageArchitecture: 'single-page' as const,
    locationModel: 'sab' as const,
    businessName: 'Apex Plumbing',
    industryNiche: 'Residential Plumbing',
    addressLocality: 'Chicago',
    addressRegion: 'IL',
    addressCountry: 'US',
    timezone: 'America/Chicago',
    phone: '(972) 548-2479',
    email: 'office@apexplumbing.com',
    openingHours: 'Mo-Fr 09:00-17:00',
    emergencyAvailability: 'Fast weekday dispatch available',
    tagline: 'Trusted residential plumbing in Chicago.',
    heroHeadline: 'Reliable Plumbing Across Chicago',
    heroSubheadline: 'Prompt leak detection, water heater service, and drain repair.',
  };
}

test('v2.0.2: normalizes lowercase IANA timezone and uppercase canonicalUrl host', () => {
  const res = exportMotherTemplateBundle(
    {
      ...makeCleanLiveState(),
      timezone: 'america/chicago',
    },
    { canonicalUrl: 'https://ApexPlumbing.COM' },
  );
  assert.equal(res.ok, true, `Unexpected errors: ${res.errors.join('; ')}`);
  assert.equal(
    (res.systemConfig.business as { timezone: string }).timezone,
    'America/Chicago',
  );
  assert.equal(
    (res.systemConfig.seo as { canonicalUrl: string }).canonicalUrl,
    'https://apexplumbing.com',
  );
  assert.equal(res.manifest.generatorVersion, APP_VERSION);
});

test('v2.0.2: blocks LIVE storefront/hybrid when publicAddressConfirmed=true but streetAddress or postalCode is empty', () => {
  const missingBoth = exportMotherTemplateBundle(
    {
      ...makeCleanLiveState(),
      locationModel: 'storefront',
      publicAddressConfirmed: true,
      streetAddress: '',
      postalCode: '',
    },
    { canonicalUrl: 'https://apexplumbing.com' },
  );
  assert.equal(missingBoth.ok, false);
  assert.ok(
    missingBoth.errors.some(
      (e) => e.includes('streetAddress') && e.includes('postalCode'),
    ),
  );

  const validStorefront = exportMotherTemplateBundle(
    {
      ...makeCleanLiveState(),
      locationModel: 'hybrid',
      publicAddressConfirmed: true,
      streetAddress: '418 W Randolph St',
      postalCode: '60601',
    },
    { canonicalUrl: 'https://apexplumbing.com' },
  );
  assert.equal(validStorefront.ok, true, `Unexpected errors: ${validStorefront.errors.join('; ')}`);
});

test('v2.0.2: export panel disables Copy when blocked, delays revokeObjectURL, and warns about siteData.json overwrite', () => {
  const panelSource = fs.readFileSync(
    path.resolve('src/components/MotherTemplateExportPanel.tsx'),
    'utf8',
  );
  assert.ok(panelSource.includes('window.setTimeout(() => URL.revokeObjectURL(url), 1000)'));
  assert.ok(panelSource.includes('replace only <code className="font-mono">systemConfig.json</code>'));
  assert.ok(panelSource.includes('if (!result.ok) return;\n              copyText('));
});
