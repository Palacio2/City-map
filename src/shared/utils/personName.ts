/** Letters of any alphabet: names also come from Google accounts. */
export const PERSON_NAME = /^(?=.*\p{L})[\p{L}\p{M} '’ʼ.-]+$/u;

/** What the name field keeps while typing. */
export const cleanPersonName = (value: string) =>
  value.replace(/[^\p{L}\p{M} '’ʼ.-]/gu, '').replace(/ {2,}/g, ' ').replace(/^ /, '');
