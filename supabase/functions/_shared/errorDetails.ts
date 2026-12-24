const EMAIL = /[^\s@"'()<>]+@[^\s@"'()<>]+\.[^\s@"'()<>]+/g;
const text = (value: unknown) => typeof value === 'string' || typeof value === 'number' ? String(value).slice(0, 200) : undefined;

/** Fields of an error that are safe to log: no request body, email or provider message. */
export function errorDetails(error: unknown): Record<string, string> {
  const source = (error ?? {}) as Record<string, unknown>;
  // Stripe errors carry a `type` and may quote customer data in the message.
  const fromStripe = typeof source.type === 'string';
  const fields = {
    name: text(source.name), type: text(source.type), code: text(source.code), status: text(source.statusCode ?? source.status),
    requestId: text(source.requestId), message: fromStripe ? undefined : text(source.message)?.replace(EMAIL, '[email]'),
  };
  return Object.fromEntries(Object.entries(fields).filter((entry): entry is [string, string] => entry[1] !== undefined));
}
