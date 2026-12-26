import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { FaTimes, FaChevronDown } from 'react-icons/fa';
import { useComboboxFilter } from '../hooks/useComboboxFilter';
import { LocationOptionsList } from './LocationOptionsList';
import { optionId } from '../utils/optionId';
import type { LocationComboboxProps } from '../types';

export const LocationCombobox = ({
  options,
  value,
  onChange,
  disabled = false,
  placeholder,
  icon,
  id,
  label,
  badge,
  hasError = false,
}: LocationComboboxProps) => {
  const { t } = useTranslation('db');
  const listId = useId();

  const {
    isOpen,
    setIsOpen,
    search,
    setSearch,
    highlightedIndex,
    wrapperRef,
    inputRef,
    selectedLabel,
    filteredOptions,
    selectOption,
    clearSelection,
    handleKeyDown,
  } = useComboboxFilter({
    options,
    value,
    onChange,
    disabled,
  });

  return (
    <div className="relative w-full flex flex-col gap-1.5" ref={wrapperRef}>
      {label && (
        <div className="flex items-center justify-between">
          <label
            htmlFor={id}
            className="text-xs font-bold text-textSecondary select-none"
          >
            {label}
          </label>
          {badge && (
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-primary-subtle text-primary">
              {badge}
            </span>
          )}
        </div>
      )}

      <div className="relative w-full group">
        {icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-textSecondary group-focus-within:text-primary transition-colors pointer-events-none text-base">
            {icon}
          </div>
        )}

        <input
          id={id}
          ref={inputRef}
          type="text"
          // The browser would cover the list with its own remembered answers; "search" keeps it from taking the field for an address.
          name={`search-${listId}`}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          aria-controls={listId}
          aria-activedescendant={isOpen && highlightedIndex >= 0 ? optionId(listId, highlightedIndex) : undefined}
          disabled={disabled}
          placeholder={placeholder}
          value={isOpen ? search : selectedLabel}
          onChange={(e) => {
            setSearch(e.target.value);
            if (!isOpen) setIsOpen(true);
            if (value) onChange('');
          }}
          onFocus={() => {
            if (!disabled) {
              setSearch('');
              setIsOpen(true);
            }
          }}
          onClick={() => {
            // The field keeps focus after Enter or Escape, so focusing cannot reopen the list.
            if (!isOpen) {
              setSearch('');
              setIsOpen(true);
            }
          }}
          onKeyDown={handleKeyDown}
          className={`
            w-full py-3.5 pr-20 bg-body text-textMain
            border border-borderClient rounded-xl outline-hidden font-medium
            text-base transition-all duration-200
            ${icon ? 'pl-11' : 'pl-4'}
            ${disabled ? 'opacity-50 cursor-not-allowed bg-black/5 dark:bg-white/5' : 'hover:border-textSecondary focus:border-primary focus:bg-surface focus:ring-2 focus:ring-primary/20 shadow-xs'}
          `}
        />

        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {(value || (isOpen && search)) && !disabled && (
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.stopPropagation();
                clearSelection();
              }}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-textSecondary hover:text-danger hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
              title={t('stats.actions.clear_selection')}
            >
              <FaTimes className="text-xs" />
            </button>
          )}

          <button
            type="button"
            tabIndex={-1}
            disabled={disabled}
            onClick={() => !disabled && setIsOpen((prev) => !prev)}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-textSecondary group-focus-within:text-primary transition-transform duration-200 cursor-pointer"
          >
            <FaChevronDown
              className={`text-xs transition-transform duration-200 ${
                isOpen ? 'rotate-180 text-primary' : ''
              }`}
            />
          </button>
        </div>
      </div>

      {/* Dropdown Options List */}
      {isOpen && !disabled && (
        <LocationOptionsList
          id={listId}
          options={filteredOptions}
          value={value}
          highlightedIndex={highlightedIndex}
          hasError={hasError}
          onSelect={selectOption}
        />
      )}
    </div>
  );
};
