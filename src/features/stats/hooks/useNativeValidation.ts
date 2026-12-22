import { useEffect, useRef, useState } from 'react';

/** Collects the browser's validation messages for the inputs inside the returned ref. */
export function useNativeValidation(values: unknown) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  useEffect(() => {
    // Native messages follow the browser language; constraints also describe
    // cross-field failures (e.g. a deposit greater than the property price).
    const next: Record<string, string> = {};
    containerRef.current?.querySelectorAll('input').forEach(input => {
      if (!input.validity.valid) next[input.name] = input.validationMessage;
    });
    setErrors(next);
  }, [values]);
  return { containerRef, errors };
}
