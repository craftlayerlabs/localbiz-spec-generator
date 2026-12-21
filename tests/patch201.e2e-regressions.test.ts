import assert from 'node:assert/strict';
import test from 'node:test';
import { INITIAL_FORM_STATE } from '../src/data/presets';
import { exportMotherTemplateBundle } from '../src/utils/motherTemplateExporter';
import { buildZipArchive, crc32 } from '../src/utils/zipBuilder';
import { APP_VERSION } from '../src/version';

function buildCleanLiveState() {
  const base = INITIAL_FORM_STATE;
  return {
    ...base,
    projectMode: 'live' as const,
    pageArchitecture: 'single-page' as const,
    locationModel: 'sab' as const,
    businessName: 'Starnes Plumbing',
    industryNiche: 'Residential Plumbing',
    addressLocality: 'McKinney',
    addressRegion: 'TX',
    addressCountry: 'US',
    timezone: 'America/Chicago',
    phone: '(972) 548-2479',
    email: 'office@starnesplumbing.com',
    openingHours: 'Mo-Fr 09:00-17:00',
    emergencyAvailability: 'Fast weekday dispatch available',
    tagline: 'Trusted residential plumbing in McKinney.',
    heroHeadline: 'Reliable Plumbing Across McKinney',
    heroSubheadline: 'Prompt leak detection, water heater service, and drain repair.',
  };
}

test('v2.0.1: LIVE mode blocks unverified draft markers like (verify with client) and TBD', () => {
  const withVerify = {
    ...buildCleanLiveState(),
    emergencyAvailability: '24/7 Emergency Dispatch (verify with client)',
  };
  const res1 = exportMotherTemplateBundle(withVerify, {
    canonicalUrl: 'https://starnes-plumbing.com',
  });
  assert.equal(res1.ok, false);
  assert.ok(
    res1.errors.some((e) => e.includes('business.emergencyAvailability') && e.includes('verify with client')),
  );

  const withTbd = {
    ...buildCleanLiveState(),
    heroHeadline: 'Reliable Plumbing — TBD',
  };
  const res2 = exportMotherTemplateBundle(withTbd, {
    canonicalUrl: 'https://starnes-plumbing.com',
  });
  assert.equal(res2.ok, false);
  assert.ok(res2.errors.some((e) => e.includes('business.heroHeadline') && e.includes('TBD')));
});

test('v2.0.1: DEMO mode allows (verify with client) without blocking', () => {
  const demoState = {
    ...buildCleanLiveState(),
    projectMode: 'demo' as const,
    emergencyAvailability: '24/7 Emergency Dispatch (verify with client)',
  };
  const res = exportMotherTemplateBundle(demoState);
  assert.equal(res.ok, true);
  assert.equal(res.errors.length, 0);
});

test('v2.0.1: DEMO canonicalUrl normalizes bare hostnames and falls back on invalid URLs', () => {
  const demoState = {
    ...buildCleanLiveState(),
    projectMode: 'demo' as const,
  };

  const bareRes = exportMotherTemplateBundle(demoState, {
    canonicalUrl: 'starnes-plumbing.pages.com',
  });
  assert.equal(bareRes.ok, true);
  assert.equal((bareRes.systemConfig.seo as { canonicalUrl: string }).canonicalUrl, 'https://starnes-plumbing.pages.com');
  assert.ok(bareRes.warnings.some((w) => w.includes('normalized to "https://starnes-plumbing.pages.com"')));

  const badRes = exportMotherTemplateBundle(demoState, {
    canonicalUrl: 'not a valid url',
  });
  assert.equal(badRes.ok, true);
  assert.equal((badRes.systemConfig.seo as { canonicalUrl: string }).canonicalUrl, 'https://starnes-plumbing.example');
  assert.ok(badRes.warnings.some((w) => w.includes('fell back to "https://starnes-plumbing.example"')));
});

test('v2.0.1: zipBuilder creates valid PKZIP archive with CRC-32 and all 3 JSONs', () => {
  const check = crc32(new TextEncoder().encode('123456789'));
  assert.equal(check, 0xcbf43926);

  const res = exportMotherTemplateBundle(buildCleanLiveState(), {
    canonicalUrl: 'https://starnes-plumbing.com',
  });
  assert.equal(res.ok, true);
  assert.equal(res.manifest.generatorVersion, APP_VERSION);

  const zip = buildZipArchive([
    { name: 'systemConfig.json', content: res.systemConfigJson },
    { name: 'siteData.json', content: res.siteDataJson },
    { name: 'craftlayer.manifest.json', content: res.manifestJson },
  ]);

  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  // Local file header signature at byte 0
  assert.equal(view.getUint32(0, true), 0x04034b50);
  // EOCD signature at end - 22
  assert.equal(view.getUint32(zip.length - 22, true), 0x06054b50);
  // Total entries in EOCD = 3
  assert.equal(view.getUint16(zip.length - 12, true), 3);

  const decoded = new TextDecoder().decode(zip);
  assert.ok(decoded.includes('systemConfig.json'));
  assert.ok(decoded.includes('siteData.json'));
  assert.ok(decoded.includes('craftlayer.manifest.json'));
  assert.ok(decoded.includes(` "generatorVersion": "${APP_VERSION}" `.trim()));
});
