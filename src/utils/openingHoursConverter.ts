import { WEEKDAYS } from '../data/motherTemplate';
import type { OpeningHoursEntry, Weekday } from '../types/spec';
import { isPlaceholderValue } from './validators';

export interface OpeningHoursConversionResult {
  entries: OpeningHoursEntry[];
  closedEntries: string[];
  unparsedEntries: string[];
  warnings: string[];
}

const DAY_ALIAS_MAP: Record<string, Weekday> = {
  mo: 'Monday',
  mon: 'Monday',
  monday: 'Monday',
  tu: 'Tuesday',
  tue: 'Tuesday',
  tues: 'Tuesday',
  tuesday: 'Tuesday',
  we: 'Wednesday',
  wed: 'Wednesday',
  weds: 'Wednesday',
  wednesday: 'Wednesday',
  th: 'Thursday',
  thu: 'Thursday',
  thur: 'Thursday',
  thurs: 'Thursday',
  thursday: 'Thursday',
  fr: 'Friday',
  fri: 'Friday',
  friday: 'Friday',
  sa: 'Saturday',
  sat: 'Saturday',
  saturday: 'Saturday',
  su: 'Sunday',
  sun: 'Sunday',
  sunday: 'Sunday',
};

const HH_MM_REGEX = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

const DAY_WORD_PATTERN =
  '(?:monday|mon|mo|tuesday|tues|tue|tu|wednesday|weds|wed|we|thursday|thurs|thur|thu|th|friday|fri|fr|saturday|sat|sa|sunday|sun|su)';
const DAY_GROUP_PATTERN = `${DAY_WORD_PATTERN}(?:\\s*[-–—]\\s*${DAY_WORD_PATTERN})?`;
const DAY_SPEC_ONLY_REGEX = new RegExp(
  `^${DAY_GROUP_PATTERN}(?:\\s*,\\s*${DAY_GROUP_PATTERN})*$`,
  'i',
);
const DAY_SPEC_WITH_REST_REGEX = new RegExp(
  `^(${DAY_GROUP_PATTERN}(?:\\s*,\\s*${DAY_GROUP_PATTERN})*)\\s*:?\\s+(.+)$`,
  'i',
);
const DAY_TOKEN_START_REGEX = new RegExp(`^${DAY_WORD_PATTERN}\\b`, 'i');
const CLOSED_CLAUSE_REGEX = new RegExp(
  `^(?:(${DAY_GROUP_PATTERN}(?:\\s*,\\s*${DAY_GROUP_PATTERN})*)\\s*:?\\s+)?closed(?:\\s+.*)?$`,
  'i',
);

const TIME_ATOM = '(?:\\d{1,2}(?::[0-5]\\d)?\\s*(?:am|pm)|(?:[01]?\\d|2[0-4]):[0-5]\\d)';
const TIME_INTERVAL_REGEX = new RegExp(
  `^(${TIME_ATOM})\\s*(?:-|–|—|\\bto\\b)\\s*(${TIME_ATOM})$`,
  'i',
);

function parseDayToken(raw: string): Weekday | null {
  return DAY_ALIAS_MAP[raw.trim().toLowerCase()] ?? null;
}

function expandDaySpec(spec: string): Weekday[] | null {
  const groups = spec
    .split(',')
    .map((g) => g.trim())
    .filter(Boolean);
  if (groups.length === 0) return null;

  const picked = new Set<Weekday>();

  for (const group of groups) {
    const rangeParts = group.split(/\s*[-–—]\s*/).filter(Boolean);
    if (rangeParts.length === 1) {
      const day = parseDayToken(rangeParts[0]);
      if (!day) return null;
      picked.add(day);
    } else if (rangeParts.length === 2) {
      const start = parseDayToken(rangeParts[0]);
      const end = parseDayToken(rangeParts[1]);
      if (!start || !end) return null;
      const startIdx = WEEKDAYS.indexOf(start);
      const endIdx = WEEKDAYS.indexOf(end);
      let idx = startIdx;
      while (true) {
        picked.add(WEEKDAYS[idx]);
        if (idx === endIdx) break;
        idx = (idx + 1) % WEEKDAYS.length;
      }
    } else {
      return null;
    }
  }

  return WEEKDAYS.filter((day) => picked.has(day));
}

function parseSingleTime(
  raw: string,
  isEnd: boolean,
  warnings: string[],
): string | null {
  const trimmed = raw.trim().toLowerCase();

  const ampmMatch = trimmed.match(/^(\d{1,2})(?::([0-5]\d))?\s*(am|pm)$/);
  if (ampmMatch) {
    const hourNum = Number(ampmMatch[1]);
    const minStr = ampmMatch[2] ?? '00';
    const meridiem = ampmMatch[3];
    if (hourNum < 1 || hourNum > 12) return null;
    let hour24 = hourNum % 12;
    if (meridiem === 'pm') hour24 += 12;
    return `${String(hour24).padStart(2, '0')}:${minStr}`;
  }

  const h24Match = trimmed.match(/^(\d{1,2}):([0-5]\d)$/);
  if (h24Match) {
    const hourNum = Number(h24Match[1]);
    const minStr = h24Match[2];
    if (hourNum === 24 && minStr === '00') {
      if (!isEnd) return null;
      warnings.push(
        'Closing time "24:00" was normalized to "23:59" to match Mother Template v1.3.0 HH:MM validation (00:00-23:59).',
      );
      return '23:59';
    }
    if (hourNum < 0 || hourNum > 23) return null;
    return `${String(hourNum).padStart(2, '0')}:${minStr}`;
  }

  return null;
}

function parseTimeInterval(
  raw: string,
  warnings: string[],
): { opens: string; closes: string } | null {
  const match = raw.trim().match(TIME_INTERVAL_REGEX);
  if (!match) return null;
  const opens = parseSingleTime(match[1], false, warnings);
  const closes = parseSingleTime(match[2], true, warnings);
  if (!opens || !closes || opens === closes) return null;
  if (closes < opens) {
    warnings.push(
      `Opening hours interval "${opens}-${closes}" is an overnight range (closes after midnight the next day); verify display on the published site.`,
    );
  }
  return { opens, closes };
}

function splitScheduleClauses(chunk: string): string[] {
  const rawParts = chunk.split(',');
  const clauses: string[] = [];
  let buffer = '';

  for (const part of rawParts) {
    const piece = part.trim();
    if (!piece) continue;

    if (!buffer) {
      buffer = piece;
      continue;
    }

    if (DAY_SPEC_ONLY_REGEX.test(buffer) && DAY_TOKEN_START_REGEX.test(piece)) {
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

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

/**
 * Returns weekdays that have overlapping (conflicting) open intervals across entries.
 * Non-overlapping split shifts on the same day (e.g. 09:00-12:00 and 13:00-17:00) are allowed.
 */
export function findConflictingOpeningHoursDays(entries: OpeningHoursEntry[]): Weekday[] {
  const byDay = new Map<Weekday, Array<{ start: number; end: number }>>();

  for (const entry of entries) {
    const start = toMinutes(entry.opens);
    const rawEnd = toMinutes(entry.closes);
    const end = rawEnd > start ? rawEnd : 24 * 60;

    for (const day of entry.days) {
      const list = byDay.get(day) ?? [];
      list.push({ start, end });
      byDay.set(day, list);
    }
  }

  const conflicts: Weekday[] = [];
  for (const day of WEEKDAYS) {
    const intervals = byDay.get(day);
    if (!intervals || intervals.length < 2) continue;
    const sorted = [...intervals].sort((a, b) => a.start - b.start);
    for (let i = 1; i < sorted.length; i += 1) {
      if (sorted[i].start < sorted[i - 1].end) {
        conflicts.push(day);
        break;
      }
    }
  }

  return conflicts;
}

/**
 * Converts a legacy openingHours string into Mother Template v1.3.0 structured OpeningHoursEntry[].
 * Supports Schema.org two-letter codes, full/short day names, multiple intervals, and 12h/24h times.
 * Explicitly closed days are subtracted from any open entries so a closed day is never left open.
 * Never silently drops unparseable text: all unparsed clauses are returned in `unparsedEntries`.
 */
export function parseOpeningHours(raw: string): OpeningHoursConversionResult {
  const entries: OpeningHoursEntry[] = [];
  const closedEntries: string[] = [];
  const unparsedEntries: string[] = [];
  const warnings: string[] = [];
  const closedDays = new Set<Weekday>();

  if (!raw || isPlaceholderValue(raw)) {
    return { entries, closedEntries, unparsedEntries, warnings };
  }

  const normalizedInput = raw.trim();
  if (/^(?:open\s+)?24\s*\/\s*7$/i.test(normalizedInput)) {
    entries.push({
      days: [...WEEKDAYS],
      opens: '00:00',
      closes: '23:59',
    });
    return { entries, closedEntries, unparsedEntries, warnings };
  }

  const topChunks = normalizedInput
    .split(/[;\n|]+/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  for (const chunk of topChunks) {
    const clauses = splitScheduleClauses(chunk);
    let lastDays: Weekday[] | null = null;

    for (const clause of clauses) {
      const closedMatch = clause.match(CLOSED_CLAUSE_REGEX);
      if (closedMatch) {
        closedEntries.push(clause);
        if (closedMatch[1]) {
          const parsedClosed = expandDaySpec(closedMatch[1]);
          if (parsedClosed) {
            for (const day of parsedClosed) closedDays.add(day);
          }
        }
        lastDays = null;
        continue;
      }

      if (lastDays) {
        const contInterval = parseTimeInterval(clause, warnings);
        if (contInterval) {
          entries.push({
            days: [...lastDays],
            opens: contInterval.opens,
            closes: contInterval.closes,
          });
          continue;
        }
      }

      const dayMatch = clause.match(DAY_SPEC_WITH_REST_REGEX);
      if (dayMatch) {
        const days = expandDaySpec(dayMatch[1]);
        const rest = dayMatch[2].trim();

        if (!days || days.length === 0) {
          unparsedEntries.push(clause);
          lastDays = null;
          continue;
        }

        if (/^closed\b/i.test(rest)) {
          closedEntries.push(clause);
          for (const day of days) closedDays.add(day);
          lastDays = null;
          continue;
        }

        if (/^(?:open\s+)?24\s*(?:hours?|hrs?|\/\s*7)$/i.test(rest)) {
          entries.push({
            days,
            opens: '00:00',
            closes: '23:59',
          });
          lastDays = days;
          continue;
        }

        const singleInterval = parseTimeInterval(rest, warnings);
        if (singleInterval) {
          entries.push({
            days,
            opens: singleInterval.opens,
            closes: singleInterval.closes,
          });
          lastDays = days;
          continue;
        }

        const tokens = rest.split(/\s+/).filter(Boolean);
        const parsedTokens = tokens.map((tok) => parseTimeInterval(tok, warnings));
        if (tokens.length > 1 && parsedTokens.every((p) => p !== null)) {
          for (const p of parsedTokens) {
            if (p) {
              entries.push({
                days: [...days],
                opens: p.opens,
                closes: p.closes,
              });
            }
          }
          lastDays = days;
          continue;
        }
      }

      unparsedEntries.push(clause);
      lastDays = null;
    }
  }

  // Ensure explicitly closed days are never left open in any entry
  const finalEntries: OpeningHoursEntry[] = [];
  const removedClosedDays = new Set<Weekday>();
  for (const entry of entries) {
    const remainingDays = entry.days.filter((day) => {
      if (closedDays.has(day)) {
        removedClosedDays.add(day);
        return false;
      }
      return true;
    });
    if (remainingDays.length > 0) {
      finalEntries.push({
        days: remainingDays,
        opens: entry.opens,
        closes: entry.closes,
      });
    }
  }

  if (removedClosedDays.size > 0) {
    warnings.push(
      `Explicitly closed day(s) (${WEEKDAYS.filter((d) => removedClosedDays.has(d)).join(', ')}) were excluded from open hours.`,
    );
  }

  return { entries: finalEntries, closedEntries, unparsedEntries, warnings };
}

/**
 * Validates and normalizes already-structured OpeningHoursEntry[] from form state.
 * Returns invalid entries explicitly in `errors` so the exporter never drops them silently.
 */
export function sanitizeStructuredOpeningHours(
  entries: OpeningHoursEntry[],
): { valid: OpeningHoursEntry[]; errors: string[]; warnings: string[] } {
  const valid: OpeningHoursEntry[] = [];
  const errors: string[] = [];
  const warnings: string[] = [];

  for (const [index, entry] of entries.entries()) {
    const cleanDays = WEEKDAYS.filter(
      (day) => Array.isArray(entry.days) && entry.days.includes(day),
    );
    const opens = (entry.opens ?? '').trim();
    const closes = (entry.closes ?? '').trim();

    if (cleanDays.length === 0) {
      errors.push(`Structured openingHours entry #${index + 1} has no valid days.`);
      continue;
    }
    if (!HH_MM_REGEX.test(opens) || !HH_MM_REGEX.test(closes) || opens === closes) {
      errors.push(
        `Structured openingHours entry #${index + 1} ("${opens}-${closes}") is not valid 24-hour HH:MM.`,
      );
      continue;
    }
    if (closes < opens) {
      warnings.push(
        `Structured openingHours entry #${index + 1} ("${opens}-${closes}") is an overnight range (closes after midnight the next day); verify display on the published site.`,
      );
    }

    valid.push({ days: cleanDays, opens, closes });
  }

  return { valid, errors, warnings };
}