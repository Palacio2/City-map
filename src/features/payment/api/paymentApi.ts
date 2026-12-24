import { callEdge, EdgeError } from '@/shared/api/edgeClient';
import type { PaymentRequest, PaymentResponse } from '../types';
import { CheckoutStatusSchema, PaymentResponseSchema } from '../validation';

async function request(body: Record<string, unknown>, signal?: AbortSignal) {
  try {
    return await callEdge('process-payment', { body, signal });
  } catch (error) {
    // The function explains a refusal with a translation key; anything else is a failure of the connection.
    throw new Error((error instanceof EdgeError && error.reason) || 'payment.errors.create_failed', { cause: error });
  }
}
export const processPayment = async (details: PaymentRequest): Promise<PaymentResponse> =>
  PaymentResponseSchema.parse(await request({ ...details }));
export const fetchCheckoutStatus = async (sessionId: string, signal?: AbortSignal) =>
  CheckoutStatusSchema.parse(await request({ action: 'status', sessionId }, signal));
