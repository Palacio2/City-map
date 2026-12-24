import type { EarlyAccessRow } from '../types/signups.types';

/** Spreadsheets run a cell that starts with these characters as a formula; the text comes from strangers. */
const cell = (value: string | null) => {
    const text = value ?? '';
    return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`;
};

export const signupsCsv = (rows: readonly EarlyAccessRow[]) =>
    // The byte order mark makes Excel read Cyrillic as UTF-8.
    '\uFEFF' + [['email', 'plan', 'language', 'created_at', 'note'], ...rows.map(row => [row.email, row.plan, row.language, row.created_at, row.note])]
        .map(line => line.map(cell).join(',')).join('\r\n');

export function downloadCsv(name: string, content: string) {
    const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    URL.revokeObjectURL(url);
}
