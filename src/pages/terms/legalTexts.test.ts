import { expect, it } from 'vitest';
import en from '../../../public/locales/en.json';
import pl from '../../../public/locales/pl.json';
import uk from '../../../public/locales/uk.json';

const locales: Record<string, Record<string, string>> = { uk, en, pl };
const LISTS = [['terms.sections', 8], ['privacy.sections', 8], ['faq.questions.general', 2], ['faq.questions.subscription', 2],
  ['faq.questions.data', 2], ['faq.questions.account', 2]] as const;

it.each(Object.keys(locales))('has complete legal texts and FAQ in "%s"', language => {
  for (const [key, minimum] of LISTS) {
    const list = JSON.parse(locales[language][key]) as Record<string, unknown>[];
    expect(list.length, key).toBeGreaterThanOrEqual(minimum);
    expect(list.length, key).toBe((JSON.parse(uk[key]) as unknown[]).length);
  }
  expect(locales[language]['privacy.sections']).toContain('{{email}}');
  expect(locales[language]['terms.sections']).toContain('{{seller}}');
});
