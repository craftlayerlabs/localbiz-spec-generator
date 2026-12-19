// Independent QA regression tests for Phase 2. Each test encodes the DESIRED behaviour; the ones tagged [BLOCKER]
// fail on commit a628459 and must pass before the UI phase / v2.0.0. Minor ones document recommended behaviour.
import assert from 'node:assert/strict';
import test from 'node:test';
import { INDUSTRY_PRESETS } from '../src/data/presets';
import { exportMotherTemplateBundle } from '../src/utils/motherTemplateExporter';
import { createNewProjectState } from '../src/utils/projectState';
import type { SpecFormState } from '../src/types/spec';

const LIVE = { canonicalUrl: 'https://apexplumbing.com' };
const BUNDLED_FONTS = ['Plus Jakarta Sans', 'Public Sans', 'JetBrains Mono', 'Cormorant Garamond'];
const SYSTEM_FONTS = ['Georgia', 'system-ui', 'serif', 'sans-serif', 'monospace'];

function live(over: Partial<SpecFormState> = {}, presetId = 'plumbing', categoryId: any = 'home-trade'): SpecFormState {
  return {
    ...createNewProjectState(categoryId, presetId),
    projectMode: 'live',
    businessName: 'Apex Plumbing',
    phone: '(512) 555-0194',
    email: 'info@apexplumbing.com',
    addressLocality: 'Austin',
    addressRegion: 'TX',
    addressCountry: 'US',
    timezone: 'America/Chicago',
    tagline: 'Fast, fair plumbing',
    heroHeadline: 'Austin plumbers you can trust',
    heroSubheadline: 'Licensed, insured, on time.',
    pageArchitecture: 'single-page',
    ...over,
  } as SpecFormState;
}

const hoursOf = (result: ReturnType<typeof exportMotherTemplateBundle>) =>
  ((result.siteData as any).business.openingHours ?? []) as Array<{ days: string[]; opens: string; closes: string }>;

test('[BLOCKER] a "closed" clause must never leave that day open in the exported hours', () => {
  const result = exportMotherTemplateBundle(live({ openingHours: 'Mon-Sun 9am-5pm, Sat closed' }), LIVE);
  const saturdayOpen = hoursOf(result).some((entry) => entry.days.includes('Saturday'));
  assert.ok(!saturdayOpen || result.ok === false, 'Saturday is exported as open although the text says it is closed');
});

test('[BLOCKER] the same day must not appear in two exported hour entries (conflicting hours)', () => {
  const result = exportMotherTemplateBundle(live({ openingHours: 'Mon-Fri 9am-5pm, Wed 10am-4pm' }), LIVE);
  const counts = new Map<string, number>();
  for (const entry of hoursOf(result)) for (const day of entry.days) counts.set(day, (counts.get(day) ?? 0) + 1);
  const duplicated = [...counts].filter(([, n]) => n > 1).map(([day]) => day);
  assert.ok(duplicated.length === 0 || result.ok === false, `days exported twice: ${duplicated.join(', ')}`);
});

test('[BLOCKER] exported theme fonts are bundled in the template (or the exporter warns / substitutes)', () => {
  const normalize = (font: string) => font.replace(/ Variable$/, '').replace(/^"|"$/g, '').split(',')[0]!.trim();
  const offenders: string[] = [];
  for (const preset of INDUSTRY_PRESETS.filter((p) => p.motherTemplateStatus === 'active')) {
    const state = live({}, preset.id, preset.categoryId);
    const result = exportMotherTemplateBundle(state, LIVE);
    const theme = (result.systemConfig as any).theme;
    for (const font of [theme.headingFont, theme.bodyFont] as string[]) {
      const family = normalize(font);
      const known = BUNDLED_FONTS.includes(family) || SYSTEM_FONTS.includes(family);
      const warned = result.warnings.some((w) => w.toLowerCase().includes('font') && w.includes(family));
      if (!known && !warned) offenders.push(`${preset.id}: ${family}`);
    }
  }
  assert.deepEqual(offenders, []);
});

test('[BLOCKER] live export is blocked without a valid phone number', () => {
  assert.equal(exportMotherTemplateBundle(live({ phone: '' }), LIVE).ok, false, 'empty phone');
  assert.equal(exportMotherTemplateBundle(live({ phone: '12' }), LIVE).ok, false, 'invalid phone');
});

test('[MINOR] an overnight range (closes before opens) gets an explicit warning', () => {
  const result = exportMotherTemplateBundle(live({ openingHours: 'Fri-Sat 6pm-2am' }), LIVE);
  assert.ok(result.warnings.some((w) => /midnight|overnight|next day/i.test(w)), 'no overnight warning');
});

test('[MINOR] live export with empty working hours warns', () => {
  const result = exportMotherTemplateBundle(live({ openingHours: '' }), LIVE);
  assert.ok(result.warnings.some((w) => /hours/i.test(w)), 'no warning about missing hours');
});

test('[MINOR] live export of a coming-soon preset is blocked', () => {
  const state = live({}, 'law-firm', 'professional-legal');
  assert.equal(exportMotherTemplateBundle(state, LIVE).ok, false);
});