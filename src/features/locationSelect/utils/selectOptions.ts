import type { SelectOption } from '../types';

export const createSelectOptions = (
  items: Array<{ value: string; name?: string; label?: string; is_available?: boolean }>
): SelectOption[] => {
  if (!Array.isArray(items)) return [];

  const available: SelectOption[] = [];
  const unavailable: SelectOption[] = [];

  items.forEach((item) => {
    const option: SelectOption = {
      label: item.label || item.name || item.value,
      value: item.value,
      disabled: item.is_available === false,
    };

    if (item.is_available !== false) {
      available.push(option);
    } else {
      unavailable.push(option);
    }
  });

  return [...available, ...unavailable];
};
