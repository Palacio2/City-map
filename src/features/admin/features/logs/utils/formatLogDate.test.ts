import { expect, it } from 'vitest';
import { formatLogDate } from './formatLogDate';

it('uses the interface language, including Polish', () => {
    const value = '2026-03-25T12:00:00Z';
    expect(formatLogDate(value, 'pl')).toBe(new Date(value).toLocaleString('pl'));
    expect(formatLogDate(value, 'pl')).toContain('25.03.2026');
    expect(formatLogDate(value, 'uk')).toContain('25.03.2026');
    expect(formatLogDate(null, 'uk')).toBe('-');
});
