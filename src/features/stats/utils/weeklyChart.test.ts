import { afterEach, expect, it, vi } from 'vitest';
import { formatWeekday, getChartScale } from './weeklyChart';

afterEach(() => { vi.unstubAllEnvs(); });

it.each(['America/New_York', 'UTC', 'Pacific/Auckland'])('labels the server day correctly in %s', zone => {
  vi.stubEnv('TZ', zone);
  expect(new Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(zone);
  expect(formatWeekday('2026-12-22', 'en-US')).toBe('Tue');
});

it('scales to the largest visible value and survives an empty week', () => {
  const week = [{ date: '2026-12-21', searches: 3, comparisons: 9 }, { date: '2026-12-22', searches: 0 }];
  expect(getChartScale(week, true)).toBe(10);
  expect(getChartScale(week, false)).toBe(30);
  expect(getChartScale([], true)).toBe(1);
  expect(getChartScale([{ date: '2026-12-22', searches: 0 }], true)).toBe(1);
});
