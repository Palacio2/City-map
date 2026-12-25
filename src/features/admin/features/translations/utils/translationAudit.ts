import extractedKeys from '../data/extracted_keys.json';

const usedKeys: string[] = extractedKeys;
const isPrefix = (key: string) => key.endsWith('.') || key.endsWith('_');
const exactKeys = new Set(usedKeys);
const prefixes = usedKeys.filter(isPrefix);

/** A word without a dot is a code of the data, such as "commerce": the site asks for it only when "groups.commerce" is missing. */
const isDataCode = (key: string) => !key.includes('.');

/** A key ending in "." or "_" comes from a template literal and covers everything that starts with it. */
export const isKeyUsedInCode = (key: string) => exactKeys.has(key) || prefixes.some(prefix => key.startsWith(prefix));

export function auditTranslations(dbKeys: string[]) {
    const stored = new Set(dbKeys);
    return {
        missingInDb: usedKeys.filter(key => !isPrefix(key) && !isDataCode(key) && !stored.has(key)),
        unusedInCode: dbKeys.filter(key => !isKeyUsedInCode(key)),
    };
}
