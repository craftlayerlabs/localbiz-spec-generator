import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MOTHER_TEMPLATE_SCHEMA_TYPES,
  PAGE_IDS,
  TEMPLATE_THEME_IDS,
  createDefaultPagesItems,
} from '../src/data/motherTemplate';
import { INDUSTRY_PRESETS, INITIAL_FORM_STATE } from '../src/data/presets';
import { VISUAL_DESIGN_STYLES, getTemplateThemeId } from '../src/data/visualThemes';
import type { SpecFormState, TeamMemberItem } from '../src/types/spec';
import {
  applyIndustryPreset,
  createNewProjectState,
  ensureTemplateFields,
  hasUnsavedClientData,
  parseServiceAreasText,
} from '../src/utils/projectState';

const EXPECTED_ACTIVE = [
  'auto-repair',
  'carpentry-woodwork',
  'cleaning',
  'electrical',
  'hvac',
  'pest-control',
  'plumbing',
];

const EXPECTED_COMING_SOON = [
  'artisan-bakery',
  'auto-detailing',
  'barbershop',
  'boutique-gym',
  'cpa-accounting',
  'custom-tailoring',
  'dental',
  'law-firm',
  'medspa',
  'mobile-laptop-repair',
  'physical-therapy',
  'real-estate',
  'restaurant',
  'tattoo-studio',
];

const ids = (list: { id: string }[]) => list.map((item) => item.id).sort();

test('presets: exact active / coming-soon split and nothing removed', () => {
  assert.equal(INDUSTRY_PRESETS.length, EXPECTED_ACTIVE.length + EXPECTED_COMING_SOON.length);
  const active = INDUSTRY_PRESETS.filter((p) => p.motherTemplateStatus === 'active');
  const soon = INDUSTRY_PRESETS.filter((p) => p.motherTemplateStatus === 'coming-soon');
  assert.deepEqual(ids(active), EXPECTED_ACTIVE);
  assert.deepEqual(ids(soon), EXPECTED_COMING_SOON);
  for (const preset of INDUSTRY_PRESETS) {
    assert.ok(['active', 'coming-soon'].includes(preset.motherTemplateStatus), preset.id);
  }
});

test('presets: every active preset maps to a valid Mother Template schema type', () => {
  const expected: Record<string, string> = {
    plumbing: 'Plumber',
    hvac: 'HVACBusiness',
    electrical: 'Electrician',
    'carpentry-woodwork': 'LocalBusiness',
    cleaning: 'LocalBusiness',
    'pest-control': 'LocalBusiness',
    'auto-repair': 'AutoRepair',
  };
  for (const preset of INDUSTRY_PRESETS.filter((p) => p.motherTemplateStatus === 'active')) {
    assert.ok(preset.motherTemplateSchemaType, `${preset.id} needs a schema type`);
    assert.ok(MOTHER_TEMPLATE_SCHEMA_TYPES.includes(preset.motherTemplateSchemaType!), preset.id);
    assert.equal(preset.motherTemplateSchemaType, expected[preset.id], preset.id);
  }
  // coming-soon presets may carry a mapping when the template has an exact type, but it must still be valid.
  for (const preset of INDUSTRY_PRESETS.filter((p) => p.motherTemplateStatus === 'coming-soon')) {
    if (preset.motherTemplateSchemaType) {
      assert.ok(MOTHER_TEMPLATE_SCHEMA_TYPES.includes(preset.motherTemplateSchemaType), preset.id);
    }
  }
});

test('presets: the initial preset of the app is active', () => {
  const initial = INDUSTRY_PRESETS.find((p) => p.id === INITIAL_FORM_STATE.businessTypeId);
  assert.ok(initial);
  assert.equal(initial!.motherTemplateStatus, 'active');
  assert.equal(createNewProjectState().businessTypeId, INITIAL_FORM_STATE.businessTypeId);
});

test('template constants mirror Mother Template v1.3.0', () => {
  assert.equal(MOTHER_TEMPLATE_SCHEMA_TYPES.length, 8);
  assert.ok(MOTHER_TEMPLATE_SCHEMA_TYPES.includes('Dentist'));
  assert.ok(MOTHER_TEMPLATE_SCHEMA_TYPES.includes('MedicalClinic'));
  assert.deepEqual([...TEMPLATE_THEME_IDS], ['industrial-trust', 'clean-clinical', 'warm-local', 'modern-minimal', 'signature-atelier']);
  assert.deepEqual([...PAGE_IDS], ['home', 'services', 'about', 'team', 'reviews', 'gallery', 'faq', 'service-areas', 'contact']);
});

test('registry: the 9-page registry shape, defaults and independence between states', () => {
  const registry = createDefaultPagesItems();
  assert.equal(registry.length, 9);
  assert.deepEqual(registry.map((i) => i.id), [...PAGE_IDS]);
  for (const item of registry) assert.equal(item.inNav, true);
  assert.deepEqual(registry.find((i) => i.id === 'team'), { id: 'team', inNav: true, inNavSinglePage: false });
  assert.equal(registry.filter((i) => i.inNavSinglePage !== undefined).length, 1);

  const a = createNewProjectState();
  const b = createNewProjectState();
  a.pagesItems[0]!.inNav = false;
  assert.equal(b.pagesItems[0]!.inNav, true, 'states must not share registry objects');
  assert.deepEqual(INITIAL_FORM_STATE.pagesItems, registry);
});

test('themes: explicit mapping to the 5 Mother Template theme packs', () => {
  const byId = Object.fromEntries(VISUAL_DESIGN_STYLES.map((s) => [s.id, s]));
  assert.equal(byId['standard-local']!.templateThemeId, 'industrial-trust');
  assert.equal(byId['modern-saas']!.templateThemeId, 'modern-minimal');
  assert.equal(byId['boutique-wellness']!.templateThemeId, 'warm-local');
  assert.equal(byId['heritage-editorial']!.templateThemeId, 'signature-atelier');
  assert.equal(byId['neo-brutalist']!.templateThemeId, null);
  assert.equal(byId['neo-brutalist']!.status, 'coming-soon');
  for (const style of VISUAL_DESIGN_STYLES.filter((s) => s.id !== 'neo-brutalist')) {
    assert.equal(style.status, 'active', style.id);
    assert.ok(TEMPLATE_THEME_IDS.includes(style.templateThemeId!), style.id);
  }
  // clean-clinical is reserved for the health presets (still coming-soon): no generator style maps to it yet.
  assert.ok(!VISUAL_DESIGN_STYLES.some((s) => s.templateThemeId === 'clean-clinical'));
  assert.deepEqual(getTemplateThemeId('standard-local'), { themeId: 'industrial-trust', exact: true });
  assert.deepEqual(getTemplateThemeId('neo-brutalist'), { themeId: 'industrial-trust', exact: false });
});

test('defaults: consent false, timezone empty, structured lists empty', () => {
  for (const state of [INITIAL_FORM_STATE, createNewProjectState()]) {
    assert.equal(state.timezone, '');
    assert.equal(state.teamLayout, 'grid');
    assert.deepEqual(state.pageText, {});
    for (const key of ['serviceAreasStructured', 'openingHoursStructured', 'galleryItems', 'teamMembers', 'faqItems', 'seasonalCampaigns'] as const) {
      assert.deepEqual(state[key], [], key);
    }
    assert.equal(state.brandLogo, undefined);
    assert.equal(state.ogImage, undefined);
  }
});

test('hasUnsavedClientData: no false positive on any untouched preset', () => {
  for (const preset of INDUSTRY_PRESETS) {
    const fresh = createNewProjectState(preset.categoryId, preset.id);
    assert.equal(hasUnsavedClientData(fresh), false, `fresh ${preset.id}`);
    const switched = applyIndustryPreset(createNewProjectState(), preset).nextState;
    assert.equal(hasUnsavedClientData(switched), false, `switched ${preset.id}`);
  }
  assert.equal(hasUnsavedClientData(INITIAL_FORM_STATE), false);
});

test('hasUnsavedClientData: detects every new field', () => {
  const member: TeamMemberItem = { name: 'A', role: 'B', bio: 'C', publicConsent: false };
  const changes: Array<[string, (s: SpecFormState) => SpecFormState]> = [
    ['timezone', (s) => ({ ...s, timezone: 'America/Denver' })],
    ['tagline', (s) => ({ ...s, tagline: 'Fast and fair' })],
    ['heroHeadline', (s) => ({ ...s, heroHeadline: 'Hi' })],
    ['heroSubheadline', (s) => ({ ...s, heroSubheadline: 'There' })],
    ['ogImage', (s) => ({ ...s, ogImage: '/brand/og.jpg' })],
    ['brandLogo', (s) => ({ ...s, brandLogo: { src: '/brand/logo.png', alt: 'Logo', width: 200, height: 80 } })],
    ['teamMembers', (s) => ({ ...s, teamMembers: [member] })],
    ['serviceAreasStructured', (s) => ({ ...s, serviceAreasStructured: [{ name: 'Austin' }] })],
    ['teamLayout', (s) => ({ ...s, teamLayout: 'family-tree' })],
    ['pageText', (s) => ({ ...s, pageText: { services: { label: 'Our Work' } } })],
    ['pagesItems', (s) => ({ ...s, pagesItems: s.pagesItems.map((i) => (i.id === 'reviews' ? { ...i, inNav: false } : i)) })],
    ['openingHoursStructured', (s) => ({ ...s, openingHoursStructured: [{ days: ['Monday'], opens: '08:00', closes: '17:00' }] })],
    ['galleryItems', (s) => ({ ...s, galleryItems: [{ title: 'Job', photos: ['/images/uploads/a.jpg'] }] })],
    ['faqItems', (s) => ({ ...s, faqItems: [{ question: 'Q?', answer: 'A.' }] })],
    ['seasonalCampaigns', (s) => ({ ...s, seasonalCampaigns: [{ name: 'Winter', enabled: true, startDate: '12-01', endDate: '01-15', bannerText: 'Hi' }] })],
  ];
  for (const preset of INDUSTRY_PRESETS) {
    for (const [label, change] of changes) {
      const state = change(createNewProjectState(preset.categoryId, preset.id));
      assert.equal(hasUnsavedClientData(state), true, `${preset.id}: ${label}`);
    }
  }
});

test('ensureTemplateFields: an old saved project gets safe defaults and keeps every legacy value', () => {
  const old = { ...createNewProjectState('home-trade', 'plumbing') } as Record<string, unknown>;
  for (const key of ['timezone', 'tagline', 'heroHeadline', 'heroSubheadline', 'teamLayout', 'pagesItems', 'pageText', 'serviceAreasStructured', 'openingHoursStructured', 'galleryItems', 'teamMembers', 'faqItems', 'seasonalCampaigns']) {
    delete old[key];
  }
  old.serviceAreas = 'Austin, TX, Round Rock, TX; Cedar Park\nAustin, tx';
  old.openingHours = 'Mo-Fr 07:00-19:00';
  const migrated = ensureTemplateFields(old as unknown as SpecFormState);
  assert.equal(migrated.timezone, '');
  assert.equal(migrated.teamLayout, 'grid');
  assert.equal(migrated.pagesItems.length, 9);
  assert.deepEqual(migrated.serviceAreasStructured.map((a) => a.name), ['Austin, TX', 'Round Rock, TX', 'Cedar Park']);
  assert.equal(migrated.serviceAreas, old.serviceAreas, 'legacy text is kept');
  assert.equal(migrated.openingHours, 'Mo-Fr 07:00-19:00', 'legacy hours kept until the Phase 2 parser');
  assert.deepEqual(migrated.openingHoursStructured, []);
});

test('ensureTemplateFields: never overwrites structured data, never infers consent, repairs a broken registry, is idempotent', () => {
  const base = createNewProjectState();
  const withData = {
    ...base,
    serviceAreas: 'Legacy City',
    serviceAreasStructured: [{ name: 'Structured City', imageSrc: '/images/uploads/a.jpg', imageCredit: 'Us' }],
    teamMembers: [
      { name: 'Yes', role: 'r', bio: 'b', publicConsent: true },
      { name: 'Text', role: 'r', bio: 'b', publicConsent: 'true' },
      { name: 'Missing', role: 'r', bio: 'b' },
    ] as unknown as TeamMemberItem[],
    pagesItems: [{ id: 'bogus', inNav: true }] as unknown as SpecFormState['pagesItems'],
    teamLayout: 'tree' as unknown as SpecFormState['teamLayout'],
  };
  const fixed = ensureTemplateFields(withData);
  assert.deepEqual(fixed.serviceAreasStructured.map((a) => a.name), ['Structured City']);
  assert.deepEqual(fixed.teamMembers.map((m) => m.publicConsent), [true, false, false]);
  assert.equal(fixed.pagesItems.length, 9);
  assert.equal(fixed.teamLayout, 'grid');
  assert.deepEqual(ensureTemplateFields(fixed), fixed);
});

test('parseServiceAreasText: separators, region codes, duplicates and caps', () => {
  assert.deepEqual(parseServiceAreasText('Austin, Round Rock\nCedar Park; Leander').map((a) => a.name), ['Austin', 'Round Rock', 'Cedar Park', 'Leander']);
  assert.deepEqual(parseServiceAreasText('Austin, TX, Dallas, TX').map((a) => a.name), ['Austin, TX', 'Dallas, TX']);
  assert.deepEqual(parseServiceAreasText(' austin ,AUSTIN,  ').map((a) => a.name), ['austin']);
  assert.equal(parseServiceAreasText(Array.from({ length: 40 }, (_, i) => `City ${i}`).join(',')).length, 30);
  assert.equal(parseServiceAreasText('x'.repeat(80))[0]!.name.length, 60);
  assert.deepEqual(parseServiceAreasText(''), []);
});
