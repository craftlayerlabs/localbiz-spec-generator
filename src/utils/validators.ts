import { Jurisdiction, SpecFormState } from '../types/spec';

const PLACEHOLDER_EXACT = new Set([
  'tbd',
  'n/a',
  'na',
  'none',
  'null',
  'not specified',
  'not_public',
  '123 main street',
  '123 main st',
  '[business name]',
  '[city]',
  'your business name',
  'your city',
  'your_access_key',
  'your_key_here',
  'replace_me',
  'changeme',
  'configure_via_env_var',
  'disabled_in_demo_mode',
  '00000000-0000-0000-0000-000000000000',
]);

const PLACEHOLDER_PREFIXES = [
  'pending_',
  'your_',
  'todo',
  'placeholder',
  'example_',
  'insert_',
  'replace_',
  'test_key',
  'demo_key',
];

/**
 * Returns true if a user-supplied string is empty or a known placeholder/unverified token
 * that should never be emitted into structured data or treated as live credentials.
 */
export function isPlaceholderValue(raw: string | undefined | null): boolean {
  if (!raw) return true;
  const trimmed = raw.trim();
  if (!trimmed) return true;
  const normalized = trimmed.toLowerCase();

  if (PLACEHOLDER_EXACT.has(normalized)) return true;
  if (PLACEHOLDER_PREFIXES.some((prefix) => normalized.startsWith(prefix))) return true;
  if (/^\[.+\]$/.test(trimmed)) return true;
  if (normalized.endsWith('.example') || normalized.includes('@example.')) return true;

  return false;
}

export interface PhoneValidationResult {
  isEmpty: boolean;
  isValid: boolean;
  displayValue: string;
  e164?: string;
  warning?: string;
}

/**
 * Validates and safely normalizes phone numbers to E.164 for tel: links and Schema.org JSON-LD.
 * Preserves local display formatting (e.g. "(903) 893-3060") separately from E.164 ("+19038933060").
 * Never guesses ambiguous country codes; rejects invalid strings clearly.
 */
export function validateAndNormalizePhone(
  raw: string,
  jurisdiction: Jurisdiction = 'na',
  languageLocale = 'en-US'
): PhoneValidationResult {
  const trimmed = (raw ?? '').trim();
  if (!trimmed || isPlaceholderValue(trimmed)) {
    return { isEmpty: true, isValid: false, displayValue: '' };
  }

  // Reject alphabetic characters or disallowed symbols
  if (!/^[+\d\s\-().]+$/.test(trimmed)) {
    return {
      isEmpty: false,
      isValid: false,
      displayValue: trimmed,
      warning:
        'Phone number contains invalid characters and was omitted from tel: links and JSON-LD. Use E.164 format (e.g. +19038933060).',
    };
  }

  // Plus sign may appear only once and only at the beginning
  const plusCount = (trimmed.match(/\+/g) ?? []).length;
  if (plusCount > 1 || (plusCount === 1 && !trimmed.startsWith('+'))) {
    return {
      isEmpty: false,
      isValid: false,
      displayValue: trimmed,
      warning:
        'Phone number has a misplaced "+" sign and was omitted from tel: links and JSON-LD.',
    };
  }

  const compact = trimmed.replace(/[\s\-().]/g, '');

  // Helper to validate strict E.164 string starting with "+"
  const validateE164Candidate = (candidate: string): PhoneValidationResult => {
    // General ITU-T E.164: + followed by country code (1-9) and subscriber number, total 7-15 digits
    if (!/^\+[1-9]\d{6,14}$/.test(candidate)) {
      return {
        isEmpty: false,
        isValid: false,
        displayValue: trimmed,
        warning:
          'Phone number does not match valid E.164 length/format (+[country][number], 7–15 digits) and was omitted from tel: links and JSON-LD.',
      };
    }

    // Reject all-identical subscriber digits like +10000000000 or +11111111111
    const digitsOnly = candidate.slice(1);
    if (/^(\d)\1+$/.test(digitsOnly)) {
      return {
        isEmpty: false,
        isValid: false,
        displayValue: trimmed,
        warning:
          'Phone number appears to be a repeated-digit placeholder and was omitted from tel: links and JSON-LD.',
      };
    }

    // NANP (+1) must be exactly 11 digits with valid area code (2-9) and exchange (2-9)
    if (candidate.startsWith('+1') && !/^\+1[2-9]\d{2}[2-9]\d{6}$/.test(candidate)) {
      return {
        isEmpty: false,
        isValid: false,
        displayValue: trimmed,
        warning:
          'North American (+1) phone number must contain 10 valid digits after +1 (e.g. +19038933060) and was omitted from tel: links and JSON-LD.',
      };
    }

    return {
      isEmpty: false,
      isValid: true,
      displayValue: trimmed,
      e164: candidate,
    };
  };

  if (compact.startsWith('+')) {
    return validateE164Candidate(compact);
  }

  if (compact.startsWith('00') && compact.length >= 9) {
    return validateE164Candidate(`+${compact.slice(2)}`);
  }

  const localeLower = languageLocale.toLowerCase();
  const isNorthAmerica =
    jurisdiction === 'na' || localeLower.startsWith('en-us') || localeLower.startsWith('en-ca');
  const isUK = jurisdiction === 'uk' || localeLower.startsWith('en-gb');

  // Safe local normalization when country context is unambiguous
  if (isNorthAmerica) {
    if (/^[2-9]\d{2}[2-9]\d{6}$/.test(compact)) {
      return validateE164Candidate(`+1${compact}`);
    }
    if (/^1[2-9]\d{2}[2-9]\d{6}$/.test(compact)) {
      return validateE164Candidate(`+${compact}`);
    }
  } else if (isUK) {
    if (/^0[1-9]\d{8,9}$/.test(compact)) {
      return validateE164Candidate(`+44${compact.slice(1)}`);
    }
    if (/^44[1-9]\d{8,9}$/.test(compact)) {
      return validateE164Candidate(`+${compact}`);
    }
  }

  return {
    isEmpty: false,
    isValid: false,
    displayValue: trimmed,
    warning:
      'Phone number could not be validated as E.164 (include international prefix such as +1, +44, or +49) and was omitted from tel: links and JSON-LD.',
  };
}

export interface EmailValidationResult {
  isEmpty: boolean;
  isValid: boolean;
  normalized?: string;
  warning?: string;
}

const LOCAL_PART_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+$/;
const DOMAIN_LABEL_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/;
const TLD_REGEX = /^[a-zA-Z]{2,24}$/;

/**
 * Lightweight RFC-aligned email validator.
 * Blank emails remain optional; malformed addresses are rejected and omitted from structured outputs.
 */
export function validateEmail(raw: string): EmailValidationResult {
  const trimmed = (raw ?? '').trim();
  if (!trimmed || isPlaceholderValue(trimmed)) {
    return { isEmpty: true, isValid: false };
  }

  if (/\s/.test(trimmed)) {
    return {
      isEmpty: false,
      isValid: false,
      warning: 'Email address contains whitespace and was omitted from JSON-LD and spec output.',
    };
  }

  const atParts = trimmed.split('@');
  if (atParts.length !== 2) {
    return {
      isEmpty: false,
      isValid: false,
      warning: 'Email address is malformed and was omitted from JSON-LD and spec output.',
    };
  }

  const [localPart, domainPart] = atParts;

  if (
    !localPart ||
    localPart.length > 64 ||
    localPart.startsWith('.') ||
    localPart.endsWith('.') ||
    localPart.includes('..') ||
    !LOCAL_PART_REGEX.test(localPart)
  ) {
    return {
      isEmpty: false,
      isValid: false,
      warning: 'Email address has an invalid local part and was omitted from JSON-LD and spec output.',
    };
  }

  if (!domainPart || domainPart.length > 253 || !domainPart.includes('.') || domainPart.includes('..')) {
    return {
      isEmpty: false,
      isValid: false,
      warning: 'Email address has an invalid domain and was omitted from JSON-LD and spec output.',
    };
  }

  const labels = domainPart.split('.');
  const tld = labels[labels.length - 1];
  const labelsValid = labels.every((label) => DOMAIN_LABEL_REGEX.test(label));

  if (!labelsValid || !TLD_REGEX.test(tld)) {
    return {
      isEmpty: false,
      isValid: false,
      warning: 'Email address domain/TLD is invalid and was omitted from JSON-LD and spec output.',
    };
  }

  return {
    isEmpty: false,
    isValid: true,
    normalized: trimmed,
  };
}

export interface ReviewValidationResult {
  hasAnyRatingData: boolean;
  hasVerifiedSource: boolean;
  isRatingValueValid: boolean;
  parsedRatingValue?: number;
  isReviewCountValid: boolean;
  parsedReviewCount?: number;
  isVerified: boolean;
  warnings: string[];
}

/**
 * Validates rating/review metadata and enforces strict source + confirmation verification.
 * Without BOTH an explicit source AND reviewsVerified === true, reviews are NEVER treated as verified.
 */
export function validateReviewData(state: SpecFormState): ReviewValidationResult {
  const warnings: string[] = [];

  const sourceTrimmed = (state.reviewSource ?? '').trim();
  const hasVerifiedSource = !isPlaceholderValue(sourceTrimmed);

  const ratingRaw = (state.ratingValue ?? '').trim();
  const countRaw = (state.reviewCount ?? '').trim();
  const hasRatingInput = ratingRaw.length > 0 && !isPlaceholderValue(ratingRaw);
  const hasCountInput = countRaw.length > 0 && !isPlaceholderValue(countRaw);
  const hasLegacySummary =
    (state.reviewRatingSummary ?? '').trim().length > 0 &&
    !isPlaceholderValue(state.reviewRatingSummary);

  const hasAnyRatingData = hasRatingInput || hasCountInput || hasLegacySummary;

  let isRatingValueValid = !hasRatingInput;
  let parsedRatingValue: number | undefined;
  if (hasRatingInput) {
    const num = Number(ratingRaw);
    if (Number.isFinite(num) && num >= 1 && num <= 5) {
      isRatingValueValid = true;
      parsedRatingValue = Math.round(num * 10) / 10;
    } else {
      isRatingValueValid = false;
      warnings.push(
        'Rating value must be a numeric score between 1.0 and 5.0 (invalid value omitted from public claims).'
      );
    }
  }

  let isReviewCountValid = !hasCountInput;
  let parsedReviewCount: number | undefined;
  if (hasCountInput) {
    if (/^\d+$/.test(countRaw) && Number(countRaw) >= 1) {
      isReviewCountValid = true;
      parsedReviewCount = Number(countRaw);
    } else {
      isReviewCountValid = false;
      warnings.push(
        'Review count must be a whole positive integer without "+" or symbols (invalid value omitted from public claims).'
      );
    }
  }

  if (state.reviewsVerified && !hasVerifiedSource) {
    warnings.push(
      'Reviews/ratings cannot be marked Verified without an explicit review source name or verified profile URL.'
    );
  }

  if (state.reviewsVerified && hasVerifiedSource && !(state.reviewVerificationDate ?? '').trim()) {
    warnings.push(
      'Add a review verification date in Section 06 to record when the client rating/review source was confirmed.'
    );
  }

  const isVerified =
    state.reviewsVerified &&
    hasVerifiedSource &&
    isRatingValueValid &&
    isReviewCountValid;

  if (hasAnyRatingData && !isVerified) {
    warnings.push(
      'Review/rating figures are unverified and will be labeled "Unverified / Requires Client Confirmation" until a source and client verification are confirmed.'
    );
  }

  return {
    hasAnyRatingData,
    hasVerifiedSource,
    isRatingValueValid,
    parsedRatingValue,
    isReviewCountValid,
    parsedReviewCount,
    isVerified,
    warnings,
  };
}

export interface FormConfigValidationResult {
  isEnvReference: boolean;
  isMissingOrPlaceholder: boolean;
  isRawKeyDetected: boolean;
  envVarName: string;
  specDisplayValue: string;
  blocksLiveSubmission: boolean;
  warnings: string[];
}

const ENV_REF_REGEX = /^env:([A-Z][A-Z0-9_]*)$/;
const BARE_ENV_VAR_REGEX = /^(VITE_[A-Z0-9_]+)$/;

/**
 * Validates Web3Forms / Formspree configuration for generated spec rules and secret/key hygiene.
 */
export function validateFormConfig(state: SpecFormState): FormConfigValidationResult {
  const warnings: string[] = [];
  const defaultEnvVar =
    state.formProvider === 'Web3Forms' ? 'VITE_WEB3FORMS_ACCESS_KEY' : 'VITE_FORMSPREE_ID';

  const raw = (state.formAccessKey ?? '').trim();

  // Check explicit env:VAR_NAME or bare VITE_VAR_NAME reference
  const envMatch = raw.match(ENV_REF_REGEX);
  const bareEnvMatch = raw.match(BARE_ENV_VAR_REGEX);
  if (envMatch || bareEnvMatch) {
    const envVarName = envMatch ? envMatch[1] : bareEnvMatch![1];
    return {
      isEnvReference: true,
      isMissingOrPlaceholder: false,
      isRawKeyDetected: false,
      envVarName,
      specDisplayValue: `import.meta.env.${envVarName}`,
      blocksLiveSubmission: false,
      warnings,
    };
  }

  const isMissingOrPlaceholder = isPlaceholderValue(raw);
  const isRawKeyDetected = !isMissingOrPlaceholder;

  if (isRawKeyDetected) {
    warnings.push(
      `A raw ${state.formProvider} key was entered directly. Never commit or share real client keys in public specs or Git repositories — use an environment variable reference like "env:${defaultEnvVar}" instead.`
    );
  }

  if (state.projectMode === 'live' && isMissingOrPlaceholder) {
    warnings.push(
      `LIVE mode blocks form submission until a real ${state.formProvider} key is configured via ${defaultEnvVar} (missing or placeholder keys must never trigger live submissions).`
    );
  }

  let specDisplayValue: string;
  if (state.projectMode === 'demo') {
    specDisplayValue = 'DISABLED_IN_DEMO_MODE (real form submissions disabled)';
  } else if (isMissingOrPlaceholder) {
    specDisplayValue = `BLOCKED_MISSING_KEY — set ${defaultEnvVar} in deployment environment before launch`;
  } else {
    // Redact raw key in shareable spec output so real client keys are never leaked
    specDisplayValue = `REDACTED_RAW_KEY — move value into ${defaultEnvVar} before committing or sharing`;
  }

  return {
    isEnvReference: false,
    isMissingOrPlaceholder,
    isRawKeyDetected,
    envVarName: defaultEnvVar,
    specDisplayValue,
    blocksLiveSubmission: state.projectMode === 'live' && isMissingOrPlaceholder,
    warnings,
  };
}
