import { expect, it, vi } from 'vitest';
import { auditTranslations } from './translationAudit';

vi.mock('../data/extracted_keys.json', () => ({ default: ['common.save', 'common.new', 'commerce', 'roles.', 'unit_'] }));

it('finds missing and unused keys and treats dynamic prefixes as used, codes of the data as no texts', () => {
  expect(auditTranslations(['common.save', 'roles.admin', 'unit_km', 'old.key']))
    .toEqual({ missingInDb: ['common.new'], unusedInCode: ['old.key'] });
});
