import { SCORE_KEYS, type DistrictScore } from '@/shared/types/district.types';

const isRecord = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
// The name becomes a link, so only a known one is taken.
const CREDITED_SOURCES = ['zbiorkom.live'];
const numberOrNull = (value: unknown) => typeof value === 'number' && Number.isFinite(value) ? value : null;

/** Reads rating_details of the database. A score that the server left out is not shown at all. */
export function readScores(details: unknown): DistrictScore[] {
  if (!isRecord(details)) return [];
  return SCORE_KEYS.flatMap(key => {
    const entry = details[key];
    if (!isRecord(entry)) return [];
    const facts = Object.fromEntries(Object.entries(isRecord(entry.facts) ? entry.facts : {})
      .filter((fact): fact is [string, number] => numberOrNull(fact[1]) !== null));
    const source = CREDITED_SOURCES.find(name => name === entry.source);
    return [{ key, score: numberOrNull(entry.score), place: numberOrNull(entry.place), of: numberOrNull(entry.of), facts, ...(source && { source }) }];
  });
}
