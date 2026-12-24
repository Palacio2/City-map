import { test } from 'node:test';
import assert from 'node:assert/strict';
import { errorDetails } from './errorDetails.ts';

test('keeps the reason of a failure without personal data', () => {
  const stripe = Object.assign(new Error('No such customer: me@example.pl'), { type: 'StripeInvalidRequestError', code: 'resource_missing', statusCode: 404, requestId: 'req_1' });
  assert.deepEqual(errorDetails(stripe), { name: 'Error', type: 'StripeInvalidRequestError', code: 'resource_missing', status: '404', requestId: 'req_1' });
  assert.deepEqual(errorDetails({ code: '23505', message: 'duplicate me@example.pl', details: 'Key (email)=(me@example.pl)' }),
    { code: '23505', message: 'duplicate [email]' });
  for (const value of [null, undefined, 'text']) assert.deepEqual(errorDetails(value), {});
});
