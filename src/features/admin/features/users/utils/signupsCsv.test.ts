import { expect, it } from 'vitest';
import { signupsCsv } from './signupsCsv';

const row = { id: '1', email: 'a@b.pl', plan: 'realtor', language: 'uk', created_at: '2026-12-24', note: null };

it('quotes text and keeps one entry per line', () => {
    expect(signupsCsv([{ ...row, note: 'Хочу "PDF", і карту' }]).split('\r\n')[1])
        .toBe('"a@b.pl","realtor","uk","2026-12-24","Хочу ""PDF"", і карту"');
});
it.each(['=HYPERLINK("x")', '+1', '-1', '@sum'])('does not let "%s" run as a formula', note => {
    expect(signupsCsv([{ ...row, note }])).toContain(`"'${note.replace(/"/g, '""')}"`);
});
