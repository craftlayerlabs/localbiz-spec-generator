import type { SpecFormState } from '../types/spec';

/**
 * Central, pure rules that decide when a human confirmation becomes STALE.
 *
 * A confirmation ("public address confirmed", "trust signals verified", "reviews verified")
 * only means something for the exact data the person looked at. If any of that data changes
 * afterwards - by manual edit OR by AI import - the confirmation must be cleared so the person
 * has to look again. The same rules are used by the form (App.handleFieldChange) and by the
 * AI importer (parseAndValidateAiJson), so both paths can never drift apart.
 */
export type VerificationFlag = 'publicAddressConfirmed' | 'trustSignalsVerified' | 'reviewsVerified';

export const VERIFICATION_DEPENDENCIES: Record<VerificationFlag, readonly (keyof SpecFormState)[]> = {
  publicAddressConfirmed: [
    'streetAddress',
    'geoCoordinates',
    'postalCode',
    'googleMapsEmbedUrl',
    'addressLocality',
    'addressRegion',
    'addressCountry',
    'cityRegionCountry',
  ],
  trustSignalsVerified: ['trustSignals'],
  reviewsVerified: [
    'reviewMethod',
    'reviewWidgetUrl',
    'reviewFallbackUrl',
    'reviewSource',
    'reviewVerificationDate',
    'ratingValue',
    'reviewCount',
    'reviewRatingSummary',
  ],
};

const FLAGS = Object.keys(VERIFICATION_DEPENDENCIES) as VerificationFlag[];

const FLAG_LABELS: Record<VerificationFlag, string> = {
  publicAddressConfirmed: 'public address confirmation',
  trustSignalsVerified: 'trust signals verification',
  reviewsVerified: 'review verification',
};

export interface VerificationInvalidation {
  /** The next state with every stale confirmation cleared (a new object when something was cleared). */
  state: SpecFormState;
  /** For each flag: did any data it depends on change between prev and next? */
  changed: Record<VerificationFlag, boolean>;
  /** Flags that were true in `next` and have been reset to false. */
  invalidated: VerificationFlag[];
}

const normalize = (value: unknown): unknown => (typeof value === 'string' ? value.trim() : value);

/**
 * Compares `prev` and `next`. Any confirmation whose underlying data changed is reset to false.
 * Changing the confirmation flag itself, or unrelated fields, never invalidates anything.
 * Whitespace-only differences are ignored.
 */
export function invalidateStaleVerification(
  prev: SpecFormState,
  next: SpecFormState
): VerificationInvalidation {
  const changed = {
    publicAddressConfirmed: false,
    trustSignalsVerified: false,
    reviewsVerified: false,
  } as Record<VerificationFlag, boolean>;

  const invalidated: VerificationFlag[] = [];
  let state = next;

  for (const flag of FLAGS) {
    changed[flag] = VERIFICATION_DEPENDENCIES[flag].some(
      (key) => normalize(prev[key]) !== normalize(next[key])
    );
    if (changed[flag] && state[flag] === true) {
      state = { ...state, [flag]: false };
      invalidated.push(flag);
    }
  }

  return { state, changed, invalidated };
}

/** Short, user-facing sentence for a toast / notice. */
export function describeInvalidation(flags: VerificationFlag[]): string {
  const labels = flags.map((f) => FLAG_LABELS[f]);
  return `Related details changed - ${labels.join(' and ')} was reset. Please review and re-confirm.`;
}
