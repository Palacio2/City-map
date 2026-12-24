import React, { useContext, useEffect, useId, useRef, useState } from 'react';
import { FaChevronDown, FaCheck } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { FieldLabelContext } from './fieldLabel';

export interface SelectOption {
    value: string | number;
    label: string;
    icon?: React.ReactNode;
    description?: string;
    colorClass?: string;
}

type ListRef = React.RefObject<HTMLDivElement | null>;
const optionButtons = (list: ListRef) => [...(list.current?.querySelectorAll('button') ?? [])];

interface CustomSelectProps {
    options: SelectOption[];
    value: string | number;
    onChange: (value: string | number) => void;
    placeholder?: string;
    disabled?: boolean;
    className?: string;
    /** lg matches the text fields of the client forms. */
    size?: 'sm' | 'md' | 'lg';
    /** The element that names the control; a form group gives it by itself. */
    labelId?: string;
}

export const CustomSelect: React.FC<CustomSelectProps> = ({
    options,
    value,
    onChange,
    placeholder,
    disabled = false,
    className = '',
    size = 'md',
    labelId
}) => {
    const { t } = useTranslation('db');
    const [isOpen, setIsOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    const id = useId();
    const groupLabelId = useContext(FieldLabelContext);
    const nameId = labelId ?? groupLabelId;
    const selectedOption = options.find(opt => opt.value === value);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (ref.current && !ref.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const toggleRef = useRef<HTMLButtonElement>(null);
    const listRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return;
        const buttons = optionButtons(listRef);
        (buttons.find(button => button.getAttribute('aria-selected') === 'true') ?? buttons[0])?.focus();
    }, [isOpen]);

    const close = () => {
        setIsOpen(false);
        toggleRef.current?.focus();
    };

    const handleKeyDown = (event: React.KeyboardEvent) => {
        if (!isOpen) {
            if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
            event.preventDefault();
            setIsOpen(true);
            return;
        }
        if (event.key === 'Escape') {
            event.stopPropagation(); // The window around stays open.
            close();
            return;
        }
        if (event.key === 'Tab') return setIsOpen(false);
        const buttons = optionButtons(listRef);
        const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
        const next = { ArrowDown: current + 1, ArrowUp: current - 1, Home: 0, End: buttons.length - 1 }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        buttons[Math.min(Math.max(next, 0), buttons.length - 1)]?.focus();
    };

    const isLarge = size === 'lg';
    const sizeClasses = { sm: 'border-2 shadow-xs px-3 py-1.5 text-xs', md: 'border-2 shadow-xs px-3.5 py-2 text-xs sm:text-sm', lg: 'border px-4 py-3 text-base' }[size];
    const activeColorClass = selectedOption?.colorClass || `${isLarge ? 'bg-body' : 'bg-surface'} border-borderClient text-textMain`;

    return (
        <div className={`relative w-full ${className}`} ref={ref} onKeyDown={disabled ? undefined : handleKeyDown}>
            <button
                ref={toggleRef}
                id={`${id}-value`}
                type="button"
                disabled={disabled}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-labelledby={nameId && `${nameId} ${id}-value`}
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full flex items-center justify-between gap-2 rounded-xl font-medium transition-all hover:border-textSecondary focus:border-primary focus:ring-2 focus:ring-primary/20 focus:bg-surface disabled:opacity-50 disabled:cursor-not-allowed ${activeColorClass} ${sizeClasses}`}
            >
                <span className="truncate flex items-center gap-2">
                    {selectedOption?.icon && <span className="shrink-0 text-textMuted">{selectedOption.icon}</span>}
                    {selectedOption ? <span className="truncate">{selectedOption.label}</span> : <span className="text-textMuted/70">{placeholder || t('common.select_value')}</span>}
                </span>
                <FaChevronDown className={`text-[10px] text-textMuted shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-primary' : ''}`} />
            </button>
            {isOpen && (
                <div ref={listRef} role="listbox" aria-labelledby={nameId ?? `${id}-value`} className="absolute top-full left-0 right-0 mt-1.5 z-50 bg-surface border border-borderClient rounded-2xl shadow-xl shadow-black/10 overflow-hidden py-1.5 max-h-60 overflow-y-auto scrollbar-thin backdrop-blur-md animate-menuIn">
                    {options.map((option) => {
                        const isSelected = option.value === value;
                        return (
                            <button
                                key={String(option.value)}
                                type="button"
                                role="option"
                                aria-selected={isSelected}
                                tabIndex={-1}
                                onClick={() => {
                                    onChange(option.value);
                                    close();
                                }}
                                className={`w-full flex items-center justify-between gap-2 text-left transition-colors ${isLarge ? 'px-4 py-2.5 text-base' : 'px-3.5 py-2 text-xs sm:text-sm'} ${
                                    isSelected
                                        ? (option.colorClass ? `${option.colorClass} font-semibold` : 'bg-primary-subtle text-primary font-semibold')
                                        : 'text-textMain hover:bg-hover'
                                }`}
                            >
                                <div className="flex flex-col min-w-0">
                                    <div className="flex items-center gap-2 truncate">
                                        {option.icon && <span className="shrink-0">{option.icon}</span>}
                                        <span className="truncate">{option.label}</span>
                                    </div>
                                    {option.description && (
                                        <span className="text-[10px] text-textMuted font-normal truncate mt-0.5">{option.description}</span>
                                    )}
                                </div>
                                {isSelected && <FaCheck className="text-xs text-primary shrink-0 ml-2" />}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
};