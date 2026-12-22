import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { FaCheck } from 'react-icons/fa';
import { optionId } from '../utils/optionId';
import type { SelectOption } from '../types';

interface LocationOptionsListProps {
  readonly id: string;
  readonly options: SelectOption[];
  readonly value: string;
  readonly highlightedIndex: number;
  readonly hasError: boolean;
  readonly onSelect: (value: string) => void;
}

export const LocationOptionsList = ({ id, options, value, highlightedIndex, hasError, onSelect }: LocationOptionsListProps) => {
  const { t } = useTranslation('db');
  const listRef = useRef<HTMLUListElement>(null);

  // The list is scrollable; arrow keys must not move the highlight out of sight.
  useEffect(() => {
    if (highlightedIndex >= 0) listRef.current?.children[highlightedIndex]?.scrollIntoView({ block: 'nearest' });
  }, [highlightedIndex]);

  return (
    <div className="absolute top-[calc(100%+6px)] left-0 w-full z-[300] bg-surface border border-borderClient rounded-2xl shadow-xl backdrop-blur-xl overflow-hidden animate-fadeIn">
      <ul id={id} role="listbox" ref={listRef} className="max-h-60 overflow-y-auto p-1.5 scrollbar-thin">
        {options.length > 0 ? (
          options.map((opt, index) => {
            const isSelected = opt.value === value;
            const isHighlighted = index === highlightedIndex;

            return (
              <li
                key={opt.value}
                id={optionId(id, index)}
                role="option"
                aria-disabled={opt.disabled || undefined}
                aria-selected={isSelected}
                onClick={() => {
                  if (!opt.disabled) {
                    onSelect(opt.value);
                  }
                }}
                className={`
                  px-3.5 py-2.5 rounded-xl text-sm font-medium cursor-pointer transition-colors flex items-center justify-between
                  ${
                    opt.disabled
                      ? 'opacity-40 cursor-not-allowed bg-black/5 dark:bg-white/5'
                      : isSelected
                      ? 'bg-primary-subtle text-primary font-semibold'
                      : isHighlighted
                      ? 'bg-hover text-textMain'
                      : 'text-textMain hover:bg-hover'
                  }
                `}
              >
                <div className="flex flex-col">
                  <span className="leading-snug">{opt.label}</span>
                  {opt.sublabel && (
                    <span className="text-[11px] text-textSecondary">
                      {opt.sublabel}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {opt.disabled && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-black/10 dark:bg-white/10 text-textSecondary">
                      {t('select.unavailable')}
                    </span>
                  )}
                  {isSelected && (
                    <FaCheck className="text-xs text-primary shrink-0" />
                  )}
                </div>
              </li>
            );
          })
        ) : (
          <li className="px-4 py-6 text-center text-textSecondary text-sm font-medium">
            {hasError ? t('stats.errors.load_failed') : t('select.no_results')}
          </li>
        )}
      </ul>
    </div>
  );
};
