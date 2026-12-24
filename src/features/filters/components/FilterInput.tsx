import { useTranslation } from 'react-i18next';
import { FaChevronDown } from 'react-icons/fa';
import { isFilterActive, isUpperLimitFilter } from '@shared/planRules';
import type { FilterInputProps } from '../types';
import { DelayedNumberInput } from './DelayedNumberInput';

export default function FilterInput({ filter, value, labelId, onChange }: FilterInputProps) {
  const { t } = useTranslation('db');

  switch (filter.type) {
    case 'boolean': {
      const isChecked = !!value;
      return (
        <button
          type="button"
          role="switch"
          aria-checked={isChecked}
          aria-labelledby={labelId}
          disabled={filter.disabled}
          onClick={() => onChange(isChecked ? undefined : true)}
          className={`
              relative inline-flex items-center h-7 w-12 lg:h-[20px] lg:w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent
              transition-colors duration-200 ease-in-out
              ${filter.disabled ? 'opacity-50 cursor-not-allowed grayscale' : ''}
              ${isChecked ? 'bg-accent' : 'bg-gray-300 dark:bg-gray-600'}
            `}
        >
          <span
            aria-hidden="true"
            className={`
                pointer-events-none inline-block h-6 w-6 lg:h-4 lg:w-4 transform rounded-full bg-white shadow-sm ring-0
                transition duration-200 ease-in-out
                ${isChecked ? 'translate-x-5 lg:translate-x-4' : 'translate-x-0'}
              `}
          />
        </button>
      );
    }

    case 'crimeLevel':
    case 'text': {
      const isCrimeLevel = filter.type === 'crimeLevel';
      const anyLabel = t('filter.options.any');
      const options = isCrimeLevel ? [
        { value: 'any', label: anyLabel },
        { value: 'low', label: t('common.enums.low') },
        { value: 'medium', label: t('common.enums.medium_level') },
        { value: 'high', label: t('common.enums.high') }
      ] : [
        { value: '', label: anyLabel },
        { value: 'good', label: t('common.enums.good') },
        { value: 'medium', label: t('common.enums.medium') },
        { value: 'bad', label: t('common.enums.bad') }
      ];
      return (
        <div className="relative w-full flex justify-end">
          <select
            name={filter.name}
            value={String(value || (isCrimeLevel ? 'any' : ''))}
            disabled={filter.disabled}
            aria-labelledby={labelId}
            onChange={(e) => onChange(e.target.value)}
            className="w-full bg-transparent text-right text-[0.9rem] font-bold text-accent appearance-none cursor-pointer pr-4"
            dir="rtl"
          >
            {options.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <FaChevronDown className="absolute right-0 top-1/2 -translate-y-1/2 text-[9px] text-accent pointer-events-none" />
        </div>
      );
    }

    case 'number':
    case 'price':
    case 'rating_10':
      return (
        <div className={`flex items-center gap-2 w-[7.5rem] h-10 lg:h-9 px-3 rounded-lg border bg-surface transition-colors focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20 ${isFilterActive(value) ? 'border-accent' : 'border-borderClient'} ${filter.disabled ? 'opacity-50' : ''}`}>
          <span id={`${labelId}-direction`} className="shrink-0 text-xs leading-none text-textSecondary">
            {t(isUpperLimitFilter(filter.dbKey ?? filter.name) ? 'filter.direction.to' : 'filter.direction.from')}
          </span>
          <DelayedNumberInput
            name={filter.name}
            value={String(value ?? '')}
            disabled={filter.disabled}
            aria-labelledby={`${labelId} ${labelId}-direction`}
            placeholder="—"
            inputMode="decimal"
            onCommit={onChange}
            className="no-spinner w-full min-w-0 h-full bg-transparent text-right text-sm leading-none tabular-nums font-bold text-accent placeholder:text-textMuted placeholder:font-normal p-0 border-none ring-0"
          />
        </div>
      );

    default:
      return null;
  }
}
