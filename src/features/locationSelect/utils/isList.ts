/** A saved list of places: objects, whatever else they hold. */
export const isList = <T extends object>(value: unknown): value is T[] =>
  Array.isArray(value) && value.every(item => typeof item === 'object' && item !== null);
