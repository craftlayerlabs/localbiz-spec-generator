import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { INITIAL_FORM_STATE } from '../src/data/presets';
import { APP_VERSION } from '../src/version';
import { buildAiFillPrompt } from '../src/utils/aiFillExchange';
import { generateSpecMarkdown } from '../src/utils/markdownGenerator';

const pkgVersion: string = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;

test('[version #1] APP_VERSION comes from package.json and is valid semver', () => {
  assert.equal(APP_VERSION, pkgVersion);
  assert.match(APP_VERSION, /^\d+\.\d+\.\d+$/);
});

test('[version #2] spec.md and the AI prompt show the package.json version (never a hardcoded one)', () => {
  assert.ok(generateSpecMarkdown(INITIAL_FORM_STATE).includes(`CraftLayer v${pkgVersion}`));
  assert.ok(buildAiFillPrompt(INITIAL_FORM_STATE).includes(`v${pkgVersion}`));
});

test('[version #3] README title matches the package.json version', () => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  assert.ok(readme.split('\n')[0].includes(`v${pkgVersion}`), 'update the README title when bumping the version');
});
