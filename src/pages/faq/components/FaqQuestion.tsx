import { FaChevronDown } from 'react-icons/fa';
import type { FaqItem } from '../types';

interface FaqQuestionProps {
  readonly item: FaqItem;
  readonly isOpen: boolean;
  readonly onToggle: () => void;
}

export function FaqQuestion({ item, isOpen, onToggle }: FaqQuestionProps) {
  return (
    <div
      className={`ui-glass-panel overflow-hidden transition-all duration-300 rounded-2xl sm:rounded-3xl ${isOpen ? 'border-accent shadow-xs sm:shadow-md' : 'hover:border-textSecondary/30'}`}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        className="w-full flex justify-between items-center text-left p-4 sm:p-8 cursor-pointer group gap-3 sm:gap-4"
        onClick={onToggle}
      >
        <span className={`font-heading font-bold text-[0.95rem] sm:text-[1.35rem] leading-snug transition-colors duration-300 ${isOpen ? 'text-accent' : 'text-textMain group-hover:text-accent'}`}>
          {item.q}
        </span>
        <span className={`shrink-0 flex items-center justify-center w-7 h-7 sm:w-12 sm:h-12 rounded-full sm:border-2 transition-all duration-300 ${isOpen ? 'bg-accent sm:border-accent text-onAccent rotate-180' : 'bg-body sm:bg-transparent sm:border-borderClient text-textSecondary group-hover:sm:border-accent group-hover:text-accent'}`}>
          <FaChevronDown className="text-[10px] sm:text-base" />
        </span>
      </button>
      <div
        className={`grid transition-[grid-template-rows,opacity,visibility] duration-300 ease-in-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 invisible'}`}
      >
        <div className="overflow-hidden">
          <div className="pb-4 px-4 sm:pb-8 sm:px-8 text-[0.9rem] sm:text-lg leading-relaxed text-textSecondary border-t border-borderClient/50 mt-1 sm:mt-2 mx-4 sm:mx-8 pt-4 sm:pt-6">
            {item.a}
          </div>
        </div>
      </div>
    </div>
  );
}
