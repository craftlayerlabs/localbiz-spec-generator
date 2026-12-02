import { SpecFormState } from '../types/spec';
import {
  isPlaceholderValue,
  validateAndNormalizePhone,
  validateEmail,
} from './validators';

export { isPlaceholderValue };

export interface GeoCoordinatesResult {
  latitude: number;
  longitude: number;
}

export interface ParsedOpeningHoursResult {
  validEntries: string[];
  closedEntries: string[];
  unparsedEntries: string[];
}

export interface JsonLdBuildResult {
  jsonLd: Record<string, unknown>;
  warnings: string[];
}

/**
 * Parses a "lat, lng" coordinate string into finite geographic numbers.
 * Returns {} if blank, { coordinates } if valid, or { warning } if partial/invalid.
 */
export function parseGeoCoordinates(
  raw: string
): { coordinates?: GeoCoordinatesResult; warning?: string } {
  const trimmed = (raw ?? '').trim();
  if (!trimmed || isPlaceholderValue(trimmed)) {
    return {};
  }

  const parts = trimmed.split(',').map((p) => p.trim());
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return {
      warning:
        'Geo coordinates must be formatted as two numeric values ("latitude, longitude") and were omitted from JSON-LD.',
    };
  }

  const lat = Number(parts[0]);
  const lng = Number(parts[1]);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return {
      warning:
        'Geo coordinates contain non-numeric values and were omitted from JSON-LD.',
    };
  }

  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return {
      warning:
        'Geo coordinates are outside valid geographic bounds (lat -90..90, lng -180..180) and were omitted from JSON-LD.',
    };
  }

  return {
    coordinates: {
      latitude: lat,
      longitude: lng,
    },
  };
}

const DAY_TOKEN_STR = '(?:Mo|Tu|We|Th|Fr|Sa|Su)';
const DAY_GROUP_STR = `${DAY_TOKEN_STR}(?:-${DAY_TOKEN_STR})?`;
const DAY_SPEC_ONLY_REGEX = new RegExp(`^${DAY_GROUP_STR}(?:\\s*,\\s*${DAY_GROUP_STR})*$`);
const TIME_START_STR = '(?:[01]\\d|2[0-3]):[0-5]\\d';
const TIME_END_STR = '(?:(?:[01]\\d|2[0-3]):[0-5]\\d|24:00)';
const SINGLE_TIME_INTERVAL_REGEX = new RegExp(`^(${TIME_START_STR})-(${TIME_END_STR})$`);
const DAY_SPEC_WITH_TIMES_REGEX = new RegExp(
  `^(${DAY_GROUP_STR}(?:\\s*,\\s*${DAY_GROUP_STR})*)\\s+(.+)$`
);
const CLOSED_CLAUSE_REGEX = new RegExp(
  `^(?:${DAY_GROUP_STR}(?:\\s*,\\s*${DAY_GROUP_STR})*\\s+)?closed(?:\\s+.*)?$`,
  'i'
);

function isValidTimeInterval(interval: string): boolean {
  const match = interval.trim().match(SINGLE_TIME_INTERVAL_REGEX);
  if (!match) return false;
  const [, start, end] = match;
  return start !== end;
}

function normalizeDaySpec(daySpec: string): string {
  return daySpec.replace(/\s*,\s*/g, ',').trim();
}

/**
 * Splits a semicolon-separated chunk on commas ONLY when the left-hand buffer
 * is not an incomplete day-list (e.g. preserves "Mo,We,Fr 09:00-17:00" intact
 * while splitting "Mo,We,Fr 09:00-17:00, Sa 08:00-12:00" and "Mo-Fr 09:00-12:00, 13:00-17:00").
 */
function splitScheduleClauses(chunk: string): string[] {
  const rawCommaParts = chunk.split(',');
  const clauses: string[] = [];
  let buffer = '';

  for (const part of rawCommaParts) {
    const piece = part.trim();
    if (!piece) {
      continue;
    }

    if (!buffer) {
      buffer = piece;
      continue;
    }

    // If the accumulated buffer so far is solely a valid day list (no time/closed yet),
    // and this next piece starts with a day token, keep them joined as one day-list clause.
    if (
      DAY_SPEC_ONLY_REGEX.test(buffer) &&
      new RegExp(`^${DAY_TOKEN_STR}\\b`).test(piece)
    ) {
      buffer = `${buffer},${piece}`;
    } else {
      clauses.push(buffer);
      buffer = piece;
    }
  }

  if (buffer) {
    clauses.push(buffer);
  }

  return clauses;
}

/**
 * Parses Schema.org openingHours safely:
 * - Preserves comma-separated days ("Mo,We,Fr 09:00-17:00") and ranges ("Mo-Fr 08:00-17:00")
 * - Expands multiple time intervals for a day group ("Mo-Fr 09:00-12:00, 13:00-17:00")
 * - Excludes "Closed" declarations from open hours (captured in closedEntries)
 * - Never guesses or emits malformed/free-form text (captured in unparsedEntries)
 */
export function parseStructuredOpeningHours(raw: string): ParsedOpeningHoursResult {
  const validEntries: string[] = [];
  const closedEntries: string[] = [];
  const unparsedEntries: string[] = [];

  if (!raw || isPlaceholderValue(raw)) {
    return { validEntries, closedEntries, unparsedEntries };
  }

  const topLevelChunks = raw
    .split(/[;\n]+/)
    .map((c) => c.trim())
    .filter(Boolean);

  for (const chunk of topLevelChunks) {
    const clauses = splitScheduleClauses(chunk);
    let lastDaySpec: string | null = null;

    for (const clause of clauses) {
      // Never emit "Closed" entries as open hours
      if (CLOSED_CLAUSE_REGEX.test(clause)) {
        closedEntries.push(clause);
        lastDaySpec = null;
        continue;
      }

      // Bare time interval continuing the immediately preceding day spec (e.g. "Mo-Fr 09:00-12:00, 13:00-17:00")
      if (isValidTimeInterval(clause) && lastDaySpec) {
        validEntries.push(`${lastDaySpec} ${clause.trim()}`);
        continue;
      }

      const dayMatch = clause.match(DAY_SPEC_WITH_TIMES_REGEX);
      if (dayMatch) {
        const daySpec = normalizeDaySpec(dayMatch[1]);
        const remainder = dayMatch[2].trim();

        if (/^closed\b/i.test(remainder)) {
          closedEntries.push(`${daySpec} ${remainder}`);
          lastDaySpec = null;
          continue;
        }

        const timeTokens = remainder.split(/\s+/).filter(Boolean);
        if (timeTokens.length > 0 && timeTokens.every((tok) => isValidTimeInterval(tok))) {
          for (const tok of timeTokens) {
            validEntries.push(`${daySpec} ${tok}`);
          }
          lastDaySpec = daySpec;
          continue;
        }
      }

      unparsedEntries.push(clause);
      lastDaySpec = null;
    }
  }

  return { validEntries, closedEntries, unparsedEntries };
}

/**
 * Pure, testable JSON-LD builder for local service businesses.
 * Always produces a plain object safe for JSON.stringify(obj, null, 2).
 * Never emits Review or AggregateRating by default.
 */
export function buildLocalBusinessJsonLd(state: SpecFormState): JsonLdBuildResult {
  const warnings: string[] = [];
  const isSAB = state.locationModel === 'sab';

  const schemaType = !isPlaceholderValue(state.schemaType)
    ? state.schemaType.trim()
    : 'LocalBusiness';

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': schemaType,
  };

  if (!isPlaceholderValue(state.businessName)) {
    jsonLd.name = state.businessName.trim();
  } else {
    warnings.push(
      'Business name is blank or a placeholder and was omitted from JSON-LD until provided.'
    );
  }

  // Phone — emit ONLY validated E.164 telephone
  const phoneCheck = validateAndNormalizePhone(
    state.phone,
    state.jurisdiction,
    state.languageLocale
  );
  if (!phoneCheck.isEmpty) {
    if (phoneCheck.isValid && phoneCheck.e164) {
      jsonLd.telephone = phoneCheck.e164;
    } else if (phoneCheck.warning) {
      warnings.push(phoneCheck.warning);
    }
  }

  // Email — optional, emit ONLY validated email address
  const emailCheck = validateEmail(state.email);
  if (!emailCheck.isEmpty) {
    if (emailCheck.isValid && emailCheck.normalized) {
      jsonLd.email = emailCheck.normalized;
    } else if (emailCheck.warning) {
      warnings.push(emailCheck.warning);
    }
  }

  // Structured PostalAddress — independent Schema.org fields, never lumping city/state/country together
  const streetAddress = !isPlaceholderValue(state.streetAddress)
    ? state.streetAddress.trim()
    : '';
  const addressLocality = !isPlaceholderValue(state.addressLocality)
    ? state.addressLocality.trim()
    : '';
  const addressRegion = !isPlaceholderValue(state.addressRegion)
    ? state.addressRegion.trim()
    : '';
  const postalCode = !isPlaceholderValue(state.postalCode)
    ? state.postalCode.trim()
    : '';
  const addressCountry = !isPlaceholderValue(state.addressCountry)
    ? state.addressCountry.trim()
    : '';

  const hasStructuredLocation = Boolean(
    addressLocality || addressRegion || postalCode || addressCountry
  );
  const hasLegacyCityOnly =
    !hasStructuredLocation && !isPlaceholderValue(state.cityRegionCountry);

  if (hasLegacyCityOnly) {
    warnings.push(
      'Unparsed combined location string was omitted from JSON-LD PostalAddress. Enter discrete City, Region, Postal Code, and Country fields in Section 01.'
    );
  }

  if (isSAB) {
    // SAB privacy protection: NEVER expose streetAddress, postalCode, or geo coordinates
    const sabAddress: Record<string, string> = {
      '@type': 'PostalAddress',
    };
    if (addressLocality) sabAddress.addressLocality = addressLocality;
    if (addressRegion) sabAddress.addressRegion = addressRegion;
    if (addressCountry) sabAddress.addressCountry = addressCountry;

    if (Object.keys(sabAddress).length > 1) {
      jsonLd.address = sabAddress;
    }
  } else {
    const canPublishStreet = state.publicAddressConfirmed && streetAddress.length > 0;

    if (streetAddress.length > 0 && !state.publicAddressConfirmed) {
      warnings.push(
        'Street address and geo coordinates were omitted from JSON-LD because public address disclosure is not confirmed in Section 01.'
      );
    }

    // Policy: street address, postal code and coordinates are all gated by the SAME
    // public-address confirmation (precise postal codes - e.g. UK/EU - can identify a few homes).
    // City / region / country stay ungated.
    const canPublishPostalCode = state.publicAddressConfirmed && postalCode.length > 0;

    if (postalCode.length > 0 && !state.publicAddressConfirmed) {
      warnings.push(
        'Postal code was omitted from JSON-LD because public address disclosure is not confirmed in Section 01.'
      );
    }

    const postalAddress: Record<string, string> = {
      '@type': 'PostalAddress',
    };
    if (canPublishStreet) postalAddress.streetAddress = streetAddress;
    if (addressLocality) postalAddress.addressLocality = addressLocality;
    if (addressRegion) postalAddress.addressRegion = addressRegion;
    if (canPublishPostalCode) postalAddress.postalCode = postalCode;
    if (addressCountry) postalAddress.addressCountry = addressCountry;

    if (Object.keys(postalAddress).length > 1) {
      jsonLd.address = postalAddress;
    }

    if (state.publicAddressConfirmed) {
      const geoResult = parseGeoCoordinates(state.geoCoordinates);
      if (geoResult.warning) {
        warnings.push(geoResult.warning);
      } else if (geoResult.coordinates) {
        jsonLd.geo = {
          '@type': 'GeoCoordinates',
          latitude: geoResult.coordinates.latitude,
          longitude: geoResult.coordinates.longitude,
        };
      }
    } else if (!isPlaceholderValue(state.geoCoordinates) && streetAddress.length === 0) {
      warnings.push(
        'Geo coordinates were omitted from JSON-LD because public address disclosure is not confirmed in Section 01.'
      );
    }
  }

  // Area Served
  const areaServed = state.serviceAreas
    .split(',')
    .map((area) => area.trim())
    .filter((area) => !isPlaceholderValue(area));

  if (areaServed.length > 0) {
    jsonLd.areaServed = areaServed;
  }

  // Opening Hours — only serialize validated structured Schema.org openingHours (never "Closed" or malformed prose)
  const parsedHours = parseStructuredOpeningHours(state.openingHours);
  if (parsedHours.validEntries.length === 1) {
    jsonLd.openingHours = parsedHours.validEntries[0];
  } else if (parsedHours.validEntries.length > 1) {
    jsonLd.openingHours = parsedHours.validEntries;
  }

  if (parsedHours.unparsedEntries.length > 0) {
    warnings.push(
      `Malformed or non-structured opening hours (${parsedHours.unparsedEntries
        .map((e) => `"${e}"`)
        .join(', ')}) were omitted from JSON-LD. Use Schema.org format like "Mo,We,Fr 09:00-17:00" or "Mo-Fr 08:00-17:00".`
    );
  }

  return { jsonLd, warnings };
}
