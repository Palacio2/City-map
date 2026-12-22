import type { WeeklyActivityData } from '../types';

// The server sends calendar days ("2026-12-22"), which JavaScript parses as UTC midnight.
export const formatWeekday = (date: string, language: string): string =>
  new Date(date).toLocaleDateString(language, { weekday: 'short', timeZone: 'UTC' });

/** Percent of the chart height per counted event. */
export function getChartScale(data: WeeklyActivityData[], withComparisons: boolean): number {
  const max = Math.max(0, ...data.map(d => Math.max(d.searches || 0, withComparisons ? d.comparisons || 0 : 0)));
  return max > 0 ? 90 / max : 1;
}
