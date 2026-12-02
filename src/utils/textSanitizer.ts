/**
 * Text sanitization for values imported from external AI output.
 *
 * Why this exists: imported strings end up inside the generated spec.md, which is
 * then given to ANOTHER AI coding tool. Untrusted text (for example scraped from a
 * client's website) must not be able to inject Markdown structure (fake headings,
 * code fences) or hidden instructions into that spec.
 *
 * Strategy: every imported free-text value becomes a single, length-capped line of
 * plain text with no control characters, no invisible/bidi characters and no backticks.
 */

/** Maximum lengths per imported field (characters). */
export const FIELD_LIMITS = {
  businessName: 120,
  industryNiche: 120,
  emergencyAvailability: 300,
  addressLocality: 100,
  addressRegion: 100,
  addressCountry: 100,
  postalCode: 20,
  streetAddress: 200,
  headingFont: 60,
  bodyFont: 60,
  visualVibe: 500,
  competitorNotes: 1000,
  pageTitle: 120,
  metaDescription: 320,
  reviewSource: 200,
  listItem: 120,
  listItems: 50,
  collectionTitle: 100,
  collectionDescription: 400,
  collectionItems: 30,
  url: 2048,
  sourceWarnings: 10,
  sourceWarningLength: 300,
} as const;

// C0/C1 control chars, zero-width space, line/paragraph separators, bidi override/embedding/isolate
// chars, word joiner and BOM.
// Deliberately KEPT: U+200C (ZWNJ, the Persian "half-space"), U+200D (ZWJ), U+200E/U+200F (LRM/RLM),
// because legitimate Persian/Arabic/Indic text needs them.
// eslint-disable-next-line no-control-regex
const INVISIBLE_OR_CONTROL = /[\u0000-\u001F\u007F-\u009F\u200B\u2028-\u202E\u2060-\u2069\uFEFF]/g;

// Same set that sanitizeInlineText removes/replaces: line breaks, control/invisible chars, backticks.
// eslint-disable-next-line no-control-regex
const UNSAFE_CHARS = /[\r\n\t\u0000-\u001F\u007F-\u009F\u200B\u2028-\u202E\u2060-\u2069\uFEFF`]/;

/** Heuristic only: used to WARN the user, never to silently trust or reject. */
const INSTRUCTION_LIKE =
  /(ignore|disregard|forget)\s+(all\s+|any\s+)?(the\s+)?(previous|prior|above|earlier)\s+(instructions?|rules?|prompts?)|system\s+(override|prompt)|you\s+are\s+now\b|new\s+instructions?\s*:/i;

export interface SanitizeResult {
  value: string;
  truncated: boolean;
  /** True if the text differs from the trimmed input (any reason, incl. extra spaces). */
  changed: boolean;
  /** True only if line breaks, control/invisible characters or backticks were present. */
  hadUnsafeChars: boolean;
  looksLikeInstruction: boolean;
}

/**
 * Converts untrusted text to one safe plain-text line.
 * - newlines/tabs become single spaces (blocks fake Markdown headings/lists)
 * - control and invisible characters are removed
 * - backticks become apostrophes (blocks code-span / code-fence breakout)
 * - result is trimmed and capped at maxLength
 */
export function sanitizeInlineText(raw: string, maxLength: number): SanitizeResult {
  const hadUnsafeChars = UNSAFE_CHARS.test(raw);

  let value = raw
    .replace(/[\r\n\t\u0085\u2028\u2029]+/g, ' ')
    .replace(INVISIBLE_OR_CONTROL, '')
    .replace(/`/g, "'")
    .replace(/\s{2,}/g, ' ')
    .trim();

  let truncated = false;
  if (value.length > maxLength) {
    value = value.slice(0, maxLength).trimEnd();
    truncated = true;
  }

  // Check BOTH the raw and the cleaned text: invisible characters can hide a phrase
  // ("ig\u200Bnore previous instructions") from the raw check only.
  const looksLikeInstruction = INSTRUCTION_LIKE.test(raw) || INSTRUCTION_LIKE.test(value);

  return { value, truncated, changed: value !== raw.trim(), hadUnsafeChars, looksLikeInstruction };
}

/**
 * Convenience wrapper used by the importer: sanitizes, then pushes ONE combined
 * warning describing what was changed. Returns the safe string.
 */
export function sanitizeFieldWithWarnings(
  raw: string,
  fieldLabel: string,
  maxLength: number,
  warnings: string[]
): string {
  const result = sanitizeInlineText(raw, maxLength);
  // Identical messages are pushed once, so long arrays do not flood the warning list.
  const pushOnce = (msg: string) => {
    if (!warnings.includes(msg)) warnings.push(msg);
  };
  if (result.looksLikeInstruction) {
    pushOnce(
      `"${fieldLabel}" contains text that looks like instructions to an AI (e.g. "ignore previous instructions"). It was kept as plain text only — review it before using the spec.`
    );
  }
  if (result.truncated) {
    pushOnce(`"${fieldLabel}" was longer than ${maxLength} characters and was shortened.`);
  } else if (result.hadUnsafeChars) {
    pushOnce(
      `"${fieldLabel}" contained line breaks, control characters or backticks that were normalized to plain single-line text.`
    );
  }
  return result.value;
}

/**
 * Font names: letters, digits, spaces, dots, hyphens and underscores only (max 60),
 * with at least one letter or digit. Quotes/backticks are NOT allowed because they can
 * break CSS font-family strings and Markdown code spans.
 * Must be tested against the RAW value, before any sanitizing, so that a rejected
 * character (e.g. a backtick) is not silently rewritten into an accepted one.
 */
const FONT_NAME_REGEX = /^(?=.*[\p{L}\p{N}])[\p{L}\p{N} ._-]{1,60}$/u;
export function isSafeFontName(value: string): boolean {
  return FONT_NAME_REGEX.test(value);
}

/**
 * Same neutralization as sanitizeInlineText but WITHOUT a length cap and without warnings.
 * Used at the Markdown-generation layer so text typed or pasted directly into the form
 * (not only AI-imported text) can never add headings, list items or code fences to spec.md.
 */
export function neutralizeInlineText(raw: string | undefined | null): string {
  return sanitizeInlineText(raw ?? '', Number.POSITIVE_INFINITY).value;
}
